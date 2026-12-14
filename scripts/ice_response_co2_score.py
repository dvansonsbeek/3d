#!/usr/bin/env python3
"""
Plan 68 piece C, the first measurement — form (a), the linear fixed-phase response PLUS a CO₂ state term,
scored BOTH ways (holisticuniverse plan 68 §2–§3; the owner's instruction 2026-12-14: "scoring form (a) both ways").
Print-only; nothing here defines model physics (the forcing is the model's own exported histories, the CO₂ a
measured input, the inception rule a cited input).

    python3 scripts/ice_response_co2_score.py            print the tables
    python3 scripts/ice_response_co2_score.py --json     also dump the numbers as JSON on stdout

WHAT IS MEASURED (the same preprocessing as plan 35's scripts/climate_nonlinear_response.py: LR04 on a 1-kyr
grid, linearly detrended per window; the model's own histories from data/t7-model-orbital-histories.json and,
ahead of J2000, data/model-orbital-histories-forward.json; the forcing leads the proxy by a scanned lag):

  L    y = a + Σ bᵢ·fᵢ(t − τ),  fᵢ ∈ {e, ε, e·sin ϖ}                        (plan 35's linear fixed-phase response)
  LC   y = a + Σ bᵢ·fᵢ(t − τ) + c · R_τc[ln(C/280)](t)                        (form (a): L plus the CO₂ state)

with R_τc the critically damped relaxation of the one-home form (@essrt/physics climate/ice-response.cjs: two cascaded
first-order stages of τ_c/2, each exact on a piecewise-linear input over the 1-kyr grid, the series started at the
steady state 100 kyr before the window's old edge — mirrored below in relax_series; plan 69 C replaced the CO₂ LEAD by
this relaxation because a scenario steps at its release and ice volume cannot; on the record the two have one phase)

on the window where CO₂ is measured at ice-core resolution (0–800 ka, Bereiter et al. 2015, public/input/
epica-co2-data.json). The TWO WAYS: (i) with the measured CO₂; (ii) the SAME fitted coefficients with CO₂ held at
its pre-industrial level (ln = 0) — what the natural forward scenario would show, and the measure of how much of
LC's in-window gain is the state carrying the 100-kyr power the orbital forcing lacks (the "circular share");
L refitted without CO₂ beside them. Cross-window: the LC fit frozen and scored on the iNHG–MPT and pre-iNHG
regimes with the coarse CenCO2PIP CO₂ (100-kyr bins) and with 280 held (the plan-35 convention: only the offset
and the overall amplitude are refitted across a window). The extremes: the mean residual over the lowest and
highest deciles of the record (a linear sum compresses both; a state term should decompress them).

THE RULE, FORM-INDEPENDENT: the cited critical insolation–CO₂ relation (public/input/glacial-inception-relation.json,
Talento, Willeit & Ganopolski 2024 eq. 5 on Ganopolski et al. 2016's form) applied to the model's OWN summer-maximum
insolation at 65°N: in the past with the measured CO₂ (the crossings from above to below the critical line are the
inception candidates — against the record's glacial inceptions), ahead of J2000 under each CO₂ scenario of
public/input/co2-scenarios.json (the first crossing is the predicted inception — plan 68 R3 against the referees:
natural ~50 kyr; 1000 Gt C ~130 kyr; 1,000–1,500 Gt C "at least 100 kyr"; 5000 Gt C ~500 kyr).

The reading, set before the first run: LC's in-window R² above L's by ≥ 0.10 is R1's bar; the share lost when CO₂ is
held at 280 is reported as the circular share, not as skill; the rule's forward inception under the natural scenario
within ±10 kyr of 50 kyr and under 1000 Gt C within ±20 kyr of 130 kyr are R3's bars.
"""
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
import milankovitch_climate_formula as mcf  # noqa: E402  (LR04 loader, regime windows)

HIST_REL = 'data/t7-model-orbital-histories.json'
FWD_REL = 'data/model-orbital-histories-forward.json'
EPICA_REL = 'public/input/epica-co2-data.json'
CENCO2_REL = 'public/input/cenco2pip-data.json'
SCEN_REL = 'public/input/co2-scenarios.json'
RULE_REL = 'public/input/glacial-inception-relation.json'
LAGS_KYR = np.arange(0.0, 20.01, 0.5)        # the forcing lead (plan 35's scan)
CO2_TAUS_KYR = np.arange(0.0, 20.01, 1.0)    # the CO₂ forcing's relaxation time τ_c (the one-home form's operator)
CO2_WARMUP_KYR = 100.0                       # the relaxation series starts this far before a window's old edge, at the steady state
CO2_REF = 280.0
WINDOWS = {'co2': (0, 800), 'inhg-mpt': mcf.REGIME_WINDOWS['inhg-mpt'], 'pre-inhg': mcf.REGIME_WINDOWS['pre-inhg']}

