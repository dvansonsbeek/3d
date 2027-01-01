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
export function invertCountBracket(bracket: {
    olderHorizon: {
        ageMa: number;
        twoSigmaMa: number;
    };
    youngerHorizon: {
        ageMa: number;
        twoSigmaMa: number;
    };
    cyclesCounted: number;
    countSigmaCycles?: number;
}, p405Kyr: number, exponent: number): {
    dtMyr: number;
    sDtMyr: number;
    pLeKyr: number;
    exponent: number;
    mu: number;
    sigma: number;
    sigmaCount: number;
    sigmaWithCount: number;
};
/**
 * The weighted least-squares line μ − 1 = κ·t through the origin (t in years, ages positive into the past).
 * @param {Array<{ ageMa: number, mu: number, sigma: number }>} rows
 * @returns {{ kappaPerYr: number, sigmaPerYr: number, chi2: number, n: number }}
 */
export function fitMuSlopeThroughOrigin(rows: Array<{
    ageMa: number;
    mu: number;
    sigma: number;
}>): {
    kappaPerYr: number;
    sigmaPerYr: number;
    chi2: number;
    n: number;
};
/**
 * The massive-young-Sun shape between its two cited anchors (Minton & Malhotra 2007's minimum model): today's mass-loss
 * rate held for the past `holdGyr`, the mass rising linearly before that to `initialMassRatio` at the Sun's birth —
 * an interpolation between the source's stated points, not their curve.
 * @param {number} ageMa @param {{ initialMassRatio: number, holdGyr: number, solarAgeGyr: number }} anchors
 */
export function massiveYoungSunMuAtAgeMa(ageMa: number, anchors: {
    initialMassRatio: number;
    holdGyr: number;
    solarAgeGyr: number;
}): number;
