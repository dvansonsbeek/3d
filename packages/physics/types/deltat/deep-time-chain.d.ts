/**
 * The ΔT stack's switches. `resonator` gates the swing's δLOD terms; the
 * swing's ΔT term is gated by `resonatorDeltaT` when given (the Node twin
 * gates it on BOTH env vars, DT_CORRECTIONS and DT_RESONATOR), else by
 * `resonator`. The four cycles' δLOD terms follow their flags only when
 * `cycleLodFollowsFlags` is true (the browser's research toggles switch a
 * cycle's ΔT and δLOD together); the Node twin sums them unconditionally.
 * Their ΔT terms always follow their flags. Identical with every flag ON.
 * @typedef {{bond: boolean, hallstatt: boolean, jose5: boolean, jose4: boolean, resonator: boolean, resonatorDeltaT?: boolean, cycleLodFollowsFlags?: boolean}} DeltaTFlags
 */
/**
 * @param {{
 *   constants: any,
 *   fitted: any,
 *   deepModes: any,
 *   moonDistanceArtifact: any,
 *   ageAnchorYear?: number,
 *   flagsAt?: () => DeltaTFlags,
 *   planetAuRatios?: Record<string, number>,
 *   stellarDayRaProjection?: number,
 * }} deps — `constants` the generated DEFAULT_CONSTANTS, `fitted` the
 *   generated FITTED_COEFFICIENTS, `deepModes` the DEEP_MODES_ARTIFACT,
 *   `moonDistanceArtifact` the MOON_DISTANCE_ARTIFACT — the cited distance
 *   AND mean-obliquity columns, plan 12 option A / §8 (a) (injected so a
 *   counterfactual context can replace any of them); `ageAnchorYear` the
 *   scene epoch (default constants.timeReference.sceneEpochYear);
 *   `flagsAt` the ΔT stack's switches (default all ON); `planetAuRatios`
 *   the planets' J2000 semi-major axes in AU (for the per-planet family);
 *   `stellarDayRaProjection` cos ε₀-class factor for the projected stellar day
 *   (the J2000 constant; the chain multiplies the cited mean obliquity's
 *   cosine ratio of date onto it — plan 76 B5).
 */
