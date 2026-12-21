#!/usr/bin/env node
/**
 * EARTH ζ-SERIES ARTIFACT — the C-2 one-source evaluator's data home
 * (plan 02, the Stage-C "one source for the movement" arc).
 *
 * WRITES data/nbody-secular-series.json (tracked; --write only): the
 * ζ = sin(i/2)·e^{iΩ} AND z = e·e^{iϖ} series of ALL EIGHT PLANETS,
 * resampled from the model's own ±10-Myr N-body run (the same 20-Myr GR
 * dump behind data/nbody-deep-secular-modes.json) — the engine's
 * orbit-plane and eccentricity-vector histories banked VERBATIM (linear
 * resample after a 1-kyr anti-alias boxcar), no mode extraction, no
 * tiers. Earth at 500-yr cadence (it DRIVES the obliquity-hybrid
 * integration — the C-2 cadence sweep); the seven planets at 1000-yr
 * (display-class consumers: deep-time elements for rings/positions —
 * the D5 fix for the owner-found era-chain extrapolation blowup,
 * Mercury e 0.62 / i 31° at +1.35 Myr). History: C-2 banked Earth ζ,
 * C-4a added Earth z, D5 added the planets and the chain-handover
 * boundary measurement.
 *
 * WHY A SERIES AND NOT A MODE TABLE (the C-1 verdict, plan 02): no flat ζ
 * mode table serves both scales — the era tier's in-era quality is the
 * local absorption of real s1/s2/s3 multiplet power into 8 carriers
 * (deepening measured 16→24→32 terms: in-era stuck 5″→3.3″→2.0″ vs the
 * 0.3″ certification, deep DEGRADING 0.0999°→0.1136°; the era8+residual
 * cascade inherits the deep-class local error at 4.8″). The hybrid driven
 * by the series itself beats BOTH tiers on their home turf; the banked
 * walk verdict (data/nbody-secular-walk.json, this generator's second
 * output) carries the measured numbers.
 *
 * CADENCE (measured sweep, C-2): 500 yr keeps the in-era integration at
 * 0.16″/0.18″ rms vs IAU-2006 (raw 54.8-yr cadence: 0.13″/0.10″); 1000 yr
 * degrades 1600–2400 to 0.64″ (past the era tier), 2000 yr to 1.8″.
 *
 * ASSERTIONS UNDER --write (refuse-gates):
 *   - dump meta matches the registered run (wh / dt 2 / 1PN / ±10 Myr) and
 *     conservation |ΔE/E| ≤ 1e-7;
 *   - resample fidelity: max |series − raw ζ| on the raw grid ≤ 2e-5;
 *   - the hybrid ON THIS SERIES (deep-16 tail beyond the span) meets the
 *     C-1 class: ε vs IAU-2006 rms ≤ 0.25″ (1900–2100) and ≤ 0.30″
 *     (1600–2400); dε/dt(J2000) within 1% of the IAU reference (read from
 *     the shared astro reference — never retyped); ε vs La2004 rms ≤ 0.05°
 *     over −200..0 kyr (La2004 is a THEORY label, never an input).
 *
 * Run: node tools/verify/secular-series.js          (prints the bank)
 *      node tools/verify/secular-series.js --write  (regenerate + gate)
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { ROOT, buildInputsBlock, modelSourceFilesExcluding } = require('../lib/artifact-inputs');

/** The hybrid walk's verdict rows RECORDED at ten significant digits (every finite number, at any depth; strings and
 *  integers as they are). The walk runs on the embed — the torque period of date, the solar share, the GIA channel's
 *  J₂ ratio — so its rows move at the ulp whenever the embed's fit coefficients move: measured 2026-12-15 (plan 69 C),
 *  the ΔT re-close at 1e-7 and the ice-response fit at 1e-7 moved the rows below their print precision (the two runs
 *  print identically), the content hash moved, and every declarer of this file — the 2.2-h REBOUND cross-check first —
 *  re-staled on nothing physical. Ten digits sit seven orders below any gate class on these rows and three above
 *  the jitter (CLAUDE.md §1.32, doc 111 §1.32). The dump-derived blocks (z, siderealYear, planetLamDot,
 *  planetHandover) are pure in the bodies and stay as computed. */
function recordedWalkRows(v) {
  if (typeof v === 'number') return Number.isFinite(v) && !Number.isInteger(v) ? Number(v.toPrecision(10)) : v;
  if (Array.isArray(v)) return v.map(recordedWalkRows);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, recordedWalkRows(x)]));
  return v;
}
const C = require('../lib/constants.js');

const WRITE = process.argv.includes('--write');
const OUT = path.join(ROOT, 'data', 'nbody-secular-series.json');
const OUT_WALK = path.join(ROOT, 'data', 'nbody-secular-walk.json');   // the hybrid walk's verdict — the second output (plan 70)
const PLANET_STEP_YR = 1000;
const PLANETS7 = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const DUMP = path.join(ROOT, 'tools', 'explore', 'nbody-long-window-ecliptic-20000000-gr.local.json');
const DEEP_MODES = path.join(ROOT, 'data', 'nbody-deep-secular-modes.json');
const LA2004 = path.join(ROOT, 'data', 'la2004-earth-51myr-back.asc');
const STEP_YR = 500;
const D2R = Math.PI / 180, R2D = 180 / Math.PI;

if (!WRITE) {
  if (!fs.existsSync(OUT)) { console.log('no artifact yet — run with --write'); process.exit(0); }
  const art = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  console.log('data/nbody-secular-series.json — current artifact');
  const eb = art.bodies.earth;
  console.log(`  earth ${eb.zetaQ.length} samples @ ${eb.stepYr} yr + ${Object.keys(art.bodies).length - 1} planets @ ${art.bodies.mercury.stepYr} yr, span ${art.t0Yr} .. ${art.t0Yr + (eb.zetaQ.length - 1) * eb.stepYr} yr (ζ + z)`);
  if (fs.existsSync(OUT_WALK)) {
    const w = JSON.parse(fs.readFileSync(OUT_WALK, 'utf8'));
    console.log(`  the walk's verdict (data/nbody-secular-walk.json): era rms ${w.eraRms19002100Arcsec.toFixed(3)}″ / ${w.eraRms16002400Arcsec.toFixed(3)}″ · deps/dt ${w.rateJ2000ArcsecPerCy.toFixed(2)} ″/cy · La2004 −200 kyr ${w.deep200KyrRmsDeg.toFixed(4)}°`);
  }
  console.log('  (generator class — a plain run only prints; --write regenerates from the dump)');
  process.exit(0);
}

if (!fs.existsSync(DUMP)) {
  console.error(`REFUSING: dump missing (${path.relative(ROOT, DUMP)}). Reproduce it first:`);
  console.error('  node tools/explore/nbody-long-window-test.mjs years=20000000 integrator=wh dt=2 order=2 gr=1 frame=both sample=20000');
  process.exit(1);
}

console.log('reading the 20-Myr GR dump …');
const rawBuf = fs.readFileSync(DUMP);
const dumpSha256 = crypto.createHash('sha256').update(rawBuf).digest('hex');
const D = JSON.parse(rawBuf.toString('utf8'));
if (D.integrator !== 'wh' || D.dt !== 2 || D.gr !== true) {
  console.error(`REFUSING: dump is not the registered run (integrator ${D.integrator}, dt ${D.dt}, gr ${D.gr})`);
  process.exit(1);
}
if (!(D.sampling && D.sampling.kind === 'running mean')) {
  console.error(`REFUSING: dump sampling ${JSON.stringify(D.sampling ?? 'absent')} is not the registered running mean (mean=1) — see deep-secular-modes.js`);
  process.exit(1);
}
const span = D.t[D.t.length - 1] - D.t[0];
if (Math.abs(span - 20000000) > 40000) { console.error(`REFUSING: dump span ${span} yr is not the registered ±10 Myr`); process.exit(1); }
if (D.conservation && Math.abs(D.conservation.maxDE ?? D.conservation) > 1e-7) {
  console.error('REFUSING: conservation exceeds the symplectic bound 1e-7'); process.exit(1);
}

// raw ζ and z series
const tR = D.t, E = D.elements.earth, NR = tR.length;
const qR = new Float64Array(NR), pR = new Float64Array(NR);
const zqR = new Float64Array(NR), zpR = new Float64Array(NR);
for (let i = 0; i < NR; i++) {
  const s2 = Math.sin(E.inc[i] * D2R / 2);
  qR[i] = s2 * Math.cos(E.Om[i] * D2R);
  pR[i] = s2 * Math.sin(E.Om[i] * D2R);
  zqR[i] = E.e[i] * Math.cos(E.w[i] * D2R);
  zpR[i] = E.e[i] * Math.sin(E.w[i] * D2R);
}
const rT0 = tR[0], rDt = tR[1] - tR[0];

