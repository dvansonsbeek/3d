#!/usr/bin/env python3
"""The external referee of the observer tier's rise and set (plan 66 B).

astropy (ERFA's built-in Sun and Moon — no JPL ephemeris is installed, and none is needed at the
second: ERFA's Moon is good to ~10″, the Sun to ~1″) gives the TOPOCENTRIC geometric altitude of
each body's centre at twelve places through twelve local mean days of 2026; the standard rise/set
thresholds are applied on that altitude (Meeus 1998 ch. 15 — the Sun's upper limb at the refracted
horizon, −0°50′; the Moon's upper limb at the refracted horizon, −34′ − s with s the topocentric
semidiameter — the topocentric form of the model's geocentric 0.7275 π − 34′), each crossing refined
on a fine grid; the upper transit is the zero of the apparent hour angle (TETE right ascension
against the apparent local sidereal time). Written as a RECORD the gate reads
(tools/verify/rise-set.js): the model's geocentric instrument against an independent topocentric one.

ONE HOME. The ten historical sites are READ from public/input/lunar-eclipses-historical.json (the
lunar list, the sites' one home), Tromsø and Quito are the referee's own two; the Moon's radius for
the semidiameter is READ from public/input/astro-reference.json (bodyDiametersKm.moon / 2 — the
IAU value the model carries). The record's `inputs` block pins both files' fingerprint in the Node
module's convention (tools/lib/artifact-inputs.js through tools/fit/python/artifact_inputs.py: a JSON
by its content minus the underscore-prefixed documentation keys, so a description edit moves nothing;
this script by its bytes), so a site or a diameter changed there without a regenerated record fails
the gate.
The thresholds are the referee's own copy of Meeus's convention — a referee applies it
independently — recorded as numbers; the gate holds them to the package's constants.

MEASURED on the plan-66 build (288 site-days, 843 events): the model's rise and set within 6 s rms
of this referee below 60° latitude (the Moon ~2–3 s early on average — the truncated series and no
nutation), the transit within 3 s; at Tromsø (69.6° N) a shallow horizon crossing turns an
arcsecond of place into a second of clock, the largest difference 28 s. The gate's tolerances read
these measurements, not the other way round.

Deterministic: IERS auto-download OFF (the bundled table, UT1−UTC extrapolated — under a second,
below the record's grain), the age check off; every instant on the UTC scale, recorded as JD and ISO.
Run with the user-site astropy visible (plain python3, not -I). ~5 min.

Usage: python3 scripts/rise_set_reference.py [--write]
  Prints the record; --write records it to data/rise-set-reference.json.
"""
import json
import os
import sys
import warnings

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'fit', 'python'))
from artifact_inputs import fingerprints  # noqa: E402

OUT = os.path.join(ROOT, 'data', 'rise-set-reference.json')
SELF = 'scripts/rise_set_reference.py'
LUNAR_LIST = 'public/input/lunar-eclipses-historical.json'
ASTRO_REFERENCE = 'public/input/astro-reference.json'

# The referee's own two places beside the lunar list's ten: a polar-circle site and an equatorial one.
EXTRA_SITES = [('Tromsø', 69.6492, 18.9553), ('Quito', -0.1807, -78.4678)]
DATES = [(2026, m, 15) for m in range(1, 13)]
SUN_H0_DEG = -0.8333              # Meeus ch. 15: −0°50′ (the package's SUN_RISE_SET_ALTITUDE_DEG; the gate holds them equal)
HORIZON_REFRACTION_DEG = 0.5667   # 34′ (the package's HORIZON_REFRACTION_DEG)
COARSE_STEP_MIN = 2.0
FINE_POINTS = 241                 # the 2-min bracket at 0.5-s spacing


def read_input(rel):
    """A repo JSON (the record pins its fingerprint)."""
    with open(os.path.join(ROOT, rel), 'rb') as fh:
        return json.loads(fh.read())


def jd_of_calendar_midnight(y, m, d):
    # Gregorian calendar → JD at 0h (Meeus 7.1)
    if m <= 2:
        y -= 1
        m += 12
    a = y // 100
    b = 2 - a + a // 4
    return int(365.25 * (y + 4716)) + int(30.6001 * (m + 1)) + d + b - 1524.5


