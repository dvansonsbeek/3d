export type IceThresholdParams = {
    i0RefSd: number;
    i1Sd: number;
    tauIKyr: number;
    tauGKyr: number;
    tauFKyr: number;
    truncationA: number;
    forcingMeanWm2: number;
    forcingSdWm2: number;
    truncatedMean: number;
    truncatedSd: number;
    co2SlopeWm2PerLn: number;
    co2RefPpm: number;
};
/** the regimes and their reference volumes (the source: v_i = 0, v_g = v_G = 1) */
export const REGIME_VOLUME: Readonly<{
    i: 0;
    g: 1;
    G: 1;
}>;
/** the g → G threshold, the source's unit (v_max = 1) */
export const V_MAX: 1;
/** Paillard's smoothed truncation. @param {number} x @param {number} a */
export function truncate(x: number, a: number): number;
/** mean and population sd of a series. @param {ArrayLike<number>} s */
export function meanSd(s: ArrayLike<number>): {
    mean: number;
    sd: number;
};
/**
 * The normalisation of a forcing on a window: the raw series' mean and sd, and the truncated series' mean and sd —
 * the four numbers the shipped set carries so the evaluator needs no window.
 * @param {(tKyrBP: number) => number} forcingAt @param {[number, number]} windowKyr @param {number} a @param {number} [stepKyr]
 */
export function normalisationOn(forcingAt: (tKyrBP: number) => number, windowKyr: [number, number], a: number, stepKyr?: number): {
    forcingMeanWm2: number;
    forcingSdWm2: number;
    truncatedMean: number;
    truncatedSd: number;
};
/**
 * @typedef {{ i0RefSd: number, i1Sd: number, tauIKyr: number, tauGKyr: number, tauFKyr: number, truncationA: number,
 *   forcingMeanWm2: number, forcingSdWm2: number, truncatedMean: number, truncatedSd: number,
 *   co2SlopeWm2PerLn: number, co2RefPpm: number }} IceThresholdParams
 */
/**
 * The model on a forcing and a CO₂ of date.
 * @param {{ params: IceThresholdParams, forcingAt: (tKyrBP: number) => number, co2At: (tKyrBP: number) => number }} o
 */
export function createIceThresholdModel({ params: P, forcingAt, co2At }: {
    params: IceThresholdParams;
    forcingAt: (tKyrBP: number) => number;
    co2At: (tKyrBP: number) => number;
}): Readonly<{
    xAt: (t: number) => number;
    fAt: (t: number) => number;
    i0At: (t: number) => number;
    step: (v: number, R: "i" | "g" | "G", F0: number, F1: number, h: number) => number;
    run: ({ startKyrBP, endKyrBP, regime, v, stepKyr }: {
        startKyrBP: number;
        endKyrBP: number;
        regime: "i" | "g" | "G";
        v: number;
        stepKyr?: number;
    }) => {
        tKyrBP: Float64Array;
        v: Float64Array;
        regime: string[];
        transitions: {
            tKyrBP: number;
            from: string;
            to: string;
        }[];
        regimeAtEnd: "i" | "g" | "G";
        vAtEnd: number;
    };
    params: IceThresholdParams;
}>;
/**
 * The forecast AHEAD of J2000 per CO₂ scenario, from the shipped state at J2000 on the forward forcing — the GIA
 * channel's reader and the fit artifact's forward table share this constructor.
 * @param {{ shipped: IceThresholdParams & { seaLevelInterceptM: number, seaLevelPerUnitM: number, stateJ2000: { regime: 'i'|'g'|'G', v: number } },
 *   histories: { tKyrBP: number[], smx65Wm2: number[] }, co2: { scenarioAt: (id: string, t: number) => number, scenarioIds: string[] }, endKyrBP?: number }} o
 */
export function createIceThresholdForecast({ shipped, histories, co2, endKyrBP }: {
    shipped: IceThresholdParams & {
        seaLevelInterceptM: number;
        seaLevelPerUnitM: number;
        stateJ2000: {
            regime: "i" | "g" | "G";
            v: number;
        };
    };
    histories: {
        tKyrBP: number[];
        smx65Wm2: number[];
    };
    co2: {
        scenarioAt: (id: string, t: number) => number;
        scenarioIds: string[];
    };
    endKyrBP?: number;
}): Readonly<{
    vAt: (id: string, tKyrBP: number) => number;
    seaLevelMetresAt: (id: string, tKyrBP: number) => number;
    loadMetresRelJ2000At: (id: string, tKyrBP: number) => number;
    inceptionKyrAhead: (id: string) => number | null;
    regimeAt: (id: string, tKyrBP: number) => string;
    runFor: (id: string) => {
        tKyrBP: Float64Array;
        v: Float64Array;
        regime: string[];
        transitions: {
            tKyrBP: number;
            from: string;
            to: string;
        }[];
        regimeAtEnd: "i" | "g" | "G";
        vAtEnd: number;
    };
    reachKyrBP: number;
}>;
