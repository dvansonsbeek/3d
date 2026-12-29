// THE ICE THRESHOLD FIT — the GIA channel's ice volume AHEAD of J2000 as Paillard's (1998) three-regime threshold
// model on the model's own summer-maximum insolation of date (holisticuniverse plan 70; the form's one home
// @essrt/physics climate/ice-threshold-model.cjs, which the channel runs too).
//
// THE HINDCAST: the model from 1 Myr BP (the source's start: the g regime, v₀ = 0.75) to J2000 on the model's own
// histories (data/t7-model-orbital-histories.json, smx65 of date) with the MEASURED CO₂ (EPICA; CenCO2PIP's coarse
// bins for the warm-up before 800 ka) in the inception threshold's CO₂ slope (the cited rule's α,
// public/input/glacial-inception-relation.json), scored on the sea-level stack (Spratt & Lisiecki 2016, metres) over
// 0–800 ka through ONE line SL = SL₀ + SL₁·v by ordinary least squares. THE SHIPPED PARAMETERS ARE THE SOURCE'S OWN
// (i0 −0.75, i1 0 variance units; τ_i 10, τ_g = τ_G 50, τ_F 25 kyr; a 1 — "no attempt was made to tune the model"):
// the scan over the source's robust ranges (i0 −0.97…−0.64, i1 −0.23…0.32; τ_g 47–57, τ_F 23–29; a 0.54–1.66) is
// the artifact's DIAGNOSTIC — measured first (plan 70, 2026-12-16): its maximum of R² sits at the EDGE of every range
// (i0 −0.97, τ_g 47, τ_F 29, a 1.66) for +0.06 of R², the greedy result a fitter never ships (CLAUDE.md), and a
// parameter the source fixes is not a parameter (doc 111 §1.57). What is fitted here is the record's: the metre line,
// the window's normalisation, the J2000 state.
//
// RECORDED, never fitted: the rule's CO₂ slope; the source's five parameters. RECORDED AT PHYSICAL PRECISION (doc 111 §1.32 — the fit sits in
// the cascade loop through the channel and the ΔT fit): the window's normalisation (the forcing's mean and sd at
// 1e-4 W m⁻², the truncated series' at 1e-6), the metre line at 1 mm, the state at J2000 (v at 1e-6), the scores at
// 1e-4 (an R² at six decimals moved under 1e-4 W m⁻² of forcing noise while no switch and no shipped value moved —
// the loop's-grain measurement of 2026-12-28) — a re-run on identical physics writes identical content.
//
// THE RULES (plan 70 §3), printed and recorded: (1) the fitted switch level in W m⁻² above the rule's β (the switch
// precedes the 15-m state); (2) the stack's terminations (mid-rise instants) each matched by the model's mid-rise
// within ±6 kyr, none missed; (3) R² ≥ the orbital line's (the ice-response record's scores.L.r2); (4) ahead, the
// rule's inception year 0–20 kyr after the model's switch, per scenario. The cross windows (the 41-kyr world) are
// recorded on LR04 with the coarse CO₂, not gated.
//
// THE FORWARD: the same model from the J2000 state under each CO₂ scenario (public/input/co2-scenarios.json) to the
// forcing's reach, the per-scenario tables at 1 kyr in the record's metres — the channel runs the one-home evaluator
// from the same state on the same forcing, so its forward ≡ these tables (gated).
//
// REFUSES TO WRITE unless the Python instrument (scripts/ice_threshold_score.py — the same automaton, the same exact
// step, numpy) reproduces the shipped set's hindcast R², its transitions and its forward: the two-source rule on a fit.
//
//   node tools/fit/ice-threshold-fit.js            print the scan's maximum, the rules, the forward
//   node tools/fit/ice-threshold-fit.js --write    cross-check, then write data/ice-threshold-fit.json (an `inputs` block)
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const { buildInputsBlock } = require(path.join(ROOT, 'tools/lib/artifact-inputs.js'));
const { mergeOrbitalHistories, createCo2OfDate, interpAscending } = require(path.join(ROOT, 'packages/physics/src/climate/ice-response.cjs'));
const { normalisationOn, createIceThresholdModel, createIceThresholdForecast } = require(path.join(ROOT, 'packages/physics/src/climate/ice-threshold-model.cjs'));

