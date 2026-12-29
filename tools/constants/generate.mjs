/**
 * Generate the physics constants module from the JSON source of truth (§2g).
 *
 *   node tools/constants/generate.mjs           check  (exit 1 if stale)
 *   node tools/constants/generate.mjs --write   regenerate
 *
 * WHY GENERATED, NOT READ AT RUNTIME. `holisticyearLength` is used at
 * `script.js:44` — module scope, before anything runs — so an async read means
 * restructuring initialisation. A runtime fetch would also put a network
 * dependency in front of a core constant, and Phase 15's gate is
 * offline === hosted, bit-identical. Build-time generation gives the same
 * single-source guarantee at zero runtime cost.
 *
 * WHAT IS AND IS NOT INJECTABLE (§2d). Not every constant may be a parameter.
 * The classification below is the load-bearing part of this file:
 *
 *   parameter  free parameters — we choose them; changing one = a different
 *              model. This is the counterfactual surface.
 *   anchor     measured reality that feeds the model. Injectable, but asks a
 *              different question: "what if the universe were otherwise".
 *   target     validation data, only ever compared against. NEVER injectable —
 *              if a target enters the constants context, a counterfactual can
 *              move the goalposts it is judged by. Not hypothetical:
 *              laplaceLagrangeBounds is the bound Saturn fails in verify-laws
 *              (44/45), so making it injectable would let that documented
 *              failure be configured away.
 *   presentation  visualisation only. Not physics; belongs to the simulator.
 *
 * Only `parameter` and `anchor` are emitted.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { SECULAR_COMPLETION_TAPER_YEARS } = createRequire(import.meta.url)('../../packages/physics/src/moon/arguments.cjs');
// the keys a record writes about its own run (the recipe's command and dump name, the timing keys): provenance, never
// embedded — a provenance string in the embed priced the recipe's file rename at every declarer of the embed (plan 62 G)
const { RECORD_ONLY_KEYS_V2 } = createRequire(import.meta.url)('../lib/artifact-inputs.js');
const withoutRunNotes = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !RECORD_ONLY_KEYS_V2.includes(k)));

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const IN = join(ROOT, 'public/input');
const OUT_JS = join(ROOT, 'packages/physics/src/constants/generated.js');
const OUT_DTS = join(ROOT, 'packages/physics/src/constants/generated.d.ts');
// The identity LABELS (version label, preprint DOI) — their own module, which no
// record declares: generated.js is a token-fingerprinted input of both banks,
// the secular series, the beat table and the zodiac record, and a label moves
// without the physics (the preprint's v4 → v5 inside generated.js priced at the
// banks; doc 111, "the price of a comment in a hashed file").
const OUT_VERSION = join(ROOT, 'packages/physics/src/constants/version.js');
const OUT_VERSION_DTS = join(ROOT, 'packages/physics/src/constants/version.d.ts');
const OUT_COEFFS = join(ROOT, 'packages/physics/src/constants/coefficients.js');
const OUT_COEFFS_DTS = join(ROOT, 'packages/physics/src/constants/coefficients.d.ts');

/**
 * Fitted coefficients emitted VERBATIM from the shipped fit artifacts under
 * data/ (§2j; EXTRA_COEFFICIENT_SOURCES below; the retired coefficient file is
 * the record, doc 109 §23).
 *
 * A SEPARATE export and a separate file, because the lifecycle differs: model
 * parameters are chosen or measured and change deliberately; these are pipeline
 * OUTPUT and change wholesale whenever a fit step runs. One hash over both could
 * not distinguish "someone changed H" from "6b was rerun".
 *
 * WHY VERBATIM MATTERS. export-to-script.js did not merely format these — it
 * rounded. Its fmtHarmonics3 wrote 6 decimal places, so the browser ran on
 * coefficients measurably worse than the ones tools/lib reads:
 *
 *   PERI_HARMONICS           RSS 0.0076"  worst 0.0359"   1 term zeroed
 *   OBLIQUITY_HARMONICS      RSS 0.0058"  worst 0.0219"   1 term zeroed
 *   SUN_LONGITUDE_HARMONICS  RSS 0.0031"  worst 0.0055"
 *
 * against a 6b fit that targets 0.00641" out-of-sample. The fitter reached that
 * and the export threw away as much again — in one engine only. Two coefficients
 * were rounded to exactly zero. Emitting the JSON unchanged removes the whole
 * class of error.
 *
 * Any rename or reshape script.js wants (divisor n -> period H/n) happens
 * THERE, visibly, not in a formatter here.
 */

/**
 * The coefficient blocks, each from its OWN fit artifact. Same treatment —
 * verbatim, no formatter.
 */
const EXTRA_COEFFICIENT_SOURCES = [
  { file: 'meeus-lunar-tables.json', as: 'MEEUS_LONGITUDE_TERMS', pick: (j) => j.longitudeTerms.terms },
  { file: 'meeus-lunar-tables.json', as: 'MEEUS_LATITUDE_TERMS', pick: (j) => j.latitudeTerms.terms },
  { file: 'meeus-lunar-tables.json', as: 'MEEUS_DISTANCE_TERMS', pick: (j) => ({ meanKm: j.distanceTerms.meanKm, terms: j.distanceTerms.terms }) },
  // The fit (config + regimes) and its meta — NOT the `inputs` provenance stamp: the stamp
  // names what the export ran on (check:artifacts' business) and moves on every re-stamp;
  // the identity hash covers values. Measured: a stamp-only re-export moved COEFFICIENTS_HASH.
  { file: 'climate-formula-coefficients.json', as: 'CLIMATE_FORMULA_COEFFS', pick: (j) => ({ config: j.config, regimes: j.regimes, meta: j.meta }) },

  // From data/, not public/input/.
  //
  // THE SUBSET MATTERS (§2j). balance-presets.json is 262 KB and serves two
  // consumers: the website document needs the whole 767 -> 96 -> 51 reduction
  // narrative, while script.js's modal needs only the 15 curated preset rows —
  // ~2 KB. Emitting `presets` alone keeps the browser from carrying 260 KB it
  // never reads, and leaves one source of truth rather than a third copy.
  //
  // Its producer, balance-search.js (Step 7b), is a GENERATOR: it rewrites this
  // tracked file, and a plain inventory run of tools/verify/ once regenerated it
  // with real numeric drift. tools/verify/run-suite.mjs excludes it by name.

  // The ΔT correction stack. FOUR channels — Bond, Hallstatt, Jose5, Jose4 —
  // and Jose5/Jose4 are a COUPLED PAIR, so a 3-channel source cannot describe
  // the shipped stack. The superseded deltaT-3flag-fit.json is retired for
  // exactly that reason: it carried bond.cos_coeff_s = 165.927 against the
  // 145.595 actually shipped.
  { dir: 'data', file: 'deltaT-4flag-fit.json', as: 'DT_STACK', pick: (j) => j.shipped_coefficients },
  // The ΔT trend anchor at J2000 is the joint fit's OUTPUT and lives in the
  // fit's own artifact — it had sat in astro-reference.json (an INPUT file the N-body node
  // hashes wholesale), so every by-hand re-close that moved it by a µs cost the 26-min
  // N-body re-stamp. Readers: FIT.DT_ANCHOR.deltaTStartSeconds (never K.earthOrbital).
  { dir: 'data', file: 'deltaT-4flag-fit.json', as: 'DT_ANCHOR', pick: (j) => ({ deltaTStartSeconds: j.optimum.deltaTStart, usnoTargetLodSeconds: j.optimum.usno_target_lod_s }) },

  // The fourth ΔT driver, fitted separately (core-mantle swing, 2-kick damped
  // oscillation). Its own file, its own fitter — hence its own entry.
  {
    dir: 'data',
    file: 'core-mantle-resonator-stage1.json',
    as: 'DT_RESONATOR',
    // The divisor-era fields the stage-1 record still carries (T0_lattice_n; the tones' dn and
    // phase_convention, written on the retired unit) stay in the record and leave the embed —
    // nothing reads them (deltat/deep-time-chain.js reads T0_yr, Q, the kicks and the tones'
    // period_yr / phi_locked_rad / amp_s); plan 53 phase 4.
    pick: (j) => {
      const { T0_lattice_n: _n, drive_tones, ...rest } = j.proposed_shipped_coefficients.resonator;
      return { ...rest, drive_tones: (drive_tones || []).map(({ dn: _dn, phase_convention: _pc, ...t }) => t) };
    },
  },

  // (The ice-response fit, plan 68 C, left the embed at plan 70: the linear form is the diagnostic of the forward
  // and the home of the cited inception rule's years — climate/ice-response.cjs and data/ice-response-fit.json
  // stay, the registry reads the record; nothing in the package runs the form.)

  // The ice threshold fit (plan 70): the GIA channel's ice volume AHEAD of J2000 — Paillard's (1998) three-regime
  // model on the model's own smx65 of date, the shipped set ONLY (the source's five parameters, the window's
  // normalisation, the metre line, the state at J2000); the scores, the rules, the hindcast and the forward tables
  // stay in the record (the registry and the gate read them there). climate/ice-threshold-model.cjs evaluates it,
  // climate/gia-channel.cjs runs it from the J2000 state on the forecast forcing.
  { dir: 'data', file: 'ice-threshold-fit.json', as: 'ICE_THRESHOLD', pick: (j) => j.shipped },

  // The GIA-only present rate the GIA channel's slow mode is solved on: the POSTERIOR of the satellite-minus-melt
  // measure (the prior, gia-load-physics.json referees) and the eclipse record's profile likelihood over the ΔT fit
  // (packages/fitting/src/gia-rate-posterior.cjs; plan 69 F2's follow-up). The shipped block ONLY (the value, its σ);
  // the scan, the prior, the likelihood and the blind χ² stay in the record for the registry and the gate. OPTIONAL
  // on a first build: absent, the embed carries null and the chain refuses until the fitter has run (its scan runs the
  // ΔT fitter with the rate overridden, so it needs no posterior to exist).
  { dir: 'data', file: 'gia-rate-posterior.json', as: 'GIA_RATE_POSTERIOR', pick: (j) => j.shipped, optional: true },
];

