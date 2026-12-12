/**
 * Guard the JSON values that `src/script.js` duplicates as literals (§2g).
 *
 * WHY THIS EXISTS. Any value not yet migrated to the generated module agrees
 * with the JSON today only because nobody has edited it — there is no sync
 * mechanism holding it there. MASS_RATIO_EARTH_MOON, earthEccentricityJ2000 and
 * moonSiderealMonthInput are in that group.
 *
 * Rather than mirror values into script.js, this CHECKS without
 * patching. It shrinks to nothing as values migrate to the generated module: a
 * migrated value must be ABSENT as a literal, which is how the ledger proves
 * migration actually happened rather than merely adding an unused import.
 *
 * THREE THINGS LEARNED BUILDING IT, each now handled:
 *
 *  1. Compare NUMERICALLY, never as strings. `3.828e+26` from JSON.parse and
 *     `3.828e26` in source are the same number and different text; so are
 *     `1600000000` and `1.6e9`. String matching reported both as missing.
 *
 *  2. Resolve simple arithmetic. script.js writes `84381.406 / 3600`, not the
 *     quotient, so a literal scan cannot see the value at all.
 *
 *  3. Name-matching beats value-matching. It is what surfaced the obliquity
 *     divergence: script.js holds IAU 2006 (84381.406") while the JSON holds
 *     IAU 1976/1980 (84381.448") under the same key — 0.042" apart, which a
 *     presence check would never have found because both numbers exist.
 *
 *   node tools/constants/check-literals.mjs           check  (exit 1 on drift)
 *   node tools/constants/check-literals.mjs --list    show every classification
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPT = readFileSync(join(ROOT, 'src/script.js'), 'utf8');
const read = (f) => JSON.parse(readFileSync(join(ROOT, 'public/input', f), 'utf8'));
const readData = (f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8'));

/**
 * Values migrated to the generated module (§5e). Each MUST have disappeared as
 * a literal from script.js. Grows one block at a time during Phase 5f; when it
 * covers everything, this file retires.
 * @type {string[]}
 */
