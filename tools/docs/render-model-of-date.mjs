#!/usr/bin/env node
/**
 * Doc 113's generated blocks — THE MODEL OF DATE: every time-dependent function of the physics
 * package (a name ending …AtYear / …AtAge / …AtJD / …OfDate — the naming rule), where it lives,
 * which axis it reads, which of-date functions its body reads (the edges), the law in the code's
 * own words (its doc line), and whether it declares a window; the time axis's exports; the
 * composer's forward bindings; the measures the map is built on (plan 55; CLAUDE.md §1.21, §1.52).
 *
 *   node tools/docs/render-model-of-date.mjs --check    exit 1 if a block is stale
 *   node tools/docs/render-model-of-date.mjs --write    re-render the blocks
 *   node tools/docs/render-model-of-date.mjs --report   print the measures only
 *
 * The graph is read off the code by acorn (the AST, never a regex over the text): a definition is a
 * function declaration, a `const` bound to a function, an object property bound to a function, or a
 * member assignment; an ALIAS is a property or const bound to another of-date name; an INJECTION is a
 * property whose key is one of-date name and whose value resolves to another (the wiring of a deps
 * object) — the second pass that resolves the names a body reads from its deps parameter. A
 * year-function reading an age-function is a crossing; it is BRIDGED when its body calls the one
 * converter (yearToTMa / tMaToYear), and flagged otherwise (§1.36, §1.37). Block markers follow
 * render-calculation-map: <!-- generated:<id> --> … <!-- /generated:<id> -->
 */

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const acorn = require(join(ROOT, 'node_modules', 'acorn'));
const { MODEL_SLICES } = await import(join(ROOT, 'packages', 'physics', 'src', 'model.js'));

const DOC = join(ROOT, 'docs/113-model-of-date.md');
const SRC = join(ROOT, 'packages', 'physics', 'src');
const NAME_RE = /(AtYear|AtAge|AtJD|OfDate)$/;
const BRIDGE_RE = /\b(yearToTMa|tMaToYear|jdToDecimalYear|engineYearFromJDUT|jdUTToPositionYear)\b/;

// ── The tiers: the document's order is the model's. A file with of-date functions and no tier
//    lands in "unassigned" and is COUNTED — a new module shows up instead of vanishing. ──
const TIERS = [
  { id: 'time', title: 'The time axis', files: ['time/calendar.cjs', 'phase/deep-calendar.cjs', 'time/navigable-domain.cjs'] },
  { id: 'deep', title: 'The deep-time chain — the solar-mass law and the Earth–Moon history',
    files: ['deltat/deep-time.cjs', 'deltat/deep-time-chain.js', 'deltat/moon-distance-history.cjs', 'earth/deep-orbital-history.cjs',
      'earth/mean-obliquity-history.cjs', 'earth/sidereal-year-channel.cjs', 'earth/year-lengths.cjs', 'earth/mass-chain.cjs'] },
  { id: 'precession', title: 'The precession clock, the Laplace regime and the frame of date',
    files: ['earth/precession-composed.cjs', 'earth/laplace-plane.cjs', 'earth/frame-of-date.cjs', 'earth/scene-obliquity.cjs'] },
  { id: 'deltat', title: 'ΔT of date — the stack, the swing and the GIA channel', files: ['deltat/cycles.cjs', 'deltat/gia-channel.cjs', 'deltat/stack.cjs'] },
  { id: 'moon', title: 'The Moon of date', dir: 'moon/' },
  { id: 'planets', title: 'The planets of date', dir: 'planets/' },
  { id: 'eclipse', title: 'The eclipses of date', dir: 'eclipse/' },
  { id: 'sky', title: 'The sky of date', dir: 'sky/' },
];
// model/* slices are their own chapter, in the composer's order; each slice a sub-table.

