#!/usr/bin/env node
/**
 * THE 405-kyr MASS EXPONENT FROM ITS ORDER STRUCTURE — a second route to the measured number (plans 45 and 46)
 * =============================================================================================================
 *
 * Owns `data/w6-mass-order-scan.json`. The exponent is a MEASURED response coefficient (W5's ramp-and-twin
 * protocol: data/w5-mass-exponents.json, Newtonian 1.153 ± 0.002, real system 1.262 ± 0.002; the same in
 * REBOUND within 0.012, plans 42–44). The reason it departs from the first-order 1.000 is an ORDER argument:
 * under adiabatic solar mass loss a ∝ 1/M and n ∝ M², so a secular term of order k ≥ 1 in the planetary
 * masses (∝ n·(m/M)^k) scales as M^{2−k} — first order M¹, second M⁰, third M⁻¹, fourth M⁻² — and the two
 * rates the Newtonian system lacks (GR ∝ (GM)^{3/2} a^{−5/2}, the Earth–Moon quadrupole ∝ n (a_M/a)²) carry
 * no planetary mass and scale as M⁴. This generator measures that order structure by a second, independent
 * experiment that never ramps the Sun:
 *
 *   every planetary GM × ε, GM☉ fixed, the Horizons J2000 seed, ε ∈ {0.500, 0.625, 0.750, 0.875, 1.000, 1.125, 1.250},
 *   ONE window of 4 Myr / ε per cell (the same number of secular cycles in every cell, so NAFF's resolution
 *   in exponent units is constant across ε), WH order 2, dt 2 d, cadence 200 yr, NAFF with eight terms
 *   (tools/explore/naff-frequencies.mjs — the record's instrument, never a re-implementation),
 *   two systems: Newtonian (W5's scope) and the real one exactly as W5's full variant (1PN + the quadrupole).
 *
 * Per line (each planet's leading z mode — the largest-amplitude term of every cell; the beat is Venus's line
 * minus Jupiter's) the fits f(ε) = Σ a_k ε^k — the quadratic (recorded), the CUBIC (four
 * parameters on seven points: THE prediction) and the QUARTIC (the resolution): the predicted solar-mass
 * exponent is
 *
 *   x_pred = Σ_k s_k a_k / Σ_k a_k   at ε = 1,   s = [4, 1, 0, −1, −2] for the orders 0..4,
 *
 * and the resolution is read on the LINES and propagated to the beat (plan 46 R0, the plan-45 lesson in
 * doc 111 §1.57: a difference of two lines inherits each line's spread scaled by the line-to-beat ratio, and a
 * cubic through four points was an interpolation with no residual): σ_line = |x(cubic) − x(quartic)| per line,
 * σ_prop = (f₂/f_b) σ₂ + (f₅/f_b) σ₅, σ_fit = max(σ_prop, the beat's own direct spread) ≤ 0.010 per system, read
 * BEFORE any comparison. The rules, written before the run (plan 46 §1): R1 the Newtonian control within
 * σ_W5 + 2σ_fit of the ramp record; R2 the real system by the same formula on plan 45's assignment of the
 * orders; R3 the Newtonian intercept |a₀| ≤ 1 % of the line; R4 the real system's g₂ intercept minus the
 * Newtonian one against the record's first-order g₂ shift within 20 %; R6 the CROSS TERMS recorded under
 * two assignments with the reading stated first (A: the order rule on the full fit; B: every added-rate order
 * at M⁴), no rule. The ε = 1 cell is run, not borrowed; where W5's twin W0 dumps exist in data/.cache/w5/ the
 * generator records the agreement of the ε = 1 lines with them (bit-identical is the expectation).
 *
 * THE CACHE (plan 46 C0). A cell's dump and NAFF table are reused only beside a SIDECAR that matches: the
 * token fingerprints of the engine inputs, the source of the worker and the helpers it closes over (so a print
 * edit elsewhere in this file does not invalidate a cell, a change to what the worker computes does), and the
 * cell's protocol. The eight plan-45 cells (no sidecar) are adopted ONCE through the record's own stamp —
 * accepted only while the record exists, its inputs verify against the same engine files and its protocol
 * carries the cell — and given a sidecar then. The record says per cell whether it was run, reused or adopted.
 *
 *   node tools/verify/w6-mass-order-scan.js --smoke    # 2 % of the spans, every cell, no write (~5 min; lines unresolved); prints the real cache's plan
 *   node tools/verify/w6-mass-order-scan.js --write    # the cells the cache lacks, in parallel + NAFF + the record (the price: `npm run regen:cascade`)
 *   node tools/verify/w6-mass-order-scan.js            # consistency check: every fit re-derived from the recorded lines (exit 1 on divergence)
 * Dumps, mode tables and sidecars: data/.cache/w6/ (gitignored).
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { ROOT, buildInputsBlock, fingerprint, matchesRecorded } = require('../lib/artifact-inputs');
const { LASKAR2004_SECULAR_FREQUENCIES_ARCSEC_PER_YR: LASKAR } = require('../lib/laskar-2004-secular-frequencies');
const TL = require('../lib/constants');
const W5 = require('./w5-mass-exponents');   // PLANETS, NAFF, NAFF_TERMS — the ramp record's instrument and body list, ONE home

const ARGS = process.argv.slice(2);
const WRITE = ARGS.includes('--write');
const SMOKE = ARGS.includes('--smoke');
const WORKER = ARGS.indexOf('--worker');
// plan 47: `--window N` integrates N − 1 windows silently and dumps the N-th — FRESH cells of the same trajectories, their own
// record, cache tags and sidecars; window 1 (the default) is plans 45/46's record, bit-identical in behaviour
const WINDOW = ARGS.indexOf('--window') >= 0 ? parseInt(ARGS[ARGS.indexOf('--window') + 1], 10) : 1;
if (!(WINDOW >= 1)) throw new Error('--window takes a positive integer');
const WSUF = WINDOW === 1 ? '' : `-w${WINDOW}`;
const REL = WINDOW === 1 ? 'data/w6-mass-order-scan.json' : `data/w6-mass-order-scan-window${WINDOW}.json`;
const OUT = path.join(ROOT, REL);
const SELF = 'tools/verify/w6-mass-order-scan.js';
const W5_REL = 'data/w5-mass-exponents.json';
const CACHE = path.join(ROOT, 'data/.cache/w6');
const W5_CACHE = path.join(ROOT, 'data/.cache/w5');
// the inputs a dump depends on (the engine, the seed module, the seed VALUES' record) — the sidecar's and the record's.
// The values are declared through data/nbody-campaign-seed.json (tools/verify/nbody-campaign-seed.js), never through
// tools/lib/constants.js and astro-reference.json whole: plan 53 measured 3.7 h of identical cells re-run after a
// rename in constants.js invalidated every sidecar (plan 62 B).
const SEED_REL = 'data/nbody-campaign-seed.json';
const ENGINE_INPUTS = ['tools/explore/nbody-wh.mjs', 'tools/explore/j2000-state.mjs', SEED_REL];
const INPUT_FILES = [
  SELF,
  'tools/verify/w5-mass-exponents.js',
  ...ENGINE_INPUTS,
  W5.NAFF,
  'tools/lib/laskar-2004-secular-frequencies.js',
  W5_REL,
];

// ---- the protocol -----------------------------------------------------------------------------------------
const YR = 365.25 * 86400;
const DT_S = 2 * 86400;
const CADENCE_YR = 200;
const SCALE = SMOKE ? 0.02 : 1;
const WINDOW_MYR_AT_EPS1 = 4.0;
const EPS = [0.5, 0.625, 0.75, 0.875, 1.0, 1.125, 1.25];
const SYSTEMS = ['newtonian', 'full'];
const ORDER_SCALING = [4, 1, 0, -1, -2];      // M-exponent of a term of order k in the planetary masses under a ∝ 1/M (k = 0: the added rates)
const PREDICTION_DEGREE = 3;                  // the cubic is the prediction, the quartic its resolution (plan 46 R0)
const { PLANETS, NAFF, NAFF_TERMS } = W5;
const D2R = Math.PI / 180;
const ARCSEC = 3600 / D2R;
const MAX_WORKERS = Math.max(1, Math.min(8, os.cpus().length - 1));
// plan 46 §1, written before the run
const RULES = { r0_resolution_max: 0.010, r3_intercept_fraction: 0.01, r4_shift_fraction: 0.20 };

const windowYears = (eps) => WINDOW_MYR_AT_EPS1 * 1e6 / eps * SCALE;
const realWindowYears = (eps) => WINDOW_MYR_AT_EPS1 * 1e6 / eps;
const tag = (physics, eps) => `${physics}-e${Math.round(eps * 100)}${WSUF}${SMOKE ? '-smoke' : ''}`;
const realTag = (physics, eps) => `${physics}-e${Math.round(eps * 100)}${WSUF}`;
const dumpPath = (physics, eps) => path.join(CACHE, `w6-${tag(physics, eps)}.json`);
const modesPath = (physics, eps) => path.join(CACHE, `w6-${tag(physics, eps)}-modes.json`);
// the sidecars and the cache plan always speak of the REAL cells (a smoke run has its own tags and writes no sidecar)
const realDumpPath = (physics, eps) => path.join(CACHE, `w6-${realTag(physics, eps)}.json`);
const realModesPath = (physics, eps) => path.join(CACHE, `w6-${realTag(physics, eps)}-modes.json`);
const sidecarPath = (physics, eps) => path.join(CACHE, `w6-${realTag(physics, eps)}.inputs.json`);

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
  // plan 47: the windows before the N-th are integrated without sampling — the dump holds [(N − 1)W, NW] only
  for (let s = 0; s < (WINDOW - 1) * nSamples; s++) {
    sim.step(stepsPerSample);
    if (s % 500 === 0) process.stdout.write(`${tag(physics, eps)} skipping to window ${WINDOW}: ${(sim.t / YR / 1e6).toFixed(2)} Myr (${((Date.now() - t0) / 60000).toFixed(1)} min)\n`);
  }
  for (let s = 0; s <= nSamples; s++) {
    if (s > 0) sim.step(stepsPerSample);
    const tYr = sim.t / YR;
    S.t.push(tYr);
    NAMES.forEach((p, i) => { const { r, v } = sim.helio(i + 1); const o = oscul(r, v, sim.gm + gms[i + 1]); const E = S.elements[p]; E.w.push(o.w); E.Om.push(o.Om); E.e.push(o.e); E.inc.push(o.inc); });
    if (s % 500 === 0) process.stdout.write(`${tag(physics, eps)} ${(tYr / 1e6).toFixed(2)} Myr (${((Date.now() - t0) / 60000).toFixed(1)} min)\n`);
  }
  const out = { years: Math.round(S.t[S.t.length - 1] - S.t[0]), windowIndex: WINDOW, integrator: 'wh', dt: DT_S / 86400, gr: full ? 1 : 0, lunarQuadrupole: full ? { qTilde, aEmKm: TL.moonDistance, effectiveFactor: LUNAR_QUAD_EFFECTIVE_FACTOR } : null, frame: 'ecliptic', sampleDays: CADENCE_YR * 365.25, gmOverGm0: 1, planetMassScale: eps, t: S.t, elements: S.elements };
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
// THE CACHE'S VALIDITY (plan 46 C0): a sidecar per cell; the plan-45 cells adopted once through the record's stamp
// ============================================================================================================
const rdJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (s) => 'sha256:' + crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
/** What a cached dump depends on: the worker's own source (and the helper it closes over), the engine inputs, the cell. */
function expectedSidecar(physics, eps) {
  return {
    // window 1's sidecars predate the window field and must keep matching: the field is written for later windows only
    cell: { physics, eps, ...(WINDOW === 1 ? {} : { window_index: WINDOW }), dt_days: DT_S / 86400, cadence_yr: CADENCE_YR, window_years: realWindowYears(eps), naff_terms: NAFF_TERMS },
    worker_source: sha(worker.toString() + '\n' + oscul.toString()),
    engine_inputs: Object.fromEntries(ENGINE_INPUTS.map((rel) => [rel, fingerprint(rel)])),
    naff: fingerprint(NAFF),
  };
}
/** A sidecar is valid when its cell, worker source and NAFF match the expected ones exactly and every engine input IT
 *  recorded still verifies in the convention it carries. The set it records may be the former one (constants.js and
 *  astro-reference.json whole, by bytes): a dump whose recorded inputs are unchanged is current whatever the current
 *  declaration names, so the sidecar is rewritten to the current set on its first reuse — the cache migrates itself,
 *  no cell is re-run for a declaration change (plan 62 B). */
