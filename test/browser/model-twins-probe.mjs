/**
 * Plan 75 piece A — THE INSTRUMENT (print-only, never a gate): the browser's hand-wired factory
 * twins read beside the model's instances, in the page, before and after the artifact landings.
 *
 *   node test/browser/model-twins-probe.mjs                 (prints; exit 1 only if the page fails)
 *   node test/browser/model-twins-probe.mjs --json <file>   (the rows as JSON too, for the plan's §10)
 *
 * PART 1 — the static reader table: per browser getter of plan 75 §1 the count of call sites in
 * `src/script.js`, the package-factory call sites, and the file's own twin comments ("Twins:",
 * "MATCHED TRIPLE"). Read from the source, never typed.
 *
 * PART 2 — the dynamic pairs: every pair (a browser `window.__test__` hook → the model's published
 * read of the same quantity) at the probe arguments, FIRST with the four shipped data files held back
 * by a route (the secular series, the spin bank, the lunar bank, the beat table — the page's module
 * scope runs, its fetches wait), THEN after the routes are released and all four have landed. The
 * model side is `window.__test__.tierModel()` when the page exposes it (the SAME runtime: bit-exact
 * is the expectation), else the Node shipped instance `tools/lib/model.js` on the same data/ files
 * the build ships (the cross-runtime Math class of test/cross-engine.test.mjs: last-bit differences
 * on pow/exp/sin/cos…, amplified by the chain integrals). Each numeric leaf is classified:
 *   EXACT   a === b (or both undefined/NaN/null)
 *   NEAR    relative difference ≤ 1e-12. With the Node fallback this is the two-runtimes class (never a
 *           finding); in the SAME page there is no runtime class — a NEAR leaf is a construction
 *           difference below 1e-12 (an order of operations, a sampler's grid), a re-record when the
 *           twin is bound (R75-2), never a tolerance. For an integrated angle the relative is taken on
 *           the INTEGRATED phase (a pair's `scale`), never on the wrapped value — 360° × the years
 *           from J2000 (doc 111 §1.41's class).
 *   NAMED   above it — a convention, a unit or a construction difference, named in the row's note
 * A difference is a finding for §10, never a tolerance.
 *
 * Every pair names its clock (JD TT or UT; the engine year, the position year or an age in Myr before
 * J2000) and its unit on both sides (CLAUDE.md §1.31/§1.36): where the two hooks sit on different
 * axes or read different quantities by construction, the row says so and the split IS the measurement.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { openSimulator } from './harness.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const { DEFAULT_CONSTANTS } = require('@essrt/physics');

const jsonArgAt = process.argv.indexOf('--json');
const JSON_OUT = jsonArgAt > 0 ? process.argv[jsonArgAt + 1] : null;

// ── PART 1 — the static reader table ────────────────────────────────────────
const SRC = readFileSync(join(ROOT, 'src/script.js'), 'utf8');
/** @param {string} needle @returns {number} occurrences in the source (a call-site count, the §1 convention) */
const count = (needle) => SRC.split(needle).length - 1;
/** @type {ReadonlyArray<[string, string]>} getter → the §1 row it belongs to */
const GETTERS = [
  ['_dtc()', 'deep-time chain'], ['_alphaGia()', 'deep-time chain (delegate)'], ['_deepEcc()', 'deep-time chain (delegate)'],
  ['_deepLod()', 'deep-time chain (delegate)'], ['_dtCycles()', 'deep-time chain (delegate)'], ['_moonChain()', 'deep-time chain (delegate)'],
  ['_recessionHistory()', 'deep-time chain (delegate)'],
  ['_lunarPlaneScalesAtAge()', 'lunar plane scales'], ['_solarScalesAtAge()', 'solar perturbation scales'],
  ['_cassiniState()', 'Cassini state'], ['_earlyRecession()', 'early recession (kept)'],
  ['_eclipse()', 'eclipse finders'], ['_moonArgsAt(', 'Moon arguments'], ['_eclMoonLon(', 'Moon arguments (dispatcher)'],
  ['_eclMoonBeta(', 'Moon arguments (dispatcher)'], ['_eclMoonDistance(', 'Moon arguments (dispatcher)'],
  ['_moonSeries()', 'Moon series'], ['_meeusMoonLon(', 'Moon series (dispatcher)'], ['_meeusMoonBeta(', 'Moon series (dispatcher)'],
  ['_meeusMoonDistance(', 'Moon series (dispatcher)'], ['_chainCycles()', 'chain cycle integrator'], ['_moonChainCycles(', 'chain cycle integrator'],
  ['_deepCal()', 'deep calendar'], ['_yearLengthsM()', 'year lengths'], ['_deepHistSeries()', 'one-source movement'],
  ['_hybridSeriesSampleAt(', 'one-source movement (sampler)'], ['_epsHybridSeriesAt(', 'one-source movement (sampler)'],
  ['_hybridBeatTable()', 'beat table'], ['_tierModelB()', 'THE model instance'], ['_moonApparent()', 'Moon apparent (kept)'],
  ['_chainSeriesSecularEl(', 'secular-series override (scene)'], ['_chainChartElementsOfDate(', 'secular-series override (charts, kept)'],
];
const FACTORIES = ['createDeepTimeChain', 'createLunarPlaneScales', 'createSolarPerturbationScales', 'createCassiniState', 'createEarlyRecession',
  'createEclipseFinders', 'createMoonArguments', 'createMoonSeries', 'createChainCycleIntegrator', 'createDeepCalendar', 'createYearLengths',
  'createDeepOrbitalHistory', 'createHybridBeatTable', 'createModel', 'createMoonApparent', 'createSecularSeriesOverride'];
/** @param {string} f @returns {number} call sites on non-comment lines */
const factoryCalls = (f) => SRC.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l) && new RegExp(`(^|[^A-Za-z_.])${f}\\(`).test(l)).length;