const SELF_REL = 'packages/fitting/src/ice-threshold-fit.cjs';
const FORM_REL = 'packages/physics/src/climate/ice-threshold-model.cjs';
const PY_REL = 'scripts/ice_threshold_score.py';
const GEN = 'node tools/fit/ice-threshold-fit.js --write';
const OUT_REL = 'data/ice-threshold-fit.json';
// the hindcast's series — a FIGURE's data (the Climate Analysis forward tab draws it behind today), its own file so the
// model's record, which every bank declares by content, carries only what the model runs on
const OUT_HINDCAST_REL = 'data/ice-threshold-hindcast.json';
const STACK_REL = 'data/spratt-lisiecki-2016-sea-level.txt';
const LR04_REL = 'data/lr04-stack.txt';
const HIST_REL = 'data/t7-model-orbital-histories.json';
const FWD_REL = 'data/model-orbital-histories-forward.json';
const EPICA_REL = 'public/input/epica-co2-data.json';
const CENCO2_REL = 'public/input/cenco2pip-data.json';
const SCEN_REL = 'public/input/co2-scenarios.json';
const RULE_REL = 'public/input/glacial-inception-relation.json';
const ICE_RESPONSE_REL = 'data/ice-response-fit.json';   // the orbital line's score (rule 3) and the rule's inception years (rule 4)
const INPUTS = [STACK_REL, LR04_REL, HIST_REL, FWD_REL, EPICA_REL, CENCO2_REL, SCEN_REL, RULE_REL, ICE_RESPONSE_REL, SELF_REL, FORM_REL, PY_REL];

const WINDOW_KYR = /** @type {[number, number]} */ ([0, 800]);
// The warm-up: the source starts at 1 Myr BP in g with v₀ = 0.75 — on HIS forcing's phase. On the model's own forcing
// that one start misplaces the first two transitions (T9 at 754 instead of 793 ka; the source's own caveat: "starting
// in the wrong regime, the next two transitions are eventually misplaced, but the model rapidly recovers"); every start
// from 1100 to 5000 ka in ANY regime gives one and the same hindcast (measured 2026-12-16). The model's memory is its
// slow time τ_g; the run starts 1.2 Myr before the window, where the state no longer matters.
const WARMUP_START_KYR = 2000;
const START_STATE = { regime: /** @type {'g'} */ ('g'), v: 0.75 };   // the source's state, at the earlier start
const TAU_I_KYR = 10;                           // the source's (any value 0–15)
/** the source's own parameters — the SHIPPED set (Paillard 1998, Fig. 3; Paillard 2001, Fig. 13) */
const SOURCE = { i0: -0.75, i1: 0, tauG: 50, tauF: 25, a: 1 };
const CO2_REF = 280;
const FORWARD_END_KYR_AHEAD = 1000;
const TERMINATION_RATE_M_PER_KYR = 6;           // the stack's terminations: rise-rate peaks above this, 40 kyr apart
const TERMINATION_SEPARATION_KYR = 40;
const RULE2_TOL_KYR = 6;
const RULE4_WINDOW_KYR = [0, 20];
const PRECISION = { forcingWm2: 4, truncated: 6, metres: 3, state: 6, score: 4 };
const CROSS_TOL = 1e-9;
/** the scan, the source's robust ranges as integer grids (the shipped values are exact decimals) */
const SCAN = {
  i0: { from: -0.97, to: -0.64, step: 0.03 },
  i1: { from: -0.23, to: 0.32, step: 0.05 },
  tauG: { from: 47, to: 57, step: 1 },
  tauF: { from: 23, to: 29, step: 1 },
  a: { from: 0.54, to: 1.66, step: 0.08 },
};
const grid = (/** @type {{from: number, to: number, step: number}} */ s) => { const out = []; const n = Math.round((s.to - s.from) / s.step); for (let k = 0; k <= n; k++) out.push(Number((s.from + k * s.step).toFixed(6))); return out; };

