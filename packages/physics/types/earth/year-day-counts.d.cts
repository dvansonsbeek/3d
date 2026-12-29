/**
 * The published reads a day count is built on — each the function the SAME surface serves in seconds.
 */
export type YearDayCountReads = {
    /**
     * the mean tropical year of date, SI s (the published form: one-family inside the window, the tidal-chain mean beyond)
     */
    tropicalYearSecondsAtYear: (year: number) => number;
    /**
     * the sidereal year of date, SI s (the λ̇ channel inside the window, the mass-loss law beyond)
     */
    siderealYearSecondsAtYear: (year: number) => number;
    /**
     * the one-family anomalistic year of date, SI s — read only inside the window
     */
    anomalisticYearSecondsAtYear: (year: number) => number;
    /**
     * the observable solar day of date LOD_real, SI s
     */
    lodRealSecondsAtYear: (year: number) => number;
};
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
export function createYearDayCounts(reads: YearDayCountReads): Readonly<{
    /** The tropical year of date in SI days of exactly 86,400 s — the published year in seconds over the SI day (the IAU convention; not the day of date). @param {number} year @returns {number} */
    tropicalYearSiDaysAtYear: (year: number) => number;
    /** The tropical year of date in solar days OF DATE — the published year in seconds over LOD_real, the count the rock record keeps (365.24 today, ~402 at 380 Ma). @param {number} year @returns {number} */
    tropicalYearLodRealDaysAtYear: (year: number) => number;
    /** The sidereal year of date in SI days of exactly 86,400 s — the published λ̇-channel year in seconds over the SI day. @param {number} year @returns {number} */
    siderealYearSiDaysAtYear: (year: number) => number;
    /** The sidereal year of date in solar days OF DATE — the published λ̇-channel year in seconds over LOD_real. @param {number} year @returns {number} */
    siderealYearLodRealDaysAtYear: (year: number) => number;
    /** The anomalistic year of date in SI days of exactly 86,400 s — the one-family perihelion-to-perihelion year over the SI day; NaN beyond the one-family window. @param {number} year @returns {number} */
    anomalisticYearSiDaysAtYear: (year: number) => number;
    /** The anomalistic year of date in solar days OF DATE — the same year over LOD_real; NaN beyond the one-family window. @param {number} year @returns {number} */
    anomalisticYearLodRealDaysAtYear: (year: number) => number;
}>;
/**
 * The counts bound to a composed model's published reads — the ONE binding the API and the website
 * share: the `epoch` seconds the API serves beside the counts, the one-family anomalistic year under
 * the cardinal structure's key, and `epoch.lodRealSecondsAtYear`, the Solar Day row.
 * @param {{ epoch: { tropicalYearSecondsAtYear(year: number): number, siderealYearSecondsAtYear(year: number): number, lodRealSecondsAtYear(year: number): number },
 *           cardinalStructure: { anomalisticYearSeconds(year: number): number } }} model  a `createModel()` instance (or any object carrying those four reads)
 */
export function yearDayCountsOfModel(model: {
    epoch: {
        tropicalYearSecondsAtYear(year: number): number;
        siderealYearSecondsAtYear(year: number): number;
        lodRealSecondsAtYear(year: number): number;
    };
    cardinalStructure: {
        anomalisticYearSeconds(year: number): number;
    };
}): Readonly<{
    /** The tropical year of date in SI days of exactly 86,400 s — the published year in seconds over the SI day (the IAU convention; not the day of date). @param {number} year @returns {number} */
    tropicalYearSiDaysAtYear: (year: number) => number;
    /** The tropical year of date in solar days OF DATE — the published year in seconds over LOD_real, the count the rock record keeps (365.24 today, ~402 at 380 Ma). @param {number} year @returns {number} */
    tropicalYearLodRealDaysAtYear: (year: number) => number;
    /** The sidereal year of date in SI days of exactly 86,400 s — the published λ̇-channel year in seconds over the SI day. @param {number} year @returns {number} */
    siderealYearSiDaysAtYear: (year: number) => number;
    /** The sidereal year of date in solar days OF DATE — the published λ̇-channel year in seconds over LOD_real. @param {number} year @returns {number} */
    siderealYearLodRealDaysAtYear: (year: number) => number;
    /** The anomalistic year of date in SI days of exactly 86,400 s — the one-family perihelion-to-perihelion year over the SI day; NaN beyond the one-family window. @param {number} year @returns {number} */
    anomalisticYearSiDaysAtYear: (year: number) => number;
    /** The anomalistic year of date in solar days OF DATE — the same year over LOD_real; NaN beyond the one-family window. @param {number} year @returns {number} */
    anomalisticYearLodRealDaysAtYear: (year: number) => number;
}>;
