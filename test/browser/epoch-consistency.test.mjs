/**
 * Epoch-consistency gate: the pure f(Y) year-length evaluators must agree
 * with the epoch-anchor chain (recomputeEpochAnchors) at the same epoch.
 *
 *   node test/browser/epoch-consistency.test.mjs      (exit 1 on mismatch)
 *
 * WHY THIS GATE EXISTS. The R16 purity fix froze the evaluators' Fourier
 * baselines to J2000 consts so f(Y) would not depend on scene-epoch state
 * (transparency gate). The contract was that a pure epoch-aware baseline
 * replaces the mutable-global read — but nothing verified the two chains
 * still agreed, and they silently did not: under deep time the evaluators
 * stayed frozen at J2000 while the anchors moved. User-visible result: the
 * solar-day panel froze — LOD_real at year 9001 read 86400.006 s where the
 * model says 86400.156 s, ΔT rate 2.2 s/yr vs 57 s/yr.
 *
 * The snapshot golden master cannot catch this class: it records whatever
 * the code does. This gate pins the INVARIANT between the two chains.
 *
 * Tolerance 0.002 d: above the evaluators' harmonic content (≤ ~3e-4 d for
 * the tropical set), far below the frozen-baseline failure (0.1–0.5 d at
 * ±1–5 Myr).
 *
 * THE NAVIGABLE-DOMAIN ROWS (doc 111 §1.33): (1) the Node twin's JD ↔ scene
 * position round trip closes at the domain's edges (beyond the former ±500 Myr
 * table the two directions extrapolated differently: 817 kyr at −2 Gyr);
 * (2) the browser's position at −700 Myr equals the twin's (one table, two
 * runtimes); (3) the scene Moon's distance at −400 and −700 Myr is the series'
 * (the scene multiplied the recession-scaled series by a(t)/a₀ again: 4.3 % at
 * −400 Myr, invisible in the era). Tolerances: 1e-3 d, 1e-6 yr, 5e-5 relative
 * (the JD's own double round-off at −4e8 yr is 1.3 s ≈ 1 km of lunar motion).
 *
 * THE ONE EARTH ROTATION ANGLE (doc 111 §1.34): the scene's Earth spin about the
 * pole of date, read from the frame probe after a jump, must equal the tier's
 * GMST at the same UT JD (GMST = 270° + spin under the chart) — at the modern
 * eclipse and at the deep JD. The scaffold spin (turns per tropical year of
 * date + a phase anchor) agreed to 0.008° in the era and sat 95° from the tier
 * at −2 Gyr, the umbra ring 95° of longitude from the Moon's shadow, and no row
 * read either. Tolerance 1e-9°: one function on one input across two runtimes.
 */
import { createRequire } from 'node:module';
import { openSimulator } from './harness.mjs';
import { registryNumber } from '../../tools/docs/model-values.mjs';   // the ONE parser of a rendered registry value (U+2212 sign, thousands separators; doc 111 §1.58)
import { meanYearInDaysAtAge, meanMoonDistanceAtAge, meanAuAtAge, posFromJD, jdFromPos, navigablePosRange, meanLunarFreeInclinationDegAtAge, meanLaplaceTiltFromEclipticDegAtAge } from '../../tools/lib/deep-time.js';
import { createModel, DEFAULT_CONSTANTS, ONE_FAMILY_WINDOW_YEARS, createLunarPlaneScales, LUNAR_PLANE_TILT_ANCHOR_DEG, createCassiniState, createEarlyRecession } from '@essrt/physics';
const require = createRequire(import.meta.url);
const DTn = require('../../tools/lib/deep-time.js');   // the Node twin's readers for the Cassini state (plan 31 B)
const { jdToDecimalYear } = require('@essrt/physics/time/calendar');

// The edge JDs are the twin's OWN UT axis (doc 111 §1.36): a linear 365.25-day count overshoots
// the future UT edge by the future ΔT (121 Myr of years at +1 Gyr — the former literal) and
// undershoots the past one. The two exact edges pin the table's inclusive last node.
const DOMAIN_EDGE_JDS = [
  2451545 - 700e6 * 365.25,                              // beyond the former table edge
  jdFromPos(navigablePosRange().posMin + 25e6),          // near the past edge
  jdFromPos(navigablePosRange().posMax - 1e6),           // near the future edge
  jdFromPos(navigablePosRange().posMin),                 // the past edge itself
  jdFromPos(navigablePosRange().posMax),                 // the future edge itself
];
const TOL_ROUNDTRIP_DAYS = 1e-3, TOL_POS_YEARS = 1e-6, TOL_MOON_DIST_REL = 5e-5;
const MOON_DIST_JDS = [2451545 - 400e6 * 365.25, 2451545 - 700e6 * 365.25];
const SPIN_MODERN_JD = 2460409.262, TOL_SPIN_DEG = 1e-9;   // 2024-04-08 18:17 UT, the eclipse
// THE ONE DEEP CLOCK (doc 111 §1.36): the UT JDs the twin's position table gives for four
// positions (years of date since the scene epoch) — the labelled age must be the age the
// physics draws, at −1 Myr, −400 Myr, −2 Gyr and 10 kyr inside the navigable edge.
const CLOCK_POS = [-1e6, -400e6, -2000e6, navigablePosRange().posMin + 1e4];
const CLOCK_JDS = CLOCK_POS.map((p) => jdFromPos(p));
const TOL_CLOCK_YEAR = 1e-6, TOL_CLOCK_TT_DAYS = 1e-3, TOL_RING_REL = 1e-9, TOL_RANGE_YEARS = 1e-6;
// the genesis eclipse browser/registry: ONE finder in two runtimes on the un-converged 4.4-Gyr chain — Chromium's and
// Node's V8 differ at the last bit in Math.pow/sin/cos on 5–15 % of arguments (tools/explore/runtime-math-fingerprint.mjs)
// and a JD double at 2.45e12 has a 4.9e-4-d grain, so the instant is reproducible to the bridge's grain (150 s, the umbra
// seam's bound below; measured 2 ulp = 9.8e-4 d between the runtimes), γ to what that grain spans at the edge's lunar
// rate (0.24 per day → 5e-4), the umbra radius to the registry's rendered 1 km.
const TOL_GENESIS_JD_DAYS = 150 / 86400, TOL_GENESIS_GAMMA = 5e-4, TOL_GENESIS_UMBRA_KM = 1;
// When the two finders SPLIT (the first eclipse is another conjunction in each runtime — doc 111 §1.53's class, measured
// 2026-12-30: the browser read the conjunction one before Node's, β 11.36° against Node's 11.72° at the SAME instant, the
// type rule's partial limit 11.38° between them), the row compares the two Moons at the browser's instant instead: the
// lunar arguments at 4.4 Ga are cycle COUNTS near 2e12, whose double ULP is 0.16° of phase, so a last-bit difference in a
// within-segment sum moves any argument by a few tenths of a degree between runtimes — the measured grain 0.36° of
// latitude, 2.6 km of distance, 0.005 of γ. A candidate whose margin to the limit is inside that grain is marginal in
// BOTH runtimes and the split is the grain, not a defect; a candidate outside it must agree.
const TOL_GENESIS_BETA_CROSS_DEG = 0.5, TOL_GENESIS_CONJ_DEG = 2;   // the grain (3 ULP of the count); the greatest-eclipse refine's reach from the conjunction
const TOL_TOUR_REL = 1e-9, TOL_TOUR_REGISTRY_REL = 5e-3;   // one model, two runtimes; the registry's rounded keys (and their own year definition)
// The placed Moon against its ring: the lunar eccentricity of date bounds the ratio (0.055 at
// J2000, the deep channel below 0.08) — at the genesis the ring once sat 27 % from the Moon,
// sized on the position's tropical-year COUNT while the Moon read the TT age (the owner's
// screenshot at −4.42 Gyr; doc 111 §1.36).
const TOL_MOON_RING_REL = 0.08;
// The published window (doc 111 §1.38): beyond ±2 Myr the panel's rows are the law itself
// (one function, two runtimes — 1e-9); inside, the axial row is the beat of the two displayed
// years, 1.4e-7 from the sampler's own period form today.
const TOL_WINDOW_REL = 1e-9, TOL_WINDOW_BEAT_REL = 1e-6;
const TOL_DAY_ROWS_REL = 1e-8;   // the sidereal/stellar day rows against the package (plan 30 item B; a unit slip is 2.6e-4 at 400 Ma)
const TOL_CP_WAIT_MS = 15000;
const TOL_CP_YEAR_REL = 5e-3;
// plan 31 A2: the cap's footprint (the rendered axis on the raw-curve clock) vs the tier's bridged ground point — the two
// clocks part by ~110 s (0.46° of longitude in the era: 2024 53 km, 1999 39 km). In that interval the shadow's ground
// track moves by the Moon's orbital speed PLUS the ground's rotation — 5.2 km/s on the genesis' 5.5-h day with the Moon at
// 39,800 km (1.5 km/s today) — in a direction the event's geometry sets, so the bound is the seam's class × that speed OF
// DATE, read at the genesis eclipse's own year, never a kilometre count at one event's latitude: the edge's first eclipse is
// another event on each UT clock (doc 111 §1.53) and read 91 km at −47° on one clock, 188 km at −31° on the next (the
// rotation's 2° alone was 94 km at 43°); the two defects the row was born from read 6,041 km.
const TOL_GENESIS_UMBRA_SEAM_S = 150;
const TOL_STEP_DAY_REL = 2e-3;   // a "1 day" step in TT days (plan 30 item I): the captured count-year fraction read 0.8975 at the genesis; a JD at 2.5e12 has 5e-4 d of granularity
const TOL_MOON_RATE_REL = 0.15;  // the rendered Moon's one-day rate against 360°/the sidereal month of date (plan 30 item J): the orbit's wobble is ≤ 10 %, the J2000 fallback 0.035    // a cardinal year length against the tropical year of date (plan 30 item E; the wobble ≤ 9e-4 at 4.4 Ga, a skipped year is 1.0)    // the cardinal rows of a paused landing: solved after its frame (plan 30 item D; the hold left them a minute stale)

