#!/usr/bin/env node
/**
 * THE ECLIPSE HORIZONS OF DATE — when the mean eclipse turned annular, when the last total eclipse falls, when the first
 * annular became possible: the model's own numbers off the chain's quantities of date (holisticuniverse plan 82).
 *
 *   node tools/verify/eclipse-horizons.js --write    (re)write data/eclipse-horizons.json
 *   node tools/verify/eclipse-horizons.js            reproduce the record (exit 1 on divergence)
 *   ESSRT_ECLIPSE_HORIZONS_PLANT=1 node tools/verify/eclipse-horizons.js   the fail-proof (see PLANT below)
 *
 * WHY. The simulator lands on the first eclipse the Moon ever cast; nothing states the other end. Every quantity that
 * decides it is already of date in the chain — the Moon's mean distance (the cited history backward, the LLR rate held
 * constant forward), the Sun's distance (the AU of date on the measured mass loss), Earth's eccentricity attractor (the
 * engine's own mode table) — and the shadow cone's arithmetic has ONE home (eclipse/shadow-cone.cjs) the Besselian tier
 * reads. A derivation, not a fit; no literature figure is matched.
 *
 * THE RULE (plan 82 R82-1 … R82-4), written before the first run:
 *   geometry — the best case on the ground: the umbra's SIGNED radius at the sub-lunar point (the Moon at the zenith,
 *              along = d☾ − R⊕, d_SM = d☉ − d☾); ≤ 0 a total eclipse is possible somewhere on Earth, > 0 only an annular;
 *   H1 the MEAN-GEOMETRY crossing — the Moon at its mean distance of date, the Sun at the AU of date: the age where the
 *              mean eclipse turned from total to annular;
 *   H2 the LAST TOTAL — the Moon at its nearest, the Sun at its farthest on the attractor AU(1 + e_max): the last age at
 *              which any total eclipse is possible;
 *   H3 the FIRST ANNULAR — the Moon at its farthest, the Sun at its nearest AU(1 − e_max): the first age at which any
 *              annular eclipse was possible;
 *   the Moon's nearest and farthest — the lunar series' OWN extremes: the geocentric distance's minimum and maximum over
 *              1900–2100 (quarter-day steps, refined to 0.001 d), held as RATIOS to the mean distance at every age. The
 *              mean-element perigee a(1 − e☾) is 7,000 km farther than the series' perigee (the evection swings the
 *              eccentricity about its mean; the 1912 approach is the series' minimum), and "any total eclipse" means the
 *              extreme, not the mean element — the mean-element form is kept as a recorded sensitivity. The evection's
 *              amplitude of date is not carried (stated);
 *   e_max — the eccentricity attractor's maximum over the mode table's resolved ±10 Myr at 1-kyr sampling, ONE number
 *              applied at every age (the attractor is stationary — the model's own claim: the eccentricity band does not
 *              scale; a ±2-Myr window would move the horizon by its own beat, which is not a property of the horizon);
 *   R☉, R☾, R⊕ — J2000 constants (the model carries no solar radius of date; stated);
 *   grain — each horizon bracketed at 1-Myr steps from the cited history's end to +2,000 Myr (past the simulator's
 *              navigable +1,000: the chain's forward branch is defined to the formula horizon, and the record says whether
 *              a horizon is inside the navigable range) and bisected to 0.01 Myr on the same rule; the umbra is monotone
 *              in age (the Moon recedes), so the root is one;
 *   sensitivities of H2, recorded, never applied — the Sun's radius +1 % (the standard solar model grows the Sun; a reader
 *              applies a stellar model to the recorded shift), Earth's orbit circular (what the attractor's extreme buys),
 *              today's eccentricity held (the textbook figure's own assumption), and the mean-element perigee a(1 − e☾)
 *              in place of the series' extreme (what the evection buys).
 *
 * PLANT (ESSRT_ECLIPSE_HORIZONS_PLANT=1): the Moon's radius +1 % — the cone lengthens and every horizon must move LATER
 * (younger for H1 and H3, further ahead for H2) by more than the grain against the record; the run exits 1 either way.
 *
 * Inputs: the constants embed, the cited Earth–Moon history and its reader, the deep eccentricity channel, the AU-of-date
 * law, the cone's home, the model's source files.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const REBASELINE = process.argv.includes('--rebaseline');
const PLANT = process.env.ESSRT_ECLIPSE_HORIZONS_PLANT === '1';

const P = require('@essrt/physics');
const { umbraRadiusAtSubLunarPointKm } = require(path.join(ROOT, 'packages/physics/src/eclipse/shadow-cone.cjs'));

const OUT = path.join(ROOT, 'data', 'eclipse-horizons.json');
const INPUT_FILES = ['packages/physics/src/constants/generated.js', 'data/astrogeo22-earth-moon.json',
  'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/deltat/moon-distance-history.cjs',
  'packages/physics/src/moon/deep-ecc-channel.cjs', 'packages/physics/src/planets/orbit-chain.cjs',
  'packages/physics/src/eclipse/shadow-cone.cjs', ...modelSourceFiles()];

const model = P.createModel();
const chain = model.deepTimeChain;
const C = model.constants;
const R_SUN = C.bodyDiametersKm.sun / 2;
const R_MOON_TRUE = C.bodyDiametersKm.moon / 2;
const R_MOON = PLANT ? R_MOON_TRUE * 1.01 : R_MOON_TRUE;
const R_E = C.bodyDiametersKm.earth / 2;
const E_MOON = C.moonReference.moonOrbitalEccentricityBase;
const E_EARTH_J2000 = C.earthOrbital.earthEccentricityJ2000;
const ECC_WINDOW_MYR = 10, ECC_STEP_YR = 1000;
const SCAN_STEP_MA = 1, GRAIN_MA = 0.01;
const { yearMin, yearMax } = model.time.navigableYearRange();
const NAV_OLD_MA = (2000 - yearMin) / 1e6;       // the cited history's end, the simulator's oldest landing
const NAV_FUTURE_MA = (2000 - yearMax) / 1e6;    // negative: Ma "ago" for the simulator's furthest future year
// the scan runs past the simulator's navigable future to here: the chain's forward branch (the LLR rate held constant,
// the AU's linear law) is defined all the way to the formula horizon, and H2 falls beyond +1,000 Myr — the record says
// whether a horizon is inside the navigable range
const SCAN_FUTURE_MA = -2000;

// ── the eccentricity attractor's maximum (ONE number) ──
let E_MAX = 0;
for (let t = -ECC_WINDOW_MYR * 1e6; t <= ECC_WINDOW_MYR * 1e6; t += ECC_STEP_YR) { const e = chain.deepEcc.eccAt(t); if (e > E_MAX) E_MAX = e; }

// ── the lunar series' own extremes over 1900–2100 (the model's instrument), as ratios to the mean distance ──
const EXTREMES_YEARS = [1900, 2100], EXTREMES_STEP_D = 0.25, EXTREMES_REFINE_D = 0.001;
const moonExtremes = (() => {
  const jd0 = model.time.jdFromYear(EXTREMES_YEARS[0]), jd1 = model.time.jdFromYear(EXTREMES_YEARS[1]);
  let mn = Infinity, mnJd = 0, mx = -Infinity, mxJd = 0;
  for (let jd = jd0; jd <= jd1; jd += EXTREMES_STEP_D) { const d = model.moon.distanceKmAtJD(jd); if (d < mn) { mn = d; mnJd = jd; } if (d > mx) { mx = d; mxJd = jd; } }
  for (let jd = mnJd - EXTREMES_STEP_D; jd <= mnJd + EXTREMES_STEP_D; jd += EXTREMES_REFINE_D) { const d = model.moon.distanceKmAtJD(jd); if (d < mn) { mn = d; mnJd = jd; } }
  for (let jd = mxJd - EXTREMES_STEP_D; jd <= mxJd + EXTREMES_STEP_D; jd += EXTREMES_REFINE_D) { const d = model.moon.distanceKmAtJD(jd); if (d > mx) { mx = d; mxJd = jd; } }
  const a0 = chain.meanMoonDistanceAtAge(0);
  return { perigeeKm: mn, perigeeYear: model.time.yearFromJD(mnJd), apogeeKm: mx, apogeeYear: model.time.yearFromJD(mxJd), perigeeRatio: mn / a0, apogeeRatio: mx / a0, meanElementPerigeeRatio: 1 - E_MOON, meanElementApogeeRatio: 1 + E_MOON };
})();

/** @typedef {{ key: string, label: string, moonFactor: number, sunFactor: number }} Geometry */
/** @type {Record<string, Geometry>} */
const GEOMETRIES = {
  meanGeometry: { key: 'meanGeometry', label: 'the Moon at its mean distance of date, the Sun at the AU of date — the mean eclipse turns from total to annular', moonFactor: 1, sunFactor: 1 },
  lastTotal: { key: 'lastTotal', label: 'the Moon at its nearest (the series\' own extreme perigee as a ratio to the mean), the Sun at its farthest on the attractor AU(1 + e_max) — the last age at which any total eclipse is possible', moonFactor: moonExtremes.perigeeRatio, sunFactor: 1 + E_MAX },
  firstAnnular: { key: 'firstAnnular', label: 'the Moon at its farthest (the series\' own extreme apogee as a ratio to the mean), the Sun at its nearest AU(1 − e_max) — the first age at which any annular eclipse was possible', moonFactor: moonExtremes.apogeeRatio, sunFactor: 1 - E_MAX },
};

