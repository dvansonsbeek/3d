#!/usr/bin/env node
/**
 * The published packages' READMEs — their numbers and lists written by the script (plan 57;
 * CLAUDE.md §1.21, §1.54: a README published to npm is a page, and a page's numbers come from the
 * instrument, never from a hand). Blocks:
 *
 *   packages/physics/README.md
 *     physics-readme-example   the createModel() usage with its LIVE values and the shipped identity
 *     physics-readme-series    the series-vs-mode-table eccentricity example
 *     physics-readme-exports   every subpath of the `exports` map, grouped by directory
 *     physics-readme-groups    the groups createModel() returns (Object.keys), complete
 *   packages/model-values/README.md
 *     model-values-readme-example   the usage with the live key value, model version, key count
 *   packages/api/README.md  (private — the repository's page for the API and the MCP server)
 *     api-readme-identity     the package version and the model it serves
 *     api-readme-routes       every route of openapi.json with its summary
 *     api-readme-fields       every data schema of openapi.json, field by field — the human rendering of
 *                             the contract the API gate holds the served payloads to, both directions
 *     api-readme-mcp          every MCP tool with the routes it covers and its description
 *
 *   node tools/docs/render-package-readmes.mjs --check    exit 1 if a block is stale
 *   node tools/docs/render-package-readmes.mjs --write    re-render the blocks
 *
 * Markers are HTML comments (<!-- generated:<id> --> … <!-- /generated:<id> -->), which npm's
 * markdown renderer hides, so the published page reads as prose.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const { createModel, DEFAULT_CONSTANTS } = await import(join(ROOT, 'packages', 'physics', 'src', 'index.js'));

const PHYSICS_README = join(ROOT, 'packages/physics/README.md');
const VALUES_README = join(ROOT, 'packages/model-values/README.md');
const API_README = join(ROOT, 'packages/api/README.md');
const physicsPkg = JSON.parse(readFileSync(join(ROOT, 'packages/physics/package.json'), 'utf8'));
const valuesGenerated = JSON.parse(readFileSync(join(ROOT, 'packages/model-values/src/model-values.generated.json'), 'utf8'));
const apiPkg = JSON.parse(readFileSync(join(ROOT, 'packages/api/package.json'), 'utf8'));
const openapi = JSON.parse(readFileSync(join(ROOT, 'packages/api/openapi.json'), 'utf8'));
const { createMcp } = await import(join(ROOT, 'packages', 'api', 'src', 'mcp.js'));
const mcp = createMcp();   // builds the API's model once; its tool registry is the MCP block's source

const model = createModel();
const series = createModel(undefined, { secularSeriesArtifact: require(join(ROOT, 'data', 'nbody-secular-series.json')) });
const cf = createModel({ ...DEFAULT_CONSTANTS, earthOrbital: { ...DEFAULT_CONSTANTS.earthOrbital, obliquityJ2000_deg: 23.5 } });
const DEVONIAN = 2000 - 380e6;

function blockPhysicsExample() {
  return [
    '```js',
    "import { createModel, DEFAULT_CONSTANTS } from '@essrt/physics';",
    '',
    'const model = createModel();',
    `model.identity.modelVersion;          // '${model.identity.modelVersion}' — the shipped model identity, both content hashes beside it`,
    `model.lunisolar.meanPeriodYearsAtYear(2000 - 380e6); // ${model.lunisolar.meanPeriodYearsAtYear(DEVONIAN).toFixed(0)} — the Devonian precession period`,
    `model.epoch.lodSecondsAtYear(2000 - 380e6);          // ${model.epoch.lodSecondsAtYear(DEVONIAN).toFixed(0)} — the Devonian day (Wells 1963's coral count)`,
    `model.earth.obliquityDeg(2000);       // ${model.earth.obliquityDeg(2000).toFixed(4)}`,
    `model.cardinal.jd(2000, 'SS');        // ${model.cardinal.jd(2000, 'SS').toFixed(4)} — June solstice 2000, the apparent Sun's crossing (USNO 2451716.575)`,
    `model.lengths.tropicalYearDays(2000); // ${model.lengths.tropicalYearDays(2000).toFixed(5)}`,
    '',
    '// Counterfactual (§2d): inject different constants, get a different solar',
    '// system — self-identifying, with its own constants hash.',
    'const cf = createModel({',
    '  ...DEFAULT_CONSTANTS,',
    '  earthOrbital: { ...DEFAULT_CONSTANTS.earthOrbital, obliquityJ2000_deg: 23.5 },',
    '});',
    `cf.earth.obliquityDeg(2000);          // ${cf.earth.obliquityDeg(2000).toFixed(1)} — the injected anchor read through the assembly`,
    `cf.identity.counterfactual;           // ${cf.identity.counterfactual}`,
    '```',
  ].join('\n');
}

function blockPhysicsSeries() {
  const y = 2000 - 100000;
  return [
    '```js',
    "const series = JSON.parse(readFileSync('nbody-secular-series.json', 'utf8'));",
    'const model = createModel(undefined, { secularSeriesArtifact: series });',
    `model.earth.eccentricity(2000 - 100000);   // ${series.earth.eccentricity(y).toFixed(5)} — the series (La2004: 0.04006)`,
    `createModel().earth.eccentricity(2000 - 100000);   // ${model.earth.eccentricity(y).toFixed(5)} — the mode table`,
    '```',
  ].join('\n');
}

function blockPhysicsExports() {
  const subpaths = Object.keys(physicsPkg.exports).filter((k) => k !== '.').map((k) => k.replace(/^\.\//, ''));
  const byDir = new Map();
  for (const s of subpaths) { const [dir, ...rest] = s.includes('/') ? s.split('/') : ['(top level)', s]; if (!byDir.has(dir)) byDir.set(dir, []); byDir.get(dir).push(rest.join('/')); }
  const lines = [...byDir].sort(([a], [b]) => a.localeCompare(b)).map(([dir, names]) => `- **${dir}** — ${names.map((n) => `\`${dir === '(top level)' ? n : `${dir}/${n}`}\``).join(', ')}`);
  return `${subpaths.length} subpath exports beside the root (\`@essrt/physics\`), each a CJS module with its declaration file in \`types/\`:\n\n${lines.join('\n')}`;
}

function blockPhysicsGroups() {
  const groups = Object.keys(model);
  return `\`createModel()\` returns ${groups.length} groups: ${groups.map((g) => `\`${g}\``).join(', ')}.`;
}

function blockValuesExample() {
  const v = valuesGenerated.values, m = valuesGenerated._meta;
  if (!('usnoLodJ2000' in v)) throw new Error('model-values: the README example key usnoLodJ2000 is not in the generated values');
  return [
    '```js',
    "import { MODEL_VALUES, MODEL_VALUES_META } from '@essrt/model-values';",
    '',
    `MODEL_VALUES.usnoLodJ2000;      // ${JSON.stringify(v.usnoLodJ2000)} — a rendered string, display precision included`,
    `MODEL_VALUES_META.modelVersion; // ${JSON.stringify(m.modelVersion)} — the shipped model identity`,
    `MODEL_VALUES_META.keyCount;     // ${m.keyCount} — how many keys this version publishes`,
    '```',
  ].join('\n');
}

// ── the API README: the contract and the tool registry rendered for a reader ──
/** @param {string} s */
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
/** @param {string} ref */
const refName = (ref) => ref.split('/').pop() ?? ref;
/** the type column of a field: the union, the referenced schema (linked), or an array of either @param {any} p */
function fieldType(p) {
  if (p.$ref) return `[${refName(p.$ref)}](#${refName(p.$ref).toLowerCase()})`;
  if (p.oneOf) return p.oneOf.map((/** @type {any} */ b) => fieldType(b)).join(' \\| ');
  if (p.type === 'array') return `${p.items ? fieldType(p.items) : 'any'}[]`;
  if (p.type === 'object' && p.properties) return 'object (fields below)';
  if (p.type === 'object' && p.additionalProperties) return `map of ${fieldType(p.additionalProperties)}`;
  const t = [].concat(p.type ?? 'any').join(' \\| ');
  return p.enum ? `${t}: ${p.enum.map((/** @type {string} */ e) => `\`${e}\``).join(', ')}` : t;
}

function blockApiIdentity() {
  const identity = JSON.parse(mcp.dispatch({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'essrt_versions', arguments: {} } }).result.content[0].text).meta;
  return `\`@essrt/api\` ${apiPkg.version} (the OpenAPI contract's \`info.version\`) over model **${identity.modelVersion}** — constants ${identity.constantsHash.slice(0, 19)}…, coefficients ${identity.coefficientsHash.slice(0, 19)}…, citation \`${identity.citation}\`. The routes below are the ${Object.keys(openapi.paths).length} of \`openapi.json\`; the API gate (\`npm run test:api\`) holds the handler to them in both directions, and the MCP gate (\`npm run test:mcp\`) holds the ${Object.keys(mcp.tools).length} tools to the routes.`;
}

