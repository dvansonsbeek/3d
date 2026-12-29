#!/usr/bin/env node
/**
 * CAMPAIGN-ARTIFACT FRESHNESS GATE (§12h follow-up work, Phase 1)
 * ================================================================
 *
 * THE PROBLEM. The model-values registry derives doc/website numbers from
 * generated campaign artifacts in data/. Their generators range from
 * seconds (Cassini labs) to many minutes (eclipse sweeps, the 319 MB
 * prediction evaluation), so they cannot run on every `npm run check` —
 * which historically meant an input could move (a refit, a constants
 * change, an edited generator) while the artifact silently kept the old
 * numbers. Eleven website defects found during the §12h parity port were
 * exactly this staleness class.
 *
 * THE MECHANISM. Every governed artifact records an `inputs` block —
 * sha256 of each input file INCLUDING the generator script itself (see
 * tools/lib/artifact-inputs.js). This gate re-hashes those paths (~ms) and
 * FAILS naming the exact regeneration command when anything moved. The
 * expensive computation never runs here; only the fingerprint comparison.
 *
 * GOVERNED SET. Every data/*.json with a top-level `inputs` block is
 * checked automatically. Artifacts listed in REQUIRED must carry the block
 * — so a governed artifact cannot silently drop out of governance by
 * deleting its stamp. Adoption grows by adding to REQUIRED as generators
 * gain `--write` stamping.
 *
 * Exit 1 on: missing required block, missing input file, hash mismatch.
 * This gate has been fail-proven on a planted hash mismatch.
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { ROOT, matchesRecorded } = require('../lib/artifact-inputs');

// A recorded input that is MISSING is only a failure when git tracks it.
// Gitignored datasets (the 319 MB xlsx, the 166 MB CSV class) are absent in
// a clean checkout / CI by design — there the hash is UNVERIFIABLE, not
// stale: we skip with a note, and any machine that has the file still gets
// full drift detection.
function isGitIgnored(relPath) {
  try {
    execFileSync('git', ['check-ignore', '-q', relPath], { cwd: ROOT });
    return true;   // exit 0 → ignored
  } catch {
    return false;  // exit 1 → not ignored (or not a repo — treat as tracked)
  }
}

// Artifacts that MUST carry an inputs block (grows with generator adoption —
// see the plan's §12h follow-up list for the queue: LOD-climate correlation,
// the eclipse-audit campaigns, the AMD α-scan once its method is recovered).
const REQUIRED = [
  // stamped in Phase 1:
  'data/cassini-moontilt-results.json',
  // stamped in Phase 2:
  'data/lod-climate-correlation-summary.json',
  // plan 38 §7.1 — the ΔT stack's withheld-era ladder (the fitter's cross-validation hook, recorded):
  'data/dt-stack-withheld-era.json',
  // plan 73's leftover (b), the rider of 2026-12-29 — the derived Moon's laboratory readings (the four live
  // amplitude laboratories and the Laplace tilt's candidate re-solve, recorded instead of typed):
  'data/derived-moon-lab.json',
  // plan 39 blind spot 3 — the solar audit's 26 events tallied against Stephenson 2016's solar tables:
  'data/solar-audit-corpus-overlap.json',
  // plan 42 — the 405-kyr period's solar-mass exponents measured by the engine itself, both systems (the REBOUND leg's reference):
  'data/w5-mass-exponents.json',
  // TODO B after plan 40 — the 405-kyr period's solar-mass exponent in a second integrator (REBOUND), both systems since plan 42:
  'data/w5-rebound-cross-check.json',
  // plan 45 — the 405-kyr mass exponent from its ORDER STRUCTURE (the planetary-mass scan), a second route to the ramp record:
  'data/w6-mass-order-scan.json',
  // plan 47 — the same instrument on FRESH cells (the second 4 Myr/ε window of the same trajectories), the rules on the constrained estimator:
  'data/w6-mass-order-scan-window2.json',
  // stamped in Phase 3 (lunar/solar sections; audit26/babylon135 still hand-recorded):
  'data/eclipse-audit-summary.json',
  // stamped at Batch D of the restatement (engine-D secular frequencies):
  'data/nbody-secular-frequencies.json',
  // the Sun and the cardinal instants against the ±3000-yr Horizons TT cache:
  'data/sun-vs-horizons-summary.json',
  // the precession of date against Vondrák 2011 and La2004:
  'data/equinox-vs-vondrak.json',
  // plan 22 step 2 — Earth's osculating orbit beside its mean, the panel exhibit:
  'data/earth-osculating-wobble.json',
  // plan 24 — the spin-axis checkpoint bank (the walk's state every 250 kyr; a deep point read walks ≤ one spacing):
  'data/spin-axis-checkpoints.json',
  // plan 25 — the lunar cumulative bank (the lunar tables' coarse segment prefixes every 250 kyr):
  'data/lunar-cumulative-checkpoints.json',
  // plan 31 A2 — the obliquity beat table (the hybrid's beat band at every 1-Myr node; the drawn-scene rule, the eclipse tier and the Obliquity Earth tab read it as a record):
  'data/obliquity-beat-table.json',
  // the shipped ΔT stack and the resonator amplitudes
  // (the joint fitter stamps both; a re-close is by hand — the cascade lists it):
  'data/deltaT-4flag-fit.json',
  'data/core-mantle-resonator-stage1.json',
  // the browser's climate coefficients — a FIT of the proxy records on the L1 line set
  // (python3 scripts/export_climate_formula_browser.py). Measured: the line set moved at
  // the plan-12 §8 re-derivation and the shipped file stayed at the previous fit for two
  // commits; the constants embed hashes the file wholesale, so the cascade lists it:
  'public/input/climate-formula-coefficients.json',
  // the L1 line audit whose line labels reach the paper through @essrt/model-values:
  'data/l1-line-audit-results.json',
  // plan 17 — the ice-core records the Framework images panel draws (tools/pipeline/import-ice-cores.js):
  'public/input/ice-core-data.json',
];

// Artifacts STALE BY CONSTRUCTION (owner-checked):
// their inputs block is kept as the record, but a freshness re-stamp would
// certify a claim the model no longer makes, so the gate reports them as
// NOTES and does not ask for regeneration. Each entry names the reason; the
// way out is a re-derivation on current inputs or a retirement (R4), never a
// re-stamp.
const STALE_BY_CONSTRUCTION = {
  // (empty since the retired planet path's fit-stats artifact left with it)
};

const DATA = path.join(ROOT, 'data');
let checked = 0;
let notes = [];
let failures = [];
let skipped = [];

const artifacts = fs.readdirSync(DATA).filter((f) => f.endsWith('.json'));
const governed = new Set(REQUIRED);
for (const f of artifacts) {
  const rel = `data/${f}`;
  let doc;
  try {
    doc = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
  } catch {
    continue;   // non-object or unreadable — other gates own JSON validity
  }
  // Only OUR schema governs: inputs = { generator: string, files: {path: hash} }.
  // (Other artifacts legitimately use an `inputs` key for their own purposes,
  // e.g. data/moon-precession-derivation.json's derivation-inputs listing.)
  const inp = doc && typeof doc === 'object' ? doc.inputs : null;
  if (inp && typeof inp.generator === 'string' && inp.files && typeof inp.files === 'object') {
    governed.add(rel);
  }
}

for (const rel of [...governed].sort()) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) {
    failures.push(`${rel}: governed artifact is MISSING`);
    continue;
  }
  if (STALE_BY_CONSTRUCTION[rel]) {
    notes.push(`${rel}: STALE BY CONSTRUCTION — ${STALE_BY_CONSTRUCTION[rel]}`);
    continue;
  }
  const doc = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const inputs = doc.inputs;
  if (!inputs || !inputs.files) {
    failures.push(`${rel}: REQUIRED artifact has no inputs block — its generator must stamp it (tools/lib/artifact-inputs.js)`);
    continue;
  }
  for (const [inputRel, recorded] of Object.entries(inputs.files)) {
    checked++;
    let fresh;
    try {
      fresh = matchesRecorded(inputRel, recorded);   // in the convention the record carries: bytes, or the tokens of a source
    } catch {
      if (isGitIgnored(inputRel)) {
        skipped.push(`${rel}: input ${inputRel} is a gitignored dataset absent here — hash unverifiable, skipped`);
        continue;
      }
      failures.push(`${rel}: input ${inputRel} no longer exists — regenerate: ${inputs.generator}`);
      continue;
    }
    if (!fresh) {
      failures.push(`${rel}: input ${inputRel} CHANGED since generation — regenerate: ${inputs.generator}`);
    }
  }
}

const line = '='.repeat(74);
console.log(line);
console.log('  ARTIFACT FRESHNESS  (campaign artifacts vs their recorded inputs)');
console.log(line);
console.log(`  ${governed.size} governed artifact(s) · ${checked} input hash(es) verified`);
for (const s of skipped) console.log(`  SKIP   ${s}`);
for (const n of notes) console.log(`  NOTE   ${n}`);
if (failures.length) {
  console.log('');
  for (const f of failures) console.log(`  STALE  ${f}`);
  console.log(`\nFAIL — ${failures.length} staleness issue(s). Run the named generator(s), then re-check.`);
  console.log(line);
  process.exit(1);
}
console.log('PASS — every governed artifact matches its recorded inputs.');
console.log(line);