const MIGRATED = [
  // model.foundational: every leaf moved out of the retired input file (the scene
  // epoch is astro.timeReference.sceneEpochJD / sceneEpochYear, covered by the
  // 'astro.timeReference' prefix below); any return fails this gate below.

  // Phase 5f block 3 — model.moon. This block also CORRECTED a drift:
  // script.js held moonMeeusLpCorrection = 0.010525 against the JSON's
  // 0.010524. The archive settles it — the optimizer produced 0.010524 and
  // re-running was a no-op ("0.010524 | 0.010524 | none"), and the bounded-moon
  // derivation records "bit-identical (0.8086/0.010524/0.0015), FULL GATES
  // PASSED". tools/lib always used 0.010524; only the browser copy had drifted.
  // (The Moon's start angles and moonMeeusLpCorrection are retired inputs; their
  // return fails below.)

  // Phase 5f block 4 — astro.physicalConstants. Listed per-path rather than by
  // prefix: earthJ2 and earthEquatorialRadiusKm are Node-side (NOT_IN_SCRIPT)
  // and massRatioDE440 is not migrated, and MIGRATED is matched FIRST, so a
  // prefix here would falsely claim all three.
  //
  // Four of these carry short local names in script.js that differ from their
  // JSON keys — earthMoiFactorJ2000 -> EARTH_MOI_FACTOR, solarLuminosityW ->
  // L_SUN_W, solarWindMassLossKgPerS -> SOLAR_WIND_KG_PER_S. The mapping is
  // visible at the import site in script.js.
  'astro.physicalConstants.currentAUDistance',
  'astro.physicalConstants.speedOfLight',
  // 20.3 eclipse-chain constants (consumed via K.physicalConstants.* in the
  // umbra apparent-place chain; nutation block accessed through an alias so
  // the nested keys are ledgered by prefix).
  'astro.physicalConstants.earthFlatteningInverseWGS84',
  'astro.physicalConstants.aberrationConstantArcsec',
  'astro.physicalConstants.nutationLeadingTermsArcsec',
  'astro.physicalConstants.G_CONSTANT',
  'astro.physicalConstants.MASS_RATIO_EARTH_MOON',
  'astro.physicalConstants.earthMoiFactorJ2000',
  'astro.physicalConstants.solarLuminosityW',
  'astro.physicalConstants.solarWindMassLossKgPerS',
  // the two display-side inputs the browser carried as literals
  // (SOLAR_CONSTANT_WM2 = 1361 in the insolation panel; EARTH_R_KM = 6371 in
  // the two eclipse-path Haversine diagnostics) — read as K.physicalConstants.*
  // under their local names (findByName sees no numeric right-hand side).
  'astro.physicalConstants.earthMeanRadiusKm',
  'astro.physicalConstants.solarConstantWm2',
  'astro.earthOrbital.perihelionalignmentYear',

  // Phase 5f block 5 — astro.earthOrbital, COMPLETE since the §12e refit:
  // the JSON adopted IAU 2006, so obliquityJ2000_deg finally migrated
  // (script.js reads K.earthOrbital.obliquityJ2000_deg; the arcsec form is
  // derived deg × 3600, no second literal).
  'astro.earthOrbital.obliquityJ2000_deg',
  'astro.earthOrbital.obliquityRate_arcsecPerCentury',
  // THE J2000 precession anchor p₀ (IAU 2006 p_A) — read as
  // K.earthOrbital.generalPrecessionJ2000_arcsecPerYr, never a literal.
  'astro.earthOrbital.generalPrecessionJ2000_arcsecPerYr',
  'astro.earthOrbital.earthInclinationJ2000_deg',
  'astro.earthOrbital.sunMeanLongitudeJ2000_deg',
  'astro.earthOrbital.perihelionPassageJ2000_JD',
  'astro.earthOrbital.juneSolstice2000_JD',
  // (earthInclinationCycleAnchor — the retired eccentricity law's 21.77° — is a retired input, doc 109 §23)
  // (deltaTStart is the joint fit's OUTPUT, not an input: it
  //  lives in data/deltaT-4flag-fit.json, embedded as FIT.DT_ANCHOR.deltaTStartSeconds)
  'astro.earthOrbital.sunTilt',

  // The three ELP W1 T^2 terms script.js actually consumes. The other three in
  // that JSON block (tides* pair, IAU2006 variant) are analysis-only.
  'astro.moonMeeus.elpW1T2Decomposition_arcsecPerCy2.planetary',
  'astro.moonMeeus.elpW1T2Decomposition_arcsecPerCy2.earthFigureJ2',
  'astro.moonMeeus.elpW1T2Decomposition_arcsecPerCy2.generalPrecessionPA_T2_Lieske1976',

  // Phase 5f block 6 — astro.moonReference (moonInclinationConstantBrownELP is
  // the documented Brown/ELP partner constant and is not carried by script.js)
  // and the whole of astro.moonMeeus.
  'astro.moonReference.moonSiderealMonthInput',
  'astro.moonReference.moonApsidalPrecessionDaysOfDateInput',
  'astro.moonReference.moonNodalPrecessionDaysOfDateInput',
  'astro.moonReference.moonDistance',
  // the LLR-anchored α₁ — script.js reads it as K.deepTime.alpha1PerMa through
  // the assembled block.
  'astro.moonReference.moonRecessionAlpha1PerMa',
  'astro.moonReference.moonEclipticInclinationJ2000',
  'astro.moonReference.moonOrbitalEccentricityBase',
  'astro.moonReference.moonObliquityEclipticJ2000',
  'astro.moonReference.moonTilt',
  'astro.moonMeeus.moonMeanAnomalyJ2000_deg',
  'astro.moonMeeus.moonMeanAnomalyRate_degPerDay',
  'astro.moonMeeus.moonMeanElongationJ2000_deg',
  'astro.moonMeeus.moonMeanElongationRate_degPerDay',
  'astro.moonMeeus.sunMeanAnomalyJ2000_deg',
  'astro.moonMeeus.sunMeanAnomalyRate_degPerDay',
  'astro.moonMeeus.moonArgLatJ2000_deg',
  'astro.moonMeeus.moonArgLatRate_degPerCentury',
  'astro.moonMeeus.moonMeanElongationJ2000Full_deg',
  'astro.moonMeeus.moonMeanElongationRate_degPerCentury',

  // Phase 5f block 7 — astro.yearLengthRef. Local names carry a `J2000` suffix
  // the JSON keys lack, marking them as the fixed anchors as opposed to the
  // epoch-dependent values recomputeEpochAnchors produces. (The J2000 tropical
  // year is DERIVED from the sidereal year and p_A in one home,
  // @essrt/physics computeMeanTropicalYearJ2000Days.)
  'astro.yearLengthRef.tropicalYearVE',
  'astro.yearLengthRef.tropicalYearSS',
  'astro.yearLengthRef.tropicalYearAE',
  'astro.yearLengthRef.tropicalYearWS',
  'astro.yearLengthRef.tropicalYearRateSecPerCentury',
  'astro.yearLengthRef.siderealYear',
  'astro.yearLengthRef.solarDay',
  'astro.yearLengthRef.siderealDay',
  'astro.yearLengthRef.stellarDay',

  // Phase 5f block 8 — all seven planets' observed elements. The prefix is safe
  // here: every leaf under this root is migrated (perihelionEclipticYears is the
  // chain's 1,296,000/g, read from the governed artifact, not a JSON leaf; the
  // planets' display names are @essrt/physics planets/display-names).
  'astro.planetOrbitalElements',
  // The planets' spin inputs. script.js never held them: the browser reads the
  // derived channel through the package model (createModel().planets.spin), so
  // every leaf is migrated by construction.
  'astro.planetSpinPhysical',

  // Phase 5f block 9 — DE440 mass ratios, deep-time alphas and tapers, the two
  // Earth eccentricity anchors, and the four additional bodies.
  //
  // The Ceres migration FIXED A BUG: script.js had ascendingNodeInvPlane 10.36,
  // verbatim Eros's value from the block above. Ceres is 80.89 — a figure the
  // same file already carried as ceresAscendingNodeInvPlaneSouamiSouchay with a
  // Souami & Souchay (2012) citation. A value-presence check could never find
  // this: the key repeats across bodies so name-matching is off, and 80.89 does
  // appear in the file, just under the other name. Importing removes the class
  // of error entirely.
  'astro.physicalConstants.massRatioDE440',
  // (the model.deepTime.* rows: its fitted leaves are the banked record
  // data/deep-time-fitted.json, walked below as `fitted.*`; the taper rides
  // data/deltaT-4flag-fit.json shipped_taper, the GIA rates derive from
  // astro.giaCoxChaoPeltier; the distance history is the cited AstroGeo22 table,
  // embedded as deltat/moon-distance-artifact.cjs; the record keeps the GIA τ.)
  // Prefix: every leaf under the banked record is imported through the
  // assembled block, none exists as a literal.
  'fitted',
  'astro.earthOrbital.earthEccentricityJ2000',
  'astro.earthOrbital.earthEccentricityDotJ2000',

  // Phase 5f block 11 — masses that had NO JSON source until now. The
  // planet-ALONE ratios, Pluto (system and alone, 10.85% apart because of
  // Charon), and the three small-body masses lived only as literals in
  // script.js. Mercury/Venus/Earth-alone stay derived: no moons, so ALONE
  // equals SYSTEM and a second stored copy would be a drift channel.
  'astro.physicalConstants.massRatioDE440Alone',
  'astro.physicalConstants.smallBodyMasses',

  // Phase 5f block 12 — REFERENCE_DATA. Validation targets and presentation
  // data now imported from the generator's second export rather than kept as
  // literals. Single-sourced but NOT injectable: createModel refuses these keys,
  // so a counterfactual still cannot move the goalposts it is judged by (§2d).
  'astro.jplEclipticInclinationTrends',
  'astro.laplaceLagrangeBounds',
  'astro.ascendingNodesSouamiSouchay',
  'astro.galaxyMotion',

  // Phase 5f block 13 — the constants a manual read found after the automated
  // sweep had reported clean. Body diameters (previously no JSON source at all,
  // and NOT presentation: they yield R_EARTH_M and the eclipse radii), the full
  // orbital-element set for the four additional bodies (only 2-3 of 8 fields
  // per body had a JSON home), and three that my own allowlist had wrongly
  // excluded — the last of which was diverging.
  'astro.bodyDiametersKm',
  'astro.additionalBodiesReference',
  // (model.deepTime.alpha1PerMa → astro.moonReference.moonRecessionAlpha1PerMa, block 6)
  'astro.earthOrbital.earthEccentricityDotDotJ2000',
  'astro.earthOrbital.earthPerihelionLongitudeJ2000',

  // Phase 5f block 15 — earthAscendingNodeInvPlaneVerified. Same NUMBER as
  // ascendingNodesSouamiSouchay.earth (284.51), different ROLE: this is the node
  // the model ADOPTS, so it is an input and comes from the injectable anchor
  // block; the S&S entry is the catalog value for the parallel
  // EclipticInclinationSouamiSouchayDynamic comparison and stays in
  // REFERENCE_DATA. Classification turns on function, not on value.
  'astro.earthOrbital.earthAscendingNodeInvPlane',

  // Phase 8.1 — calendar/epoch references (j2000JD, julianCenturyDays,
  // Gregorian start, the JD_1800/1900/2100 display anchors) and the astropixels
  // June-solstice validation JDs. The solstice leaves are named `solsticeRefJD`
  // in the JSON precisely because this file matches by leaf NAME: `jd` is a
  // common property name in script.js (a diagnostic declares
  // `const solsticeJD = 2451716.5`), and a leaf named `solsticeJD` was caught
  // by this very check.
  // rotationPeriodDays (9 bodies) and model.planets.*.fibonacciD are covered
  // by the block-8/13 prefixes above.
  'astro.timeReference',
  'astro.juneSolsticeReference',
];

