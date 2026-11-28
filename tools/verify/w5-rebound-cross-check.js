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
 * REBOUND's WHFast and read by an independent frequency extractor — nothing of the engine or of
 * the campaign's NAFF is reused. The Python half (w5-rebound-cross-check.py) integrates and
 * analyses; this wrapper dumps the seed, runs it, records the result with its inputs, and compares
 * a plain run against the record.
 *
 * What agreement means: an exponent within ±0.01 of the engine's 1.153 makes the response
 * two-source and lets leg 3's bound be quoted through the measured slope (±0.061 instead of ±0.07,
 * the owner's call); a disagreement is a finding about one of the two engines, recorded as such.
 *
 *   node tools/verify/w5-rebound-cross-check.js --smoke    # 0.3 Myr, no write — the pipeline end to end (~1 min)
 *   node tools/verify/w5-rebound-cross-check.js            # the full protocol, compared with the record (exit 1 on divergence; ~25 min)
 *   node tools/verify/w5-rebound-cross-check.js --write    # + write the artifact
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const SMOKE = process.argv.includes('--smoke');
const REL = 'data/w5-rebound-cross-check.json';
const OUT = path.join(ROOT, REL);
const PY = 'tools/verify/w5-rebound-cross-check.py';
const SEED_HOME = 'tools/explore/j2000-state.mjs';

const SERIES = 'data/nbody-secular-series.json';   // the engine's banked series: the same window through the same extractor
const INPUT_FILES = [
  'tools/verify/w5-rebound-cross-check.js',
  PY,
  SEED_HOME,
  'tools/lib/constants.js',
  'public/input/astro-reference.json',
  SERIES,
];

// What each side integrates — said so the comparison's scope is not overstated (doc 109's rule).
const PHYSICS_SCOPE = {
  this_run: 'Newtonian point masses: the Sun and the eight planets, the Earth–Moon barycentre as one body; no GR, no lunar quadrupole, no asteroids — W5\'s own scope (gr: false, nine bodies)',
  banked_series: 'the framework\'s WH engine at dt 2 d WITH GR, the Earth–Moon quadrupole (effective factor 0.8537) and Ceres/Pallas/Vesta (data/nbody-secular-series.json meta.physics)',
  reading: 'GR and the lunar quadrupole each add a few hundredths of an arcsecond per year to Earth\'s own apsidal rate, which the Venus–Earth mode g2 inherits and Jupiter\'s g5 does not; so g5 is expected to agree between the two and g2 to sit ~0.1 ″/yr lower here. The exponent is a RATIO under mass scaling and W5 measured it Newton-only, so the exponent comparison is like for like.',
};

// The engine's own measurement (doc 109 §14; tools/explore/w5-gm-ramp.mjs RESULT header) and the
// analytic bracket — the references this record is read against, never inputs to it.
const ENGINE = { beat_exponent: 1.153, sigma: 0.002, bracket: [1.0, 1.167], source: 'doc 109 §14 — W5, the WH engine with an in-flight 1 % and 0.5 % mass step, twin-controlled NAFF' };
const AGREEMENT_TOLERANCE = 0.01;

// Search-window centres for the two lines (″/yr): the published La2004 values, used only to place a
// ±0.4 ″/yr window — the extracted frequencies are the integrator's own.
const SEARCH_CENTRES = { g2: 7.452, g5: 4.257 };

const PROTOCOL = SMOKE ? { myr: 0.3, dtDays: 4, delta: 0.01, sampleYr: 100 } : { myr: 4.0, dtDays: 4, delta: 0.01, sampleYr: 400 };