// Anti-alias filter (C-4a): a centered boxcar over SMOOTH_YR applied to BOTH
// raw series before resampling. The banked series is the SECULAR history;
// the raw samples are RUNNING MEANS over their own 54.76-yr interval
// (dump mean=1 — the earlier point samples aliased ~1e-4 of Jupiter/Venus
// short-period content into the secular band, which no boxcar of 19 such
// points could remove: Earth's secular e read 0.5e-5 rms off DE441 through
// this filter, 0.08e-5 with the means). The boxcar stays: 19 contiguous
// interval means ARE one 1040-yr mean, and the measured resample
// departures (1.1e-4 unfiltered z, 6e-6 ζ) were the original reason — one
// recipe for both. Standard decimation practice, zero fitted constants; the
// window is a convention pinned in meta. Attenuation of the fastest secular
// mode (~49 kyr): sinc(π·1/49) = 0.9993 — a 0.07% amplitude bias, far
// below every gate.
const SMOOTH_YR = 1000;
// D5: the PLANET blocks smooth over 4 kyr — the Jupiter–Saturn Great
// Inequality (~883-yr quasi-period) is genuine physics but SHORT-PERIOD
// for a secular bank; the 1-kyr boxcar leaves a sign-flipped ~11% remnant
// (measured: Jupiter fidelity 1.65e-4 even at 500-yr cadence). 4 kyr
// suppresses it to sidelobe level while biting only 1.1% off the fastest
// secular mode (sinc(π·4/49)) — display-class. The GI stays represented
// where it belongs: the era chain's periodic layer. Earth keeps 1 kyr
// (its block feeds the certified hybrid integration and its gates).
const SMOOTH_PLANET_YR = 4000;
const smooth = (/** @type {Float64Array} */ arr, widthYr = SMOOTH_YR) => {
  const NA = arr.length;
  const half = Math.max(1, Math.round(widthYr / 2 / rDt));
  const out = new Float64Array(NA);
  let acc = 0, lo = 0, hi = -1;
  for (let i = 0; i < NA; i++) {
    const nlo = Math.max(0, i - half), nhi = Math.min(NA - 1, i + half);
    while (hi < nhi) acc += arr[++hi];
    while (lo < nlo) acc -= arr[lo++];
    out[i] = acc / (hi - lo + 1);
  }
  return out;
};
const qS = smooth(qR), pS = smooth(pR);
// THE z FILTER IS A DE-ROTATED LOCAL QUADRATIC (plan 21, measured 2026-10-26).
// A Cartesian boxcar of a vector that ROTATES at ϖ̇ = 1161 ″/cy while its length
// shrinks at ė = −4.2e-5/cy is biased at every node: |z| low by e·(ϖ̇W)²/24 =
// 2.2e-6 and the direction by ė·ϖ̇·W²/(12e) = −24″ for W = 1 kyr — and the bias
// GROWS with the window (the J2000 mean of this dump read e +0.6e-6/ϖ −14″ over
// 220 yr, −2.4e-6/−33″ over 1 kyr, −12.3e-6/−92″ over 2 kyr against its t = 0
// sample; the Sun-vs-Horizons sd doubled on the 1-kyr Cartesian node as the
// Sun's anchor). A plain MEAN in the co-rotating frame removes that first-order
// bias but keeps the second-order one of every moving average, ë·W²/24: Earth's
// ė changes by 2.6e-7/cy², so the 1-kyr mean sat 1.1e-6 below e at the window's
// centre (measured: the anchor read 0.0167076 against Simon 1994's 0.0167086,
// and the Sun's sd widened 0.043″ by that 0.44″ annual term). The eclipse Sun
// carried both biases back out as a measured constant until plan 21 (its window
// was 220 yr, filter-free). The node is therefore the CENTRE VALUE of a local
// least-squares QUADRATIC (Savitzky–Golay, order 2, the 1-kyr window) fitted in
// the frame CO-ROTATING at the window's own secular rate ω (the Cartesian-
// smoothed angle's slope over the window): exact for e and ϖ quadratic in t —
// the secular motion inside any 1-kyr window — so the node IS the mean element
// of date. (Anti-aliasing is unchanged in substance: the raw samples are 54.76-yr
// running means, which already hold the 11.9-yr Jupiter term to 16″ aliased
// onto 143 yr, and the 19-point quadratic leaves 1e-3 of a 143-yr line.)
// Where the window turns FAST the linear-rotation model does not hold —
// e passing near zero in deep time, ϖ swinging tens of degrees per kyr: there
// the vector moves LINEARLY past the origin and the plain Cartesian mean is the
// unbiased one (a polar mean there read z fidelity 6.2e-5, a hard switch to the
// de-rotated mean 5.2e-5, against the 2e-5 resample gate — the 500-yr nodes
// cannot carry a field that turns 0.25 rad per step). The two means are
// BLENDED by the window's turn θ = |ω|·W: weight exp(−(θ/DEROTATE_BLEND_RAD)⁴)
// on the co-rotating mean — 0.994 at the J2000 class (θ = 0.056 rad: the bias
// left is 0.01e-6 in e, 0.1″ in ϖ), 0.37 at θ = 0.2, 0.006 at 0.3 — so no step
// is introduced and the two models differ, where the blend is mixed, by
// ≤ e·θ²/24 ≈ 0.2 % of e. ζ keeps the Cartesian form on purpose: it passes
// THROUGH zero near J2000 (the J2000 ecliptic is its reference plane), exactly
// the regime where the Cartesian mean is right; its deep rotation (Ω̇
// −0.51°/cy) biases sin(i/2) by 3.3e-4 relative = 0.0005° of inclination,
// below every gate on the hybrid, and n̂'s direction is unbiased by symmetry.
const DEROTATE_BLEND_RAD = 0.2;
const smoothDerotated = (/** @type {Float64Array} */ qArr, /** @type {Float64Array} */ pArr, widthYr = SMOOTH_YR) => {
  const NA = qArr.length, half = Math.max(1, Math.round(widthYr / 2 / rDt));
  const qC = smooth(qArr, widthYr), pC = smooth(pArr, widthYr);
  const th = new Float64Array(NA);
  { let prev = 0, acc = 0;
    for (let i = 0; i < NA; i++) {
      const a = Math.atan2(pC[i], qC[i]);
      if (i) { let d = a - prev; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; acc += d; } else acc = a;
      prev = a; th[i] = acc;
    } }
  // Savitzky–Golay order-2 centre weights for the symmetric 2m+1 window (exact for quadratics)
  const m = half, sgDen = (2 * m + 1) * (4 * m * m + 4 * m - 3);
  const sgW = (/** @type {number} */ j) => (3 * (3 * m * m + 3 * m - 1) - 15 * j * j) / sgDen;
  const outQ = new Float64Array(NA), outP = new Float64Array(NA);
  let wSum = 0;
  for (let i = 0; i < NA; i++) {
    const lo = Math.max(0, i - half), hi = Math.min(NA - 1, i + half), n = hi - lo + 1;
    const om = (th[hi] - th[lo]) / ((hi - lo) * rDt);          // the window's secular rotation, rad/yr
    const turn = Math.abs(om) * widthYr, w = Math.exp(-((turn / DEROTATE_BLEND_RAD) ** 4));
    wSum += w;
    if (w < 1e-6) { outQ[i] = qC[i]; outP[i] = pC[i]; continue; }
    const symmetric = (hi - i) === half && (i - lo) === half;   // the edge zones (no node sits there) take the plain mean
    let sq = 0, sp = 0;
    for (let j = lo; j <= hi; j++) {
      const ph = -om * (j - i) * rDt, c = Math.cos(ph), s = Math.sin(ph), wj = symmetric ? sgW(j - i) : 1 / n;
      sq += wj * (qArr[j] * c - pArr[j] * s); sp += wj * (qArr[j] * s + pArr[j] * c);
    }
    outQ[i] = w * sq + (1 - w) * qC[i]; outP[i] = w * sp + (1 - w) * pC[i];
  }
  return { q: outQ, p: outP, meanDerotationWeight: wSum / NA };
};
const zSm = smoothDerotated(zqR, zpR);
const zqS = zSm.q, zpS = zSm.p;
console.log(`earth z: de-rotated local quadratic (SG-2, ${SMOOTH_YR} yr), mean co-rotating weight ${zSm.meanDerotationWeight.toFixed(4)} (blend scale ${DEROTATE_BLEND_RAD} rad of window turn)`);
const liRaw = (arr, tt) => {
  const x = (tt - rT0) / rDt, i = Math.max(0, Math.min(NR - 2, Math.floor(x))), f = x - i;
  return arr[i] * (1 - f) + arr[i + 1] * f;
};

