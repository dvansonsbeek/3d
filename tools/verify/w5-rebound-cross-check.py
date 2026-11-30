#!/usr/bin/env python3
"""The 405-kyr period's solar-mass exponent in a SECOND integrator (plan 40's successor, TODO B).

Called by tools/verify/w5-rebound-cross-check.js, which owns the artifact; this file does the
integration and the frequency analysis and nothing else. It reads the seed state the wrapper dumps
from the campaign's one home (tools/explore/j2000-state.mjs: the Horizons J2000 heliocentric state,
the DE440 GMs) and writes a JSON result to the path given.

THE PROTOCOL (mirrors W5, doc 109 §14, in a static form): the eight planets (the Earth–Moon
barycentre as one body) are integrated with REBOUND's WHFast at three solar masses, λ·M☉ for
λ ∈ {1 − δ, 1, 1 + δ}, each from the ADIABATIC IMAGE of the same J2000 state — positions scaled by
1/λ and velocities by λ, so a·M is invariant and e, i and every phase are preserved (W5 verified the
adiabat in flight to 1e-9; here it is imposed). Earth's eccentricity vector z = e·exp(iϖ) is sampled
on the step grid; the g₂ and g₅ lines are extracted by a Hann-windowed projection maximised around
each line, the first line removed (Gram–Schmidt) before the second — an independent frequency
extractor, not the campaign's NAFF. The beat g₂ − g₅ is the 405-kyr metronome's frequency; its
exponent d ln(g₂ − g₅)/d ln M by central difference is the quantity under test (the engine read
1.153 ± 0.002; first order says exactly 1; the analytic bracket is 1.000–1.167).

THE FULL-PHYSICS VARIANT (plan 42 B, --physics full): the same protocol with the two terms the
Newtonian scope leaves out, in REBOUNDx's OWN implementations — `gr_potential` (its 1PN potential,
c from the chain) and `gravitational_harmonics` with J2 on the Earth–Moon particle such that
J2·R² = q̃ a_M² f / 2, the orbit-averaged Earth–Moon quadrupole in J2 form (symmetry axis the
simulation's z = the ecliptic normal, which the Moon's node averages to; q̃ = m_E m_M/(m_E + m_M)²,
f the engine's calibrated effective factor, both from the seed). Under adiabatic mass loss both
terms scale as M⁴, so the real system's exponent is steeper than the Newtonian one (doc 109 §14);
this is its second integrator, read against the engine's own full-physics measurement
(data/w5-mass-exponents.json). Before the planetary runs a two-body Sun–Earth self-test measures
each force's apsidal rate against the analytic value the engine's terms carry — 3GMn/(c²a(1−e²))
and (3/4) n q̃ (a_M/a)² f — and REFUSES beyond 1 % (plan 42 §1 R3).

ONE EXTRACTOR, TWO INTEGRATORS (plan 44). The ramp protocol also records, at every sample, the
heliocentric osculating elements of all eight planets and writes each window as an ENGINE-FORMAT dump
(the shape tools/verify/w5-mass-exponents.js writes and tools/explore/naff-frequencies.mjs reads), so
the wrapper can read REBOUND's runs with the engine's own NAFF — the record's instrument — beside this
file's Hann extractor. `--hann-lines DUMP` reads any such dump (the engine's cached ones too) and
prints the Hann lines of Earth's z as JSON: the ONE Hann extractor, which the engine generator calls
for its own Hann cell. Plan 43 measured that the two integrators agree to 0.007 on the Hann reading and
that the two READING METHODS differ by 0.017 on the real system's beat; the 2 × 2 record separates them.

Units: REBOUND with G = 1, masses as GM in km³/s², positions km, velocities km/s, time s.
"""
import argparse
import json
import math
import os
import sys

import numpy as np
import rebound

