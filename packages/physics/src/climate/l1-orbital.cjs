/**
 * Climate Formula L1 orbital layer — THE shared evaluator (Phase 8.4,
 * slice 4). The δ¹⁸O contribution from the L1 (orbital/Milankovitch)
 * harmonic layer only, in ‰ — excludes the intercept, L2 (405-kyr
 * carbon), L3 (regime steps), y_mean, and trend_slope: consumers want
 * the orbital FLUCTUATION around J2000, not the secular baseline.
 *
 * Consumers: the Climate Formula's surfaces (the model's `evalClimateL1`,
 * the browser's climate panels, the research instruments). The GIA channel
 * no longer runs on this layer: since plan 69 it is the solid Earth's
 * response to the ice LOAD itself (climate/gia-channel.cjs — the sea-level
 * stack and LR04 behind J2000, the fitted ice response ahead); the lagged
 * line-set channel that lived here is the record of doc 109 §23.
 */

'use strict';

/**
 * @typedef {Object} ClimateL1Regime
 * @property {Array<{period_kyr: number, a: number, b: number}>} l1Terms - the
 *   L1 lines: periods in kyr (the engine's own orbital lines + the 405-kyr
 *   family — data/l1-physical-lines.json, ONE home) with fitted cos/sin
 *   coefficients
 * @property {number} yStdDenormalization - the fit's y_std scale-back
 */

/**
 * @param {number} year - calendar year
 * @param {ClimateL1Regime} regime
 * @returns {number} L1 orbital δ¹⁸O contribution, ‰
 */
function evalClimateL1OrbitalPermil(year, regime) {
  const t_kyr_BP = (2000 - year) / 1000;
  let L1_sum = 0;
  for (const c of regime.l1Terms) {
    const omega = (2 * Math.PI) / c.period_kyr;
    L1_sum += c.a * Math.cos(omega * t_kyr_BP) + c.b * Math.sin(omega * t_kyr_BP);
  }
  return L1_sum * regime.yStdDenormalization;
}

module.exports = { evalClimateL1OrbitalPermil };
