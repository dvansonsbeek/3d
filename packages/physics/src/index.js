/**
 * @essrt/physics — the pure physics core.
 *
 * PHASE 2 SKELETON. No physics has moved yet; `script.js` remains the
 * implementation. This file exists so the architecture rules have something to
 * enforce before code arrives — that ordering is the whole point of Phase 2.
 *
 * Three rules this package must never break (IP-unified-architecture.md §2b, §2h):
 *
 *   1. It imports NOTHING external. Not `three`, not `fs`, not `next`, not
 *      `document`, not `process`. Language built-ins only.
 *   2. Constants are INJECTED, never imported. A `import { H } from './constants'`
 *      inside a layer is a design defect, not a shortcut — it makes
 *      counterfactuals impossible, which is the one capability DE440 and Laskar
 *      cannot offer.
 *   3. No scene-graph scaffold. `containerObj`, `pivotObj`, `planetObj`,
 *      `orbitCentera/b/c`, `orbitTilta/b`, `startPos` are Tychosium-derived (GPL)
 *      and belong to `simulator`. Nothing GPL-derived may be reachable from here,
 *      because this package is the one that can be licensed commercially.
 *
 * All three are enforced: `npm run lint` and `npm run check:boundaries`.
 */

import { DEFAULT_CONSTANTS as GENERATED, CONSTANTS_HASH, MODEL_VERSION, PREPRINT_DOI, REFERENCE_DATA } from './constants/index.js';
import { FITTED_COEFFICIENTS as FITTED, COEFFICIENTS_HASH as COEFF_HASH } from './constants/index.js';
import { assembleModel } from './model.js';

/**
 * Keys `createModel` refuses. Derived from REFERENCE_DATA rather than listed by
 * hand, so classifying a new block in the generator automatically protects it —
 * a hand-written list would drift the moment someone added a bound.
 * @type {string[]}
 */
const NEVER_INJECTABLE = Object.keys(REFERENCE_DATA);

/**
 * @typedef {Record<string, unknown> & { hash?: string }} Constants
 */

/**
 * @typedef {ReturnType<typeof assembleModel>} ModelSurfaces
 */

/**
 * @typedef {Object} ModelIdentity
 * @property {string} modelVersion
 * @property {string} constantsHash    THIS context's hash — distinct for a counterfactual
 * @property {string} coefficientsHash
 * @property {boolean} counterfactual
 * @property {string} preprintDoi
 */

/**
 * @typedef {{
 *   constants: Constants,
 *   hash: string,
 *   eccentricity: (year: number) => number,
 *   identity: ModelIdentity,
 * } & ModelSurfaces} Model
 */

/**
 * Generated at build time from `public/input/astro-reference.json` (plus the
 * deep-time block the generator assembles)
 * (§2g) by `tools/constants/generate.mjs`. 324 values across 15 blocks.
 *
 * Free parameters and measured anchors only. Validation targets are excluded by
 * the generator's CLASSIFICATION map, so a counterfactual cannot move the
 * goalposts it is judged by (§2d).
 * @type {Constants}
 */
export { GENERATED as DEFAULT_CONSTANTS, CONSTANTS_HASH, MODEL_VERSION, PREPRINT_DOI };

/**
 * Validation targets and presentation data. Single-sourced so nothing keeps a
 * duplicate copy, but NOT part of the model context — `createModel` refuses
 * these keys (§2d).
 */
export { REFERENCE_DATA };

/**
 * Fitting-pipeline output at full precision, with its own hash (§2j).
 * Not part of the injectable context: a counterfactual perturbs the parameters
 * we chose, not the 2,400-term output of a fit.
 */
export { FITTED_COEFFICIENTS, COEFFICIENTS_HASH } from './constants/index.js';

/**
 * Phase 6 surface — the epoch layer. `createEpochPrimitives` + `deriveEpochParams`
 * are what `src/script.js` and `tools/lib/deep-time.js` converge on: one
 * derivation of the parameter bundle, one implementation of the chain. The
 * browser imports these; the Node engine is held bit-identical by the layer0
 * identity gate until Phase C rewrites it as an adapter.
 */
