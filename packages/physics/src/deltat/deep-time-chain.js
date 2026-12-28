/**
 * THE DEEP-TIME CHAIN — ONE assembly.
 *
 * Before B2 three runtimes assembled the same chain by hand from the same
 * factories — `packages/physics/src/model.js`, `tools/lib/deep-time.js`
 * ("copy, keep in sync") and the `src/script.js` block — each deriving the
 * GIA α channel, the Layer-0 parameter bundle, the cited Moon-distance
 * history, the ΔT cycle stack, |s₃|, the LOD/ΔT core and the lunar month
 * chain, and each carrying its own `mean*AtAge` wrappers. This module is
 * that assembly, once, from the generated constants and fitted
 * coefficients; the runtimes destructure it and keep only what is genuinely
 * theirs (the browser's research toggles and snapshot mode, the Node
 * engine's env gates and scene grid, the model's one-source movement).
 *
 * Bit-identity rule: every operation here is the twins'
 * operation in the twins' order — floating point is not associative, and
 * the goldens pin the values.
 *
 * Twin differences that are CONVENTIONS, kept as parameters:
 *  - `ageAnchorYear`: the year the scene-anchored readers (`h5Correction`,
 *    `frameworkDeltaT`, `ageFromSceneYear`) convert to t_Ma from — J2000 = 2000,
 *    the SAME anchor as the chain's own age (`yearToTMa`, the Layer-0 rule, the
 *    raw integral's zero, the cycles' year). Until the ΔT stack's re-close on one
 *    axis (doc 111 §1.53) every twin passed the scene epoch 2000.5 here and read
 *    the whole stack half a year deep against the fitted convention.
 *  - `flagsAt()`: the ΔT stack's five post-integration terms, each
 *    switchable (the browser's research toggles; the Node engine maps its
 *    two env gates onto them; the model runs all ON).
 *  - the stellar day: ONE form, the precession offset PROJECTED onto the
 *    equator (`stellarDayRaProjection`, cos ε₀) — `meanStellarDayAtAge`; the
 *    browser projects too (by ε of date), the unprojected form is retired
 *    (plan 72, R72-4: 758 µs off the IAU referee at J2000).
 */

import { deriveEpochParams } from '../layer0/derive-params.js';
import { createEpochPrimitives } from '../layer0/index.js';
import { computeMeanTropicalYearJ2000Days } from '../earth/year-lengths.cjs';
// The GIA channel from load physics — ONE home climate/gia-channel.cjs (plan 69): the two-mode degree-2
// response to the ice load (the records behind J2000, the fitted ice response ahead), α by the degree-2
// identity; its records and its forecast forcing are generated embeds (tools/constants/generate.mjs).
import { createGiaChannel } from '../climate/gia-channel.cjs';
import { ICE_LOAD_ARTIFACT } from '../climate/ice-load-artifact.cjs';
import { FORECAST_ARTIFACT } from '../climate/forecast-artifact.cjs';
import { createMoonDistanceHistory } from './moon-distance-history.cjs';
import { createMeanObliquityHistory } from '../earth/mean-obliquity-history.cjs';
// The Laplace-plane regime of the lunar orbit — ONE home earth/laplace-plane.cjs (plan 31 A):
// the composed law's lunar term carries its regime factor R(t), the month chain's
// perigee and node of date carry the oblateness term of date.
import { createLaplacePlaneRegime } from '../earth/laplace-plane.cjs';
// The day's law — ONE home earth/day-length-law.cjs (plan 71 B): the vertical angular momentum conserved up to the
// solar tide's transfer, with the reduced mass, the Sun-perturbed mean motion and the spin-dependent moment; the
// former scalar form kept as the Laplace regime's seed.
import { createDayLengthLaw, spinMomentFactors } from '../earth/day-length-law.cjs';
import { NAVIGABLE_PAST_YEARS, NAVIGABLE_FUTURE_YEARS } from '../time/navigable-domain.cjs';
import { createDeltaTCycles, DT_CYCLE_FLAG_NAMES } from './cycles.cjs';
import { createDeepTimeLod } from './deep-time.cjs';
import { createDeepEccChannel } from '../moon/deep-ecc-channel.cjs';
import { createMoonMonthChain } from '../moon/month-chain.cjs';
import { massLossScaledLinearAtAge, driver2PeriodSecondsAtAge, synodicPeriodSeconds } from '../planets/orbit-chain.cjs';
import { computeMassChainJ2000, computeMoonPeriodsJ2000 } from '../earth/mass-chain.cjs';

// The lunar perigee/node eccentricity sensitivities — ONE home moon/ecc-sensitivities.cjs
// (plan 23): the Meeus-effective pair and the PHYSICAL pair derived from it there.
import { deriveMoonEccSensitivities } from '../moon/ecc-sensitivities.cjs';

/**
 * The ΔT stack's switches. `resonator` gates the swing's δLOD terms; the
 * swing's ΔT term is gated by `resonatorDeltaT` when given (the Node twin
 * gates it on BOTH env vars, DT_CORRECTIONS and DT_RESONATOR), else by
 * `resonator`. The four cycles' δLOD terms follow their flags only when
 * `cycleLodFollowsFlags` is true (the browser's research toggles switch a
 * cycle's ΔT and δLOD together); the Node twin sums them unconditionally.
 * Their ΔT terms always follow their flags. Identical with every flag ON.
 * @typedef {{bond: boolean, hallstatt: boolean, jose5: boolean, jose4: boolean, resonator: boolean, resonatorDeltaT?: boolean, cycleLodFollowsFlags?: boolean}} DeltaTFlags
 */

/**
 * @param {{
 *   constants: any,
 *   fitted: any,
 *   deepModes: any,
 *   moonDistanceArtifact: any,
 *   ageAnchorYear?: number,
 *   flagsAt?: () => DeltaTFlags,
 *   planetAuRatios?: Record<string, number>,
 *   stellarDayRaProjection?: number,
 * }} deps — `constants` the generated DEFAULT_CONSTANTS, `fitted` the
 *   generated FITTED_COEFFICIENTS, `deepModes` the DEEP_MODES_ARTIFACT,
 *   `moonDistanceArtifact` the MOON_DISTANCE_ARTIFACT — the cited distance
 *   AND mean-obliquity columns, plan 12 option A / §8 (a) (injected so a
 *   counterfactual context can replace any of them); `ageAnchorYear` the
 *   scene epoch (default constants.timeReference.sceneEpochYear);
 *   `flagsAt` the ΔT stack's switches (default all ON); `planetAuRatios`
 *   the planets' J2000 semi-major axes in AU (for the per-planet family);
 *   `stellarDayRaProjection` cos ε₀-class factor for the projected stellar day
 *   (the J2000 constant; the chain multiplies the cited mean obliquity's
 *   cosine ratio of date onto it — plan 76 B5).
 */