console.log('PLAN 75 PIECE A — the browser\'s factory twins beside the model (print-only)\n');
console.log('PART 1 — src/script.js, read now: ' + SRC.split('\n').length + ' lines');
console.log('  package-factory call sites (non-comment lines):');
for (const f of FACTORIES) console.log(`    ${f.padEnd(30)} ${factoryCalls(f)}`);
console.log('  browser getters — call sites (substring count, the §1 convention):');
for (const [g, row] of GETTERS) console.log(`    ${g.padEnd(30)} ${String(count(g)).padStart(4)}   ${row}`);
console.log(`  twin comments: "Twins:" ${count('Twins:')} · "MATCHED TRIPLE" ${count('MATCHED TRIPLE')} · "MATCHED PAIR" ${count('MATCHED PAIR')} · "twin" ${count('twin')}\n`);

// ── PART 2 — the dynamic pairs ──────────────────────────────────────────────
const J2000 = 2451545.0;
const MOON_JDS = [1608421.835171, 1671853.759762, J2000, 2460310.5];                   // the goldens' era JDs
const MOON_DEEP_JDS = [J2000 - 100000 * 365.25, J2000 + 100000 * 365.25, J2000 + 275000 * 365.25];
const MOON_CHAIN_PAIRS = [[2000, 2100], [2000, -584], [2000, -100000], [2000, 251000], [2000, 300000]];   // the goldens' count pairs
/** Two-year eclipse windows at −1 Myr, −400 Myr and +1 Myr (AFTER-only: unseated they walk for minutes). */
const ECLIPSE_DEEP_WINDOWS = [-1e6, -400e6, 1e6].map((yr) => [J2000 + yr * 365.25, J2000 + yr * 365.25 + 730]);
const YEARS = [-4998000, -998000, -302635, -25000, -4000, 0, 2000, 2025, 6000, 32682, 1002000];
const AGES_MA = [5, 1, 0.3, 0, -0.3, -1];                                               // Myr before J2000 (negative = future)
const DEEP_SCENE_JDS = [J2000, J2000 - 50e6 * 365.25, J2000 - 400e6 * 365.25, J2000 - 2000e6 * 365.25];
const POSITIONS = [0, -1e6, -400e6, -2000e6, 500e6];                                   // years of date from the scene epoch
const PLANET_JDS = [J2000, J2000 - 6000 * 365.25, J2000 + 10000 * 365.25, J2000 - 22000 * 365.25];
/** The integrated phase of a Sun- or Moon-argument angle at a JD: 360° per year from J2000 (the chain integrals' own scale). */
const PHASE_SCALE = '360 * Math.abs(a[0] - 2451545.0) / 365.25';

/**
 * A pair: `browser` and `model` are expression strings evaluated as `(T, M, a, E, b) => value` — T the
 * page's test surface, M the model instance, a the arguments, E the constants the two sides share
 * (the scene epoch's year), b the browser side's result (for a model read that needs the browser's
 * own argument, e.g. the probe's engine year). Strings, because the same expression runs in the page
 * (when the page exposes its model) or in Node (the fallback). `before` — the arguments of the
 * held-back pass (a deep read with no bank is an unseated walk of minutes); `scale` — an expression
 * in `a` for the integrated magnitude the relative difference is taken on (the integrated-phase class).
 * @typedef {{ group: string, name: string, args: ReadonlyArray<ReadonlyArray<unknown>>, before?: ReadonlyArray<ReadonlyArray<unknown>>, browser: string, model: string, clock: string, scale?: string, note?: string }} Pair
 */