YEAR_S = 365.25 * 86400.0                      # the Julian year in SI seconds (definitional)
RAD_S_TO_ARCSEC_YR = YEAR_S * (180.0 / math.pi) * 3600.0
SELF_TEST_TOLERANCE = 0.01
# Search-window centres for the two lines (″/yr): the published La2004 values, used only to place a ±half-width
# window — the extracted frequencies are the integrator's own. ONE home for both generators (the wrapper's seed
# and the engine generator's --hann-lines calls read this default).
SEARCH_CENTRES_ARCSEC_YR = {'g2': 7.452, 'g5': 4.257}
ELEMENT_KEYS = ('w', 'Om', 'e', 'inc')         # the engine's dump: ϖ = Ω + ω, Ω, e, i — degrees, degrees, —, degrees


def attach_full_physics(sim, seed, i_earth):
    """REBOUNDx's 1PN potential on the Sun's field and the Earth–Moon quadrupole as J2 on Earth."""
    import reboundx
    rebx = reboundx.Extras(sim)
    gr = rebx.load_force('gr_potential')
    rebx.add_force(gr)
    gr.params['c'] = seed['speedOfLightKmS']
    quad = rebx.load_force('gravitational_harmonics')
    rebx.add_force(quad)
    lq = seed['lunarQuadrupole']
    sim.particles[i_earth].params['J2'] = lq['qTilde'] * lq['effectiveFactor'] / 2.0
    sim.particles[i_earth].params['R_eq'] = lq['aEmKm']
    return rebx, reboundx.__version__


def force_self_test(seed, dt_days):
    """Two-body Sun–Earth: each added force's apsidal rate against the analytic rate (″/yr)."""
    gm = seed['gmSun']
    earth = next(b for b in seed['bodies'] if b['name'] == 'earth')
    a = 149597870.7
    e = 0.0167
    n = math.sqrt(gm / a ** 3)
    lq = seed['lunarQuadrupole']
    analytic = {
        'gr': 3 * gm / (seed['speedOfLightKmS'] ** 2 * a * (1 - e * e)) * n * RAD_S_TO_ARCSEC_YR,
        'lunar_quadrupole': 0.75 * n * lq['qTilde'] * (lq['aEmKm'] / a) ** 2 * lq['effectiveFactor'] * RAD_S_TO_ARCSEC_YR,
    }
    out = {}
    for kind in ('gr', 'lunar_quadrupole'):
        sim = rebound.Simulation()
        sim.G = 1.0
        sim.add(m=gm)
        sim.add(m=earth['gm'], a=a, e=e, pomega=0.3)
        sim.move_to_com()
        import reboundx
        rebx = reboundx.Extras(sim)
        if kind == 'gr':
            f = rebx.load_force('gr_potential'); rebx.add_force(f); f.params['c'] = seed['speedOfLightKmS']
        else:
            f = rebx.load_force('gravitational_harmonics'); rebx.add_force(f)
            sim.particles[1].params['J2'] = lq['qTilde'] * lq['effectiveFactor'] / 2.0
            sim.particles[1].params['R_eq'] = lq['aEmKm']
        sim.integrator = 'whfast'
        sim.ri_whfast.safe_mode = 0
        sim.ri_whfast.corrector = 11
        sim.dt = dt_days * 86400.0
        ts = np.linspace(0.0, 20000.0 * YEAR_S, 201)
        pom = []
        for t in ts:
            sim.integrate(t, exact_finish_time=0)
            pom.append(sim.particles[1].orbit(primary=sim.particles[0]).pomega)
        rate = np.polyfit(ts / YEAR_S, np.unwrap(pom), 1)[0] * (180.0 / math.pi) * 3600.0
        out[kind] = {'measured_arcsec_per_yr': float(rate), 'analytic_arcsec_per_yr': analytic[kind], 'ratio': float(rate / analytic[kind])}
    out['tolerance'] = SELF_TEST_TOLERANCE
    out['passed'] = all(abs(out[k]['ratio'] - 1) <= SELF_TEST_TOLERANCE for k in ('gr', 'lunar_quadrupole'))
    return out


