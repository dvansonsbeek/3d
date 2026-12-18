#!/usr/bin/env node
/**
 * The build's reference copies — ONE home. Parcel bundles src/; the scene then fetches a NAMED
 * list of banked data/ files and the public/ inputs beside index.html (doc 111 §1.48: a file
 * missing from the list 404s in the scene, and the repository is only the fallback).
 *
 *   node tools/copy-refdata.mjs <distDir>
 *
 * copies the list to <distDir>/data/ and public/ whole to <distDir>/public (replaced). Called by
 * `npm run build` (dist), `copy:refdata:dev` (dist-dev, before the dev server starts — the
 * directory may not exist yet) and the dev-build smoke (dist-dev-smoke).
 */
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const REF_DATA = [
  'nbody-secular-series.json',
  'earth-osculating-wobble.json',
  'spin-axis-checkpoints.json',
  'lunar-cumulative-checkpoints.json',
  'obliquity-beat-table.json',
  // plan 70: the ice threshold forecast per scenario and its hindcast — the Climate Analysis forward tab's data
  'ice-threshold-fit.json',
  'ice-threshold-hindcast.json',
];

const dist = process.argv[2];
if (!dist) { console.error('usage: node tools/copy-refdata.mjs <distDir>'); process.exit(2); }
const out = resolve(ROOT, dist);
mkdirSync(join(out, 'data'), { recursive: true });
for (const f of REF_DATA) {
  const src = join(ROOT, 'data', f);
  if (!existsSync(src)) { console.error(`copy-refdata: data/${f} is absent — the build cannot ship it`); process.exit(1); }
  cpSync(src, join(out, 'data', f));
}
rmSync(join(out, 'public'), { recursive: true, force: true });
cpSync(join(ROOT, 'public'), join(out, 'public'), { recursive: true });
console.log(`copy-refdata: ${REF_DATA.length} data files and public/ → ${dist}/`);