/**
 * JSON values legitimately not present in script.js, each with the reason.
 * An entry here is a claim that needs to stay true, so it carries its evidence.
 * @type {Record<string, string>}
 */
const NOT_IN_SCRIPT = {
  'astro.ascendingNodesSouamiSouchay.invariablePlaneOnEclipticDeg':
    'the invariable PLANE\'s own node on the ecliptic (docs/05) — registry key; '
    + 'script.js consumes only the per-planet nodes.',
  'astro.physicalConstants.solarParallaxArcsec':
    'IAU 1976 parallax-chain member — registry key + the appendix chain note; '
    + 'script.js consumes only the chain products (currentAUDistance, parallax radius).',
  'astro.physicalConstants.arcsecDisplacementKm':
    'historical parallax-chain primitive (the website builds ONE_AU_KM from it) — '
    + 'registry key; script.js consumes only currentAUDistance.',
  'astro.moonGrailWilliams2014':
    'GRAIL/LLR lunar gravity citations (Williams 2014) — consumed by the Cassini '
    + 'moontilt labs (tools/explore, which carry local copies) and the model-values '
    + 'registry; the browser never quotes them.',
  'astro.giaCoxChaoPeltier':
    'GIA observation anchors (Cox & Chao dJ2/dt, Peltier factor) — the '
    + 'GIA channel\'s two J2000 rates are DERIVED from them into the assembled deepTime '
    + 'block (generate.mjs assembleDeepTime); script.js reads K.deepTime.j2RateJ2000PerYr / '
    + '.alphaGiaRateJ2000PerYr, never the literals. The registry quotes them as citations.',
  'astro.obliquityChapront2002':
    'Chapront (2002) obliquity citation values — consumed only by the model-values '
    + 'registry (obliqChapront* keys) for the Model-vs-literature tables; the browser '
    + 'never quotes them',
  'astro.knownValues': 'validation targets for the model-values registry (no runtime reader)',
  'astro.physicalConstants.gmstMeanSiderealT0Deg': 'the GMST has ONE home, eclipse/besselian.cjs computeGmstDeg — Newcomb\'s definition on the '
    + 'model\'s own mean Sun since doc 111 §1.51, T₀ its one measured anchor; script.js reads createModel().eclipse.gmstDegAtJD '
    + '(the five diagnostics that carried inline copies, two with a cubic term).',
  'astro.physicalConstants.gmstMeanSiderealRateDegPerDay': 'the retired IAU 1982 polynomial\'s rate — read by nothing in the model; '
    + 'the REFEREE input of tools/verify/gmst-of-date.js (§1.51), which bounds the shipped angle\'s convention gap against it.',
  'astro.physicalConstants.gmstMeanSiderealT2Deg': 'the retired polynomial\'s T² (1.39656″/cy², the one polynomial that had been left in deep time) — '
    + 'the gate\'s referee input, see gmstMeanSiderealRateDegPerDay.',
  'astro.moonMeeus.elpW1T2Decomposition_arcsecPerCy2': 'ELP W1 T^2 budget — analysis only, tools/explore/v4-kpl-budget.js',
  'astro.cardinalPointAnchors': 'the observed USNO 2000 cardinal instants (UTC, minute precision) — reference data, '
    + 'no runtime reader (the cardinal instants are createModel().cardinal); quoted by the pipeline verifier\'s '
    + 'informational rows, doc 110 and the model-values registry (cardinalAnchor*2000JD).',
  // Three entries were REMOVED from here after review — all three were wrong,
  // and all three hid a real copy in script.js:
  //   alpha1PerMa                   -> script.js ALPHA_1, identical
  //   earthEccentricityDotDotJ2000  -> ASTRO_REFERENCE.eccentricityDotDotJ2000, identical
  //   earthPerihelionLongitudeJ2000 -> perihelionLongitudeJ2000_deg, DIVERGED by 0.684"
  // See the LIMITATION note on the anti-masking guard below: it compares by key
  // NAME, so a renamed copy slips past it. All three were renamed.
  'astro.physicalConstants.earthJ2': 'used by tools/lib figure-of-Earth term',
  'astro.physicalConstants.earthEquatorialRadiusKm': 'used by tools/lib figure-of-Earth term',
  'astro.physicalConstants.earthParallaxRadiusKm': 'AU matched pair (appendix chain); consumed by the model-values registry, not script.js',

};