/** @type {Pair[]} */
const PAIRS = [
  { group: 'lunar', name: 'moonArgs', args: [...MOON_JDS, ...MOON_DEEP_JDS].map((jd) => [jd]),
    browser: 'T.moonArgsAt(a[0])', model: 'M.moon.arguments.argsAt(a[0])', scale: PHASE_SCALE,
    clock: 'JD passed as TT on both sides (the hook is _moonArgsAt(jd_tt); the model\'s argsAt(jdTT)); the leaves are angles — the relative is on the integrated phase' },
  { group: 'lunar', name: 'moonTruncated', args: [...MOON_JDS, ...MOON_DEEP_JDS].map((jd) => [jd]),
    browser: '({ lon: T.eclMoonLon(a[0]), beta: T.eclMoonBeta(a[0]), dist: T.eclMoonDistance(a[0]) })',
    model: '({ lon: M.moon.lonDegAtJD(a[0]), beta: M.moon.betaDegAtJD(a[0]), dist: M.moon.distanceKmAtJD(a[0]) })',
    clock: 'JD UT on both sides; each side converts with ITS OWN ΔT — the browser\'s _eclDeltaT and the model series\' deltaTSeconds (the deltaT pair below names which axis each rides)',
    note: 'a split here would be the two ΔT conventions on the truncated series (0.55″ per second of ΔT in longitude)' },
  { group: 'lunar', name: 'moonScene', args: [J2000, 1671853.759762, 2460310.5, MOON_DEEP_JDS[1]].map((jd) => [jd]),
    browser: '(({ lonDeg, latRad, distKm }) => ({ lonDeg, latRad, distKm }))(T.moonSceneState(a[0]))',
    model: '(({ lonDeg, latRad, distKm }) => ({ lonDeg, latRad, distKm }))(M.moon.series.sceneEvalAt(M.time.sceneJdTTFromJDUT(a[0]) - 2451545.0))',
    clock: 'the scene\'s TT on both sides: the browser\'s _sceneJdTT(jdUT) − J2000, the model\'s sceneJdTTFromJDUT (plan 74 H, the same ops)' },
  { group: 'lunar', name: 'moonAtAge', args: AGES_MA.map((t) => [t]),
    browser: '({ distCorrectedKm: T.moonAtAge(a[0]).distKm, siderealMonthS: T.moonAtAge(a[0]).sidereal })',
    model: '({ distCorrectedKm: M.moon.distanceCorrectedKmAtYear(2000 - a[0] * 1e6), siderealMonthS: M.moon.siderealMonthDaysAtYear(2000 - a[0] * 1e6) * M.epoch.lodSecondsAtYear(2000 - a[0] * 1e6) })',
    clock: 'age in Myr before J2000 on both sides (the model\'s yearToTMa = (2000 − year)/1e6); the month in SI seconds — the model\'s days OF DATE × the Layer-2 day of date it divided by',
    note: 'distCorrectedKm: the chain\'s solar-tide-CORRECTED distance of date on both sides — the hook\'s meanMoonDistanceCorrectedAtAge, the surface\'s moon.distanceCorrectedKmAtYear (published in plan 75 F; before it the surface had the uncorrected distance of date only, and this row read NAMED)' },
  { group: 'lunar', name: 'moonChain', args: MOON_CHAIN_PAIRS, before: MOON_CHAIN_PAIRS.slice(0, 3),
    browser: 'T.moonChainCycles(a[0], a[1])',
    model: '({ orbits: M.moon.cycles.tropical(a[0], a[1]), apsidal: M.moon.cycleIntegrator.cyclesBetween(M.deepTimeChain.moonChain.perigeePrecessionSecondsAtAge, a[0], a[1]), nodal: M.moon.cycleIntegrator.cyclesBetween(M.deepTimeChain.moonChain.nodePrecessionSecondsAtAge, a[0], a[1]), apsidalOfDate: M.moon.cycles.apsidalOfDate(a[0], a[1]), nodalOfDate: M.moon.cycles.nodalOfDate(a[0], a[1]), draconic: M.moon.cycles.draconic(a[0], a[1]) })',
    clock: 'the integrator\'s tick years on both sides (SI tropical years from the age anchor 2000.5); the leaves are cycle COUNTS between the two instants, the relative on the count itself',
    note: 'the named counts (tropical, draconic, the two of-date composites) read the model\'s bank-seated chains; apsidal and nodal (the perigee and node precession periods, named in neither runtime) read the model\'s integrator on the model\'s chain functions — the integrator keys its tables by period-function IDENTITY, so piece B binds the wrappers to the model\'s named counts, never to the model\'s integrator with the browser\'s own period functions; the two pairs beyond the ±250-kyr table are AFTER-only (unseated, a Simpson walk)' },
  { group: 'lunar', name: 'moonAxialTiltBand', args: AGES_MA.filter((t) => t >= 0).map((t) => [t]),
    browser: '(b => ({ min: b.min, max: b.max }))(T.moonObliquityAtAge(a[0]))',
    model: '(s => s === null ? { min: null, max: null } : ({ min: s.band.minDeg, max: s.band.maxDeg }))(M.moon.axialTiltAtYear(2000 - a[0] * 1e6))',
    clock: 'age in Myr before J2000 on both sides (the Cassini band\'s two readings × two exponents)' },
  { group: 'one-source', name: 'epsHybrid', args: YEARS.map((y) => [y]),
    browser: 'T.earthObliquityHybridAt(a[0])', model: 'M.earth.obliquityDeg(a[0])',
    clock: 'the engine year on both sides (the browser\'s _epsHybridSeriesAt(year), the model\'s oneSourceM.epsAt(year))' },
  { group: 'one-source', name: 'sceneObliquity', args: DEEP_SCENE_JDS.map((jd) => [jd]), before: DEEP_SCENE_JDS.slice(0, 2).map((jd) => [jd]),
    browser: '(p => ({ year: p.year, epsScene: p.epsSceneDeg, epsHybrid: p.epsHybridDeg, beatMean: p.beatMeanDeg, cited: p.citedMeanDeg }))(T.sceneObliquityProbe(a[0]))',
    model: '({ year: M.time.sceneYearFromJDUT(a[0]), epsScene: M.earth.sceneObliquityDeg(b.year), epsHybrid: M.earth.obliquityDeg(b.year), beatMean: M.earth.hybridBeatBandAt(b.year).meanDeg, cited: M.earth.meanObliquityCitedDeg(b.year) })',
    clock: 'the browser probe\'s own engine year (_engineYearTT(jdUT), the scene axis) is handed to the model\'s reads; the `year` leaf compares that axis to the model\'s sceneYearFromJDUT; the two deepest JDs are AFTER-only (unseated, they walk for minutes)' },
  { group: 'one-source', name: 'yearLengths', args: YEARS.map((y) => [y]),
    browser: '({ trop: T.tropicalYearDaysOfDate(a[0]), sid: T.siderealYearDaysOfDate(a[0]), anom: T.anomalisticYearDaysOfDate(a[0]), lodReal: T.computeLodRealSecondsAtEpoch(a[0]), solarLodDays: T.yearLodDaysAtYear(a[0]).solar })',
    model: '({ trop: M.lengths.tropicalYearDays(a[0]), sid: M.lengths.siderealYearDays(a[0]), anom: M.lengths.anomalisticYearDays(a[0]), lodReal: M.epoch.lodRealSecondsAtYear(a[0]), solarLodDays: M.epoch.tropicalYearSecondsAtYear(a[0]) / M.epoch.lodRealSecondsAtYear(a[0]) })',
    clock: 'the engine year on both sides (the epoch-consistency gate\'s rows; days of the epoch, SI seconds)' },
  { group: 'one-source', name: 'cardinalJD', args: [-4000, 0, 2000, 6000, 32682].flatMap((y) => [[y, 'SS'], [y, 'VE']]),
    browser: 'T.computeSolsticeJD(a[0], a[1])', model: 'M.cardinal.jd(a[0], a[1])',
    clock: 'the model year on both sides; the instant a UT model-JD (the cross-engine gate\'s rows)' },
  { group: 'chain', name: 'deltaT', args: [J2000, 1671853.759762, 2460310.5, J2000 - 1e6 * 365.25].map((jd) => [jd]),
    browser: '({ finderCurve: T.dtFrameworkAt(a[0]), sceneBridge: T.dtFrameworkAt(a[0]) })',
    model: '({ finderCurve: M.eclipse.deltaTSecondsAtJD(a[0]), sceneBridge: (M.time.sceneJdTTFromJDUT(a[0]) - a[0]) * 86400 })',
    clock: 'JD UT on both sides; the browser\'s _eclDeltaT is ONE number compared to BOTH model axes — the leaf that reads EXACT names the axis it rides, the other is deltaTStart (58.484 s) apart by construction',
    note: 'doc 111 §1.31: the two engine-year conventions' },
  { group: 'chain', name: 'meanDeltaT', args: AGES_MA.map((t) => [t]),
    browser: 'T.dtAtAge(a[0]).meanDeltaTSeconds',
    model: 'M.epoch.deltaTSecondsAtYear(2000 - a[0] * 1e6) - M.eclipse.ttBridgeSeconds',
    clock: 'age in Myr before J2000; the model\'s deltaTSecondsAtYear carries the fit\'s anchor (deltaTStart), subtracted here to read the chain\'s mean ΔT' },
  { group: 'deep calendar', name: 'positionClock', args: POSITIONS.map((p) => [p]),
    browser: '({ jdUT: T.jdOfPos(a[0]), jdTT: T.jdTTFromPos(a[0]) })',
    model: '({ jdUT: M.time.positionYearToJDUT(E.sceneEpochYear + a[0]), jdTT: M.time.positionYearToJDTT(E.sceneEpochYear + a[0]) })',
    clock: 'the POSITION (years of date from the scene epoch) on both sides; the model\'s year = sceneEpochYear (2000.5) + pos' },
  // ── piece D: the deep-time chain's delegates and the deep calendar's reads ──────────────────
  { group: 'chain', name: 'chainCycles', args: [-3000, -500, 0, 1000, 1500, 2000, 2025, 3000].map((y) => [y]),
    browser: 'T.dtCycleAt(a[0])',
    model: '((c, y) => ({ bondDt: c.bondCycleDeltaTCorrection(y), hallstattDt: c.hallstattCycleDeltaTCorrection(y), jose5Dt: c.jose5CycleDeltaTCorrection(y), jose4Dt: c.jose4CycleDeltaTCorrection(y), swingDt: c.resonatorSwingDeltaTCorrection(y), bondLod: c.bondCycleLodCorrection(y), hallstattLod: c.hallstattCycleLodCorrection(y), jose5Lod: c.jose5CycleLodCorrection(y), jose4Lod: c.jose4CycleLodCorrection(y), swingLod: c.resonatorSwingLodCorrection(y), swingLodRate: c.resonatorSwingLodRate(y), cycleLodSum: c.dtCycleLodCorrectionSum(y) }))(M.deepTimeChain, a[0])',
    clock: 'the civil calendar year on both sides (the ΔT records\' axis); seconds and s/day',
    note: 'the browser\'s chain passes flagsAt all ON with cycleLodFollowsFlags, the model\'s the factory default (all ON) — identical by construction when every flag is ON' },
  { group: 'chain', name: 'chainLod', args: [...AGES_MA, 100, 400, 2460].map((t) => [t]),
    browser: 'T.dtAtAge(a[0])',
    model: '((c, t) => ({ meanDeltaTSeconds: c.meanDeltaTSecondsAtAge(t), pureDeltaT: c.deepLod.deltaTRawSecondsAtAge(t), meanLodSeconds: c.meanLodSecondsAtAge(t), meanLodSecondsMeanAlpha: c.deepLod.lodSecondsAtAgeWithAlpha(t, c.earthMoiFactorJ2000 + c.alphaGia.alphaPerDeltaJ2Rel * c.alphaGia.readings.mean3MyrRel), meanLodSecondsWithCorrections: c.meanLodSecondsWithCorrectionsAtAge(t) }))(M.deepTimeChain, a[0])',
    clock: 'age in Myr before J2000 on both sides; seconds' },
  { group: 'chain', name: 'chainDecomposition', args: AGES_MA.map((t) => [t]),
    browser: 'T.dtDecompositionAtAge(a[0])', model: 'M.deepTimeChain.dLodDtDecompositionAtAge(a[0])',
    clock: 'age in Myr before J2000 on both sides' },
  { group: 'chain', name: 'eFactor', args: [...MOON_JDS, ...MOON_DEEP_JDS].map((jd) => [jd]),
    browser: 'T.fwEFactor(a[0])', model: 'M.deepTimeChain.deepEcc.eFactorAt((a[0] - 2451545.0) / 365.25)',
    clock: 'JD TT → Julian years from J2000 on both sides (the deep e\'s own axis)' },
  { group: 'deep calendar', name: 'navigableRange', args: [[0]],
    browser: 'T.navigablePosRange()',
    model: '((r) => ({ posMin: r.yearMin - E.sceneEpochYear, posMax: r.yearMax - E.sceneEpochYear }))(M.time.navigableYearRange())',
    clock: 'the position table\'s finite extent, as positions from the scene epoch' },
  { group: 'deep calendar', name: 'bridgeBeyondTable', args: [[J2000 - 6e9 * 365.25], [J2000 + 2e9 * 365.25]],
    browser: '({ eclDeltaT: T.dtFrameworkAt(a[0]) })', model: '({ eclDeltaT: M.eclipse.deltaTSecondsAtJD(a[0]) })',
    clock: 'JD UT outside the position table (beyond the navigable domain and its margin) — the fallback branch on both sides',
    note: 'the browser\'s _sceneDeltaTSeconds reads NaN here where the model\'s frameworkDeltaTSecondsAtJD reads 0 (the browser\'s _eclDeltaT maps NaN → 0, so this hook agrees; _sceneJdTT then falls back to jdUT where the model\'s sceneJdTTFromJDUT adds deltaTStart) — unreachable by navigation, the scene clamps to the table' },
  { group: 'eclipse', name: 'sunLon', args: [...MOON_JDS, MOON_DEEP_JDS[0]].map((jd) => [jd]),
    browser: 'T.eclSunLonAt(a[0])', model: 'M.eclipse.sunLonDegAtJD(a[0])', scale: PHASE_SCALE,
    clock: 'JD UT on both sides — the finders\' Sun; the browser\'s finders inject _eclDeltaT, the model\'s the slice\'s curve; the relative is on the integrated phase' },
  { group: 'eclipse', name: 'lunarEclipses', args: [[J2000, J2000 + 730], [1671500, 1672230], ...ECLIPSE_DEEP_WINDOWS], before: [[J2000, J2000 + 730], [1671500, 1672230]],
    browser: 'T.eclFindLunar(a[0], a[1]).map(e => ({ jd: e.jd, gamma: e.gamma, type: e.type }))',
    model: 'M.eclipse.findLunarInRange(a[0], a[1]).map(e => ({ jd: e.jd, gamma: e.gamma, type: e.type }))',
    clock: 'JD UT windows; the events\' UT instants, γ and class',
    note: 'the two finders differ in what they read for the Sun distance and the scan step: the browser\'s the epoch-mutable globals of date (currentAUDistance = meanAuAtAge, moonSynodicMonth in LOD days of date), the model\'s the J2000 constants (derived-constants currentAUDistance, lunar-theory moonSynodicMonthDays) — the deep windows measure whether that moves an instant or a class (piece B binds _eclipse() to the model\'s finders)' },
  { group: 'eclipse', name: 'solarEclipses', args: [[J2000, J2000 + 730], ...ECLIPSE_DEEP_WINDOWS], before: [[J2000, J2000 + 730]],
    browser: 'T.eclFindSolar(a[0], a[1]).map(e => ({ jd: e.jd, type: e.type, ratio: e.moonSunRatio }))',
    model: 'M.eclipse.findSolarInRange(a[0], a[1]).map(e => ({ jd: e.jd, type: e.type, ratio: e.moonSunRatio }))',
    clock: 'JD UT windows; the conjunction instants, the class and the topocentric Moon/Sun size ratio (the Sun distance enters here)' },
  // ── piece E: the goldens' by-year planet hooks (the position clock's instant → the engine year) against the
  //    model's published scalars at the same instant — the browser's _chainElementsOfDate ≡ the model's local
  //    planetChainElementsAt on the SAME fetched series artifact (the eccentricity and the inv-plane inclination)
  { group: 'planets', name: 'planetElementsAtYear', args: [-25000, -2000, 0, 2000, 2100, 6000].flatMap((y) => ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].map((k) => [k, y])),
    browser: '({ e: T.planetEccAt(a[0], a[1]), inclInv: T.planetInvPlaneInclAt(a[0], a[1]) })',
    model: '((y) => ({ e: M.planets.eccentricity(a[0], y), inclInv: M.planets.invPlaneInclinationDeg(a[0], y) }))(M.time.sceneYearFromJDUT(M.time.positionYearToJDUT(a[1])))',
    clock: 'a year label → the position clock\'s UT JD → the engine year on both sides (the browser inside _chainElementsOfDate, the model through time.sceneYearFromJDUT)' },
  // ── piece E1b: the Earth's inv-plane inclination and node — the panel's live fields after a scene jump
  //    (inclInvPlaneModel / ascNodeInvPlaneModel on the scene's engine year) against the model's ONE published
  //    i_inv / Ω_inv (model/inv-plane-elements.js names the two browser functions as its mirrors)
  { group: 'planets', name: 'earthInvPlane', args: [J2000, 2415020.5, 2460409.262836, J2000 - 100000 * 365.25, J2000 - 400e6 * 365.25, J2000 + 275000 * 365.25].map((jd) => [jd]),
    browser: '(() => { T.jumpJD(a[0]); return { inclInv: T.predictionsProbe(["earthInvPlaneInclinationDynamic"]).earthInvPlaneInclinationDynamic }; })()',
    model: '((y) => ({ inclInv: M.earth.inclinationDeg(y) }))(M.time.sceneYearFromJDUT(a[0]))',
    clock: 'JD UT → the scene jump\'s position → the scene engine year (_engineYearOfSceneYear of o.currentYear) on the browser side; time.sceneYearFromJDUT of the same JD on the model side — the position table\'s round trip is the only construction between them',
    note: 'the node (ascNodeInvPlaneModel) has no numeric hook — the panel row renders it to 4 decimals; the same ops ride the same normal' },
  // ── the anchor step (plan 75 §10 G → H): the Predictions panel's ΔT and solar day after a scene jump against the
  //    model's year-keyed reads at the same instant's engine year — the browser's age is (2000.5 − engineYear)/1e6,
  //    the model's yearToTMa is (2000 − year)/1e6: a half year of age, SECONDS of ΔT (cumulative), nothing on the day
  { group: 'anchor', name: 'predictionsAnchor', args: [J2000, 2415020.5, 2460409.262836, 1721057.5, J2000 - 4000 * 365.25, J2000 - 25000 * 365.25, J2000 - 1e6 * 365.25].map((jd) => [jd]),
    browser: '(() => { T.jumpJD(a[0]); const p = T.predictionsProbe(["deltaTCorrectionSeconds", "lodReal"]); return { deltaT: p.deltaTCorrectionSeconds, lodReal: p.lodReal }; })()',
    model: '((y) => ({ deltaT: M.epoch.deltaTSecondsAtYear(y), lodReal: M.epoch.lodRealSecondsAtYear(y) }))(M.time.sceneYearFromJDUT(a[0]))',
    clock: 'JD UT → the scene jump → the panel\'s engine year on the browser side; time.sceneYearFromJDUT of the same JD on the model side; ΔT absolute (deltaTStart included on both), the solar day of date in SI s' },
  // ── H2: the four epoch-synced globals (recomputeEpochAnchors fills them from Layer 0 at the epoch sync's age —
  //    (2000.5 − o.currentYear)/1e6 on the CIVIL year, then _epochYear = 2000 − t·1e6: the civil year half a year
  //    early) against Layer 0 at the instant's ENGINE year — the anchor AND the axis, measured together
  { group: 'anchor', name: 'epochSyncGlobals', args: [J2000, 2415020.5, 1721057.5, J2000 - 25000 * 365.25, J2000 - 1e6 * 365.25, J2000 - 400e6 * 365.25, J2000 + 275000 * 365.25].map((jd) => [jd]),
    browser: '(async () => { T.jumpJD(a[0]); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return T.anchors(); })()',
    model: '((y, c) => ({ meanlengthofday: c.l0.lodSeconds(y), meansiderealyearlengthinSeconds: c.l0.siderealYearSeconds(y), meansiderealyearlengthinDays: c.l0.siderealYearSeconds(y) / c.l0.lodSeconds(y), meansolaryearlengthinDays: c.l0.tropicalYearSeconds(y) / c.l0.lodSeconds(y) }))(M.time.sceneYearFromJDUT(a[0]), M.deepTimeChain)',
    clock: 'JD UT → the scene jump → the epoch sync on o.currentYear (the civil year of date, anchor 2000.5) on the browser side; Layer 0 at time.sceneYearFromJDUT (the engine year) on the model side' },
  // ── piece I (b): the Predictions panel's lunisolar-period and year-length rows after a scene jump — the browser
  //    repeats the ±2 Myr seam rule of model/published-periods.js at six sites and composes the beats itself —
  //    against the model's published reads at the same instant's engine year (epoch.*, lunisolar.*, yearLengths.*,
  //    cardinalStructure.*). NaN on the browser side before the series lands (its _hybridSpinActive guard, which
  //    the model cannot carry — a NAMED split in the before-state only).
  { group: 'anchor', name: 'lunisolarRows', args: [J2000, 2415020.5, 2460409.262836, 1721057.5, J2000 - 25000 * 365.25, J2000 - 1e6 * 365.25, J2000 - 3e6 * 365.25, J2000 - 400e6 * 365.25, J2000 + 275000 * 365.25].map((jd) => [jd]),
    browser: '(() => { T.jumpJD(a[0]); return T.predictionsProbe(["axialPrecession", "lunisolarOfDatePeriod", "lunisolarApsidalPeriod", "lunisolarApsidalPerPrecession", "lunisolarPeriOfDatePerPrecession", "siderealYearSeconds", "solarYearSeconds", "anomalisticYearSeconds", "perihelionPrecession", "inclinationPrecession"]); })()',
    model: '((y) => ({ axialPrecession: M.epoch.axialPrecessionYearsAtYear(y), lunisolarOfDatePeriod: M.lunisolar.ofDatePeriodYearsAtYear(y), lunisolarApsidalPeriod: M.lunisolar.apsidalPeriodYearsAtYear(y) ?? NaN, lunisolarApsidalPerPrecession: M.lunisolar.apsidalPerPrecessionAtYear(y) ?? NaN, lunisolarPeriOfDatePerPrecession: M.lunisolar.periOfDatePerPrecessionAtYear(y) ?? NaN, siderealYearSeconds: M.epoch.siderealYearSecondsAtYear(y), solarYearSeconds: M.epoch.tropicalYearSecondsAtYear(y), anomalisticYearSeconds: Math.abs(y - 2000) <= M.lunisolar.publishedWindowYears ? M.cardinalStructure.anomalisticYearSeconds(y) : NaN, perihelionPrecession: Math.abs(y - 2000) <= M.lunisolar.publishedWindowYears ? M.yearLengths.perihelionPrecessionYearsAtYear(y) : NaN, inclinationPrecession: Math.abs(y - 2000) <= M.lunisolar.publishedWindowYears ? M.yearLengths.inclinationPrecessionYearsAtYear(y) : NaN }))(M.time.sceneYearFromJDUT(a[0]))',
    clock: 'JD UT → the scene jump → the panel\'s engine year on the browser side; time.sceneYearFromJDUT of the same JD on the model side; periods in Julian years, the year lengths in SI s',
    note: 'beyond the published window the browser\'s anomalistic/perihelion/inclination rows read NaN by the panel\'s own rule; the model side applies the same window so the comparison is the rule\'s, not the aliased sampler\'s' },
  { group: 'planets', name: 'planetEccAtJD', args: PLANET_JDS.map((jd) => [jd]),
    browser: '(p => ({ mercury: p.planets.mercury.e, venus: p.planets.venus.e, mars: p.planets.mars.e, jupiter: p.planets.jupiter.e }))(T.hybridSpinProbe(a[0]))',
    model: '(y => ({ mercury: M.planets.eccentricity("mercury", y), venus: M.planets.eccentricity("venus", y), mars: M.planets.eccentricity("mars", y), jupiter: M.planets.eccentricity("jupiter", y) }))(M.time.sceneYearFromJDUT(a[0]))',
    clock: 'JD UT on both sides: the scene probe resolves the engine year inside _chainElementsOfDate (_engineYearTT, the scene axis); the model is read at sceneYearFromJDUT of the same JD',
    note: 'the eccentricity only — the probe\'s inclination is to the ecliptic, the surface publishes the inclination to the invariable plane (a different frame, not compared)' },
  // ── plan 76 piece E: the Predictions panel's sidereal and stellar day rows after a scene jump (the browser
  //    composes Y·LOD_real/(Y + 1) and the RA-projected equinox turn itself) against the model's published
  //    lengths.siderealDaySeconds / stellarDaySeconds at the same instant's engine year (plan 76 B2 put the
  //    package's Y on the same day — measured bit-exact in Node at 15 years before this pair was written)
  { group: 'anchor', name: 'dayRows', args: [J2000, 2415020.5, 2460409.262836, 1721057.5, J2000 - 25000 * 365.25, J2000 - 1e6 * 365.25, J2000 - 400e6 * 365.25, J2000 + 275000 * 365.25].map((jd) => [jd]),
    browser: '(() => { T.jumpJD(a[0]); return T.predictionsProbe(["siderealDayReal", "stellarDayReal"]); })()',
    model: '((y) => ({ siderealDayReal: M.lengths.siderealDaySeconds(y), stellarDayReal: M.lengths.stellarDaySeconds(y) }))(M.time.sceneYearFromJDUT(a[0]))',
    clock: 'JD UT → the scene jump → the panel\'s engine year on the browser side; time.sceneYearFromJDUT of the same JD on the model side; both days in SI s on LOD_real',
    note: 'before the series lands the browser\'s Y rides the scene-measured year (o.solarYearSeconds), the model\'s its analytic one — a NAMED split of the before-state only' },
  // ── plan 76 piece E (E2): the browser's WHOLE element set of date (_chainElementsOfDate through the hook
  //    planetElementsAt — the chain with the series handover) against the model's published
  //    planets.elementsAtYear at the same instant's engine year — every key, not the two scalars above
  { group: 'planets', name: 'planetElementsWhole', args: [J2000, 2415020.5, 1721057.5, J2000 - 25000 * 365.25, J2000 - 1e6 * 365.25, J2000 - 400e6 * 365.25, J2000 + 275000 * 365.25].flatMap((jd) => ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].map((k) => [k, jd])),
    browser: 'T.planetElementsAt(a[0], a[1])',
    model: 'M.planets.elementsAtYear(a[0], M.time.sceneYearFromJDUT(a[1]))',
    clock: 'JD UT on both sides: the browser resolves the engine year inside _chainElementsOfDate (_engineYearTT), the model is read at sceneYearFromJDUT of the same JD; angles in degrees, aAU in AU',
    note: 'the hook lands with piece E — on an earlier build the row reports the missing hook' },
];

