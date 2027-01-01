#!/usr/bin/env node
/**
 * THE MID-PROTEROZOIC DAY-LENGTH STALL AS A SHAPE TEST — on the claim's own compilation, does the record prefer a flat
 * ~19-hour day or the model's smooth rise? (holisticuniverse plan 81)
 *
 *   node tools/verify/lod-stall-shapes.js --write    (re)write data/lod-stall-shapes.json
 *   node tools/verify/lod-stall-shapes.js            reproduce the record (exit 1 on divergence)
 *   ESSRT_LOD_STALL_PLANT=1 node tools/verify/lod-stall-shapes.js   the fail-proof (see PLANT below)
 *
 * WHY. Mitchell & Kirscher 2023 (Nature Geoscience 16, 567) read a flat day of about 19 h between change points at ~2.0
 * and ~1.2 Ga off a 22-row compilation and propose the atmospheric thermal tide's torque balancing the lunar one; Laskar,
 * Farhat, Lantink et al. 2023 reply that the flat line rests on Pannella's stromatolite points and is not supported on
 * the robust cyclostratigraphy. The house carries no thermal tide on that cited ground (doc 99) and gates the chain's day
 * at 1634–1100 Ma against its own anchors — but has never put the stall question in its own numbers on the claim's own
 * table. This generator does only that: the model's day of date (zero free parameters — the day-length law on the cited
 * Earth–Moon history, `meanLodHoursAtAge`) against the best flat line (one: its level) over the referee's change-point
 * interval, in three pre-registered tiers of the referee's rows.
 *
 * THE RULE (plan 81 R81-2, R81-3), written before the first run:
 *   interval — the referee's change points, 2.0–1.2 Ga inclusive;
 *   tiers — (a) modern cyclostratigraphy with a published σ; (b) tier (a) plus the rows without σ at the referee's 1-h
 *           default; (c) every row in the interval (the stromatolites, the non-modern conversion) at the same default;
 *   shapes — the model's day at each row's age; the flat line at the weighted mean of the rows (its one parameter);
 *   verdict per tier — Δχ² = χ²_flat − χ²_model: PREFERS THE MODEL at Δχ² ≥ +2, PREFERS THE FLAT at Δχ² ≤ −2,
 *           DOES NOT DISCRIMINATE between; the headline is tier (a), the subset the rebuttal names.
 *   beside it — the chain's Earth–Moon angular momentum at the interval's ends relative to J2000 (the conservation both
 *           sides' reductions assume), and every row's residual against the model in its σ.
 * No thermal tide is built whatever the verdict (R81-1): a result for the flat line is a recorded departure.
 *
 * PLANT (ESSRT_LOD_STALL_PLANT=1): every row's day set ONTO the model's — χ²_model ≡ 0 on every tier and no tier may
 * still read PREFERS THE FLAT, or the instrument is blind; the run exits 1 either way. A tier whose rows span too
 * little of the model's rise to tell the shapes apart reads DOES NOT DISCRIMINATE under the plant, and the record
 * says so (`deltaChi2IfDataOnModel`, `canDiscriminateShapes`): on such a tier a verdict against the model is a LEVEL
 * offset (`modelLevelOffsetHr`), not a shape preference — the reading the surfaces must carry.
 * (A first plant, +1 h on every row, moved nothing: the verdicts were already at the flat extreme — a plant must be
 * able to flip the reading it guards, doc 111 §1.70.)
 *
 * Inputs: the compilation, the model's source files (the day-length law is a slice's read of the chain), the constants
 * embed, the cited Earth–Moon history (the chain's one deep-time input).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const REBASELINE = process.argv.includes('--rebaseline');
const PLANT = process.env.ESSRT_LOD_STALL_PLANT === '1';

const P = require('@essrt/physics');

const INPUT_FILE = 'public/input/mk2023-lod-compilation.json';
const OUT = path.join(ROOT, 'data', 'lod-stall-shapes.json');
const INPUT_FILES = [INPUT_FILE, 'packages/physics/src/constants/generated.js', 'data/astrogeo22-earth-moon.json',
  'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/earth/day-length-law.cjs', ...modelSourceFiles()];

const MK = JSON.parse(fs.readFileSync(path.join(ROOT, INPUT_FILE), 'utf8'));
const chain = P.createModel().deepTimeChain;
const [CP_OLD, CP_YOUNG] = MK._meta.referee.changePointsMa;
const DEFAULT_SIGMA = MK._meta.referee.defaultSigmaHrWhereNone;
const DCHI2_VERDICT = 2;

const TIERS = {
  a: { label: 'modern cyclostratigraphy with a published σ', keep: (r) => r.methodClass === 'cyclostratigraphy' && r.sigmaPublished },
  b: { label: 'tier (a) plus the modern rows without σ at the 1-h default', keep: (r) => r.methodClass === 'cyclostratigraphy' },
  c: { label: 'every row in the interval at the same default (the stromatolites, the non-modern conversion)', keep: () => true },
};

const inInterval = MK.rows.filter((r) => r.ageMa <= CP_OLD && r.ageMa >= CP_YOUNG);
const rows = inInterval.map((r) => {
  const modelHr = chain.meanLodHoursAtAge(r.ageMa);
  const lodHr = PLANT ? modelHr : r.lodHr;   // the plant sets every row ONTO the model: the verdict must read PREFERS THE MODEL
  const sigmaHr = r.sigmaHr === null ? DEFAULT_SIGMA : r.sigmaHr;
  return { ageMa: r.ageMa, unit: r.unit, methodClass: r.methodClass, lodHr, sigmaHr, sigmaPublished: r.sigmaHr !== null, modelHr, residualSigma: (lodHr - modelHr) / sigmaHr, reference: r.reference };
});

/** @param {typeof rows} rs */
function shapes(rs) {
  let w = 0, wy = 0;
  for (const r of rs) { const wi = 1 / (r.sigmaHr * r.sigmaHr); w += wi; wy += wi * r.lodHr; }
  const flatHr = wy / w;
  const chi2 = (/** @type {(r: any) => number} */ f) => rs.reduce((s, r) => { const d = (r.lodHr - f(r)) / r.sigmaHr; return s + d * d; }, 0);
  const chi2Model = chi2((r) => r.modelHr), chi2Flat = chi2(() => flatHr);
  const d = chi2Flat - chi2Model;
  // the row carrying the most of the model's χ² — a verdict resting on one row says so
  const parts = rs.map((r) => ({ ageMa: r.ageMa, unit: r.unit, chi2: r.residualSigma * r.residualSigma }));
  const dominant = parts.reduce((a, b) => (b.chi2 > a.chi2 ? b : a), parts[0]);
  // the tier's DISCRIMINATING POWER: Δχ² it would read if every row lay exactly on the model — the flat line's
  // misfit to the model's own rise over these rows' ages; below the verdict threshold the tier cannot tell the two
  // shapes apart and a verdict against the model is a LEVEL offset, not a shape preference
  let wm = 0, wym = 0;
  for (const r of rs) { const wi = 1 / (r.sigmaHr * r.sigmaHr); wm += wi; wym += wi * r.modelHr; }
  const flatOnModelHr = wym / wm;
  const deltaChi2IfDataOnModel = rs.reduce((s, r) => { const e = (r.modelHr - flatOnModelHr) / r.sigmaHr; return s + e * e; }, 0);
  return { n: rs.length, flatHr, chi2Model, chi2Flat, deltaChi2: d, freeParameters: { model: 0, flat: 1 },
    verdict: d >= DCHI2_VERDICT ? 'PREFERS THE MODEL' : d <= -DCHI2_VERDICT ? 'PREFERS THE FLAT' : 'DOES NOT DISCRIMINATE',
    dominantRow: { ageMa: dominant.ageMa, unit: dominant.unit, shareOfModelChi2: chi2Model > 0 ? dominant.chi2 / chi2Model : 0 },
    deltaChi2IfDataOnModel, canDiscriminateShapes: deltaChi2IfDataOnModel >= DCHI2_VERDICT,
    modelLevelOffsetHr: flatHr - flatOnModelHr };
}