// resample to the artifact cadence, 9-decimal rounding.
// THE NODE GRID is anchored at a multiple of the COARSEST cadence (the λ̇
// channel's 2000 yr; the planets' 1000 and Earth's 500 divide it) and kept
// INSIDE the raw span, so every node is interpolated, never extrapolated,
// and J2000, the ±50-kyr 1-kyr nodes the Sun completion embeds and the λ̇
// anchor all fall on nodes exactly. The point-sampled dump ran to
// ±10,000,000 (a multiple of every cadence, so anchoring at the first raw
// sample was the same grid); the running-mean dump has no half-window end
// samples and spans ±9,999,945 — anchoring at its first sample put every
// node off the cadence grid and extrapolated the last 390 yr (fidelity
// 3.2e-4 at the end, 6e-6 everywhere else). Beyond the last node the
// consumers hand over to the mode tail, as they always did.
// NO NODE INSIDE THE BOXCAR'S EDGE ZONE either: within half a filter width
// of a raw end the centered boxcar is one-sided and its output has a kink,
// which a node placed there turns into interpolation error (measured: z
// 4.5e-5 with the last Earth node 55 yr inside the zone). The shared origin
// clears the WIDEST filter (the planets' 4 kyr); each series' last node
// clears its own.
const GRID_ANCHOR_YR = 2000;
const t0Yr = Math.ceil((rT0 + SMOOTH_PLANET_YR / 2) / GRID_ANCHOR_YR) * GRID_ANCHOR_YR;
const tLastEarthYr = tR[NR - 1] - SMOOTH_YR / 2;
const tLastPlanetYr = tR[NR - 1] - SMOOTH_PLANET_YR / 2;
const n = Math.floor((tLastEarthYr - t0Yr) / STEP_YR) + 1;
const tEdgeNodeYr = t0Yr + (n - 1) * STEP_YR;
const q = Array.from({ length: n }, (_, i) => Number(liRaw(qS, t0Yr + i * STEP_YR).toFixed(9)));
const p = Array.from({ length: n }, (_, i) => Number(liRaw(pS, t0Yr + i * STEP_YR).toFixed(9)));
const zq = Array.from({ length: n }, (_, i) => Number(liRaw(zqS, t0Yr + i * STEP_YR).toFixed(9)));
const zp = Array.from({ length: n }, (_, i) => Number(liRaw(zpS, t0Yr + i * STEP_YR).toFixed(9)));
// THE J2000 ANCHOR OF THE EARTH e-VECTOR IS THE SERIES' OWN MEAN (plan 21): the
// 1-kyr-boxcar node at J2000, read from the rounded node arrays the artifact
// ships so the consumer's join (deep-orbital-history.cjs) is the identity. The
// former anchor was the dump's t = 0 OSCULATING sample (the chain's Earth
// anchor) — a point inside the 263″ 11.9-yr Jupiter term of ϖ — and the eclipse
// Sun carried that phase back out as a measured constant (+70.08″, +5.81e-6);
// measured over ±3 kyr on the 1PN run the channel (osculating − series) is a
// constant 6.4e-6 in e and the mean element of the literature in ϖ̇ (1160.9 vs
// Simon 1994's 1161.2 ″/cy), so the mean IS the physics and the anchor says so.
const iJ2000 = Math.round((0 - t0Yr) / STEP_YR);
if (!(iJ2000 > 0 && iJ2000 < n && t0Yr + iJ2000 * STEP_YR === 0)) {
  console.error(`REFUSING: no J2000 node on the ${STEP_YR}-yr grid (t0Yr ${t0Yr}) — the anchor must be a node`);
  process.exit(1);
}
const zAnchorJ2000 = {
  e: Math.hypot(zq[iJ2000], zp[iJ2000]),
  lonPeriEclipticDeg: ((Math.atan2(zp[iJ2000], zq[iJ2000]) * 180 / Math.PI) + 360) % 360,
  note: 'the 1-kyr-boxcar series at the J2000 node (ecliptic J2000) — the MEAN element; the deep-modes embed carries it as anchorE/anchorPeriEclipticDeg and every consumer of the movement anchors on it (plan 21)',
};
// the content the filter removed (banked as meta — the short-period budget)
let maxRemoved = 0, maxRemovedZ = 0;
for (let i = 0; i < NR; i++) {
  maxRemoved = Math.max(maxRemoved, Math.abs(qS[i] - qR[i]), Math.abs(pS[i] - pR[i]));
  maxRemovedZ = Math.max(maxRemovedZ, Math.abs(zqS[i] - zqR[i]), Math.abs(zpS[i] - zpR[i]));
}

// resample fidelity on the RAW grid (series interp back vs raw samples)
const liS = (arr, tt) => {
  const x = (tt - t0Yr) / STEP_YR, i = Math.max(0, Math.min(n - 2, Math.floor(x))), f = x - i;
  return arr[i] * (1 - f) + arr[i + 1] * f;
};
let maxResample = 0, maxResampleZ = 0;
for (let i = 0; i < NR; i++) {
  if (tR[i] < t0Yr || tR[i] > tEdgeNodeYr) continue;   // raw samples outside the node grid are not represented
  maxResample = Math.max(maxResample,
    Math.abs(liS(q, tR[i]) - qS[i]), Math.abs(liS(p, tR[i]) - pS[i]));
  maxResampleZ = Math.max(maxResampleZ,
    Math.abs(liS(zq, tR[i]) - zqS[i]), Math.abs(liS(zp, tR[i]) - zpS[i]));
}
console.log(`earth: resampled ${n} samples @ ${STEP_YR} yr (boxcar ${SMOOTH_YR} yr) · resample fidelity ζ ${maxResample.toExponential(2)} · z ${maxResampleZ.toExponential(2)} · removed short-period content ζ ${maxRemoved.toExponential(2)} · z ${maxRemovedZ.toExponential(2)}`);
if (maxResample > 2e-5) { console.error('REFUSING: ζ resample fidelity exceeds 2e-5 — cadence too coarse for this series'); process.exit(1); }
if (maxResampleZ > 2e-5) { console.error('REFUSING: z resample fidelity exceeds 2e-5 — cadence too coarse for the z series'); process.exit(1); }

// ── D6: the Earth mean-motion channel (λ̇ drift → sidereal year of date) ──
// The sidereal year is 360°/λ̇, and λ̇'s small secular drift (the epoch
// drift of the mean longitude under planetary perturbations + GR) is its
// OWN dynamical channel — measured: it is NOT derivable from the banked
// ζ/z subsystem (the naive 360/(n + ϖ̇) with the movement's apsidal rate
// errs ±50 s where the true drift is ~1 s per 12 kyr), and the engine's
// λ̇ reproduces the Chapront polynomial slope to ~0.2 s over ±12 kyr
// with CONSTANT GM — pure planetary dynamics, cleanly separable from the
// mass-loss tier (which the run does not contain). Banked as a RATIO to
// the J2000 value so consumers multiply their own mass-loss law by it.
// The dump's L, unwrapped: the integer revolutions per ~54.76-yr raw step
// are unambiguous (the fractional drift is ~1e-7).
// ESTIMATOR (2026-09, measured against DE441 in the fixed J2000 frame): each
// node is the SLOPE of a least-squares quadratic fitted to the unwrapped L
// over ±LAMDOT_WINDOW_YR/2. The former recipe — a 2-kyr boxcar of the
// per-step rates — telescopes to the difference of the OSCULATING mean
// longitude at the window's two ends, so every node carried the
// short-period terms there: node noise 0.1–0.3 s of sidereal year (banked −
// DE441-implied: −266 ms at +4000, +258 ms at +8000; rms second difference
// of the nodes over ±10 Myr 57e-9 where the quadratic fit reads 0.8e-9),
// which the Sun's longitude INTEGRATES — +18…28″ over 4000–6500 against
// DE441. The 10-kyr quadratic keeps every secular variation (the fastest
// genuine λ̇ modulation rides the ~100-kyr eccentricity cycles) and rejects
// the periodic content the completion table carries explicitly (the
// 1,783-yr Earth–Mars–Jupiter inequality); against the DE441-implied nodes
// it reads 43 ms rms where the boxcar read 180 ms.
const LAMDOT_WINDOW_YR = 10000;
// Banked at a 2-kyr cadence (the coarser grid is what the physics package
// embeds, ~200 KB; the estimator is smooth on that scale).
const LAMDOT_STEP_YR = 2000;
const lamUnwrappedDeg = new Float64Array(NR);
{
  const expRev = rDt * 365.25 / 365.2563630;   // ≈ revolutions per raw step
  lamUnwrappedDeg[0] = E.L[0];
  for (let i = 1; i < NR; i++) {
    let f = (E.L[i] - E.L[i - 1]) / 360;
    f -= Math.floor(f);                         // fractional revolutions [0,1)
    const k = Math.round(expRev - f);           // integer revolutions
    lamUnwrappedDeg[i] = lamUnwrappedDeg[i - 1] + (k + f) * 360;
  }
}
/** The least-squares slope (deg per Julian year) of a quadratic in time
 *  fitted to an unwrapped longitude over the samples within ±W/2 of tt —
 *  the rate AT tt (the fit's linear coefficient), on the raw grid.
 *  @param {Float64Array} lam @param {number} tt @param {number} W */
const lsqSlopeDegPerYr = (lam, tt, W) => {
  const a = Math.max(0, Math.ceil((tt - W / 2 - rT0) / rDt)), b = Math.min(NR - 1, Math.floor((tt + W / 2 - rT0) / rDt));
  // normal equations for L = c0 + c1·x + c2·x², x = (t − tt)/1000 (millennia, for conditioning)
  const S = [0, 0, 0, 0, 0], R = [0, 0, 0];
  for (let i = a; i <= b; i++) {
    const x = (tR[i] - tt) / 1000; let pw = 1;
    for (let k = 0; k < 5; k++) { S[k] += pw; if (k < 3) R[k] += pw * lam[i]; pw *= x; }
  }
  const A = [[S[0], S[1], S[2], R[0]], [S[1], S[2], S[3], R[1]], [S[2], S[3], S[4], R[2]]];
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < 4; k++) A[j][k] -= f * A[i][k]; }
  const c2 = A[2][3] / A[2][2], c1 = (A[1][3] - A[1][2] * c2) / A[1][1];
  return c1 / 1000;
};
const lamDot0 = lsqSlopeDegPerYr(lamUnwrappedDeg, 0, LAMDOT_WINDOW_YR);
const nLam = Math.floor((tLastEarthYr - t0Yr) / LAMDOT_STEP_YR) + 1;
const lamDotRel = Array.from({ length: nLam }, (_, i) =>
  Number((lsqSlopeDegPerYr(lamUnwrappedDeg, t0Yr + i * LAMDOT_STEP_YR, LAMDOT_WINDOW_YR) / lamDot0).toFixed(12)));
{
  let s2 = 0;
  for (let i = 1; i < nLam - 1; i++) s2 += (lamDotRel[i - 1] - 2 * lamDotRel[i] + lamDotRel[i + 1]) ** 2;
  console.log(`earth λ̇ channel: ${nLam} samples @ ${LAMDOT_STEP_YR} yr (least-squares quadratic slope, window ${LAMDOT_WINDOW_YR} yr) · λ̇(J2000) ${lamDot0.toFixed(6)} °/yr · rel range [${Math.min(...lamDotRel).toFixed(9)}, ${Math.max(...lamDotRel).toFixed(9)}] · node roughness (rms 2nd difference) ${(Math.sqrt(s2 / (nLam - 2)) * 1e9).toFixed(2)}e-9`);
}
// The planets' channels below keep the 2-kyr boxcar of per-step rates
// (display class; the great inequality deliberately retained — see C1).
const PLANET_LAMDOT_BOXCAR_YR = 2000;
const liMid = (/** @type {Float64Array} */ arr, /** @type {number} */ tt) => {
  // midpoint grid: value j sits at rT0 + (j + 0.5)·rDt
  const x = (tt - rT0) / rDt - 0.5, i = Math.max(0, Math.min(NR - 3, Math.floor(x))), f = x - i;
  return arr[i] * (1 - f) + arr[i + 1] * f;
};