function sidecarValid(have, expected) {
  if (!have || !have.engine_inputs || typeof have.engine_inputs !== 'object') return false;
  const same = (k) => JSON.stringify(have[k]) === JSON.stringify(expected[k]);
  if (!same('cell') || !same('worker_source') || !same('naff')) return false;
  return Object.entries(have.engine_inputs).every(([rel, h]) => fs.existsSync(path.join(ROOT, rel)) && matchesRecorded(rel, h));
}

/** The REAL cache's plan for one cell: 'reuse' (sidecar valid), 'adopt' (a plan-45 cell the record vouches for), or 'run'. */
function cellPlan(physics, eps, record) {
  const have = fs.existsSync(realDumpPath(physics, eps)) && fs.existsSync(realModesPath(physics, eps));
  if (!have) return 'run';
  const expected = expectedSidecar(physics, eps);
  if (fs.existsSync(sidecarPath(physics, eps))) {
    const sidecar = rdJson(sidecarPath(physics, eps));
    if (!sidecarValid(sidecar, expected)) return 'run';
    if (JSON.stringify(sidecar.engine_inputs) !== JSON.stringify(expected.engine_inputs)) fs.writeFileSync(sidecarPath(physics, eps), JSON.stringify(expected, null, 2) + '\n');
    return 'reuse';
  }
  // no sidecar: a cell from before C0 — adopted only through the record's own stamp, once (window 1's cells only)
  if (WINDOW !== 1 || !record || !record.protocol || !record.inputs || !record.inputs.files) return 'run';
  const P = record.protocol;
  const cellRecorded = (P.planet_mass_scales || []).includes(eps) && P.dt_days === DT_S / 86400 && P.cadence_yr === CADENCE_YR && Math.abs((P.window_myr_by_eps || {})[eps] * 1e6 - realWindowYears(eps)) < 1 && P.naff_terms === NAFF_TERMS;
  if (!cellRecorded) return 'run';
  for (const rel of [...ENGINE_INPUTS, NAFF]) if (!matchesRecorded(rel, record.inputs.files[rel])) return 'run';
  return 'adopt';
}