# ── the model's histories, kyr BP ascending (the past artifact + the forward one, J2000 shared) ──
HIST = json.loads((ROOT / HIST_REL).read_text())
FWD = json.loads((ROOT / FWD_REL).read_text())
COLS = ('e', 'eps_deg', 'e_sin_peri', 'q65n_june_wm2', 'smx65_wm2')
_t = list(HIST['t_yr_from_j2000']) + [t for t in FWD['t_yr_from_j2000'] if t > 0]
_v = {k: list(HIST[k]) + [v for t, v in zip(FWD['t_yr_from_j2000'], FWD[k]) if t > 0] for k in COLS}
T_HIST = -np.array(_t, dtype=float) / 1000.0            # kyr BP, negative = future
ORDER = np.argsort(T_HIST)
T_HIST = T_HIST[ORDER]
MODEL = {k: np.array(_v[k], dtype=float)[ORDER] for k in COLS}

# ── CO₂: the measured records (kyr BP ascending) and the scenarios ──
_ep = json.loads((ROOT / EPICA_REL).read_text())
EPICA_T, EPICA_C = np.array(_ep['age_kyr_BP'], float), np.array(_ep['co2_ppm'], float)
_cc = json.loads((ROOT / CENCO2_REL).read_text())
CENCO2_T, CENCO2_C = np.array(_cc['age_kyr_BP'], float), np.array(_cc['co2_ppm'], float)
SCEN = json.loads((ROOT / SCEN_REL).read_text())
RULE = json.loads((ROOT / RULE_REL).read_text())


def co2_measured(t_kyr):
    """EPICA inside its span (the youngest bin held to J2000), CenCO2PIP's coarse bins beyond 800 ka — the one-home form's measuredAt."""
    t = np.asarray(t_kyr, float)
    out = np.interp(t, EPICA_T, EPICA_C)
    beyond = t > EPICA_T.max()
    out[beyond] = np.interp(t[beyond], CENCO2_T, CENCO2_C)
    return out


def relax_series(x, step_kyr, tau_kyr):
    """The one-home form's relaxSeries: two cascaded first-order stages of τ/2, each exact for an input linear between
    the grid's nodes; the first node at the steady state; τ ≤ 0 the identity. Time ascends with the index."""
    u = np.array(x, dtype=float)
    if not tau_kyr > 0:
        return u
    ts = tau_kyr / 2.0
    a = np.exp(-step_kyr / ts)
    g = 1.0 - (ts / step_kyr) * (1.0 - a)
    for _stage in range(2):
        y = np.empty_like(u)
        y[0] = u[0]
        for i in range(1, len(u)):
            y[i] = a * y[i - 1] + (1.0 - a) * u[i - 1] + (u[i] - u[i - 1]) * g
        u = y
    return u


def co2_forcing_series(co2_fn, lo_kyr, hi_kyr, tau_kyr, step_kyr=1.0, warmup_kyr=CO2_WARMUP_KYR):
    """ln(C/280) through the relaxation on the kyr-BP grid from hi + warmup DOWN to lo (time ascending); returns (grid, values)."""
    start = hi_kyr + warmup_kyr
    n = int(round((start - lo_kyr) / step_kyr)) + 1
    grid = start - step_kyr * np.arange(n)
    x = np.log(co2_fn(grid) / CO2_REF)
    return grid, relax_series(x, step_kyr, tau_kyr)


def forcing_at(series, t):
    """the relaxed series read at ages t (linear between nodes, the end values outside); series = (grid descending in BP, values)"""
    grid, values = series
    return np.interp(-np.asarray(t, float), -grid, values)


def co2_coarse(t_kyr):
    """CenCO2PIP everywhere (the cross-window CO₂ before 800 ka)."""
    return np.interp(np.asarray(t_kyr, float), CENCO2_T, CENCO2_C)


