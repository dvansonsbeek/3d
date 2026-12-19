/**
 * @param {{
 *   loadResponse: { loveNumberElasticK2: number, loveNumberFluidK2: number, seaWaterDensityKgM3: number, oceanAreaM2: number, iceMeanP2: number, oceanMeanP2: number, fastModeTau1Kyr: number, holoceneLoadPlateauStartKyr: number, lgmWindowKyr: number[] },
 *   referees: { glacialPeakAmplitudeRel: number, giaOnlyJ2RateJ2000PerYr: number },
 *   iceInventory: { presentIceSeaLevelM: number, greenlandSeaLevelM: number, nhGlaciationOnsetMa: number, nhGlaciationWidthMyr: number, eotMa: number, eotWidthMyr: number },
 *   iceLoad: { seaLevel: { ageKyr: number[], metres: number[] }, lr04: { ageKyr: number[], permil: number[] } },
 *   forecast: { forcing: { t_yr_from_j2000: number[], e: number[], eps_deg: number[], e_sin_peri: number[], smx65_wm2?: number[] }, co2: { epica: {age_kyr_BP: number[], co2_ppm: number[]}, cenco2pip: {age_kyr_BP: number[], co2_ppm: number[]}, scenarios: any }, committedMelt: import('./committed-melt.cjs').CommittedMeltTable },
 *   iceThreshold: import('./ice-threshold-model.cjs').IceThresholdParams & { seaLevelInterceptM: number, seaLevelPerUnitM: number, stateJ2000: { regime: 'i'|'g'|'G', v: number } },
 *   j2J2000: number, alphaJ2000: number, earthMassKg: number,
 *   iceMeanP2?: number, forecastScenarioId?: string,
 * }} cfg — iceMeanP2 overrides the input's central geometry (the band's edges, for the gate); forecastScenarioId the drawn one by default
 */
