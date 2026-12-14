#!/usr/bin/env python3
"""
Plan 68 piece C, the second measurement — the COUPLED CO₂–ice relay (form (b) with the state closed: holisticuniverse
plan 68 §2 (b), the owner's instruction 2026-12-14 "proceed with the coupled CO₂–ice form"). Print-only; nothing here
defines model physics (the forcing is the model's own exported histories, the CO₂–ice coupling a measured relation,
the inception rule a cited input, the relay's time constants Paillard 1998's).

    python3 scripts/ice_coupled_relay_score.py            print the tables
    python3 scripts/ice_coupled_relay_score.py --json     also dump the numbers as JSON on stdout

THE SYSTEM (two equations on the 1-kyr grid):
  ice    the Paillard (1998) three-state relay i → g → G → i; the ice volume v relaxes to the state's level with the
         state's time constant (τ_i 10, τ_g 50, τ_G 50 kyr, Paillard's); the transitions:
           i → g  when the model's summer-maximum insolation at 65°N falls below the CITED critical line
                  smx65cr = α ln(C/280) + β (public/input/glacial-inception-relation.json) — no free threshold;
           g → G  when v exceeds v_max (Paillard's, scanned);
           G → i  when smx65 exceeds the termination threshold i1 (scanned, W m⁻²).
         The state levels (i: the interglacial level, g and G fitted) map v onto the detrended LR04 proxy.
  CO₂    C(t) = C_nat(t) + C_anth(t): the natural CO₂ a function of the ice STATE — ln(C_nat/280) = κ · (y − y_ig),
         κ and y_ig MEASURED by OLS of ln(EPICA CO₂/280) on the detrended LR04 over 0–800 ka (the CO₂–ice relation of
         the record, printed with its R²); C_anth the scenario's long tail (public/input/co2-scenarios.json).
  Pass 1 runs the relay on the MEASURED CO₂ (the open loop) and fits the levels, v_max and i1 against LR04; pass 2
  CLOSES the loop (C from the relay's own ice through κ) with the same parameters and is scored again — the
  consistency of the closure; the forward runs closed-loop under each scenario, and under the rule's β ± 6 W m⁻²
  (Talento 2024 eq. A19: "an uncertainty of A of only ±6 W m⁻²") to show the knife edge.

The reading, set before the first run: (R-b1) the closed-loop relay's in-window R² on 0–800 ka above L's 0.358 (plan
35's Paillard relay on the orbital forcing alone scored 0.315 in its window, 0.05 outside it); (R-b2) the eight
interglacial ends of the last 800 kyr (the record's: ~120, 237, 326, 400, 479, 570, 687, 778 ka as the rule reads
them on the measured CO₂) reproduced within ±5 kyr by the closed loop; (R3) the next inception under the natural
scenario reported as the BAND over β ± 6 (the referees' ~50 kyr inside it or not, said so), and under 1000 Gt C
against "at least 100 kyr" (Ganopolski 2016) and ~130 kyr (Archer & Ganopolski 2005).
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
from ice_response_co2_score import (MODEL, T_HIST, WIN, SCEN, RULE, CO2_REF, co2_measured, co2_scenario, at, r2, extremes, ols)  # noqa: E402

TAU = dict(i=10.0, g=50.0, G=50.0)           # Paillard 1998
VMAX_SCAN = np.arange(0.4, 1.21, 0.1)        # g → G when v > v_max (v in units of the G level = 1)
I1_SCAN = np.arange(470.0, 530.1, 5.0)       # G → i when smx65 > i1, W m⁻²
BETA_BAND = 6.0                              # Talento 2024 eq. A19

t_win, y_win = WIN['co2']                    # 0–800 ka, kyr BP ascending, LR04 detrended
smx = lambda t: at(MODEL['smx65_wm2'], t)

# ── the CO₂–ice relation of the record: ln(C/280) = κ (y − y_ig) ──
C_meas = co2_measured(t_win)
ok = np.isfinite(C_meas)
A = np.column_stack([np.ones(ok.sum()), y_win[ok]])
coef = ols(A, np.log(C_meas[ok] / CO2_REF))
KAPPA, LNC0 = float(coef[1]), float(coef[0])
Y_IG = -LNC0 / KAPPA                         # the y at which C_nat = 280
R2_CO2_ICE = r2(np.log(C_meas[ok] / CO2_REF), A @ coef)


def crit(C, beta_shift=0.0):
    return RULE['shipped']['alphaWm2'] * np.log(np.asarray(C, float) / CO2_REF) + RULE['shipped']['betaWm2'] + beta_shift


def run_relay(t_desc, smx_t, co2_fn, vmax, i1, beta_shift=0.0, closed=False, levels=None, c_anth=None, v_anchor=0.0):
    """Integrate the relay forward in TIME over t_desc (kyr BP, DESCENDING = time ascending). co2_fn(t) gives the
    measured/scenario CO₂ (open loop); closed=True replaces the natural part by κ on the relay's own y (levels needed),
    ANCHORED so that the Holocene state (v = v_anchor, the past run's end) carries the pre-industrial 280 ppm — the
    scenarios' reference and the inception rule's CO₂₀. Returns the state code (0 i, 1 g, 2 G), v, C, the inceptions."""
    n = len(t_desc)
    state = np.zeros(n, int); v = np.zeros(n); C = np.zeros(n); inceptions = []
    s, vv = 0, 0.0
    for k in range(n):
        tk = t_desc[k]
        if closed:
            dy = (levels[2] - levels[0]) * (vv - v_anchor) if levels is not None else 0.0
            c_nat = CO2_REF * np.exp(KAPPA * dy)
            c_now = c_nat + (c_anth(tk) if c_anth is not None else 0.0)
        else:
            c_now = co2_fn(np.array([tk]))[0]
        if not np.isfinite(c_now):
            c_now = CO2_REF
        # transitions on the state at the start of the step
        if s == 0 and smx_t[k] < crit(c_now, beta_shift):
            s = 1; inceptions.append(tk)
        elif s == 1 and vv > vmax:
            s = 2
        elif s == 2 and smx_t[k] > i1:
            s = 0
        target = {0: 0.0, 1: 1.0, 2: 1.0}[s]     # Paillard 1998: both glacial states relax toward the full glacial level; g differs from G only in forbidding the termination
        tau = {0: TAU['i'], 1: TAU['g'], 2: TAU['G']}[s]
        dt = abs(t_desc[k] - t_desc[k - 1]) if k > 0 else 1.0
        vv = vv + (target - vv) * (1.0 - np.exp(-dt / tau))
        state[k], v[k], C[k] = s, vv, c_now
    return state, v, C, inceptions


def fit_levels(v, y):
    """y ≈ ℓ0 + (ℓ2 − ℓ0) v by OLS (the i and G levels; g sits at v_max between them)"""
    X = np.column_stack([np.ones_like(v), v])
    b = ols(X, y)
    return (float(b[0]), None, float(b[0] + b[1])), X @ b


def main():
    out = {'co2_ice_relation': dict(kappa_per_permil=KAPPA, y_ig=Y_IG, r2=R2_CO2_ICE)}
    print(f"── the CO₂–ice relation of the record (0–800 ka): ln(C/280) = κ (y − y_ig), κ {KAPPA:+.3f} per ‰, y_ig {Y_IG:+.3f} ‰, R² {R2_CO2_ICE:.3f} ──")
    print(f"   (the glacial maximum y ≈ +1.0 ‰ → C_nat {CO2_REF * np.exp(KAPPA * (1.0 - Y_IG)):.0f} ppm; y = y_ig → 280 ppm)")
    # pass 1 — open loop on the measured CO₂, the levels, v_max and i1 fitted
    t_desc = t_win[::-1]                      # 800 → 0 ka: time ascending
    y_desc = y_win[::-1]
    smx_desc = smx(t_desc)
    best = None
    for vmax in VMAX_SCAN:
        for i1 in I1_SCAN:
            st, v, C, inc = run_relay(t_desc, smx_desc, co2_measured, vmax, i1)
            levels, yhat = fit_levels(v, y_desc)
            rr = r2(y_desc, yhat)
            if best is None or rr > best['r2']:
                best = dict(r2=rr, vmax=float(vmax), i1=float(i1), levels=levels, inceptions=inc, yhat=yhat, v=v)
    lo1, hi1 = extremes(y_desc, best['yhat'])
    print(f"\n── pass 1, the relay on the MEASURED CO₂ (open loop), 0–800 ka: R² {best['r2']:.3f} at v_max {best['vmax']:.1f}, i1 {best['i1']:.0f} W m⁻²; levels i {best['levels'][0]:+.3f} ‰, G {best['levels'][2]:+.3f} ‰; floor/max residual {lo1:+.3f} / {hi1:+.3f} ‰ ──")
    print('   inceptions read (kyr BP): ' + ', '.join(f'{x:.0f}' for x in best['inceptions']))
    out['open_loop'] = dict(r2=best['r2'], vmax=best['vmax'], i1=best['i1'], levels=[best['levels'][0], best['levels'][2]], inceptions=[float(x) for x in best['inceptions']], extremes=[lo1, hi1])
    # pass 2 — the loop closed with the same parameters, the natural CO₂ anchored at 280 ppm on the fully deglaciated
    # interglacial state (v = 0: the pre-industrial level IS the interglacial plateau; the relay's Holocene residual v is
    # its τ_i artefact — the real deglaciation was complete by ~7 ka)
    v_anchor = 0.0
    st2, v2, C2, inc2 = run_relay(t_desc, smx_desc, co2_measured, best['vmax'], best['i1'], closed=True, levels=best['levels'], v_anchor=v_anchor)
    levels2, yhat2 = fit_levels(v2, y_desc)
    rr2 = r2(y_desc, yhat2)
    rr2_fixed = r2(y_desc, best['levels'][0] + (best['levels'][2] - best['levels'][0]) * v2)
    lo2, hi2 = extremes(y_desc, yhat2)
    cdiff = C2 - co2_measured(t_desc)
    print(f"\n── pass 2, the loop CLOSED (C_nat from the relay's own ice through κ): R² {rr2_fixed:.3f} on pass-1 levels ({rr2:.3f} refitted); floor/max residual {lo2:+.3f} / {hi2:+.3f} ‰; the closed CO₂ − measured: mean {np.nanmean(cdiff):+.1f}, sd {np.nanstd(cdiff):.1f} ppm ──")
    print('   inceptions read (kyr BP): ' + ', '.join(f'{x:.0f}' for x in inc2))
    record_ends = [120, 237, 326, 400, 479, 570, 687, 778]
    hits = [min((abs(x - e) for x in inc2), default=999) for e in record_ends]
    print(f"   R-b1 (closed-loop R² > L's 0.358): {'PASS' if rr2_fixed > 0.358 else 'FAIL'};  R-b2 (the eight ends within ±5 kyr): {sum(h <= 5 for h in hits)} of 8 → {'PASS' if all(h <= 5 for h in hits) else 'FAIL'}  (nearest-inception offsets {', '.join(f'{h:.0f}' for h in hits)} kyr)")
    out['closed_loop'] = dict(r2_on_pass1_levels=rr2_fixed, r2_refit=rr2, inceptions=[float(x) for x in inc2], extremes=[lo2, hi2], co2_minus_measured=dict(mean=float(np.nanmean(cdiff)), sd=float(np.nanstd(cdiff))), r_b1=rr2_fixed > 0.358, r_b2_hits=int(sum(h <= 5 for h in hits)))

    # the forward, closed loop, per scenario and per β shift
    print('\n── the forward, closed loop, 0 … +300 kyr: the next inception (kyr ahead), the state at +50/+100/+200 kyr, per scenario and per β (the rule\'s ±6 W m⁻² band) ──')
    tf = -np.arange(0.0, 300.0 + 1e-9, 1.0)   # kyr BP ≤ 0, time ascending
    smx_f = smx(tf)
    out['forward'] = {}
    # the relay must START in the state the past run ends in (interglacial, v ≈ the Holocene value)
    v_end = 0.0   # the forward starts on the interglacial plateau (280 ppm by construction), not on the relay's τ_i residual
    print(f"   the closed-loop past ends at 0 ka in state {'igG'[st2[-1]]} with v {v2[-1]:.3f} (C {C2[-1]:.0f} ppm); the forward starts on the plateau v = 0 (280 ppm)")
    # the pre-inception CO₂ of the record against the closed loop's: the measured CO₂ at the eight interglacial ends
    # (the rule's crossings on the measured CO₂) and the closed loop's there
    for e in [120, 237, 326, 400, 479, 570, 687, 778]:
        k = int(np.argmin(np.abs(t_desc - e)))
        print(f"   at {e} ka (the record's inception): measured CO₂ {co2_measured(np.array([float(e)]))[0]:.0f} ppm, closed-loop {C2[k]:.0f} ppm, relay v {v2[k]:.2f}, state {'igG'[st2[k]]}")
    for scen in SCEN['scenarios']:
        c_anth = (lambda tk, s=scen: co2_scenario(s, np.array([tk]))[0] - CO2_REF)
        row = {}
        for shift in (-BETA_BAND, 0.0, +BETA_BAND):
            # run from J2000 with the Holocene state: state i, v = v_end
            n = len(tf); s, vv = 0, float(v_end); inc = None; states = []
            for k in range(n):
                c_now = CO2_REF * np.exp(KAPPA * (best['levels'][2] - best['levels'][0]) * (vv - v_anchor)) + c_anth(tf[k])
                if s == 0 and smx_f[k] < crit(c_now, shift):
                    s = 1; inc = -tf[k] if inc is None else inc
                elif s == 1 and vv > best['vmax']:
                    s = 2
                elif s == 2 and smx_f[k] > best['i1']:
                    s = 0
                target = {0: 0.0, 1: 1.0, 2: 1.0}[s]; tau = {0: TAU['i'], 1: TAU['g'], 2: TAU['G']}[s]
                vv = vv + (target - vv) * (1.0 - np.exp(-1.0 / tau)); states.append((s, vv, c_now))
            lab = {-BETA_BAND: 'β−6', 0.0: 'β', BETA_BAND: 'β+6'}[shift]
            st = lambda k: 'igG'[states[k][0]]
            row[lab] = dict(next_inception_kyr=float(inc) if inc is not None else None, v50=states[50][1], v100=states[100][1], v200=states[200][1], co2_50=states[50][2])
            print(f"   {scen['id']:24s} {lab:4s}: next inception {('+%.0f kyr' % inc) if inc is not None else 'none within 300 kyr':20s}  state/v at +50 {st(50)} {states[50][1]:.2f}, +100 {st(100)} {states[100][1]:.2f}, +200 {st(200)} {states[200][1]:.2f}  (CO₂ at +50 {states[50][2]:.0f} ppm)")
        out['forward'][scen['id']] = row
    nat = out['forward']['natural']; g1 = out['forward']['anthropogenic-1000GtC']
    band_nat = sorted({v['next_inception_kyr'] for v in nat.values() if v['next_inception_kyr'] is not None})
    band_g1 = sorted({v['next_inception_kyr'] for v in g1.values() if v['next_inception_kyr'] is not None})
    print(f"\n   R3: natural next inception over β ± 6: {band_nat} kyr — the referees' ~50 kyr {'INSIDE' if any(abs(b - 50) <= 10 for b in band_nat) else 'OUTSIDE'} the band;  1000 Gt C: {band_g1} kyr — Ganopolski 2016's 'at least 100 kyr' {'PASS' if all(b >= 100 for b in band_g1) else 'FAIL'}, Archer & Ganopolski 2005's ~130 kyr {'INSIDE' if any(abs(b - 130) <= 20 for b in band_g1) else 'OUTSIDE'} the band")
    if '--json' in sys.argv:
        print(json.dumps(out, indent=1, default=float))


if __name__ == '__main__':
    main()
