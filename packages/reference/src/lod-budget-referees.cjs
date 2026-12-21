/**
 * @essrt/reference — the DAY-LENGTH BUDGET REFEREES (holisticuniverse plan 69 §3): the published shares of the
 * secular day-length rate and the published GIA amplitudes the model's GIA channel is compared against (the
 * gate packages/physics/test/gia-channel.test.mjs: R-amp, R-rate, R-budget). Comparison data ONLY (the K2
 * one-way boundary: nothing in the model chain reads this package); the two quantities the channel's slow mode
 * is SOLVED on live in public/input/gia-load-physics.json as inputs. Every number was read at its source on
 * 2026-12-13/14 and is quoted with its location. Units: ms/cy = milliseconds of day length per century.
 */
'use strict';

const LOD_BUDGET_REFEREES = Object.freeze({
  stephensonMorrisonHohenkerk2016: Object.freeze({
    citation: 'Stephenson, F.R., Morrison, L.V. & Hohenkerk, C.Y. (2016), Measurement of the Earth\'s rotation: 720 BC to AD 2015, Proc. R. Soc. A 472, 20160404',
    doi: '10.1098/rspa.2016.0404',
    readAt: 'the open full text (Europe PMC PMC5247521), the abstract and §7',
    quotes: Object.freeze([
      'the rate of change of the length of the mean solar day ... +1.78 ± 0.03 ms cy⁻¹',
      'the average rate of lengthening of the day due to tidal friction, +2.3 ± 0.1 ms cy⁻¹ ... a non-tidal component −0.52 ± 0.14 ms cy⁻¹ ... at least in part ... the post-glacial rebound',
    ]),
    /** the eclipse-era secular rate of the day, the apex of the parabola at 1825 */
    secularLodRateMsPerCy: 1.78, secularLodRateSigmaMsPerCy: 0.03,
    /** tidal friction, lunar AND solar */
    tidalLodRateMsPerCy: 2.3, tidalLodRateSigmaMsPerCy: 0.1,
    nonTidalLodRateMsPerCy: -0.52, nonTidalLodRateSigmaMsPerCy: 0.14,
  }),
  kianiShahvandi2024: Object.freeze({
    citation: 'Kiani Shahvandi, M., Adhikari, S., Dumberry, M., Mishra, S. & Soja, B. (2024), The increasingly dominant role of climate change on length of day variations, PNAS 121, e2406930121',
    doi: '10.1073/pnas.2406930121',
    readAt: 'the article PDF p. 1 (the introduction\'s budget sentences) and the SI p. 9 (the 1935–2019 closure), re-read 2026-12-19 on the owner\'s copies; the article number and DOI corrected then (e2318149121 was a transcription error — the numbers were right)',
    /** the glacial-isostatic adjustment's day-length share: from the GIA models, and from the eclipse budget */
    giaLodRateModelsMsPerCy: -0.80, giaLodRateModelsSigmaMsPerCy: 0.10,
    giaLodRateEclipseBudgetMsPerCy: -0.70, giaLodRateEclipseBudgetSigmaMsPerCy: 0.10,
    /** "tidal friction by the moon … a secular trend of +2.40± 0.01 ms/cy (18)", ref. 18 Williams & Boggs 2016 — the paper attributes it to the
     *  Moon in words and never names the solar tide; Daher 2021's constituent table (below) sums to the same number, so it is the TOTAL, lunar + solar */
    tidalLodRateMsPerCy: 2.40, tidalLodRateSigmaMsPerCy: 0.01,
    eclipseSecularLodRateMsPerCy: 1.72, eclipseSecularLodRateSigmaMsPerCy: 0.03,
    /** the climate-induced (melt) rate over the 20th century, and since 2000 */
    climateLodRate20thCenturyMsPerCy: Object.freeze([0.3, 1.0]),
    climateLodRateSince2000MsPerCy: 1.33, climateLodRateSince2000SigmaMsPerCy: 0.03,
    /** the literature's spread of the GIA share, as the plan's rule R-rate reads it */
    giaLodRateLiteratureBandMsPerCy: Object.freeze([-1.10, -0.50]),
  }),
  daher2021: Object.freeze({
    citation: 'Daher, H., Arbic, B.K., Williams, J.G., Ansong, J.K., Boggs, D.H., Müller, M., Schindelegger, M., Austermann, J., Cornuelle, B.D., Crawford, E.B., Green, J.A.M., Mitrovica, J.X. & Skiba, A.W. (2021), Long-term Earth–Moon evolution with high-level orbit and ocean tide models, JGR Planets 126, e2021JE006875',
    doi: '10.1029/2021JE006875',
    readAt: 'the open full text as Europe PMC serves it (PMC9285098), Table 6 "Present-Day Secular Rates of Change of Earth Rotation Rate ω_E …", the dω_E/dt column in ″/century² for the 14 Earth-tide constituents, and Table 5\'s dissipation — read 2026-12-19 by tools/explore/tidal-lod-budget.cjs from the saved XML (data/.cache/sources/, pinned)',
    /** dω_E/dt per constituent, ″/cy² (negative: the spin slows); the nodal lines are the lunar 18.6-yr modulations of the constituent they name */
    spinDecelerationArcsecPerCy2: Object.freeze({ Mf: 0, Mm: 0, K1: -93.7, O1: -73.8, P1: -11.4, Q1: -2.80, K1nodal: -1.72, O1nodal: -2.68, K2: -10.9, M2: -930, S2: -147, N2: -44.2, K2nodal: -0.978, M2nodal: -1.27 }),
    /** the constituents the Sun alone raises, and the lunisolar pair ("the Cartesian factors of the solar and lunar components are added together", §5.1) */
    solarOnlyConstituents: Object.freeze(['S2', 'P1']), lunisolarConstituents: Object.freeze(['K1', 'K2']),
    /** da/dt per constituent, mm/yr — the K constituents and the solar ones move the Moon not at all (their rows read 0) */
    semiMajorAxisRateMmPerYr: Object.freeze({ M2: 31.3, O1: 4.98, N2: 2.23, Q1: 0.283, O1nodal: 0.181, M2nodal: 0.0429, Mf: -0.161, Mm: -0.0178 }),
    /** The same table's other three rate columns (plan 71; read 2026-12-20 from the saved full text by tools/explore/lunar-braking-vertical-am.cjs): de/dt in 10⁻¹²/yr, di/dt and dε/dt in μas/yr — the orbital and tilt rates the vertical angular-momentum law closes each constituent's dω/dt on (earth/day-length-law; test:lunar-braking) */
    eccentricityRatePer1e12PerYr: Object.freeze({ Mf: 0.0057, Mm: -0.416, K1: 0, O1: -0.176, P1: 0, Q1: 2.20, K1nodal: 0, O1nodal: -0.0064, K2: 0, M2: -1.11, S2: 0, N2: 17.4, K2nodal: 0, M2nodal: -0.0015 }),
    inclinationRateMuasPerYr: Object.freeze({ Mf: 0.0019, Mm: 0, K1: 0, O1: -0.0596, P1: 0, Q1: -0.0023, K1nodal: -0.172, O1nodal: 0.266, K2: 0, M2: -0.375, S2: 0, N2: -0.0178, K2nodal: -0.0489, M2nodal: 0.0633 }),
    obliquityRateMuasPerYr: Object.freeze({ Mf: -0.528, Mm: 0, K1: -9.51, O1: 8.83, P1: 1.36, Q1: 0.335, K1nodal: 0.0154, O1nodal: 0.0241, K2: -1.10, M2: 8.37, S2: 1.32, N2: 0.397, K2nodal: -0.0452, M2nodal: -0.0590 }),
    /** Table 4's parameters the closure's refinements rest on: C(0) = 0.3299 M_E R² (the moment at zero spin), k_2f and s_f (eqs. 16–17), the Sun's and Moon's sidereal mean motions (S_A = 1 + 2n′²/n², eq. 21) */
    parameters: Object.freeze({ earthMoiZeroSpinFactor: 0.3299, fluidLoveNumberK2f: 0.93, sphericalDistortionSf: 0.09, sunMeanMotionRadPerS: 1.9910e-7, moonMeanMotionRadPerS: 2.6617e-6, earthRotationRateRadPerS: 7.2921e-5, earthMassKg: 5.9726e24, moonMassKg: 7.3463e22 }),
    /** Table 5's dissipation, W (3.67 TW in all; the text's present-day 3.7 TW of Egbert & Ray 2003) */
    dissipationW: Object.freeze({ Mf: 5.05e8, Mm: 5.58e7, K1: 2.69e11, O1: 1.96e11, P1: 3.26e10, Q1: 7.14e9, K1nodal: 4.92e9, O1nodal: 7.11e9, K2: 3.11e10, M2: 2.57e12, S2: 4.22e11, N2: 1.20e11, K2nodal: 2.80e9, M2nodal: 3.52e9 }),
  }),
  ghelichkhan2020: Object.freeze({
    citation: 'Ghelichkhan, S., Murböck, M., Colli, L., Pail, R. & Bunge, H.-P. (2020), On the observability of epeirogenic movement in current and future gravity missions / the ice-age dynamical ellipticity (EarthArXiv preprint, read 2026-12-14)',
    readAt: 'the EarthArXiv preprint, §Results',
    /** the GIA-only present rate of the dynamical ellipticity, δH/H per year, against the observed pre-1990 total */
    giaOnlyEllipticityRatePerYr: -5.1e-8,
    observedPre1990EllipticityRatePerYr: -3.4e-8,
    /** the residual the authors attribute to glacier melt */
    meltResidualEllipticityRatePerYr: 1.7e-8,
    /** the mean dynamical-ellipticity perturbation over the last 3 Myr, relative */
    meanLast3MyrRel: -0.0012,
    lgmAgeKyr: 26, lgmSeaLevelDropM: 130,
  }),
  mitrovicaForte1995: Object.freeze({
    citation: 'Mitrovica, J.X. & Forte, A.M. (1995), Pleistocene glaciation and the Earth\'s precession constant, Geophys. J. Int. 121, 21–32 — as cited by Farhat, Laskar & Boué (2022) for the same viscosity profile',
    doi: '10.1111/j.1365-246X.1995.tb03508.x',
    readAt: 'Farhat, Laskar & Boué 2022 §Discussion (arXiv 2103.14682), the 700-kyr bracket between Mitrovica & Forte 1995 and Peltier & Jiang 1994',
    glacialPeakAmplitudeRel: -0.0030,
  }),
  mitrovica2015: Object.freeze({
    citation: 'Mitrovica, J.X., Hay, C.C., Morrow, E., Kopp, R.E., Dumberry, M. & Stanley, S. (2015), Reconciling past changes in Earth\'s rotation with 20th century global sea-level rise: resolving Munk\'s enigma, Science Advances 1, e1500679',
    doi: '10.1126/sciadv.1500679',
    readAt: 'the open full text (Europe PMC PMC4730844)',
    /** the observed J̇₂ 1976–1990 from satellite laser ranging, per year */
    observedJ2RateBandPerYr: Object.freeze([-4.0e-11, -3.4e-11]),
    /** the 20th-century glacier melt and its J̇₂ (Ghelichkhan et al. 2020's reading) */
    glacierMeltMmPerYr: 0.7, glacierMeltSigmaMmPerYr: 0.1,
    glacierMeltJ2RatePerYr: 2.0e-11, glacierMeltJ2RateSigmaPerYr: 0.3e-11,
  }),
  lourens2001: Object.freeze({
    citation: 'Lourens, L.J., Wehausen, R. & Brumsack, H.J. (2001), Geological constraints on tidal dissipation and dynamical ellipticity of the Earth over the past three million years, Nature 409, 1029–1033',
    doi: '10.1038/35059062',
    readAt: 'the abstract (PubMed 11234009)',
    quotes: Object.freeze(['the ... dynamical ellipticity ... over the past 3 Myr ... lower than ... present']),
    /** the sign of the 3-Myr mean: the dynamical ellipticity (and the tidal dissipation) lower than today's on average */
    meanLast3MyrSign: -1,
  }),
  lambeck2014: Object.freeze({
    citation: 'Lambeck, K., Rouby, H., Purcell, A., Sun, Y. & Sambridge, M. (2014), Sea level and global ice volumes from the Last Glacial Maximum to the Holocene, PNAS 111, 15296–15303',
    doi: '10.1073/pnas.1411762111',
    readAt: 'the full text (PMC4217469), the abstract and §Results (xii)',
    quotes: Object.freeze([
      'a progressive decrease in the rate of rise from 8.2 ka to ∼2.5 ka BP, after which ocean volumes remained nearly constant until the renewed sea-level rise at 100–150 y ago',
      'The total global rise for the past 6.7 ka was ∼4 m (∼3 m from 6.7–4.2 ka BP with a further rise of ≤1 m up to the time of onset of recent sea-level rise ∼100–150 y ago)',
      'the LGM ... ∼134 m ... 52 × 10⁶ km³ more grounded ice than today ... from 16.5 ka BP to ∼8.2 ka BP at an average rate of rise of 12 m⋅ka⁻¹',
    ]),
    lgmSeaLevelDropM: 134, lgmAgeRangeKyr: Object.freeze([29, 21]),
    deglaciationKyr: Object.freeze([16.5, 8.2]), deglaciationRateMPerKyr: 12,
    /** the late-Holocene plateau: ≤ 1 m from 4.2 ka to ~0.15 ka; "nearly constant" from 2.5 ka */
    holocenePlateauStartKyr: 4.2, holoceneNearlyConstantFromKyr: 2.5, holoceneTailRiseMaxM: 1,
  }),
});

module.exports = { LOD_BUDGET_REFEREES };
