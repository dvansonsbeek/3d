/**
 * The deep-time lunar month/precession chain — THE shared implementation
 * (Phase 8.2-3). Extracted VERBATIM from src/script.js, which
 * tools/lib/deep-time.js mirrored; the 8.2-1 alignment proved the two
 * bit-exact (56/56 fixture probes) before this move.
 *
 * The chain, by dependency (doc 99 / doc 66):
 *
 *   Farhat distance a(t) ──► solar Δa (doc 24: a·μ·T_M/Y, one unit) ──► corrected a
 *                                                                           │
 *                                                                           ▼
 *                                                                 Kepler sidereal month
 *                                              ├─► synodic month (beat with sidereal year)
 *                                              ├─► tropical month (one equinox turn per T_p(t))
 *                                              └─► perigee/node precession
 *                                                  (Brouwer–Clemence m² scaling ×
 *                                                   e_E-channel modulation — the
 *                                                   FACTORED law: period =
 *                                                   invariant mean / rate modulation)
 *                                                  ├─► anomalistic month
 *                                                  ├─► nodal (draconic) month
 *                                                  ├─► apsidal-meets-nodal beat
 *                                                  └─► lunar leveling beat
 *
 * LOAD-BEARING conventions:
 *  - t_Ma is AGE in Myr: positive = past. The chain returns null past the
 *    tidal-lock asymptote (via the injected LOD) — bounded physics, not error.
 *  - The J2000 anchors (moonApsidalJ2000Seconds etc.) are the engines' own
 *    derived constants, injected — the t_Ma === 0 fast paths return them
 *    EXACTLY (anchor identity, pinned by the 0 Ma fixture probes).
 *  - `modulation` is the shared moon eccentricity channel's [g/g₀]^s with the
 *    Meeus-EFFECTIVE sensitivities s_ϖ = 2.407 / s_Ω = 1.018 (the physical
 *    pair is 2.479/0.867 after removing the IAU frame term — doc 66 §1).
 *  - The of-date perigee/node periods are COMPOSITIONS of the inertial chain
 *    with the precession of date (the engines' `…OfDateCyclesBetween` count
 *    identities N_trop − N_anom and N_drac − N_trop).
 *  - apsidalMeetsNodal / lunarLeveling existed ONLY in the browser before
 *    this move (the Node scene aliased apsidal-of-date on a cancellation
 *    argument valid for the paired scene nodes only) — the Node engine gains
 *    the real forms here.
 */

'use strict';

/**
 * @param {{
 *   constants: {
 *     aMoonNowMetres: number,
 *     gmEarthMoonM3PerS2: number,
 *     massRatioEarthMoon: number,
 *     meanSiderealYearJ2000Seconds: number,
 *     moonApsidalJ2000Seconds: number,
 *     moonNodalJ2000Seconds: number,
 *     moonSiderealMonthJ2000Seconds: number,
 *     sPerigee: number,
 *     sNode: number,
 *   },
 *   fns: {
 *     meanSiderealYearSecondsAtAge: (tMa: number) => number,
 *     precessionPeriodYearsAtAge: (tMa: number) => (number | null),
 *     modulation: (tMa: number, s: number) => number,
 *     distanceMetresAtAge: (tMa: number) => number|null,
 *     laplaceRegime?: () => ({ nodePeriodSecondsAtAge: (tMa: number) => number|null, perigeePeriodSecondsAtAge: (tMa: number) => number|null } | null),
 *   },
 * }} deps — fns are the ENGINE'S OWN layer-0/1 evaluators and the shared
 *   eccentricity channel's modulation; constants are the engine's derived
 *   J2000 anchors (both engines derive them from the same JSON).
 *   fns.precessionPeriodYearsAtAge is the engine's lunisolar precession period
 *   of date T_p(t), Julian years (the composed rate's period — the tropical
 *   month's equinox turn; within 0.1 ms of the IAU input at J2000).
 *   fns.distanceMetresAtAge is the engine's CITED distance history
 *   (deltat/moon-distance-history; null beyond the span).
 *   fns.laplaceRegime (OPTIONAL, a LAZY getter — the regime reads this chain's
 *   SOLAR perigee/node forms, so it is built after it) is the Laplace-plane
 *   regime (earth/laplace-plane, plan 31 A): with it the published perigee and
 *   node of date are the oblateness term of date plus the solar term, exact
 *   at the J2000 anchor; absent, the solar form alone (bit-identical).
 */
