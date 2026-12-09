#!/usr/bin/env node
/**
 * THE 405-kyr PERIOD'S SOLAR-MASS EXPONENTS — the engine's own measurement, RECORDED (plan 42 A)
 * ================================================================================================
 *
 * Owns `data/w5-mass-exponents.json`. Until this generator the engine's exponent, 1.153 ± 0.002
 * (W5, doc 109 §14), reached the registry as a TYPED constant inside the REBOUND cross-check
 * (`const ENGINE = { beat_exponent: 1.153 … source: 'doc 109 §14' }`) — a number whose only source
 * was a page (CLAUDE.md §1.54); the run that measured it was a frozen explore script whose output
 * went into the doc by hand, and the real system's 1.263 (the full-physics run of 2026-11-29) was
 * in the same state. This generator runs W5's protocol itself and records what it measures.
 *
 * THE PROTOCOL (W5, doc 109 §14 — unchanged):
 *   t ∈ [0, 4.0] Myr        M = M₀                            (window W0)
 *   t ∈ [4.0, 4.5] Myr      smootherstep M₀ → (1 − δ)·M₀      (the in-flight ramp)
 *   t ∈ [4.5, 8.5] Myr      M = (1 − δ)·M₀                    (window W1)
 * WH order 2, dt 2 d, the nine bodies of the Horizons J2000 seed (tools/explore/j2000-state.mjs, the
 * campaign's one home) shifted to the barycentre; elements every 200 yr; NAFF with eight terms per
 * window (tools/explore/naff-frequencies.mjs, the campaign's own — never a re-implementation); a
 * constant-mass TWIN of the same physics removes the natural window-to-window wander:
 *   R = (f₁/f₀)_ramp ÷ (f₁/f₀)_twin,   exponent = ln R / ln(1 − δ).
 * Four variants — {Newtonian, full physics} × {δ = 1 %, 0.5 %} — each a ramp run and a twin: eight
 * integrations of 8.5 Myr (~2 h each), run as parallel worker processes. "Full physics" is the 1PN
 * Sun–planet term (makeWH's gr: true, reading the ramped GM☉ in flight) and the Earth–Moon
 * quadrupole on Earth as the banked series carries it ((3/4) q̃ a_EM² × the calibrated effective
 * factor, reading the ramped GM☉ through its GMS argument). The Newtonian variant is W5's own scope.
 *
 * ALSO RECORDED, from inputs the artifact names:
 *   · the first-order PREDICTION of the full-physics exponents composed from the mode table
 *     (data/nbody-deep-secular-modes.json: the Λ-weighted eigenvector weights of g₂ and g₅) and the
 *     per-planet rates the Newtonian system lacks (GR's 3GMn/(c²a(1−e²)) on the seed's own elements,
 *     the lunar quadrupole on Earth), both scaling as M⁴ under adiabatic mass loss — the method of
 *     tools/explore/w5-g2-shift-attribution.py (frozen), with the Newtonian exponents taken from
 *     THIS run's Newtonian variant, not typed;
 *   · the Kuruman count-bracket inversion (Lantink et al. 2024, SAJG 127:325; the authors' count of
 *     19 long-eccentricity cycles between two U–Pb horizons) → the ancient Sun's mass μ(2.48 Ga)
 *     with its 1σ at each slope: μ = (P₄₀₅/P_le)^{1/x}, σ_μ = μ·(σ_P/P_le)/x, x ∈ {1 (first order),
 *     the Newtonian exponent, the real system's}; P₄₀₅ the engine's mode-table beat period
 *     (the registry's earthDeepBeatPeriodKyr source).
 *
 * ONE EXTRACTOR, TWO INTEGRATORS (plan 44). The analysis — g₂ as Venus's leading NAFF mode, g₅ as
 * Jupiter's, the W1 line matched at (1 − δ) × the W0 line, R = (f₁/f₀)_ramp ÷ (f₁/f₀)_twin — is
 * EXPORTED (`analyzeFromModes`, `headlineOf`, `controlledExponent`, `hannCellFromLines`) so the REBOUND
 * generator reads ITS dumps with this same function, and the record carries a second reading of its
 * own dumps by the REBOUND leg's extractor (tools/verify/w5-rebound-cross-check.py --hann-lines — the
 * ONE Hann home: a Hann-windowed projection of Earth's z near the nominal centres): `newtonian.hann`,
 * `real_system.hann`, `extractor_spread`. Plan 43 measured that the two integrators agree to 0.007 on
 * one reading method while the two methods differ by 0.017 on the real system's beat; the 2 × 2
 * record (integrator × extractor) is what separates them, and the REBOUND leg's rule compares like
 * with like (REBOUND·NAFF against this record's NAFF).
 *
 *   node tools/verify/w5-mass-exponents.js --smoke    # 2 % of the span, one variant, no write (~5 min; lines unresolved)
 *   node tools/verify/w5-mass-exponents.js --write    # the eight runs in parallel + NAFF + the record (the price: `npm run regen:cascade`)
 *   node tools/verify/w5-mass-exponents.js --reread   # the record rebuilt from the cached dumps and mode tables, no run (seconds) — the same values bit for bit, plus the Hann cell
 *   node tools/verify/w5-mass-exponents.js            # consistency check of the record against its inputs (exit 1 on divergence)
 * Dumps and mode tables: data/.cache/w5/ (gitignored). Plan 42 §1 R2: the Newtonian variant is
 * expected to reproduce W5's 1.153 ± 0.002, the full-physics one the explore run's 1.263.
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');
const { LASKAR2004_SECULAR_FREQUENCIES_ARCSEC_PER_YR: LASKAR } = require('../lib/laskar-2004-secular-frequencies');
const TL = require('../lib/constants');

const ARGS = process.argv.slice(2);
const WRITE = ARGS.includes('--write');
const SMOKE = ARGS.includes('--smoke');
const REREAD = ARGS.includes('--reread');
const WORKER = ARGS.indexOf('--worker');
const REL = 'data/w5-mass-exponents.json';
const OUT = path.join(ROOT, REL);
const SELF = 'tools/verify/w5-mass-exponents.js';
const CACHE = path.join(ROOT, 'data/.cache/w5');
const NAFF = 'tools/explore/naff-frequencies.mjs';
const HANN = 'tools/verify/w5-rebound-cross-check.py';   // the ONE Hann extractor (--hann-lines), the REBOUND leg's reading method
const MODES_REL = 'data/nbody-deep-secular-modes.json';
// the seed VALUES this run reads (GM☉, the planets' GM, the J2000 state, the lunar factors) are declared through
// their stamped record, never through tools/lib/constants.js and astro-reference.json whole (plan 62 B: a rename
// there re-ran this 2.5-h campaign for identical physics)
const SEED_REL = 'data/nbody-campaign-seed.json';
const INPUT_FILES = [
  SELF,
  'tools/explore/nbody-wh.mjs',
  'tools/explore/j2000-state.mjs',
  NAFF,
  HANN,
  SEED_REL,
  'tools/lib/laskar-2004-secular-frequencies.js',
  MODES_REL,
];

// ---- the protocol -----------------------------------------------------------------------------------------
const YR = 365.25 * 86400;
const DT_S = 2 * 86400;
const CADENCE_YR = 200;
const SCALE = SMOKE ? 0.02 : 1;
const T_RAMP0 = 4.0e6 * YR * SCALE, T_RAMP1 = 4.5e6 * YR * SCALE, T_END = 8.5e6 * YR * SCALE;
const NAFF_TERMS = 8;
const D2R = Math.PI / 180;
const ARCSEC = 3600 / D2R;
const VARIANTS = SMOKE ? [{ physics: 'full', delta: 0.01 }] : [
  { physics: 'newtonian', delta: 0.01 }, { physics: 'newtonian', delta: 0.005 },
  { physics: 'full', delta: 0.01 }, { physics: 'full', delta: 0.005 },
];
const PLANETS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const MAX_WORKERS = Math.max(1, Math.min(8, os.cpus().length - 1));

// ---- the cited rows for the μ bound (inputs with their citation, never a result) ------------------------------
const COUNT_BRACKET = {
  citation: 'Lantink, M. L. et al. (2024), South African Journal of Geology 127:325 — the Kuruman Formation (UUBH1 core): two U–Pb zircon horizons bracketing the authors\' count of 18–19 long-eccentricity cycles; their own consistency check of the astronomical interpretation (N = 19 ⇒ 7.7 Myr, "identical to the mean U-Pb age difference"), inverted here to weigh the Sun (plan 04 W2e, the archived tools/explore/archive/w2b-absolute-duration.mjs)',
  older_horizon: { name: 'Klein Naute Shale', age_ma: 2484.6, two_sigma_ma: 0.34 },
  younger_horizon: { name: 'the 212-m shale', age_ma: 2476.9, two_sigma_ma: 1.0 },
  cycles_counted: 19,
  epoch_label_ga: 2.48,
};

const tag = (v, ref) => `${v.physics}-d${Math.round(v.delta * 1000)}${ref ? '-ref' : ''}${SMOKE ? '-smoke' : ''}`;
const dumpPath = (v, w, ref) => path.join(CACHE, `w5-${tag(v, ref)}-${w}.json`);
const amPath = (v, w, ref) => path.join(CACHE, `w5-${tag(v, ref)}-${w}-am.json`);
const modesPath = (v, w, ref) => path.join(CACHE, `w5-${tag(v, ref)}-${w}-modes.json`);

// ============================================================================================================
// WORKER: one integration (ramp or twin) of one variant → the two window dumps + the windowed-mean a·M
// ============================================================================================================
async function worker(physics, delta, ref) {
  const { makeWH } = await import(path.join(ROOT, 'tools/explore/nbody-wh.mjs'));
  const seedMod = await import(path.join(ROOT, 'tools/explore/j2000-state.mjs'));
  const { HZ, GM_SUN, NAMES, gmOf, LUNAR_QUAD_EFFECTIVE_FACTOR } = seedMod;
  const full = physics === 'full';

  const smoother = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
  const gmSunOfT = (tSec) => GM_SUN * (1 - delta * smoother((tSec - T_RAMP0) / (T_RAMP1 - T_RAMP0)));

  // the Earth–Moon quadrupole exactly as the banked series applies it (Earth only): (3/4) q̃ a_EM² × the effective factor, times the GM☉ in force
  const qTilde = TL.MASS_RATIO_EARTH_MOON / ((TL.MASS_RATIO_EARTH_MOON + 1) ** 2);
  const quadK = (3 / 4) * qTilde * TL.moonDistance * TL.moonDistance * LUNAR_QUAD_EFFECTIVE_FACTOR;
  const iEarth = NAMES.indexOf('earth');
  const lunarQuadForce = (r, v, t, GMS, i) => {
    if (i !== iEarth) return [0, 0, 0];
    const r2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
    const k = -GMS * quadK / (r2 * r2 * Math.sqrt(r2));
    return [k * r[0], k * r[1], k * r[2]];
  };

  // the seed shifted to the barycentre (the WH layout's V is barycentric)
  const gms = [GM_SUN, ...NAMES.map(gmOf)], n = gms.length;
  const st = [{ r: [0, 0, 0], v: [0, 0, 0] }, ...NAMES.map((p) => ({ r: HZ[p].slice(0, 3), v: HZ[p].slice(3, 6) }))];
  const M = gms.reduce((s, x) => s + x, 0);
  const rB = [0, 1, 2].map((c) => st.reduce((s, b, i) => s + gms[i] * b.r[c], 0) / M);
  const vB = [0, 1, 2].map((c) => st.reduce((s, b, i) => s + gms[i] * b.v[c], 0) / M);
  const Y0 = new Float64Array(6 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { Y0[3 * i + c] = st[i].r[c] - rB[c]; Y0[3 * n + 3 * i + c] = st[i].v[c] - vB[c]; }

  const sim = makeWH({ gms, Y0, dt: DT_S, gr: full, order: 2, extraForces: full ? [lunarQuadForce] : [], gmSunOfT: ref ? null : gmSunOfT });
  const stepsPerSample = Math.round(CADENCE_YR * YR / DT_S);
  const nSamples = Math.floor(T_END / (CADENCE_YR * YR));
  const mkStore = () => ({ t: [], gm: [], elements: Object.fromEntries(NAMES.map((k) => [k, { w: [], Om: [], e: [], inc: [], a: [] }])) });
  const w0 = mkStore(), w1 = mkStore();
  const t0 = Date.now();
  for (let s = 0; s <= nSamples; s++) {
    if (s > 0) sim.step(stepsPerSample);
    const tYr = sim.t / YR;
    const store = tYr <= T_RAMP0 / YR ? w0 : tYr >= T_RAMP1 / YR ? w1 : null;
    if (store) {
      store.t.push(tYr); store.gm.push(sim.gm / GM_SUN);
      NAMES.forEach((p, i) => { const { r, v } = sim.helio(i + 1); const o = oscul(r, v, sim.gm + gms[i + 1]); const E = store.elements[p]; E.w.push(o.w); E.Om.push(o.Om); E.e.push(o.e); E.inc.push(o.inc); E.a.push(o.a); });
    }
    if (s % 500 === 0) process.stdout.write(`${tag({ physics, delta }, ref)} ${(tYr / 1e6).toFixed(2)} Myr (${((Date.now() - t0) / 60000).toFixed(1)} min)\n`);
  }
  const v = { physics, delta };
  for (const [w, S] of [['w0', w0], ['w1', w1]]) {
    const tBase = S.t[0];
    const out = { years: Math.round(S.t[S.t.length - 1] - tBase), integrator: 'wh', dt: DT_S / 86400, gr: full ? 1 : 0, lunarQuadrupole: full ? { qTilde, aEmKm: TL.moonDistance, effectiveFactor: LUNAR_QUAD_EFFECTIVE_FACTOR } : null, frame: 'ecliptic', sampleDays: CADENCE_YR * 365.25, gmOverGm0: S.gm[0], t: S.t.map((y) => y - tBase), elements: {} };
    for (const k of NAMES) { const { a, ...rest } = S.elements[k]; out.elements[k] = rest; }
    fs.writeFileSync(dumpPath(v, w, ref), JSON.stringify(out));
    const aM = Object.fromEntries(NAMES.map((k) => [k, S.elements[k].a.reduce((s2, a2, i2) => s2 + a2 * S.gm[i2], 0) / S.t.length]));
    fs.writeFileSync(amPath(v, w, ref), JSON.stringify({ gmOverGm0: S.gm[0], meanAMkm: aM, samples: S.t.length }));
  }
  console.log(`${tag(v, ref)} done: ${w0.t.length} + ${w1.t.length} samples, ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}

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
  const a = 1 / (2 / rn - (v[0] ** 2 + v[1] ** 2 + v[2] ** 2) / mu);
  return { w: (Om + om) / D2R, Om: Om / D2R, e: en, inc: inc / D2R, a };
}

// ============================================================================================================
// ORCHESTRATION: the eight workers in parallel, then the sixteen NAFF runs in parallel
// ============================================================================================================
function runPool(jobs, limit, label) {
  return new Promise((resolve, reject) => {
    let next = 0, running = 0, failed = false;
    const results = [];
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
    const t0 = Date.now();
    launch();
  });
}

async function integrateAll() {
  fs.mkdirSync(CACHE, { recursive: true });
  const jobs = [];
  for (const v of VARIANTS) for (const ref of [false, true]) {
    jobs.push({ name: tag(v, ref), log: path.join(CACHE, `w5-${tag(v, ref)}.log`), args: [path.join(ROOT, SELF), '--worker', v.physics, String(v.delta), ref ? 'ref' : 'ramp', ...(SMOKE ? ['--smoke'] : [])] });
  }
  console.log(`[1/3] ${jobs.length} integrations of ${(T_END / YR / 1e6).toFixed(2)} Myr, ${Math.min(MAX_WORKERS, jobs.length)} at a time (dt ${DT_S / 86400} d, cadence ${CADENCE_YR} yr)`);
  await runPool(jobs, MAX_WORKERS, 'integration');
  const naffJobs = [];
  for (const v of VARIANTS) for (const ref of [false, true]) for (const w of ['w0', 'w1']) {
    naffJobs.push({ name: `${tag(v, ref)}-${w}`, log: path.join(CACHE, `w5-${tag(v, ref)}-${w}-naff.log`), args: [path.join(ROOT, NAFF), `file=${dumpPath(v, w, ref)}`, `terms=${NAFF_TERMS}`, `out=${modesPath(v, w, ref)}`] });
  }
  console.log(`[2/3] NAFF (${NAFF_TERMS} terms) on ${naffJobs.length} windows, ${Math.min(os.cpus().length - 1, naffJobs.length)} at a time`);
  await runPool(naffJobs, Math.max(1, os.cpus().length - 1), 'naff');
}

// ============================================================================================================
// ANALYSIS: W5's controlled exponents per variant
// ============================================================================================================
const rdJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const asy = (m) => m.omegaRadPerYr * ARCSEC;
const amp = (m) => Math.hypot(m.re, m.im);
const nearestG = (f) => Object.entries(LASKAR.g).reduce((b, [k, v]) => (Math.abs(f - v) < Math.abs(f - b[1]) ? [k, v] : b), ['?', 1e9])[0];
const match = (table, f) => table.reduce((b, m) => (Math.abs(asy(m) - f) < Math.abs(asy(b) - f) ? m : b), table[0]);

/** W5's controlled exponent: R = (f₁/f₀)_ramp ÷ (f₁/f₀)_twin, exponent = ln R / ln(1 − δ). ONE home (plan 44). */
function controlledExponent(f0, f1, r0, r1, delta) { return Math.log((f1 / f0) / (r1 / r0)) / Math.log(1 - delta); }