def build_sim(seed, lam, dt_days, physics='newtonian'):
    """The nine bodies at the adiabatic image of the J2000 seed for solar mass lam·M₀ (lam = 1: the seed itself)."""
    sim = rebound.Simulation()
    sim.G = 1.0
    sim.add(m=seed['gmSun'] * lam)
    names = [b['name'] for b in seed['bodies']]
    for b in seed['bodies']:
        r = [x / lam for x in b['r']]
        v = [x * lam for x in b['v']]
        sim.add(m=b['gm'], x=r[0], y=r[1], z=r[2], vx=v[0], vy=v[1], vz=v[2])
    sim.move_to_com()
    i_earth = 1 + names.index('earth')
    extras = attach_full_physics(sim, seed, i_earth) if physics == 'full' else None   # the Extras object must outlive the integration
    sim.integrator = 'whfast'
    sim.ri_whfast.safe_mode = 0
    sim.ri_whfast.corrector = 11
    sim.dt = dt_days * 86400.0
    return sim, i_earth, extras


def smootherstep(x):
    """The engine's ramp profile (tools/verify/w5-mass-exponents.js): 0 below 0, 1 above 1, x³(x(6x − 15) + 10) between."""
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    return x * x * x * (x * (6.0 * x - 15.0) + 10.0)


def integrate_ramp(seed, delta, myr_total, ramp_myr, dt_days, sample_yr, physics='newtonian', stride=1):
    """W5's protocol in REBOUND: from the seed at M₀, the Sun's mass ramped in flight to (1 − delta)·M₀ over
    [ramp_myr[0], ramp_myr[1]] by the engine's smootherstep sampled at mid-step, the mass written between
    steps (synchronise → set → recalculate the WHFast coordinates → step). delta = 0 is the TWIN: the identical
    per-step loop with the mass unchanged, so the two runs differ in the mass alone. `stride` steps per mass
    write inside the ramp (1 = every step, the engine's cadence). Returns t, Earth's z, the mass ratio per
    sample, the ramp segment's wall seconds and every planet's osculating elements per sample (the engine's
    dump keys, plan 44: ϖ, Ω, i in degrees, e — heliocentric, μ = G(M☉ + m_p), the seed's ecliptic frame)."""
    import time
    sim, i_earth, extras = build_sim(seed, 1.0, dt_days, physics)
    gm0 = sim.particles[0].m
    t_ramp0, t_ramp1 = ramp_myr[0] * 1e6 * YEAR_S, ramp_myr[1] * 1e6 * YEAR_S
    dt = sim.dt
    n = int(round(myr_total * 1e6 / sample_yr))
    t_s = np.empty(n)
    z = np.empty(n, dtype=complex)
    gm_ratio = np.empty(n)
    names = [b['name'] for b in seed['bodies']]
    elements = {name: {k: np.empty(n) for k in ELEMENT_KEYS} for name in names}
    ramp_seconds = 0.0
    for k in range(n):
        t_target = k * sample_yr * YEAR_S
        if sim.t < t_ramp1 and t_target > t_ramp0:
            # this chunk touches the ramp: step by step, the mass written at mid-step
            t_wall = time.time()
            while sim.t < t_target - 0.5 * dt:
                if sim.t + 0.5 * dt >= t_ramp0 and sim.t - 0.5 * dt <= t_ramp1:
                    sim.synchronize()
                    sim.particles[0].m = gm0 * (1.0 - delta * smootherstep((sim.t + 0.5 * dt - t_ramp0) / (t_ramp1 - t_ramp0)))
                    sim.ri_whfast.recalculate_coordinates_this_timestep = 1
                    for _ in range(stride):
                        sim.step()
                else:
                    sim.step()
            sim.synchronize()
            ramp_seconds += time.time() - t_wall
        else:
            sim.integrate(t_target, exact_finish_time=0)
        sun = sim.particles[0]
        for j, name in enumerate(names):
            o = sim.particles[1 + j].orbit(primary=sun)
            el = elements[name]
            el['e'][k] = o.e
            el['w'][k] = math.degrees(o.Omega + o.omega)
            el['Om'][k] = math.degrees(o.Omega)
            el['inc'][k] = math.degrees(o.inc)
        t_s[k] = sim.t
        z[k] = elements['earth']['e'][k] * np.exp(1j * math.radians(elements['earth']['w'][k]))
        gm_ratio[k] = sun.m / gm0
    del extras
    return t_s, z, gm_ratio, ramp_seconds, elements