/**
 * Every top-level block of the input JSON, classified. A block missing from this
 * map is an ERROR, not a default — silently including or excluding a new block
 * is exactly the failure this map exists to prevent.
 *
 * (`model-parameters.json` is a RETIRED input, doc 109 §23: `deepTime` is
 * ASSEMBLED below from its three homes; the world frame is the J2000
 * ecliptic, earth/frame-of-date; `foundational`'s scene epoch moved to
 * astro-reference `timeReference` at step 5; `moon` emptied across steps 2–3;
 * and `planets`' last leaf, the display names, is code —
 * planets/display-names.cjs — because a name is presentation, not a model
 * parameter. The literals gate fails if the file returns.)
 */
const CLASSIFICATION = {
  'astro-reference.json': {
    physicalConstants: 'anchor',
    earthOrbital: 'anchor',
    // Anchor, not presentation: earthDiameter yields R_EARTH_M for the physics
    // and sun/moon diameters give the radii the eclipse geometry uses. They are
    // measured reality, so a counterfactual over them is legitimate — "what if
    // the Moon were larger" is a real question this model can answer.
    bodyDiametersKm: 'anchor',
    cardinalPointAnchors: 'anchor',
    moonReference: 'anchor',
    moonMeeus: 'anchor',
    planetOrbitalElements: 'anchor',
    additionalBodiesReference: 'anchor',
    yearLengthRef: 'anchor',
    // Calendar/epoch definitions (J2000 JD, Julian century, Gregorian start).
    // Anchor, not presentation: j2000JD and julianCenturyDays parameterize the
    // Meeus T argument throughout the browser formulas.
    timeReference: 'anchor',

    // ── never injectable ────────────────────────────────────────────────────
    // Self-described: "Validation reference values for comparison".
    knownValues: 'target',
    // Re-anchors a published external curve (Espenak/Meeus ΔT) onto the model's
    // axis so the two can be plotted together. A comparison aid, never an input.
    externalCurveAnchors: 'target',
    // Consumed only by tools/verify/{inclination-optimization,inclination-verification}.
    laplaceLagrangeBounds: 'target',
    // Chapront et al. (2002) obliquity citation values — Model-vs-literature
    // comparison tables only (registry obliqChapront* keys), never an input.
    obliquityChapront2002: 'target',
    // Observed planetary spin-precession constants + obliquities (C-4 spin/
    // Cassini landscape citations, doc 109 §19) — comparison targets only.
    planetSpinObserved: 'target',
    // The planets' spin-channel INPUTS: J₂, C/MR², the IAU
    // pole and rotation rate, the regular satellites. Measured reality the
    // precession constant is DERIVED from (planets/spin-channel.cjs), so a
    // counterfactual over them is legitimate ("what if Saturn's moment of
    // inertia were the Ward–Hamilton band") — anchor, like planetOrbitalElements.
    planetSpinPhysical: 'anchor',
    // Cox & Chao dJ2/dt + the Peltier factor — a CITATION since plan 69: the GIA
    // channel runs on the load physics (gia-load-physics.json) and derives its own
    // J2000 rate; the registry quotes the observed satellite rate beside it.
    giaCoxChaoPeltier: 'target',
    // The ice-volume inventory (plan 26): the GIA channel's deep-time BASELINE
    // (deepTime.iceInventory, assembled below) — cited sea-level equivalents and
    // glaciation ages; a counterfactual over them is legitimate — anchor.
    giaIceInventory: 'anchor',
    // GRAIL/LLR lunar gravity citations (Williams 2014) — Cassini lab inputs
    // and registry keys; never model inputs.
    moonGrailWilliams2014: 'target',
    // Consumed only by tools/verify/ascending-node-*.
    ascendingNodesSouamiSouchay: 'target',
    // Feeds only trendError / directionMatch in script.js — compared against the
    // model's own computed trend, never an input to it.
    jplEclipticInclinationTrends: 'target',
    // Farside Table 10.1 reference phases. Consumed by the EIGENMODE_PHASES
    // dropdown in script.js (display options, never a model input) since 8.1.
    eigenmodePhasesLaplaceLagrange: 'target',
    // JPL SPICE 1900-2100 perihelion precession trends — comparison table only;
    // zero computational consumers (script.js keeps it on ASTRO_REFERENCE for
    // reference display).
    perihelionPrecessionRatesJPL: 'target',
    // Astropixels/Meeus June solstice JDs — feeds only the solstice validation
    // report, compared against the model's own solstice detection.
    juneSolsticeReference: 'target',

    // ── not physics ─────────────────────────────────────────────────────────
    // Self-described "visualization only"; zero consumers in tools/lib/constants.js.
    galaxyMotion: 'presentation',
  },
  // The GIA channel's load physics (plan 69): the cited Love numbers, the geometry
  // with its band, the Holocene plateau, the two referee quantities the slow mode is
  // SOLVED on, the solar tide's share of the braking torque — measured reality the
  // channel derives from (a counterfactual over them is legitimate: "what if the
  // glacial peaks were Mitrovica & Forte's −0.3 %"). The modern melt is a citation.
  'gia-load-physics.json': {
    giaLoadPhysics: 'anchor',
    giaModernMelt: 'target',
  },
};

const read = (f) => JSON.parse(readFileSync(join(IN, f), 'utf8'));
const readData = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));

/**
 * The deep-time block of DEFAULT_CONSTANTS — ASSEMBLED, not read (plan 11
 * step 1). Until then model-parameters.json carried it as a block of nine
 * leaves, three of which duplicated or derived from values with another
 * home. The leaves now come from where each belongs, and this is the ONE
 * assembly every runtime reads (the browser and the package through the
 * generated module, the Node twin tools/lib/constants.js through the same
 * module; `test:constants` pins the embed to these sources). The GIA
 * channel's load physics is its own block, DEFAULT_CONSTANTS.giaLoadPhysics
 * (public/input/gia-load-physics.json, plan 69; the retired leaves: doc 109 §23.3):
 *
 *   alpha1PerMa              astro-reference moonReference.moonRecessionAlpha1PerMa
 *                            (the LLR-anchored INPUT — an observation, anchor class)
 *   dtStackTaper*HalfwidthYr data/deltaT-4flag-fit.json shipped_taper — the
 *                            ΔT stack's application window rides the stack's
 *                            own artifact (its fitter writes it)
 *   iceInventory             astro-reference giaIceInventory (plan 26): the GIA
 *                            channel's deep-time baseline — the cited ice inventory
 *                            in metres of sea-level equivalent and the glaciation
 *                            ages, passed through as one block
 *
 * Key order is the former block's, so the emitted shape is unchanged (the
 * inventory block appended).
 * @param {Record<string, any>} astro @returns {Record<string, unknown>}
 */
