/**
 * MCP GATES (Phase 16) — the acceptance criterion is "an agent answers the
 * §7 queries end-to-end", so the suite drives the dispatcher exactly like
 * an MCP client: initialize handshake, tools/list discovery, tools/call for
 * each query class, and the failure modes an agent will hit.
 *
 * The dispatcher is pure (no sockets, no stdio), so every gate is a direct
 * function of the JSON-RPC message — the same determinism contract as the
 * HTTP gates.
 *
 *   node packages/api/test/mcp-gates.test.mjs   (exit 1 on fail)
 */
import { createMcp, toolCoveredRoutes, ROUTE_TEMPLATES, MCP_PROTOCOL_VERSION } from '../src/mcp.js';
import { envelopeDefects } from '../src/envelope.js';

const { dispatch } = createMcp();
/** @type {string[]} */
const failures = [];
let nextId = 0;
/** @param {string} method @param {object} [params] @returns {any} */
const call = (method, params) => dispatch({ jsonrpc: '2.0', id: ++nextId, method, params });
/** @param {string} name @param {object} [args] @returns {{res: any, doc: any}} */
const toolCall = (name, args) => {
  const res = call('tools/call', { name, arguments: args });
  let doc = null;
  try { doc = JSON.parse(res?.result?.content?.[0]?.text ?? ''); } catch { /* checked below */ }
  return { res, doc };
};

// ── Handshake ───────────────────────────────────────────────────────────────
{
  const init = call('initialize', { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: 'gate', version: '0' } });
  if (init?.result?.protocolVersion !== MCP_PROTOCOL_VERSION) failures.push(`initialize protocolVersion: ${init?.result?.protocolVersion}`);
  if (!init?.result?.capabilities?.tools) failures.push('initialize: no tools capability');
  if (!init?.result?.serverInfo?.name) failures.push('initialize: no serverInfo');
  if (dispatch({ jsonrpc: '2.0', method: 'notifications/initialized' }) !== null) failures.push('initialized notification must produce no response');
  const ping = call('ping');
  if (!ping?.result || Object.keys(ping.result).length !== 0) failures.push('ping must return an empty result');
}

// ── Conformance: every HTTP route reachable through a tool, both directions ──
{
  const covered = toolCoveredRoutes();
  for (const r of ROUTE_TEMPLATES) if (!covered.includes(r)) failures.push(`route ${r} not covered by any MCP tool`);
  for (const c of covered) if (!ROUTE_TEMPLATES.includes(c)) failures.push(`tool covers unknown route ${c}`);
  const list = call('tools/list');
  const tools = list?.result?.tools ?? [];
  if (tools.length === 0) failures.push('tools/list returned no tools');
  for (const t of tools) {
    if (!t.name || !t.description || t.inputSchema?.type !== 'object') failures.push(`tool ${t.name}: incomplete definition`);
  }
}

