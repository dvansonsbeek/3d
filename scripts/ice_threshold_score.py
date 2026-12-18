#!/usr/bin/env python3
"""
Plan 70 — the ice threshold model's SECOND SOURCE: Paillard's (1998) three-regime model re-implemented in numpy and run on
a GIVEN parameter set (the fitter's shipped set, read as JSON on stdin), so the fitter can refuse to write unless the two
implementations agree on the hindcast's R², the J2000 state, every regime switch and the forward. Print-only; nothing
here defines model physics (the form is the one home @essrt/physics climate/ice-threshold-model.cjs; this mirrors it).

    echo '{"shipped": {...}, "scenario": "anthropogenic-1000GtC", "forwardEndKyrAhead": 1000}' | python3 scripts/ice_threshold_score.py --json

The inputs are the same files the fitter reads: the model's own orbital histories (data/t7-model-orbital-histories.json,
data/model-orbital-histories-forward.json — smx65 of date), the measured CO₂ (EPICA, CenCO2PIP), the scenarios
(public/input/co2-scenarios.json, Archer 2005's airborne fraction as the one-home CO₂ of date applies it) and the
sea-level stack (data/spratt-lisiecki-2016-sea-level.txt). numpy.interp semantics everywhere, as in the one home.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]


def read_json(rel):
    return json.loads((ROOT / rel).read_text())


def load_stack():
    ages, metres = [], []
    for line in (ROOT / 'data/spratt-lisiecki-2016-sea-level.txt').read_text().split('\n'):
        if line.startswith('#') or line.startswith('age_'):
            continue
        p = line.split()
        if len(p) < 6:
            continue
        try:
            a, v = float(p[0]), float(p[5])
        except ValueError:
            continue
        ages.append(a)
        metres.append(v)
    return np.array(ages), np.array(metres)


def histories():
    past = read_json('data/t7-model-orbital-histories.json')
    fwd = read_json('data/model-orbital-histories-forward.json')
    rows = [(-t / 1000.0, s) for t, s in zip(past['t_yr_from_j2000'], past['smx65_wm2'])]
    rows += [(-t / 1000.0, s) for t, s in zip(fwd['t_yr_from_j2000'], fwd['smx65_wm2']) if t > 0]
    rows.sort()
    return np.array([r[0] for r in rows]), np.array([r[1] for r in rows])


class Co2OfDate:
    """the one-home CO₂ of date, mirrored: EPICA inside its span, CenCO2PIP beyond; a scenario's own curve ahead"""

    def __init__(self):
        ep = read_json('public/input/epica-co2-data.json')
        cen = read_json('public/input/cenco2pip-data.json')
        self.sc = read_json('public/input/co2-scenarios.json')
        self.ep_t, self.ep_v = np.array(ep['age_kyr_BP']), np.array(ep['co2_ppm'])
        self.cen_t, self.cen_v = np.array(cen['age_kyr_BP']), np.array(cen['co2_ppm'])
        self.ep_max = float(self.ep_t[-1])

    def measured(self, t):
        if t <= self.ep_max:
            return float(np.interp(t, self.ep_t, self.ep_v))
        return float(np.interp(t, self.cen_t, self.cen_v))

    def fraction(self, t_since, release):
        af = self.sc['airborneFraction']
        row = af['byReleaseGtC'][str(release)]
        pts = np.array(af['pointsKyr'], dtype=float)
        fr = np.array(row['fractionPct'], dtype=float) / 100.0
        t = max(t_since, pts[0])
        if t > pts[-1]:
            return fr[-1] * math.exp(-(t - pts[-1]) / af['tailEfoldKyr'])
        return math.exp(float(np.interp(math.log(t), np.log(pts), np.log(fr))))

    def scenario(self, sid, t):
        if t >= 0:
            return self.measured(t)
        sc = next(s for s in self.sc['scenarios'] if s['id'] == sid)
        if sc['releaseGtC'] > 0:
            return self.sc['co2RefPpm'] + (sc['releaseGtC'] / self.sc['gtCPerPpm']) * self.fraction(-t, sc['releaseGtC'])
        return self.sc['co2RefPpm']


