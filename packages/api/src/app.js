/**
 * @essrt/api — the request handler (§7a slice 1).
 *
 * A pure function of the request: `createApi()` assembles the model once and
 * returns `handle({method, path, query, headers?})` → `{status, headers,
 * body}`. node:http wrapping lives in server.js; tests call `handle`
 * directly, so determinism is testable without sockets. No surface contains
 * physics — every number comes from the assembled model (boundaries-lint
 * enforced).
 *
 * Routes: /versions discovery + the slice-1 groups (epoch, cardinal-points,
 * earth, moon, bodies, values, derivations). The OpenAPI 3.1 contract lives
 * in ../openapi.json; the conformance gate keeps handler and contract equal.
 */
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { createModel, DEFAULT_CONSTANTS, FITTED_COEFFICIENTS, CANON_WINDOW_YEARS, RECURRENCE_DEFAULTS, moonAltitudeDegAt, OBSERVER_ERA_YEARS, OBSERVER_ERA_CODE, OBSERVER_ERA_REASON,
  riseSetAtDay, localMeanDayStartJDUT, localMeanTimeHours, utHours, calendarToJD } from '../../physics/src/index.js';
import { yearDayCountsOfModel } from '../../physics/src/earth/year-day-counts.cjs';
// Comparison curves from @essrt/reference (one-way: the api's
// cross-validation endpoints COMPARE against them, nothing more;
// migrated from @essrt/physics at its 4.0.0 major).
import * as curves from '../../reference/src/published-curves.cjs';
import { MODEL_VALUES, MODEL_VALUES_META } from '../../model-values/src/index.js';
import { envelope, API_VERSION } from './envelope.js';
import { problem, notFound, methodNotAllowed } from './problem.js';
import { parseEpochs } from './time.js';

/**
 * Route templates implemented by the handler — exported so the OpenAPI
 * conformance gate can diff handler vs contract in both directions.
 * @type {readonly string[]}
 */
export const ROUTE_TEMPLATES = Object.freeze([
  '/v1/versions',
  '/v1/versions/{id}',
  '/v1/epoch',
  '/v1/cardinal-points',
  '/v1/cardinal-structure',
  '/v1/earth',
  '/v1/moon',
  '/v1/bodies',
  '/v1/bodies/{body}',
  '/v1/values',
  '/v1/values/{key}',
  '/v1/derivations/{quantity}',
  '/v1/climate',
  '/v1/cross-validation/{curve}',
  '/v1/counterfactual',
  '/v1/eclipses/{kind}',
  '/v1/observer/rise-set',
]);

/** Cross-validation curves: model quantity vs the published reference. */
const CURVES = Object.freeze({
  'obliquity-berger1978': { published: curves.obliquityBerger1978, model: 'obliquityDeg', unit: 'deg' },
  'eccentricity-berger1978': { published: curves.eccBerger1978, model: 'eccentricity', unit: '' },
  'obliquity-la2004': { published: curves.obliquityLa2004, model: 'obliquityDeg', unit: 'deg' },
  'eccentricity-la2004': { published: curves.eccLa2004, model: 'eccentricity', unit: '' },
  'deltat-stephenson2016': { published: null, model: 'deltaTSeconds', unit: 's' },
});
const STEPHENSON_POLY = JSON.parse(readFileSync(new URL('../../../public/input/stephenson-2016-deltaT-polynomial.json', import.meta.url), 'utf8'));

/** Counterfactual limits: overrides count and value type. */
const MAX_OVERRIDES = 20;

/** The §9 honesty statement served with every planetary-position payload. */
const PLANET_ACCURACY = Object.freeze({
  statement: 'Structural-model geocentric elements. Planetary position residuals are 0.016°–0.090° vs JPL Horizons (1800–2200 AD) — suitable for visualisation, education and structural analysis; not for spacecraft navigation. Deep-time behaviour has no comparable reference.',
  residualDegRange: [0.016, 0.09],
  reference: 'JPL Horizons, 1800–2200 AD',
});

const PLANET_ELEMENT_FRAMES = Object.freeze({
  source: 'the model’s N-body Keplerian chain (the path the simulator renders), with the banked secular series beyond each planet’s measured handover boundary',
  perihelionLongitudeDeg: 'ecliptic longitude of perihelion, J2000 ecliptic and equinox',
  ascendingNodeInvPlaneDeg: 'ascending node on the model’s invariable plane, measured from the plane’s ascending node on the ICRF equator (the Souami & Souchay 2012 origin)',
  invPlaneInclinationDeg: 'inclination of the orbit plane to the model’s invariable plane',
  eccentricity: 'orbital eccentricity of date, the modulus of the chain’s secular eccentricity vector',
  epoch: 'the decimal year is read as the chain’s dynamical-time argument',
  record: 'the body’s structural inputs (IAU J2000 longitude of perihelion, Souami & Souchay 2012 node and inclination, DE440 eccentricity, the orbital-period input, the axial tilt), the DERIVED J2000 obliquity, and the two secular PERIODS 1,296,000/g and 1,296,000/s from the same chain — apsidal prograde positive, nodal regression negative. For a value at an epoch read the at[] rows.',
});

const EPOCH_SECTIONS = Object.freeze(['lod', 'alpha', 'deltaT', 'siderealYearSeconds', 'tropicalYearSeconds', 'yearLengthDays', 'dayLengths', 'moonDistanceKm', 'axialPrecessionYears', 'precessionPeriods']);
const CARDINAL_TYPES = Object.freeze(['SS', 'WS', 'VE', 'AE']);

/** Eclipse search: kinds and the per-request window cap (the finder scans
 * ~60 steps per synodic month, so cost is linear in the window). */
const ECLIPSE_KINDS = Object.freeze(['solar', 'lunar']);
const MAX_ECLIPSE_WINDOW_YEARS = 500;
// Solar OBSERVER requests run a per-event contact solver (±4 h scan +
// bisection on the full series) — bounded so one request stays interactive.
const MAX_SOLAR_LOCATION_WINDOW_YEARS = 20;

/**
 * @returns {{ handle: (req: {method: string, path: string, query?: Record<string, string>, body?: string}) => {status: number, headers: Record<string, string>, body: string}, model: ReturnType<typeof createModel> }}
 */
