// THE ICE-RESPONSE FIT — the GIA channel's ice-volume driver as a RESPONSE to the model's own forcing with the
// CO₂ state (holisticuniverse plan 68 piece C; the owner's decision 2026-12-14: "proceed with the fitter"; plan 69 C
// moved the FORM to its one home, @essrt/physics climate/ice-response.cjs, which the channel evaluates too).
//
//   V(t) = a + b_e · e(t − τ) + b_ε · ε(t − τ) + b_p · e·sin ϖ(t − τ) + c · R_τc[ ln(C/280) ](t)
//
// on the model's OWN orbital histories (data/t7-model-orbital-histories.json — e, ε of date, the climatic precession
// e·sin ϖ from the moving equinox, the one-source movement's construction) against the LR04 benthic δ¹⁸O stack
// (Lisiecki & Raymo 2005) over the window where CO₂ is measured at ice-core resolution, 0–800 ka (Bereiter et al.
// 2015, public/input/epica-co2-data.json), the record on a 1-kyr grid and linearly detrended (plan 35's
// preprocessing). The forcing leads the proxy by τ (a lag: the forcing is smooth); the CO₂ forcing ln(C/280) goes
// through a critically damped relaxation of time τ_c (climate/ice-response relaxSeries — a scenario STEPS at its
// release and ice volume cannot; on the slowly varying record the relaxation has a lag's phase, so τ_c is fitted
// where a lead was). Both SCANNED (0–20 kyr); the amplitudes by ordinary least squares at each pair; the shipped set
// is the scan's maximum — ONE form, seven numbers — and the scan table is the artifact's diagnostic (CLAUDE.md: a
// fitter writes the SHIPPED term set, never a greedy search).
//
// MEASURED FIRST (scripts/ice_response_co2_score.py, 2026-12-14): the response with the measured CO₂ describes the
// window at R² 0.83 where the orbital response alone reaches 0.36; the SAME coefficients with CO₂ held at 280 ppm
// explain nothing — the whole gain is the state, which is why the forward V carries the CO₂ of a NAMED scenario
// (public/input/co2-scenarios.json) and never a constant pretending to be a prediction. The next glacial inception
// is NOT this form's to predict: it is the cited critical insolation–CO₂ rule's (public/input/
// glacial-inception-relation.json) on the model's forward summer-maximum insolation, a band over the rule's own
// ±6 W m⁻² — recorded here beside the fit so the registry's keys derive from one artifact.
//
// REFUSES TO WRITE unless the Python instrument's scores reproduce (the same preprocessing, the same scan, the same
// relaxation recursion): the in-window R² of L and of the response, the lag, τ_c and c — plan 35's instrument is
// the fitter's cross-check.
//
//   node tools/fit/ice-response-fit.js            print the fit, the two-way scores, the forward and the band
//   node tools/fit/ice-response-fit.js --write    cross-check against the Python instrument, then write
//                                                data/ice-response-fit.json (an `inputs` block: check:artifacts)
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const TOOLS_LIB = path.join(ROOT, 'tools', 'lib');
const { buildInputsBlock } = require(path.join(TOOLS_LIB, 'artifact-inputs.js'));
const { mergeOrbitalHistories, orbitalDesignRow, createCo2OfDate, relaxedLogCo2Series, createIceResponseEvaluator, interpAscending } = require(path.join(ROOT, 'packages/physics/src/climate/ice-response.cjs'));

const SELF_REL = 'packages/fitting/src/ice-response-fit.cjs';
const FORM_REL = 'packages/physics/src/climate/ice-response.cjs';
const GEN = 'node tools/fit/ice-response-fit.js --write';
const OUT_REL = 'data/ice-response-fit.json';
const LR04_REL = 'data/lr04-stack.txt';
const HIST_REL = 'data/t7-model-orbital-histories.json';
const FWD_REL = 'data/model-orbital-histories-forward.json';
const EPICA_REL = 'public/input/epica-co2-data.json';
const CENCO2_REL = 'public/input/cenco2pip-data.json';
const SCEN_REL = 'public/input/co2-scenarios.json';
const RULE_REL = 'public/input/glacial-inception-relation.json';
const INPUTS = [LR04_REL, HIST_REL, FWD_REL, EPICA_REL, CENCO2_REL, SCEN_REL, RULE_REL, SELF_REL, FORM_REL];