/**
 * Flatten a value into numeric (or nil) leaves keyed by path.
 * @param {unknown} v @param {string} prefix @param {Record<string, number|null>} out
 */
function flatten(v, prefix, out) {
  if (v === null || v === undefined) { out[prefix || 'value'] = null; return; }
  if (typeof v === 'number') { out[prefix || 'value'] = Number.isFinite(v) ? v : null; return; }
  if (typeof v === 'boolean') { out[prefix || 'value'] = v ? 1 : 0; return; }
  if (typeof v === 'string') { return; }
  if (Array.isArray(v)) { v.forEach((x, i) => flatten(x, `${prefix}[${i}]`, out)); return; }
  if (typeof v === 'object') { for (const [k, x] of Object.entries(/** @type {Record<string, unknown>} */ (v))) flatten(x, prefix ? `${prefix}.${k}` : k, out); }
}

const NEAR_REL = 1e-12;
/** @param {number|null} a @param {number|null} b @param {number} scale @returns {{ cls: 'EXACT'|'NEAR'|'NAMED', rel: number }} */
function classify(a, b, scale) {
  if (a === null && b === null) return { cls: 'EXACT', rel: 0 };
  if (a === null || b === null) return { cls: 'NAMED', rel: Infinity };
  if (a === b) return { cls: 'EXACT', rel: 0 };
  const rel = Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), scale, 1e-300);
  return { cls: rel <= NEAR_REL ? 'NEAR' : 'NAMED', rel };
}
/** @param {Pair} p @param {ReadonlyArray<unknown>} a @returns {number} */
const scaleOf = (p, a) => (p.scale ? Number(new Function('a', `return (${p.scale});`)(a)) : 0);
/** @param {Pair} p @param {'before'|'after'} pass */
const argsOf = (p, pass) => (pass === 'before' && p.before ? p.before : p.args);