// ── D5: the seven planets' blocks (same recipe; 1000-yr display cadence) ──
// Consumers are the deep-time ELEMENT readouts (rings/positions beyond the
// chain-handover boundary), not an integration — the coarser cadence is
// display-class and keeps the artifact small; fidelity is gated per body
// against the smoothed raw series exactly like Earth's.
const planetBodies = {};
for (const pl of PLANETS7) {
  const EP = D.elements[pl];
  const pq = new Float64Array(NR), pp = new Float64Array(NR);
  const pzq = new Float64Array(NR), pzp = new Float64Array(NR);
  for (let i = 0; i < NR; i++) {
    const s2 = Math.sin(EP.inc[i] * D2R / 2);
    pq[i] = s2 * Math.cos(EP.Om[i] * D2R);
    pp[i] = s2 * Math.sin(EP.Om[i] * D2R);
    pzq[i] = EP.e[i] * Math.cos(EP.w[i] * D2R);
    pzp[i] = EP.e[i] * Math.sin(EP.w[i] * D2R);
  }
  const pqS = smooth(pq, SMOOTH_PLANET_YR), ppS = smooth(pp, SMOOTH_PLANET_YR),
        pzqS = smooth(pzq, SMOOTH_PLANET_YR), pzpS = smooth(pzp, SMOOTH_PLANET_YR);
  const round7 = (/** @type {number} */ v) => Number(v.toFixed(7));
  // Per-body MEASURED cadence: try the display cadence, fall back to the
  // fine one when the fidelity gate demands it (Mercury's post-boxcar
  // ζ/z carry the fastest mixed-beat structure — measured 5.4e-4 at
  // 1000 yr, over the 1e-4 bound).
  let chosen = null;
  for (const stepTry of [PLANET_STEP_YR, STEP_YR]) {
    const nP = Math.floor((tLastPlanetYr - t0Yr) / stepTry) + 1;
    const tEdgeP = t0Yr + (nP - 1) * stepTry;
    const bq = Array.from({ length: nP }, (_, i) => round7(liRaw(pqS, t0Yr + i * stepTry)));
    const bp = Array.from({ length: nP }, (_, i) => round7(liRaw(ppS, t0Yr + i * stepTry)));
    const bzq = Array.from({ length: nP }, (_, i) => round7(liRaw(pzqS, t0Yr + i * stepTry)));
    const bzp = Array.from({ length: nP }, (_, i) => round7(liRaw(pzpS, t0Yr + i * stepTry)));
    const liP = (/** @type {number[]} */ arr, /** @type {number} */ tt) => {
      const x = (tt - t0Yr) / stepTry, i = Math.max(0, Math.min(nP - 2, Math.floor(x))), f = x - i;
      return arr[i] * (1 - f) + arr[i + 1] * f;
    };
    let fid = 0;
    for (let i = 0; i < NR; i += 4) {
      if (tR[i] < t0Yr || tR[i] > tEdgeP) continue;
      fid = Math.max(fid,
        Math.abs(liP(bq, tR[i]) - pqS[i]), Math.abs(liP(bp, tR[i]) - ppS[i]),
        Math.abs(liP(bzq, tR[i]) - pzqS[i]), Math.abs(liP(bzp, tR[i]) - pzpS[i]));
    }
    // Display-class bound: 5e-4 in ζ/z units = Δe ≤ 5e-4, Δi ≤ 0.06° —
    // three orders below the era-chain blowup this bank fixes (Mercury
    // Δe 0.4+). The bound is set by the Great-Inequality remnant after
    // the 4-kyr boxcar (measured: Saturn 3.1e-4, Jupiter 1.3e-4 — the
    // GI moves Saturn most); the GI itself stays represented in the era
    // chain's periodic layer, where it belongs.
    console.log(`${pl}: ${nP} samples @ ${stepTry} yr · fidelity ${fid.toExponential(2)}${fid > 5e-4 ? ' — over 5e-4, refining' : ''}`);
    if (fid <= 5e-4) { chosen = { stepYr: stepTry, zetaQ: bq, zetaP: bp, zQ: bzq, zP: bzp, resampleFidelity: Number(fid.toExponential(2)) }; break; }
  }
  if (!chosen) { console.error(`REFUSING: ${pl} resample fidelity exceeds 5e-4 even at ${STEP_YR} yr`); process.exit(1); }
  planetBodies[pl] = chosen;
}

// ── C1: the seven planets' λ̇ channels (plan 02 §11, owner-approved
// mirror of D6, 2026-09-15) — per planet: per-step wrap-counted λ̇ from
// the dump's L (wrap prior = the chain's own era-window mean motion,
// giving two independent routes to the J2000 rate — banked as a
// cross-gate), the 2-kyr boxcar, banked as a ratio to the J2000 node at
// the 2-kyr cadence. The planets KEEP the boxcar when Earth's channel
// moved to the least-squares slope (2026-09): their channels are
// display-class period rows where the great inequality is deliberately
// retained, and the estimator's node noise is the GI-phase class the
// C1 record already names. The Driver-2 mass-loss tier
// is deliberately NOT here (the run's GM is constant): consumers
// compose P_p(y) = P_win · massLossLaw(y) / lamDotRel_p(y), exactly
// like Earth's shipped sidereal-year channel.
const CHAIN_FREQ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'nbody-secular-frequencies.json'), 'utf8'));
const planetLamDotRows = [];
for (const pl of PLANETS7) {
  const winN = CHAIN_FREQ.windowElementRates[pl].meanMotionDegPerYr;   // deg per Julian year
  const EP = D.elements[pl];
  const raw = new Float64Array(NR - 1);
  const expRev = rDt * winN / 360;   // ≈ revolutions per raw step (wrap prior; Mercury ~227, margin ~50×)
  for (let i = 1; i < NR; i++) {
    let f = (EP.L[i] - EP.L[i - 1]) / 360;
    f -= Math.floor(f);                         // fractional revolutions [0,1)
    const k = Math.round(expRev - f);           // integer revolutions
    raw[i - 1] = ((k + f) * 360) / rDt;         // deg per Julian year, step midpoint
  }
  const rawS = smooth(raw, PLANET_LAMDOT_BOXCAR_YR);
  const l0 = liMid(rawS, 0);
  const rel = Array.from({ length: nLam }, (_, i) =>
    Number((liMid(rawS, t0Yr + i * LAMDOT_STEP_YR) / l0).toFixed(12)));
  const relMin = Math.min(...rel), relMax = Math.max(...rel);
  let eraMin = Infinity, eraMax = -Infinity;
  for (let i = 0; i < nLam; i++) {
    const t = t0Yr + i * LAMDOT_STEP_YR;
    if (t < -12000 || t > 12000) continue;
    if (rel[i] < eraMin) eraMin = rel[i];
    if (rel[i] > eraMax) eraMax = rel[i];
  }
  // Cross-gate, LIKE FOR LIKE: the chain's winN is the 1800–2100 window
  // mean, and Jupiter/Saturn's λ̇ genuinely oscillates with the ~900-yr
  // great inequality — so the comparison must use the SAME window (the
  // first cut compared the 2-kyr boxcar at J2000 and read 52 ppm of pure
  // GI phase, not disagreement; a displayed rate must name its window).
  // Exact windowed mean from unwrapped end-to-end longitude — no
  // sampling noise: cumulative revolutions from the same wrap counts.
  const cumDeg = new Float64Array(NR);
  for (let i = 1; i < NR; i++) cumDeg[i] = cumDeg[i - 1] + raw[i - 1] * rDt;
  const cumAt = (/** @type {number} */ tt) => {
    const x = (tt - tR[0]) / rDt, i = Math.max(0, Math.min(NR - 2, Math.floor(x))), f = x - i;
    return cumDeg[i] * (1 - f) + cumDeg[i + 1] * f;
  };
  const eraWinMean = (cumAt(100) - cumAt(-200)) / 300;   // 1800–2100, the chain's window
  const crossRel = eraWinMean / winN - 1;
  console.log(`${pl} λ̇ channel: λ̇(J2000, 2-kyr boxcar) ${l0.toFixed(6)} °/yr · era-window mean vs chain winN ${(crossRel * 1e6).toFixed(2)} ppm · rel range ±10 Myr [${relMin.toFixed(9)}, ${relMax.toFixed(9)}] · ±12 kyr [${eraMin.toFixed(9)}, ${eraMax.toFixed(9)}]`);
  if (Math.abs(rel[Math.round((0 - t0Yr) / LAMDOT_STEP_YR)] - 1) > 1e-12) { console.error(`${pl}: REFUSING — λ̇ channel is not 1 at the J2000 node — anchor construction broken`); process.exit(1); }
  // The crossRel is a banked MEASUREMENT, not a refuse-gate: the two
  // routes decompose one λ(t) differently — a 300-yr window fit can
  // absorb the local phase slope of a long inequality into its mean-
  // motion term (measured: Me/Ve/Ma ≤0.2 ppm · Ju 2.8 · Sa 37 (GI,
  // ~1/3 cycle in window) · Ne −497 (U–N near-2:1, 7% of a cycle in
  // window — the dump's era mean matches the JPL 164.79-yr period;
  // the chain's fitted winN carries the slope)). Breakage is guarded
  // by the wrap-sanity gate below: one missed wrap reads O(1) relative.
  let maxRawDev = 0;
  for (let i = 0; i < NR - 1; i++) maxRawDev = Math.max(maxRawDev, Math.abs(raw[i] / l0 - 1));
  if (maxRawDev > 5e-2) { console.error(`${pl}: REFUSING — raw λ̇ deviates ${(maxRawDev * 100).toFixed(2)}% from the J2000 rate — wrap-count breakage class`); process.exit(1); }
  Object.assign(planetBodies[pl], { lamDotRel: rel, lamDotStepYr: LAMDOT_STEP_YR, lamDotWindowYr: PLANET_LAMDOT_BOXCAR_YR, lamDotEstimator: 'boxcar of per-step rates' });
  planetLamDotRows.push({ body: pl, lamDotJ2000DegPerYr: Number(l0.toFixed(9)), eraWindowMeanDegPerYr: Number(eraWinMean.toFixed(9)), vsChainWinNPpm: Number((crossRel * 1e6).toFixed(3)), relRange10Myr: [Number(relMin.toFixed(12)), Number(relMax.toFixed(12))], relRange12Kyr: [Number(eraMin.toFixed(12)), Number(eraMax.toFixed(12))] });
}
// The two celebrated near-commensurabilities as BEAT PREDICTIONS from the
// banked J2000 rates (doc-reproducible headline numbers; the C2 instrument
// measures the oscillations themselves in the raw λ̇).
const lam0ByBody = Object.fromEntries(planetLamDotRows.map((r) => [r.body, r.lamDotJ2000DegPerYr]));
const greatInequalityYr = 360 / Math.abs(5 * lam0ByBody.saturn - 2 * lam0ByBody.jupiter);
const uranusNeptuneBeatYr = 360 / Math.abs(lam0ByBody.uranus - 2 * lam0ByBody.neptune);
console.log(`beat predictions from λ̇(J2000): Jupiter–Saturn great inequality ${greatInequalityYr.toFixed(1)} yr · Uranus–Neptune near-2:1 ${uranusNeptuneBeatYr.toFixed(1)} yr`);