export { createEpochPrimitives } from './layer0/index.js';
export { deriveEpochParams } from './layer0/derive-params.js';
export { createDerivedViews } from './layer1/index.js';
// The deep-time calendar (year ↔ JD under the drifting year length) — ONE
// implementation for both engines. CJS on purpose: tools/lib requires the same
// file via the exports-map subpath; re-exported here so bundled ESM
// consumers need only the package root.
export { createDeepCalendar } from './phase/deep-calendar.cjs';
// The civil calendar ↔ JD (Meeus ch. 7 with the 1582-10-15 reform) and the
// angle constants/wraps — ONE home for every runtime.
export { GREGORIAN_START, GREGORIAN_START_JD, calendarToJD, jdToCalendar, jdToDecimalYear, dayFractionToHMS, julianCalendarToJD, jdToJulianCalendar } from './time/calendar.cjs';
export { DEG2RAD, RAD2DEG, ARCSEC_PER_TURN, ARCSEC_PER_RAD, wrap360, wrap180, wrap180Closed, wrap2pi, wrapPi } from './math/angles.cjs';
// THE deep-time chain assembly — the GIA α channel, the Layer-0 bundle, the
// cited Moon-distance history, the ΔT cycle stack, |s₃|, the LOD/ΔT core, the
// lunar month chain and the mean*AtAge family, assembled ONCE from the
// generated constants; the Node twin and the browser destructure it.
export { createDeepTimeChain } from './deltat/deep-time-chain.js';
// The solar flux factor of date — the Sun's mass of date (μ = a₀/a(t), the chain's AU) through the two cited
// laws a ∝ 1/M and L ∝ M^P: S/S₀ = μ^(P+2), the mass term beside the standard luminosity evolution.
export { createInsolationOfDate, insolationOfDateOfModel, MASS_LUMINOSITY_EXPONENT, MASS_LUMINOSITY_EXPONENT_RANGE } from './sun/insolation-of-date.cjs';
// The count-bracket inversion — a dated section's counted 405-kyr cycles weigh the Sun (μ = (P₄₀₅/P_le)^(1/x)), the line
// through μ(0) = 1 over the sections, the massive-young-Sun shape between its cited anchors (plan 80 B).
export { invertCountBracket, fitMuSlopeThroughOrigin, massiveYoungSunMuAtAgeMa } from './sun/mu-count-bracket.cjs';
// The shadow cone's radii — ONE home the Besselian tier and the eclipse-horizons generator read (plan 82).
export { umbraRadiusKm, penumbraRadiusKm, umbraLengthKm, umbraRadiusAtSubLunarPointKm } from './eclipse/shadow-cone.cjs';
// The eclipse horizons of date — the best-case ground geometry of date and the age where its sign changes; the generator's
// three geometries and the simulator's mean-geometry landing read it (plan 82).
export { createEclipseHorizons, eclipseHorizonsOfModel, MEAN_GEOMETRY } from './eclipse/eclipse-horizons.cjs';
// The lunar perigee/node eccentricity sensitivities — the Meeus-effective pair, the physical pair's
// derivation and the Meeus Ch. 47 argument rates, ONE home (plan 23).
export { MOON_ECC_SENSITIVITY_PERIGEE, MOON_ECC_SENSITIVITY_NODE, deriveMoonEccSensitivities, MEEUS_ARGUMENT_RATES_DEG_PER_CY } from './moon/ecc-sensitivities.cjs';
// The J2000 mass chain, the Moon's J2000 periods and the unit constants — ONE home.
export { computeMassChainJ2000, computeMoonPeriodsJ2000 } from './earth/mass-chain.cjs';
export { SECONDS_PER_DAY, DAYS_PER_JULIAN_YEAR, JULIAN_CENTURY_DAYS, SECONDS_PER_JULIAN_YEAR } from './constants/units.cjs';
// THE NAVIGABLE DOMAIN (time/navigable-domain.cjs, ONE home): how far every deep-jump table is built or banked.
export { NAVIGABLE_PAST_YEARS, NAVIGABLE_FUTURE_YEARS, deepTierWalkSpanYears } from './time/navigable-domain.cjs';
// THE SCENE'S CLOCK (time/scene-clock.cjs, ONE home): UT + (deltaTStart + the finders' curve) → the scene TT, and the
// engine year of a TT instant — the arithmetic the browser's _sceneJdTT / _engineYearTT and the model's own
// time.sceneJdTTFromJDUT / sceneYearFromJDUT share (plan 74; doc 111 §1.31).
export { sceneJdTTFromCurve, engineYearFromJdTT } from './time/scene-clock.cjs';
// D4b: the one-source cardinal structure — the EoC layer (year lengths,
// crossing offsets, the e(t)-proportional spread) on the movement's own
// e(t)/ϖ(t). Absolute dates deliberately excluded (per-renderer mean chain).
export { createCardinalStructure } from './cardinal/one-source-structure.cjs';
// Phase 8.2 — the lunar machinery, extracted layer by layer (survey order:
// eccentricity channel → month chain → cycle tables → arguments → series →
// apparent). Same CJS + root re-export convention.
export { createMoonMonthChain } from './moon/month-chain.cjs';
export { createChainCycleIntegrator } from './chain-cycles/index.cjs';
export { createMoonArguments } from './moon/arguments.cjs';
export { createMoonSeries } from './moon/series.cjs';
export { createMoonApparent } from './moon/apparent.cjs';
// R4 — the Earth frame of date (sun plane, equinox, spin axis from the one-source
// sample) and the offset-circle wheel-angle solver: the scene twins' one placement.
export { computeEarthFrameOfDate, solveWheelAngleForLongitude, computeSceneWorldFrameJ2000, SCENE_EQUINOX_VIEW_AZIMUTH_DEG } from './earth/frame-of-date.cjs';
// Phase 8.3 — the planet machinery, extracted by LAW over body records
// (survey order: geometry → channels → chains). The planets' elements of date
// have one home, the N-body chain.
export { derivePlanetGeometry, scaffoldOrbitInputs } from './planets/geometry.cjs';
export * as planetOrbitChain from './planets/orbit-chain.cjs';
// P5/K4.6c — the engine-D Keplerian chain (pure evaluator + the embedded
// governed artifact; the browser flag path consumes exactly these).
export { computeSecularShape } from './planets/secular-shape.cjs';
// `computeApsidalTangentDegPerYr` is the chain's ±150-yr central tangent of the perihelion
// longitude (the panels' "Prec." cell — osculating, NOT the ±1-kyr secular stencil of the
// "Secular" cell). Its former name `computeApsidalSecularDegPerYr` left the API at 24.0.0
// (no reader in the simulator, the website or the paper).
export { buildPlanetChainsFromArtifactData, computePlanetElementsAtYear, computeHeliocentricEclipticFromElements, computePoissonArgRad, computeOsculatingElements, solveKeplerRad, computeApsidalTangentDegPerYr, ANCHOR_EPOCH_YEAR, ANCHOR_EPOCH_JD } from './planets/keplerian-chain.cjs';
export { computeEquatorNodeOriginSFrameDeg, convertNodeSFrameToEquatorOriginDeg } from './planets/inv-plane-frame.cjs';
export { createSecularSeriesOverride } from './planets/secular-series.cjs';
// The planets' spin channel (the precession constant from each planet's own
// torques, the spin integrated on its own ζ plane history).
export { computePlanetPrecessionConstant, createPlanetSpinChannel, createPlanetSpinChannelFromArtifacts, computeObliquityJ2000Deg } from './planets/spin-channel.cjs';
export { CHAIN_ARTIFACT, CHAIN_ARTIFACT_HASH } from './planets/chain-artifact.js';
// The deep-time Earth-z channel (the deep lunar-chain modulation rides it).
export { createDeepEccChannel } from './moon/deep-ecc-channel.cjs';
export { DEEP_MODES_ARTIFACT, DEEP_MODES_ARTIFACT_HASH } from './moon/deep-modes-artifact.cjs';
// Stage C-3: the ONE home of the obliquity-hybrid / deep-orbital-history
// mathematics (published-ε surfaces + the deep insolation features).
export { createDeepOrbitalHistory } from './earth/deep-orbital-history.cjs';
// D6: the sidereal-year-of-date channel (banked λ̇ ratio × the caller's mass-loss law)
export { createSiderealYearChannel } from './earth/sidereal-year-channel.cjs';
// S2: THE ONE of-date year-length family (years + precession beats, SI seconds)
export { createYearLengths, computeMeanTropicalYearJ2000Days, ONE_FAMILY_WINDOW_YEARS } from './earth/year-lengths.cjs';
// THE ONE home of the composed lunisolar precession rate ψ̇(t) (spin ω(t) ×
// [solar torque + lunar torque on the recession history]) — falsification
// leg 1's physical rate.
export { computeSolarTorqueShare, createComposedPrecession } from './earth/precession-composed.cjs';
// The cited mean obliquity of date — the second column read from the Earth–Moon
// history; the precession RATE of date carries its cos ε̄(t)/cos ε̄(0) on the constant.
export { createMeanObliquityHistory } from './earth/mean-obliquity-history.cjs';
// The Laplace-plane regime of the lunar orbit (plan 31 A): the composed law's
// lunar term carries its regime factor R(t), the free inclination is derived on
// the cited distance, the lunar node and perigee of date carry the oblateness term.
export { createLaplacePlaneRegime, testParticleTiltFromEquatorDeg } from './earth/laplace-plane.cjs';
export { composeEclipticOfDate, createLunarPlaneScales, composeEclipticInclinationDeg, LUNAR_PLANE_TILT_ANCHOR_DEG } from './moon/plane-of-date.cjs';
// the solar perturbation of the lunar orbit OF DATE (plan 33 step 1): the m-family's Hill–Brown characteristic and the two ratios
export { solarCharacteristicPower, createSolarPerturbationScales } from './moon/solar-perturbation-scales.cjs';
// the obliquity a drawn scene shows beyond the hybrid's domain (plan 31 A2): the cited mean with the hybrid's wobble, handed over C¹
export { SCENE_OBLIQUITY_HANDOVER_YEARS, HYBRID_BEAT_TABLE_NODE_YEARS, sceneObliquityHandoverWeight, hybridBeatMeanDeg, hybridBeatBandDeg, createHybridBeatTable, composeSceneObliquityDeg, composeSceneObliquityBand } from './earth/scene-obliquity.cjs';
// L10 — the composition front door: one law set, N body records. Thin by
// design; engines keep their direct call sites (see planets/model.cjs).
export { createPlanetModel } from './planets/model.cjs';
// the planets' presentation names (code, not an input: not injectable, not hashed).
export { PLANET_DISPLAY_NAMES } from './planets/display-names.cjs';
// Phase 8.4 — the climate/ΔT machinery, extracted layer by layer.
export { createDeltaTCycles } from './deltat/cycles.cjs';
export { createDeepTimeLod } from './deltat/deep-time.cjs';
// The Earth–Moon distance history is a CITED PHYSICAL INPUT (Farhat et al.
// 2022, the AstroGeo22 ephemeris) read as a shape on the model's J2000 anchor.
export { createMoonDistanceHistory } from './deltat/moon-distance-history.cjs';
export { MOON_DISTANCE_ARTIFACT, MOON_DISTANCE_ARTIFACT_HASH } from './deltat/moon-distance-artifact.cjs';
export { deltaTEspenakMeeusCanonSeconds } from './deltat/historical.cjs';
export { evalClimateL1OrbitalPermil } from './climate/l1-orbital.cjs';
// Plan 69 — the GIA channel from load physics (ONE home), its ice-load records and its forecast forcing (generated embeds),
// and the fitted ice response's form (ONE home: the fitter and the channel evaluate it).
export { createGiaChannel, GIA_TABLE } from './climate/gia-channel.cjs';
export { ICE_LOAD_ARTIFACT, ICE_LOAD_ARTIFACT_HASH } from './climate/ice-load-artifact.cjs';
export { FORECAST_ARTIFACT, FORECAST_ARTIFACT_HASH } from './climate/forecast-artifact.cjs';
export { ICE_RESPONSE_CO2_START_KYR_BP, mergeOrbitalHistories, orbitalDesignRow, createCo2OfDate, relaxSeries, relaxedLogCo2Series, createIceResponseEvaluator } from './climate/ice-response.cjs';
// The forward figure's markers — ONE home of the formula evaluator, the extrema finder and the marker rule (doc 111 §1.52).
export { CLIMATE_FORWARD_MARKER_RULE, evalClimateFormulaProxyUnits, findExtrema, computeClimateForwardExtrema } from './climate/forward-extrema.cjs';
// Phase 8.5 — eclipse geometry (single-copy: the browser had no Node twin).
export { createEclipseFinders } from './eclipse/finders.cjs';
// Plan 33 — the eclipse formula of date and the ONE home of the shadow geometry the finders classify with.
export { createEclipseFormula, recurrencesOfDate, lunarShadowGeometry, lunarTypeAt, solarShadowGeometry, solarTypeAt, axisDistanceDeg, gammaEarthRadii, DANJON_EARTH_RADIUS_FACTOR, CANON_WINDOW_YEARS, RECURRENCE_DEFAULTS, TODAYS_RECURRENCE_NAMES } from './eclipse/formula.cjs';
// Plan 66 A — the observer tier (ONE home): the Sun's and the Moon's geometric altitude at a place, the Moon's
// horizontal parallax of date, rise / set / transit on a UT day with the Meeus thresholds, the local-mean-time
// helpers and the tier's era bound — the API's observer branch, the lunar-alignment gate's site rows and the
// browser's rise-and-set panel read these.
export { OBSERVER_ERA_YEARS, OBSERVER_ERA_CODE, OBSERVER_ERA_REASON, assertObserverEra, moonAltitudeDegAt, sunAltitudeDegAt, moonHorizontalParallaxDegAt } from './observer/altitude.cjs';
export { SUN_RISE_SET_ALTITUDE_DEG, HORIZON_REFRACTION_DEG, MOON_PARALLAX_THRESHOLD_FACTOR, riseSetThresholdDeg, riseSetAtDay, localMeanDayStartJDUT, localMeanTimeHours, utHours } from './observer/rise-set.cjs';
// PLAN 28 §A — the Galactic frame at J2000 (ONE home): the Milky Way dome's frame, the catalogue stars' later
export { GALACTIC_NORTH_POLE_J2000_DEG, GALACTIC_CENTRE_J2000_DEG, SUN_GALACTIC_ORBIT, equatorialUnitVector, galacticTriadEquatorialJ2000, equatorialToGalacticDeg, galacticTurnRadAtYear } from './sky/galactic-frame.cjs';
// plan 28 §F2 — the constellations the ecliptic of date crosses (Roman 1987's B1875 box lookup on the IAU boundaries)
export { CONSTELLATION_NAMES, ECLIPTIC_J2000_EQUATORIAL, JD_B1875, precessionMatrixJ2000To, setBoundaryTable, constellationName, constellationAtB1875, constellationOfVectorJ2000, constellationAtJ2000, eclipticFrame, eclipticPointJ2000, raDecOfVector, eclipticCrossings, constellationAtLongitude } from './sky/ecliptic-constellations.cjs';
// plan 28 §D — the stars' Galactic orbits relative to the Sun (the second-order epicycle about each body's own guiding centre)
export { LOCAL_GALACTIC_KINEMATICS, RADIAL_AMPLITUDE_MAX, SUN_EPOCH_YEAR, ORBIT_INTEGRATION, KMS_PER_MASYR_KPC, localRotationCurve, heliocentricGalacticState, orbitElements, radiusAt, galactocentricPositionAt, galactocentricPositionAtYear, heliocentricGalacticAtYear, galacticAcceleration, galactocentricState, integrateOrbitRK4, integrationSchedule, integratedStateAtYear, mainSequenceLifetimeYears, sunHeightPcAtYear, MILKY_WAY_LIGHT_DISTANCE_PC, milkyWayLatitudeShiftDegAtYear } from './sky/galactic-orbits.cjs';
// plan 31 B — the early recession, Roche zone → the cited history's first sample: a LABELLED SCENARIO (ONE home moon/early-recession)
export { EARLY_RECESSION_SCENARIO, createEarlyRecession } from './moon/early-recession.cjs';
// plan 31 B — the Moon's axial tilt of date: the Cassini state on the regime of date (ONE home moon/cassini-state)
export { CASSINI_FIGURE, figureAtDistance, cassiniEquationRoots, classifyCassiniStates, createCassiniState } from './moon/cassini-state.cjs';
// plan 28's follow-up — the supernova ILLUSTRATION: the lifetime band's end for the massive stars (the instants, the light curve, the magnitudes)
export { SUPERNOVA_ILLUSTRATION, isSupernovaCandidate, supernovaMagnitudeOffsetDays, supernovaApparentMagnitude, supernovaVisibleDays, supernovaInstantsYears } from './sky/supernova.cjs';
// Phase 8.6 — the published reference curves (external comparison formulas
// and datasets, exactly as published; comparison references, never inputs).
// (reference/published-curves MIGRATED to @essrt/reference at the 4.0.0
// major — the published model package carries no comparison references;
// the K2 one-way wall is package-structural.)

