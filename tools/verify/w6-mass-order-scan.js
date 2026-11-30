#!/usr/bin/env node
/**
 * THE 405-kyr MASS EXPONENT FROM ITS ORDER STRUCTURE — a second route to the measured number (plan 45)
 * =====================================================================================================
 *
 * Owns `data/w6-mass-order-scan.json`. The exponent is a MEASURED response coefficient (W5's ramp-and-twin
 * protocol: data/w5-mass-exponents.json, Newtonian 1.153 ± 0.002, real system 1.262 ± 0.002; the same in
 * REBOUND within 0.012, plans 42–44). The reason it departs from the first-order 1.000 is an ORDER argument:
 * under adiabatic solar mass loss a ∝ 1/M and n ∝ M², so a secular term of first order in the planetary
 * masses (∝ n·m/M) scales as M¹, a term of second order (∝ n·(m/M)²) as M⁰, a term of third order as M⁻¹,
 * and the two rates the Newtonian system lacks (GR ∝ (GM)^{3/2} a^{−5/2}, the Earth–Moon quadrupole
 * ∝ n (a_M/a)²) carry no planetary mass and scale as M⁴. This generator measures that order structure by a
 * second, independent experiment that never ramps the Sun:
 *
 *   every planetary GM × ε, GM☉ fixed, the Horizons J2000 seed, ε ∈ {0.50, 0.75, 1.00, 1.25},
 *   ONE window of 4 Myr / ε per cell (the same number of secular cycles in every cell, so NAFF's resolution
 *   in exponent units is constant across ε), WH order 2, dt 2 d, cadence 200 yr, NAFF with eight terms
 *   (tools/explore/naff-frequencies.mjs — the record's instrument, never a re-implementation),
 *   two systems: Newtonian (W5's scope) and the real one exactly as W5's full variant (1PN + the quadrupole).
 *
 * Per line (each planet's leading z mode at ε = 1, followed to the other cells at ε × f(1); the beat is
 * Venus's line minus Jupiter's) the fit f(ε) = a₀ + a₁ε + a₂ε² (three parameters on four points — THE
 * prediction) and the exact cubic (four parameters — the resolution): the predicted solar-mass exponent is
 *
 *   x_pred = Σ_k s_k a_k / Σ_k a_k   at ε = 1,   s = [4, 1, 0, −1] for the orders 0..3,
 *
 * and σ_fit = |x_pred(quadratic) − x_pred(cubic)| on the beat is the instrument's own resolution, read
 * BEFORE any comparison (plan 45 R0: ≤ 0.010 or the plan stops). The rules, written before the run (plan 45
 * §1): R1 the Newtonian control within σ_W5 + 2σ_fit of the ramp record; R2 the real system by the same
 * formula (a miss pre-registered as the cross terms' finding — the added rates' first-order-in-ε
 * dependence scales as M⁴ and the order rule assigns it to M¹); R3 the Newtonian intercept |a₀| ≤ 1 % of
 * the line; R4 the real system's g₂ intercept minus the Newtonian one against the record's first-order
 * prediction of the g₂ shift within 20 %. The ε = 1 cell is run, not borrowed; where W5's twin W0 dumps
 * exist in data/.cache/w5/ the generator records the agreement of the ε = 1 lines with them (the same seed,
 * dt, cadence and physics: bit-identical is the expectation, informational).
 *
 *   node tools/verify/w6-mass-order-scan.js --smoke    # 2 % of the spans, all eight cells, no write (~3 min; lines unresolved)
 *   node tools/verify/w6-mass-order-scan.js --write    # the eight runs in parallel + NAFF + the record (~2 h wall; the 8-Myr ε = 0.5 real-system run is the critical path)
 *   node tools/verify/w6-mass-order-scan.js            # consistency check: every fit re-derived from the recorded lines (exit 1 on divergence)
 * Dumps and mode tables: data/.cache/w6/ (gitignored).
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');
const { LASKAR2004_SECULAR_FREQUENCIES_ARCSEC_PER_YR: LASKAR } = require('../lib/laskar-2004-secular-frequencies');
const TL = require('../lib/constants');
const W5 = require('./w5-mass-exponents');   // PLANETS, NAFF, NAFF_TERMS — the ramp record's instrument and body list, ONE home

const ARGS = process.argv.slice(2);
const WRITE = ARGS.includes('--write');
const SMOKE = ARGS.includes('--smoke');
const WORKER = ARGS.indexOf('--worker');
const REL = 'data/w6-mass-order-scan.json';
const OUT = path.join(ROOT, REL);
const SELF = 'tools/verify/w6-mass-order-scan.js';
const W5_REL = 'data/w5-mass-exponents.json';
const CACHE = path.join(ROOT, 'data/.cache/w6');
const W5_CACHE = path.join(ROOT, 'data/.cache/w5');
const INPUT_FILES = [
  SELF,
  'tools/verify/w5-mass-exponents.js',
  'tools/explore/nbody-wh.mjs',
  'tools/explore/j2000-state.mjs',
  W5.NAFF,
  'tools/lib/constants.js',
  'tools/lib/laskar-2004-secular-frequencies.js',
  'public/input/astro-reference.json',
  W5_REL,
];

// ---- the protocol -----------------------------------------------------------------------------------------
const YR = 365.25 * 86400;
const DT_S = 2 * 86400;
const CADENCE_YR = 200;
const SCALE = SMOKE ? 0.02 : 1;
const WINDOW_MYR_AT_EPS1 = 4.0;
const EPS = [0.5, 0.75, 1.0, 1.25];
const SYSTEMS = ['newtonian', 'full'];
const ORDER_SCALING = [4, 1, 0, -1];          // M-exponent of a term of order k in the planetary masses under a ∝ 1/M
const { PLANETS, NAFF, NAFF_TERMS } = W5;
const D2R = Math.PI / 180;
const ARCSEC = 3600 / D2R;
const MAX_WORKERS = Math.max(1, Math.min(8, os.cpus().length - 1));
// plan 45 §1, written before the run
const RULES = { r0_resolution_max: 0.010, r1_r2_base: null /* the W5 record's σ per system */, r3_intercept_fraction: 0.01, r4_shift_fraction: 0.20 };