// ── quality gate: the hybrid ON THIS SERIES through the one-home factory ──
// The anchors come from the MODEL exactly as the Stage-C lab injects them
// (the measured year-length identity via model.epoch, ε₀ via model
// constants) — one convention, never retyped. createModel lives in the ESM
// barrel, so the gate runs inside an async main (dynamic import from CJS).
runQualityGateAndWrite().catch((e) => { console.error(e); process.exit(1); });

async function runQualityGateAndWrite() {
const { pathToFileURL } = require('url');
const phys = await import(pathToFileURL(path.join(ROOT, 'packages', 'physics', 'src', 'index.js')).href);
const model = phys.createModel();
const axialPrecessionYearsJ2000 = model.epoch.axialPrecessionYearsAtYear(2000);
const obliquityJ2000Deg = model.constants.earthOrbital.obliquityJ2000_deg;
const { createDeepOrbitalHistory } = require(path.join(ROOT, 'packages', 'physics', 'src', 'earth', 'deep-orbital-history.cjs'));
const MT = JSON.parse(fs.readFileSync(DEEP_MODES, 'utf8'));
const CHAIN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'nbody-secular-frequencies.json'), 'utf8'));
const AE = CHAIN.j2000AnchorElements.earth;
const mkTier = (withAxialFn) => createDeepOrbitalHistory({
  zModes: MT.modes.earth.z,
  zetaModes: MT.modes.earth.zeta,             // the TAIL beyond the span
  zetaSeries: { t0Yr, stepYr: STEP_YR, q, p },
  zSeries: { t0Yr, stepYr: STEP_YR, q: zq, p: zp },
  anchorE: zAnchorJ2000.e, anchorPeriEclipticDeg: zAnchorJ2000.lonPeriEclipticDeg,   // plan 21: the series' own mean at J2000
  anchorInclEclipticDeg: AE.inclEclipticDeg, anchorAscNodeEclipticDeg: AE.ascNodeEclipticDeg,
  axialPrecessionYearsJ2000,
  obliquityJ2000Deg,
  // D1-revised: α(t) = ψ̇(t)/cos ε₀ with the SECULAR H(t) scaling only —
  // period(t) = period₀ · H(t)/H₀ (leg 1: the axial period scales with the
  // recession history), anchored at the measured J2000 period. NOT the
  // instantaneous year-length beat (model.epoch.axialPrecessionYearsAtYear):
  // that beat carries the fitted cardinal harmonics' equinox wobble — the
  // oscillating part of ψ̇ the hybrid's n̂(t) geometry already generates —
  // and feeding it into α double-counts it (measured: −200-kyr ε rms vs
  // La2004 3.5×-ed to 0.14° and ±1 Myr diverged 1.05°; the refuse-gate
  // caught it). The withAxialFn=false twin is the α₀ regression control.
  // The TORQUE period — the constant's scaling, not the published
  // rate of date T_p(t): the integration's own ŝ·n̂ carries the obliquity's
  // cosine, so the cited mean obliquity's factor must not enter twice (twin of
  // model.js, tools/lib/deep-orbital-history.js, src/script.js _deepHistSeries).
  axialPrecessionYearsAtYearFn: withAxialFn
    ? (yr) => model.lunisolar.torquePeriodYearsAtYear(yr)   // the composed period directly
    : undefined,
  // THE PRECESSION OF DATE — the shipped movement's two
  // of-date factors, from the package surface (the solar share and the GIA
  // channel's J₂ ratio), so this verdict describes the movement that ships.
  // The α₀ control twin stays on the bare constant.
  solarTorqueShareJ2000: withAxialFn ? model.lunisolar.solarShareJ2000 : undefined,
  dynamicalEllipticityRatioAtYearFn: withAxialFn ? model.lunisolar.ellipticityRatioOfDateAtYear : undefined,
});
const tier = mkTier(true);
// IAU 2006 mean obliquity (Hilton et al. 2006), arcsec; T = Julian centuries from J2000
const epsIau = (yr) => {
  const T = (yr - 2000) / 100;
  return (84381.406 - 46.836769 * T - 0.0001831 * T * T + 0.00200340 * T ** 3
    - 5.76e-7 * T ** 4 - 4.34e-8 * T ** 5) / 3600;
};
const stats = (ds) => ({ rms: Math.sqrt(ds.reduce((s, d) => s + d * d, 0) / ds.length), max: Math.max(...ds.map(Math.abs)) });
const era = tier.build(-500, 500, 5);
const eraDs = { a: [], b: [] };
for (let y = 1900; y <= 2100; y += 5) eraDs.a.push((era.at(y - 2000).epsDeg - epsIau(y)) * 3600);
for (let y = 1600; y <= 2400; y += 10) eraDs.b.push((era.at(y - 2000).epsDeg - epsIau(y)) * 3600);
const eraA = stats(eraDs.a), eraB = stats(eraDs.b);
const rateJ2000 = (era.at(50).epsDeg - era.at(-50).epsDeg) * 3600;   // ″/cy
const iauRate = C.ASTRO_REFERENCE.obliquityRate_arcsecPerCentury;
const la = fs.readFileSync(LA2004, 'utf8').trim().split('\n')
  .map((l) => l.trim().split(/\s+/).map((x) => Number(x.replace('D', 'E'))));
const laEps = new Map(la.map((r) => [Math.round(r[0] * 1000), r[2] * R2D]));
const deepB = tier.build(-1000000, 0, 1000);
const dDs = { a: [], b: [] };
for (let k = -200; k <= 0; k += 2) { const ref = laEps.get(k * 1000); if (ref !== undefined) dDs.a.push(deepB.at(k * 1000).epsDeg - ref); }
for (let k = -1000; k <= 0; k += 2) { const ref = laEps.get(k * 1000); if (ref !== undefined) dDs.b.push(deepB.at(k * 1000).epsDeg - ref); }
const d200 = stats(dDs.a), d1000 = stats(dDs.b);
// the span-edge seam: series vs the tail mode-sum at the last in-span node
const tEdge = t0Yr + (n - 1) * STEP_YR;
const seamDeg = (() => {
  const tierModes = createDeepOrbitalHistory({
    zModes: MT.modes.earth.z, zetaModes: MT.modes.earth.zeta,
    anchorE: AE.e, anchorPeriEclipticDeg: AE.lonPeriEclipticDeg,
    anchorInclEclipticDeg: AE.inclEclipticDeg, anchorAscNodeEclipticDeg: AE.ascNodeEclipticDeg,
    axialPrecessionYearsJ2000, obliquityJ2000Deg,
  });
  // ζ-space distance at the edge (the n̂ discontinuity a crossing sees)
  const a = tier, b = tierModes; // both expose only build(); compare via a fine local build
  const s1 = a.build(tEdge - 1000, tEdge, 500).at(tEdge - 500);
  const s2 = b.build(tEdge - 1000, tEdge, 500).at(tEdge - 500);
  return Math.abs(s1.inclEclDeg - s2.inclEclDeg);
})();

// ── the z side (C-4a): e(t) vs La2004 at depth; e/ϖ vs the ERA-CERTIFIED
// chain evaluator in 1600–2400 (the chain is the era element authority,
// validated against JPL — the era agreement bound is the certification
// hand-off the one-source must meet before the scene's e can ride it).
const laE = new Map(la.map((r) => [Math.round(r[0] * 1000), r[1]]));
const zDs = { a: [], b: [] };
for (let k = -200; k <= 0; k += 2) { const ref = laE.get(k * 1000); if (ref !== undefined) zDs.a.push(deepB.at(k * 1000).e - ref); }
for (let k = -1000; k <= 0; k += 2) { const ref = laE.get(k * 1000); if (ref !== undefined) zDs.b.push(deepB.at(k * 1000).e - ref); }
const e200 = stats(zDs.a), e1000 = stats(zDs.b);
const chains = phys.buildPlanetChainsFromArtifactData(CHAIN);
const eraE = [], eraPeri = [];
{
  const liZ = (arr, tt) => { const x = (tt - t0Yr) / STEP_YR, i = Math.max(0, Math.min(n - 2, Math.floor(x))), f = x - i; return arr[i] * (1 - f) + arr[i + 1] * f; };
  const Rz = [AE.e * Math.cos(AE.lonPeriEclipticDeg * D2R) - liZ(zq, 0),
              AE.e * Math.sin(AE.lonPeriEclipticDeg * D2R) - liZ(zp, 0)];
  for (let y = 1600; y <= 2400; y += 10) {
    const t = y - 2000;
    const sx = liZ(zq, t) + Rz[0], sy = liZ(zp, t) + Rz[1];
    const el = phys.computePlanetElementsAtYear(y, chains.earth, chains);
    eraE.push(Math.hypot(sx, sy) - el.e);
    let dp = (Math.atan2(sy, sx) * R2D - el.lonPeriEclipticDeg) % 360;
    if (dp > 180) dp -= 360; if (dp < -180) dp += 360;
    eraPeri.push(dp);
  }
}
const eraES = stats(eraE), eraPS = stats(eraPeri);