// ============================================================================================================
// ORCHESTRATION: the cells the cache lacks as parallel workers, then NAFF on them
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
    if (jobs.length === 0) resolve(results); else launch();
  });
}

/** The real cache's plan per cell (printed by --smoke too, so the adoption path is seen before the write; a smoke run runs every cell on its own tags). */
function planCells(record) {
  const cells = [];
  for (const physics of SYSTEMS) for (const eps of EPS) cells.push({ physics, eps, real_plan: cellPlan(physics, eps, record), plan: SMOKE ? 'run' : cellPlan(physics, eps, record) });
  return cells;
}

async function integrateAll(cells) {
  fs.mkdirSync(CACHE, { recursive: true });
  const toRun = cells.filter((c) => c.plan === 'run');
  // the longest windows first, so the critical path starts at once
  toRun.sort((a, b) => a.eps - b.eps);
  const jobs = toRun.map((c) => ({ name: tag(c.physics, c.eps), log: path.join(CACHE, `w6-${tag(c.physics, c.eps)}.log`), args: [path.join(ROOT, SELF), '--worker', c.physics, String(c.eps), '--window', String(WINDOW), ...(SMOKE ? ['--smoke'] : [])] }));
  console.log(`[1/3] ${jobs.length} integration(s) of ${cells.length} cells (${cells.filter((c) => c.plan === 'reuse').length} reused, ${cells.filter((c) => c.plan === 'adopt').length} adopted from the plan-45 record), ${Math.min(MAX_WORKERS, Math.max(1, jobs.length))} at a time (dt ${DT_S / 86400} d, cadence ${CADENCE_YR} yr; windows ${toRun.map((c) => `${(windowYears(c.eps) / 1e6).toFixed(2)} Myr at ε ${c.eps}`).join(', ') || 'none'})`);
  await runPool(jobs, MAX_WORKERS, 'integration');
  const naffJobs = toRun.map((c) => ({ name: tag(c.physics, c.eps), log: path.join(CACHE, `w6-${tag(c.physics, c.eps)}-naff.log`), args: [path.join(ROOT, NAFF), `file=${dumpPath(c.physics, c.eps)}`, `terms=${NAFF_TERMS}`, `out=${modesPath(c.physics, c.eps)}`] }));
  console.log(`[2/3] NAFF (${NAFF_TERMS} terms) on ${naffJobs.length} window(s), ${Math.min(os.cpus().length - 1, Math.max(1, naffJobs.length))} at a time`);
  await runPool(naffJobs, Math.max(1, os.cpus().length - 1), 'naff');
  // every cell the record will read now carries its sidecar (the run ones fresh, the adopted ones through the record's stamp)
  if (!SMOKE) for (const c of cells) fs.writeFileSync(sidecarPath(c.physics, c.eps), JSON.stringify(expectedSidecar(c.physics, c.eps), null, 2) + '\n');
}

// ============================================================================================================
// ANALYSIS: the lines per cell, the order fits, the predicted exponents, the rules
// ============================================================================================================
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
/** Assignment B of the cross terms (plan 46 R6): the Newtonian orders on the Newtonian coefficients, EVERY added-rate order (full − Newtonian) at M⁴. */
const predictedExponentAssignmentB = (aFull, aNewt) => {
  const num = aNewt.reduce((s, c, k) => s + ORDER_SCALING[k] * c, 0) + 4 * aFull.reduce((s, c, k) => s + (c - aNewt[k]), 0);
  return num / aFull.reduce((s, c) => s + c, 0);
};

/** Least-squares polynomial of degree `deg` with the INTERCEPT FIXED at a0 — fits y − a0 to Σ_{k≥1} a_k x^k; returns [a0, a₁, …]. */
function polyfitFixedIntercept(xs, ys, deg, a0) {
  const n = deg;
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  for (let k = 0; k < xs.length; k++) { const y = ys[k] - a0; for (let p = 1; p <= n; p++) { b[p - 1] += y * xs[k] ** p; for (let q = 1; q <= n; q++) A[p - 1][q - 1] += xs[k] ** (p + q); } }
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let j = c; j < n; j++) A[r][j] -= f * A[c][j]; b[r] -= f * b[c]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
  return [a0, ...x];
}

/** One polynomial's record: coefficients, the value and the order shares at ε = 1, the residual RMS, the predicted exponent. */
function polyRecord(xs, ys, deg) { return polyRecordFrom(polyfit(xs, ys, deg), xs, ys); }
function polyRecordFrom(a, xs, ys) {
  const f1 = polyval(a, 1);
  const names = ['mass_independent', 'first_order', 'second_order', 'third_order', 'fourth_order'];
  return {
    ...Object.fromEntries(a.map((c, k) => [`a${k}`, c])),
    f_at_eps1: f1,
    residual_rms_arcsec_per_yr: Math.sqrt(xs.reduce((s, x, i) => s + (polyval(a, x) - ys[i]) ** 2, 0) / xs.length),
    shares_at_eps1: Object.fromEntries(a.map((c, k) => [names[k], c / f1])),
    predicted_exponent: predictedExponent(a),
    coefficients: a,
  };
}

/** The order fit of one line from its (ε, f) points: the quadratic (recorded), the cubic (the prediction), the quartic (the resolution). */
function orderFit(points) {
  const xs = points.map((p) => p.eps), ys = points.map((p) => p.f_arcsec_per_yr);
  const quadratic = polyRecord(xs, ys, 2), cubic = polyRecord(xs, ys, 3), quartic = polyRecord(xs, ys, 4);
  return {
    points,
    quadratic, cubic, quartic,
    prediction: 'cubic',
    resolution: Math.abs(cubic.predicted_exponent - quartic.predicted_exponent),
    resolution_quadratic_vs_cubic: Math.abs(quadratic.predicted_exponent - cubic.predicted_exponent),
  };
}

/**
 * The order fit with the intercept FIXED at its physical value (POST-HOC, plan 46 §4 — found after the data, decides nothing
 * under the plan's rules): a₀ ≡ 0 for a Newtonian line (no planet-mass-independent rate exists there), a₀ ≡ the record's
 * first-order added-rate shift for the real system's g₂, g₅ and beat. A free intercept carries weight 4 against the line's ~0.9
 * in the exponent, so NAFF-level noise on a₀ (g₅: −0.0075 ″/yr, 0.2 % of the line) moved the free estimate by −0.007.
 */
function constrainedOrderFit(points, a0) {
  if (a0 === null || a0 === undefined) return null;
  const xs = points.map((p) => p.eps), ys = points.map((p) => p.f_arcsec_per_yr);
  const quadratic = polyRecordFrom(polyfitFixedIntercept(xs, ys, 2, a0), xs, ys), cubic = polyRecordFrom(polyfitFixedIntercept(xs, ys, 3, a0), xs, ys), quartic = polyRecordFrom(polyfitFixedIntercept(xs, ys, 4, a0), xs, ys);
  return { a0_fixed_arcsec_per_yr: a0, quadratic, cubic, quartic, prediction: 'cubic', resolution: Math.abs(cubic.predicted_exponent - quartic.predicted_exponent) };
}