// The four shipped data files are HELD at the route until the first read is done: the page's module
// scope runs and its fetches wait (the harness's hook registers this route after its catch-all, so it
// is consulted first; `fallback()` hands a released request to the harness's `continue`).
/** @type {Array<{ fallback: () => Promise<void> }>} */
const held = [];
let released = false;
const HELD_FILES = /\/data\/(nbody-secular-series|spin-axis-checkpoints|lunar-cumulative-checkpoints|obliquity-beat-table)\.json$/;
const s = await openSimulator({
  onPage: async (/** @type {any} */ page) => {
    await page.route(HELD_FILES, (/** @type {any} */ route) => { if (released) return route.fallback(); held.push(route); return undefined; });
  },
});
const E = { sceneEpochYear: DEFAULT_CONSTANTS.timeReference.sceneEpochYear };

/** The landed flags and whether the page exposes its model instance. */
const pageState = () => s.page.evaluate(() => {
  const T = window.__test__;
  return { series: T.vfpPISeriesLoaded(), spin: T.spinBankLoaded(), lunar: T.lunarBankLoaded(), beat: T.beatTableLoaded(), hasTierModelHook: typeof T.tierModel === 'function' };
});

/** @typedef {{ name: string, i: number, b: unknown, m: unknown, err: string|null }} Row */
/**
 * Evaluate every pair's browser side (and the model side in the page when the hook exists) — ONE
 * evaluate per pair, so the page's event loop breathes between them (a 20-s synchronous evaluate
 * had the sky worker's reply time out behind it, a console error that is the probe's, not the page's).
 * @param {boolean} inPageModel @param {'before'|'after'} pass
 * @returns {Promise<Row[]>}
 */
