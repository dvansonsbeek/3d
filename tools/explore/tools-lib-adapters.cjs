#!/usr/bin/env node
/**
 * TOOLS/LIB → ADAPTERS — plan 74's instrument (print-only; never a gate).
 *
 *   node tools/explore/tools-lib-adapters.cjs            the tables
 *   node tools/explore/tools-lib-adapters.cjs --exports  every export's verdict with the lines it rests on
 *   node tools/explore/tools-lib-adapters.cjs --trig     every trig site of scene-graph.js with its function
 *
 * Reads, for every module of tools/lib: its size, its references to the package, its own trig calls, its
 * consumers outside the layer (the files that import it, with the exports each uses), its churn since a date.
 * For the five load-bearing modules it reads EVERY EXPORT's definition through acorn and gives the verdict the
 * plan's R74-2 asks for from the code, never from a header:
 *   BINDS     — the body is calls, member reads, memos, object literals of those: an adapter's function
 *   COMPUTES  — the body carries arithmetic of its own (a BinaryExpression on operands, a Math.* call)
 *   LITERAL   — a number or a table typed here
 *   REEXPORT  — the export is another module's value passed through
 * For scene-graph.js it lists every Math.<trig|sqrt|hypot|pow> call with the top-level function it sits in,
 * so the placement geometry (the twin's own purpose) and the physics (the package's) can be told apart site
 * by site. The lint errors of the layer are tallied by rule (the classes piece F fixes).
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');
const acorn = require('acorn');

const ROOT = path.resolve(__dirname, '..', '..');
const LIB = path.join(ROOT, 'tools', 'lib');
const SINCE = '2026-06-01';
const LOAD_BEARING = ['constants.js', 'deep-time.js', 'orbital-engine.js', 'keplerian-chain.js', 'deep-orbital-history.js'];
// every directory a reader of the layer lives in — the package's own tests read tools/lib too (the regime
// and braking gates read the chain through deep-time.js, the identity tests the constants)
const CONSUMER_DIRS = ['tools', 'packages/fitting', 'packages/api', 'packages/physics/test', 'test', 'scripts', 'src'];
const FLAGS = new Set(process.argv.slice(2));

const modules = fs.readdirSync(LIB).filter((f) => f.endsWith('.js')).sort();
const src = Object.fromEntries(modules.map((m) => [m, fs.readFileSync(path.join(LIB, m), 'utf8')]));

/** every .js/.cjs/.mjs file under the consumer dirs, outside tools/lib and node_modules */
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name === 'node_modules' || p === LIB || e.name === 'archive') continue; walk(p, out); }
    else if (/\.(c|m)?js$/.test(e.name)) out.push(p);
  }
  return out;
}
const consumers = CONSUMER_DIRS.flatMap((d) => (fs.existsSync(path.join(ROOT, d)) ? walk(path.join(ROOT, d), []) : []));
const consumerSrc = Object.fromEntries(consumers.map((f) => [f, fs.readFileSync(f, 'utf8')]));

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const TRIG = /Math\.(sin|cos|tan|asin|acos|atan|atan2|sqrt|hypot|pow|exp|log)\b/g;
const count = (re, s) => (s.match(re) || []).length;
const churn = (m) => Number(execSync(`git log --since=${SINCE} --oneline -- tools/lib/${m} | wc -l`, { cwd: ROOT, encoding: 'utf8' }).trim());
// a consumer imports the module by a `…/lib/<name>` path, by `path.join(TOOLS_LIB, '<name>.js')` (the fitting package's
// form) or by `join(…, 'lib', '<name>.js')` (the registry's and the Python dump's form)
const importsOf = (m) => { const b = m.replace(/\.js$/, ''); const re = new RegExp(`(?:lib/|TOOLS_LIB,\\s*['"]|'lib',\\s*')${b.replace(/[.-]/g, '\\$&')}(\\.js)?['"\`]`); return consumers.filter((f) => re.test(consumerSrc[f])); };

