/**
 * The solar-mass law on any heliocentric length: value(t) = value₀·(1 − f·t), f the cited mass-loss fraction per
 * year and t the age in years — Driver 2's first-order scaling (a ∝ 1/μ), exact at t = 0.
 * @param {number} tMa @param {number} valueJ2000
 * @param {number} massLossFracPerYear @returns {number} */
export function massLossScaledLinearAtAge(tMa: number, valueJ2000: number, massLossFracPerYear: number): number;
/**
 * A heliocentric period on the same law: T(t) = T₀·(1 − f·t)² — Kepler's third law under the Sun's mass of date
 * (T² ∝ a³/μ with a ∝ 1/μ gives T ∝ 1/μ²).
 * @param {number} tMa @param {number} periodJ2000Seconds
 * @param {number} massLossFracPerYear @returns {number} */
export function driver2PeriodSecondsAtAge(tMa: number, periodJ2000Seconds: number, massLossFracPerYear: number): number;
/**
 * @param {number} planetPeriodSeconds @param {number} yearSeconds
 * @returns {number} */
export function synodicPeriodSeconds(planetPeriodSeconds: number, yearSeconds: number): number;
