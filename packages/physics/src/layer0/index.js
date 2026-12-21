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
 * ── THE LAWS ARE INJECTED, ONE HOME EACH ──────────────────────────────────
 * This layer carries NO formula of date: the day is the day-length law
 * (earth/day-length-law, plan 71 B) and the sidereal and tropical years are
 * the deep-time chain's own (deltat/deep-time.cjs — the mass-loss law and the
 * composed precession rate), all three arriving as functions of age. The two
 * year laws were written here a second time until plan 71's rider collapsed
 * them (the layer0 identity gate had held the twins bit-identical); the gate
 * now reads this layer's year axis against the chain's age axis. The Earth
 * moment-of-inertia factor α(t) enters the day inside the law, never here —
 * a table built on α must hold α at its J2000 reference, or it defines itself
 * in terms of its own output (R2, a Phase C change nothing here applies).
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
 * @param {{params: EpochParams,
 *   moonDistanceMetresAtAge: (tMa: number) => number|null,
 *   lodSecondsAtAge: (tMa: number) => number|null,
 *   siderealYearSecondsAtAge: (tMa: number) => number,
 *   tropicalYearSecondsAtAge: (tMa: number) => number}} deps —
 *   moonDistanceMetresAtAge is the engine's cited distance history
 *   (deltat/moon-distance-history: Farhat et al. 2022 as a shape on the
 *   J2000 anchor — the cited input);
 *   lodSecondsAtAge the day of date — the one-home law (earth/day-length-law,
 *   plan 71 B), REQUIRED;
 *   siderealYearSecondsAtAge the sidereal year of date — the solar-mass-loss
 *   law, ONE home deltat/deep-time.cjs, REQUIRED;
 *   tropicalYearSecondsAtAge the tropical year of date — the sidereal year
 *   less one equinox turn per the composed precession period on the RATE of
 *   date, ONE home deltat/deep-time.cjs, REQUIRED.
 *   This layer carries no second formula for any of the three.
 * @returns {EpochPrimitives}
 */
export const createEpochPrimitives = ({ params: p, moonDistanceMetresAtAge, lodSecondsAtAge, siderealYearSecondsAtAge, tropicalYearSecondsAtAge }) => {
  if (typeof lodSecondsAtAge !== 'function') throw new Error('layer0: the day of date must be injected (earth/day-length-law through the chain, ONE home) — the epoch layer carries no second formula');
  if (typeof siderealYearSecondsAtAge !== 'function' || typeof tropicalYearSecondsAtAge !== 'function') throw new Error('layer0: the sidereal and tropical years of date must be injected (deltat/deep-time.cjs through the chain, ONE home) — the epoch layer carries no second formula');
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
   * Length of day of date — THE one-home law (earth/day-length-law, plan 71 B):
   * the Earth–Moon system's vertical angular momentum conserved up to the solar
   * tide's transfer, the Moon's recession taking the orbit's share and the spin
   * slowing by the rest. Injected by the chain; this layer carries no formula.
   * @param {number} t age in Ma
   * @returns {number|null} seconds; null past the lock or beyond the histories' span
   */
  const lodSecondsCore = (t) => lodSecondsAtAge(t);

  /**
   * Sidereal year of date — Driver 2 alone, the solar-mass-loss law (Kepler
   * under the adiabatic a·M = const coupling, T ∝ M⁻²). ONE home
   * deltat/deep-time.cjs siderealYearSecondsAtAge, injected by the chain.
   * @param {number} t age in Ma
   * @returns {number} seconds
   */
  const siderealYearSecondsCore = (t) => siderealYearSecondsAtAge(t);

  /**
   * Tropical year of date — the sidereal year less the equinox's own motion
   * over one year, one turn per the composed lunisolar precession period on
   * the RATE of date. ONE home deltat/deep-time.cjs tropicalYearSecondsAtAge,
   * injected by the chain. (The former anomalistic identity
   * T_sid·(H − 13)/(H − 16) is retired, doc 109 §23: the model publishes the
   * anomalistic year of date inside the one-family window only.)
   * @param {number} t age in Ma
   * @returns {number} seconds
   */
  const tropicalYearSecondsCore = (t) => tropicalYearSecondsAtAge(t);

  return Object.freeze({
    tMa,
    moonDistanceMetres: (year) => moonDistanceMetresCore(tMa(year)),
    lodSeconds: (year) => lodSecondsCore(tMa(year)),
    siderealYearSeconds: (year) => siderealYearSecondsCore(tMa(year)),
    tropicalYearSeconds: (year) => tropicalYearSecondsCore(tMa(year)),
  });
};