async function evaluatePairs(inPageModel, pass) {
  /** @type {Row[]} */
  const out = [];
  for (const p of PAIRS) {
    const rows = await s.page.evaluate(async ({ p, E, inPageModel, pass }) => {
      const T = window.__test__;
      const M = inPageModel ? T.tierModel() : null;
      T.resetEpochToJ2000();
      /** @type {Row[]} */
      const o = [];
      const args = pass === 'before' && p.before ? p.before : p.args;
      const fb = new Function('T', 'M', 'a', 'E', 'b', `return (${p.browser});`);
      const fm = inPageModel ? new Function('T', 'M', 'a', 'E', 'b', `return (${p.model});`) : null;
      // A pair's expression may return a Promise (a read that must wait for a render frame — the
      // epoch sync runs in the loop, not in a synchronous jump); awaited here, the row is the settled value.
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        try {
          const b = await fb(T, M, a, E, null);
          const m = fm ? await fm(T, M, a, E, b) : undefined;
          o.push({ name: p.name, i, b: JSON.parse(JSON.stringify(b ?? null)), m: fm ? JSON.parse(JSON.stringify(m ?? null)) : undefined, err: null });
        } catch (e) {
          o.push({ name: p.name, i, b: null, m: undefined, err: String(e && /** @type {Error} */ (e).message || e) });
        }
      }
      return o;
    }, { p, E, inPageModel, pass });
    out.push(...rows);
  }
  return out;
}

