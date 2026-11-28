#!/usr/bin/env python3
"""The REBOUND-vs-engine g2 gap, attributed at first order (doc 109 §14; print-only, a research one-off).

THE QUESTION. The second-integrator record (tools/verify/w5-rebound-cross-check.js → data/w5-rebound-cross-check.json)
reads Earth's g2 line 0.107 ″/yr LOWER than the engine's banked series over the same 0–4 Myr window
(7.332 against 7.439), g5 agreeing to 1e-3 ″/yr — so its own g2 − g5 beat period is 421.6 kyr where the
engine reads 407.3 over that window (405.6 over ±10 Myr). The REBOUND run is Newtonian point masses;
the banked series carries GR, the Earth–Moon quadrupole and the three asteroids. Is the gap the size
those terms predict?

THE RELATION (first-order secular theory). Adding a small apsidal rate δ_j to planet j's own perihelion
motion — a diagonal term of the Laplace–Lagrange matrix — shifts eigenfrequency g_k by the mode's
weighted sum of those rates:

    Δg_k = Σ_j w_jk δ_j,   w_jk = Λ_j A_jk² / Σ_i Λ_i A_ik²,   Λ_j = m_j √a_j,

A_jk planet j's amplitude of mode k in its eccentricity vector (the eigenvector components; the engine's
20-Myr mode table, data/nbody-deep-secular-modes.json), Λ_j the symmetrising weight of the matrix.
The rates the Newtonian run lacks: GR's per-planet apsidal advance 3 (GM☉)^{3/2} / (c² a^{5/2} (1 − e²)),
and the lunar quadrupole on Earth's heliocentric orbit, (3/4) n_E (m_M/(M_E + m_M)) (a_M/a_E)² × the
engine's effective factor 0.8537. The asteroids are not included (their secular effect on g2 is below the
window's resolution). Nothing of REBOUND enters the prediction.

RESULT (2026-11-29, on the current mode table and constants):
    g2 — weights: Venus 0.511, Earth 0.444, Mercury 0.043, Mars 0.002, Jupiter 0.0002
         rates:   GR Mercury 0.430, Venus 0.086, Earth 0.038, Mars 0.014 ″/yr; lunar quadrupole on Earth 0.067
         predicted shift +0.109 ″/yr   |   measured (engine − REBOUND, same window) +0.107 ″/yr
    g5 — weights: Jupiter 0.775, Saturn 0.175, Uranus 0.049
         predicted shift +0.0006 ″/yr  |   measured −0.001 ″/yr
    So 421.6 kyr IS 407.3 kyr with GR and the Moon's quadrupole taken out of the Venus–Earth mode:
    1,296,000 / (3.182 − 0.109) = 422 kyr. The step from 407.3 to the published 405.6 is the window
    (g2 wanders 0.014 ″/yr between a 4-Myr window and the 20-Myr mean), not physics. The added rates
    are nearly mass-independent constants on g2, which is why the mass-scaling EXPONENT — a ratio —
    survives the scope difference while the absolute period does not.

Usage:  python3 tools/explore/w5-g2-shift-attribution.py
"""
import json
import math
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ARCSEC = 180 / math.pi * 3600
YR = 365.25 * 86400.0
NAMES = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']

modes = json.load(open(os.path.join(ROOT, 'data', 'nbody-deep-secular-modes.json'), encoding='utf-8'))
astro = json.load(open(os.path.join(ROOT, 'public', 'input', 'astro-reference.json'), encoding='utf-8'))
record = json.load(open(os.path.join(ROOT, 'data', 'w5-rebound-cross-check.json'), encoding='utf-8'))
pc = astro['physicalConstants']