/**
 * The NAFF reading of one variant from its four mode tables — the record's instrument, ONE home (plan 44): g₂ is
 * Venus's leading z mode, g₅ Jupiter's, every planet's leading mode followed into W1 at (1 − δ) × its W0 line and
 * into the twin's windows at the W0 line; the beat is Venus's line minus Jupiter's.
 * @param {{M0:object,M1:object,R0:object,R1:object,delta:number,physics:string,A0?:object,A1?:object,samples?:number}} x
 *   M0/M1 the ramp run's W0/W1 mode tables (`modes` of the NAFF output), R0/R1 the twin's; A0/A1 the windowed-mean a·M
 *   tables where the integrator records them (the engine does; REBOUND passes none)
 */
function analyzeFromModes({ M0, M1, R0, R1, delta, physics, A0 = null, A1 = null, samples = null }) {
  const lnR = Math.log(1 - delta);
  const modes = {};
  for (const p of PLANETS) {
    const m0 = M0[p].z[0];
    const m1 = match(M1[p].z, asy(m0) * (1 - delta));
    const r0 = match(R0[p].z, asy(m0)), r1 = match(R1[p].z, asy(m0));
    const R = (asy(m1) / asy(m0)) / (asy(r1) / asy(r0));
    modes[p] = { leading_mode: nearestG(asy(m0)), f0_arcsec_per_yr: asy(m0), f1_arcsec_per_yr: asy(m1), twin_f0_arcsec_per_yr: asy(r0), twin_f1_arcsec_per_yr: asy(r1), controlled_ratio: R, exponent: Math.log(R) / lnR, amplitude_ratio: amp(m1) / amp(m0) };
  }
  const b0 = modes.venus.f0_arcsec_per_yr - modes.jupiter.f0_arcsec_per_yr, b1 = modes.venus.f1_arcsec_per_yr - modes.jupiter.f1_arcsec_per_yr;
  const c0 = modes.venus.twin_f0_arcsec_per_yr - modes.jupiter.twin_f0_arcsec_per_yr, c1 = modes.venus.twin_f1_arcsec_per_yr - modes.jupiter.twin_f1_arcsec_per_yr;
  const Rb = (b1 / b0) / (c1 / c0);
  return {
    physics, delta,
    modes,
    beat: { f0_arcsec_per_yr: b0, f1_arcsec_per_yr: b1, period_w0_kyr: 1296000 / b0 / 1000, controlled_ratio: Rb, exponent: Math.log(Rb) / lnR, twin_wander_arcsec_per_yr: c1 - c0, twin_wander_exponent_units: Math.log(c1 / c0) / lnR },
    g2_exponent: modes.venus.exponent, g5_exponent: modes.jupiter.exponent,
    ...(A0 && A1 ? { adiabatic_invariant_w1_over_w0: Object.fromEntries(PLANETS.map((p) => [p, A1.meanAMkm[p] / A0.meanAMkm[p]])) } : {}),
    samples_per_window: A0 ? A0.samples : samples,
  };
}