const windowYears = (eps) => WINDOW_MYR_AT_EPS1 * 1e6 / eps * SCALE;
const tag = (physics, eps) => `${physics}-e${Math.round(eps * 100)}${SMOKE ? '-smoke' : ''}`;
const dumpPath = (physics, eps) => path.join(CACHE, `w6-${tag(physics, eps)}.json`);
const modesPath = (physics, eps) => path.join(CACHE, `w6-${tag(physics, eps)}-modes.json`);

// ============================================================================================================
// WORKER: one integration of one cell (physics, ε) → the window dump
// ============================================================================================================
async function worker(physics, eps) {
  const { makeWH } = await import(path.join(ROOT, 'tools/explore/nbody-wh.mjs'));
  const seedMod = await import(path.join(ROOT, 'tools/explore/j2000-state.mjs'));
  const { HZ, GM_SUN, NAMES, gmOf, LUNAR_QUAD_EFFECTIVE_FACTOR } = seedMod;
  const full = physics === 'full';

  // the Earth–Moon quadrupole exactly as W5's full variant applies it (Earth only): (3/4) q̃ a_EM² × the effective factor, times GM☉ —
  // an acceleration from the Sun's tidal field over the Earth–Moon system, independent of the planetary masses (so of ε)
  const qTilde = TL.MASS_RATIO_EARTH_MOON / ((TL.MASS_RATIO_EARTH_MOON + 1) ** 2);
  const quadK = (3 / 4) * qTilde * TL.moonDistance * TL.moonDistance * LUNAR_QUAD_EFFECTIVE_FACTOR;
  const iEarth = NAMES.indexOf('earth');
  const lunarQuadForce = (r, v, t, GMS, i) => {
    if (i !== iEarth) return [0, 0, 0];
    const r2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
    const k = -GMS * quadK / (r2 * r2 * Math.sqrt(r2));
    return [k * r[0], k * r[1], k * r[2]];
  };

  // the seed shifted to the barycentre OF THE SCALED MASSES (the WH layout's V is barycentric)
  const gms = [GM_SUN, ...NAMES.map((p) => gmOf(p) * eps)], n = gms.length;
  const st = [{ r: [0, 0, 0], v: [0, 0, 0] }, ...NAMES.map((p) => ({ r: HZ[p].slice(0, 3), v: HZ[p].slice(3, 6) }))];
  const M = gms.reduce((s, x) => s + x, 0);
  const rB = [0, 1, 2].map((c) => st.reduce((s, b, i) => s + gms[i] * b.r[c], 0) / M);
  const vB = [0, 1, 2].map((c) => st.reduce((s, b, i) => s + gms[i] * b.v[c], 0) / M);
  const Y0 = new Float64Array(6 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { Y0[3 * i + c] = st[i].r[c] - rB[c]; Y0[3 * n + 3 * i + c] = st[i].v[c] - vB[c]; }

  const sim = makeWH({ gms, Y0, dt: DT_S, gr: full, order: 2, extraForces: full ? [lunarQuadForce] : [] });
  const stepsPerSample = Math.round(CADENCE_YR * YR / DT_S);
  const T_END = windowYears(eps) * YR;
  const nSamples = Math.floor(T_END / (CADENCE_YR * YR));
  const S = { t: [], elements: Object.fromEntries(NAMES.map((k) => [k, { w: [], Om: [], e: [], inc: [] }])) };
  const t0 = Date.now();
  for (let s = 0; s <= nSamples; s++) {
    if (s > 0) sim.step(stepsPerSample);
    const tYr = sim.t / YR;
    S.t.push(tYr);
    NAMES.forEach((p, i) => { const { r, v } = sim.helio(i + 1); const o = oscul(r, v, sim.gm + gms[i + 1]); const E = S.elements[p]; E.w.push(o.w); E.Om.push(o.Om); E.e.push(o.e); E.inc.push(o.inc); });
    if (s % 500 === 0) process.stdout.write(`${tag(physics, eps)} ${(tYr / 1e6).toFixed(2)} Myr (${((Date.now() - t0) / 60000).toFixed(1)} min)\n`);
  }
  const out = { years: Math.round(S.t[S.t.length - 1] - S.t[0]), integrator: 'wh', dt: DT_S / 86400, gr: full ? 1 : 0, lunarQuadrupole: full ? { qTilde, aEmKm: TL.moonDistance, effectiveFactor: LUNAR_QUAD_EFFECTIVE_FACTOR } : null, frame: 'ecliptic', sampleDays: CADENCE_YR * 365.25, gmOverGm0: 1, planetMassScale: eps, t: S.t, elements: S.elements };
  fs.writeFileSync(dumpPath(physics, eps), JSON.stringify(out));
  console.log(`${tag(physics, eps)} done: ${S.t.length} samples over ${(windowYears(eps) / 1e6).toFixed(2)} Myr, ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}

// osculating elements from a heliocentric state — the same function W5's generator and the W5 explore scripts carry
// (not exported there: exporting it would re-stamp the W5 and REBOUND artifacts; its ONE home is a rider for the next cascade)
function oscul(r, v, mu) {
  const hv = [r[1] * v[2] - r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1] - r[1] * v[0]];
  const rn = Math.hypot(...r);
  const ev = [0, 1, 2].map((c) => (v[(c + 1) % 3] * hv[(c + 2) % 3] - v[(c + 2) % 3] * hv[(c + 1) % 3]) / mu - r[c] / rn);
  const hn = Math.hypot(...hv), inc = Math.acos(hv[2] / hn);
  const Om = Math.atan2(hv[0], -hv[1]);
  const en = Math.hypot(...ev);
  let om = Math.acos(Math.max(-1, Math.min(1, (Math.cos(Om) * ev[0] + Math.sin(Om) * ev[1]) / en)));
  if (ev[2] < 0) om = 2 * Math.PI - om;
  if (inc < 1e-6) om = Math.atan2(ev[1], ev[0]) - Om;
  return { w: (Om + om) / D2R, Om: Om / D2R, e: en, inc: inc / D2R };
}

// ============================================================================================================
// ORCHESTRATION: the eight workers in parallel, then the eight NAFF runs in parallel
// ============================================================================================================
function runPool(jobs, limit, label) {
  return new Promise((resolve, reject) => {
    let next = 0, running = 0, failed = false;
    const results = [];
    const t0 = Date.now();
    const launch = () => {
      while (running < limit && next < jobs.length) {
        const job = jobs[next++];
        running++;
        const log = fs.openSync(job.log, 'w');
        const child = spawn('node', job.args, { cwd: ROOT, stdio: ['ignore', log, log] });
        child.on('exit', (code) => {
          fs.closeSync(log); running--;
          if (code !== 0) { failed = true; reject(new Error(`${label} ${job.name} exited ${code} — see ${job.log}`)); return; }
          results.push(job.name);
          process.stdout.write(`  ${label} ${job.name} done (${results.length}/${jobs.length}, ${((Date.now() - t0) / 60000).toFixed(1)} min)\n`);
          if (!failed) { if (results.length === jobs.length) resolve(results); else launch(); }
        });
      }
    };
    launch();
  });
}

async function integrateAll() {
  fs.mkdirSync(CACHE, { recursive: true });
  const cells = [];
  for (const physics of SYSTEMS) for (const eps of EPS) cells.push({ physics, eps });
  // the longest windows first, so the critical path starts at once
  cells.sort((a, b) => a.eps - b.eps);
  const jobs = cells.map((c) => ({ name: tag(c.physics, c.eps), log: path.join(CACHE, `w6-${tag(c.physics, c.eps)}.log`), args: [path.join(ROOT, SELF), '--worker', c.physics, String(c.eps), ...(SMOKE ? ['--smoke'] : [])] }));
  console.log(`[1/3] ${jobs.length} integrations (windows ${EPS.map((e) => `${(windowYears(e) / 1e6).toFixed(2)} Myr at ε ${e}`).join(', ')}), ${Math.min(MAX_WORKERS, jobs.length)} at a time (dt ${DT_S / 86400} d, cadence ${CADENCE_YR} yr)`);
  await runPool(jobs, MAX_WORKERS, 'integration');
  const naffJobs = cells.map((c) => ({ name: tag(c.physics, c.eps), log: path.join(CACHE, `w6-${tag(c.physics, c.eps)}-naff.log`), args: [path.join(ROOT, NAFF), `file=${dumpPath(c.physics, c.eps)}`, `terms=${NAFF_TERMS}`, `out=${modesPath(c.physics, c.eps)}`] }));
  console.log(`[2/3] NAFF (${NAFF_TERMS} terms) on ${naffJobs.length} windows, ${Math.min(os.cpus().length - 1, naffJobs.length)} at a time`);
  await runPool(naffJobs, Math.max(1, os.cpus().length - 1), 'naff');
}

// ============================================================================================================
// ANALYSIS: the lines per cell, the order fits, the predicted exponents, the rules
// ============================================================================================================
const rdJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const asy = (m) => m.omegaRadPerYr * ARCSEC;
const nearestG = (f) => Object.entries(LASKAR.g).reduce((b, [k, v]) => (Math.abs(f - v) < Math.abs(f - b[1]) ? [k, v] : b), ['?', 1e9])[0];
const match = (table, f) => table.reduce((b, m) => (Math.abs(asy(m) - f) < Math.abs(asy(b) - f) ? m : b), table[0]);

/** Least-squares polynomial of degree `deg` through (xs, ys) by the normal equations — [a₀, a₁, …]; exact when deg + 1 = points. ONE home. */
function polyfit(xs, ys, deg) {
  const n = deg + 1;
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  for (let k = 0; k < xs.length; k++) for (let i = 0; i < n; i++) { b[i] += ys[k] * xs[k] ** i; for (let j = 0; j < n; j++) A[i][j] += xs[k] ** (i + j); }
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let j = c; j < n; j++) A[r][j] -= f * A[c][j]; b[r] -= f * b[c]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
  return x;
}
const polyval = (a, x) => a.reduce((s, c, k) => s + c * x ** k, 0);
/** The order-structure prediction of the solar-mass exponent at ε = 1: Σ s_k a_k / Σ a_k. ONE home (plan 45 §0). */
const predictedExponent = (a) => a.reduce((s, c, k) => s + ORDER_SCALING[k] * c, 0) / a.reduce((s, c) => s + c, 0);

/** The order fit of one line from its (ε, f) points: the quadratic (the prediction), the cubic (the resolution). */
function orderFit(points) {
  const xs = points.map((p) => p.eps), ys = points.map((p) => p.f_arcsec_per_yr);
  const q = polyfit(xs, ys, 2), c = polyfit(xs, ys, 3);
  const f1 = polyval(q, 1);
  const residualRms = Math.sqrt(xs.reduce((s, x, i) => s + (polyval(q, x) - ys[i]) ** 2, 0) / xs.length);
  const xq = predictedExponent(q), xc = predictedExponent(c);
  return {
    points,
    quadratic: { a0: q[0], a1: q[1], a2: q[2], f_at_eps1: f1, residual_rms_arcsec_per_yr: residualRms, shares_at_eps1: { mass_independent: q[0] / f1, first_order: q[1] / f1, second_order: q[2] / f1 }, predicted_exponent: xq },
    cubic: { a0: c[0], a1: c[1], a2: c[2], a3: c[3], predicted_exponent: xc },
    resolution: Math.abs(xq - xc),
  };
}

function analyzeSystem(physics) {
  const tables = Object.fromEntries(EPS.map((e) => [e, rdJson(modesPath(physics, e)).modes]));
  const lines = {};
  for (const p of PLANETS) {
    const m1 = tables[1][p].z[0];
    const f1 = asy(m1);
    const points = EPS.map((e) => { const m = e === 1 ? m1 : match(tables[e][p].z, e * f1); return { eps: e, f_arcsec_per_yr: asy(m), amplitude: Math.hypot(m.re, m.im) }; });
    lines[p] = { leading_mode: nearestG(f1), ...orderFit(points) };
  }
  const beatPoints = EPS.map((e, i) => ({ eps: e, f_arcsec_per_yr: lines.venus.points[i].f_arcsec_per_yr - lines.jupiter.points[i].f_arcsec_per_yr }));
  const beat = orderFit(beatPoints);
  return { physics, lines, g2: lines.venus, g5: lines.jupiter, beat: { ...beat, period_at_eps1_kyr: 1296000 / beat.quadratic.f_at_eps1 / 1000 } };
}

/** The ε = 1 cell against W5's twin W0 (the same seed, dt, cadence and physics; constant mass) — a reproduction, informational. */
function w5TwinAgreement(physics) {
  const p = path.join(W5_CACHE, `w5-${physics}-d10-ref-w0-modes.json`);
  if (SMOKE || !fs.existsSync(p)) return null;
  const w5 = rdJson(p).modes, w6 = rdJson(modesPath(physics, 1)).modes;
  return { file: path.relative(ROOT, p), g2_diff_arcsec_per_yr: asy(w6.venus.z[0]) - asy(w5.venus.z[0]), g5_diff_arcsec_per_yr: asy(w6.jupiter.z[0]) - asy(w5.jupiter.z[0]), expectation: 'bit-identical (the same code path with ε = 1 and no ramp)' };
}

/** The pre-registered rules (plan 45 §1) on one system's fits against the W5 record. */
function verdicts(sys, w5) {
  const ref = sys.physics === 'full' ? w5.real_system : w5.newtonian;
  const sigmaFit = sys.beat.resolution;
  const tol = ref.sigma + 2 * sigmaFit;
  const dx = sys.beat.quadratic.predicted_exponent - ref.beat_exponent;
  const r0 = sigmaFit <= RULES.r0_resolution_max;
  const out = {
    r0_resolution: { sigma_fit: sigmaFit, max: RULES.r0_resolution_max, pass: r0 },
    ramp_record: { beat_exponent: ref.beat_exponent, sigma: ref.sigma, g2_exponent: ref.g2_exponent, g5_exponent: ref.g5_exponent },
    beat_vs_ramp: { predicted: sys.beat.quadratic.predicted_exponent, predicted_cubic: sys.beat.cubic.predicted_exponent, measured: ref.beat_exponent, difference: dx, tolerance: tol, rule: sys.physics === 'full' ? 'R2' : 'R1', pass: r0 && Math.abs(dx) <= tol },
    g2_vs_ramp: { predicted: sys.g2.quadratic.predicted_exponent, measured: ref.g2_exponent, difference: sys.g2.quadratic.predicted_exponent - ref.g2_exponent },
    g5_vs_ramp: { predicted: sys.g5.quadratic.predicted_exponent, measured: ref.g5_exponent, difference: sys.g5.quadratic.predicted_exponent - ref.g5_exponent },
  };
  if (sys.physics === 'newtonian') {
    const lim = (L) => RULES.r3_intercept_fraction * Math.abs(L.quadratic.f_at_eps1);
    out.r3_intercept = Object.fromEntries([['g2', sys.g2], ['g5', sys.g5], ['beat', sys.beat]].map(([k, L]) => [k, { a0_arcsec_per_yr: L.quadratic.a0, max_arcsec_per_yr: lim(L), pass: Math.abs(L.quadratic.a0) <= lim(L) }]));
    out.r3_intercept.pass = ['g2', 'g5', 'beat'].every((k) => out.r3_intercept[k].pass);
  }
  return out;
}

// ============================================================================================================
async function main() {
  if (WORKER >= 0) { await worker(ARGS[WORKER + 1], parseFloat(ARGS[WORKER + 2])); return; }
  const w5 = rdJson(path.join(ROOT, W5_REL));

  if (WRITE || SMOKE) {
    const t0 = Date.now();
    await integrateAll();
    console.log('[3/3] the order fits — NAFF (the record\'s instrument), the quadratic the prediction, the cubic the resolution');
    const systems = Object.fromEntries(SYSTEMS.map((s) => [s, analyzeSystem(s)]));
    for (const s of SYSTEMS) {
      const S = systems[s];
      console.log(`  ${s}: beat ${EPS.map((e, i) => `ε${e} ${S.beat.points[i].f_arcsec_per_yr.toFixed(4)}`).join(' · ')} → a₀ ${S.beat.quadratic.a0.toFixed(4)} a₁ ${S.beat.quadratic.a1.toFixed(4)} a₂ ${S.beat.quadratic.a2.toFixed(4)} ″/yr; predicted exponent ${S.beat.quadratic.predicted_exponent.toFixed(4)} (cubic ${S.beat.cubic.predicted_exponent.toFixed(4)}, σ_fit ${S.beat.resolution.toFixed(4)})`);
      console.log(`     g₂ ${S.g2.quadratic.predicted_exponent.toFixed(4)} (shares M⁴ ${(S.g2.quadratic.shares_at_eps1.mass_independent * 100).toFixed(2)} % · M¹ ${(S.g2.quadratic.shares_at_eps1.first_order * 100).toFixed(2)} % · M⁰ ${(S.g2.quadratic.shares_at_eps1.second_order * 100).toFixed(2)} %) · g₅ ${S.g5.quadratic.predicted_exponent.toFixed(4)} (M⁰ share ${(S.g5.quadratic.shares_at_eps1.second_order * 100).toFixed(2)} %)` + PLANETS.map((p) => ` · ${p} ${S.lines[p].leading_mode} ${S.lines[p].quadratic.predicted_exponent.toFixed(3)}`).join(''));
    }
    if (SMOKE) { console.log(`  smoke run on ${SCALE} of the spans (${((Date.now() - t0) / 60000).toFixed(1)} min) — lines unresolved, nothing written`); return; }

    const V = Object.fromEntries(SYSTEMS.map((s) => [s, verdicts(systems[s], w5)]));
    const shiftPred = w5.first_order_prediction.g2.shift_arcsec_per_yr;
    const interceptDiff = systems.full.g2.quadratic.a0 - systems.newtonian.g2.quadratic.a0;
    const r4 = { g2_intercept_full_minus_newtonian_arcsec_per_yr: interceptDiff, first_order_predicted_shift_arcsec_per_yr: shiftPred, measured_scope_shift_arcsec_per_yr: w5.first_order_prediction.g2.line_full_arcsec_per_yr - w5.first_order_prediction.g2.line_newtonian_arcsec_per_yr, ratio: interceptDiff / shiftPred, fraction_max: RULES.r4_shift_fraction, pass: Math.abs(interceptDiff / shiftPred - 1) <= RULES.r4_shift_fraction, g5_intercept_full_minus_newtonian_arcsec_per_yr: systems.full.g5.quadratic.a0 - systems.newtonian.g5.quadratic.a0 };
    const walkSeconds = Math.round((Date.now() - t0) / 10) / 100;
    for (const s of SYSTEMS) { const v = V[s]; console.log(`  ${s.toUpperCase()}: R0 σ_fit ${v.r0_resolution.sigma_fit.toFixed(4)} ${v.r0_resolution.pass ? 'PASS' : 'FAIL'} · ${v.beat_vs_ramp.rule} predicted ${v.beat_vs_ramp.predicted.toFixed(4)} vs ramp ${v.beat_vs_ramp.measured.toFixed(4)} (Δ ${v.beat_vs_ramp.difference >= 0 ? '+' : ''}${v.beat_vs_ramp.difference.toFixed(4)} at ${v.beat_vs_ramp.tolerance.toFixed(4)}) ${v.beat_vs_ramp.pass ? 'PASS' : (v.r0_resolution.pass ? 'FAIL' : 'not decided (R0 failed)')}` + (v.r3_intercept ? ` · R3 intercepts ${v.r3_intercept.pass ? 'PASS' : 'FAIL'} (beat a₀ ${v.r3_intercept.beat.a0_arcsec_per_yr.toFixed(4)} ″/yr)` : '')); }
    console.log(`  R4 g₂ intercept, full − Newtonian ${interceptDiff >= 0 ? '+' : ''}${interceptDiff.toFixed(4)} ″/yr vs the first-order shift ${shiftPred.toFixed(4)} (ratio ${r4.ratio.toFixed(3)}) ${r4.pass ? 'PASS' : 'FAIL'} · ${walkSeconds} s`);

    const artifact = {
      _description: 'The 405-kyr mass exponent from its ORDER STRUCTURE — GENERATED by tools/verify/w6-mass-order-scan.js --write (plan 45): every planetary GM scaled by ε at fixed GM☉ (ε = 0.5, 0.75, 1, 1.25; one 4 Myr/ε window each; both systems; the engine\'s NAFF), the fit f(ε) = a₀ + a₁ε + a₂ε² of every leading line and of the g₂ − g₅ beat, the predicted solar-mass exponent Σ s_k a_k / Σ a_k with s = [4, 1, 0, −1] (M⁴ for the planet-mass-independent rates, M¹ first order, M⁰ second, M⁻¹ third) against the ramp record (data/w5-mass-exponents.json). The plain run re-derives every fit from the recorded lines (exit 1 on divergence).',
      protocol: { integrator: 'WH order 2 (tools/explore/nbody-wh.mjs), democratic heliocentric, exact Kepler drifts', dt_days: DT_S / 86400, cadence_yr: CADENCE_YR, planet_mass_scales: EPS, window_myr_by_eps: Object.fromEntries(EPS.map((e) => [e, windowYears(e) / 1e6])), window_rule: '4 Myr / ε — the same number of secular cycles in every cell', naff_terms: NAFF_TERMS, order_scaling: ORDER_SCALING, prediction: 'x = Σ s_k a_k / Σ a_k at ε = 1 on the quadratic fit; the cubic fit\'s prediction is the resolution', line_following: 'each planet\'s leading z mode at ε = 1, matched in the other cells at ε × f(1); the beat is Venus\'s line minus Jupiter\'s', bodies: PLANETS, seed: 'tools/explore/j2000-state.mjs (Horizons J2000, DE440 GMs × ε), shifted to the barycentre of the scaled masses', physics: { newtonian: 'point masses, nine bodies — W5\'s own scope', full: '1PN Sun–planet term + the Earth–Moon quadrupole on Earth, as W5\'s full variant (both independent of ε)' } },
      rules: { r0: `σ_fit = |x(quadratic) − x(cubic)| on the beat ≤ ${RULES.r0_resolution_max} per system, read first`, r1_r2: 'the predicted beat exponent within σ_W5 + 2 σ_fit of the ramp record (R1 Newtonian, the control; R2 the real system)', r3: `the Newtonian intercept |a₀| ≤ ${RULES.r3_intercept_fraction * 100} % of the line at ε = 1 (g₂, g₅, the beat)`, r4: `the real system\'s g₂ intercept minus the Newtonian one within ${RULES.r4_shift_fraction * 100} % of the record\'s first-order g₂ shift`, source: 'plan 45 §1, written before the run' },
      systems,
      verdicts: { ...V, r4_added_rates: r4 },
      w5_twin_w0_agreement: Object.fromEntries(SYSTEMS.map((s) => [s, w5TwinAgreement(s)])),
      generatedAtWalkSeconds: walkSeconds,
      inputs: buildInputsBlock('node tools/verify/w6-mass-order-scan.js --write', INPUT_FILES),
    };
    fs.writeFileSync(OUT, JSON.stringify(artifact, null, 2) + '\n');
    console.log(`  ✓ wrote ${REL}`);
    return;
  }

  // plain run: every fit re-derived from the recorded lines
  if (!fs.existsSync(OUT)) { console.error(`${REL} is absent — run with --write (~2 h)`); process.exit(1); }
  const prev = rdJson(OUT);
  let diverged = 0;
  const check = (label, a, b, tol) => { if (!(Math.abs(a - b) <= tol)) { diverged++; console.log(`  DIVERGED ${label}: recorded ${a}, recomputed ${b}`); } };
  for (const s of SYSTEMS) {
    const S = prev.systems[s];
    for (const [k, L] of [...PLANETS.map((p) => [p, S.lines[p]]), ['beat', S.beat]]) {
      const f = orderFit(L.points);
      check(`${s} ${k} a0`, L.quadratic.a0, f.quadratic.a0, 1e-9); check(`${s} ${k} a2`, L.quadratic.a2, f.quadratic.a2, 1e-9);
      check(`${s} ${k} predicted exponent`, L.quadratic.predicted_exponent, f.quadratic.predicted_exponent, 1e-9);
      check(`${s} ${k} cubic predicted exponent`, L.cubic.predicted_exponent, f.cubic.predicted_exponent, 1e-9);
      check(`${s} ${k} resolution`, L.resolution, f.resolution, 1e-9);
    }
    const ref = s === 'full' ? w5.real_system : w5.newtonian;
    check(`${s} ramp record beat`, prev.verdicts[s].ramp_record.beat_exponent, ref.beat_exponent, 1e-12);
    check(`${s} beat difference`, prev.verdicts[s].beat_vs_ramp.difference, S.beat.quadratic.predicted_exponent - ref.beat_exponent, 1e-9);
    check(`${s} tolerance`, prev.verdicts[s].beat_vs_ramp.tolerance, ref.sigma + 2 * S.beat.resolution, 1e-9);
  }
  check('R4 first-order shift', prev.verdicts.r4_added_rates.first_order_predicted_shift_arcsec_per_yr, w5.first_order_prediction.g2.shift_arcsec_per_yr, 1e-12);
  if (diverged) { console.log(`  ✗ ${diverged} value(s) diverge — the record does not follow from its own inputs; re-run with --write`); process.exit(1); }
  const n = prev.verdicts.newtonian.beat_vs_ramp, f = prev.verdicts.full.beat_vs_ramp;
  console.log(`record ≡ its inputs (${REL}): order-structure exponent Newtonian ${n.predicted.toFixed(4)} vs ramp ${n.measured.toFixed(4)} (${n.pass ? 'R1 pass' : (prev.verdicts.newtonian.r0_resolution.pass ? 'R1 FAIL' : 'R1 not decided — R0 failed')}), real system ${f.predicted.toFixed(4)} vs ${f.measured.toFixed(4)} (${f.pass ? 'R2 pass' : (prev.verdicts.full.r0_resolution.pass ? 'R2 FAIL' : 'R2 not decided — R0 failed')}), σ_fit ${prev.verdicts.newtonian.r0_resolution.sigma_fit.toFixed(4)} / ${prev.verdicts.full.r0_resolution.sigma_fit.toFixed(4)}`);
}

module.exports = { polyfit, predictedExponent, orderFit, ORDER_SCALING, EPS };

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
