/**
 * Layer 0 — epoch primitives. Pure `f(year)` → SI scalar.
 *
 * Imports NOTHING: not a sibling layer, not the constants module, not a Node
 * builtin. Everything arrives through `createEpochPrimitives`. That is §2b and
 * §2d of IP-unified-architecture.md, and it is what makes a counterfactual
 * expressible — the one thing DE440 and Laskar cannot offer.
 *
 * ── ONE AXIS, BY MEASUREMENT ──────────────────────────────────────────────
 * The API is `f(year)` (naming rule: the epoch parameter is a year). The
 * internal cores work in t_Ma, converted once by `tMa()`. A second `t_Ma`
 * entry axis was built and then REMOVED: the worry was that pre-migration
 * callers holding a t_Ma would suffer `t → year → t` float wobble (1.9% of the
 * domain fails that round-trip), but a 200k-point sweep found ZERO output-level
 * differences — the chain's sensitivity (~20 s/Ma on LOD) times a 1-ULP wobble
 * in t sits orders below the output ULP everywhere in ±495 Ma. The layer0
 * identity gate pins that conclusion with harvested non-round-tripping t
 * values, so a future chain steep enough to break it fails loudly.
 *
 * ── α IS INJECTED, AND THAT IS R2 ─────────────────────────────────────────
 * `alphaAtAgeMa` is a parameter, not an import. The Earth moment-of-inertia
 * factor rides on the climate L1 series, so hard-wiring it would drag the
 * climate formula into Layer 0 — and a table built on α must hold α at its
 * J2000 reference, or the table defines itself in terms of its own output.
 * The browser gets this right today
 * only by accident (a TDZ throw during table build); Node integrates the live
 * α(t) and lands 141.6 d away at cycle 0. Making α an argument turns that
 * accident into a decision the caller states out loud. R2 itself is a Phase C
 * change — nothing here applies it.
 */

/**
 * @typedef {Object} EpochParams
 * @property {number} epochYear                  year at t_Ma = 0 (2000, NOT startmodelYear)
 * @property {number} alpha1PerMa                Moon recession, LLR-anchored (the J2000 slope of the cited history)
 * @property {number} moonDistanceNowM           a_Moon at J2000, metres
 * @property {number} moonLockDistanceM          tidal-lock asymptote, metres
 * @property {number} totalAngularMomentumKgM2S  L_tot of the Earth-Moon system
 * @property {number} moonMassKg
 * @property {number} gmEarthMoonM3S2
 * @property {number} moonEccentricityFactor     sqrt(1 - e^2)
 * @property {number} earthMassKg
 * @property {number} earthRadiusM
 * @property {number} lodNowH13Seconds
 * @property {number} siderealYearJ2000Seconds
 * @property {number} solarMassLossFracPerYear
 * @property {number} precessionSolarShareJ2000  f_S, the solar fraction of the J2000 precession torque
 * @property {number} precessionRateJ2000ArcsecPerYr  p₀, the composed precession rate's J2000 anchor (1,296,000/axial0)
 */

/**
 * @typedef {Object} EpochPrimitives
 * @property {(year: number) => number} tMa
 * @property {(year: number) => number|null} moonDistanceMetres - null beyond the cited history's span
 * @property {(year: number) => number|null} lodSeconds
 * @property {(year: number) => number} siderealYearSeconds
 * @property {(year: number) => number} tropicalYearSeconds      sidereal less one equinox turn per T_p(t) (the composed precession period on the RATE of date)
 */

/**
 * @param {{params: EpochParams, alphaAtAgeMa: (tMa: number) => number,
 *   moonDistanceMetresAtAge: (tMa: number) => number|null,
 *   meanObliquityCosRatioAtAge?: (tMa: number) => number|null,
 *   lunarRegimeFactorAtAge?: (tMa: number) => number|null,
 *   lEmAtAgeKgm2S?: (tMa: number) => number}} deps —
 *   moonDistanceMetresAtAge is the engine's cited distance history
 *   (deltat/moon-distance-history: Farhat et al. 2022 as a shape on the
 *   J2000 anchor — the cited input);
 *   meanObliquityCosRatioAtAge the cited mean obliquity's cos ε̄(t)/cos ε̄(0)
 *   (earth/mean-obliquity-history) — OPTIONAL, absent → 1;
 *   lunarRegimeFactorAtAge the Laplace-plane regime factor R(t) on the
 *   composed law's lunar term (earth/laplace-plane) — OPTIONAL, absent → 1;
 *   lEmAtAgeKgm2S the Earth–Moon angular momentum OF DATE (the chain's solar
 *   tide transfer, plan 69) — OPTIONAL, absent → the J2000 constant
 *   (conservation), bit-identical.
 * @returns {EpochPrimitives}
 */