export function createGiaChannel(cfg: {
    loadResponse: {
        loveNumberElasticK2: number;
        loveNumberFluidK2: number;
        seaWaterDensityKgM3: number;
        oceanAreaM2: number;
        iceMeanP2: number;
        oceanMeanP2: number;
        fastModeTau1Kyr: number;
        holoceneLoadPlateauStartKyr: number;
        lgmWindowKyr: number[];
    };
    referees: {
        glacialPeakAmplitudeRel: number;
        giaOnlyJ2RateJ2000PerYr: number;
    };
    iceInventory: {
        presentIceSeaLevelM: number;
        greenlandSeaLevelM: number;
        nhGlaciationOnsetMa: number;
        nhGlaciationWidthMyr: number;
        eotMa: number;
        eotWidthMyr: number;
    };
    iceLoad: {
        seaLevel: {
            ageKyr: number[];
            metres: number[];
        };
        lr04: {
            ageKyr: number[];
            permil: number[];
        };
    };
    forecast: {
        forcing: {
            t_yr_from_j2000: number[];
            e: number[];
            eps_deg: number[];
            e_sin_peri: number[];
            smx65_wm2?: number[];
        };
        co2: {
            epica: {
                age_kyr_BP: number[];
                co2_ppm: number[];
            };
            cenco2pip: {
                age_kyr_BP: number[];
                co2_ppm: number[];
            };
            scenarios: any;
        };
        committedMelt: import("./committed-melt.cjs").CommittedMeltTable;
    };
    iceThreshold: import("./ice-threshold-model.cjs").IceThresholdParams & {
        seaLevelInterceptM: number;
        seaLevelPerUnitM: number;
        stateJ2000: {
            regime: "i" | "g" | "G";
            v: number;
        };
    };
    j2J2000: number;
    alphaJ2000: number;
    earthMassKg: number;
    iceMeanP2?: number;
    forecastScenarioId?: string;
}): Readonly<{
    /** α(t) of date — PURE in the year. @param {number} year */
    alphaAt: (year: number) => number;
    /** J₂(t)/J₂₀ — PURE in the year. @param {number} year */
    j2RatioAt: (year: number) => number;
    /** dα/dyear at a year (the record's side at J2000). @param {number} year */
    alphaRateAt: (year: number) => number;
    /** d(J₂/J₂₀)/dyear at a year. @param {number} year */
    j2RatioRateAt: (year: number) => number;
    /** the ice load relative to the present plateau, metres of sea-level equivalent. @param {number} year */
    loadMetresAt: (year: number) => number;
    /** the threshold forecast under the drawn scenario in the record's ‰ (the sea level through the record's own m/‰ line). @param {number} year */
    forecastPermilAt: (year: number) => number;
    /** the threshold forecast's ice above its J2000 state, metres of sea-level equivalent — the fit artifact's forward table. @param {number} year */
    forecastLoadMetresRelJ2000At: (year: number) => number;
    /** the first glacial inception ahead under the drawn scenario, kyr ahead of J2000 (null inside the reach: none) */
    forecastInceptionKyrAhead: number | null;
    /** the committed melt of the present ice sheets under the drawn scenario: the ice removed since J2000, metres of sea-level equivalent (before the geometry and the glacial weight). @param {number} year */
    forecastMeltMetresAt: (year: number) => number;
    /** the same in the channel's glacial-geometry metres (each component by its own P₂), before the glacial weight. @param {number} year */
    forecastMeltGlacialMetresAt: (year: number) => number;
    /** the melt's own object — the per-component courses and rates (the gate's instrument) */
    forecastMeltCourse: Readonly<{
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
    /** the scenario's committed melt — the cited horizon commitments (Antarctica; Greenland + glaciers), the release they are read at,
     *  the derived shape numbers, the melt's degree-2 weight and its ratio to the channel's glacial geometry, the weight's end (the first full glacial ahead) */
    forecastMelt: Readonly<{
        releaseGtC: number;
        horizonKyr: number;
        antarcticHorizonMetres: number;
        greenlandAndGlaciersHorizonMetres: number;
        commitmentMetres: number;
        tauAntarcticKyr: number;
        greenlandPeakKyr: number;
        greenlandWidthKyr: number;
        meanP2: number;
        geometryRatio: number;
        weightEndsKyrAhead: number;
    }>;
    /** the melt's weight of date (1 at the J2000 state, 0 at the full glacial and after the first one ahead). @param {number} year */
    forecastMeltWeightAt: (year: number) => number;
    /** the forecast's regime of date under the drawn scenario. @param {number} year */
    forecastRegimeAt: (year: number) => string;
    forecastScenarioId: string;
    scenarioIds: string[];
    bandEdgeScenarioIds: string[];
    /** the solved slow mode and the derived scales */
    solved: Readonly<{
        f: number;
        tau2Kyr: number;
        root: boolean;
        cPerMetre: number;
        metresPerPermil: number;
        lineInterceptMetres: number;
        presentMetres: number;
        iceMeanP2: number;
        glacialPeakRel: number;
    }>;
    /** the J2000 rates, per year in J₂: the GIA-only (viscous) rate the slow mode is solved to, and the whole channel's on the record side */
    budget: Readonly<{
        giaOnlyJ2RateJ2000PerYr: number;
        j2RateJ2000PerYr: number;
        elasticJ2RateJ2000PerYr: number;
    }>;
    /** the stage readings relative to J2000 (δJ₂/J₂₀): the last interglacial, the last-800-kyr extremes, the 3-Myr mean */
    readings: Readonly<{
        lastInterglacialRel: number;
        last800KyrMinRel: number;
        last800KyrMaxRel: number;
        mean3MyrRel: number;
    }>;
    /** the table's domain, kyr BP (negative ahead): the record's end and the forecast's reach, each with its one-sided join */
    domain: Readonly<{
        recordEndKyrBP: number;
        forecastEndKyrBP: number;
        joinKyr: number;
        tableStartKyrBP: number;
        tableEndKyrBP: number;
        stepKyr: 0.1;
        plateauStartKyr: number;
    }>;
    /** the degree-2 identity's factor, Δα per unit of δJ₂/J₂₀ */
    alphaPerDeltaJ2Rel: number;
}>;
/** the table's conventions — ONE home (the chain's solar term reads the domain from the channel) */
export const GIA_TABLE: Readonly<{
    stepKyr: 0.1;
    /** the regimes' join half-width (plan 26): ±50 kyr at a shared boundary, 100 kyr one-sided at a record's end */
    joinHalfKyr: 50;
    /** the melt's tail onto the Holocene plateau: the record is joined C¹ to the plateau's constant over this width before
     *  the plateau's start (two of the stack's 1-kyr grains; the stack runs linearly into 4.2 ka at ~1.9 m/kyr and stops dead,
     *  which stepped the elastic rate by 1.1 ms/cy of the day — a load slope cannot jump) */
    plateauJoinKyr: 2;
    /** the sea-level stack ↔ LR04 hand-over, kyr BP, and the overlap the m/‰ line is fitted on */
    stackToLr04Kyr: 800;
    overlapKyr: [number, number];
    /** the table reaches 180 kyr past the record's old end (the baseline's join, then the modes' relaxation) and 100 kyr past the forecast's */
    pastMarginKyr: 180;
    futureMarginKyr: 100;
    /** the solve's grid: the stack's span at the table's step */
    solveSpanKyr: 800;
    /** the stage ages the gate reads (the referees quote the stage, not the instant) */
    lastInterglacialKyr: 123;
    mean3MyrKyr: 3000;
    /** the slow mode's time is scanned on a log grid between these bounds (kyr), the root refined by bisection */
    tau2ScanKyr: [number, number];
}>;
/** C¹ smoothstep 0 → 1 over [0, 1]. @param {number} x @returns {number} */
export function smoothstep(x: number): number;