/** the umbra's signed radius at the sub-lunar point at an age, for a geometry (null beyond the chain's domain) */
function umbraAt(tMa, g, sunRadiusKm = R_SUN) {
  const d = chain.meanMoonDistanceAtAge(tMa), au = chain.meanAuAtAge(tMa);
  if (d === null || au === null || !Number.isFinite(d) || !Number.isFinite(au)) return null;
  return { umbraKm: umbraRadiusAtSubLunarPointKm({ moonDistanceKm: d * g.moonFactor, sunDistanceKm: au * g.sunFactor, sunRadiusKm, moonRadiusKm: R_MOON, earthRadiusKm: R_E }), moonDistanceKm: d, sunDistanceKm: au };
}

/** the one root of umbra(t) = 0 in age: total (≤ 0) on the older side, annular (> 0) on the younger — scanned at 1-Myr
 *  steps from the chain's oldest age to the navigable future's edge, then bisected to the grain on the same rule */
function solve(g, sunRadiusKm = R_SUN) {
  let older = null, olderU = null, crossings = 0, bracket = null;
  for (let t = Math.floor(NAV_OLD_MA); t >= SCAN_FUTURE_MA; t -= SCAN_STEP_MA) {
    const u = umbraAt(t, g, sunRadiusKm);
    if (u === null) continue;
    if (older !== null && olderU <= 0 && u.umbraKm > 0) { crossings++; if (!bracket) bracket = [older, t]; }
    older = t; olderU = u.umbraKm;
  }
  if (!bracket) return { ageMa: null, crossings, note: `no crossing between the cited history's end and +${-SCAN_FUTURE_MA} Myr` };
  let [a, b] = bracket;   // umbra(a) ≤ 0 (older), umbra(b) > 0 (younger)
  while (a - b > GRAIN_MA) { const m = (a + b) / 2; const u = umbraAt(m, g, sunRadiusKm); if (u.umbraKm <= 0) a = m; else b = m; }
  const ageMa = (a + b) / 2;
  const at = umbraAt(ageMa, g, sunRadiusKm);
  return { ageMa, myrAhead: -ageMa, moonDistanceKm: at.moonDistanceKm, sunDistanceKm: at.sunDistanceKm, crossings,
    extrapolated: ageMa < 0, insideNavigableRange: ageMa >= NAV_FUTURE_MA && ageMa <= NAV_OLD_MA };
}