def hann_lines_of_dump(path, centres_arcsec_yr, half_width_arcsec_yr):
    """The Hann lines of Earth's z in an ENGINE-FORMAT dump (either integrator's), the centres scaled by the
    dump's own M/M₀ — the Hann cell of the 2 × 2 record (plan 44)."""
    D = json.load(open(path, encoding='utf-8'))
    lam = float(D['gmOverGm0'])
    t_s = np.array(D['t'], dtype=float) * YEAR_S
    el = D['elements']['earth']
    z = np.array(el['e'], dtype=float) * np.exp(1j * np.radians(np.array(el['w'], dtype=float)))
    lines = extract_lines(t_s, z, {k: v * lam for k, v in centres_arcsec_yr.items()}, half_width_arcsec_yr)
    beat = lines['g2']['arcsecPerYr'] - lines['g5']['arcsecPerYr']
    return {'source': path, 'gm_over_gm0': lam, 'samples': int(len(z)), 'span_yr': float(D['t'][-1] - D['t'][0]),
            'centres_arcsec_per_yr': dict(centres_arcsec_yr), 'lines': lines, 'beat_arcsec_per_yr': beat, 'beat_period_kyr': 1296000.0 / beat / 1000.0}


def write_engine_format_dump(path, seed, physics, dt_days, sample_yr, t_yr, gm_ratio, elements, sel):
    """One window of a ramp run in the engine generator's dump shape (t from the window's start, years)."""
    tw = t_yr[sel]
    full = physics == 'full'
    dump = {
        'years': int(round(tw[-1] - tw[0])), 'integrator': 'rebound-whfast', 'dt': dt_days, 'gr': 1 if full else 0,
        'lunarQuadrupole': seed['lunarQuadrupole'] if full else None, 'frame': 'ecliptic', 'sampleDays': sample_yr * 365.25,
        'gmOverGm0': float(gm_ratio[sel][0]), 't': [float(x) for x in (tw - tw[0])],
        'elements': {p: {k: [float(x) for x in elements[p][k][sel]] for k in ELEMENT_KEYS} for p in elements},
    }
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(dump, f, separators=(',', ':'))


def integrate(seed, lam, myr, dt_days, sample_yr, physics='newtonian'):
    sim, i_earth, extras = build_sim(seed, lam, dt_days, physics)
    n = int(round(myr * 1e6 / sample_yr))
    t_s = np.empty(n)
    z = np.empty(n, dtype=complex)
    a_km = np.empty(n)
    for k in range(n):
        sim.integrate(k * sample_yr * YEAR_S, exact_finish_time=0)
        o = sim.particles[i_earth].orbit(primary=sim.particles[0])
        t_s[k] = sim.t
        z[k] = o.e * np.exp(1j * (o.Omega + o.omega))
        a_km[k] = o.a
    del extras
    return t_s, z, a_km


def projection(t, z, w, omega):
    return np.sum(z * w * np.exp(-1j * omega * t)) / np.sum(w)


def refine(t, z, w, omega_lo, omega_hi, iters=80, grid=401):
    """Maximum of |projection| on [omega_lo, omega_hi]: a coarse grid first (the function has
    sidelobes, so a bare golden section can walk to an edge — the 0.3-Myr smoke run did exactly
    that), then golden section inside the grid cell around the maximum."""
    grid_om = np.linspace(omega_lo, omega_hi, grid)
    amps = np.array([abs(projection(t, z, w, om)) for om in grid_om])
    k = int(np.argmax(amps))
    lo_cell = grid_om[max(k - 1, 0)]
    hi_cell = grid_om[min(k + 1, grid - 1)]
    g = (math.sqrt(5) - 1) / 2
    a, b = lo_cell, hi_cell
    c = b - g * (b - a)
    d = a + g * (b - a)
    fc = abs(projection(t, z, w, c))
    fd = abs(projection(t, z, w, d))
    for _ in range(iters):
        if fc > fd:
            b, d, fd = d, c, fc
            c = b - g * (b - a)
            fc = abs(projection(t, z, w, c))
        else:
            a, c, fc = c, d, fd
            d = a + g * (b - a)
            fd = abs(projection(t, z, w, d))
    return (a + b) / 2


