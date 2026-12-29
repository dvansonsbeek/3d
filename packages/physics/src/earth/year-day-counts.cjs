'use strict';
/**
 * The year's two DAY COUNTS of date — the three years of the one of-date family counted in SI days
 * of exactly 86,400 s and in solar days OF DATE (LOD_real).
 *
 * "Days" alone never says which day (CLAUDE.md naming; doc 111 §1.69): the simulator's Predictions
 * "Model (SI days)" / "Model (LOD days)" rows, the API's `yearLengthDays` section and the website
 * calculator's rows all show these two counts, and before this module each surface did the division
 * itself. ONE home: a factory over the model's PUBLISHED reads — the year in SI seconds the same
 * surface serves beside the count, and the observable solar day of date LOD_real — so a count can
 * never ride a different year or a different day than the seconds row next to it (§1.69: the
 * sidereal-day composition rode a different day in three of its four homes). The model's own
 * `lengths.{tropical,sidereal,anomalistic}YearDays` count a THIRD unit, the kinematic day of date;
 * this module does not touch them.
 *
 * Deliberately OUTSIDE `model/`: a token edit to a slice re-stamps every record that hashes the
 * model (≈ 4.4 h of cascade and a by-hand fit re-close, priced on the regen dry run 2026-12-29), and
 * a count DERIVED from two published reads is not model physics — it lives beside `earth/year-lengths`
 * as a read. The composed model is the referee: `yearDayCountsOfModel(model)` is the one binding the
 * API and the website share, so neither names the reads itself.
 *
 * The anomalistic pair is NaN beyond the one-family window (|year − 2000| > ONE_FAMILY_WINDOW_YEARS),
 * where the movement's apsidal line is not resolved — the same refusal the model's
 * `lengths.anomalisticYearDays` makes; a surface renders it as "—" or null, never as a number.
 */
const { SECONDS_PER_DAY } = require('../constants/units.cjs');
const { ONE_FAMILY_WINDOW_YEARS } = require('./year-lengths.cjs');

/**
 * The published reads a day count is built on — each the function the SAME surface serves in seconds.
 * @typedef {object} YearDayCountReads
 * @property {(year: number) => number} tropicalYearSecondsAtYear  the mean tropical year of date, SI s (the published form: one-family inside the window, the tidal-chain mean beyond)
 * @property {(year: number) => number} siderealYearSecondsAtYear  the sidereal year of date, SI s (the λ̇ channel inside the window, the mass-loss law beyond)
 * @property {(year: number) => number} anomalisticYearSecondsAtYear  the one-family anomalistic year of date, SI s — read only inside the window
 * @property {(year: number) => number} lodRealSecondsAtYear  the observable solar day of date LOD_real, SI s
 */

/**
 * The six day counts over the given reads.
 * @param {YearDayCountReads} reads
 */
function createYearDayCounts(reads) {
  const { tropicalYearSecondsAtYear, siderealYearSecondsAtYear, anomalisticYearSecondsAtYear, lodRealSecondsAtYear } = reads;
  /** The one-family anomalistic year inside its window, NaN beyond — the apsidal line is not resolved there. @param {number} year @returns {number} */
  const anomalisticSecondsWindowed = (year) => (Math.abs(year - 2000) <= ONE_FAMILY_WINDOW_YEARS ? anomalisticYearSecondsAtYear(year) : NaN);
  return Object.freeze({
    /** The tropical year of date in SI days of exactly 86,400 s — the published year in seconds over the SI day (the IAU convention; not the day of date). @param {number} year @returns {number} */
    tropicalYearSiDaysAtYear: (year) => tropicalYearSecondsAtYear(year) / SECONDS_PER_DAY,
    /** The tropical year of date in solar days OF DATE — the published year in seconds over LOD_real, the count the rock record keeps (365.24 today, ~402 at 380 Ma). @param {number} year @returns {number} */
    tropicalYearLodRealDaysAtYear: (year) => tropicalYearSecondsAtYear(year) / lodRealSecondsAtYear(year),
    /** The sidereal year of date in SI days of exactly 86,400 s — the published λ̇-channel year in seconds over the SI day. @param {number} year @returns {number} */
    siderealYearSiDaysAtYear: (year) => siderealYearSecondsAtYear(year) / SECONDS_PER_DAY,
    /** The sidereal year of date in solar days OF DATE — the published λ̇-channel year in seconds over LOD_real. @param {number} year @returns {number} */
    siderealYearLodRealDaysAtYear: (year) => siderealYearSecondsAtYear(year) / lodRealSecondsAtYear(year),
    /** The anomalistic year of date in SI days of exactly 86,400 s — the one-family perihelion-to-perihelion year over the SI day; NaN beyond the one-family window. @param {number} year @returns {number} */
    anomalisticYearSiDaysAtYear: (year) => anomalisticSecondsWindowed(year) / SECONDS_PER_DAY,
    /** The anomalistic year of date in solar days OF DATE — the same year over LOD_real; NaN beyond the one-family window. @param {number} year @returns {number} */
    anomalisticYearLodRealDaysAtYear: (year) => anomalisticSecondsWindowed(year) / lodRealSecondsAtYear(year),
  });
}

/**
 * The counts bound to a composed model's published reads — the ONE binding the API and the website
 * share: the `epoch` seconds the API serves beside the counts, the one-family anomalistic year under
 * the cardinal structure's key, and `epoch.lodRealSecondsAtYear`, the Solar Day row.
 * @param {{ epoch: { tropicalYearSecondsAtYear(year: number): number, siderealYearSecondsAtYear(year: number): number, lodRealSecondsAtYear(year: number): number },
 *           cardinalStructure: { anomalisticYearSeconds(year: number): number } }} model  a `createModel()` instance (or any object carrying those four reads)
 */
function yearDayCountsOfModel(model) {
  return createYearDayCounts({
    tropicalYearSecondsAtYear: (year) => model.epoch.tropicalYearSecondsAtYear(year),
    siderealYearSecondsAtYear: (year) => model.epoch.siderealYearSecondsAtYear(year),
    /** The one-family anomalistic year of date in SI s under the cardinal structure's key (the API's `anomalisticYearSeconds` row) — windowed by the factory. @param {number} year @returns {number} */
    anomalisticYearSecondsAtYear: (year) => model.cardinalStructure.anomalisticYearSeconds(year),
    lodRealSecondsAtYear: (year) => model.epoch.lodRealSecondsAtYear(year),
  });
}

module.exports = { createYearDayCounts, yearDayCountsOfModel };
