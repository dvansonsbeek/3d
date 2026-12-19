export const FORECAST_ARTIFACT: Readonly<{
    source: {
        forcing: string;
        epica: string;
        cenco2pip: string;
        scenarios: string;
        committedMelt: string;
    };
    forcing: {
        t_yr_from_j2000: number[];
        e: number[];
        eps_deg: number[];
        e_sin_peri: number[];
        smx65_wm2: number[];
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
        scenarios: {
            co2RefPpm: number;
            gtCPerPpm: number;
            releaseYear: number;
            drawn: string;
            bandEdges: string[];
            airborneFraction: {
                source: string;
                pointsKyr: number[];
                byReleaseGtC: {
                    "300": {
                        fractionPct: number[];
                        meanLifetimeKyr: number;
                    };
                    "1000": {
                        fractionPct: number[];
                        meanLifetimeKyr: number;
                    };
                    "2000": {
                        fractionPct: number[];
                        meanLifetimeKyr: number;
                    };
                    "5000": {
                        fractionPct: number[];
                        meanLifetimeKyr: number;
                    };
                };
                tailEfoldKyr: number;
                betweenPoints: string;
            };
            scenarios: {
                id: string;
                label: string;
                releaseGtC: number;
            }[];
        };
    };
    committedMelt: {
        commitment: {
            source: string;
            horizonKyr: number;
            rows: {
                scenario: string;
                cumulativeGtC: number;
                antarcticM: number;
                greenlandM: number;
                stericM: number;
                glaciersM: number;
                gmslM: number;
            }[];
            interpolation: string;
            modelUncertainty: string;
        };
        timeCourse: {
            antarctic: {
                form: string;
                firstMillennium: {
                    cumulativeGtC: number;
                    metres: number;
                };
                basis: string;
            };
            greenlandAndGlaciers: {
                form: string;
                peakRateWindowKyr: number[];
                reading: string;
                basis: string;
            };
        };
        geometry: {
            greenlandLatDeg: number;
            antarcticLatDeg: number;
            basis: string;
        };
        load: {
            convention: string;
            glacialWeight: string;
        };
    };
}>;
export const FORECAST_ARTIFACT_HASH: "57aeb423ceeb08ec";