export function createApi() {
  // S3 tier unification: load the governed secular-series artifact so the
  // of-date year-length family (epoch sidereal, cardinal structure) runs
  // the SERIES tier — the same movement the browser renders (measured:
  // the mode tail alone is 6 s coarser on the anomalistic year at J2000).
  // The artifact lives in the repo's data/, not in the npm package; when
  // absent (a package-only consumer) the mode tail serves every epoch.
  let secularSeriesArtifact = null;
  try {
    secularSeriesArtifact = JSON.parse(readFileSync(
      new URL('../../../data/nbody-secular-series.json', import.meta.url), 'utf8'));
  } catch { /* package-only install: mode-tail tier */ }
  // PLAN 24 — the spin-axis checkpoint bank beside the series: a deep-epoch
  // read walks at most 250 kyr from the nearest banked state (bit-identical to
  // the full walk); absent, the full walk serves.
  let spinCheckpointsArtifact = null;
  try {
    spinCheckpointsArtifact = JSON.parse(readFileSync(
      new URL('../../../data/spin-axis-checkpoints.json', import.meta.url), 'utf8'));
  } catch { /* package-only install, or the bank not yet generated: the full walk */ }
  // PLAN 25 — the lunar cumulative bank: the lunar tables' coarse segment prefixes every
  // 250 kyr, so a deep lunar read integrates one segment at most (bit-identical to the
  // unseeded tables); absent, the tables integrate from J2000.
  let lunarCheckpointsArtifact = null;
  try {
    lunarCheckpointsArtifact = JSON.parse(readFileSync(
      new URL('../../../data/lunar-cumulative-checkpoints.json', import.meta.url), 'utf8'));
  } catch { /* package-only install, or the bank not yet generated */ }
  // PLAN 31 A2 — the obliquity beat table: the hybrid's beat band at every 1-Myr node (the
  // drawn-scene obliquity rule and the eclipse tier's ground mapping read it as a record of the
  // 41-sample instrument); absent, the instrument is read live — one region's walk per new node.
  let obliquityBeatTableArtifact = null;
  try {
    obliquityBeatTableArtifact = JSON.parse(readFileSync(
      new URL('../../../data/obliquity-beat-table.json', import.meta.url), 'utf8'));
  } catch { /* package-only install, or the table not yet generated */ }
  const model = createModel(undefined, { secularSeriesArtifact, spinCheckpointsArtifact, lunarCheckpointsArtifact, obliquityBeatTableArtifact });
  // The year's two day counts over the model's published reads (ONE home earth/year-day-counts, the binding
  // the website calculator shares) — the `yearLengthDays` section of /v1/epoch.
  const yearDayCounts = yearDayCountsOfModel(model);
  // The Solar Day's tidal baseline rides α at its CLIMATE MEAN — the GIA channel's own mean over the
  // last 3 Myr of glacial cycles, ⟨α⟩ = α₀ + (2/3)·J₂₀·⟨δJ₂/J₂₀⟩ (the simulator's "Tidal baseline"
  // row and the Solar Day chart's climate-detrended curve); the J2000 snapshot sits above it.
  const chain = model.deepTimeChain;
  const alphaClimateMean = DEFAULT_CONSTANTS.physicalConstants.earthMoiFactorJ2000
    + chain.alphaGia.alphaPerDeltaJ2Rel * chain.alphaGia.readings.mean3MyrRel;
  const id = model.identity;

  /** Derivations metadata: structural explanation per quantity (§7 "derivations"). */
  const DERIVATIONS = Object.freeze({
    // The Earth-cycle rows read the DYNAMICAL periods from the lunisolar surface (the same values the
    // registry keys carry); the two ΔT-stack rows read the shipped fitted periods. `status` is 'current'
    // for every served quantity: a period that is not published is not served (an unknown quantity is a 404).
    axialPrecession: { formula: 'T_p(J2000) = sid/(sid − trop), the of-date year laws at 2000', periodYears: model.epoch.axialPrecessionYearsAtYear(2000), doc: 'docs/110-calculation-map.md', registryKey: 'axialPrecYears', status: 'current' },
    inclinationPrecession: { formula: 'T_aps(J2000) = 360°/ϖ̇ — the ONE movement’s own apsidal rate of date at 2000, the perihelion against the stars', periodYears: model.lunisolar.apsidalPeriodYearsAtYear(2000), doc: 'docs/110-calculation-map.md', registryKey: 'inclPrecYears', status: 'current' },
    perihelionPrecession: { formula: 'T_peri(J2000) = 1/(1/T_p + 1/T_aps) — the perihelion-of-date beat of the one-family route at 2000', periodYears: model.lunisolar.periOfDatePeriodYearsAtYear(2000), doc: 'docs/110-calculation-map.md', registryKey: 'periPrecYears', status: 'current' },
    eclipticPrecession: { formula: 'T_s₃ = 1,296,000/|s₃| — the dominant nodal mode of Earth’s orbit from the banked deep secular modes', periodYears: model.lunisolar.nodalPeriodYears, doc: 'docs/110-calculation-map.md', registryKey: 'eclPrecYears', status: 'current' },
    obliquityCycle: { formula: 'T_obl(J2000) = 2π/(ψ̇ᵢₙ − |s₃|) — the obliquity beat of the spin axis’s inertial precession rate (the general precession plus the planetary mean; the rate the hybrid obliquity integrates on) against the nodal mode, at the J2000 instant (falsification leg 1). A dated record sees the beat of the pole rate’s mean over its own window — registry obliqCycleRealized*Years (40,927 yr over the LR04 record). The BAND (amplitude and period) is the deep-time claim, never the obliquity VALUE: measured (plan 26), the value is linearly sensitive at 450″ per 1e-6 of the precession constant at 100 Ma — /earth serves obliquityBand beside obliquityDeg inside the hybrid’s ±10-Myr domain', periodYears: model.lunisolar.obliquityBeatYearsAtYear(2000), doc: 'docs/110-calculation-map.md', registryKey: 'obliqCycleYears', status: 'current' },
    bondCycle: { formula: 'ΔT-stack component, period 1,466 yr stated in years (the shipped coefficients) — a fitted millennial line of the ΔT stack; the ~1.5-kyr oscillation is real', periodYears: FITTED_COEFFICIENTS.DT_STACK.bond.period_yr, doc: 'docs/104-millennial-rotation-swing.md', registryKey: 'bondYr', status: 'current' },
    hallstattCycle: { formula: 'ΔT-stack component, period 2,430 yr stated in years (the shipped coefficients) — a fitted millennial line of the ΔT stack', periodYears: FITTED_COEFFICIENTS.DT_STACK.hallstatt.period_yr, doc: 'docs/104-millennial-rotation-swing.md', registryKey: 'hallstattYr', status: 'current' },
  });

  const versionRecord = Object.freeze({
    modelVersion: id.modelVersion,
    status: 'current',
    constantsHash: id.constantsHash,
    coefficientsHash: id.coefficientsHash,
    citation: `doi:${id.preprintDoi}`,
    validitySpan: { minYear: -498e6, maxYear: 502e6, note: 'refused outside, never extrapolated; the deep-time chain (day length, Moon distance, clock) runs on the cited Earth–Moon distance history — Farhat et al. 2022, AstroGeo22 — to 4,429 Ma, the paleo gate tests it to 3.2 Ga, and this API serves ±500 Myr (the cited input); the hybrid obliquity (earth.obliquityDeg) is served inside the banked N-body series\' span only, ±10 Myr — null beyond, where the cited mean obliquity of date (earth.meanObliquityCitedDeg) stands; the drawn-scene obliquity (earth.sceneObliquityDeg, earth.sceneObliquityBand) is served at every epoch — the hybrid inside its domain, beyond it the cited mean carrying the hybrid\'s wobble about its beat mean: the one tilt the simulator draws, a rendering rule, not a claim' },
  });

  /** @param {Record<string, string>} query @returns {{ years: number[], echo: Record<string, unknown> } | { problem: {status: number, headers: Record<string, string>, body: string} }} */
  const epochs = (query) => parseEpochs(query, model.time);

  /** @param {number} year @param {string[]} sections @returns {Record<string, unknown>} */
  const epochRecord = (year, sections) => {
    /** @type {Record<string, unknown>} */
    const rec = { year, jd: model.time.jdFromYear(year) };
    // The 'lod' section names its day bases: the OBSERVABLE solar day of date
    // LOD_real (the simulator's Solar Day row, the registry's lodRealPhysical)
    // and the Layer-2 tidal + GIA mean day the deep-time law gives (the paleo
    // anchors' and the ΔT integrand's day).
    if (sections.includes('lod')) {
      rec.lodRealSeconds = model.epoch.lodRealSecondsAtYear(year);
      rec.lodMeanSeconds = model.epoch.lodSecondsAtYear(year);
    }
    if (sections.includes('alpha')) rec.alpha = model.epoch.alphaAtYear(year);
    if (sections.includes('deltaT')) rec.deltaTSeconds = model.epoch.deltaTSecondsAtYear(year);
    if (sections.includes('siderealYearSeconds')) rec.siderealYearSeconds = model.epoch.siderealYearSecondsAtYear(year);
    // The one-family mean tropical year of date (SI s) inside ±2 Myr, the
    // tidal-chain mean beyond.
    if (sections.includes('tropicalYearSeconds')) rec.tropicalYearSeconds = model.epoch.tropicalYearSecondsAtYear(year);
    // The three years of date COUNTED IN DAYS, in the two day units a reader may mean — SI days of
    // exactly 86,400 s (the IAU convention) and solar days OF DATE on LOD_real (the count the rock
    // record keeps: 365.24 today, ~402 at 380 Ma) — the simulator's Predictions "Model (SI days)" /
    // "Model (LOD days)" rows, over the SAME seconds and Solar Day this record serves (ONE home
    // earth/year-day-counts). The anomalistic pair is null beyond the one-family window, where the
    // apsidal line is not resolved.
    if (sections.includes('yearLengthDays')) {
      const L = yearDayCounts;
      const orNull = (/** @type {number} */ v) => (Number.isFinite(v) ? v : null);
      rec.tropicalYearSiDays = L.tropicalYearSiDaysAtYear(year);
      rec.tropicalYearLodDays = L.tropicalYearLodRealDaysAtYear(year);
      rec.siderealYearSiDays = L.siderealYearSiDaysAtYear(year);
      rec.siderealYearLodDays = L.siderealYearLodRealDaysAtYear(year);
      rec.anomalisticYearSiDays = orNull(L.anomalisticYearSiDaysAtYear(year));
      rec.anomalisticYearLodDays = orNull(L.anomalisticYearLodRealDaysAtYear(year));
    }
    // The DAYS of date beside the Solar Day the 'lod' section serves — the simulator's Predictions
    // "Days" and "Solar Day decomposition" folders, every value a READ of the model's published
    // surfaces (lengths.*, the deep-time chain): the sidereal and stellar days of date (the tropical
    // year in solar days of date and the RA projection on the published ε, one equinox turn per
    // T_p(t)); the Solar Day's layers under LOD_real — the tidal baseline (the tidal law with α at
    // its 3-Myr climate mean), tidal + GIA (α(t) of date), + all cycles (the ΔT stack's four flagged
    // lines without the core-mantle swing) — each with the ecliptic missing-motion term, LOD_real
    // itself (the fourth layer, + the swing) the 'lod' section's lodRealSeconds; and the dLOD/dt
    // budget in ms per century by channel — the Earth–Moon braking (tidal), the Sun's tide's
    // transfer (solar), α's rate (gia), the stack's and the swing's rates — with the three nets
    // (tidal + solar + gia; + the stack; + the swing = the observable's rate). A channel the chain
    // cannot read at an age is null, never 0.
    if (sections.includes('dayLengths')) {
      const tMa = model.epoch.yearToTMa(year);
      const orNull = (/** @type {number|null} */ v) => (v !== null && Number.isFinite(v) ? v : null);
      const eclipticTerm = chain.h5Correction(year);
      rec.siderealDaySeconds = model.lengths.siderealDaySeconds(year);
      rec.stellarDaySeconds = model.lengths.stellarDaySeconds(year);
      const tidalBaseline = chain.deepLod.lodSecondsAtAgeWithAlpha(tMa, alphaClimateMean);
      const tidalGia = chain.meanLodSecondsAtAge(tMa);
      rec.solarDayTidalBaselineSeconds = tidalBaseline === null ? null : tidalBaseline + eclipticTerm;
      rec.solarDayTidalGiaSeconds = tidalGia === null ? null : tidalGia + eclipticTerm;
      rec.solarDayAllCyclesSeconds = chain.computeLodKinematicSecondsAtEpoch(year) + eclipticTerm
        + chain.dtCycleLodCorrectionSum(year) - chain.resonatorSwingLodCorrection(year);
      const d = chain.dLodDtDecompositionAtAge(tMa);
      rec.dLodDtTidalMsPerCentury = orNull(d.tidal);
      rec.dLodDtSolarMsPerCentury = orNull(d.solar);
      rec.dLodDtGiaMsPerCentury = orNull(d.gia);
      rec.dLodDtStackMsPerCentury = orNull(d.stack);
      rec.dLodDtResonatorMsPerCentury = orNull(d.resonator);
      rec.dLodDtNetTidalGiaMsPerCentury = orNull(d.net_L2);
      rec.dLodDtNetAllCyclesMsPerCentury = orNull(d.net_L3);
      rec.dLodDtNetRealMsPerCentury = orNull(d.net_L4);
    }
    if (sections.includes('moonDistanceKm')) rec.moonDistanceKm = model.epoch.moonDistanceKmAtYear(year);
    // The of-date axial precession period: the one-family beat (the hybrid's
    // equinox regression) inside ±2 Myr, the composed lunisolar period of date
    // beyond; /v1/derivations carries the J2000 identity.
    if (sections.includes('axialPrecessionYears')) rec.axialPrecessionYears = model.epoch.axialPrecessionYearsAtYear(year);
    // The lunisolar clock's other faces of date (model.lunisolar — the simulator's Precession Periods
    // and Lunisolar folders; T_p itself is axialPrecessionYears above): the apsidal period T_aps (the
    // perihelion against the stars — the ONE movement's own apsidal rate; the panel's "Apsidal" row),
    // the perihelion-of-date period T_peri = 1/(1/T_p + 1/T_aps) (the equinox precession plus the
    // perihelion's motion — the panel's "Perihelion" row), their ratios to T_p, the obliquity beat
    // 2π/(ψ̇ᵢₙ(t) − |s₃|) at the instant (the shipped deep-time obliquity period, falsification leg 1),
    // the nodal period 1,296,000/|s₃| (an orbital quantity, fixed at every epoch; the simulator's
    // "Ecliptic Cycle" row is the node's of-date tangent on the invariable plane — a scene instrument)
    // and the astronomical unit of date, km (Earth's semi-major axis on the solar-mass law — Driver 2;
    // the panel's "Length of AU"). The apsidal family is published inside the one-family window only
    // (±2 Myr) — null beyond, a refusal, never a fallback.
    if (sections.includes('precessionPeriods')) {
      const L = model.lunisolar;
      rec.apsidalPeriodYears = L.apsidalPeriodYearsAtYear(year);
      rec.apsidalPerPrecession = L.apsidalPerPrecessionAtYear(year);
      rec.perihelionPeriodYears = L.periOfDatePeriodYearsAtYear(year);
      rec.perihelionPerPrecession = L.periOfDatePerPrecessionAtYear(year);
      rec.obliquityBeatYears = L.obliquityBeatYearsAtYear(year);
      rec.nodalPeriodYears = L.nodalPeriodYears;
      rec.astronomicalUnitKm = chain.meanAuAtAge(model.epoch.yearToTMa(year));
    }
    return rec;
  };

  /** CSV rendering for epoch time series. @param {Array<Record<string, unknown>>} rows @returns {string} */
  const toCsv = (rows) => {
    if (rows.length === 0) return '';
    const cols = Object.keys(rows[0]);
    const lines = [cols.join(',')];
    for (const r of rows) lines.push(cols.map((c) => String(r[c])).join(','));
    return lines.join('\n') + '\n';
  };

  /** @param {{method: string, path: string, query?: Record<string, string>}} req */
  const handle = (req) => {
    const method = req.method.toUpperCase();
    const path = req.path.replace(/\/+$/, '') || '/';
    const query = req.query ?? {};
    const get = () => method === 'GET';

    // ── /versions ───────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/versions`) {
      if (!get()) return methodNotAllowed(method, path);
      return envelope({ identity: id, inputEcho: { path }, data: { versions: [versionRecord], current: id.modelVersion } });
    }
    const versionMatch = path.match(new RegExp(`^/${API_VERSION}/versions/([A-Za-z0-9.\\-]+)$`));
    if (versionMatch) {
      if (!get()) return methodNotAllowed(method, path);
      if (versionMatch[1] !== id.modelVersion) return notFound(path);
      return envelope({ identity: id, inputEcho: { path, version: versionMatch[1] }, data: versionRecord, immutable: true });
    }

    // ── /epoch ──────────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/epoch`) {
      if (!get()) return methodNotAllowed(method, path);
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      const sections = query.sections ? query.sections.split(',') : [...EPOCH_SECTIONS];
      const unknown = sections.filter((s) => !EPOCH_SECTIONS.includes(s));
      if (unknown.length) {
        return problem(400, 'unknown-section', 'Unknown section', `No section(s): ${unknown.join(', ')}.`, { sections: EPOCH_SECTIONS });
      }
      const rows = t.years.map((y) => epochRecord(y, sections));
      if (query.format === 'csv') {
        return { status: 200, headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'public, max-age=300' }, body: toCsv(rows) };
      }
      return envelope({ identity: id, inputEcho: { path, ...t.echo, sections }, data: { epochs: rows } });
    }

    // ── /cardinal-points ────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/cardinal-points`) {
      if (!get()) return methodNotAllowed(method, path);
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      const types = query.types ? query.types.split(',') : [...CARDINAL_TYPES];
      const unknown = types.filter((s) => !CARDINAL_TYPES.includes(s));
      if (unknown.length) {
        return problem(400, 'unknown-cardinal-type', 'Unknown cardinal-point type', `No type(s): ${unknown.join(', ')}.`, { types: CARDINAL_TYPES });
      }
      const rows = t.years.map((y) => ({
        year: y,
        points: Object.fromEntries(types.map((type) => [type, {
          jd: model.cardinal.jd(y, type),
          raDeg: model.cardinal.raDeg(y, type),
          yearLengthDays: model.cardinal.yearLengthDays(y, type),
        }])),
      }));
      return envelope({ identity: id, inputEcho: { path, ...t.echo, types }, data: { years: rows } });
    }

    // ── /cardinal-structure ─────────────────────────────────────────────────
    // The one-source cardinal STRUCTURE — the equation-of-center layer
    // (per-point year lengths, crossing offsets, the e(t)-proportional
    // spread) on the movement's own e(t)/ϖ(t), valid at every epoch (mode
    // tier). Absolute event dates are DELIBERATELY absent — they need a
    // per-renderer mean-sun chain; /cardinal-points serves those.
    if (path === `/${API_VERSION}/cardinal-structure`) {
      if (!get()) return methodNotAllowed(method, path);
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      const types = query.types ? query.types.split(',') : [...CARDINAL_TYPES];
      const unknown = types.filter((s) => !CARDINAL_TYPES.includes(s));
      if (unknown.length) {
        return problem(400, 'unknown-cardinal-type', 'Unknown cardinal-point type', `No type(s): ${unknown.join(', ')}.`, { types: CARDINAL_TYPES });
      }
      const rows = t.years.map((y) => {
        const spread = model.cardinalStructure.spreadSeconds(y);
        return {
          year: y,
          meanTropicalYearSeconds: spread.meanSeconds,
          anomalisticYearSeconds: model.cardinalStructure.anomalisticYearSeconds(y),
          points: Object.fromEntries(types.map((type) => [type, {
            yearLengthSeconds: model.cardinalStructure.yearLengthSeconds(y, /** @type {any} */ (type)),
            eocOffsetSeconds: model.cardinalStructure.eocOffsetSeconds(y, /** @type {any} */ (type)),
            spreadSeconds: /** @type {Record<string, number>} */ (spread)[type],
          }])),
        };
      });
      return envelope({ identity: id, inputEcho: { path, ...t.echo, types }, data: { years: rows } });
    }

    // ── /earth ──────────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/earth`) {
      if (!get()) return methodNotAllowed(method, path);
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      // The hybrid obliquity is served inside the banked ζ series' span only
      // (±10 Myr) — beyond it the tail carries the Quaternary mean with no tidal evolution, which is
      // not a prediction; refused as null, never extrapolated. The cited mean obliquity of date
      // (Farhat et al. 2022's column, a Myr-scale mean) is served to the history's end, 4,429 Ma.
      const dom = model.earth.obliquityHybridDomainYears;
      const inObliquityDomain = (/** @type {number} */ y) => !dom || (y >= dom[0] && y <= dom[1]);
      // The obliquity BAND beside the value (plan 26): one beat period's min/max about the year — the
      // quantity the model predicts at depth; the value is linearly sensitive at 450″ per 1e-6 of the
      // precession constant at 100 Ma, so beyond ~20 Myr it is the integration on its inputs, not a claim.
      const rows = t.years.map((y) => ({
        year: y,
        obliquityDeg: inObliquityDomain(y) ? model.earth.obliquityDeg(y) : null,
        obliquityBand: inObliquityDomain(y) ? model.earth.obliquityBandAt(y) : null,
        meanObliquityCitedDeg: model.earth.meanObliquityCitedDeg(y),
        // PLAN 31 A2 — the ONE tilt the simulator draws (ONE home earth/scene-obliquity, doc 111
        // §1.44): the hybrid inside its domain (bit-identical to obliquityDeg there), beyond it the
        // cited mean of date carrying the hybrid's own wobble about its beat mean, handed over C¹
        // across 10 Myr past the edge. Served so a reader of this API and a viewer of the scene see
        // the same tilt at every age — a RENDERING RULE, never a claim: the deep obliquity VALUE is a
        // band. The band's centre IS the cited mean, its min/max the hybrid's swing about it,
        // hybridMeanDeg the hybrid's own beat mean (the Quaternary 23.2–23.4° at every age — the
        // integration carries no tidal evolution of its mean).
        sceneObliquityDeg: model.earth.sceneObliquityDeg(y),
        sceneObliquityBand: model.earth.sceneObliquityBandAt(y),
        eccentricity: model.earth.eccentricity(y),
        inclinationDeg: model.earth.inclinationDeg(y),
        perihelionLongitudeDeg: model.earth.perihelionLongitudeDeg(y),
        ascendingNodeDeg: model.earth.ascendingNodeDeg(y),
      }));
      return envelope({ identity: id, inputEcho: { path, ...t.echo }, data: { years: rows } });
    }

    // ── /moon ───────────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/moon`) {
      if (!get()) return methodNotAllowed(method, path);
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      // PLAN 33 — the eclipse formula of date rides the Moon rows (the /earth obliquity rider's
      // pattern): the next lunar and solar eclipse after the epoch's instant, the recurrences and
      // the statistics on the mean elements of date, tagged by regime — 'certified' inside the
      // canon's span (−1999…+3000), 'reproducible' beyond, where the statistics are the prediction.
      // ONE home @essrt/physics eclipse/formula (the finders classify with the same geometry).
      const F = model.eclipse.formula;
      /** @param {ReturnType<typeof F.nextEclipseAfter>} e */
      const pick = (e) => e === null ? null : {
        k: e.k, jdUT: e.jdUT, jdTT: e.jdTT, deltaTSeconds: e.deltaTSeconds, jdSyzygyUT: e.jdSyzygyUT,
        type: e.type, gamma: e.gamma, betaDeg: e.betaDeg, nodeDistanceDeg: e.nodeDistanceDeg,
        moonDistanceKm: e.moonDistanceKm, sunDistanceKm: e.sunDistanceKm, regime: e.regime,
        ...(e.magnitudeUmbral !== undefined ? { magnitudeUmbral: e.magnitudeUmbral, magnitudePenumbral: e.magnitudePenumbral } : {}),
        ...(e.moonSunRatio !== undefined ? { moonSunRatio: e.moonSunRatio } : {}),
      };
      /** @param {number} y */
      const eclipseFormulaAtYear = (y) => {
        const jdTT = model.time.positionYearToJDTT(y), jdUT = model.time.positionYearToJDUT(y);
        if (jdTT === null || jdUT === null || !Number.isFinite(jdTT) || !Number.isFinite(jdUT)) return null;
        return {
          regime: F.regimeAt(jdTT),
          certifiedWindowYears: F.certifiedWindowYears,
          nextLunar: pick(F.nextEclipseAfter(jdUT, 'lunar')),
          nextSolar: pick(F.nextEclipseAfter(jdUT, 'solar')),
          recurrences: F.recurrencesAt(jdTT),
          statistics: F.statisticsAt(jdTT),
        };
      };
      // The month chain of date (deltat/deep-time-chain → moon/month-chain, the simulator's Moon rows): the
      // five months, the perigee and node periods against the fixed stars (the Laplace regime's published
      // form) and the beat of the anomalistic and draconic months, in SI SECONDS — the chain's own unit; a
      // reader counting them in solar days of date divides by /v1/epoch's lodMeanSeconds, as the simulator
      // does. Null beyond the cited histories, never a fallback. The equinox-of-date variants are frame
      // arithmetic on T_p (axialPrecessionYears): node 1/(1/T − 1/T_p), perigee 1/(1/T + 1/T_p).
      /** @param {number|null} v */
      const orNull = (v) => (v === null || !Number.isFinite(v) ? null : v);
      const rows = t.years.map((y) => {
        const tMa = model.epoch.yearToTMa(y);
        return {
          year: y,
          distanceKm: model.moon.distanceKmAtYear(y),
          distanceCorrectedKm: orNull(model.moon.distanceCorrectedKmAtYear(y)),
          siderealMonthDays: model.moon.siderealMonthDaysAtYear(y),
          siderealMonthSeconds: orNull(chain.meanMoonSiderealMonthAtAge(tMa)),
          synodicMonthSeconds: orNull(chain.meanSynodicMonthAtAge(tMa)),
          tropicalMonthSeconds: orNull(chain.meanTropicalMonthAtAge(tMa)),
          anomalisticMonthSeconds: orNull(chain.meanAnomalisticMonthAtAge(tMa)),
          draconicMonthSeconds: orNull(chain.meanNodalMonthAtAge(tMa)),
          perigeePrecessionSeconds: orNull(chain.meanLunarPerigeePrecessionAtAge(tMa)),
          nodeRegressionSeconds: orNull(chain.meanLunarNodePrecessionAtAge(tMa)),
          apsidalMeetsNodalSeconds: orNull(chain.meanApsidalMeetsNodalAtAge(tMa)),
          freeInclinationDeg: orNull(chain.meanLunarFreeInclinationDegAtAge(tMa)),
          // PLAN 31 B — the Moon's axial tilt of date: the Cassini state on the regime of date with its band
          // and its occupied state (ONE home @essrt/physics moon/cassini-state); null beyond the cited history
          axialTiltOfDate: model.moon.axialTiltAtYear(y),
          eclipseFormula: eclipseFormulaAtYear(y),
        };
      });
      return envelope({
        identity: id,
        inputEcho: { path, ...t.echo },
        data: {
          years: rows,
          note: 'eclipseFormula is the eclipse formula of date (the finders\' condition in closed form on the model\'s arguments of date; @essrt/physics eclipse/formula): nextLunar / nextSolar the first eclipse after the epoch\'s instant (jdUT on the UT axis, jdTT with the model deltaT, jdSyzygyUT the opposition/conjunction; gamma in Earth radii, signed for lunar; the lunar magnitudes, the solar Moon/Sun ratio), recurrences the primitive (months, cycles) pairs of date whose node / anomaly / Sun-longitude shift per cycle is within ' + RECURRENCE_DEFAULTS.nodeTolDeg + ' / ' + RECURRENCE_DEFAULTS.anomalyTolDeg + ' / ' + RECURRENCE_DEFAULTS.yearTolDeg + ' degrees, searched to ' + RECURRENCE_DEFAULTS.maxSynodicMonths + ' synodic months (today\'s names where the pair is today\'s — tritos, Saros, inex, Metonic), statistics the eclipses per year by class on the MEAN elements of date — a band, never a count of dated events (flagged approximate inside the Laplace-plane regime); axialTiltOfDate the Moon\'s Cassini state of date (the obliquity to its orbit normal, signed — negative today\'s state 2 —, the tilt to the Laplace pole, the occupied state, the band of the figure\'s and the inclination\'s readings; a labelled band, never a dated event). regime: "certified" inside the NASA Five Millennium Canon span (' + CANON_WINDOW_YEARS.min + '..' + CANON_WINDOW_YEARS.max + '), where the formula is gated to minutes against dated records; "reproducible" beyond, where the Moon\'s phase in its orbit is the model\'s and the statistics are the prediction.',
        },
      });
    }

    // ── /bodies ─────────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/bodies`) {
      if (!get()) return methodNotAllowed(method, path);
      return envelope({
        identity: id,
        inputEcho: { path },
        data: { bodies: model.planets.keys, accuracy: PLANET_ACCURACY },
      });
    }
    const bodyMatch = path.match(new RegExp(`^/${API_VERSION}/bodies/([a-z]+)$`));
    if (bodyMatch) {
      if (!get()) return methodNotAllowed(method, path);
      const key = bodyMatch[1];
      const record = model.planets.record(key);
      if (!record) {
        return problem(404, 'unknown-body', 'Unknown body', `No body "${key}".`, { bodies: model.planets.keys, instance: path });
      }
      const t = query.year !== undefined || query.jd !== undefined ? epochs(query) : { years: [2000], echo: { year: 2000, defaulted: true } };
      if ('problem' in t) return t.problem;
      const atYears = t.years.map((y) => ({
        year: y,
        perihelionLongitudeDeg: model.planets.perihelionLongitudeDeg(key, y),
        ascendingNodeInvPlaneDeg: model.planets.ascendingNodeInvPlaneDeg(key, y),
        invPlaneInclinationDeg: model.planets.invPlaneInclinationDeg(key, y),
        eccentricity: model.planets.eccentricity(key, y),
      }));
      return envelope({
        identity: id,
        inputEcho: { path, body: key, ...t.echo },
        data: {
          body: key, record, at: atYears, accuracy: PLANET_ACCURACY,
          // the elements' source and frames (the N-body chain, as the simulator renders)
          frames: PLANET_ELEMENT_FRAMES,
        },
      });
    }

    // ── /values ─────────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/values`) {
      if (!get()) return methodNotAllowed(method, path);
      return envelope({
        identity: id,
        inputEcho: { path },
        data: { keyCount: MODEL_VALUES_META.keyCount, coefficients: MODEL_VALUES_META.coefficients, keys: Object.keys(MODEL_VALUES).sort() },
      });
    }
    const valueMatch = path.match(new RegExp(`^/${API_VERSION}/values/([A-Za-z0-9_]+)$`));
    if (valueMatch) {
      if (!get()) return methodNotAllowed(method, path);
      const key = valueMatch[1];
      const value = /** @type {Record<string, string>} */ (MODEL_VALUES)[key];
      if (value === undefined) {
        return problem(404, 'unknown-value-key', 'Unknown value key', `No registry key "${key}".`, { instance: path });
      }
      return envelope({ identity: id, inputEcho: { path, key }, data: { key, value } });
    }

    // ── /climate ────────────────────────────────────────────────────────────
    if (path === `/${API_VERSION}/climate`) {
      if (!get()) return methodNotAllowed(method, path);
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      const rows = t.years.map((y) => ({ year: y, l1OrbitalPermil: model.climate.l1OrbitalPermil(y) }));
      return envelope({ identity: id, inputEcho: { path, ...t.echo }, data: { years: rows, note: 'L1 orbital forcing component (permil) — the climate formula’s orbital layer, the engine’s own physical line set (docs/92).' } });
    }

    // ── /cross-validation ───────────────────────────────────────────────────
    const curveMatch = path.match(new RegExp(`^/${API_VERSION}/cross-validation/([a-z0-9\\-]+)$`));
    if (curveMatch) {
      if (!get()) return methodNotAllowed(method, path);
      const curveKey = curveMatch[1];
      const curve = /** @type {Record<string, any>} */ (CURVES)[curveKey];
      if (!curve) {
        return problem(404, 'unknown-curve', 'Unknown cross-validation curve', `No curve "${curveKey}".`, { curves: Object.keys(CURVES), instance: path });
      }
      const t = epochs(query);
      if ('problem' in t) return t.problem;
      const rows = t.years.map((y) => {
        const modelValue = curve.model === 'deltaTSeconds' ? model.epoch.deltaTSecondsAtYear(y)
          : curve.model === 'obliquityDeg' ? model.earth.obliquityDeg(y)
            : model.earth.eccentricity(y);
        const published = curveKey === 'deltat-stephenson2016'
          ? curves.stephensonDeltaT(y, STEPHENSON_POLY)
          : curve.published(y);
        return { year: y, model: modelValue, published, delta: published === null ? null : modelValue - published };
      });
      return envelope({ identity: id, inputEcho: { path, curve: curveKey, ...t.echo }, data: { curve: curveKey, unit: curve.unit, years: rows, note: 'The model is the source; the published curve is the comparison reference (cross-validate in one place).' } });
    }

    // ── /counterfactual (POST) ──────────────────────────────────────────────
    if (path === `/${API_VERSION}/counterfactual`) {
      if (method !== 'POST') return methodNotAllowed(method, path);
      /** @type {any} */
      let parsed;
      try { parsed = JSON.parse(/** @type {any} */ (req).body ?? ''); } catch {
        return problem(400, 'invalid-json', 'Invalid JSON body', 'The request body must be a JSON object.');
      }
      const overrides = parsed?.overrides;
      const year = Number(parsed?.year ?? 2000);
      if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) {
        return problem(400, 'invalid-counterfactual', 'Invalid counterfactual request', 'Body must be { "overrides": { "<dotted.path>": number }, "year": <number> }.');
      }
      const entries = Object.entries(overrides);
      if (entries.length === 0 || entries.length > MAX_OVERRIDES) {
        return problem(422, 'override-count', 'Override count out of range', `1..${MAX_OVERRIDES} overrides supported.`, { maxOverrides: MAX_OVERRIDES });
      }
      const altered = JSON.parse(JSON.stringify(DEFAULT_CONSTANTS));
      for (const [dotted, value] of entries) {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          return problem(422, 'invalid-override-value', 'Override values must be finite numbers', `"${dotted}" is ${typeof value}.`);
        }
        const parts = dotted.split('.');
        let node = altered;
        for (let i = 0; i < parts.length - 1; i++) {
          node = node?.[parts[i]];
          if (node === undefined || node === null || typeof node !== 'object') {
            return problem(422, 'unknown-override-path', 'Unknown constants path', `"${dotted}" does not exist in the injectable constants.`, { path: dotted });
          }
        }
        const leaf = parts[parts.length - 1];
        if (typeof node[leaf] !== 'number') {
          return problem(422, 'unknown-override-path', 'Unknown constants path', `"${dotted}" does not name a numeric constant.`, { path: dotted });
        }
        node[leaf] = value;
      }
      /** @type {ReturnType<typeof createModel>} */
      let cf;
      // NO bank here: the checkpoints are the SHIPPED context's walk; an altered constant
      // changes α(t) and the counterfactual must walk its own (createModel ignores the
      // bank under altered constants or laws anyway — the guard in index.js).
      try { cf = createModel(altered, { secularSeriesArtifact }); } catch (e) {
        return problem(422, 'validation-target-injection', 'Validation targets cannot be injected', String(e instanceof Error ? e.message : e));
      }
      const data = {
        overrides,
        year,
        // The counterfactual reports the PHYSICAL periods of date.
        periodsYears: {
          axialPrecession: cf.epoch.axialPrecessionYearsAtYear(year),
          apsidal: cf.lunisolar.apsidalPeriodYearsAtYear(year),
          perihelionOfDate: cf.lunisolar.periOfDatePeriodYearsAtYear(year),
        },
        epoch: { lodRealSeconds: cf.epoch.lodRealSecondsAtYear(year), lodMeanSeconds: cf.epoch.lodSecondsAtYear(year), deltaTSeconds: cf.epoch.deltaTSecondsAtYear(year) },
        earth: {
          // the hybrid inside the ζ series' span only; the cited mean beside it
          obliquityDeg: (!cf.earth.obliquityHybridDomainYears || (year >= cf.earth.obliquityHybridDomainYears[0] && year <= cf.earth.obliquityHybridDomainYears[1])) ? cf.earth.obliquityDeg(year) : null,
          meanObliquityCitedDeg: cf.earth.meanObliquityCitedDeg(year),
          eccentricity: cf.earth.eccentricity(year),
          inclinationDeg: cf.earth.inclinationDeg(year),
        },
      };
      const res = envelope({ identity: cf.identity, inputEcho: { path, overrides, year }, data });
      res.headers['cache-control'] = 'no-store';
      return res;
    }

    // ── /eclipses ───────────────────────────────────────────────────────────
    // Geocentric eclipse search over a JD window. The finder axis is JD(UT):
    // the model applies its own UT→TT internally, so the results carry both
    // jd (UT) and jdTT. Ground tracks are a documented non-goal: the umbra
    // path conventions navigate the scene scaffold, which never enters the
    // package (§2h).
    //
    // Observer tier (lunar only): the geometric Moon altitude at JD(UT) — the
    // module's moonAltitudeDegAt (the ONE function; the lunar-alignment gate's
    // site rows read it too).
    const eclipseMatch = path.match(new RegExp(`^/${API_VERSION}/eclipses/([a-z]+)$`));
    if (eclipseMatch) {
      if (!get()) return methodNotAllowed(method, path);
      const kind = eclipseMatch[1];
      if (!ECLIPSE_KINDS.includes(kind)) {
        return problem(404, 'unknown-eclipse-kind', 'Unknown eclipse kind', `No eclipse kind "${kind}".`, { kinds: ECLIPSE_KINDS, instance: path });
      }
      const hasYears = query.startYear !== undefined || query.stopYear !== undefined;
      const hasJds = query.startJd !== undefined || query.stopJd !== undefined;
      if (hasYears === hasJds) {
        return problem(400, 'invalid-eclipse-window', 'Invalid search window', 'Provide exactly one of startYear+stopYear (model years) or startJd+stopJd (JD, UT axis).');
      }
      let jdStart, jdEnd;
      /** @type {Record<string, number>} */
      let echo;
      if (hasYears) {
        const a = Number(query.startYear), b = Number(query.stopYear);
        if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) {
          return problem(400, 'invalid-eclipse-window', 'Invalid search window', 'startYear and stopYear must be finite numbers with stopYear > startYear.');
        }
        jdStart = model.time.jdFromYear(a);
        jdEnd = model.time.jdFromYear(b);
        echo = { startYear: a, stopYear: b };
      } else {
        jdStart = Number(query.startJd);
        jdEnd = Number(query.stopJd);
        if (!Number.isFinite(jdStart) || !Number.isFinite(jdEnd) || jdEnd <= jdStart) {
          return problem(400, 'invalid-eclipse-window', 'Invalid search window', 'startJd and stopJd must be finite numbers with stopJd > startJd.');
        }
        echo = { startJd: jdStart, stopJd: jdEnd };
      }
      const windowYears = (jdEnd - jdStart) / 365.25;
      if (windowYears > MAX_ECLIPSE_WINDOW_YEARS) {
        return problem(422, 'window-too-large', 'Search window too large', `Maximum ${MAX_ECLIPSE_WINDOW_YEARS} years per request; got ${Math.round(windowYears)}.`, { maxYears: MAX_ECLIPSE_WINDOW_YEARS });
      }
      if (model.time.yearFromJD(jdStart) < -498e6 || model.time.yearFromJD(jdEnd) > 502e6) {
        return problem(422, 'outside-validity', 'Epoch outside model validity', 'The search window must lie within the model validity span.', { minYear: -498e6, maxYear: 502e6 });
      }
      // Observer params. Lunar: horizon visibility. Solar: local
      // circumstances on the 20.3g location tier (physics
      // eclipse/besselian.cjs — shadow geometry on the FULL shared series
      // at the model's absolute TT; measured 6.3″ mean / 9.1″ max
      // shadow-plane against 15 NASA path-table centerline points, within
      // every NASA path half-width).
      const hasLat = query.lat !== undefined, hasLon = query.lon !== undefined;
      /** @type {{latDeg:number, lonDeg:number}|null} */
      let observer = null;
      if (hasLat || hasLon) {
        if (!hasLat || !hasLon) {
          return problem(400, 'invalid-observer', 'Invalid observer', 'Provide both lat and lon (degrees, lon east-positive), or neither.');
        }
        const lat = Number(query.lat), lon = Number(query.lon);
        if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
          return problem(400, 'invalid-observer', 'Invalid observer', 'lat must be in [-90, 90] and lon in [-180, 180] (degrees, lon east-positive).');
        }
        if (model.time.yearFromJD(jdStart) < OBSERVER_ERA_YEARS.min || model.time.yearFromJD(jdEnd) > OBSERVER_ERA_YEARS.max) {
          return problem(422, 'observer-outside-era', 'Observer tier outside supported era', OBSERVER_ERA_REASON, { minYear: OBSERVER_ERA_YEARS.min, maxYear: OBSERVER_ERA_YEARS.max });
        }
        if (kind === 'solar' && windowYears > MAX_SOLAR_LOCATION_WINDOW_YEARS) {
          return problem(422, 'location-window-too-large', 'Location window too large', `Solar local circumstances run a per-event contact solver; maximum ${MAX_SOLAR_LOCATION_WINDOW_YEARS} years per observer request.`, { maxYears: MAX_SOLAR_LOCATION_WINDOW_YEARS });
        }
        observer = { latDeg: lat, lonDeg: lon };
      }
      const visibleOnly = query.visibleOnly === 'true';
      if (visibleOnly && !observer) {
        return problem(400, 'invalid-observer', 'Invalid observer', 'visibleOnly requires lat and lon.');
      }
      const events = kind === 'solar'
        ? model.eclipse.findSolarInRange(jdStart, jdEnd)
        : model.eclipse.findLunarInRange(jdStart, jdEnd);
      let rows = events.map((e) => {
        const deltaT = model.eclipse.deltaTSecondsAtJD(e.jd);
        return { ...e, jdTT: e.jd + deltaT / 86400, deltaTSeconds: deltaT };
      });
      /** @type {number|undefined} */
      let visibleCount;
      if (observer) {
        const obs = observer;
        rows = kind === 'solar'
          ? rows.map((e) => {
            const lc = model.eclipse.solarLocalCircumstances(e.jd, obs.latDeg, obs.lonDeg);
            return {
              ...e,
              local: {
                kind: lc.kind,
                magnitude: lc.magnitude,
                maxJd: lc.maxJd,
                contacts: lc.contacts,
                centralDurationSeconds: lc.centralDurationSeconds,
              },
              visible: lc.kind !== 'none',
            };
          })
          : rows.map((e) => {
            const alt = moonAltitudeDegAt(model, e.jd, obs.latDeg, obs.lonDeg);
            return { ...e, moonAltitudeDeg: alt, visible: alt > 0 };
          });
        visibleCount = rows.filter((e) => /** @type {any} */ (e).visible).length;
        if (visibleOnly) rows = rows.filter((e) => /** @type {any} */ (e).visible);
      }
      return envelope({
        identity: id,
        inputEcho: { path, kind, ...echo, ...(observer ? { lat: observer.latDeg, lon: observer.lonDeg, visibleOnly } : {}) },
        timescale: 'UT',
        data: {
          kind,
          jdStart,
          jdEnd,
          count: rows.length,
          ...(visibleCount !== undefined ? { visibleCount } : {}),
          events: rows,
          note: observer
            ? (kind === 'solar'
              ? 'Geocentric elements at greatest eclipse plus observer LOCAL CIRCUMSTANCES (the 20.3g location tier): local.kind none/partial/annular/total, Besselian magnitude (>1 inside totality), max/contact JDs on the UT axis (C1/C4 penumbral, C2/C3 central), central duration in seconds. Shadow geometry on the full shared series at the model absolute deltaT; measured 6.3 arcsec mean / 9.1 arcsec max shadow-plane against 15 NASA path-table centerline points (12-20 km ground, within every NASA path half-width). Sea-level geometric contacts: no refraction, no lunar-limb profile.'
              : 'Geocentric elements at greatest eclipse (opposition for lunar). jd is on the UT axis; jdTT adds the model deltaT. moonAltitudeDeg/visible are GEOMETRIC horizon visibility at maximum eclipse (no refraction or topocentric parallax, ~±1° band near the horizon).')
            : 'Geocentric elements at greatest eclipse (minimum-gamma for solar, opposition for lunar). jd is on the UT axis; jdTT adds the model deltaT. Geocentric-only rows carry no ground track; pass lat/lon for solar local circumstances (the 20.3g tier) or lunar horizon visibility.',
        },
      });
    }

    // ── /observer/rise-set (plan 66 D) ──────────────────────────────────────
    // The Sun's and the Moon's rise, set and upper transit at a place on a civil
    // date's LOCAL MEAN day (midnight − λ/360 in UT): the observer tier of
    // @essrt/physics (packages/physics/src/observer/ — the geometric altitude on
    // the model's apparent places of date, Meeus's standard thresholds, the
    // Moon's on its parallax of date), held to seconds against astropy by
    // tools/verify/rise-set.js. Times as JD(UT), UT and local mean time
    // (UT + λ/15 — civil zones and daylight saving are not modelled).
    if (path === `/${API_VERSION}/observer/rise-set`) {
      if (!get()) return methodNotAllowed(method, path);
      const lat = Number(query.lat), lon = Number(query.lon);
      if (query.lat === undefined || query.lon === undefined || !Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
        return problem(400, 'invalid-observer', 'Invalid observer', 'Provide lat in [-90, 90] and lon in [-180, 180] (degrees, lon east-positive).');
      }
      const dm = typeof query.date === 'string' ? query.date.match(/^(-?\d{1,7})-(\d{1,2})-(\d{1,2})$/) : null;
      const yy = dm ? Number(dm[1]) : NaN, mm = dm ? Number(dm[2]) : NaN, dd = dm ? Number(dm[3]) : NaN;
      if (!dm || mm < 1 || mm > 12 || dd < 1 || dd > 31) {
        return problem(400, 'invalid-date', 'Invalid date', 'Provide date as YYYY-MM-DD in the civil calendar (Julian before 1582-10-15, Gregorian from it; an astronomical year: 0 = 1 BC, -1 = 2 BC).');
      }
      const body = query.body ?? 'both';
      if (body !== 'sun' && body !== 'moon' && body !== 'both') {
        return problem(400, 'invalid-body', 'Invalid body', 'body is sun, moon or both (the default).');
      }
      const jdUTStart = localMeanDayStartJDUT(calendarToJD(yy, mm, dd), lon);
      if (model.time.engineYearFromJDUT(jdUTStart) < OBSERVER_ERA_YEARS.min || model.time.engineYearFromJDUT(jdUTStart + 1) > OBSERVER_ERA_YEARS.max) {
        return problem(422, OBSERVER_ERA_CODE, 'Observer tier outside supported era', OBSERVER_ERA_REASON, { minYear: OBSERVER_ERA_YEARS.min, maxYear: OBSERVER_ERA_YEARS.max });
      }
      /** @param {number} h @returns {string} */
      const hms = (h) => { const s = Math.round(h * 3600) % 86400; return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
      /** @param {number|null} jd */
      const instant = (jd) => (jd === null ? null : { jdUT: jd, ut: hms(utHours(jd)), localMeanTime: hms(localMeanTimeHours(jd, lon)) });
      /** @type {Record<string, unknown>} */
      const bodies = {};
      /** @type {('sun'|'moon')[]} */
      const bodyList = body === 'both' ? ['sun', 'moon'] : [/** @type {'sun'|'moon'} */ (body)];
      for (const b of bodyList) {
        const r = riseSetAtDay(model, jdUTStart, lat, lon, b);
        bodies[b] = { state: r.state, rise: instant(r.rise), set: instant(r.set), transit: instant(r.transit), transitAltitudeDeg: r.transitAltitudeDeg, thresholdDeg: r.thresholdDeg, rises: r.rises, sets: r.sets };
      }
      return envelope({
        identity: id,
        inputEcho: { path, lat, lon, date: query.date, body },
        timescale: 'UT',
        data: {
          date: query.date, latDeg: lat, lonDeg: lon,
          localMeanDayStartJdUT: jdUTStart, localMeanOffsetHours: lon / 15,
          bodies,
          note: 'The civil date\'s LOCAL MEAN day (midnight − λ/360 in UT). Geometric altitude on the model\'s apparent places of date with the standard rise/set thresholds (Meeus ch. 15: the Sun\'s upper limb at the refracted horizon, −0°50′; the Moon\'s 0.7275 π − 34′ on its parallax of date); the transit is the meridian passage. localMeanTime = UT + λ/15 — no civil zone, no daylight saving. state: normal / no-rise / no-set (the Moon skips one event about once a month) / always-up / always-down; the Moon\'s transit is null on its transit-less day. Held to seconds against astropy (tools/verify/rise-set.js); era −8000..12000.',
        },
      });
    }

    // ── /derivations ────────────────────────────────────────────────────────
    const derivMatch = path.match(new RegExp(`^/${API_VERSION}/derivations/([A-Za-z0-9]+)$`));
    if (derivMatch) {
      if (!get()) return methodNotAllowed(method, path);
      const q = derivMatch[1];
      const d = /** @type {Record<string, unknown>} */ (DERIVATIONS)[q];
      if (!d) {
        return problem(404, 'unknown-quantity', 'Unknown derivation quantity', `No derivation for "${q}".`, { quantities: Object.keys(DERIVATIONS), instance: path });
      }
      return envelope({ identity: id, inputEcho: { path, quantity: q }, data: { quantity: q, ...d } });
    }

    return notFound(path);
  };

  return { handle, model };
}
