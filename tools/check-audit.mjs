/**
 * check-audit.mjs — the SHIPPED dependency set against the recorded allowlist.
 *
 * `npm audit --omit=dev` is the set the simulator serves (the bundled runtime
 * dependencies) and the published packages carry. An advisory of HIGH or
 * CRITICAL severity on that set fails unless `tools/audit-allowlist.json`
 * accepts it on record — package, advisory, WHY it does not apply here, and an
 * expiry. The allowlist is kept honest in both directions: an entry that has
 * expired fails, and an entry that matches no current advisory fails too
 * (remove it — the acceptance is no longer needed).
 *
 * What npm cannot see is RECORDED in the same file: `runtime_scripts` names
 * every script the simulator loads from a CDN at run time, its advisories and
 * the reason; the check prints them and fails on an expired one.
 *
 * Network-dependent (the registry's advisory database), so a CI step and not a
 * member of `npm run check`; a registry error is retried 3× (5, 10, 20 s) and
 * then fails — an audit that could not run is not a pass.
 *
 * FAIL-PROOF: ESSRT_AUDIT_PLANT=1 injects one phantom high advisory on a
 * shipped package — it is not on the allowlist, so the run must exit 1.
 */

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PLANT = process.env.ESSRT_AUDIT_PLANT === '1';
const LEVEL = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };
const FLOOR = LEVEL.high;
const TODAY = new Date().toISOString().slice(0, 10);

const allow = JSON.parse(readFileSync(join(ROOT, 'tools', 'audit-allowlist.json'), 'utf8'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function audit() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const r = spawnSync('npm', ['audit', '--omit=dev', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    let json = null;
    try { json = JSON.parse(r.stdout); } catch { /* fall through to the retry */ }
    if (json && json.vulnerabilities && !json.error) return json;
    const why = json?.error?.code || json?.error?.summary || (r.stderr || '').trim().split('\n').pop() || `exit ${r.status}`;
    console.log(`  audit attempt ${attempt} failed: ${why}`);
    if (attempt < 3) await sleep(5000 * 2 ** (attempt - 1));
  }
  return null;
}

const json = await audit();
if (!json) { console.log('FAIL — npm audit could not be read after 3 attempts (registry unavailable); an audit that did not run is not a pass.'); process.exit(1); }

/** One row per (package, advisory) on the shipped set. */
const rows = [];
for (const [pkg, v] of Object.entries(json.vulnerabilities)) {
  for (const via of v.via) {
    if (typeof via !== 'object') continue;             // a string is a transitive pointer to another package's advisory
    const id = (via.url || '').split('/').pop() || String(via.source);
    rows.push({ pkg, id, severity: via.severity, title: via.title, direct: !!v.isDirect, range: via.range });
  }
}
if (PLANT) rows.push({ pkg: 'three', id: 'GHSA-PLANT-0000-0000', severity: 'high', title: 'phantom advisory (ESSRT_AUDIT_PLANT)', direct: true, range: '*' });

const total = json.metadata?.dependencies?.total ?? '?';
console.log(`  DEPENDENCY AUDIT  (npm audit --omit=dev: ${total} packages in the shipped set; ${rows.length} advisory row(s))`);

let fail = 0;
const used = new Set();
for (const r of rows.sort((a, b) => LEVEL[b.severity] - LEVEL[a.severity])) {
  const entry = allow.advisories.find((a) => a.package === r.pkg && a.id === r.id);
  const tag = `${r.severity.padEnd(8)} ${r.pkg} ${r.id}${r.direct ? ' (direct)' : ''} — ${r.title} [${r.range}]`;
  if (LEVEL[r.severity] < FLOOR) { console.log(`  note   ${tag}`); continue; }
  if (!entry) { console.log(`  FAIL   ${tag}: not accepted on record`); fail++; continue; }
  used.add(entry);
  if (entry.expires < TODAY) { console.log(`  FAIL   ${tag}: the acceptance expired ${entry.expires}`); fail++; continue; }
  console.log(`  ok     ${tag}: accepted until ${entry.expires} — ${entry.reason.split('. ')[0]}.`);
}
for (const entry of allow.advisories) {
  if (!used.has(entry)) { console.log(`  FAIL   allowlist entry ${entry.package} ${entry.id} matches no current advisory — remove it`); fail++; }
}

for (const s of allow.runtime_scripts || []) {
  const expired = s.expires < TODAY;
  console.log(`  ${expired ? 'FAIL  ' : 'record'} runtime script ${s.script} — ${s.advisories.length} advisory(ies) recorded, ${expired ? `acceptance expired ${s.expires}` : `accepted until ${s.expires}`}`);
  if (expired) fail++;
}

if (fail) { console.log(`FAIL — ${fail} dependency-audit finding(s).`); process.exit(1); }
console.log(`PASS — every high/critical advisory on the shipped set is accepted on record${PLANT ? ' (PLANT set but nothing failed!)' : ''}.`);
process.exit(PLANT ? 1 : 0);
