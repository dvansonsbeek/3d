/**
 * The composed lunisolar precession rate — ONE home (holisticuniverse plan 06,
 * D6: the physical ψ̇(t) of falsification leg 1).
 *
 * Earth's axial precession rate is the two tiers composed: the spin ω(t) from
 * the tidal chain (LOD history) carries BOTH torques, and the lunar torque
 * additionally grows with the recession history as (a₀/a_M(t))³:
 *
 *   ψ̇(t) = [ω(t)/ω₀] · p₀ · [ f_S + (1 − f_S) · (a₀/a_M(t))³ · R(t) ]
 *
 * with p₀ the J2000 rate and f_S the solar fraction of the J2000 torque,
 * derived from the shared constants (two-body point-mass torques with the
 * (1 − e²)^(−3/2) eccentricity factors and the lunar-inclination factor
 * 1 − 3/2·sin² i_M; ≈ 0.316, the textbook value), and R(t) the lunar term's
 * LAPLACE-PLANE REGIME FACTOR (earth/laplace-plane.cjs, plan 31 A: the Moon's
 * averaged ring tilts from the ecliptic toward the equator inside the Laplace
 * radius and its torque precesses the spin about the ecliptic pole less —
 * 1 − R > 1 % only inside 4,243 Ma; OPTIONAL, absent → 1, bit-identical).
 * At J2000 every factor is 1.
 *
 * THE RATE OF DATE vs THE CONSTANT: the law above
 * scales the precession CONSTANT α(t) ∝ ω(t)·[torque term] — the rate at the
 * J2000 obliquity. The precession RATE is α(t)·cos ε̄(t), so the published
 * rate carries one more factor, the cited mean obliquity's cos ε̄(t)/cos ε̄(0)
 * (earth/mean-obliquity-history.cjs — Farhat 2022's own column, the second
 * column read from the distance history; the chain had held cos ε̄ at J2000
 * at every epoch). torqueRate… is the constant's scaling — what the hybrid
 * obliquity integration takes, since its own ŝ·n̂ carries the cosine;
 * composedRate… is the rate of date — T_p(t), the obliquity beat, the tropical
 * year of date, the paleo referees' precession constant k. Both ≡ p₀ at J2000;
 * the factor is 1 − 2e-7 at 10 kyr and 1.0245 at 2.46 Ga (the composed rate
 * 106.6 → 109.2 ″/yr against Lantink 2022's 108.6 ± 8.5; Farhat's own
 * precession column on the same table: 108.8).
 *
 * THE ANCHOR p₀ (one J2000 precession reading): p₀ = 1,296,000/axial0 with
 * axial0 the IAU 2006 general precession p_A (50.28796 ″/yr, T_p =
 * 25,771.575 yr — the input `generalPrecessionJ2000_arcsecPerYr`, plan 09;
 * ONE home `certifiedAxialPrecessionJ2000Years`) — the SAME anchor the
 * hybrid obliquity self-anchors on. The retired constructs that once read
 * this anchor, and their records: doc 109 §23.
 *
 * Pure factory: the tidal chain is injected (each runtime's own LOD and
 * moon-distance evaluators), no artifact reads, no globals.
 */

'use strict';

const D2R = Math.PI / 180;

/**
 * Solar fraction of the J2000 precession torque from the shared constants.
 * @param {{
 *   gmSunKm3S2: number, auKm: number, earthEccentricity: number,
 *   gmMoonKm3S2: number, moonDistanceKm: number, moonEccentricity: number, moonInclinationDeg: number,
 * }} c
 * @returns {number} f_S in [0, 1]
 */
function computeSolarTorqueShare(c) {
  const sol = (c.gmSunKm3S2 / c.auKm ** 3) * Math.pow(1 - c.earthEccentricity * c.earthEccentricity, -1.5);
  const lun = (c.gmMoonKm3S2 / c.moonDistanceKm ** 3) * Math.pow(1 - c.moonEccentricity * c.moonEccentricity, -1.5)
    * (1 - 1.5 * Math.sin(c.moonInclinationDeg * D2R) ** 2);
  return sol / (sol + lun);
}

