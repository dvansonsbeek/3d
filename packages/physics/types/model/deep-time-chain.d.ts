/** @param {import('./derived-constants.js').Ctx} ctx @returns the bindings the later slices read */
export function assembleDeepTimeChain(ctx: import("./derived-constants.js").Ctx): {
    EPOCH_PARAMS: import("../layer0/index.js").EpochParams;
    alphaGia: Readonly<{
        alphaAt: (year: number) => number;
        j2RatioAt: (year: number) => number;
        alphaRateAt: (year: number) => number;
        j2RatioRateAt: (year: number) => number;
        loadMetresAt: (year: number) => number;
        forecastPermilAt: (year: number) => number;
        forecastLoadMetresRelJ2000At: (year: number) => number;
        forecastInceptionKyrAhead: number | null;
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
    chain: Readonly<{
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
            shareOfBrakingTorque: any;
            lunarTorqueJ2000KgM2PerS2: number;
            torqueKgM2PerS2: number;
            lEmDeepPastKgm2S: number;
            lEmAtAgeKgm2S: (tMa: number) => number;
            lEmRateKgm2SPerYrAtAge: (tMa: number) => number;
            weightAtAgeYr: (ageYr: number) => number;
            effectiveYrAtAgeYr: (ageYr: number) => number;
        }>;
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
        meanStellarDayProjectedAtAge: (tMa: number) => number | null;
        meanSiderealDayAtAge: (tMa: number) => number | null;
        meanPlanetSemiMajorAxisAtAge: (planetName: string, tMa: number) => number | null;
        meanPlanetOrbitalPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
        meanEarthPlanetSynodicPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
    }>;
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
    dtCycleLodCorrectionSum: (year: number) => number;
    dtCycles: {
        taperAt: (year: number) => number;
        taperDerivativeAt: (year: number) => number;
        cycleDeltaTSecondsAt: (cycleKey: string, year: number) => number;
        cycleLodSecondsAt: (cycleKey: string, year: number) => number;
        swingDeltaTSecondsAt: (year: number) => number;
        swingLodSecondsAt: (year: number) => number;
        swingLodRateAt: (year: number) => number;
    };
    earthMoiFactorAtAge: (tMa: number) => number;
    evalClimateL1: (year: number) => number;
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
    moonDistanceKmAtYearOrNaN: (year: number) => number;
    moonDistanceMetresAtAge: (tMa: number) => number | null;
    s3ArcsecPerYr: number;
    spinAxisInertialRateMeanArcsecPerYr: (yearFrom: number, yearTo: number, stepYears?: number, opts?: {
        ellipticity?: boolean;
    }) => number;
    yearToTMa: (year: number) => number;
};
export type Ctx = import("./derived-constants.js").Ctx & ReturnType<typeof assembleDeepTimeChain>;
