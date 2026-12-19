/**
 * THE ICE THRESHOLD MODEL — ONE home of the ice volume AHEAD of J2000 (holisticuniverse plan 70): Paillard's (1998)
 * three-regime conceptual model on the model's own summer-maximum insolation of date, the glacial-inception threshold
 * coupled to CO₂ by the cited rule.
 *
 *   Paillard, D. (1998), The timing of Pleistocene glaciations from a simple multiple-state climate model, Nature 391,
 *   378–381 (doi 10.1038/34891); restated in Paillard (2001), Rev. Geophys. 39, 325–346, Fig. 12–13.
 *
 * THE FORM (the letter's second, differential model). Three climate regimes — i (interglacial), g (mild glacial),
 * G (full glacial) — with ONE-WAY transitions on the normalised insolation x(t) and the ice volume v(t):
 *   i → g when x falls below i0;   g → G when v exceeds v_max = 1;   G → i when x rises above i1.
 * In every regime the volume is linear:  dv/dt = (v_R − v)/τ_R − F(t)/τ_F,  v_i = 0, v_g = v_G = 1,
 * F the "smoothed truncation" f(x) = ½·(x + √(4a² + x²)) of the normalised insolation, renormalised to zero mean and
 * unit variance on the fit window ("the lower sensitivity of the ice volume during colder periods"). The source's
 * values: τ_i = 10 kyr, τ_g = τ_G = 50 kyr, τ_F = 25 kyr, i0 = −0.75, i1 = 0 (variance units), a = 1.
 *
 * THE CO₂ COUPLING is the cited inception rule, never a regressor: Ganopolski, Winkelmann & Schellnhuber (2016) and
 * Talento, Willeit & Ganopolski (2024, eq. 5; public/input/glacial-inception-relation.json) — the critical summer-
 * maximum insolation at 65° N falls with CO₂ as smx65cr = α·ln(C/280) + β, α = −75 W m⁻² per ln unit. The i → g
 * threshold carries that SLOPE in the forcing's own variance units ABOVE the reference CO₂ — the regime the rule was
 * built to extrapolate into: i0(t) = i0_ref + (α/σ_smx)·max(0, ln(C(t)/C_ref)). Below the reference the record's own
 * switch level stands: every past inception happened from an interglacial at CO₂ near the reference, so the level
 * already carries them; applied at glacial CO₂ it raised the threshold above the termination level i1 while the
 * record's CO₂ still lagged a termination in progress, and the regimes flickered (measured 2026-12-16 at 754 ka: the
 * oldest termination lost, R² 0.63 → 0.54). The reference level i0_ref is the regime switch's (Paillard's event),
 * the source's value — the rule's β is the level at which 15 m of ice have ALREADY grown, a different event (the
 * plan-70 survey measured Paillard's −0.75 sd at 476 W m⁻² on this forcing against the rule's 465 ± 6). ONE forcing
 * for the model and the rule: smx65 of date, the orbital-histories exporter's column (Paillard: another insolation
 * curve "with only minor adjustments").
 *
 * THE INTEGRATION: the 1-kyr grid of the model's own histories; the transitions tested at each node before its step;
 * the step EXACT for F linear between nodes (the forcing is read linearly on its grid, so the step is the equation's
 * solution, not a scheme); time runs forward = the age in kyr BP decreasing, ages NEGATIVE ahead of J2000. Pure in
 * its inputs, visit-order independent. The ice in the record's metres by ONE line, SL(t) = SL₀ + SL₁·v(t) (the
 * sea-level stack's convention, metres relative to present, ice ABOVE present = −ΔSL).
 *
 * The fitter (packages/fitting/src/ice-threshold-fit.cjs) runs THIS module for the hindcast on the full histories and
 * writes the shipped set (data/ice-threshold-fit.json → FITTED_COEFFICIENTS.ICE_THRESHOLD, the state at J2000
 * included); the GIA channel (climate/gia-channel.cjs) runs THIS module from that state on the forward forcing — so
 * the channel's forward ≡ the fit artifact's forward table by construction, gated.
 */
'use strict';

const { interpAscending, interpMonotoneCubic } = require('./ice-response.cjs');

/** the regimes and their reference volumes (the source: v_i = 0, v_g = v_G = 1) */
const REGIME_VOLUME = Object.freeze({ i: 0, g: 1, G: 1 });
/** the g → G threshold, the source's unit (v_max = 1) */
const V_MAX = 1;

/** Paillard's smoothed truncation. @param {number} x @param {number} a */
const truncate = (x, a) => 0.5 * (x + Math.sqrt(4 * a * a + x * x));