function assembleDeepTime(astro) {
  const dtFit = readData('deltaT-4flag-fit.json');
  const need = (ok, what) => { if (!ok) throw new Error(`assembleDeepTime: ${what}`); };
  need(typeof astro.moonReference?.moonRecessionAlpha1PerMa === 'number', 'astro-reference moonReference.moonRecessionAlpha1PerMa is missing');
  need(dtFit.shipped_taper && typeof dtFit.shipped_taper.full_halfwidth_yr === 'number' && typeof dtFit.shipped_taper.total_halfwidth_yr === 'number',
    'data/deltaT-4flag-fit.json carries no shipped_taper — re-run the Step-7c fitter (DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --joint --write)');
  const ice = astro.giaIceInventory;
  for (const k of ['lgmSeaLevelDropM', 'presentIceSeaLevelM', 'greenlandSeaLevelM', 'nhGlaciationOnsetMa', 'nhGlaciationWidthMyr', 'eotMa', 'eotWidthMyr']) {
    need(typeof ice?.[k] === 'number', `astro-reference giaIceInventory.${k} is missing`);
  }
  return {
    alpha1PerMa: astro.moonReference.moonRecessionAlpha1PerMa,
    dtStackTaperFullHalfwidthYr: dtFit.shipped_taper.full_halfwidth_yr,
    dtStackTaperTotalHalfwidthYr: dtFit.shipped_taper.total_halfwidth_yr,
    iceInventory: {
      lgmSeaLevelDropM: ice.lgmSeaLevelDropM,
      presentIceSeaLevelM: ice.presentIceSeaLevelM,
      greenlandSeaLevelM: ice.greenlandSeaLevelM,
      nhGlaciationOnsetMa: ice.nhGlaciationOnsetMa,
      nhGlaciationWidthMyr: ice.nhGlaciationWidthMyr,
      eotMa: ice.eotMa,
      eotWidthMyr: ice.eotWidthMyr,
    },
  };
}

// ── The Earth–Moon distance history — a CITED PHYSICAL INPUT (plan 12, option A) ──
// Source: data/astrogeo22-earth-moon.json — Farhat, Auclair-Desrotour, Boué &
// Laskar 2022 (A&A 665, L1), the AstroGeo22 ephemeris, imported VERBATIM by
// tools/pipeline/import-astrogeo22.js (governed: inputs block + PROVENANCE).
// Embedded here so the package, the browser and the Node twin read ONE table
// (deltat/moon-distance-history reads the distance column as the ratio
// a(t)/a(0) on the model's own J2000 anchor). Same two-gate guard as the chain
// artifact: check:artifacts pins artifact ↔ source, this module's staleness
// check pins embed ↔ artifact. The distance columns and the mean-obliquity
// column are embedded — both READ (the distance as the ratio
// a(t)/a(0); the obliquity as cos ε̄(t)/cos ε̄(0) on the
// precession rate of date, earth/mean-obliquity-history); the solution's LOD
// and precession columns stay in the data file as the cross-check they are.
const MOON_DISTANCE_PATH = join(ROOT, 'data/astrogeo22-earth-moon.json');
const OUT_MOON_DISTANCE = join(ROOT, 'packages/physics/src/deltat/moon-distance-artifact.cjs');

function buildMoonDistanceArtifact() {
  const raw = readFileSync(MOON_DISTANCE_PATH, 'utf8');
  const art = JSON.parse(raw);
  const c = art.columns;
  const payload = {
    source: { citation: art.source.citation, doi: art.source.doi, distributor: art.source.distributor, fileSha256: art.source.fileSha256 },
    earthRadiusKm: art.earthRadiusKm,
    ageStepMa: art.ageStepMa,
    spanMa: art.spanMa,
    ageMa: c.ageMa,
    aEarthRadii: c.aEarthRadii,
    aMinEarthRadii: c.aMinEarthRadii,
    aMaxEarthRadii: c.aMaxEarthRadii,
    // the solution's mean obliquity — the second column the model READS
    obliquityDeg: c.obliquityDeg,
    obliquityMinDeg: c.obliquityMinDeg,
    obliquityMaxDeg: c.obliquityMaxDeg,
  };
  // Hashed over the PAYLOAD the package ships, not the raw file: the artifact's inputs
  // stamp (the importer script's hash) is provenance, not identity.
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return { hash, payload };
}

function emitMoonDistanceArtifact({ hash, payload }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source: data/astrogeo22-earth-moon.json — the AstroGeo22 lunar ephemeris
 * (Farhat, Auclair-Desrotour, Boué & Laskar 2022, A&A 665, L1), the model's
 * CITED Earth–Moon distance history (plan 12 option A): age 0 → ${payload.spanMa} Ma at
 * ${payload.ageStepMa} Myr, the semi-major axis in Earth radii (R⊕ = ${payload.earthRadiusKm} km)
 * with its uncertainty interval, and the solution's mean obliquity with its
 * interval, VERBATIM. deltat/moon-distance-history reads the distance as the
 * ratio a(t)/a(0) on the model's own J2000 anchor; earth/mean-obliquity-history
 * reads the obliquity as cos ε̄(t)/cos ε̄(0) on the precession rate of date
 * (the cited input). Two gates guard
 * the chain: check:artifacts pins artifact ↔ source file, generate.mjs check
 * mode pins this embed ↔ artifact. CJS for the .cjs deep-time consumers.
 */
'use strict';

const MOON_DISTANCE_ARTIFACT_HASH = ${JSON.stringify(hash)};

const MOON_DISTANCE_ARTIFACT = Object.freeze(${JSON.stringify(payload)});

module.exports = { MOON_DISTANCE_ARTIFACT, MOON_DISTANCE_ARTIFACT_HASH };
`;
}

// ── The GIA channel's ice-load records and its forecast forcing — CITED and MODEL-OWN INPUTS (plan 69) ──
// The load the channel responds to: the sea-level stack (Spratt & Lisiecki 2016, data/spratt-lisiecki-2016-sea-level.txt,
// the long PC1 column, 0–800 ka) and the LR04 benthic stack (Lisiecki & Raymo 2005, data/lr04-stack.txt, 0–5.32 Ma) —
// embedded VERBATIM so the package, the browser and the Node twin read ONE table (climate/gia-channel.cjs maps LR04 onto
// the stack's metres by its own least-squares line at construction). The forecast's forcing: the model's own orbital
// histories ahead of J2000 (data/model-orbital-histories-forward.json, +1 Myr) with the last 10 kyr of the past export
// (data/t7-model-orbital-histories.json — the continuity rows), ONE column — smx65, the summer-maximum insolation the
// threshold model reads (plan 70) —, the measured CO₂ (public/input/epica-co2-data.json whole;
// public/input/cenco2pip-data.json to 1 Ma, the relaxation's warm-up) and the cited scenarios
// (public/input/co2-scenarios.json) — the one-home evaluator (climate/ice-threshold-model.cjs) runs on exactly these,
// so the channel's forward ≡ the fit artifact's forward table. check:artifacts pins the governed JSON sources; this
// module's check mode pins the embeds ↔ their sources.
const ICE_LOAD_SEA_LEVEL_PATH = join(ROOT, 'data/spratt-lisiecki-2016-sea-level.txt');
const ICE_LOAD_LR04_PATH = join(ROOT, 'data/lr04-stack.txt');
const OUT_ICE_LOAD = join(ROOT, 'packages/physics/src/climate/ice-load-artifact.cjs');
const OUT_FORECAST = join(ROOT, 'packages/physics/src/climate/forecast-artifact.cjs');
const FORECAST_PAST_REACH_YR = -10000;   // the past rows the forecast's lagged orbital terms read (the lag's reach is 20 kyr at most... the fit's is 4)
const FORECAST_CO2_COARSE_REACH_KYR = 1000;

function buildIceLoadArtifact() {
  const seaLevel = { ageKyr: [], metres: [] };
  for (const line of readFileSync(ICE_LOAD_SEA_LEVEL_PATH, 'utf8').split('\n')) {
    if (line.startsWith('#') || line.startsWith('age_')) continue;
    const p = line.trim().split(/\s+/);
    if (p.length < 6) continue;
    const a = Number(p[0]), v = Number(p[5]);
    if (Number.isFinite(a) && Number.isFinite(v)) { seaLevel.ageKyr.push(a); seaLevel.metres.push(v); }
  }
  const lr04 = { ageKyr: [], permil: [] };
  for (const line of readFileSync(ICE_LOAD_LR04_PATH, 'utf8').split('\n')) {
    const p = line.trim().split(/\s+/);
    if (p.length < 2) continue;
    const a = Number(p[0]), v = Number(p[1]);
    if (Number.isFinite(a) && Number.isFinite(v)) { lr04.ageKyr.push(a); lr04.permil.push(v); }
  }
  const payload = {
    source: {
      seaLevel: 'Spratt, R.M. & Lisiecki, L.E. (2016), A Late Pleistocene sea level stack, Climate of the Past 12, 1079–1092 — the long PC1 column (SeaLev_longPC1), metres relative to present, 0–800 ka at 1 kyr',
      lr04: 'Lisiecki, L.E. & Raymo, M.E. (2005), A Pliocene–Pleistocene stack of 57 globally distributed benthic δ¹⁸O records, Paleoceanography 20, PA1003 — the stack, ‰, 0–5320 ka',
    },
    seaLevel, lr04,
  };
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return { hash, payload };
}

function emitIceLoadArtifact({ hash, payload }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * The GIA channel's ICE-LOAD records (plan 69): the sea-level stack (Spratt &
 * Lisiecki 2016, long PC1, 0–800 ka, metres relative to present) and the LR04
 * benthic stack (Lisiecki & Raymo 2005, ‰, 0–5320 ka), VERBATIM from
 * data/spratt-lisiecki-2016-sea-level.txt and data/lr04-stack.txt.
 * climate/gia-channel.cjs reads the stack as the ice above present (−SL) and
 * maps LR04 onto its metres by its own least-squares line. generate.mjs check
 * mode pins this embed ↔ the two records. CJS for the .cjs consumers.
 */
'use strict';

const ICE_LOAD_ARTIFACT_HASH = ${JSON.stringify(hash)};

const ICE_LOAD_ARTIFACT = Object.freeze(${JSON.stringify(payload)});

module.exports = { ICE_LOAD_ARTIFACT, ICE_LOAD_ARTIFACT_HASH };
`;
}

