'use strict';
/**
 * THE COUNT-BRACKET INVERSION — a dated stratigraphic section weighs the Sun (holisticuniverse plan 80 part B).
 * ONE home for the arithmetic every section is read with; the generator tools/verify/mu-count-brackets.js runs it over
 * the sections table, the W5 campaign record's own Kuruman block is pinned ≡ this module by the generator's identity gate
 * (a deliberate second instance, like the adapter's chain — never a third).
 *
 * The inversion (doc 99 §Driver 2; the paper's "two expansions" leg 3). Two radiometric horizons bracket an integer count
 * N of long-eccentricity (g₂ − g₅, "405-kyr") cycles: the rock period is P_le = Δt/N. Under adiabatic solar mass loss the
 * beat's period responds as M☉^(−x) (x the measured exponent: 1 at first order, the Newtonian and the real system's
 * measured values from the W5 campaign), so the Sun's mass at deposition relative to today is
 *
 *     μ = (P₄₀₅ / P_le)^(1/x),     σ_μ = μ · (σ_Δt / Δt) / x
 *
 * with P₄₀₅ the engine's own J2000 beat period and σ_Δt the horizons' 1σ ages in quadrature (the 2σ the sources quote,
 * halved). The count's ambiguity (±½ cycle unless the authors state otherwise) is a SECOND term, reported beside the
 * bracket's σ and folded in quadrature for the line fit (`sigmaWithCount`); the bracket-only σ is the W5 convention the
 * published bound carries.
 *
 * The line. Through μ(0) = 1 exactly (today is the anchor), μ − 1 = κ·t with t the age in years: the weighted
 * least-squares slope over the sections, compared with the model's law (κ_model = the measured loss fraction per year,
 * a MEASUREMENT against a law — never written into the chain; CLAUDE.md: no polynomial corrections) and with the
 * massive-young-Sun shape between its two cited anchors.
 */

/**
 * @param {{ olderHorizon: { ageMa: number, twoSigmaMa: number }, youngerHorizon: { ageMa: number, twoSigmaMa: number },
 *           cyclesCounted: number, countSigmaCycles?: number }} bracket — the section's cited rows
 * @param {number} p405Kyr — the engine's J2000 long-eccentricity period (kyr)
 * @param {number} exponent — x, the beat period's solar-mass exponent the bound is quoted at
 */
function invertCountBracket(bracket, p405Kyr, exponent) {
  const o = bracket.olderHorizon, y = bracket.youngerHorizon;
  if (!(o.ageMa > y.ageMa)) throw new Error('mu-count-bracket: the older horizon must be older than the younger one');
  if (!(bracket.cyclesCounted > 0)) throw new Error('mu-count-bracket: a positive cycle count is required');
  if (!(exponent > 0)) throw new Error('mu-count-bracket: the exponent must be positive');
  const dtMyr = o.ageMa - y.ageMa;
  const sDtMyr = Math.hypot(o.twoSigmaMa / 2, y.twoSigmaMa / 2);
  const pLeKyr = dtMyr * 1000 / bracket.cyclesCounted;
  const mu = (p405Kyr / pLeKyr) ** (1 / exponent);
  const sigma = mu * (sDtMyr / dtMyr) / exponent;
  const countSigma = bracket.countSigmaCycles ?? 0.5;
  const sigmaCount = mu * (countSigma / bracket.cyclesCounted) / exponent;
  return { dtMyr, sDtMyr, pLeKyr, exponent, mu, sigma, sigmaCount, sigmaWithCount: Math.hypot(sigma, sigmaCount) };
}

/**
 * The weighted least-squares line μ − 1 = κ·t through the origin (t in years, ages positive into the past).
 * @param {Array<{ ageMa: number, mu: number, sigma: number }>} rows
 * @returns {{ kappaPerYr: number, sigmaPerYr: number, chi2: number, n: number }}
 */
function fitMuSlopeThroughOrigin(rows) {
  let swtt = 0, swty = 0;
  for (const r of rows) { const w = 1 / (r.sigma * r.sigma), t = r.ageMa * 1e6; swtt += w * t * t; swty += w * t * (r.mu - 1); }
  if (!(swtt > 0)) throw new Error('mu-count-bracket: the line needs at least one row with a finite σ');
  const kappaPerYr = swty / swtt, sigmaPerYr = 1 / Math.sqrt(swtt);
  let chi2 = 0;
  for (const r of rows) { const d = (r.mu - 1 - kappaPerYr * r.ageMa * 1e6) / r.sigma; chi2 += d * d; }
  return { kappaPerYr, sigmaPerYr, chi2, n: rows.length };
}

/**
 * The massive-young-Sun shape between its two cited anchors (Minton & Malhotra 2007's minimum model): today's mass-loss
 * rate held for the past `holdGyr`, the mass rising linearly before that to `initialMassRatio` at the Sun's birth —
 * an interpolation between the source's stated points, not their curve.
 * @param {number} ageMa @param {{ initialMassRatio: number, holdGyr: number, solarAgeGyr: number }} anchors
 */
function massiveYoungSunMuAtAgeMa(ageMa, anchors) {
  const ageGyr = ageMa / 1000;
  if (ageGyr <= anchors.holdGyr) return 1;
  return 1 + (anchors.initialMassRatio - 1) * Math.min(1, (ageGyr - anchors.holdGyr) / (anchors.solarAgeGyr - anchors.holdGyr));
}

module.exports = { invertCountBracket, fitMuSlopeThroughOrigin, massiveYoungSunMuAtAgeMa };