console.log(`era vs IAU-2006: 1900–2100 rms ${eraA.rms.toFixed(3)}″ (max ${eraA.max.toFixed(3)}″) · 1600–2400 rms ${eraB.rms.toFixed(3)}″`);
console.log(`deps/dt(J2000) ${rateJ2000.toFixed(2)} ″/cy (IAU ${iauRate})`);
console.log(`vs La2004: −200..0 kyr rms ${d200.rms.toFixed(4)}° · −1000..0 kyr rms ${d1000.rms.toFixed(4)}° (max ${d1000.max.toFixed(3)}°)`);
console.log(`z side — e vs La2004: −200..0 kyr rms ${e200.rms.toExponential(2)} · −1000..0 kyr rms ${e1000.rms.toExponential(2)} (max ${e1000.max.toExponential(2)})`);
console.log(`z side — vs the era chain 1600–2400: e rms ${eraES.rms.toExponential(2)} (max ${eraES.max.toExponential(2)}) · ϖ rms ${eraPS.rms.toFixed(4)}° (max ${eraPS.max.toFixed(4)}°)`);
console.log(`span-edge seam (incl, series vs tail modes near +10 Myr): ${seamDeg.toFixed(4)}°`);

// ── D1-revised gates: the α(H(t)) coupling ──────────────────────────────
// (a) ERA REGRESSION: α(t) reduces to α₀ in-era — the α(t) tier's era ε
//     must match the α₀ twin to ≤0.01″ (a numerical-identity check, not a
//     tolerance for physics drift).
const tierA0 = mkTier(false);
const eraA0 = tierA0.build(-500, 500, 5);
let maxEraAlphaDiff = 0;
for (let y = 1600; y <= 2400; y += 10) {
  maxEraAlphaDiff = Math.max(maxEraAlphaDiff, Math.abs(era.at(y - 2000).epsDeg - eraA0.at(y - 2000).epsDeg) * 3600);
}
// (b) COARSE-STEP REGRESSION at ±1 Myr: the 250-yr adaptive step vs the
//     α₀ constant behavior is covered by the banked deep windows above;
//     here pin the α(t)-vs-α₀ divergence at ±1 Myr (expected small — H
//     changes little inside ±10 Myr) as a banked measurement.
const deepA0 = tierA0.build(-1000000, 0, 1000);
let maxMyrAlphaDiff = 0;
for (let k = -1000; k <= 0; k += 10) {
  maxMyrAlphaDiff = Math.max(maxMyrAlphaDiff, Math.abs(deepB.at(k * 1000).epsDeg - deepA0.at(k * 1000).epsDeg));
}
// (c) DEEP-DEEP SANITY + THE RENDERED LEG-1 FORK: integrate on the mode
//     tail out to ±500 Myr (the sim's range); ε must stay in a physical
//     band, and the hybrid-vs-K-device fork rows are banked — the
//     falsification leg 1 as the artifact's own record.
const deepDeep = tier.build(-500000000, 500000000, 500000);
let ddMin = Infinity, ddMax = -Infinity;
for (let tMa = -500; tMa <= 500; tMa += 1) {
  const e2 = deepDeep.at(tMa * 1e6).epsDeg;
  if (e2 < ddMin) ddMin = e2;
  if (e2 > ddMax) ddMax = e2;
}
const forkRows = [-500, -100, -50, -10, -1, 1, 10, 50, 100, 500].map((tMa) => ({
  tMa,
  epsHybridDeg: deepDeep.at(tMa * 1e6).epsDeg,
  epsKDeviceDeg: model.earth.obliquityDeg(2000 + tMa * 1e6),
}));
// ── D5: the chain-handover boundary, MEASURED per planet ────────────────
// The era chain (SKELETON tier — the periodic layer is era-local osculating
// structure, not divergence) vs the banked series, stepping outward until
// the divergence exceeds the display-invisible class, measured on VECTORS of
// the published quantities (plan 07): the e-vector distance |Δz| > 0.005
// (eccentricity AND perihelion direction) or the angle between the two orbit
// normals > 0.25° (inclination AND node). The former scalar pair (|Δe|,
// |Δi_ecliptic|) was blind to the node: for the outer planets the inclination
// to the INVARIABLE plane is the small difference of two ~1.5° tilts, so a
// node error the ecliptic inclination could not see became degrees of
// published inclination inside the boundary — measured on the API's new
// chain elements: Jupiter 2.17° against the series' 0.33° at +4.4 Myr with a
// 4,566-kyr boundary, Uranus 2.44° against 1.01° at +306 kyr (boundary 326).
// Beyond its boundary a planet's secular elements read the series; inside it
// the certified chain stays the evaluator.
// MEASURED ON THE SKELETON PLUS THE ERA AFFINE (plan 07): the chain's K4.5
// periodic layer carries the era-typed window affine (`windowAffine`: off +
// slope·dt on k/h, q/p, a, λ̄), fitted over ±meta.periodicTermsSpanYr around
// the anchor — formerly the one UNBOUNDED part of the chain (the
// no-polynomial trap: Saturn's ζ slopes ~1e-9/yr reach 0.2° of inclination
// per Myr, its k/h slopes 2e-8/yr 0.02 in e), now BOUNDED by the evaluator
// (the slope's argument is held at the fit-window edge beyond it; plan 07).
// The skeleton alone omits it, so the former boundaries let the evaluated
// chain run to Jupiter Ω 176° against the series' 118° at −3.2 Myr (i_inv
// 1.64° vs 0.44°) and Uranus i_inv 0.27° vs 1.05° at +140 kyr, INSIDE their
// boundaries; the unbounded affine then pulled them in to 20–358 kyr. The
// bounded periodic terms (the great inequality and its kin, deliberately
// smoothed out of the series) are left out of the comparison — including
// them counts their amplitude as divergence from the first step (measured:
// every outer planet "departs" within ±8 kyr). The affine rides with its
// span, as the runtime chain carries it.
const skeletonBase = phys.buildPlanetChainsFromArtifactData(CHAIN, { skeletonOnly: true });
/** @type {Record<string, any>} */ const skeleton = {};
for (const [k, ch] of Object.entries(skeletonBase)) {
  const wa = CHAIN.periodicTerms && CHAIN.periodicTerms[k] && CHAIN.periodicTerms[k].windowAffine;
  skeleton[k] = wa ? { ...ch, periodicTerms: { windowAffine: wa, windowAffineSpanYr: CHAIN.meta.periodicTermsSpanYr } } : ch;
}
const planetHandover = {};
let handoverMinKyr = Infinity;
for (const pl of PLANETS7) {
  const B = planetBodies[pl];
  const nP = B.zetaQ.length;
  const liP = (/** @type {number[]} */ arr, /** @type {number} */ tt) => {
    const x = (tt - t0Yr) / B.stepYr, i = Math.max(0, Math.min(nP - 2, Math.floor(x))), f = x - i;
    return arr[i] * (1 - f) + arr[i + 1] * f;
  };
  const A2 = CHAIN.j2000AnchorElements[pl];
  const s2h2 = Math.sin(A2.inclEclipticDeg / 2 * D2R);
  const Rz2 = [A2.e * Math.cos(A2.lonPeriEclipticDeg * D2R) - liP(B.zQ, 0),
               A2.e * Math.sin(A2.lonPeriEclipticDeg * D2R) - liP(B.zP, 0)];
  const Rq2 = [s2h2 * Math.cos(A2.ascNodeEclipticDeg * D2R) - liP(B.zetaQ, 0),
               s2h2 * Math.sin(A2.ascNodeEclipticDeg * D2R) - liP(B.zetaP, 0)];
  const bound = (/** @type {number} */ dir) => {
    for (let k = 2; k <= 9000; k += 2) {
      const t = dir * k * 1000;
      const el = phys.computePlanetElementsAtYear(2000 + t, skeleton[pl], skeleton);
      // e-vector distance (e and ϖ together)
      const zSx = liP(B.zQ, t) + Rz2[0], zSy = liP(B.zP, t) + Rz2[1];
      const dz = Math.hypot(el.e * Math.cos(el.lonPeriEclipticDeg * D2R) - zSx, el.e * Math.sin(el.lonPeriEclipticDeg * D2R) - zSy);
      // orbit-normal angle (i and Ω together), both in the ecliptic J2000 frame
      const qSx = liP(B.zetaQ, t) + Rq2[0], qSy = liP(B.zetaP, t) + Rq2[1];
      const iS = 2 * Math.asin(Math.min(1, Math.hypot(qSx, qSy))), OmS = Math.atan2(qSy, qSx);
      const iC = el.inclEclipticDeg * D2R, OmC = el.ascNodeEclipticDeg * D2R;
      const nS = [Math.sin(iS) * Math.sin(OmS), -Math.sin(iS) * Math.cos(OmS), Math.cos(iS)];
      const nC = [Math.sin(iC) * Math.sin(OmC), -Math.sin(iC) * Math.cos(OmC), Math.cos(iC)];
      const normalAngleDeg = Math.acos(Math.min(1, Math.max(-1, nS[0] * nC[0] + nS[1] * nC[1] + nS[2] * nC[2]))) * R2D;
      if (dz > 0.005 || normalAngleDeg > 0.25) return k;
    }
    return 9000;
  };
  const past = bound(-1), future = bound(+1);
  planetHandover[pl] = { pastKyr: past, futureKyr: future };
  handoverMinKyr = Math.min(handoverMinKyr, past, future);
  console.log(`${pl}: chain-vs-series stays display-class to −${past} / +${future} kyr`);
}
console.log(`chain-handover boundary (global min): ±${handoverMinKyr} kyr`);
if (handoverMinKyr < 10) { console.error('REFUSING: a planet chain departs the series inside ±10 kyr — era certification conflict'); process.exit(1); }