function buildForecastArtifact() {
  const past = readData('t7-model-orbital-histories.json');
  const fwd = readData('model-orbital-histories-forward.json');
  // ONLY the column the channel READS (plan 70: the threshold model on smx65 of date — the linear response's design
  // row on e, ε and e·sin ϖ is retired). The embed is declared by TOKENS by the spin and lunar banks, so every copied
  // leaf is a leaf whose last digit can re-stale 4 h of banks: three unread columns did exactly that (plan 78's rounds).
  const forcing = { t_yr_from_j2000: [], smx65_wm2: [] };
  const push = (src, i) => { forcing.t_yr_from_j2000.push(src.t_yr_from_j2000[i]); forcing.smx65_wm2.push(src.smx65_wm2[i]); };
  for (let i = 0; i < past.t_yr_from_j2000.length; i++) if (past.t_yr_from_j2000[i] >= FORECAST_PAST_REACH_YR) push(past, i);
  for (let i = 0; i < fwd.t_yr_from_j2000.length; i++) if (fwd.t_yr_from_j2000[i] > 0) push(fwd, i);
  const epicaRaw = read('epica-co2-data.json'), cenRaw = read('cenco2pip-data.json'), scenRaw = read('co2-scenarios.json');
  const meltRaw = read('committed-sea-level-rise.json');   // plan 70 §7 piece 6b: the committed melt per cumulative emission (Van Breedam 2020; Winkelmann 2015)
  const cenco2pip = { age_kyr_BP: [], co2_ppm: [] };
  for (let i = 0; i < cenRaw.age_kyr_BP.length; i++) if (cenRaw.age_kyr_BP[i] <= FORECAST_CO2_COARSE_REACH_KYR) { cenco2pip.age_kyr_BP.push(cenRaw.age_kyr_BP[i]); cenco2pip.co2_ppm.push(cenRaw.co2_ppm[i]); }
  const payload = {
    source: {
      forcing: `the model's own orbital histories: data/t7-model-orbital-histories.json (the rows from ${FORECAST_PAST_REACH_YR} yr) and data/model-orbital-histories-forward.json (0 … +1 Myr at 1 kyr) — the summer-maximum insolation at 65° N of date, the one column the threshold model reads (plan 70)`,
      epica: `${epicaRaw.source} (${epicaRaw.doi})`,
      cenco2pip: `${cenRaw.source} (${cenRaw.doi}) — the bins to ${FORECAST_CO2_COARSE_REACH_KYR} ka`,
      scenarios: 'public/input/co2-scenarios.json — the cited CO₂ scenarios ahead of J2000',
      committedMelt: 'public/input/committed-sea-level-rise.json — the committed multi-millennial land-ice loss per cumulative emission (Van Breedam, Goelzer & Huybrechts 2020 Tables 1 and A3; the time course on their and Winkelmann et al. 2015\'s stated timings)',
    },
    forcing,
    co2: {
      epica: { age_kyr_BP: epicaRaw.age_kyr_BP, co2_ppm: epicaRaw.co2_ppm },
      cenco2pip,
      scenarios: strip(scenRaw),
    },
    committedMelt: strip(meltRaw),
  };
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return { hash, payload };
}

function emitForecastArtifact({ hash, payload }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * The GIA channel's FORECAST forcing (plan 69 C; plan 70's driver): the
 * model's own orbital histories ahead of J2000 with the last 10 kyr of the
 * past export — the summer-maximum insolation at 65° N of date, the one
 * column the threshold model reads —, the measured CO₂ (EPICA whole,
 * CenCO2PIP to 1 Ma) and the cited CO₂
 * scenarios, VERBATIM from their records. climate/ice-threshold-model.cjs runs
 * the threshold model from its recorded J2000 state (FITTED_COEFFICIENTS.
 * ICE_THRESHOLD) on exactly these, so the channel's forward ≡ the fit
 * artifact's forward table. generate.mjs check mode pins this embed ↔ its
 * sources; check:artifacts pins the governed JSON sources.
 */
'use strict';

const FORECAST_ARTIFACT_HASH = ${JSON.stringify(hash)};

const FORECAST_ARTIFACT = Object.freeze(${JSON.stringify(payload)});

module.exports = { FORECAST_ARTIFACT, FORECAST_ARTIFACT_HASH };
`;
}

/** Walk a block, dropping `_`-prefixed documentation keys. */
const strip = (v) => {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v).filter(([k]) => !k.startsWith('_')).map(([k, x]) => [k, strip(x)]),
    );
  }
  return v;
};

/** Stable key order so the hash depends on values, not on JSON.stringify order. */
const canonical = (v) => {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]));
  }
  return v;
};

function build() {
  const included = {};
  const reference = {};
  const excluded = {};
  const problems = [];

  for (const [file, classes] of Object.entries(CLASSIFICATION)) {
    const json = read(file);
    const blocks = Object.keys(json).filter((k) => !k.startsWith('_'));

    for (const b of blocks) {
      const cls = classes[b];
      if (!cls) { problems.push(`${file}: block "${b}" is UNCLASSIFIED — add it to CLASSIFICATION`); continue; }
      if (cls === 'parameter' || cls === 'anchor') included[b] = strip(json[b]);
      else {
        excluded[b] = cls;
        // Excluded from the INJECTABLE context, but still emitted — as a
        // separate export. Not injectable and single-sourced are different
        // properties, and conflating them left 36 values duplicated as
        // literals in script.js with nothing keeping them in step.
        reference[b] = strip(json[b]);
      }
    }
    for (const b of Object.keys(classes)) {
      if (!blocks.includes(b)) problems.push(`${file}: classified block "${b}" no longer exists — remove it`);
    }
  }
  // the assembled block — injectable, hashed with the rest
  if ('deepTime' in included) problems.push('astro-reference.json: block "deepTime" returned — it is ASSEMBLED here (assembleDeepTime); its leaves have their own homes');
  else included.deepTime = assembleDeepTime(read('astro-reference.json'));

  // Hashed over the INJECTABLE set only. Reference data is not part of the
  // model's identity: changing a validation bound does not make it a different
  // model, and a counterfactual cannot alter it.
  const hash = createHash('sha256')
    .update(JSON.stringify(canonical(included)))
    .digest('hex')
    .slice(0, 16);

  return { included, reference, excluded, problems, hash };
}

const countLeaves = (o) =>
  Object.values(o).reduce((n, v) => n + (v && typeof v === 'object' ? countLeaves(v) : 1), 0);

function emitJs({ included, reference, excluded, hash }) {
  const blocks = Object.keys(included).sort();
  const refBlocks = Object.keys(reference).sort();
  const exNote = Object.entries(excluded)
    .map(([b, c]) => ` *   ${b.padEnd(32)} ${c}`)
    .join('\n');

  const refSection = `