export function createDeepTimeChain(deps: {
    constants: any;
    fitted: any;
    deepModes: any;
    moonDistanceArtifact: any;
    ageAnchorYear?: number;
    flagsAt?: () => DeltaTFlags;
    planetAuRatios?: Record<string, number>;
    stellarDayRaProjection?: number;
}): Readonly<{
    meanSolarYearDays: number;
    meanSiderealYearDays: any;
    meanSiderealYearSeconds: number;
    meanLengthOfDay: any;
    meanTropicalYearJ2000Seconds: number;
    siTropicalYearDays: number;
    axialPrecessionJ2000Years: number;
    axialPrecessionJ2000Days: number;
    G_CONSTANT: any;
    MASS_RATIO_EARTH_MOON: any;
    currentAUDistance: any;
    earthMoiFactorJ2000: any;
    moonDistanceKm: any;
    moonSiderealMonthInput: any;
    moonOrbitalShift: number;
    moonDistanceCorrected: number;
    GM_EARTH_MOON_SYSTEM: number;
    GM_EARTH_ALONE: number;
    GM_MOON_ALONE: number;
    GM_SUN_PLUS_EARTH: number;
    GM_SUN: number;
    M_SUN: number;
    moonApsidalJ2000Seconds: number;
    moonNodalJ2000Seconds: number;
    moonSiderealMonthJ2000Seconds: number;
    moonPeriods: {
        moonApsidalPrecessionDaysInertial: number;
        moonNodalPrecessionDaysInertial: number;
        moonApsidalJ2000Seconds: number;
        moonNodalJ2000Seconds: number;
        moonSiderealMonthJ2000Seconds: number;
        moonAnomalisticMonthDays: number;
        moonNodalMonthDays: number;
        moonSynodicMonthDays: number;
        moonTropicalMonthDays: number;
        moonFullMoonCycleEarthDays: number;
        moonFullMoonCycleICRFDays: number;
        moonApsidalMeetsNodalDays: number;
        moonLunarLevelingCycleDays: number;
        moonDraconicYearICRFDays: number;
        moonDraconicYearEarthDays: number;
    };
    certifiedAxialPrecessionJ2000Years: () => number;
    precessionRateJ2000ArcsecPerYr: () => number;
    EPOCH_PARAMS: import("../layer0/index.js").EpochParams;
    ageAnchorYear: number;
    alphaGia: Readonly<{
        alphaAt: (year: number) => number;
        j2RatioAt: (year: number) => number;
        alphaRateAt: (year: number) => number;
        j2RatioRateAt: (year: number) => number;
        loadMetresAt: (year: number) => number;
        forecastPermilAt: (year: number) => number;
        forecastLoadMetresRelJ2000At: (year: number) => number;
        forecastInceptionKyrAhead: number | null;
        forecastMeltMetresAt: (year: number) => number;
        forecastMeltGlacialMetresAt: (year: number) => number;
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
        forecastMeltWeightAt: (year: number) => number;
        forecastRegimeAt: (year: number) => string;
        forecastScenarioId: string;
        scenarioIds: string[];
        bandEdgeScenarioIds: string[];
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
        budget: Readonly<{
            giaOnlyJ2RateJ2000PerYr: number;
            j2RateJ2000PerYr: number;
            elasticJ2RateJ2000PerYr: number;
        }>;
        readings: Readonly<{
            lastInterglacialRel: number;
            last800KyrMinRel: number;
            last800KyrMaxRel: number;
            mean3MyrRel: number;
        }>;
        domain: Readonly<{
            recordEndKyrBP: number;
            forecastEndKyrBP: number;
            joinKyr: number;
            tableStartKyrBP: number;
            tableEndKyrBP: number;
            stepKyr: 0.1;
            plateauStartKyr: number;
        }>;
        alphaPerDeltaJ2Rel: number;
    }>;
    earthMoiFactorAtAge: (tMa: number) => number;
    earthMoiFactorRateAtAge: (tMa: number) => number;
    withLatticeAlpha: (build: () => void) => void;
    withShippedAlpha: (build: () => void) => void;
    j2RatioAtYear: (year: number) => number;
    iEarthAtAge: (tMa: number) => number;
    solarTorque: Readonly<{
        /** the solar fraction of the total braking torque at J2000 — DERIVED from the cited deceleration against the lunar torque */
        shareOfBrakingTorque: number;
        /** the cited solar deceleration of the spin, ″/cy² (S2 + P1 + the Sun's part of K1 and K2) */
        spinDecelerationArcsecPerCy2: any;
        tideRaisingRatio: number;
        kSolarFraction: number;
        lunarTorqueJ2000KgM2PerS2: number;
        torqueKgM2PerS2: number;
        /** the deep past's constant: the momentum beyond the record domain, the transfer held (the genesis edge's budget) */
        lEmDeepPastKgm2S: number;
        /** the Earth–Moon angular momentum of date, kg m²/s. @param {number} tMa */
        lEmAtAgeKgm2S: (tMa: number) => number;
        /** its rate in FORWARD time, kg m²/s per year (negative: the system loses spin to the orbit). @param {number} tMa */
        lEmRateKgm2SPerYrAtAge: (tMa: number) => number;
        /** the VERTICAL loss rate the day-length law conserves against, kg m²/s² (positive) — the cited solar rows' dω/dt and dε/dt */
        torqueZKgM2PerS2: number;
        /** the vertical momentum's transfer so far relative to J2000, kg m²/s: positive into the past (not yet lost), negative ahead. @param {number} tMa */
        lZTransferKgm2SAtAge: (tMa: number) => number;
        /** its FORWARD rate, kg m²/s per year (negative). @param {number} tMa */
        lZTransferRateKgm2SPerYrAtAge: (tMa: number) => number;
        /** the transfer held beyond the record domain — the genesis edge's constant */
        lZTransferDeepPastKgm2S: number;
        weightAtAgeYr: (ageYr: number) => number;
        effectiveYrAtAgeYr: (ageYr: number) => number;
    }>;
    dayLengthLaw: Readonly<{
        reducedMassKg: number;
        orbitalAngularMomentumJ2000Kgm2S: number;
        sunPerturbationBetaPerM3: number;
        sunPerturbationSA0: number;
        spinMomentS: number;
        spinMomentSq0: number;
        spinMomentSW0: number;
        kappaS2: number;
        siderealSpinRateJ2000RadPerS: number;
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
    dayLengthLawFirstIterate: Readonly<{
        reducedMassKg: number;
        orbitalAngularMomentumJ2000Kgm2S: number;
        sunPerturbationBetaPerM3: number;
        sunPerturbationSA0: number;
        spinMomentS: number;
        spinMomentSq0: number;
        spinMomentSW0: number;
        kappaS2: number;
        siderealSpinRateJ2000RadPerS: number;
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
    laplaceRegimeOnDay: (lodFn: (tMa: number) => number | null, iEarthFn: (tMa: number) => number) => {
        spinRatioAtAge: (tMa: number) => number | null;
        earthJ2AtAge: (tMa: number) => number | null;
        laplaceRadiusMetresAtAge: (tMa: number) => number | null;
        freeInclinationDegAtAge: (tMa: number, kappa?: number) => number | null;
        freeInclinationBandDegAtAge: (tMa: number) => number | null;
        coupledStateAtAge: (tMa: number) => CoupledState | null;
        regimeFactorAtAge: (tMa: number) => number | null;
        regimeFactorDirectAtAge: (tMa: number) => number | null;
        laplaceTiltFromEclipticDegAtAge: (tMa: number) => number | null;
        laplaceTiltFromEquatorDegAtAge: (tMa: number) => number | null;
        testParticleTiltFromEquatorDegAtAge: (tMa: number) => number | null;
        rigidLockRateRadPerYrAtAge: (tMa: number) => number | null;
        nodeEigenRateRadPerYrAtAge: (tMa: number) => number | null;
        nodePeriodSecondsAtAge: (tMa: number) => number | null;
        perigeeRateRadPerYrAtAge: (tMa: number) => number | null;
        perigeePeriodSecondsAtAge: (tMa: number) => number | null;
        nodePeriodDirectSecondsAtAge: (tMa: number) => number | null;
        perigeePeriodDirectSecondsAtAge: (tMa: number) => number | null;
        FREE_INCLINATION_EXPONENT_SHIPPED: number;
        FREE_INCLINATION_EXPONENT_BAND: number;
        TABLE_STEP_MA: number;
    };
    laplaceRegimeSeed: {
        spinRatioAtAge: (tMa: number) => number | null;
        earthJ2AtAge: (tMa: number) => number | null;
        laplaceRadiusMetresAtAge: (tMa: number) => number | null;
        freeInclinationDegAtAge: (tMa: number, kappa?: number) => number | null;
        freeInclinationBandDegAtAge: (tMa: number) => number | null;
        coupledStateAtAge: (tMa: number) => CoupledState | null;
        regimeFactorAtAge: (tMa: number) => number | null;
        regimeFactorDirectAtAge: (tMa: number) => number | null;
        laplaceTiltFromEclipticDegAtAge: (tMa: number) => number | null;
        laplaceTiltFromEquatorDegAtAge: (tMa: number) => number | null;
        testParticleTiltFromEquatorDegAtAge: (tMa: number) => number | null;
        rigidLockRateRadPerYrAtAge: (tMa: number) => number | null;
        nodeEigenRateRadPerYrAtAge: (tMa: number) => number | null;
        nodePeriodSecondsAtAge: (tMa: number) => number | null;
        perigeeRateRadPerYrAtAge: (tMa: number) => number | null;
        perigeePeriodSecondsAtAge: (tMa: number) => number | null;
        nodePeriodDirectSecondsAtAge: (tMa: number) => number | null;
        perigeePeriodDirectSecondsAtAge: (tMa: number) => number | null;
        FREE_INCLINATION_EXPONENT_SHIPPED: number;
        FREE_INCLINATION_EXPONENT_BAND: number;
        TABLE_STEP_MA: number;
    };
    recession: {
        distanceMetresAtAge: (tMa: number) => number | null;
        slopeMetresPerMaAtAge: (tMa: number) => number | null;
        ratioAtAge: (tMa: number) => number | null;
        spanMa: number;
    };
    meanObliquity: {
        meanObliquityDegAtAge: (tMa: number) => number | null;
        cosRatioAtAge: (tMa: number) => number | null;
        meanObliquityJ2000Deg: number;
        spanMa: number;
    };
    dtCycles: {
        taperAt: (year: number) => number;
        taperDerivativeAt: (year: number) => number;
        cycleDeltaTSecondsAt: (cycleKey: string, year: number) => number;
        cycleLodSecondsAt: (cycleKey: string, year: number) => number;
        swingDeltaTSecondsAt: (year: number) => number;
        swingLodSecondsAt: (year: number) => number;
        swingLodRateAt: (year: number) => number;
    };
    s3ArcsecPerYr: number;
    deepLod: {
        lodSecondsAtAge: (t_Ma: number) => number | null;
        lodSecondsAtAgeWithAlpha: (t_Ma: number, alpha: number) => number | null;
        lodHoursAtAge: (t_Ma: number) => number | null;
        lunisolarPrecessionRateArcsecPerYrAtAge: (t_Ma: number) => number | null;
        lunisolarPrecessionPeriodYearsAtAge: (t_Ma: number) => number | null;
        lunisolarTorqueRateArcsecPerYrAtAge: (t_Ma: number) => number | null;
        lunisolarTorquePeriodYearsAtAge: (t_Ma: number) => number | null;
        precessionObliquityFactorAtAge: (t_Ma: number) => number | null;
        lunarTorqueFactorAtAge: (tMa: number) => (number | null);
        precessionTorqueTermAtAge: (tMa: number) => (number | null);
        siderealYearSecondsAtAge: (t_Ma: number) => number;
        tropicalYearSecondsAtAge: (t_Ma: number) => number;
        tropicalYearDaysAtAge: (t_Ma: number) => number | null;
        tropicalYearSecondsFromLod: (t_Ma: number, LOD_s: number | null) => number;
        eclipticLodCorrectionSecondsAtAge: (t_Ma: number) => number | null;
        solarDaySecondsAtAge: (t_Ma: number) => number | null;
        yearInDaysAtAge: (t_Ma: number) => number | null;
        deltaTRawSecondsAtAge: (t_Ma: number) => number;
        lodSecondsWithCorrectionsAtAge: (t_Ma: number) => number | null;
        dLodDtDecompositionAtAge: (t_Ma: number) => {
            tidal: number | null;
            solar: number | null;
            gia: number | null;
            stack: number | null;
            resonator: number | null;
            net_L2: number | null;
            net_L3: number | null;
            net_L4: number | null;
        };
    };
    l0: import("../layer0/index.js").EpochPrimitives;
    deepEcc: {
        eccAt: (tYr: number) => number;
        eccRateAt: (tYr: number) => number;
        modulation: (tMa: number, s: number) => number;
        channelIntegral: (T: number, s: number) => number;
        eFactorAt: (tYr: number) => number;
        e0: number;
        g0: number;
        seatPrefixes: (bank: {
            exponents?: {
                s: number;
                edge: {
                    fwd: number;
                    bwd: number;
                };
                fwd: number[];
                bwd: number[];
            }[];
        } | null | undefined) => void;
        recordPrefixes: (limitCy: number | {
            past: number;
            future: number;
        }, exponents: number[]) => {
            windowCenturies: number;
            segmentCenturies: number;
            exponents: {
                s: number;
                edge: {
                    fwd: number;
                    bwd: number;
                };
                fwd: number[];
                bwd: number[];
            }[];
        };
        seatStatus: (exponents: number[]) => {
            s: number;
            fwd: {
                banked: number;
                edge: number;
                bankEdge: number | null;
            };
            bwd: {
                banked: number;
                edge: number;
                bankEdge: number | null;
            };
        }[];
    };
    eCompModulation: (tMa: number, s: number) => number;
    moonChain: {
        distanceMetresAtAge: (tMa: number) => number | null;
        distanceKmAtAge: (tMa: number) => number | null;
        solarDeltaAKmAtAge: (tMa: number, aApparentKm: number) => number | null;
        distanceCorrectedKmAtAge: (tMa: number) => number | null;
        siderealMonthSecondsAtAge: (tMa: number) => number | null;
        synodicMonthSecondsAtAge: (tMa: number) => number | null;
        tropicalMonthSecondsAtAge: (tMa: number) => number | null;
        perigeePrecessionSecondsAtAge: (tMa: number) => number | null;
        nodePrecessionSecondsAtAge: (tMa: number) => number | null;
        perigeePrecessionSolarSecondsAtAge: (tMa: number) => number | null;
        nodePrecessionSolarSecondsAtAge: (tMa: number) => number | null;
        anomalisticMonthSecondsAtAge: (tMa: number) => number | null;
        nodalMonthSecondsAtAge: (tMa: number) => number | null;
        apsidalMeetsNodalSecondsAtAge: (tMa: number) => number | null;
        lunarLevelingSecondsAtAge: (tMa: number) => number | null;
    };
    moonEccSensitivities: Readonly<{
        perigeeEffective: number;
        nodeEffective: number;
        perigeePhysical: number;
        nodePhysical: number;
        kappaPerCy: number;
        frameT2DegPerCy2: number;
        generalPrecessionDegPerCy: number;
        perigeeRateOfDateDegPerCy: number;
        nodeRateOfDateDegPerCy: number;
        perigeeRateIcrfDegPerCy: number;
        nodeRateIcrfDegPerCy: number;
    }>;
    laplaceRegime: {
        spinRatioAtAge: (tMa: number) => number | null;
        earthJ2AtAge: (tMa: number) => number | null;
        laplaceRadiusMetresAtAge: (tMa: number) => number | null;
        freeInclinationDegAtAge: (tMa: number, kappa?: number) => number | null;
        freeInclinationBandDegAtAge: (tMa: number) => number | null;
        coupledStateAtAge: (tMa: number) => CoupledState | null;
        regimeFactorAtAge: (tMa: number) => number | null;
        regimeFactorDirectAtAge: (tMa: number) => number | null;
        laplaceTiltFromEclipticDegAtAge: (tMa: number) => number | null;
        laplaceTiltFromEquatorDegAtAge: (tMa: number) => number | null;
        testParticleTiltFromEquatorDegAtAge: (tMa: number) => number | null;
        rigidLockRateRadPerYrAtAge: (tMa: number) => number | null;
        nodeEigenRateRadPerYrAtAge: (tMa: number) => number | null;
        nodePeriodSecondsAtAge: (tMa: number) => number | null;
        perigeeRateRadPerYrAtAge: (tMa: number) => number | null;
        perigeePeriodSecondsAtAge: (tMa: number) => number | null;
        nodePeriodDirectSecondsAtAge: (tMa: number) => number | null;
        perigeePeriodDirectSecondsAtAge: (tMa: number) => number | null;
        FREE_INCLINATION_EXPONENT_SHIPPED: number;
        FREE_INCLINATION_EXPONENT_BAND: number;
        TABLE_STEP_MA: number;
    };
    meanMoonDistanceMetresAtAge: (tMa: number) => number | null;
    meanMoonDistanceAtAge: (tMa: number) => number | null;
    meanLodSecondsAtAge: (tMa: number) => number | null;
    meanLodHoursAtAge: (t_Ma: number) => number | null;
    meanLunisolarPrecessionRateArcsecPerYrAtAge: (t_Ma: number) => number | null;
    meanLunisolarPrecessionPeriodYearsAtAge: (tMa: number) => number | null;
    meanLunisolarTorqueRateArcsecPerYrAtAge: (t_Ma: number) => number | null;
    meanLunisolarTorquePeriodYearsAtAge: (t_Ma: number) => number | null;
    precessionObliquityFactorAtAge: (t_Ma: number) => number | null;
    meanObliquityCitedDegAtAge: (tMa: number) => number | null;
    meanLunarRegimeFactorAtAge: (tMa: number) => number | null;
    meanLunarRegimeFactorDirectAtAge: (tMa: number) => number | null;
    meanLunarNodePrecessionDirectAtAge: (tMa: number) => number | null;
    meanLunarPerigeePrecessionDirectAtAge: (tMa: number) => number | null;
    meanLaplaceTiltFromEclipticDegAtAge: (tMa: number) => number | null;
    meanLaplaceTiltFromEquatorDegAtAge: (tMa: number) => number | null;
    meanLaplaceRadiusMetresAtAge: (tMa: number) => number | null;
    meanLunarFreeInclinationDegAtAge: (tMa: number, kappa?: number) => number | null;
    meanLunarFreeInclinationBandDegAtAge: (tMa: number) => number | null;
    meanLunarNodeSolarPrecessionAtAge: (tMa: number) => number | null;
    meanLunarPerigeeSolarPrecessionAtAge: (tMa: number) => number | null;
    meanAuAtAge: (tMa: number) => number;
    meanSiderealYearSecondsAtAge: (tMa: number) => number;
    meanTropicalYearSecondsAtAge: (t_Ma: number) => number;
    meanTropicalYearDaysAtAge: (t_Ma: number) => number | null;
    meanYearInDaysAtAge: (t_Ma: number) => number | null;
    meanSolarDaySecondsAtAge: (t_Ma: number) => number | null;
    meanDeltaTSecondsAtAge: (tMa: number) => number;
    meanDeltaTSecondsAtAges: (tMaRaw: number, tMaCorrections: number) => number;
    bondCycleDeltaTCorrection: (year: number) => number;
    hallstattCycleDeltaTCorrection: (year: number) => number;
    jose5CycleDeltaTCorrection: (year: number) => number;
    jose4CycleDeltaTCorrection: (year: number) => number;
    bondCycleLodCorrection: (year: number) => number;
    hallstattCycleLodCorrection: (year: number) => number;
    jose5CycleLodCorrection: (year: number) => number;
    jose4CycleLodCorrection: (year: number) => number;
    dtCycleLodCorrectionSum: (year: number) => number;
    resonatorSwingDeltaTCorrection: (year: number) => number;
    resonatorSwingLodCorrection: (year: number) => number;
    resonatorSwingLodRate: (year: number) => number;
    meanLodSecondsWithCorrectionsAtAge: (t_Ma: number) => number | null;
    dLodDtDecompositionAtAge: (t_Ma: number) => {
        tidal: number | null;
        solar: number | null;
        gia: number | null;
        stack: number | null;
        resonator: number | null;
        net_L2: number | null;
        net_L3: number | null;
        net_L4: number | null;
    };
    h5Correction: (year: number) => number;
    computeLodKinematicSecondsAtEpoch: (year: number) => number;
    computeLodRealSecondsAtEpoch: (year: number) => number;
    meanSolarDeltaAAtAge: (tMa: number, aApparentKm: number) => number | null;
    meanMoonDistanceCorrectedAtAge: (tMa: number) => number | null;
    meanMoonSiderealMonthAtAge: (tMa: number) => number | null;
    meanSynodicMonthAtAge: (tMa: number) => number | null;
    meanTropicalMonthAtAge: (tMa: number) => number | null;
    meanLunarPerigeePrecessionAtAge: (tMa: number) => number | null;
    meanLunarNodePrecessionAtAge: (tMa: number) => number | null;
    meanAnomalisticMonthAtAge: (tMa: number) => number | null;
    meanNodalMonthAtAge: (tMa: number) => number | null;
    meanApsidalMeetsNodalAtAge: (tMa: number) => number | null;
    meanLunarLevelingCycleAtAge: (tMa: number) => number | null;
    meanStellarDayAtAge: (tMa: number) => number | null;
    meanSiderealDayAtAge: (tMa: number) => number | null;
    meanPlanetSemiMajorAxisAtAge: (planetName: string, tMa: number) => number | null;
    /** A planet's orbital period of date: its J2000 period on the solar-mass law, T(t) = T₀·(1 − f·t)² — Kepler's third law under the Sun's mass of date. @param {number} tMa @param {number} periodJ2000Seconds @returns {number} */
    meanPlanetOrbitalPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
    /** The Earth–planet synodic period of date: the planet's Driver-2 period and the sidereal year of date composed as 1/|1/T_planet − 1/T_Earth|. @param {number} tMa @param {number} periodJ2000Seconds @returns {number} */
    meanEarthPlanetSynodicPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
}>;
/**
 * The ΔT stack's switches. `resonator` gates the swing's δLOD terms; the
 * swing's ΔT term is gated by `resonatorDeltaT` when given (the Node twin
 * gates it on BOTH env vars, DT_CORRECTIONS and DT_RESONATOR), else by
 * `resonator`. The four cycles' δLOD terms follow their flags only when
 * `cycleLodFollowsFlags` is true (the browser's research toggles switch a
 * cycle's ΔT and δLOD together); the Node twin sums them unconditionally.
 * Their ΔT terms always follow their flags. Identical with every flag ON.
 */
export type DeltaTFlags = {
    bond: boolean;
    hallstatt: boolean;
    jose5: boolean;
    jose4: boolean;
    resonator: boolean;
    resonatorDeltaT?: boolean;
    cycleLodFollowsFlags?: boolean;
};
