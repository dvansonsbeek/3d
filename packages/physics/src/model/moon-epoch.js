/**
 * The Moon at epoch — the published sidereal month of date in solar days of date.
 *
 * One slice of `assembleModel` (../model.js): receives the context the earlier slices built, returns the bindings the later ones read.
 */

/** @param {import('./deep-time-chain.js').Ctx} ctx @returns the bindings the later slices read */
export function assembleMoonEpoch(ctx) {
  const { chain, deepLod, yearToTMa } = ctx;
  /** The sidereal month of date over the mean day of date — a READ of the month chain's Kepler month on the
   *  Δa-corrected distance (ONE home moon/month-chain; the simulator's Moon rows and the eclipse tier read the
   *  same month). This slice carried its own copy of the solar shift until 2026-12-30 — the J2000 month's
   *  SI-day count over the year in days of date, multiplied onto the law's day where the chain multiplied its
   *  seed — and the two parted at depth (5 s at the Devonian). @param {number} year @returns {number} */
  const moonSiderealMonthDaysAt = (year) => {
    const tMa = yearToTMa(year);
    const lod = deepLod.lodSecondsAtAge(tMa);
    const monthSeconds = chain.meanMoonSiderealMonthAtAge(tMa);
    if (lod === null || monthSeconds === null) return NaN;
    return monthSeconds / lod;
  };

  return { moonSiderealMonthDaysAt };
}
/** @typedef {import('./one-source-movement.js').Ctx & ReturnType<typeof assembleMoonEpoch>} Ctx */
