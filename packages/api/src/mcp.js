/**
 * MCP surface over the api handler (Phase 16) — the pure dispatcher.
 *
 * One service, two transports: server.js speaks HTTP, mcp-server.js speaks
 * MCP over stdio. Both delegate every query to the SAME `handle()` — no
 * physics, no route logic, no envelope construction here (adapters never
 * duplicate each other's surface, §2b — which is why this lives inside
 * packages/api rather than a sibling package that could not import it).
 *
 * The protocol layer is deliberately hand-rolled: the subset MCP requires
 * for a tools-only server (initialize / initialized / ping / tools/list /
 * tools/call over newline-delimited JSON-RPC 2.0) is small and stable, and
 * a zero-dependency implementation keeps the package's determinism gates
 * meaningful (the dispatcher is a pure function of the message).
 *
 * Every tool result is the api's envelope JSON verbatim (meta + data), so
 * an agent gets the same provenance contract as an HTTP consumer: model
 * version, hashes, timescale, input echo, citation. Errors surface the
 * RFC 9457 problem body with isError: true.
 */
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { createApi, ROUTE_TEMPLATES } from './app.js';
import { API_VERSION } from './envelope.js';

/** The MCP protocol revision this server implements. */
export const MCP_PROTOCOL_VERSION = '2025-06-18';

/** The contract beside this file — the ONE home of every served field's name and meaning. */
const OPENAPI = JSON.parse(readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));

/** The epoch sections and their fields, read off the contract's EpochRecord schema: a field's section is the
 *  bracketed tag that opens its description, so the tool's text cannot part from the served record (the API
 *  gate holds the tags to the handler's sections in both directions). @type {Map<string, string[]>} */
const EPOCH_SECTION_FIELDS = (() => {
  /** @type {Map<string, string[]>} */
  const m = new Map();
  for (const [field, p] of Object.entries(/** @type {Record<string, {description?: string}>} */ (OPENAPI.components.schemas.EpochRecord.properties))) {
    const tag = /^\[([A-Za-z]+)\]/.exec(p.description ?? '');
    if (!tag) continue;
    if (!m.has(tag[1])) m.set(tag[1], []);
    /** @type {string[]} */ (m.get(tag[1])).push(field);
  }
  return m;
})();
const EPOCH_SECTIONS_TEXT = [...EPOCH_SECTION_FIELDS].map(([section, fields]) => `${section}: ${fields.join(', ')}`).join('; ');

const SERVER_INFO = Object.freeze({ name: 'essrt-model', version: '0.1.0' });

/** Shared time-window properties for epoch-parameterized tools. */
const TIME_PROPS = {
  year: { type: 'number', description: 'single epoch as a model year (SI axis)' },
  jd: { type: 'number', description: 'single epoch as JD(TT)' },
  years: { type: 'string', description: 'comma-separated model years (max 10000)' },
  jds: { type: 'string', description: 'comma-separated JD(TT) epochs (max 10000)' },
  start: { type: 'number', description: 'range start (model year)' },
  stop: { type: 'number', description: 'range stop (model year)' },
  step: { type: 'number', description: 'range step in years (> 0)' },
};

/**
 * Tool registry: name → { description, inputSchema, request(args) }.
 * `request` maps validated tool arguments onto the SAME request shape the
 * HTTP transport uses; every route template must stay reachable through
 * some tool (the conformance gate diffs both directions).
 */
