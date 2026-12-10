#!/usr/bin/env node
/**
 * THE REGENERATION CASCADE — one ordered list of what to run after an input moved.
 *
 *   npm run regen:cascade            print the stale set in regeneration order (dry run), PRICED: each node's
 *                                    measured runtime from its record and the serial total (plan 62 C)
 *   npm run regen:cascade -- --run   run it, stopping at the first failure; each node's runtime is written into its
 *                                    record's `inputs` block (outside every content fingerprint) and the run is
 *                                    logged under data/.cascade/
 *   npm run regen:cascade -- --all   every governed node, stale or not (with --run it regenerates them all in order)
 *   npm run regen:cascade -- --restamp   re-encode every stamp entry that VERIFIES today in the current fingerprint
 *                                    convention (bytes → tokens for a source, bytes or the v1 content for a JSON →
 *                                    the v2 content), regenerating nothing: an entry that verifies names the same
 *                                    file, so the new form of the same bytes is the right record; a stale entry is
 *                                    left as recorded and named. A declarer that hashes a restamped artifact by
 *                                    BYTES is stale after it (cheap Python nodes; they migrate at their write).
 *
 * Every governed artifact in data/ records its inputs (tools/lib/artifact-inputs.js);
 * the freshness gate (tools/verify/artifact-freshness.js) fails naming the ONE artifact
 * whose inputs moved. After an edit to public/input/astro-reference.json seven
 * artifacts go stale, and the downstream ones only surface one 17-minute check at a
 * time — because an artifact that is an INPUT of another will move it
 * when regenerated. This script reads the same inputs blocks, adds the generated
 * constants module as a node (tools/constants/generate.mjs embeds several artifacts
 * and emits files that other generators hash), propagates staleness along the
 * edges and prints the topological order. It computes nothing itself.
 *
 * Nodes:
 *   - every data/*.json and public/input/*.json with an `inputs.files` block (stale when a
 *     recorded hash moved; public/input/ holds the browser's climate coefficients, a FIT)
 *   - `constants:generate` (stale when `node tools/constants/generate.mjs` — the check
 *     mode — exits non-zero; its inputs are the data/ and public/input/ files the
 *     generator reads, parsed from the generator's own source so the list has one home)
 * Edges: B → A when a file B produces is among A's recorded inputs.
 *
 * Generators that need an external download (`--src <…>`) are listed, never run.
 * The fixtures, the doc values, the frontmatter stamp and the package values are
 * printed as the tail: they are re-recorded by a person who can say the change was
 * intended (packages/fixtures/README.md), never by this script.
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const { matchesRecorded, fingerprint } = require(join(ROOT, 'tools/lib/artifact-inputs.js'));

const args = process.argv.slice(2);
const RUN = args.includes('--run');

/** @param {string} rel */
function isGitIgnored(rel) {
  try { execFileSync('git', ['check-ignore', '-q', rel], { cwd: ROOT, stdio: 'ignore' }); return true; } catch { return false; }
}

// ── nodes ────────────────────────────────────────────────────────────────────
/** @typedef {{ id: string, cmd: string, produces: string[], inputs: string[], stale: string[], manual: boolean, windowMismatch?: string }} Node */
/** @type {Map<string, Node>} */
const nodes = new Map();
let constantsCheckSeconds = 0;

for (const dir of ['data', 'public/input']) for (const f of readdirSync(join(ROOT, dir)).filter((x) => x.endsWith('.json')).sort()) {
  const rel = `${dir}/${f}`;
  let j;
  try { j = JSON.parse(readFileSync(join(ROOT, rel), 'utf8')); } catch { continue; }
  if (!j || !j.inputs || !j.inputs.files) continue;
  const files = /** @type {Record<string, string>} */ (j.inputs.files);
  const stale = [];
  for (const [p, h] of Object.entries(files)) {
    if (!existsSync(join(ROOT, p))) { if (!isGitIgnored(p)) stale.push(`${p} (missing)`); continue; }
    if (!matchesRecorded(p, h)) stale.push(p);
  }
  const cmd = String(j.inputs.generator);
  // A record whose protocol names a window its generator string does not select (plan 62 F; doc 111 §1.64: a stamp
  // without its `--window 2` ran window 1 twice through a 14-h pass and never window 2). Planned with a warning in the
  // dry run; `--run` REFUSES to start such a node — the fix is the generator's stamp string, then its re-write.
  const windowIndex = j.protocol && Number.isInteger(j.protocol.window_index) ? j.protocol.window_index : null;
  const windowMismatch = windowIndex !== null && windowIndex > 1 && !new RegExp(`--window\\s+${windowIndex}(\\s|$)`).test(cmd)
    ? `its record is window ${windowIndex} but its generator string "${cmd}" selects no window — --run refuses this node until the generator stamps "--window ${windowIndex}"`
    : undefined;
  nodes.set(rel, { id: rel, cmd, produces: [rel], inputs: Object.keys(files), stale, manual: /<[^>]+>/.test(cmd), windowMismatch });
}