/** mean and population sd of a series. @param {ArrayLike<number>} s */
function meanSd(s) {
  let m = 0; for (let i = 0; i < s.length; i++) m += s[i]; m /= s.length;
  let v = 0; for (let i = 0; i < s.length; i++) v += (s[i] - m) ** 2;
  return { mean: m, sd: Math.sqrt(v / s.length) };
}

/**
 * The normalisation of a forcing on a window: the raw series' mean and sd, and the truncated series' mean and sd —
 * the four numbers the shipped set carries so the evaluator needs no window.
 * @param {(tKyrBP: number) => number} forcingAt @param {[number, number]} windowKyr @param {number} a @param {number} [stepKyr]
 */
function normalisationOn(forcingAt, windowKyr, a, stepKyr = 1) {
  const raw = [];
  for (let t = windowKyr[0]; t <= windowKyr[1] + 1e-9; t += stepKyr) raw.push(forcingAt(t));
  const r = meanSd(raw);
  const tr = meanSd(raw.map((x) => truncate((x - r.mean) / r.sd, a)));
  return { forcingMeanWm2: r.mean, forcingSdWm2: r.sd, truncatedMean: tr.mean, truncatedSd: tr.sd };
}

/**
 * @typedef {{ i0RefSd: number, i1Sd: number, tauIKyr: number, tauGKyr: number, tauFKyr: number, truncationA: number,
 *   forcingMeanWm2: number, forcingSdWm2: number, truncatedMean: number, truncatedSd: number,
 *   co2SlopeWm2PerLn: number, co2RefPpm: number }} IceThresholdParams
 */

/**
 * The model on a forcing and a CO₂ of date.
 * @param {{ params: IceThresholdParams, forcingAt: (tKyrBP: number) => number, co2At: (tKyrBP: number) => number }} o
 */
function createIceThresholdModel({ params: P, forcingAt, co2At }) {
  /** the normalised insolation, variance units. @param {number} t */
  const xAt = (t) => (forcingAt(t) - P.forcingMeanWm2) / P.forcingSdWm2;
  /** the truncated, renormalised forcing of the volume equation. @param {number} t */
  const fAt = (t) => (truncate(xAt(t), P.truncationA) - P.truncatedMean) / P.truncatedSd;
  /** the i → g threshold of date: the reference level shifted by the rule's CO₂ slope above the reference CO₂ only. @param {number} t */
  const i0At = (t) => P.i0RefSd + (P.co2SlopeWm2PerLn / P.forcingSdWm2) * Math.max(0, Math.log(co2At(t) / P.co2RefPpm));
  const tau = { i: P.tauIKyr, g: P.tauGKyr, G: P.tauGKyr };

  /**
   * One exact step of dv/dt = (v_R − v)/τ_R − F/τ_F over h with F linear from F0 to F1.
   * u = v − v_R: u(h) = u0·E − (1/τ_F)·[F0·τ_R·(1 − E) + (F1 − F0)/h·(τ_R·h − τ_R²·(1 − E))], E = e^(−h/τ_R).
   * @param {number} v @param {'i'|'g'|'G'} R @param {number} F0 @param {number} F1 @param {number} h
   */
  const step = (v, R, F0, F1, h) => {
    const tR = tau[R], vR = REGIME_VOLUME[R];
    const E = Math.exp(-h / tR), oneMinusE = 1 - E;
    const slope = (F1 - F0) / h;
    return vR + (v - vR) * E - (F0 * tR * oneMinusE + slope * (tR * h - tR * tR * oneMinusE)) / P.tauFKyr;
  };

  /**
   * Run from an age to a younger one (time forward), the transitions tested at each node BEFORE its step.
   * @param {{ startKyrBP: number, endKyrBP: number, regime: 'i'|'g'|'G', v: number, stepKyr?: number }} o
   * @returns {{ tKyrBP: Float64Array, v: Float64Array, regime: string[], transitions: { tKyrBP: number, from: string, to: string }[], regimeAtEnd: 'i'|'g'|'G', vAtEnd: number }}
   */
  const run = ({ startKyrBP, endKyrBP, regime, v, stepKyr = 1 }) => {
    const n = Math.round((startKyrBP - endKyrBP) / stepKyr) + 1;
    const tKyrBP = new Float64Array(n), vv = new Float64Array(n), rr = new Array(n);
    /** @type {{ tKyrBP: number, from: string, to: string }[]} */
    const transitions = [];
    /** @type {'i'|'g'|'G'} */ let R = regime;
    let F0 = fAt(startKyrBP);
    for (let k = 0; k < n; k++) {
      const t = startKyrBP - k * stepKyr;
      const x = xAt(t);
      if (R === 'i' && x < i0At(t)) { transitions.push({ tKyrBP: t, from: 'i', to: 'g' }); R = 'g'; }
      else if (R === 'g' && v > V_MAX) { transitions.push({ tKyrBP: t, from: 'g', to: 'G' }); R = 'G'; }
      else if (R === 'G' && x > P.i1Sd) { transitions.push({ tKyrBP: t, from: 'G', to: 'i' }); R = 'i'; }
      tKyrBP[k] = t; vv[k] = v; rr[k] = R;
      if (k < n - 1) { const F1 = fAt(t - stepKyr); v = step(v, R, F0, F1, stepKyr); F0 = F1; }
    }
    return { tKyrBP, v: vv, regime: rr, transitions, regimeAtEnd: R, vAtEnd: v };
  };

  return Object.freeze({ xAt, fAt, i0At, step, run, params: P });
}