const WINDOW_KYR = [0, 800];
const CO2_REF = 280;
const LAGS_KYR = []; for (let l = 0; l <= 20.001; l += 0.5) LAGS_KYR.push(l);
const CO2_TAUS_KYR = []; for (let l = 0; l <= 20.001; l += 1) CO2_TAUS_KYR.push(l);
const FORWARD_END_KYR_AHEAD = 1000;   // the forward forcing's reach
const BETA_BAND_WM2 = 6;   // Talento, Willeit & Ganopolski 2024 eq. A19
const CROSS_TOL_R2 = 1e-6;

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

// ── the record: LR04 on the 1-kyr grid, linearly detrended on the window ──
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
/** ordinary least squares by the normal equations (Gaussian elimination with partial pivoting) */
function ols(X, y) {
  const n = X.length, p = X[0].length;
  const A = Array.from({ length: p }, () => new Array(p + 1).fill(0));
  for (let i = 0; i < n; i++) for (let a = 0; a < p; a++) { for (let b = 0; b < p; b++) A[a][b] += X[i][a] * X[i][b]; A[a][p] += X[i][a] * y[i]; }
  for (let c = 0; c < p; c++) {
    let piv = c; for (let r = c + 1; r < p; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    [A[c], A[piv]] = [A[piv], A[c]];
    for (let r = 0; r < p; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; for (let k = c; k <= p; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map((row, i) => row[p] / row[i]);
}
const dot = (row, beta) => row.reduce((s, v, i) => s + v * beta[i], 0);
function r2(y, yhat) {
  const m = y.reduce((s, v) => s + v, 0) / y.length;
  let ss = 0, sr = 0; for (let i = 0; i < y.length; i++) { ss += (y[i] - m) ** 2; sr += (y[i] - yhat[i]) ** 2; }
  return ss > 0 ? 1 - sr / ss : NaN;
}
function quantile(sorted, q) { const i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); }
function extremes(y, yhat) {
  const s = [...y].sort((a, b) => a - b), lo = quantile(s, 0.1), hi = quantile(s, 0.9);
  let rl = 0, nl = 0, rh = 0, nh = 0;
  for (let i = 0; i < y.length; i++) { if (y[i] <= lo) { rl += y[i] - yhat[i]; nl++; } if (y[i] >= hi) { rh += y[i] - yhat[i]; nh++; } }
  return [rl / nl, rh / nh];
}
function detrendedWindow(lr04, lo, hi) {
  const t = [], y = [];
  for (let k = lo; k <= hi + 1e-9; k += 1) { t.push(k); y.push(interpAscending(k, lr04.ages, lr04.vals)); }
  const beta = ols(t.map((k) => [1, k]), y);
  return { t, y: y.map((v, i) => v - beta[0] - beta[1] * t[i]) };
}

function main() {
  const WRITE = process.argv.includes('--write');
  const lr04 = loadLr04(), rule = readJson(RULE_REL);
  const hist = mergeOrbitalHistories(readJson(HIST_REL), readJson(FWD_REL));
  const co2 = createCo2OfDate({ epica: readJson(EPICA_REL), cenco2pip: readJson(CENCO2_REL), scenarios: readJson(SCEN_REL) });
  const at = (series, t) => interpAscending(t, hist.tKyrBP, series);
  const designL = (t, lag) => orbitalDesignRow(hist, t, lag);
  /** the relaxed CO₂ forcing on a window: the series runs from 100 kyr before the window's old edge to its young edge */
  const forcingOn = (co2At, lo, hi, tau) => relaxedLogCo2Series({ co2AtKyrBP: co2At, refPpm: CO2_REF, tauKyr: tau, startKyrBP: hi + 100, endKyrBP: lo });
  const designLC = (t, lag, series) => [...designL(t, lag), series.at(t)];
  const win = detrendedWindow(lr04, WINDOW_KYR[0], WINDOW_KYR[1]);

  // the orbital response alone (L) and the response with the state (LC): the scans
  let bestL = null;
  for (const lag of LAGS_KYR) { const X = win.t.map((t) => designL(t, lag)); const beta = ols(X, win.y); const rr = r2(win.y, X.map((row) => dot(row, beta))); if (!bestL || rr > bestL.r2) bestL = { r2: rr, lag, beta }; }
  let best = null; const scan = [];
  for (const tauc of CO2_TAUS_KYR) {
    const series = forcingOn(co2.measuredAt, WINDOW_KYR[0], WINDOW_KYR[1], tauc);
    for (const lag of LAGS_KYR) {
      const X = win.t.map((t) => designLC(t, lag, series));
      const beta = ols(X, win.y); const rr = r2(win.y, X.map((row) => dot(row, beta)));
      scan.push({ lag, tauc, r2: rr });
      if (!best || rr > best.r2) best = { r2: rr, lag, tauc, beta, series };
    }
  }
  const yLC = win.t.map((t) => dot(designLC(t, best.lag, best.series), best.beta));
  const yL = win.t.map((t) => dot(designL(t, bestL.lag), bestL.beta));
  const yHeld = win.t.map((t) => dot(designL(t, best.lag), best.beta.slice(0, 4)));   // the CO₂ term at 280 (ln = 0)
  const sd = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); };
  const crossScore = (yhat, yo) => { const m = yhat.reduce((s, v) => s + v, 0) / yhat.length; const X = yhat.map((v) => [1, v - m]); const b = ols(X, yo); return r2(yo, X.map((row) => dot(row, b))); };
  const cross = {};
  for (const [name, lo, hi] of [['inhg-mpt', 1000, 2700], ['pre-inhg', 2700, 5320]]) {
    const w = detrendedWindow(lr04, lo, hi);
    const coarse = forcingOn(co2.coarseAt, lo, hi, best.tauc);
    cross[name] = {
      L: crossScore(w.t.map((t) => dot(designL(t, bestL.lag), bestL.beta)), w.y),
      LC_coarse_co2: crossScore(w.t.map((t) => dot(designLC(t, best.lag, coarse), best.beta)), w.y),
      LC_co2_held: crossScore(w.t.map((t) => dot(designL(t, best.lag), best.beta.slice(0, 4))), w.y),
    };
  }
  const scores = {
    window_kyr: WINDOW_KYR,
    L: { r2: bestL.r2, lagKyr: bestL.lag, extremes: extremes(win.y, yL), residualSd: sd(win.y.map((v, i) => v - yL[i])) },
    LC: { r2: best.r2, lagKyr: best.lag, co2RelaxationKyr: best.tauc, extremes: extremes(win.y, yLC), residualSd: sd(win.y.map((v, i) => v - yLC[i])) },
    LC_co2_held_at_280: { r2: r2(win.y, yHeld), r2_offset_amplitude_refit: crossScore(yHeld, win.y), extremes: extremes(win.y, yHeld) },
    recordSd: sd(win.y),
    crossWindow: cross,
  };
  const shipped = { form: 'a + b_e·e + b_ε·ε + b_p·e·sinϖ (at t − τ) + c·R_τc[ln(C/280)] (the CO₂ forcing through a critically damped relaxation of time τ_c)', window_kyr: WINDOW_KYR, proxy: 'LR04 benthic δ¹⁸O, linearly detrended on the window, ‰', co2RefPpm: CO2_REF,
    lagKyr: best.lag, co2RelaxationKyr: best.tauc, intercept: best.beta[0], b_e: best.beta[1], b_epsDeg: best.beta[2], b_eSinPeri: best.beta[3], c_lnCo2: best.beta[4] };
  // the forward V per scenario — THE ONE HOME's evaluator on the shipped set (the channel evaluates the same), 0 … +300 kyr every 10 kyr
  const evaluator = createIceResponseEvaluator({ shipped, histories: hist, co2, endKyrBP: -FORWARD_END_KYR_AHEAD });
  const forward = {};
  for (const id of co2.scenarioIds) {
    const kyrAhead = [], permil = [], co2Ppm = [];
    for (let k = 0; k <= 300; k += 10) { kyrAhead.push(k); permil.push(evaluator.vPermilAt(id, -k)); co2Ppm.push(co2.scenarioAt(id, -k)); }
    forward[id] = { kyrAhead, permil, co2Ppm };
  }
  // the cited inception rule on the forward summer-maximum insolation, per scenario and per band edge
  const crit = (c, shift) => rule.shipped.alphaWm2 * Math.log(c / rule.shipped.co2RefPpm) + rule.shipped.betaWm2 + shift;
  const inception = {};
  for (const id of co2.scenarioIds) {
    const row = {};
    for (const [key, shift] of [['betaMinus6', -BETA_BAND_WM2], ['beta', 0], ['betaPlus6', BETA_BAND_WM2]]) {
      let first = null;
      for (let k = 0; k <= 1000; k++) { const t = -k; if (at(hist.smx65Wm2, t) < crit(co2.scenarioAt(id, t), shift)) { first = k; break; } }
      row[key] = first;
    }
    inception[id] = row;
  }
  const smxToday = at(hist.smx65Wm2, 0);

  // ── print ──
  const f = (v, d = 3) => Number.isFinite(v) ? v.toFixed(d) : 'NaN';
  console.log(`ice-response fit — ${WINDOW_KYR[0]}–${WINDOW_KYR[1]} ka, LR04 detrended, the model's own forcing, EPICA CO₂ (${win.t.length} samples)`);
  console.log(`  L  (no CO₂):            R² ${f(bestL.r2)}  lag ${bestL.lag} kyr   extremes ${f(scores.L.extremes[0])} / ${f(scores.L.extremes[1])} ‰`);
  console.log(`  LC (measured CO₂):      R² ${f(best.r2)}  lag ${best.lag} kyr, CO₂ relaxation τ_c ${best.tauc} kyr   extremes ${f(scores.LC.extremes[0])} / ${f(scores.LC.extremes[1])} ‰`);
  console.log(`     coefficients: a ${f(best.beta[0], 5)}  b_e ${f(best.beta[1], 4)}  b_ε ${f(best.beta[2], 5)} ‰/°  b_p ${f(best.beta[3], 4)}  c ${f(best.beta[4], 4)} ‰ per ln(CO₂/280)`);
  console.log(`  LC with CO₂ held at 280: R² ${f(scores.LC_co2_held_at_280.r2)} (${f(scores.LC_co2_held_at_280.r2_offset_amplitude_refit)} refitted) — the state's share ${f(best.r2 - scores.LC_co2_held_at_280.r2)}`);
  for (const [k, v] of Object.entries(cross)) console.log(`  cross-window ${k}: L ${f(v.L)}  LC coarse CO₂ ${f(v.LC_coarse_co2)}  LC CO₂ held ${f(v.LC_co2_held)}`);
  console.log(`  the forward at +0 / +10 / +50 kyr (‰): ${co2.scenarioIds.map((id) => `${id} ${f(forward[id].permil[0], 2)} / ${f(forward[id].permil[1], 2)} / ${f(forward[id].permil[5], 2)}`).join('; ')}`);
  console.log(`  the rule on the forward smx65 (today ${f(smxToday, 2)} W/m², critical at 280 ppm ${f(crit(CO2_REF, 0), 1)}): the next inception, kyr ahead, β−6 / β / β+6:`);
  for (const [id, row] of Object.entries(inception)) console.log(`     ${id.padEnd(24)} ${row.betaMinus6 ?? 'none'} / ${row.beta ?? 'none'} / ${row.betaPlus6 ?? 'none'}`);

  if (!WRITE) return;
  // ── the cross-check: the Python instrument's scores on the same preprocessing ──
  let py;
  try {
    const out = execFileSync('python3', [path.join(ROOT, 'scripts/ice_response_co2_score.py'), '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    py = JSON.parse(out.slice(out.indexOf('\n{')));
  } catch (e) { console.log(`✗ REFUSING TO WRITE: the Python instrument did not run (${String(e.message).slice(0, 200)})`); process.exit(1); }
  const checks = [
    ['L.r2', py.co2_window.L.r2, bestL.r2, CROSS_TOL_R2], ['L.lag', py.co2_window.L.lag, bestL.lag, 0],
    ['LC.r2', py.co2_window.LC.r2, best.r2, CROSS_TOL_R2], ['LC.lag', py.co2_window.LC.lag, best.lag, 0], ['LC.tauc', py.co2_window.LC.tauc, best.tauc, 0],
    ['LC.c', py.co2_window.LC.c, best.beta[4], 1e-6],
  ];
  const bad = checks.filter(([, a, b, tol]) => !(Math.abs(a - b) <= tol));
  if (bad.length) { console.log('✗ REFUSING TO WRITE: the Python instrument disagrees — ' + bad.map(([k, a, b]) => `${k} ${a} vs ${b}`).join('; ')); process.exit(1); }
  console.log(`  cross-check: the Python instrument reproduces L.r2, LC.r2 (to ${CROSS_TOL_R2}), the lag, τ_c and c — ✓`);

  const out = {
    _description: `The ice-response fit (plan 68 C; the form's one home climate/ice-response.cjs since plan 69 C): the GIA channel's ice-volume driver V(t) = a + b_e·e(t−τ) + b_ε·ε(t−τ) + b_p·e·sinϖ(t−τ) + c·R_τc[ln(C/280)](t) on the model's own orbital histories of date against the LR04 stack (detrended, 1-kyr grid) over 0–800 ka with the measured CO₂ (Bereiter 2015), the CO₂ forcing through a critically damped relaxation of time τ_c (two cascaded stages of τ_c/2; a scenario steps at its release and ice volume cannot); the lag and τ_c scanned, the amplitudes by OLS, the SHIPPED set the scan's maximum (seven numbers under 'shipped'); 'scores' the in-window, two-way (CO₂ measured / held at 280) and cross-window readings; 'forward' the form on the forward forcing per CO₂ scenario (public/input/co2-scenarios.json) — the channel's forward is this evaluator; 'inception' the cited critical insolation–CO₂ rule (public/input/glacial-inception-relation.json) on the forward summer-maximum insolation per scenario over the rule's ±6 W/m² (Talento 2024 eq. A19) — the next glacial inception as a BAND, the registry's keys derive from it. Cross-checked against scripts/ice_response_co2_score.py before writing. Regenerate: node tools/fit/ice-response-fit.js --write`,
    shipped,
    scores,
    diagnostic: { lagScanTop: scan.sort((p, q) => q.r2 - p.r2).slice(0, 10), smx65TodayWm2: smxToday, criticalAt280Wm2: crit(CO2_REF, 0) },
    forward,
    inception: { rule: rule.shipped, bandWm2: BETA_BAND_WM2, byScenario: inception, drawnScenario: co2.drawnScenarioId },
    inputs: buildInputsBlock(GEN, INPUTS),
  };
  fs.writeFileSync(path.join(ROOT, OUT_REL), JSON.stringify(out, null, 1) + '\n');
  console.log(`  ✓ wrote ${OUT_REL}`);
}

main();