// The generated constants module, as TWO nodes of one command: the embedded
// N-body artifacts — chain-artifact.js, deep-modes-artifact.cjs, the sidereal and
// Sun-completion artifacts — are read by generators downstream of them, and the
// constants embed proper comes last (two stages of one generator; the former
// offset generator that sat between them left at plan 21). Inputs are parsed from
// the generator's own source so the list has one home; outputs from its OUT_*
// paths. Both nodes are stale when the check mode fails.
{
  const genRel = 'tools/constants/generate.mjs';
  const src = readFileSync(join(ROOT, genRel), 'utf8');
  const dataInputs = new Set();
  for (const m of src.matchAll(/dir: 'data', file: '([^']+\.json)'/g)) dataInputs.add(`data/${m[1]}`);
  for (const m of src.matchAll(/'data\/([\w.-]+\.json)'/g)) dataInputs.add(`data/${m[1]}`);
  for (const m of src.matchAll(/readData\('([\w.-]+\.json)'\)/g)) dataInputs.add(`data/${m[1]}`);
  const inputInputs = readdirSync(join(ROOT, 'public/input')).filter((x) => x.endsWith('.json')).map((f) => `public/input/${f}`);
  const outs = [...src.matchAll(/const OUT_(\w+) = join\(ROOT, '(packages\/physics\/src\/[^']+)'\)/g)].map((m) => ({ name: m[1], path: m[2] }));
  const isArtifactOut = (/** @type {string} */ n) => /CHAIN|DEEP_MODES|SIDEREAL|SUN_COMPLETION/.test(n);
  const nbody = [...dataInputs].filter((p) => /nbody-/.test(p));
  const tCheck = Date.now();
  const check = spawnSync('node', [genRel], { cwd: ROOT, encoding: 'utf8' });
  constantsCheckSeconds = (Date.now() - tCheck) / 1000;   // the generator's own price: its check mode just ran
  const stale = check.status === 0 ? [] : [`generated module ≠ its sources (node ${genRel} exits ${check.status})`];
  nodes.set('constants:generate (artifacts)', {
    id: 'constants:generate (artifacts)', cmd: 'npm run constants:generate', manual: false, stale,
    produces: outs.filter((o) => isArtifactOut(o.name)).map((o) => o.path), inputs: [genRel, ...nbody],
  });
  nodes.set('constants:generate (constants)', {
    id: 'constants:generate (constants)', cmd: 'npm run constants:generate', manual: false, stale,
    produces: outs.filter((o) => !isArtifactOut(o.name)).map((o) => o.path),
    inputs: [genRel, ...dataInputs, ...inputInputs, ...outs.filter((o) => isArtifactOut(o.name)).map((o) => o.path)],
  });
}

// ── edges: producer → consumer ───────────────────────────────────────────────
const producerOf = new Map();
for (const n of nodes.values()) for (const p of n.produces) producerOf.set(p, n.id);
/** @type {Map<string, Set<string>>} */
const downstream = new Map([...nodes.keys()].map((k) => [k, new Set()]));
for (const n of nodes.values()) for (const p of n.inputs) { const src = producerOf.get(p); if (src && src !== n.id) downstream.get(src).add(n.id); }

// ── --restamp: every verified stamp entry re-encoded in the current convention; nothing regenerated ──────────────
if (args.includes('--restamp')) {
  let files = 0, entries = 0, staleLeft = 0;
  for (const n of nodes.values()) {
    const rel = n.produces[0];
    if (!rel || !rel.endsWith('.json') || n.cmd === 'npm run constants:generate') continue;
    const before = readFileSync(join(ROOT, rel), 'utf8');
    let text = before;
    const files_ = JSON.parse(before).inputs.files;
    for (const [p, h] of Object.entries(files_)) {
      if (!existsSync(join(ROOT, p))) continue;                                   // a gitignored input: nothing to re-encode
      if (!matchesRecorded(p, h)) { staleLeft++; console.log(`  stale, left as recorded: ${rel} ← ${p}`); continue; }
      const now = fingerprint(p);
      if (now === h) continue;
      // the entry as the generator wrote it: indented (`"p": "h"`) or compact (`"p":"h"`, the banks' single-line records)
      const sep = [': ', ':'].find((s) => text.includes(`${JSON.stringify(p)}${s}${JSON.stringify(h)}`));
      if (sep === undefined) { console.log(`  ⚠ ${rel}: the entry for ${p} is not written as "${p}": "${h}" — left as recorded`); continue; }
      text = text.replace(`${JSON.stringify(p)}${sep}${JSON.stringify(h)}`, `${JSON.stringify(p)}${sep}${JSON.stringify(now)}`);
      entries++;
    }
    if (text !== before) { writeFileSync(join(ROOT, rel), text); files++; console.log(`  restamped ${rel}`); }
  }
  console.log(`\nregen-cascade --restamp: ${entries} entr${entries === 1 ? 'y' : 'ies'} re-encoded in ${files} artifact(s); ${staleLeft} stale entr${staleLeft === 1 ? 'y' : 'ies'} left as recorded.`
    + '\nA declarer that hashes a restamped artifact by BYTES is stale now — run the dry run; those are the cheap Python nodes, and they migrate to the content convention at their write.');
  process.exit(0);
}

// ── the price: each node's measured runtime, from its own record ─────────────
/** A record's OWN measure of its last run, where its generator writes one: the top-level or `meta` `runtime_sec`, or
 *  the banks' `meta.generatedAtWalkSeconds` — the record-only keys the content fingerprint leaves out. */
function ownRuntimeSeconds(j) {
  for (const v of [j?.runtime_sec, j?.meta?.runtime_sec, j?.metadata?.runtime_sec, j?.meta?.generatedAtWalkSeconds, j?.generatedAtWalkSeconds]) if (typeof v === 'number') return v;
  return null;
}
/** Seconds the node's last run took: the record's own measure where its generator writes one, else `inputs.runtime_sec`
 *  written by this runner after a run — or null where no run has been recorded yet. The constants nodes' price is their
 *  check mode's duration, measured above. */
function priceSeconds(n) {
  if (n.cmd === 'npm run constants:generate') return constantsCheckSeconds;
  const rel = n.produces[0];
  if (!rel || !rel.endsWith('.json')) return null;
  try {
    const j = JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
    const own = ownRuntimeSeconds(j);
    if (own !== null) return own;
    const s = j.inputs?.runtime_sec;
    return typeof s === 'number' ? s : null;
  } catch { return null; }
}
const fmtPrice = (s) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : s >= 60 ? `${(s / 60).toFixed(0)} min` : `${s.toFixed(0)} s`);