// ── The §7 queries end-to-end (each result a full provenance envelope) ──────
{
  /** @type {Array<[string, object|undefined, (data: any) => string|null]>} */
  const QUERIES = [
    ['essrt_versions', undefined, (d) => (d.current ? null : 'no current version')],
    // the deep-time clock is the composed precession period
    // (21,699 yr at −380 Ma — the unit read 282,329 there, 13.011 of them)
    // T_p is 1,296,000/the precession RATE of date — the cited mean obliquity's cos ε̄(t)/cos ε̄(0) on the constant's scaling
    // 21,282 yr at the Devonian (the spin rate of date on the whole — the day-length law's, earth/day-length-law —, the Laplace-plane regime factor on the lunar term: the coupled solve's ring on the physical angular momenta and its own factors, its free inclination of date)
    ['essrt_epoch', { year: -379998000 }, (d) => (Math.abs(d.epochs[0].axialPrecessionYears - 21282) < 1 && !('h' in d.epochs[0]) ? null : `Devonian T_p: ${d.epochs[0].axialPrecessionYears} h: ${d.epochs[0].h}`)],
    ['essrt_epoch', { jd: 2451545 }, (d) => (Math.abs(d.epochs[0].axialPrecessionYears - 25771.575) < 0.5 ? null : `T_p via jd: ${d.epochs[0].axialPrecessionYears}`)],
    ['essrt_cardinal_points', { year: 2000, types: 'SS' }, (d) => (Math.abs(d.years[0].points.SS.jd - 2451716.575) < 0.1 ? null : `SS JD: ${d.years[0].points.SS.jd}`)],
    ['essrt_earth', { year: 2000 }, (d) => (Math.abs(d.years[0].obliquityDeg - 23.4393) < 0.0002 ? null : `obliquity: ${d.years[0].obliquityDeg}`)],
    // the hybrid obliquity is refused beyond the ζ series' ±10 Myr (null, never extrapolated); the cited mean of date is served beside it,
    // and the drawn-scene tilt with its band (plan 31 A2: the cited mean carrying the hybrid's wobble — the band's centre IS the cited mean)
    ['essrt_earth', { year: -379998000 }, (d) => (d.years[0].obliquityDeg === null && Math.abs(d.years[0].meanObliquityCitedDeg - 22.227) < 0.01
      && Number.isFinite(d.years[0].sceneObliquityDeg) && d.years[0].sceneObliquityBand && d.years[0].sceneObliquityBand.centreDeg === d.years[0].meanObliquityCitedDeg
      ? null : `Devonian obliquity: ${d.years[0].obliquityDeg}, cited ${d.years[0].meanObliquityCitedDeg}, scene ${d.years[0].sceneObliquityDeg}, band ${JSON.stringify(d.years[0].sceneObliquityBand)}`)],
    ['essrt_moon', { year: 2000 }, (d) => (Math.abs(d.years[0].distanceKm - 384400) < 1000
      && d.years[0].eclipseFormula && d.years[0].eclipseFormula.regime === 'certified' && d.years[0].eclipseFormula.nextLunar && d.years[0].eclipseFormula.nextSolar
      && d.years[0].eclipseFormula.recurrences && d.years[0].eclipseFormula.recurrences.node[2].synodicMonths === 223   // the Saros is today's third-shortest node pair (plan 33)
      ? null : `moon: distance ${d.years[0].distanceKm}, formula ${JSON.stringify(d.years[0].eclipseFormula && { regime: d.years[0].eclipseFormula.regime, node: d.years[0].eclipseFormula.recurrences && d.years[0].eclipseFormula.recurrences.node.map((/** @type {any} */ r) => r.synodicMonths) })}`)],
    // the chain's secular period 1,296,000/g1
    ['essrt_bodies', { body: 'mercury' }, (d) => (Math.round(d.record.perihelionEclipticYears) === 232437 ? null : `mercury: ${d.record.perihelionEclipticYears}`)],
    ['essrt_bodies', { body: 'mercury' }, (d) => ('fibonacciD' in d.record || 'inclinationCycleAnchor' in d.record ? `device fields still served: ${Object.keys(d.record).join(',')}` : null)],
    ['essrt_bodies', { body: 'mercury', year: 2000 }, (d) => (Math.abs(d.at[0].invPlaneInclinationDeg - 6.3446) < 0.001 && /chain/.test(d.frames.source) ? null : `mercury elements not the chain's: ${JSON.stringify(d.at[0])}`)],   // v16.2: the chain, not the record's linear rates
    ['essrt_values', { key: 'usnoLodJ2000' }, (d) => (d.value === '86,400.0017' ? null : `usnoLodJ2000: ${d.value}`)],   // ω₀ = the SI day; the joint re-close's optimum at the GIA-only posterior (doc 111 §1.59)
    ['essrt_derivations', { quantity: 'axialPrecession' }, (d) => (Math.abs(d.periodYears - 25771.575) < 0.5 ? null : `period: ${d.periodYears}`)],   // plan 09: 1,296,000/p_A, the IAU 2006 input
    ['essrt_derivations', { quantity: 'inclinationPrecession' }, (d) => (Math.abs(d.periodYears - 111634) < 60 && d.status === 'current' ? null : `apsidal: ${d.periodYears} ${d.status}`)],   // ≈111,634 ± the series' own ripple (v16.2 running-mean re-bank + polar e-vector interpolation; was 111,580 on the point-sampled series): the movement's apsidal rate of date (2026-09; was the chain tangent's 111,570)
    ['essrt_climate', { year: 2000 }, (d) => (typeof d.years[0].l1OrbitalPermil === 'number' ? null : 'no L1 value')],
    ['essrt_cross_validation', { curve: 'obliquity-berger1978', year: 2000 }, (d) => (Math.abs(d.years[0].model - d.years[0].published) < 0.05 ? null : `Berger delta: ${d.years[0].delta}`)],
    ['essrt_eclipses', { kind: 'solar', startYear: 2024, stopYear: 2025 }, (d) => (d.count === 2 && d.events[0].type === 'Total' && Math.abs(d.events[0].jd - 2460409.263) < 0.01 ? null : `2024 solar: ${JSON.stringify(d.events?.map((/** @type {any} */ e) => e.type))}`)],
    // the observer tier through the MCP mirror: Rio's two visible lunar eclipses of 2024–2025 (the API gate's semantic anchor), every event carrying its altitude
    ['essrt_eclipses', { kind: 'lunar', startYear: 2024, stopYear: 2025, lat: -22.9, lon: -43.2 }, (d) => (d.visibleCount === 2 && d.events.length >= 2 && d.events.every((/** @type {any} */ e) => typeof e.moonAltitudeDeg === 'number' && typeof e.visible === 'boolean') ? null : `lunar observer: visibleCount ${d.visibleCount} of ${d.events?.length}`)],
    // the observer tier's rise and set (plan 66 D): Greenwich on the 2026 June solstice — sunrise 03:42:45 UT on the plan-66 build, held to a minute here (the seconds are tools/verify/rise-set.js's)
    ['essrt_rise_set', { lat: 51.4778, lon: 0, date: '2026-06-21' }, (d) => (d.bodies && d.bodies.sun && d.bodies.sun.state === 'normal' && d.bodies.moon
      && Math.abs((d.bodies.sun.rise.jdUT - d.localMeanDayStartJdUT) * 24 - (3 + 42 / 60 + 45 / 3600)) < 1 / 60 ? null : `rise-set: ${JSON.stringify(d.bodies && d.bodies.sun).slice(0, 160)}`)],
    // the injected constant is the obliquity anchor
    ['essrt_counterfactual', { overrides: { 'earthOrbital.obliquityJ2000_deg': 23.5 }, year: 2000 }, (d) => (Math.abs(d.earth.obliquityDeg - 23.5) < 1e-6 ? null : `cf obliquity: ${d.earth.obliquityDeg}`)],
  ];
  for (const [name, args, verify] of QUERIES) {
    const { res, doc } = toolCall(name, args);
    if (!doc) { failures.push(`${name}: no parseable envelope (${JSON.stringify(res).slice(0, 120)})`); continue; }
    if (res.result.isError) { failures.push(`${name}: isError (${doc.detail ?? doc.title})`); continue; }
    for (const d of envelopeDefects(doc.meta)) failures.push(`${name}: meta missing "${d}"`);
    const verdict = verify(doc.data);
    if (verdict) failures.push(`${name}: ${verdict}`);
  }
  // Counterfactual identity: its envelope must carry its OWN constants hash.
  const base = toolCall('essrt_versions').doc.meta.constantsHash;
  const cf = toolCall('essrt_counterfactual', { overrides: { 'earthOrbital.obliquityJ2000_deg': 23.5 } }).doc;
  if (cf.meta.constantsHash === base) failures.push('counterfactual via MCP served the DEFAULT hash');
}

