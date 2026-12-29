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

// ── The live values (plan 55 §3.3): every of-date function the composed model or the deep-time chain
//    exposes BY NAME is evaluated at fixed epochs on its axis — the engine years 2000 / −10,000 /
//    −1,000,000, the ages 0 / 100 / 400 / 2,460 Ma, the Julian Days of J2000 and of −1000 CE. A function
//    the model does not expose, or one needing more than its epoch, is listed without values and said
//    so. The epochs sit inside the banked domain, so no deep walk is paid (measured: ~2 s for the set). ──
const EPOCHS = { year: [2000, -10000, -1000000], age: [0, 100, 400, 2460], JD: [2451545.0, 1356182.5] };
const EPOCH_LABEL = { year: 'engine years 2000 · −10,000 · −1,000,000', age: 'ages 0 · 100 · 400 · 2,460 Ma', JD: 'JD 2451545.0 (J2000) · 1356182.5 (−1000 CE)' };
let evaluators = null; // name -> { fn, path }
async function buildEvaluators() {
  if (evaluators) return evaluators;
  const { createModel } = await import(join(ROOT, 'packages', 'physics', 'src', 'index.js'));
  const m = createModel(undefined, { secularSeriesArtifact: require(join(ROOT, 'data', 'nbody-secular-series.json')) });
  // The deep-time chain is the model's own published instance (model.deepTimeChain, walked below with the
  // rest of the surface) — the doc documents THE MODEL, not the Node adapter's counterfactual instance of
  // the same factory (tools/lib/deep-time.js; the two read bit-identical with no env gate set, gate
  // test:adapter-parity; plan 77 B).
  const found = new Map(), seen = new Set();
  const walkObj = (obj, path, depth) => {
    if (!obj || (typeof obj !== 'object' && typeof obj !== 'function') || depth > 4 || seen.has(obj)) return;
    seen.add(obj);
    for (const k of Object.keys(obj)) {
      let v; try { v = obj[k]; } catch { continue; }
      if (typeof v === 'function' && NAME_RE.test(k) && !found.has(k)) found.set(k, { fn: v, path: `${path}.${k}` });
      if (v && typeof v === 'object') walkObj(v, `${path}.${k}`, depth + 1);
    }
  };
  walkObj(m, 'model', 0);
  evaluators = found;
  return found;
}
const fmtValue = (v) => {
  if (v === null) return 'null';
  if (v === undefined) return '—';
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return String(v);
    const a = Math.abs(v);
    if (a > 0 && a < 1e-4) return v.toExponential(4);
    // large values keep their digits (the AU of date moves in its 5th significant figure), grouped for reading
    if (a >= 1e6) return Number(v.toPrecision(11)).toLocaleString('en-US', { maximumFractionDigits: 2 });
    return String(Number(v.toPrecision(8)));
  }
  if (typeof v === 'object') return `{${Object.keys(v).slice(0, 4).join(', ')}${Object.keys(v).length > 4 ? ', …' : ''}}`;
  return String(v);
};
/** The values of one definition at its axis's epochs, or the reason there are none. */
function valuesFor(d) {
  if (!evaluators) return '—';
  if (d.params.split(',').filter((p) => p.trim()).length > 1) return `*needs (${d.params})*`;   // a law with more arguments than its epoch is not evaluated at an epoch
  let ev = evaluators.get(d.name), via = '';
  if (!ev) {
    // not exposed under its own name: through a wiring property that exposes it under another
    // (`lodSecondsAtAge: meanLodSecondsAtAge`-style), or through an exposed one-call wrapper whose
    // body reads only this function (`const meanLodSecondsAtAge = (tMa) => deepLod.lodSecondsAtAge(tMa)`)
    const key = injections.find((i) => i.target === d.name && evaluators.has(i.key) && evaluators.get(i.key).fn.length <= 1);
    const wrapper = !key && defs.find((w) => w.reads.length === 1 && w.reads[0] === d.name && w.axis === d.axis && evaluators.has(w.name) && evaluators.get(w.name).fn.length <= 1);
    const other = key ? key.key : wrapper ? wrapper.name : null;
    if (other) { ev = evaluators.get(other); via = ` (via ${code(other)})`; }
  }
  if (!ev) return '*not exposed by name*';
  if (ev.fn.length > 1) return `*needs (${d.params})*`;
  const epochs = EPOCHS[d.axis];
  if (!epochs) return '—';
  return epochs.map((e) => { try { return fmtValue(ev.fn(e)); } catch (err) { return `ERR ${String(err.message).slice(0, 30)}`; } }).join(' · ') + via;
}