const tiers = Object.fromEntries(Object.entries(TIERS).map(([k, t]) => { const rs = rows.filter(t.keep); return [k, { label: t.label, rowAges: rs.map((r) => r.ageMa), ...shapes(rs) }]; }));
const lEm0 = chain.solarTorque.lEmAtAgeKgm2S(0);
const angularMomentum = { atOldChangePointRel: chain.solarTorque.lEmAtAgeKgm2S(CP_OLD) / lEm0 - 1, atYoungChangePointRel: chain.solarTorque.lEmAtAgeKgm2S(CP_YOUNG) / lEm0 - 1, note: 'the chain\'s Earth–Moon angular momentum at the interval\'s ends relative to J2000 — the conservation the cyclostratigraphic conversion assumes (the referee: a lock would add ≪10 %; Wu et al. 2023: ≈5 %)' };

for (const r of rows) console.log(`${String(r.ageMa).padStart(4)} Ma  ${r.unit.padEnd(40)} ${r.methodClass.padEnd(28)} ${r.lodHr.toFixed(1)} ± ${r.sigmaHr.toFixed(2)}${r.sigmaPublished ? '' : ' (default)'} h · model ${r.modelHr.toFixed(2)} h · ${r.residualSigma >= 0 ? '+' : ''}${r.residualSigma.toFixed(1)}σ`);
for (const [k, t] of Object.entries(tiers)) console.log(`tier (${k}) ${t.label}: n = ${t.n}, flat ${t.flatHr.toFixed(2)} h, χ² model ${t.chi2Model.toFixed(1)} / flat ${t.chi2Flat.toFixed(1)}, Δχ² ${t.deltaChi2 >= 0 ? '+' : ''}${t.deltaChi2.toFixed(1)} → ${t.verdict}; the rows ${t.canDiscriminateShapes ? 'CAN' : 'CANNOT'} tell the shapes apart (Δχ² ${t.deltaChi2IfDataOnModel.toFixed(1)} if on the model); the level offset ${t.modelLevelOffsetHr >= 0 ? '+' : ''}${t.modelLevelOffsetHr.toFixed(2)} h; ${(t.dominantRow.shareOfModelChi2 * 100).toFixed(0)} % of the model's χ² in ${t.dominantRow.unit}`);
console.log(`L_EM relative to J2000: ${(angularMomentum.atOldChangePointRel * 100).toFixed(4)} % at ${CP_OLD} Ma, ${(angularMomentum.atYoungChangePointRel * 100).toFixed(4)} % at ${CP_YOUNG} Ma`);