export function createDeepTimeChain(deps) {
  const C = deps.constants, F = deps.fitted;
  // the default: every cycle ON (the names from their one home, deltat/cycles.cjs) and the swing ON
  const defaultFlags = /** @type {DeltaTFlags} */ ({ ...Object.fromEntries(DT_CYCLE_FLAG_NAMES.map((n) => [n, true])), resonator: true });
  /** @type {() => DeltaTFlags} */
  const flagsAt = deps.flagsAt ?? (() => defaultFlags);
  // J2000 — the chain's own age anchor (the Layer-0 rule); the scene epoch 2000.5 that every twin
  // passed here put the scene-anchored reads half a year deep against the fitted stack (doc 111 §1.53).
  const ageAnchorYear = deps.ageAnchorYear ?? 2000;

  // ── Derived constants (constants.js §9 order — the twins' operations) ─────
  const meanSolarYearDays = computeMeanTropicalYearJ2000Days(C.yearLengthRef.siderealYear, C.earthOrbital.generalPrecessionJ2000_arcsecPerYr);
  const meanSiderealYearDays = C.yearLengthRef.siderealYear;
  const meanSiderealYearSeconds = meanSiderealYearDays * 86400;
  const meanLengthOfDay = C.yearLengthRef.solarDay;
  const meanTropicalYearJ2000Seconds = meanSolarYearDays * meanLengthOfDay;
  const siTropicalYearDays = meanTropicalYearJ2000Seconds / 86400;
  const axialPrecessionJ2000Years = 1296000 / C.earthOrbital.generalPrecessionJ2000_arcsecPerYr;
  const axialPrecessionJ2000Days = axialPrecessionJ2000Years * 365.25;

  const G_CONSTANT = C.physicalConstants.G_CONSTANT;
  const MASS_RATIO_EARTH_MOON = C.physicalConstants.MASS_RATIO_EARTH_MOON;
  const currentAUDistance = C.physicalConstants.currentAUDistance;
  const earthMoiFactorJ2000 = C.physicalConstants.earthMoiFactorJ2000;
  const moonDistanceKm = C.moonReference.moonDistance;
  const moonSiderealMonthInput = C.moonReference.moonSiderealMonthInput;
  const moonSiderealMonth = moonSiderealMonthInput;

  // The mass chain (Moon Kepler → GM_EM → the Earth/Moon split → the Sun) — ONE home (B3)
  const mass = computeMassChainJ2000({
    moonDistanceKm, moonSiderealMonthDays: moonSiderealMonth, meanSiderealYearDays,
    meanLengthOfDaySeconds: meanLengthOfDay, massRatioEarthMoon: MASS_RATIO_EARTH_MOON,
    currentAUDistanceKm: currentAUDistance, gravitationalConstantKm3KgS2: G_CONSTANT,
  });
  const moonOrbitalShift = mass.moonOrbitalShiftKm;
  const moonDistanceCorrected = mass.moonDistanceCorrectedKm;
  const GM_EARTH_MOON_SYSTEM = mass.gmEarthMoonSystemKm3S2;
  const GM_EARTH_ALONE = mass.gmEarthAloneKm3S2;
  const GM_MOON_ALONE = mass.gmMoonAloneKm3S2;
  const GM_SUN_PLUS_EARTH = mass.gmSunPlusEarthKm3S2;
  const GM_SUN = mass.gmSunKm3S2;
  const M_SUN = mass.sunMassKg;

  /** THE J2000 precession anchor p₀ as a period (plan 09: the IAU 2006 general precession). @returns {number} */
  const certifiedAxialPrecessionJ2000Years = () => axialPrecessionJ2000Years;
  /** p₀, ″/yr. @returns {number} */
  const precessionRateJ2000ArcsecPerYr = () => 1296000 / certifiedAxialPrecessionJ2000Years();

  // The lunar perigee/node eccentricity sensitivities (plan 23): the Meeus-effective pair and the
  // PHYSICAL pair derived from it by the T² identity (moon/ecc-sensitivities.cjs, the ONE home).
  // The month chain and the arguments module run the physical pair; the frame share the effective
  // pair carried rides the model's own precession of date instead (the arguments' pFix, on L′, ϖ
  // and Ω alike), so the frame-free arguments M′ and F cancel it at every epoch.
  const moonEccSensitivities = deriveMoonEccSensitivities({
    eccentricityJ2000: C.earthOrbital.earthEccentricityJ2000,
    eccentricityDotJ2000: C.earthOrbital.earthEccentricityDotJ2000,
    frameT2ArcsecPerCy2: C.moonMeeus.elpW1T2Decomposition_arcsecPerCy2.generalPrecessionPA_T2_Lieske1976,
    generalPrecessionArcsecPerYr: C.earthOrbital.generalPrecessionJ2000_arcsecPerYr,
  });

  // ── Layer 0 bundle ────────────────────────────────────────────────────────
  const EPOCH_PARAMS = deriveEpochParams({
    solarLuminosityW: C.physicalConstants.solarLuminosityW,
    solarWindKgPerS: C.physicalConstants.solarWindMassLossKgPerS,
    speedOfLightKmPerS: C.physicalConstants.speedOfLight,
    alpha1PerMa: C.deepTime.alpha1PerMa,
    meanSiderealYearSeconds,
    lodJ2000Seconds: meanLengthOfDay,
    sunMassKg: M_SUN,
    gmEarthAloneKm3S2: GM_EARTH_ALONE,
    gmMoonAloneKm3S2: GM_MOON_ALONE,
    gravitationalConstantKm3KgS2: G_CONSTANT,
    earthMoiFactorJ2000,
    earthDiameterKm: C.bodyDiametersKm.earth,
    moonDistanceKm,
    moonOrbitalEccentricity: C.moonReference.moonOrbitalEccentricityBase,
    gmEarthMoonSystemKm3S2: GM_EARTH_MOON_SYSTEM,
    gmSunKm3S2: GM_SUN,
    astronomicalUnitKm: currentAUDistance,
    earthOrbitalEccentricityJ2000: C.earthOrbital.earthEccentricityJ2000,
    moonEclipticInclinationJ2000Deg: C.moonReference.moonEclipticInclinationJ2000,
    axialPrecessionJ2000Years: certifiedAxialPrecessionJ2000Years(),
  });

  // ── α(t) and J₂(t): the GIA channel from LOAD PHYSICS (plan 69), the memo and the α pin ──
  // ONE home climate/gia-channel.cjs: the two-mode degree-2 response of the solid Earth to the ice load — the
  // sea-level stack and LR04 behind J2000 (the cited inventory's baseline beyond the record), the ice threshold
  // model (Paillard 1998) on the model's own forward forcing under the DRAWN CO₂ scenario ahead — on the cited Love numbers
  // and geometry (gia-load-physics.json), the slow mode SOLVED at construction on the cited glacial-peak
  // amplitude and the GIA-only present rate, α from J₂ by the degree-2 identity. Every twin reads this chain.
  // The GIA-only present rate the slow mode is solved on is the POSTERIOR of two measurements of the same quantity: the
  // satellite-minus-melt measure (gia-load-physics.json referees: the PRIOR, with its σ) and the eclipse record's profile
  // likelihood over the ΔT fit — recorded by the posterior fitter (data/gia-rate-posterior.json, embedded as
  // FITTED.GIA_RATE_POSTERIOR; plan 69 F2's follow-up). ONE eclipse-constrained input, declared; the timings and the ΔT
  // shape stay the clock's tests. Absent, the chain REFUSES: a fallback to the prior would hide the missing artifact.
  const giaRatePosterior = F.GIA_RATE_POSTERIOR;
  if (!giaRatePosterior || !Number.isFinite(giaRatePosterior.giaOnlyJ2RateJ2000PerYr)) {
    throw new Error('deep-time chain: the GIA-only rate posterior (data/gia-rate-posterior.json → FITTED.GIA_RATE_POSTERIOR) is absent — run `node tools/fit/gia-rate-posterior.js --write`, then `npm run constants:generate`');
  }
  const alphaGia = createGiaChannel({
    loadResponse: C.giaLoadPhysics.loadResponse,
    referees: { ...C.giaLoadPhysics.referees, giaOnlyJ2RateJ2000PerYr: giaRatePosterior.giaOnlyJ2RateJ2000PerYr },
    iceInventory: C.deepTime.iceInventory,
    iceLoad: ICE_LOAD_ARTIFACT,
    forecast: FORECAST_ARTIFACT,
    iceThreshold: F.ICE_THRESHOLD,
    j2J2000: C.physicalConstants.earthJ2,
    alphaJ2000: earthMoiFactorJ2000,
    earthMassKg: EPOCH_PARAMS.earthMassKg,
  });
  // The α reference: while a table is being BUILT α is held at its J2000
  // reference, or the table defines itself in terms of its own output.
  // Save/restore under try/finally.
  let latticeAlphaRef = false;
  /** @param {() => void} build */
  const withLatticeAlpha = (build) => { const prev = latticeAlphaRef; latticeAlphaRef = true; try { build(); } finally { latticeAlphaRef = prev; } };
  /** The SHIPPED α (the climate-modulated channel, the LOD's own) forced for a build or a read,
   *  whatever the caller's pin state: the position tables (plan 27) count the solar days the
   *  shipped LOD gives — under the α-reference pin (withLatticeAlpha) the J2000 day is 3.7 ms off and the era's UT count
   *  drifts 32 s in 24 years — and they must not inherit a pin from a caller's build.
   *  @param {() => void} build */
  const withShippedAlpha = (build) => { const prev = latticeAlphaRef; latticeAlphaRef = false; try { build(); } finally { latticeAlphaRef = prev; } };
  /** @type {Map<number, number>} */
  const alphaMemo = new Map();
  /** Exact-argument memo (pure dedupe, not a grid); the pin bypasses it. @param {number} tMa @returns {number} */
  const earthMoiFactorAtAge = (tMa) => {
    if (latticeAlphaRef) return earthMoiFactorJ2000;
    let v = alphaMemo.get(tMa);
    if (v === undefined) {
      v = alphaGia.alphaAt(2000 - tMa * 1e6);   // the chain's age is before J2000 = 2000.0, the Layer-0 rule (doc 111 §1.53)
      if (alphaMemo.size >= 8192) alphaMemo.clear();
      alphaMemo.set(tMa, v);
    }
    return v;
  };
  /** dα/dyear of date (0 under the pin) — the LOD rate decomposition's GIA row, analytic on the channel's table. @param {number} tMa @returns {number} */
  const earthMoiFactorRateAtAge = (tMa) => (latticeAlphaRef ? 0 : alphaGia.alphaRateAt(2000 - tMa * 1e6));
  /** J₂(t)/J₂₀ of the GIA channel at a calendar year — PURE in year. @param {number} year @returns {number} */
  const j2RatioAtYear = (year) => alphaGia.j2RatioAt(year);
  /** The Earth's moment of inertia of date, kg·m²: I(t) = α(t)·M_E·R_E² on the ice/GIA factor of date — what the LOD budget divides the angular momentum by. @param {number} tMa @returns {number} */
  const iEarthAtAge = (tMa) => earthMoiFactorAtAge(tMa) * EPOCH_PARAMS.earthMassKg * EPOCH_PARAMS.earthRadiusM * EPOCH_PARAMS.earthRadiusM;

  // ── The Earth–Moon distance history — the CITED INPUT (plan 12 option A) ──
  const recession = createMoonDistanceHistory({
    table: deps.moonDistanceArtifact,
    aMoonNowMetres: EPOCH_PARAMS.moonDistanceNowM,
    alpha1PerMa: EPOCH_PARAMS.alpha1PerMa,
  });
  // The cited mean obliquity ε̄(t) — the second column of the same history
  // the precession RATE of date is the constant's
  // scaling × cos ε̄(t)/cos ε̄(0); the hybrid keeps integrating on the constant.
  const meanObliquity = createMeanObliquityHistory({ table: deps.moonDistanceArtifact });

  // ── The solar tide's angular-momentum transfer (plan 69; the cited deceleration since piece F2) ──
  // The Sun's tidal torque on the Earth takes spin angular momentum into the heliocentric orbit. Its J2000 value is
  // the tide models' own: the present secular deceleration of the Earth's rotation per tidal constituent (Daher,
  // Arbic, Williams et al. 2021, Table 6 — gia-load-physics.json solarTide, cited) — the purely solar constituents
  // S2 and P1 whole, and the solar part of the lunisolar K1 and K2: ONE bulge at one frequency with one lag, each
  // body's torque on it linear in its own forcing, so the Sun's share is r/(1 + r) with r the solar/lunar
  // tide-raising ratio (GM_S/GM_M)(a_M/a_S)³ on the model's own masses and distances. The torque is
  // I_E(J2000) × |dω/dt|, constant over the channel's record domain (the Sun's forcing moves by < 10⁻⁴ over 5 Myr)
  // and switched off C¹ beyond it through the channel's own joins — the deep chain's net non-lunar braking is
  // bounded by the paleo record to a few per cent (the compensation an open item), and the momentum once
  // transferred stays transferred: L_EM(age) = L_EM,0 + T_solar·τ_eff(age), τ_eff the torque's weight integrated
  // from J2000 (exact: the smoothstep's integral in closed form). The J2000 day is untouched (τ_eff(0) = 0); the
  // lunar torque from the recession's own slope is kept beside it for the DERIVED share the registry reads.
  const solarTorque = (() => {
    const ST = C.giaLoadPhysics.solarTide;
    const SEC_PER_YR = 365.25 * 86400, SEC_PER_CY = 100 * SEC_PER_YR;
    const a0 = EPOCH_PARAMS.moonDistanceNowM;
    const daDtMPerS = -(/** @type {number} */ (recession.slopeMetresPerMaAtAge(0))) / 1e6 / SEC_PER_YR;   // forward time, the LLR rate
    const lunarKgM2PerS2 = EPOCH_PARAMS.moonMassKg * 0.5 * Math.sqrt(EPOCH_PARAMS.gmEarthMoonM3S2 / a0) * daDtMPerS * EPOCH_PARAMS.moonEccentricityFactor;
    const tideRaisingRatio = (GM_SUN / GM_MOON_ALONE) * (moonDistanceKm / currentAUDistance) ** 3;   // the Sun's forcing over the Moon's
    const kSolarFraction = tideRaisingRatio / (1 + tideRaisingRatio);                                  // the Sun's part of the K1 and K2 bulges
    const D6 = ST.constituentSpinDecelerationArcsecPerCy2;
    const spinDecelerationArcsecPerCy2 = D6.S2 + D6.P1 + kSolarFraction * (D6.K1 + D6.K2);            // negative: the spin slows
    const iEarthJ2000KgM2 = earthMoiFactorJ2000 * EPOCH_PARAMS.earthMassKg * EPOCH_PARAMS.earthRadiusM ** 2;
    const dOmegaDtRadPerS2 = spinDecelerationArcsecPerCy2 * (Math.PI / 648000) / (SEC_PER_CY * SEC_PER_CY);
    const torqueKgM2PerS2 = -iEarthJ2000KgM2 * dOmegaDtRadPerS2;                                         // the spin's loss rate, positive
    const share = torqueKgM2PerS2 / (lunarKgM2PerS2 + torqueKgM2PerS2);                                  // DERIVED: the solar fraction of the total braking torque
    const torqueKgM2PerSPerYr = torqueKgM2PerS2 * SEC_PER_YR;
    // The VERTICAL component the Sun's tide carries out of the Earth–Moon system (plan 71 B — the quantity the
    // day-length law conserves): per solar constituent S_W·C·ω̇·cos ε̄₀ − C·ω·sin ε̄₀·ε̇, the tilt rows the same
    // table's dε/dt column (the K rows on the same partition), S_W the moment's spin-dependence factor
    // (earth/day-length-law spinMomentFactors), ω the sidereal rotation rate.
    const DE = ST.constituentObliquityRateMuasPerYr;
    const SD = C.giaLoadPhysics.earthMoiSpinDependence;
    const eps0Rad = (meanObliquity.meanObliquityJ2000Deg * Math.PI) / 180;
    const wSid0 = (2 * Math.PI) / meanLengthOfDay + (2 * Math.PI) / meanSiderealYearSeconds;
    const sW0 = spinMomentFactors({ omegaRadPerS: wSid0, earthRadiusM: EPOCH_PARAMS.earthRadiusM, gmEarthAloneM3S2: GM_EARTH_ALONE * 1e9, fluidLoveNumberK2f: SD.fluidLoveNumberK2f, sphericalDistortionSf: SD.sphericalDistortionSf }).sW;
    const solarObliquityRateRadPerS = ((DE.S2 + DE.P1 + kSolarFraction * (DE.K1 + DE.K2)) * (Math.PI / 648000 / 1e6)) / SEC_PER_YR;
    const torqueZKgM2PerS2 = -(sW0 * iEarthJ2000KgM2 * dOmegaDtRadPerS2 * Math.cos(eps0Rad) - iEarthJ2000KgM2 * wSid0 * Math.sin(eps0Rad) * solarObliquityRateRadPerS);   // the z-loss rate, positive
    const torqueZKgM2PerSPerYr = torqueZKgM2PerS2 * SEC_PER_YR;
    const D = alphaGia.domain;
    const pastEdgeYr = D.recordEndKyrBP * 1000, futureEdgeYr = -D.forecastEndKyrBP * 1000, joinYr = D.joinKyr * 1000;
    const smooth = (/** @type {number} */ x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    /** the torque's weight at an age (yr, positive past): 1 inside the record domain, a smoothstep to 0 over the join beyond either edge */
    const weightAtAgeYr = (/** @type {number} */ ageYr) => {
      const edge = ageYr >= 0 ? pastEdgeYr : futureEdgeYr, d = Math.abs(ageYr) - edge;
      return d <= 0 ? 1 : 1 - smooth(d / joinYr);
    };
    /** ∫₀^age weight, yr — signed with the age (the past positive) */
    const effectiveYrAtAgeYr = (/** @type {number} */ ageYr) => {
      const edge = ageYr >= 0 ? pastEdgeYr : futureEdgeYr, m = Math.abs(ageYr);
      let v;
      if (m <= edge) v = m;
      else { const x = Math.min((m - edge) / joinYr, 1); v = edge + joinYr * (x - x * x * x + 0.5 * x * x * x * x); }   // ∫₀ˣ (1 − s(u)) du = x − x³ + x⁴/2
      return ageYr >= 0 ? v : -v;
    };
    const lEm0 = EPOCH_PARAMS.totalAngularMomentumKgM2S;
    return Object.freeze({
      /** the solar fraction of the total braking torque at J2000 — DERIVED from the cited deceleration against the lunar torque */
      shareOfBrakingTorque: share,
      /** the cited solar deceleration of the spin, ″/cy² (S2 + P1 + the Sun's part of K1 and K2) */
      spinDecelerationArcsecPerCy2,
      tideRaisingRatio, kSolarFraction,
      lunarTorqueJ2000KgM2PerS2: lunarKgM2PerS2,
      torqueKgM2PerS2,
      /** the deep past's constant: the momentum beyond the record domain, the transfer held (the genesis edge's budget) */
      lEmDeepPastKgm2S: lEm0 + torqueKgM2PerSPerYr * effectiveYrAtAgeYr(pastEdgeYr + joinYr),
      /** the Earth–Moon angular momentum of date, kg m²/s. @param {number} tMa */
      lEmAtAgeKgm2S: (tMa) => lEm0 + torqueKgM2PerSPerYr * effectiveYrAtAgeYr(tMa * 1e6),
      /** its rate in FORWARD time, kg m²/s per year (negative: the system loses spin to the orbit). @param {number} tMa */
      lEmRateKgm2SPerYrAtAge: (tMa) => -torqueKgM2PerSPerYr * weightAtAgeYr(tMa * 1e6),
      /** the VERTICAL loss rate the day-length law conserves against, kg m²/s² (positive) — the cited solar rows' dω/dt and dε/dt */
      torqueZKgM2PerS2,
      /** the vertical momentum's transfer so far relative to J2000, kg m²/s: positive into the past (not yet lost), negative ahead. @param {number} tMa */
      lZTransferKgm2SAtAge: (tMa) => torqueZKgM2PerSPerYr * effectiveYrAtAgeYr(tMa * 1e6),
      /** its FORWARD rate, kg m²/s per year (negative). @param {number} tMa */
      lZTransferRateKgm2SPerYrAtAge: (tMa) => -torqueZKgM2PerSPerYr * weightAtAgeYr(tMa * 1e6),
      /** the transfer held beyond the record domain — the genesis edge's constant */
      lZTransferDeepPastKgm2S: torqueZKgM2PerSPerYr * effectiveYrAtAgeYr(pastEdgeYr + joinYr),
      weightAtAgeYr, effectiveYrAtAgeYr,
    });
  })();

  // ── The ΔT cycle stack (the fitted terms, periods stated in years) ────────
  const DT = F.DT_STACK, RES = F.DT_RESONATOR;
  const dtCycles = createDeltaTCycles({
    taperFullHalfwidthYears: C.deepTime.dtStackTaperFullHalfwidthYr,
    taperTotalHalfwidthYears: C.deepTime.dtStackTaperTotalHalfwidthYr,
    tropicalYearSecondsJ2000: meanTropicalYearJ2000Seconds,
    cycles: {
      bond: { periodYears: DT.bond.period_yr, cosCoeffSeconds: DT.bond.cos_coeff_s, sinCoeffSeconds: DT.bond.sin_coeff_s },
      hallstatt: { periodYears: DT.hallstatt.period_yr, cosCoeffSeconds: DT.hallstatt.cos_coeff_s, sinCoeffSeconds: DT.hallstatt.sin_coeff_s },
      jose5: { periodYears: DT.jose5.period_yr, cosCoeffSeconds: DT.jose5.cos_coeff_s, sinCoeffSeconds: DT.jose5.sin_coeff_s },
      jose4: { periodYears: DT.jose4.period_yr, cosCoeffSeconds: DT.jose4.cos_coeff_s, sinCoeffSeconds: DT.jose4.sin_coeff_s },
    },
    resonator: {
      t0Years: RES.T0_yr,
      q: RES.Q,
      kicks: RES.kick_epochs_year.map(/** @param {number} t @param {number} i */ (t, i) => ({ tYear: t, cosSeconds: RES.kick_coefficients_s[i].cos, sinSeconds: RES.kick_coefficients_s[i].sin })),
      tones: RES.drive_tones.map(/** @param {{period_yr: number, phi_locked_rad: number, amp_s: number}} t */ (t) => ({ periodYears: t.period_yr, phiLockedRad: t.phi_locked_rad, ampSeconds: t.amp_s })),
    },
  });
  /** @param {string} name @param {number} year @returns {number} */
  const cycleDeltaT = (name, year) => dtCycles.cycleDeltaTSecondsAt(name, year);
  /** @param {string} name @param {number} year @returns {number} */
  const cycleLod = (name, year) => dtCycles.cycleLodSecondsAt(name, year);
  /** The resonator episode's ΔT term, 0 when its flag is off. @param {number} year @returns {number} */
  const resonatorSwingDeltaTCorrection = (year) => (flagsAt().resonator ? dtCycles.swingDeltaTSecondsAt(year) : 0);
  /** @param {number} year @returns {number} */
  const resonatorSwingLodCorrection = (year) => (flagsAt().resonator ? dtCycles.swingLodSecondsAt(year) : 0);
  /** @param {number} year @returns {number} */
  const resonatorSwingLodRate = (year) => (flagsAt().resonator ? dtCycles.swingLodRateAt(year) : 0);
  /** Sum of the cyclic δLOD contributions at a calendar year (s): the four flags plus the swing when ON. @param {number} year @returns {number} */
  const dtCycleLodCorrectionSum = (year) => {
    const f = flagsAt();
    const g = f.cycleLodFollowsFlags === true;
    return (g && !f.bond ? 0 : cycleLod('bond', year))
      + (g && !f.hallstatt ? 0 : cycleLod('hallstatt', year))
      + (g && !f.jose5 ? 0 : cycleLod('jose5', year))
      + (g && !f.jose4 ? 0 : cycleLod('jose4', year))
      + resonatorSwingLodCorrection(year);
  };

  // ── |s₃| — the dominant nodal mode of Earth's orbit ──────────────────────
  const s3ArcsecPerYr = (() => {
    const z = deps.deepModes.earthZeta
      .filter(/** @param {{omegaRadPerYr: number}} m */ (m) => Math.abs(m.omegaRadPerYr) > 1e-9)
      .sort(/** @param {{re: number, im: number}} a @param {{re: number, im: number}} b */ (a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))[0];
    return Math.abs((z.omegaRadPerYr * 180) / Math.PI) * 3600;
  })();

  // The Moon's J2000 periods on the IAU inputs — ONE home (B3): the star-referenced
  // apsidal/nodal anchors the month chain rides, and the days forms the twins publish.
  const moonPeriods = computeMoonPeriodsJ2000({
    moonSiderealMonthDays: moonSiderealMonth,
    moonApsidalPrecessionDaysOfDate: C.moonReference.moonApsidalPrecessionDaysOfDateInput,
    moonNodalPrecessionDaysOfDate: C.moonReference.moonNodalPrecessionDaysOfDateInput,
    axialPrecessionJ2000Days, meanSiderealYearDays, meanSolarYearDays,
  });
  const { moonApsidalJ2000Seconds, moonNodalJ2000Seconds, moonSiderealMonthJ2000Seconds } = moonPeriods;

  // ── The day's law (plan 71 B) — ONE home earth/day-length-law.cjs ────────
  // L_z = C(α, ω) ω cos ε̄ + L_orb(a) ⟨cos⟩, conserved up to the solar tide's vertical transfer; the orbit tilt
  // ⟨cos⟩ = cos θ_L cos i_L is a LAZY read of a Laplace regime assembled below. The regime's hydrostatic J₂ needs
  // the day, the day needs the regime's tilt: the loop is cut by ITERATION, each iterate a table — the SEED regime
  // on the former scalar day, a first law on its tilt, the SHIPPED regime on that law's day, and the shipped law on
  // the shipped regime's tilt. The tilt enters the day at 6e-4 at the genesis edge and the day enters the tilt at
  // 2 % per 2 % there, so the second iterate is the fixed point to 1e-6° in the tilt and 1e-8 s in the day
  // (test:lunar-braking pins both; doc 111 §1.68). Every rate is evaluated after assembly.
  /** @param {(tMa: number) => number|null} orbitTiltCosAtAge */
  const makeDayLengthLaw = (orbitTiltCosAtAge) => createDayLengthLaw({
    constants: {
      earthMassKg: EPOCH_PARAMS.earthMassKg, earthRadiusM: EPOCH_PARAMS.earthRadiusM, moonMassKg: EPOCH_PARAMS.moonMassKg,
      gmEarthMoonM3S2: EPOCH_PARAMS.gmEarthMoonM3S2, gmEarthAloneM3S2: GM_EARTH_ALONE * 1e9, moonEccentricityFactor: EPOCH_PARAMS.moonEccentricityFactor,
      lodJ2000Seconds: EPOCH_PARAMS.lodNowH13Seconds, moonDistanceJ2000M: EPOCH_PARAMS.moonDistanceNowM,
      moonSiderealMonthJ2000Seconds, siderealYearJ2000Seconds: meanSiderealYearSeconds,
      meanObliquityJ2000Deg: meanObliquity.meanObliquityJ2000Deg, alphaJ2000: earthMoiFactorJ2000,
      fluidLoveNumberK2f: C.giaLoadPhysics.earthMoiSpinDependence.fluidLoveNumberK2f, sphericalDistortionSf: C.giaLoadPhysics.earthMoiSpinDependence.sphericalDistortionSf,
      totalAngularMomentumKgM2S: EPOCH_PARAMS.totalAngularMomentumKgM2S, scalarLockDistanceM: EPOCH_PARAMS.moonLockDistanceM,
      // the hand-over age: the navigable domain's edge (the histories' last sample sits 5 kyr beyond it)
      historyEdgeMa: NAVIGABLE_PAST_YEARS / 1e6,
    },
    fns: {
      moonDistanceMetresAtAge: recession.distanceMetresAtAge, moonDistanceSlopeMetresPerMaAtAge: recession.slopeMetresPerMaAtAge,
      alphaAtAge: earthMoiFactorAtAge, alphaRateAtAge: earthMoiFactorRateAtAge,
      meanObliquityDegAtAge: meanObliquity.meanObliquityDegAtAge,
      orbitTiltCosAtAge,
      lZTransferKgm2SAtAge: solarTorque.lZTransferKgm2SAtAge, lZTransferRateKgm2SPerYrAtAge: solarTorque.lZTransferRateKgm2SPerYrAtAge,
      lZTransferDeepPastKgm2S: solarTorque.lZTransferDeepPastKgm2S, lEmAtAgeKgm2S: solarTorque.lEmAtAgeKgm2S,
    },
  });
  /** ⟨cos⟩ = cos θ_L cos i_L from a regime (a lazy read). @param {() => ReturnType<typeof createLaplacePlaneRegime>} regime */
  const orbitTiltCosFrom = (regime) => (/** @type {number} */ tMa) => {
    const th = regime().laplaceTiltFromEclipticDegAtAge(tMa), i = regime().freeInclinationDegAtAge(tMa);
    return th === null || i === null ? null : Math.cos((th * Math.PI) / 180) * Math.cos((i * Math.PI) / 180);
  };
  const dayLengthLawFirstIterate = makeDayLengthLaw(orbitTiltCosFrom(() => laplaceRegimeSeed));
  const dayLengthLaw = makeDayLengthLaw(orbitTiltCosFrom(() => laplaceRegime));

  // ── The LOD/ΔT core ───────────────────────────────────────────────────────
  const deepLod = createDeepTimeLod({
    dayLengthLaw,
    constants: {
      lTotalEmKgm2S: EPOCH_PARAMS.totalAngularMomentumKgM2S,
      mMoonAloneKg: EPOCH_PARAMS.moonMassKg,
      mEarthAloneKg: EPOCH_PARAMS.earthMassKg,
      rEarthMetres: EPOCH_PARAMS.earthRadiusM,
      gmEmM3PerS2: EPOCH_PARAMS.gmEarthMoonM3S2,
      eFactorMoon: EPOCH_PARAMS.moonEccentricityFactor,
      aLockMetres: EPOCH_PARAMS.moonLockDistanceM,
      aMoonNowMetres: EPOCH_PARAMS.moonDistanceNowM,
      alpha1PerMa: EPOCH_PARAMS.alpha1PerMa,
      lodNowH13Seconds: EPOCH_PARAMS.lodNowH13Seconds,
      meanSiderealYearJ2000Seconds: meanSiderealYearSeconds,
      solarMassLossFracPerYear: EPOCH_PARAMS.solarMassLossFracPerYear,
      precessionSolarShareJ2000: EPOCH_PARAMS.precessionSolarShareJ2000,
    },
    moonDistanceMetresAtAge: recession.distanceMetresAtAge,
    meanObliquityCosRatioAtAge: meanObliquity.cosRatioAtAge,
    // the Laplace-plane regime factor on the lunar term (built below, after the month chain
    // whose SOLAR node form it reads — a lazy read; every rate is evaluated after assembly)
    lunarRegimeFactorAtAge: (/** @type {number} */ tMa) => laplaceRegime.regimeFactorAtAge(tMa),
    moiFactorAtAge: earthMoiFactorAtAge,
    moiFactorRateAtAge: earthMoiFactorRateAtAge,
    // the solar tide's transfer (plan 69): the angular momentum of date and its forward rate
    lEmAtAgeKgm2S: solarTorque.lEmAtAgeKgm2S,
    lEmRateKgm2SPerYrAtAge: solarTorque.lEmRateKgm2SPerYrAtAge,
    precessionPeriodJ2000YearsFn: certifiedAxialPrecessionJ2000Years,
    nodalPeriodYearsFn: () => 1296000 / s3ArcsecPerYr,
    cycleLodSumAt: dtCycleLodCorrectionSum,
    swingLodAt: resonatorSwingLodCorrection,
    swingLodRateAt: resonatorSwingLodRate,
    moonDistanceSlopeMetresPerMaAtAge: recession.slopeMetresPerMaAtAge,
  });

  // ── Layer 0 primitives ────────────────────────────────────────────────────
  // The epoch layer carries no formula of date: the day is the day-length law (plan 71 B), the sidereal and
  // tropical years are this chain's own deepLod functions (ONE home deltat/deep-time.cjs; plan 71's rider).
  const l0 = createEpochPrimitives({ params: EPOCH_PARAMS, moonDistanceMetresAtAge: recession.distanceMetresAtAge, lodSecondsAtAge: dayLengthLaw.lodSecondsAtAge, siderealYearSecondsAtAge: deepLod.siderealYearSecondsAtAge, tropicalYearSecondsAtAge: deepLod.tropicalYearSecondsAtAge });

  // ── The ONE deep e and the lunar month chain ──────────────────────────────
  const deepEcc = createDeepEccChannel(deps.deepModes);
  /** [g(t)/g₀]^s — the e_E-channel modulation; ≡ 1 at J2000. @param {number} tMa @param {number} s @returns {number} */
  const eCompModulation = (tMa, s) => deepEcc.modulation(tMa, s);

  // (the Moon's J2000 periods — moonPeriods — are computed above the day's law, which reads the sidereal month)

  /** The chain's name for the Layer-1/2 mean day of date (deepLod.lodSecondsAtAge — the day-length law's day: the vertical angular momentum conserved up to the solar transfer, plan 71 B) on the cited histories, null beyond their span. @param {number} tMa @returns {number|null} */
  const meanLodSecondsAtAge = (tMa) => deepLod.lodSecondsAtAge(tMa);
  /** The chain's name for the sidereal year of date (deepLod.siderealYearSecondsAtAge): the J2000 year on the solar-mass law. @param {number} tMa @returns {number} */
  const meanSiderealYearSecondsAtAge = (tMa) => deepLod.siderealYearSecondsAtAge(tMa);
  /** The chain's name for the mean lunisolar precession period of date T_p(t) = 1,296,000/ψ̇(t) (deepLod.lunisolarPrecessionPeriodYearsAtAge), null beyond the history. @param {number} tMa @returns {number|null} */
  const meanLunisolarPrecessionPeriodYearsAtAge = (tMa) => deepLod.lunisolarPrecessionPeriodYearsAtAge(tMa);

  const moonChain = createMoonMonthChain({
    constants: {
      aMoonNowMetres: EPOCH_PARAMS.moonDistanceNowM,
      gmEarthMoonM3PerS2: EPOCH_PARAMS.gmEarthMoonM3S2,
      massRatioEarthMoon: MASS_RATIO_EARTH_MOON,
      moonSiderealMonthInputDays: moonSiderealMonthInput,
      meanSiderealYearJ2000Seconds: meanSiderealYearSeconds,
      moonApsidalJ2000Seconds,
      moonNodalJ2000Seconds,
      moonSiderealMonthJ2000Seconds,
      // plan 23: the PHYSICAL pair in the channel; the frame share rides the arguments' pFix
      sPerigee: moonEccSensitivities.perigeePhysical, sNode: moonEccSensitivities.nodePhysical,
    },
    fns: {
      // the solar Δa term's day rides the day-length law's SEED: the Laplace regime reads this chain's solar node
      // and perigee forms, and the law reads the regime's tilt — the seed cuts the cycle (plan 71 B); the term is a
      // 1e-4 correction whose own day-dependence is below 1e-6 at the genesis edge
      meanLodSecondsAtAge: dayLengthLaw.scalarSeedLodSecondsAtAge,
      meanSiderealYearSecondsAtAge,
      precessionPeriodYearsAtAge: meanLunisolarPrecessionPeriodYearsAtAge,
      modulation: eCompModulation,
      distanceMetresAtAge: recession.distanceMetresAtAge,
      laplaceRegime: () => laplaceRegime,
    },
  });

  // ── The Laplace-plane regime of the lunar orbit (plan 31 A) ──────────────
  // Built after the month chain (it reads the chain's SOLAR perigee/node forms); the LOD core,
  // layer0 and the month chain read it lazily. J₂ of date hydrostatic on the conservation LOD,
  // ε̄ the cited mean obliquity, the free inclination derived on the cited distance.
  /** The regime on a given day and moment of date — the shipped regime rides the day-length law's SEED (below); the gate
   *  rebuilds it on the SHIPPED day to pin the seed's fixed point (plan 71 B). @param {(tMa: number) => number|null} lodFn @param {(tMa: number) => number} iEarthFn */
  const makeLaplaceRegime = (lodFn, iEarthFn) => createLaplacePlaneRegime({
    constants: {
      earthJ2J2000: C.physicalConstants.earthJ2,
      earthRadiusMetres: EPOCH_PARAMS.earthRadiusM,
      astronomicalUnitMetres: currentAUDistance * 1000,
      gmSunM3S2: GM_SUN * 1e9,
      gmEarthAloneM3S2: GM_EARTH_ALONE * 1e9,
      gmEarthMoonM3S2: EPOCH_PARAMS.gmEarthMoonM3S2,
      moonMassKg: EPOCH_PARAMS.moonMassKg,
      moonEccentricityFactor: EPOCH_PARAMS.moonEccentricityFactor,
      earthEccentricityJ2000: C.earthOrbital.earthEccentricityJ2000,
      moonInclinationJ2000Deg: C.moonReference.moonEclipticInclinationJ2000,
      moonDistanceJ2000Metres: EPOCH_PARAMS.moonDistanceNowM,
      lodJ2000Seconds: EPOCH_PARAMS.lodNowH13Seconds,
      siderealYearJ2000Seconds: meanSiderealYearSeconds,
      precessionSolarShareJ2000: EPOCH_PARAMS.precessionSolarShareJ2000,
      meanObliquityJ2000Deg: meanObliquity.meanObliquityJ2000Deg,
      moonNodalJ2000Seconds, moonApsidalJ2000Seconds,
      // the table's extent: the navigable domain (ONE home time/navigable-domain), past ages positive
      tableAgeMinMa: -NAVIGABLE_FUTURE_YEARS / 1e6,
      tableAgeMaxMa: NAVIGABLE_PAST_YEARS / 1e6,
    },
    fns: {
      moonDistanceMetresAtAge: recession.distanceMetresAtAge,
      // the regime's hydrostatic J₂ and spin momentum ride the day-length law's SEED (the former scalar form)
      // and the moment of inertia on it — the law reads the regime's tilt, so the regime cannot read the law
      lodSecondsAtAge: lodFn,
      meanObliquityDegAtAge: meanObliquity.meanObliquityDegAtAge,
      iEarthAtAge: iEarthFn,
      lunarNodeSolarPeriodSecondsAtAge: moonChain.nodePrecessionSolarSecondsAtAge,
      lunarPerigeeSolarPeriodSecondsAtAge: moonChain.perigeePrecessionSolarSecondsAtAge,
      p0ArcsecPerYr: precessionRateJ2000ArcsecPerYr,
      // a table chunk is built with α at its J2000 reference (rule R2 — the GIA channel's 41-kyr ice
      // wobble reaches R through the LOD at 2e-7 in the era, which the 20-kyr grid cannot follow)
      underAlphaReferencePin: withLatticeAlpha,
    },
  });
  // The iterates (plan 71 B, the day-length law's comment above): the SEED regime on the former scalar day feeds the
  // first law's orbit tilt (no cycle: the seed reads no law); the SHIPPED regime — every published tilt, factor and
  // period — rides the first law's day and moment; the shipped law reads the shipped regime's tilt.
  const laplaceRegimeSeed = makeLaplaceRegime(dayLengthLaw.scalarSeedLodSecondsAtAge, dayLengthLaw.momentOfInertiaOnSeedAtAgeKgm2);
  const laplaceRegime = makeLaplaceRegime(dayLengthLawFirstIterate.lodSecondsAtAge, (/** @type {number} */ tMa) => dayLengthLawFirstIterate.momentOfInertiaAtAgeKgm2(tMa) ?? iEarthAtAge(tMa));

  // ── The ΔT integrator with the flag-keyed cache and the SEQUENTIAL adds ───
  /** @type {Map<string, number>} */
  const deltaTCache = new Map();
  /** ΔT in SI seconds at age tMa, RELATIVE TO J2000 (0 at tMa = 0); the raw Simpson
   *  integral plus the post-integration terms the flags switch, added one by one in
   *  the twins' order (pre-summing would change the FP association). @param {number} tMa @returns {number} */
  const meanDeltaTSecondsAtAge = (tMa) => meanDeltaTSecondsAtAges(tMa, tMa);
  /** The same ΔT with its TWO ages named (plan 27, doc 111 §1.36): the raw integral of the LOD
   *  history is a function of the physical (TT) age, the fitted era corrections were fitted on
   *  the civil calendar year of the UT count and keep that axis. One argument for both is the
   *  era's reading; the UT→TT bridge passes the TT age the UT count has reached for the first.
   *  An age is Myr before J2000 = year 2000.0 (the Layer-0 rule) and converts back to a year
   *  with that anchor; a caller that made its age from the scene epoch 2000.5 (`ageAnchorYear`
   *  as it was passed by every twin and by the UT↔TT bridge) read the whole stack half a year
   *  deep against the fitted convention — 9.3 s of ΔT at −1000, 0.22 s at J2000 (doc 111 §1.53).
   *  @param {number} tMaRaw @param {number} tMaCorrections @returns {number} */
  const meanDeltaTSecondsAtAges = (tMaRaw, tMaCorrections) => {
    if (tMaRaw === 0 && tMaCorrections === 0) return 0;
    const f = flagsAt();
    const resonatorDeltaT = f.resonatorDeltaT ?? f.resonator;
    const cacheKey = `${f.bond ? 'B' : '_'}${f.hallstatt ? 'H' : '_'}${f.jose5 ? 'J' : '_'}${f.jose4 ? 'W' : '_'}${resonatorDeltaT ? 'R' : '_'}:${tMaRaw}:${tMaCorrections}`;
    const hit = deltaTCache.get(cacheKey);
    if (hit !== undefined) return hit;
    let result = deepLod.deltaTRawSecondsAtAge(tMaRaw);
    const yearY = 2000 - tMaCorrections * 1e6;
    if (f.bond) result += cycleDeltaT('bond', yearY);
    if (f.hallstatt) result += cycleDeltaT('hallstatt', yearY);
    if (f.jose5) result += cycleDeltaT('jose5', yearY);
    if (f.jose4) result += cycleDeltaT('jose4', yearY);
    if (resonatorDeltaT) result += dtCycles.swingDeltaTSecondsAt(yearY);
    if (deltaTCache.size >= 512) deltaTCache.delete(/** @type {string} */ (deltaTCache.keys().next().value));
    deltaTCache.set(cacheKey, result);
    return result;
  };

  // ── The scene-anchored readers (t_Ma from the scene epoch) ───────────────
  /** @param {number} year @returns {number} */
  const ageFromSceneYear = (year) => (ageAnchorYear - year) / 1e6;
  /** The solar day's ecliptic missing-motion term on the nodal period (the identifier is historical). @param {number} year @returns {number} */
  const h5Correction = (year) => deepLod.eclipticLodCorrectionSecondsAtAge(ageFromSceneYear(year)) ?? 0;
  /** The kinematic day of date: the Layer-0 tidal mean LOD, the J2000 day past tidal lock. @param {number} year @returns {number} */
  const computeLodKinematicSecondsAtEpoch = (year) => l0.lodSeconds(year) ?? meanLengthOfDay;
  /** The Layer-4 solar day: kinematic + ecliptic term + the cycle stack. @param {number} year @returns {number} */
  const computeLodRealSecondsAtEpoch = (year) => computeLodKinematicSecondsAtEpoch(year) + h5Correction(year) + dtCycleLodCorrectionSum(year);

  // ── Driver 2 and the per-planet family ────────────────────────────────────
  /** The astronomical unit of date, km: the J2000 AU on the solar-mass law — Driver 2, a(t) = a₀·(1 − f·t) with f the cited mass-loss fraction per year (a ∝ 1/μ to first order: the Sun was heavier, the orbit tighter). @param {number} tMa @returns {number} */
  const meanAuAtAge = (tMa) => massLossScaledLinearAtAge(tMa, currentAUDistance, EPOCH_PARAMS.solarMassLossFracPerYear);
  const planetAuRatios = deps.planetAuRatios ?? {};
  /** A planet's semi-major axis of date, km: its banked J2000 a/AU ratio times the AU on the same solar-mass law; Earth's is the AU of date; null for a planet without a banked ratio. @param {string} planetName @param {number} tMa @returns {number|null} */
  const meanPlanetSemiMajorAxisAtAge = (planetName, tMa) => {
    if (planetName === 'earth') return meanAuAtAge(tMa);
    const ratio = planetAuRatios[planetName];
    if (ratio === undefined) return null;
    return massLossScaledLinearAtAge(tMa, ratio * currentAUDistance, EPOCH_PARAMS.solarMassLossFracPerYear);
  };

  // ── The stellar and sidereal days ─────────────────────────────────────────
  /** The sidereal day of date, seconds: the sidereal year over its turns per year + 1 + 1/T_p — the stellar day with the equinox's regression projected in; null where the day is. @param {number} tMa @returns {number|null} */
  const meanSiderealDayAtAge = (tMa) => {
    const T_sid_s = meanSiderealYearSecondsAtAge(tMa);
    const LOD_s = meanLodSecondsAtAge(tMa);
    if (LOD_s === null) return null;
    const Tp = meanLunisolarPrecessionPeriodYearsAtAge(tMa) ?? certifiedAxialPrecessionJ2000Years();
    return T_sid_s / (T_sid_s / LOD_s + 1 + 1 / Tp);
  };
  /** The mean stellar day of date, seconds: the sidereal day plus the equinox's regression PROJECTED onto the
   *  equator (cos ε₀, `stellarDayRaProjection`) — ONE form. The unprojected form that sat beside it under this
   *  name (the header once called it "the browser's form"; the browser projects by ε of date) read 758 µs off
   *  the IAU stellar day at J2000 where every projected form sits within 5 µs (plan 72 §10 A, P5; R72-4) — retired.
   *  @param {number} tMa @returns {number|null} */
  const meanStellarDayAtAge = (tMa) => {
    const T_sid_s = meanSiderealYearSecondsAtAge(tMa);
    const LOD_s = meanLodSecondsAtAge(tMa);
    if (LOD_s === null) return null;
    const sid = meanSiderealDayAtAge(tMa);
    const Tp = meanLunisolarPrecessionPeriodYearsAtAge(tMa) ?? certifiedAxialPrecessionJ2000Years();
    const unproj = T_sid_s / (T_sid_s / LOD_s + 1);
    const sidTp = T_sid_s / (T_sid_s / LOD_s + 1 + 1 / Tp);
    // The projection OF DATE (plan 76 B5; plan 72's rider (b)): cos ε₀ × cos ε̄(t)/cos ε̄(0) — the precession rate's
    // own obliquity factor on the cited mean obliquity of date, 1 at J2000 (bit-identical there), ≤ 8 × 10⁻⁵ s inside
    // ±500 Myr and ≤ 2 × 10⁻³ s at the genesis edge; NOT the cited ε̄(t)'s absolute cosine (23.25° at J2000 → 12 µs
    // off the IAU referee). The dep stays the J2000 constant (cos ε₀): the chain composes the factor itself.
    const projOfDate = (deps.stellarDayRaProjection ?? 1) * (deepLod.precessionObliquityFactorAtAge(tMa) ?? 1);
    return /** @type {number} */ (sid) + (unproj - sidTp) * projOfDate;
  };

  return Object.freeze({
    // the derived scalars
    meanSolarYearDays, meanSiderealYearDays, meanSiderealYearSeconds, meanLengthOfDay,
    meanTropicalYearJ2000Seconds, siTropicalYearDays, axialPrecessionJ2000Years, axialPrecessionJ2000Days,
    G_CONSTANT, MASS_RATIO_EARTH_MOON, currentAUDistance, earthMoiFactorJ2000, moonDistanceKm, moonSiderealMonthInput,
    moonOrbitalShift, moonDistanceCorrected, GM_EARTH_MOON_SYSTEM, GM_EARTH_ALONE, GM_MOON_ALONE, GM_SUN_PLUS_EARTH, GM_SUN, M_SUN,
    moonApsidalJ2000Seconds, moonNodalJ2000Seconds, moonSiderealMonthJ2000Seconds, moonPeriods,
    certifiedAxialPrecessionJ2000Years, precessionRateJ2000ArcsecPerYr,
    EPOCH_PARAMS, ageAnchorYear,
    // the pieces
    alphaGia, earthMoiFactorAtAge, earthMoiFactorRateAtAge, withLatticeAlpha, withShippedAlpha, j2RatioAtYear, iEarthAtAge, solarTorque,
    dayLengthLaw, dayLengthLawFirstIterate, laplaceRegimeOnDay: makeLaplaceRegime, laplaceRegimeSeed,
    recession, meanObliquity, dtCycles, s3ArcsecPerYr, deepLod, l0, deepEcc, eCompModulation, moonChain, moonEccSensitivities, laplaceRegime,
    // the family
    meanMoonDistanceMetresAtAge: recession.distanceMetresAtAge,
    meanMoonDistanceAtAge: moonChain.distanceKmAtAge,
    meanLodSecondsAtAge,
    meanLodHoursAtAge: deepLod.lodHoursAtAge,
    meanLunisolarPrecessionRateArcsecPerYrAtAge: deepLod.lunisolarPrecessionRateArcsecPerYrAtAge,
    meanLunisolarPrecessionPeriodYearsAtAge,
    // the constant's scaling alone (the hybrid's integrand), the rate's obliquity factor and the cited mean
    meanLunisolarTorqueRateArcsecPerYrAtAge: deepLod.lunisolarTorqueRateArcsecPerYrAtAge,
    meanLunisolarTorquePeriodYearsAtAge: deepLod.lunisolarTorquePeriodYearsAtAge,
    precessionObliquityFactorAtAge: deepLod.precessionObliquityFactorAtAge,
    meanObliquityCitedDegAtAge: meanObliquity.meanObliquityDegAtAge,
    // the Laplace-plane regime (plan 31 A): the lunar term's factor, the Moon's mean plane of date, the free inclination
    meanLunarRegimeFactorAtAge: laplaceRegime.regimeFactorAtAge,
    meanLunarRegimeFactorDirectAtAge: laplaceRegime.regimeFactorDirectAtAge,
    meanLunarNodePrecessionDirectAtAge: laplaceRegime.nodePeriodDirectSecondsAtAge,
    meanLunarPerigeePrecessionDirectAtAge: laplaceRegime.perigeePeriodDirectSecondsAtAge,
    meanLaplaceTiltFromEclipticDegAtAge: laplaceRegime.laplaceTiltFromEclipticDegAtAge,
    meanLaplaceTiltFromEquatorDegAtAge: laplaceRegime.laplaceTiltFromEquatorDegAtAge,
    meanLaplaceRadiusMetresAtAge: laplaceRegime.laplaceRadiusMetresAtAge,
    meanLunarFreeInclinationDegAtAge: laplaceRegime.freeInclinationDegAtAge,
    meanLunarFreeInclinationBandDegAtAge: laplaceRegime.freeInclinationBandDegAtAge,
    meanLunarNodeSolarPrecessionAtAge: moonChain.nodePrecessionSolarSecondsAtAge,
    meanLunarPerigeeSolarPrecessionAtAge: moonChain.perigeePrecessionSolarSecondsAtAge,
    meanAuAtAge, meanSiderealYearSecondsAtAge,
    meanTropicalYearSecondsAtAge: deepLod.tropicalYearSecondsAtAge,
    meanTropicalYearDaysAtAge: deepLod.tropicalYearDaysAtAge,
    meanYearInDaysAtAge: deepLod.yearInDaysAtAge,
    meanSolarDaySecondsAtAge: deepLod.solarDaySecondsAtAge,
    meanDeltaTSecondsAtAge, meanDeltaTSecondsAtAges,
    bondCycleDeltaTCorrection: (/** @type {number} */ year) => cycleDeltaT('bond', year),
    hallstattCycleDeltaTCorrection: (/** @type {number} */ year) => cycleDeltaT('hallstatt', year),
    jose5CycleDeltaTCorrection: (/** @type {number} */ year) => cycleDeltaT('jose5', year),
    jose4CycleDeltaTCorrection: (/** @type {number} */ year) => cycleDeltaT('jose4', year),
    bondCycleLodCorrection: (/** @type {number} */ year) => cycleLod('bond', year),
    hallstattCycleLodCorrection: (/** @type {number} */ year) => cycleLod('hallstatt', year),
    jose5CycleLodCorrection: (/** @type {number} */ year) => cycleLod('jose5', year),
    jose4CycleLodCorrection: (/** @type {number} */ year) => cycleLod('jose4', year),
    dtCycleLodCorrectionSum,
    resonatorSwingDeltaTCorrection, resonatorSwingLodCorrection, resonatorSwingLodRate,
    meanLodSecondsWithCorrectionsAtAge: deepLod.lodSecondsWithCorrectionsAtAge,
    dLodDtDecompositionAtAge: deepLod.dLodDtDecompositionAtAge,
    h5Correction, computeLodKinematicSecondsAtEpoch, computeLodRealSecondsAtEpoch,
    meanSolarDeltaAAtAge: moonChain.solarDeltaAKmAtAge,
    meanMoonDistanceCorrectedAtAge: moonChain.distanceCorrectedKmAtAge,
    meanMoonSiderealMonthAtAge: moonChain.siderealMonthSecondsAtAge,
    meanSynodicMonthAtAge: moonChain.synodicMonthSecondsAtAge,
    meanTropicalMonthAtAge: moonChain.tropicalMonthSecondsAtAge,
    meanLunarPerigeePrecessionAtAge: moonChain.perigeePrecessionSecondsAtAge,
    meanLunarNodePrecessionAtAge: moonChain.nodePrecessionSecondsAtAge,
    meanAnomalisticMonthAtAge: moonChain.anomalisticMonthSecondsAtAge,
    meanNodalMonthAtAge: moonChain.nodalMonthSecondsAtAge,
    meanApsidalMeetsNodalAtAge: moonChain.apsidalMeetsNodalSecondsAtAge,
    meanLunarLevelingCycleAtAge: moonChain.lunarLevelingSecondsAtAge,
    meanStellarDayAtAge, meanSiderealDayAtAge,
    meanPlanetSemiMajorAxisAtAge,
    /** A planet's orbital period of date: its J2000 period on the solar-mass law, T(t) = T₀·(1 − f·t)² — Kepler's third law under the Sun's mass of date. @param {number} tMa @param {number} periodJ2000Seconds @returns {number} */
    meanPlanetOrbitalPeriodAtAge: (tMa, periodJ2000Seconds) => driver2PeriodSecondsAtAge(tMa, periodJ2000Seconds, EPOCH_PARAMS.solarMassLossFracPerYear),
    /** The Earth–planet synodic period of date: the planet's Driver-2 period and the sidereal year of date composed as 1/|1/T_planet − 1/T_Earth|. @param {number} tMa @param {number} periodJ2000Seconds @returns {number} */
    meanEarthPlanetSynodicPeriodAtAge: (tMa, periodJ2000Seconds) => synodicPeriodSeconds(driver2PeriodSecondsAtAge(tMa, periodJ2000Seconds, EPOCH_PARAMS.solarMassLossFracPerYear), meanSiderealYearSecondsAtAge(tMa)),
  });
}