/**
 * Validation targets and presentation data — SINGLE-SOURCED BUT NOT INJECTABLE.
 *
 * These are deliberately absent from DEFAULT_CONSTANTS. \`createModel\` never
 * accepts them, so a counterfactual cannot move the goalposts it is judged by:
 * laplaceLagrangeBounds is the bound Saturn fails in verify-laws (44/45), and
 * making it injectable would let that documented failure be configured away.
 *
 * They are still emitted, because "must not be injectable" and "may be
 * duplicated as literals" are different claims. Before this export existed,
 * script.js carried its own copies of all of them with nothing keeping the two
 * in step — they happened to agree, by nobody's design.
 *
 * @type {Readonly<Record<string, unknown>>}
 */
export const REFERENCE_DATA = Object.freeze({
${refBlocks.map((b) => `  ${b}: ${JSON.stringify(reference[b], null, 2).split('\n').join('\n  ')},`).join('\n')}
});
`;

  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source of truth: public/input/astro-reference.json (the retired input file:
 * doc 109 §23); the deepTime block is ASSEMBLED from astro-reference.json
 * (moonReference.moonRecessionAlpha1PerMa, giaCoxChaoPeltier),
 * and data/deltaT-4flag-fit.json shipped_taper; the GIA channel's load physics
 * is its own file, public/input/gia-load-physics.json (plan 69).
 * Classification and rationale: tools/constants/generate.mjs
 *
 * Two exports, deliberately separate (§2d):
 *
 *   DEFAULT_CONSTANTS  free parameters + measured anchors. INJECTABLE — this is
 *                      the counterfactual surface, and what the hash covers.
 *   REFERENCE_DATA     validation targets + presentation. Single-sourced so
 *                      nothing duplicates them, but NOT injectable:
${exNote}
 *
 * @typedef {typeof DEFAULT_CONSTANTS} GeneratedConstants
 */

/**
 * Content hash of the values below, over a key-sorted canonical form. Responses
 * carry it so a counterfactual is reproducible (§2d).
 * @type {string}
 */
export const CONSTANTS_HASH = ${JSON.stringify(hash)};

/** @type {Readonly<Record<string, unknown>>} */
export const DEFAULT_CONSTANTS = Object.freeze({
  hash: ${JSON.stringify(hash)},
${blocks.map((b) => `  ${b}: ${JSON.stringify(included[b], null, 2).split('\n').join('\n  ')},`).join('\n')}
});
${refSection}`;
}

/**
 * The TypeScript type of a JSON value, rendered structurally (object shapes
 * recurse; homogeneous arrays by element type; a nested/object array takes
 * its first element's shape — the JSON here is homogeneous by construction).
 * Shared by the constants and the coefficients declarations so both
 * boundaries carry the same precision.
 * @param {unknown} v @param {string} [ind] @returns {string}
 */
function tsTypeOf(v, ind = '  ') {
  if (Array.isArray(v)) {
    if (!v.length) return 'unknown[]';
    const prims = v.every((x) => x === null || typeof x !== 'object');
    if (prims) {
      const kinds = [...new Set(v.map((x) => (x === null ? 'null' : typeof x)))].sort();
      // a short numeric array is a TUPLE in this codebase's conventions
      // ([div, sin, cos] harmonics rows, [lo, hi] pairs) — the factories'
      // JSDoc types them so; a tuple is assignable to number[] regardless
      if (kinds.length === 1 && kinds[0] === 'number' && v.length >= 2 && v.length <= 4) {
        return `[${v.map(() => 'number').join(', ')}]`;
      }
      return kinds.length === 1 ? `${kinds[0]}[]` : `Array<${kinds.join(' | ')}>`;
    }
    return `Array<${tsTypeOf(v[0], ind)}>`;
  }
  if (v === null) return 'null';
  if (typeof v === 'object') {
    const inner = Object.entries(v)
      .map(([k, x]) => `${ind}  ${JSON.stringify(k)}: ${tsTypeOf(x, `${ind}  `)};`)
      .join('\n');
    return `{\n${inner}\n${ind}}`;
  }
  return typeof v;
}

function emitDts({ included, reference, hash }) {
  const t = tsTypeOf;
  const body = Object.keys(included).sort()
    .map((b) => `  readonly ${b}: ${t(included[b])};`)
    .join('\n');

  return `// GENERATED — do not edit. Regenerate: node tools/constants/generate.mjs --write
// Gives the TypeScript website full type safety at the boundary (§2g) while
// packages/physics stays JavaScript.

export declare const CONSTANTS_HASH: ${JSON.stringify(hash)};

export declare const DEFAULT_CONSTANTS: {
  readonly hash: ${JSON.stringify(hash)};
${body}
};

// Validation targets and presentation data. Single-sourced, NOT injectable —
// createModel does not accept these (§2d).
export declare const REFERENCE_DATA: {
${Object.keys(reference).sort().map((b) => `  readonly ${b}: ${t(reference[b])};`).join('\n')}
};
`;
}

/**
 * The model's identity labels — the version label and the preprint DOI — in
 * their own generated module (OUT_VERSION). Single source: model-version.json.
 */