/**
 * Build a model bound to a set of constants.
 *
 * Dependency injection rather than import is the key decision (§2d): it is what
 * makes `createModel({ ...DEFAULT_CONSTANTS, neptuneMassRatio: x })` express a
 * counterfactual. Retrofitting it later is prohibitive, so the shape lands now
 * even though the body is empty.
 *
 * @param {Constants} [constants]
 * @param {{ laws?: { eccentricityAt?: (year: number) => number, eccentricityRateAt?: (year: number) => number, perihelionLongitudeDegAt?: (year: number) => number }, secularSeriesArtifact?: any, giaEllipticityOfDate?: boolean, spinCheckpointsArtifact?: any, obliquityBeatTableArtifact?: any, lunarCheckpointsArtifact?: any }} [opts]
 *   `laws` — research overrides for Earth's orbit laws (doc 109 §7); absent = the shipped laws, bit-identical. Not part of the hash.
 * @returns {Model}
 */
export const createModel = (constants = GENERATED, opts = {}) => {
  // Validation targets are not merely absent from DEFAULT_CONSTANTS — they are
  // REFUSED here. Absence alone only stops the spread form
  // `{...DEFAULT_CONSTANTS, x}`; nothing stopped a caller passing a bound
  // explicitly. Saturn fails its Laplace-Lagrange bound in verify-laws (44/45),
  // and a counterfactual that could widen that bound would be measuring itself.
  for (const key of NEVER_INJECTABLE) {
    if (constants && Object.prototype.hasOwnProperty.call(constants, key)) {
      throw new Error(
        `physics: "${key}" is a validation target and cannot be injected (§2d). `
        + 'It is exported as REFERENCE_DATA, which createModel does not accept — '
        + 'a counterfactual must not be able to move the goalposts it is judged by.',
      );
    }
  }

  // Test the ARGUMENT, not the copy. `ctx` below is a fresh frozen object, so
  // `ctx === GENERATED` is never true and the fast path never fired — every
  // call fell through to isDefault(), which serialises the whole context twice.
  // Harmless at 10 KB (~0.4 ms); ruinous once the fitted coefficients arrive,
  // which are ~400 KB.
  const isGeneratedDefault = constants === GENERATED;

  const ctx = Object.freeze({ ...constants });

  // The hash identifies THIS context, not the default one. A counterfactual
  // that reported the default hash would be unreproducible — you could not tell
  // from a stored result which constants produced it, which is the whole point
  // of carrying a hash (§2d). Recomputed rather than copied for that reason.
  //
  // isDefault() still runs for a caller who passes a value-identical COPY
  // (`{...DEFAULT_CONSTANTS}`); only the identity case is short-circuited.
  const hash = isGeneratedDefault || isDefault(ctx) ? CONSTANTS_HASH : hashOf(ctx);

  // The §7a assembly: every factory wired from THIS context, so counterfactual
  // constants flow through the entire motion model.
  // opts.laws — research overrides for Earth's orbit laws (see assembleModel);
  // absent = the shipped laws, bit-identical. Never part of the hash.
  // opts.secularSeriesArtifact — S3 tier unification: the governed
  // secular-series artifact (data/nbody-secular-series.json, parsed).
  // When present the of-date year-length family runs the SERIES tier
  // exactly like the browser; absent (the bare npm package) the mode
  // tail serves every epoch. Never part of the hash: it is the governed
  // artifact, not a parameter.
  // opts.giaEllipticityOfDate — false builds the one-source history on the
  // orbital forcing alone (no ice-driven J₂(t) factor): the T1 line derivation
  // (see assembleModel). Default true = the shipped physics. Never part of the hash.
  // opts.spinCheckpointsArtifact — plan 24: the spin-axis checkpoint bank
  // (data/spin-axis-checkpoints.json, parsed), the walk's exact state every
  // 250 kyr; a deep POINT read then walks at most one spacing (a cumulative
  // lunar table still integrates from J2000). Never part of the
  // hash: it is the governed artifact of the walk this context runs, and the
  // nodes it yields are bit-identical to the full walk's (the purity gate).
  // The bank is the SHIPPED context's walk: under altered constants (a counterfactual) or
  // research law overrides α(t) differs and the walk must be its own — the bank is ignored
  // there by construction, never trusted to the caller.
  const bankAllowed = hash === CONSTANTS_HASH && !(opts.laws && Object.keys(opts.laws).length) && opts.giaEllipticityOfDate !== false;
  const surfaces = assembleModel(ctx, FITTED, opts.laws ?? {}, opts.secularSeriesArtifact ?? null,
    { giaEllipticityOfDate: opts.giaEllipticityOfDate !== false,
      spinCheckpointsArtifact: bankAllowed ? (opts.spinCheckpointsArtifact ?? null) : null,
      // plan 25: the lunar cumulative bank rides the same guard (the prefixes are the shipped context's sums)
      lunarCheckpointsArtifact: bankAllowed ? (opts.lunarCheckpointsArtifact ?? null) : null });

  return {
    constants: ctx,
    hash,

    // The published periods are `epoch.axialPrecessionYearsAtYear` and the
    // lunisolar surface's apsidal and perihelion-of-date periods; the
    // counterfactual gate reads the obliquity anchor through the assembly.

    /**
     * Earth eccentricity at a year — the one-source series through the §7a assembly.
     * @param {number} year
     * @returns {number}
     */
    eccentricity: (year) => surfaces.earth.eccentricity(year),

    /**
     * Model identity (§10 two-axis): the hash is THIS context's hash, so a
     * counterfactual assembly is self-identifying.
     */
    identity: Object.freeze({
      modelVersion: MODEL_VERSION,
      constantsHash: hash,
      coefficientsHash: COEFF_HASH,
      counterfactual: hash !== CONSTANTS_HASH,
      preprintDoi: PREPRINT_DOI,
      // Which evaluator serves Earth's orbit elements away from J2000: the banked
      // N-body series (every published surface passes it) or the embedded 18-term
      // mode table (the bare package — exact at J2000, e RMS 3.6e-3 vs La2010a
      // over 500 kyr where the series reads 2.5e-5). A stored result names it.
      earthElements: opts.secularSeriesArtifact ? 'secular-series' : 'mode-table',
    }),

    // The assembled surfaces (§7a step 1): epoch, earth, lengths, cardinal, moon.
    ...surfaces,
  };
};

