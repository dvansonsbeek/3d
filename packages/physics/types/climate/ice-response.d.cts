/** the relaxation series' start, kyr BP — inside the coarse CO₂ record, 100 kyr before the fit window */
export const ICE_RESPONSE_CO2_START_KYR_BP: 900;
/** numpy.interp: linear inside, clamped to the end values outside (xs ascending). @param {number} x @param {ArrayLike<number>} xs @param {ArrayLike<number>} ys @returns {number} */
export function interpAscending(x: number, xs: ArrayLike<number>, ys: ArrayLike<number>): number;
/**
 * A C¹ shape-preserving cubic through sampled nodes (Fritsch & Carlson 1980: the node slopes the harmonic mean of the
 * adjacent secants, zero at a local extremum — no overshoot, the nodes exact), clamped to the end values outside
 * (xs ascending, uniform or not). The ice-load records (plan 70 piece D): a 1-kyr record read linearly has a slope that
 * JUMPS at every node, and the elastic response carries each jump straight into the day's rate — a square wave the
 * record never claimed; the C¹ read gives the continuous rate a sampled smooth load supports, and leaves a flat
 * stretch (the Holocene plateau) exactly flat.
 * @param {number} x @param {ArrayLike<number>} xs @param {ArrayLike<number>} ys @returns {number}
 */
export function interpMonotoneCubic(x: number, xs: ArrayLike<number>, ys: ArrayLike<number>): number;
/**
 * The model's orbital histories on ONE kyr-BP axis, ascending (the past artifact and the forward one, J2000 shared:
 * the forward rows with t > 0 only). Each artifact: { t_yr_from_j2000[], e[], eps_deg[], e_sin_peri[], smx65_wm2[] }.
 * @param {{t_yr_from_j2000: number[], e: number[], eps_deg: number[], e_sin_peri: number[], smx65_wm2?: number[]}} past
 * @param {{t_yr_from_j2000: number[], e: number[], eps_deg: number[], e_sin_peri: number[], smx65_wm2?: number[]} | null} forward
 * @returns {{ tKyrBP: number[], e: number[], epsDeg: number[], eSinPeri: number[], smx65Wm2: number[] }}
 */
export function mergeOrbitalHistories(past: {
    t_yr_from_j2000: number[];
    e: number[];
    eps_deg: number[];
    e_sin_peri: number[];
    smx65_wm2?: number[];
}, forward: {
    t_yr_from_j2000: number[];
    e: number[];
    eps_deg: number[];
    e_sin_peri: number[];
    smx65_wm2?: number[];
} | null): {
    tKyrBP: number[];
    e: number[];
    epsDeg: number[];
    eSinPeri: number[];
    smx65Wm2: number[];
};
/**
 * The orbital design row at an age: [1, e(t + lag), ε(t + lag), e·sin ϖ(t + lag)] — the forcing LEADS the proxy by the lag.
 * @param {{ tKyrBP: number[], e: number[], epsDeg: number[], eSinPeri: number[] }} hist @param {number} tKyrBP @param {number} lagKyr
 * @returns {[number, number, number, number]}
 */
export function orbitalDesignRow(hist: {
    tKyrBP: number[];
    e: number[];
    epsDeg: number[];
    eSinPeri: number[];
}, tKyrBP: number, lagKyr: number): [number, number, number, number];
/**
 * The CO₂ of date, ppm, under a named scenario.
 * @param {{ epica: {age_kyr_BP: number[], co2_ppm: number[]}, cenco2pip: {age_kyr_BP: number[], co2_ppm: number[]},
 *   scenarios: { co2RefPpm: number, gtCPerPpm: number, drawn: string, bandEdges: string[],
 *     airborneFraction: { pointsKyr: number[], byReleaseGtC: Record<string, {fractionPct: number[]}>, tailEfoldKyr: number },
 *     scenarios: {id: string, releaseGtC: number}[] } }} src
 */
