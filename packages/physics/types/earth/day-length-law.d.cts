export type DayLengthLawConstants = {
    earthMassKg: number;
    /**
     * - the equatorial radius (the J₂ figure's)
     */
    earthRadiusM: number;
    moonMassKg: number;
    gmEarthMoonM3S2: number;
    gmEarthAloneM3S2: number;
    /**
     * - √(1−e²) of the lunar orbit
     */
    moonEccentricityFactor: number;
    /**
     * - the SI day, ω₀'s basis
     */
    lodJ2000Seconds: number;
    moonDistanceJ2000M: number;
    /**
     * - the observed J2000 sidereal month, n₀'s basis
     */
    moonSiderealMonthJ2000Seconds: number;
    /**
     * - n′'s basis
     */
    siderealYearJ2000Seconds: number;
    /**
     * - ε̄₀, the cited history's first sample
     */
    meanObliquityJ2000Deg: number;
    /**
     * - the J2000 moment factor C₀/(M R²)
     */
    alphaJ2000: number;
    /**
     * - k_2f (Daher 2021 Table 4: 0.93)
     */
    fluidLoveNumberK2f: number;
    /**
     * - s_f (Daher 2021 Table 4: 0.09)
     */
    sphericalDistortionSf: number;
    /**
     * - the SEED's constant: the scalar L_EM on the Kepler orbit
     */
    totalAngularMomentumKgM2S: number;
    /**
     * - the SEED's lock distance (layer0 derive-params)
     */
    scalarLockDistanceM: number;
    /**
     * - the cited histories' last age (the genesis edge)
     */
    historyEdgeMa: number;
};
export type DayLengthLawFns = {
    /**
     * - the cited distance history, null beyond its span
     */
    moonDistanceMetresAtAge: (tMa: number) => number | null;
    /**
     * - its analytic slope (metres per Ma, the sign of da/dt_Ma); absent → a central difference
     */
    moonDistanceSlopeMetresPerMaAtAge?: ((tMa: number) => number | null) | undefined;
    /**
     * - the GIA channel's moment factor of date
     */
    alphaAtAge: (tMa: number) => number;
    /**
     * - dα/dyear of date (analytic); absent → a central difference
     */
    alphaRateAtAge?: ((tMa: number) => number) | undefined;
    /**
     * - the cited mean obliquity ε̄(t)
     */
    meanObliquityDegAtAge: (tMa: number) => number | null;
    /**
     * - ⟨cos⟩ = cos θ_L cos i_L of date (a lazy read of the regime)
     */
    orbitTiltCosAtAge: (tMa: number) => number | null;
    /**
     * - the solar tide's z-transfer so far, L_z(t) − L_z,0 (negative into the future's loss, the past's gain); absent → 0 (conservation)
     */
    lZTransferKgm2SAtAge?: ((tMa: number) => number) | undefined;
    /**
     * - its FORWARD rate per year; absent → 0
     */
    lZTransferRateKgm2SPerYrAtAge?: ((tMa: number) => number) | undefined;
    /**
     * - the transfer held beyond the record domain (the genesis edge's constant); absent → 0
     */
    lZTransferDeepPastKgm2S?: number | undefined;
    /**
     * - the SEED's momentum of date (the scalar transfer); absent → the constant
     */
    lEmAtAgeKgm2S?: ((tMa: number) => number) | undefined;
};
export type DayLengthLaw = ReturnType<typeof createDayLengthLaw>;
/**
 * @typedef {Object} DayLengthLawConstants
 * @property {number} earthMassKg
 * @property {number} earthRadiusM - the equatorial radius (the J₂ figure's)
 * @property {number} moonMassKg
 * @property {number} gmEarthMoonM3S2
 * @property {number} gmEarthAloneM3S2
 * @property {number} moonEccentricityFactor - √(1−e²) of the lunar orbit
 * @property {number} lodJ2000Seconds - the SI day, ω₀'s basis
 * @property {number} moonDistanceJ2000M
 * @property {number} moonSiderealMonthJ2000Seconds - the observed J2000 sidereal month, n₀'s basis
 * @property {number} siderealYearJ2000Seconds - n′'s basis
 * @property {number} meanObliquityJ2000Deg - ε̄₀, the cited history's first sample
 * @property {number} alphaJ2000 - the J2000 moment factor C₀/(M R²)
 * @property {number} fluidLoveNumberK2f - k_2f (Daher 2021 Table 4: 0.93)
 * @property {number} sphericalDistortionSf - s_f (Daher 2021 Table 4: 0.09)
 * @property {number} totalAngularMomentumKgM2S - the SEED's constant: the scalar L_EM on the Kepler orbit
 * @property {number} scalarLockDistanceM - the SEED's lock distance (layer0 derive-params)
 * @property {number} historyEdgeMa - the cited histories' last age (the genesis edge)
 */