const art = {
  _description: 'The mid-Proterozoic day-length stall as a shape test — GENERATED by tools/verify/lod-stall-shapes.js --write (plan 81). On Mitchell & Kirscher 2023\'s own compilation (public/input/mk2023-lod-compilation.json), over their change-point interval, the model\'s day of date (zero free parameters) against the best flat line (one) in three pre-registered tiers: Δχ² and a verdict word per tier, every row\'s residual in its σ, the chain\'s Earth–Moon angular momentum at the interval\'s ends beside. No thermal tide is built on any verdict (R81-1).',
  rule: { intervalMa: [CP_OLD, CP_YOUNG], defaultSigmaHr: DEFAULT_SIGMA, verdictDeltaChi2: DCHI2_VERDICT, tiers: Object.fromEntries(Object.entries(TIERS).map(([k, t]) => [k, t.label])), headline: 'tier (a)' },
  referee: MK._meta.referee,
  rows, tiers, angularMomentum,
  inputs: buildInputsBlock('node tools/verify/lod-stall-shapes.js --write', INPUT_FILES),
};

if (PLANT) {
  // every row on the model: χ²_model ≡ 0 and no tier may still read PREFERS THE FLAT (a tier whose rows cannot tell
  // the shapes apart reads DOES NOT DISCRIMINATE here — its `canDiscriminateShapes` says so in the record)
  const blind = Object.keys(tiers).filter((k) => tiers[k].chi2Model > 1e-12 || tiers[k].verdict === 'PREFERS THE FLAT');
  if (blind.length) { console.error(`FAIL — the plant (every row onto the model) left tier(s) ${blind.join(', ')} reading against the model: the instrument is blind.`); process.exit(1); }
  console.error(`FAIL — the plant reads χ²_model ≡ 0 and no FLAT verdict on every tier (${Object.entries(tiers).map(([k, t]) => `${k}: ${t.verdict}`).join(', ')}) — the instrument sees it.`); process.exit(1);
}

if (WRITE) {
  if (fs.existsSync(OUT) && !REBASELINE) {
    const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const moved = Object.keys(tiers).filter((k) => rec.tiers && rec.tiers[k] && rec.tiers[k].verdict !== tiers[k].verdict).map((k) => `tier (${k}): ${rec.tiers[k].verdict} → ${tiers[k].verdict}`);
    if (moved.length) { for (const m of moved) console.error('  VERDICT MOVED ' + m); console.error('REFUSING: a recorded verdict moved; name the cause and re-run with --write --rebaseline.'); process.exit(1); }
  }
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)} — ${rows.length} rows in ${CP_OLD}–${CP_YOUNG} Ma; tier (a) ${tiers.a.verdict}`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/lod-stall-shapes.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const bad = [];
  (function walk(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) bad.push(`${p}: recorded ${b}, computed ${a}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '/' + k); return; }
    if (a !== b) bad.push(`${p}: recorded ${JSON.stringify(b)}, computed ${JSON.stringify(a)}`);
  })({ rows: art.rows, tiers: art.tiers, angularMomentum: art.angularMomentum, rule: art.rule }, { rows: rec.rows, tiers: rec.tiers, angularMomentum: rec.angularMomentum, rule: rec.rule }, '');
  if (bad.length) { for (const l of bad.slice(0, 20)) console.error('  DIVERGED ' + l); console.error(`FAIL — ${bad.length} value(s) diverged from the recording. Investigate; if this is a conscious re-measurement, --write --rebaseline with the cause named in the commit.`); process.exit(1); }
  console.log(`PASS — the recorded shape test is reproduced (tier (a) ${tiers.a.verdict}, Δχ² ${tiers.a.deltaChi2.toFixed(1)}).`);
}