const horizons = Object.fromEntries(Object.values(GEOMETRIES).map((g) => [g.key, { label: g.label, moonFactor: g.moonFactor, sunFactor: g.sunFactor, ...solve(g) }]));
const h2 = horizons.lastTotal;
const sunPlus = solve(GEOMETRIES.lastTotal, R_SUN * 1.01);
const circular = solve({ ...GEOMETRIES.lastTotal, sunFactor: 1 });
const present = solve({ ...GEOMETRIES.lastTotal, sunFactor: 1 + E_EARTH_J2000 });
const meanElement = solve({ ...GEOMETRIES.lastTotal, moonFactor: moonExtremes.meanElementPerigeeRatio });
const textbook = solve({ ...GEOMETRIES.lastTotal, sunFactor: 1 + E_EARTH_J2000, moonFactor: moonExtremes.meanElementPerigeeRatio });
const shift = (s) => (s.ageMa === null || h2.ageMa === null ? null : h2.ageMa - s.ageMa);
const sensitivities = {
  lastTotalSunRadiusPlusOnePct: { ...sunPlus, shiftMyr: shift(sunPlus), note: 'H2 with the Sun\'s radius 1 % larger — the shift in Myr per per cent of R☉ (negative: earlier); the standard solar model grows the Sun and the model carries no solar radius of date' },
  lastTotalCircularEarthOrbit: { ...circular, shiftMyr: shift(circular), note: 'H2 with Earth\'s orbit circular — what the attractor\'s extreme buys the totality' },
  lastTotalPresentEccentricity: { ...present, shiftMyr: shift(present), note: 'H2 with today\'s eccentricity held at every age' },
  lastTotalMeanElementPerigee: { ...meanElement, shiftMyr: shift(meanElement), note: 'H2 with the mean-element perigee a(1 − e☾) in place of the series\' extreme — what the evection buys the totality' },
  lastTotalMeanElementPerigeePresentEccentricity: { ...textbook, shiftMyr: shift(textbook), note: 'H2 with both the mean-element perigee and today\'s eccentricity — the textbook figure\'s own assumptions' },
};
const today = {
  meanGeometryUmbraKm: umbraAt(0, GEOMETRIES.meanGeometry).umbraKm,
  nearestMoonFarthestSunUmbraKm: umbraAt(0, GEOMETRIES.lastTotal).umbraKm,
  nearestMoonPresentAphelionUmbraKm: umbraAt(0, { ...GEOMETRIES.lastTotal, sunFactor: 1 + E_EARTH_J2000 }).umbraKm,
  farthestMoonNearestSunUmbraKm: umbraAt(0, GEOMETRIES.firstAnnular).umbraKm,
  note: 'the umbra\'s signed radius at the sub-lunar point at J2000 (> 0 annular, < 0 total) for each geometry',
};