/** @param {Row[]} rows @param {'before'|'after'} pass */
function fillModelSideInNode(rows, pass) {
  const { MODEL } = require('../../tools/lib/model.js');
  for (const r of rows) {
    if (r.m !== undefined || r.err) continue;
    const p = PAIRS.find((q) => q.name === r.name);
    if (!p) continue;
    try {
      const fm = new Function('T', 'M', 'a', 'E', 'b', `return (${p.model});`);
      r.m = JSON.parse(JSON.stringify(fm(null, MODEL, argsOf(p, pass)[r.i], E, r.b) ?? null));
    } catch (e) { r.err = 'model: ' + String(e && /** @type {Error} */ (e).message || e); }
  }
}

/**
 * @param {string} label @param {Row[]} rows @param {'before'|'after'} pass
 * @returns {Array<Record<string, unknown>>} the per-pair summary rows
 */
function report(label, rows, pass) {
  console.log(`\n${label}`);
  console.log('  pair                 leaves  EXACT    NEAR NAMED   worst (leaf @ args: browser | model | rel)');
  /** @type {Array<Record<string, unknown>>} */
  const summary = [];
  for (const p of PAIRS) {
    const args = argsOf(p, pass);
    let n = 0, exact = 0, near = 0, named = 0, errs = 0;
    /** @type {{ key: string, a: number|null, b: number|null, rel: number, args: string }|null} */
    let worst = null;
    /** @type {string[]} */ const namedLeaves = [];
    for (const r of rows.filter((x) => x.name === p.name)) {
      if (r.err) { errs++; continue; }
      /** @type {Record<string, number|null>} */ const fb = {}; flatten(r.b, '', fb);
      /** @type {Record<string, number|null>} */ const fm = {}; flatten(r.m, '', fm);
      const scale = scaleOf(p, args[r.i]);
      for (const k of new Set([...Object.keys(fb), ...Object.keys(fm)])) {
        const a = fb[k] ?? null, b = fm[k] ?? null;
        const { cls, rel } = classify(a, b, scale);
        n++;
        if (cls === 'EXACT') exact++; else if (cls === 'NEAR') near++; else { named++; namedLeaves.push(`${k} @ ${JSON.stringify(args[r.i])}: ${a} | ${b}`); }
        if (cls !== 'EXACT' && (worst === null || rel > worst.rel)) worst = { key: k, a, b, rel, args: JSON.stringify(args[r.i]) };
      }
    }
    const w = worst ? `${worst.key} @ ${worst.args}: ${worst.a} | ${worst.b} | ${Number.isFinite(worst.rel) ? worst.rel.toExponential(2) : 'nil'}` : '—';
    console.log(`  ${p.name.padEnd(20)} ${String(n).padStart(6)} ${String(exact).padStart(6)} ${String(near).padStart(7)} ${String(named).padStart(5)}${errs ? `  (${errs} errors)` : ''}   ${w}`);
    summary.push({ pair: p.name, group: p.group, leaves: n, exact, near, named, errors: errs, worst, namedLeaves, clock: p.clock, note: p.note ?? null });
  }
  const errRows = rows.filter((r) => r.err);
  for (const r of errRows.slice(0, 12)) console.log(`  ERROR ${r.name} @ ${JSON.stringify(argsOf(/** @type {Pair} */ (PAIRS.find((q) => q.name === r.name)), pass)[r.i])}: ${r.err}`);
  if (errRows.length > 12) console.log(`  … ${errRows.length - 12} more errors`);
  return summary;
}