function createMoonMonthChain({ constants, fns }) {
  const {
    aMoonNowMetres,
    gmEarthMoonM3PerS2, massRatioEarthMoon,
    meanSiderealYearJ2000Seconds,
    moonApsidalJ2000Seconds, moonNodalJ2000Seconds,
    moonSiderealMonthJ2000Seconds,
    sPerigee, sNode,
  } = constants;
  const { meanSiderealYearSecondsAtAge, precessionPeriodYearsAtAge, modulation, distanceMetresAtAge, laplaceRegime } = fns;
  if (typeof distanceMetresAtAge !== 'function') throw new Error('month-chain: fns.distanceMetresAtAge (the cited distance history) is required');
  void aMoonNowMetres;

  /** The Moon's distance of date in km — the cited history (fns.distanceMetresAtAge) / 1000, null beyond its span. @param {number} tMa @returns {number|null} */
  function distanceKmAtAge(tMa) {
    const m = distanceMetresAtAge(tMa);
    return m === null ? null : m / 1000;
  }

  /** Solar Δa correction (km) for the Moon's apparent semi-major axis (doc 24): Δa = a · μ · m(t), the
   *  Moon's mass fraction times the solar small parameter OF DATE m = T_M / Y — the Kepler month on the
   *  corrected distance over the sidereal year of date, both in SI SECONDS, one unit. A fixed point from
   *  the apparent distance: Δa/a is 1e-2 and the month answers it at 3/2, so each step gains two decades
   *  and six reach the double's grain. No day enters: the former form divided the J2000 month's SI-DAY
   *  COUNT by the year in days OF DATE (doc 111 §1.69's class — a ratio multiplied onto a day counts that
   *  day) and froze the J2000 month inside it (§1.45's); it read the Devonian m 3.5 % low, the month 97 s
   *  short, and the two engines parted by the day each one multiplied (the law's against its seed, 5 s).
   *  At J2000 the fixed point is the mass chain's shift to the double's grain (the input month IS the
   *  Kepler month on the corrected J2000 distance by construction). The same m the series' amplitudes
   *  ride (moon/solar-perturbation-scales reads this chain's month over the same year).
   *  @param {number} tMa @param {number} aApparentKm @returns {number | null} */
  function solarDeltaAKmAtAge(tMa, aApparentKm) {
    const yearS = meanSiderealYearSecondsAtAge(tMa);
    if (!(yearS > 0) || !(aApparentKm > 0)) return null;
    const mu = 1 / (massRatioEarthMoon + 1);
    let aCorrKm = aApparentKm;
    for (let i = 0; i < 6; i++) {
      const monthS = 2 * Math.PI * Math.sqrt(Math.pow(aCorrKm * 1000, 3) / gmEarthMoonM3PerS2);
      aCorrKm = aApparentKm * (1 + mu * monthS / yearS);
    }
    return aCorrKm - aApparentKm;
  }

  /** Kepler-effective distance in km (a_apparent + solar Δa).
   *  @param {number} tMa @returns {number | null} */
  function distanceCorrectedKmAtAge(tMa) {
    const aApp = distanceKmAtAge(tMa);
    if (aApp === null) return null;
    const dA = solarDeltaAKmAtAge(tMa, aApp);
    return (dA === null) ? null : aApp + dA;
  }

  /** Sidereal month in seconds (Kepler on the corrected a).
   *  @param {number} tMa @returns {number | null} */
  function siderealMonthSecondsAtAge(tMa) {
    const aCorrKm = distanceCorrectedKmAtAge(tMa);
    if (aCorrKm === null) return null;
    return 2 * Math.PI * Math.sqrt(Math.pow(aCorrKm * 1000, 3) / gmEarthMoonM3PerS2);
  }

  /** Synodic month in seconds (Moon–Sun alignment beat).
   *  @param {number} tMa @returns {number | null} */
  function synodicMonthSecondsAtAge(tMa) {
    const tSm = siderealMonthSecondsAtAge(tMa);
    if (tSm === null) return null;
    const tYr = meanSiderealYearSecondsAtAge(tMa);
    return tSm * tYr / (tYr - tSm);
  }

  /** Tropical month in seconds (equinox-referenced): the sidereal month less
   *  the equinox's own motion over one month — one turn per the precession
   *  period of date T_p(t). @param {number} tMa @returns {number | null} */
  function tropicalMonthSecondsAtAge(tMa) {
    const tSm = siderealMonthSecondsAtAge(tMa);
    if (tSm === null) return null;
    const tYr = meanSiderealYearSecondsAtAge(tMa);
    const tP = precessionPeriodYearsAtAge(tMa);
    return tSm * (1 - tSm / (/** @type {number} */ (tP) * tYr));
  }

  // The of-date perigee and node are the engines' count compositions of this
  // chain's inertial periods with the tropical month.

  /** The SOLAR perigee precession period in seconds — Brouwer–Clemence m²
   *  scaling × e_E-channel modulation (the factored law: period = invariant
   *  mean / rate modulation); the observed J2000 period at the anchor.
   *  @param {number} tMa @returns {number | null} */
  function perigeePrecessionSolarSecondsAtAge(tMa) {
    if (tMa === 0) return moonApsidalJ2000Seconds;
    const tSmT = siderealMonthSecondsAtAge(tMa);
    const tYrT = meanSiderealYearSecondsAtAge(tMa);
    if (tSmT === null) return null;
    return moonApsidalJ2000Seconds
      * Math.pow(tYrT / meanSiderealYearJ2000Seconds, 2)
      * (moonSiderealMonthJ2000Seconds / tSmT)
      / modulation(tMa, sPerigee);
  }

  /** The SOLAR node precession period in seconds (the same form).
   *  @param {number} tMa @returns {number | null} */
  function nodePrecessionSolarSecondsAtAge(tMa) {
    if (tMa === 0) return moonNodalJ2000Seconds;
    const tSmT = siderealMonthSecondsAtAge(tMa);
    const tYrT = meanSiderealYearSecondsAtAge(tMa);
    if (tSmT === null) return null;
    return moonNodalJ2000Seconds
      * Math.pow(tYrT / meanSiderealYearJ2000Seconds, 2)
      * (moonSiderealMonthJ2000Seconds / tSmT)
      / modulation(tMa, sNode);
  }

  /** The PUBLISHED perigee precession period of date: the Laplace regime's
   *  (the oblateness term of date plus the solar term) when injected, else
   *  the solar form. @param {number} tMa @returns {number | null} */
  function perigeePrecessionSecondsAtAge(tMa) {
    const r = laplaceRegime ? laplaceRegime() : null;
    return r ? r.perigeePeriodSecondsAtAge(tMa) : perigeePrecessionSolarSecondsAtAge(tMa);
  }
  /** The PUBLISHED node precession period of date (same rule). @param {number} tMa @returns {number | null} */
  function nodePrecessionSecondsAtAge(tMa) {
    const r = laplaceRegime ? laplaceRegime() : null;
    return r ? r.nodePeriodSecondsAtAge(tMa) : nodePrecessionSolarSecondsAtAge(tMa);
  }

  /** Anomalistic month in seconds (perigee-to-perigee).
   *  @param {number} tMa @returns {number | null} */
  function anomalisticMonthSecondsAtAge(tMa) {
    const tSm = siderealMonthSecondsAtAge(tMa);
    const tPer = perigeePrecessionSecondsAtAge(tMa);
    if (tSm === null || tPer === null) return null;
    return tSm * tPer / (tPer - tSm);
  }

  /** Nodal (draconic) month in seconds.
   *  @param {number} tMa @returns {number | null} */
  function nodalMonthSecondsAtAge(tMa) {
    const tSm = siderealMonthSecondsAtAge(tMa);
    const tNode = nodePrecessionSecondsAtAge(tMa);
    if (tSm === null || tNode === null) return null;
    return tSm * tNode / (tNode + tSm);
  }

  /** Beat of the anomalistic and nodal months.
   *  @param {number} tMa @returns {number | null} */
  function apsidalMeetsNodalSecondsAtAge(tMa) {
    const tAnom = anomalisticMonthSecondsAtAge(tMa);
    const tNod = nodalMonthSecondsAtAge(tMa);
    if (tAnom === null || tNod === null) return null;
    return tNod * tAnom / (tAnom - tNod);
  }

  /** Beat of the nodal and apsidal precessions.
   *  @param {number} tMa @returns {number | null} */
  function lunarLevelingSecondsAtAge(tMa) {
    const tApsi = perigeePrecessionSecondsAtAge(tMa);
    const tNode = nodePrecessionSecondsAtAge(tMa);
    if (tApsi === null || tNode === null) return null;
    return tNode * tApsi / (tNode - tApsi);
  }

  return {
    distanceMetresAtAge, distanceKmAtAge, solarDeltaAKmAtAge,
    distanceCorrectedKmAtAge, siderealMonthSecondsAtAge,
    synodicMonthSecondsAtAge, tropicalMonthSecondsAtAge,
    perigeePrecessionSecondsAtAge, nodePrecessionSecondsAtAge,
    perigeePrecessionSolarSecondsAtAge, nodePrecessionSolarSecondsAtAge,
    anomalisticMonthSecondsAtAge, nodalMonthSecondsAtAge,
    apsidalMeetsNodalSecondsAtAge, lunarLevelingSecondsAtAge,
  };
}

module.exports = { createMoonMonthChain };