/**
 * Key-sorted canonical form, so the digest depends on values and not on
 * property insertion order — `{...DEFAULT, x}` and `{x, ...DEFAULT}` describe
 * the same counterfactual and must hash alike.
 *
 * @param {unknown} v
 * @returns {unknown}
 */
const canonical = (v) => {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === 'object') {
    const o = /** @type {Record<string, unknown>} */ (v);
    return Object.fromEntries(Object.keys(o).sort().filter((k) => k !== 'hash').map((k) => [k, canonical(o[k])]));
  }
  return v;
};

/**
 * @param {Constants} ctx
 * @returns {boolean} true when ctx is value-identical to the generated set
 */
const isDefault = (ctx) =>
  JSON.stringify(canonical(ctx)) === JSON.stringify(canonical(GENERATED));

/**
 * FNV-1a over the canonical form. Not cryptographic and does not need to be —
 * it distinguishes constant sets, it does not authenticate them. `node:crypto`
 * is unavailable here by design: physics imports no Node builtins (§2b),
 * because it runs in a browser too.
 *
 * @param {Constants} ctx
 * @returns {string} 16 hex chars, prefixed to mark it as a derived context
 */
const hashOf = (ctx) => {
  const s = JSON.stringify(canonical(ctx));
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x85ebca6b) >>> 0;
  }
  return `cf-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
};