console.log(`α(t) era regression: max |Δε| 1600–2400 = ${maxEraAlphaDiff.toFixed(4)}″ · α(t)-vs-α₀ at ±1 Myr max ${maxMyrAlphaDiff.toExponential(2)}°`);
console.log(`deep-deep ±500 Myr ε band: [${ddMin.toFixed(2)}°, ${ddMax.toFixed(2)}°] · fork @−100 Ma: hybrid ${forkRows[1].epsHybridDeg.toFixed(2)}° vs K ${forkRows[1].epsKDeviceDeg.toFixed(2)}°`);
if (maxEraAlphaDiff > 0.01) { console.error('REFUSING: α(t) departs α₀ in-era beyond 0.01″ — the coupling must be a no-op in-era'); process.exit(1); }
if (ddMin < 10 || ddMax > 40) { console.error('REFUSING: deep-deep ε leaves the physical band [10°, 40°]'); process.exit(1); }

// D6: the λ̇ channel vs Chapront — the ONE cross-validation home for the
// sidereal-year drift. Chapront/Capitaine sidereal-year polynomial (days;
// via Capitaine et al. 2003, A&A 412, 567 lineage — same source as the
// chart reference): the channel-implied planetary drift must track its
// slope. Bound 0.5 s at ±12 kyr = 2× the measured agreement class
// (0.03–0.25 s); the channel carries NO mass loss (the dump's GM is
// constant), matching the polynomial's fit-era physics.
// t below is YEARS FROM J2000 (the series axis; calendar = 2000 + t)
const chapDriftS = (/** @type {number} */ t) => {
  const T = t / 100;
  const d = (1.139e-7 * T - 7.6e-11 * T * T - 1.69e-12 * T ** 3);
  return d * 86400;                              // drift vs J2000, seconds
};
const lamRelAtNode = (/** @type {number} */ t) => lamDotRel[Math.round((t - t0Yr) / LAMDOT_STEP_YR)];
const chanDriftS = (/** @type {number} */ t) =>
  31558149.7635 * (1 / lamRelAtNode(t) - 1);     // T ∝ 1/λ̇, IAU-anchored scale
const sidChk = [-12000, -8000, -4000, 4000, 8000, 12000].map((t) =>
  ({ t, chanS: chanDriftS(t), chapS: chapDriftS(t), diffS: chanDriftS(t) - chapDriftS(t) }));
const sidMaxDiff = Math.max(...sidChk.map((r) => Math.abs(r.diffS)));
console.log(`λ̇ channel vs Chapront (drift, s): −12k ${chanDriftS(-12000).toFixed(2)}/${chapDriftS(-12000).toFixed(2)} · +12k ${chanDriftS(12000).toFixed(2)}/${chapDriftS(12000).toFixed(2)} · max |Δ| ${sidMaxDiff.toFixed(3)} s`);
if (Math.abs(lamRelAtNode(0) - 1) > 1e-12) { console.error('REFUSING: λ̇ channel is not 1 at the J2000 node — anchor construction broken'); process.exit(1); }
if (sidMaxDiff > 0.5) { console.error('REFUSING: λ̇-channel sidereal-year drift departs the Chapront polynomial by >0.5 s inside ±12 kyr'); process.exit(1); }

// z-side refuse-gates (bounds = 2× the C-4a measured values: e-vs-chain
// 9.9e-6 rms / ϖ 0.0071° in 1600–2400; e-vs-La2004 2.85e-4 at −200 kyr)
if (eraES.rms > 5e-5) { console.error('REFUSING: series e departs the era-certified chain by >5e-5 rms in 1600–2400'); process.exit(1); }
if (eraPS.rms > 0.02) { console.error('REFUSING: series ϖ departs the era-certified chain by >0.02° rms in 1600–2400'); process.exit(1); }
if (e200.rms > 1e-3) { console.error('REFUSING: series e departs La2004 by >1e-3 rms over −200..0 kyr'); process.exit(1); }
if (eraA.rms > 0.25) { console.error('REFUSING: 1900–2100 ε rms exceeds 0.25″ — the series does not meet the C-1 era class'); process.exit(1); }
if (eraB.rms > 0.30) { console.error('REFUSING: 1600–2400 ε rms exceeds 0.30″'); process.exit(1); }
if (Math.abs(rateJ2000 - iauRate) > Math.abs(iauRate) * 0.01) { console.error(`REFUSING: dε/dt ${rateJ2000.toFixed(2)} departs the IAU reference by >1%`); process.exit(1); }
if (d200.rms > 0.05) { console.error('REFUSING: −200..0 kyr ε rms vs La2004 exceeds 0.05°'); process.exit(1); }