function emitVersionJs() {
  const version = read('model-version.json');
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * The model's identity labels — single source: public/input/model-version.json.
 * Deliberately NOT in generated.js: the deep records fingerprint that file by
 * its tokens, and a label moves without the physics (doc 111, "the price of a
 * comment in a hashed file"). No record declares this module.
 */

/** Model version label (§10 two-axis scheme). */
export const MODEL_VERSION = ${JSON.stringify(version.modelVersion)};

/** Canonical preprint DOI. */
export const PREPRINT_DOI = ${JSON.stringify(version.preprintDoi)};
`;
}

function emitVersionDts() {
  return `// GENERATED — do not edit. Regenerate: node tools/constants/generate.mjs --write

export declare const MODEL_VERSION: string;

export declare const PREPRINT_DOI: string;
`;
}

/** Emit the fitted coefficients verbatim, with their own content hash. */
function buildCoefficients() {
  const out = {};
  for (const { dir, file, as, pick, optional } of EXTRA_COEFFICIENT_SOURCES) {
    let json;
    try {
      json = dir ? JSON.parse(readFileSync(join(ROOT, dir, file), 'utf8')) : read(file);
    } catch (e) {
      if (optional && e && e.code === 'ENOENT') { console.warn(`  ⚠ ${dir}/${file} absent — ${as} embedded as null (the fitter that writes it has not run)`); out[as] = null; continue; }
      throw e;
    }
    out[as] = strip(pick(json));
  }
  const hash = createHash('sha256')
    .update(JSON.stringify(canonical(out)))
    .digest('hex')
    .slice(0, 16);
  return { out, hash };
}

// ── the engine-D chain artifact (P5/K4.6c) ──────────────────────────────────
// Source of truth: data/nbody-secular-frequencies.json — GENERATOR-OWNED by
// tools/verify/nbody-secular.js and guarded artifact↔engine by check:artifacts.
// THIS embed guards the second leg, embed↔artifact: the browser scene renders
// the Keplerian flag path from this module (script.js cannot fs-read, and a
// runtime fetch would break offline === hosted). Emitted VERBATIM (the
// coefficients rounding lesson); lifecycle = pipeline output, like §2j.
const CHAIN_ARTIFACT_PATH = join(ROOT, 'data/nbody-secular-frequencies.json');
const OUT_CHAIN = join(ROOT, 'packages/physics/src/planets/chain-artifact.js');

function buildChainArtifact() {
  // The embed is the artifact MINUS its `inputs` provenance stamp, its identity hash of that
  // payload: identity hashes cover VALUES. Hashed over the raw file, CHAIN_ARTIFACT_HASH moved
  // on a stamp-only re-run of the N-body trio (f5e1ccdd → ebcbfc2e at 4dea5e65; doc 111 §1.53).
  const art = JSON.parse(readFileSync(CHAIN_ARTIFACT_PATH, 'utf8'));
  delete art.inputs;
  const hash = createHash('sha256').update(JSON.stringify(art)).digest('hex').slice(0, 16);
  return { art, hash };
}

function emitChainArtifact({ art, hash }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source: data/nbody-secular-frequencies.json (the governed engine-D
 * artifact), emitted VERBATIM. Two gates guard the two legs of the causal
 * chain: check:artifacts pins artifact ↔ engine (input hashes name the
 * regeneration command), this module's staleness check pins embed ↔ artifact.
 * A changed planet mass therefore propagates engine → artifact → here → the
 * browser scene, or a gate goes red.
 */

/** @type {string} */
export const CHAIN_ARTIFACT_HASH = ${JSON.stringify(hash)};

/** @type {Readonly<Record<string, unknown>>} */
export const CHAIN_ARTIFACT = Object.freeze(${JSON.stringify(art)});
`;
}

// ── the deep-time Earth-z mode table (engine-switch Stage B, T5d-(d)) ──────
// Source: data/nbody-deep-secular-modes.json — GENERATOR-OWNED by
// tools/verify/deep-secular-modes.js and guarded artifact↔engine by
// check:artifacts. THIS embed guards embed↔artifact exactly like the chain
// artifact above. The J2000 anchor pair (e, ϖ) is JOINED at emission time
// from the secular series' own J2000 node (bodies.earth.zAnchorJ2000 — the
// MEAN element, plan 21; the inclination/node pair from the chain artifact's
// j2000AnchorElements) — the anchors' ONE home — so the anchored evaluator
// form needs no retyped value. Emitted as CJS:
// the lunar-chain consumers (moon/*.cjs) are CommonJS modules.
const DEEP_MODES_PATH = join(ROOT, 'data/nbody-deep-secular-modes.json');
const OUT_DEEP_MODES = join(ROOT, 'packages/physics/src/moon/deep-modes-artifact.cjs');

// D6: the Earth λ̇ channel (sidereal year of date) — the ONLY slice of the
// 8 MB secular-series artifact the package embeds (~200 KB at its own
// 2-kyr cadence). Same two-gate guard as the deep-modes embed:
// check:artifacts pins artifact ↔ engine, generate.mjs check pins
// embed ↔ artifact.
const SECULAR_SERIES_PATH = join(ROOT, 'data/nbody-secular-series.json');
const OUT_SIDEREAL = join(ROOT, 'packages/physics/src/earth/sidereal-channel-artifact.cjs');

function buildSiderealChannel() {
  const art = JSON.parse(readFileSync(SECULAR_SERIES_PATH, 'utf8'));
  const eb = art.bodies.earth;
  if (!Array.isArray(eb.lamDotRel) || !eb.lamDotStepYr) {
    throw new Error('secular-series artifact carries no λ̇ channel — regenerate it first (node tools/verify/secular-series.js --write)');
  }
  const payload = {
    t0Yr: art.t0Yr,
    stepYr: eb.lamDotStepYr,
    windowYr: eb.lamDotWindowYr,
    lamDotRel: eb.lamDotRel,
    meta: {
      dumpSha256: art.meta.dumpSha256,
      source: 'data/nbody-secular-series.json bodies.earth.lamDotRel (verbatim)',
      chaprontGate: art.verdict.siderealYear ? art.verdict.siderealYear.maxAbsDiffS : null,
    },
  };
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return { hash, payload };
}

function emitSiderealChannel({ hash, payload }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source: data/nbody-secular-series.json bodies.earth.lamDotRel — the
 * D6 mean-longitude-rate ratio to J2000 (planetary epoch drift, from the
 * model's own constant-GM ±10 Myr run; the least-squares quadratic slope
 * of the unwrapped L over the window named in windowYr, own 2-kyr cadence,
 * ratio ≡ 1 at the J2000 node). The sidereal-year-of-date data source
 * for createSiderealYearChannel: T_sid(y) = massLossLaw(y)/lamDotRel(y).
 * Cross-validated against the Chapront polynomial by the generator's
 * banked refuse-gate (verdict.siderealYear). Two gates guard the chain:
 * check:artifacts pins artifact ↔ engine; generate.mjs check mode pins
 * this embed ↔ artifact. CJS for the .cjs channel consumer.
 */
'use strict';

const SIDEREAL_CHANNEL_ARTIFACT_HASH = ${JSON.stringify(hash)};

const SIDEREAL_CHANNEL_ARTIFACT = Object.freeze(${JSON.stringify(payload)});

module.exports = { SIDEREAL_CHANNEL_ARTIFACT, SIDEREAL_CHANNEL_ARTIFACT_HASH };
`;
}

// The Sun planetary completion's embedded data: the planets'
// J2000 sidereal mean motions — the completion's CARRIERS — and the
// e-vectors of date of Venus, Earth, Mars and Jupiter on a 1-kyr grid over
// ±50 kyr — the D'Alembert long-period rows' amplitude/phase inputs. Both
// from the ONE governed series artifact (verdict.planetLamDot and the
// bodies' zQ/zP, ecliptic J2000), so an artifact-less createModel() and the
// browser before its async series load compute the IDENTICAL Sun (the plan
// 06 R1 trap class). Same two-gate guard as the sidereal embed.
const OUT_SUN_COMPLETION = join(ROOT, 'packages/physics/src/eclipse/sun-completion-artifact.cjs');
const SUN_COMPLETION_ECC_BODIES = ['venus', 'earth', 'mars', 'jupiter'];
const SUN_COMPLETION_ECC_HALF_YR = 50000;
const SUN_COMPLETION_ECC_STEP_YR = 1000;

function buildSunCompletionArtifact() {
  const art = JSON.parse(readFileSync(SECULAR_SERIES_PATH, 'utf8'));
  const rows = art.verdict && art.verdict.planetLamDot && art.verdict.planetLamDot.rows;
  if (!Array.isArray(rows)) throw new Error('secular-series artifact carries no planet λ̇ rows — regenerate it first (node tools/verify/secular-series.js --write)');
  /** @type {Record<string, number>} */
  const planetLamDotJ2000DegPerYr = {};
  for (const r of rows) planetLamDotJ2000DegPerYr[r.body] = r.lamDotJ2000DegPerYr;
  /** @type {Record<string, {zQ: number[], zP: number[]}>} */
  const eccVectors = {};
  for (const body of SUN_COMPLETION_ECC_BODIES) {
    const b = art.bodies[body];
    const zQ = [], zP = [];
    for (let t = -SUN_COMPLETION_ECC_HALF_YR; t <= SUN_COMPLETION_ECC_HALF_YR; t += SUN_COMPLETION_ECC_STEP_YR) {
      const x = (t - art.t0Yr) / b.stepYr, i = Math.round(x);
      if (Math.abs(x - i) > 1e-9 || i < 0 || i >= b.zQ.length) throw new Error(`secular-series artifact: no ${body} node at t = ${t} yr for the Sun-completion embed`);
      zQ.push(b.zQ[i]); zP.push(b.zP[i]);
    }
    eccVectors[body] = { zQ, zP };
  }
  const payload = {
    planetLamDotJ2000DegPerYr,
    eccVectors: { t0Yr: -SUN_COMPLETION_ECC_HALF_YR, stepYr: SUN_COMPLETION_ECC_STEP_YR, bodies: eccVectors },
    meta: {
      dumpSha256: art.meta.dumpSha256,
      source: 'data/nbody-secular-series.json verdict.planetLamDot (J2000 sidereal mean motions) + bodies.<X>.zQ/zP at the 1-kyr nodes (ecliptic J2000, verbatim)',
    },
  };
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return { hash, payload };
}

function emitSunCompletionArtifact({ hash, payload }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source: data/nbody-secular-series.json — the Sun planetary completion's
 * embedded data: planetLamDotJ2000DegPerYr, the planets' J2000
 * sidereal mean motions from the model's own ±10-Myr run (the completion's
 * CARRIERS; the former carriers were the planet records' rounded of-date
 * periods minus p₀ — Venus 4.1″/yr, Jupiter 1.7″/yr off the run's own
 * motion); and eccVectors, the e·e^{iϖ} of Venus, Earth, Mars and Jupiter on
 * a 1-kyr grid over ±50 kyr (ecliptic J2000) — the D'Alembert long-period
 * rows' amplitude and phase of date. Earth's carrier stays the framework
 * sidereal year (the D6 ratio-only doctrine for the run's absolute Earth
 * rate). Two gates guard the chain: check:artifacts pins artifact ↔ engine;
 * generate.mjs check mode pins this embed ↔ artifact. CJS for the .cjs
 * completion consumer.
 */
'use strict';

const SUN_COMPLETION_ARTIFACT_HASH = ${JSON.stringify(hash)};

const SUN_COMPLETION_ARTIFACT = Object.freeze(${JSON.stringify(payload)});

module.exports = { SUN_COMPLETION_ARTIFACT, SUN_COMPLETION_ARTIFACT_HASH };
`;
}

function buildDeepModes(chainArt) {
  const art = JSON.parse(readFileSync(DEEP_MODES_PATH, 'utf8'));
  const anchor = chainArt.art.j2000AnchorElements.earth;
  // The SLOPE anchor (deep-ecc-channel.cjs): the run's own J2000 z-rate,
  // read from the banked ±10-Myr series the mode table compresses — the
  // series' one home, a ±1-cadence-step central difference at the J2000
  // node (measured: the table's own ė was 19 % steep, the series' is the
  // run's) — and the taper the arguments' rate anchors ride, so the
  // three engines build the identical channel from the embed alone.
  const series = JSON.parse(readFileSync(SECULAR_SERIES_PATH, 'utf8'));
  const eb = series.bodies.earth;
  const i0 = Math.round((0 - series.t0Yr) / eb.stepYr);
  if (!(i0 > 0 && i0 + 1 < eb.zQ.length && series.t0Yr + i0 * eb.stepYr === 0)) {
    throw new Error('secular-series artifact: no J2000 node for the z-rate anchor — regenerate it first (node tools/verify/secular-series.js --write)');
  }
  // Plan 21: the e/ϖ anchor is the series' OWN J2000 node — the 1-kyr-boxcar
  // MEAN element the generator writes as zAnchorJ2000 — not the chain's
  // osculating snapshot; the inclination/node pair stays the chain's.
  if (!(eb.zAnchorJ2000 && Number.isFinite(eb.zAnchorJ2000.e) && Number.isFinite(eb.zAnchorJ2000.lonPeriEclipticDeg))) {
    throw new Error('secular-series artifact: bodies.earth.zAnchorJ2000 absent — regenerate it first (node tools/verify/secular-series.js --write)');
  }
  const anchorZDotPerYr = [
    (eb.zQ[i0 + 1] - eb.zQ[i0 - 1]) / (2 * eb.stepYr),
    (eb.zP[i0 + 1] - eb.zP[i0 - 1]) / (2 * eb.stepYr),
  ];
  // (the slope anchor's taper is the lunar arguments' recorded completion
  // taper — ONE home, @essrt/physics moon/arguments.cjs)
  const slopeTaperYears = SECULAR_COMPLETION_TAPER_YEARS;
  const payload = {
      meta: withoutRunNotes(art.meta),   // the table's provenance of record (integrator, span, cadence) minus its run notes
      verdict: art.verdict,
      earthZ: art.modes.earth.z,
      // C-3: the deep ζ table + the plane anchors join the embed so the
      // browser's published-ε surfaces (VFP chart, panel row) can build the
      // obliquity hybrid from the same one-home factory.
      earthZeta: art.modes.earth.zeta,
      // the era ζ tier (its OWN 8-term extraction): the of-date panel
      // readout's tier — measured 0.3″ rms vs IAU-2006 over 1900–2100
      earthZetaEra: art.earthZetaEra,
      // C-4 "labels' spin lines return" (plan 02 design; doc 109 §19):
      // the leading proper ζ mode per planet in ″/yr — the engine's own
      // s-lines the zoom labels quote beside the cited observed spin
      // rates. SAME recipe as the deepNode*ArcsecPerYr registry keys:
      // strongest non-constant mode by amplitude.
      planetLeadingZetaArcsecPerYr: Object.fromEntries(
        Object.keys(art.modes).map((p) => {
          const m = art.modes[p].zeta
            .filter((x) => Math.abs(x.omegaRadPerYr) > 1e-9)
            .sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))[0];
          return [p, (m.omegaRadPerYr * 180 / Math.PI) * 3600];
        })),
      // D5 (the deep-time planet elements): the seven planets' FULL z and ζ
      // mode tables, verbatim — the beyond-±10-Myr TAIL for the series-
      // driven element override (the same role earthZ/earthZeta play for
      // the obliquity hybrid). Few KB; sane where the era chain's
      // extrapolation blows up (the owner-found ring failure).
      planetZ: Object.fromEntries(
        Object.keys(art.modes).filter((p) => p !== 'earth')
          .map((p) => [p, art.modes[p].z])),
      planetZeta: Object.fromEntries(
        Object.keys(art.modes).filter((p) => p !== 'earth')
          .map((p) => [p, art.modes[p].zeta])),
      anchorE: eb.zAnchorJ2000.e,
      anchorPeriEclipticDeg: eb.zAnchorJ2000.lonPeriEclipticDeg,
      anchorInclEclipticDeg: anchor.inclEclipticDeg,
      anchorAscNodeEclipticDeg: anchor.ascNodeEclipticDeg,
      // the slope anchor pair (see above): [d(e·cos ϖ)/dt, d(e·sin ϖ)/dt] per year
      anchorZDotPerYr,
      slopeTaperYears,
  };
  // the identity hash of the PAYLOAD (the artifact's `inputs` stamp is provenance, not identity —
  // the chain embed's lesson, doc 111 §1.53)
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 16);
  return { hash, payload };
}

