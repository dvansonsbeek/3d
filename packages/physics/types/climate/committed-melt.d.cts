export type CommittedMeltTable = {
    commitment: {
        horizonKyr: number;
        rows: {
            cumulativeGtC: number;
            antarcticM: number;
            greenlandM: number;
            stericM: number;
            glaciersM: number;
            gmslM: number;
        }[];
    };
    timeCourse: {
        antarctic: {
            firstMillennium: {
                cumulativeGtC: number;
                metres: number;
            };
        };
        greenlandAndGlaciers: {
            peakRateWindowKyr: number[];
        };
    };
    geometry: {
        greenlandLatDeg: number;
        antarcticLatDeg: number;
    };
};
/**
 * The committed melt for one release.
 * @param {{ table: CommittedMeltTable, releaseGtC: number }} o
 */
export function createCommittedMelt({ table, releaseGtC }: {
    table: CommittedMeltTable;
    releaseGtC: number;
}): Readonly<{
    releaseGtC: number;
    horizonKyr: number;
    antarcticHorizonMetres: number;
    greenlandAndGlaciersHorizonMetres: number;
    commitmentMetres: number;
    tauAntarcticKyr: number;
    antarcticFirstMillenniumFraction: number;
    greenlandPeakKyr: number;
    greenlandWidthKyr: number;
    meanP2: number;
    antarcticP2: number;
    greenlandP2: number;
    antarcticMetresAt: (kyrAhead: number) => number;
    greenlandAndGlaciersMetresAt: (kyrAhead: number) => number;
    metresAt: (kyrAhead: number) => number;
    rateMetresPerKyrAt: (kyrAhead: number) => number;
    glacialMetresAt: (kyrAhead: number, iceMeanP2: number, oceanMeanP2: number) => number;
}>;
/** linear in the cumulative emission between the rows; to zero at 0 GtC below the first; held above the last.
 *  @param {CommittedMeltTable['commitment']['rows']} rows @param {number} releaseGtC @param {(r: any) => number} pick */
export function interpRows(rows: CommittedMeltTable["commitment"]["rows"], releaseGtC: number, pick: (r: any) => number): number;
/**
 * The shape numbers the table's sentences fix — the same for every release.
 * @param {CommittedMeltTable} table
 * @returns {{ horizonKyr: number, tauAntarcticKyr: number, antarcticFirstMillenniumFraction: number, greenlandPeakKyr: number, greenlandWidthKyr: number }}
 */
export function shapeOf(table: CommittedMeltTable): {
    horizonKyr: number;
    tauAntarcticKyr: number;
    antarcticFirstMillenniumFraction: number;
    greenlandPeakKyr: number;
    greenlandWidthKyr: number;
};
/**
 * @typedef {{ commitment: { horizonKyr: number, rows: { cumulativeGtC: number, antarcticM: number, greenlandM: number, stericM: number, glaciersM: number, gmslM: number }[] },
 *   timeCourse: { antarctic: { firstMillennium: { cumulativeGtC: number, metres: number } }, greenlandAndGlaciers: { peakRateWindowKyr: number[] } },
 *   geometry: { greenlandLatDeg: number, antarcticLatDeg: number } }} CommittedMeltTable
 */
/** the degree-2 weight of a cap at a latitude, P₂(sin φ). @param {number} latDeg */
export function degree2WeightAtLatitude(latDeg: number): number;
/** the collapse-from-rest course's realised fraction at t/τ = x. @param {number} x */
export function collapseFraction(x: number): number;
/** the logistic rate's full width at half maximum in units of its width: 2·ln(3 + 2√2) */
export const LOGISTIC_RATE_FWHM_PER_WIDTH: number;