def main(write):
    import numpy as np
    import astropy
    import erfa
    import astropy.units as u
    from astropy.coordinates import EarthLocation, AltAz, get_body, TETE
    from astropy.time import Time
    from astropy.utils import iers
    iers.conf.auto_download = False
    iers.conf.auto_max_age = None
    iers.conf.iers_degraded_accuracy = 'ignore'
    warnings.simplefilter('ignore')

    lunar = read_input(LUNAR_LIST)
    astro = read_input(ASTRO_REFERENCE)
    moon_radius_km = astro['bodyDiametersKm']['moon'] / 2
    # the lunar list's documented sites, each once, in the list's order
    sites, seen = [], set()
    for e in lunar['entries']:
        s = e.get('site')
        if s and s['name'] not in seen:
            seen.add(s['name'])
            sites.append((s['name'], s['lat'], s['lon']))
    sites += EXTRA_SITES

    def altitudes(body, times, loc):
        """Topocentric geometric altitude (deg) of the body's centre, its apparent hour angle (deg, (−180, 180]) and distance (km)."""
        c = get_body(body, times, loc)
        aa = c.transform_to(AltAz(obstime=times, location=loc, pressure=0 * u.hPa))
        tete = c.transform_to(TETE(obstime=times, location=loc))
        lst = times.sidereal_time('apparent', longitude=loc.lon).deg
        ha = (lst - tete.ra.deg + 180.0) % 360.0 - 180.0
        return aa.alt.deg, ha, c.distance.to(u.km).value

    def threshold(body, dist_km):
        if body == 'sun':
            return np.full_like(dist_km, SUN_H0_DEG)
        s = np.degrees(np.arcsin(moon_radius_km / dist_km))
        return -HORIZON_REFRACTION_DEG - s

    def refine(body, loc, jd_a, jd_b, kind):
        """The crossing of f (altitude − threshold, or the hour angle) inside [jd_a, jd_b] on a fine grid, linearly interpolated."""
        grid = Time(np.linspace(jd_a, jd_b, FINE_POINTS), format='jd', scale='utc')
        alt, ha, dist = altitudes(body, grid, loc)
        f = ha if kind == 'transit' else alt - threshold(body, dist)
        idx = np.where(np.sign(f[:-1]) != np.sign(f[1:]))[0]
        if len(idx) == 0:
            return None
        i = idx[0]
        x0, x1 = grid.jd[i], grid.jd[i + 1]
        return float(x0 + (x1 - x0) * (-f[i]) / (f[i + 1] - f[i]))

    def iso(jd):
        return None if jd is None else Time(jd, format='jd', scale='utc').isot

    rows = []
    for name, lat, lon in sites:
        loc = EarthLocation(lat=lat * u.deg, lon=lon * u.deg, height=0 * u.m)
        for (y, m, d) in DATES:
            jd0 = jd_of_calendar_midnight(y, m, d) - lon / 360.0        # the local mean day
            n = int(round(1440 / COARSE_STEP_MIN))
            grid = Time(jd0 + np.arange(n + 1) * COARSE_STEP_MIN / 1440.0, format='jd', scale='utc')
            for body in ('sun', 'moon'):
                alt, ha, dist = altitudes(body, grid, loc)
                f = alt - threshold(body, dist)
                rises, sets = [], []
                for i in range(n):
                    if f[i] < 0 <= f[i + 1]:
                        rises.append(refine(body, loc, grid.jd[i], grid.jd[i + 1], 'rise'))
                    elif f[i] >= 0 > f[i + 1]:
                        sets.append(refine(body, loc, grid.jd[i], grid.jd[i + 1], 'set'))
                transit = None
                for i in range(n):
                    if ha[i] < 0 <= ha[i + 1] and ha[i + 1] - ha[i] < 180:
                        transit = refine(body, loc, grid.jd[i], grid.jd[i + 1], 'transit')
                        break
                if rises and sets:
                    state = 'normal'
                elif rises:
                    state = 'no-set'
                elif sets:
                    state = 'no-rise'
                else:
                    state = 'always-up' if f[n // 2] >= 0 else 'always-down'
                rows.append({
                    'site': name, 'latDeg': lat, 'lonDeg': lon, 'date': f'{y:04d}-{m:02d}-{d:02d}', 'body': body,
                    'jdUTStart': jd0, 'state': state,
                    'rise': rises[0] if rises else None, 'set': sets[0] if sets else None, 'transit': transit,
                    'riseIso': iso(rises[0] if rises else None), 'setIso': iso(sets[0] if sets else None), 'transitIso': iso(transit),
                })

    fps = fingerprints([SELF, LUNAR_LIST, ASTRO_REFERENCE])
    rec = {
        '_description': 'The external referee of the observer tier\'s rise and set (plan 66 B) — GENERATED by scripts/rise_set_reference.py --write: astropy\'s topocentric geometric altitude (ERFA\'s built-in Sun and Moon, no refraction) of each body\'s centre at twelve places — the lunar list\'s ten documented sites (public/input/lunar-eclipses-historical.json, their one home) plus Tromsø and Quito — through the local mean day of the 15th of every month of 2026, with the standard thresholds (Meeus ch. 15: the Sun −0°50′; the Moon −34′ − its topocentric semidiameter on the model\'s lunar diameter) and the apparent hour angle\'s zero for the transit; every instant UTC, as JD and ISO. The gate tools/verify/rise-set.js holds the model\'s geocentric instrument (packages/physics/src/observer/) to these rows within the tolerances it records, and the thresholds here to the package\'s constants.',
        'generated_by': 'python3 scripts/rise_set_reference.py --write',
        'inputs': {
            SELF: {'fingerprint': fps[SELF]},
            LUNAR_LIST: {'fingerprint': fps[LUNAR_LIST], 'sites': len(sites) - len(EXTRA_SITES)},
            ASTRO_REFERENCE: {'fingerprint': fps[ASTRO_REFERENCE], 'moonDiameterKm': astro['bodyDiametersKm']['moon']},
        },
        'referee': {'astropy': astropy.__version__, 'erfa': erfa.__version__, 'ephemeris': 'builtin (ERFA)', 'iersAutoDownload': False,
                    'thresholds': {'sunDeg': SUN_H0_DEG, 'horizonRefractionDeg': HORIZON_REFRACTION_DEG, 'moonRadiusKm': moon_radius_km,
                                   'moon': 'topocentric: -horizonRefractionDeg - asin(moonRadiusKm / topocentric distance), degrees'},
                    'coarseStepMinutes': COARSE_STEP_MIN, 'finePoints': FINE_POINTS},
        'sites': [{'name': n, 'latDeg': la, 'lonDeg': lo} for n, la, lo in sites],
        'dates': [f'{y:04d}-{m:02d}-{d:02d}' for y, m, d in DATES],
        'rows': rows,
    }
    text = json.dumps(rec, indent=1, ensure_ascii=False) + '\n'
    if write:
        with open(OUT, 'w') as f:
            f.write(text)
        print('wrote', os.path.relpath(OUT, ROOT), len(rows), 'rows')
    else:
        print(text)


if __name__ == '__main__':
    main('--write' in sys.argv[1:])