// ── Parse ──
function listFiles(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '__tests__') out.push(...listFiles(p)); }
    else if (/\.c?js$/.test(e.name) && !/\.test\./.test(e.name) && !/^(generated|coefficients|.*-artifact)\.c?js$/.test(e.name)) out.push(p);
  }
  return out.sort();
}
function walk(node, fn, parent = null) {
  if (!node || typeof node.type !== 'string') return;
  fn(node, parent);
  for (const k of Object.keys(node)) {
    if (k === 'type' || k === 'loc' || k === 'start' || k === 'end') continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && walk(c, fn, node));
    else if (v && typeof v.type === 'string') walk(v, fn, node);
  }
}
const terminalName = (n) => (n.type === 'Identifier' ? n.name : n.type === 'MemberExpression' && !n.computed && n.property.type === 'Identifier' ? n.property.name : null);
const axisOf = (name) => { const s = name.match(NAME_RE)[1]; return s === 'AtYear' ? 'year' : s === 'AtAge' ? 'age' : s === 'AtJD' ? 'JD' : 'of date'; };

const defs = [];        // { name, file, line, axis, kind, reads, doc, window, bridged, params }
const aliases = [];     // { name, target, file, line }
const injections = [];  // { key, target, file, line }
const timeExports = {}; // file -> [{ name, doc, line }]
let parseFailures = 0;

for (const abs of listFiles(SRC)) {
  const rel = relative(join(ROOT, 'packages', 'physics', 'src'), abs).split('\\').join('/');
  const text = readFileSync(abs, 'utf8');
  const comments = [];
  let ast;
  try {
    ast = acorn.parse(text, { ecmaVersion: 'latest', sourceType: abs.endsWith('.cjs') ? 'script' : 'module', locations: true, allowHashBang: true, onComment: comments });
  } catch (e) { parseFailures++; console.error(`  parse failed: ${rel}: ${String(e.message).slice(0, 80)}`); continue; }
  const lineAt = (pos) => text.slice(0, pos).split('\n').length;
  /** The code's own words for a definition: the nearest block comment's first prose line, or the run of
   *  line comments, ending within two lines before `start`; null when neither exists. */
  const docBefore = (start) => {
    const before = comments.filter((c) => c.end <= start).sort((a, b) => b.end - a.end);
    if (!before.length) return null;
    const c = before[0];
    const gap = text.slice(c.end, start);
    if (/[^\s(),{}[\]=:;]/.test(gap) || (gap.match(/\n/g) || []).length > 2) return null;
    if (c.type === 'Block') {
      // the prose BEFORE the first tag, joined, cut at the first sentence end past 40 characters (or 160)
      const lines = c.value.split('\n').map((l) => l.replace(/^\s*\*+\s?/, '').trim());
      const prose = [];
      for (const l of lines) { if (l.startsWith('@')) break; if (l) prose.push(l); }
      if (!prose.length) return null;
      const joined = prose.join(' ');
      const stop = joined.indexOf('. ', 40);
      return (stop > 0 && stop < 160 ? joined.slice(0, stop + 1) : joined.slice(0, 160)).trim();
    }
    // a run of line comments on their OWN lines (a trailing comment belongs to the line it ends): walk back while contiguous
    const ownLine = (d) => !/\S/.test(text.slice(text.lastIndexOf('\n', d.start) + 1, d.start));
    if (!ownLine(c)) return null;
    let first = c;
    for (const d of before.slice(1)) { if (d.type !== 'Line') break; const g = text.slice(d.end, first.start); if (/\S/.test(g) || (g.match(/\n/g) || []).length > 1) break; first = d; }
    return first.value.trim().replace(/^[-–—]\s*/, '') || null;
  };
  const isFn = (n) => n && (n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression' || n.type === 'FunctionDeclaration');
  const define = (name, fn, declStart, kind) => {
    if (!NAME_RE.test(name)) return;
    const reads = new Set();
    walk(fn.body, (n) => {
      if (n.type === 'Identifier' && NAME_RE.test(n.name) && n.name !== name) reads.add(n.name);
      if (n.type === 'MemberExpression' && !n.computed && n.property.type === 'Identifier' && NAME_RE.test(n.property.name) && n.property.name !== name) reads.add(n.property.name);
    });
    const body = text.slice(fn.start, fn.end);
    const window = /return null/.test(body) ? 'null outside its span' : /clamp|NAVIGABLE|navigable/i.test(body) ? 'clamped to the domain' : '';
    defs.push({ name, file: rel, line: lineAt(fn.start), axis: axisOf(name), kind, reads: [...reads].sort(), doc: docBefore(declStart), window,
      bridged: BRIDGE_RE.test(body), params: fn.params.map((p) => (p.type === 'Identifier' ? p.name : '…')).join(', ') });
  };
  walk(ast, (n, parent) => {
    if (n.type === 'FunctionDeclaration' && n.id) define(n.id.name, n, n.start, 'function');
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') {
      const declStart = parent && parent.type === 'VariableDeclaration' ? parent.start : n.start;
      // `const f = cond ? (t) => … : () => 1` — a function chosen at construction: the first function branch is the law
      const condFn = n.init && n.init.type === 'ConditionalExpression' ? [n.init.consequent, n.init.alternate].find(isFn) : null;
      if (isFn(n.init)) define(n.id.name, n.init, declStart, 'const');
      else if (condFn) define(n.id.name, condFn, declStart, 'const (conditional)');
      else if (n.init && NAME_RE.test(n.id.name)) { const t = terminalName(n.init); if (t && NAME_RE.test(t) && t !== n.id.name) aliases.push({ name: n.id.name, target: t, file: rel, line: lineAt(n.start) }); }
    }
    if (n.type === 'Property' && n.key.type === 'Identifier' && !n.computed) {
      if (isFn(n.value) && !n.shorthand) define(n.key.name, n.value, n.start, 'property');
      else if (!n.shorthand && NAME_RE.test(n.key.name)) {
        const t = terminalName(n.value);
        if (t && NAME_RE.test(t) && t !== n.key.name) injections.push({ key: n.key.name, target: t, file: rel, line: lineAt(n.start) });
      }
    }
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && n.left.property.type === 'Identifier' && isFn(n.right)) define(n.left.property.name, n.right, n.start, 'assign');
  });
  const timeTier = TIERS[0].files.includes(rel);
  if (timeTier) {
    // every export of a time module, with its doc line: the axis chapter lists the whole module
    const names = [];
    walk(ast, (n) => {
      if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && text.slice(n.left.start, n.left.end) === 'module.exports' && n.right.type === 'ObjectExpression') {
        for (const p of n.right.properties) if (p.type === 'Property' && p.key.type === 'Identifier') names.push(p.key.name);
      }
      if (n.type === 'ExportNamedDeclaration' && n.declaration) {
        if (n.declaration.id) names.push(n.declaration.id.name);
        for (const d of n.declaration.declarations || []) if (d.id.type === 'Identifier') names.push(d.id.name);
      }
    });
    const docOf = (name) => {
      let found = null;
      walk(ast, (n, parent) => {
        if (found) return;
        if (n.type === 'FunctionDeclaration' && n.id && n.id.name === name) found = docBefore(n.start) || '';
        if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.id.name === name) found = docBefore(parent && parent.type === 'VariableDeclaration' ? parent.start : n.start) || '';
      });
      return found;
    };
    timeExports[rel] = names.map((name) => ({ name, doc: docOf(name) }));
  }
}

