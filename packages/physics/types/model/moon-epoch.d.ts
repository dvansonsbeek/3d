/**
 * The Moon at epoch — the published sidereal month of date in solar days of date.
 *
 * One slice of `assembleModel` (../model.js): receives the context the earlier slices built, returns the bindings the later ones read.
 */
/** @param {import('./deep-time-chain.js').Ctx} ctx @returns the bindings the later slices read */
export function assembleMoonEpoch(ctx: import("./deep-time-chain.js").Ctx): {
    moonSiderealMonthDaysAt: (year: number) => number;
};
export type Ctx = import("./one-source-movement.js").Ctx & ReturnType<typeof assembleMoonEpoch>;
