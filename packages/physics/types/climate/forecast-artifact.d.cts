export const FORECAST_ARTIFACT: Readonly<{
    source: {
        forcing: string;
        epica: string;
        cenco2pip: string;
        scenarios: string;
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
}>;
export const FORECAST_ARTIFACT_HASH: "fb0235df88774f9a";
