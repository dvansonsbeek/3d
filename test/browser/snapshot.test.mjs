/**
 * Record / check the `src/script.js` regression fixture — THE GOLDEN MASTERS OF THE SCENE.
 *
 *   node test/browser/snapshot.test.mjs           check  (exit 1 on drift)
 *   node test/browser/snapshot.test.mjs --write   re-record (say why in the commit)
 *
 * `src/script.js` is ~38,900 lines of scene, UI and formulas that no unit test reaches;
 * this snapshot pins what it computes — f(Y) over a year grid, the cardinal instants, the
 * Moon and planet probes, the surface tiers, the deep-time anchors — read through the
 * `window.__test__` surface in headless Chromium. Without it, "the change moved nothing in
 * the scene" is unverifiable; with it, a drift is a hidden behaviour change to attribute or
 * to re-record deliberately. The fail-proof is the golden itself: any 1-ULP change fails.
 *
 * Everything is read at the J2000 epoch, which the harness resets to first: f(Y) is pure in
 * Y (transparency.test.mjs holds that invariant, 84/84), and reading at one known epoch keeps
 * the recorded values comparable across runs.
 *
 * Exact comparison, deliberately: see record-tools-lib.mjs for the reasoning.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSimulator } from './harness.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = join(ROOT, 'packages/fixtures/regression/script-js.json');

// Spread across the fit window and well outside it. Values AT the anchor alone
// would be a tautology (CLAUDE.md), so the grid deliberately reaches away.
//
// The deep years are not decoration. Until they were added this grid stopped at
// 6000 CE, so it could not see the deep-time chain at all — and that chain is
// precisely what the Phase 6 port moves. An error growing as Δt² (the R4 class:
// 0.005 d at −10 kyr, 3.3 d at −302 kyr) would have been bit-identical on every
// value here and catastrophic at the Step 6a window edge. −302635 IS that edge.
const YEARS = [
  -302635, -100000, -25000,                        // deep — the H window
  -4000, -2000, 0, 1000, 1500, 1900, 2000, 2025, 2100, 3000, 6000,
  32682,                                            // deep — the far bracket
];

// ── Phase 8.2-0 lunar probe grids ──────────────────────────────────────────
// JDs: J2000, the model-start solstice, a modern date, the two Babylonian
// anchors, ±100 kyr (inside the moon-cycle tables) and +275 kyr (beyond
// _MCT_MAX, so the adaptive-Simpson fallback path is pinned too).
const MOON_JDS = [
  1608421.835171,   // -309 Aug 15 (Agathocles)
  1671853.759762,   // -135 Apr 15 (Babylonian)
  2451545.0,        // J2000
  2451716.575,      // June solstice 2000 (model start)
  2460310.5,        // 2024 Jan 1
];
const MOON_DEEP_JDS = [
  2451545.0 - 100000 * 365.25,   // −100 kyr
  2451545.0 + 100000 * 365.25,   // +100 kyr
  2451545.0 + 275000 * 365.25,   // +275 kyr — past the table, Simpson path
];
const MOON_TMAS = [-5, -1, -0.3, 0, 0.3, 1, 5];
const MOON_CHAIN_PAIRS = [[2000, 2100], [2000, -584], [2000, -100000], [2000, 251000], [2000, 300000]];

// Epochs at which to re-read the seven mutable globals. `anchors()` SHOULD
// depend on the epoch — that is its job, and it is what `recomputeEpochAnchors`
// exists to do. `f(Y)` is the thing that must not (transparency.test.mjs).
// Recording anchors@t pins the deep-time chain's output, so Phase 6 cannot move
// it while leaving f(Y) looking clean.
const EPOCHS_MA = [-5, -1, -0.3, 0, 0.3, 1, 5];

const write = process.argv.includes('--write');
const s = await openSimulator();

// plan 27 step E: the Earth surface tier table loads asynchronously (public/textures/earth/manifest.json)
await s.page.waitForFunction(() => window.__test__ && window.__test__.earthTierAtAge && window.__test__.earthTierAtAge(0) !== null, { timeout: 30000 });
// plan 27 step F: the Moon's, Mercury's and Saturn's tables likewise (public/textures/<body>/manifest.json)
await s.page.waitForFunction(() => ['moon', 'mercury', 'mars', 'saturn'].every((b) => window.__test__.bodyTierAtAge(b, 0) !== null), { timeout: 30000 });

const measured = await s.page.evaluate(({ YEARS, EPOCHS_MA, MOON_JDS, MOON_DEEP_JDS, MOON_TMAS, MOON_CHAIN_PAIRS }) => {
  const T = window.__test__;

  const v = {};
  // ── FRESH-STATE umbra pins — MUST run before any epoch call ──────────────
  // Born from the 2026-08 init-vs-heal split (a spin phase anchor set only by
  // an epoch updater a fresh page never ran: +0.4928° lon ≈ 53 km at every
  // ground point, masked by this harness healing the page before probing).
  // Since U2 the certified umbra (eclUmbraSceneAt) DELEGATES to the package
  // tier — its fresh≡healed identity is a delegation-regression probe. The
  // NASA-convention diagnostic (eclUmbraNASAAt) rides the scene chain — the
  // rendered Sun, Moon and the Earth's spin, which since doc 111 §1.34 is the
  // tier's GMST at the UT JD (no anchor left to split): its fresh value must
  // equal the healed one recorded below. Its lat/lon are the radial
  // projection of the axis's closest approach — a different point from where
  // the axis pierces (93° at γ 0.34) — a scene-chain pin, never a position.
  {
    const uf = T.eclUmbraSceneAt(1671853.759762);
    v['ecl.umbraSceneFresh@1671853.759762.lat'] = uf ? uf.lat : null;
    v['ecl.umbraSceneFresh@1671853.759762.lon'] = uf ? uf.lon : null;
    const un = T.eclUmbraNASAAt(1671853.759762);
    v['ecl.umbraNASAFresh@1671853.759762.lat'] = un ? un.lat : null;
    v['ecl.umbraNASAFresh@1671853.759762.lon'] = un ? un.lon : null;
  }
  T.resetEpochToJ2000();
  const a = T.anchors();
  for (const [k, n] of Object.entries(a)) v[`anchor.${k}`] = n;

  // Cycles-tab perihelion breakdown (doc 13 §1.8): the ecliptic rate,
  // the equatorial projection excess, the obliquity-rate term and the
  // Earth-frame RA rate (= their sum) at J2000 for all seven planets, plus Mercury's relativistic
  // advance from the model constants. The registry keys
  // (tools/docs/model-values.mjs predictiveMachinery) carry the same numbers;
  // this pins the browser's own evaluation of them.
  for (const p of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
    const b = T.perihelionFrameBreakdown(p, 2000);
    v[`periFrames.${p}.newton@2000`] = b.newton;
    v[`periFrames.${p}.projection@2000`] = b.projection;
    v[`periFrames.${p}.obliquityTerm@2000`] = b.obliquityTerm;
    v[`periFrames.${p}.projectedRa@2000`] = b.projectedRa;
    v[`periFrames.${p}.earthFrame@2000`] = b.earthFrame;
  }
  v['periFrames.mercury.grAdvance'] = T.relativisticPerihelionAdvanceArcsecCy('mercury');

  // plan 27 step E: the Earth's surface tier by age — the tier id, its kind and the cross-fade
  // mix at ages on both sides of every boundary class (the LGM end, an atlas step, the atlas's
  // deep end, each Snowball episode, the generated tiers, the genesis edge). A map swap, a
  // moved boundary or a changed fade shows here; the maps themselves are the gate's.
  // (4,402 / 4,412 / 4,418 / 4,427.5: the rain-out, the steam atmosphere and the genesis fades;
  // 163.5: inside an atlas step's 2.5-Myr fade — plan 27 step I; the Pleistocene rows carry the
  // ice fraction from the model's own ice history — 0.021 the LGM, 0.125 the Eemian, −0.05 and
  // −0.9 the forecast ahead, step G1/H4 — and every row the sky tint, step G3)
  // (the future: −950 the moist greenhouse, −875 its fade, −650 the biosphere's end, −550 the
  // present tier's fade, −0.9 beyond the ice forecast, −0.1 inside it — plan 27 step H1/H4)
  // (the continents ahead, a snapshot every 5 Myr with 2.5-Myr fades: −1 and −2 inside the
  // present tier's fade into the +5 snapshot — `modern` there is the weight the city lights,
  // the relief and the glint ride —, −2.6 and −5 the +5 snapshot, −6.5 inside its fade, −12.5 a
  // tier boundary, −50, −100, −175, −250, −400 the supercontinent held — plan 27 step H3)
  for (const ageMa of [-950, -875, -650, -550, -400, -250, -175, -100, -50, -12.5, -6.5, -5, -2.6, -2, -1, -0.9, -0.1, -0.05, 0, 0.02, 0.021, 0.0225, 0.03, 0.125, 1, 2.49, 2.51, 163.5, 165, 540, 634, 636, 644, 646, 658, 660, 716, 718, 779, 781, 2219, 2221, 2299, 2301, 2499, 2510, 3499, 3520, 4399, 4402, 4412, 4418, 4420, 4427.5, 4428.985]) {
    const r = T.earthTierAtAge(ageMa);
    v[`earthTier@${ageMa}Ma`] = r ? `${r.id} ${r.kind} mix=${r.mix.toFixed(4)} clouds=${r.clouds.toFixed(4)} atm=${r.atmosphere.toFixed(4)} modern=${r.modern.toFixed(4)} ice=${r.ice === null ? '-' : r.ice.toFixed(4)} sky=${r.skyTint.map((c) => c.toFixed(2)).join('/')}` : null;
  }
  // plan 27 step F: the Moon's, Mercury's and Saturn's tiers on both sides of every boundary
  // (the mare flooding steps, the lunar magma ocean, Mercury's oldest surfaces, the rings' age
  // band) and at the edges — the tier id, its kind, whether the rings are shown, and (plan 27
  // step I) the cross-fade mix and the rings' opacity factor at ages inside each fade (3,310 /
  // 3,560 / 3,810 / 4,360 the Moon's, 4,110 Mercury's, 410 the rings').
  for (const [body, ages] of [['moon', [0, 107, 109, 113, 449, 451, 799, 801, 805, 3299, 3301, 3310, 3549, 3551, 3560, 3799, 3801, 3810, 4349, 4351, 4360, 4428.985]], ['mercury', [0, 4099, 4101, 4110, 4428.985]], ['mars', [0, 2999, 3001, 3075, 3699, 3701, 3775, 4099, 4101, 4150, 4428.985]], ['saturn', [-250, -150, -50, -1, 0, 399, 401, 410, 4428.985]]]) {
    for (const ageMa of ages) {
      const r = T.bodyTierAtAge(body, ageMa);
      v[`${body}Tier@${ageMa}Ma`] = r ? `${r.id} ${r.kind} rings=${r.rings} mix=${r.mix.toFixed(4)} ringFactor=${r.ringFactor.toFixed(4)}` : null;
    }
  }

  // The planets' ECLIPTIC ascending node of date — the chain's element
  // (the value updateAscendingNodes writes is the chain's).
  for (const p of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
    for (const y of [-20000, -5000, 2000, 10000]) {
      v[`planetAscNodeEcl.${p}@${y}`] = T.planetAscNodeEclAt(p, y);
    }
  }

  // The inclination-path group is NOT engine-placed: its world orientation is
  // its parent chain's times its own per-frame rotation. Pin the local → world
  // azimuth map at J2000, so a change to a parent pose (the class of doc 111
  // §1.25, "aligned once at init") cannot silently turn the visual.
  for (const a of [0, 90]) v[`inclPathWorldAzimuthDeg@local${a}`] = T.visPathFrameProbe(a);

  for (const y of YEARS) {
    // the Earth panel's ϖ of date = the published Sun tier (the one-source series)
    v[`earthPeriOfDateDeg@${y}`] = T.earthPeriOfDateDeg(2451545.0 + (y - 2000) * 365.25);
    v[`solarYearDays@${y}`] = T.computeSolarYearDaysFromCardinals(y);
    v[`siderealYearDays@${y}`] = T.siderealYearDaysOfDate(y);
    v[`solsticeSS@${y}`] = T.computeSolsticeYearLength(y, 'SS');
    v[`solsticeWS@${y}`] = T.computeSolsticeYearLength(y, 'WS');
    v[`solsticeVE@${y}`] = T.computeSolsticeYearLength(y, 'VE');
    v[`solsticeAE@${y}`] = T.computeSolsticeYearLength(y, 'AE');
    // The JD form has its own failure modes the year-length probes cannot see:
    // its equation-of-centre path NaN'd for two phases with no probe noticing.
    // ALL FOUR types + RA — the Phase 7 extraction gate needs the full surface
    // (VE/AE year lengths, WS/AE JD and RA had no probes at all before it).
    v[`solsticeJD_SS@${y}`] = T.computeSolsticeJD(y, 'SS');
    v[`solsticeJD_VE@${y}`] = T.computeSolsticeJD(y, 'VE');
    v[`solsticeJD_WS@${y}`] = T.computeSolsticeJD(y, 'WS');
    v[`solsticeJD_AE@${y}`] = T.computeSolsticeJD(y, 'AE');
    v[`solsticeRA_SS@${y}`] = T.computeSolsticeRA(y, 'SS');
    v[`solsticeRA_VE@${y}`] = T.computeSolsticeRA(y, 'VE');
  }

  // The deep-time chain, read through the globals it fills. Restore J2000 after
  // each so a failure mid-loop cannot leave the scene on a foreign epoch and
  // silently poison every later value.
  for (const t of EPOCHS_MA) {
    T.setEpochByAge(t);
    for (const [k, n] of Object.entries(T.anchors())) v[`epoch@${t}Ma.${k}`] = n;
    T.resetEpochToJ2000();
  }

  // Phase 20.2 delegation-gate feed: the Layer-4 composite at the deep epochs,
  // evaluated PURE (J2000 scene state). Cross-engine matches the Node twin.
  for (const t of EPOCHS_MA) {
    v[`lodReal@${t}Ma`] = T.computeLodRealSecondsAtEpoch(2000 - t * 1e6);
  }

  // ── Phase 8.2-0: the lunar surface, three mode sections ───────────────────
  // Section 1 — shipped defaults (framework-native args, deep time ON).
  for (const jd of [...MOON_JDS, ...MOON_DEEP_JDS]) {
    for (const [k, n] of Object.entries(T.moonArgsAt(jd))) v[`moonArgs.${k}@${jd}`] = n;
    v[`moonEclLon@${jd}`] = T.eclMoonLon(jd);
    v[`moonEclBeta@${jd}`] = T.eclMoonBeta(jd);
    v[`moonEclDist@${jd}`] = T.eclMoonDistance(jd);
    v[`moonEFactor@${jd}`] = T.fwEFactor(jd);
  }
  for (const t of MOON_TMAS) {
    for (const [k, n] of Object.entries(T.moonAtAge(t))) v[`moonAtAge.${k}@${t}Ma`] = n;
  }
  for (const [a2, b2] of MOON_CHAIN_PAIRS) {
    for (const [k, n] of Object.entries(T.moonChainCycles(a2, b2))) v[`moonChain.${k}@${a2}..${b2}`] = n;
  }
  for (const Tc of [-30, 0, 30, 500]) {
    v[`moonChanInt.sW@${Tc}`] = T.fwChannelIntegral(Tc, 2.407);
    v[`moonChanInt.sN@${Tc}`] = T.fwChannelIntegral(Tc, 1.018);
  }
  // The production Moon (doc 66): scene series + RA/Dec override, end to end.
  for (const jd of [2451545.0, 1671853.759762, 2460310.5, MOON_DEEP_JDS[1]]) {
    for (const [k, n] of Object.entries(T.moonSceneState(jd))) v[`moonScene.${k}@${jd}`] = n;
  }

  // Section 2 — pure-Meeus A/B reference args (the doc 66 §1 comparison side).
  T.setMoonArgsFrameworkNative(false);
  for (const jd of [...MOON_JDS, MOON_DEEP_JDS[1]]) {
    for (const [k, n] of Object.entries(T.moonArgsAt(jd))) v[`moonArgsMeeus.${k}@${jd}`] = n;
    v[`moonEclLonMeeus@${jd}`] = T.eclMoonLon(jd);
    v[`moonEclBetaMeeus@${jd}`] = T.eclMoonBeta(jd);
    v[`moonEFactorMeeus@${jd}`] = T.fwEFactor(jd);
  }
  T.setMoonArgsFrameworkNative(true);

  // Section 3 — snapshot mode (deep time OFF): the polynomial-skeleton branch.
  T.setDeepTimeMode(false);
  for (const jd of MOON_JDS) {
    for (const [k, n] of Object.entries(T.moonArgsAt(jd))) v[`moonArgsSnap.${k}@${jd}`] = n;
  }
  T.setDeepTimeMode(true);

  // ── Phase 8.3-0: the planet surface (shipped defaults) ────────────────────
  const P7 = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
  const P_ALL = [...P7, 'eros', 'pluto', 'halleys'];
  for (const k of P_ALL) {
    for (const [n, val] of Object.entries(T.planetDerived(k))) v[`planet.${k}.${n}`] = val;
  }
  for (const k of P7) {
    const w = T.planetWobble(k);
    v[`planetWobble.${k}`] = w[0];
    v[`planetObliqMean.${k}`] = w[1];
  }
  const P_YEARS = [-25000, -2000, 0, 1000, 2000, 2100, 6000];
  for (const k of P7) {
    for (const y of P_YEARS) {
      v[`planetEcc.${k}@${y}`] = T.planetEccAt(k, y);
      v[`planetObliq.${k}@${y}`] = T.planetObliquityAt(k, y);
      v[`planetInvIncl.${k}@${y}`] = T.planetInvPlaneInclAt(k, y);
    }
  }
  for (const [a3, b3] of [[2000, 2100], [2000, -2000], [2000, 100000]]) {
    for (const k of P7) v[`planetChain.${k}@${a3}..${b3}`] = T.planetCyclesBetween(k, a3, b3);
  }

  // ── Phase 8.4-0: the ΔT/LOD surface (shipped defaults) ────────────────────
  // Pins CURRENT behaviour, KNOWN divergences from Node included (flag gates,
  // taper wiring, the _eclDeltaT calendar-year vs frameworkDeltaT model-year
  // convention — the 8.4 survey). These move only with deliberate, measured
  // alignment commits.
  const DT_YEARS = [-12000, -9000, -6000, -3000, -1000, 0, 1000, 1900, 2000, 2100];
  for (const y of DT_YEARS) {
    for (const [k, n] of Object.entries(T.dtCycleAt(y))) v[`dtCycle.${k}@${y}`] = n;
  }
  const DT_AGES = [-400, -66, -1, -0.1, 0, 0.1, 1, 66, 400];
  for (const t of DT_AGES) {
    for (const [k, n] of Object.entries(T.dtAtAge(t))) v[`dtAge.${k}@${t}Ma`] = n;
    for (const [k, n] of Object.entries(T.dtDecompositionAtAge(t))) {
      if (typeof n === 'number') v[`dtDecomp.${k}@${t}Ma`] = n;
    }
  }
  const DT_JDS = [1671853.759762, 2451545.0, 2460310.5,
                  2451545.0 - 100000 * 365.25, 2451545.0 + 100000 * 365.25];
  for (const jd of DT_JDS) v[`dtFw@${jd}`] = T.dtFrameworkAt(jd);
  // Espenak-Meeus piecewise polynomial — one probe per era segment (valid
  // −1999..3000; browser-only, feeds the 8.5 eclipse machinery).
  for (const y of [-500, 500, 1000, 1600, 1900, 1955, 2000, 2015, 2100, 3000]) {
    for (const [k, n] of Object.entries(T.dtEspenakAt(y))) v[`dtEspenak.${k}@${y}`] = n;
  }

  // ── Phase 8.5-0: the eclipse surface (browser-only family) ────────────────
  // Pins CURRENT behaviour before the eclipse-geometry extraction: the
  // Meeus Ch.25 sun longitude, both predictive finders (a modern and an
  // ancient window), and the scene-umbra conventions. The umbra probes
  // navigate the scene, so they run LAST (before the round-trip check).
  for (const jd of [1355795.0, 2451545.0, 2460409.262836, 2634166.0]) {
    v[`ecl.sunLon@${jd}`] = T.eclSunLonAt(jd);
  }
  const ECL_WINDOWS = [
    ['modern', 2451545.0, 2451545.0 + 3 * 365.25],   // 2000–2003
    ['ancient', 1355795.0, 1355795.0 + 3 * 365.25],  // ~1000 BCE, 3 yr
  ];
  for (const [tag, a4, b4] of ECL_WINDOWS) {
    T.eclFindLunar(a4, b4).forEach((e, i) => {
      v[`ecl.lunar.${tag}[${i}].jd`] = e.jd;
      v[`ecl.lunar.${tag}[${i}].type`] = e.type;
      v[`ecl.lunar.${tag}[${i}].beta`] = e.beta;
      v[`ecl.lunar.${tag}[${i}].magU`] = e.magnitudeUmbral;
      v[`ecl.lunar.${tag}[${i}].magP`] = e.magnitudePenumbral;
    });
    T.eclFindSolar(a4, b4).forEach((e, i) => {
      v[`ecl.solar.${tag}[${i}].jd`] = e.jd;
      v[`ecl.solar.${tag}[${i}].type`] = e.type;
      v[`ecl.solar.${tag}[${i}].beta`] = e.beta;
      v[`ecl.solar.${tag}[${i}].ratio`] = e.moonSunRatio;
    });
  }
  // The three modern JDs pin the chain where NASA paths are known; the three
  // ancient ones (the -135 Babylon preset JD, a point near its audit-scan
  // minimum, and the -309 Babylon JD) pin the deep end the audit-26/Babylon
  // Node port rides — the modern probes alone cannot see an ancient-epoch
  // divergence in the spin/ΔT chain.
  for (const jd of [2460409.262836, 2451401.971, 2460232.245,
                    1671853.759762, 1671853.686, 1608421.835171]) {
    const us = T.eclUmbraSceneAt(jd);
    if (us) { v[`ecl.umbraScene@${jd}.lat`] = us.lat; v[`ecl.umbraScene@${jd}.lon`] = us.lon; }
    else v[`ecl.umbraScene@${jd}`] = null;
    const un = T.eclUmbraNASAAt(jd);
    v[`ecl.umbraNASA@${jd}.lat`] = un.lat;
    v[`ecl.umbraNASA@${jd}.lon`] = un.lon;
    v[`ecl.umbraNASA@${jd}.gamma`] = un.gamma;
  }

  // ── Plan 06 layer B: the RENDERED wheel Sun (scene RA/Dec of date) ────────
  // Pins the δ overlay's output itself. The umbra goldens above cannot: the
  // ground point is Moon-dominated (a Sun shift enters scaled by the
  // Moon/Sun distance ratio ≈ 1/390 — a 345″ Sun move reads 1e-7°), so the
  // twin-versus-wheel leak (84″ around 500 AD, 810″ at −2500) was invisible
  // to every golden. Same JDs as the Node engine's sunPos family.
  for (const jd of [1355795.0, 2415020.5, 2451545.0, 2460409.262836, 2634166.0]) {
    const r = T.sceneSunRaDecAt(jd);
    v[`sceneSun.raDeg@${jd}`] = r.raDeg;
    v[`sceneSun.decDeg@${jd}`] = r.decDeg;
  }
  // ── the RENDERED planets (scene theta/phi of date + distance) ──
  // The chain is the ONLY planet path, and this golden pins its output (a
  // planet read at the UT JD while the Sun rode TT once went unnoticed —
  // Mercury 9″ at J2000, 0.8° at −500). Same JDs as the sceneSun family; the cross-engine gate
  // compares these rows with the Node engine's computePlanetPosition.
  for (const jd of [1355795.0, 2415020.5, 2451545.0, 2460409.262836, 2634166.0]) {
    for (const [name, s] of Object.entries(T.planetsSceneStateAt(jd))) {
      const k = name.toLowerCase();
      v[`scenePlanet.${k}.thetaRad@${jd}`] = s.ra;
      v[`scenePlanet.${k}.phiRad@${jd}`] = s.dec;
      v[`scenePlanet.${k}.distAU@${jd}`] = s.distAU;
    }
  }
  T.resetEpochToJ2000();

  // ── Phase 8.6-0: the published reference curves (browser-only family) ─────
  // NaN-valued cells (outside a curve's validity window) record as null via
  // JSON round-trip — that is itself pinned behaviour.
  for (const y of [-200000, -50000, -10000, -1000, 0, 1000, 1950, 2000, 2024, 50000, 100000]) {
    for (const [k, n] of Object.entries(T.refCurvesAt(y))) v[`refCurve.${k}@${y}`] = n;
  }
  // Stephenson evaluator with a synthetic poly literal — pins the pure spline
  // (the real poly is fetch-loaded app data).
  const STEPH_TEST_POLY = { segments: [
    { y0: -720, y1: 400, a: [10583.6, -7000.5, 1200.25, -33.125] },
    { y0: 400, y1: 2016, a: [120.0, -95.5, 40.0625, -1.5] },
  ] };
  for (const y of [-500, 1000, 2000]) {
    v[`refSteph@${y}`] = T.refStephensonAt(y, STEPH_TEST_POLY);
  }


  // The reset must be exact, or every anchor above is measured against a
  // drifting baseline. Recorded rather than asserted so the fixture shows it.
  const back = T.anchors();
  for (const [k, n] of Object.entries(back)) {
    if (!Object.is(n, a[k])) v[`roundTripDrift.${k}`] = n - a[k];
  }
  return v;
}, { YEARS, EPOCHS_MA, MOON_JDS, MOON_DEEP_JDS, MOON_TMAS, MOON_CHAIN_PAIRS });

// ── plan 22 step 2: the osculating-orbit exhibit table (data/earth-osculating-
// wobble.json, fetch-loaded like the series) — pinned AFTER the main pass so the
// wait for it cannot move the timing of any row above. Four instants inside
// 1000–2500 (1200 pins the far end the panel's widest window shows) and one
// outside (null: the reference is absent there by design).
await s.page.waitForFunction(() => window.__test__.oscWobbleLoaded && window.__test__.oscWobbleLoaded(), null, { timeout: 60000 });
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__, v = {};
  for (const y of [1200, 1950, 2000, 2024, 2600]) {
    const o = T.oscWobbleAt(y);
    v[`oscWobble.e@${y}`] = o ? o.e : null;
    v[`oscWobble.pomOfDateDeg@${y}`] = o ? o.pomOfDateDeg : null;
  }
  return v;
}));

// ── plan 27 step B: THE HONEST EDGE — a backward step at the past edge (1,000,000 years, the
// longest period) leaves the scene ON the edge and raises the edge notice; the render loop
// clamps every writer of the position, so the check waits for a frame. Pinned AFTER the main
// pass: the landing moves the epoch. Then the notice side and text, and the edge position
// against the navigable range.
await s.page.evaluate(() => { const T = window.__test__; T.enterJulianDay(-1e13); T.setStepYears(1e6); });
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__, v = {};
  v['edge.landedOnPastEdge'] = T.clockFields().pos === T.navigablePosRange().posMin;
  const before = T.edgeNoticeState().count;
  T.stepBy(-1);
  v['edge.stepBackwardRaisedNotice'] = T.edgeNoticeState().count > before;
  v['edge.noticeSide'] = T.edgeNoticeState().side;
  v['edge.noticeText'] = T.edgeNoticeState().text;
  return v;
}));
await s.page.waitForFunction(() => window.__test__.clockFields().pos === window.__test__.navigablePosRange().posMin, null, { timeout: 30000 });
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__;
  return { 'edge.posAfterStepBackward': T.clockFields().pos === T.navigablePosRange().posMin ? 'on the edge' : 'PAST THE EDGE', 'edge.noticeVisible': T.edgeNoticeState().visible };
}));

// ── plan 27 step B/C: the 'Domain' row at five positions (the era, −400 Myr, −2 Gyr, the two
// edges — pure in the position, no jump) and the genesis button from the edge the block above
// landed on: the browser's own finder on the seated tier model (the registry's
// genesisFirstSolarEclipseJD is pinned against it by the epoch-consistency gate), the landing,
// the five Solar Eclipses fields, and the 2024-04-08 preset's fundamental-plane radii.
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__, v = {};
  const r = T.navigablePosRange();
  for (const [label, pos] of [['era', 0], ['-400Myr', -400e6], ['-2Gyr', -2000e6], ['edge', r.posMin], ['futureEdge', r.posMax]]) { const d = T.domainStatus(pos); v[`domain@${label}`] = d.text; v[`domainHover@${label}`] = d.hover; }   // strings: the comparator reads scalars
  v['genesis.radii@2024-04-08'] = T.solarEclipseRadiiText(2460409.262050);
  const ev = T.jumpToGenesisEclipse();
  v['genesis.found'] = ev !== null;
  const f = T.solarEclipseFields();
  v['genesis.label'] = f.label; v['genesis.loc'] = f.loc; v['genesis.gamma'] = f.gamma; v['genesis.jd'] = f.jd; v['genesis.radii'] = f.radii;
  v['genesis.landedJD'] = T.clockFields().julianDay;
  return v;
}));

// ── plan 27 step D: the Origin tour — every station's caption values (pure in the station: the
// package model at the engine year, no jump), then the tour itself started on the edge it stands
// on (station 1 is the genesis) and stepped once (the 4.2-Ga station), then stopped.
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__, v = {};
  const ages = T.tourStations();
  // plan 31 B+C: the chapter station shares the genesis's age — keyed apart; its rows are the scenario's hand-off
  for (let i = 0; i < ages.length; i++) { const r = T.tourStationValues(i); v[r && r.chapter ? `tour.chapter@${ages[i]}Ma` : `tour.station@${ages[i]}Ma`] = r ? `${r.title} | ${r.rows.map((x) => `${x.label}: ${x.value} [${x.tag}]`).join(' | ')}` : null; }
  return v;
}));
// the jump follows the card on the next tick (the landing line paints first); the start lands on
// the genesis edge (station 1 is the origin CHAPTER, plan 31 B+C, on the same landing), one next
// moves exactly one station (the genesis), Pause keeps the card, × closes
await s.page.evaluate(() => window.__test__.tourStart());
await s.page.waitForFunction(() => { const st = window.__test__.tourState(); return st.visible && !st.landing; }, null, { timeout: 60000 });
await s.page.waitForTimeout(500);
Object.assign(measured, await s.page.evaluate(() => { const T = window.__test__; const st = T.tourState(); return { 'tour.start.index': st.index, 'tour.start.visible': st.visible, 'tour.start.title': st.title, 'tour.start.date': T.clockFields().date, 'tour.start.yearOfDate': T.clockFields().yearOfDate, 'tour.start.onEdge': T.clockFields().pos === T.navigablePosRange().posMin }; }));
// plan 31 B+C: the chapter runs on its own scenario clock on the genesis landing — the first phase
// draws Theia, the scene's Moon is hidden, the UT axis does not move; skipped to the recession's end
// the chapter's Moon stands at the hand-over distance (the cited history's first sample) with the
// hand-off rows on the card; the next station restores the scene's Moon
await s.page.waitForFunction(() => { const c = window.__test__.originChapterState(); return !!(c && c.active && c.groupVisible); }, null, { timeout: 20000 });
await s.page.waitForTimeout(300);
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__, c = T.originChapterState(), m = T.originChapterSceneMoon();
  // the approach parabola (Theia 3.8 R out at 40 min before contact, at the contact radius at contact) and the stage
  // (the plume's azimuth projects up the screen, the Earth centred by the focus follow)
  const th0 = T.originChapterTheiaAt(-2400), thc = T.originChapterTheiaAt(0), st = T.originChapterStage();
  return { 'tour.chapter.phase0': c.phase, 'tour.chapter.theia': c.theiaVisible, 'tour.chapter.debris': c.debrisVisible, 'tour.chapter.particles': c.particles, 'tour.chapter.sceneMoonHidden': m.hidden && !m.moon && !m.orbit, 'tour.chapter.clock0': c.clock.endsWith('before contact'), 'tour.chapter.cardClock': T.originChapterCardClock() === c.clock, 'tour.chapter.phases': T.originChapterPhases().map((p) => p.key).join(','), 'tour.chapter.dateUnmoved': T.clockFields().date,
    'tour.chapter.theiaStartRe': th0.r.toFixed(3), 'tour.chapter.theiaContactRe': thc.r.toFixed(3), 'tour.chapter.theiaContactOnX': Math.abs(thc.z) < 1e-9 && thc.x > 0, 'tour.chapter.stageUp': st.actionNdc[1] - st.earthNdc[1] > 0.2 && Math.abs(st.actionNdc[0] - st.earthNdc[0]) < 0.15, 'tour.chapter.cameraDistanceR': st.cameraDistanceR.toFixed(1) };
}));
// (the tour is held paused over the skip: at the last phase's end the chapter's own tick hands the tour over)
await s.page.evaluate(() => { window.__test__.tourPause(); window.__test__.originChapterSkipTo('recession', true); });
await s.page.waitForTimeout(400);
Object.assign(measured, await s.page.evaluate(() => {
  const T = window.__test__, c = T.originChapterState();
  return { 'tour.chapter.recession.moon': c.moonVisible, 'tour.chapter.recession.theia': c.theiaVisible, 'tour.chapter.recession.distanceRe': c.moonDistanceRe !== null ? c.moonDistanceRe.toFixed(2) : null, 'tour.chapter.recession.handoverRe': c.handover ? c.handover.aOverEarthRadii.toFixed(2) : null, 'tour.chapter.recession.handoverYears': c.handover ? Math.round(c.handover.years) : null, 'tour.chapter.recession.clock': c.clock, 'tour.chapter.recession.dateUnmoved': T.clockFields().date, 'tour.chapter.recession.cardHasHandover': /Hand-over/.test(document.querySelector('.origin-tour-chapter').textContent) };
}));
await s.page.evaluate(() => window.__test__.tourNext());
await s.page.waitForFunction(() => { const st = window.__test__.tourState(); return st.index === 1 && st.visible && !st.landing; }, null, { timeout: 60000 });
await s.page.evaluate(() => window.__test__.tourPause());   // resume: the genesis station's own hold, as before the chapter
await s.page.waitForTimeout(500);
Object.assign(measured, await s.page.evaluate(() => { const T = window.__test__; const st = T.tourState(); const c = T.originChapterState(), m = T.originChapterSceneMoon(); return { 'tour.next.index': st.index, 'tour.next.title': st.title, 'tour.next.date': T.clockFields().date, 'tour.next.chapterStopped': !c.active && !m.hidden && m.moon }; }));
await s.page.evaluate(() => window.__test__.tourPause());
Object.assign(measured, await s.page.evaluate(() => { const st = window.__test__.tourState(); return { 'tour.pause.paused': st.paused, 'tour.pause.visible': st.visible, 'tour.pause.armed': st.armed }; }));
await s.page.evaluate(() => window.__test__.tourStop());
Object.assign(measured, await s.page.evaluate(() => { const st = window.__test__.tourState(); return { 'tour.close.active': st.active, 'tour.close.visible': st.visible }; }));

// ── doc 111 §1.33 (the scene's own re-learning, 2026-11-05): the umbra cap is drawn only while
// the Earth lies DOWNSTREAM of the Moon on the shadow axis — never at a full Moon, where the
// Sun → Moon line pierces the globe from behind and the near-intersection fallback painted a
// solar umbra on the sunlit face (the owner's genesis JD, 1.3 days after a total lunar eclipse).
// Each row: a jump, a rendered frame, the cap's state. Two full Moons (false), two solar
// eclipses (true).
{
  const genesisJD = await s.page.evaluate(() => window.__test__.genesisEclipse().jd);
  for (const [label, jd] of [['fullMoon@genesis', -2469702431722.9775], ['lunar@2025-09-07', 2460926.2582], ['solar@2024-04-08', 2460409.262050], ['solar@genesis', genesisJD]]) {
    await s.page.evaluate((j) => window.__test__.jumpJD(j), jd);
    await s.page.waitForTimeout(1000);
    measured[`umbraCap.visible@${label}`] = await s.page.evaluate(() => { const u = window.__test__.umbraDiscState(); return u ? u.visible : null; });
  }
}

const pageErrors = s.errors.length;
await s.dispose();

if (pageErrors) console.log(`  note: ${pageErrors} page error(s) during load`);

if (write) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify({
    _comment: 'REGRESSION fixture — what src/script.js does today, through window.__test__. `anchor.*` and `f(Y)@year` are read at J2000; `epoch@tMa.*` re-reads the seven globals AT that epoch (they are meant to depend on it). epoch@0Ma equals anchor.*: resetEpochToJ2000 restores the module-load seeds exactly, so roundTripDrift.* keys never appear. Must never change unintentionally. Regenerate: npm run build && node test/browser/snapshot.test.mjs --write',
    _source: 'src/script.js via dist/, headless Chromium',
    values: measured,
  }, null, 2)}\n`);
  console.log(`recorded ${Object.keys(measured).length} values -> packages/fixtures/regression/script-js.json`);
  process.exit(0);
}

let expected;
try {
  expected = JSON.parse(readFileSync(OUT, 'utf8')).values;
} catch {
  console.error(`No fixture at ${OUT}. Record it first:\n  npm run build && node test/browser/snapshot.test.mjs --write`);
  process.exit(1);
}

const drift = [];
const missing = [];
for (const [k, want] of Object.entries(expected)) {
  if (!(k in measured)) { missing.push(k); continue; }
  if (!Object.is(measured[k], want)) drift.push({ k, want, got: measured[k] });
}
const added = Object.keys(measured).filter((k) => !(k in expected));

console.log('REGRESSION — src/script.js (headless)');
console.log('='.repeat(74));
console.log(`  ${Object.keys(expected).length} fixture values checked`);

for (const { k, want, got } of drift) {
  const rel = want !== 0 ? (got - want) / want : NaN;
  console.log(`\n  DRIFT ${k}`);
  console.log(`    expected ${want}`);
  console.log(`    got      ${got}`);
  console.log(`    delta    ${got - want}  (${rel.toExponential(3)} relative)`);
}
for (const k of missing) console.log(`  GONE  ${k} — fixture exists, the page no longer produces it`);
for (const k of added) console.log(`  NEW   ${k} — page produces it, fixture does not cover it (re-record)`);

if (drift.length || missing.length) {
  console.log(`\nFAIL — ${drift.length} drifted, ${missing.length} missing.`);
  console.log('If the change was intended, re-record with --write and say so in the commit.');
  process.exit(1);
}
console.log(added.length ? `\nPASS (with ${added.length} uncovered new value(s))` : '\nPASS — no drift.');