const fmt = (h) => h.ageMa === null ? 'none in domain' : h.ageMa >= 0 ? `${h.ageMa.toFixed(2)} Ma` : `+${(-h.ageMa).toFixed(2)} Myr ahead${h.insideNavigableRange ? '' : ' (BEYOND the navigable range)'}`;
console.log(`e_max (the attractor over ±${ECC_WINDOW_MYR} Myr) = ${E_MAX.toFixed(5)}; R☉ ${R_SUN} km, R☾ ${R_MOON} km${PLANT ? ' (PLANTED +1 %)' : ''}, R⊕ ${R_E} km`);
console.log(`the series' extremes ${EXTREMES_YEARS[0]}–${EXTREMES_YEARS[1]}: perigee ${moonExtremes.perigeeKm.toFixed(1)} km (${moonExtremes.perigeeYear.toFixed(2)}, ratio ${moonExtremes.perigeeRatio.toFixed(5)}; the mean element a(1 − e☾) ${(chain.meanMoonDistanceAtAge(0) * (1 - E_MOON)).toFixed(1)}), apogee ${moonExtremes.apogeeKm.toFixed(1)} km (${moonExtremes.apogeeYear.toFixed(2)}, ratio ${moonExtremes.apogeeRatio.toFixed(5)})`);
console.log(`today: mean geometry ${today.meanGeometryUmbraKm.toFixed(1)} km (annular), nearest Moon / farthest Sun on the attractor ${today.nearestMoonFarthestSunUmbraKm.toFixed(1)} km, at today's aphelion ${today.nearestMoonPresentAphelionUmbraKm.toFixed(1)} km (total), farthest Moon / nearest Sun ${today.farthestMoonNearestSunUmbraKm.toFixed(1)} km`);
for (const h of Object.values(horizons)) console.log(`${h.label.split(' — ')[1]}: ${fmt(h)} — the Moon at ${h.moonDistanceKm === undefined ? '—' : h.moonDistanceKm.toFixed(0)} km (${h.crossings} crossing${h.crossings === 1 ? '' : 's'})`);
for (const [k, s] of Object.entries(sensitivities)) console.log(`${k}: ${fmt(s)}, shift ${s.shiftMyr === null ? '—' : (s.shiftMyr >= 0 ? '+' : '') + s.shiftMyr.toFixed(1) + ' Myr'}`);

