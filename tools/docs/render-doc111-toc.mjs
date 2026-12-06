#!/usr/bin/env node
/**
 * Doc 111's contents block — the §1.n trap titles and the §2/§3 headings, rendered FROM the
 * document's own headings so the list cannot drift from the sections (CLAUDE.md points at the
 * traps by §1.n; a reader of a 3,700-line record needs the map at the top).
 *
 *   node tools/docs/render-doc111-toc.mjs --check    exit 1 if the block is stale
 *   node tools/docs/render-doc111-toc.mjs --write    re-render the block
 *
 * Block markers follow render-calculation-map: <!-- generated:doc111-toc --> … <!-- /generated:doc111-toc -->
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DOC = join(ROOT, 'docs/111-measured-traps-and-gate-origins.md');
const ID = 'doc111-toc';

/** @param {string} doc */
function render(doc) {
  const lines = doc.split('\n');
  /** @type {string[]} */ const out = [];
  let inBlock = false;
  for (const line of lines) {
    if (line.startsWith(`<!-- generated:${ID} -->`)) { inBlock = true; continue; }
    if (line.startsWith(`<!-- /generated:${ID} -->`)) { inBlock = false; continue; }
    if (inBlock) continue;
    const h2 = line.match(/^## (\d)\. (.*)$/);
    if (h2) { out.push(`- **§${h2[1]} ${h2[2]}**`); continue; }
    const h3 = line.match(/^### (1\.\d+) (.*)$/);
    if (h3) out.push(`  - §${h3[1]} — ${h3[2]}`);
  }
  return out.join('\n');
}

const write = process.argv.includes('--write');
let doc = readFileSync(DOC, 'utf8');
const re = new RegExp(`(<!-- generated:${ID} -->)\\n?([\\s\\S]*?)\\n?(<!-- /generated:${ID} -->)`);
const mm = doc.match(re);
if (!mm) { console.error(`  MISSING block markers for ${ID} in docs/111`); process.exit(2); }
const fresh = render(doc);
const stale = mm[2] !== fresh;
if (write) {
  if (stale) { doc = doc.replace(re, () => `${mm[1]}\n${fresh}\n${mm[3]}`); writeFileSync(DOC, doc); }
  console.log(`render-doc111-toc: ${stale ? 'block re-rendered' : 'block already fresh'} (${fresh.split('\n').length} lines)`);
} else if (stale) {
  console.error('FAIL — stale contents block in docs/111. Regenerate: node tools/docs/render-doc111-toc.mjs --write');
  process.exit(1);
} else console.log(`PASS — docs/111 contents block fresh (${fresh.split('\n').length} lines)`);
