/**
 * @essrt/reference — the GLACIAL-INCEPTION REFEREES (holisticuniverse plan 68 §1, §3 R3): the published
 * timings of the next glacial inception the model's forward ice channel is compared against. Comparison data
 * ONLY (the K2 one-way boundary: nothing in the model chain reads this package); the inception RULE the
 * channel may run on (the critical insolation–CO₂ relation) and the CO₂ scenarios are model INPUTS and live
 * in public/input/. Every number below was read at its source on 2026-12-14 and is quoted verbatim with its
 * location; where a source has no open text, the statement is carried by the sources that cite it and says so.
 */
'use strict';

const GLACIAL_INCEPTION_REFEREES = Object.freeze({
  ganopolski2016: Object.freeze({
    citation: 'Ganopolski, A., Winkelmann, R. & Schellnhuber, H.J. (2016), Critical insolation–CO₂ relation for diagnosing past and future glacial inception, Nature 529, 200–203',
    doi: '10.1038/nature16494',
    readAt: 'the abstract (PubMed 26762457, verbatim); the relation\'s constants as reported by Talento, Willeit & Ganopolski 2024 (Climate of the Past 20, 1349–1364, CC BY 4.0, p. 4)',
    quotes: Object.freeze([
      'our analysis suggests that even in the absence of human perturbations no substantial build-up of ice sheets would occur within the next several thousand years and that the current interglacial would probably last for another 50,000 years.',
      'moderate anthropogenic cumulative CO2 emissions of 1,000 to 1,500 gigatonnes of carbon will postpone the next glacial inception by at least 100,000 years.',
      'we suggest that glacial inception was narrowly missed before the beginning of the Industrial Revolution. The missed inception can be accounted for by the combined effect of relatively high late-Holocene CO2 concentrations and the low orbital eccentricity of the Earth.',
    ]),
    /** the next inception under natural CO₂: "another 50,000 years" */
    naturalNextInceptionKyr: 50,
    /** 1,000–1,500 Gt C: postponed "by at least 100,000 years" — a lower bound on the delay */
    anthropogenicDelayAtLeastKyr: 100,
    anthropogenicCumulativeGtC: Object.freeze([1000, 1500]),
    /** the relation as fitted there (CLIMBER-2; the threshold "growth of the NH ice sheets of more than 13.5 m s.l.e."): smx65cr = α ln(CO₂/CO₂₀) + β */
    relationClimber2: Object.freeze({ alphaWm2: -77, betaWm2: 466, thresholdMSle: 13.5 }),
  }),
  talento2024: Object.freeze({
    citation: 'Talento, S., Willeit, M. & Ganopolski, A. (2024), New estimation of critical insolation–CO₂ relationship for triggering glacial inception, Climate of the Past 20, 1349–1364',
    doi: '10.5194/cp-20-1349-2024',
    readAt: 'the open PDF (CC BY 4.0): eq. (5) and §4, p. 11; the time to the bifurcation threshold, p. 12',
    quotes: Object.freeze([
      'When considering that glacial inception occurs if the NH ice volume develops at least 15 m s.l.e., the new CLIMBER-X estimation for the critical summer maximum insolation at 65° N and CO2 relationship is smx65cr = −75 · ln(CO2/280) + 465.',
      'The time needed for reaching the glacial inception bifurcation threshold varies between 18 000 and almost 100 000 years, highlighting the long timescales of the climate–cryosphere system at the bifurcation limit.',
      'we showed that the summer maximum insolation at 65° N is a skillful single metric for tracing the glacial inception bifurcation.',
    ]),
    relationClimberX: Object.freeze({ alphaWm2: -75, betaWm2: 465, co2RefPpm: 280, thresholdMSle: 15 }),
    timeToThresholdKyr: Object.freeze([18, 100]),
  }),
  archerGanopolski2005: Object.freeze({
    citation: 'Archer, D. & Ganopolski, A. (2005), A movable trigger: Fossil fuel CO₂ and the onset of the next glaciation, Geochemistry, Geophysics, Geosystems 6, Q05003',
    doi: '10.1029/2004GC000891',
    readAt: 'the full text (the author\'s reprint): the abstract, §3 [13]–[14] (p. 5), Fig. 2 (p. 3), Fig. 3 (p. 5)',
    quotes: Object.freeze([
      'misses i0 this time and glaciates in 50 kyr, a result consistent with some forecasts [Berger and Loutre, 2002], and in conflict with others [Imbrie and Imbrie, 1980; Ruddiman, 2003a]. Paillard\'s i0 was a somewhat arbitrary choice within a wide range of acceptable values, however, and a slight change in i0 could easily tip the simulation into the onset of glaciation now rather than in 50 kyr.',
      'An anthropogenic release of 300 Gton C (as we have already done) has a relatively small impact on future climate evolution, postponing the next glacial termination 140 kyr from now by one precession cycle. Release of 1000 Gton C (blue lines, Figure 3c) is enough to decisively prevent glaciation in the next few thousand years, and given the long atmospheric lifetime of CO2, to prevent glaciation until 130 kyr from now.',
      'We predict that a carbon release from fossil fuels or methane hydrate deposits of 5000 Gton C could prevent glaciation for the next 500,000 years, until after not one but two 400 kyr cycle eccentricity minima.',
      'the CLIMBER-2 model initiates an ice sheet in the Northern Hemisphere when insolation drops 0.7 s (standard deviations) below the mean',
    ]),
    naturalNextInceptionKyr: 50,
    /** per cumulative release, the first glaciation: 1000 Gt C → not until 130 kyr; 5000 Gt C → not for 500 kyr; 300 Gt C → the natural timing, the termination postponed one precession cycle */
    nextInceptionKyrByGtC: Object.freeze({ 300: 50, 1000: 130, 5000: 500 }),
  }),
  bergerLoutre2002: Object.freeze({
    citation: 'Berger, A. & Loutre, M.F. (2002), An exceptionally long interglacial ahead?, Science 297, 1287–1288',
    doi: '10.1126/science.1076120',
    readAt: 'NO open text (a Perspectives piece; PubMed 12193773 carries no abstract) — the 50-kyr statement is carried here by its citers: Archer & Ganopolski 2005 ("glaciates in 50 kyr, a result consistent with some forecasts [Berger and Loutre, 2002]") and Ganopolski et al. 2016 ("the current interglacial would probably last for another 50,000 years")',
    naturalNextInceptionKyr: 50,
    carriedBy: Object.freeze(['archerGanopolski2005', 'ganopolski2016']),
  }),
});

module.exports = { GLACIAL_INCEPTION_REFEREES };