function blockApiRoutes() {
  const rows = [];
  for (const [path, item] of Object.entries(openapi.paths)) {
    for (const [method, op] of Object.entries(/** @type {Record<string, any>} */ (item))) {
      const params = (op.parameters ?? []).map((/** @type {any} */ p) => (p.$ref ? refName(p.$ref) : `${p.name}${p.in === 'path' ? '' : '?'}`)).join(', ');
      const dataRef = op.responses?.['200']?.content?.['application/json']?.schema?.allOf?.[1]?.properties?.data?.$ref;
      rows.push(`| \`${method.toUpperCase()} ${path}\` | ${cell(op.summary)} | ${params || (op.requestBody ? 'JSON body' : '—')} | ${dataRef ? `[${refName(dataRef)}](#${refName(dataRef).toLowerCase()})` : '—'} |`);
    }
  }
  return ['| Route | Serves | Parameters | Data schema |', '|---|---|---|---|', ...rows].join('\n');
}

function blockApiFields() {
  /** every schema reached from a route's data schema, in first-reference order @type {string[]} */
  const order = [];
  /** @param {any} s */
  const visit = (s) => {
    if (!s) return;
    if (s.$ref) { const n = refName(s.$ref); if (!order.includes(n)) { order.push(n); visit(openapi.components.schemas[n]); } return; }
    if (s.oneOf) { for (const b of s.oneOf) visit(b); return; }
    if (s.properties) for (const p of Object.values(s.properties)) visit(p);
    if (s.items) visit(s.items);
    if (s.additionalProperties && typeof s.additionalProperties === 'object') visit(s.additionalProperties);
  };
  for (const item of Object.values(openapi.paths)) for (const op of Object.values(/** @type {Record<string, any>} */ (item))) visit(op.responses?.['200']?.content?.['application/json']?.schema?.allOf?.[1]?.properties?.data);
  const out = [];
  for (const name of order) {
    const s = openapi.components.schemas[name];
    out.push(`#### ${name}`, '');
    if (s.description) out.push(cell(s.description), '');
    if (s.properties) {
      out.push('| Field | Type | Meaning |', '|---|---|---|');
      /** @param {Record<string, any>} props @param {string} prefix */
      const rows = (props, prefix) => {
        for (const [k, p] of Object.entries(props)) {
          out.push(`| \`${prefix}${k}\` | ${fieldType(p)} | ${cell(p.description ?? '')} |`);
          if (p.type === 'object' && p.properties) rows(p.properties, `${prefix}${k}.`);
        }
      };
      rows(s.properties, '');
      out.push('');
    }
  }
  return out.join('\n').trimEnd();
}

function blockApiMcp() {
  const rows = Object.entries(mcp.tools).map(([name, t]) => `| \`${name}\` | ${t.covers.map((/** @type {string} */ c) => `\`${c}\``).join(', ')} | ${cell(t.description)} |`);
  return ['| Tool | Routes | Description |', '|---|---|---|', ...rows].join('\n');
}

const TARGETS = [
  { file: PHYSICS_README, blocks: { 'physics-readme-example': blockPhysicsExample, 'physics-readme-series': blockPhysicsSeries, 'physics-readme-exports': blockPhysicsExports, 'physics-readme-groups': blockPhysicsGroups } },
  { file: VALUES_README, blocks: { 'model-values-readme-example': blockValuesExample } },
  { file: API_README, blocks: { 'api-readme-identity': blockApiIdentity, 'api-readme-routes': blockApiRoutes, 'api-readme-fields': blockApiFields, 'api-readme-mcp': blockApiMcp } },
];

const write = process.argv.includes('--write');
let stale = 0, total = 0;
for (const t of TARGETS) {
  let doc = readFileSync(t.file, 'utf8');
  for (const [id, fn] of Object.entries(t.blocks)) {
    total++;
    const re = new RegExp(`(<!-- generated:${id} -->)\\n?([\\s\\S]*?)\\n?(<!-- /generated:${id} -->)`);
    const mm = doc.match(re);
    if (!mm) { console.error(`  MISSING block markers for ${id} in ${t.file.replace(ROOT, '')}`); process.exit(2); }
    const fresh = fn();
    if (mm[2] !== fresh) {
      stale++;
      if (write) doc = doc.replace(re, () => `${mm[1]}\n${fresh}\n${mm[3]}`);
      else console.error(`  STALE block ${id} in ${t.file.replace(ROOT, '')}`);
    }
  }
  if (write) writeFileSync(t.file, doc);
}
if (write) console.log(`render-package-readmes: ${stale} block(s) re-rendered (${total} total)`);
else if (stale) { console.error(`FAIL — ${stale} stale generated block(s) in the package READMEs. Regenerate: node tools/docs/render-package-readmes.mjs --write`); process.exit(1); }
else console.log(`PASS — the package READMEs' generated blocks are fresh (${total})`);
