/**
 * Cross-engine identity gate: the recorded BROWSER fixture values must equal
 * the NODE engine's live outputs for every shared probe — the cardinal
 * instants and year lengths, the Moon series inputs, the rendered planets.
 *
 *   node test/cross-engine.test.mjs        (exit 1 on divergence)
 *   ESSRT_CROSS_PLANT=1 …                   (the fail-proof: one comparison forced past its tolerance)
 *
 * The two twins run the same @essrt/physics code on the same data; what can
 * separate them is the runtimes' arithmetic. Headless Chromium's V8 and Node's
 * V8 differ at the last bit on 5–15 % of arguments for pow, exp, log, sin,
 * cos, tan, atan2, cbrt, asin, acos, sinh and cosh (4,552 of 64,000 randomized
 * evaluations; hypot and sqrt identical — tools/explore/runtime-math-fingerprint.mjs),
 * and the chain integrals amplify those bits. Every tolerance below names what
 * that class can do, measured; bit-exact still counts as exact. Requires a
 * fresh browser fixture (test:snapshot runs first in the chain).
 *
 * The tolerances and their measurements:
 *   - solstice JDs in era (|year| ≤ 50 kyr): 16 ULP of the compared JD
 *     (ERA_JD_ULPS). The hybrid's self-anchor divides a one-year
 *     equinox-longitude difference (0.0139°) by itself, so last-bit Math
 *     differences become a ~1e-12 relative rate split, and 84° of walked
 *     precession at −4000 turns that into 1e-10 d — measured 1.5–11.5 ULP at
 *     −4000 / −2000, 1–2 ULP at 32682 (the largest in-era probe), 1 ULP at
 *     6000; with the cardinal secant stopping on its function's measured
 *     grain (plan 71's rider) the two runtimes land ≤ 2 ULP apart (the
 *     −25,000 autumn equinox, the −2000 winter solstice), the rest bit-exact
 *     (the constant's comment below). The ULP is the JD's own, not a fixed
 *     1e-9 d: a JD of 1.37e7 has a 1.86e-9-d ULP.
 *   - year lengths in era: twice the JD's tolerance — a year length is the
 *     difference of two JDs (measured up to 23 ULP at −4000 under the former
 *     fixed criterion, 5 ULP at the −4000 autumn equinox on the grain).
 *   - RA: bit-exact (the shared integrated-phase evaluation).
 *   - DEEP solstice JDs (|year| > 50 kyr): within 1e-6 d (0.1 s) — the
 *     2-Myr, 400k-step RK4 chain amplifies the last-bit class to ~2 ULP of
 *     the JD (3e-8 d) at −302,635; the certified window stays bit-exact.
 *   - DEEP year lengths: within 1e-7 d — the same class, measured 1–2 ULP of
 *     the JD at −302,635.
 *   - the Moon series inputs and the rendered planets: the tolerances at
 *     their constants below, each ≥ 10× the measured post-fix residual.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { CROSS_RUNTIME_DEEP_ULPS } from '../packages/fixtures/src/index.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const OE = require(join(ROOT, 'tools/lib/orbital-engine.js'));
const DT = require(join(ROOT, 'tools/lib/deep-time.js'));
const SG = require(join(ROOT, 'tools/lib/scene-graph.js'));

const fixture = JSON.parse(readFileSync(
  join(ROOT, 'packages/fixtures/regression/script-js.json'), 'utf8')).values;

const DEEP_YEARS = 50000;   // beyond the certified fine zone the runtimes' Math differs at the last bit (header)
const DEEP_JD_TOL_DAYS = 1e-6;
// In-era solstice JDs and year lengths: 16 ULP of the compared JD (header: 1 ULP
// measured at year 6000 after the v16.2 re-bank, 1–2 ULP at 32682 after v22.0,
// 1.5–11.5 ULP at −4000 / −2000 after plan 24's cascade — the hybrid's K_LUNI
// self-anchor divides a one-year equinox-longitude difference (0.0139°) by
// itself, so the runtimes' last-bit Math differences become a ~1e-12 relative
// rate split, and 84° of walked precession at −4000 turns that into 1e-10 d).
// After plan 71 B's cascade the −4000 winter solstice read 560 ULP (1.4 ms)
// apart: the cardinal secant's fixed residual criterion (1e-10°, 0.36 µas) sat
// BELOW the Sun-longitude function's resolution there (3.35-µas steps on 0.08-ms
// plateaus), so the iteration converged only by luck and otherwise landed where
// the last-bit roundings sent it — the tolerance carried 1024 while the finding
// was open (doc 111 §2, the cross-engine rows). The solver now stops on the
// grain it measures at its seed (plan 71's rider, gate test:cardinal-solver);
// re-measured on the same probes: ≤ 2 ULP (the −25,000 autumn equinox, the
// −2000 winter solstice), year lengths ≤ 5 ULP of the JD (the −4000 autumn
// equinox), the rest bit-exact — back inside the self-anchor class 16 names.
// The ULP is the JD's, not a fixed 1e-9 d — a JD of 1.37e7 has a 1.86e-9-d ULP.
const ERA_JD_ULPS = 16;
const ulpOf = (x) => Math.pow(2, Math.floor(Math.log2(Math.abs(x))) - 52);
const eraJdTolDays = (jd) => ERA_JD_ULPS * ulpOf(jd);
const jdOfYear = (year) => 2451545 + (year - 2000) * 365.25;
// DEEP year lengths (|year| > DEEP_YEARS): the difference of two deep
// solstice JDs, so the same last-bit class as the JDs themselves — measured
// 1.49e-8 and 2.98e-8 d (1–2 ULP of a JD of magnitude 1e8) on solsticeVE /
// solsticeAE at −302,635 after the deep eccentricity channel's slope anchor
// moved the Moon (and with it the geocentric Sun) at that epoch; the
// certified window stays bit-exact.
const DEEP_YL_TOL_DAYS = 1e-7;
// DEEP day of date (the lodReal probes beyond DEEP_YEARS): the GIA channel's
// Myr-long response and the deep calendar carry the runtimes' last-bit Math
// to 1 ULP of the day (measured at +5 Myr, 2026-12-29) — the cross-runtime
// class, ONE home in @essrt/fixtures, shared with layer1-identity.test.mjs.
const DEEP_LOD_ULPS = CROSS_RUNTIME_DEEP_ULPS;
// The Moon SERIES inputs (the shared Meeus series on the
// framework-native arguments, at the scene's true TT): browser moonScene
// lon/lat/dist vs the Node engine at the same UT JD. Measured before the fix:
// the browser's argument factory froze its obliquity-carrier normalisation on
// the first frame from the fallback ε — 0.27″ at year 0, 6.7″ at
// ±100 kyr, 100″ at −5.34 Myr, invisible to every gate. Tolerance: the
// twins are the same code on the same data; only the runtimes' last-bit Math
// (header) separates them through the chain integrals — 0.002″ in-era,
// 0.02″ at deep time (both measured ≥10× above the post-fix residual).
const MOON_LON_TOL_ARCSEC = 0.002, MOON_LON_TOL_DEEP_ARCSEC = 0.02;
const MOON_DIST_TOL_KM = 0.01;
// The rendered PLANETS (the N-body element chain, the only
// planet path since K5, read at the engine year in both twins): browser
// scenePlanet theta/phi/dist vs the Node engine's computePlanetPosition at
// the same UT JD. Measured parity ≤0.004″ (the K4b record,
// tools/explore/k4b-browser-parity.mjs); 0.01″ / 1e-9 AU leave room for the
// runtimes' last-bit Math (header) through the chain and the frame walk.
const PLANET_TOL_ARCSEC = 0.01, PLANET_DIST_TOL_AU = 1e-9;
let exact = 0, withinTol = 0, failures = 0;
// ESSRT_CROSS_PLANT=1: the first planet-chain comparison forced to twice its tolerance — the fail-proof (doc 111 §2).
const PLANT = process.env.ESSRT_CROSS_PLANT === '1';
let planted = false;

const moonNode = new Map();
const moonSeriesNode = (jd) => { if (!moonNode.has(jd)) moonNode.set(jd, SG.moonSeriesInputsAt(jd)); return moonNode.get(jd); };
const planetNode = new Map();
const planetPosNode = (name, jd) => { const k = name + '|' + jd; if (!planetNode.has(k)) planetNode.set(k, SG.computePlanetPosition(name, jd)); return planetNode.get(k); };
const wrapDeg = (d) => ((d + 540) % 360 + 360) % 360 - 180;

for (const [key, browserVal] of Object.entries(fixture)) {
  let m;
  let nodeVal, klass;
  if ((m = key.match(/^scenePlanet\.([a-z]+)\.(thetaRad|phiRad|distAU)@(-?\d+(?:\.\d+)?)$/))) {
    const n = planetPosNode(m[1], Number(m[3]));
    let d, tol, unit;
    if (m[2] === 'thetaRad') { d = Math.abs(wrapDeg(SG.thetaToRaDeg(browserVal) - SG.thetaToRaDeg(n.ra))) * 3600; tol = PLANET_TOL_ARCSEC; unit = '″'; }
    else if (m[2] === 'phiRad') { d = Math.abs(SG.phiToDecDeg(browserVal) - SG.phiToDecDeg(n.dec)) * 3600; tol = PLANET_TOL_ARCSEC; unit = '″'; }
    else { d = Math.abs(browserVal - n.distAU); tol = PLANET_DIST_TOL_AU; unit = ' AU'; }
    if (PLANT && !planted) { d = 2 * tol; planted = true; }
    if (d === 0) { exact++; continue; }
    if (d <= tol) { withinTol++; continue; }
    console.log(`  DIVERGED (planet chain, >${tol}${unit}) ${key}  Δ=${d.toExponential(3)}${unit}`);
    failures++;
    continue;
  }
  if ((m = key.match(/^moonScene\.(lonDeg|latRad|distKm)@(-?\d+(?:\.\d+)?)$/))) {
    const jd = Number(m[2]), n = moonSeriesNode(jd);
    const deep = Math.abs(2000 + (jd - 2451545) / 365.25 - 2000) > DEEP_YEARS;
    let d, tol, unit;
    if (m[1] === 'lonDeg') { d = Math.abs(wrapDeg(browserVal - n.lonDeg)) * 3600; tol = deep ? MOON_LON_TOL_DEEP_ARCSEC : MOON_LON_TOL_ARCSEC; unit = '″'; }
    else if (m[1] === 'latRad') { d = Math.abs(browserVal * 180 / Math.PI - n.latDeg) * 3600; tol = deep ? MOON_LON_TOL_DEEP_ARCSEC : MOON_LON_TOL_ARCSEC; unit = '″'; }
    else { d = Math.abs(browserVal - n.distKm); tol = MOON_DIST_TOL_KM; unit = ' km'; }
    if (d === 0) { exact++; continue; }
    if (d <= tol) { withinTol++; continue; }
    console.log(`  DIVERGED (Moon series, >${tol}${unit}) ${key}  Δ=${d.toExponential(3)}${unit}`);
    failures++;
    continue;
  }
  if ((m = key.match(/^solsticeJD_(SS|WS|VE|AE)@(-?\d+)$/))) {
    nodeVal = OE.computeSolsticeJD(Number(m[2]), m[1]);
    if (Object.is(browserVal, nodeVal)) { exact++; continue; }
    const deep = Math.abs(Number(m[2])) > DEEP_YEARS;
    const jdTol = deep ? DEEP_JD_TOL_DAYS : eraJdTolDays(nodeVal);
    const d = Math.abs(browserVal - nodeVal);
    if (d <= jdTol) { withinTol++; continue; }
    console.log(`  DIVERGED (${deep ? 'deep' : 'era'}, >${jdTol} d) ${key}  Δ=${d.toExponential(3)} d`);
    failures++;
    continue;
  } else if ((m = key.match(/^solstice(SS|WS|VE|AE)@(-?\d+)$/))) {
    nodeVal = OE.computeSolsticeYearLength(Number(m[2]), m[1]);
    klass = 'tol';
  } else if ((m = key.match(/^solsticeRA_(SS|WS|VE|AE)@(-?\d+)$/))) {
    nodeVal = OE.computeSolsticeRA(Number(m[2]), m[1]);
    klass = 'tol';
  } else if ((m = key.match(/^lodReal@(-?\d+(?:\.\d+)?)Ma$/))) {
    // Phase 20.2 delegation gate: browser Layer-4 composite ≡ engine twin —
    // bit-exact inside the certified window; at the deep probes the day of
    // date rides the GIA channel's Myr-long response and the two runtimes'
    // last-bit Math (header) separates them: measured 1 ULP at +5 Myr on
    // 2026-12-29 (layer1's deep epochs the same, DEEP_LOD_ULPS there too),
    // bit-exact by luck before. A spelling defect reads thousands of ULP.
    nodeVal = DT.computeLodRealSecondsAtEpoch(2000 - Number(m[1]) * 1e6);
    if (Object.is(browserVal, nodeVal)) { exact++; continue; }
    const deep = Math.abs(Number(m[1])) * 1e6 > DEEP_YEARS;
    const lodTol = deep ? DEEP_LOD_ULPS * ulpOf(nodeVal) : 0;
    const d = Math.abs(browserVal - nodeVal);
    if (d <= lodTol) { withinTol++; continue; }
    console.log(`  DIVERGED (${deep ? `deep day, >${DEEP_LOD_ULPS} ULP` : 'must be bit-exact'}) ${key}`);
    console.log(`    browser ${browserVal}`);
    console.log(`    node    ${nodeVal}  Δ=${d.toExponential(3)} s`);
    failures++;
    continue;
  } else {
    continue;
  }

  if (klass === 'exact') {
    if (Object.is(browserVal, nodeVal)) { exact++; continue; }
    console.log(`  DIVERGED (must be bit-exact) ${key}`);
    console.log(`    browser ${browserVal}`);
    console.log(`    node    ${nodeVal}`);
    failures++;
  } else {
    const d = Math.abs(browserVal - nodeVal);
    if (Object.is(browserVal, nodeVal)) { exact++; continue; }
    // Year lengths and RAs: in era, TWICE the JD tolerance (the length is a
    // difference of two independently rounded JDs — measured 1.5–11.5 ULP each
    // at −4000 after plan 24, the difference up to 23; RAs have read bit-exact throughout).
    const tol = (m && Math.abs(Number(m[2])) > DEEP_YEARS) ? DEEP_YL_TOL_DAYS : 2 * eraJdTolDays(jdOfYear(Number(m[2])));
    if (d <= tol) { withinTol++; continue; }
    console.log(`  DIVERGED (>${tol}) ${key}  Δ=${d.toExponential(3)}`);
    failures++;
  }
}

const total = exact + withinTol + failures;
console.log(`CROSS-ENGINE — ${total} shared probes: ${exact} bit-exact, ${withinTol} within mirror tolerance, ${failures} diverged`);
if (failures) {
  console.log('FAIL — the two engines no longer compute the same cardinal model / Moon series.');
  process.exit(1);
}
console.log('PASS — browser fixture ≡ Node engine on every shared probe.');