def airborne_fraction(t_since_kyr, release_gtc):
    """Archer 2005 Table 1 (full-process rows) — log-linear in time between the 1-, 10-, 100-kyr points, the first
    kyr at the 1-kyr value, the 400-kyr e-fold beyond 100 kyr (the scenario file's stated convention)."""
    row = SCEN['airborneFraction']['byReleaseGtC'][str(int(release_gtc))]
    pts = np.array(SCEN['airborneFraction']['pointsKyr'], float)
    fr = np.array(row['fractionPct'], float) / 100.0
    t = np.maximum(np.asarray(t_since_kyr, float), pts[0])
    f = np.exp(np.interp(np.log(np.minimum(t, pts[-1])), np.log(pts), np.log(fr)))
    tail = t > pts[-1]
    f[tail] = fr[-1] * np.exp(-(t[tail] - pts[-1]) / SCEN['airborneFraction']['tailEfoldKyr'])
    return f


def co2_scenario(scen, t_kyr):
    """C(t): the measured record up to and AT J2000 (t kyr BP ≥ 0, the record's last node); ahead of it 280 for the natural
    case, 280 + E/(Gt C per ppm) · f(t) for a release (the one-home form's scenarioAt)."""
    t = np.asarray(t_kyr, float)
    c = np.full_like(t, CO2_REF)
    if scen['releaseGtC'] > 0:
        ahead = -t                                   # kyr since the release at J2000
        c = CO2_REF + (scen['releaseGtC'] / SCEN['gtCPerPpm']) * airborne_fraction(np.maximum(ahead, 0.0), scen['releaseGtC'])
    past = t >= 0
    c[past] = co2_measured(t[past])
    return c


# ── LR04 on the 1-kyr grid, detrended per window (plan 35's preprocessing) ──
AGES, VALS = mcf.load_lr04()


def window(lo, hi):
    t = np.arange(lo, hi + 1e-9, 1.0)
    y = np.interp(t, AGES, VALS)
    A = np.column_stack([np.ones_like(t), t])
    return t, y - A @ np.linalg.lstsq(A, y, rcond=None)[0]


WIN = {k: window(*v) for k, v in WINDOWS.items()}


def ols(X, y):
    return np.linalg.lstsq(X, y, rcond=None)[0]


def r2(y, yhat):
    ss = float(np.sum((y - y.mean()) ** 2))
    return 1.0 - float(np.sum((y - yhat) ** 2)) / ss if ss > 0 else float('nan')


def at(series, t):
    return np.interp(t, T_HIST, series)


def extremes(y, yhat):
    lo, hi = np.quantile(y, [0.1, 0.9])
    r = y - yhat
    return float(r[y <= lo].mean()), float(r[y >= hi].mean())


def design_L(t, lag):
    return np.column_stack([np.ones_like(t), at(MODEL['e'], t + lag), at(MODEL['eps_deg'], t + lag), at(MODEL['e_sin_peri'], t + lag)])


def design_LC(t, lag, series):
    return np.column_stack([design_L(t, lag), forcing_at(series, t)])


def fit_L(t, y):
    best = None
    for lag in LAGS_KYR:
        X = design_L(t, lag)
        beta = ols(X, y)
        rr = r2(y, X @ beta)
        if best is None or rr > best['r2']:
            best = dict(r2=rr, lag=float(lag), beta=beta)
    return best


def fit_LC(t, y, co2_fn):
    best = None
    lo, hi = float(t.min()), float(t.max())
    for tauc in CO2_TAUS_KYR:
        series = co2_forcing_series(co2_fn, lo, hi, float(tauc))
        for lag in LAGS_KYR:
            X = design_LC(t, lag, series)
            beta = ols(X, y)
            rr = r2(y, X @ beta)
            if best is None or rr > best['r2']:
                best = dict(r2=rr, lag=float(lag), tauc=float(tauc), beta=beta, series=series)
    return best


def cross_score(yhat, yo):
    """the plan-35 convention: only the offset and the overall amplitude of the frozen response are refitted"""
    A = np.column_stack([np.ones_like(yo), yhat - yhat.mean()])
    return r2(yo, A @ ols(A, yo))