/**
 * @typedef {Object} DayLengthLawFns
 * @property {(tMa: number) => number|null} moonDistanceMetresAtAge - the cited distance history, null beyond its span
 * @property {(tMa: number) => number|null} [moonDistanceSlopeMetresPerMaAtAge] - its analytic slope (metres per Ma, the sign of da/dt_Ma); absent → a central difference
 * @property {(tMa: number) => number} alphaAtAge - the GIA channel's moment factor of date
 * @property {(tMa: number) => number} [alphaRateAtAge] - dα/dyear of date (analytic); absent → a central difference
 * @property {(tMa: number) => number|null} meanObliquityDegAtAge - the cited mean obliquity ε̄(t)
 * @property {(tMa: number) => number|null} orbitTiltCosAtAge - ⟨cos⟩ = cos θ_L cos i_L of date (a lazy read of the regime)
 * @property {(tMa: number) => number} [lZTransferKgm2SAtAge] - the solar tide's z-transfer so far, L_z(t) − L_z,0 (negative into the future's loss, the past's gain); absent → 0 (conservation)
 * @property {(tMa: number) => number} [lZTransferRateKgm2SPerYrAtAge] - its FORWARD rate per year; absent → 0
 * @property {number} [lZTransferDeepPastKgm2S] - the transfer held beyond the record domain (the genesis edge's constant); absent → 0
 * @property {(tMa: number) => number} [lEmAtAgeKgm2S] - the SEED's momentum of date (the scalar transfer); absent → the constant
 */
/**
 * @param {{ constants: DayLengthLawConstants, fns: DayLengthLawFns }} deps
 */
export function createDayLengthLaw({ constants: K, fns }: {
    constants: DayLengthLawConstants;
    fns: DayLengthLawFns;
}): Readonly<{
    reducedMassKg: number;
    orbitalAngularMomentumJ2000Kgm2S: number;
    sunPerturbationBetaPerM3: number;
    sunPerturbationSA0: number;
    spinMomentS: number;
    spinMomentSq0: number;
    spinMomentSW0: number;
    kappaS2: number;
    siderealSpinRateJ2000RadPerS: number;
    /** L_z,0 and ⟨cos⟩₀ — lazy (the regime's J2000 tilt). @returns {{ g0: number, lZ0: number }} */
    j2000: () => {
        g0: number;
        lZ0: number;
    };
    lockDistanceMetres: () => number;
    orbitalAngularMomentumKgm2S: (a: number) => number;
    orbitalAngularMomentumSlopePerMetre: (a: number) => number;
    momentOfInertiaKgm2: (alpha: number, omegaSidRadPerS: number) => number;
    spinRateFromY: (y: number) => number;
    lodSecondsFromState: ({ aMetres, lZKgm2S, cosEps, orbitTiltCos, alpha }: {
        aMetres: number;
        lZKgm2S: number;
        cosEps: number;
        orbitTiltCos: number;
        alpha: number;
    }) => number | null;
    stateAtAge: (tMa: number, alpha?: number) => {
        aMetres: number;
        lZKgm2S: number;
        epsRad: number;
        cosEps: number;
        orbitTiltCos: number;
        alpha: number;
    } | null;
    lodSecondsAtAge: (tMa: number) => number | null;
    lodSecondsAtAgeWithAlpha: (tMa: number, alpha: number) => number | null;
    spinRateRadPerSAtAge: (tMa: number) => number | null;
    momentOfInertiaAtAgeKgm2: (tMa: number) => number | null;
    lodSecondsBeyondEdgeAtDistance: (aMetres: number) => number | null;
    scalarSeedLodSecondsAtAge: (tMa: number) => number | null;
    momentOfInertiaOnSeedAtAgeKgm2: (tMa: number) => number;
    closureSpinDecelerationArcsecPerCy2: (r: {
        daMmPerYr: number;
        dePer1e12PerYr: number;
        diMuasPerYr: number;
        depsMuasPerYr: number;
    }) => number;
    lodRateMsPerCyFromArcsecPerCy2: (arcsecPerCy2: number) => number;
    spinRatePartialsAtAge: (tMa: number) => {
        lodSeconds: number;
        omegaSidRadPerS: number;
        recession: number;
        obliquity: number;
        orbitTilt: number;
        transfer: number;
        alpha: number;
        total: number;
    } | null;
}>;
/**
 * The moment of inertia's spin dependence (Daher et al. 2021 eqs. 16–17): the
 * factor on C(0), its derivative factor S_W = d(Cω)/dω / C = (1 + 3sq)/(1 + sq).
 * @param {{ omegaRadPerS: number, earthRadiusM: number, gmEarthAloneM3S2: number, fluidLoveNumberK2f: number, sphericalDistortionSf: number }} p
 * @returns {{ s: number, q: number, sq: number, sW: number }}
 */
export function spinMomentFactors({ omegaRadPerS, earthRadiusM, gmEarthAloneM3S2, fluidLoveNumberK2f, sphericalDistortionSf }: {
    omegaRadPerS: number;
    earthRadiusM: number;
    gmEarthAloneM3S2: number;
    fluidLoveNumberK2f: number;
    sphericalDistortionSf: number;
}): {
    s: number;
    q: number;
    sq: number;
    sW: number;
};