/**
 * The forecast AHEAD of J2000 per CO₂ scenario, from the shipped state at J2000 on the forward forcing — the GIA
 * channel's reader and the fit artifact's forward table share this constructor.
 * @param {{ shipped: IceThresholdParams & { seaLevelInterceptM: number, seaLevelPerUnitM: number, stateJ2000: { regime: 'i'|'g'|'G', v: number } },
 *   histories: { tKyrBP: number[], smx65Wm2: number[] }, co2: { scenarioAt: (id: string, t: number) => number, scenarioIds: string[] }, endKyrBP?: number }} o
 */
function createIceThresholdForecast({ shipped, histories, co2, endKyrBP }) {
  const reach = endKyrBP ?? histories.tKyrBP[0];
  const forcingAt = (/** @type {number} */ t) => interpAscending(t, histories.tKyrBP, histories.smx65Wm2);
  /** @type {Map<string, ReturnType<ReturnType<typeof createIceThresholdModel>['run']>>} */
  const runs = new Map();
  /** @type {Map<string, Float64Array>} the run's kyr-ahead axis (ascending), per scenario */
  const aheadAxes = new Map();
  const runFor = (/** @type {string} */ id) => {
    let r = runs.get(id);
    if (!r) {
      const model = createIceThresholdModel({ params: shipped, forcingAt, co2At: (t) => co2.scenarioAt(id, t) });
      r = model.run({ startKyrBP: 0, endKyrBP: reach, regime: shipped.stateJ2000.regime, v: shipped.stateJ2000.v });
      runs.set(id, r);
      aheadAxes.set(id, r.tKyrBP.map((t) => -t));
    }
    return r;
  };
  const vJ2000 = shipped.stateJ2000.v;
  /** the volume, the source's unit, read C¹ between the run's 1-kyr nodes (the exact step leaves a smooth v between
   *  nodes; a chord read is a staircase in the load's rate — doc 111 §1.67's C¹ rule, the records' instrument).
   *  @param {string} id @param {number} tKyrBP (≤ 0) */
  const vAt = (id, tKyrBP) => {
    const r = runFor(id);
    const axis = /** @type {Float64Array} */ (aheadAxes.get(id));
    const p = -tKyrBP;   // kyr ahead
    if (p <= 0) return r.v[0];
    if (p >= axis[axis.length - 1]) return r.v[r.v.length - 1];
    return interpMonotoneCubic(p, axis, r.v);
  };
  /** the sea level of the record's line, metres relative to present. @param {string} id @param {number} tKyrBP */
  const seaLevelMetresAt = (id, tKyrBP) => shipped.seaLevelInterceptM + shipped.seaLevelPerUnitM * vAt(id, tKyrBP);
  /** the ice ABOVE the J2000 state, metres of sea-level equivalent (the channel's load convention). @param {string} id @param {number} tKyrBP */
  const loadMetresRelJ2000At = (id, tKyrBP) => -(seaLevelMetresAt(id, tKyrBP) - (shipped.seaLevelInterceptM + shipped.seaLevelPerUnitM * vJ2000));
  /** the first i → g ahead, kyr ahead, or null inside the reach. @param {string} id */
  const inceptionKyrAhead = (id) => { const t = runFor(id).transitions.find((x) => x.to === 'g'); return t ? -t.tKyrBP : null; };
  /** the regime of date ahead. @param {string} id @param {number} tKyrBP */
  const regimeAt = (id, tKyrBP) => { const r = runFor(id); const p = Math.min(r.regime.length - 1, Math.max(0, Math.round(-tKyrBP))); return r.regime[p]; };
  return Object.freeze({ vAt, seaLevelMetresAt, loadMetresRelJ2000At, inceptionKyrAhead, regimeAt, runFor, reachKyrBP: reach });
}

module.exports = { REGIME_VOLUME, V_MAX, truncate, meanSd, normalisationOn, createIceThresholdModel, createIceThresholdForecast };