/** The intercepts the physics fixes, per line: 0 for the Newtonian system; the W5 record's first-order added-rate shift for the real system (g₂, g₅, the beat only). */
function fixedIntercepts(physics, w5) {
  if (physics === 'newtonian') return { venus: 0, jupiter: 0, saturn: 0, beat: 0 };
  const g2 = w5.first_order_prediction.g2.shift_arcsec_per_yr, g5 = w5.first_order_prediction.g5.shift_arcsec_per_yr;
  return { venus: g2, jupiter: g5, saturn: null, beat: g2 - g5 };
}

function analyzeSystem(physics, w5) {
  const tables = Object.fromEntries(EPS.map((e) => [e, rdJson(modesPath(physics, e)).modes]));
  const fixed = fixedIntercepts(physics, w5);
  const lines = {};
  for (const p of PLANETS) {
    const m1 = tables[1][p].z[0];
    const f1 = asy(m1);
    // the line in every cell is the planet's LARGEST-amplitude z term — the definition the ε = 1 cell uses; the ε-linear guess
    // (the term nearest ε × f(1)) is recorded as a flag, never followed: g₆'s second order is 3.6 % at ε 0.5 and the guess picked a harmonic
    const points = EPS.map((e) => { const m = tables[e][p].z[0]; return { eps: e, f_arcsec_per_yr: asy(m), amplitude: Math.hypot(m.re, m.im), nearest_to_linear_guess: match(tables[e][p].z, e * f1) === m }; });
    lines[p] = { leading_mode: nearestG(f1), ...orderFit(points), constrained: constrainedOrderFit(points, p in fixed ? fixed[p] : null) };
  }
  const beatPoints = EPS.map((e, i) => ({ eps: e, f_arcsec_per_yr: lines.venus.points[i].f_arcsec_per_yr - lines.jupiter.points[i].f_arcsec_per_yr }));
  const beat = orderFit(beatPoints);
  beat.constrained = constrainedOrderFit(beatPoints, fixed.beat);
  if (beat.constrained) {
    // the constrained estimator's resolution, built as the free one's (plan 47 R0): the lines' spreads propagated, the beat's own beside
    const cb = beat.constrained, c2 = lines.venus.constrained, c5 = lines.jupiter.constrained;
    const fbc = cb.cubic.f_at_eps1, f2c = c2.cubic.f_at_eps1, f5c = c5.cubic.f_at_eps1;
    cb.resolution_direct = cb.resolution;
    cb.resolution_propagated = (Math.abs(f2c) / Math.abs(fbc)) * c2.resolution + (Math.abs(f5c) / Math.abs(fbc)) * c5.resolution;
    cb.line_to_beat_ratios = { g2: Math.abs(f2c / fbc), g5: Math.abs(f5c / fbc) };
    cb.resolution = Math.max(cb.resolution_direct, cb.resolution_propagated);
  }
  // the beat's resolution PROPAGATED from the lines (plan 46 R0): each line's spread times the line-to-beat ratio at ε = 1
  const fb = beat.cubic.f_at_eps1, f2 = lines.venus.cubic.f_at_eps1, f5 = lines.jupiter.cubic.f_at_eps1;
  beat.resolution_direct = beat.resolution;
  beat.resolution_propagated = (Math.abs(f2) / Math.abs(fb)) * lines.venus.resolution + (Math.abs(f5) / Math.abs(fb)) * lines.jupiter.resolution;
  beat.line_to_beat_ratios = { g2: Math.abs(f2 / fb), g5: Math.abs(f5 / fb) };
  beat.resolution = Math.max(beat.resolution_direct, beat.resolution_propagated);
  return { physics, lines, g2: lines.venus, g5: lines.jupiter, g6: lines.saturn, beat: { ...beat, period_at_eps1_kyr: 1296000 / beat.cubic.f_at_eps1 / 1000 } };
}

/** The ε = 1 cell against W5's twin W0 (the same seed, dt, cadence and physics; constant mass) — a reproduction, informational. */
function w5TwinAgreement(physics) {
  const p = path.join(W5_CACHE, `w5-${physics}-d10-ref-w0-modes.json`);
  if (SMOKE || WINDOW !== 1 || !fs.existsSync(p)) return null;   // W0 is the FIRST window; a later window has no twin to agree with
  const w5 = rdJson(p).modes, w6 = rdJson(modesPath(physics, 1)).modes;
  return { file: path.relative(ROOT, p), g2_diff_arcsec_per_yr: asy(w6.venus.z[0]) - asy(w5.venus.z[0]), g5_diff_arcsec_per_yr: asy(w6.jupiter.z[0]) - asy(w5.jupiter.z[0]), expectation: 'bit-identical (the same code path with ε = 1 and no ramp)' };
}

/**
 * The pre-registered rules on one system's fits against the W5 record. `estimator` is 'free' (plan 46 §1: the cubic with a
 * fitted intercept) or 'constrained' (plan 47 §1: the intercept fixed at its physical value) — the record names which.
 */
function verdicts(sys, w5, estimator) {
  const ref = sys.physics === 'full' ? w5.real_system : w5.newtonian;
  const E = (L) => (estimator === 'constrained' ? L.constrained : L);   // the fit block the rules read
  const B = E(sys.beat), G2 = E(sys.g2), G5 = E(sys.g5);
  const sigmaFit = B.resolution;
  const tol = ref.sigma + 2 * sigmaFit;
  const dx = B.cubic.predicted_exponent - ref.beat_exponent;
  const r0 = sigmaFit <= RULES.r0_resolution_max;
  const out = {
    estimator,
    r0_resolution: { sigma_fit: sigmaFit, sigma_direct: B.resolution_direct, sigma_propagated: B.resolution_propagated, lines: { g2: G2.resolution, g5: G5.resolution }, line_to_beat_ratios: B.line_to_beat_ratios, correlated_lines: B.resolution_direct > B.resolution_propagated, max: RULES.r0_resolution_max, pass: r0 },
    ramp_record: { beat_exponent: ref.beat_exponent, sigma: ref.sigma, g2_exponent: ref.g2_exponent, g5_exponent: ref.g5_exponent },
    beat_vs_ramp: { predicted: B.cubic.predicted_exponent, predicted_quadratic: B.quadratic.predicted_exponent, predicted_quartic: B.quartic.predicted_exponent, measured: ref.beat_exponent, difference: dx, tolerance: tol, rule: sys.physics === 'full' ? 'R2' : 'R1', decided: r0, pass: r0 && Math.abs(dx) <= tol },
    g2_vs_ramp: { predicted: G2.cubic.predicted_exponent, resolution: G2.resolution, measured: ref.g2_exponent, difference: G2.cubic.predicted_exponent - ref.g2_exponent },
    g5_vs_ramp: { predicted: G5.cubic.predicted_exponent, resolution: G5.resolution, measured: ref.g5_exponent, difference: G5.cubic.predicted_exponent - ref.g5_exponent },
  };
  if (sys.physics === 'newtonian' && estimator === 'free') {
    const lim = (L) => RULES.r3_intercept_fraction * Math.abs(L.cubic.f_at_eps1);
    out.r3_intercept = Object.fromEntries([['g2', sys.g2], ['g5', sys.g5], ['beat', sys.beat]].map(([k, L]) => [k, { a0_arcsec_per_yr: L.cubic.a0, max_arcsec_per_yr: lim(L), pass: Math.abs(L.cubic.a0) <= lim(L) }]));
    out.r3_intercept.pass = ['g2', 'g5', 'beat'].every((k) => out.r3_intercept[k].pass);
  }
  return out;
}

