/**
 * @param {{ moonDistanceKmAtAge: (tMa: number) => number|null, auKmAtAge: (tMa: number) => number|null,
 *           sunRadiusKm: number, moonRadiusKm: number, earthRadiusKm: number }} deps
 */
export function createEclipseHorizons(deps: {
    moonDistanceKmAtAge: (tMa: number) => number | null;
    auKmAtAge: (tMa: number) => number | null;
    sunRadiusKm: number;
    moonRadiusKm: number;
    earthRadiusKm: number;
}): {
    umbraAtSubLunarPointAtAge: (tMa: number, g: {
        moonFactor: number;
        sunFactor: number;
    }, sunRadiusKm?: number) => {
        umbraKm: number;
        moonDistanceKm: number;
        sunDistanceKm: number;
    } | null;
    solveHorizon: (g: {
        moonFactor: number;
        sunFactor: number;
    }, o: {
        oldestMa: number;
        futureMa: number;
        scanStepMa?: number;
        grainMa?: number;
        sunRadiusKm?: number;
    }) => {
        ageMa: number | null;
        crossings: number;
        moonDistanceKm?: number;
        sunDistanceKm?: number;
    };
};
/**
 * The binding over the published model: the chain's mean Moon distance and AU of date, the J2000 radii.
 * @param {{ deepTimeChain: { meanMoonDistanceAtAge: (tMa: number) => number|null, meanAuAtAge: (tMa: number) => number },
 *           constants: { bodyDiametersKm: { sun: number, moon: number, earth: number } } }} model
 */
export function eclipseHorizonsOfModel(model: {
    deepTimeChain: {
        meanMoonDistanceAtAge: (tMa: number) => number | null;
        meanAuAtAge: (tMa: number) => number;
    };
    constants: {
        bodyDiametersKm: {
            sun: number;
            moon: number;
            earth: number;
        };
    };
}): {
    umbraAtSubLunarPointAtAge: (tMa: number, g: {
        moonFactor: number;
        sunFactor: number;
    }, sunRadiusKm?: number) => {
        umbraKm: number;
        moonDistanceKm: number;
        sunDistanceKm: number;
    } | null;
    solveHorizon: (g: {
        moonFactor: number;
        sunFactor: number;
    }, o: {
        oldestMa: number;
        futureMa: number;
        scanStepMa?: number;
        grainMa?: number;
        sunRadiusKm?: number;
    }) => {
        ageMa: number | null;
        crossings: number;
        moonDistanceKm?: number;
        sunDistanceKm?: number;
    };
};
/** The mean geometry — the Moon at its mean distance of date, the Sun at the AU of date. */
export const MEAN_GEOMETRY: Readonly<{
    moonFactor: 1;
    sunFactor: 1;
}>;