// ── the module table ──────────────────────────────────────────────────────────────────────────────
console.log(`tools/lib — ${modules.length} modules, ${modules.reduce((s, m) => s + src[m].split('\n').length, 0)} lines (churn since ${SINCE})\n`);
console.log('module'.padEnd(38) + 'lines'.padStart(6) + 'pkg'.padStart(5) + 'trig'.padStart(6) + 'consumers'.padStart(11) + 'churn'.padStart(7));
for (const m of modules) {
  const code = stripComments(src[m]);
  const row = { m, lines: src[m].split('\n').length, pkg: count(/@essrt\/physics|packages\/physics/g, code), trig: count(TRIG, code), consumers: importsOf(m), churn: churn(m) };
  console.log(m.padEnd(38) + String(row.lines).padStart(6) + String(row.pkg).padStart(5) + String(row.trig).padStart(6) + String(row.consumers.length).padStart(11) + String(row.churn).padStart(7));
}

// ── the exports' verdicts (acorn) ─────────────────────────────────────────────────────────────────
function declarations(code) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  const decls = new Map();   // name → node (the init / the function)
  let exportsNode = null;
  for (const n of ast.body) {
    if (n.type === 'FunctionDeclaration') decls.set(n.id.name, n);
    if (n.type === 'VariableDeclaration') for (const d of n.declarations) { if (d.id.type === 'Identifier' && d.init) decls.set(d.id.name, d.init); if (d.id.type === 'ObjectPattern' && d.init) for (const p of d.id.properties) if (p.value && p.value.type === 'Identifier') decls.set(p.value.name, { type: 'Destructure', from: d.init }); }
    if (n.type === 'ExpressionStatement' && n.expression.type === 'AssignmentExpression') {
      const l = n.expression.left;
      if (l.type === 'MemberExpression' && l.object.name === 'module' && l.property.name === 'exports') exportsNode = n.expression.right;
      if (l.type === 'MemberExpression' && l.object.type === 'MemberExpression' && l.object.object.name === 'module') decls.set(l.property.name, n.expression.right);
    }
  }
  return { decls, exportsNode };
}
function walkAst(node, fn) { if (!node || typeof node.type !== 'string') return; fn(node); for (const k of Object.keys(node)) { const v = node[k]; if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && walkAst(c, fn)); else if (v && typeof v.type === 'string') walkAst(v, fn); } }
function verdict(node) {
  if (!node) return 'UNRESOLVED';
  if (node.type === 'Destructure') return 'REEXPORT';
  if (node.type === 'Literal') return 'LITERAL';
  if (node.type === 'ArrayExpression' && node.elements.every((e) => !e || e.type === 'Literal')) return 'LITERAL';
  let arith = 0, math = 0, calls = 0, members = 0;
  walkAst(node, (n) => {
    if (n.type === 'BinaryExpression' && /^[-+*/%]$/.test(n.operator) && !(n.left.type === 'Literal' && typeof n.left.value === 'string') && !(n.right.type === 'Literal' && typeof n.right.value === 'string')) arith++;
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Math') math++;
    if (n.type === 'CallExpression') calls++;
    if (n.type === 'MemberExpression') members++;
  });
  if (math || arith) return `COMPUTES (${arith} arith, ${math} Math)`;
  if (node.type === 'MemberExpression' || (node.type === 'CallExpression' && calls === 1)) return 'REEXPORT';
  if (calls || members) return 'BINDS';
  if (node.type === 'ObjectExpression') return 'LITERAL (table)';
  return 'BINDS';
}
const summary = {};
for (const m of LOAD_BEARING) {
  const code = src[m];
  const { decls, exportsNode } = declarations(code);
  const names = [];
  if (exportsNode && exportsNode.type === 'ObjectExpression') for (const p of exportsNode.properties) { if (p.type === 'SpreadElement') { names.push(['…spread', p.argument]); continue; } const key = p.key.name || p.key.value; names.push([key, p.value.type === 'Identifier' ? decls.get(p.value.name) : p.value]); }
  else for (const [k, v] of decls) if (/^exports\./.test(k)) names.push([k, v]);
  const tally = {};
  const users = importsOf(m);
  const rows = names.map(([k, node]) => {
    const v = verdict(node);
    const cls = v.split(' ')[0];
    tally[cls] = (tally[cls] || 0) + 1;
    const used = k === '…spread' ? '?' : users.filter((f) => new RegExp(`\\b${k.replace(/[$]/g, '\\$&')}\\b`).test(consumerSrc[f])).length;
    const line = node && node.start !== undefined ? code.slice(0, node.start).split('\n').length : '—';
    return { k, v, used, line };
  });
  summary[m] = { exports: names.length, tally, users: users.length, unused: rows.filter((r) => r.used === 0).map((r) => r.k) };
  console.log(`\n${m} — ${names.length} exports, ${users.length} consumer files: ${Object.entries(tally).map(([c, n]) => `${c} ${n}`).join(', ')}`);
  if (summary[m].unused.length) console.log(`  used by no consumer (${summary[m].unused.length}): ${summary[m].unused.join(', ')}`);
  if (FLAGS.has('--exports')) for (const r of rows) console.log(`  ${String(r.line).padStart(5)}  ${r.k.padEnd(44)} ${r.v.padEnd(26)} used in ${r.used} file(s)`);
  else { const comp = rows.filter((r) => /^COMPUTES|^LITERAL/.test(r.v)); if (comp.length) console.log(`  computes or types (${comp.length}): ${comp.map((r) => `${r.k}:${r.line}`).join(', ')}`); }
}