/** R6 — the cross terms, a RECORD under two assignments (plan 46 §1): the reading was written before the run. */
function crossTerms(systems, w5) {
  const rec = (key, measured, resolution) => {
    const F = systems.full[key].cubic.coefficients, N = systems.newtonian[key].cubic.coefficients;
    const xA = systems.full[key].cubic.predicted_exponent, xB = predictedExponentAssignmentB(F, N);
    return {
      delta_coefficients_full_minus_newtonian_arcsec_per_yr: Object.fromEntries(F.map((c, k) => [`a${k}`, c - N[k]])),
      assignment_a: { predicted: xA, measured, difference: xA - measured, within_resolution: Math.abs(xA - measured) <= resolution },
      assignment_b: { predicted: xB, measured, difference: xB - measured, within_resolution: Math.abs(xB - measured) <= resolution },
      resolution,
    };
  };
  return {
    reading: 'written before the run (plan 46 R6): B inside the resolution where A is not → the cross terms scale with the added rates and the formula moves to B in a plan 47; A inside, B not → plan 45\'s assignment stands; neither → the added rates\' weights are not analytic in ε at ε → 0 (the GR rates compete with the Laplace–Lagrange couplings, which vanish with ε). R2 is read on A.',
    assignment_a: 'the order rule on the full fit as it stands: every order k at M^{s_k}',
    assignment_b: 'the Newtonian orders on the Newtonian coefficients; every added-rate order (full − Newtonian, k = 0..3) at M⁴',
    g2: rec('g2', w5.real_system.g2_exponent, systems.full.g2.resolution),
    beat: rec('beat', w5.real_system.beat_exponent, systems.full.beat.resolution),
  };
}

const verdictWord = (v) => (v.pass ? 'PASS' : (v.decided ? 'FAIL' : 'not decided (R0 failed)'));