const before = await pageState();
console.log(`PART 2 — the held-back pass: landed = series ${before.series} · spin ${before.spin} · lunar ${before.lunar} · beat ${before.beat} (${held.length} data requests held); the page's model hook: ${before.hasTierModelHook ? 'PRESENT (same-page comparison)' : 'ABSENT (model side = the Node shipped instance on the same data files; the runtime-Math class applies)'}`);
const t0 = Date.now();
const rowsBefore = await evaluatePairs(before.hasTierModelHook, 'before');
if (!before.hasTierModelHook) fillModelSideInNode(rowsBefore, 'before');
const summaryBefore = report(`BEFORE the landings (${((Date.now() - t0) / 1000).toFixed(1)} s)`, rowsBefore, 'before');

released = true;
for (const r of held) await r.fallback();
await s.page.waitForFunction(() => {
  const T = window.__test__;
  return T.vfpPISeriesLoaded() && T.spinBankLoaded() && T.lunarBankLoaded() && T.beatTableLoaded();
}, null, { timeout: 120000 });
const after = await pageState();
const t1 = Date.now();
const rowsAfter = await evaluatePairs(after.hasTierModelHook, 'after');
if (!after.hasTierModelHook) fillModelSideInNode(rowsAfter, 'after');
const summaryAfter = report(`AFTER all four landings (series ${after.series} · spin ${after.spin} · lunar ${after.lunar} · beat ${after.beat}; ${((Date.now() - t1) / 1000).toFixed(1)} s)`, rowsAfter, 'after');

// The landing's own effect on the BROWSER side: a value that moved between the two reads was derived
// before the artifact landed and re-derived after (R75-4's class) — or depends on the artifact by design.
console.log('\nBROWSER values that moved between the two reads (the landings\' effect on the browser side; the held-back pass\'s arguments only):');
let moved = 0;
for (const p of PAIRS) {
  const argsB = argsOf(p, 'before');
  const rb = rowsBefore.filter((x) => x.name === p.name);
  const ra = rowsAfter.filter((x) => x.name === p.name);
  for (let i = 0; i < rb.length; i++) {
    const j = p.args.findIndex((a) => JSON.stringify(a) === JSON.stringify(argsB[i]));
    if (j < 0 || rb[i].err || ra[j].err) continue;
    /** @type {Record<string, number|null>} */ const f0 = {}; flatten(rb[i].b, '', f0);
    /** @type {Record<string, number|null>} */ const f1 = {}; flatten(ra[j].b, '', f1);
    const scale = scaleOf(p, argsB[i]);
    for (const k of Object.keys(f0)) {
      const { cls, rel } = classify(f0[k] ?? null, f1[k] ?? null, scale);
      if (cls !== 'EXACT') { moved++; if (moved <= 60) console.log(`  ${p.name}.${k} @ ${JSON.stringify(argsB[i])}: ${f0[k]} → ${f1[k]} (rel ${Number.isFinite(rel) ? rel.toExponential(2) : 'nil'})`); }
    }
  }
}
console.log(moved === 0 ? '  none' : `  ${moved} leaves moved${moved > 60 ? ' (first 60 shown)' : ''}`);

if (s.errors.length) console.log(`\npage errors: ${s.errors.length}\n  ` + s.errors.slice(0, 5).join('\n  '));
await s.dispose();

if (JSON_OUT) {
  writeFileSync(JSON_OUT, JSON.stringify({ readAt: new Date().toISOString(), before, after, summaryBefore, summaryAfter, rowsBefore, rowsAfter }, null, 1));
  console.log(`\nrows written to ${JSON_OUT}`);
}
process.exit(s.errors.length ? 1 : 0);