def extract_lines(t_s, z, centres_arcsec_yr, half_width_arcsec_yr):
    """The lines near the given centres (″/yr), strongest first, each removed before the next."""
    t = t_s - t_s.mean()
    w = np.hanning(len(t))
    resid = z.copy()
    out = {}
    # strongest-first order by the windowed amplitude at the nominal centre
    order = sorted(centres_arcsec_yr.items(), key=lambda kv: -abs(projection(t, resid, w, kv[1] / RAD_S_TO_ARCSEC_YR)))
    for name, c in order:
        lo = (c - half_width_arcsec_yr) / RAD_S_TO_ARCSEC_YR
        hi = (c + half_width_arcsec_yr) / RAD_S_TO_ARCSEC_YR
        om = refine(t, resid, w, lo, hi)
        amp = projection(t, resid, w, om)
        # a maximum at the window's edge is not a line (an unresolved blob, or the line lies outside)
        at_edge = min(om - lo, hi - om) < (hi - lo) / 400
        out[name] = {'arcsecPerYr': om * RAD_S_TO_ARCSEC_YR, 'amplitude': abs(amp), 'at_window_edge': bool(at_edge),
                     'window_arcsec_per_yr': [c - half_width_arcsec_yr, c + half_width_arcsec_yr]}
        resid = resid - amp * np.exp(1j * om * t)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('seed', nargs='?')
    ap.add_argument('out', nargs='?')
    ap.add_argument('--hann-lines', default=None, metavar='DUMP', help="read an ENGINE-FORMAT dump (either integrator's) and print the Hann lines of Earth's z as JSON, the centres scaled by the dump's gmOverGm0 — the ONE Hann extractor, called by the engine generator for its Hann cell (plan 44); nothing else runs")
    ap.add_argument('--dump-dir', default=None, help='ramp protocol: write each window as an engine-format dump (all eight planets) into this directory, for the engine\'s NAFF (plan 44)')
    ap.add_argument('--dump-tag', default=None, help='ramp protocol: the dump file stem (<tag>-w0.json, <tag>-w1.json)')
    ap.add_argument('--myr', type=float, default=4.0)
    ap.add_argument('--dt-days', type=float, default=4.0)
    ap.add_argument('--delta', type=float, default=0.01)
    ap.add_argument('--sample-yr', type=float, default=400.0)
    ap.add_argument('--half-width', type=float, default=0.4, help='search half-width around each nominal line, ″/yr')
    ap.add_argument('--series', default=None, help="the engine's banked secular series (data/nbody-secular-series.json): Earth's z over the SAME window through the SAME extractor, for a like-for-like reading")
    ap.add_argument('--physics', default='newtonian', choices=['newtonian', 'full'], help="'newtonian' = point masses (W5's scope); 'full' = REBOUNDx gr_potential + the Earth–Moon quadrupole as J2 on Earth")
    ap.add_argument('--protocol', default='central', choices=['central', 'ramp'], help="'central' = three constant-mass runs at λ = 1 ∓ δ, the exponent by central difference; 'ramp' = ONE run with the Sun's mass ramped in flight between two windows (δ = 0 is the twin) — W5's own protocol (plan 43)")
    ap.add_argument('--myr-total', type=float, default=8.5, help='ramp protocol: the whole span, Myr')
    ap.add_argument('--ramp', type=float, nargs=2, default=[4.0, 4.5], metavar=('T0', 'T1'), help='ramp protocol: the ramp window, Myr (W0 = [0, T0], W1 = [T1, total])')
    ap.add_argument('--ramp-stride', type=int, default=1, help='ramp protocol: steps per mass write inside the ramp (1 = every step, the engine\'s cadence)')
    args = ap.parse_args()
    if args.hann_lines:
        print(json.dumps(hann_lines_of_dump(args.hann_lines, SEARCH_CENTRES_ARCSEC_YR, args.half_width)))
        return
    if not args.seed or not args.out:
        ap.error('seed and out are required (or --hann-lines DUMP)')
    seed = json.load(open(args.seed, encoding='utf-8'))
    seed.setdefault('searchCentresArcsecPerYr', SEARCH_CENTRES_ARCSEC_YR)

    self_test = None
    reboundx_version = None
    if args.physics == 'full':
        import reboundx
        reboundx_version = reboundx.__version__
        self_test = force_self_test(seed, args.dt_days)
        print(f"  force self-test (two-body, 20 kyr): GR ratio {self_test['gr']['ratio']:.4f}, lunar quadrupole ratio {self_test['lunar_quadrupole']['ratio']:.4f} (tolerance ±{SELF_TEST_TOLERANCE})", file=sys.stderr)
        if not self_test['passed']:
            print('  REFUSED: an added force does not reproduce its analytic apsidal rate within tolerance', file=sys.stderr)
            sys.exit(2)

    if args.protocol == 'ramp':
        import time
        t_wall = time.time()
        t_s, z, gm_ratio, ramp_seconds, elements = integrate_ramp(seed, args.delta, args.myr_total, args.ramp, args.dt_days, args.sample_yr, args.physics, args.ramp_stride)
        t_yr = t_s / YEAR_S
        windows = {}
        dumps = {}
        if args.dump_dir:
            os.makedirs(args.dump_dir, exist_ok=True)
        for name, sel, lam in (('w0', t_yr <= args.ramp[0] * 1e6, 1.0), ('w1', t_yr >= args.ramp[1] * 1e6, 1.0 - args.delta)):
            centres = {k: v * lam for k, v in seed['searchCentresArcsecPerYr'].items()}   # first order: g ∝ M
            lines = extract_lines(t_s[sel], z[sel], centres, args.half_width)
            beat = lines['g2']['arcsecPerYr'] - lines['g5']['arcsecPerYr']
            windows[name] = {
                'window_myr': [float(t_yr[sel][0] / 1e6), float(t_yr[sel][-1] / 1e6)], 'samples': int(sel.sum()),
                'gm_over_gm0_mean': float(gm_ratio[sel].mean()), 'gm_over_gm0_spread': float(gm_ratio[sel].max() - gm_ratio[sel].min()),
                'lines': lines, 'beat_arcsec_per_yr': beat, 'beat_period_kyr': 1296000.0 / beat / 1000.0, 'earth_e_mean': float(np.abs(z[sel]).mean()),
            }
            if args.dump_dir:
                dump_path = os.path.join(args.dump_dir, f"{args.dump_tag or f'w5r-{args.physics}-d{round(args.delta * 1000)}'}-{name}.json")
                write_engine_format_dump(dump_path, seed, args.physics, args.dt_days, args.sample_yr, t_yr, gm_ratio, elements, sel)
                dumps[name] = dump_path
            print(f"  {args.physics} δ {args.delta}: {name} g2 {lines['g2']['arcsecPerYr']:.6f}  g5 {lines['g5']['arcsecPerYr']:.6f}  beat {beat:.6f} ″/yr  (M/M₀ {windows[name]['gm_over_gm0_mean']:.6f})", file=sys.stderr)
        result = {
            'protocol': {
                'integrator': 'REBOUND WHFast, corrector 11, safe_mode 0 between samples; inside the ramp every step synchronised, the Sun\'s mass written at mid-step, the coordinates recalculated',
                'rebound_version': rebound.__version__, 'reboundx_version': reboundx_version, 'physics': args.physics,
                'added_forces': None if args.physics == 'newtonian' else {
                    'gr': "REBOUNDx gr_potential (its own 1PN potential of the central mass, reading the mass of the moment), c = %.3f km/s" % seed['speedOfLightKmS'],
                    'lunar_quadrupole': "REBOUNDx gravitational_harmonics: J2 on the Earth–Moon particle with J2·R² = q̃ a_M² f / 2 (q̃ %.6g, a_M %.2f km, f %.4f), a_M fixed through the ramp as in the engine" % (seed['lunarQuadrupole']['qTilde'], seed['lunarQuadrupole']['aEmKm'], seed['lunarQuadrupole']['effectiveFactor']),
                },
                'dt_days': args.dt_days, 'span_myr': args.myr_total, 'ramp_myr': list(args.ramp), 'ramp': 'smootherstep of M☉ from M₀ to (1 − δ)·M₀, the engine\'s profile, sampled at t + dt/2',
                'ramp_stride_steps': args.ramp_stride, 'sample_yr': args.sample_yr, 'delta': args.delta, 'twin': args.delta == 0.0,
                'bodies': [b['name'] for b in seed['bodies']], 'state': 'the J2000 seed at M₀ (no image); the ramp carries the system to the lower mass in flight',
                'lines': 'Hann-windowed projection per window, maximised within ±%.2f ″/yr of the nominal (W1 nominal scaled by 1 − δ), strongest first, Gram–Schmidt removal' % args.half_width,
            },
            'force_self_test': self_test,
            'run': {'delta': args.delta, 'samples': int(len(z)), 'windows': windows, 'dumps': dumps or None,
                    'gm_over_gm0_final': float(gm_ratio[-1]), 'gm_profile_max_abs_error': float(np.max(np.abs(gm_ratio - np.array([1.0 - args.delta * smootherstep((t - args.ramp[0] * 1e6) / ((args.ramp[1] - args.ramp[0]) * 1e6)) for t in t_yr])))),
                    'ramp_segment_wall_seconds': ramp_seconds, 'wall_seconds': time.time() - t_wall},
        }
        json.dump(result, open(args.out, 'w', encoding='utf-8'), indent=2)
        print(f"  {args.physics} δ {args.delta}: done in {result['run']['wall_seconds']:.0f} s (ramp segment {ramp_seconds:.0f} s; M/M₀ final {gm_ratio[-1]:.6f}, profile error {result['run']['gm_profile_max_abs_error']:.1e})", file=sys.stderr)
        return

    engine_same_window = None
    if args.series:
        series = json.load(open(args.series, encoding='utf-8'))
        earth = series['bodies']['earth']
        step_yr = earth['stepYr']
        zq = np.array(earth['zQ'], dtype=float)
        zp = np.array(earth['zP'], dtype=float)
        t_yr = series['t0Yr'] + step_yr * np.arange(len(zq))
        sel = (t_yr >= 0) & (t_yr <= args.myr * 1e6)
        lines = extract_lines(t_yr[sel] * YEAR_S, zq[sel] + 1j * zp[sel], dict(seed['searchCentresArcsecPerYr']), args.half_width)
        beat = lines['g2']['arcsecPerYr'] - lines['g5']['arcsecPerYr']
        engine_same_window = {
            'source': args.series, 'window_yr': [0.0, args.myr * 1e6], 'samples': int(sel.sum()), 'step_yr': step_yr,
            'physics': series.get('meta', {}).get('physics'), 'integrator': series.get('meta', {}).get('integrator'), 'dt_days': series.get('meta', {}).get('dtDays'), 'gr': series.get('meta', {}).get('gr'),
            'lines': lines, 'beat_arcsec_per_yr': beat, 'beat_period_kyr': 1296000.0 / beat / 1000.0,
            'note': "the framework's own WH engine over the same 0..span window, read by this script's extractor — the banked series carries GR, the Earth–Moon quadrupole and the three asteroids, which this run and W5 do not",
        }
        print(f"  engine (banked series, same window): g2 {lines['g2']['arcsecPerYr']:.6f}  g5 {lines['g5']['arcsecPerYr']:.6f}  beat {beat:.6f}  P405 {1296000.0 / beat / 1000.0:.3f} kyr", file=sys.stderr)
    lambdas = [1.0 - args.delta, 1.0, 1.0 + args.delta]
    runs = []
    for lam in lambdas:
        t_s, z, a_km = integrate(seed, lam, args.myr, args.dt_days, args.sample_yr, args.physics)
        centres = {k: v * lam for k, v in seed['searchCentresArcsecPerYr'].items()}   # first order: g ∝ M
        lines = extract_lines(t_s, z, centres, args.half_width)
        beat = lines['g2']['arcsecPerYr'] - lines['g5']['arcsecPerYr']
        runs.append({
            'lambda': lam, 'samples': int(len(z)), 'span_yr': float((t_s[-1] - t_s[0]) / YEAR_S),
            'lines': lines, 'beat_arcsec_per_yr': beat, 'beat_period_kyr': 1296000.0 / beat / 1000.0,
            'earth_a_mean_km': float(a_km.mean()), 'earth_a_times_lambda_km': float(a_km.mean() * lam),
            'earth_e_mean': float(np.abs(z).mean()),
        })
        print(f"  lambda {lam:.4f}: g2 {lines['g2']['arcsecPerYr']:.6f}  g5 {lines['g5']['arcsecPerYr']:.6f}  beat {beat:.6f} ''/yr  "
              f"P405 {1296000.0 / beat / 1000.0:.3f} kyr  (amps {lines['g2']['amplitude']:.5f} / {lines['g5']['amplitude']:.5f})", file=sys.stderr)

    lo, mid, hi = runs
    def expo(key):
        f = lambda r: r[key] if key == 'beat_arcsec_per_yr' else r['lines'][key]['arcsecPerYr']
        return math.log(f(hi) / f(lo)) / math.log(hi['lambda'] / lo['lambda'])
    result = {
        'protocol': {
            'integrator': 'REBOUND WHFast, corrector 11, safe_mode 0', 'rebound_version': rebound.__version__, 'reboundx_version': reboundx_version,
            'physics': args.physics,
            'added_forces': None if args.physics == 'newtonian' else {
                'gr': "REBOUNDx gr_potential (its own 1PN potential of the central mass), c = %.3f km/s" % seed['speedOfLightKmS'],
                'lunar_quadrupole': "REBOUNDx gravitational_harmonics: J2 on the Earth–Moon particle with J2·R² = q̃ a_M² f / 2 (q̃ %.6g, a_M %.2f km, f %.4f) — the orbit-averaged Earth–Moon quadrupole in J2 form, axis the ecliptic normal" % (seed['lunarQuadrupole']['qTilde'], seed['lunarQuadrupole']['aEmKm'], seed['lunarQuadrupole']['effectiveFactor']),
            },
            'dt_days': args.dt_days, 'span_myr': args.myr, 'sample_yr': args.sample_yr, 'delta': args.delta,
            'bodies': [b['name'] for b in seed['bodies']], 'state': 'the adiabatic image of the J2000 seed at each lambda (r/lambda, v*lambda; a*M invariant; the Earth–Moon quadrupole\'s a_M fixed, as in the engine)',
            'lines': 'Hann-windowed projection maximised within ±%.2f ″/yr of the first-order scaled nominal, strongest first, Gram–Schmidt removal' % args.half_width,
        },
        'force_self_test': self_test,
        'runs': runs,
        'engine_same_window': engine_same_window,
        'exponents': {
            'beat_g2_minus_g5': expo('beat_arcsec_per_yr'),
            'g2': expo('g2'),
            'g5': expo('g5'),
            'g5_mass_independent_share': 1.0 - expo('g5'),
            'note': 'd ln f / d ln M by central difference over lambda = 1 ∓ delta; first order predicts exactly 1 for every line',
        },
    }
    json.dump(result, open(args.out, 'w', encoding='utf-8'), indent=2)
    print(f"  exponents: beat {result['exponents']['beat_g2_minus_g5']:.4f}  g2 {result['exponents']['g2']:.4f}  g5 {result['exponents']['g5']:.4f}", file=sys.stderr)


if __name__ == '__main__':
    main()