// ============================================================================================================
async function main() {
  if (WORKER >= 0) { await worker(ARGS[WORKER + 1], parseFloat(ARGS[WORKER + 2])); return; }
  const w5 = rdJson(path.join(ROOT, W5_REL));

  if (WRITE || SMOKE) {
    const t0 = Date.now();
    const record = fs.existsSync(OUT) ? rdJson(OUT) : null;
    const cells = planCells(record);
    // the real cache's plan — printed by the smoke too, so the adoption path is seen before the 2-hour write
    console.log(`  the real cache's plan: ${cells.map((c) => `${c.physics} ε${c.eps} ${c.real_plan}`).join(' · ')}`);
    await integrateAll(cells);
    console.log('[3/3] the order fits — NAFF (the record\'s instrument), the cubic the prediction, the quartic the resolution, R0 on the lines');
    const systems = Object.fromEntries(SYSTEMS.map((s) => [s, analyzeSystem(s, w5)]));
    for (const s of SYSTEMS) {
      const S = systems[s];
      console.log(`  ${s}: beat ${EPS.map((e, i) => `ε${e} ${S.beat.points[i].f_arcsec_per_yr.toFixed(4)}`).join(' · ')} → cubic a₀ ${S.beat.cubic.a0.toFixed(4)} a₁ ${S.beat.cubic.a1.toFixed(4)} a₂ ${S.beat.cubic.a2.toFixed(4)} a₃ ${S.beat.cubic.a3.toFixed(4)} ″/yr; predicted exponent ${S.beat.cubic.predicted_exponent.toFixed(4)} (quadratic ${S.beat.quadratic.predicted_exponent.toFixed(4)}, quartic ${S.beat.quartic.predicted_exponent.toFixed(4)}; σ direct ${S.beat.resolution_direct.toFixed(4)}, propagated ${S.beat.resolution_propagated.toFixed(4)})`);
      console.log(`     g₂ ${S.g2.cubic.predicted_exponent.toFixed(4)} ± ${S.g2.resolution.toFixed(4)} (shares M⁴ ${(S.g2.cubic.shares_at_eps1.mass_independent * 100).toFixed(2)} % · M¹ ${(S.g2.cubic.shares_at_eps1.first_order * 100).toFixed(2)} % · M⁰ ${(S.g2.cubic.shares_at_eps1.second_order * 100).toFixed(2)} % · M⁻¹ ${(S.g2.cubic.shares_at_eps1.third_order * 100).toFixed(2)} %) · g₅ ${S.g5.cubic.predicted_exponent.toFixed(4)} ± ${S.g5.resolution.toFixed(4)} (M⁰ share ${(S.g5.cubic.shares_at_eps1.second_order * 100).toFixed(2)} %) · g₆ ${S.g6.cubic.predicted_exponent.toFixed(4)} ± ${S.g6.resolution.toFixed(4)} (M⁰ share ${(S.g6.cubic.shares_at_eps1.second_order * 100).toFixed(2)} %)` + PLANETS.map((p) => ` · ${p} ${S.lines[p].leading_mode} ${S.lines[p].cubic.predicted_exponent.toFixed(3)}`).join(''));
    }
    if (SMOKE) { console.log(`  smoke run on ${SCALE} of the spans (${((Date.now() - t0) / 60000).toFixed(1)} min) — lines unresolved, nothing written`); return; }

    // window 1 reads plan 46's rules on the free cubic; window N ≥ 2 reads plan 47's on the constrained estimator
    const ESTIMATOR = WINDOW === 1 ? 'free' : 'constrained';
    const V = Object.fromEntries(SYSTEMS.map((s) => [s, verdicts(systems[s], w5, ESTIMATOR)]));
    const shiftPred = w5.first_order_prediction.g2.shift_arcsec_per_yr;
    const interceptDiff = systems.full.g2.cubic.a0 - systems.newtonian.g2.cubic.a0;
    const r4 = { g2_intercept_full_minus_newtonian_arcsec_per_yr: interceptDiff, first_order_predicted_shift_arcsec_per_yr: shiftPred, measured_scope_shift_arcsec_per_yr: w5.first_order_prediction.g2.line_full_arcsec_per_yr - w5.first_order_prediction.g2.line_newtonian_arcsec_per_yr, ratio: interceptDiff / shiftPred, fraction_max: RULES.r4_shift_fraction, pass: Math.abs(interceptDiff / shiftPred - 1) <= RULES.r4_shift_fraction, g5_intercept_full_minus_newtonian_arcsec_per_yr: systems.full.g5.cubic.a0 - systems.newtonian.g5.cubic.a0 };
    const r6 = crossTerms(systems, w5);
    const walkSeconds = Math.round((Date.now() - t0) / 10) / 100;
    for (const s of SYSTEMS) { const v = V[s]; console.log(`  ${s.toUpperCase()}: R0 σ_fit ${v.r0_resolution.sigma_fit.toFixed(4)} (direct ${v.r0_resolution.sigma_direct.toFixed(4)}, propagated ${v.r0_resolution.sigma_propagated.toFixed(4)}) ${v.r0_resolution.pass ? 'PASS' : 'FAIL'} · ${v.beat_vs_ramp.rule} predicted ${v.beat_vs_ramp.predicted.toFixed(4)} vs ramp ${v.beat_vs_ramp.measured.toFixed(4)} (Δ ${v.beat_vs_ramp.difference >= 0 ? '+' : ''}${v.beat_vs_ramp.difference.toFixed(4)} at ${v.beat_vs_ramp.tolerance.toFixed(4)}) ${verdictWord(v.beat_vs_ramp)}` + (v.r3_intercept ? ` · R3 intercepts ${v.r3_intercept.pass ? 'PASS' : 'FAIL'} (beat a₀ ${v.r3_intercept.beat.a0_arcsec_per_yr.toFixed(4)} ″/yr)` : '')); }
    console.log(`  R4 g₂ intercept, full − Newtonian ${interceptDiff >= 0 ? '+' : ''}${interceptDiff.toFixed(4)} ″/yr vs the first-order shift ${shiftPred.toFixed(4)} (ratio ${r4.ratio.toFixed(3)}) ${r4.pass ? 'PASS' : 'FAIL'}`);
    console.log(`  R6 cross terms (record): g₂ A ${r6.g2.assignment_a.predicted.toFixed(4)} / B ${r6.g2.assignment_b.predicted.toFixed(4)} vs ramp ${r6.g2.assignment_a.measured.toFixed(4)} at ± ${r6.g2.resolution.toFixed(4)} · beat A ${r6.beat.assignment_a.predicted.toFixed(4)} / B ${r6.beat.assignment_b.predicted.toFixed(4)} vs ${r6.beat.assignment_a.measured.toFixed(4)} at ± ${r6.beat.resolution.toFixed(4)} · ${walkSeconds} s`);
    // plan 47 (window ≥ 2): R6 — the real system's beat and g₂ under three estimators, the reading written first; R7 — the
    // between-window wander of the constrained estimator against the window-1 record, the instrument's floor MEASURED
    let plan47 = null;
    if (WINDOW !== 1) {
      const ref = w5.real_system;
      const est = (key) => {
        const F = systems.full[key], N = systems.newtonian[key];
        const tol = ref[key === 'beat' ? 'beat_exponent' : 'g2_exponent'];
        const measuredIntercept = F.cubic.a0 - N.cubic.a0;                   // R4's quantity: the FREE fits' intercept difference, this window
        const b = constrainedOrderFit(F.points, measuredIntercept);
        const xC = predictedExponentAssignmentB(F.constrained.cubic.coefficients, N.constrained.cubic.coefficients);
        const within = (x) => Math.abs(x - tol) <= ref.sigma + 2 * F.constrained.resolution;
        return {
          measured: tol, tolerance: ref.sigma + 2 * F.constrained.resolution,
          a_first_order_shift: { a0_fixed_arcsec_per_yr: F.constrained.a0_fixed_arcsec_per_yr, predicted: F.constrained.cubic.predicted_exponent, within_tolerance: within(F.constrained.cubic.predicted_exponent) },
          b_measured_intercept: { a0_fixed_arcsec_per_yr: measuredIntercept, predicted: b.cubic.predicted_exponent, resolution: b.resolution, within_tolerance: within(b.cubic.predicted_exponent) },
          c_cross_terms_at_m4: { predicted: xC, within_tolerance: within(xC) },
        };
      };
      const w1 = fs.existsSync(path.join(ROOT, 'data/w6-mass-order-scan.json')) ? rdJson(path.join(ROOT, 'data/w6-mass-order-scan.json')) : null;
      const wander = w1 && Object.fromEntries(SYSTEMS.map((s) => [s, Object.fromEntries(['g2', 'g5', 'beat'].map((k) => {
        const a = w1.systems[s][k].constrained, b = systems[s][k].constrained;
        return [k, a && b ? { window1: a.cubic.predicted_exponent, [`window${WINDOW}`]: b.cubic.predicted_exponent, difference: b.cubic.predicted_exponent - a.cubic.predicted_exponent, free_window1: w1.systems[s][k].cubic.predicted_exponent, [`free_window${WINDOW}`]: systems[s][k].cubic.predicted_exponent } : null];
      }))]));
      plan47 = {
        r6_real_system_miss: { reading: 'written before the run (plan 47 §1 R6): (B) inside σ_W5 + 2σ_fit where (A) is not → the first-order shift UNDER-READS the added rates\' intercept; (C) inside and (B) not → the cross terms scale with the added rates; none → the real system\'s order structure is not analytic in ε at ε → 0. A record: none of the three moves a surface in this plan.', beat: est('beat'), g2: est('g2') },
        r7_between_window_wander: { note: 'the constrained estimator\'s change between window 1 (plans 45/46, the exploration set) and this window — the instrument\'s floor measured on itself (R7, a record); the free estimator\'s change beside it', systems: wander },
      };
      for (const s of SYSTEMS) if (wander && wander[s].beat) console.log(`  R7 wander (${s}): constrained beat ${wander[s].beat.window1.toFixed(4)} → ${wander[s].beat[`window${WINDOW}`].toFixed(4)} (Δ ${wander[s].beat.difference >= 0 ? '+' : ''}${wander[s].beat.difference.toFixed(4)}) · g₂ Δ ${wander[s].g2.difference >= 0 ? '+' : ''}${wander[s].g2.difference.toFixed(4)} · g₅ Δ ${wander[s].g5.difference >= 0 ? '+' : ''}${wander[s].g5.difference.toFixed(4)}`);
      const r6 = plan47.r6_real_system_miss.beat;
      console.log(`  R6 real beat (record): A ${r6.a_first_order_shift.predicted.toFixed(4)} · B ${r6.b_measured_intercept.predicted.toFixed(4)} (a₀ ${r6.b_measured_intercept.a0_fixed_arcsec_per_yr.toFixed(4)}) · C ${r6.c_cross_terms_at_m4.predicted.toFixed(4)} vs ramp ${r6.measured.toFixed(4)} at ± ${r6.tolerance.toFixed(4)} → ${['a_first_order_shift', 'b_measured_intercept', 'c_cross_terms_at_m4'].filter((k) => r6[k].within_tolerance).map((k) => k[0].toUpperCase()).join(', ') || 'none'} inside`);
    }
    // the post-hoc reading (plan 46 §4, window 1 only): the intercept fixed at its physical value — recorded beside the rules, never a verdict
    const postHoc = WINDOW !== 1 ? null : { note: 'POST-HOC (plan 46 §4, found after the data; decides nothing under the pre-registered rules — a pre-registered test of this estimator needs fresh cells): the same order fits with the INTERCEPT FIXED at its physical value — a₀ ≡ 0 for the Newtonian lines (no planet-mass-independent rate exists there) and a₀ ≡ the ramp record\'s first-order added-rate shift for the real system\'s g₂, g₅ and beat. A free intercept carries weight 4 against the line\'s ~0.9 in the exponent; the free fit\'s a₀ on the Newtonian g₅ was −0.0075 ″/yr (0.2 % of the line, inside R3) and moved the exponent by −0.007.', systems: {} };
    for (const s of (postHoc ? SYSTEMS : [])) {
      const S = systems[s], ref = s === 'full' ? w5.real_system : w5.newtonian;
      const row = (L, measured) => L.constrained && { a0_fixed_arcsec_per_yr: L.constrained.a0_fixed_arcsec_per_yr, predicted: L.constrained.cubic.predicted_exponent, predicted_quadratic: L.constrained.quadratic.predicted_exponent, predicted_quartic: L.constrained.quartic.predicted_exponent, resolution: L.constrained.resolution, residual_rms_arcsec_per_yr: L.constrained.cubic.residual_rms_arcsec_per_yr, measured, difference: L.constrained.cubic.predicted_exponent - measured };
      postHoc.systems[s] = { g2: row(S.g2, ref.g2_exponent), g5: row(S.g5, ref.g5_exponent), beat: row(S.beat, ref.beat_exponent) };
      const B = postHoc.systems[s].beat;
      console.log(`  post-hoc, a₀ fixed (${s}): g₂ ${postHoc.systems[s].g2.predicted.toFixed(4)} ± ${postHoc.systems[s].g2.resolution.toFixed(4)} vs ${ref.g2_exponent.toFixed(4)} · g₅ ${postHoc.systems[s].g5.predicted.toFixed(4)} ± ${postHoc.systems[s].g5.resolution.toFixed(4)} vs ${ref.g5_exponent.toFixed(4)} · beat ${B.predicted.toFixed(4)} ± ${B.resolution.toFixed(4)} vs ${ref.beat_exponent.toFixed(4)} (Δ ${B.difference >= 0 ? '+' : ''}${B.difference.toFixed(4)}) — a record, not a verdict`);
    }

    const artifact = {
      _description: (WINDOW === 1 ? 'The 405-kyr mass exponent from its ORDER STRUCTURE — GENERATED by tools/verify/w6-mass-order-scan.js --write (plans 45 and 46): ' : `The 405-kyr mass exponent from its ORDER STRUCTURE on FRESH cells — GENERATED by tools/verify/w6-mass-order-scan.js --window ${WINDOW} --write (plan 47: window ${WINDOW} of the same trajectories, the rules on the CONSTRAINED estimator written before the run): `) + 'every planetary GM scaled by ε at fixed GM☉ (seven ε from 0.5 to 1.25; one 4 Myr/ε window each; both systems; the engine\'s NAFF), the fits f(ε) = Σ a_k ε^k of every leading line and of the g₂ − g₅ beat (the cubic the prediction, the quartic its resolution), the predicted solar-mass exponent Σ s_k a_k / Σ a_k with s = [4, 1, 0, −1, −2] (M⁴ for the planet-mass-independent rates, M¹ first order, M⁰ second, M⁻¹ third, M⁻² fourth) against the ramp record (data/w5-mass-exponents.json), the resolution read on the LINES and propagated to the beat. The plain run re-derives every fit from the recorded lines (exit 1 on divergence).',
      protocol: { window_index: WINDOW, window_rule_index: WINDOW === 1 ? 'the first 4 Myr/ε of each trajectory (plans 45/46)' : `window ${WINDOW}: [${WINDOW - 1}, ${WINDOW}] × 4 Myr/ε of the same trajectories, the windows before it integrated without sampling (plan 47: fresh cells; the window-1 cells are the exploration set and are read by no rule)`, estimator: ESTIMATOR, integrator: 'WH order 2 (tools/explore/nbody-wh.mjs), democratic heliocentric, exact Kepler drifts', dt_days: DT_S / 86400, cadence_yr: CADENCE_YR, planet_mass_scales: EPS, window_myr_by_eps: Object.fromEntries(EPS.map((e) => [e, windowYears(e) / 1e6])), window_rule: '4 Myr / ε — the same number of secular cycles in every cell', naff_terms: NAFF_TERMS, order_scaling: ORDER_SCALING, prediction_degree: PREDICTION_DEGREE, prediction: 'x = Σ s_k a_k / Σ a_k at ε = 1 on the cubic fit; the quartic fit\'s prediction is the resolution, per line, propagated to the beat by the line-to-beat ratios', line_following: 'each planet\'s leading z mode — the LARGEST-amplitude term of every cell (the ε = 1 definition); the beat is Venus\'s line minus Jupiter\'s. Each point records whether the ε-linear guess (the term nearest ε × f(1), plan 45\'s follower) is the same term — it is for g₂ and g₅ in every cell, and is not for Saturn at ε ≤ 0.75, Uranus at 1.25 and the real system\'s Mercury at ε ≤ 0.625, where the guess picked a harmonic (g₆\'s second order is 3.6 % at ε 0.5)', bodies: PLANETS, seed: 'tools/explore/j2000-state.mjs (Horizons J2000, DE440 GMs × ε), shifted to the barycentre of the scaled masses', physics: { newtonian: 'point masses, nine bodies — W5\'s own scope', full: '1PN Sun–planet term + the Earth–Moon quadrupole on Earth, as W5\'s full variant (both independent of ε)' }, cells: cells.map((c) => ({ physics: c.physics, eps: c.eps, source: c.plan === 'run' ? 'run' : (c.plan === 'adopt' ? 'adopted from the plan-45 record through its stamp (C0)' : 'reused (sidecar matched)') })), cache_rule: 'plan 46 C0: a cell is reused only beside a sidecar matching the worker\'s source, the engine inputs\' fingerprints and the cell\'s protocol; the plan-45 cells were adopted once through the record\'s stamp' },
      rules: { estimator: ESTIMATOR === 'free' ? 'the cubic with a FITTED intercept (plan 46 §1)' : 'the cubic with the intercept FIXED at its physical value — 0 for a Newtonian line, the ramp record\'s first-order added-rate shift for the real system\'s g₂, g₅ and beat (plan 47 §1); the free fit recorded beside, read by no rule', r0: `σ_fit = max(the beat\'s direct |x(cubic) − x(quartic)|, the lines\' spreads propagated by the line-to-beat ratios) on the ${ESTIMATOR} estimator ≤ ${RULES.r0_resolution_max} per system, read first`, r1_r2: `the predicted beat exponent (the ${ESTIMATOR} cubic) within σ_W5 + 2 σ_fit of the ramp record (R1 Newtonian, the control; R2 the real system, on assignment A)`, r3: `the Newtonian intercept |a₀| ≤ ${RULES.r3_intercept_fraction * 100} % of the line at ε = 1 (g₂, g₅, the beat)`, r4: `the real system\'s g₂ intercept minus the Newtonian one within ${RULES.r4_shift_fraction * 100} % of the record\'s first-order g₂ shift`, r6: 'the cross terms recorded under assignments A and B, the reading written first; no rule', source: 'plan 46 §1, written before the run (plan 45 §1 for R1–R5)' },
      systems,
      verdicts: { ...V, r4_added_rates: r4, r6_cross_terms: r6 },
      ...(postHoc ? { post_hoc_exploration: postHoc } : {}),
      ...(plan47 ? { plan47 } : {}),
      w5_twin_w0_agreement: Object.fromEntries(SYSTEMS.map((s) => [s, w5TwinAgreement(s)])),
      generatedAtWalkSeconds: walkSeconds,
      // the stamp's generator string carries every flag that selects what it writes (doc 111 §1.64: a stamp without its
      // `--window 2` ran window 1 twice through a 14-h cascade and never window 2)
      inputs: buildInputsBlock(`node tools/verify/w6-mass-order-scan.js${WINDOW === 1 ? '' : ` --window ${WINDOW}`} --write`, INPUT_FILES),
    };
    fs.writeFileSync(OUT, JSON.stringify(artifact, null, 2) + '\n');
    console.log(`  ✓ wrote ${REL}`);
    return;
  }

  // plain run: every fit re-derived from the recorded lines
  if (!fs.existsSync(OUT)) { console.error(`${REL} is absent — run with --write (~2.3 h)`); process.exit(1); }
  const prev = rdJson(OUT);
  let diverged = 0;
  const check = (label, a, b, tol) => { if (!(Math.abs(a - b) <= tol)) { diverged++; console.log(`  DIVERGED ${label}: recorded ${a}, recomputed ${b}`); } };
  for (const s of SYSTEMS) {
    const S = prev.systems[s];
    for (const [k, L] of [...PLANETS.map((p) => [p, S.lines[p]]), ['beat', S.beat]]) {
      const f = orderFit(L.points);
      for (const d of ['quadratic', 'cubic', 'quartic']) {
        check(`${s} ${k} ${d} a0`, L[d].a0, f[d].a0, 1e-9); check(`${s} ${k} ${d} a2`, L[d].a2, f[d].a2, 1e-9);
        check(`${s} ${k} ${d} predicted exponent`, L[d].predicted_exponent, f[d].predicted_exponent, 1e-9);
      }
      check(`${s} ${k} resolution (direct)`, k === 'beat' ? L.resolution_direct : L.resolution, f.resolution, 1e-9);
    }
    const fb = S.beat.cubic.f_at_eps1;
    check(`${s} beat propagated resolution`, S.beat.resolution_propagated, (Math.abs(S.g2.cubic.f_at_eps1 / fb)) * S.g2.resolution + (Math.abs(S.g5.cubic.f_at_eps1 / fb)) * S.g5.resolution, 1e-9);
    check(`${s} beat resolution`, S.beat.resolution, Math.max(S.beat.resolution_direct, S.beat.resolution_propagated), 1e-12);
    const ref = s === 'full' ? w5.real_system : w5.newtonian;
    // the rules' fit block is the one the record names (free: plans 45/46; constrained: plan 47)
    const RB = (prev.verdicts[s].estimator === 'constrained') ? S.beat.constrained : S.beat;
    check(`${s} ramp record beat`, prev.verdicts[s].ramp_record.beat_exponent, ref.beat_exponent, 1e-12);
    check(`${s} rule estimator`, prev.verdicts[s].beat_vs_ramp.predicted, RB.cubic.predicted_exponent, 1e-12);
    check(`${s} beat difference`, prev.verdicts[s].beat_vs_ramp.difference, RB.cubic.predicted_exponent - ref.beat_exponent, 1e-9);
    check(`${s} tolerance`, prev.verdicts[s].beat_vs_ramp.tolerance, ref.sigma + 2 * RB.resolution, 1e-9);
    if (S.beat.constrained) {
      const c2 = S.g2.constrained, c5 = S.g5.constrained, cb = S.beat.constrained, fb = cb.cubic.f_at_eps1;
      check(`${s} constrained beat propagated resolution`, cb.resolution_propagated, Math.abs(c2.cubic.f_at_eps1 / fb) * c2.resolution + Math.abs(c5.cubic.f_at_eps1 / fb) * c5.resolution, 1e-9);
      check(`${s} constrained beat resolution`, cb.resolution, Math.max(cb.resolution_direct, cb.resolution_propagated), 1e-12);
    }
  }
  check('R4 first-order shift', prev.verdicts.r4_added_rates.first_order_predicted_shift_arcsec_per_yr, w5.first_order_prediction.g2.shift_arcsec_per_yr, 1e-12);
  for (const s of SYSTEMS) {
    const fixed = fixedIntercepts(s, w5), S = prev.systems[s];
    for (const [k, L, a0] of [['g2', S.g2, fixed.venus], ['g5', S.g5, fixed.jupiter], ['beat', S.beat, fixed.beat]]) {
      const c = constrainedOrderFit(L.points, a0);
      check(`constrained ${s} ${k} a0`, L.constrained.a0_fixed_arcsec_per_yr, a0, 0);
      check(`constrained ${s} ${k} cubic predicted`, L.constrained.cubic.predicted_exponent, c.cubic.predicted_exponent, 1e-9);
      check(`constrained ${s} ${k} resolution (direct)`, k === 'beat' ? L.constrained.resolution_direct : L.constrained.resolution, c.resolution, 1e-9);
      if (prev.post_hoc_exploration) check(`post-hoc ${s} ${k} recorded row`, prev.post_hoc_exploration.systems[s][k].predicted, c.cubic.predicted_exponent, 1e-12);
    }
  }
  if (prev.plan47) for (const k of ['beat', 'g2']) {
    const F = prev.systems.full[k], N = prev.systems.newtonian[k], r6 = prev.plan47.r6_real_system_miss[k];
    check(`plan 47 R6 ${k} (B) a0`, r6.b_measured_intercept.a0_fixed_arcsec_per_yr, F.cubic.a0 - N.cubic.a0, 1e-12);
    check(`plan 47 R6 ${k} (B) predicted`, r6.b_measured_intercept.predicted, constrainedOrderFit(F.points, F.cubic.a0 - N.cubic.a0).cubic.predicted_exponent, 1e-9);
    check(`plan 47 R6 ${k} (C) predicted`, r6.c_cross_terms_at_m4.predicted, predictedExponentAssignmentB(F.constrained.cubic.coefficients, N.constrained.cubic.coefficients), 1e-9);
  }
  for (const k of ['g2', 'beat']) check(`R6 ${k} assignment B`, prev.verdicts.r6_cross_terms[k].assignment_b.predicted, predictedExponentAssignmentB(prev.systems.full[k].cubic.coefficients, prev.systems.newtonian[k].cubic.coefficients), 1e-9);
  if (diverged) { console.log(`  ✗ ${diverged} value(s) diverge — the record does not follow from its own inputs; re-run with --write`); process.exit(1); }
  const n = prev.verdicts.newtonian.beat_vs_ramp, f = prev.verdicts.full.beat_vs_ramp;
  const word = (v, r) => (v.pass ? `${r} pass` : (v.decided ? `${r} FAIL` : `${r} not decided — R0 failed`));
  console.log(`record ≡ its inputs (${REL}): order-structure exponent Newtonian ${n.predicted.toFixed(4)} vs ramp ${n.measured.toFixed(4)} (${word(n, 'R1')}), real system ${f.predicted.toFixed(4)} vs ${f.measured.toFixed(4)} (${word(f, 'R2')}), σ_fit ${prev.verdicts.newtonian.r0_resolution.sigma_fit.toFixed(4)} / ${prev.verdicts.full.r0_resolution.sigma_fit.toFixed(4)}`);
}

module.exports = { polyfit, predictedExponent, predictedExponentAssignmentB, orderFit, ORDER_SCALING, EPS };

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