const DOC = join(ROOT, 'docs/113-model-of-date.md');
const SRC = join(ROOT, 'packages', 'physics', 'src');
const NAME_RE = /(AtYear|AtAge|AtJD|OfDate)$/;
// The ratchet (plan 56): the count of of-date functions WITHOUT a doc line may only fall; `--check`
// fails above it. 0 — every of-date function carries its law in one sentence.
const NO_DOC_LINE_RATCHET = 0;
const BRIDGE_RE = /\b(yearToTMa|tMaToYear|jdToDecimalYear|engineYearFromJDUT|jdUTToPositionYear)\b/;

// ── The tiers: the document's order is the model's. A file with of-date functions and no tier
//    lands in "unassigned" and is COUNTED — a new module shows up instead of vanishing. ──
const TIERS = [
  { id: 'time', title: 'The time axis', files: ['time/calendar.cjs', 'phase/deep-calendar.cjs', 'time/navigable-domain.cjs'] },
  { id: 'deep', title: 'The deep-time chain — the solar-mass law and the Earth–Moon history',
    files: ['deltat/deep-time.cjs', 'deltat/deep-time-chain.js', 'deltat/moon-distance-history.cjs', 'earth/deep-orbital-history.cjs',
      'earth/mean-obliquity-history.cjs', 'earth/sidereal-year-channel.cjs', 'earth/year-lengths.cjs', 'earth/year-day-counts.cjs', 'earth/mass-chain.cjs'] },
  { id: 'precession', title: 'The precession clock, the Laplace regime and the frame of date',
    files: ['earth/precession-composed.cjs', 'earth/laplace-plane.cjs', 'earth/frame-of-date.cjs', 'earth/scene-obliquity.cjs'] },
  { id: 'deltat', title: 'ΔT of date — the stack, the swing and the GIA channel', files: ['deltat/cycles.cjs', 'deltat/gia-channel.cjs', 'deltat/stack.cjs'] },
  { id: 'moon', title: 'The Moon of date', dir: 'moon/' },
  { id: 'planets', title: 'The planets of date', dir: 'planets/' },
  { id: 'eclipse', title: 'The eclipses of date', dir: 'eclipse/' },
  { id: 'sky', title: 'The sky of date', dir: 'sky/' },
  { id: 'observer', title: 'The observer of date — the Sun and the Moon at a place', dir: 'observer/' },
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
    const ownLine = (d) => !/\S/.test(text.slice(text.lastIndexOf('\n', d.start) + 1, d.start));
    const contiguous = (c, anchor) => { const gap = text.slice(c.end, anchor); return !/[^\s(),{}[\]=:;]/.test(gap) && (gap.match(/\n/g) || []).length <= 2; };
    const cut = (joined) => { const stop = joined.indexOf('. ', 40); return (stop > 0 && stop < 160 ? joined.slice(0, stop + 1) : joined.slice(0, 160)).trim(); };
    let anchor = start;
    for (let i = 0; i < before.length; i++) {
      const c = before[i];
      if (!contiguous(c, anchor)) return null;
      if (c.type === 'Block') {
        // the prose BEFORE the first tag; failing that, a @returns description (the code's words after the type);
        // a tags-only block is skipped and the comment before it read instead (a `//` paragraph above a `/** @param */`)
        const lines = c.value.split('\n').map((l) => l.replace(/^\s*\*+\s?/, '').trim());
        const prose = [];
        for (const l of lines) { if (l.startsWith('@')) break; if (l) prose.push(l); }
        if (prose.length) return cut(prose.join(' '));
        const ret = c.value.match(/@returns?\s+(?:\{[^}]*\}\s*)?([^@*]+)/);
        if (ret && /[a-zA-Z]{3}/.test(ret[1])) return cut(ret[1].replace(/\s+/g, ' ').trim());
        anchor = c.start;
        continue;
      }
      // a run of line comments on their OWN lines (a trailing comment belongs to the line it ends): walk back while contiguous
      if (!ownLine(c)) return null;
      let first = c;
      for (const d of before.slice(i + 1)) { if (d.type !== 'Line' || !ownLine(d)) break; const g = text.slice(d.end, first.start); if (/\S/.test(g) || (g.match(/\n/g) || []).length > 1) break; first = d; }
      return first.value.trim().replace(/^[-–—]\s*/, '') || null;
    }
    return null;
  };
  const isFn = (n) => n && (n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression' || n.type === 'FunctionDeclaration');
  const define = (name, fn, declStart, kind) => {
    if (!NAME_RE.test(name) || /^assemble/.test(name)) return;   // a slice assembler is not a quantity
    // a PASS-THROUGH — an arrow whose whole body is one call to the SAME name on another object — is an
    // alias (the published surface re-exposing a channel), not a second home
    if (fn.type === 'ArrowFunctionExpression' && fn.body.type === 'CallExpression' && terminalName(fn.body.callee) === name) {
      aliases.push({ name, target: text.slice(fn.body.callee.start, fn.body.callee.end), file: rel, line: lineAt(fn.start) });
      return;
    }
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
  const out = ['| function | home | axis | reads | the law, in the code\'s words | window | live values at the axis\'s epochs |', '|---|---|---|---|---|---|---|'];
  for (const d of list.sort((a, b) => a.line - b.line)) {
    out.push(`| ${code(`${d.name}(${d.params})`)} | ${code(`${d.file}:${d.line}`)} | ${d.axis}${d.bridged && d.axis !== 'age' ? ' → age (bridged)' : ''} | ${d.reads.length ? d.reads.map((r) => code(resolveRead(r))).join(', ') : '—'} | ${d.doc ? esc(d.doc) : '*— no doc line —*'} | ${d.window || '—'} | ${valuesFor(d)} |`);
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
    `| functions the composed model or the deep-time chain exposes by name (evaluated at the fixed epochs) | ${evaluators ? defs.filter((d) => evaluators.has(d.name) && evaluators.get(d.name).fn.length <= 1).length : '—'} of ${defs.length} |`,
    `| the epochs | ${Object.values(EPOCH_LABEL).join('; ')} |`,
    `| modules with of-date functions and no tier | ${unassigned.length}${unassigned.length ? ' — ' + unassigned.map(code).join(', ') : ''} |`,
    `| parse failures | ${parseFailures} |`,
  ];
  return lines.join('\n');
}

// ── The walk-throughs: a headline quantity rendered as the graph's own path from its root function down
//    to the leaves, each step with its home, its law line and its live values — never a list typed
//    beside the graph (§1.52). An injected read continues through the function that fills it. ──
const WALKTHROUGHS = [
  { title: 'The astronomical unit of date', root: 'meanAuAtAge', why: 'the J2000 AU scaled by the solar-mass law on the age — Driver 2' },
  { title: 'The Moon\'s distance of date', root: 'distanceMetresAtAge', why: 'the cited Earth–Moon history (Farhat et al. 2022, AstroGeo22) interpolated on the age — the surface\'s moonDistanceKmAtYear reads it through the one converter' },
  { title: 'The day of date (LOD)', root: 'lodSecondsAtYear', why: 'the Earth\'s angular-momentum budget on the Moon\'s distance and the moment of inertia (the J2000 identities and the day lengths: doc 110 chain 3)' },
  { title: 'The tropical year of date', root: 'publishedTropicalYearSecondsAtYear', why: 'the sidereal year on the solar-mass law less the equinox\'s advance (the year lengths of date as one family: doc 110 chain 3)' },
  { title: 'The precession period of date', root: 'publishedAxialPrecessionYearsAtYear', why: 'the composed lunisolar clock on the cited history — the falsification criterion\'s first leg (the Earth clock\'s formula and live values: doc 110 chain 2)' },
  { title: 'The mean obliquity of date', root: 'meanObliquityCitedDegAtYear', why: 'the cited mean obliquity history, the cosine factor of the precession rate (the obliquity\'s readers and the hybrid: doc 110 chain 4)' },
  { title: 'ΔT of date', root: 'frameworkDeltaTSecondsAtJD', why: 'TT − UT: the integral of the day\'s excess, the stack and the swing on top (the clock and the cardinal points: doc 110 chain 5; the swing: doc 104)' },
  { title: 'The Sun\'s mean longitude at an eclipse instant', root: 'sunMeanLongitudeDegAtJD', why: 'the eclipse tier\'s Sun of date on the TT instant (the certified chain: doc 20 § Sun Longitude; the eclipse formula of date: doc 111 §1.46)' },
];
function blockWalkthroughs() {
  const out = [];
  for (const w of WALKTHROUGHS) {
    const roots = byName.get(w.root);
    if (!roots) { out.push(`### ${w.title}`, '', `*Root ${code(w.root)} is not a definition in the package — the walk-through cannot be rendered.*`, ''); continue; }
    out.push(`### ${w.title}`, '', `${esc(w.why)}. Root ${code(w.root)}; values at the ${EPOCH_LABEL[roots[0].axis] || 'axis\'s epochs'}, an age-function\'s values at the ages.`, '');
    const visited = new Set();
    const render = (name, depth, via) => {
      const defsHere = byName.get(name);
      const indent = '  '.repeat(depth);
      if (!defsHere) {
        const inj = injectedBy.get(name);
        if (inj && depth < 10) {
          const targets = [...new Set(inj.map((i) => i.target))];
          out.push(`${indent}- ${code(name)} — injected, filled by ${targets.map(code).join(' / ')}`);
          for (const t of targets) render(t, depth + 1, name);
        } else out.push(`${indent}- ${code(name)} — ${via ? 'read from its deps, wired nowhere the parser sees' : 'a leaf'}`);
        return;
      }
      const d = defsHere[0];
      const key = `${d.file}:${d.line}`;
      const cycle = visited.has(key);
      visited.add(key);
      out.push(`${indent}- ${code(`${d.name}(${d.params})`)} — ${code(key)} · ${d.axis}${d.bridged && d.axis !== 'age' ? ' → age' : ''} · ${d.doc ? esc(d.doc) : '*no doc line*'}${d.window ? ` · ${d.window}` : ''} · **${valuesFor(d)}**${defsHere.length > 1 ? ` · (also defined in ${defsHere.slice(1).map((x) => code(`${x.file}:${x.line}`)).join(', ')})` : ''}${cycle ? ' · (seen above)' : ''}`);
      if (cycle || depth > 8) return;
      for (const r of d.reads) render(r, depth + 1, name);
    };
    render(w.root, 0, null);
    out.push('');
  }
  return out.join('\n').trimEnd();
}

const BLOCKS = {
  'doc113-time-axis': blockTimeAxis,
  'doc113-walkthroughs': blockWalkthroughs,
  ...Object.fromEntries(TIERS.slice(1).map((t) => [`doc113-tier-${t.id}`, () => blockTier(t)])),
  'doc113-model-slices': blockModel,
  'doc113-bindings': blockBindings,
  'doc113-measures': blockMeasures,
};

if (process.argv.includes('--report')) {
  console.log(blockMeasures());
  if (noDoc.length) console.log(`\nwithout a doc line (${noDoc.length}; ratchet ${NO_DOC_LINE_RATCHET}):\n  ${noDoc.map((d) => `${d.file}:${d.line} ${d.name}`).join('\n  ')}`);
  process.exit(0);
}
if (noDoc.length > NO_DOC_LINE_RATCHET) {
  console.error(`FAIL — ${noDoc.length} of-date function(s) without a doc line (ratchet ${NO_DOC_LINE_RATCHET}): ${noDoc.map((d) => `${d.file}:${d.line} ${d.name}`).join(', ')}`);
  process.exit(1);
}
await buildEvaluators();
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