def truncate(x, a):
    return 0.5 * (x + math.sqrt(4 * a * a + x * x))


def run(P, forcing_at, co2_at, start, end, regime, v):
    """the automaton on the 1-kyr grid, the transitions tested at each node before its step, the step exact for F linear"""
    tau = {'i': P['tauIKyr'], 'g': P['tauGKyr'], 'G': P['tauGKyr']}
    vref = {'i': 0.0, 'g': 1.0, 'G': 1.0}

    def x_at(t):
        return (forcing_at(t) - P['forcingMeanWm2']) / P['forcingSdWm2']

    def f_at(t):
        return (truncate(x_at(t), P['truncationA']) - P['truncatedMean']) / P['truncatedSd']

    def i0_at(t):
        return P['i0RefSd'] + (P['co2SlopeWm2PerLn'] / P['forcingSdWm2']) * max(0.0, math.log(co2_at(t) / P['co2RefPpm']))

    n = int(round(start - end)) + 1
    vs, regs, trans = np.empty(n), [], []
    F0 = f_at(start)
    R = regime
    for k in range(n):
        t = start - k
        x = x_at(t)
        if R == 'i' and x < i0_at(t):
            trans.append((t, 'i', 'g')); R = 'g'
        elif R == 'g' and v > 1.0:
            trans.append((t, 'g', 'G')); R = 'G'
        elif R == 'G' and x > P['i1Sd']:
            trans.append((t, 'G', 'i')); R = 'i'
        vs[k] = v
        regs.append(R)
        if k < n - 1:
            F1 = f_at(t - 1)
            tR, vR = tau[R], vref[R]
            E = math.exp(-1.0 / tR)
            one_minus_e = 1 - E
            slope = (F1 - F0) / 1.0
            v = vR + (v - vR) * E - (F0 * tR * one_minus_e + slope * (tR * 1.0 - tR * tR * one_minus_e)) / P['tauFKyr']
            F0 = F1
    return vs, regs, trans, R, v


def main():
    spec = json.loads(sys.stdin.read())
    P = spec['shipped']
    sid = spec['scenario']
    end_ahead = int(spec.get('forwardEndKyrAhead', 1000))
    t_hist, smx = histories()
    co2 = Co2OfDate()
    forcing_at = lambda t: float(np.interp(t, t_hist, smx))
    st_age, st_m = load_stack()

    # the hindcast from the recorded start state
    s0 = P['startState']
    vs, regs, trans, R_end, v_end = run(P, forcing_at, co2.measured, s0['kyrBP'], 0, s0['regime'], s0['v'])
    lo, hi = P['windowKyr']
    k0 = int(s0['kyrBP'] - hi)
    v_win = vs[k0:]
    y = np.interp(np.arange(hi, lo - 1, -1.0), st_age, st_m)
    yhat = P['seaLevelInterceptM'] + P['seaLevelPerUnitM'] * v_win
    r2 = 1 - float(np.sum((y - yhat) ** 2)) / float(np.sum((y - y.mean()) ** 2))

    # the forward from the J2000 state under the scenario
    sj = P['stateJ2000']
    fv, fregs, ftrans, _, _ = run(P, forcing_at, lambda t: co2.scenario(sid, t), 0, -end_ahead, sj['regime'], sj['v'])
    sl = P['seaLevelInterceptM'] + P['seaLevelPerUnitM'] * fv
    sl0 = P['seaLevelInterceptM'] + P['seaLevelPerUnitM'] * sj['v']
    load = -(sl - sl0)

    out = {
        'hindcast': {'r2': r2, 'vJ2000': v_end, 'regimeJ2000': R_end, 'transitions': [f'{int(t)}{to}' for t, _, to in trans]},
        'forward': {'scenario': sid, 'loadMetresRelJ2000': [float(x) for x in load], 'transitions': [f'{int(-t)}{to}' for t, _, to in ftrans]},
    }
    print(f"ice-threshold score — hindcast R² {r2:.6f}, J2000 state {R_end} v {v_end:.6f}, {len(trans)} switches; forward {sid}: {len(ftrans)} switches")
    if '--json' in sys.argv:
        print(json.dumps(out))


if __name__ == '__main__':
    main()