/**
 * @param {{
 *   p0ArcsecPerYr: number | (() => number),
 *   solarShare: number,
 *   lodSecondsAtAge: (tMa: number) => (number | null),
 *   lodJ2000Seconds: number,
 *   moonDistanceMetresAtAge: (tMa: number) => (number | null),
 *   moonDistanceJ2000Metres: number,
 *   yearToTMa: (year: number) => number,
 *   meanObliquityCosRatioAtAge?: (tMa: number) => (number | null),
 *   lunarRegimeFactorAtAge?: (tMa: number) => (number | null),
 * }} deps - p0 = the model's derived J2000 rate, 1,296,000/axial0 (S5; a
 *   number or a LAZY getter — the callers' certified year laws read the
 *   deep-time factory this is built inside, so the anchor is resolved on
 *   the first RATE use, never at construction; the torque term needs no
 *   anchor); lodJ2000Seconds the SAME day basis lodSecondsAtAge(0) returns;
 *   meanObliquityCosRatioAtAge the cited mean obliquity's cos ε̄(t)/cos ε̄(0)
 *   (OPTIONAL — absent, the rate of date is the constant alone, bit-identical);
 *   lunarRegimeFactorAtAge the Laplace-plane regime factor R(t) on the lunar
 *   term (OPTIONAL — absent, R ≡ 1, bit-identical).
 * @returns {{
 *   composedRateArcsecPerYrAtAge: (tMa: number) => (number | null),
 *   composedPeriodYearsAtAge: (tMa: number) => (number | null),
 *   torqueRateArcsecPerYrAtAge: (tMa: number) => (number | null),
 *   torquePeriodYearsAtAge: (tMa: number) => (number | null),
 *   obliquityFactorAtAge: (tMa: number) => (number | null),
 *   composedRateArcsecPerYrAtYear: (year: number) => (number | null),
 *   composedPeriodYearsAtYear: (year: number) => (number | null),
 *   composedRateRatioAtAge: (tMa: number) => (number | null),
 *   torqueTermAtAge: (tMa: number) => (number | null),
 *   lunarTorqueFactorAtAge: (tMa: number) => (number | null),
 *   solarShare: number,
 *   p0ArcsecPerYr: number,
 * }}
 */