// ── scene-graph.js's trig sites by function ───────────────────────────────────────────────────────
{
  const code = src['scene-graph.js'];
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true });
  const fns = [];
  for (const n of ast.body) {
    if (n.type === 'FunctionDeclaration') fns.push({ name: n.id.name, start: n.start, end: n.end });
    if (n.type === 'VariableDeclaration') for (const d of n.declarations) if (d.init && /Function/.test(d.init.type)) fns.push({ name: d.id.name, start: n.start, end: n.end });
  }
  const sites = [];
  for (const m of stripComments(code).matchAll(TRIG)) { /* positions differ after stripping — rescan the raw source instead */ void m; }
  for (const m of code.matchAll(TRIG)) {
    const line = code.slice(0, m.index).split('\n').length;
    const lineText = code.split('\n')[line - 1];
    if (/^\s*\/\//.test(lineText)) continue;
    const fn = fns.find((f) => m.index >= f.start && m.index < f.end);
    sites.push({ line, call: m[0], fn: fn ? fn.name : '(top level)' });
  }
  const byFn = {};
  for (const s of sites) byFn[s.fn] = (byFn[s.fn] || 0) + 1;
  console.log(`\nscene-graph.js — ${sites.length} trig/root/power sites in ${Object.keys(byFn).length} functions: ${Object.entries(byFn).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} ${n}`).join(', ')}`);
  if (FLAGS.has('--trig')) for (const s of sites) console.log(`  ${String(s.line).padStart(5)}  ${s.call.padEnd(12)} in ${s.fn}`);
}

// ── the lint errors by rule ───────────────────────────────────────────────────────────────────────
try {
  const out = execSync('npx eslint tools/lib --no-ignore -f json', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const res = JSON.parse(out);
  const byRule = {};
  let total = 0;
  for (const f of res) for (const msg of f.messages) { byRule[msg.ruleId || '(parse)'] = (byRule[msg.ruleId || '(parse)'] || 0) + 1; total++; }
  console.log(`\nlint on tools/lib: ${total} problem(s) in ${res.filter((f) => f.messages.length).length} file(s): ${Object.entries(byRule).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}`).join(', ')}`);
} catch (e) {
  // eslint exits 1 on errors but still prints the JSON
  try { const res = JSON.parse(e.stdout); const byRule = {}; let total = 0; for (const f of res) for (const msg of f.messages) { byRule[msg.ruleId || '(parse)'] = (byRule[msg.ruleId || '(parse)'] || 0) + 1; total++; } console.log(`\nlint on tools/lib: ${total} problem(s) in ${res.filter((f) => f.messages.length).length} file(s): ${Object.entries(byRule).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} ${n}`).join(', ')}`); } catch { console.log('\nlint on tools/lib: (eslint output unreadable)'); }
}