// ── Resolve ──
const byName = new Map();
for (const d of defs) { if (!byName.has(d.name)) byName.set(d.name, []); byName.get(d.name).push(d); }
const injectedBy = new Map();
for (const i of injections) { if (!injectedBy.has(i.key)) injectedBy.set(i.key, []); injectedBy.get(i.key).push(i); }
const resolveRead = (r) => {
  if (byName.has(r)) return r;
  const inj = injectedBy.get(r);
  if (inj) return `${r} ⇐ ${[...new Set(inj.map((i) => i.target))].join(' / ')}`;
  return `${r} (injected, unwired)`;
};
const unresolved = new Set();
for (const d of defs) for (const r of d.reads) if (!byName.has(r) && !injectedBy.has(r)) unresolved.add(r);
const collisions = [...byName].filter(([, v]) => new Set(v.map((x) => x.file)).size > 1);
const crossings = defs.filter((d) => d.axis !== 'of date' && d.reads.some((r) => { const a = axisOf(r); return a !== 'of date' && a !== d.axis; }));
const unbridged = crossings.filter((d) => !d.bridged);
const noDoc = defs.filter((d) => !d.doc);
const assigned = new Set();
const tierFiles = (t) => defs.map((d) => d.file).filter((f) => (t.files ? t.files.includes(f) : f.startsWith(t.dir)));
for (const t of TIERS) for (const f of tierFiles(t)) assigned.add(f);
for (const d of defs) if (d.file.startsWith('model/')) assigned.add(d.file);
const unassigned = [...new Set(defs.map((d) => d.file).filter((f) => !assigned.has(f)))];