/** Writes the measured runtime into each produced artifact's `inputs` block — outside every content fingerprint, so
 *  no content-hashing declarer moves — without re-serialising the file: the number goes on its own line right after
 *  `"generator"`, or replaces the one already there. A byte-hashing declarer (a Python-stamped node) reads the
 *  artifact stale after this, as it does after any stamp write; it migrates to the content convention at its write. */
function recordRuntime(n, seconds) {
  for (const rel of n.produces) {
    if (!rel.endsWith('.json') || !existsSync(join(ROOT, rel))) continue;
    const text = readFileSync(join(ROOT, rel), 'utf8');
    try { if (ownRuntimeSeconds(JSON.parse(text)) !== null) continue; } catch { continue; }   // the generator records its own run: ONE home
    // the block as the generator wrote it: indented (the line after `"generator"`) or compact (right after it)
    const indented = text.match(/"inputs":\s*\{\r?\n(\s*)"generator":\s*"(?:[^"\\]|\\.)*",\r?\n/);
    const compact = indented ? null : text.match(/"inputs":\{"generator":"(?:[^"\\]|\\.)*",/);
    const m = indented || compact;
    if (!m || m.index === undefined) { console.log(`  (runtime not recorded: ${rel} has no "inputs" block with "generator" first)`); continue; }
    const at = m.index + m[0].length;
    const head = text.slice(0, at), tail = text.slice(at);
    const line = indented ? `${indented[1]}"runtime_sec": ${seconds},\n` : `"runtime_sec":${seconds},`;
    const existing = tail.match(indented ? new RegExp(`^${indented[1]}"runtime_sec":\\s*[0-9.eE+-]+,\\r?\\n`) : /^"runtime_sec":[0-9.eE+-]+,/);
    writeFileSync(join(ROOT, rel), `${head}${line}${existing ? tail.slice(existing[0].length) : tail}`);
  }
}