function analyzeVariant(v) {
  return analyzeFromModes({
    M0: rdJson(modesPath(v, 'w0', false)).modes, M1: rdJson(modesPath(v, 'w1', false)).modes,
    R0: rdJson(modesPath(v, 'w0', true)).modes, R1: rdJson(modesPath(v, 'w1', true)).modes,
    A0: rdJson(amPath(v, 'w0', false)), A1: rdJson(amPath(v, 'w1', false)),
    delta: v.delta, physics: v.physics,
  });
}

/** The headline over the ramp amplitudes — the mean, σ the spread (W5's convention: 1.154 and 1.152 → 1.153 ± 0.002). ONE home. */
function headlineOf(rows) {   // rows: [{ delta, beat, g2, g5 }], one per δ
  const mean = (k) => rows.reduce((s, r) => s + r[k], 0) / rows.length;
  const spread = (k) => (rows.length > 1 ? Math.abs(rows[0][k] - rows[1][k]) : null);
  return { beat_exponent: mean('beat'), sigma: spread('beat'), g2_exponent: mean('g2'), g5_exponent: mean('g5'), g2_sigma: spread('g2'), g5_sigma: spread('g5'), by_delta: Object.fromEntries(rows.map((r) => [String(r.delta), r.beat])), note: 'the mean over the two ramp amplitudes; sigma their spread (W5\'s convention: 1.154 and 1.152 → 1.153 ± 0.002)' };
}

