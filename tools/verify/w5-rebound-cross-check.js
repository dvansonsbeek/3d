#!/usr/bin/env node
/**
 * THE 405-kyr PERIOD'S SOLAR-MASS EXPONENT IN A SECOND INTEGRATOR — generator (TODO B, after plan 40)
 * ====================================================================================================
 *
 * Owns `data/w5-rebound-cross-check.json`. Falsification leg 3 quotes μ(2.48 Ga) = 1.00 ± 0.07
 * through the conservative first-order slope (P₄₀₅ ∝ 1/M☉) because the measured response,
 * P₄₀₅ ∝ M☉^−1.153 ± 0.002 (W5, doc 109 §14), had one source: the framework's own WH engine. This
 * record is the independent leg: the same J2000 seed (tools/explore/j2000-state.mjs, the campaign's
 * ONE home), the same quantity (the g₂ − g₅ beat's response to the solar mass), integrated by
 * REBOUND's WHFast. The Python half (w5-rebound-cross-check.py) integrates and reads its own lines;
 * this wrapper dumps the seed, runs it, records the result with its inputs, and compares a plain run
 * against the record.
 *
 * TWO SYSTEMS (plan 42 B). The Newtonian leg is W5's own scope. The REAL system's exponent — GR and
 * the Earth–Moon quadrupole on, both scaling as M⁴ under solar mass loss, so the response is steeper
 * (doc 109 §14) — gets its second integrator here too: REBOUNDx's own `gr_potential` and
 * `gravitational_harmonics` (J2 on the Earth–Moon particle, J2·R² = q̃ a_M² f / 2), each checked on a
 * two-body orbit against the analytic rate before the runs (the Python half refuses beyond 1 %). Both
 * legs are read against the ENGINE's own record, `data/w5-mass-exponents.json`
 * (tools/verify/w5-mass-exponents.js — W5's protocol run by a generator for both systems; the typed
 * `ENGINE = { beat_exponent: 1.153 }` this file carried until plan 42 was a number whose only source
 * was a page, CLAUDE.md §1.54). The real-system agreement is what licenses falsification leg 3's
 * restatement on the real system's exponent.
 *
 * THE RAMP AND THE TWIN (plan 43). A central difference over three separate constant-mass runs has the
 * resolution of a single 4-Myr window's reading: 0.0005 ″/yr for the Newtonian g₂, ~0.018 ″/yr for the
 * real system's (with GR on, g₁ sits inside two Hann lobe widths of g₂) — 0.24 of exponent at δ = 1 %,
 * which is why plan 42's full-physics leg read 1.211 against the engine's 1.262. W5's protocol removes
 * the wander by dividing the ramp run's window ratio by a constant-mass twin's, so both systems run
 * W5's own protocol here: the Sun's mass ramped in flight by the engine's smootherstep between two
 * 4-Myr windows (synchronise, write the mass at mid-step, recalculate the WHFast coordinates, step),
 * the twin the identical per-step loop with the mass unchanged, δ = 1 % and 0.5 %, six runs in parallel.
 * Plan 43's run reproduced the engine's twin wander to 2 % and stopped on its own control rule: the
 * ramp and the central difference, read by the Hann extractor, differ by 0.018 in one integrator — the
 * Hann window bias enters a one-window central difference and a two-window ramp differently.
 *
 * ONE EXTRACTOR, TWO INTEGRATORS (plan 44). Plan 43's like-for-like reading — the same ramp protocol,
 * the same Hann extractor, two integrators — agreed to 0.007 on every exponent of both systems; what
 * separates the readings on record is the READING METHOD (the engine's NAFF on Venus's and Jupiter's
 * leading modes vs the Hann-projection maxima of Earth's z: 0.017 on the real system's beat). So the
 * six runs are dumped in the ENGINE's format for all eight planets and read by the engine's own NAFF
 * (tools/explore/naff-frequencies.mjs, the record's instrument) through the engine generator's EXPORTED
 * analysis (ONE home) beside the Hann extractor, and the engine's record carries its own Hann cell: a
 * 2 × 2 table integrator × extractor, each cell twin-controlled. Rules (plan 44 §1): R1″ REBOUND·NAFF
 * against engine·NAFF within 0.012 on the beat, both systems (0.007 measured cross-integrator offset +
 * the two NAFF δ-spreads) — recorded; R2″ the Hann cell reproduces plan 43's refused run within 0.002 —
 * the implementation check, REFUSES; R3″ the extractor spreads and the twin wanders recorded.
 *
 *   node tools/verify/w5-rebound-cross-check.js --smoke    # 0.3 / 0.17 Myr, both protocols, dump → NAFF → analysis, no write (~5 min; lines unresolved, no rule decided)
 *   node tools/verify/w5-rebound-cross-check.js            # the full protocol, compared with the record (exit 1 on divergence; ~2.3 h)
 *   node tools/verify/w5-rebound-cross-check.js --write    # + write the artifact
 * Dumps and mode tables: data/.cache/w5-rebound/ (gitignored).
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync, spawn } = require('child_process');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');
const { analyzeFromModes, headlineOf, hannCellFromLines, NAFF, NAFF_TERMS } = require('./w5-mass-exponents');   // the record's analysis, ONE home (plan 44)

const WRITE = process.argv.includes('--write');
const SMOKE = process.argv.includes('--smoke');
const REL = 'data/w5-rebound-cross-check.json';
const OUT = path.join(ROOT, REL);
const PY = 'tools/verify/w5-rebound-cross-check.py';
const ENGINE_GEN = 'tools/verify/w5-mass-exponents.js';
const SEED_HOME = 'tools/explore/j2000-state.mjs';
const DUMP_DIR = 'data/.cache/w5-rebound';          // repo-relative: the artifact records paths as given, and check:data forbids machine-absolute ones

const SERIES = 'data/nbody-secular-series.json';   // the engine's banked series: the same window through the same extractor
const ENGINE_REL = 'data/w5-mass-exponents.json';  // the engine's own W5 record, both systems, NAFF and Hann cells (tools/verify/w5-mass-exponents.js)
const TL = require('../lib/constants');
// the seed VALUES this run reads are declared through their stamped record (tools/verify/nbody-campaign-seed.js),
// never through tools/lib/constants.js and astro-reference.json whole (plan 62 B)
const SEED_REL = 'data/nbody-campaign-seed.json';
const INPUT_FILES = [
  'tools/verify/w5-rebound-cross-check.js',
  PY,
  ENGINE_GEN,
  NAFF,
  SEED_HOME,
  SEED_REL,
  SERIES,
  ENGINE_REL,
];

// What each side integrates — said so the comparison's scope is not overstated (doc 109's rule).
const PHYSICS_SCOPE = {
  newtonian_run: 'Newtonian point masses: the Sun and the eight planets, the Earth–Moon barycentre as one body; no GR, no lunar quadrupole, no asteroids — W5\'s own scope (gr: false, nine bodies)',
  full_physics_run: 'the same nine bodies with REBOUNDx\'s gr_potential (1PN) and the Earth–Moon quadrupole as J2 on the Earth–Moon particle (J2·R² = q̃ a_M² f / 2, the engine\'s effective factor) — the real system\'s two added terms in REBOUNDx\'s own implementations; still no asteroids. Read by W5\'s OWN protocol (plan 43): the Sun\'s mass ramped in flight between two 4-Myr windows and a constant-mass twin through the identical per-step loop — the twin-controlled ratio, because the real system\'s g2 line wanders ~0.018 ″/yr between 4-Myr windows with no mass change and a central difference over separate runs cannot remove that. Read TWO ways (plan 44): by the engine\'s NAFF on the engine-format dumps (the record\'s instrument, the rule) and by this leg\'s Hann extractor (the reproduction check)',
  newtonian_ramp_run: 'the Newtonian nine bodies read by the same ramp-and-twin protocol, the same two ways — the control: the integrators compared in W5\'s own scope on the record\'s instrument',
  banked_series: 'the framework\'s WH engine at dt 2 d WITH GR, the Earth–Moon quadrupole (effective factor 0.8537) and Ceres/Pallas/Vesta (data/nbody-secular-series.json meta.physics)',
  reading: 'GR and the lunar quadrupole each add a few hundredths of an arcsecond per year to Earth\'s own apsidal rate, which the Venus–Earth mode g2 inherits and Jupiter\'s g5 does not; so g5 is expected to agree between the Newtonian run and the banked series and g2 to sit ~0.1 ″/yr lower in it. Under adiabatic mass loss both added rates scale as M⁴, so the full-physics exponent is steeper than the Newtonian one; each exponent is a RATIO under mass scaling and is read against the engine\'s measurement of the SAME system by the SAME reading method (like for like).',
  extractors: 'NAFF (the engine\'s, tools/explore/naff-frequencies.mjs): g2 = Venus\'s leading z mode, g5 = Jupiter\'s, eight terms, Gram–Schmidt removal, an unwindowed least-squares refit, the W1 line matched at (1 − δ) × the W0 line. Hann (this leg\'s, tools/verify/w5-rebound-cross-check.py): the maxima of a Hann-windowed projection of Earth\'s z within ±0.4 ″/yr of the nominal g2 and g5 (W1 centres × (1 − δ)), strongest first. Plan 43 measured the two integrators 0.007 apart on the Hann reading and the two readings 0.017 apart on the engine\'s real-system beat.',
};

// The engine's own measurements — the references each leg is read against, never inputs to the
// integrations (the artifact is an input of this record so a re-measurement re-stales it).
const AGREEMENT_TOLERANCE = 0.01;                  // the central-difference Newtonian leg's rule (TODO B, plan 42 R1 for the Newtonian system)
const ANALYTIC_BRACKET_NEWTONIAN = [1.0, 1.167];   // first order exactly 1; the g5 second-order share's ceiling (doc 109 §14)
// Plan 44 R1″ — REBOUND·NAFF against the engine's NAFF record, on the beat, both systems: the cross-integrator offset
// plan 43 measured on the Hann cell (0.007, common to both systems and all three exponents) + the engine's NAFF δ-spread
// (0.002) + REBOUND's (≤ 0.003, from the Hann cell's 0.0034) → 0.012. Recorded, never a refusal: a disagreement is a
// disagreement between the integrators on one instrument.
const NAFF_AGREEMENT_TOLERANCE = 0.012;
// Plan 44 R2″ — the implementation check: the Hann cell must reproduce plan 43's refused run (plan 43 §4, the log record
// of 2026-11-30 — the cadence 400 → 200 yr the only change since, which moves a Hann projection of a smooth secular
// series at the 1e-6 level). The same quantity on the same instrument; REFUSES otherwise.
const PLAN43_HANN_BEAT = { newtonian: 1.1426, full: 1.2382 };
const HANN_REPRODUCTION_TOLERANCE = 0.002;

function engineReference() {
  if (!fs.existsSync(path.join(ROOT, ENGINE_REL))) { console.error(`${ENGINE_REL} is absent — run node tools/verify/w5-mass-exponents.js --write first`); process.exit(1); }
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, ENGINE_REL), 'utf8'));
  const cell = (s) => ({ beat_exponent: s.beat_exponent, sigma: s.sigma, g2_exponent: s.g2_exponent, g5_exponent: s.g5_exponent });
  const sys = (s, label) => ({
    ...cell(s), bracket: label === 'newtonian' ? ANALYTIC_BRACKET_NEWTONIAN : undefined,
    hann: s.hann ? cell(s.hann) : null, extractor_spread_beat: s.extractor_spread_beat ?? null,
    source: `${ENGINE_REL} ${label === 'newtonian' ? 'newtonian' : 'real_system'} — W5's protocol on the WH engine, δ = 1 % and 0.5 %, twin-controlled; NAFF the record (the rule's reference), hann the same dumps read by this leg's extractor (plan 44)`,
  });
  return { newtonian: sys(e.newtonian, 'newtonian'), full_physics: sys(e.real_system, 'full') };
}

const PROTOCOL = SMOKE
  ? { myr: 0.3, dtDays: 4, delta: 0.01, sampleYr: 100, ramp: { myrTotal: 0.17, window: [0.08, 0.09], deltas: [0.01], sampleYr: 100 } }
  : { myr: 4.0, dtDays: 4, delta: 0.01, sampleYr: 400, ramp: { myrTotal: 8.5, window: [4.0, 4.5], deltas: [0.01, 0.005], sampleYr: 200 } };   // 200 yr = the engine's cadence (plan 44)

const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sgn = (x, d) => `${x >= 0 ? '+' : ''}${x.toFixed(d)}`;
const rampTag = (physics, delta) => `w5r-${physics}-${delta === 0 ? 'twin' : `d${Math.round(delta * 1000)}`}${SMOKE ? '-smoke' : ''}`;

async function main() {
  const seedMod = await import(path.join(ROOT, SEED_HOME));
  const seed = {
    units: 'km, km/s, GM in km^3/s^2; heliocentric ecliptic J2000 (Horizons), the Earth–Moon barycentre as one body',
    gmSun: seedMod.GM_SUN,
    bodies: seedMod.NAMES.map((k) => ({ name: k, gm: seedMod.gmOf(k), r: seedMod.HZ[k].slice(0, 3), v: seedMod.HZ[k].slice(3, 6) })),
    speedOfLightKmS: TL.speedOfLight,
    // the Earth–Moon quadrupole as the engine carries it: q̃ = m_E m_M/(m_E + m_M)², a_M, the calibrated effective factor
    lunarQuadrupole: { qTilde: TL.MASS_RATIO_EARTH_MOON / ((TL.MASS_RATIO_EARTH_MOON + 1) ** 2), aEmKm: TL.moonDistance, effectiveFactor: seedMod.LUNAR_QUAD_EFFECTIVE_FACTOR },
    // the search centres of the Hann lines live in the Python (SEARCH_CENTRES_ARCSEC_YR, ONE home)
  };
  const engine = SMOKE && !fs.existsSync(path.join(ROOT, ENGINE_REL)) ? null : engineReference();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w5-rebound-'));
  const seedPath = path.join(tmp, 'seed.json');
  fs.writeFileSync(seedPath, JSON.stringify(seed, null, 2));
  fs.mkdirSync(path.join(ROOT, DUMP_DIR), { recursive: true });
  const t0 = Date.now();
  const minutes = () => ((Date.now() - t0) / 60000).toFixed(1);

  const runPython = (physics) => {
    const resultPath = path.join(tmp, `result-${physics}.json`);
    console.log(`W5 in a second integrator — REBOUND WHFast, ${physics.toUpperCase()}, central difference, ${PROTOCOL.myr} Myr per run, dt ${PROTOCOL.dtDays} d, λ = 1 ∓ ${PROTOCOL.delta}${SMOKE ? ' (SMOKE)' : ''}`);
    const r = spawnSync('python3', [path.join(ROOT, PY), seedPath, resultPath, '--physics', physics,
      '--myr', String(PROTOCOL.myr), '--dt-days', String(PROTOCOL.dtDays), '--delta', String(PROTOCOL.delta), '--sample-yr', String(PROTOCOL.sampleYr),
      ...(SMOKE || physics !== 'newtonian' ? [] : ['--series', SERIES])],   // repo-relative (the Python runs with cwd ROOT): the artifact records it as given
    { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0) { console.error(`python exited ${r.status}`); process.exit(1); }
    const result = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
    const ex = result.exponents;
    const edges = result.runs.flatMap((run) => Object.entries(run.lines).filter(([, l]) => l.at_window_edge).map(([k]) => `λ=${run.lambda} ${k}`));
    if (edges.length) {
      console.error(`  ${edges.length} line(s) sit at their search window's edge — not resolved, not a line: ${edges.join(', ')}${SMOKE ? ' (expected in a 0.3-Myr smoke run: the Hann lobe is wider than the line spacing)' : ''}`);
      if (!SMOKE) process.exit(1);
    }
    const ref = engine ? (physics === 'newtonian' ? engine.newtonian : engine.full_physics) : null;
    const diff = ref ? ex.beat_g2_minus_g5 - ref.beat_exponent : null;
    console.log(`  beat exponent ${ex.beat_g2_minus_g5.toFixed(4)}${ref ? ` (engine ${ref.beat_exponent.toFixed(4)} ± ${ref.sigma.toFixed(4)}; Δ ${sgn(diff, 4)}; ${Math.abs(diff) <= AGREEMENT_TOLERANCE ? 'AGREES' : 'DISAGREES'} at ±${AGREEMENT_TOLERANCE})` : ' (no engine record to read against)'}`
      + ` · g2 ${ex.g2.toFixed(4)} · g5 ${ex.g5.toFixed(4)} (mass-independent share ${(100 * ex.g5_mass_independent_share).toFixed(1)} %) · ${minutes()} min`);
    const agreement = ref ? { difference: diff, tolerance: AGREEMENT_TOLERANCE, within_tolerance: Math.abs(diff) <= AGREEMENT_TOLERANCE } : null;
    return { result, ref, agreement };
  };

  // The ramp-and-twin legs (plan 43): one Python process per (system, δ), the twin δ = 0 — started first, in parallel;
  // the Newtonian central-difference leg runs meanwhile. Each run writes its Hann result file and its two engine-format
  // window dumps; as a run exits, the engine's NAFF is spawned on its two windows (plan 44), overlapping the slower runs.
  const RAMP = PROTOCOL.ramp;
  const naffOn = (tag, w) => new Promise((resolve) => {
    const log = fs.openSync(path.join(ROOT, DUMP_DIR, `${tag}-${w}-naff.log`), 'w');
    const c = spawn('node', [path.join(ROOT, NAFF), `file=${path.join(ROOT, DUMP_DIR, `${tag}-${w}.json`)}`, `terms=${NAFF_TERMS}`, `out=${path.join(ROOT, DUMP_DIR, `${tag}-${w}-modes.json`)}`], { cwd: ROOT, stdio: ['ignore', log, log] });
    c.on('exit', (code) => { fs.closeSync(log); resolve(code); });
  });
  const rampJobs = [];
  for (const physics of ['newtonian', 'full']) for (const delta of [0, ...RAMP.deltas]) {
    const tag = rampTag(physics, delta);
    const resultPath = path.join(tmp, `ramp-${physics}-${delta}.json`);
    const child = spawn('python3', [path.join(ROOT, PY), seedPath, resultPath, '--protocol', 'ramp', '--physics', physics, '--delta', String(delta),
      '--myr-total', String(RAMP.myrTotal), '--ramp', String(RAMP.window[0]), String(RAMP.window[1]), '--dt-days', String(PROTOCOL.dtDays), '--sample-yr', String(RAMP.sampleYr),
      '--dump-dir', DUMP_DIR, '--dump-tag', tag],
    { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
    rampJobs.push(new Promise((resolve) => child.on('exit', async (code) => {
      if (code !== 0) return resolve({ physics, delta, tag, code, resultPath });
      console.log(`  ${tag} integrated (${minutes()} min) — the engine's NAFF on its two windows`);
      const naffCodes = await Promise.all(['w0', 'w1'].map((w) => naffOn(tag, w)));
      console.log(`  ${tag} NAFF done (${minutes()} min)${naffCodes.every((c) => c === 0) ? '' : ` — EXIT ${naffCodes.join('/')}, see ${DUMP_DIR}/${tag}-w*-naff.log`}`);
      resolve({ physics, delta, tag, code: naffCodes.every((c) => c === 0) ? 0 : 1, resultPath });
    })));
  }
  console.log(`  ramp-and-twin legs started: ${rampJobs.length} runs of ${RAMP.myrTotal} Myr (ramp ${RAMP.window[0]}–${RAMP.window[1]} Myr, δ = ${RAMP.deltas.join(' / ')} and the twin, cadence ${RAMP.sampleYr} yr), both systems, in parallel; dumps → ${DUMP_DIR}${SMOKE ? ' (SMOKE)' : ''}`);

  const newtonian = runPython('newtonian');
  const rampDone = await Promise.all(rampJobs);
  const failed = rampDone.filter((j) => j.code !== 0);
  if (failed.length) { console.error(`  ${failed.length} ramp run(s) failed: ${failed.map((j) => `${j.tag} (exit ${j.code})`).join(', ')}`); process.exit(1); }
  const rampResults = { newtonian: { twin: null, byDelta: {} }, full: { twin: null, byDelta: {} } };
  for (const j of rampDone) {
    const res = JSON.parse(fs.readFileSync(j.resultPath, 'utf8'));
    const edges = Object.entries(res.run.windows).flatMap(([w, win]) => Object.entries(win.lines).filter(([, l]) => l.at_window_edge).map(([k]) => `${j.tag} ${w} ${k}`));
    if (edges.length) {
      console.error(`  ${edges.length} ramp line(s) sit at their search window's edge — not resolved: ${edges.join(', ')}${SMOKE ? ' (expected in the smoke run)' : ''}`);
      if (!SMOKE) process.exit(1);
    }
    res.tag = j.tag;
    if (j.delta === 0) rampResults[j.physics].twin = res; else rampResults[j.physics].byDelta[String(j.delta)] = res;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  const walkSeconds = Math.round((Date.now() - t0) / 10) / 100;
  const result = newtonian.result, ex = result.exponents;

  // The 2 × 2 record per system (plan 44): the same six runs read by the engine's NAFF (through the engine generator's
  // exported analysis — g2 Venus's leading mode, g5 Jupiter's, twin-controlled) and by this leg's Hann extractor
  // (Earth's z near the nominal centres, twin-controlled); each headline the mean over δ, σ the δ-spread (W5's convention).
  const modesOf = (tag, w) => rd(path.join(ROOT, DUMP_DIR, `${tag}-${w}-modes.json`)).modes;
  const rampBlock = (physics) => {
    const sys = rampResults[physics];
    const deltas = Object.keys(sys.byDelta).map(Number).sort((a, b) => b - a);
    const naffVariants = deltas.map((d) => analyzeFromModes({
      M0: modesOf(sys.byDelta[String(d)].tag, 'w0'), M1: modesOf(sys.byDelta[String(d)].tag, 'w1'),
      R0: modesOf(sys.twin.tag, 'w0'), R1: modesOf(sys.twin.tag, 'w1'),
      delta: d, physics, samples: sys.byDelta[String(d)].run.windows.w0.samples,
    }));
    const hannCells = deltas.map((d) => hannCellFromLines({ ramp: sys.byDelta[String(d)].run.windows, twin: sys.twin.run.windows, delta: d }));
    const naff = {
      ...headlineOf(naffVariants.map((r) => ({ delta: r.delta, beat: r.beat.exponent, g2: r.g2_exponent, g5: r.g5_exponent }))),
      variants: naffVariants,
      twin_wander: { g2_arcsec_per_yr: naffVariants[0].modes.venus.twin_f1_arcsec_per_yr - naffVariants[0].modes.venus.twin_f0_arcsec_per_yr, g5_arcsec_per_yr: naffVariants[0].modes.jupiter.twin_f1_arcsec_per_yr - naffVariants[0].modes.jupiter.twin_f0_arcsec_per_yr, beat_arcsec_per_yr: naffVariants[0].beat.twin_wander_arcsec_per_yr, beat_exponent_units: naffVariants[0].beat.twin_wander_exponent_units, at_delta: deltas[0] },
      period_w0_kyr: naffVariants[0].beat.period_w0_kyr,
      reading: 'the engine\'s NAFF (tools/explore/naff-frequencies.mjs, eight terms) on this leg\'s engine-format dumps, through tools/verify/w5-mass-exponents.js analyzeFromModes — the record\'s instrument on REBOUND\'s runs',
    };
    const hann = {
      ...headlineOf(hannCells.map((c) => ({ delta: c.delta, beat: c.beat_exponent, g2: c.g2_exponent, g5: c.g5_exponent }))),
      cells: Object.fromEntries(hannCells.map((c) => [`delta_${c.delta}`, c])),
      twin_wander: { g2_arcsec_per_yr: hannCells[0].by_line.g2.twin_wander_arcsec_per_yr, g2_exponent_units: hannCells[0].by_line.g2.twin_wander_exponent_units, g5_arcsec_per_yr: hannCells[0].by_line.g5.twin_wander_arcsec_per_yr, beat_arcsec_per_yr: hannCells[0].by_line.beat.twin_wander_arcsec_per_yr, at_delta: deltas[0] },
      period_w0_kyr: hannCells[0].period_w0_kyr,
      reading: hannCells[0].reading,
    };
    const ref = engine ? (physics === 'newtonian' ? engine.newtonian : engine.full_physics) : null;
    const agreement = {
      naff_vs_engine: ref ? { difference: naff.beat_exponent - ref.beat_exponent, g2_difference: naff.g2_exponent - ref.g2_exponent, g5_difference: naff.g5_exponent - ref.g5_exponent, tolerance: NAFF_AGREEMENT_TOLERANCE, within_tolerance: Math.abs(naff.beat_exponent - ref.beat_exponent) <= NAFF_AGREEMENT_TOLERANCE, rule: 'plan 44 R1″: REBOUND·NAFF against the engine\'s NAFF record on the beat, within 0.012 (the measured cross-integrator offset 0.007 + the two NAFF δ-spreads); recorded, not a refusal' } : null,
      hann_reproduces_plan43: { reference: PLAN43_HANN_BEAT[physics], difference: hann.beat_exponent - PLAN43_HANN_BEAT[physics], tolerance: HANN_REPRODUCTION_TOLERANCE, within_tolerance: Math.abs(hann.beat_exponent - PLAN43_HANN_BEAT[physics]) <= HANN_REPRODUCTION_TOLERANCE, rule: 'plan 44 R2″: the Hann cell reproduces plan 43\'s refused run (plan 43 §4) within 0.002 — the implementation check, the same quantity on the same instrument; the generator refuses to write otherwise' },
      hann_vs_engine_hann: ref && ref.hann ? { difference: hann.beat_exponent - ref.hann.beat_exponent, g2_difference: hann.g2_exponent - ref.hann.g2_exponent, g5_difference: hann.g5_exponent - ref.hann.g5_exponent, note: 'the cross-integrator offset on the Hann reading (plan 43 measured −0.007); recorded' } : null,
    };
    const extractor_spread = { rebound_beat: naff.beat_exponent - hann.beat_exponent, engine_beat: ref ? ref.extractor_spread_beat : null, note: 'NAFF − Hann on the beat exponent per integrator (plan 44 R3″)' };
    const d1 = sys.byDelta[String(deltas[0])];
    console.log(`  ${physics.toUpperCase()} ramp-and-twin · NAFF: beat ${naff.beat_exponent.toFixed(4)}${naff.sigma != null ? ` ± ${naff.sigma.toFixed(4)}` : ''} · g2 ${naff.g2_exponent.toFixed(4)} · g5 ${naff.g5_exponent.toFixed(4)} · twin wander g2 ${sgn(naff.twin_wander.g2_arcsec_per_yr, 5)} ″/yr`
      + (ref ? ` · engine NAFF ${ref.beat_exponent.toFixed(4)}: Δ ${sgn(agreement.naff_vs_engine.difference, 4)} — ${agreement.naff_vs_engine.within_tolerance ? 'AGREES' : 'DISAGREES'} (R1″ at ±${NAFF_AGREEMENT_TOLERANCE})` : ''));
    console.log(`  ${physics.toUpperCase()} ramp-and-twin · Hann: beat ${hann.beat_exponent.toFixed(4)}${hann.sigma != null ? ` ± ${hann.sigma.toFixed(4)}` : ''} · g2 ${hann.g2_exponent.toFixed(4)} · g5 ${hann.g5_exponent.toFixed(4)} · twin wander g2 ${sgn(hann.twin_wander.g2_arcsec_per_yr, 5)} ″/yr`
      + ` · plan 43 ${PLAN43_HANN_BEAT[physics]}: Δ ${sgn(agreement.hann_reproduces_plan43.difference, 4)} — ${agreement.hann_reproduces_plan43.within_tolerance ? 'REPRODUCED' : 'NOT REPRODUCED'} (R2″)`
      + (agreement.hann_vs_engine_hann ? ` · engine Hann ${ref.hann.beat_exponent.toFixed(4)}: Δ ${sgn(agreement.hann_vs_engine_hann.difference, 4)}` : '')
      + ` · NAFF − Hann ${sgn(extractor_spread.rebound_beat, 4)} (engine ${extractor_spread.engine_beat != null ? sgn(extractor_spread.engine_beat, 4) : '—'})`
      + ` · W0 P405 ${naff.period_w0_kyr.toFixed(2)} kyr · ramp segment ${(d1.run.ramp_segment_wall_seconds / 60).toFixed(0)} min`);
    return {
      protocol: d1.protocol,
      force_self_test: d1.force_self_test,
      runs: { twin: sys.twin.run, ...Object.fromEntries(Object.entries(sys.byDelta).map(([d, r]) => [`delta_${d}`, r.run])) },
      naff, hann,
      engine_reference: ref,
      agreement,
      extractor_spread,
    };
  };
  const newtonianRamp = rampBlock('newtonian');
  const fullRamp = rampBlock('full');
  const notReproduced = [newtonianRamp, fullRamp].filter((b) => !b.agreement.hann_reproduces_plan43.within_tolerance);
  if (!SMOKE && notReproduced.length) { console.error(`  REFUSED: the Hann cell does not reproduce plan 43's run (R2″) — nothing written`); process.exit(1); }

  if (SMOKE) { console.log('  smoke run — the dump → NAFF → analysis path exercised on the short span; lines unresolved there, no rule decided, nothing written, nothing compared'); return; }

  const same = result.engine_same_window;
  const unit = result.runs.find((run) => run.lambda === 1);
  const sameWindow = {
    ...same,
    g2_rebound_minus_engine_arcsec_per_yr: unit.lines.g2.arcsecPerYr - same.lines.g2.arcsecPerYr,
    g5_rebound_minus_engine_arcsec_per_yr: unit.lines.g5.arcsecPerYr - same.lines.g5.arcsecPerYr,
    beat_period_rebound_minus_engine_kyr: unit.beat_period_kyr - same.beat_period_kyr,
  };
  console.log(`  same window, engine (banked, with GR + lunar quadrupole + asteroids): g2 ${same.lines.g2.arcsecPerYr.toFixed(4)} g5 ${same.lines.g5.arcsecPerYr.toFixed(4)} P405 ${same.beat_period_kyr.toFixed(1)} kyr`
    + ` — REBOUND (Newtonian) minus engine: g2 ${sameWindow.g2_rebound_minus_engine_arcsec_per_yr.toFixed(4)}, g5 ${sameWindow.g5_rebound_minus_engine_arcsec_per_yr.toFixed(4)} ″/yr`);
  const centralDifference = {
    naff_ramp_minus_central: newtonianRamp.naff.beat_exponent - ex.beat_g2_minus_g5, hann_ramp_minus_central: newtonianRamp.hann.beat_exponent - ex.beat_g2_minus_g5,
    note: 'two protocols in one integrator — RECORDED, never a rule (plan 43 §4: a one-window central difference cancels the Hann window bias, a two-window ramp removes its first order by the twin; the difference is the extractor spread\'s size)',
  };
  console.log(`  REAL SYSTEM minus NEWTONIAN, REBOUND: NAFF ${(fullRamp.naff.beat_exponent - newtonianRamp.naff.beat_exponent).toFixed(4)}, Hann ${(fullRamp.hann.beat_exponent - newtonianRamp.hann.beat_exponent).toFixed(4)} (engine NAFF ${(engine.full_physics.beat_exponent - engine.newtonian.beat_exponent).toFixed(4)}) · Newtonian ramp minus central difference: NAFF ${sgn(centralDifference.naff_ramp_minus_central, 4)}, Hann ${sgn(centralDifference.hann_ramp_minus_central, 4)}`);

  const artifact = {
    _description: 'The 405-kyr period\'s solar-mass exponent in a SECOND integrator, for TWO systems — GENERATED by tools/verify/w5-rebound-cross-check.js --write. '
      + 'Top level: the NEWTONIAN system (W5\'s scope) by CENTRAL DIFFERENCE — the campaign\'s J2000 seed (tools/explore/j2000-state.mjs) at three solar masses '
      + '(the adiabatic image of the state at each), REBOUND WHFast, Earth\'s g2 and g5 by a Hann-windowed projection. newtonian_ramp and full_physics: '
      + 'W5\'s OWN protocol in REBOUND (plan 43) — the Sun\'s mass ramped in flight between two 4-Myr windows, a constant-mass twin through the identical per-step '
      + 'loop, the controlled ratio — for the Newtonian system and the REAL one (REBOUNDx gr_potential + the Earth–Moon quadrupole as J2 on Earth), each read TWO ways '
      + '(plan 44): `naff` = the engine\'s own NAFF on engine-format dumps of all eight planets through the engine generator\'s exported analysis (the record\'s instrument; '
      + 'the rule R1″ against the engine\'s NAFF record), `hann` = this leg\'s extractor (the reproduction check R2″ against plan 43\'s run). With the engine record\'s own '
      + 'Hann cell the four readings form the 2 × 2 table integrator × extractor. The plain run recomputes and compares (exit 1 on divergence).',
    protocol: result.protocol,
    physics_scope: PHYSICS_SCOPE,
    runs: result.runs,
    engine_same_window: sameWindow,
    exponents: result.exponents,
    engine_reference: newtonian.ref,
    agreement: { ...newtonian.agreement, inside_analytic_bracket: ex.beat_g2_minus_g5 >= ANALYTIC_BRACKET_NEWTONIAN[0] && ex.beat_g2_minus_g5 <= ANALYTIC_BRACKET_NEWTONIAN[1] },
    newtonian_ramp: { ...newtonianRamp, central_difference: centralDifference },
    full_physics: {
      ...fullRamp,
      real_minus_newtonian_beat_exponent: { rebound_naff: fullRamp.naff.beat_exponent - newtonianRamp.naff.beat_exponent, rebound_hann: fullRamp.hann.beat_exponent - newtonianRamp.hann.beat_exponent, engine_naff: engine.full_physics.beat_exponent - engine.newtonian.beat_exponent, engine_hann: engine.full_physics.hann && engine.newtonian.hann ? engine.full_physics.hann.beat_exponent - engine.newtonian.hann.beat_exponent : null },
      first_protocol_retired: 'the central-difference full-physics leg of plan 42 (three separate constant-mass runs) read 1.2115 against the engine\'s 1.2621 and was found to lack the resolution its rule assumed (the real system\'s g2 wanders ~0.018 ″/yr between 4-Myr windows with no mass change — 0.24 of exponent at δ = 1 %); it is retired from this generator and stays on record in doc 109 §14 and plan 42 §4, reproducible from commit bfa39052',
    },
    generatedAtWalkSeconds: walkSeconds,
    inputs: buildInputsBlock('node tools/verify/w5-rebound-cross-check.js --write', INPUT_FILES),
  };

  if (WRITE) {
    fs.writeFileSync(OUT, JSON.stringify(artifact, null, 2) + '\n');
    console.log(`  ✓ wrote ${REL}`);
    return;
  }
  if (!fs.existsSync(OUT)) { console.error(`  ${REL} is absent — run with --write`); process.exit(1); }
  const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const close = (a, b, tol) => Math.abs(a - b) <= tol;
  let diverged = 0;
  for (const k of ['beat_g2_minus_g5', 'g2', 'g5']) if (!close(prev.exponents[k], result.exponents[k], 1e-3)) { diverged++; console.log(`  DIVERGED newtonian exponent ${k}: recorded ${prev.exponents[k]}, computed ${result.exponents[k]}`); }
  for (let i = 0; i < result.runs.length; i++) for (const line of ['g2', 'g5']) {
    const a = prev.runs[i].lines[line].arcsecPerYr, b = result.runs[i].lines[line].arcsecPerYr;
    if (!close(a, b, 1e-5)) { diverged++; console.log(`  DIVERGED newtonian λ=${result.runs[i].lambda} ${line}: recorded ${a}, computed ${b}`); }
  }
  for (const [label, recorded, computed] of [['newtonian_ramp', prev.newtonian_ramp, newtonianRamp], ['full_physics', prev.full_physics, fullRamp]]) {
    if (!recorded || !recorded.naff || !recorded.hann) { diverged++; console.log(`  DIVERGED: the record has no 2 × 2 ${label} block — re-run with --write`); continue; }
    for (const cell of ['naff', 'hann']) for (const k of ['beat_exponent', 'g2_exponent', 'g5_exponent']) if (!close(recorded[cell][k], computed[cell][k], 1e-3)) { diverged++; console.log(`  DIVERGED ${label} ${cell} ${k}: recorded ${recorded[cell][k]}, computed ${computed[cell][k]}`); }
    for (const runKey of Object.keys(computed.runs)) for (const w of ['w0', 'w1']) for (const line of ['g2', 'g5']) {
      const a = recorded.runs[runKey]?.windows?.[w]?.lines?.[line]?.arcsecPerYr, b = computed.runs[runKey].windows[w].lines[line].arcsecPerYr;
      if (a == null || !close(a, b, 1e-5)) { diverged++; console.log(`  DIVERGED ${label} ${runKey} ${w} ${line}: recorded ${a}, computed ${b}`); }
    }
    for (let i = 0; i < computed.naff.variants.length; i++) for (const p of ['venus', 'jupiter']) for (const f of ['f0_arcsec_per_yr', 'f1_arcsec_per_yr', 'twin_f0_arcsec_per_yr', 'twin_f1_arcsec_per_yr']) {
      const a = recorded.naff.variants[i]?.modes?.[p]?.[f], b = computed.naff.variants[i].modes[p][f];
      if (a == null || !close(a, b, 1e-5)) { diverged++; console.log(`  DIVERGED ${label} NAFF δ=${computed.naff.variants[i].delta} ${p} ${f}: recorded ${a}, computed ${b}`); }
    }
  }
  if (diverged) { console.log(`  ✗ ${diverged} value(s) diverge from the record — re-run with --write after a seed or integrator change`); process.exit(1); }
  console.log(`  record ≡ recomputation (${REL})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