const EPOCHS_MA = [-5, -1, 1, 5];
const TOL_DAYS = 0.002;
// The Predictions panel's "Model (LOD days)" solar row (the one-source tropical
// year over the Layer-4 day) against the engine's published solar-day count
// (meanYearInDaysAtAge: the tidal-chain mean year over the same day — the
// registry's daysPerYearAt… rows). The two years differ by the one-source
// family's secular correction, ≤ 1e-5 d here; the tolerance sits far above
// that and far below a unit slip (a year over 86,400 s instead of the day of
// date reads 365.2 where the count is 366–382).
const TOL_LOD_DAYS = 0.002;

const s = await openSimulator();

const rows = await s.page.evaluate(({ EPOCHS_MA }) => {
  const T = window.__test__;
  T.resetEpochToJ2000();
  const out = [];
  for (const t of EPOCHS_MA) {
    T.setEpochByAge(t);
    const a = T.anchors();
    const year = 2000 - t * 1e6;
    // Phase 20.2 delegation-gate purity pin: evaluate the Layer-4 composite
    // while the scene sits on the foreign epoch...
    const lodRealMutated = T.computeLodRealSecondsAtEpoch(year);
    T.resetEpochToJ2000();
    out.push({
      t, year,
      // What the epoch-anchor chain says at this epoch (the mutated globals).
      // The sidereal anchor is the ONE remaining sidereal-year global (the
      // "kinematic" twin is a J2000 constant since the year/day collapse).
      // (the anchor chain carries no anomalistic year; the anomalistic law's
      // purity is pinned by the fifth gate and the sampler-purity gate.)
      sidKinAnchor: a.meansiderealyearlengthinDays,
      solAnchor: a.meansolaryearlengthinDays,
      // What the pure f(Y) evaluators say at the same year, J2000 scene state.
      // the year lengths of date in days of the epoch (the published SI year
      // lengths over the kinematic day of date)
      sidEval: T.siderealYearDaysOfDate(year),
      solEval: T.tropicalYearDaysOfDate(year),
      // ...and again at J2000 scene state — must be bit-equal (purity).
      lodRealPure: T.computeLodRealSecondsAtEpoch(year),
      lodRealMutated,
      // The panel's LOD-days solar row as a pure function of the year.
      solarLodDays: T.yearLodDaysAtYear(year).solar,
    });
  }
  return out;
}, { EPOCHS_MA });