// ---- the Hann cell: the REBOUND leg's extractor on a window dump (either integrator's) --------------------------
/** The Hann lines of Earth's z in an engine-format dump, by the ONE Hann extractor (the Python's --hann-lines). */
function hannLinesOfDump(dumpPath) {
  const r = spawnSync('python3', [path.join(ROOT, HANN), '--hann-lines', dumpPath], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${HANN} --hann-lines ${dumpPath} exited ${r.status}`);
  return JSON.parse(r.stdout);
}
const lineOfHann = (win, key) => (key === 'beat' ? win.beat_arcsec_per_yr : win.lines[key].arcsecPerYr);
/**
 * The Hann reading of one variant: the controlled exponents of g₂, g₅ and the beat from four window readings
 * ({ lines: { g2, g5: { arcsecPerYr } }, beat_arcsec_per_yr } each, as the Python writes them). ONE home (plan 44).
 */
function hannCellFromLines({ ramp, twin, delta }) {
  const by_line = {};
  for (const key of ['g2', 'g5', 'beat']) {
    const f0 = lineOfHann(ramp.w0, key), f1 = lineOfHann(ramp.w1, key), r0 = lineOfHann(twin.w0, key), r1 = lineOfHann(twin.w1, key);
    by_line[key] = { f0_arcsec_per_yr: f0, f1_arcsec_per_yr: f1, twin_f0_arcsec_per_yr: r0, twin_f1_arcsec_per_yr: r1, controlled_ratio: (f1 / f0) / (r1 / r0), exponent: controlledExponent(f0, f1, r0, r1, delta), twin_wander_arcsec_per_yr: r1 - r0, twin_wander_exponent_units: Math.log(r1 / r0) / Math.log(1 - delta) };
  }
  return { delta, by_line, beat_exponent: by_line.beat.exponent, g2_exponent: by_line.g2.exponent, g5_exponent: by_line.g5.exponent, period_w0_kyr: 1296000 / lineOfHann(ramp.w0, 'beat') / 1000, reading: 'Hann-windowed projection of Earth\'s z near the nominal centres (W1 centres × (1 − δ)), strongest first, Gram–Schmidt removal — the REBOUND leg\'s extractor (tools/verify/w5-rebound-cross-check.py), on this integrator\'s dumps' };
}
function hannVariant(v) {
  return hannCellFromLines({
    ramp: { w0: hannLinesOfDump(dumpPath(v, 'w0', false)), w1: hannLinesOfDump(dumpPath(v, 'w1', false)) },
    twin: { w0: hannLinesOfDump(dumpPath(v, 'w0', true)), w1: hannLinesOfDump(dumpPath(v, 'w1', true)) },
    delta: v.delta,
  });
}

// ---- the first-order prediction of the full-physics exponents, from the mode table and the seed -------------
async function firstOrderPrediction(newtonian) {
  const seedMod = await import(path.join(ROOT, 'tools/explore/j2000-state.mjs'));
  const { HZ, GM_SUN, NAMES, gmOf, LUNAR_QUAD_EFFECTIVE_FACTOR } = seedMod;
  const deep = rdJson(path.join(ROOT, MODES_REL));
  const C = TL.speedOfLight;
  // per-planet rates the Newtonian system lacks, on the seed's own osculating elements (″/yr)
  const rates = {}, elements = {};
  for (const p of NAMES) {
    const o = oscul(HZ[p].slice(0, 3), HZ[p].slice(3, 6), GM_SUN + gmOf(p));
    const nRad = Math.sqrt(GM_SUN / o.a ** 3);
    elements[p] = { a_km: o.a, e: o.e };
    rates[p] = 3 * GM_SUN / (C * C * o.a * (1 - o.e * o.e)) * nRad * YR * ARCSEC;
  }
  const qTilde = TL.MASS_RATIO_EARTH_MOON / ((TL.MASS_RATIO_EARTH_MOON + 1) ** 2);
  const nE = Math.sqrt(GM_SUN / elements.earth.a_km ** 3) * YR * ARCSEC;
  const lunar = 0.75 * nE * qTilde * (TL.moonDistance / elements.earth.a_km) ** 2 * LUNAR_QUAD_EFFECTIVE_FACTOR;
  const grEarth = rates.earth;
  rates.earth += lunar;
  // the mode's Λ-weighted eigenvector weights: Λⱼ Aⱼₖ² over the planets that carry the line
  const massRel = (p) => gmOf(p) / GM_SUN;
  const modeLine = (p, fNom) => deep.modes[p].z.reduce((b, m) => (Math.abs(asy(m) - fNom) < Math.abs(asy(b) - fNom) ? m : b), deep.modes[p].z[0]);
  const shift = (fNom) => {
    const rows = [];
    for (const p of NAMES) { const m = modeLine(p, fNom); if (Math.abs(asy(m) - fNom) > 0.05) continue; rows.push([p, massRel(p) * Math.sqrt(elements[p].a_km) * amp(m) ** 2]); }
    const total = rows.reduce((s, [, w]) => s + w, 0);
    const weights = Object.fromEntries(rows.map(([p, w]) => [p, w / total]));
    return { shift_arcsec_per_yr: rows.reduce((s, [p]) => s + weights[p] * rates[p], 0), weights, line_arcsec_per_yr: asy(modeLine('venus', fNom)) };
  };
  const g2 = shift(LASKAR.g.g2), g5 = shift(LASKAR.g.g5);
  // the full-physics lines are the mode table's (the banked engine carries GR and the quadrupole); the Newtonian lines lack the shifts
  const g2Full = asy(modeLine('venus', LASKAR.g.g2)), g5Full = asy(modeLine('jupiter', LASKAR.g.g5));
  const g2N = g2Full - g2.shift_arcsec_per_yr, g5N = g5Full - g5.shift_arcsec_per_yr;
  const e2N = newtonian.g2_exponent, e5N = newtonian.g5_exponent;   // this run's Newtonian exponents, not typed
  const dBeatFull = e2N * g2N + 4 * g2.shift_arcsec_per_yr - (e5N * g5N + 4 * g5.shift_arcsec_per_yr);
  return {
    method: 'first-order secular theory: a diagonal apsidal rate δⱼ shifts eigenfrequency g_k by Σⱼ wⱼₖ δⱼ with wⱼₖ = Λⱼ Aⱼₖ² / Σ (Λⱼ = mⱼ √aⱼ, A the mode table\'s amplitudes); under adiabatic mass loss the Newtonian parts scale with the measured Newtonian exponents and the added rates as M⁴ (n ∝ M², a ∝ 1/M: GR ∝ (GM)^{3/2} a^{−5/2}, the quadrupole ∝ n (a_M/a)²) — the 1 + 3f rule (plan 04); tools/explore/w5-g2-shift-attribution.py is the frozen first instrument',
    rates_arcsec_per_yr: { gr: Object.fromEntries(NAMES.map((p) => [p, p === 'earth' ? grEarth : rates[p]])), lunar_quadrupole_on_earth: lunar },
    g2: { weights: g2.weights, shift_arcsec_per_yr: g2.shift_arcsec_per_yr, line_full_arcsec_per_yr: g2Full, line_newtonian_arcsec_per_yr: g2N },
    g5: { weights: g5.weights, shift_arcsec_per_yr: g5.shift_arcsec_per_yr, line_full_arcsec_per_yr: g5Full, line_newtonian_arcsec_per_yr: g5N },
    newtonian_exponents_used: { g2: e2N, g5: e5N },
    predicted_full_physics: { beat: dBeatFull / (g2Full - g5Full), g2: (e2N * g2N + 4 * g2.shift_arcsec_per_yr) / g2Full, g5: (e5N * g5N + 4 * g5.shift_arcsec_per_yr) / g5Full, newtonian_composition_beat: (e2N * g2N - e5N * g5N) / (g2N - g5N) },
  };
}

// ---- the μ bound at each slope ---------------------------------------------------------------------------------
function muBounds(p405Kyr, exponents) {
  const cb = COUNT_BRACKET;
  const dtMyr = cb.older_horizon.age_ma - cb.younger_horizon.age_ma;
  const sDt = Math.hypot(cb.older_horizon.two_sigma_ma / 2, cb.younger_horizon.two_sigma_ma / 2);
  const pLeKyr = dtMyr * 1000 / cb.cycles_counted;
  const at = (x) => { const mu = (p405Kyr / pLeKyr) ** (1 / x); return { exponent: x, mu, sigma: mu * (sDt / dtMyr) / x }; };
  return {
    inputs: cb, bracket_duration_myr: dtMyr, bracket_duration_sigma_myr: sDt, p_le_kyr: pLeKyr, p405_reference_kyr: p405Kyr,
    rule: 'μ = (P₄₀₅/P_le)^{1/x}, σ_μ = μ·(σ_P/P_le)/x — the bracket\'s 1σ duration propagated, the count taken as the authors\' 19 (the count ambiguity, ±0.5 cycle ≈ 2.7 %, is the record\'s next term)',
    first_order: at(1), newtonian: at(exponents.newtonian), real_system: at(exponents.real_system),
  };
}

// ============================================================================================================
async function main() {
  if (WORKER >= 0) { await worker(ARGS[WORKER + 1], parseFloat(ARGS[WORKER + 2]), ARGS[WORKER + 3] === 'ref'); return; }

  if (WRITE || SMOKE || REREAD) {
    const t0 = Date.now();
    if (REREAD) {
      // plan 44: the record rebuilt from the cache — the same mode tables give the same values bit for bit; what is new is the Hann cell
      const missing = [];
      for (const v of VARIANTS) for (const ref of [false, true]) for (const w of ['w0', 'w1']) for (const p of [dumpPath(v, w, ref), amPath(v, w, ref), modesPath(v, w, ref)]) if (!fs.existsSync(p)) missing.push(path.relative(ROOT, p));
      if (missing.length) { console.error(`--reread: ${missing.length} cached file(s) absent — run with --write:\n  ${missing.join('\n  ')}`); process.exit(1); }
      console.log(`[1/3] [2/3] skipped — the record is rebuilt from the cached dumps and mode tables (${path.relative(ROOT, CACHE)})`);
    } else await integrateAll();
    console.log('[3/3] controlled exponents — NAFF (the record\'s instrument)');
    const variants = VARIANTS.map(analyzeVariant);
    for (const r of variants) console.log(`  ${r.physics} δ ${r.delta}: beat ${r.beat.exponent.toFixed(4)} (P ${r.beat.period_w0_kyr.toFixed(2)} kyr) · g2 ${r.g2_exponent.toFixed(4)} · g5 ${r.g5_exponent.toFixed(4)}` + PLANETS.map((p) => ` · ${p} ${r.modes[p].leading_mode} ${r.modes[p].exponent.toFixed(3)}`).join(''));
    console.log('[3/3] the Hann cell — the REBOUND leg\'s extractor on the same dumps (plan 44)');
    for (const r of variants) {
      r.hann = hannVariant(r);
      console.log(`  ${r.physics} δ ${r.delta}: Hann beat ${r.hann.beat_exponent.toFixed(4)} · g2 ${r.hann.g2_exponent.toFixed(4)} · g5 ${r.hann.g5_exponent.toFixed(4)} · twin wander g2 ${r.hann.by_line.g2.twin_wander_arcsec_per_yr >= 0 ? '+' : ''}${r.hann.by_line.g2.twin_wander_arcsec_per_yr.toFixed(5)} ″/yr (NAFF − Hann on the beat ${(r.beat.exponent - r.hann.beat_exponent) >= 0 ? '+' : ''}${(r.beat.exponent - r.hann.beat_exponent).toFixed(4)})`);
    }
    if (SMOKE) { console.log(`  smoke run on ${SCALE} of the span (${((Date.now() - t0) / 60000).toFixed(1)} min) — lines unresolved, nothing written`); return; }

    const byTag = Object.fromEntries(variants.map((r) => [`${r.physics}-d${Math.round(r.delta * 1000)}`, r]));
    const headline = (physics) => {
      const a = byTag[`${physics}-d10`], b = byTag[`${physics}-d5`];
      const naffRow = (r) => ({ delta: r.delta, beat: r.beat.exponent, g2: r.g2_exponent, g5: r.g5_exponent });
      const hannRow = (r) => ({ delta: r.delta, beat: r.hann.beat_exponent, g2: r.hann.g2_exponent, g5: r.hann.g5_exponent });
      const naff = headlineOf([naffRow(a), naffRow(b)]), hann = headlineOf([hannRow(a), hannRow(b)]);
      return { ...naff, hann: { ...hann, twin_wander_g2_arcsec_per_yr: a.hann.by_line.g2.twin_wander_arcsec_per_yr, reading: a.hann.reading }, extractor_spread_beat: naff.beat_exponent - hann.beat_exponent };
    };
    const newtonian = headline('newtonian'), real = headline('full');
    const prediction = await firstOrderPrediction(newtonian);
    const p405 = rdJson(path.join(ROOT, MODES_REL)).verdict.strongestBeatPeriodKyr;
    const mu = muBounds(p405, { newtonian: newtonian.beat_exponent, real_system: real.beat_exponent });
    const walkSeconds = Math.round((Date.now() - t0) / 10) / 100;
    console.log(`  NEWTONIAN  beat ${newtonian.beat_exponent.toFixed(4)} ± ${newtonian.sigma.toFixed(4)} · REAL SYSTEM beat ${real.beat_exponent.toFixed(4)} ± ${real.sigma.toFixed(4)} (first-order prediction ${prediction.predicted_full_physics.beat.toFixed(4)}; g2 ${real.g2_exponent.toFixed(4)} for ${prediction.predicted_full_physics.g2.toFixed(4)}, g5 ${real.g5_exponent.toFixed(4)} for ${prediction.predicted_full_physics.g5.toFixed(4)})`);
    console.log(`  Hann cell: NEWTONIAN ${newtonian.hann.beat_exponent.toFixed(4)} ± ${newtonian.hann.sigma.toFixed(4)} · REAL SYSTEM ${real.hann.beat_exponent.toFixed(4)} ± ${real.hann.sigma.toFixed(4)} — NAFF − Hann ${newtonian.extractor_spread_beat >= 0 ? '+' : ''}${newtonian.extractor_spread_beat.toFixed(4)} / ${real.extractor_spread_beat >= 0 ? '+' : ''}${real.extractor_spread_beat.toFixed(4)}`);
    console.log(`  μ(2.48 Ga): first order ${mu.first_order.mu.toFixed(3)} ± ${mu.first_order.sigma.toFixed(3)} · Newtonian ± ${mu.newtonian.sigma.toFixed(3)} · real system ± ${mu.real_system.sigma.toFixed(3)} · ${walkSeconds} s`);

    const artifact = {
      _description: 'The 405-kyr period\'s solar-mass exponents, the ENGINE\'s own measurement — GENERATED by tools/verify/w5-mass-exponents.js --write: W5\'s protocol (two 4-Myr constant-mass windows around a 0.5-Myr in-flight ramp of GM☉, a constant-mass twin, NAFF per window, the controlled ratio) on the WH engine for the NEWTONIAN system (W5\'s scope) and the REAL system (1PN + the Earth–Moon quadrupole), at δ = 1 % and 0.5 % each; the first-order prediction of the real system\'s exponents from the mode table; the Kuruman count-bracket μ(2.48 Ga) at each slope. The plain run checks the record\'s internal consistency against its inputs (exit 1 on divergence); the runs themselves are re-done only by --write.',
      protocol: { integrator: 'WH order 2 (tools/explore/nbody-wh.mjs), democratic heliocentric, exact Kepler drifts', dt_days: DT_S / 86400, cadence_yr: CADENCE_YR, windows_myr: { w0: [0, T_RAMP0 / YR / 1e6], ramp: [T_RAMP0 / YR / 1e6, T_RAMP1 / YR / 1e6], w1: [T_RAMP1 / YR / 1e6, T_END / YR / 1e6] }, ramp: 'smootherstep of GM☉ from M₀ to (1 − δ)·M₀', naff_terms: NAFF_TERMS, control: 'R = (f₁/f₀)_ramp ÷ (f₁/f₀)_twin; exponent = ln R / ln(1 − δ)', bodies: PLANETS, seed: 'tools/explore/j2000-state.mjs (Horizons J2000, DE440 GMs), shifted to the barycentre', physics: { newtonian: 'point masses, nine bodies — W5\'s own scope', full: '1PN Sun–planet term (reading the ramped GM☉ in flight) + the Earth–Moon quadrupole on Earth, (3/4) q̃ a_EM² × the calibrated effective factor, as the banked series carries them' } },
      variants,
      newtonian, real_system: real,
      real_minus_newtonian_beat_exponent: real.beat_exponent - newtonian.beat_exponent,
      extractor_spread: { newtonian_beat: newtonian.extractor_spread_beat, real_system_beat: real.extractor_spread_beat, note: 'NAFF − Hann on the beat exponent, the same dumps read two ways (plan 44 R3″): the record\'s instrument reads Venus\'s and Jupiter\'s leading NAFF modes after an unwindowed refit, the REBOUND leg\'s reads Hann-projection maxima of Earth\'s z — the two integrators agree to ~0.007 on either reading, the two readings differ by this much' },
      first_order_prediction: prediction,
      prediction_check: { beat_measured_minus_predicted: real.beat_exponent - prediction.predicted_full_physics.beat, g2_measured_minus_predicted: real.g2_exponent - prediction.predicted_full_physics.g2, g5_measured_minus_predicted: real.g5_exponent - prediction.predicted_full_physics.g5, tolerance: 0.02, within_tolerance: Math.abs(real.beat_exponent - prediction.predicted_full_physics.beat) <= 0.02 },
      mu_at_2480_ma: mu,
      generatedAtWalkSeconds: walkSeconds,
      inputs: buildInputsBlock('node tools/verify/w5-mass-exponents.js --write', INPUT_FILES),
    };
    fs.writeFileSync(OUT, JSON.stringify(artifact, null, 2) + '\n');
    console.log(`  ✓ wrote ${REL}`);
    return;
  }

  // plain run: the record's internal consistency against its inputs
  if (!fs.existsSync(OUT)) { console.error(`${REL} is absent — run with --write (~2.5 h)`); process.exit(1); }
  const prev = rdJson(OUT);
  let diverged = 0;
  const check = (label, a, b, tol) => { if (!(Math.abs(a - b) <= tol)) { diverged++; console.log(`  DIVERGED ${label}: recorded ${a}, recomputed ${b}`); } };
  for (const r of prev.variants) {
    const lnR = Math.log(1 - r.delta);
    for (const p of PLANETS) { const m = r.modes[p]; check(`${r.physics} δ${r.delta} ${p} exponent`, m.exponent, controlledExponent(m.f0_arcsec_per_yr, m.f1_arcsec_per_yr, m.twin_f0_arcsec_per_yr, m.twin_f1_arcsec_per_yr, r.delta), 1e-9); }
    check(`${r.physics} δ${r.delta} beat exponent`, r.beat.exponent, Math.log(r.beat.controlled_ratio) / lnR, 1e-9);
    if (!r.hann) { diverged++; console.log(`  DIVERGED ${r.physics} δ${r.delta}: the record has no Hann cell — re-run with --reread (plan 44)`); continue; }
    for (const key of ['g2', 'g5', 'beat']) { const h = r.hann.by_line[key]; check(`${r.physics} δ${r.delta} Hann ${key} exponent`, h.exponent, controlledExponent(h.f0_arcsec_per_yr, h.f1_arcsec_per_yr, h.twin_f0_arcsec_per_yr, h.twin_f1_arcsec_per_yr, r.delta), 1e-9); }
  }
  if (prev.extractor_spread) {
    check('extractor spread, Newtonian', prev.extractor_spread.newtonian_beat, prev.newtonian.beat_exponent - prev.newtonian.hann.beat_exponent, 1e-12);
    check('extractor spread, real system', prev.extractor_spread.real_system_beat, prev.real_system.beat_exponent - prev.real_system.hann.beat_exponent, 1e-12);
  }
  const pred = await firstOrderPrediction(prev.newtonian);
  check('first-order predicted beat', prev.first_order_prediction.predicted_full_physics.beat, pred.predicted_full_physics.beat, 1e-9);
  check('predicted g2 shift', prev.first_order_prediction.g2.shift_arcsec_per_yr, pred.g2.shift_arcsec_per_yr, 1e-9);
  const p405 = rdJson(path.join(ROOT, MODES_REL)).verdict.strongestBeatPeriodKyr;
  const mu = muBounds(p405, { newtonian: prev.newtonian.beat_exponent, real_system: prev.real_system.beat_exponent });
  for (const k of ['first_order', 'newtonian', 'real_system']) { check(`μ ${k}`, prev.mu_at_2480_ma[k].mu, mu[k].mu, 1e-12); check(`σ_μ ${k}`, prev.mu_at_2480_ma[k].sigma, mu[k].sigma, 1e-12); }
  if (diverged) { console.log(`  ✗ ${diverged} value(s) diverge — the record does not follow from its own inputs; re-run with --write`); process.exit(1); }
  console.log(`record ≡ its inputs (${REL}): Newtonian ${prev.newtonian.beat_exponent.toFixed(4)} ± ${prev.newtonian.sigma.toFixed(4)}, real system ${prev.real_system.beat_exponent.toFixed(4)} ± ${prev.real_system.sigma.toFixed(4)}, μ(2.48 Ga) ± ${prev.mu_at_2480_ma.first_order.sigma.toFixed(3)} / ${prev.mu_at_2480_ma.newtonian.sigma.toFixed(3)} / ${prev.mu_at_2480_ma.real_system.sigma.toFixed(3)}`);
}

// The analysis is ONE home (plan 44): the REBOUND generator reads its own dumps with these functions.
module.exports = { analyzeFromModes, headlineOf, controlledExponent, hannCellFromLines, hannLinesOfDump, PLANETS, NAFF, NAFF_TERMS };

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