def main():
    out = {}
    t, y = WIN['co2']
    pL = fit_L(t, y)
    pLC = fit_LC(t, y, co2_measured)
    yL = design_L(t, pL['lag']) @ pL['beta']
    yLC = design_LC(t, pLC['lag'], pLC['series']) @ pLC['beta']
    yLC_280 = design_L(t, pLC['lag']) @ pLC['beta'][:4]            # the same coefficients, the CO₂ term at 280 (ln = 0)
    lo_L, hi_L = extremes(y, yL)
    lo_LC, hi_LC = extremes(y, yLC)
    lo_280, hi_280 = extremes(y, yLC_280)
    r2_280 = r2(y, yLC_280)
    r2_280_refit = cross_score(yLC_280, y)                         # offset and amplitude refitted, the forward-natural reading
    print('── form (a) on the CO₂-measured window, 0–800 ka (LR04 detrended; the model\'s own forcing; EPICA CO₂) ──')
    print(f"  L   (no CO₂):            R² {pL['r2']:.3f}   lag {pL['lag']:.1f} kyr                 floor/max residual {lo_L:+.3f} / {hi_L:+.3f} ‰")
    print(f"  LC  (measured CO₂):      R² {pLC['r2']:.3f}   lag {pLC['lag']:.1f} kyr, CO₂ relaxation τ_c {pLC['tauc']:.0f} kyr   floor/max residual {lo_LC:+.3f} / {hi_LC:+.3f} ‰   c = {pLC['beta'][4]:+.3f} ‰ per ln(CO₂/280)")
    print(f"  LC  with CO₂ held at 280: R² {r2_280:.3f} as fitted ({r2_280_refit:.3f} with offset and amplitude refitted)   floor/max residual {lo_280:+.3f} / {hi_280:+.3f} ‰")
    print(f"  → R1 (LC − L ≥ 0.10): {'PASS' if pLC['r2'] - pL['r2'] >= 0.10 else 'FAIL'} (Δ {pLC['r2'] - pL['r2']:+.3f});  the state's share of LC's R²: {pLC['r2'] - r2_280:+.3f} (the circular share — lost when CO₂ is held)")
    print(f"  → R2 (the extremes halved against L's {lo_L:+.3f} / {hi_L:+.3f}): {'PASS' if abs(lo_LC) <= 0.5 * abs(lo_L) and abs(hi_LC) <= 0.5 * abs(hi_L) else 'FAIL'}")
    sd_resid_L = float(np.std(y - yL)); sd_resid_LC = float(np.std(y - yLC))
    print(f"  residual sd: L {sd_resid_L:.3f} ‰, LC {sd_resid_LC:.3f} ‰ (the record's sd {float(np.std(y)):.3f} ‰; the post-MPT line set's in-window R² is 0.780 for comparison)")
    out['co2_window'] = dict(L=dict(r2=pL['r2'], lag=pL['lag'], extremes=[lo_L, hi_L]), LC=dict(r2=pLC['r2'], lag=pLC['lag'], tauc=pLC['tauc'], c=float(pLC['beta'][4]), extremes=[lo_LC, hi_LC]),
                             LC_co2_held=dict(r2=r2_280, r2_refit=r2_280_refit, extremes=[lo_280, hi_280]))

    print('\n── cross-window: the 0–800-ka fits frozen, scored on the older regimes (offset and amplitude refitted) ──')
    out['cross'] = {}
    for rg in ('inhg-mpt', 'pre-inhg'):
        to, yo = WIN[rg]
        sL = cross_score(design_L(to, pL['lag']) @ pL['beta'], yo)
        coarse = co2_forcing_series(co2_coarse, float(to.min()), float(to.max()), pLC['tauc'])
        sLCc = cross_score(design_LC(to, pLC['lag'], coarse) @ pLC['beta'], yo)
        sLC280 = cross_score(design_L(to, pLC['lag']) @ pLC['beta'][:4], yo)
        out['cross'][rg] = dict(L=sL, LC_coarse_co2=sLCc, LC_co2_held=sLC280)
        print(f"  → {rg:9s}  L {sL:.3f}   LC with CenCO2PIP's coarse CO₂ {sLCc:.3f}   LC with CO₂ held at 280 {sLC280:.3f}")

    print('\n── the forward (the 0–800-ka fits as fitted, no refit), ‰ of the detrended proxy relative to J2000, per CO₂ scenario ──')
    tf = -np.arange(0.0, 100.0 + 1e-9, 1.0)        # kyr BP ≤ 0: 0 … +100 kyr ahead
    yLf = design_L(tf, pL['lag']) @ pL['beta']
    print(f"  L  (no CO₂):  Δ(+10) {yLf[10] - yLf[0]:+.2f}  Δ(+20) {yLf[20] - yLf[0]:+.2f}  Δ(+50) {yLf[50] - yLf[0]:+.2f}  Δ(+100) {yLf[100] - yLf[0]:+.2f}   iciest at +{int(np.argmax(yLf))} kyr, warmest at +{int(np.argmin(yLf))} kyr")
    out['forward'] = {'L': dict(d10=float(yLf[10] - yLf[0]), d20=float(yLf[20] - yLf[0]), d50=float(yLf[50] - yLf[0]), d100=float(yLf[100] - yLf[0]))}
    for scen in SCEN['scenarios']:
        cfn = lambda tt, s=scen: co2_scenario(s, tt)
        yf = design_LC(tf, pLC['lag'], co2_forcing_series(cfn, float(tf.min()), 800.0, pLC['tauc'])) @ pLC['beta']
        c0, c10, c50, c100 = cfn(np.array([0.0, -10.0, -50.0, -100.0]))
        print(f"  LC {scen['id']:24s} CO₂ {c0:5.0f} → {c10:5.0f} / {c50:5.0f} / {c100:5.0f} ppm at +0/10/50/100 kyr:  Δ(+10) {yf[10] - yf[0]:+.2f}  Δ(+20) {yf[20] - yf[0]:+.2f}  Δ(+50) {yf[50] - yf[0]:+.2f}  Δ(+100) {yf[100] - yf[0]:+.2f}   iciest at +{int(np.argmax(yf))} kyr")
        out['forward'][scen['id']] = dict(d10=float(yf[10] - yf[0]), d20=float(yf[20] - yf[0]), d50=float(yf[50] - yf[0]), d100=float(yf[100] - yf[0]), iciest_kyr_ahead=int(np.argmax(yf)))

    # ── the cited inception rule on the model's own summer-maximum insolation ──
    print('\n── the critical insolation–CO₂ rule (Talento 2024 eq. 5 on Ganopolski 2016\'s form) on the model\'s own smx65 ──')
    smx = MODEL['smx65_wm2']
    for label, rel in (('shipped (CLIMBER-X)', RULE['shipped']), ('band (CLIMBER-2, 2016)', RULE['band'])):
        a, b = rel['alphaWm2'], rel['betaWm2']
        crit = lambda c, a=a, b=b: a * np.log(np.asarray(c, float) / CO2_REF) + b
        # the past: crossings from above to below with the measured CO₂, 0–800 ka
        tp = np.arange(0.0, 800.0 + 1e-9, 1.0)
        m = at(smx, tp) - crit(co2_measured(tp))
        cross_down = [float(tp[i]) for i in range(1, len(tp)) if m[i - 1] < 0 <= m[i]]   # ages ascending: at age tp[i] above, at tp[i−1] (younger) below → the inception lies between
        today = float(at(smx, np.array([0.0]))[0] - crit(np.array([CO2_REF]))[0])
        print(f"  {label}: α {a}, β {b} W/m² — smx65 today {float(at(smx, np.array([0.0]))[0]):.2f}, critical at 280 ppm {crit(np.array([CO2_REF]))[0]:.1f}: margin {today:+.1f} W/m² (no inception today)")
        print(f"    past inceptions the rule reads on the measured CO₂ (ages where smx65 falls below the critical line, kyr BP): {', '.join(f'{x:.0f}' for x in cross_down)}")
        fut = {}
        for scen in SCEN['scenarios']:
            tfl = -np.arange(0.0, 1000.0 + 1e-9, 1.0)
            mm = at(smx, tfl) - crit(co2_scenario(scen, tfl))
            below = np.where(mm < 0)[0]
            first = float(-tfl[below[0]]) if below.size else None
            fut[scen['id']] = first
        print('    the next inception, kyr ahead, per scenario: ' + ', '.join(f"{k} {('%.0f' % v) if v is not None else 'none within 1 Myr'}" for k, v in fut.items()))
        nat, g1000, g5000 = fut.get('natural'), fut.get('anthropogenic-1000GtC'), fut.get('anthropogenic-5000GtC')
        r3n = nat is not None and abs(nat - 50) <= 10
        r3a = g1000 is not None and abs(g1000 - 130) <= 20
        print(f"    → R3: natural {nat} vs the referees' ~50 kyr {'PASS' if r3n else 'FAIL'};  1000 Gt C {g1000} vs ~130 kyr {'PASS' if r3a else 'FAIL'};  5000 Gt C {g5000} vs ~500 kyr")
        out.setdefault('rule', {})[label] = dict(margin_today_wm2=today, past_inceptions_kyr=cross_down, next_inception_kyr_ahead=fut)

    if '--json' in sys.argv:
        print(json.dumps(out, indent=1, default=float))


if __name__ == '__main__':
    main()
