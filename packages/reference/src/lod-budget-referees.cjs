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
    citation: 'Kiani Shahvandi, M., Adhikari, S., Dumberry, M., Mishra, S. & Soja, B. (2024), The increasingly dominant role of climate change on length of day variations, PNAS 121, e2318149121',
    doi: '10.1073/pnas.2318149121',
    readAt: 'the open full text, Table 1 and §Results',
    /** the glacial-isostatic adjustment's day-length share: from the GIA models, and from the eclipse budget */
    giaLodRateModelsMsPerCy: -0.80, giaLodRateModelsSigmaMsPerCy: 0.10,
    giaLodRateEclipseBudgetMsPerCy: -0.70, giaLodRateEclipseBudgetSigmaMsPerCy: 0.10,
    lunarTidalLodRateMsPerCy: 2.40, lunarTidalLodRateSigmaMsPerCy: 0.01,
    eclipseSecularLodRateMsPerCy: 1.72, eclipseSecularLodRateSigmaMsPerCy: 0.03,
    /** the climate-induced (melt) rate over the 20th century, and since 2000 */
    climateLodRate20thCenturyMsPerCy: Object.freeze([0.3, 1.0]),
    climateLodRateSince2000MsPerCy: 1.33, climateLodRateSince2000SigmaMsPerCy: 0.03,
    /** the literature's spread of the GIA share, as the plan's rule R-rate reads it */
    giaLodRateLiteratureBandMsPerCy: Object.freeze([-1.10, -0.50]),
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
