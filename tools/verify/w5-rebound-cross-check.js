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
 * What agreement means: an exponent within ±0.01 of the engine's makes the response two-source;
 * a disagreement is a finding about one of the two engines, recorded as such.
 *
 * TWO SYSTEMS (plan 42 B). The Newtonian leg above is W5's own scope and reproduces the engine's
 * Newtonian exponent. The REAL system's exponent — GR and the Earth–Moon quadrupole on, both
 * scaling as M⁴ under solar mass loss, so the response is steeper (doc 109 §14) — gets its second
 * integrator here too: REBOUNDx's own `gr_potential` and `gravitational_harmonics` (J2 on the
 * Earth–Moon particle, J2·R² = q̃ a_M² f / 2), each checked on a two-body orbit against the analytic
 * rate before the runs (the Python half refuses beyond 1 %). Both legs are read against the
 * ENGINE's own record, `data/w5-mass-exponents.json` (tools/verify/w5-mass-exponents.js — W5's
 * protocol run by a generator for both systems; the typed `ENGINE = { beat_exponent: 1.153 }` this
 * file carried until plan 42 was a number whose only source was a page, CLAUDE.md §1.54). The
 * real-system agreement is what licenses falsification leg 3's restatement on the real system's
 * exponent (plan 42 §1 R1).
 *
 *   node tools/verify/w5-rebound-cross-check.js --smoke    # 0.3 Myr, both systems, no write — the pipeline end to end (~3 min)
 *   node tools/verify/w5-rebound-cross-check.js            # the full protocol, compared with the record (exit 1 on divergence; ~1 h)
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
const ENGINE_REL = 'data/w5-mass-exponents.json';  // the engine's own W5 record, both systems (tools/verify/w5-mass-exponents.js)
const TL = require('../lib/constants');
const INPUT_FILES = [
  'tools/verify/w5-rebound-cross-check.js',
  PY,
  SEED_HOME,
  'tools/lib/constants.js',
  'public/input/astro-reference.json',
  SERIES,
  ENGINE_REL,
];

// What each side integrates — said so the comparison's scope is not overstated (doc 109's rule).
const PHYSICS_SCOPE = {
  newtonian_run: 'Newtonian point masses: the Sun and the eight planets, the Earth–Moon barycentre as one body; no GR, no lunar quadrupole, no asteroids — W5\'s own scope (gr: false, nine bodies)',
  full_physics_run: 'the same nine bodies with REBOUNDx\'s gr_potential (1PN) and the Earth–Moon quadrupole as J2 on the Earth–Moon particle (J2·R² = q̃ a_M² f / 2, the engine\'s effective factor) — the real system\'s two added terms in REBOUNDx\'s own implementations; still no asteroids',
  banked_series: 'the framework\'s WH engine at dt 2 d WITH GR, the Earth–Moon quadrupole (effective factor 0.8537) and Ceres/Pallas/Vesta (data/nbody-secular-series.json meta.physics)',
  reading: 'GR and the lunar quadrupole each add a few hundredths of an arcsecond per year to Earth\'s own apsidal rate, which the Venus–Earth mode g2 inherits and Jupiter\'s g5 does not; so g5 is expected to agree between the Newtonian run and the banked series and g2 to sit ~0.1 ″/yr lower in it. Under adiabatic mass loss both added rates scale as M⁴, so the full-physics exponent is steeper than the Newtonian one; each exponent is a RATIO under mass scaling and is read against the engine\'s measurement of the SAME system (like for like).',
};

