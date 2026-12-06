#!/usr/bin/env node
/**
 * Doc 103's generated tables — the 26-event solar-eclipse alignment audit (audit26), rendered from the
 * governed artifact data/eclipse-audit-summary.json (written by tools/verify/eclipse-audit.js --write) so
 * the doc cannot quote a per-event gap or a verdict count the audit did not produce (CLAUDE.md §1.21,
 * §1.54; plan 53: the typed list had every per-event number and both verdict counts wrong).
 *
 *   node tools/docs/render-doc103-tables.mjs --check    exit 1 if a block is stale
 *   node tools/docs/render-doc103-tables.mjs --write    re-render the blocks
 *
 * Block markers follow render-calculation-map: <!-- generated:<id> --> … <!-- /generated:<id> -->
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DOC = join(ROOT, 'docs/103-babylon-eclipse-bce135.md');
const AUDIT = JSON.parse(readFileSync(join(ROOT, 'data/eclipse-audit-summary.json'), 'utf8')).audit26;

const VERDICT = {
  confirmed: ['✓ confirmed', 'UT and geography match within 300 km at the model\'s own UT'],
  offPeak: ['↻ off-peak observer', 'Site on the path; the observer was not at greatest moment'],
  regional: ['↶ regional match', 'Umbra in the same region as the site (300–1000 km)'],
  dtRegional: ['◇ ΔT-signal', 'The model disagrees with the documented UT'],
  geographic: ['⚠ geographic offset', 'Umbra centerline > 1000 km from the site at every scanned moment (an umbra-distance gate, not visibility — the penumbra can still cover the site)'],
};

function blockVerdicts() {
  const rows = ['| Verdict | Count | Meaning |', '|---|---:|---|'];
  for (const [key, [label, meaning]] of Object.entries(VERDICT)) rows.push(`| ${label} | ${AUDIT[key]} | ${meaning} |`);
  rows.push(`| total | ${AUDIT.presets.length} | the audit's events |`);
  return rows.join('\n');
}

function blockEvents() {
  const rows = ['| Event | Site | Verdict | Best gap (km) | ΔUT at best gap |', '|:---|:---|:---|---:|:---|'];
  for (const p of AUDIT.presets) {
    const v = VERDICT[p.verdict] ? VERDICT[p.verdict][0] : p.verdict;
    rows.push(`| ${p.label} | ${p.site} | ${v} | ${Number.isFinite(p.bestGapKm) ? Math.round(p.bestGapKm).toLocaleString('en-US') : '—'} | ${p.bestDeltaUT ?? '—'} |`);
  }
  return rows.join('\n');
}

const BLOCKS = { 'doc103-audit26-verdicts': blockVerdicts, 'doc103-audit26-events': blockEvents };

const write = process.argv.includes('--write');
let doc = readFileSync(DOC, 'utf8');
let stale = 0;
for (const [id, fn] of Object.entries(BLOCKS)) {
  const re = new RegExp(`(<!-- generated:${id} -->)\\n?([\\s\\S]*?)\\n?(<!-- /generated:${id} -->)`);
  const mm = doc.match(re);
  if (!mm) { console.error(`  MISSING block markers for ${id} in docs/103`); process.exit(2); }
  const fresh = fn();
  if (mm[2] !== fresh) { stale++; if (write) doc = doc.replace(re, () => `${mm[1]}\n${fresh}\n${mm[3]}`); else console.error(`  STALE block ${id}`); }
}
if (write) { writeFileSync(DOC, doc); console.log(`render-doc103-tables: ${stale} block(s) re-rendered (${Object.keys(BLOCKS).length} total)`); }
else if (stale) { console.error(`FAIL — ${stale} stale generated block(s) in docs/103. Regenerate: node tools/docs/render-doc103-tables.mjs --write`); process.exit(1); }
else console.log(`PASS — docs/103 generated blocks fresh (${Object.keys(BLOCKS).length})`);