const readJson = (/** @type {string} */ rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const recordAt = (/** @type {number} */ v, /** @type {number} */ d) => Number(v.toFixed(d));

function loadStack() {
  const ageKyr = [], metres = [];
  for (const line of fs.readFileSync(path.join(ROOT, STACK_REL), 'utf8').split('\n')) {
    if (line.startsWith('#') || line.startsWith('age_')) continue;
    const p = line.trim().split(/\s+/);
    if (p.length < 6) continue;
    const a = Number(p[0]), v = Number(p[5]);
    if (Number.isFinite(a) && Number.isFinite(v)) { ageKyr.push(a); metres.push(v); }
  }
  return { ageKyr, metres };
}
function loadLr04() {
  const ages = [], vals = [];
  for (const line of fs.readFileSync(path.join(ROOT, LR04_REL), 'utf8').split('\n')) {
    const p = line.trim().split(/\s+/);
    if (p.length < 2) continue;
    const a = Number(p[0]), v = Number(p[1]);
    if (Number.isFinite(a) && Number.isFinite(v)) { ages.push(a); vals.push(v); }
  }
  return { ages, vals };
}
/** ordinary least squares of y on [1, x]: intercept and slope, and R² */
function line(x, y) {
  const n = x.length; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  const b1 = sxy / sxx, b0 = my - b1 * mx;
  let sr = 0; for (let i = 0; i < n; i++) sr += (y[i] - b0 - b1 * x[i]) ** 2;
  return { b0, b1, r2: syy > 0 ? 1 - sr / syy : NaN };
}
/** the mid-rise instants of a series on an integer grid (ages descending in time): the age at which, inside each
 *  rise around a rate peak, the series crosses the mean of the preceding minimum and the following maximum.
 *  @param {(k: number) => number} valueAt (sea level, metres: a termination RISES) @param {number} lo @param {number} hi */
function terminations(valueAt, lo, hi) {
  const rate = [];
  for (let k = lo + 2; k <= hi - 2; k++) rate.push({ t: k, r: (valueAt(k - 2) - valueAt(k + 2)) / 4 });
  const peaks = rate.filter((p, i) => p.r > TERMINATION_RATE_M_PER_KYR && (i === 0 || p.r >= rate[i - 1].r) && (i === rate.length - 1 || p.r >= rate[i + 1].r));
  /** @type {{t: number, r: number}[]} */ const sep = [];
  for (const p of peaks) { if (!sep.length || p.t - sep[sep.length - 1].t > TERMINATION_SEPARATION_KYR) sep.push(p); else if (p.r > sep[sep.length - 1].r) sep[sep.length - 1] = p; }
  return sep.map((p) => midRiseAt(valueAt, p.t, lo, hi));
}
/** the mid-rise instant around an age: walk older to the local minimum, younger to the local maximum, cross their mean */
function midRiseAt(valueAt, t0, lo, hi) {
  let tMin = t0; while (tMin + 1 <= hi && valueAt(tMin + 1) <= valueAt(tMin)) tMin++;
  let tMax = t0; while (tMax - 1 >= lo && valueAt(tMax - 1) >= valueAt(tMax)) tMax--;
  const mid = 0.5 * (valueAt(tMin) + valueAt(tMax));
  for (let t = tMin; t > tMax; t--) {
    const v0 = valueAt(t), v1 = valueAt(t - 1);
    if (v0 <= mid && v1 >= mid) return v1 === v0 ? t : t - (mid - v0) / (v1 - v0);
  }
  return t0;
}

function main() {
  const WRITE = process.argv.includes('--write');
  const stack = loadStack(), lr04 = loadLr04(), rule = readJson(RULE_REL), iceResponse = readJson(ICE_RESPONSE_REL);
  const hist = mergeOrbitalHistories(readJson(HIST_REL), readJson(FWD_REL));
  const co2 = createCo2OfDate({ epica: readJson(EPICA_REL), cenco2pip: readJson(CENCO2_REL), scenarios: readJson(SCEN_REL) });
  const forcingAt = (/** @type {number} */ t) => interpAscending(t, hist.tKyrBP, hist.smx65Wm2);
  const stackAt = (/** @type {number} */ t) => interpAscending(t, stack.ageKyr, stack.metres);
  const alpha = rule.shipped.alphaWm2, beta = rule.shipped.betaWm2;

  // ── the scan: the hindcast R² on the stack per parameter set (the normalisation depends on a only) ──
  const normByA = new Map();
  for (const a of [...grid(SCAN.a), SOURCE.a]) if (!normByA.has(a)) normByA.set(a, normalisationOn(forcingAt, WINDOW_KYR, a));
  const scoreOf = (/** @type {{i0: number, i1: number, tauG: number, tauF: number, a: number}} */ P) => {
    const norm = normByA.get(P.a);
    const params = { i0RefSd: P.i0, i1Sd: P.i1, tauIKyr: TAU_I_KYR, tauGKyr: P.tauG, tauFKyr: P.tauF, truncationA: P.a, ...norm, co2SlopeWm2PerLn: alpha, co2RefPpm: CO2_REF };
    const model = createIceThresholdModel({ params, forcingAt, co2At: co2.measuredAt });
    const run = model.run({ startKyrBP: WARMUP_START_KYR, endKyrBP: 0, regime: START_STATE.regime, v: START_STATE.v });
    const k0 = WARMUP_START_KYR - WINDOW_KYR[1];
    const v = [], y = [];
    for (let k = k0; k < run.v.length; k++) { v.push(run.v[k]); y.push(stackAt(run.tKyrBP[k])); }
    const l = line(v, y);
    return { params, run, line: l };
  };
  /** @type {{P: any, r2: number}[]} */ const scan = [];
  let best = null;
  for (const a of grid(SCAN.a)) for (const tauF of grid(SCAN.tauF)) for (const tauG of grid(SCAN.tauG)) for (const i1 of grid(SCAN.i1)) for (const i0 of grid(SCAN.i0)) {
    const P = { i0, i1, tauG, tauF, a };
    const s = scoreOf(P);
    scan.push({ P, r2: s.line.r2 });
    if (!best || s.line.r2 > best.r2) best = { P, r2: s.line.r2 };
  }
  const atEdge = Object.entries(SCAN).filter(([k, s]) => Math.abs(best.P[k] - s.from) < 1e-9 || Math.abs(best.P[k] - s.to) < 1e-9).map(([k]) => k);
  const sourceRun = scoreOf(SOURCE);

  // ── the shipped set — the source's parameters; the record's numbers recorded at physical precision, re-scored ON the recorded set ──
  const n = sourceRun.params;
  const shipped = {
    form: "Paillard (1998) second model: regimes i/g/G, i→g when x < i0(t), g→G when v > 1, G→i when x > i1; dv/dt = (v_R − v)/τ_R − F/τ_F; F = ½(x + √(4a² + x²)) renormalised; i0(t) = i0_ref + (α/σ)·ln(CO₂/280) — the cited rule's slope",
    forcing: 'smx65 of date, W m⁻² — the summer-maximum insolation at 65° N on the model\'s own orbital elements (the orbital-histories exporter)',
    parameters: 'the source\'s own (Paillard 1998 Fig. 3; 2001 Fig. 13) — the scan over its robust ranges is the diagnostic',
    windowKyr: WINDOW_KYR,
    i0RefSd: SOURCE.i0, i1Sd: SOURCE.i1, tauIKyr: TAU_I_KYR, tauGKyr: SOURCE.tauG, tauFKyr: SOURCE.tauF, truncationA: SOURCE.a,
    forcingMeanWm2: recordAt(n.forcingMeanWm2, PRECISION.forcingWm2), forcingSdWm2: recordAt(n.forcingSdWm2, PRECISION.forcingWm2),
    truncatedMean: recordAt(n.truncatedMean, PRECISION.truncated), truncatedSd: recordAt(n.truncatedSd, PRECISION.truncated),
    co2SlopeWm2PerLn: alpha, co2RefPpm: CO2_REF,
    seaLevelInterceptM: 0, seaLevelPerUnitM: 0, stateJ2000: { regime: 'i', v: 0 },
    startState: { kyrBP: WARMUP_START_KYR, ...START_STATE },
  };
  const modelS = createIceThresholdModel({ params: shipped, forcingAt, co2At: co2.measuredAt });
  const runS = modelS.run({ startKyrBP: WARMUP_START_KYR, endKyrBP: 0, regime: START_STATE.regime, v: START_STATE.v });
  const k0 = WARMUP_START_KYR - WINDOW_KYR[1];
  const vS = [], yS = [];
  for (let k = k0; k < runS.v.length; k++) { vS.push(runS.v[k]); yS.push(stackAt(runS.tKyrBP[k])); }
  const lineS = line(vS, yS);
  shipped.seaLevelInterceptM = recordAt(lineS.b0, PRECISION.metres);
  shipped.seaLevelPerUnitM = recordAt(lineS.b1, PRECISION.metres);
  shipped.stateJ2000 = { regime: runS.regimeAtEnd, v: recordAt(runS.vAtEnd, PRECISION.state) };
  const modelSeaLevelAt = (/** @type {number} */ t) => shipped.seaLevelInterceptM + shipped.seaLevelPerUnitM * runS.v[WARMUP_START_KYR - t];
  let sr = 0, ss = 0; { const my = yS.reduce((s, v) => s + v, 0) / yS.length; for (let i = 0; i < yS.length; i++) { sr += (yS[i] - shipped.seaLevelInterceptM - shipped.seaLevelPerUnitM * vS[i]) ** 2; ss += (yS[i] - my) ** 2; } }
  const r2Shipped = 1 - sr / ss;

  // ── the rules ──
  const i0RefWm2 = shipped.forcingMeanWm2 + shipped.i0RefSd * shipped.forcingSdWm2;
  const rule1 = { i0RefWm2, betaWm2: beta, pass: i0RefWm2 > beta && shipped.i0RefSd >= SCAN.i0.from && shipped.i0RefSd <= SCAN.i0.to };
  const termsRecord = terminations(stackAt, WINDOW_KYR[0], WINDOW_KYR[1]);
  const termsModel = terminations(modelSeaLevelAt, WINDOW_KYR[0], WINDOW_KYR[1]);
  const matches = termsRecord.map((tr) => { let bestD = null; for (const tm of termsModel) { const d = tm - tr; if (bestD === null || Math.abs(d) < Math.abs(bestD)) bestD = d; } return { recordKyr: recordAt(tr, 3), modelMinusRecordKyr: bestD === null ? null : recordAt(bestD, 3) }; });
  const extras = termsModel.filter((tm) => !termsRecord.some((tr) => Math.abs(tm - tr) <= RULE2_TOL_KYR)).map((t) => recordAt(t, 3));
  const rule2 = { tolKyr: RULE2_TOL_KYR, matches, extraModelTerminationsKyr: extras, pass: matches.every((m) => m.modelMinusRecordKyr !== null && Math.abs(m.modelMinusRecordKyr) <= RULE2_TOL_KYR) };
  const lineR2 = iceResponse.scores.L.r2;
  const rule3 = { r2: r2Shipped, orbitalLineR2: lineR2, pass: r2Shipped >= lineR2 };

  // the cross windows, recorded: the model as shipped over the 41-kyr world on LR04 (detrended), the coarse CO₂, an offset+amplitude refit
  const detrended = (/** @type {number} */ lo, /** @type {number} */ hi) => { const t = [], y = []; for (let k = lo; k <= hi; k++) { t.push(k); y.push(interpAscending(k, lr04.ages, lr04.vals)); } const l = line(t, y); return { t, y: y.map((v, i) => v - l.b0 - l.b1 * t[i]) }; };
  const cross = {};
  for (const [name, lo, hi] of [['inhg-mpt', 1000, 2700], ['pre-inhg', 2700, 5320]]) {
    const modelC = createIceThresholdModel({ params: shipped, forcingAt, co2At: co2.coarseAt });
    const r = modelC.run({ startKyrBP: hi + 200, endKyrBP: lo, regime: START_STATE.regime, v: START_STATE.v });
    const w = detrended(lo, hi);
    const vv = w.t.map((t) => r.v[hi + 200 - t]);
    cross[name] = { r2OffsetAmplitudeRefit: recordAt(line(vv, w.y).r2, PRECISION.score), linearFormL: iceResponse.scores.crossWindow[name].L };
  }

  // ── the forward per scenario, from the J2000 state ──
  const forecast = createIceThresholdForecast({ shipped, histories: hist, co2, endKyrBP: -FORWARD_END_KYR_AHEAD });
  const forward = {};
  const rule4 = { windowKyr: RULE4_WINDOW_KYR, byScenario: /** @type {Record<string, any>} */ ({}), pass: true };
  for (const id of co2.scenarioIds) {
    const r = forecast.runFor(id);
    const kyrAhead = [], seaLevelM = [], loadMetresRelJ2000 = [];
    for (let k = 0; k <= FORWARD_END_KYR_AHEAD; k++) { kyrAhead.push(k); seaLevelM.push(recordAt(forecast.seaLevelMetresAt(id, -k), PRECISION.metres)); loadMetresRelJ2000.push(recordAt(forecast.loadMetresRelJ2000At(id, -k), PRECISION.metres)); }
    forward[id] = { kyrAhead, seaLevelM, loadMetresRelJ2000, transitions: r.transitions.map((x) => ({ kyrAhead: -x.tKyrBP, from: x.from, to: x.to })) };
    const modelSwitch = forecast.inceptionKyrAhead(id);
    const ruleYear = iceResponse.inception.byScenario[id]?.beta ?? null;
    const gap = modelSwitch !== null && ruleYear !== null ? ruleYear - modelSwitch : null;
    const ok = gap === null ? true : gap >= RULE4_WINDOW_KYR[0] && gap <= RULE4_WINDOW_KYR[1];
    rule4.byScenario[id] = { modelSwitchKyrAhead: modelSwitch, ruleInceptionKyrAhead: ruleYear, ruleMinusModelKyr: gap, pass: ok };
    if (!ok) rule4.pass = false;
  }

  // ── print ──
  const f = (/** @type {number} */ v, d = 3) => Number.isFinite(v) ? v.toFixed(d) : 'NaN';
  console.log(`ice-threshold fit — Paillard (1998) on the model's own smx65, scored on the sea-level stack ${WINDOW_KYR[0]}–${WINDOW_KYR[1]} ka (${scan.length} parameter sets scanned)`);
  console.log(`  shipped: i0_ref ${shipped.i0RefSd} sd (${f(i0RefWm2, 1)} W/m²; the rule's β ${beta}), i1 ${shipped.i1Sd}, τ_i ${TAU_I_KYR}, τ_g = τ_G ${shipped.tauGKyr}, τ_F ${shipped.tauFKyr} kyr, a ${shipped.truncationA}; the window's forcing ${f(shipped.forcingMeanWm2, 2)} ± ${f(shipped.forcingSdWm2, 2)} W/m²`);
  console.log(`  the metre line: SL = ${f(shipped.seaLevelInterceptM, 1)} + ${f(shipped.seaLevelPerUnitM, 1)}·v;  R² ${f(r2Shipped, 4)} (the orbital line ${f(lineR2, 3)});  the J2000 state: ${shipped.stateJ2000.regime}, v ${shipped.stateJ2000.v}`);
  console.log(`  the scan (diagnostic, ${scan.length} sets): maximum R² ${f(best.r2, 4)} at i0 ${best.P.i0}, i1 ${best.P.i1}, τ_g ${best.P.tauG}, τ_F ${best.P.tauF}, a ${best.P.a} — at the range's edge in ${atEdge.join(', ') || 'none'}; +${f(best.r2 - r2Shipped, 3)} over the source's set, not shipped`);
  console.log(`  rule 1 (the switch level above the rule's inception level): ${rule1.pass ? 'PASS' : 'FAIL'} — ${f(i0RefWm2, 1)} > ${beta} W/m²`);
  console.log(`  rule 2 (terminations, mid-rise, ±${RULE2_TOL_KYR} kyr): ${rule2.pass ? 'PASS' : 'FAIL'} — ${matches.map((m) => `${m.recordKyr}${m.modelMinusRecordKyr === null ? '(none)' : (m.modelMinusRecordKyr >= 0 ? '+' : '') + m.modelMinusRecordKyr}`).join(' ')} (model − record, kyr); extra model terminations: ${extras.join(', ') || 'none'}`);
  console.log(`  rule 3 (R² ≥ the orbital line's): ${rule3.pass ? 'PASS' : 'FAIL'} — ${f(r2Shipped, 4)} vs ${f(lineR2, 4)}; the cross windows (recorded): ${Object.entries(cross).map(([k, v]) => `${k} ${f(v.r2OffsetAmplitudeRefit, 3)} (L ${f(v.linearFormL, 3)})`).join(', ')}`);
  console.log(`  rule 4 (the rule's inception 0–20 kyr after the model's switch): ${rule4.pass ? 'PASS' : 'FAIL'}`);
  for (const [id, r] of Object.entries(rule4.byScenario)) console.log(`     ${id.padEnd(24)} switch ${r.modelSwitchKyrAhead ?? 'none'} / rule ${r.ruleInceptionKyrAhead ?? 'none'} / gap ${r.ruleMinusModelKyr ?? '—'} ${r.pass ? '✓' : '✗'}`);
  console.log(`  the hindcast's switches (kyr BP): ${runS.transitions.filter((x) => x.tKyrBP <= WINDOW_KYR[1]).map((x) => `${x.tKyrBP}${x.from}→${x.to}`).join(' ')}`);
  console.log(`  the forward at +10 / +50 / +100 / +200 kyr (the load relative to J2000, m s.l.e.): ${co2.scenarioIds.map((id) => `${id} ${f(forward[id].loadMetresRelJ2000[10], 1)} / ${f(forward[id].loadMetresRelJ2000[50], 1)} / ${f(forward[id].loadMetresRelJ2000[100], 1)} / ${f(forward[id].loadMetresRelJ2000[200], 1)}`).join('; ')}`);

  if (!WRITE) return;
  // ── the cross-check: the Python instrument on the shipped set ──
  let py;
  try {
    const out = execFileSync('python3', [path.join(ROOT, PY_REL), '--json'], { cwd: ROOT, encoding: 'utf8', input: JSON.stringify({ shipped, scenario: co2.drawnScenarioId, forwardEndKyrAhead: FORWARD_END_KYR_AHEAD }), maxBuffer: 64 * 1024 * 1024 });
    py = JSON.parse(out.slice(out.indexOf('\n{') + 1));
  } catch (e) { console.log(`✗ REFUSING TO WRITE: the Python instrument did not run (${String(e.message).slice(0, 300)})`); process.exit(1); }
  const drawn = co2.drawnScenarioId;
  const checks = [
    ['hindcast.r2', py.hindcast.r2, r2Shipped, CROSS_TOL],
    ['hindcast.vJ2000', py.hindcast.vJ2000, runS.vAtEnd, CROSS_TOL],
    ['hindcast.transitions', py.hindcast.transitions.join(','), runS.transitions.map((x) => `${x.tKyrBP}${x.to}`).join(','), 'exact'],
    ['forward.load@100', py.forward.loadMetresRelJ2000[100], forecast.loadMetresRelJ2000At(drawn, -100), 1e-6],
    ['forward.load@500', py.forward.loadMetresRelJ2000[500], forecast.loadMetresRelJ2000At(drawn, -500), 1e-6],
    ['forward.transitions', py.forward.transitions.join(','), forward[drawn].transitions.map((x) => `${x.kyrAhead}${x.to}`).join(','), 'exact'],
  ];
  const bad = checks.filter(([, a, b, tol]) => (tol === 'exact' ? a !== b : !(Math.abs(/** @type {number} */ (a) - /** @type {number} */ (b)) <= /** @type {number} */ (tol))));
  if (bad.length) { console.log('✗ REFUSING TO WRITE: the Python instrument disagrees — ' + bad.map(([k, a, b]) => `${k} ${a} vs ${b}`).join('; ')); process.exit(1); }
  console.log(`  cross-check: the Python instrument reproduces the hindcast R², the J2000 state, every switch and the forward — ✓`);

  const out = {
    _description: `The ice threshold fit (plan 70; the form's one home climate/ice-threshold-model.cjs): Paillard's (1998) three-regime model on the model's own summer-maximum insolation at 65° N of date, the i→g threshold shifted by the cited inception rule's CO₂ slope (public/input/glacial-inception-relation.json), the hindcast from 1 Myr BP scored on the sea-level stack (Spratt & Lisiecki 2016) over 0–800 ka through one metre line; the parameters scanned on the source's own robust ranges, the SHIPPED set the scan's maximum (under 'shipped', its primaries at physical precision, the J2000 state included); 'rules' the pre-registered readings of plan 70 §3; 'forward' the same model from the J2000 state under each CO₂ scenario (public/input/co2-scenarios.json) to +${FORWARD_END_KYR_AHEAD} kyr at 1 kyr — the GIA channel runs the one-home evaluator from the same state, so its forward ≡ these tables. Cross-checked against scripts/ice_threshold_score.py before writing. Regenerate: ${GEN}`,
    shipped,
    scores: { r2: recordAt(r2Shipped, PRECISION.score), orbitalLineR2: lineR2, crossWindow: cross, recordSdM: recordAt(Math.sqrt(ss / yS.length), PRECISION.metres) },
    rules: { rule1, rule2, rule3: { ...rule3, r2: recordAt(r2Shipped, PRECISION.score) }, rule4 },
    hindcast: { transitions: runS.transitions.map((x) => ({ kyrBP: x.tKyrBP, from: x.from, to: x.to })), terminationsRecordKyr: termsRecord.map((t) => recordAt(t, 3)), terminationsModelKyr: termsModel.map((t) => recordAt(t, 3)) },
    diagnostic: { scanTop: scan.sort((p, q) => q.r2 - p.r2).slice(0, 10).map((s) => ({ ...s.P, r2: recordAt(s.r2, PRECISION.score) })), scanSize: scan.length, scan: SCAN, scanMaximumAtRangeEdge: atEdge, scanGainOverSourceR2: recordAt(best.r2 - r2Shipped, PRECISION.score) },
    forward,
    inputs: buildInputsBlock(GEN, INPUTS),
  };
  fs.writeFileSync(path.join(ROOT, OUT_REL), JSON.stringify(out, null, 1) + '\n');
  console.log(`  ✓ wrote ${OUT_REL}`);
  // the hindcast's sea level on the window at 1 kyr — the figure draws it behind today, in the record's ‰ through the
  // channel's own m/‰ line; nothing in the model reads this file
  const hindcast = {
    _description: `The ice threshold model's HINDCAST on the fit window (plan 70; the fit data/ice-threshold-fit.json, the form's one home climate/ice-threshold-model.cjs): the sea level of the record's line SL = SL₀ + SL₁·v at 1 kyr over ${WINDOW_KYR[0]}–${WINDOW_KYR[1]} ka, metres relative to present — a FIGURE's data (the Climate Analysis forward tab draws it behind today against LR04), not a model input: the record every bank declares carries only what the model runs on. Regenerate: ${GEN}`,
    windowKyr: WINDOW_KYR,
    kyrBP: Array.from({ length: WINDOW_KYR[1] - WINDOW_KYR[0] + 1 }, (_, k) => WINDOW_KYR[0] + k),
    seaLevelM: Array.from({ length: WINDOW_KYR[1] - WINDOW_KYR[0] + 1 }, (_, k) => recordAt(modelSeaLevelAt(WINDOW_KYR[0] + k), PRECISION.metres)),
    stackSeaLevelM: Array.from({ length: WINDOW_KYR[1] - WINDOW_KYR[0] + 1 }, (_, k) => recordAt(stackAt(WINDOW_KYR[0] + k), PRECISION.metres)),
    inputs: buildInputsBlock(GEN, INPUTS),
  };
  fs.writeFileSync(path.join(ROOT, OUT_HINDCAST_REL), JSON.stringify(hindcast, null, 1) + '\n');
  console.log(`  ✓ wrote ${OUT_HINDCAST_REL}`);
}

main();
