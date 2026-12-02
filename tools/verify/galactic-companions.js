#!/usr/bin/env node
/**
 * galactic-companions — the Galaxy's companions input (plan 52; doc 111 §1.62). A GATE: fails or passes.
 *
 * Reads public/input/galactic-companions.json, written by tools/pipeline/import-galactic-companions.js
 * from the Local Volume Database (Pace 2025, release v1.1.3, CC0), and checks:
 *   1. the record names its source and tag, and its three pinned files carry a sha256 each; where the
 *      gitignored cache (data/.cache/galaxies/) holds the files their hashes ≡ the record's (SKIP with
 *      a note where absent — CI);
 *   2. the shape — every row finite, kind ∈ {dwarf, globular}, 0 ≤ l < 360, |b| ≤ 90, 1 kpc ≤ d ≤ 1 Mpc,
 *      r_h null or positive, the keys unique and sorted, the recorded counts ≡ the rows, the two
 *      Clouds present (the scene skips them by key: plan 51 draws them as planes);
 *   3. every row's (l, b) recomputed from its RA/Dec by the CLASSICAL IAU rotation (α_NGP 192.85948°,
 *      δ_NGP 27.12825°, l_NCP 122.93192° — a second route, independent of the triad the importer
 *      used) within the file's rounding; the distance ≡ 10^(μ/5 + 1) and r_h ≡ d·tan(r_h′);
 *   4. three literature anchors by value — the Sagittarius dwarf (l 5.6°, b −14.2°, 26 kpc), Fornax
 *      (237.1°, −65.7°, 143 kpc), ω Centauri (309.10°, +14.97°, 5.4 kpc) — the content, not only the shape.
 * Fail-proven via ESSRT_COMPANIONS_PLANT=1 (one row's longitude shifted 0.01° before the recompute).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..', '..');
const PLANT = process.env.ESSRT_COMPANIONS_PLANT === '1';
/** @type {string[]} */
const failures = [];
const fail = (/** @type {string} */ m) => failures.push(m);
const notes = [];
const deg = Math.PI / 180;

const FILE = 'public/input/galactic-companions.json';
const cat = JSON.parse(fs.readFileSync(path.join(ROOT, FILE), 'utf8'));
const M = cat._meta, rows = cat.objects;

// 1. the source record and the pinned files
if (!M || M.source?.name !== 'Local Volume Database' || M.source?.tag !== 'v1.1.3' || M.source?.licence !== 'CC0 1.0') fail(`${FILE}: _meta.source is not the Local Volume Database v1.1.3 under CC0 1.0`);
const files = M?.source?.files || {};
for (const name of ['dwarf_mw.csv', 'gc_harris.csv', 'gc_mw_new.csv']) {
  const f = files[name];
  if (!f || !/^[0-9a-f]{64}$/.test(f.sha256 || '')) { fail(`${FILE}: file ${name} without a sha256`); continue; }
  const cached = path.join(ROOT, 'data', '.cache', 'galaxies', `lvdb-${M.source.tag}-${name}`);
  if (!fs.existsSync(cached)) { notes.push(`SKIP hash of ${name}: the cache is absent (data/.cache/galaxies/)`); continue; }
  const h = crypto.createHash('sha256').update(fs.readFileSync(cached)).digest('hex');
  if (h !== f.sha256) fail(`${name}: the cached file's sha256 ${h} ≠ the record's ${f.sha256}`);
}

// 2. the shape
if (!Array.isArray(rows) || rows.length < 200) fail(`${FILE}: ${rows?.length} rows — the database holds ~70 dwarfs and ~200 clusters`);
const seen = new Set();
let nDwarf = 0, nGlob = 0;
rows.forEach((r, i) => {
  if (seen.has(r.key)) fail(`${r.key}: key twice`);
  seen.add(r.key);
  if (i > 0 && !(rows[i - 1].key < r.key)) fail(`${r.key}: the rows are not sorted by key (${rows[i - 1].key} before it)`);
  if (r.kind === 'dwarf') nDwarf++; else if (r.kind === 'globular') nGlob++; else fail(`${r.key}: kind ${r.kind}`);
  for (const c of ['raDeg', 'decDeg', 'lDeg', 'bDeg', 'distanceModulus', 'distanceKpc']) if (!Number.isFinite(r[c])) fail(`${r.key}: ${c} = ${r[c]}`);
  if (!(r.lDeg >= 0 && r.lDeg < 360)) fail(`${r.key}: l ${r.lDeg} outside [0, 360)`);
  if (!(Math.abs(r.bDeg) <= 90)) fail(`${r.key}: b ${r.bDeg}`);
  if (!(r.distanceKpc >= 1 && r.distanceKpc <= 1000)) fail(`${r.key}: d ${r.distanceKpc} kpc outside 1 kpc … 1 Mpc`);
  if (r.rhalfPc !== null && !(r.rhalfPc > 0)) fail(`${r.key}: r_h ${r.rhalfPc} pc`);
});
const C = M?.counts || {};
if (C.dwarf !== nDwarf || C.globular !== nGlob || C.total !== rows.length) fail(`${FILE}: recorded counts ${JSON.stringify(C)} ≠ the rows (${nDwarf} dwarfs, ${nGlob} clusters, ${rows.length})`);
for (const k of ['lmc', 'smc']) if (!seen.has(k)) fail(`${FILE}: ${k} missing — the scene skips it by key because plan 51 draws it as a plane`);