// ── Failure modes an agent will hit ─────────────────────────────────────────
{
  const unknownTool = call('tools/call', { name: 'essrt_nope' });
  if (unknownTool?.error?.code !== -32602) failures.push(`unknown tool: ${JSON.stringify(unknownTool?.error)}`);
  const unknownMethod = call('resources/list');
  if (unknownMethod?.error?.code !== -32601) failures.push(`unknown method: ${JSON.stringify(unknownMethod?.error)}`);
  const invalid = /** @type {any} */ (dispatch({ id: 1, method: 'tools/list' }));   // missing jsonrpc
  if (invalid?.error?.code !== -32600) failures.push('invalid request not -32600');
  // A refused query surfaces the RFC 9457 problem with isError, not a crash.
  const ood = toolCall('essrt_epoch', { year: 600000000 });
  if (!ood.res.result.isError || ood.doc.status !== 422) failures.push(`out-of-domain via MCP: ${JSON.stringify(ood.doc).slice(0, 100)}`);
  const badWindow = toolCall('essrt_eclipses', { kind: 'solar' });
  if (!badWindow.res.result.isError || badWindow.doc.status !== 400) failures.push('eclipses without window not a 400 problem');
}

// ── Determinism: same tool call twice ⇒ byte-identical envelope ─────────────
{
  const a = toolCall('essrt_epoch', { year: 2000 }).res.result.content[0].text;
  const b = toolCall('essrt_epoch', { year: 2000 }).res.result.content[0].text;
  if (a !== b) failures.push('MCP tool call nondeterministic');
}

if (failures.length) {
  console.error(`mcp gates — ${failures.length} FAILURE(S):`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log('mcp gates — handshake + route/tool conformance (both directions) + 13 §7 queries end-to-end (envelope-verified) + counterfactual own-hash + error mapping + determinism: PASS');