// The navigable-domain rows: the browser's scene position and Moon at deep JDs
// (each a seated deep jump, ~10 s with the banks landed).
const domainRows = await s.page.evaluate(({ POS_JD, MOON_JDS, SPIN_JD, DEEP_JD }) => {
  const T = window.__test__;
  // plan 31 A2: beside the spin, the scene's obliquity rule (the drawn ε, the hybrid's, its beat
  // mean, the cited mean, the hand-over weight; the rendered axis against the frame) and the
  // Moon's drawn plane (the ring's normal against the Laplace pole and the ecliptic pole)
  const spinAt = (jd) => { T.jumpJD(jd); const f = T.worldFrameProbe(); return { jd: f.julianDay, earthSpinDeg: f.earthSpinDeg, axisPoleChord: f.axisPoleChord, eps: T.sceneObliquityProbe(jd), ring: T.moonRingProbe() }; };
  const spin = [spinAt(SPIN_JD), spinAt(DEEP_JD), spinAt(POS_JD)];
  const scenePos = T.scenePos();
  const moon = MOON_JDS.map((jd) => ({ jd, distKm: T.moonSceneState(jd).distKm }));
  const range = T.navigablePosRange();
  return { scenePos, moon, spin, range };
}, { POS_JD: DOMAIN_EDGE_JDS[0], MOON_JDS: MOON_DIST_JDS, SPIN_JD: SPIN_MODERN_JD, DEEP_JD: MOON_DIST_JDS[0] });
// THE ONE DEEP CLOCK (doc 111 §1.36): at each UT JD the scene's position, its year of date, the
// TT instant of that position, the Moon's ring radius and the placed Moon's distance. The ring
// is sized by the epoch anchors, which the RENDER LOOP updates from the scene's year of date —
// so each jump is followed by a rendered frame before the read (a read in the same tick sees
// the previous epoch's ring: the one-jump-late artefact measured in plan 27).
domainRows.clock = [];
// plan 30 item D: the Predictions folders a visitor would open are open here, so the pane's
// view of them (what the visitor sees) can be read against the live fields after each landing
await s.page.evaluate(() => { const T = window.__test__; for (const t of ['Predictions for Earth', 'Orbital Elements', 'Cardinal Points']) T.paneFolderExpand(t, true); });
for (const jd of CLOCK_JDS) {
  const tLand = Date.now();
  await s.page.evaluate((jd) => window.__test__.jumpJD(jd), jd);
  await s.page.waitForTimeout(1500);
  // the cardinal rows of a paused landing are solved right after its frame (item D): wait for
  // this epoch's rows (the SS instant within two years of the landing), at most 30 s, and record it
  let cpWaitMs = NaN;
  for (let i = 0; i < 60; i++) {
    const near = await s.page.evaluate((jd) => { const p = window.__test__.predictionsProbe(['cpSSJD']); return Math.abs(p.cpSSJD - jd) < 3 * 1600; }, jd);
    if (near) { cpWaitMs = Date.now() - tLand; break; }
    await s.page.waitForTimeout(500);
  }
  domainRows.clock.push(await s.page.evaluate((jd) => {
    const T = window.__test__;
    const pos = T.scenePos(); const ring = T.moonRingProbe();
    // plan 30 item J: the rendered Moon's mean motion — its series longitude one UT day (one solar
    // day of date) on, against 360°/the sidereal month of date below (the J2000 fallback reads 0.035)
    const lonNow = T.moonSceneState(jd).lonDeg, lonNext = T.moonSceneState(jd + 1).lonDeg;
    const moonRateDegPerSolarDay = ((((lonNext - lonNow) % 360) + 540) % 360) - 180;
    const P = T.paneBindingsDump();
    // a monitor's view is tweakpane's buffer (the dump stringifies it as a JSON array): its last entry
    const paneOf = (/** @type {string} */ part, /** @type {string} */ label) => {
      const b = P.find((x) => x.path.includes(part) && x.label === label);
      if (!b) return NaN;
      const v = typeof b.value === 'string' && b.value.startsWith('[') ? JSON.parse(b.value) : b.value;
      return Number(Array.isArray(v) ? v[v.length - 1] : v);
    };
    // plan 30 item I: a "1 day" step is one SI day of TT at every epoch (the captured fraction of
    // the count year read 0.8975 d at the genesis — "1 hour" stepped 53.9 min); step, read, step back
    T.setStepYears(1 / 365); const posA = T.scenePos(); T.stepBy(1); const posB = T.scenePos(); T.stepBy(-1); T.setStepYears(7 / 365);
    const stepDayTTDays = T.jdTTFromPos(posB) - T.jdTTFromPos(posA);
    return { jd, pos, year: T.sceneYearOfDate(jd), jdTT: T.jdTTFromPos(pos), ringScene: ring ? ring.ringRadiusScene : NaN, moonDistKm: T.moonSceneState(jd).distKm, stepDayTTDays,
      // plan 30 item A: the Predictions panel's live year and precession fields at this landing
      pred: T.predictionsProbe(['solarYearSeconds', 'siderealYearSeconds', 'anomalisticYearSeconds', 'axialPrecession', 'siderealDayReal', 'stellarDayReal', 'lengthofAU', 'cpSSJD', 'cpSSYearLen', 'cpVEYearLen', 'cpAEYearLen', 'cpWSYearLen']),
      // plan 30 item D: the pane's VIEW of two rows that read a previous landing's value before the fix
      paneAU: paneOf('Orbital Elements', 'Length of AU (km)'), paneSSLen: paneOf('Cardinal Points/S', 'Year Length (LOD d)'), moonRateDegPerSolarDay,
      // plan 33: the Moon panel's eclipse-formula rows at this landing (the browser's tier model)
      eclipseFormula: T.eclipseFormulaRows() };
  }, jd));
  domainRows.clock[domainRows.clock.length - 1].cpWaitMs = cpWaitMs;
}
// plan 27 step C: the genesis eclipse — the browser's own finder on the seated tier model (one
// finder, two runtimes), read here and compared below with the registry's run of it on the Node
// twin (`genesisFirstSolarEclipse*`, written by values:package:write).
domainRows.genesis = await s.page.evaluate(() => window.__test__.genesisEclipse());
// plan 82: the mean-geometry eclipse horizon — the browser's own solve (ONE home eclipse/eclipse-horizons.cjs) on
// its seated model, compared below with the Node record data/eclipse-horizons.json at the solve's grain
domainRows.annularTurn = await s.page.evaluate(() => window.__test__.annularTurnHorizon());
// plan 31 A2 (doc 111 §1.44): at the genesis eclipse the painted umbra — the TIER's ground point — must sit
// where the rendered shadow axis pierces the drawn globe (the cap is built from both; the tier once read its
// obliquity at the SI-linear label year, 1.3 Gyr from the instant, and put the two 11° apart). The cap
// updates in the render loop: land, let a frame draw, then read.
if (domainRows.genesis) {
  await s.page.evaluate((jd) => window.__test__.jumpJD(jd), domainRows.genesis.jd);
  await s.page.waitForTimeout(1500);
  domainRows.genesisUmbra = await s.page.evaluate(() => window.__test__.umbraDiscState());
}
// plan 27 step D: the Origin tour's station values — the browser's package model at each station's
// engine year (pure, no jump), compared below with the Node model at the same year (one model,
// two runtimes) and, at the Devonian, with the registry's own keys.
domainRows.tour = await s.page.evaluate(() => { const T = window.__test__; return T.tourStations().map((ageMa, i) => ({ ageMa, ...T.tourStationValues(i) })); });
// plan 31 B+C: the origin chapter's hand-off numbers on the browser's chain (the early recession scenario, ONE home
// moon/early-recession), compared below with the Node twin on tools/lib's readers
domainRows.chapterHandover = await s.page.evaluate(() => window.__test__.originChapterHandover());
// THE HONEST EDGE (plan 27 step B): a jump past either edge lands ON the edge, never beyond —
// beyond it the readers fell back to a linear count (630 solar days per year one day before the
// genesis, the owner's measurement).
domainRows.edge = await s.page.evaluate(({ beforeJD, afterJD }) => {
  const T = window.__test__;
  T.jumpJD(beforeJD); const past = T.scenePos();
  T.jumpJD(afterJD); const future = T.scenePos();
  // the two FIELD paths, as a user drives them: a date before the genesis and a Julian Day before
  // it both land on the edge, and all three fields read the edge (owner, 2026-11-03)
  const edgePos = T.navigablePosRange().posMin;
  const edgeLabel = T.sceneDateLabel(edgePos);
  // (plan 29: the Date is the civil UT calendar everywhere — a year of 365.25 solar days — so the
  // date typed must lie beyond the edge's UT count, 6.76 billion calendar years; the Year of date
  // field counts orbits, so −5,000,000,000 there lies beyond the 4.43-billion-orbit edge)
  T.enterDateTime('-9000000000-01-01', '00:00:00'); const viaDate = T.clockFields();
  T.jumpJD(2451545); T.enterYearOfDate('-5000000000', '00:00:00'); const viaYear = T.clockFields();
  T.jumpJD(2451545); T.enterJulianDay(beforeJD); const viaJD = T.clockFields();
  return { past, future, edgeLabel, viaDate, viaYear, viaJD };
}, { beforeJD: jdFromPos(navigablePosRange().posMin) - 1e6, afterJD: jdFromPos(navigablePosRange().posMax) + 1e6 });
// plan 29 (one clock, doc 111 §1.40): the LABEL on the UT clock — the civil calendar at every
// position and the Year of date (the orbit count) beside it. (1) Typed ≡ displayed on the
// KEYSTROKE route (the pane's inputs, as a user types) at both former seams ±20 d and at the four
// deep landings, through the Date/Time fields AND through the Year of date field: each lands on
// the same UT instant and, inside the double's grain, shows the same strings (the former TT form
// landed a −1000 date 7 h off through the hook, and a 24:00:00 a day early). (2) Across each
// former seam in one-UT-day steps: the label's parsed instant is the landing's and advances one
// solar day per step; the Year of date's day advances one per step. (3) The orbit year's day 1 at
// 00:00 is the midnight of the day that holds the year's first instant; `Y` alone, `Y d1` and
// `Y · day 1/N` read the same. (4) In the era the Year of date equals the calendar year and its
// day the calendar's day-of-year within a day. (5) The 'Engine age (TT)' row at the past edge is
// the registry's TT age of the edge.
const SEAM_JDS = [jdFromPos(-3000), jdFromPos(3000)];
const LABEL_PROBE_JDS = [SEAM_JDS[0] - 20, SEAM_JDS[0] + 20, SEAM_JDS[1] - 20, SEAM_JDS[1] + 20, ...CLOCK_JDS];
const LABEL_SEAM_WALKS = SEAM_JDS.map((jd) => Array.from({ length: 7 }, (_, k) => jd - 3 + k));
const COUNT_YEARS = [-1001, 5001, -399998000, -2000000000];
const ERA_JD = 2461000.5;   // 2025-11-21 00:00 UT
domainRows.label = await s.page.evaluate(({ probeJDs, walks, countYears, eraJD }) => {
  const T = window.__test__;
  const closure = probeJDs.map((jd) => {
    T.jumpJD(jd); const f0 = T.clockFields();
    T.typeDateTime(f0.date, f0.time); const f1 = T.clockFields();
    T.jumpJD(jd); T.typeYearOfDate(f0.yearOfDate); const f2 = T.clockFields();
    return { jd, pos: f0.pos, date: f0.date, time: f0.time, yearOfDate: f0.yearOfDate, date1: f1.date, time1: f1.time, jd1: f1.julianDay, jd2: f2.julianDay, yearOfDate2: f2.yearOfDate };
  });
  const walk = walks.map((jds) => jds.map((jd) => { T.jumpJD(jd); const f = T.clockFields(); return { jd, pos: f.pos, date: f.date, time: f.time, yearOfDate: f.yearOfDate, jdParsed: T.jdOfPos(T.posOfDateTime(f.date, f.time)) }; }));
  const count = countYears.map((Y) => {
    const p = T.posOfYearOfDate(`${Y} d1`, '00:00:00');
    return { Y, day1: T.jdOfPos(p), bare: T.jdOfPos(T.posOfYearOfDate(`${Y}`, '00:00:00')), dotted: T.jdOfPos(T.posOfYearOfDate(`${Y} · day 1/999`, '00:00:00')), yearStartJD: T.jdOfPos(T.orbitYearStartPos(Y)), label: T.yearOfDateLabel(p) };
  });
  T.jumpJD(eraJD); const era = T.clockFields();
  // (5) the Step buttons cross each seam by whole years (the owner 2026-11-08: stuck at −1000 —
  // the civil-date step had no civil date to move in the count form): 1-year steps from 5 years
  // inside each seam, 10 out and 10 back, every step ≈ one year of position
  const steps = [-2995, 2995].map((start) => {
    T.enterPos(start); T.setStepYears(1);
    const out = [T.scenePos()];
    const dir = start < 0 ? -1 : 1;
    for (let k = 0; k < 10; k++) { T.stepBy(dir); out.push(T.scenePos()); }
    for (let k = 0; k < 10; k++) { T.stepBy(-dir); out.push(T.scenePos()); }
    T.setStepYears(7 / 365);
    return { start, positions: out, labels: out.length ? [T.sceneDateLabel(out[5]), T.sceneDateLabel(out[10])] : [] };
  });
  return { closure, walk, count, steps, era, edgeAge: T.engineAgeText(T.navigablePosRange().posMin) };
}, { probeJDs: LABEL_PROBE_JDS, walks: LABEL_SEAM_WALKS, countYears: COUNT_YEARS, eraJD: ERA_JD });

const pageErrors = s.errors.length;
await s.dispose();
if (pageErrors) console.log(`  note: ${pageErrors} page error(s) during load`);

console.log('EPOCH CONSISTENCY — f(Y) evaluators vs recomputeEpochAnchors');
console.log('============================================================');
let fail = 0;
for (const r of rows) {
  for (const [label, evalV, anchorV] of [
    ['sidereal', r.sidEval, r.sidKinAnchor],
    ['tropical', r.solEval, r.solAnchor],
  ]) {
    // ESSRT_EPOCH_PLANT=1: the first evaluator-vs-anchor difference +1 d — the fail-proof (doc 111 §2)
    const d = evalV - anchorV + (process.env.ESSRT_EPOCH_PLANT === '1' && r === rows[0] && label === 'sidereal' ? 1 : 0);
    const ok = Number.isFinite(d) && Math.abs(d) <= TOL_DAYS;
    if (!ok) fail++;
    console.log(`${ok ? '  ok ' : 'FAIL '} ${String(r.t).padStart(4)} Ma  ${label.padEnd(22)}`
      + ` eval ${Number(evalV).toFixed(9)}  anchor ${anchorV.toFixed(9)}  Δ ${Number(d).toExponential(2)} d`);
  }
}