const TOOLS = Object.freeze({
  essrt_versions: {
    description: 'List ESSRT model releases: model version, constants/coefficients hashes, citation DOI, validity span.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'optional release id for the pinned record' } } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: a?.id ? `/${API_VERSION}/versions/${a.id}` : `/${API_VERSION}/versions` }),
    covers: ['/v1/versions', '/v1/versions/{id}'],
  },
  essrt_epoch: {
    description: 'Deep-time epoch quantities at year(s)/JD(s): length of day (lodRealSeconds — the observable solar day of date — and lodMeanSeconds, the tidal + GIA base), alpha, deltaT, sidereal- and tropical-year seconds, the three years counted in days in BOTH day units (…SiDays = SI days of 86,400 s, the IAU convention; …LodDays = solar days OF DATE on LOD_real, the count the rock record keeps — 365.24 today, ~402 at 380 Ma), the sidereal and stellar days of date with the Solar Day\'s layers (tidal baseline, tidal + GIA, + all cycles; LOD_real adds the core-mantle swing) and the dLOD/dt budget by channel in ms per century, Moon distance, the axial precession period of date T_p, the lunisolar clock\'s other periods (the apsidal T_aps and the perihelion-of-date T_peri with their ratios to T_p, the obliquity beat, the nodal period) and the astronomical unit of date. Valid ±500 Myr; refused outside, never extrapolated.',
    inputSchema: { type: 'object', properties: { ...TIME_PROPS, sections: { type: 'string', description: `comma-list of section names, default all — ${EPOCH_SECTIONS_TEXT}. A field's meaning: the contract's EpochRecord schema (packages/api/openapi.json) and packages/api/README.md; a value a published surface refuses at the epoch is null, never a fallback (the anomalistic and apsidal fields beyond ±2 Myr of J2000); the J2000 identities live in essrt_derivations.` } } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/epoch`, query: queryOf(a) }),
    covers: ['/v1/epoch'],
  },
  essrt_cardinal_points: {
    description: 'Solstice/equinox JD, right ascension and per-point year length at epoch(s). Types: SS, WS, VE, AE.',
    inputSchema: { type: 'object', properties: { ...TIME_PROPS, types: { type: 'string', description: 'comma-list of SS,WS,VE,AE' } } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/cardinal-points`, query: queryOf(a) }),
    covers: ['/v1/cardinal-points'],
  },
  essrt_cardinal_structure: {
    description: 'One-source cardinal STRUCTURE at epoch(s): per-point year length, equation-of-center crossing offset, the e(t)-proportional spread around the mean tropical year, and the ANOMALISTIC year from the engine ϖ(t) (all SI seconds), from the movement\'s own e(t)/ϖ(t) with the λ̇ (perturbation+GR) correction — the SERIES tier inside ±10 Myr when the server carries the governed series artifact (this deployment does; the mode tail serves beyond, and everywhere for package-only consumers). Absolute event dates are deliberately absent (per-renderer mean chain); essrt_cardinal_points is the certified cardinal tier for those. Types: SS, WS, VE, AE.',
    inputSchema: { type: 'object', properties: { ...TIME_PROPS, types: { type: 'string', description: 'comma-list of SS,WS,VE,AE' } } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/cardinal-structure`, query: queryOf(a) }),
    covers: ['/v1/cardinal-structure'],
  },
  essrt_earth: {
    description: 'Earth elements at epoch(s): obliquity (the hybrid integration on the banked N-body series — null beyond the series\' ±10 Myr, where the model has no obliquity of its own; never extrapolated), the cited mean obliquity of date (Farhat et al. 2022, to 4,429 Ma), the drawn-scene obliquity and its band (sceneObliquityDeg / sceneObliquityBand — the ONE tilt the simulator draws: the hybrid inside ±10 Myr, beyond it the cited mean carrying the hybrid\'s wobble about its beat mean; a rendering rule, not a claim), eccentricity, inclination, perihelion longitude, ascending node.',
    inputSchema: { type: 'object', properties: { ...TIME_PROPS } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/earth`, query: queryOf(a) }),
    covers: ['/v1/earth'],
  },
  essrt_moon: {
    description: 'The Moon at epoch(s): distance, the five months of date (sidereal, synodic, tropical, anomalistic, draconic), the perigee and node periods against the fixed stars with their beat, the free inclination to the Laplace plane (the chain\'s SI seconds and degrees; null beyond the cited history), the Cassini-state tilt of date, and the eclipse formula of date (eclipseFormula — the finders\' condition in closed form on the model\'s arguments of date): the next lunar and solar eclipse after the epoch (UT and TT instants, type, gamma in Earth radii), the recurrences of date (the node / anomaly / season month-count pairs; today\'s tritos, Saros, inex and Metonic where the pair is today\'s) and the eclipse statistics on the mean elements (eclipses per year by class, seasons per year — a band, never dated events), tagged by regime: certified inside the canon\'s span (−1999…+3000), reproducible beyond.',
    inputSchema: { type: 'object', properties: { ...TIME_PROPS } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/moon`, query: queryOf(a) }),
    covers: ['/v1/moon'],
  },
  essrt_rise_set: {
    description: 'Sunrise, sunset, moonrise, moonset and the two upper transits at a place on a civil date — the LOCAL MEAN day (midnight − λ/360 in UT), each instant as JD(UT), UT and local mean time (UT + λ/15; no civil zone, no daylight saving); the states normal / no-rise / no-set / always-up / always-down. The observer tier of @essrt/physics, held to seconds against astropy (tools/verify/rise-set.js). Era −8000..12000.',
    inputSchema: { type: 'object', properties: { lat: { type: 'number', description: 'latitude, degrees north' }, lon: { type: 'number', description: 'longitude, degrees east' }, date: { type: 'string', description: 'YYYY-MM-DD in the civil calendar (astronomical year: 0 = 1 BC)' }, body: { type: 'string', description: 'sun | moon | both (default both)' } }, required: ['lat', 'lon', 'date'] },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/observer/rise-set`, query: queryOf(a, ['lat', 'lon', 'date', 'body']) }),
    covers: ['/v1/observer/rise-set'],
  },
  essrt_bodies: {
    description: 'List the bodies (the seven planets of the model\'s N-body chain), or one body\'s structural record + elements at epoch(s) from that chain. Every payload carries the accuracy statement.',
    inputSchema: { type: 'object', properties: { body: { type: 'string', description: 'mercury..neptune; omit for the list' }, year: TIME_PROPS.year, jd: TIME_PROPS.jd } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: a?.body ? `/${API_VERSION}/bodies/${a.body}` : `/${API_VERSION}/bodies`, query: queryOf(a, ['year', 'jd']) }),
    covers: ['/v1/bodies', '/v1/bodies/{body}'],
  },
  essrt_values: {
    description: 'The rendered model-values registry: key list, or one rendered value by key.',
    inputSchema: { type: 'object', properties: { key: { type: 'string', description: 'registry key; omit for the key list' } } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: a?.key ? `/${API_VERSION}/values/${a.key}` : `/${API_VERSION}/values` }),
    covers: ['/v1/values', '/v1/values/{key}'],
  },
  essrt_derivations: {
    description: 'Structural derivation for a quantity: formula, period, doc pointer, registry key.',
    inputSchema: { type: 'object', properties: { quantity: { type: 'string', description: 'e.g. axialPrecession, inclinationPrecession, bondCycle' } }, required: ['quantity'] },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/derivations/${a.quantity}` }),
    covers: ['/v1/derivations/{quantity}'],
  },
  essrt_climate: {
    description: 'L1 orbital-forcing component (permil) at epoch(s) — the climate formula’s orbital layer, the engine’s own physical line set (docs/92).',
    inputSchema: { type: 'object', properties: { ...TIME_PROPS } },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/climate`, query: queryOf(a) }),
    covers: ['/v1/climate'],
  },
  essrt_cross_validation: {
    description: 'Model vs a published reference curve at epoch(s). Curves: obliquity-berger1978, eccentricity-berger1978, obliquity-la2004, eccentricity-la2004, deltat-stephenson2016.',
    inputSchema: { type: 'object', properties: { curve: { type: 'string' }, ...TIME_PROPS }, required: ['curve'] },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/cross-validation/${a.curve}`, query: queryOf(a) }),
    covers: ['/v1/cross-validation/{curve}'],
  },
  essrt_eclipses: {
    description: 'Geocentric eclipse search over a window (max 500 years): type, greatest-eclipse JD (UT axis, jdTT alongside), magnitudes, Moon distance. kind: solar or lunar. Window: startYear+stopYear or startJd+stopJd. Observer lat+lon (degrees, lon east-positive): lunar events gain geometric horizon visibility at maximum (moonAltitudeDeg, visible); solar events gain LOCAL CIRCUMSTANCES (the 20.3g location tier — local.kind none/partial/annular/total, Besselian magnitude, contact JDs, central duration; observer windows max 20 years; measured 6.3″ mean shadow-plane against NASA path-table centerlines). visibleOnly filters either kind.',
    inputSchema: { type: 'object', properties: { kind: { type: 'string', enum: ['solar', 'lunar'] }, startYear: { type: 'number' }, stopYear: { type: 'number' }, startJd: { type: 'number' }, stopJd: { type: 'number' }, lat: { type: 'number' }, lon: { type: 'number' }, visibleOnly: { type: 'boolean' } }, required: ['kind'] },
    request: (/** @type {any} */ a) => ({ method: 'GET', path: `/${API_VERSION}/eclipses/${a.kind}`, query: queryOf(a, ['startYear', 'stopYear', 'startJd', 'stopJd', 'lat', 'lon', 'visibleOnly']) }),
    covers: ['/v1/eclipses/{kind}'],
  },
  essrt_counterfactual: {
    description: 'Inject overridden constants (dotted paths, max 20) and evaluate the resulting solar system at a year. Outputs carry the counterfactual\'s OWN constants hash; validation targets are refused.',
    inputSchema: { type: 'object', properties: { overrides: { type: 'object', description: '{ "<dotted.path>": number }', additionalProperties: { type: 'number' } }, year: { type: 'number', default: 2000 } }, required: ['overrides'] },
    request: (/** @type {any} */ a) => ({ method: 'POST', path: `/${API_VERSION}/counterfactual`, body: JSON.stringify({ overrides: a.overrides, year: a.year }) }),
    covers: ['/v1/counterfactual'],
  },
});

/**
 * Project tool args onto an HTTP query object (strings, defined-only).
 * @param {any} a @param {string[]} [keys] @returns {Record<string, string>}
 */
function queryOf(a, keys) {
  /** @type {Record<string, string>} */
  const q = {};
  if (!a) return q;
  const allowed = keys ?? Object.keys(a).filter((k) => k !== 'kind' && k !== 'curve' && k !== 'quantity' && k !== 'body' && k !== 'key' && k !== 'id');
  for (const k of allowed) if (a[k] !== undefined) q[k] = String(a[k]);
  return q;
}

/** Route-template coverage of the tool registry (for the conformance gate).
 * @returns {string[]} */
export function toolCoveredRoutes() {
  return Object.values(TOOLS).flatMap((t) => t.covers);
}

/** @param {string|number|null} id @param {number} code @param {string} message */
const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
/** @param {string|number|null} id @param {unknown} result */
const rpcResult = (id, result) => ({ jsonrpc: '2.0', id, result });

/**
 * Create the MCP dispatcher: a pure function of the JSON-RPC message.
 * Notifications return null (nothing is written back).
 * @returns {{ dispatch: (message: any) => object | null, tools: typeof TOOLS }}
 */
export function createMcp() {
  const { handle } = createApi();

  /** @param {any} msg @returns {object | null} */
  const dispatch = (msg) => {
    if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      return rpcError(msg?.id ?? null, -32600, 'Invalid JSON-RPC 2.0 request.');
    }
    const { id, method, params } = msg;
    const isNotification = id === undefined;

    if (method === 'initialize') {
      return rpcResult(id, {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions: 'Deterministic queries over the ESSRT model. Every result is a provenance envelope: meta (model version, constants/coefficients hashes, timescale, input echo, citation DOI) + data. Out-of-domain epochs are refused, never extrapolated.',
      });
    }
    if (method === 'notifications/initialized') return null;
    if (method === 'ping') return rpcResult(id, {});
    if (isNotification) return null;   // unknown notifications are dropped, per spec

    if (method === 'tools/list') {
      return rpcResult(id, {
        tools: Object.entries(TOOLS).map(([name, t]) => ({
          name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      });
    }
    if (method === 'tools/call') {
      const name = params?.name;
      const tool = /** @type {Record<string, any>} */ (TOOLS)[name];
      if (!tool) return rpcError(id, -32602, `Unknown tool "${name}".`);
      let req;
      try { req = tool.request(params?.arguments ?? {}); } catch (e) {
        return rpcError(id, -32602, `Invalid arguments for "${name}": ${e instanceof Error ? e.message : e}`);
      }
      const res = handle(req);
      return rpcResult(id, {
        content: [{ type: 'text', text: res.body }],
        isError: res.status >= 400,
      });
    }
    return rpcError(id, -32601, `Method "${method}" not found.`);
  };

  return { dispatch, tools: TOOLS };
}

/** Route templates implemented by the HTTP handler — re-exported so the
 * conformance gate can assert tool coverage without importing app.js twice. */
export { ROUTE_TEMPLATES };