export const createEpochPrimitives = ({ params: p, alphaAtAgeMa, moonDistanceMetresAtAge, meanObliquityCosRatioAtAge, lunarRegimeFactorAtAge, lEmAtAgeKgm2S }) => {
  /**
   * Years before the epoch, in Ma. The ONE place this conversion lives.
   * @param {number} year
   * @returns {number}
   */
  const tMa = (year) => (p.epochYear - year) / 1e6;

  /**
   * Moon distance at age t — the cited history (null beyond its span).
   * @param {number} t age in Ma
   * @returns {number|null} metres
   */
  const moonDistanceMetresCore = (t) => moonDistanceMetresAtAge(t);

  /**
   * cos ε̄(t)/cos ε̄(0) of the cited mean obliquity — the precession RATE's
   * factor on the constant; 1 when no history is injected.
   * @param {number} t age in Ma
   * @returns {number|null}
   */
  const meanObliquityCosRatioCore = (t) => (meanObliquityCosRatioAtAge ? meanObliquityCosRatioAtAge(t) : 1);

  /**
   * R(t), the Laplace-plane regime factor on the composed law's lunar term;
   * 1 when no regime is injected (the product by 1 is exact).
   * @param {number} t age in Ma
   * @returns {number|null}
   */
  const lunarRegimeFactorCore = (t) => (lunarRegimeFactorAtAge ? lunarRegimeFactorAtAge(t) : 1);

  /**
   * Length of day from the angular-momentum budget: as the Moon recedes it
   * takes orbital angular momentum and Earth's spin slows to compensate; the
   * system's own momentum is the one of date when the chain supplies it (the
   * solar tide's transfer over the record domain, plan 69), else the J2000
   * constant (conservation).
   * @param {number} t age in Ma
   * @returns {number|null} seconds; null past the tidal-lock asymptote or the history's span
   */
  const lodSecondsCore = (t) => {
    const a = moonDistanceMetresCore(t);
    if (a === null || a <= 0 || a >= p.moonLockDistanceM) return null;
    const iEarth = alphaAtAgeMa(t) * p.earthMassKg * p.earthRadiusM * p.earthRadiusM;
    return (2 * Math.PI * iEarth)
      / ((lEmAtAgeKgm2S ? lEmAtAgeKgm2S(t) : p.totalAngularMomentumKgM2S)
         - p.moonMassKg * Math.sqrt(p.gmEarthMoonM3S2 * a) * p.moonEccentricityFactor);
  };

  /**
   * Sidereal year. Driver 2 alone — solar mass loss via Kepler, `dT/T = -2 dM/M`
   * under the adiabatic `a*M = const` coupling. Carries NO alpha and NO LOD,
   * which is why attempt 1 used it as the clean probe for the mass-loss
   * amplitude (measured 0.9964, i.e. 1.00).
   * @param {number} t age in Ma
   * @returns {number} seconds
   */
  const siderealYearSecondsCore = (t) => {
    if (t === 0) return p.siderealYearJ2000Seconds;
    // Exact Kepler product form (T ∝ M⁻² under a·M = const, a(t) = a₀·(1−Δm))
    // — the same Driver-2 law as the planet chains and deltat/deep-time.cjs.
    // MUST stay the bit-exact twin of siderealYearSecondsAtAge there (the
    // transparency gate holds the pair at 84/84 round-trip).
    const dm = p.solarMassLossFracPerYear * t * 1e6;
    return p.siderealYearJ2000Seconds * (1 - dm) * (1 - dm);
  };

  /**
   * Tropical year of date — the sidereal year less the equinox's own motion
   * over one year: one turn per the composed lunisolar precession period
   * T_p(t), i.e. 1/T_trop = 1/T_sid + ψ̇(t)/(1,296,000″ · Julian-year s) with
   * ψ̇(t) the RATE of date, spelled as (LOD₀/LOD(t))·p₀·[f_S + (1 − f_S)(a₀/a_M)³·R(t)]
   * × cos ε̄(t)/cos ε̄(0) — the cited mean obliquity's factor and the lunar
   * term's Laplace-plane regime factor (both injected, 1 when absent). (The
   * retired calendar convention, doc 109 §23, read 0.086 % slow
   * on the equinox term — 1.0 s of year at J2000.) The
   * SAME operations as deltat/deep-time.cjs tropicalYearSecondsFromLod (the
   * layer0 gate holds the twins bit-identical). Past the tidal chain's
   * domain the J2000 rate stands in.
   * (The former anomalistic identity T_sid·(H − 13)/(H − 16) left with it:
   * the model publishes the anomalistic year of date inside the one-family
   * window only, from the series' own apsidal rate.)
   * @param {number} t age in Ma
   * @returns {number} seconds
   */
  const tropicalYearSecondsCore = (t) => {
    const sid = siderealYearSecondsCore(t);
    const lod = lodSecondsCore(t);
    const a = moonDistanceMetresCore(t);
    const lf = (a === null || !(a > 0)) ? null : Math.pow(p.moonDistanceNowM / a, 3);
    const R = lf === null ? null : lunarRegimeFactorCore(t);
    const term = (lf === null || R === null) ? null : p.precessionSolarShareJ2000 + (1 - p.precessionSolarShareJ2000) * lf * R;
    const p0 = p.precessionRateJ2000ArcsecPerYr;
    const f = meanObliquityCosRatioCore(t);
    const rate = (lod === null || !(lod > 0) || term === null || f === null) ? p0 : (p.lodNowH13Seconds / lod) * p0 * term * f;
    return 1 / (1 / sid + rate / (1296000 * 365.25 * 86400));
  };

  return Object.freeze({
    tMa,
    moonDistanceMetres: (year) => moonDistanceMetresCore(tMa(year)),
    lodSeconds: (year) => lodSecondsCore(tMa(year)),
    siderealYearSeconds: (year) => siderealYearSecondsCore(tMa(year)),
    tropicalYearSeconds: (year) => tropicalYearSecondsCore(tMa(year)),
  });
};