async function main() {
  const seedMod = await import(path.join(ROOT, SEED_HOME));
  const seed = {
    units: 'km, km/s, GM in km^3/s^2; heliocentric ecliptic J2000 (Horizons), the Earth–Moon barycentre as one body',
    gmSun: seedMod.GM_SUN,
    bodies: seedMod.NAMES.map((k) => ({ name: k, gm: seedMod.gmOf(k), r: seedMod.HZ[k].slice(0, 3), v: seedMod.HZ[k].slice(3, 6) })),
    searchCentresArcsecPerYr: SEARCH_CENTRES,
  };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w5-rebound-'));
  const seedPath = path.join(tmp, 'seed.json');
  const resultPath = path.join(tmp, 'result.json');
  fs.writeFileSync(seedPath, JSON.stringify(seed, null, 2));

  console.log(`W5 in a second integrator — REBOUND WHFast, ${PROTOCOL.myr} Myr per run, dt ${PROTOCOL.dtDays} d, λ = 1 ∓ ${PROTOCOL.delta}${SMOKE ? ' (SMOKE)' : ''}`);
  const t0 = Date.now();
  const r = spawnSync('python3', [path.join(ROOT, PY), seedPath, resultPath,
    '--myr', String(PROTOCOL.myr), '--dt-days', String(PROTOCOL.dtDays), '--delta', String(PROTOCOL.delta), '--sample-yr', String(PROTOCOL.sampleYr),
    ...(SMOKE ? [] : ['--series', SERIES])],   // repo-relative (the Python runs with cwd ROOT): the artifact records it as given, and check:data forbids machine-absolute paths
  { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) { console.error(`python exited ${r.status}`); process.exit(1); }
  const result = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
  fs.rmSync(tmp, { recursive: true, force: true });
  const walkSeconds = Math.round((Date.now() - t0) / 10) / 100;

  const ex = result.exponents;
  const edges = result.runs.flatMap((run) => Object.entries(run.lines).filter(([, l]) => l.at_window_edge).map(([k]) => `λ=${run.lambda} ${k}`));
  if (edges.length) {
    console.error(`  ${edges.length} line(s) sit at their search window's edge — not resolved, not a line: ${edges.join(', ')}${SMOKE ? ' (expected in a 0.3-Myr smoke run: the Hann lobe is wider than the line spacing)' : ''}`);
    if (!SMOKE) process.exit(1);
  }
  const diff = ex.beat_g2_minus_g5 - ENGINE.beat_exponent;
  console.log(`  beat exponent ${ex.beat_g2_minus_g5.toFixed(4)} (engine ${ENGINE.beat_exponent} ± ${ENGINE.sigma}; Δ ${diff >= 0 ? '+' : ''}${diff.toFixed(4)}; ${Math.abs(diff) <= AGREEMENT_TOLERANCE ? 'AGREES' : 'DISAGREES'} at ±${AGREEMENT_TOLERANCE})`
    + ` · g2 ${ex.g2.toFixed(4)} · g5 ${ex.g5.toFixed(4)} (mass-independent share ${(100 * ex.g5_mass_independent_share).toFixed(1)} %) · ${walkSeconds} s`);

  if (SMOKE) { console.log('  smoke run — nothing written, nothing compared'); return; }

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

  const artifact = {
    _description: 'The 405-kyr period\'s solar-mass exponent in a SECOND integrator — GENERATED by tools/verify/w5-rebound-cross-check.js --write: '
      + 'the campaign\'s J2000 seed (tools/explore/j2000-state.mjs) at three solar masses (the adiabatic image of the state at each), '
      + 'integrated by REBOUND WHFast, Earth\'s g2 and g5 lines read by an independent Hann-windowed projection, the g2 − g5 beat\'s '
      + 'exponent d ln f / d ln M by central difference — the independent leg of W5\'s single-source P405 ∝ M^−1.153 (doc 109 §14). '
      + 'The plain run recomputes and compares (exit 1 on divergence).',
    protocol: result.protocol,
    physics_scope: PHYSICS_SCOPE,
    runs: result.runs,
    engine_same_window: sameWindow,
    exponents: result.exponents,
    engine_reference: ENGINE,
    agreement: { difference: diff, tolerance: AGREEMENT_TOLERANCE, within_tolerance: Math.abs(diff) <= AGREEMENT_TOLERANCE, inside_analytic_bracket: ex.beat_g2_minus_g5 >= ENGINE.bracket[0] && ex.beat_g2_minus_g5 <= ENGINE.bracket[1] },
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
  for (const k of ['beat_g2_minus_g5', 'g2', 'g5']) if (!close(prev.exponents[k], ex[k], 1e-3)) { diverged++; console.log(`  DIVERGED exponent ${k}: recorded ${prev.exponents[k]}, computed ${ex[k]}`); }
  for (let i = 0; i < result.runs.length; i++) for (const line of ['g2', 'g5']) {
    const a = prev.runs[i].lines[line].arcsecPerYr, b = result.runs[i].lines[line].arcsecPerYr;
    if (!close(a, b, 1e-5)) { diverged++; console.log(`  DIVERGED λ=${result.runs[i].lambda} ${line}: recorded ${a}, computed ${b}`); }
  }
  if (diverged) { console.log(`  ✗ ${diverged} value(s) diverge from the record — re-run with --write after a seed or integrator change`); process.exit(1); }
  console.log(`  record ≡ recomputation (${REL})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