function emitDeepModes({ hash, payload }) {
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source: data/nbody-deep-secular-modes.json (the governed deep-time
 * Earth-z mode table, engine-switch Stage B), earth z-modes + verdict
 * emitted VERBATIM, plus the J2000 anchors: the e/ϖ pair from
 * data/nbody-secular-series.json bodies.earth.zAnchorJ2000 (the series' own
 * J2000 node — the MEAN element, plan 21) and the inclination/node pair from
 * data/nbody-secular-frequencies.json j2000AnchorElements.earth — the
 * anchors' ONE home, plus the per-planet leading proper ζ modes (″/yr,
 * the C-4 s-lines for the zoom labels — doc 109 §19), plus the J2000
 * z-rate pair from data/nbody-secular-series.json (the slope anchor of
 * the deep eccentricity channel) and its taper. Two gates guard
 * the chain: check:artifacts pins artifact ↔ engine; generate.mjs
 * check mode pins this embed ↔ artifact.
 * CJS because the lunar-chain consumers are CommonJS modules.
 */
'use strict';

const DEEP_MODES_ARTIFACT_HASH = ${JSON.stringify(hash)};

const DEEP_MODES_ARTIFACT = Object.freeze(${JSON.stringify(payload)});

module.exports = { DEEP_MODES_ARTIFACT, DEEP_MODES_ARTIFACT_HASH };
`;
}

function emitCoefficients({ out, hash }) {
  const keys = Object.keys(out).sort();
  return `/**
 * GENERATED — do not edit. Regenerate:
 *   node tools/constants/generate.mjs --write
 *
 * Source: the shipped fit artifacts under data/ (EXTRA_COEFFICIENT_SOURCES in
 * the generator), each emitted VERBATIM.
 *
 * Separate from DEFAULT_CONSTANTS because the lifecycle differs (§2j): these are
 * fitting-pipeline output, regenerated wholesale when a step runs, never
 * hand-edited. COEFFICIENTS_HASH identifies the fit; CONSTANTS_HASH identifies
 * the parameters we chose. A result is reproducible from the pair, and the two
 * moving independently is the signal a dependency-aware pipeline needs. The
 * hashes cover VALUES: an artifact's \`inputs\` provenance stamp is excluded, so
 * a re-stamp that moves no coefficient moves no hash.
 *
 * Full double precision, deliberately. The predecessor (export-to-script.js)
 * rounded these to 6 decimals on their way into src/script.js, costing up to
 * 0.0359" worst-case and zeroing two coefficients outright, against a fit that
 * targets 0.00641". Renames and reshapes belong at the point of use, not here.
 */

/** @type {string} */
export const COEFFICIENTS_HASH = ${JSON.stringify(hash)};