// ── propagate: a stale node moves everything downstream when it regenerates ──
/** @type {Map<string, string[]>} */
const reason = new Map();
// --all: every governed node regenerates whether stale or not — the stamp migration (tools/lib/artifact-inputs.js:
// a record written before the token convention stays valid, so nothing is stale, and only a regeneration rewrites it)
// The importers of CITED data (tools/pipeline/import-*) are left out of --all: a re-import is a decision about
// the input, never a regeneration (their stamps are data-file byte hashes, which the token convention leaves as they are).
const ALL = args.includes('--all');
const isImporter = (/** @type {Node} */ n) => /tools\/pipeline\/import-/.test(n.cmd);
for (const n of nodes.values()) if (n.stale.length || (ALL && !n.manual && !isImporter(n))) reason.set(n.id, n.stale.length ? n.stale : ['--all: every governed node regenerates (a stamp migration, nothing stale)']);
// A MANUAL node (a FIT, a downloaded source) is never planned by propagation: its regeneration is a decision the
// cascade does not take, and the ΔT fit's edge back to the constants closes a cycle through its own stamp (climate
// coefficients → fit → constants → N-body series → engine lines → climate coefficients; doc 111 §1.53). A manual
// node stale on its OWN inputs is still listed; every manual node is re-checked after the run (below).
const queue = [...reason.keys()];
while (queue.length) {
  const id = /** @type {string} */ (queue.shift());
  for (const d of downstream.get(id)) {
    if (reason.has(d) || /** @type {Node} */ (nodes.get(d)).manual) continue;
    reason.set(d, [`${id} regenerates (an input)`]);
    queue.push(d);
  }
}

// ── order: Kahn over the induced subgraph ────────────────────────────────────
const inSet = new Set(reason.keys());
const indeg = new Map([...inSet].map((k) => [k, 0]));
for (const id of inSet) for (const d of downstream.get(id)) if (inSet.has(d)) indeg.set(d, (indeg.get(d) ?? 0) + 1);
const ready = [...inSet].filter((k) => indeg.get(k) === 0).sort();
const order = [];
// The governed graph carries real LOOPS since the series declared the model its verdict runs on (the constants
// embed the series; the series' verdict reads the generated constants and the climate coefficients, whose lines
// come from the series' frequencies — doc 111 §1.53): weak fixed points that converge in one pass (the values a
// loop feeds back do not move the values that feed it). Kahn stalls on them; the cycle is BROKEN deterministically
// at the remaining node with the fewest unresolved producers, a node stale on its OWN inputs preferred (it runs
// regardless), the broken edges reported, and every planned node is re-read after the run — a node still stale
// then is the loop's back edge changing content, and the run is repeated.
/** @type {string[]} */
const cycleBreaks = [];
const emitted = new Set();
while (emitted.size < inSet.size) {
  if (!ready.length) {
    const waiting = [...inSet].filter((k) => !emitted.has(k));
    const selfStale = (/** @type {string} */ k) => (/** @type {Node} */ (nodes.get(k))).stale.length > 0;
    waiting.sort((a, b) => (Number(selfStale(b)) - Number(selfStale(a))) || ((indeg.get(a) ?? 0) - (indeg.get(b) ?? 0)) || a.localeCompare(b));
    const pick = /** @type {string} */ (waiting[0]);
    const from = (/** @type {Node} */ (nodes.get(pick))).inputs.map((p) => producerOf.get(p)).filter((s) => s && s !== pick && inSet.has(s) && !emitted.has(s));
    cycleBreaks.push(`${pick}  ←  ${[...new Set(from)].join(', ')}`);
    indeg.set(pick, 0);
    ready.push(pick);
  }
  const id = /** @type {string} */ (ready.shift());
  if (emitted.has(id)) continue;
  emitted.add(id);
  order.push(id);
  for (const d of [...downstream.get(id)].sort()) if (inSet.has(d) && !emitted.has(d)) { indeg.set(d, (indeg.get(d) ?? 0) - 1); if (indeg.get(d) <= 0) { ready.push(d); ready.sort(); } }
}