/**
 * Divergences that are known, deliberate-or-undecided, and NOT to be silently
 * accepted. Printed on every run. Removing an entry is how a resolution gets
 * recorded — same discipline as verify-laws carrying its Saturn 44/45 failure.
 * @type {Record<string, string>}
 */
const KNOWN_DIVERGENCE = {
  // (empty since the §12e IAU 2006 adoption landed — the obliquityJ2000_deg
  // entry resolved with the full Step 0 + 6a–6e + corrections refit. The
  // checker flags stale entries by design, which is why the resolution is
  // recorded by REMOVAL.)
};

// ── collect distinctive JSON leaves ──────────────────────────────────────────
/** @type {{path: string, key: string, value: number}[]} */
const leaves = [];
const walk = (o, p) => {
  for (const [k, v] of Object.entries(o)) {
    if (k.startsWith('_')) continue;
    const q = p ? `${p}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, q);
    else if (typeof v === 'number') leaves.push({ path: q, key: k, value: v });
  }
};
walk(read('astro-reference.json'), 'astro');
// the banked fitted deep-time record — its knots are distinctive doubles that
// script.js must carry ONLY through K.deepTime.
walk(readData('deep-time-fitted.json'), 'fitted');

// Short numbers (23, 0.5, 7) collide with unrelated code constantly.
const sig = (n) => String(n).replace(/[-.]/g, '').replace(/e[+-]?\d+$/, '').length;
const distinctive = leaves.filter((l) => sig(l.value) >= 6);

// ── resolve a script.js right-hand side to a number ──────────────────────────
// Handles `N`, `N / N`, `N * N` — enough for `84381.406 / 3600` and `-46.836769 / 3600`.
const NUM = String.raw`[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?`;
const evalRhs = (rhs) => {
  const t = rhs.trim();
  let m = t.match(new RegExp(`^(${NUM})$`));
  if (m) return Number(m[1]);
  m = t.match(new RegExp(`^(${NUM})\\s*/\\s*(${NUM})$`));
  if (m) return Number(m[1]) / Number(m[2]);
  m = t.match(new RegExp(`^(${NUM})\\s*\\*\\s*(${NUM})$`));
  if (m) return Number(m[1]) * Number(m[2]);
  return null;
};

/**
 * Keys that occur on more than one JSON object — `name` exists on all seven
 * planets. Matching such a key by name in script.js finds whichever declaration
 * comes first (Mercury's) and compares it against every planet, reporting six
 * false divergences. Name-matching is only sound for keys that are unique
 * across the whole leaf set; the rest fall back to value-presence.
 */
const keyCount = new Map();
for (const l of leaves) keyCount.set(l.key, (keyCount.get(l.key) ?? 0) + 1);

/**
 * Sound to match by name only when the key is unique AND long enough to be
 * unambiguous. The cardinal-point keys are `SS`, `WS`, `VE`, `AE`; searching
 * script.js for `AE` matched an unrelated `-0.0564`. Four characters is the
 * shortest that behaved.
 */
const isUniqueKey = (k) => keyCount.get(k) === 1 && k.length >= 4;

/** Find `key: <rhs>` or `const|let key = <rhs>` in script.js and resolve it. */
const findByName = (key) => {
  for (const re of [
    new RegExp(`(?:const|let|var)\\s+${key}\\s*=\\s*([^;,\\n]+)[;,\\n]`),
    new RegExp(`\\b${key}\\s*:\\s*([^,\\n}]+)[,\\n}]`),
  ]) {
    const m = SCRIPT.match(re);
    if (m) {
      const n = evalRhs(m[1]);
      if (n !== null) return n;
    }
  }
  return null;
};

/** Is this exact number present anywhere in script.js as a numeric literal? */
const allNumbers = new Set(
  (SCRIPT.match(new RegExp(NUM, 'g')) ?? []).map(Number).filter((n) => Number.isFinite(n)),
);
const presentByValue = (v) => allNumbers.has(v);

const covered = (path, map) =>
  Object.keys(map).some((p) => path === p || path.startsWith(`${p}.`));

// ── classify ─────────────────────────────────────────────────────────────────
const rows = [];
for (const { path, key, value } of distinctive) {
  if (MIGRATED.some((p) => path === p || path.startsWith(`${p}.`))) {
    // "Migrated" means the DECLARATION no longer holds a numeric literal — NOT
    // that the number is absent from the file. The same number legitimately
    // appears elsewhere: 365.2422 in comments, 335317 in a harmonic table,
    // 2451716.5 in a test fixture. Checking by value flagged three correctly
    // migrated constants. Once migrated, `const x = K.block.x` has no numeric
    // right-hand side, so findByName can no longer resolve one.
    // A purely NUMERIC leaf key (a table keyed by an integer index) cannot be a
    // declaration name, and `16: …` would match any `…: 16` row — for those the
    // test is whether the VALUE itself sits behind such a key.
    const stillLiteral = /^\d+$/.test(key) ? findByName(key) === value : findByName(key) !== null;
    rows.push({ path, key, value, kind: stillLiteral ? 'MIGRATED-BUT-STILL-LITERAL' : 'migrated' });
    continue;
  }
  if (covered(path, NOT_IN_SCRIPT)) {
    // An allowlist entry must mean "script.js does not carry this value", not
    // "I could not find the value" — those differ exactly when script.js holds a
    // DIFFERENT value under the same name, which is the case worth catching.
    // moonMeeusLpCorrection was masked this way: JSON 0.010524, script.js
    // 0.010525, both fed to the same lunar-longitude expression. The allowlist
    // was written from a failed value lookup and hid a real divergence.
    //
    // LIMITATION — this guard matches by key NAME, so it is blind to a RENAMED
    // copy. Three allowlist entries hid one that way and had to be found by
    // reading: alpha1PerMa lived as ALPHA_1, earthEccentricityDotDotJ2000 as
    // eccentricityDotDotJ2000, and earthPerihelionLongitudeJ2000 as
    // perihelionLongitudeJ2000_deg — the last DIVERGED by 0.684". Adding an
    // entry here on the strength of "the value isn't in script.js" is therefore
    // not enough; confirm the quantity is genuinely absent under ANY name.
    const shadow = isUniqueKey(key) ? findByName(key) : null;
    rows.push(shadow !== null && !Object.is(shadow, value)
      ? { path, key, value, kind: 'MASKED-BY-ALLOWLIST', found: shadow }
      : { path, key, value, kind: 'not-in-script' });
    continue;
  }

  const named = isUniqueKey(key) ? findByName(key) : null;
  if (named !== null) {
    const kind = Object.is(named, value)
      ? 'name-match'
      : (KNOWN_DIVERGENCE[path] ? 'known-divergence' : 'DIVERGENT');
    rows.push({ path, key, value, kind, found: named });
    continue;
  }
  rows.push({ path, key, value, kind: presentByValue(value) ? 'value-present' : 'MISSING' });
}

const by = (k) => rows.filter((r) => r.kind === k);
const divergent = by('DIVERGENT');
const missing = by('MISSING');
const stillLiteral = by('MIGRATED-BUT-STILL-LITERAL');

console.log('SCRIPT.JS LITERALS vs JSON SOURCE OF TRUTH');
console.log('='.repeat(78));
console.log(`  ${distinctive.length} distinctive JSON values checked`);
console.log(`    name-matched (strong) : ${by('name-match').length}`);
console.log(`    value-present (weak)  : ${by('value-present').length}`);
console.log(`    migrated to import    : ${by('migrated').length}`);
console.log(`    not in script.js      : ${by('not-in-script').length}`);

if (process.argv.includes('--list')) {
  for (const r of rows) {
    console.log(`  ${r.kind.padEnd(28)} ${r.path.padEnd(52)} ${r.value}${r.found !== undefined ? ` (script.js: ${r.found})` : ''}`);
  }
}

for (const r of by('known-divergence')) {
  console.log(`\n  KNOWN DIVERGENCE (not failing, not resolved)  ${r.path}`);
  console.log(`    JSON      ${r.value}`);
  console.log(`    script.js ${r.found}`);
  console.log(`    delta     ${r.found - r.value}`);
  for (const line of (KNOWN_DIVERGENCE[r.path].match(/.{1,72}(\s|$)/g) ?? [])) {
    console.log(`    ${line.trim()}`);
  }
}
// A resolved entry must be removed, or the map rots into a list of lies.
for (const p of Object.keys(KNOWN_DIVERGENCE)) {
  if (!by('known-divergence').some((r) => r.path === p)) {
    console.log(`\n  STALE KNOWN_DIVERGENCE  ${p} no longer diverges — remove the entry.`);
  }
}

for (const r of divergent) {
  console.log(`\n  DIVERGENT  ${r.path}`);
  console.log(`    JSON      ${r.value}`);
  console.log(`    script.js ${r.found}`);
  console.log(`    delta     ${r.found - r.value}`);
}
for (const r of missing) {
  console.log(`\n  MISSING  ${r.path} = ${r.value}`);
  console.log('    not found in script.js. Either it moved, or add it to NOT_IN_SCRIPT with a reason.');
}
for (const r of stillLiteral) {
  console.log(`\n  NOT ACTUALLY MIGRATED  ${r.path} = ${r.value}`);
  console.log('    listed in MIGRATED but still a literal in script.js — the import was added without removing the literal.');
}

const masked = by('MASKED-BY-ALLOWLIST');
for (const r of masked) {
  console.log(`\n  MASKED BY ALLOWLIST  ${r.path}`);
  console.log(`    JSON      ${r.value}`);
  console.log(`    script.js ${r.found}`);
  console.log('    NOT_IN_SCRIPT claims script.js does not carry this, but it holds a');
  console.log('    different value under the same name. Remove the allowlist entry.');
}

// ── the retired input FILE — a ratchet on its RETURN ──────────────────────────
// public/input/model-parameters.json is a RETIRED input (doc 109 §23). Its leaves moved to
// astro-reference (the scene epoch), to data/ (the fitted deep-time block,
// ASSEMBLED by generate.mjs from its three homes) or to code (the planets'
// display names — presentation, not a parameter), or were retired with the
// constructions that read them (doc 109 §23). The file returning — under any
// content — is a second source of truth re-entering and FAILS here.
// Fail-proven: ESSRT_LITERALS_PLANT=1 plants the hit.
const retiredHits = [];
if (existsSync(join(ROOT, 'public/input/model-parameters.json'))) {
  retiredHits.push('public/input/model-parameters.json RETURNED (a retired input — the scene epoch is astro-reference timeReference, the planets\' names are @essrt/physics planets/display-names, the deep-time block is assembled by generate.mjs; every other leaf retired with its construction, doc 109 §23)');
}
if (process.env.ESSRT_LITERALS_PLANT === '1') retiredHits.push('public/input/model-parameters.json (PLANTED)');
for (const p of retiredHits) {
  console.log(`\n  RETIRED INPUT RETURNED  ${p}`);
  console.log('    the file is a retired input (doc 109 §23); its quantities live in astro-reference.json, the fit artifacts under data/ and the physics package.');
}

// ── the panel's twin of the paleo anchors (doc 111 §1.50) ────────────────────
// The Earth–Moon Genesis Analysis panel overlays Wu et al. 2024's rows from its
// own WU_ANCHORS table in script.js; the gate's rows live in
// data/paleo-validation-anchors.json. Plan 34 corrected the gate's three Moon
// rows (a ~5 R⊕ transcription error) and the panel's copy kept the old values
// until the owner read them off the chart the next day — §1.18's class. Each
// panel value is pinned to its row's midpoint, each sigma to the row's ±2σ
// half-width (a scalar row carries Wu's own stated sigma, not checked here).
// Fail-proven: ESSRT_LITERALS_PLANT=2 plants 1 R⊕ on the panel's 400 Ma Moon row.
const wuRows = readData('paleo-validation-anchors.json').anchors.filter((a) => a.source === 'wu2024');
const wuTable = SCRIPT.match(/const WU_ANCHORS = \[([\s\S]*?)\n\];/)?.[1] ?? '';
const wuPanel = [...wuTable.matchAll(
  /t_Ma:\s*(\d+),\s*lod_hr:\s*([\d.]+),\s*moon_er:\s*([\d.]+),[^\n]*?lod_sigma:\s*([\d.]+),\s*moon_sigma:\s*([\d.]+)/g,
)].map((m) => ({ ageMa: +m[1], lod_hr: +m[2], moon_er: +m[3], lod_sigma: +m[4], moon_sigma: +m[5] }));
const r3 = (x) => Math.round(x * 1000) / 1000;
const wuMid = (a) => (a.observedRange ? r3((a.observedRange[0] + a.observedRange[1]) / 2) : a.observed);
const wuHalf = (a) => (a.observedRange ? r3((a.observedRange[1] - a.observedRange[0]) / 2) : null);
const wuHits = [];
if (wuPanel.length !== 7) wuHits.push(`WU_ANCHORS parsed as ${wuPanel.length} rows, expected 7 (0–650 Ma)`);
for (const [quantity, vKey, sKey] of [['lodHr', 'lod_hr', 'lod_sigma'], ['moonDistanceRE', 'moon_er', 'moon_sigma']]) {
  for (const a of wuRows.filter((r) => r.quantity === quantity)) {
    const p = wuPanel.find((r) => r.ageMa === a.ageMa);
    if (!p) { wuHits.push(`${a.id}: no WU_ANCHORS row at ${a.ageMa} Ma`); continue; }
    const v = p[vKey] + (process.env.ESSRT_LITERALS_PLANT === '2' && a.id === 'wu-moon-400' ? 1 : 0);
    if (Math.abs(v - wuMid(a)) > 0.0051) wuHits.push(`${a.id}: WU_ANCHORS ${vKey} ${v} ≠ the row's midpoint ${wuMid(a)}`);
    const h = wuHalf(a);
    if (h !== null && Math.abs(p[sKey] - h) > 0.0051) wuHits.push(`${a.id}: WU_ANCHORS ${sKey} ${p[sKey]} ≠ the row's ±2σ half-width ${h}`);
  }
}
for (const h of wuHits) {
  console.log(`\n  PANEL TWIN DIVERGES  ${h}`);
  console.log('    src/script.js WU_ANCHORS is the Genesis Analysis panel\'s copy of data/paleo-validation-anchors.json — set it to the row (doc 111 §1.50).');
}