const art = {
  _description: 'The eclipse horizons of date — GENERATED by tools/verify/eclipse-horizons.js --write (plan 82). Off the chain\'s quantities of date (the Moon\'s mean distance, the AU, the eccentricity attractor) and the lunar series\' own extremes, through the shadow cone\'s one home: the age where the mean eclipse turned annular (H1), the last age at which any total eclipse is possible (H2), the first age at which any annular eclipse was possible (H3); five sensitivities of H2 recorded and never applied. Forward of J2000 the Moon\'s distance is the LLR rate held constant (the cited history has no future).',
  rule: { geometry: 'the umbra\'s signed radius at the sub-lunar point (along = d☾ − R⊕, d_SM = d☉ − d☾); ≤ 0 total possible, > 0 annular only', moonExtremes: `the lunar series' geocentric distance's minimum and maximum over ${EXTREMES_YEARS[0]}–${EXTREMES_YEARS[1]} (${EXTREMES_STEP_D}-d steps refined to ${EXTREMES_REFINE_D} d), held as ratios to the mean distance at every age — the evection's amplitude of date is not carried`, eccentricityAttractor: `the maximum of the deep eccentricity channel over ±${ECC_WINDOW_MYR} Myr at ${ECC_STEP_YR}-yr sampling, one number at every age`, scanStepMa: SCAN_STEP_MA, scanFutureMa: SCAN_FUTURE_MA, grainMa: GRAIN_MA, heldConstants: 'R☉, R☾, R⊕ at J2000 — the model carries no solar radius of date', forwardBranch: 'forward of J2000 the Moon\'s distance is the LLR rate held constant and the AU its linear law — the cited history has no future' },
  heldConstants: { sunRadiusKm: R_SUN, moonRadiusKm: R_MOON, earthRadiusKm: R_E, moonEccentricityMeanElement: E_MOON, earthEccentricityJ2000: E_EARTH_J2000, eccentricityAttractorMax: E_MAX, moonExtremes, navigableRangeMa: [NAV_OLD_MA, NAV_FUTURE_MA] },
  today, horizons, sensitivities,
  inputs: buildInputsBlock('node tools/verify/eclipse-horizons.js --write', INPUT_FILES),
};

if (PLANT) {
  if (!fs.existsSync(OUT)) { console.error('FAIL — the plant needs a recorded artifact to move against. First run: node tools/verify/eclipse-horizons.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const notLater = Object.keys(horizons).filter((k) => !(rec.horizons[k].ageMa !== null && horizons[k].ageMa !== null && horizons[k].ageMa < rec.horizons[k].ageMa - GRAIN_MA));
  if (notLater.length) { console.error(`FAIL — the plant (the Moon's radius +1 %) did not move ${notLater.join(', ')} later than the record by more than the grain: the instrument is blind.`); process.exit(1); }
  console.error(`FAIL — the plant moved every horizon later than the record (${Object.keys(horizons).map((k) => `${k} ${(rec.horizons[k].ageMa - horizons[k].ageMa).toFixed(1)} Myr`).join(', ')}) — the instrument sees it.`); process.exit(1);
}

if (WRITE) {
  if (fs.existsSync(OUT) && !REBASELINE) {
    const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const moved = Object.keys(horizons).filter((k) => rec.horizons && rec.horizons[k] && Math.abs((rec.horizons[k].ageMa ?? NaN) - (horizons[k].ageMa ?? NaN)) > GRAIN_MA).map((k) => `${k}: ${rec.horizons[k].ageMa} → ${horizons[k].ageMa} Ma`);
    if (moved.length) { for (const m of moved) console.error('  HORIZON MOVED ' + m); console.error('REFUSING: a recorded horizon moved beyond the grain; name the cause and re-run with --write --rebaseline.'); process.exit(1); }
  }
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)} — H1 ${fmt(horizons.meanGeometry)}, H2 ${fmt(horizons.lastTotal)}, H3 ${fmt(horizons.firstAnnular)}`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/eclipse-horizons.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const bad = [];
  (function walk(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) bad.push(`${p}: recorded ${b}, computed ${a}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '/' + k); return; }
    if (a !== b) bad.push(`${p}: recorded ${JSON.stringify(b)}, computed ${JSON.stringify(a)}`);
  })({ rule: art.rule, heldConstants: art.heldConstants, today: art.today, horizons: art.horizons, sensitivities: art.sensitivities }, { rule: rec.rule, heldConstants: rec.heldConstants, today: rec.today, horizons: rec.horizons, sensitivities: rec.sensitivities }, '');
  if (bad.length) { for (const l of bad.slice(0, 20)) console.error('  DIVERGED ' + l); console.error(`FAIL — ${bad.length} value(s) diverged from the recording. Investigate; if this is a conscious re-measurement, --write --rebaseline with the cause named in the commit.`); process.exit(1); }
  console.log(`PASS — the recorded eclipse horizons are reproduced (H1 ${fmt(horizons.meanGeometry)}, H2 ${fmt(horizons.lastTotal)}, H3 ${fmt(horizons.firstAnnular)}).`);
}