// The engine's own measurements — the references each leg is read against, never inputs to the
// integrations (the artifact is an input of this record so a re-measurement re-stales it).
const AGREEMENT_TOLERANCE = 0.01;
const ANALYTIC_BRACKET_NEWTONIAN = [1.0, 1.167];   // first order exactly 1; the g5 second-order share's ceiling (doc 109 §14)
function engineReference() {
  if (!fs.existsSync(path.join(ROOT, ENGINE_REL))) { console.error(`${ENGINE_REL} is absent — run node tools/verify/w5-mass-exponents.js --write first`); process.exit(1); }
  const e = JSON.parse(fs.readFileSync(path.join(ROOT, ENGINE_REL), 'utf8'));
  return {
    newtonian: { beat_exponent: e.newtonian.beat_exponent, sigma: e.newtonian.sigma, bracket: ANALYTIC_BRACKET_NEWTONIAN, source: `${ENGINE_REL} newtonian — W5's protocol on the WH engine, δ = 1 % and 0.5 %, twin-controlled NAFF` },
    full_physics: { beat_exponent: e.real_system.beat_exponent, sigma: e.real_system.sigma, source: `${ENGINE_REL} real_system — the same protocol with the 1PN term and the Earth–Moon quadrupole on` },
  };
}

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
    speedOfLightKmS: TL.speedOfLight,
    // the Earth–Moon quadrupole as the engine carries it: q̃ = m_E m_M/(m_E + m_M)², a_M, the calibrated effective factor
    lunarQuadrupole: { qTilde: TL.MASS_RATIO_EARTH_MOON / ((TL.MASS_RATIO_EARTH_MOON + 1) ** 2), aEmKm: TL.moonDistance, effectiveFactor: seedMod.LUNAR_QUAD_EFFECTIVE_FACTOR },
  };
  const engine = SMOKE && !fs.existsSync(path.join(ROOT, ENGINE_REL)) ? null : engineReference();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w5-rebound-'));
  const seedPath = path.join(tmp, 'seed.json');
  fs.writeFileSync(seedPath, JSON.stringify(seed, null, 2));
  const t0 = Date.now();

  const runPython = (physics) => {
    const resultPath = path.join(tmp, `result-${physics}.json`);
    console.log(`W5 in a second integrator — REBOUND WHFast, ${physics.toUpperCase()}, ${PROTOCOL.myr} Myr per run, dt ${PROTOCOL.dtDays} d, λ = 1 ∓ ${PROTOCOL.delta}${SMOKE ? ' (SMOKE)' : ''}`);
    const r = spawnSync('python3', [path.join(ROOT, PY), seedPath, resultPath, '--physics', physics,
      '--myr', String(PROTOCOL.myr), '--dt-days', String(PROTOCOL.dtDays), '--delta', String(PROTOCOL.delta), '--sample-yr', String(PROTOCOL.sampleYr),
      ...(SMOKE || physics !== 'newtonian' ? [] : ['--series', SERIES])],   // repo-relative (the Python runs with cwd ROOT): the artifact records it as given, and check:data forbids machine-absolute paths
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
    console.log(`  beat exponent ${ex.beat_g2_minus_g5.toFixed(4)}${ref ? ` (engine ${ref.beat_exponent.toFixed(4)} ± ${ref.sigma.toFixed(4)}; Δ ${diff >= 0 ? '+' : ''}${diff.toFixed(4)}; ${Math.abs(diff) <= AGREEMENT_TOLERANCE ? 'AGREES' : 'DISAGREES'} at ±${AGREEMENT_TOLERANCE})` : ' (no engine record to read against)'}`
      + ` · g2 ${ex.g2.toFixed(4)} · g5 ${ex.g5.toFixed(4)} (mass-independent share ${(100 * ex.g5_mass_independent_share).toFixed(1)} %) · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    const agreement = ref ? { difference: diff, tolerance: AGREEMENT_TOLERANCE, within_tolerance: Math.abs(diff) <= AGREEMENT_TOLERANCE } : null;
    return { result, ref, agreement };
  };

  const newtonian = runPython('newtonian');
  const full = runPython('full');
  fs.rmSync(tmp, { recursive: true, force: true });
  const walkSeconds = Math.round((Date.now() - t0) / 10) / 100;
  const result = newtonian.result, ex = result.exponents;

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

  const fex = full.result.exponents;
  console.log(`  REAL SYSTEM minus NEWTONIAN, REBOUND: ${(fex.beat_g2_minus_g5 - ex.beat_g2_minus_g5).toFixed(4)} (engine ${(engine.full_physics.beat_exponent - engine.newtonian.beat_exponent).toFixed(4)}) · full-physics P405 at λ = 1: ${full.result.runs.find((run) => run.lambda === 1).beat_period_kyr.toFixed(1)} kyr (engine same window ${same.beat_period_kyr.toFixed(1)})`);

  const artifact = {
    _description: 'The 405-kyr period\'s solar-mass exponent in a SECOND integrator, for TWO systems — GENERATED by tools/verify/w5-rebound-cross-check.js --write: '
      + 'the campaign\'s J2000 seed (tools/explore/j2000-state.mjs) at three solar masses (the adiabatic image of the state at each), '
      + 'integrated by REBOUND WHFast, Earth\'s g2 and g5 lines read by an independent Hann-windowed projection, the g2 − g5 beat\'s '
      + 'exponent d ln f / d ln M by central difference. The top-level record is the NEWTONIAN system (W5\'s scope); full_physics is the REAL system '
      + '(REBOUNDx gr_potential + the Earth–Moon quadrupole as J2 on Earth). Each is read against the engine\'s own record of the same system '
      + '(data/w5-mass-exponents.json). The plain run recomputes and compares (exit 1 on divergence).',
    protocol: result.protocol,
    physics_scope: PHYSICS_SCOPE,
    runs: result.runs,
    engine_same_window: sameWindow,
    exponents: result.exponents,
    engine_reference: newtonian.ref,
    agreement: { ...newtonian.agreement, inside_analytic_bracket: ex.beat_g2_minus_g5 >= ANALYTIC_BRACKET_NEWTONIAN[0] && ex.beat_g2_minus_g5 <= ANALYTIC_BRACKET_NEWTONIAN[1] },
    full_physics: {
      protocol: full.result.protocol,
      force_self_test: full.result.force_self_test,
      runs: full.result.runs,
      exponents: full.result.exponents,
      engine_reference: full.ref,
      agreement: full.agreement,
      real_minus_newtonian_beat_exponent: { rebound: fex.beat_g2_minus_g5 - ex.beat_g2_minus_g5, engine: engine.full_physics.beat_exponent - engine.newtonian.beat_exponent },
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
  for (const [label, recorded, computed] of [['newtonian', prev, result], ['full_physics', prev.full_physics, full.result]]) {
    if (!recorded) { diverged++; console.log(`  DIVERGED: the record has no ${label} block — re-run with --write`); continue; }
    for (const k of ['beat_g2_minus_g5', 'g2', 'g5']) if (!close(recorded.exponents[k], computed.exponents[k], 1e-3)) { diverged++; console.log(`  DIVERGED ${label} exponent ${k}: recorded ${recorded.exponents[k]}, computed ${computed.exponents[k]}`); }
    for (let i = 0; i < computed.runs.length; i++) for (const line of ['g2', 'g5']) {
      const a = recorded.runs[i].lines[line].arcsecPerYr, b = computed.runs[i].lines[line].arcsecPerYr;
      if (!close(a, b, 1e-5)) { diverged++; console.log(`  DIVERGED ${label} λ=${computed.runs[i].lambda} ${line}: recorded ${a}, computed ${b}`); }
    }
  }
  if (diverged) { console.log(`  ✗ ${diverged} value(s) diverge from the record — re-run with --write after a seed or integrator change`); process.exit(1); }
  console.log(`  record ≡ recomputation (${REL})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