const artifact = {
  _description: 'Earth ζ = sin(i/2)·e^{iΩ} (zetaQ/zetaP) AND z = e·e^{iϖ} (zQ/zP) series (ecliptic-J2000), resampled at 500-yr cadence from the model\'s own ±10-Myr Wisdom–Holman run (1PN, DE440 masses, Horizons J2000 seed; the calibrated lunar quadrupole on the Sun–EMB interaction and Ceres/Vesta/Pallas as force-only bodies — meta.physics) — the ONE-SOURCE orbit-plane and eccentricity-vector histories for the Stage-C movement (deep-orbital-history.cjs zetaSeries/zSeries options; C-2 banked ζ, C-4a added z). D6 adds earth.lamDotRel — the mean-longitude-rate ratio to J2000 (planetary-only λ̇ drift; the run\'s GM is constant), the sidereal-year-of-date channel: T_sid(y) = massLossLaw(y)/lamDotRel(y). C1 mirrors the same recipe onto the seven planets (bodies.<planet>.lamDotRel, 2-kyr cadence): the ORBIT-tab period tier P_p(y) = P_win · massLossLaw(y)/lamDotRel_p(y), with the dump-vs-chain J2000 cross-gate banked in verdict.planetLamDot. No mode extraction: the C-1 verdict (plan 02) measured that no flat mode table serves both the certified era and deep time; the series itself does. The deep mode tables (nbody-deep-secular-modes.json) remain the TAIL beyond the ±10-Myr span. The verdict block carries the dump-derived cross-gates (z, siderealYear, planetLamDot, planetHandover, baselines); the hybrid walk\'s verdict on the series is the generator\'s second output, data/nbody-secular-walk.json (it runs on the model\'s embed). Times are years from J2000: t_i = t0Yr + i·stepYr.',
  meta: {
    dumpFile: path.relative(ROOT, DUMP),
    dumpSha256,
    integrator: D.integrator, dtDays: D.dt, gr: D.gr, spanYears: span,
    // the dump's own provenance block (lunar quadrupole + force-only asteroids)
    physics: D.physics ?? null,
    rawSampleDays: D.sampleDays,
    // the dump's sampling form: running means over each raw interval (mean=1)
    sampling: D.sampling ?? null,
    cadenceYr: STEP_YR, samples: n, roundedDecimals: 9,
    // the node grid: origin on a multiple of gridAnchorYr inside the raw span (see the resample block)
    gridAnchorYr: GRID_ANCHOR_YR, rawSpanYr: [Number(rT0.toFixed(3)), Number(tR[NR - 1].toFixed(3))], lastNodeYr: tEdgeNodeYr,
    antiAliasBoxcarYr: SMOOTH_YR,
    // plan 21: the z filter is the centre value of a local quadratic (Savitzky–Golay order 2 over the 1-kyr window) fitted in the window's co-rotating frame — exact for e and ϖ quadratic in t, the secular motion inside a window — blended into the Cartesian boxcar mean as the window's turn grows past derotateBlendRad; ζ is the plain Cartesian boxcar
    zSmoothing: { kind: 'de-rotated local quadratic (Savitzky–Golay order 2)', derotateBlendRad: DEROTATE_BLEND_RAD, meanDerotationWeight: Number(zSm.meanDerotationWeight.toFixed(4)) },
    resampleMaxDeparture: Number(maxResample.toExponential(2)),
    resampleMaxDepartureZ: Number(maxResampleZ.toExponential(2)),
    removedShortPeriodMax: Number(maxRemoved.toExponential(2)),
    removedShortPeriodMaxZ: Number(maxRemovedZ.toExponential(2)),
    cadenceSweepNote: '500 yr keeps the hybrid at 0.16″/0.18″ rms vs IAU-2006 (raw: 0.13″/0.10″); 1000 yr degrades 1600–2400 to 0.64″ — the measured C-2 sweep',
  },
  t0Yr,
  bodies: {
    earth: { stepYr: STEP_YR, zetaQ: q, zetaP: p, zQ: zq, zP: zp, zAnchorJ2000, lamDotRel, lamDotStepYr: LAMDOT_STEP_YR, lamDotWindowYr: LAMDOT_WINDOW_YR, lamDotEstimator: 'least-squares quadratic slope of the unwrapped L' },
    ...planetBodies,
  },
  // the dump-derived verdict blocks — pure in the bodies and the era chain, as computed; the hybrid WALK's rows
  // (which run on the model's embed) are the second output, data/nbody-secular-walk.json
  verdict: {
    z: {
      eVsLa2004Rms200Kyr: e200.rms, eVsLa2004Rms1000Kyr: e1000.rms, eVsLa2004Max1000Kyr: e1000.max,
      eVsEraChainRms16002400: eraES.rms, eVsEraChainMax16002400: eraES.max,
      periVsEraChainRmsDeg16002400: eraPS.rms, periVsEraChainMaxDeg16002400: eraPS.max,
      note: 'the C-4a z-side hand-off: the series vs the era-certified chain evaluator in 1600–2400 (the chain is the era element authority, JPL-validated), and vs La2004 (theory label) at depth',
    },
    siderealYear: {
      lamDotJ2000DegPerYr: lamDot0,
      rows: sidChk.map((r) => ({ tYr: r.t, channelDriftS: Number(r.chanS.toFixed(4)), chaprontDriftS: Number(r.chapS.toFixed(4)) })),
      maxAbsDiffS: Number(sidMaxDiff.toFixed(4)),
      note: 'D6: the banked λ̇ channel (lamDotRel) vs the Chapront/Capitaine sidereal-year polynomial — planetary-only drift (the dump\'s GM is constant); consumers multiply their own mass-loss law by 1/lamDotRel. THE one cross-validation home for the sidereal-year drift. Estimator since 2026-09: the least-squares quadratic slope of the unwrapped L over ±5 kyr per node (the former 2-kyr boxcar of per-step rates left 0.1–0.3 s of node noise against DE441 — the scene-sampled gate and tools/explore/sun-inertial-vs-de441.mjs are the referees).',
    },
    planetLamDot: {
      rows: planetLamDotRows,
      greatInequalityYr: Number(greatInequalityYr.toFixed(2)),
      uranusNeptuneBeatYr: Number(uranusNeptuneBeatYr.toFixed(2)),
      note: 'C1 (plan 02 §11): per-planet λ̇ channels — the D6 recipe mirrored (2-kyr boxcar, ratio ≡ 1 at the J2000 node; the dump\'s GM is constant, so the Driver-2 mass-loss tier lives with the consumer: P_p(y) = P_win · massLossLaw(y)/lamDotRel_p(y)). vsChainWinNPpm is a banked MEASUREMENT of the two routes\' decomposition split in the SAME 1800–2100 window (dump unwrapped-longitude mean vs the chain\'s fitted winN): a short-window fit absorbs the local phase slope of a long inequality into its mean-motion term — Ju 2.8 / Sa 37 ppm (GI, ~1/3 cycle in window), Ne −497 ppm (U–N near-2:1, 7% of a cycle; the dump\'s mean matches the JPL 164.79-yr period, so lamDotJ2000DegPerYr is the period-row anchor). Breakage is guarded by the wrap-sanity gate, not by this split. The beat entries are predictions from the J2000 rates; the C2 instrument measures the oscillations themselves.',
    },
    planetHandover: {
      rows: planetHandover,
      globalMinKyr: handoverMinKyr,
      thresholds: { eAbs: 0.005, inclAbsDeg: 0.25 },
      note: 'D5: per-planet |t| where the SKELETON era chain departs the banked series beyond the display-invisible class — beyond it, deep-time element readers switch to the series (the owner-found ring blowup: chain Mercury e 0.62 / i 31° at +1.35 Myr vs series-sane values)',
    },
    baselines: {
      eraTier8: { eraRms19002100Arcsec: 0.311, deep200KyrRmsDeg: 0.1505 },
      deepTier16: { eraRms19002100Arcsec: 4.948, deep200KyrRmsDeg: 0.0694 },
      note: 'the C-1 measured baselines the series beats on both home turfs (plan 02 C-1 verdict)',
    },
  },
  // The series' own inputs: the dump, the resample, the modes' tail and the chain evaluator the D5 handover
  // boundaries run on (plan 07, measured: they were not inputs, so the evaluator's affine bound would have moved the
  // banked boundaries — Jupiter 138/86 → 1344/854 kyr — unseen). The model's embed is NOT among them (plan 70): the
  // series' content moves with the dump only, so a GIA or ΔT change no longer re-runs its declarers (REBOUND first).
  inputs: buildInputsBlock('node tools/verify/secular-series.js --write', [
    'tools/explore/nbody-long-window-test.mjs',
    'tools/verify/secular-series.js',
    'packages/physics/src/earth/deep-orbital-history.cjs',
    'data/nbody-deep-secular-modes.json',
    'packages/physics/src/planets/keplerian-chain.cjs',
    'data/nbody-secular-frequencies.json',
  ]),
};
// THE HYBRID WALK's verdict on the series — the generator's SECOND output (plan 70). Its rows run on createModel():
// the torque period of date, the solar share and the GIA channel's J₂ ratio of date — so they move at the ulp
// whenever the embed's fit coefficients move (measured 2026-12-15, plan 69 C: the ΔT re-close at 1e-7 and the
// ice-response fit at 1e-7 moved them below their print precision, the content hash moved, and every declarer of
// the series — the 2.2-h REBOUND cross-check first — re-staled on nothing physical). Beside the series they
// re-stale their one reader, the obliquity hybrid (6 s). R4 (measured): the walk runs on the deep-time
// evaluators — the composed lunisolar rate and the unit H(t) — and the fork rows on tools/lib/deep-time.js;
// they were not inputs once, and the banked rows had gone stale unseen (deep200KyrRmsDeg 0.0051 → 0.0048, the
// −100 Ma fork rows moved by ~1° of ε) until an unrelated input change forced a regeneration.
const walk = {
  _description: 'The hybrid obliquity walk\'s verdict ON the Earth ζ/z series of data/nbody-secular-series.json (the series generator\'s second output — the walk runs on the model\'s embed, so its rows live beside the series, which moves with the dump only): the C-1 era class (ε vs IAU-2006 rms 1900–2100 and 1600–2400, dε/dt at J2000 against the IAU reference), the deep class (ε vs La2004 rms over −200 and −1000 kyr), the span-edge seam, and the α(t) rendering of falsification leg 1 (alphaHt: the in-era no-op bound, the Myr-class bound, the ±500 Myr band and the fork rows). Rows at ten significant digits (seven orders below any gate class, three above the jitter). The obliquity hybrid gates on rateJ2000ArcsecPerCy. Regenerate: node tools/verify/secular-series.js --write',
  ...recordedWalkRows({
    eraRms19002100Arcsec: eraA.rms, eraMax19002100Arcsec: eraA.max,
    eraRms16002400Arcsec: eraB.rms,
    rateJ2000ArcsecPerCy: rateJ2000, iauRateArcsecPerCy: iauRate,
    deep200KyrRmsDeg: d200.rms, deep1000KyrRmsDeg: d1000.rms, deep1000KyrMaxDeg: d1000.max,
    spanEdgeSeamInclDeg: seamDeg,
    alphaHt: {
      eraMaxAbsDiffArcsec: maxEraAlphaDiff,
      myrMaxAbsDiffDeg: maxMyrAlphaDiff,
      deepDeepBandDeg: [ddMin, ddMax],
      forkRows,
      note: 'D1-revised: α(t) = ψ̇(t)/cos ε₀ (the model\'s own composed precession). In-era it is a numerical no-op (gate ≤0.01″); the forkRows are the RENDERED falsification leg 1 — the hybrid beat vs the retired spin-only curve at deep time',
    },
  }),
  baselines: artifact.verdict.baselines,
  inputs: buildInputsBlock('node tools/verify/secular-series.js --write', [
    'tools/explore/nbody-long-window-test.mjs',
    'tools/verify/secular-series.js',
    'packages/physics/src/earth/deep-orbital-history.cjs',
    'packages/physics/src/deltat/deep-time.cjs',
    'packages/physics/src/earth/precession-composed.cjs',
    'packages/physics/src/earth/laplace-plane.cjs',
    'tools/lib/deep-time.js',
    'data/nbody-deep-secular-modes.json',
    // the model's slices MINUS the eclipse tier and the cardinal instants (plan 72 piece B, measured by the twins'
    // instrument and the 2026-12-21 cascade: a token edit in cardinal-instants.js alone re-ran this generator for
    // bit-identical content). The walk reads the hybrid obliquity, the composed precession period, the solar share
    // and the GIA channel's J₂ ratio of date through the surface's pass-through wrappers (surface.js stays declared);
    // the eclipse tier and the cardinal solve are not on that path — model.js's order assembles them after it.
    // The plain run is the referee: the narrowed set must reproduce the recorded walk bit-exactly.
    ...modelSourceFilesExcluding(['sun-and-eclipses.js', 'cardinal-instants.js']),
    'packages/physics/src/constants/generated.js',
    'packages/physics/src/constants/coefficients.js',
    'public/input/climate-formula-coefficients.json',
    // the GIA channel the walk's J₂ ratio of date rides (plan 70's review: it was not declared, so a channel-only edit
    // would have left the walk stale unseen — the plan-70 cascade hid it because the embed moved too)
    'packages/physics/src/climate/gia-channel.cjs',
    'packages/physics/src/climate/ice-response.cjs',
    'packages/physics/src/climate/ice-threshold-model.cjs',
    'packages/physics/src/climate/committed-melt.cjs',
    'packages/physics/src/earth/day-length-law.cjs',
    'packages/physics/src/climate/ice-load-artifact.cjs',
    'packages/physics/src/climate/forecast-artifact.cjs',
    'public/input/gia-load-physics.json',
    'packages/physics/src/planets/keplerian-chain.cjs',
    'data/nbody-secular-frequencies.json',
  ]),
};
fs.writeFileSync(OUT, JSON.stringify(artifact));
fs.writeFileSync(OUT_WALK, JSON.stringify(walk, null, 1) + '\n');
console.log(`✓ wrote ${path.relative(ROOT, OUT_WALK)} (the hybrid walk's verdict beside the series)`);
console.log(`✓ wrote ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB)`);
}