// ── report ───────────────────────────────────────────────────────────────────
console.log(`regen-cascade — ${nodes.size} governed nodes, ${order.length} to regenerate${RUN ? ' (running)' : ' (dry run; add --run)'}`);
if (!order.length) { console.log('  nothing is stale.'); process.exit(0); }
if (cycleBreaks.length) {
  console.log(`\n  the graph has ${cycleBreaks.length} loop(s), broken for this pass at (every node is re-read after the run):`);
  for (const b of cycleBreaks) console.log(`    ${b}`);
}
let priced = 0, unpriced = 0, totalSeconds = 0;
/** @type {[number, string][]} */
const costliest = [];
const pricedCmds = new Set();
order.forEach((id, i) => {
  const n = /** @type {Node} */ (nodes.get(id));
  let priceNote = '';
  if (!n.manual && !pricedCmds.has(n.cmd)) {
    pricedCmds.add(n.cmd);
    const p = priceSeconds(n);
    if (p === null) { unpriced++; priceNote = '   (unpriced — no run recorded yet)'; } else { priced++; totalSeconds += p; costliest.push([p, n.cmd]); priceNote = `   last run ≈ ${fmtPrice(p)}`; }
  }
  console.log(`\n${String(i + 1).padStart(2)}. ${n.cmd}${n.manual ? '   [MANUAL — run by hand: a downloaded source, or a FIT whose re-close is a decision]' : priceNote}`);
  if (n.windowMismatch) console.log(`      ⚠ ${n.windowMismatch}`);
  for (const r of /** @type {string[]} */ (reason.get(id)).slice(0, 6)) console.log(`      ← ${r}`);
  const more = /** @type {string[]} */ (reason.get(id)).length - 6;
  if (more > 0) console.log(`      ← … ${more} more`);
});
const shortCmd = (/** @type {string} */ c) => c.replace(/^node tools\/(verify|explore|pipeline|fit)\//, '').replace(/^npm run /, '').replace(/ --write.*$/, '');
console.log(`\n  price: ≈ ${fmtPrice(totalSeconds)} serial over ${priced} priced node(s)${unpriced ? `, ${unpriced} unpriced (no run recorded yet — a node is priced after its first run under this cascade)` : ''}`
  + (costliest.length ? `\n  the costliest: ${costliest.sort((a, b) => b[0] - a[0]).slice(0, 3).map(([p, c]) => `${shortCmd(c)} ${fmtPrice(p)}`).join(' · ')}` : '')
  + '\n  (each price is the node\'s LAST recorded run — a cache-reusing generator\'s last run may have been cheap, a cold one is hours; a ceiling:'
  + '\n   a node planned only because an input regenerates is skipped at its turn when that input came back with identical content)');
console.log(`\nthen (by hand — each is a judgement, not a regeneration):
  npm run test:fixtures          re-record ONLY if the change was intended, and say so in the commit
  npm run values:package:write   FIRST of the writers: doc 99's genesis block reads the PACKAGED registry (written
                                 after it, the block is stale — measured 2026-11-06); then the version note and the publish (owner)
  npm run docs:values:write && npm run docs:tables:write && npm run docs:calcmap:write && npm run docs:doc99:write && npm run docs:doc92:write && node tools/docs/render-doc112-tables.mjs --write && node tools/docs/stamp-frontmatter.mjs --write
                                 (docs:tables:write is the Python doc 92 table writer; docs 110/99/112 and doc 92's Node blocks have their own — the docs:tables CHECK covers all of them)
  node tools/types/emit-physics-types.mjs --write   after a fit re-close: the coefficients' declaration embeds them
  npm run fit:6a2 && npm run check:csv-smoke   if the engine's frame of date moved`);

if (!RUN) process.exit(0);

/** Is the node stale NOW, at its turn? The plan is the transitive closure of the stale set, but an upstream that
 *  regenerated with identical content leaves this node's record verifying (the content fingerprint of a stamped JSON
 *  artifact, the token fingerprint of a source — tools/lib/artifact-inputs.js), so a node planned only because an
 *  input "regenerates" is re-read before it runs and skipped when every recorded input still matches. A node that was
 *  stale at planning, or any node under --all, runs regardless. The constants nodes re-run the generator's check mode.
 *  @param {Node} n */
function staleNow(n) {
  if (n.cmd === 'npm run constants:generate') return spawnSync('node', ['tools/constants/generate.mjs'], { cwd: ROOT, encoding: 'utf8' }).status !== 0;
  const rel = n.produces[0];
  if (!rel || !rel.endsWith('.json')) return true;
  let j;
  try { j = JSON.parse(readFileSync(join(ROOT, rel), 'utf8')); } catch { return true; }
  const files = j && j.inputs && j.inputs.files;
  if (!files) return true;
  for (const [p, h] of Object.entries(files)) {
    if (!existsSync(join(ROOT, p))) { if (!isGitIgnored(p)) return true; continue; }
    if (!matchesRecorded(p, h)) return true;
  }
  return false;
}

let prevCmd = '';
for (const id of order) {
  const n = /** @type {Node} */ (nodes.get(id));
  if (n.manual) { console.log(`\n▶ SKIP (manual): ${n.cmd}`); continue; }
  if (n.cmd === prevCmd) continue;   // the two constants nodes adjacent: one run suffices
  if (!ALL && !n.stale.length && !staleNow(n)) { console.log(`\n▶ FRESH at its turn (every recorded input still verifies — its upstream regenerated identical content): ${n.cmd}`); continue; }
  prevCmd = n.cmd;
  if (n.windowMismatch) { console.error(`\nregen-cascade: REFUSING ${n.id} — ${n.windowMismatch}`); process.exit(1); }
  console.log(`\n▶ ${n.cmd}`);
  const t0 = Date.now();
  const r = spawnSync(n.cmd, { cwd: ROOT, stdio: 'inherit', shell: true });
  const seconds = Math.round((Date.now() - t0) / 1000);
  console.log(`  ${r.status === 0 ? 'done' : 'FAILED'} in ${seconds} s`);
  mkdirSync(join(ROOT, 'data/.cascade'), { recursive: true });
  appendFileSync(join(ROOT, 'data/.cascade/runs.log'), `${new Date().toISOString()}\t${r.status === 0 ? 'done' : `FAILED (exit ${r.status})`}\t${seconds}\t${n.cmd}\n`);
  if (r.status !== 0) { console.error(`regen-cascade: stopped at "${n.cmd}" (exit ${r.status}).`); process.exit(1); }
  recordRuntime(n, seconds);
}
// Every node re-read on the regenerated tree. A MANUAL node whose declared input moved in CONTENT during this cascade
// is a re-close to decide (then `npm run regen:cascade -- --run` again); a stamp-only move leaves its record
// verifying. A planned node still stale is a loop's back edge that changed content: run the cascade again.
let again = 0;
for (const n of nodes.values()) {
  if (n.manual) { if (staleNow(n)) console.log(`\n⚠ BY HAND — stale after this cascade: ${n.id}\n    ${n.cmd}`); continue; }
  if (inSet.has(n.id) && staleNow(n)) { again++; console.log(`\n⚠ STILL STALE after this pass (a loop's back edge moved its content): ${n.id}`); }
}
if (again) console.log(`\nregen-cascade: ${again} node(s) still stale — run \`npm run regen:cascade -- --run\` again.`);
console.log('\nregen-cascade: every stale node regenerated. Run `npm run check:artifacts`, then the hand steps above.');