function createComposedPrecession(deps) {
  const { solarShare: fS } = deps;
  /** @type {number|undefined} */
  let p0Memo;
  /** The J2000 anchor, resolved once on first use (lazy getter allowed). */
  const p0 = () => {
    if (p0Memo === undefined) {
      const v = typeof deps.p0ArcsecPerYr === 'function' ? deps.p0ArcsecPerYr() : deps.p0ArcsecPerYr;
      if (!(v > 0)) throw new Error(`createComposedPrecession: p0ArcsecPerYr must resolve to a positive rate, got ${v}`);
      p0Memo = v;
    }
    return p0Memo;
  };
  /** The lunar torque's distance factor (a₀/a_M(t))³ on the cited Earth–Moon distance — the Moon's share of the precession constant grows as the Moon was closer; null beyond the history. @param {number} tMa */
  const lunarTorqueFactorAtAge = (tMa) => {
    const a = deps.moonDistanceMetresAtAge(tMa);
    return a === null || !(a > 0) ? null : Math.pow(deps.moonDistanceJ2000Metres / a, 3);
  };
  const regime = deps.lunarRegimeFactorAtAge;
  /** The torque term f_S + (1 − f_S)·(a₀/a_M)³·R — the bracket of the composed
   * precession rate (deltat/deep-time.cjs; layer0 spells the
   * SAME operations, the layer0 gate holds them bit-identical). R the
   * Laplace-plane regime factor (1 when no regime is injected: the product
   * by 1 is exact).
   * @param {number} tMa */
  const torqueTermAtAge = (tMa) => {
    const lf = lunarTorqueFactorAtAge(tMa);
    if (lf === null) return null;
    const R = regime ? regime(tMa) : 1;
    return R === null ? null : fS + (1 - fS) * lf * R;
  };
  /** cos ε̄(t)/cos ε̄(0) from the cited mean obliquity — 1 when no history is
   * injected (the constant alone, bit-identical). @param {number} tMa @returns {number|null} */
  const cosRatio = deps.meanObliquityCosRatioAtAge;
  /** The obliquity factor of the composed RATE, cos ε̄(t)/cos ε̄(0) on the cited mean obliquity history — 1 when no history is injected (the constant alone). @type {(tMa: number) => number|null} */
  const obliquityFactorAtAge = cosRatio ? (tMa) => cosRatio(tMa) : () => 1;
  /** THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr —
   * [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] = α(t)·cos ε̄₀. The hybrid
   * obliquity integration takes THIS: ds/dt = α(ŝ·n̂)(ŝ×n̂) carries its own cosine.
   * @param {number} tMa */
  const torqueRateArcsecPerYrAtAge = (tMa) => {
    const lod = deps.lodSecondsAtAge(tMa);
    const term = torqueTermAtAge(tMa);
    if (lod === null || !(lod > 0) || term === null) return null;
    return (deps.lodJ2000Seconds / lod) * p0() * term;
  };
  /** The torque period of date, years: 1,296,000 / the torque rate — the constant's scaling alone, before the obliquity factor makes it the rate. @param {number} tMa */
  const torquePeriodYearsAtAge = (tMa) => {
    const r = torqueRateArcsecPerYrAtAge(tMa);
    return r === null ? null : 1296000 / r;
  };
  /** THE PRECESSION RATE OF DATE ψ̇(t), ″/yr — the constant × cos ε̄(t)/cos ε̄(0):
   * the published rate (T_p(t) = 1,296,000/ψ̇, the obliquity beat, the tropical
   * year of date, the paleo referees' precession constant k).
   * @param {number} tMa */
  const composedRateArcsecPerYrAtAge = (tMa) => {
    const r = torqueRateArcsecPerYrAtAge(tMa);
    if (r === null) return null;
    const f = obliquityFactorAtAge(tMa);
    return f === null ? null : r * f;
  };
  /** THE PRECESSION PERIOD OF DATE T_p(t), years: 1,296,000 / ψ̇(t) on the composed rate. @param {number} tMa */
  const composedPeriodYearsAtAge = (tMa) => {
    const r = composedRateArcsecPerYrAtAge(tMa);
    return r === null ? null : 1296000 / r;
  };
  /** ψ̇(t)/ψ̇₀ — the factor a consumer scales ITS OWN certified J2000
   * anchor by (since S5 p₀ and the hybrids' anchor are the same derived
   * value, 25,771.4 yr; the ratio is what D6 changes). ≡ 1 at J2000; null
   * out of the tidal chain's domain.
   * @param {number} tMa */
  const composedRateRatioAtAge = (tMa) => {
    const r = composedRateArcsecPerYrAtAge(tMa);
    return r === null ? null : r / p0();
  };
  return {
    composedRateArcsecPerYrAtAge,
    composedPeriodYearsAtAge,
    /** The composed rate on the engine year, through the one converter (the age of the year). */
    composedRateArcsecPerYrAtYear: (year) => composedRateArcsecPerYrAtAge(deps.yearToTMa(year)),
    /** The composed period on the engine year, through the one converter. */
    composedPeriodYearsAtYear: (year) => composedPeriodYearsAtAge(deps.yearToTMa(year)),
    composedRateRatioAtAge,
    torqueRateArcsecPerYrAtAge,
    torquePeriodYearsAtAge,
    obliquityFactorAtAge,
    torqueTermAtAge,
    lunarTorqueFactorAtAge,
    solarShare: fS,
    get p0ArcsecPerYr() { return p0(); },
  };
}

module.exports = { computeSolarTorqueShare, createComposedPrecession };