# masses relative to the Sun (DE440 ratios; the Earth–Moon system as one body, as the seed has it)
ratio = pc['massRatioDE440']
mass = {k: 1.0 / ratio[k] for k in NAMES if k in ratio}
mass['earth'] = 1.0 / 328900.5596
EM_RATIO = pc['MASS_RATIO_EARTH_MOON']
AU = pc.get('currentAUDistance', 149597870.698828)
C = pc.get('speedOfLight', 299792.458)
GM = 1.32712440041e11   # km^3/s^2
# J2000 semi-major axes (AU) and eccentricities for the GR rates — published values; the weights carry the model's content
A_AU = {'mercury': 0.38710, 'venus': 0.72333, 'earth': 1.0, 'mars': 1.52368, 'jupiter': 5.20260, 'saturn': 9.55491, 'uranus': 19.2184, 'neptune': 30.1104}
E0 = {'mercury': 0.2056, 'venus': 0.0068, 'earth': 0.0167, 'mars': 0.0934, 'jupiter': 0.0485, 'saturn': 0.0555, 'uranus': 0.0463, 'neptune': 0.0090}
LUNAR_EFFECTIVE_FACTOR = 0.8537   # the engine's calibrated factor (nbody-secular-series.json meta.physics)
A_MOON_KM = 384399.0


def extra_rates():
    d = {}
    for p in NAMES:
        a = A_AU[p] * AU
        n = math.sqrt(GM / a ** 3)
        d[p] = 3 * GM / (C * C * a * (1 - E0[p] ** 2)) * n * YR * ARCSEC
    n_e = math.sqrt(GM / AU ** 3) * YR * ARCSEC
    lunar = 0.75 * n_e * (1 / (1 + EM_RATIO)) * (A_MOON_KM / AU) ** 2 * LUNAR_EFFECTIVE_FACTOR
    d['earth'] += lunar
    return d, lunar


def mode_line(planet, f_nominal):
    best = None
    for e in modes['modes'][planet]['z']:
        f = e['omegaRadPerYr'] * ARCSEC
        if best is None or abs(f - f_nominal) < abs(best[0] - f_nominal):
            best = (f, math.hypot(e['re'], e['im']))
    return best


def predicted_shift(f_nominal, rates):
    rows = []
    for p in NAMES:
        f, amp = mode_line(p, f_nominal)
        if abs(f - f_nominal) > 0.05:
            continue   # the planet carries no line of this mode: not a component
        rows.append((p, mass[p] * math.sqrt(A_AU[p]) * amp * amp))
    total = sum(w for _, w in rows)
    weights = {p: w / total for p, w in rows}
    return sum(weights[p] * rates[p] for p in weights), weights


def main():
    rates, lunar = extra_rates()
    unit = next(r for r in record['runs'] if r['lambda'] == 1)
    same = record['engine_same_window']
    print('Per-planet apsidal rates the Newtonian run lacks (″/yr):', {p: round(v, 4) for p, v in rates.items()}, f'(of which the lunar quadrupole on Earth {lunar:.4f})')
    for k, f_nom in (('g2', 7.452), ('g5', 4.257)):
        pred, w = predicted_shift(f_nom, rates)
        meas = same['lines'][k]['arcsecPerYr'] - unit['lines'][k]['arcsecPerYr']
        print(f'{k}: weights {dict((p, round(v, 3)) for p, v in w.items())}')
        print(f'    predicted first-order shift {pred:+.4f} ″/yr   measured engine − REBOUND (same window) {meas:+.4f} ″/yr')
    beat_n = unit['beat_arcsec_per_yr']
    beat_e = same['beat_arcsec_per_yr']
    pred_g2, _ = predicted_shift(7.452, rates)
    print(f'beat: REBOUND {beat_n:.4f} ″/yr = {1296000 / beat_n / 1000:.1f} kyr; engine same window {beat_e:.4f} = {1296000 / beat_e / 1000:.1f} kyr; '
          f'engine minus the predicted g2 shift {1296000 / (beat_e - pred_g2) / 1000:.1f} kyr')


if __name__ == '__main__':
    main()
