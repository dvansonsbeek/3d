declare const SCENARIO: Readonly<{
    firstStationEarthRadii: 3.8;
    rocheLimitEarthRadii: 2.9;
    lawExponent: 5.5;
    windowSamplesShipped: 3;
    windowSamplesBand: number[];
    lockYearsAt6Re: 100;
    sources: "Farhat et al. 2022 (the history); Zahnle et al. 2015 (the law's form); Peale 1977 (the lock); Canup 2004 (the hand-off's scenario)";
}>;
/**
 * @param {object} deps
 * @param {{ earthRadiusMetres: number, moonRadiusMetres: number, gmEarthMoonM3S2: number, moonMassKg: number, earthMassKg?: number, moonEccentricityFactor?: number }} deps.constants  (earthMassKg accepted, unused: the chain's form carries the Moon's mass alone)
 * @param {{ moonDistanceMetresAtAge: (tMa: number) => number | null, lodSecondsAtDistanceMetres: (aMetres: number) => number | null }} deps.fns  the cited history's reader of date; the chain's day beyond the edge at a distance (earth/day-length-law, ONE home — the scenario computes no day of its own)
 */
export function createEarlyRecession({ constants: K, fns }: {
    constants: {
        earthRadiusMetres: number;
        moonRadiusMetres: number;
        gmEarthMoonM3S2: number;
        moonMassKg: number;
        earthMassKg?: number;
        moonEccentricityFactor?: number;
    };
    fns: {
        moonDistanceMetresAtAge: (tMa: number) => number | null;
        lodSecondsAtDistanceMetres: (aMetres: number) => number | null;
    };
}): {
    scenario: Readonly<{
        firstStationEarthRadii: 3.8;
        rocheLimitEarthRadii: 2.9;
        lawExponent: 5.5;
        windowSamplesShipped: 3;
        windowSamplesBand: number[];
        lockYearsAt6Re: 100;
        sources: "Farhat et al. 2022 (the history); Zahnle et al. 2015 (the law's form); Peale 1977 (the lock); Canup 2004 (the hand-off's scenario)";
    }>;
    edgeMa: number;
    lawFactor: (m: number) => number | null;
    yearsFromRoche: (aTargetRe: number, m?: number) => number | null;
    distanceReAtYears: (years: number, m?: number) => number | null;
    handover: () => {
        aOverEarthRadii: number;
        years: number | null;
        bandYears: (number | null)[];
        lawFactorShipped: number | null;
        lawFactorBand: (number | null)[];
    } | null;
    stateAt: (aOverEarthRadii: number) => {
        aOverEarthRadii: number;
        dayHours: number;
        monthHours: number;
        monthDays: number;
        moonDiameterDeg: number;
        lockYears: number;
    } | null;
};
export const SEC_PER_JULIAN_YR: number;
export { SCENARIO as EARLY_RECESSION_SCENARIO };
