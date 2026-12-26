/** @param {import('./cardinal-instants.js').Ctx} ctx @returns the published surface (frozen) */
export function assembleSurface(ctx: import("./cardinal-instants.js").Ctx): Readonly<{
    time: Readonly<{
        yearFromJD: (jd: number) => number;
        jdFromYear: (year: number) => number;
        siTropicalYearDays: number;
        /** THE ENGINE YEAR of a UT JD — the TT Julian year of the instant (jdUT + ΔT/86400, Julian years from J2000):
         *  the one axis every of-date read takes (doc 111 §1.31; the besselian's and the GMST's own). NOT the position
         *  year below — 0.055 % apart, 25 kyr at 400 Ma, 2.4 Myr at the edge (§1.38, §1.51). THE ΔT HERE IS THE
         *  FINDERS' CURVE (eclipse.deltaTSecondsAtJD — the calendar's bridge WITHOUT the trend anchor deltaTStart):
         *  the SCENE's TT (the browser's _sceneJdTT / _engineYearTT, the Node twin's _osmYearForJD) adds the anchor,
         *  so the scene's engine year sits exactly deltaTStart (58.484 s) later than this one at every epoch
         *  (measured on sixteen JDs to −5 Myr, plan 74 E). Two conventions, both named; neither is wrong for its
         *  readers — the finders' axis is this one's, the drawn frame's is `sceneYearFromJDUT` below. @param {number} jdUT @returns {number} */
        engineYearFromJDUT: (jdUT: number) => number;
        /** THE SCENE'S TT of a UT JD — the drawn frame's clock, UT + (deltaTStart + the finders' curve) / 86400 (plan 74 H;
         *  the Node scene twin binds it, the browser's _sceneJdTT is the same ops). @param {number} jdUT @returns {number} */
        sceneJdTTFromJDUT: (jdUT: number) => number;
        /** The scene's engine year — the scene TT in Julian years from J2000: the one argument the one-source sample and
         *  the chain planets take in the drawn twins. @param {number} jdUT @returns {number} */
        sceneYearFromJDUT: (jdUT: number) => number;
        positionYearToJDUT: (year: number) => (number | null);
        jdUTToPositionYear: (jdUT: number) => (number | null);
        positionYearToJDTT: (year: number) => (number | null);
        jdTTToPositionYear: (jd: number) => (number | null);
        /** @deprecated the position-COUNT year, not the engine year — use jdUTToPositionYear (or engineYearFromJDUT for the instant's year) */
        yearToJDUT: (year: number) => (number | null);
        /** @deprecated see positionYearToJDUT */
        jdUTToYear: (jdUT: number) => (number | null);
        /** @deprecated see positionYearToJDTT */
        yearToJDTT: (year: number) => (number | null);
        /** @deprecated see jdTTToPositionYear */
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
        /** Mean longitude of date, degrees, unwrapped — L0 + 360·∫dt/T_trop (the one-family tropical year). @param {number} year @returns {number} */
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
        /** The Sun's mean perihelion longitude of date (Earth's ϖ, mean elements), degrees, wrapped to [0, 360). @param {number} year @returns {number} */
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
    /** THE DEEP-TIME CHAIN — the one assembly the quantities of date above are read from (deltat/deep-time-chain:
     *  the GIA α channel, the Layer-0 bundle, the cited Earth–Moon history, the ΔT cycle stack, |s₃|, the LOD/ΔT
     *  core, the ONE deep e, the lunar month chain, the day-length law), on the AGE axis (tMa, Myr before J2000).
     *  Published so the browser and the Node twin READ this instance instead of destructuring the factory a second
     *  time (plan 75 F). */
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
        meanPlanetOrbitalPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
        meanEarthPlanetSynodicPeriodAtAge: (tMa: number, periodJ2000Seconds: number) => number;
    }>;
    lunisolar: Readonly<{
        /** The mean lunisolar precession period T_p(t), years — 1,296,000/the precession RATE of date (25,771.6 at J2000): THE published deep-time clock. @param {number} year @returns {number} */
        meanPeriodYearsAtYear: (year: number) => number;
        /** THE PRECESSION RATE OF DATE ψ̇(t) = [ω/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] × cos ε̄(t)/cos ε̄(0), ″/yr — the constant's scaling on the spin and the lunar torque times the cited mean obliquity's cosine (p₀ = 50.2880, the IAU 2006 input). @param {number} year @returns {number} */
        meanRateArcsecPerYrAtYear: (year: number) => number;
        /** THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — the spin and torque scaling alone (the hybrid obliquity integration's integrand: its own ŝ·n̂ carries the cosine). @param {number} year @returns {number} */
        torqueRateArcsecPerYrAtYear: (year: number) => number;
        /** 1,296,000/the torque rate, years. @param {number} year @returns {number} */
        torquePeriodYearsAtYear: (year: number) => number;
        /** cos ε̄(t)/cos ε̄(0) — the rate of date's obliquity factor on the constant (1 at J2000; 1.0075 at the Devonian, 1.0245 at 2.46 Ga). @param {number} year @returns {number} */
        precessionObliquityFactorAtYear: (year: number) => number;
        /** THE CITED MEAN OBLIQUITY OF DATE ε̄(t), degrees — Farhat et al. 2022's own column of the Earth–Moon history (a Myr-scale MEAN: 23.25° at age 0 against the J2000 instant 23.44°; 22.23° Devonian, 19.73° at 2.46 Ga); read as the shape cos ε̄(t)/cos ε̄(0) on the precession rate. NaN beyond the input's span (4,429 Ma); forward of J2000 the J2000 slope is held. @param {number} year @returns {number} */
        meanObliquityCitedDegAtYear: (year: number) => number;
        /** The of-date period — the one-family beat inside ±2 Myr, the composed mean beyond. @param {number} year @returns {number} */
        ofDatePeriodYearsAtYear: (year: number) => number;
        /** f_S, the solar fraction of the J2000 precession torque. */
        solarShareJ2000: number;
        /** THE PRECESSION OF DATE — the solar-torque factor 1 + f_S·([(1 − e²)/(1 − e₀²)]^(−3/2) − 1) at the eccentricity of date (1 at J2000; +3.2·10⁻⁴ on the million-year mean). The spin integration multiplies it into the secular rate. @param {number} year @returns {number} */
        solarTorqueFactorOfDateAtYear: (year: number) => number;
        /** THE PRECESSION OF DATE — J₂(t)/J₂₀, the oblateness of date from the GIA channel (ψ̇ ∝ J₂; 1 at J2000, bounded ±5·10⁻⁴; dJ₂/dt at J2000 = the observed satellite rate). @param {number} year @returns {number} */
        ellipticityRatioOfDateAtYear: (year: number) => number;
        /** (a₀/a_M(t))³ — the lunar torque's growth on the recession history. @param {number} year @returns {number} */
        lunarTorqueFactorAtYear: (year: number) => number;
        /** f_S + (1 − f_S)(a₀/a_M)³ — the torque term of the composed precession rate. @param {number} year @returns {number} */
        torqueTermAtYear: (year: number) => number;
        /** The hybrid's precession constant α = p₀ / cos ε₀, ″/yr (p₀ the derived J2000 rate, ε₀ the J2000 obliquity input; 54.81). */
        torqueConstantJ2000ArcsecPerYr: number;
        /** |s₃|, the dominant nodal mode of Earth's orbit — the largest-amplitude ζ mode of the banked deep secular modes, ″/yr (18.85; the obliquity beat's partner). ONE home for the registry, the browser and the API. */
        nodalModeS3ArcsecPerYr: number;
        /** The ecliptic (nodal) precession period 1,296,000/|s₃|, years (68,751) — an orbital quantity, fixed at every epoch at the two-body level. */
        nodalPeriodYears: number;
        /** THE SPIN AXIS'S INERTIAL PRECESSION RATE OF DATE, ″/yr — the composed rate scaled by the
         *  hybrid's self-anchor factor (the inertial-to-general ratio at J2000, the multiplicative form
         *  the obliquity integration itself applies): 50.385 at J2000 (series-driven). The obliquity beat and the
         *  obliquity lines ride THIS rate; the general precession (meanRateArcsecPerYrAtYear) is the
         *  equinox along the ecliptic of date. @param {number} year @returns {number} */
        spinAxisInertialRateArcsecPerYrAtYear: (year: number) => number;
        /** The obliquity beat 2π/(ψ̇ᵢₙ(t) − |s₃|), years — the SHIPPED deep-time obliquity period at an INSTANT
         *  (falsification leg 1; 41,098 at J2000). ψ̇ᵢₙ is the spin axis's INERTIAL rate (above): the equator
         *  against the ecliptic's nodal mode in the inertial frame, the rate the hybrid obliquity integration
         *  self-anchors on — not the general precession, which reads the beat 0.3 % long (41,224). v23.0: a
         *  dated record sees the beat of the pole rate's mean over its own window, with the pole's of-date
         *  factors (obliquityPeriodRealizedYears below: 40,927 over the LR04 record, the climate formula's p+s₀
         *  line; La2004's own series reads 40,900 on the same window — compare realized with realized, never
         *  this instant with Laskar's long-window precession frequency 50.476). @param {number} year @returns {number} */
        obliquityBeatYearsAtYear: (year: number) => number;
        /** THE REALIZED POLE RATE OVER A WINDOW, ″/yr — see the one home above (the mean of the inertial rate of
         *  date with its three of-date factors); the rate the obliquity lines of a record spanning the window carry. */
        spinAxisInertialRateMeanArcsecPerYr: (yearFrom: number, yearTo: number, stepYears?: number, opts?: {
            ellipticity?: boolean;
        }) => number;
        /** THE REALIZED OBLIQUITY PERIOD OVER A WINDOW, years — 1,296,000/(⟨ψ̇ᵢₙ⟩_window − |s₃|): the period a record
         *  spanning [yearFrom, yearTo] sees (40,930 over the LR04 record 0–5.32 Ma, 41,018 over the last Myr); the
         *  J2000 beat (obliquityBeatYearsAtYear) is its instantaneous limit.
         *  @param {number} yearFrom @param {number} yearTo @returns {number} */
        obliquityPeriodRealizedYears: (yearFrom: number, yearTo: number) => number;
        /** The apsidal (perihelion vs the stars) period of date, JULIAN years — the ONE movement's own apsidal rate (the scene's perihelion; anom/(anom − sid) of the one family, ≡ 360°/apsidalRateFixedArcsecPerJulianYr), inside the published window only; null beyond. Before 2026-09 this rode the planet chain's secular tangent, which parted from the scene's perihelion passages by seconds of anomalistic year within a few millennia (year-lengths.cjs). @param {number} year @returns {number|null} */
        apsidalPeriodYearsAtYear: (year: number) => number | null;
        /** T_aps(t) / T_p(t) — the apsidal period in of-date precession periods (4.33 at J2000, a reading; 0.84 … 9.9 across ±26 kyr, measured); null beyond the published window. @param {number} year @returns {number|null} */
        apsidalPerPrecessionAtYear: (year: number) => number | null;
        /** T_peri(t) = 1/(1/T_p + 1/T_aps) — the perihelion-of-date period (equinox precession + inertial perihelion motion, frame arithmetic at every epoch), JULIAN years, on the of-date T_p — ≡ the one family's anom/(anom − trop); null beyond the published window. @param {number} year @returns {number|null} */
        periOfDatePeriodYearsAtYear: (year: number) => number | null;
        /** T_peri(t) / T_p(t) (0.812 at J2000 — the J2000 reading); null beyond the published window. @param {number} year @returns {number|null} */
        periOfDatePerPrecessionAtYear: (year: number) => number | null;
        /** The published of-date window, years from 2000. */
        publishedWindowYears: 2000000;
        /** THE SPIN AXIS'S INERTIAL PRECESSION PERIOD at J2000, years (25,722 in the shipped,
         *  series-driven configuration) — the rate the hybrid obliquity integration self-anchors
         *  ŝ on (earth/deep-orbital-history, D4e): the general-precession anchor p₀ PLUS the
         *  planetary mean the N-body ecliptic's own motion carries (+0.097 ″/yr ≡ IAU's planetary
         *  precession ψ_A − p_A; the bare 18-mode table anchors 0.18 — the g₂-gap trap: pass the
         *  secular series). Two rates, two uses — the obliquity line frequencies p + s_i (the
         *  spin axis against the ecliptic's nodal modes, in the inertial frame) carry THIS
         *  rate; the climatic-precession lines p + g_i (the perihelion from the equinox along
         *  the ecliptic of date) carry p₀. */
        spinAxisInertialPeriodYearsJ2000: number;
        /** The same as a rate, ″/yr (50.385 at J2000 with the series; p₀ = 50.288 is the general precession). */
        spinAxisInertialRateArcsecPerYrJ2000: number;
    }>;
    earth: Readonly<{
        perihelionLongitudeDeg: (year: number) => number;
        /** The one-source SAMPLE at an engine year — ε, e, ϖ of date and the frame vectors the Earth frame of date is
         *  placed from (earth/frame-of-date computeEarthFrameOfDate); the drawn twins read THIS (plan 74 H) instead of
         *  building the movement a second time. Clamped to the navigable domain (doc 111 §1.36). @param {number} year */
        oneSourceSampleAt: (yearIn: number) => any;
        obliquityDeg: (year: number) => number;
        /** The hybrid's own domain, [yearFrom, yearTo] — the banked ζ series' span, ±10 Myr about J2000 (the published surfaces serve `obliquityDeg` inside it only; null without a series, i.e. a bare createModel()). */
        obliquityHybridDomainYears: [number, number] | null;
        /** THE OBLIQUITY BAND at a decimal year — the hybrid ε sampled over one beat period centred on the
         *  year (41 samples): {minDeg, maxDeg, periodYears}. The quantity the model PREDICTS at deep time
         *  (plan 26 §2M.5, measured): the obliquity VALUE is linearly sensitive at 450″ per 1e-6 of the
         *  precession constant at 100 Ma (2,000″ at 500 Ma) — the ice-free baseline alone is known to the
         *  1e-4 class — so beyond ~20 Myr the value is the integration on its inputs and the BAND (its
         *  amplitude and period, the falsification leg's statement) is the claim. @param {number} year */
        obliquityBandAt: (year: number) => {
            minDeg: number;
            maxDeg: number;
            periodYears: number;
        };
        /** THE OBLIQUITY A DRAWN SCENE SHOWS (plan 31 A2): the hybrid inside its domain; beyond it the cited mean of
         *  date carrying the hybrid's wobble about its beat mean (the band), handed over C¹ across the 10 Myr past the
         *  domain's edge — the eclipse tier's ground mapping and the simulator's axis read it (ONE home
         *  earth/scene-obliquity; the one-source movement composes it). @param {number} year @returns {number} */
        sceneObliquityDeg: (year: number) => number;
        /** THE DRAWN OBLIQUITY'S BAND at a decimal year (plan 31 A2, the Genesis Analysis chart): {centreDeg, minDeg,
         *  maxDeg, hybridMeanDeg} — the hybrid's beat band from a lazy 1-Myr node table (the band instrument once per
         *  node), shifted onto the cited mean by the rule's weight. @param {number} year */
        sceneObliquityBandAt: (year: number) => {
            centreDeg: number;
            minDeg: number;
            maxDeg: number;
            hybridMeanDeg: number;
        };
        /** The hybrid's RAW beat band at a decimal year — {meanDeg, minDeg, maxDeg} from the 1-Myr node table (the
         *  generator's instrument, tools/verify/obliquity-beat-table.js); `hybridBeatNodeAt(k)` the node at the year
         *  2000 + k × 1 Myr, `hybridBeatNodeRange` [kMin, kMax] of the loaded artifact or null. @param {number} year */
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
        /** The cited mean obliquity of date ε̄(t) (Farhat et al. 2022's column), degrees — a Myr-scale mean; NaN beyond 4,429 Ma. @param {number} year @returns {number} */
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
        /** The Kepler-effective distance of date, km — the cited distance plus the solar tidal shift Δa of date
         *  (moon/month-chain distanceCorrectedKmAtAge; massChain.moonDistanceCorrectedKm is its J2000 value); NaN
         *  beyond the cited history. @param {number} year @returns {number} */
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
        /** The Cassini transition (state 1 vanishing) on the shipped reading and the band's spread — a band, never a date. */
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
        /** The Moon's axial-tilt instance — the Cassini state on the regime of date (moon/cassini-state: stateAtAge,
         *  bandAtAge, transition, figure; tMa in), the instance axialTiltAtYear reads (plan 75 F). */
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
        /** THE CHAIN-CYCLE INTEGRATOR — the one instance the five bank chains are named on (chain-cycles:
         *  cyclesBetween(periodFn, yearA, yearB), nameChain, seatStatus); a caller's own period function builds its
         *  own table in it (plan 75 F). */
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
        /** The named cycle counts between two engine years — the arguments' own: draconic, tropical, anomalistic,
         *  sidereal, jupiter (the five bank chains) and the composed apsidalOfDate (tropical − anomalistic) and
         *  nodalOfDate (draconic − tropical); null beyond the chain's domain. */
        cycles: Readonly<{
            draconic: (a: number, b: number) => number | null;
            tropical: (a: number, b: number) => number | null;
            anomalistic: (a: number, b: number) => number | null;
            sidereal: (a: number, b: number) => number | null;
            jupiter: (a: number, b: number) => number | null;
            apsidalOfDate: (a: number, b: number) => number | null;
            nodalOfDate: (a: number, b: number) => number | null;
        }>;
        /** The lunar plane of date's shapes at an age — {tiltShape, sinScale, tanHalfSqScale} on the chain's regime
         *  readers (moon/plane-of-date), null beyond the histories. @param {number} tMa */
        planeScalesAtAge: (tMa: number) => ({
            tiltShape: number;
            sinScale: number;
            tanHalfSqScale: number;
        } | null);
        /** The solar perturbation of date at an age — {mRatio, aRatio}: m = n_S/n_M and a_M/a_S over their J2000
         *  values on the chain's month, year, distance and AU of date (moon/solar-perturbation-scales), null beyond
         *  the histories. @param {number} tMa */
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
        /** The APPARENT Sun (completed geometric − the derived aberration constant + the leading nutation terms on the model's own arguments) — the quantity Horizons' observer ecliptic longitude is; the cardinal instants are its crossings. @param {number} jdUT @returns {number} */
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
        /** PLAN 33 — the eclipse formula of date (eclipse/formula.cjs): the finders' condition in closed
         *  form on the arguments of date — eclipseAt(k, kind), syzygiesInRange / eclipsesInRange /
         *  nextEclipseAfter on the UT axis, statisticsAt and recurrencesAt on the periods of date, the
         *  regime tag ('certified' inside the canon's span, 'reproducible' beyond). The finders and the
         *  formula classify with the same geometry (ONE home); the gate tools/verify/eclipse-formula.js
         *  reads the two against each other. */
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
            eclipsesInRange: (jdUTStart: number, jdUTEnd: number, kind: EclipseKind) => import("../eclipse/formula.cjs").EclipseOfDate[];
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
            recurrencesAt: (jdTT: number, opts?: Parameters<typeof import("../index.js").recurrencesOfDate>[1]) => {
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
            periodsAt: (jdTT: number) => (import("../eclipse/formula.cjs").PeriodsOfDate & {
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
        /** The ΔT trend anchor at J2000 (seconds): the TT − UT bridge every finder axis adds to a
         *  true-UT JD. The joint ΔT fit's output, shipped in its own artifact (FIT.DT_ANCHOR —
         *  plan 14: never a constants-file input), exposed here so no consumer reaches into the
         *  constants for it. */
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
        /** THE ONE GMST — mean sidereal time at Greenwich, degrees, at a UT JD (eclipse/besselian.cjs computeGmstDeg; the observer tier's hour angle). @param {number} jdUT @returns {number} */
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
        /** The shadow cone's radii on the fundamental plane at JD(UT): the Besselian l₁/l₂ in km (the umbra
         *  signed, <0 total), γ and the Moon's geocentric distance — the size of the umbra and penumbra. */
        shadowRadiiAtJD: (jdUT: number) => {
            penumbraKm: number;
            umbraKm: number;
            gamma: number;
            moonDistanceKm: number;
        };
        /** The first solar eclipse at or after a JD(UT), scanning forward with the synodic month OF DATE
         *  (the finder's default step is the J2000 month: 29.5 d against 0.9 d at the Earth–Moon genesis,
         *  where the Moon sits at 6 Earth radii). The caller names the start: the Earth–Moon genesis is
         *  the navigable domain's past edge, which the scene twins own through their position table, so
         *  it is passed in, never derived here. Returns the finder's event with the fundamental-plane
         *  radii, the umbra ground point, the age and the month of date — or null inside maxDays.
         *  A deep result is reproducible (the banks' seats), not a converged prediction: the lunar
         *  inclination is the J2000 constant, the early Laplace-plane transition is not modelled.
         *  @param {number} jdStart @param {{maxDays?: number}} [opts] */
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
        /** THE WHOLE ELEMENT SET OF DATE of a chain planet at an engine year (plan 76 B1; plan 75 §10 E2): the
         *  Keplerian chain's secular elements with the banked secular series substituted beyond each planet's handover
         *  (model/planet-elements-of-date.js planetChainElementsAt — the four scalars above are reads of it) — aAU, the
         *  mean longitude, e, ϖ, i and Ω in the J2000 ecliptic frame, ready for computeHeliocentricEclipticFromElements.
         *  The browser's positions and the Node scene twin READ this instead of wiring the chain and the override a
         *  second time. @param {string} k @param {number} year */
        elementsAtYear: (k: string, year: number) => any;
        /** The invariable plane's ascending node on the ICRF equator as an s-frame longitude (the Souami & Souchay
         *  2012 origin, J2000-fixed, derived) — the conversion origin of ascendingNodeInvPlaneDeg. @returns {number} */
        nodeOriginSSDeg: () => number;
    }>;
}>;