export function createCo2OfDate({ epica, cenco2pip, scenarios }: {
    epica: {
        age_kyr_BP: number[];
        co2_ppm: number[];
    };
    cenco2pip: {
        age_kyr_BP: number[];
        co2_ppm: number[];
    };
    scenarios: {
        co2RefPpm: number;
        gtCPerPpm: number;
        drawn: string;
        bandEdges: string[];
        airborneFraction: {
            pointsKyr: number[];
            byReleaseGtC: Record<string, {
                fractionPct: number[];
            }>;
            tailEfoldKyr: number;
        };
        scenarios: {
            id: string;
            releaseGtC: number;
        }[];
    };
}): Readonly<{
    measuredAt: (tKyrBP: number) => number;
    coarseAt: (tKyrBP: number) => number;
    scenarioAt: (id: string, tKyrBP: number) => number;
    refPpm: number;
    drawnScenarioId: string;
    bandEdgeScenarioIds: string[];
    scenarioIds: string[];
    scenarios: {
        id: string;
        releaseGtC: number;
    }[];
}>;
/**
 * A critically damped second-order relaxation on a grid: two cascaded first-order stages of τ/2, each EXACT for an input
 * linear between the grid's nodes (y₁ = a·y₀ + (1 − a)·x₀ + (x₁ − x₀)·(1 − (τs/h)(1 − a)), a = e^(−h/τs)); the first node
 * at the steady state; τ ≤ 0 is the identity. Time ascends with the index.
 * @param {ArrayLike<number>} x @param {number} stepKyr @param {number} tauKyr @returns {Float64Array}
 */
export function relaxSeries(x: ArrayLike<number>, stepKyr: number, tauKyr: number): Float64Array;
/**
 * The CO₂ forcing ln(C/C_ref) through the relaxation, on the kyr-BP grid from startKyrBP DOWN to endKyrBP (time ascending).
 * @param {{ co2AtKyrBP: (t: number) => number, refPpm: number, tauKyr: number, startKyrBP?: number, endKyrBP: number, stepKyr?: number }} o
 * @returns {{ startKyrBP: number, endKyrBP: number, stepKyr: number, values: Float64Array, at: (tKyrBP: number) => number }}
 */
export function relaxedLogCo2Series({ co2AtKyrBP, refPpm, tauKyr, startKyrBP, endKyrBP, stepKyr }: {
    co2AtKyrBP: (t: number) => number;
    refPpm: number;
    tauKyr: number;
    startKyrBP?: number;
    endKyrBP: number;
    stepKyr?: number;
}): {
    startKyrBP: number;
    endKyrBP: number;
    stepKyr: number;
    values: Float64Array;
    at: (tKyrBP: number) => number;
};
/**
 * The fitted form, evaluated: V(t) per scenario on the model's histories and the CO₂ of date.
 * @param {{ shipped: { lagKyr: number, co2RelaxationKyr: number, intercept: number, b_e: number, b_epsDeg: number, b_eSinPeri: number, c_lnCo2: number, co2RefPpm: number },
 *   histories: ReturnType<typeof mergeOrbitalHistories>, co2: ReturnType<typeof createCo2OfDate>, endKyrBP?: number }} o
 */
export function createIceResponseEvaluator({ shipped, histories, co2, endKyrBP }: {
    shipped: {
        lagKyr: number;
        co2RelaxationKyr: number;
        intercept: number;
        b_e: number;
        b_epsDeg: number;
        b_eSinPeri: number;
        c_lnCo2: number;
        co2RefPpm: number;
    };
    histories: ReturnType<typeof mergeOrbitalHistories>;
    co2: ReturnType<typeof createCo2OfDate>;
    endKyrBP?: number;
}): Readonly<{
    orbitalPermilAt: (tKyrBP: number) => number;
    vPermilAt: (scenarioId: string, tKyrBP: number) => number;
    co2ForcingSeries: (id: string) => {
        startKyrBP: number;
        endKyrBP: number;
        stepKyr: number;
        values: Float64Array;
        at: (tKyrBP: number) => number;
    };
    endKyrBP: number;
}>;