// Delegation-gate purity pin (Phase 20.2): the Layer-4 composite must be
// scene-state independent — bit-equal on the mutated epoch and at J2000 state.
for (const r of rows) {
  const ok = Object.is(r.lodRealPure, r.lodRealMutated);
  if (!ok) fail++;
  console.log(`${ok ? '  ok ' : 'FAIL '} ${String(r.t).padStart(4)} Ma  lodReal purity`
    + `         ${Number(r.lodRealPure).toFixed(9)} s ${ok ? '(bit-equal)' : `vs mutated ${r.lodRealMutated}`}`);
}

// The LOD-days row (the Predictions panel's solar-day count of date) against the
// engine's meanYearInDaysAtAge — the unit pin: SI days ≠ LOD days.
for (const r of rows) {
  const engine = meanYearInDaysAtAge(r.t);
  const d = r.solarLodDays - engine;
  const ok = Number.isFinite(d) && Math.abs(d) <= TOL_LOD_DAYS;
  if (!ok) fail++;
  console.log(`${ok ? '  ok ' : 'FAIL '} ${String(r.t).padStart(4)} Ma  LOD days (solar)      `
    + ` panel ${Number(r.solarLodDays).toFixed(6)}  engine ${engine.toFixed(6)}  Δ ${Number(d).toExponential(2)} d`);
}