// 3. the second route: the classical IAU rotation (Reid & Brunthaler 2004's J2000 constants)
const A_NGP = 192.85948 * deg, D_NGP = 27.12825 * deg, L_NCP = 122.93192 * deg;
function classical(raDeg, decDeg) {
  const a = raDeg * deg, d = decDeg * deg;
  const sb = Math.sin(d) * Math.sin(D_NGP) + Math.cos(d) * Math.cos(D_NGP) * Math.cos(a - A_NGP);
  const b = Math.asin(Math.max(-1, Math.min(1, sb)));
  let l = L_NCP - Math.atan2(Math.cos(d) * Math.sin(a - A_NGP), Math.sin(d) * Math.cos(D_NGP) - Math.cos(d) * Math.sin(D_NGP) * Math.cos(a - A_NGP));
  l = ((l / deg) % 360 + 360) % 360;
  return { lDeg: l, bDeg: b / deg };
}
let worstDeg = 0, worstKey = '';
rows.forEach((r, i) => {
  const c = classical(r.raDeg, r.decDeg);
  const lFile = r.lDeg + (PLANT && i === 0 ? 0.01 : 0);
  const dl = Math.abs(((lFile - c.lDeg + 540) % 360) - 180) * Math.cos(r.bDeg * deg), db = Math.abs(r.bDeg - c.bDeg);
  const sep = Math.hypot(dl, db);
  if (sep > worstDeg) { worstDeg = sep; worstKey = r.key; }
  if (sep > 2e-4) fail(`${r.key}: (l, b) ${r.lDeg}, ${r.bDeg} is ${(sep * 3600).toFixed(2)}″ from the classical rotation's ${c.lDeg.toFixed(5)}, ${c.bDeg.toFixed(5)}`);
  const dPc = Math.pow(10, r.distanceModulus / 5 + 1);
  if (Math.abs(dPc / 1000 - r.distanceKpc) > 6e-5 * Math.max(1, r.distanceKpc)) fail(`${r.key}: d ${r.distanceKpc} kpc ≠ 10^(μ/5 + 1) = ${(dPc / 1000).toFixed(4)}`);
  if (r.rhalfPc !== null && Math.abs(dPc * Math.tan(r.rhalfArcmin / 60 * deg) - r.rhalfPc) > 0.01 + 1e-6 * r.rhalfPc) fail(`${r.key}: r_h ${r.rhalfPc} pc ≠ d·tan(${r.rhalfArcmin}′)`);
});

// 4. three anchors by value (McConnachie 2012 / Harris 2010's canonical places and distances)
const ANCHORS = [
  { key: 'sagittarius_1', lDeg: 5.6, bDeg: -14.2, distanceKpc: 26, tolDeg: 0.3, tolKpc: 2 },   // a disrupted dwarf of 2.6-kpc half-light radius: the database's centre sits 0.19° from McConnachie's
  { key: 'fornax_1', lDeg: 237.1, bDeg: -65.7, distanceKpc: 143, tolDeg: 0.15, tolKpc: 8 },
  { key: 'ngc_5139', lDeg: 309.10, bDeg: 14.97, distanceKpc: 5.4, tolDeg: 0.05, tolKpc: 0.3 },
];
for (const a of ANCHORS) {
  const r = rows.find((x) => x.key === a.key);
  if (!r) { fail(`${a.key}: missing`); continue; }
  const sep = Math.hypot((r.lDeg - a.lDeg) * Math.cos(a.bDeg * deg), r.bDeg - a.bDeg);
  if (sep > a.tolDeg) fail(`${a.key}: (l, b) ${r.lDeg}, ${r.bDeg} is ${sep.toFixed(3)}° from the literature's ${a.lDeg}, ${a.bDeg}`);
  if (Math.abs(r.distanceKpc - a.distanceKpc) > a.tolKpc) fail(`${a.key}: d ${r.distanceKpc} kpc against the literature's ${a.distanceKpc} ± ${a.tolKpc}`);
}

for (const n of notes) console.log(`  ${n}`);
if (failures.length) {
  console.error(`FAIL galactic-companions: ${failures.length} finding(s)`);
  for (const f of failures.slice(0, 20)) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`PASS galactic-companions: ${nDwarf} dwarf galaxies + ${nGlob} globular clusters (LVDB ${M.source.tag}); every (l, b) within ${(worstDeg * 3600).toFixed(2)}″ of the classical rotation (worst ${worstKey}); the three anchors by value; ${notes.length ? notes.length + ' hash check(s) skipped (no cache)' : 'the three source hashes ≡ the cache'}`);
