/**
 * Assemble the model surfaces from a resolved constants context + fitted
 * coefficients. Internal: `createModel` in index.js composes this with the
 * §2d context validation and counterfactual hashing — call that, not this.
 *
 * @param {Readonly<Record<string, any>>} C  the frozen constants context
 * @param {Readonly<Record<string, any>>} F  the fitted coefficients
 * @param {import('./model/context.js').Laws} [laws]  research overrides for Earth's orbit laws
 *   (model/context.js); default {} = the shipped laws, bit-identical to before this parameter existed
 * @param {any} [secularSeriesArtifact]  the governed N-body secular series (the API/Node path; the
 *   npm package alone has no 8 MB series)
 * @param {import('./model/context.js').Options} [options]  `giaEllipticityOfDate: false` = the orbital
 *   forcing alone (model/context.js); default true = the shipped physics, bit-identical to before
 * @returns the assembled surfaces (epoch, earth, lengths, cardinal, moon, …) — type inferred so ReturnType stays precise
 */
export function assembleModel(C: Readonly<Record<string, any>>, F: Readonly<Record<string, any>>, laws?: import("./model/context.js").Laws, secularSeriesArtifact?: any, options?: import("./model/context.js").Options): Readonly<{
    time: Readonly<{
        yearFromJD: (jd: number) => number;
        jdFromYear: (year: number) => number;
        siTropicalYearDays: number;
        engineYearFromJDUT: (jdUT: number) => number;
        sceneJdTTFromJDUT: (jdUT: number) => number;
        sceneYearFromJDUT: (jdUT: number) => number;
        positionYearToJDUT: (year: number) => (number | null);
        jdUTToPositionYear: (jdUT: number) => (number | null);
        positionYearToJDTT: (year: number) => (number | null);
        jdTTToPositionYear: (jd: number) => (number | null);
        yearToJDUT: (year: number) => (number | null);
        jdUTToYear: (jdUT: number) => (number | null);
        yearToJDTT: (year: number) => (number | null);
        jdTTToYear: (jd: number) => (number | null);
        navigableYearRange: () => {
            yearMin: number;
            yearMax: number;
        };
    }>;
    massChain: Readonly<{
        moonDistanceKm: any;
        moonSiderealMonthDays: any;
        siderealYearDays: any;
        dayLengthSeconds: any;
        massRatioEarthMoon: any;
        lunarSmallParameter: number;
        moonMassFraction: number;
        solarTidalShiftKm: number;
        moonDistanceCorrectedKm: number;
        gmEarthMoonSystemKm3S2: number;
        gmEarthKm3S2: number;
        gmMoonKm3S2: number;
        gmSunPlusEarthKm3S2: number;
        gmSunKm3S2: number;
        sunMassKg: number;
        earthMassKg: number;
        gravitationalConstantKm3KgS2: any;
    }>;
    sun: Readonly<{
        meanLongitudeDegAt: ((year: number) => number) & {
            recordSunCumulativeBank: (limitYears: number | {
                past: number;
                future: number;
            }) => {
                fwd: number[];
                bwd: number[];
            };
            sunSeatStatus: () => {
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
            };
        };
        perihelionLongitudeDegAt: (year: number) => number;
    }>;
    epoch: Readonly<{
        yearToTMa: (year: number) => number;
        lodSecondsAtYear: (year: number) => number | null;
        lodRealSecondsAtYear: (year: number) => number;
        alphaAtYear: (year: number) => number;
        moonDistanceKmAtYear: (year: number) => number;
        siderealYearSecondsAtYear: (year: number) => number;
        deltaTSecondsAtYear: (year: number) => number;
        axialPrecessionYearsAtYear: (year: number) => number;
        tropicalYearSecondsAtYear: (year: number) => number;
    }>;
    deepTimeChain: Readonly<{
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
        EPOCH_PARAMS: import("./layer0/index.js").EpochParams;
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
            shareOfBrakingTorque: number;
            spinDecelerationArcsecPerCy2: any;
            tideRaisingRatio: number;
            kSolarFraction: number;
            lunarTorqueJ2000KgM2PerS2: number;
            torqueKgM2PerS2: number;
            lEmDeepPastKgm2S: number;
            lEmAtAgeKgm2S: (tMa: number) => number;
            lEmRateKgm2SPerYrAtAge: (tMa: number) => number;
            torqueZKgM2PerS2: number;
            lZTransferKgm2SAtAge: (tMa: number) => number;
            lZTransferRateKgm2SPerYrAtAge: (tMa: number) => number;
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
        l0: import("./layer0/index.js").EpochPrimitives;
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
        meanPlanetOrbitalPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
        meanEarthPlanetSynodicPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
    }>;
    lunisolar: Readonly<{
        meanPeriodYearsAtYear: (year: number) => number;
        meanRateArcsecPerYrAtYear: (year: number) => number;
        torqueRateArcsecPerYrAtYear: (year: number) => number;
        torquePeriodYearsAtYear: (year: number) => number;
        precessionObliquityFactorAtYear: (year: number) => number;
        meanObliquityCitedDegAtYear: (year: number) => number;
        ofDatePeriodYearsAtYear: (year: number) => number;
        solarShareJ2000: number;
        solarTorqueFactorOfDateAtYear: (year: number) => number;
        ellipticityRatioOfDateAtYear: (year: number) => number;
        lunarTorqueFactorAtYear: (year: number) => number;
        torqueTermAtYear: (year: number) => number;
        torqueConstantJ2000ArcsecPerYr: number;
        nodalModeS3ArcsecPerYr: number;
        nodalPeriodYears: number;
        spinAxisInertialRateArcsecPerYrAtYear: (year: number) => number;
        obliquityBeatYearsAtYear: (year: number) => number;
        spinAxisInertialRateMeanArcsecPerYr: (yearFrom: number, yearTo: number, stepYears?: number, opts?: {
            ellipticity?: boolean;
        }) => number;
        obliquityPeriodRealizedYears: (yearFrom: number, yearTo: number) => number;
        apsidalPeriodYearsAtYear: (year: number) => number | null;
        apsidalPerPrecessionAtYear: (year: number) => number | null;
        periOfDatePeriodYearsAtYear: (year: number) => number | null;
        periOfDatePerPrecessionAtYear: (year: number) => number | null;
        publishedWindowYears: 2000000;
        spinAxisInertialPeriodYearsJ2000: number;
        spinAxisInertialRateArcsecPerYrJ2000: number;
    }>;
    earth: Readonly<{
        perihelionLongitudeDeg: (year: number) => number;
        oneSourceSampleAt: (yearIn: number) => any;
        obliquityDeg: (year: number) => number;
        obliquityHybridDomainYears: [number, number] | null;
        obliquityBandAt: (year: number) => {
            minDeg: number;
            maxDeg: number;
            periodYears: number;
        };
        sceneObliquityDeg: (year: number) => number;
        sceneObliquityBandAt: (year: number) => {
            centreDeg: number;
            minDeg: number;
            maxDeg: number;
            hybridMeanDeg: number;
        };
        hybridBeatBandAt: (year: number) => {
            meanDeg: number;
            minDeg: number;
            maxDeg: number;
        };
        hybridBeatNodeAt: (k: number) => {
            meanDeg: number;
            minDeg: number;
            maxDeg: number;
        };
        hybridBeatNodeRange: [number, number] | null;
        meanObliquityCitedDeg: (year: number) => number;
        eccentricity: (year: number) => number;
        inclinationDeg: (year: number) => number;
        ascendingNodeDeg: (year: number) => number;
    }>;
    lengths: Readonly<{
        tropicalYearDays: (year: number) => number;
        siderealYearDays: (year: number) => number;
        anomalisticYearDays: (year: number) => number;
        dayLengthSeconds: (year: number) => number;
        lodRealSeconds: (year: number) => number;
        siderealDaySeconds: (year: number) => number;
        stellarDaySeconds: (year: number) => number;
    }>;
    cardinal: Readonly<{
        jd: (year: number, type: string) => number;
        jdNearUT: (jdUT: number, type: string) => number;
        solveDetailNearUT: (jdUT: number, type: string, opts?: {
            grainScale?: number;
        }) => {
            jdUT: number;
            iterations: number;
            grainWidthDays: number;
            grainStepDeg: number;
            residualDeg: number;
        };
        grainAtUT: (jdUT: number) => {
            widthDays: number;
            stepDeg: number;
        };
        raDeg: (year: number, type: string) => number;
        yearLengthDays: (year: number, type: string) => number;
    }>;
    cardinalStructure: Readonly<{
        yearLengthSeconds: (year: number, type: "VE" | "SS" | "AE" | "WS") => number;
        eocOffsetSeconds: (year: number, type: "VE" | "SS" | "AE" | "WS") => number;
        spreadSeconds: (year: number) => {
            VE: number;
            SS: number;
            AE: number;
            WS: number;
            meanSeconds: number;
        };
        anomalisticYearSeconds: (year: number) => number;
    }>;
    yearLengths: Readonly<{
        tropicalYearSecondsAtYear: (year: number) => number;
        siderealYearSecondsAtYear: (year: number) => number;
        anomalisticYearSecondsAtYear: (year: number) => number;
        axialPrecessionYearsAtYear: (y: number) => number;
        perihelionPrecessionYearsAtYear: (y: number) => number;
        inclinationPrecessionYearsAtYear: (y: number) => number;
        generalPrecessionArcsecPerJulianYr: (y: number) => number;
        apsidalRateFixedArcsecPerJulianYr: (y: number) => number;
        cardinal: Readonly<{
            yearLengthSeconds: (y: number, type: "VE" | "SS" | "AE" | "WS") => number;
            eocOffsetSeconds: (y: number, type: "VE" | "SS" | "AE" | "WS") => number;
            spreadSeconds: (y: number) => {
                VE: number;
                SS: number;
                AE: number;
                WS: number;
                meanSeconds: number;
            };
        }>;
        planetaryRelAtYear: (year: number) => number;
    }>;
    moon: Readonly<{
        distanceKmAtYear: (year: number) => number;
        distanceCorrectedKmAtYear: (year: number) => number;
        siderealMonthDaysAtYear: (year: number) => number;
        synodicMonthDays: number;
        axialTiltAtYear: (year: number) => {
            obliquityToOrbitDeg: number;
            obliquityToLaplacePoleDeg: number;
            state: number;
            moonDistanceRE: number;
            band: {
                minDeg: number | null;
                maxDeg: number | null;
            };
        } | null;
        axialTiltTransition: () => {
            ageMa: number;
            moonDistanceRE: number;
            lastState1Deg: number;
            state2Deg: number;
            bandAgeMa: {
                earliest: number;
                latest: number;
            };
        } | null;
        eccSensitivities: Readonly<{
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
        arguments: {
            argsAt: (jdTT: number) => MoonArgsDeg;
            meanElongationUnwrappedDeg: (jdTT: number) => number | null;
            meanElongationSkeletonDeg: (jdTT: number) => number;
            fwArgs: (jdTT: number) => MoonArgsDeg;
            fwArgsDeep: (jd: number) => MoonArgsDeg | null;
            pureMeeusArgs: (jdTT: number) => MoonArgsDeg;
            planetaryCarrier: (T: number) => number;
            obliquityCarrier: (T: number) => number;
            lpSecularCompletion: (T: number) => number;
            apsidalNodalSecularCompletion: (T: number) => {
                w: number;
                om: number;
            };
            bundle: {
                LP0: number;
                D0: number;
                M0: number;
                MP0: number;
                F0: number;
                LPR: 481267.88123421;
                DR: 445267.1114034;
                MR: 35999.0502909;
                WDOT: number;
                NDOT: number;
                T2_W: number;
                T2_N: number;
                T3_W: number;
                T3_N: number;
                T2_LP: number;
                T2_LP_TIDAL: number;
                S_W: number;
                S_N: number;
                S_W_PHYS: number;
                S_N_PHYS: number;
                W_ICRF: number;
                N_ICRF: number;
                P0: number;
                T2F: number;
            };
            recordCarrierPrefixes: (limitCy: number | {
                past: number;
                future: number;
            }) => Record<string, {
                fwd: number[];
                bwd: number[];
            }>;
            carrierSeatStatus: () => Record<string, {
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
            }>;
            _rateCompletion: () => {
                rc: {
                    ok: boolean;
                    pFix: (dyYears: number) => number;
                    pdSlopeDegPerCy2: number;
                };
                anchors: {
                    ok: boolean;
                    Lp: number;
                    w: number;
                    om: number;
                    Lsun: number;
                    ws: number;
                    Tq: number;
                };
            };
        };
        series: {
            sceneEvalAt: (dDaysTT: number) => {
                thetaAddRad: number;
                lonDeg: number;
                latRad: number;
                latDeg: number;
                distKm: number;
                T: number;
            };
            truncatedLonDeg: (jdUT: number) => number;
            truncatedBetaDeg: (jdUT: number) => number;
            truncatedDistanceKm: (jdUT: number) => number;
            additionalArgs: (T: number, dDaysTT: number) => {
                A1: number;
                A2: number;
                A3: number;
            };
        };
        axialTilt: {
            stateAtAge: (tMa: number, reading?: CassiniReading) => {
                ageMa: number;
                aOverEarthRadii: number;
                state: number;
                thetaDeg: number;
                inclinationDeg: number;
                obliquityToOrbitEqDeg: number;
                obliquityToOrbitDeg: number;
                obliquityToLaplacePoleDeg: number;
                anchorScale: number;
                transition: {
                    aOverEarthRadii: number;
                    ageMa: number;
                    lastState1Deg: number;
                    state2Deg: number;
                } | null;
                nodePeriodYears: number;
            } | null;
            bandAtAge: (tMa: number) => {
                shipped: {
                    ageMa: number;
                    aOverEarthRadii: number;
                    state: number;
                    thetaDeg: number;
                    inclinationDeg: number;
                    obliquityToOrbitEqDeg: number;
                    obliquityToOrbitDeg: number;
                    obliquityToLaplacePoleDeg: number;
                    anchorScale: number;
                    transition: {
                        aOverEarthRadii: number;
                        ageMa: number;
                        lastState1Deg: number;
                        state2Deg: number;
                    } | null;
                    nodePeriodYears: number;
                } | null;
                readings: {
                    name: string;
                    state: {
                        ageMa: number;
                        aOverEarthRadii: number;
                        state: number;
                        thetaDeg: number;
                        inclinationDeg: number;
                        obliquityToOrbitEqDeg: number;
                        obliquityToOrbitDeg: number;
                        obliquityToLaplacePoleDeg: number;
                        anchorScale: number;
                        transition: {
                            aOverEarthRadii: number;
                            ageMa: number;
                            lastState1Deg: number;
                            state2Deg: number;
                        } | null;
                        nodePeriodYears: number;
                    } | null;
                }[];
                minObliquityToOrbitDeg: number | null;
                maxObliquityToOrbitDeg: number | null;
            };
            transition: (reading?: CassiniReading) => {
                aOverEarthRadii: number;
                ageMa: number;
                lastState1Deg: number;
                state2Deg: number;
            } | null;
            rawAtAge: (tMa: number, reading?: CassiniReading) => CassiniRaw | null;
            figure: Readonly<{
                cMinusAOverC: 0.00063;
                bMinusAOverC: 0.000228;
                hydrostaticRadiusEarthRadii: 15;
                hydrostaticRadiusBandEarthRadii: 21;
                sources: "Peale 1969 (AJ 74, 483); Ward 1975 (Science 189, 377); Yoder 1995; Williams et al. 2001, 2014; Ćuk, Hamilton & Stewart 2021 (PSJ 2, 221)";
            }>;
            edgeMa: number;
        };
        cycleIntegrator: {
            cyclesBetween: (periodFnSeconds: PeriodSecondsAtAge, yearA: number, yearB: number) => number | null;
            nameChain: (name: string, periodFnSeconds: PeriodSecondsAtAge) => void;
            recordSegmentPrefixes: (periodFnSeconds: PeriodSecondsAtAge, limitYears: number | {
                past: number;
                future: number;
            }) => {
                fwd: number[];
                bwd: number[];
                segmentYears: number;
            } | null;
            seatStatus: () => Record<string, {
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
            } | null>;
            coarseSegmentYears: number;
            coarseLimitYears: number;
        };
        cycles: Readonly<{
            draconic: (a: number, b: number) => number | null;
            tropical: (a: number, b: number) => number | null;
            anomalistic: (a: number, b: number) => number | null;
            sidereal: (a: number, b: number) => number | null;
            jupiter: (a: number, b: number) => number | null;
            apsidalOfDate: (a: number, b: number) => number | null;
            nodalOfDate: (a: number, b: number) => number | null;
        }>;
        planeScalesAtAge: (tMa: number) => ({
            tiltShape: number;
            sinScale: number;
            tanHalfSqScale: number;
        } | null);
        solarScalesAtAge: (tMa: number) => ({
            mRatio: number;
            aRatio: number;
        } | null);
        lonDegAtJD: (jd: number) => number;
        betaDegAtJD: (jd: number) => number;
        distanceKmAtJD: (jd: number) => number;
        recordCumulativeBank: (limitYears: number) => {
            sun: {
                meanLongitude: {
                    fwd: number[];
                    bwd: number[];
                };
            };
            chains: {
                draconic: {
                    fwd: number[];
                    bwd: number[];
                    segmentYears: number;
                } | null;
                tropical: {
                    fwd: number[];
                    bwd: number[];
                    segmentYears: number;
                } | null;
                anomalistic: {
                    fwd: number[];
                    bwd: number[];
                    segmentYears: number;
                } | null;
                sidereal: {
                    fwd: number[];
                    bwd: number[];
                    segmentYears: number;
                } | null;
                jupiter: {
                    fwd: number[];
                    bwd: number[];
                    segmentYears: number;
                } | null;
            };
            carriers: Record<string, {
                fwd: number[];
                bwd: number[];
            }>;
            channel: {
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
            segmentYears: number;
            chainLimitYears: number;
        };
        bankSeatStatus: () => {
            sun: {
                meanLongitude: {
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
                };
            };
            chains: Record<string, {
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
            } | null>;
            carriers: Record<string, {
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
            }>;
            channel: {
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
    }>;
    eclipse: Readonly<{
        sunLonDegAtJD: (jd: number) => number;
        sunLonCompletedDegAtJD: (jd: number) => number;
        sunApparentLonDegAtJD: (jdUT: number) => number;
        findLunarInRange: (jdStart: number, jdEnd: number, opts?: {
            stepDays?: number;
        }) => {
            jd: number;
            jdOpposition: number;
            beta: number;
            leastDistanceDeg: number;
            moonDistance_km: number;
            type: string;
            magnitudeUmbral: number;
            magnitudePenumbral: number;
        }[];
        findSolarInRange: (jdStart: number, jdEnd: number, opts?: {
            stepDays?: number;
        }) => {
            jd: number;
            beta: number;
            moonDistance_km: number;
            type: string;
            moonAppR_topo: number;
            sunAppR: number;
            moonSunRatio: number;
        }[];
        formula: {
            meanSyzygyCountAt: (jdTT: number, kind: EclipseKind) => number | null;
            meanSyzygy: (k: number, kind: EclipseKind, jdTTSeed?: number) => {
                jdTT: number;
                jdUT: number;
            } | null;
            syzygy: (k: number, kind: EclipseKind, jdTTSeed?: number) => {
                k: number;
                jdMeanTT: number;
                jdMeanUT: number;
                jdTT: number;
                jdUT: number;
            } | null;
            eclipseAt: (k: number, kind: EclipseKind, jdTTSeed?: number) => EclipseOfDate | null;
            syzygiesInRange: (jdUTStart: number, jdUTEnd: number, kind: EclipseKind) => EclipseOfDate[];
            eclipsesInRange: (jdUTStart: number, jdUTEnd: number, kind: EclipseKind) => import("./eclipse/formula.cjs").EclipseOfDate[];
            nextEclipseAfter: (jdUT: number, kind: EclipseKind, opts?: {
                maxSyzygies?: number;
            }) => EclipseOfDate | null;
            statisticsAt: (jdTT: number) => {
                eclipseYearDays: number;
                nodeRegressionDays: number;
                seasonsPerYear: number;
                synodicMonthsPerYear: number;
                inclinationDeg: number;
                laplaceTiltDeg: number;
                approximate: boolean;
                lunar: {
                    limitDeg: {
                        penumbral: number;
                        partial: number;
                        total: number;
                    };
                    sinFLimit: {
                        penumbral: number;
                        partial: number;
                        total: number;
                    };
                    perYear: {
                        any: number;
                        umbral: number;
                        total: number;
                    };
                };
                solar: {
                    limitDeg: {
                        partial: number;
                        central: number;
                    };
                    sinFLimit: {
                        partial: number;
                        central: number;
                    };
                    perYear: {
                        any: number;
                        central: number;
                    };
                };
            } | null;
            recurrencesAt: (jdTT: number, opts?: Parameters<typeof import("./index.js").recurrencesOfDate>[1]) => {
                node: Recurrence[];
                anomaly: Recurrence[];
                year: Recurrence[];
            } | null;
            regimeAt: (jdTT: number) => "certified" | "reproducible";
            argumentsAt: (jdTT: number) => {
                Lp: number;
                D: number;
                M: number;
                Mp: number;
                F: number;
            };
            periodsAt: (jdTT: number) => (import("./eclipse/formula.cjs").PeriodsOfDate & {
                moonDistanceKm: number;
                inclinationDeg: number;
                laplaceTiltDeg: number;
            }) | null;
            elongationResidualDegAt: (jdUT: number, kind: EclipseKind) => number;
            certifiedWindowYears: Readonly<{
                min: -1999;
                max: 3000;
            }> | {
                min: number;
                max: number;
            };
        };
        deltaTSecondsAtJD: (jd: number) => number;
        ttBridgeSeconds: any;
        frameworkSunDeps: Readonly<{
            sunMeanLongitudeJ2000Deg: any;
            tropicalRateDegPerCy: number;
            eccentricityAt: (year: number) => number;
            perihelionLongitudeDegAt: (year: number) => number;
            meanLongitudeDegAt: ((year: number) => number) & {
                recordSunCumulativeBank: (limitYears: number | {
                    past: number;
                    future: number;
                }) => {
                    fwd: number[];
                    bwd: number[];
                };
                sunSeatStatus: () => {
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
                };
            };
        }>;
        umbraGroundAtJD: (jd: number) => {
            latDeg: number;
            lonDeg: number;
        } | null;
        gmstDegAtJD: (jdUT: number) => number;
        solarLocalCircumstances: (jdGreatest: number, latDeg: number, lonDeg: number) => {
            kind: "none" | "partial" | "annular" | "total";
            magnitude: number;
            maxJd: number;
            contacts: {
                c1: number | null;
                c2: number | null;
                c3: number | null;
                c4: number | null;
            };
            centralDurationSeconds: number | null;
        };
        shadowRadiiAtJD: (jdUT: number) => {
            penumbraKm: number;
            umbraKm: number;
            gamma: number;
            moonDistanceKm: number;
        };
        firstSolarEclipseAfterJD: (jdStart: number, opts?: {
            maxDays?: number;
        }) => {
            ground: {
                latDeg: number;
                lonDeg: number;
            } | null;
            ageMa: number;
            synodicMonthDays: number;
            penumbraKm: number;
            umbraKm: number;
            gamma: number;
            moonDistanceKm: number;
            jd: number;
            beta: number;
            moonDistance_km: number;
            type: string;
            moonAppR_topo: number;
            sunAppR: number;
            moonSunRatio: number;
        } | null;
    }>;
    climate: Readonly<{
        l1OrbitalPermil: (year: number) => number;
    }>;
    planets: Readonly<{
        keys: readonly string[];
        record: (k: string) => Record<string, any> | undefined;
        perihelionLongitudeDeg: (k: string, year: number) => number;
        ascendingNodeInvPlaneDeg: (k: string, year: number) => number;
        invPlaneInclinationDeg: (k: string, year: number) => number;
        eccentricity: (k: string, year: number) => number;
        spin: (k: string) => Readonly<{
            key: string;
            cassiniLocked: boolean;
            momentOfInertiaFactor: number;
            momentOfInertiaFactorClass: string;
            alphaArcsecPerYr: number;
            satelliteQuadrupole: number;
            satelliteAngularMomentum: number;
            spinRetrograde: boolean;
            meanMotionRadPerYr: number;
            obliquityJ2000Deg: number;
            spinPrecessionRateArcsecPerYrJ2000: number | null;
            axialPrecessionPeriodYearsJ2000: number | null;
            obliquityDegAtYear: (year: number) => number | null;
            spinPrecessionRateArcsecPerYrAtYear: (year: number) => number | null;
            obliquityEnvelopeDeg: (year: number, spanYr: number) => {
                minDeg: number;
                meanDeg: number;
                maxDeg: number;
            } | null;
            spinAxisEclipticJ2000AtYear: (year: number) => number[] | null;
            orbitNormalEclipticJ2000AtYear: (year: number) => number[];
            stepYr: number;
            maxSpanYr: 10000000;
        }>;
        elementsAtYear: (k: string, year: number) => any;
        nodeOriginSSDeg: () => number;
    }>;
}>;
/**
 * Compose the slices in order THROUGH the named one (its file name), merging each slice's result into the
 * shared context and filling the forward bindings — the composer's own walk, also the parity test's
 * counterfactual and the residual-spectra sweep's context (they stop early or read the context itself).
 * @param {any} inputs  { C, F, laws, secularSeriesArtifact, options, late }
 * @param {string} throughFile  the last slice to apply, e.g. 'published-periods' or 'cardinal-instants'
 */
export function composeThrough(inputs: any, throughFile: string): any;
/**
 * THE SLICE ORDER — ONE home (plan 15; the one-home fix of the plan-34 cascade, where the residual-spectra
 * sweep's hand-written twin of this list failed on a slice added here). Each entry is the slice's assembler, its
 * file under model/ (the generators hash the files: tools/lib/artifact-inputs.js modelSourceFiles), and the
 * forward bindings it fills the moment it returns (model/context.js). The Sun's mean-longitude table is its own
 * slice before the eclipse tier: the lunar bank hashes it and not the eclipse slice (modelSourceFilesExcluding).
 * The surface is the last slice and is RETURNED, not merged (assembleModel above); composeThrough stops before it.
 * @type {ReadonlyArray<{ name: string, file: string, assemble: (c: any) => any, after?: (c: any, late: any) => void }>}
 */
export const MODEL_SLICES: ReadonlyArray<{
    name: string;
    file: string;
    assemble: (c: any) => any;
    after?: (c: any, late: any) => void;
}>;