// ── Render ──
const esc = (s) => String(s).replace(/\|/g, '\\|');
const code = (s) => `\`${s}\``;
const rowsFor = (list) => {
  const out = ['| function | home | axis | reads | the law, in the code\'s words | window |', '|---|---|---|---|---|---|'];
  for (const d of list.sort((a, b) => a.line - b.line)) {
    out.push(`| ${code(`${d.name}(${d.params})`)} | ${code(`${d.file}:${d.line}`)} | ${d.axis}${d.bridged && d.axis !== 'age' ? ' → age (bridged)' : ''} | ${d.reads.length ? d.reads.map((r) => code(resolveRead(r))).join(', ') : '—'} | ${d.doc ? esc(d.doc) : '*— no doc line —*'} | ${d.window || '—'} |`);
  }
  return out.join('\n');
};
const aliasRows = (files) => {
  const list = aliases.filter((a) => files.includes(a.file));
  if (!list.length) return '';
  return '\n\nAliases (one name standing for another, no computation): ' + list.map((a) => `${code(a.name)} = ${code(a.target)} (${code(`${a.file}:${a.line}`)})`).join(' · ');
};
function blockTier(t) {
  const files = [...new Set(tierFiles(t))];
  const list = defs.filter((d) => files.includes(d.file));
  if (!list.length) return `*No of-date function in this tier's modules (${(t.files || [t.dir]).map(code).join(', ')}).*`;
  return rowsFor(list) + aliasRows(files) + `\n\n${list.length} function${list.length === 1 ? '' : 's'} in ${files.length} module${files.length === 1 ? '' : 's'}: ${files.map(code).join(', ')}.`;
}
function blockTimeAxis() {
  const out = [];
  for (const [file, names] of Object.entries(timeExports)) {
    out.push(`**${code(file)}** — ${names.map((n) => `${code(n.name)}${n.doc ? ` (${esc(n.doc)})` : ''}`).join(' · ')}`);
  }
  const t = TIERS[0];
  const list = defs.filter((d) => t.files.includes(d.file));
  if (list.length) out.push('', rowsFor(list));
  const bridges = defs.filter((d) => d.bridged && d.axis !== 'age');
  out.push('', `The bridges: ${bridges.length} year- or JD-functions read an age-function through the one converter (${code('yearToTMa')} / ${code('tMaToYear')}, the age in Myr before J2000 = 2000.0 — §1.53); each is marked "→ age (bridged)" in its tier's table. Crossings WITHOUT the converter: ${unbridged.length}${unbridged.length ? ' — ' + unbridged.map((d) => code(`${d.file}:${d.line} ${d.name}`)).join(', ') : ''}.`);
  return out.join('\n');
}
function blockModel() {
  const out = [];
  for (const s of MODEL_SLICES) {
    const file = `model/${s.file}.js`;
    const list = defs.filter((d) => d.file === file);
    out.push(`### ${code(s.file)}${s.after ? ' — fills a forward binding' : ''}`, '');
    out.push(list.length ? rowsFor(list) + aliasRows([file]) : `*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*`, '');
  }
  const ctx = defs.filter((d) => d.file === 'model/context.js');
  if (ctx.length) out.push('### `model/context.js`', '', rowsFor(ctx), '');
  return out.join('\n').trimEnd();
}
function blockBindings() {
  const text = readFileSync(join(SRC, 'model', 'context.js'), 'utf8');
  const m = text.match(/@typedef \{object\} LateBindings([\s\S]*?)\*\//);
  if (!m) throw new Error('model/context.js: LateBindings typedef not found');
  const rows = ['| binding | owner | read by |', '|---|---|---|'];
  for (const line of m[1].split('\n')) {
    const p = line.match(/@property \{(?:[^{}]|\{[^{}]*\})*\}\s+(\w+)\s+owner:\s*([\w-]+)\s+—\s+read by\s+(.+?)\s*$/);
    if (p) rows.push(`| ${code(p[1])} | ${code(p[2])} | ${esc(p[3])} |`);
  }
  if (rows.length === 2) throw new Error('model/context.js: no @property owner/reader lines parsed');
  return rows.join('\n') + `\n\n${rows.length - 2} forward bindings: what an early slice reads at call time from a later one; the composer fills each as its owner returns, so the slice order above is the dependency order and these are its only exceptions.`;
}
function blockMeasures() {
  const byAxis = {}; for (const d of defs) byAxis[d.axis] = (byAxis[d.axis] || 0) + 1;
  const byKind = {}; for (const d of defs) byKind[d.kind] = (byKind[d.kind] || 0) + 1;
  const edges = defs.reduce((s, d) => s + d.reads.length, 0);
  const lines = [
    '| measure | value |', '|---|---|',
    `| of-date function definitions (distinct names) | ${defs.length} (${byName.size}) |`,
    `| by axis | ${Object.entries(byAxis).map(([k, v]) => `${k} ${v}`).join(' · ')} |`,
    `| by form | ${Object.entries(byKind).map(([k, v]) => `${k} ${v}`).join(' · ')} |`,
    `| aliases | ${aliases.length} |`,
    `| edges (an of-date body reading an of-date name) | ${edges} |`,
    `| names read from a deps parameter, resolved through their wiring | ${[...injectedBy.keys()].filter((k) => defs.some((d) => d.reads.includes(k)) && !byName.has(k)).length} |`,
    `| names read and wired nowhere | ${unresolved.size}${unresolved.size ? ' — ' + [...unresolved].map(code).join(', ') : ''} |`,
    `| one name defined in two files | ${collisions.length}${collisions.length ? ' — ' + collisions.map(([k, v]) => `${code(k)} (${[...new Set(v.map((x) => x.file))].join(', ')})`).join('; ') : ''} |`,
    `| year/JD-functions reading an age-function | ${crossings.length} (bridged ${crossings.length - unbridged.length}, unbridged ${unbridged.length}) |`,
    `| functions without a doc line (the ratchet — driven to zero in the code, never hidden here) | ${noDoc.length} of ${defs.length} |`,
    `| functions declaring a window | ${defs.filter((d) => d.window).length} |`,
    `| modules with of-date functions and no tier | ${unassigned.length}${unassigned.length ? ' — ' + unassigned.map(code).join(', ') : ''} |`,
    `| parse failures | ${parseFailures} |`,
  ];
  return lines.join('\n');
}

const BLOCKS = {
  'doc113-time-axis': blockTimeAxis,
  ...Object.fromEntries(TIERS.slice(1).map((t) => [`doc113-tier-${t.id}`, () => blockTier(t)])),
  'doc113-model-slices': blockModel,
  'doc113-bindings': blockBindings,
  'doc113-measures': blockMeasures,
};

if (process.argv.includes('--report')) { console.log(blockMeasures()); process.exit(0); }
const write = process.argv.includes('--write');
let doc = readFileSync(DOC, 'utf8');
let stale = 0;
for (const [id, fn] of Object.entries(BLOCKS)) {
  const re = new RegExp(`(<!-- generated:${id} -->)\\n?([\\s\\S]*?)\\n?(<!-- /generated:${id} -->)`);
  const mm = doc.match(re);
  if (!mm) { console.error(`  MISSING block markers for ${id} in docs/113`); process.exit(2); }
  const fresh = fn();
  if (mm[2] !== fresh) {
    stale++;
    if (write) doc = doc.replace(re, () => `${mm[1]}\n${fresh}\n${mm[3]}`);
    else console.error(`  STALE block ${id}`);
  }
}
if (write) {
  writeFileSync(DOC, doc);
  console.log(`render-model-of-date: ${stale} block(s) re-rendered (${Object.keys(BLOCKS).length} total); ${defs.length} of-date functions, ${noDoc.length} without a doc line`);
} else if (stale) {
  console.error(`FAIL — ${stale} stale generated block(s) in docs/113. Regenerate: node tools/docs/render-model-of-date.mjs --write`);
  process.exit(1);
} else {
  console.log(`PASS — docs/113 generated blocks fresh (${Object.keys(BLOCKS).length})`);
}