// THE NAVIGABLE DOMAIN (doc 111 §1.33) — (1) the Node twin's round trip at the edges
for (const jd of DOMAIN_EDGE_JDS) {
  const pos = posFromJD(jd), back = pos === null ? NaN : jdFromPos(pos);
  const d = back - jd;
  // the double's resolution: one ULP of a 4.4e9-year position is 30 s of TT and up to 1,500 UT
  // solar days per year of date at the genesis — 1.9e-3 UT days per ULP (measured at the edge)
  const tol = Math.max(TOL_ROUNDTRIP_DAYS, 2 * Math.abs(pos) * Number.EPSILON * 1500);
  const ok = Number.isFinite(d) && Math.abs(d) <= tol;
  if (!ok) fail++;
  console.log(`${ok ? '  ok ' : 'FAIL '} JD ${jd.toFixed(0).padStart(14)}  pos round trip      `
    + ` Δ ${Number(d).toExponential(2)} d`);
}
// (2) the browser's position is the twin's
{
  const twin = posFromJD(DOMAIN_EDGE_JDS[0]);
  const d = domainRows.scenePos - twin;
  const ok = Number.isFinite(d) && Math.abs(d) <= TOL_POS_YEARS;
  if (!ok) fail++;
  console.log(`${ok ? '  ok ' : 'FAIL '} −700 Myr  scene pos vs twin      `
    + ` browser ${domainRows.scenePos}  twin ${twin}  Δ ${Number(d).toExponential(2)} yr`);
}
// (3) the scene Moon's distance is the series' (recession included once)
{
  const root = '../../';
  const m = createModel(undefined, {
    secularSeriesArtifact: require(`${root}data/nbody-secular-series.json`),
    spinCheckpointsArtifact: require(`${root}data/spin-axis-checkpoints.json`),
    lunarCheckpointsArtifact: require(`${root}data/lunar-cumulative-checkpoints.json`),
  });
  for (const r of domainRows.moon) {
    const series = m.moon.distanceKmAtJD(r.jd);
    const rel = (r.distKm - series) / series;
    const ok = Number.isFinite(rel) && Math.abs(rel) <= TOL_MOON_DIST_REL;
    if (!ok) fail++;
    console.log(`${ok ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Moon distance scene/series`
      + ` ${r.distKm.toFixed(1)} / ${series.toFixed(1)} km  rel ${Number(rel).toExponential(2)}`);
  }
  // THE ONE EARTH ROTATION ANGLE (doc 111 §1.34): the scene's spin ≡ the tier's GMST at the UT JD
  const wrap360 = (d) => ((d % 360) + 360) % 360;
  for (const r of domainRows.spin) {
    const scene = wrap360(270 + r.earthSpinDeg), tier = wrap360(m.eclipse.gmstDegAtJD(r.jd));
    const d = ((scene - tier + 540) % 360) - 180;
    const ok = Number.isFinite(d) && Math.abs(d) <= TOL_SPIN_DEG;
    if (!ok) fail++;
    console.log(`${ok ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Earth spin scene/tier GMST`
      + ` ${scene.toFixed(6)} / ${tier.toFixed(6)}°  Δ ${Number(d).toExponential(2)}°`);
  }
  // PLAN 31 A2 — the scene's obliquity beyond the hybrid's domain (doc 111 §1.44): the hybrid
  // itself in the era (weight 0); beyond it the CITED mean of date (≡ the Node package's) carrying
  // the hybrid's wobble about its beat mean (weight 1 at −400 Myr and at the edge), the rendered
  // axis built from that ε (the frame chord 0); and the Moon's drawn plane: the ring's normal
  // against the Laplace pole ≡ the chain's free inclination of date, against the ecliptic pole ≡
  // the composed ecliptic inclination the panel row shows (the tilt's sign and the node together),
  // the tilt ≡ the series' anchor × the chain's shape.
  const planeScales = createLunarPlaneScales({ tiltDegAtAge: meanLaplaceTiltFromEclipticDegAtAge, freeInclinationDegAtAge: meanLunarFreeInclinationDegAtAge });
  // PLAN 31 B — the Node twin of the Moon's Cassini state of date, on tools/lib's readers (the browser builds the same on the chain's)
  const cassiniNode = createCassiniState({
    constants: { gmEarthMoonM3S2: DTn.EPOCH_PARAMS.gmEarthMoonM3S2, earthRadiusMetres: DTn.EPOCH_PARAMS.earthRadiusM, moonInclinationJ2000Deg: meanLunarFreeInclinationDegAtAge(0), moonObliquityEclipticJ2000Deg: 1.5424 },
    fns: { moonDistanceMetresAtAge: DTn.meanMoonDistanceMetresAtAge, lunarNodePeriodSecondsAtAge: DTn.meanLunarNodePrecessionAtAge, freeInclinationDegAtAge: meanLunarFreeInclinationDegAtAge, freeInclinationBandDegAtAge: DTn.meanLunarFreeInclinationBandDegAtAge },
  });
  for (const r of domainRows.spin) {
    const e = r.eps, tMa = (2000 - e.year) / 1e6, era = r.jd === SPIN_MODERN_JD;
    const citedNode = m.earth.meanObliquityCitedDeg(e.year);
    const expected = era ? e.epsHybridDeg : citedNode + (e.epsHybridDeg - e.beatMeanDeg);
    // the TWIN: the package model composes the same rule on its own sampler and beat table — one value
    const twinNode = m.earth.sceneObliquityDeg(e.year), dTwin = e.epsSceneDeg - twinNode;
    const okEps = (era ? e.weight === 0 : e.weight === 1) && Math.abs(e.epsSceneDeg - expected) <= 1e-9 && Math.abs(dTwin) <= 1e-9 && Math.abs(e.axisTiltDeg - e.epsSceneDeg) <= 1e-9 && Number.isFinite(r.axisPoleChord) && r.axisPoleChord <= 1e-9;
    if (!okEps) fail++;
    console.log(`${okEps ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  scene obliquity ${e.epsSceneDeg.toFixed(4)}° (hybrid ${e.epsHybridDeg.toFixed(4)}, beat mean ${e.beatMeanDeg.toFixed(4)}, cited ${Number(citedNode).toFixed(4)}, w ${e.weight})  Δ ${Number(e.epsSceneDeg - expected).toExponential(1)}°  twin Δ ${Number(dTwin).toExponential(1)}°  axis chord ${Number(r.axisPoleChord).toExponential(1)}`);
    const g = r.ring, ps = planeScales(tMa);
    const iLNode = meanLunarFreeInclinationDegAtAge(tMa) ?? NaN, tiltNode = LUNAR_PLANE_TILT_ANCHOR_DEG * (ps ? ps.tiltShape : NaN);
    const okRing = !!g && Math.abs(g.incDeg - g.incExpectedDeg) <= 1e-6 && Math.abs(g.incExpectedDeg - iLNode) <= 1e-9 && Math.abs(g.eclInclMeasuredDeg - g.eclInclExpectedDeg) <= 1e-6 && Math.abs(g.tiltDeg - tiltNode) <= 1e-12
      && g.eclInclExpectedDeg >= Math.abs(g.incExpectedDeg - g.tiltDeg) - 1e-9 && g.eclInclExpectedDeg <= g.incExpectedDeg + g.tiltDeg + 1e-9;
    if (!okRing) fail++;
    console.log(`${okRing ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Moon plane of date: free inclination ${g ? g.incDeg.toFixed(6) : 'NaN'}° (chain ${iLNode.toFixed(6)}), tilt ${g ? g.tiltDeg.toFixed(6) : 'NaN'}° (${tiltNode.toFixed(6)}), ecliptic inclination drawn/composed ${g ? g.eclInclMeasuredDeg.toFixed(6) : 'NaN'} / ${g ? g.eclInclExpectedDeg.toFixed(6) : 'NaN'}°`);
    // PLAN 31 B (doc 111 §1.49): the Moon's AXIAL TILT of date — the drawn axis (the mesh's rotation.z, the obliquity
    // to its orbit normal in the scene's signed convention) ≡ the Cassini state on the chain's regime readers (ONE
    // home moon/cassini-state, the Node twin on tools/lib): state 2 at the era and at 2.46 Ga (|ε| 6.70° today, 7.8°
    // at 2.46 Ga), state 1 at the edge (|ε| < 1.5°); the measured composition exact at J2000.
    const cs = cassiniNode.stateAtAge(Math.round(tMa * 1e4) / 1e4);   // the scene evaluates at its 100-yr grain's age
    const okTilt = !!g && !!cs && Number.isFinite(g.axialTiltDeg) && Math.abs(g.axialTiltDeg - cs.obliquityToOrbitDeg) <= 1e-9 && g.axialTiltState === cs.state
      && (era ? Math.abs(g.axialTiltDeg + 6.6997) <= 1e-3 && cs.state === 2 : true) && (tMa > 4400 ? cs.state === 1 && Math.abs(cs.obliquityToOrbitDeg) < 1.5 : true) && (tMa > 2000 && tMa < 2500 ? cs.state === 2 && Math.abs(cs.obliquityToOrbitDeg) > 8.5 && Math.abs(cs.obliquityToOrbitDeg) < 10.5 : true);
    if (!okTilt) fail++;
    console.log(`${okTilt ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Moon axial tilt of date: drawn ${g && Number.isFinite(g.axialTiltDeg) ? g.axialTiltDeg.toFixed(6) : 'NaN'}° (Cassini state ${g ? g.axialTiltState : '?'}), Node ${cs ? cs.obliquityToOrbitDeg.toFixed(6) : 'null'}° (state ${cs ? cs.state : '?'}, θ ${cs ? cs.thetaDeg.toFixed(3) : '?'}°, i_L ${cs ? cs.inclinationDeg.toFixed(3) : '?'}°)`);
  }
  // THE ONE DEEP CLOCK (doc 111 §1.36): (1) the scene's labelled year of date ≡ the civil year
  // of the TT instant the model's bridge gives (the engine's year axis, two runtimes — NOT the
  // position's tropical-year count, 2.4 Myr from it at the genesis); (2) the TT instant of the
  // position ≡ the UT JD plus the model's bridge; (3) the Moon's ring ≡ the cited distance at
  // the labelled age (the ring used to read the UT count's SI-day label: 95,882 km against a
  // Moon at 321,601 at the edge), and the placed Moon within the eccentricity of its ring;
  // (4) the browser's navigable range ≡ the twin's, and a jump past an edge lands on it.
  for (const r of domainRows.clock) {
    const modelYear = jdToDecimalYear(r.jd + m.eclipse.deltaTSecondsAtJD(r.jd) / 86400);
    const dYear = r.year - modelYear;
    const okYear = Number.isFinite(dYear) && Math.abs(dYear) <= TOL_CLOCK_YEAR;
    if (!okYear) fail++;
    console.log(`${okYear ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  year of date scene/model  ${r.year.toFixed(6)} / ${Number(modelYear).toFixed(6)}  Δ ${Number(dYear).toExponential(2)} yr`);
    const jdTTModel = r.jd + m.eclipse.deltaTSecondsAtJD(r.jd) / 86400;
    const dTT = r.jdTT - jdTTModel;
    const okTT = Number.isFinite(dTT) && Math.abs(dTT) <= TOL_CLOCK_TT_DAYS;
    if (!okTT) fail++;
    console.log(`${okTT ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  TT instant position/bridge  Δ ${Number(dTT).toExponential(2)} d  (TT age ${((2451545 - jdTTModel) / 365.25 / 1e6).toFixed(3)} Ma)`);
    // the ring's age is the INSTANT's on the model's axis (epoch.yearToTMa of the engine year — the
    // scene's epoch sync reads it there since plan 75 H; the former (2000.5 − label)/1e6 was the scene
    // epoch's anchor on the civil label, half a year of age — 5 m of recession at the genesis edge)
    const ageInstant = m.epoch.yearToTMa(m.time.sceneYearFromJDUT(r.jd));
    const ringKm = r.ringScene * meanAuAtAge(ageInstant) / 100, citedKm = meanMoonDistanceAtAge(ageInstant);
    const relRing = (ringKm - citedKm) / citedKm;
    const okRing = Number.isFinite(relRing) && Math.abs(relRing) <= TOL_RING_REL;
    if (!okRing) fail++;
    console.log(`${okRing ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Moon ring/cited a(t) at the instant's age  ${ringKm.toFixed(1)} / ${citedKm.toFixed(1)} km  rel ${Number(relRing).toExponential(2)}`);
    const relMoon = r.moonDistKm / ringKm - 1;
    const okMoon = Number.isFinite(relMoon) && Math.abs(relMoon) <= TOL_MOON_RING_REL;
    if (!okMoon) fail++;
    // PLAN 33 — the Moon panel's eclipse-formula rows ≡ the Node model's formula at the same UT instant:
    // the next lunar and solar eclipse (instant, type, regime), the shortest node recurrence and the
    // seasons per year — one formula, two runtimes, the same banks, so the doubles are identical.
    {
      const b = r.eclipseFormula, F = m.eclipse.formula;
      const nl = F.nextEclipseAfter(r.jd, 'lunar'), ns = F.nextEclipseAfter(r.jd, 'solar');
      const jdTT = r.jd + m.eclipse.deltaTSecondsAtJD(r.jd) / 86400;
      const R = F.recurrencesAt(jdTT), S = F.statisticsAt(jdTT);
      // the instant bit-exact inside the certified window (|year| ≤ 50 kyr), within 4 ulp of the UT Julian Day beyond:
      // the two runtimes' transcendental Math differs at the last bit (the runtime fingerprint; test/cross-engine.test.mjs'
      // rule) — measured 2 ulp on the −2 Gyr solar syzygy under the day-length law's hyperbolic spin solve (plan 71 B)
      const ulpOf = (/** @type {number} */ x) => 2 ** (Math.floor(Math.log2(Math.abs(x))) - 52);
      const deep = Math.abs(r.jd - 2451545) > 50000 * 365.25;
      const sameJD = (/** @type {number} */ x, /** @type {number} */ y) => deep ? Math.abs(x - y) <= 4 * ulpOf(x) : x === y;
      const same = (/** @type {any} */ x, /** @type {any} */ y) => (x === null || y === null) ? x === y : (sameJD(x.jdUT, y.jdUT) && x.type === y.type && x.regime === y.regime);
      const okF = !!b && !b.error && same(b.lunar, nl) && same(b.solar, ns)
        && JSON.stringify(b.node0) === JSON.stringify(R && R.node[0] ? [R.node[0].synodicMonths, R.node[0].cycles] : null)
        && (S ? Math.abs(b.seasons - S.seasonsPerYear) <= 1e-12 : b.seasons === null);
      if (!okF) fail++;
      console.log(`${okF ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  eclipse formula rows browser/Node  lunar ${b && b.lunar ? `${b.lunar.type} ${b.lunar.regime} JD ${b.lunar.jdUT.toFixed(5)}` : '—'} / ${nl ? `${nl.type} ${nl.regime} JD ${nl.jdUT.toFixed(5)}` : '—'} · solar ${b && b.solar ? b.solar.type : '—'} / ${ns ? ns.type : '—'} · node ${b ? JSON.stringify(b.node0) : '—'} · seasons ${b && b.seasons !== null ? b.seasons.toFixed(3) : '—'}${b && b.error ? ' · ERROR ' + b.error : ''}`);
    }
    console.log(`${okMoon ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  placed Moon / its ring  ${r.moonDistKm.toFixed(0)} / ${ringKm.toFixed(0)} km  rel ${Number(relMoon).toExponential(2)}  (bound ${TOL_MOON_RING_REL}, the eccentricity of date)`);
    // THE PUBLISHED WINDOW (doc 111 §1.38, plan 30 item A): the Predictions panel's year and
    // precession rows ≡ the Node model's PUBLISHED values at the same engine year — the TT
    // Julian year of the instant (never the position count). Inside ±2 Myr the panel's axial
    // row is the beat of its two displayed years and parts from the sampler's own period form
    // by ~1e-7; beyond, the rows ARE the law (one function, two runtimes) and the anomalistic
    // row, unresolved there, is NaN (the panel prints "—"). Before the switch the panel read
    // 384.6 SI days and −19.6 yr of precession at the genesis for the law's 328.2 and 8.92.
    {
      const E = 2000 + (r.jdTT - 2451545) / 365.25;
      const inWindow = Math.abs(E - 2000) <= ONE_FAMILY_WINDOW_YEARS;
      const p = r.pred;
      const rel = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) / Math.abs(b);
      const dTrop = rel(p.solarYearSeconds, m.epoch.tropicalYearSecondsAtYear(E));
      const dSid = rel(p.siderealYearSeconds, m.epoch.siderealYearSecondsAtYear(E));
      const dPrec = rel(p.axialPrecession, m.epoch.axialPrecessionYearsAtYear(E));
      const anomOk = inWindow ? Number.isFinite(p.anomalisticYearSeconds) : Number.isNaN(p.anomalisticYearSeconds);
      const okW = [dTrop, dSid].every((d) => Number.isFinite(d) && d <= TOL_WINDOW_REL) && Number.isFinite(dPrec) && dPrec <= (inWindow ? TOL_WINDOW_BEAT_REL : TOL_WINDOW_REL) && anomOk;
      if (!okW) fail++;
      console.log(`${okW ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Predictions rows vs the published family at engine year ${E.toFixed(1)} (${inWindow ? 'inside' : 'beyond'} ±2 Myr)  tropical ${p.solarYearSeconds.toFixed(3)} s Δ ${Number(dTrop).toExponential(2)} · sidereal Δ ${Number(dSid).toExponential(2)} · axial ${p.axialPrecession.toFixed(3)} yr Δ ${Number(dPrec).toExponential(2)} · anomalistic ${inWindow ? 'resolved' : 'NaN'} ${anomOk ? 'ok' : 'WRONG'}`);
      // plan 30 item B: the panel's sidereal and stellar day ≡ the package's (Y the year in
      // solar days OF DATE — on the SI-day count the panel read 20 s short at 400 Ma, 38 s at
      // the genesis). The package's Y is over the kinematic day, the panel's over the real
      // day: 1e-8 of Y, 3e-11 of the sidereal day.
      const dSidDay = rel(p.siderealDayReal, m.lengths.siderealDaySeconds(E)), dStelDay = rel(p.stellarDayReal, m.lengths.stellarDaySeconds(E));
      const okD = [dSidDay, dStelDay].every((d) => Number.isFinite(d) && d <= TOL_DAY_ROWS_REL);
      if (!okD) fail++;
      console.log(`${okD ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Predictions day rows vs the package  sidereal ${p.siderealDayReal.toFixed(4)} s Δ ${Number(dSidDay).toExponential(2)} · stellar ${p.stellarDayReal.toFixed(4)} s Δ ${Number(dStelDay).toExponential(2)}`);
      // plan 30 item D: after a paused landing the pane shows THIS landing — the AU row's view ≡
      // its live field (it read the previous landing's AU: today's at −400 Myr), and the cardinal
      // rows are this epoch's (the SS instant within two years of the landing; they kept the
      // genesis's at +990 Myr for ≥ 60 s), solved after the landing's frame within TOL_CP_WAIT_MS.
      const okAU = Number.isFinite(r.paneAU) && Object.is(r.paneAU, p.lengthofAU);
      const dSS = Math.abs(p.cpSSJD - r.jd), okSS = Number.isFinite(dSS) && dSS < 3 * 1600 && Number.isFinite(r.paneSSLen) && Object.is(r.paneSSLen, p.cpSSYearLen);
      const okWait = Number.isFinite(r.cpWaitMs) && r.cpWaitMs <= TOL_CP_WAIT_MS;
      if (!(okAU && okSS && okWait)) fail++;
      console.log(`${okAU && okSS && okWait ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  pane shows this landing  AU view ${r.paneAU} / live ${p.lengthofAU} · SS instant ${dSS.toFixed(0)} d from the landing, view ≡ live ${Object.is(r.paneSSLen, p.cpSSYearLen)} · cardinal rows ready ${Number.isFinite(r.cpWaitMs) ? r.cpWaitMs + ' ms' : 'NEVER'} after the landing`);
      // plan 30 item E: each cardinal year length is ONE tropical year of date in solar days of
      // date — the next crossing, not the one nearest the next civil midpoint (the VE row read
      // two years, 2,854 solar days, at the genesis). The single-year wobble is the equation of
      // centre's: 1e-5 today, 9e-4 at 4.4 Ga (§0a E); a skipped year is 1.0.
      const tropLod = m.lengths.tropicalYearDays(E);
      const dCp = ['VE', 'SS', 'AE', 'WS'].map((cp) => Math.abs(p[`cp${cp}YearLen`] - tropLod) / tropLod);
      const okCp = dCp.every((d) => Number.isFinite(d) && d <= TOL_CP_YEAR_REL);
      if (!okCp) fail++;
      console.log(`${okCp ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  cardinal year lengths / the tropical year of date (${tropLod.toFixed(3)} solar days)  VE ${Number(dCp[0]).toExponential(1)} · SS ${Number(dCp[1]).toExponential(1)} · AE ${Number(dCp[2]).toExponential(1)} · WS ${Number(dCp[3]).toExponential(1)}`);
      // THE MOON'S MEAN MOTION (plan 30 item J, doc 111 §1.39): the rendered Moon's longitude advances
      // 360° per sidereal month OF DATE — within the orbit's own wobble (the eccentricity's ±6 %, the
      // evection) at every position, the genesis edge included. Before the fix the lunar arguments
      // read the month history at the SI-linear year (94.7 kyr too old at the edge, past the cited
      // history's end), the cumulative counts were null within ~80 kyr of the edge and the arguments
      // fell back to the J2000 polynomial: 3.3° per solar day of date for 91° — the owner timed one
      // round at 121 solar days where the month row said 3.94.
      const monthSolarDays = m.moon.siderealMonthDaysAtYear(E);
      const moonRatio = r.moonRateDegPerSolarDay / (360 / monthSolarDays);
      const okMoon = Number.isFinite(moonRatio) && Math.abs(moonRatio - 1) <= TOL_MOON_RATE_REL;
      if (!okMoon) fail++;
      console.log(`${okMoon ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  Moon's mean motion / 360° per sidereal month of date  ${r.moonRateDegPerSolarDay.toFixed(2)} °/solar day vs ${(360 / monthSolarDays).toFixed(2)}  ratio ${moonRatio.toFixed(3)} (month ${monthSolarDays.toFixed(3)} solar days)`);
      // THE TIME STEPS OF DATE (plan 30 item I): the dropdown's "1 day" is one SI day of TT at every
      // position — the options are captured at load in J2000 position units and converted to the
      // epoch's units at use (stepPosOfDate); a step applied as the captured fraction of the count
      // year read 0.8975 d at the genesis, where the owner timed "1 hour" at 53.9 min.
      const dStep = Math.abs(r.stepDayTTDays - 1);
      const okStep = Number.isFinite(dStep) && dStep <= TOL_STEP_DAY_REL;
      if (!okStep) fail++;
      console.log(`${okStep ? '  ok ' : 'FAIL '} JD ${r.jd.toFixed(0).padStart(14)}  "1 day" step in TT days  ${r.stepDayTTDays.toFixed(5)}  Δ ${Number(dStep).toExponential(1)}`);
    }
  }
  {
    const twin = navigablePosRange();
    const d = Math.max(Math.abs(domainRows.range.posMin - twin.posMin), Math.abs(domainRows.range.posMax - twin.posMax));
    const ok = Number.isFinite(d) && d <= TOL_RANGE_YEARS;
    if (!ok) fail++;
    console.log(`${ok ? '  ok ' : 'FAIL '} navigable range browser/twin  [${domainRows.range.posMin}, ${domainRows.range.posMax}] / [${twin.posMin}, ${twin.posMax}]`);
    const dPast = domainRows.edge.past - twin.posMin, dFuture = domainRows.edge.future - twin.posMax;
    const okEdge = Number.isFinite(dPast) && Number.isFinite(dFuture) && Math.abs(dPast) <= TOL_RANGE_YEARS && Math.abs(dFuture) <= TOL_RANGE_YEARS;
    if (!okEdge) fail++;
    console.log(`${okEdge ? '  ok ' : 'FAIL '} honest edge: a jump 1e6 d past either edge lands on it  Δ ${Number(dPast).toExponential(2)} / ${Number(dFuture).toExponential(2)} yr`);
    // plan 82: the mean-geometry eclipse horizon — the browser's solve against the Node record, judged at the solve's
    // own grain (the chain's two readers and the cone's arithmetic are one home in two runtimes; the bisection lands on
    // the same cell or, at the last bit, the neighbouring one)
    {
      const recH = require(`${root}data/eclipse-horizons.json`);
      const a = domainRows.annularTurn;
      const dAge = a && Number.isFinite(a.ageMa) ? a.ageMa - recH.horizons.meanGeometry.ageMa : NaN;
      const okH = Number.isFinite(dAge) && Math.abs(dAge) <= 2 * recH.rule.grainMa;
      if (!okH) fail++;
      console.log(`${okH ? '  ok ' : 'FAIL '} the mean eclipse's turn to annular: browser ${a ? Number(a.ageMa).toFixed(4) : 'null'} Ma vs the record ${recH.horizons.meanGeometry.ageMa.toFixed(4)} Ma  Δ ${Number(dAge).toExponential(2)} Myr (≤ ${2 * recH.rule.grainMa})`);
    }
    // plan 27 step C: the genesis eclipse, browser finder vs the registry (the Node twin's run of
    // the same finder on the same seated model): the JD to 1e-5 d (the registry's 5 decimals), γ
    // to 1e-4, the umbra radius to 1 km — one finder, two runtimes, the carriers' last bit.
    const reg = require(`${root}packages/model-values/src/model-values.generated.json`).values;
    const g = domainRows.genesis;
    const regJD = registryNumber(reg.genesisFirstSolarEclipseJD), regGamma = registryNumber(reg.genesisFirstSolarEclipseGamma);
    const regUmbraKm = registryNumber(reg.genesisFirstSolarEclipseUmbraRadiusKm);
    const dJD = g ? g.jd - regJD : NaN, dGamma = g ? g.gamma - regGamma : NaN, dUmbra = g ? Math.abs(g.umbraKm) - regUmbraKm : NaN;
    let okG = Number.isFinite(dJD) && Math.abs(dJD) <= TOL_GENESIS_JD_DAYS && Number.isFinite(dGamma) && Math.abs(dGamma) <= TOL_GENESIS_GAMMA && Number.isFinite(dUmbra) && Math.abs(dUmbra) <= TOL_GENESIS_UMBRA_KM;
    let genesisBranch = 'the same first eclipse';
    if (!okG && g && Number.isFinite(dJD) && Math.abs(dJD) > TOL_GENESIS_JD_DAYS) {
      // the finders split: judge the browser's candidate on the Node Moon at the SAME instant (the comment at the tolerances)
      const { solarShadowGeometry, wrap180 } = require('@essrt/physics/eclipse/formula');
      const tMa = m.epoch.yearToTMa(m.time.engineYearFromJDUT(g.jd));
      const sr = m.eclipse.shadowRadiiAtJD(g.jd);
      const G = solarShadowGeometry(sr.moonDistanceKm, m.deepTimeChain.meanAuAtAge(tMa), {
        rEarthMetres: (DEFAULT_CONSTANTS.bodyDiametersKm.earth / 2) * 1000, moonDiameterKm: DEFAULT_CONSTANTS.bodyDiametersKm.moon, sunDiameterKm: DEFAULT_CONSTANTS.bodyDiametersKm.sun,
      });
      const betaNode = m.moon.betaDegAtJD(g.jd), conjNodeDeg = wrap180(m.moon.lonDegAtJD(g.jd) - m.eclipse.sunLonDegAtJD(g.jd));
      const dBeta = g.beta - betaNode, marginNode = Math.abs(betaNode) - G.partialLim, dUmbraSame = Math.abs(g.umbraKm) - Math.abs(sr.umbraKm);
      const okConj = Math.abs(conjNodeDeg) <= TOL_GENESIS_CONJ_DEG;
      const okBeta = Number.isFinite(dBeta) && Math.abs(dBeta) <= TOL_GENESIS_BETA_CROSS_DEG;
      const okMarginal = Number.isFinite(marginNode) && marginNode > 0 && marginNode <= TOL_GENESIS_BETA_CROSS_DEG;   // Node rejects it by less than the grain
      const okUmbraSame = Number.isFinite(dUmbraSame) && Math.abs(dUmbraSame) <= TOL_GENESIS_UMBRA_KM;
      okG = okConj && okBeta && okMarginal && okUmbraSame;
      genesisBranch = `the finders split on a marginal candidate — at the browser's instant Node's Moon: conjunction ${conjNodeDeg.toFixed(3)}° (≤ ${TOL_GENESIS_CONJ_DEG}°), β browser ${g.beta.toFixed(3)}° / Node ${betaNode.toFixed(3)}° Δ ${dBeta.toFixed(3)}° (≤ ${TOL_GENESIS_BETA_CROSS_DEG}°), Node's margin above the partial limit ${G.partialLim.toFixed(3)}°: ${marginNode.toFixed(3)}° (in (0, ${TOL_GENESIS_BETA_CROSS_DEG}]), umbra Δ ${dUmbraSame.toFixed(2)} km (≤ ${TOL_GENESIS_UMBRA_KM}), distance browser ${g.moonDistanceKm.toFixed(1)} / Node ${sr.moonDistanceKm.toFixed(1)} km`;
    }
    if (!okG) fail++;
    {
      const u = domainRows.genesisUmbra;
      // the shadow's ground speed of date at the genesis eclipse: the Moon's orbital speed + the equatorial rotation
      const gy = g ? m.time.engineYearFromJDUT(g.jd) : NaN;
      const lodS = Number.isFinite(gy) ? m.epoch.lodRealSecondsAtYear(gy) : NaN;
      const vShadowKmS = Number.isFinite(gy) ? (2 * Math.PI * m.epoch.moonDistanceKmAtYear(gy)) / (m.moon.siderealMonthDaysAtYear(gy) * lodS) + (2 * Math.PI * 6371) / lodS : NaN;
      const tolSepKm = TOL_GENESIS_UMBRA_SEAM_S * vShadowKmS;
      // the drawn shade may be hidden by ITS OWN rule — the axis missing the globe by more than the rim's reach (a partial
      // eclipse far off the limb, §1.65) — and then the two ground points are still compared; hidden for any other reason fails
      const hiddenByRule = !!u && u.visible === false && u.touches === false;
      const okU = !!u && (u.visible || hiddenByRule) && u.tier && u.axis && Number.isFinite(u.sepKm) && Number.isFinite(tolSepKm) && u.sepKm <= tolSepKm;
      if (!okU) fail++;
      console.log(`${okU ? '  ok ' : 'FAIL '} genesis umbra on the drawn globe: the tier's ground point ${u && u.tier ? `${u.tier.lat.toFixed(3)}° ${u.tier.lon.toFixed(3)}°` : 'null'} vs the rendered axis's ${u && u.axisKind ? u.axisKind : 'piercing'} ${u && u.axis ? `${u.axis.lat.toFixed(3)}° ${u.axis.lon.toFixed(3)}°` : 'null'}  sep ${u && Number.isFinite(u.sepKm) ? u.sepKm.toFixed(1) : 'NaN'} km (≤ ${Number.isFinite(tolSepKm) ? tolSepKm.toFixed(0) : 'NaN'} km = the clocks' ${TOL_GENESIS_UMBRA_SEAM_S} s × the shadow's ${Number.isFinite(vShadowKmS) ? vShadowKmS.toFixed(2) : 'NaN'} km/s of date; visible ${u ? u.visible : 'null'}${hiddenByRule ? ` — hidden by the shade's own rule: the axis misses the globe by ${u.axisMissKm.toFixed(0)} km, the rim reaches ${u.rimKm.toFixed(0)} km` : ''})`);
    }
    console.log(`${okG ? '  ok ' : 'FAIL '} genesis eclipse browser/registry  JD${g ? g.jd.toFixed(5) : 'null'} / ${regJD.toFixed(5)}  Δ ${Number(dJD).toExponential(2)} d · γ Δ ${Number(dGamma).toExponential(2)} · umbra Δ ${Number(dUmbra).toExponential(2)} km — ${genesisBranch}`);
    // plan 27 step D: the tour's stations against the Node model at the same engine year
    for (const st of domainRows.tour) {
      const y = st.year;
      const lodH = m.epoch.lodRealSecondsAtYear(y) / 3600, moonKm = m.epoch.moonDistanceKmAtYear(y), prec = m.epoch.axialPrecessionYearsAtYear(y);
      const rel = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) / Math.abs(b);
      const dLod = rel(st.dayHours, lodH), dMoon = rel(st.moonKm, moonKm), dPrec = rel(st.precYears, prec);
      const okT = [dLod, dMoon, dPrec].every((d) => Number.isFinite(d) && d <= TOL_TOUR_REL);
      if (!okT) fail++;
      console.log(`${okT ? '  ok ' : 'FAIL '} tour station ${String(st.ageMa).padStart(9)} Ma  day ${st.dayHours.toFixed(4)} h · Moon ${st.moonKm.toFixed(1)} km · clock ${st.precYears.toFixed(1)} yr  vs the Node model  rel ${Number(dLod).toExponential(1)} / ${Number(dMoon).toExponential(1)} / ${Number(dPrec).toExponential(1)}`);
    }
    {
      // plan 31 B+C: the chapter's hand-off ≡ the Node twin of the early recession scenario (one home, two runtimes)
      const erNode = createEarlyRecession({ constants: { earthRadiusMetres: DTn.EPOCH_PARAMS.earthRadiusM, moonRadiusMetres: DEFAULT_CONSTANTS.bodyDiametersKm.moon / 2 * 1000, gmEarthMoonM3S2: DTn.EPOCH_PARAMS.gmEarthMoonM3S2, moonMassKg: DTn.EPOCH_PARAMS.moonMassKg, earthMassKg: DTn.EPOCH_PARAMS.earthMassKg, moonEccentricityFactor: DTn.EPOCH_PARAMS.moonEccentricityFactor }, fns: { moonDistanceMetresAtAge: DTn.meanMoonDistanceMetresAtAge, lodSecondsAtDistanceMetres: DTn.dayLengthLaw.lodSecondsBeyondEdgeAtDistance } });
      const hN = erNode.handover(), s3N = erNode.stateAt(erNode.scenario.firstStationEarthRadii), hB = domainRows.chapterHandover;
      const rel = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(a - b) / Math.abs(b);
      const ds = hB && hN ? [rel(hB.aOverEarthRadii, hN.aOverEarthRadii), rel(hB.years, hN.years), rel(hB.bandYears[0], hN.bandYears[0]), rel(hB.bandYears[1], hN.bandYears[1]), rel(hB.dayHoursAt3, s3N.dayHours), rel(hB.monthHoursAt3, s3N.monthHours)] : [NaN];
      const okC = ds.every((d) => Number.isFinite(d) && d <= TOL_TOUR_REL);
      if (!okC) fail++;
      console.log(`${okC ? '  ok ' : 'FAIL '} origin chapter hand-off browser/Node  ${hB ? `${hB.aOverEarthRadii.toFixed(3)} R⊕ after ${hB.years.toFixed(1)} yr (band ${hB.bandYears[1].toFixed(0)}–${hB.bandYears[0].toFixed(0)}) · day at the first station (${erNode.scenario.firstStationEarthRadii} R⊕) ${hB.dayHoursAt3.toFixed(4)} h · month ${hB.monthHoursAt3.toFixed(4)} h` : 'null'}  max rel ${Number(Math.max(...ds)).toExponential(1)}`);
    }
    {
      // the Devonian station against the registry's own keys (the published numbers)
      const dev = domainRows.tour.find((st) => st.ageMa === 380);
      const regLod = registryNumber(reg.lodAtDevonianHr), regDays = registryNumber(reg.daysPerYearAtDevonian);
      const dL = dev ? Math.abs(dev.dayHours - regLod) / regLod : NaN, dD = dev ? Math.abs(dev.yearSolarDays - regDays) / regDays : NaN;
      const okD = Number.isFinite(dL) && dL <= TOL_TOUR_REGISTRY_REL && Number.isFinite(dD) && dD <= TOL_TOUR_REGISTRY_REL;
      if (!okD) fail++;
      console.log(`${okD ? '  ok ' : 'FAIL '} tour Devonian station vs the registry  day ${dev ? dev.dayHours.toFixed(2) : '-'} / ${regLod} h · year ${dev ? dev.yearSolarDays.toFixed(2) : '-'} / ${regDays} solar days  rel ${Number(dL).toExponential(1)} / ${Number(dD).toExponential(1)}`);
    }
    const edgeJD = jdFromPos(twin.posMin);
    for (const [label, f] of [['the Date field', domainRows.edge.viaDate], ['the Year of date field', domainRows.edge.viaYear], ['the Julian Day field', domainRows.edge.viaJD]]) {
      const dPos = f.pos - twin.posMin, dJD = f.julianDay - edgeJD;
      const okF = Number.isFinite(dPos) && Math.abs(dPos) <= TOL_RANGE_YEARS && Number.isFinite(dJD) && Math.abs(dJD) <= 2 * Math.abs(twin.posMin) * Number.EPSILON * 1500 && f.date === domainRows.edge.edgeLabel;
      if (!okF) fail++;
      console.log(`${okF ? '  ok ' : 'FAIL '} honest edge via ${label}: lands on the edge and shows it  pos Δ ${Number(dPos).toExponential(2)} yr · JD Δ ${Number(dJD).toExponential(2)} d · Date ${f.date} (edge ${domainRows.edge.edgeLabel}) ${f.time}`);
    }
    // plan 29 (one clock): the label rows — the tolerance is the Time field's half second plus the
    // double's grain of the UT count (2.6 s at −400 Myr, 42 s at the genesis) plus the POSITION's
    // resolution in UT days (one ulp of a 4.4e9-yr position is up to 1,500 solar days/yr × 9.5e-7 yr
    // = 1.4e-3 d — the bridge's inverse cannot land closer; measured 3.9e-3 d inside the edge, where
    // the raw forward image had read 0 only because it was the table's own value)
    const L = domainRows.label;
    const labelTol = (/** @type {number} */ jd, /** @type {number} */ pos) => 0.5 / 86400 + 4 * Math.abs(jd) * Number.EPSILON + 2 * Math.abs(pos) * Number.EPSILON * 1500;
    for (const r of L.closure) {
      const dJD = r.jd1 - r.jd, dJD2 = r.jd2 - r.jd, tol = labelTol(r.jd, r.pos);
      const sameStrings = Math.abs(r.jd) < 1e10 ? (r.date1 === r.date && r.time1 === r.time && r.yearOfDate2 === r.yearOfDate) : true;
      const okL = Number.isFinite(dJD) && Math.abs(dJD) <= tol && Number.isFinite(dJD2) && Math.abs(dJD2) <= tol && sameStrings;
      if (!okL) fail++;
      console.log(`${okL ? '  ok ' : 'FAIL '} label typed back (keystrokes) JD ${r.jd.toFixed(2).padStart(18)}  ${r.date} ${r.time} → ${r.date1} ${r.time1}  Δ ${Number(dJD).toExponential(2)} d · ${r.yearOfDate} → ${r.yearOfDate2}  Δ ${Number(dJD2).toExponential(2)} d (tol ${tol.toExponential(1)})`);
    }
    for (const seq of L.walk) {
      let okW = true;
      const dayOf = (/** @type {string} */ s) => Number((/day (\d+)\//.exec(s) || [])[1]);
      for (let k = 0; k < seq.length; k++) {
        const r = seq[k], tol = labelTol(r.jd, r.pos);
        if (!(Number.isFinite(r.jdParsed) && Math.abs(r.jdParsed - r.jd) <= tol)) okW = false;
        if (k > 0 && Math.abs((r.jdParsed - seq[k - 1].jdParsed) - 1) > 2 * tol) okW = false;
        if (k > 0 && !(dayOf(r.yearOfDate) === dayOf(seq[k - 1].yearOfDate) + 1 || dayOf(r.yearOfDate) === 1)) okW = false;
      }
      if (!okW) fail++;
      console.log(`${okW ? '  ok ' : 'FAIL '} label walk (${seq[0].jd < 2451545 ? 'past' : 'future'} former seam, 1-day steps: one solar day per step, the Year of date's day with it)  ${seq.map((r) => `${r.date} ${r.time.slice(0, 5)} (${r.yearOfDate})`).join(' | ')}`);
    }
    for (const r of L.count) {
      const midnight = Math.floor(r.yearStartJD + 0.5) - 0.5, tol = labelTol(r.yearStartJD, r.Y - 2000.5);
      const okC = [r.day1, r.bare, r.dotted].every((v) => Number.isFinite(v) && Math.abs(v - midnight) <= tol) && r.label.startsWith(`${r.Y} · day 1/`);
      if (!okC) fail++;
      console.log(`${okC ? '  ok ' : 'FAIL '} Year of date day 1 of ${r.Y}: the midnight of the orbit year's first day  Δ ${Number(r.day1 - midnight).toExponential(2)} / ${Number(r.bare - midnight).toExponential(2)} / ${Number(r.dotted - midnight).toExponential(2)} d  label ${r.label}`);
    }
    {
      // the era: the orbit count is the calendar year, its day the calendar's day-of-year ± 1 (a
      // tropical year is 365.2422 days; the calendar keeps step with leap days, the count does not)
      const e = L.era, civilYear = Number(e.date.slice(0, 4));
      const m = /^(-?\d+) · day (\d+)\/(\d+)$/.exec(e.yearOfDate);
      const civilDoy = Math.round(jdToDecimalYear(e.julianDay) * 0 + (e.julianDay - (2451544.5 + Math.round((civilYear - 2000) * 365.2425)))) + 1;
      const okE = m !== null && Number(m[1]) === civilYear && Math.abs(Number(m[2]) - civilDoy) <= 1 && Number(m[3]) === 365;
      if (!okE) fail++;
      console.log(`${okE ? '  ok ' : 'FAIL '} Year of date in the era: ${e.date} ↔ ${e.yearOfDate} (calendar day-of-year ${civilDoy})`);
    }
    for (const st of L.steps) {
      const p = st.positions;
      let okS = p.length === 21 && Math.abs(p[20] - p[0]) <= 0.05;   // back where it started (the civil/count year units part by days)
      for (let k = 1; k < p.length; k++) if (!(Number.isFinite(p[k]) && Math.abs(Math.abs(p[k] - p[k - 1]) - 1) <= 0.05)) okS = false;
      if (!okS) fail++;
      console.log(`${okS ? '  ok ' : 'FAIL '} Step buttons across the ${st.start < 0 ? 'past' : 'future'} seam (1-yr steps, 10 out, 10 back)  pos ${p[0].toFixed(3)} → ${p[10].toFixed(3)} (${st.labels[1]}) → ${p[20].toFixed(3)}  max |Δstep − 1| ${Math.max(...p.slice(1).map((v, i) => Math.abs(Math.abs(v - p[i]) - 1))).toExponential(1)} yr`);
    }
    {
      const regGyr = registryNumber(reg.genesisEdgeAgeTTGyr);
      const mMyr = /([\d,.]+) Myr before J2000/.exec(L.edgeAge);
      const shownGyr = mMyr ? Number(mMyr[1].replace(/,/g, '')) / 1000 : NaN;
      const okA = Number.isFinite(shownGyr) && Math.abs(shownGyr - regGyr) <= 5e-4;   // the row's 3 decimals of Myr against the registry's 3 of Gyr
      if (!okA) fail++;
      console.log(`${okA ? '  ok ' : 'FAIL '} 'Engine age (TT)' at the past edge: "${L.edgeAge}" vs the registry's ${regGyr} Gyr`);
    }
  }
}

if (fail) {
  console.log(`\nFAIL — ${fail} evaluator/anchor mismatches: the f(Y) year-length`
    + ' baselines are not tracking the epoch (frozen at J2000?), or the lodReal'
    + ' composite has become scene-state dependent.');
  process.exit(1);
}
console.log('\nPASS — f(Y) year-length evaluators track the epoch-anchor chain.');
