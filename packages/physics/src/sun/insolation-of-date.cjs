'use strict';
/**
 * THE SOLAR FLUX FACTOR OF DATE — what the Sun's MASS of date does to the sunlight the Earth receives.
 * ONE home for the derivation; the simulator's chart, the registry's keys and the docs READ it.
 *
 * The model's orbital premise is that the Sun's mass changes: today's measured loss (radiation + wind,
 * doc 99 Driver 2) held constant, so μ(t) = M(t)/M₀ = a₀/a(t) grows into the past by a few 10⁻⁴ over the
 * cited history. Two cited laws turn a mass of date into a flux at Earth:
 *   a ∝ 1/M   — adiabatic invariance of the orbit under slow mass loss (Jeans 1924; Minton & Malhotra 2007
 *               eq. 4): the orbit was tighter when the Sun was heavier, and the flux ∝ a⁻² contributes μ²;
 *   L ∝ M^P   — the main-sequence mass–luminosity relation; P = 4.75 for the early Sun (Minton & Malhotra
 *               2007, following Whitmire et al. 1995; P ranges 3–5 with the opacity sources).
 * So S(t)/S₀ = μ^(P+2) = μ^6.75 (Minton & Malhotra 2007 eq. 5's mass term) — the factor by which the model's
 * mass history multiplies the STANDARD luminosity evolution (the faint-young-Sun curve, ~70 % of today's
 * luminosity at 4 Ga), which this factor does not contain.
 *
 * What it is for. The "massive young Sun" resolution of the faint-young-Sun paradox needs 1.026–1.07 M☉ in
 * the Archean (Minton & Malhotra 2007), a factor 1.19–1.58 by this law, capped near 1.10 in flux by the loss
 * of Earth's water (Kasting, cited there). The model's own μ at 2.48 Ga is a few 10⁻⁴ above 1 — the premise
 * is the measured small rate, not a massive young Sun. Leg 3's rock-measured μ(2.48 Ga) (the 405-kyr period
 * under the mass history, the Kuruman count-bracket inversion) carries a band wide enough to admit both;
 * that band through this law (`fluxFactorBand`) is the ancient flux the data currently allow, the quantity a
 * tighter leg 3 sharpens.
 *
 * Every value here is a READ of the chain's AU of date (μ = a₀/a(t)); the exponent is the one cited input.
 * The gate: packages/physics/test/insolation-of-date.test.mjs (`npm run test:insolation`).
 */

/** The main-sequence mass–luminosity exponent for the early Sun — Minton & Malhotra 2007 after Whitmire et al. 1995. */
const MASS_LUMINOSITY_EXPONENT = 4.75;
/** Its cited range (the opacity sources) — the chart's two reference lines. */
const MASS_LUMINOSITY_EXPONENT_RANGE = Object.freeze([3, 5]);
/** The orbit's share: flux ∝ a⁻² with a ∝ 1/M. */
const ORBIT_EXPONENT = 2;

/**
 * The solar flux factor of date over a chain's AU of date: μ(t) = a₀/a(t) and S/S₀ = μ^(P+2) — the Sun's mass of date
 * through a ∝ 1/M and L ∝ M^P, the mass term beside the standard luminosity evolution.
 * @param {{ auKmAtAge: (tMa: number) => number | null }} deps — the chain's AU of date (km), null beyond its domain
 */
function createInsolationOfDate({ auKmAtAge }) {
  const au0 = auKmAtAge(0);
  if (typeof au0 !== 'number' || !(au0 > 0)) throw new Error('insolation-of-date: the AU at J2000 is not a positive number');

  /** μ(t) = M(t)/M₀ = a₀/a(t) — the chain's AU of date inverted; null beyond the chain's domain. @param {number} tMa */
  const solarMassRatioAtAge = (tMa) => {
    const a = auKmAtAge(tMa);
    return typeof a === 'number' && a > 0 ? au0 / a : null;
  };

  /** S(t)/S₀ = μ^(P+2), P the mass–luminosity exponent (the cited 4.75 by default). @param {number} tMa @param {number} [exponent] */
  const fluxFactorAtAge = (tMa, exponent = MASS_LUMINOSITY_EXPONENT) => {
    const mu = solarMassRatioAtAge(tMa);
    return mu === null ? null : Math.pow(mu, exponent + ORBIT_EXPONENT);
  };

  /** The factor's band for a MEASURED μ ± σ (leg 3's rock bound): [lo, hi]. @param {number} mu @param {number} sigma @param {number} [exponent] */
  const fluxFactorBand = (mu, sigma, exponent = MASS_LUMINOSITY_EXPONENT) =>
    [Math.pow(mu - sigma, exponent + ORBIT_EXPONENT), Math.pow(mu + sigma, exponent + ORBIT_EXPONENT)];

  return Object.freeze({
    solarMassRatioAtAge,
    fluxFactorAtAge,
    fluxFactorBand,
    exponent: MASS_LUMINOSITY_EXPONENT,
    exponentRange: MASS_LUMINOSITY_EXPONENT_RANGE,
    orbitExponent: ORBIT_EXPONENT,
  });
}

/** The binding over a published model: μ from `model.deepTimeChain.meanAuAtAge`, the chain's AU of date. @param {any} model */
function insolationOfDateOfModel(model) {
  return createInsolationOfDate({ auKmAtAge: model.deepTimeChain.meanAuAtAge });
}

module.exports = {
  createInsolationOfDate,
  insolationOfDateOfModel,
  MASS_LUMINOSITY_EXPONENT,
  MASS_LUMINOSITY_EXPONENT_RANGE,
  ORBIT_EXPONENT,
};
