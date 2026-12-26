/**
 * The assembled surface — the frozen object createModel() returns.
 *
 * The last slice of `assembleModel` (../model.js): reads the bindings every earlier slice built and returns the published surface.
 */
import { ONE_FAMILY_WINDOW_YEARS } from '../earth/year-lengths.cjs';
import { DAYS_PER_JULIAN_YEAR } from '../constants/units.cjs';

/** @param {import('./cardinal-instants.js').Ctx} ctx @returns the published surface (frozen) */
export function assembleSurface(ctx) {
  const {
    C, F, EPOCH_PARAMS, GM_EARTH_ALONE, GM_EARTH_MOON_SYSTEM, GM_MOON_ALONE, GM_SUN, GM_SUN_PLUS_EARTH, G_CONSTANT,
    MASS_RATIO_EARTH_MOON, M_SUN, PLANET_KEYS, PUBLISHED_PLANET_RECORDS, anomalisticYearDays, ascendingNodeDeg,
    besselian, cardinalCrossingDetailNearJdUT, cardinalCrossingJdUT, cardinalCrossingNearJdUT, cardinalTargetDeg, certifiedAxialPrecessionJ2000Years,
    chain, chainCounts, chainCycles, dayLengthSeconds, deepCalendar, deepLod, deltaTSeconds, earthMoiFactorAtAge, earthPerihelionDeg, eccentricityAt,
    eclipseFinders, eclipseFormula, engineYearFromJDUT, evalClimateL1, frameworkDeltaTSecondsAtJD, inclinationDeg, j2000JD, jdFromYear, jdTTFromUT,
    julianCenturyDays, lodRealSeconds, lunarPlaneScalesAtAge, meanLengthOfDay, meanSiderealYearDays, moonArgs, moonDistanceCorrected, moonDistanceKm,
    moonDistanceKmAtYearOrNaN, moonOrbitalShift, moonSeries, moonSiderealMonth, moonSiderealMonthDaysAt, sceneJdTTFromJDUT, sceneYearFromJDUT,
    moonSynodicMonthDays, moonAxialTilt, oneSourceM, recordLunarCumulativeBank, recordSunCumulativeBank, lunarSeatStatus, sunSeatStatus, nodeOriginSSDeg, planetAscNodeDeg, planetChainElementsAt, planetEccentricity, planetInclinationDeg, planetPerihelionDeg,
    planetSpin, publishedAxialPrecessionYearsAtYear, publishedTropicalYearSecondsAtYear, s3ArcsecPerYr,
    siTropicalYearDays, siderealDaySeconds, siderealYearDays, solarPerturbationScalesAtAge, spinAxisInertialRateMeanArcsecPerYr, stellarDaySeconds,
    sunApparentLonDegAtJdUT, sunEccentricityAt, sunL0Deg, sunLonGrainAtJdUT, sunMeanLongitudeDegAt, sunPerihelionDegAt,
    sunPlanetaryCompletionDeg, sunTropicalRateDegPerCy, tropicalYearDays, yearFromJD, yearLengthsM, yearToTMa,
  } = ctx;
  return Object.freeze({
    time: Object.freeze({
      yearFromJD,
      jdFromYear,
      siTropicalYearDays,
      /** THE ENGINE YEAR of a UT JD — the TT Julian year of the instant (jdUT + ΔT/86400, Julian years from J2000):
       *  the one axis every of-date read takes (doc 111 §1.31; the besselian's and the GMST's own). NOT the position
       *  year below — 0.055 % apart, 25 kyr at 400 Ma, 2.4 Myr at the edge (§1.38, §1.51). THE ΔT HERE IS THE
       *  FINDERS' CURVE (eclipse.deltaTSecondsAtJD — the calendar's bridge WITHOUT the trend anchor deltaTStart):
       *  the SCENE's TT (the browser's _sceneJdTT / _engineYearTT, the Node twin's _osmYearForJD) adds the anchor,
       *  so the scene's engine year sits exactly deltaTStart (58.484 s) later than this one at every epoch
       *  (measured on sixteen JDs to −5 Myr, plan 74 E). Two conventions, both named; neither is wrong for its
       *  readers — the finders' axis is this one's, the drawn frame's is `sceneYearFromJDUT` below. @param {number} jdUT @returns {number} */
      engineYearFromJDUT,
      /** THE SCENE'S TT of a UT JD — the drawn frame's clock, UT + (deltaTStart + the finders' curve) / 86400 (plan 74 H;
       *  the Node scene twin binds it, the browser's _sceneJdTT is the same ops). @param {number} jdUT @returns {number} */
      sceneJdTTFromJDUT,
      /** The scene's engine year — the scene TT in Julian years from J2000: the one argument the one-source sample and
       *  the chain planets take in the drawn twins. @param {number} jdUT @returns {number} */
      sceneYearFromJDUT,
      // PLAN 27 (doc 111 §1.36) — the ONE deep clock: a POSITION (tropical years of date from
      // the scene epoch, year = startmodelYear + pos — the scene's position axis, NOT the engine year)
      // ↔ its UT Julian Day (solar days of date, the day the UT clock counts) and ↔ its TT instant
      // (SI days); the navigable range is the solar-day table's finite extent. The two scene twins'
      // position tables read THESE. Named for their axis since v27.19 (§1.51: the eclipse formula had
      // read `jdTTToYear` as the engine year); the four former names stay as deprecated aliases.
      positionYearToJDUT: deepCalendar.yearToJDUT,
      jdUTToPositionYear: deepCalendar.jdUTToYear,
      positionYearToJDTT: deepCalendar.yearToJDTT,
      jdTTToPositionYear: deepCalendar.jdTTToYear,
      /** @deprecated the position-COUNT year, not the engine year — use jdUTToPositionYear (or engineYearFromJDUT for the instant's year) */
      yearToJDUT: deepCalendar.yearToJDUT,
      /** @deprecated see positionYearToJDUT */
      jdUTToYear: deepCalendar.jdUTToYear,
      /** @deprecated see positionYearToJDTT */
      yearToJDTT: deepCalendar.yearToJDTT,
      /** @deprecated see jdTTToPositionYear */
      jdTTToYear: deepCalendar.jdTTToYear,
      navigableYearRange: deepCalendar.navigableYearRange,
    }),
    // The Moon-Kepler mass chain — the J2000 derivation docs 24 / the website's
    // "mass from the Moon" page narrate, published from the one place that
    // computes it (physics 22.1.0; the pages used to carry its numbers as
    // hand-typed literals): Kepler III on the Moon's orbit with the
    // solar-tidal shift Δa = a·μ·m (μ the Moon's mass fraction, m the lunar
    // small parameter T_M/T_sidereal-year), the Earth/Moon split on the
    // DE440 mass ratio, and GM_Sun from Earth's heliocentric orbit minus
    // GM_Earth. Every value is the J2000 snapshot the rest of the model runs
    // on; the of-date Moon distance is the recession history (epoch.*).
    massChain: Object.freeze({
      moonDistanceKm,
      moonSiderealMonthDays: moonSiderealMonth,
      siderealYearDays: meanSiderealYearDays,
      dayLengthSeconds: meanLengthOfDay,
      massRatioEarthMoon: MASS_RATIO_EARTH_MOON,
      lunarSmallParameter: moonSiderealMonth / meanSiderealYearDays,
      moonMassFraction: 1 / (MASS_RATIO_EARTH_MOON + 1),
      solarTidalShiftKm: moonOrbitalShift,
      moonDistanceCorrectedKm: moonDistanceCorrected,
      gmEarthMoonSystemKm3S2: GM_EARTH_MOON_SYSTEM,
      gmEarthKm3S2: GM_EARTH_ALONE,
      gmMoonKm3S2: GM_MOON_ALONE,
      gmSunPlusEarthKm3S2: GM_SUN_PLUS_EARTH,
      gmSunKm3S2: GM_SUN,
      sunMassKg: M_SUN,
      earthMassKg: GM_EARTH_ALONE / G_CONSTANT,
      gravitationalConstantKm3KgS2: G_CONSTANT,
    }),
    // The ONE certified Sun's mean elements of date — the lunar arguments of
    // every runtime build their Sun from these two (the Node scene twin and
    // the browser read them here).
    sun: Object.freeze({
      /** Mean longitude of date, degrees, unwrapped — L0 + 360·∫dt/T_trop (the one-family tropical year). @param {number} year @returns {number} */
      meanLongitudeDegAt: sunMeanLongitudeDegAt,
      /** The Sun's mean perihelion longitude of date (Earth's ϖ, mean elements), degrees, wrapped to [0, 360). @param {number} year @returns {number} */
      perihelionLongitudeDegAt: sunPerihelionDegAt,
    }),
    epoch: Object.freeze({
      yearToTMa,
      // The Layer-2 mean day of date — the tidal + GIA base the deep-time law
      // gives at any age (86,399.9997 s at J2000): the day the paleo anchors
      // and the ΔT integrand ride. NOT the observable solar day of date —
      // that is lodRealSecondsAtYear below (plan 08 storyline sweep).
      lodSecondsAtYear: /** @param {number} year @returns {number|null} */ (year) => deepLod.lodSecondsAtAge(yearToTMa(year)),
      // LOD_real of date — the Layer-4 observable (the simulator's Solar Day,
      // the registry's lodRealPhysical): the kinematic day + the ecliptic term
      // + the calibrated ΔT cycle stack; its J2000 value is the registry's lodRealPhysical.
      lodRealSecondsAtYear: /** @param {number} year @returns {number} */ (year) => lodRealSeconds(year),
      // The Earth's moment-of-inertia factor α(t) of date (the ice/GIA history), on the engine year through the one converter.
      alphaAtYear: /** @param {number} year @returns {number} */ (year) => earthMoiFactorAtAge(yearToTMa(year)),
      // The Moon's mean distance of date, km — the cited Earth–Moon history (AstroGeo22) on the engine year; NaN beyond its span.
      moonDistanceKmAtYear: /** @param {number} year @returns {number} */ (year) => moonDistanceKmAtYearOrNaN(year),
      // D6: OF-DATE — mass-loss law / the banked planetary λ̇ ratio
      // (identical at J2000 where the ratio ≡ 1 by construction)
      siderealYearSecondsAtYear: /** @param {number} year @returns {number} */ (year) => yearLengthsM.siderealYearSecondsAtYear(year),
      deltaTSecondsAtYear: deltaTSeconds,
      // THE published of-date precession period is the one-family route: the
      // hybrid's own equinox regression against the λ̇-corrected sidereal year
      // (~25,771 yr at J2000 ≈ IAU), inside the banked tiers (|Δyear| ≤
      // ONE_FAMILY_WINDOW_YEARS); beyond, the composed lunisolar period on
      // the same J2000 anchor (the of-date wobble is unresolved there). The
      // lunar chain's (d′) rate completion (pDynDegPerYearAt) rides THIS
      // published period — a MATCHED TRIPLE with the eclipse gates (a
      // 3–15 min lunar-timing shift was measured when it moved).
      axialPrecessionYearsAtYear: publishedAxialPrecessionYearsAtYear,
      // The same publication rule for the mean tropical year of date (SI s):
      // one-family inside the window, the tidal-chain mean beyond.
      tropicalYearSecondsAtYear: publishedTropicalYearSecondsAtYear,
    }),
    /** THE DEEP-TIME CHAIN — the one assembly the quantities of date above are read from (deltat/deep-time-chain:
     *  the GIA α channel, the Layer-0 bundle, the cited Earth–Moon history, the ΔT cycle stack, |s₃|, the LOD/ΔT
     *  core, the ONE deep e, the lunar month chain, the day-length law), on the AGE axis (tMa, Myr before J2000).
     *  Published so the browser and the Node twin READ this instance instead of destructuring the factory a second
     *  time (plan 75 F). */
    deepTimeChain: chain,
    // The lunisolar precession clock as a
    // first-class surface: Earth's spin clock, ONE home for its published
    // faces, spoken in PERIODS and their RATIOS — no unit, no integer.
    // ONE J2000 reading: every face reads 25,771.6 yr at J2000 — the
    // of-date period (the published family, seamed at ±2 Myr) and the
    // composed mean T_p(t) (the deep-time clock, anchored on the same
    // derived value). The composition's terms; the apsidal period from the
    // one family's own apsidal rate; the two ratios the owner found
    // wandering by hand — T_aps/T_p (4.33 at J2000, 0.84 … 9.9 across
    // ±26 kyr) and T_peri/T_p with T_peri = 1/(1/T_p + 1/T_aps) the
    // perihelion-of-date period (0.812 at J2000) — on the of-date T_p.
    lunisolar: Object.freeze({
      /** The mean lunisolar precession period T_p(t), years — 1,296,000/the precession RATE of date (25,771.6 at J2000): THE published deep-time clock. @param {number} year @returns {number} */
      meanPeriodYearsAtYear: (year) => { const p = deepLod.lunisolarPrecessionPeriodYearsAtAge(yearToTMa(year)); return p === null ? certifiedAxialPrecessionJ2000Years() : p; },
      /** THE PRECESSION RATE OF DATE ψ̇(t) = [ω/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] × cos ε̄(t)/cos ε̄(0), ″/yr — the constant's scaling on the spin and the lunar torque times the cited mean obliquity's cosine (p₀ = 50.2880, the IAU 2006 input). @param {number} year @returns {number} */
      meanRateArcsecPerYrAtYear: (year) => { const r = deepLod.lunisolarPrecessionRateArcsecPerYrAtAge(yearToTMa(year)); return r === null ? 1296000 / certifiedAxialPrecessionJ2000Years() : r; },
      /** THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — the spin and torque scaling alone (the hybrid obliquity integration's integrand: its own ŝ·n̂ carries the cosine). @param {number} year @returns {number} */
      torqueRateArcsecPerYrAtYear: (year) => { const r = deepLod.lunisolarTorqueRateArcsecPerYrAtAge(yearToTMa(year)); return r === null ? 1296000 / certifiedAxialPrecessionJ2000Years() : r; },
      /** 1,296,000/the torque rate, years. @param {number} year @returns {number} */
      torquePeriodYearsAtYear: (year) => { const p = deepLod.lunisolarTorquePeriodYearsAtAge(yearToTMa(year)); return p === null ? certifiedAxialPrecessionJ2000Years() : p; },
      /** cos ε̄(t)/cos ε̄(0) — the rate of date's obliquity factor on the constant (1 at J2000; 1.0075 at the Devonian, 1.0245 at 2.46 Ga). @param {number} year @returns {number} */
      precessionObliquityFactorAtYear: (year) => { const f = deepLod.precessionObliquityFactorAtAge(yearToTMa(year)); return f === null ? 1 : f; },
      /** THE CITED MEAN OBLIQUITY OF DATE ε̄(t), degrees — Farhat et al. 2022's own column of the Earth–Moon history (a Myr-scale MEAN: 23.25° at age 0 against the J2000 instant 23.44°; 22.23° Devonian, 19.73° at 2.46 Ga); read as the shape cos ε̄(t)/cos ε̄(0) on the precession rate. NaN beyond the input's span (4,429 Ma); forward of J2000 the J2000 slope is held. @param {number} year @returns {number} */
      meanObliquityCitedDegAtYear: (year) => { const e = chain.meanObliquityCitedDegAtAge(yearToTMa(year)); return e === null ? NaN : e; },
      /** The of-date period — the one-family beat inside ±2 Myr, the composed mean beyond. @param {number} year @returns {number} */
      ofDatePeriodYearsAtYear: publishedAxialPrecessionYearsAtYear,
      /** f_S, the solar fraction of the J2000 precession torque. */
      solarShareJ2000: EPOCH_PARAMS.precessionSolarShareJ2000,
      /** THE PRECESSION OF DATE — the solar-torque factor 1 + f_S·([(1 − e²)/(1 − e₀²)]^(−3/2) − 1) at the eccentricity of date (1 at J2000; +3.2·10⁻⁴ on the million-year mean). The spin integration multiplies it into the secular rate. @param {number} year @returns {number} */
      solarTorqueFactorOfDateAtYear: (year) => oneSourceM.precessionOfDateFactorsAt(year).solarTorque,
      /** THE PRECESSION OF DATE — J₂(t)/J₂₀, the oblateness of date from the GIA channel (ψ̇ ∝ J₂; 1 at J2000, bounded ±5·10⁻⁴; dJ₂/dt at J2000 = the observed satellite rate). @param {number} year @returns {number} */
      ellipticityRatioOfDateAtYear: (year) => oneSourceM.precessionOfDateFactorsAt(year).ellipticity,
      /** (a₀/a_M(t))³ — the lunar torque's growth on the recession history. @param {number} year @returns {number} */
      lunarTorqueFactorAtYear: (year) => { const f = deepLod.lunarTorqueFactorAtAge(yearToTMa(year)); return f === null ? 1 : f; },
      /** f_S + (1 − f_S)(a₀/a_M)³ — the torque term of the composed precession rate. @param {number} year @returns {number} */
      torqueTermAtYear: (year) => { const t = deepLod.precessionTorqueTermAtAge(yearToTMa(year)); return t === null ? 1 : t; },
      /** The hybrid's precession constant α = p₀ / cos ε₀, ″/yr (p₀ the derived J2000 rate, ε₀ the J2000 obliquity input; 54.81). */
      torqueConstantJ2000ArcsecPerYr: (1296000 / certifiedAxialPrecessionJ2000Years()) / Math.cos((C.earthOrbital.obliquityJ2000_deg * Math.PI) / 180),
      /** |s₃|, the dominant nodal mode of Earth's orbit — the largest-amplitude ζ mode of the banked deep secular modes, ″/yr (18.85; the obliquity beat's partner). ONE home for the registry, the browser and the API. */
      nodalModeS3ArcsecPerYr: s3ArcsecPerYr,
      /** The ecliptic (nodal) precession period 1,296,000/|s₃|, years (68,751) — an orbital quantity, fixed at every epoch at the two-body level. */
      nodalPeriodYears: 1296000 / s3ArcsecPerYr,
      /** THE SPIN AXIS'S INERTIAL PRECESSION RATE OF DATE, ″/yr — the composed rate scaled by the
       *  hybrid's self-anchor factor (the inertial-to-general ratio at J2000, the multiplicative form
       *  the obliquity integration itself applies): 50.385 at J2000 (series-driven). The obliquity beat and the
       *  obliquity lines ride THIS rate; the general precession (meanRateArcsecPerYrAtYear) is the
       *  equinox along the ecliptic of date. @param {number} year @returns {number} */
      spinAxisInertialRateArcsecPerYrAtYear: (year) => {
        const r = deepLod.lunisolarPrecessionRateArcsecPerYrAtAge(yearToTMa(year));
        const psiDot = r === null ? 1296000 / certifiedAxialPrecessionJ2000Years() : r;
        return psiDot * (certifiedAxialPrecessionJ2000Years() / oneSourceM.axialPrecessionYearsLunisolarJ2000);
      },
      /** The obliquity beat 2π/(ψ̇ᵢₙ(t) − |s₃|), years — the SHIPPED deep-time obliquity period at an INSTANT
       *  (falsification leg 1; 41,098 at J2000). ψ̇ᵢₙ is the spin axis's INERTIAL rate (above): the equator
       *  against the ecliptic's nodal mode in the inertial frame, the rate the hybrid obliquity integration
       *  self-anchors on — not the general precession, which reads the beat 0.3 % long (41,224). v23.0: a
       *  dated record sees the beat of the pole rate's mean over its own window, with the pole's of-date
       *  factors (obliquityPeriodRealizedYears below: 40,927 over the LR04 record, the climate formula's p+s₀
       *  line; La2004's own series reads 40,900 on the same window — compare realized with realized, never
       *  this instant with Laskar's long-window precession frequency 50.476). @param {number} year @returns {number} */
      obliquityBeatYearsAtYear: oneSourceM.obliquityBeatYearsAtYear,   // ONE home: the one-source movement's (the scene rule reads it too)
      /** THE REALIZED POLE RATE OVER A WINDOW, ″/yr — see the one home above (the mean of the inertial rate of
       *  date with its three of-date factors); the rate the obliquity lines of a record spanning the window carry. */
      spinAxisInertialRateMeanArcsecPerYr,
      /** THE REALIZED OBLIQUITY PERIOD OVER A WINDOW, years — 1,296,000/(⟨ψ̇ᵢₙ⟩_window − |s₃|): the period a record
       *  spanning [yearFrom, yearTo] sees (40,930 over the LR04 record 0–5.32 Ma, 41,018 over the last Myr); the
       *  J2000 beat (obliquityBeatYearsAtYear) is its instantaneous limit.
       *  @param {number} yearFrom @param {number} yearTo @returns {number} */
      obliquityPeriodRealizedYears: (yearFrom, yearTo) => 1296000 / (spinAxisInertialRateMeanArcsecPerYr(yearFrom, yearTo) - s3ArcsecPerYr),
      /** The apsidal (perihelion vs the stars) period of date, JULIAN years — the ONE movement's own apsidal rate (the scene's perihelion; anom/(anom − sid) of the one family, ≡ 360°/apsidalRateFixedArcsecPerJulianYr), inside the published window only; null beyond. Before 2026-09 this rode the planet chain's secular tangent, which parted from the scene's perihelion passages by seconds of anomalistic year within a few millennia (year-lengths.cjs). @param {number} year @returns {number|null} */
      apsidalPeriodYearsAtYear: (year) => (Math.abs(year - 2000) <= ONE_FAMILY_WINDOW_YEARS ? yearLengthsM.inclinationPrecessionYearsAtYear(year) : null),
      /** T_aps(t) / T_p(t) — the apsidal period in of-date precession periods (4.33 at J2000, a reading; 0.84 … 9.9 across ±26 kyr, measured); null beyond the published window. @param {number} year @returns {number|null} */
      apsidalPerPrecessionAtYear: (year) => {
        if (Math.abs(year - 2000) > ONE_FAMILY_WINDOW_YEARS) return null;
        return yearLengthsM.inclinationPrecessionYearsAtYear(year) / publishedAxialPrecessionYearsAtYear(year);
      },
      /** T_peri(t) = 1/(1/T_p + 1/T_aps) — the perihelion-of-date period (equinox precession + inertial perihelion motion, frame arithmetic at every epoch), JULIAN years, on the of-date T_p — ≡ the one family's anom/(anom − trop); null beyond the published window. @param {number} year @returns {number|null} */
      periOfDatePeriodYearsAtYear: (year) => {
        if (Math.abs(year - 2000) > ONE_FAMILY_WINDOW_YEARS) return null;
        const tp = publishedAxialPrecessionYearsAtYear(year), taps = yearLengthsM.inclinationPrecessionYearsAtYear(year);
        return 1 / (1 / tp + 1 / taps);
      },
      /** T_peri(t) / T_p(t) (0.812 at J2000 — the J2000 reading); null beyond the published window. @param {number} year @returns {number|null} */
      periOfDatePerPrecessionAtYear: (year) => {
        if (Math.abs(year - 2000) > ONE_FAMILY_WINDOW_YEARS) return null;
        const tp = publishedAxialPrecessionYearsAtYear(year), taps = yearLengthsM.inclinationPrecessionYearsAtYear(year);
        return (1 / (1 / tp + 1 / taps)) / tp;
      },
      /** The published of-date window, years from 2000. */
      publishedWindowYears: ONE_FAMILY_WINDOW_YEARS,
      /** THE SPIN AXIS'S INERTIAL PRECESSION PERIOD at J2000, years (25,722 in the shipped,
       *  series-driven configuration) — the rate the hybrid obliquity integration self-anchors
       *  ŝ on (earth/deep-orbital-history, D4e): the general-precession anchor p₀ PLUS the
       *  planetary mean the N-body ecliptic's own motion carries (+0.097 ″/yr ≡ IAU's planetary
       *  precession ψ_A − p_A; the bare 18-mode table anchors 0.18 — the g₂-gap trap: pass the
       *  secular series). Two rates, two uses — the obliquity line frequencies p + s_i (the
       *  spin axis against the ecliptic's nodal modes, in the inertial frame) carry THIS
       *  rate; the climatic-precession lines p + g_i (the perihelion from the equinox along
       *  the ecliptic of date) carry p₀. */
      spinAxisInertialPeriodYearsJ2000: oneSourceM.axialPrecessionYearsLunisolarJ2000,
      /** The same as a rate, ″/yr (50.385 at J2000 with the series; p₀ = 50.288 is the general precession). */
      spinAxisInertialRateArcsecPerYrJ2000: 1296000 / oneSourceM.axialPrecessionYearsLunisolarJ2000,
    }),
    earth: Object.freeze({
      perihelionLongitudeDeg: earthPerihelionDeg,
      /** The one-source SAMPLE at an engine year — ε, e, ϖ of date and the frame vectors the Earth frame of date is
       *  placed from (earth/frame-of-date computeEarthFrameOfDate); the drawn twins read THIS (plan 74 H) instead of
       *  building the movement a second time. Clamped to the navigable domain (doc 111 §1.36). @param {number} year */
      oneSourceSampleAt: oneSourceM.sampleAt,
      // THE published obliquity is the hybrid — one torque law integrated on
      // the dynamical orbit plane of the N-body chain, zero fitted constants
      // (≡ La2004 to ≤ 4″ over ±50 kyr).
      // Beyond the ζ series' span (±10 Myr) the hybrid carries NO tidal evolution
      // of the mean obliquity (nothing in ds/dt = α(ŝ·n̂)(ŝ×n̂) moves ŝ·n̂'s mean):
      // its deep mean is the Quaternary mean on the tail's mean plane (plan 12
      // §8.3). The cited mean obliquity of date is `meanObliquityCitedDeg`.
      obliquityDeg: /** @param {number} year @returns {number} */ (year) => oneSourceM.epsAt(year),
      /** The hybrid's own domain, [yearFrom, yearTo] — the banked ζ series' span, ±10 Myr about J2000 (the published surfaces serve `obliquityDeg` inside it only; null without a series, i.e. a bare createModel()). */
      obliquityHybridDomainYears: oneSourceM.obliquityHybridDomainYears,
      /** THE OBLIQUITY BAND at a decimal year — the hybrid ε sampled over one beat period centred on the
       *  year (41 samples): {minDeg, maxDeg, periodYears}. The quantity the model PREDICTS at deep time
       *  (plan 26 §2M.5, measured): the obliquity VALUE is linearly sensitive at 450″ per 1e-6 of the
       *  precession constant at 100 Ma (2,000″ at 500 Ma) — the ice-free baseline alone is known to the
       *  1e-4 class — so beyond ~20 Myr the value is the integration on its inputs and the BAND (its
       *  amplitude and period, the falsification leg's statement) is the claim. @param {number} year */
      obliquityBandAt: /** @param {number} year @returns {{minDeg: number, maxDeg: number, periodYears: number}} */ (year) => {
        const r = deepLod.lunisolarPrecessionRateArcsecPerYrAtAge(yearToTMa(year));
        const psiDot = r === null ? 1296000 / certifiedAxialPrecessionJ2000Years() : r;
        const periodYears = 1296000 / (psiDot * (certifiedAxialPrecessionJ2000Years() / oneSourceM.axialPrecessionYearsLunisolarJ2000) - s3ArcsecPerYr);
        let minDeg = Infinity, maxDeg = -Infinity;
        for (let i = 0; i <= 40; i++) { const e = oneSourceM.epsAt(year + (i / 40 - 0.5) * periodYears); if (e < minDeg) minDeg = e; if (e > maxDeg) maxDeg = e; }
        return { minDeg, maxDeg, periodYears };
      },
      /** THE OBLIQUITY A DRAWN SCENE SHOWS (plan 31 A2): the hybrid inside its domain; beyond it the cited mean of
       *  date carrying the hybrid's wobble about its beat mean (the band), handed over C¹ across the 10 Myr past the
       *  domain's edge — the eclipse tier's ground mapping and the simulator's axis read it (ONE home
       *  earth/scene-obliquity; the one-source movement composes it). @param {number} year @returns {number} */
      sceneObliquityDeg: oneSourceM.sceneEpsAt,
      /** THE DRAWN OBLIQUITY'S BAND at a decimal year (plan 31 A2, the Genesis Analysis chart): {centreDeg, minDeg,
       *  maxDeg, hybridMeanDeg} — the hybrid's beat band from a lazy 1-Myr node table (the band instrument once per
       *  node), shifted onto the cited mean by the rule's weight. @param {number} year */
      sceneObliquityBandAt: oneSourceM.sceneObliquityBandAt,
      /** The hybrid's RAW beat band at a decimal year — {meanDeg, minDeg, maxDeg} from the 1-Myr node table (the
       *  generator's instrument, tools/verify/obliquity-beat-table.js); `hybridBeatNodeAt(k)` the node at the year
       *  2000 + k × 1 Myr, `hybridBeatNodeRange` [kMin, kMax] of the loaded artifact or null. @param {number} year */
      hybridBeatBandAt: oneSourceM.hybridBeatBandAt,
      hybridBeatNodeAt: oneSourceM.hybridBeatNodeAt,
      hybridBeatNodeRange: oneSourceM.hybridBeatNodeRange,
      /** The cited mean obliquity of date ε̄(t) (Farhat et al. 2022's column), degrees — a Myr-scale mean; NaN beyond 4,429 Ma. @param {number} year @returns {number} */
      meanObliquityCitedDeg: /** @param {number} year @returns {number} */ (year) => { const e = chain.meanObliquityCitedDegAtAge(yearToTMa(year)); return e === null ? NaN : e; },
      eccentricity: eccentricityAt,
      inclinationDeg,
      ascendingNodeDeg,
    }),
    // The year lengths of date in DAYS OF THE EPOCH (the published SI years
    // over the kinematic day of date — year-day-lengths.js) and the day
    // lengths of date in SI seconds (one-source-movement.js). The published
    // SI year lengths themselves are `yearLengths` (the one-family route) and
    // the seamed `epoch.*AtYear` surfaces above.
    lengths: Object.freeze({
      tropicalYearDays,
      siderealYearDays,
      anomalisticYearDays,
      dayLengthSeconds,
      lodRealSeconds,
      siderealDaySeconds,
      stellarDaySeconds,
    }),
    // The instants are the crossings of the ONE Sun (the
    // certified completed Sun the scene renders), UT model-JD; the RA at a
    // crossing is the target longitude by construction (λ = 0/90/180/270 ⇒
    // RA = 0/90/180/270, any obliquity); the per-type year length is the
    // interval between successive crossings (SI days).
    cardinal: Object.freeze({
      jd: /** @param {number} year @param {string} type @returns {number} */ (year, type) => cardinalCrossingJdUT(year, type),
      // R4c: the crossing nearest a UT instant (a JD seed — for callers whose
      // year coordinate is not the model year, e.g. a calendar year's midpoint).
      jdNearUT: /** @param {number} jdUT @param {string} type @returns {number} */ (jdUT, type) => cardinalCrossingNearJdUT(jdUT, type),
      // The solve's own record (the cardinal-solver gate's instrument): the landing, the iterations it
      // took, the grain the criterion was set on and the residual there; `grainScale` is the gate's plant.
      solveDetailNearUT: /** @param {number} jdUT @param {string} type @param {{ grainScale?: number }} [opts] */ (jdUT, type, opts) => cardinalCrossingDetailNearJdUT(jdUT, type, opts),
      // The apparent-Sun longitude function's grain at a JD — the plateau (days) and the step (degrees) it resolves.
      grainAtUT: /** @param {number} jdUT @returns {{ widthDays: number, stepDeg: number }} */ (jdUT) => {
        const f0 = sunApparentLonDegAtJdUT(jdUT);
        const slope = sunApparentLonDegAtJdUT(jdUT + 1) - f0;
        return sunLonGrainAtJdUT(jdUT, f0, (Number.isFinite(slope) && slope > 0.01) ? slope : 360 / 365.2422);
      },
      raDeg: /** @param {number} year @param {string} type @returns {number} */ (year, type) => { void year; return cardinalTargetDeg(type); },
      yearLengthDays: /** @param {number} year @param {string} type @returns {number} */ (year, type) => cardinalCrossingJdUT(year + 1, type) - cardinalCrossingJdUT(year, type),
    }),
    // The one-source cardinal STRUCTURE — the EoC layer on the movement's own
    // e(t)/ϖ(t), valid at every epoch (mode tier). Absolute dates deliberately
    // absent; `cardinal` above serves the instants.
    cardinalStructure: Object.freeze({
      // D6: year LENGTHS gain the λ̇ drift coherently (rate-form
      // correction — beats stay invariant); offsets/spreads keep the raw
      // form (μs-class / second-order there).
      yearLengthSeconds: /** @param {number} year @param {'VE'|'SS'|'AE'|'WS'} type @returns {number} */ (year, type) => yearLengthsM.cardinal.yearLengthSeconds(year, type),
      eocOffsetSeconds: /** @param {number} year @param {'VE'|'SS'|'AE'|'WS'} type @returns {number} */ (year, type) => yearLengthsM.cardinal.eocOffsetSeconds(year, type),
      spreadSeconds: /** @param {number} year */ (year) => yearLengthsM.cardinal.spreadSeconds(year),
      anomalisticYearSeconds: /** @param {number} year @returns {number} */ (year) => yearLengthsM.anomalisticYearSecondsAtYear(year),
    }),
    // THE ONE of-date year-length family + its beats (S2; SI seconds) —
    // the single surface the panel, charts, API and website consume.
    yearLengths: yearLengthsM,
    moon: Object.freeze({
      // The same distance of date under the Moon's own key — the cited history on the engine year; NaN beyond its span.
      distanceKmAtYear: /** @param {number} year @returns {number} */ (year) => moonDistanceKmAtYearOrNaN(year),
      /** The Kepler-effective distance of date, km — the cited distance plus the solar tidal shift Δa of date
       *  (moon/month-chain distanceCorrectedKmAtAge; massChain.moonDistanceCorrectedKm is its J2000 value); NaN
       *  beyond the cited history. @param {number} year @returns {number} */
      distanceCorrectedKmAtYear: (year) => { const d = chain.meanMoonDistanceCorrectedAtAge(yearToTMa(year)); return d === null ? NaN : d; },
      siderealMonthDaysAtYear: moonSiderealMonthDaysAt,
      synodicMonthDays: moonSynodicMonthDays,
      // PLAN 31 B — the Moon's axial tilt OF DATE: the Cassini state on the regime of date (ONE home
      // moon/cassini-state; the browser poses the Moon's axis from the same). The obliquity to the orbit
      // normal (signed: negative = today's state 2, positive = state 1 early), the tilt to the Laplace
      // pole, the occupied state, and the band of the figure's two readings × the inclination's two
      // exponents; null beyond the cited history. A labelled band, never a dated event.
      axialTiltAtYear: /** @param {number} year */ (year) => {
        const tMa = yearToTMa(year);
        const s = moonAxialTilt.stateAtAge(tMa);
        if (s === null) return null;
        const b = moonAxialTilt.bandAtAge(tMa);
        return {
          obliquityToOrbitDeg: s.obliquityToOrbitDeg, obliquityToLaplacePoleDeg: s.obliquityToLaplacePoleDeg, state: s.state,
          moonDistanceRE: s.aOverEarthRadii,
          band: { minDeg: b.minObliquityToOrbitDeg, maxDeg: b.maxObliquityToOrbitDeg },
        };
      },
      /** The Cassini transition (state 1 vanishing) on the shipped reading and the band's spread — a band, never a date. */
      axialTiltTransition: () => {
        const cs = moonAxialTilt, F = cs.figure;
        const shipped = cs.transition();
        const all = [shipped, cs.transition({ kappaBand: true }), cs.transition({ hydrostaticRadiusRe: F.hydrostaticRadiusBandEarthRadii }), cs.transition({ kappaBand: true, hydrostaticRadiusRe: F.hydrostaticRadiusBandEarthRadii })].flatMap((t) => (t ? [t] : []));
        return shipped === null ? null : { ageMa: shipped.ageMa, moonDistanceRE: shipped.aOverEarthRadii, lastState1Deg: shipped.lastState1Deg, state2Deg: shipped.state2Deg, bandAgeMa: { earliest: Math.max(...all.map((t) => t.ageMa)), latest: Math.min(...all.map((t) => t.ageMa)) } };
      },
      // The perigee/node eccentricity sensitivities (plan 23): the Meeus-effective
      // pair the record fixes and the PHYSICAL pair the runtime derives from it
      // (moon/ecc-sensitivities.cjs, the ONE home) — the registry's source.
      eccSensitivities: chain.moonEccSensitivities,
      // THE ONE lunar theory's instances (plan 74 H) — the argument skeleton (argsAt, fwArgs, the carriers) and the
      // Meeus Ch. 47 series of date (sceneEvalAt, the truncated finder forms), wired once in lunar-theory.js on
      // the chain; the Node scene twin READS these instead of wiring the factories a second time.
      arguments: moonArgs,
      series: moonSeries,
      /** The Moon's axial-tilt instance — the Cassini state on the regime of date (moon/cassini-state: stateAtAge,
       *  bandAtAge, transition, figure; tMa in), the instance axialTiltAtYear reads (plan 75 F). */
      axialTilt: moonAxialTilt,
      /** THE CHAIN-CYCLE INTEGRATOR — the one instance the five bank chains are named on (chain-cycles:
       *  cyclesBetween(periodFn, yearA, yearB), nameChain, seatStatus); a caller's own period function builds its
       *  own table in it (plan 75 F). */
      cycleIntegrator: chainCycles,
      /** The named cycle counts between two engine years — the arguments' own: draconic, tropical, anomalistic,
       *  sidereal, jupiter (the five bank chains) and the composed apsidalOfDate (tropical − anomalistic) and
       *  nodalOfDate (draconic − tropical); null beyond the chain's domain. */
      cycles: chainCounts,
      /** The lunar plane of date's shapes at an age — {tiltShape, sinScale, tanHalfSqScale} on the chain's regime
       *  readers (moon/plane-of-date), null beyond the histories. @param {number} tMa */
      planeScalesAtAge: lunarPlaneScalesAtAge,
      /** The solar perturbation of date at an age — {mRatio, aRatio}: m = n_S/n_M and a_M/a_S over their J2000
       *  values on the chain's month, year, distance and AU of date (moon/solar-perturbation-scales), null beyond
       *  the histories. @param {number} tMa */
      solarScalesAtAge: solarPerturbationScalesAtAge,
      // The apparent-position chain (truncated Meeus Ch. 47 series on
      // framework-native arguments). JD(UT) axis — UT→TT applied internally.
      lonDegAtJD: /** @param {number} jd @returns {number} */ (jd) => moonSeries.truncatedLonDeg(jd),
      // The Moon's geocentric ecliptic latitude of date, degrees — the same truncated series' latitude terms, JD(UT).
      betaDegAtJD: /** @param {number} jd @returns {number} */ (jd) => moonSeries.truncatedBetaDeg(jd),
      // The Moon's geocentric distance of date, km — the series' distance terms, JD(UT).
      distanceKmAtJD: /** @param {number} jd @returns {number} */ (jd) => moonSeries.truncatedDistanceKm(jd),
      // THE GENERATOR'S HOOK (plan 25; tools/verify/lunar-cumulative-bank.js): the lunar tables'
      // coarse segment prefixes over ±limitYears — the bank's payload (plan 26 pickup: plus the
      // Sun's mean-longitude table, `sun.meanLongitude`). Not an API surface.
      recordCumulativeBank: /** @param {number} limitYears */ (limitYears) => ({ ...recordLunarCumulativeBank(limitYears), sun: { meanLongitude: recordSunCumulativeBank(limitYears) } }),
      // THE SEAT DIAGNOSTIC: every banked table's seat in this runtime (the perf gate asserts them).
      bankSeatStatus: () => ({ ...lunarSeatStatus(), sun: { meanLongitude: sunSeatStatus() } }),
    }),
    eclipse: Object.freeze({
      // The Sun's geometric ecliptic longitude of date, degrees — the eclipse tier's certified Sun chain, JD(UT).
      sunLonDegAtJD: /** @param {number} jd @returns {number} */ (jd) => eclipseFinders.sunLonDegAt(jd),
      // The COMPLETED tier Sun (K8b follow-up, owner-approved injection):
      // the bare finder Sun minus the DERIVED planetary-completion table —
      // 70 framework-carrier terms plus the 6.44″ Earth-around-EMB wobble
      // (the "lunar equation"; eclipse/sun-planetary-completion.cjs, zero
      // fitted constants). The finders themselves deliberately stay bare
      // (their certified canon statistics were produced on the bare form;
      // besselian.cjs applies the same subtraction internally). This
      // surface exists for the SCENE tier's E5 wheel-Sun bridge, so the
      // rendered Sun carries the model's own derived apparent-class terms.
      // Clock: the completion argument rides TT centuries from the same
      // framework ΔT the besselian composition uses.
      sunLonCompletedDegAtJD: /** @param {number} jd @returns {number} */ (jd) =>
        eclipseFinders.sunLonDegAt(jd)
        - sunPlanetaryCompletionDeg((jdTTFromUT(jd) - j2000JD) / julianCenturyDays),
      /** The APPARENT Sun (completed geometric − the derived aberration constant + the leading nutation terms on the model's own arguments) — the quantity Horizons' observer ecliptic longitude is; the cardinal instants are its crossings. @param {number} jdUT @returns {number} */
      sunApparentLonDegAtJD: /** @param {number} jdUT @returns {number} */ (jdUT) => sunApparentLonDegAtJdUT(jdUT),
      findLunarInRange: /** @param {number} jdStart @param {number} jdEnd @param {{stepDays?: number}} [opts] */ (jdStart, jdEnd, opts) => eclipseFinders.findLunarEclipsesInRange(jdStart, jdEnd, opts),
      findSolarInRange: /** @param {number} jdStart @param {number} jdEnd @param {{stepDays?: number}} [opts] */ (jdStart, jdEnd, opts) => eclipseFinders.findSolarEclipsesInRange(jdStart, jdEnd, opts),
      /** PLAN 33 — the eclipse formula of date (eclipse/formula.cjs): the finders' condition in closed
       *  form on the arguments of date — eclipseAt(k, kind), syzygiesInRange / eclipsesInRange /
       *  nextEclipseAfter on the UT axis, statisticsAt and recurrencesAt on the periods of date, the
       *  regime tag ('certified' inside the canon's span, 'reproducible' beyond). The finders and the
       *  formula classify with the same geometry (ONE home); the gate tools/verify/eclipse-formula.js
       *  reads the two against each other. */
      formula: eclipseFormula,
      deltaTSecondsAtJD: frameworkDeltaTSecondsAtJD,
      /** The ΔT trend anchor at J2000 (seconds): the TT − UT bridge every finder axis adds to a
       *  true-UT JD. The joint ΔT fit's output, shipped in its own artifact (FIT.DT_ANCHOR —
       *  plan 14: never a constants-file input), exposed here so no consumer reaches into the
       *  constants for it. */
      ttBridgeSeconds: F.DT_ANCHOR.deltaTStartSeconds,
      // E4 — the framework-native Sun deps, exported so the OTHER finder
      // construction sites (tools/verify/eclipse-audit.js, the browser
      // _eclipse twins) spread the SAME assembly into their own
      // createEclipseFinders call instead of triplicating it (the
      // three-runtimes rule — cf. moon-distance-history):
      frameworkSunDeps: Object.freeze({
        sunMeanLongitudeJ2000Deg: sunL0Deg,
        tropicalRateDegPerCy: sunTropicalRateDegPerCy,
        eccentricityAt: sunEccentricityAt,
        perihelionLongitudeDegAt: sunPerihelionDegAt,
        meanLongitudeDegAt: sunMeanLongitudeDegAt,
      }),
      // 20.3g location tier (see eclipse/besselian.cjs):
      umbraGroundAtJD: /** @param {number} jd @returns {{latDeg: number, lonDeg: number} | null} */ (jd) => besselian.umbraGroundAt(jd),
      /** THE ONE GMST — mean sidereal time at Greenwich, degrees, at a UT JD (eclipse/besselian.cjs computeGmstDeg; the observer tier's hour angle). @param {number} jdUT @returns {number} */
      gmstDegAtJD: (jdUT) => besselian.gmstDeg(jdUT),
      solarLocalCircumstances: /** @param {number} jdGreatest @param {number} latDeg @param {number} lonDeg */ (jdGreatest, latDeg, lonDeg) => besselian.localCircumstances(jdGreatest, latDeg, lonDeg),
      /** The shadow cone's radii on the fundamental plane at JD(UT): the Besselian l₁/l₂ in km (the umbra
       *  signed, <0 total), γ and the Moon's geocentric distance — the size of the umbra and penumbra. */
      shadowRadiiAtJD: /** @param {number} jdUT */ (jdUT) => besselian.shadowRadiiAt(jdUT),
      /** The first solar eclipse at or after a JD(UT), scanning forward with the synodic month OF DATE
       *  (the finder's default step is the J2000 month: 29.5 d against 0.9 d at the Earth–Moon genesis,
       *  where the Moon sits at 6 Earth radii). The caller names the start: the Earth–Moon genesis is
       *  the navigable domain's past edge, which the scene twins own through their position table, so
       *  it is passed in, never derived here. Returns the finder's event with the fundamental-plane
       *  radii, the umbra ground point, the age and the month of date — or null inside maxDays.
       *  A deep result is reproducible (the banks' seats), not a converged prediction: the lunar
       *  inclination is the J2000 constant, the early Laplace-plane transition is not modelled.
       *  @param {number} jdStart @param {{maxDays?: number}} [opts] */
      firstSolarEclipseAfterJD: (jdStart, opts) => {
        const maxDays = (opts && Number.isFinite(opts.maxDays)) ? /** @type {number} */ (opts.maxDays) : 400;
        // The age is the ENGINE age — Julian years from J2000.0 on the TT instant — never the
        // SI-linear year count (yearFromJD: 365.2422-d years from the model start), which runs
        // 95 kyr past the engine age at the genesis and so past the month chain's domain while the
        // instant lies inside the navigable one: the finder refused at the edge it was built for
        // (plan 27 step C; doc 111 §1.31).
        const ageMaOfUT = /** @param {number} jdUT */ (jdUT) => (j2000JD - jdTTFromUT(jdUT)) / DAYS_PER_JULIAN_YEAR / 1e6;
        const tMaStart = ageMaOfUT(jdStart);
        if (!Number.isFinite(tMaStart) || !chain) return null;
        const synodicMonthSeconds = chain.meanSynodicMonthAtAge(tMaStart);
        if (typeof synodicMonthSeconds !== 'number' || !Number.isFinite(synodicMonthSeconds)) return null;   // beyond the month chain's domain
        const synodicMonthDays = synodicMonthSeconds / 86400;
        const stepDays = synodicMonthDays / 60;
        const windowDays = 4 * synodicMonthDays;
        for (let jd0 = jdStart; jd0 < jdStart + maxDays; jd0 += windowDays) {
          const events = eclipseFinders.findSolarEclipsesInRange(jd0, Math.min(jd0 + windowDays, jdStart + maxDays), { stepDays });
          const ev = events.find((e) => e.jd >= jdStart);
          if (ev) {
            return { ...ev, ...besselian.shadowRadiiAt(ev.jd), ground: besselian.umbraGroundAt(ev.jd), ageMa: ageMaOfUT(ev.jd), synodicMonthDays };
          }
        }
        return null;
      },
    }),
    climate: Object.freeze({
      l1OrbitalPermil: evalClimateL1,
    }),
    planets: Object.freeze({
      keys: Object.freeze([...PLANET_KEYS]),
      record: /** @param {string} k @returns {Record<string, any>|undefined} */ (k) => PUBLISHED_PLANET_RECORDS[k],
      perihelionLongitudeDeg: planetPerihelionDeg,
      ascendingNodeInvPlaneDeg: planetAscNodeDeg,
      invPlaneInclinationDeg: planetInclinationDeg,
      eccentricity: planetEccentricity,
      spin: planetSpin,
      /** THE WHOLE ELEMENT SET OF DATE of a chain planet at an engine year (plan 76 B1; plan 75 §10 E2): the
       *  Keplerian chain's secular elements with the banked secular series substituted beyond each planet's handover
       *  (model/planet-elements-of-date.js planetChainElementsAt — the four scalars above are reads of it) — aAU, the
       *  mean longitude, e, ϖ, i and Ω in the J2000 ecliptic frame, ready for computeHeliocentricEclipticFromElements.
       *  The browser's positions and the Node scene twin READ this instead of wiring the chain and the override a
       *  second time. @param {string} k @param {number} year */
      elementsAtYear: planetChainElementsAt,
      /** The invariable plane's ascending node on the ICRF equator as an s-frame longitude (the Souami & Souchay
       *  2012 origin, J2000-fixed, derived) — the conversion origin of ascendingNodeInvPlaneDeg. @returns {number} */
      nodeOriginSSDeg,
    }),
  });
}