/** @type {Readonly<Record<string, unknown>>} */
export const FITTED_COEFFICIENTS = Object.freeze({
${keys.map((k) => `  ${k}: ${JSON.stringify(out[k])},`).join('\n')}
});
`;
}

/**
 * The coefficients' declaration file — the same structural precision the
 * constants get in generated.d.ts (a `Record<string, unknown>` at this
 * boundary forced every TypeScript consumer to re-declare the shapes by
 * hand; the website carried such a shim through four minor versions).
 * Sits beside coefficients.js, so TypeScript reads it for every importer.
 */
function emitCoefficientsDts({ out, hash }) {
  const keys = Object.keys(out).sort();
  return `// GENERATED — do not edit. Regenerate: node tools/constants/generate.mjs --write
// The fitted coefficients' shapes for TypeScript consumers (§2g); values live
// in coefficients.js, emitted VERBATIM from the fit artifacts under data/.

export declare const COEFFICIENTS_HASH: ${JSON.stringify(hash)};

export declare const FITTED_COEFFICIENTS: {
${keys.map((k) => `  readonly ${k}: ${tsTypeOf(out[k])};`).join('\n')}
};
`;
}

// ── run ──────────────────────────────────────────────────────────────────────
const result = build();
const coeffs = buildCoefficients();

if (result.problems.length) {
  console.error('CLASSIFICATION out of step with the JSON:');
  for (const p of result.problems) console.error(`  ${p}`);
  process.exit(1);
}

const js = emitJs(result);
const dts = emitDts(result);
const versionJs = emitVersionJs();
const versionDts = emitVersionDts();
const write = process.argv.includes('--write');

const coeffJs = emitCoefficients(coeffs);
const coeffDts = emitCoefficientsDts(coeffs);
const chainArt = buildChainArtifact();
const chainJs = emitChainArtifact(chainArt);
const deepModes = buildDeepModes(chainArt);
const deepJs = emitDeepModes(deepModes);
const siderealChan = buildSiderealChannel();
const siderealJs = emitSiderealChannel(siderealChan);
const sunCompletion = buildSunCompletionArtifact();
const sunCompletionJs = emitSunCompletionArtifact(sunCompletion);
const moonDistance = buildMoonDistanceArtifact();
const moonDistanceJs = emitMoonDistanceArtifact(moonDistance);
const iceLoad = buildIceLoadArtifact();
const iceLoadJs = emitIceLoadArtifact(iceLoad);
const forecast = buildForecastArtifact();
const forecastJs = emitForecastArtifact(forecast);

if (write) {
  mkdirSync(dirname(OUT_JS), { recursive: true });
  writeFileSync(OUT_JS, js);
  writeFileSync(OUT_DTS, dts);
  writeFileSync(OUT_VERSION, versionJs);
  writeFileSync(OUT_VERSION_DTS, versionDts);
  writeFileSync(OUT_COEFFS, coeffJs);
  writeFileSync(OUT_COEFFS_DTS, coeffDts);
  writeFileSync(OUT_CHAIN, chainJs);
  writeFileSync(OUT_DEEP_MODES, deepJs);
  writeFileSync(OUT_SIDEREAL, siderealJs);
  writeFileSync(OUT_SUN_COMPLETION, sunCompletionJs);
  writeFileSync(OUT_MOON_DISTANCE, moonDistanceJs);
  writeFileSync(OUT_ICE_LOAD, iceLoadJs);
  writeFileSync(OUT_FORECAST, forecastJs);
  console.log(`  moon-distance     ${moonDistance.hash}  (AstroGeo22 cited history, ${moonDistance.payload.ageMa.length} samples @ ${moonDistance.payload.ageStepMa} Myr)`);
  console.log(`  ice-load          ${iceLoad.hash}  (the sea-level stack ${iceLoad.payload.seaLevel.ageKyr.length} rows, LR04 ${iceLoad.payload.lr04.ageKyr.length} rows)`);
  console.log(`  forecast          ${forecast.hash}  (the forcing ${forecast.payload.forcing.t_yr_from_j2000.length} rows, EPICA ${forecast.payload.co2.epica.age_kyr_BP.length} bins, ${forecast.payload.co2.scenarios.scenarios.length} scenarios)`);
  console.log(`generated ${countLeaves(result.included)} values in ${Object.keys(result.included).length} blocks`);
  console.log(`  constants hash    ${result.hash}`);
  console.log(`  coefficients hash ${coeffs.hash}  (${Object.keys(coeffs.out).length} arrays, full precision)`);
  console.log(`  chain artifact    ${chainArt.hash}  (engine-D governed artifact, verbatim)`);
  console.log(`  deep-modes embed  ${deepModes.hash}  (deep-time Earth-z table, verbatim + joined anchor)`);
  console.log(`  sidereal embed    ${siderealChan.hash}  (D6 λ̇ channel, ${siderealChan.payload.lamDotRel.length} samples @ ${siderealChan.payload.stepYr} yr)`);
  console.log(`  sun-completion    ${sunCompletion.hash}  (planet λ̇ carriers + ${SUN_COMPLETION_ECC_BODIES.length} e-vector series @ ${SUN_COMPLETION_ECC_STEP_YR} yr over ±${SUN_COMPLETION_ECC_HALF_YR} yr)`);
  console.log(`  excluded: ${Object.entries(result.excluded).map(([b, c]) => `${b} (${c})`).join(', ')}`);
  console.log('  -> packages/physics/src/constants/{generated.js,generated.d.ts,version.js,version.d.ts,coefficients.js,coefficients.d.ts} + planets/chain-artifact.js + moon/deep-modes-artifact.cjs + earth/sidereal-channel-artifact.cjs + eclipse/sun-completion-artifact.cjs + deltat/moon-distance-artifact.cjs + climate/{ice-load,forecast}-artifact.cjs');
  process.exit(0);
}

let current = null;
let currentDts = null;
let currentVersion = null;
let currentVersionDts = null;
let currentCoeffs = null;
let currentCoeffsDts = null;
let currentChain = null;
let currentDeep = null;
let currentSidereal = null;
let currentSunCompletion = null;
let currentMoonDistance = null;
let currentIceLoad = null;
let currentForecast = null;
try {
  current = readFileSync(OUT_JS, 'utf8');
  currentDts = readFileSync(OUT_DTS, 'utf8');
  currentVersion = readFileSync(OUT_VERSION, 'utf8');
  currentVersionDts = readFileSync(OUT_VERSION_DTS, 'utf8');
  currentCoeffs = readFileSync(OUT_COEFFS, 'utf8');
  currentCoeffsDts = readFileSync(OUT_COEFFS_DTS, 'utf8');
  currentChain = readFileSync(OUT_CHAIN, 'utf8');
  currentDeep = readFileSync(OUT_DEEP_MODES, 'utf8');
  currentSidereal = readFileSync(OUT_SIDEREAL, 'utf8');
  currentSunCompletion = readFileSync(OUT_SUN_COMPLETION, 'utf8');
  currentMoonDistance = readFileSync(OUT_MOON_DISTANCE, 'utf8');
  currentIceLoad = readFileSync(OUT_ICE_LOAD, 'utf8');
  currentForecast = readFileSync(OUT_FORECAST, 'utf8');
} catch { /* handled below */ }

console.log('GENERATED CONSTANTS — check');
console.log('='.repeat(74));
console.log(`  ${countLeaves(result.included)} values · ${Object.keys(result.included).length} blocks · hash ${result.hash}`);
console.log(`  excluded (never injectable): ${Object.keys(result.excluded).join(', ')}`);
console.log(`  coefficients: ${Object.keys(coeffs.out).length} arrays · hash ${coeffs.hash}`);

if (current === null || currentVersion === null || currentVersionDts === null || currentCoeffs === null || currentCoeffsDts === null || currentChain === null || currentDeep === null || currentSidereal === null || currentSunCompletion === null || currentMoonDistance === null || currentIceLoad === null || currentForecast === null) {
  console.log('\nFAIL — a generated module is missing. Run with --write.');
  process.exit(1);
}
if (current !== js || currentDts !== dts || currentVersion !== versionJs || currentVersionDts !== versionDts || currentCoeffs !== coeffJs || currentCoeffsDts !== coeffDts || currentChain !== chainJs || currentDeep !== deepJs || currentSidereal !== siderealJs || currentSunCompletion !== sunCompletionJs || currentMoonDistance !== moonDistanceJs || currentIceLoad !== iceLoadJs || currentForecast !== forecastJs) {
  console.log('\nFAIL — a generated module is STALE relative to the JSON source of truth.');
  console.log('Run: node tools/constants/generate.mjs --write');
  process.exit(1);
}
console.log('\nPASS — generated modules match the JSON.');
