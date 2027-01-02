#!/usr/bin/env node
/**
 * THE RECORD ON THE PRECESSION-CONSTANT AXIS — every cyclostratigraphic section Zhou et al. 2024 compiled, read against the
 * model's composed precession constant of date, each row labelled by how its constant was obtained (holisticuniverse plan 85,
 * item 1).
 *
 *   node tools/verify/precambrian-k-record.js --write    (re)write data/precambrian-k-record.json
 *   node tools/verify/precambrian-k-record.js            reproduce the record (exit 1 on divergence)
 *   ESSRT_K_RECORD_PLANT=1 node tools/verify/precambrian-k-record.js   the fail-proof (see PLANT below)
 *
 * WHY. Falsification leg 1 is a statement about the PRECESSION CONSTANT of date; the house gates two Precambrian sections
 * that way and documents three, while every other section has been read on the DAY axis, where the conversion carries an
 * Earth–Moon history. Zhou et al. 2024's Supplementary Table S3 (public/input/zhou2024-table-s3.json, transcribed) puts the
 * whole record on the constant's axis through ONE calculator and labels each row: A — a robust TimeOptMCMC measurement of k;
 * B — "the classic method of calculation based on slope … k + s₃", a back-conversion of a published day or period; C — few or
 * a single chain, "considered to be accidental"; D — "CTest", significant periods in the spectrum. The bold cell of each row
 * (the transcription's `original`) is the quantity the source published; the other columns are the calculator's (Farhat et
 * al. 2022's history), so a B row's k is NOT a measured constant — it carries the cited history the model reads.
 *
 * THE RULE (plan 85 R85-1 … R85-3), written before the first run:
 *   every row — the model's composed constant at the row's age (`meanLunisolarPrecessionRateArcsecPerYrAtAge`), the deviation
 *               model/measured − 1 in per cent and, where the row has a σ, in the row's σ (all of Zhou's errors are 1σ);
 *   A rows    — leg-1 tests: inside the pre-registered 3σ cut or not; the ones the anchors hold are cross-checked (the same k,
 *               the same σ to the anchors' stated convention); the ones not held enter data/paleo-validation-anchors.json
 *               (R85-2, the anchors gate the test);
 *   B, C, D   — documented bands: read, labelled, NEVER a gate (the conversion carries the cited history);
 *   per method — the counts inside and outside 3σ, and the largest |σ| with its row.
 *
 * PLANT (ESSRT_K_RECORD_PLANT=1): every A row's k set onto the model's — every A residual must read 0 and the A count
 * inside 3σ must be the whole A set; the run exits 1 either way.
 *
 * Inputs: the transcription, the anchors (the cross-check), the constants embed, the cited history, the chain, the
 * composed-precession law, the model's source files.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const REBASELINE = process.argv.includes('--rebaseline');
const PLANT = process.env.ESSRT_K_RECORD_PLANT === '1';

const P = require('@essrt/physics');

const INPUT_FILE = 'public/input/zhou2024-table-s3.json';
const ANCHORS_FILE = 'data/paleo-validation-anchors.json';
const OUT = path.join(ROOT, 'data', 'precambrian-k-record.json');
const INPUT_FILES = [INPUT_FILE, ANCHORS_FILE, 'packages/physics/src/constants/generated.js', 'data/astrogeo22-earth-moon.json',
  'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/earth/precession-composed.cjs', ...modelSourceFiles()];

const S3 = JSON.parse(fs.readFileSync(path.join(ROOT, INPUT_FILE), 'utf8'));
const ANCHORS = JSON.parse(fs.readFileSync(path.join(ROOT, ANCHORS_FILE), 'utf8')).anchors.filter((r) => r.quantity === 'precArcsecPerYr');
const chain = P.createModel().deepTimeChain;
const CUT_SIGMA = 3;

const rows = S3.rows.map((r) => {
  const modelK = chain.meanLunisolarPrecessionRateArcsecPerYrAtAge(r.ageMa);
  const k = PLANT && r.method === 'A' ? modelK : r.kArcsecPerYr;
  const sigma = r.kSigmaArcsecPerYr;
  const anchor = ANCHORS.find((a) => a.ageMa === r.ageMa && Math.abs(a.observed - r.kArcsecPerYr) < 1e-9);
  const z = sigma === null ? null : (modelK - k) / sigma;
  return { record: r.record, ageMa: r.ageMa, method: r.method, original: r.original, source: r.source,
    kArcsecPerYr: k, kSigmaArcsecPerYr: sigma, modelKArcsecPerYr: modelK,
    deviationPct: 100 * (modelK / k - 1), deviationSigma: z, insideCut: z === null ? null : Math.abs(z) <= CUT_SIGMA,
    anchorId: anchor ? anchor.id : null, isTest: r.method === 'A' };
});

/** @param {string} m */
const summary = (m) => {
  const rs = rows.filter((r) => r.method === m && r.deviationSigma !== null);
  const worst = rs.reduce((a, b) => (Math.abs(b.deviationSigma) > Math.abs(a.deviationSigma) ? b : a), rs[0] || null);
  return { rows: rows.filter((r) => r.method === m).length, withSigma: rs.length, insideCut: rs.filter((r) => r.insideCut).length, outsideCut: rs.filter((r) => !r.insideCut).length,
    largestAbsSigma: worst ? Math.abs(worst.deviationSigma) : null, largestAbsSigmaRow: worst ? `${worst.record} ${worst.ageMa} Ma` : null,
    meanDeviationPct: rs.length ? rs.reduce((s, r) => s + r.deviationPct, 0) / rs.length : null };
};
const byMethod = Object.fromEntries(['A', 'B', 'C', 'D'].map((m) => [m, { label: S3._meta.methods[m], ...summary(m) }]));
const aHeld = rows.filter((r) => r.method === 'A' && r.anchorId), aNew = rows.filter((r) => r.method === 'A' && !r.anchorId);
const precambrianA = rows.filter((r) => r.method === 'A' && r.ageMa >= 541);