// ── the panel's twin of the curated lunar eclipses ───────────────────────────
// The Lunar Eclipses subfolder navigates LUNAR_ECLIPSE_PRESETS, embedded in
// script.js for synchronous access at setupGUI(); the ONE home is
// public/input/lunar-eclipses-historical.json (the lunar-alignment gate's
// visibility and site rows read it). The embed must equal the file's entries,
// field for field. Fail-proven: ESSRT_LITERALS_PLANT=3 plants a day on the first entry's jd.
const lunarFile = JSON.parse(readFileSync(join(ROOT, 'public/input/lunar-eclipses-historical.json'), 'utf8')).entries;
const lunarBlock = SCRIPT.match(/const LUNAR_ECLIPSE_PRESETS = \[([\s\S]*?)\n\];/)?.[1] ?? '';
const lunarHits = [];
let lunarEmbed = [];
try { lunarEmbed = new Function(`return [${lunarBlock}];`)(); } catch (e) { lunarHits.push(`LUNAR_ECLIPSE_PRESETS did not parse: ${e.message}`); }
if (process.env.ESSRT_LITERALS_PLANT === '3' && lunarEmbed[0]) lunarEmbed[0] = { ...lunarEmbed[0], jd: lunarEmbed[0].jd + 1 };
if (lunarEmbed.length !== lunarFile.length) lunarHits.push(`LUNAR_ECLIPSE_PRESETS has ${lunarEmbed.length} entries, the file ${lunarFile.length}`);
for (let i = 0; i < Math.min(lunarEmbed.length, lunarFile.length); i++) {
  const a = JSON.stringify(lunarEmbed[i]), b = JSON.stringify(lunarFile[i]);
  if (a !== b) lunarHits.push(`entry ${i} (${lunarFile[i].label.split(' — ')[0]}): embed ${a.slice(0, 90)}… ≠ file ${b.slice(0, 90)}…`);
}
for (const h of lunarHits) {
  console.log(`\n  LUNAR PRESET TWIN DIVERGES  ${h}`);
  console.log('    src/script.js LUNAR_ECLIPSE_PRESETS is the panel\'s copy of public/input/lunar-eclipses-historical.json — set it to the file\'s entries.');
}

const bad = divergent.length + missing.length + stillLiteral.length + masked.length + retiredHits.length + wuHits.length + lunarHits.length;
console.log(`\n${'='.repeat(78)}`);
if (bad) {
  console.log(`FAIL — ${divergent.length} divergent, ${missing.length} missing, ${stillLiteral.length} falsely migrated, ${retiredHits.length} retired input(s) returned, ${wuHits.length} panel-twin row(s) diverging, ${lunarHits.length} lunar preset twin row(s) diverging.`);
  process.exit(1);
}
console.log('PASS — every duplicated JSON value agrees with script.js.');