for (const r of rows) console.log(`${r.method} ${r.record.padEnd(20)} ${String(r.ageMa).padStart(6)} Ma  k ${String(r.kArcsecPerYr).padStart(6)} ± ${r.kSigmaArcsecPerYr ?? '—'}  model ${r.modelKArcsecPerYr.toFixed(2)}  ${r.deviationPct >= 0 ? '+' : ''}${r.deviationPct.toFixed(2)} %  ${r.deviationSigma === null ? '' : (r.deviationSigma >= 0 ? '+' : '') + r.deviationSigma.toFixed(1) + 'σ'}${r.anchorId ? '  [anchor ' + r.anchorId + ']' : ''}  (original: ${r.original})`);
for (const m of ['A', 'B', 'C', 'D']) { const s = byMethod[m]; console.log(`method ${m}: ${s.rows} rows, ${s.insideCut} inside ${CUT_SIGMA}σ, ${s.outsideCut} outside; largest |σ| ${s.largestAbsSigma === null ? '—' : s.largestAbsSigma.toFixed(1)} (${s.largestAbsSigmaRow})`); }
console.log(`A rows held by the anchors: ${aHeld.length}; A rows not held (R85-2 — enter the anchors): ${aNew.map((r) => `${r.record} ${r.ageMa}`).join(', ') || 'none'}`);

const art = {
  _description: 'The record on the precession-constant axis — GENERATED by tools/verify/precambrian-k-record.js --write (plan 85 item 1). Every section of Zhou et al. 2024\'s Table S3 against the model\'s composed precession constant of date, each row labelled by how its constant was obtained (A measured, B/C/D back-converted or thin): the deviation in per cent and in the row\'s 1σ, whether inside the pre-registered 3σ cut, the anchor that holds it; per method the counts. A rows are leg-1 tests (the anchors gate the ones held and the ones this record adds); the others are documented bands and enter no gate — their constants carry the cited history through the calculator.',
  rule: { cutSigma: CUT_SIGMA, sigmaConvention: 'all of Zhou et al. 2024\'s errors are 1σ (Table S3\'s footnote)', tests: 'method A only', bands: 'methods B, C, D — read, labelled, never a gate' },
  referee: S3._meta.citation, methods: S3._meta.methods,
  rows, byMethod,
  aRowsHeldByAnchors: aHeld.map((r) => r.anchorId), aRowsNotHeld: aNew.map((r) => ({ record: r.record, ageMa: r.ageMa })),
  precambrianA: { rows: precambrianA.length, insideCut: precambrianA.filter((r) => r.insideCut).length },
  inputs: buildInputsBlock('node tools/verify/precambrian-k-record.js --write', INPUT_FILES),
};

if (PLANT) {
  const bad = rows.filter((r) => r.method === 'A' && (Math.abs(r.deviationSigma) > 1e-12 || !r.insideCut));
  if (bad.length) { console.error(`FAIL — the plant (every A row onto the model) left ${bad.length} A row(s) off zero: the instrument is blind.`); process.exit(1); }
  console.error(`FAIL — the plant reads every A residual 0 and the A count inside ${CUT_SIGMA}σ = ${byMethod.A.insideCut} of ${byMethod.A.rows} — the instrument sees it.`); process.exit(1);
}

if (WRITE) {
  if (fs.existsSync(OUT) && !REBASELINE) {
    const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const moved = ['A', 'B', 'C', 'D'].filter((m) => rec.byMethod && rec.byMethod[m] && (rec.byMethod[m].insideCut !== byMethod[m].insideCut || rec.byMethod[m].outsideCut !== byMethod[m].outsideCut));
    if (moved.length) { for (const m of moved) console.error(`  COUNT MOVED method ${m}: ${rec.byMethod[m].insideCut}/${rec.byMethod[m].outsideCut} → ${byMethod[m].insideCut}/${byMethod[m].outsideCut}`); console.error('REFUSING: a recorded count moved; name the cause and re-run with --write --rebaseline.'); process.exit(1); }
  }
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)} — ${rows.length} rows; A ${byMethod.A.insideCut}/${byMethod.A.rows} inside ${CUT_SIGMA}σ`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/precambrian-k-record.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const bad = [];
  (function walk(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) bad.push(`${p}: recorded ${b}, computed ${a}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '/' + k); return; }
    if (a !== b) bad.push(`${p}: recorded ${JSON.stringify(b)}, computed ${JSON.stringify(a)}`);
  })({ rows: art.rows, byMethod: art.byMethod, precambrianA: art.precambrianA, aRowsHeldByAnchors: art.aRowsHeldByAnchors, aRowsNotHeld: art.aRowsNotHeld }, { rows: rec.rows, byMethod: rec.byMethod, precambrianA: rec.precambrianA, aRowsHeldByAnchors: rec.aRowsHeldByAnchors, aRowsNotHeld: rec.aRowsNotHeld }, '');
  if (bad.length) { for (const l of bad.slice(0, 20)) console.error('  DIVERGED ' + l); console.error(`FAIL — ${bad.length} value(s) diverged from the recording. Investigate; if this is a conscious re-measurement, --write --rebaseline with the cause named in the commit.`); process.exit(1); }
  console.log(`PASS — the recorded precession-constant record is reproduced (A ${byMethod.A.insideCut}/${byMethod.A.rows} inside ${CUT_SIGMA}σ).`);
}
