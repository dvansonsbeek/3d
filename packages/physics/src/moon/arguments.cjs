/**
 * Framework-native lunar fundamental arguments — THE shared implementation
 * (Phase 8.2-5). The measured argument-decomposition recipe of doc 66 §1:
 * {Lp, D, M, Mp, F} in degrees, of-date, Meeus Ch. 47 convention.
 *
 * Extracted VERBATIM from src/script.js (_FW_MOON, the two bounded Lp
 * carriers, _fwMoonArgsDeep, _fwMoonArgs, and the pure-Meeus reference
 * polynomials), which tools/lib/scene-graph.js mirrored. The Sun's mean
 * longitude and perihelion of date are INJECTED from the ONE certified Sun
 * (sunMeanLonDegAtJdTT / sunPerihelionLonDegAtJdTT). Mirror gaps closed at
 * extraction:
 *
 *  - S3: the year coordinate. The browser used the full Julian/Gregorian
 *    calendar conversion; the tools mirror used a linear approximation. The
 *    calendar conversion is EMBEDDED here as a private helper, so both
 *    engines evaluate the same coordinate.
 *  - S9: ϖ/Ω composition order in the deep branch (wrapper-composed vs
 *    use-site subtraction) — one form now, the browser's.
 *  - S10: the frame decomposition is WDOT = ϖ̇_ICRF + p, NDOT = Ω̇_ICRF + p
 *    with p the IAU general precession.
 *
 * Construction (docs/66 §1, abridged): linear rates are observational J2000
 * anchors; perigee/node ride the PHASE-AWARE e_E channel integral on the
 * PHYSICAL sensitivities (s_ϖ 2.479 / s_Ω 0.867 — derived from the
 * Meeus-effective 2.407 / 1.018 by removing the frame's T²;
 * moon/ecc-sensitivities.cjs, the ONE home) plus the model's own precession
 * of date, pFix, the ONE frame term every of-date longitude carries (plan 23
 * — so M′ and F are frame-free at every epoch); Lp's planetary T² remainder rides
 * the bounded e_E² carrier + the obliquity-line carrier (K_PL derived
 * lazily from the closed v4 budget — zero new constants); D and M are
 * identity-composed (D ≡ Lp − L_sun, M ≡ L_sun − ϖ_sun) on the injected
 * Sun. Deep time: the SAME factored-law chains that phase the scene layers
 * supply the skeleton (always-chains, Stage B); snapshot keeps the certified
 * polynomial skeleton, clamped at |T| ≤ 100 cy (unclamped, the fitted T⁴
 * tail reverses the lunar mean motion at year ≈ 1.99e6).
 */

'use strict';

// Astronomical JD → decimal year (Meeus Ch. 7 inverse, the 1582-10-15
// reform). ONE home — time/calendar.cjs; re-exported here for the readers
// that import it from the arguments module.
const { jdToDecimalYear } = require('../time/calendar.cjs');
// The Meeus Ch. 47 argument rates — ONE home (plan 23; the sensitivities' derivation reads the same set).
const { MEEUS_ARGUMENT_RATES_DEG_PER_CY } = require('./ecc-sensitivities.cjs');
// THE NAVIGABLE DOMAIN — ONE home: the carriers' coarse tiers' cap in both directions.
const { NAVIGABLE_PAST_YEARS, NAVIGABLE_FUTURE_YEARS } = require('../time/navigable-domain.cjs');

/**
 * @typedef {{Lp: number, D: number, M: number, Mp: number, F: number}} MoonArgsDeg
 */

/** The secular-completion taper half-width, Julian years: the cos² envelope
 *  inside which the chain's Meeus-measured rate anchors and the Lp secular
 *  completion act (full at the anchor, zero beyond). A recorded window of the
 *  completion, not a law — the anchors were measured with it. */
const SECULAR_COMPLETION_TAPER_YEARS = 27943.083333333332;

/**
 * @param {{
 *   constants: {
 *     j2000JD: number,
 *     julianCenturyDays: number,
 *     eccentricityJ2000: number,
 *     eccentricityDotJ2000: number,
 *     eccentricityDotDotJ2000: number,
 *     elpEarthFigureJ2ArcsecPerCy2: number,
 *     elpGeneralPrecessionPA_T2ArcsecPerCy2: number,
 *     eccE0: number,
 *     moonEccSensitivities: ReturnType<typeof import('./ecc-sensitivities.cjs').deriveMoonEccSensitivities>,
 *   },
 *   fns: {
 *     eccAt: (tYr: number) => number,
 *     channelIntegral: (T: number, s: number) => number,
 *     computeObliquityEarth: (year: number) => number,
 *     sunMeanLonDegAtJdTT: (jdTT: number) => number,
 *     sunPerihelionLonDegAtJdTT: (jdTT: number) => number,
 *     jdToSIyear: (jd: number) => number,
 *     tropicalOrbitsBetween: (yearA: number, yearB: number) => (number | null),
 *     apsidalOfDateCyclesBetween: (yearA: number, yearB: number) => (number | null),
 *     nodalOfDateCyclesBetween: (yearA: number, yearB: number) => (number | null),
 *     pDynDegPerYearAt?: (year: number) => number,
 *     pKinDegPerYearAt?: (year: number) => number,
 *   },
 *   checkpoints?: { carriers?: Record<string, { fwd: number[], bwd: number[] }> } | null,
 * }} deps — fns are the ENGINE'S OWN chain wrappers (each engine's toggle
 *   semantics ride along); eccAt/channelIntegral are the shared moon ecc
 *   channel; constants are J2000-frozen injections. The OPTIONAL precession
 *   pair powers the (d′) of-date rate completion: pDyn = the DYNAMICAL
 *   axial precession (day-form beat of the engine's sidereal/solar year
 *   evaluators — the tweakpane identity, real at J2000, epoch-valid);
 *   pKin = the KINEMATIC pair's beat (the mean the chains embed). Absent ⇒
 *   the completion is disabled (pre-(d′) behaviour).
 *   The Sun of the arguments is the engine's ONE certified Sun —
 *   sunMeanLonDegAtJdTT (the mean longitude that integrates the one-family
 *   tropical year, unwrapped) and sunPerihelionLonDegAtJdTT (the mean
 *   perihelion of date, wrapped — the arguments wrap M, and the rate anchors
 *   difference it over ±25 days wrapped to ±180°).
 */
function createMoonArguments({ constants, fns, checkpoints = null }) {
  const {
    j2000JD, julianCenturyDays,
    eccentricityJ2000, eccentricityDotJ2000, eccentricityDotDotJ2000,
    elpEarthFigureJ2ArcsecPerCy2, elpGeneralPrecessionPA_T2ArcsecPerCy2,
    eccE0, moonEccSensitivities,
  } = constants;
  if (!moonEccSensitivities) throw new Error('moon/arguments: constants.moonEccSensitivities is required (the deep-time chain\'s derived pair — plan 23)');
  const {
    eccAt, channelIntegral, computeObliquityEarth, jdToSIyear,
    sunMeanLonDegAtJdTT, sunPerihelionLonDegAtJdTT,
    tropicalOrbitsBetween, apsidalOfDateCyclesBetween, nodalOfDateCyclesBetween,
    pDynDegPerYearAt, pKinDegPerYearAt,
  } = fns;

  // ── The _FW_MOON bundle: Meeus Ch. 47 J2000 anchors + derived checks ─────
  const bundle = (() => {
    const LP0 = 218.3164477, D0 = 297.8501921, M0 = 357.5291092,
          MP0 = 134.9633964, F0 = 93.2720950;
    const { Lp: LPR, D: DR, M: MR, Mp: MPR, F: FR } = MEEUS_ARGUMENT_RATES_DEG_PER_CY;   // ONE home (plan 23)
    const WDOT = LPR - MPR;   // perigee ϖ̇ of-date (+4069.0137) = ϖ̇_ICRF + p
    const NDOT = LPR - FR;    // node   Ω̇ of-date (−1934.1363) = Ω̇_ICRF + p
    // e_E channel Taylor CHECKS (documented J2000 reference values — the live
    // path is the phase-aware channelIntegral; T2_*/T3_* are NOT consumed):
    const E0 = eccentricityJ2000, EDOT0 = eccentricityDotJ2000;
    const KAPPA = 3 * E0 * EDOT0 / (1 - E0 * E0);
    // The sensitivities (plan 23; moon/ecc-sensitivities.cjs, the ONE home). The
    // Meeus-EFFECTIVE pair S_W/S_N reproduces Meeus's of-date T² exactly — the
    // documented check below. The live channel runs the PHYSICAL pair
    // S_W_PHYS/S_N_PHYS (the frame's T² removed; the three-body lab's pure-gravity
    // values) on the ICRF rates W_ICRF/N_ICRF, and the frame rides separately:
    // the Meeus polynomial p₀·T + T2F·T² in the snapshot branch (so its T² is
    // Meeus-exact as before), the model's own precession of date (pFix) in the
    // deep branch — ONE frame term on L′, ϖ and Ω alike.
    const SENS = moonEccSensitivities;
    const S_W = SENS.perigeeEffective, S_N = SENS.nodeEffective;
    const S_W_PHYS = SENS.perigeePhysical, S_N_PHYS = SENS.nodePhysical;
    const W_ICRF = SENS.perigeeRateIcrfDegPerCy, N_ICRF = SENS.nodeRateIcrfDegPerCy;
    const P0 = SENS.generalPrecessionDegPerCy, T2F = SENS.frameT2DegPerCy2;
    const T2_W = S_W * WDOT * KAPPA / 2;   // −0.010318 °/cy² (Meeus ϖ −0.010320)
    const T2_N = S_N * NDOT * KAPPA / 2;   // +0.0020752 °/cy² (Meeus Ω +0.0020753)
    const EDDOT0 = eccentricityDotDotJ2000;
    const KAPPA_DOT = 3 * (EDOT0 * EDOT0 + E0 * EDDOT0) / (1 - E0 * E0)
                    + 6 * E0 * E0 * EDOT0 * EDOT0 / Math.pow(1 - E0 * E0, 2);
    const T3_W = WDOT * (S_W * S_W * KAPPA * KAPPA + S_W * KAPPA_DOT) / 6;
    const T3_N = NDOT * (S_N * S_N * KAPPA * KAPPA + S_N * KAPPA_DOT) / 6;
    // Lp carrier T²: framework tidal n̈/2 (LLR) + planetary secular remainder
    const T2_LP_TIDAL = (-25.86 / 3600) / 2;
    const T2_LP_PLANETARY = -0.0015786 - T2_LP_TIDAL;   // +7.247″/cy²
    const T2_LP = T2_LP_TIDAL + T2_LP_PLANETARY;
    return { LP0, D0, M0, MP0, F0, LPR, DR, MR, WDOT, NDOT, T2_W, T2_N, T3_W, T3_N, T2_LP, T2_LP_TIDAL, S_W, S_N, S_W_PHYS, S_N_PHYS, W_ICRF, N_ICRF, P0, T2F };
  })();

  // ── Bounded Lp carriers (K_PL / C_OBL derived lazily — zero new constants)
  /** @type {number | null} */
  let kPl = null;
  /** @returns {number} */
  function kPlValue() {
    if (kPl === null) {
      const de2dT = Math.pow(eccAt(50), 2) - Math.pow(eccAt(-50), 2);  // Δ(e²) per cy at J2000
      const t2Obl = (elpEarthFigureJ2ArcsecPerCy2 + elpGeneralPrecessionPA_T2ArcsecPerCy2) / 3600;
      kPl = 2 * (bundle.T2_LP - bundle.T2_LP_TIDAL - t2Obl) / de2dT;
    }
    return kPl;
  }
  // ── Deep-time carrier tables ────────────────────────────────────────────────
  // Every carrier is ∫₀ᵀ f dt on ONE cumulative table per direction: fine
  // cells of CARRIER_FINE_CY (100 yr) to ±CARRIER_FINE_RANGE_CY (250 kyr),
  // grown in CARRIER_FINE_CHUNK cells (10 kyr — an in-window call never
  // samples deeper than it must), then CARRIER_CELL_CY cells (1 kyr) grown in
  // CARRIER_CHUNK (the former deep tier, unchanged); per-cell 3-point Simpson
  // and a 3-point Simpson over the partial last cell. Continuous in value AND
  // in rate: the per-cell error is fixed by the cell, so nothing jumps when T
  // grows. (Plan 23 follow-up, measured on the Node Regression panel: the
  // in-era form was one Simpson from J2000 to T whose node count stepped every
  // 2 kyr (obliquity) / 8 kyr (planetary), so the accumulated error jumped
  // there — 0.3–6″ on the obliquity carrier at 20–250 kyr, 10–15″ on the
  // planetary one at ±6/22 kyr — invisible on L′'s rate, a notch of 0.5 d on
  // the node period once the remainder rode Ω. The earlier form that
  // re-integrated the whole span on every call cost the deep-time playback
  // 190 ms a frame — the owner's measurement behind the tables.)
  const CARRIER_FINE_CY = 1, CARRIER_FINE_RANGE_CY = 2500, CARRIER_FINE_CHUNK = 100;
  // PLAN 25 — the coarse tier in SEGMENTS of CARRIER_SEGMENT_CELLS cells (250 kyr, the lunar
  // bank's checkpoint spacing): within a segment the cells sum from zero (S_k[j]), the segment
  // prefixes P[k+1] = P[k] + S_k[last] are kept apart, and a value is the two-term sum
  // P[k] + S_k[j] — so the bank's stored P[k] and a self-computed one are the same doubles in
  // the same order (a seat, never a value; the purity gate's lunar rows). The former single
  // running sum differed from this association at the rounding level beyond ±250 kyr only.
  // The carriers' coarse tiers reach THE NAVIGABLE DOMAIN (time/navigable-domain.cjs, ONE home), in centuries.
  const CARRIER_CELL_CY = 10, CARRIER_SEGMENT_CELLS = 250, CARRIER_LIMIT_CY = Math.max(NAVIGABLE_PAST_YEARS, NAVIGABLE_FUTURE_YEARS) / 100;
  /** @typedef {{ fine: number[], P: number[] | null, segs: Map<number, number[]>, banked: number }} CarrierSide */
  /** @type {Map<string, { fwd: (limitCy: number) => number[], bwd: (limitCy: number) => number[], status: () => { fwd: {banked: number, edge: number, bankEdge: number | null}, bwd: {banked: number, edge: number, bankEdge: number | null} } }>} */
  const carrierRecorders = new Map();
  /** @param {(t: number) => number} f the SCALED integrand per century
   *  @param {string} [name] the bank key (plan 25); an unnamed carrier never seats and never records
   *  @returns {(T: number) => number} ∫₀ᵀ f dt, T in Julian centuries (signed) */
  function makeDeepCarrier(f, name) {
    /** @type {{ fwd: CarrierSide | null, bwd: CarrierSide | null }} */
    const sides = { fwd: null, bwd: null };
    const NF = CARRIER_FINE_RANGE_CY / CARRIER_FINE_CY;
    /** The signed cell integral from t0 (nearer J2000) to t1. @param {number} t0 @param {number} t1 */
    const cell = (t0, t1) => (f(t0) + 4 * f((t0 + t1) / 2) + f(t1)) * ((t1 - t0) / 6);
    /** @param {{fine: number[]}} s @param {number} dir @param {number} upTo grow the fine table to this many cells */
    const growFine = (s, dir, upTo) => {
      for (let i = s.fine.length; i <= upTo; i++) s.fine.push(s.fine[i - 1] + cell(dir * (i - 1) * CARRIER_FINE_CY, dir * i * CARRIER_FINE_CY));
    };
    /** @param {1|-1} dir @returns {CarrierSide} */
    const sideOf = (dir) => {
      let s = dir === 1 ? sides.fwd : sides.bwd;
      if (!s) { s = { fine: [0], P: null, segs: new Map(), banked: 0 }; if (dir === 1) sides.fwd = s; else sides.bwd = s; }
      return s;
    };
    /** The coarse prefixes' seat: P[0] = the fine tier's edge value; the bank's array when its P[0]
     *  agrees with ours to a RELATIVE 1e-7 (another configuration is refused; a bit-exact check
     *  refused every seat in the browser, whose V8 differs from Node's at the last bit — doc 111
     *  §1.29 — and the carriers then walked the whole span), else computed.
     *  @param {CarrierSide} s @param {1|-1} dir */
    const coarseInit = (s, dir) => {
      if (s.P) return;
      growFine(s, dir, NF);
      s.P = [s.fine[NF]];
      const bankedCarrier = name && checkpoints && checkpoints.carriers ? checkpoints.carriers[name] : undefined;
      const arr = bankedCarrier ? bankedCarrier[dir === 1 ? 'fwd' : 'bwd'] : undefined;
      // (relative 1e-7: the obliquity carrier's edge differs between Chromium and Node by 2.4e-9 — its
      // integrand is a difference of nearly equal obliquities; a counterfactual's class is ≥ 1e-6)
      if (Array.isArray(arr) && arr.length > 1 && Math.abs(arr[0] - s.P[0]) <= 1e-7 * Math.max(1, Math.abs(s.P[0]))) { s.P = arr.slice(); s.banked = arr.length; }
    };
    /** Segment k's within-segment prefix sums (built once). @param {CarrierSide} s @param {1|-1} dir @param {number} k */
    const segment = (s, dir, k) => {
      let S = s.segs.get(k);
      if (S) return S;
      S = [0];
      const base = CARRIER_FINE_RANGE_CY + k * CARRIER_SEGMENT_CELLS * CARRIER_CELL_CY;
      for (let j = 1; j <= CARRIER_SEGMENT_CELLS; j++) {
        const t0 = dir * (base + (j - 1) * CARRIER_CELL_CY);
        S.push(S[j - 1] + cell(t0, t0 + dir * CARRIER_CELL_CY));
      }
      s.segs.set(k, S);
      return S;
    };
    /** Make P[0..k] exist (segments before k summed from their own zero and chained, unless banked).
     *  @param {CarrierSide} s @param {1|-1} dir @param {number} k */
    const prefixesTo = (s, dir, k) => {
      const P = /** @type {number[]} */ (s.P);
      for (let m = P.length - 1; m < k; m++) P.push(P[m] + segment(s, dir, m)[CARRIER_SEGMENT_CELLS]);
    };
    if (name) {
      const bankSide = (/** @type {1|-1} */ dir) => { const bc = checkpoints && checkpoints.carriers ? checkpoints.carriers[name] : undefined; const arr = bc ? bc[dir === 1 ? 'fwd' : 'bwd'] : undefined; return Array.isArray(arr) ? arr[0] : null; };
      // K = the whole segments whose END lies within the limit OF J2000 (not of the fine edge) — the
      // one rule of the three banked tables (chain-cycles/index.cjs recordSegmentPrefixes).
      const segmentsInside = (/** @type {number} */ limitCy) => Math.max(0, Math.floor((Math.min(limitCy, CARRIER_LIMIT_CY) - CARRIER_FINE_RANGE_CY) / (CARRIER_SEGMENT_CELLS * CARRIER_CELL_CY)));
      carrierRecorders.set(name, {
        fwd: (limitCy) => { const s = sideOf(1); coarseInit(s, 1); const K = segmentsInside(limitCy); prefixesTo(s, 1, K); return /** @type {number[]} */ (s.P).slice(0, K + 1); },
        bwd: (limitCy) => { const s = sideOf(-1); coarseInit(s, -1); const K = segmentsInside(limitCy); prefixesTo(s, -1, K); return /** @type {number[]} */ (s.P).slice(0, K + 1); },
        status: () => { const f = sideOf(1), b = sideOf(-1); coarseInit(f, 1); coarseInit(b, -1); return { fwd: { banked: f.banked, edge: /** @type {number[]} */ (f.P)[0], bankEdge: bankSide(1) }, bwd: { banked: b.banked, edge: /** @type {number[]} */ (b.P)[0], bankEdge: bankSide(-1) } }; },
      });
    }
    return (T) => {
      if (T === 0) return 0;
      const dir = T > 0 ? 1 : -1, a = Math.abs(T);
      const s = sideOf(dir);
      if (a <= CARRIER_FINE_RANGE_CY) {
        const k = Math.floor(a / CARRIER_FINE_CY);
        if (s.fine.length < k + 2) growFine(s, dir, Math.min(NF, Math.ceil((k + 1) / CARRIER_FINE_CHUNK) * CARRIER_FINE_CHUNK));
        return s.fine[k] + cell(dir * k * CARRIER_FINE_CY, T);
      }
      coarseInit(s, dir);
      const dist = a - CARRIER_FINE_RANGE_CY;
      const i = Math.floor(dist / CARRIER_CELL_CY);
      const k = Math.floor(i / CARRIER_SEGMENT_CELLS), j = i - k * CARRIER_SEGMENT_CELLS;
      if (/** @type {number[]} */ (s.P).length <= k) prefixesTo(s, dir, k);
      const cellStart = /** @type {number[]} */ (s.P)[k] + segment(s, dir, k)[j];
      return cellStart + cell(dir * (CARRIER_FINE_RANGE_CY + i * CARRIER_CELL_CY), T);
    };
  }
  /** THE GENERATOR'S HOOK (plan 25): every named carrier's coarse segment prefixes in both
   *  directions, computed by the recursion above — the arrays the lunar bank stores.
   *  @param {number | {past: number, future: number}} limitCy @returns {Record<string, { fwd: number[], bwd: number[] }>} */
  function recordCarrierPrefixes(limitCy) {
    // the limit per direction (a number means both): the bank is ASYMMETRIC like the domain it covers
    const lim = typeof limitCy === 'number' ? { past: limitCy, future: limitCy } : limitCy;
    /** @type {Record<string, { fwd: number[], bwd: number[] }>} */
    const out = {};
    for (const [n, r] of carrierRecorders) out[n] = { fwd: r.fwd(lim.future), bwd: r.bwd(lim.past) };
    return out;
  }
  /** THE SEAT DIAGNOSTIC (plan 25): per named carrier and direction, whether the bank seated and the two
   *  edge values compared (the fine tier's, the bank's). Forces each carrier's fine tier and coarse init.
   *  @returns {Record<string, { fwd: {banked: number, edge: number, bankEdge: number | null}, bwd: {banked: number, edge: number, bankEdge: number | null} }>} */
  function carrierSeatStatus() {
    /** @type {Record<string, any>} */
    const out = {};
    for (const [n, r] of carrierRecorders) out[n] = r.status();
    return out;
  }

  /** The planetary carrier's SCALED integrand, k_PL · (e² − e0²), per century
   *  (e0 the channel's anchor CONST — not eccAt(0), which under integrated
   *  phase carries the R3 drift correction, the 8.2-2 convention). @param {number} t */
  const planetaryIntegrand = (t) => { const e = eccAt(t * 100); return kPlValue() * (e * e - eccE0 * eccE0); };
  const planetaryCarrier = makeDeepCarrier(planetaryIntegrand, 'planetary');

  /** @type {{eps0: number, C: number} | null} */
  let obl = null;
  /** The obliquity carrier's normalization, once. @returns {{eps0: number, C: number}} */
  function oblInit() {
    if (obl === null) {
      // (d′): when the of-date rate completion is live, its ∫(p_dyn − p_kin)
      // carries the model-native share of the precession ACCELERATION
      // (ṗΔ_eff/2 per T²); the carrier's normalization is reduced by exactly
      // that share so the TOTAL Lp T² stays the certified, DE441-validated
      // budget (J2 + Lieske ṗ_A/2) — the model-vs-Lieske ṗ difference lives
      // here as one visible derived term, never hidden.
      const T2_OBL = (elpEarthFigureJ2ArcsecPerCy2 + elpGeneralPrecessionPA_T2ArcsecPerCy2) / 3600
        - rateCompInit().pdSlopeDegPerCy2 / 2;
      const eps0 = computeObliquityEarth(2000);
      const epsDot = computeObliquityEarth(2050) - computeObliquityEarth(1950);
      obl = { eps0, C: 2 * T2_OBL / epsDot };
    }
    return obl;
  }
  /** The obliquity carrier's SCALED integrand, C · (ε − ε0), per century. @param {number} t */
  const obliquityIntegrand = (t) => { const O = oblInit(); return O.C * (computeObliquityEarth(2000 + t * 100) - O.eps0); };
  const obliquityCarrier = makeDeepCarrier(obliquityIntegrand, 'obliquity');

  /** The frame share's REMAINDER for ϖ and Ω (plan 23). The physical exponents gave
   *  up the frame's T² the Meeus-effective pair carried (T2F, Lieske's); pFix
   *  supplies the model's own in-window acceleration (ṗΔ_eff/2, self-measured);
   *  the difference rides the obliquity carrier's integrand, exactly as L′'s
   *  figure+frame part does — so every of-date longitude's T² stays Meeus-exact
   *  and ONE frame term (pFix + this remainder) rides L′, ϖ and Ω alike. Bounded
   *  (the obliquity cycle), ~0.1° at most. Without the (d′) pair (pdSlope 0) the
   *  whole Lieske share rides here and pFix is 0 — the same frame, one carrier.
   *  @param {number} T @returns {number} */
  function frameRemainder(T) {
    if (T === 0) return 0;
    const pdHalf = rateCompInit().pdSlopeDegPerCy2 / 2;
    const t2Obl = (elpEarthFigureJ2ArcsecPerCy2 + elpGeneralPrecessionPA_T2ArcsecPerCy2) / 3600 - pdHalf;   // L′'s carrier normalization (oblInit)
    const t2Rem = bundle.T2F - pdHalf;
    return t2Obl === 0 ? 0 : obliquityCarrier(T) * (t2Rem / t2Obl);
  }

  // ── Secular-ë completion carrier (ṅ campaign, plan §12i item 0 (c)) ──────
  // The certified snapshot's Lp T³/T⁴ tail is DERIVED physics (v4 D3,
  // tools/explore/v4-d3-tails.js): the Adams–Laplace channel's curvature
  // under the SECULAR-theory ë reproduces 1/538841 at 98.8%. The e channel's
  // own ë is ~7× smaller with the opposite bulk effect — the documented BCE
  // drift-row divergence, sharply localized here — so the always-chains
  // branch, which integrates the e channel, loses that content (measured:
  // deep−snapshot Lp 2c = +0.91″/cy² over 27 cy = +0.68 tail + 0.22 the
  // channel's own curvature + 0.03 convention; dense DE441 confirms the
  // certified tail at ×1.0 — canon−DE441 2c = +0.11 ± 0.13″/cy², 300
  // epochs; instruments: tools/explore/u2-args-branch-isolation.mjs,
  // u2-lp-decomposition.mjs, u2-dense-de441.mjs). This third carrier
  // integrates the CURVATURE difference of e² (secular Taylor − the e
  // channel) through the same K_PL conversion: zero through T² by
  // construction (the certified T² normalization is untouched), < 0.001″
  // in the modern era, the derived tail across the eclipse corpus. The
  // envelope is the cos² taper of half-width SECULAR_COMPLETION_TAPER_YEARS
  // (~27.9 kyr): the completion saturates there, so deep time carries no
  // open polynomial. The
  // channel's own third-order content is not subtracted (ω³-suppressed,
  // negligible); the T⁴ secular remainder beyond the channel term stays a
  // documented deviation (D3: 40.8% derived; ≈ −7″ at −135).
  /** @type {{dd2: number, d3Sec: number, Tq: number} | null} */
  let secComp = null;
  /** @param {number} T @returns {number} */
  function lpSecularCompletion(T) {
    if (T === 0) return 0;
    if (secComp === null) {
      // d²(e²)/dT², d³(e²)/dT³ under the quadratic secular e(T) (per cy)
      const d2Sec = 2 * (eccentricityDotJ2000 * eccentricityDotJ2000
        + eccentricityJ2000 * eccentricityDotDotJ2000);
      const d3Sec = 6 * eccentricityDotJ2000 * eccentricityDotDotJ2000;
      // the e channel's own d²(e²)/dT² — central difference at ±10 cy
      /** @param {number} tCy */
      const e2 = (tCy) => { const e = eccAt(tCy * 100); return e * e; };
      const d2Ch = (e2(10) - 2 * e2(0) + e2(-10)) / 100;
      secComp = { dd2: d2Sec - d2Ch, d3Sec, Tq: SECULAR_COMPLETION_TAPER_YEARS / 100 };
    }
    // Beyond the taper the envelope has closed (|t| ≥ Tq ≈ 279 cy → 0): the
    // integral is the constant to ±Tq, so the table is read at ±Tq there.
    const Tq = secComp.Tq;
    return secCarrier(Math.abs(T) > Tq ? Math.sign(T) * Tq : T);
  }
  /** The completion's SCALED integrand, k_PL · the tapered curvature difference, per century. @param {number} t */
  const secIntegrand = (t) => {
    const S = /** @type {{dd2: number, d3Sec: number, Tq: number}} */ (secComp);
    const q = Math.abs(t) / S.Tq;
    if (q >= 1) return 0;
    const env = Math.cos(Math.PI / 2 * q) ** 2;
    return kPlValue() * (0.5 * S.dd2 * t * t + S.d3Sec * t * t * t / 6) * env;
  };
  // (unnamed — read only inside ±Tq ≈ 279 cy, the fine tier; its coarse tier never exists)
  const secCarrier = makeDeepCarrier(secIntegrand);

  /** The SAME completion for the perigee and the node (plan 32 follow-up, doc 111 §1.41 d).
   *  ϖ and Ω ride the e channel through the physical exponents, so their T³ was the channel's
   *  own ë where ELP's polynomials embody the secular theory's — measured as 0.13 / 0.20 of the
   *  polynomials' T³ + T⁴ tails at −1500, the model's M′ 0.54° ahead there, 1.66° at −3000, a
   *  cos M′ term of 2.0 / 5.7 min per millennium in the lunar canon's timings. To first order in
   *  Δ(e²) the channel factor is (g/g₀)^s − 1 ≈ s · (3/2) · Δ(e²) / (1 − e₀²), so the two
   *  completions are L′'s carrier scaled by K_W/K_PL and K_N/K_PL with
   *  K = rate_ICRF · s_phys · 3 / (2 (1 − e₀²)) — one carrier, three scalings, zero new
   *  constants; the secular Taylor reproduces Meeus's ϖ T³ at 96.6 % (bundle.T3_W, the
   *  documented check). Bounded as L′'s: the carrier saturates at the taper edge, and the frozen
   *  offset beyond it — the integrated window mismatch — is L′'s scaled by the same ratios
   *  (≈ −6.5× for ϖ, ≈ +1.1× for Ω), the honest statement of the perigee phase past ±28 kyr.
   *  @param {number} T Julian centuries from J2000 @returns {{w: number, om: number}} degrees */
  function apsidalNodalSecularCompletion(T) {
    if (T === 0) return { w: 0, om: 0 };
    const k = kPlValue();
    if (k === 0) return { w: 0, om: 0 };
    const lp = lpSecularCompletion(T);
    const g = 1.5 / (1 - eccentricityJ2000 * eccentricityJ2000);
    return { w: lp * (bundle.W_ICRF * bundle.S_W_PHYS * g) / k, om: lp * (bundle.N_ICRF * bundle.S_N_PHYS * g) / k };
  }

  // ── Deep-time branch: always-chains (Stage B) ────────────────────────────
  /** @type {number | null} */
  let argsY0 = null;

  // ── Of-date rate completion (ṅ campaign (d′)) ────────────────────────────
  // The chains' J2000 rates differ from the certified bundle rates by the
  // kinematic-vs-dynamical precession (tropical: the +0.006 s month offset
  // ≡ Δp = p_dyn − p_kin exactly) plus per-chain construction residues
  // (anomalistic +0.030 s ↔ −22″/cy, etc.) — measured end-to-end as the
  // argument linears −4.08/+0.42/+1.72/−21.99/+2.27 ″/cy (instruments:
  // u2-args-branch-isolation + the (d′) rate attribution). Two parts:
  //  1. pFix = ∫(p_dyn − p_kin) dy — the DYNAMICAL precession accumulation
  //     (Dennis's tweakpane identity), applied to every of-date longitude
  //     (Lp, ϖ, Ω; it cancels in D/M/Mp/F as of-date differences must).
  //     Natively BOUNDED at deep time: p_dyn oscillates about the kinematic
  //     mean p_kin, so the integral never runs away — no taper. Two-tier
  //     lazy cumulative Simpson table (25-yr cells to ±30 kyr, 500-yr to
  //     ±1 Myr, frozen beyond — deep-Moon display class, documented).
  //  2. Residual per-chain rate anchors, SELF-MEASURED at build (±25-yr
  //     central difference of the raw compositions vs the certified bundle
  //     rates, timeline conversion measured from jdToSIyear — assuming the
  //     day-scale would inject ~29″/cy) and applied through the cos² taper
  //     integral (analytic, SECULAR_COMPLETION_TAPER_YEARS): full in the historical window, frozen
  //     ≤ ~0.9° at deep time. Zero new physical constants anywhere.
  /** @type {{ok: boolean, pFix: (dyYears: number) => number, pdSlopeDegPerCy2: number} | null} */
  let rateComp = null;
  function rateCompInit() {
    if (rateComp !== null) return rateComp;
    if (!pDynDegPerYearAt || !pKinDegPerYearAt) {
      rateComp = { ok: false, pFix: () => 0, pdSlopeDegPerCy2: 0 };
      return rateComp;
    }
    if (argsY0 === null) argsY0 = jdToSIyear(j2000JD);
    const y0 = argsY0;
    const pDynAt = pDynDegPerYearAt, pKinAt = pKinDegPerYearAt;
    /** @param {number} y */
    const pd = (y) => pDynAt(y) - pKinAt(y);   // deg/yr
    // effective in-window ṗΔ (secant over the ancient span — robust against
    // the slow oscillation, matches the 27-cy quadratic fit)
    const pdSlopeDegPerCy2 = (pd(y0) - pd(y0 - 2700)) / 27 * 100;
    const FS = 25, FR = 30000, CS = 500, CR = 1000000;
    const nF = FR / FS;
    const fineP = new Float64Array(nF + 1), fineF = new Float64Array(nF + 1);
    let fineBuilt = false;
    /** @type {Float64Array | null} */ let coarseP = null;
    /** @type {Float64Array | null} */ let coarseF = null;
    /** @param {number} a @param {number} h */
    const cell = (a, h) => (pd(a) + 4 * pd(a + h / 2) + pd(a + h)) * h / 6;
    const buildFine = () => {
      for (let i = 0; i < nF; i++) {
        fineF[i + 1] = fineF[i] + cell(y0 + i * FS, FS);
        fineP[i + 1] = fineP[i] - cell(y0 - (i + 1) * FS, FS);
      }
      fineBuilt = true;
    };
    const buildCoarse = () => {
      const nC = (CR - FR) / CS;
      coarseF = new Float64Array(nC + 1);
      coarseP = new Float64Array(nC + 1);
      coarseF[0] = fineF[nF];
      coarseP[0] = fineP[nF];
      for (let i = 0; i < nC; i++) {
        coarseF[i + 1] = coarseF[i] + cell(y0 + FR + i * CS, CS);
        coarseP[i + 1] = coarseP[i] - cell(y0 - FR - (i + 1) * CS, CS);
      }
    };
    /** @param {number} dy @returns {number} degrees */
    const pFix = (dy) => {
      if (!fineBuilt) buildFine();
      const a = Math.abs(dy);
      if (a <= FR) {
        const arr = dy >= 0 ? fineF : fineP;
        const x = a / FS, i = Math.floor(x), f = x - i;
        return i >= nF ? arr[nF] : arr[i] + f * (arr[i + 1] - arr[i]);
      }
      if (coarseF === null || coarseP === null) buildCoarse();
      const arr = /** @type {Float64Array} */ (dy >= 0 ? coarseF : coarseP);
      const nC = arr.length - 1;
      const x = (a - FR) / CS, i = Math.floor(x), f = x - i;
      if (i >= nC) return arr[nC];   // frozen beyond ±1 Myr (documented)
      return arr[i] + f * (arr[i + 1] - arr[i]);
    };
    rateComp = { ok: true, pFix, pdSlopeDegPerCy2 };
    return rateComp;
  }

  /** Analytic taper integral: ∫₀^dy cos²(π t / 2T_q) dt, saturating at
   *  ±T_q/2 — the (c) taper convention at first order.
   *  @param {number} dy @param {number} Tq @returns {number} */
  function iEnv(dy, Tq) {
    if (Math.abs(dy) >= Tq) return Math.sign(dy) * Tq / 2;
    return dy / 2 + (Tq / (2 * Math.PI)) * Math.sin(Math.PI * dy / Tq);
  }

  /** Wrap a degree difference to (−180, 180]. @param {number} d */
  const w180 = (d) => ((d + 540) % 360 + 360) % 360 - 180;
  /** @type {{ok: boolean, Lp: number, w: number, om: number, Lsun: number, ws: number, Tq: number} | null} */
  let rcAnchors = null;
  function anchorsInit() {
    if (rcAnchors !== null) return rcAnchors;
    const RC = rateCompInit();
    if (!RC.ok) {
      rcAnchors = { ok: false, Lp: 0, w: 0, om: 0, Lsun: 0, ws: 0, Tq: 1 };
      return rcAnchors;
    }
    // timeline conversion measured from the injected jdToSIyear itself
    const dppd = (jdToSIyear(j2000JD + 5000) - jdToSIyear(j2000JD - 5000)) / 10000;  // y-units/day
    const k = 1 / (36525 * dppd);   // deg/cy → deg per y-unit
    const jdOff = 25 / dppd;
    const a = fwArgsDeepParts(j2000JD - jdOff);
    const b = fwArgsDeepParts(j2000JD + jdOff);
    if (a === null || b === null) {
      rcAnchors = { ok: false, Lp: 0, w: 0, om: 0, Lsun: 0, ws: 0, Tq: 1 };
      return rcAnchors;
    }
    const span = b.dy - a.dy;
    const B = bundle;
    rcAnchors = {
      ok: true,
      Lp: B.LPR * k - (b.Lp - a.Lp) / span,
      w: B.WDOT * k - (b.w - a.w) / span,
      om: B.NDOT * k - (b.om - a.om) / span,
      Lsun: (B.LPR - B.DR) * k - (b.Lsun - a.Lsun) / span,
      ws: (B.LPR - B.DR - B.MR) * k - w180(b.ws - a.ws) / span,   // ws is wrapped; ±25 days of perihelion motion is far inside ±180°
      Tq: SECULAR_COMPLETION_TAPER_YEARS,
    };
    return rcAnchors;
  }

  /** Raw deep composition — UNWRAPPED of-date parts incl. pFix, NO anchors
   *  (the anchors are measured against exactly this).
   *  @param {number} jd
   *  @returns {{Lp: number, w: number, om: number, Lsun: number, ws: number, dy: number} | null} */
  /** @type {number} */ let _partsJd = NaN;
  /** @type {ReturnType<typeof fwArgsDeepPartsAt>} */ let _partsLast = null;
  /** The parts at a JD — memoized on the exact JD: a frame asks the same instant for
   *  the Moon, the umbra disc and the element rows. @param {number} jd */
  function fwArgsDeepParts(jd) {
    if (jd === _partsJd && _partsLast !== null) return _partsLast;
    const P = fwArgsDeepPartsAt(jd);
    _partsJd = jd; _partsLast = P;
    return P;
  }
  /** @param {number} jd */
  function fwArgsDeepPartsAt(jd) {
    const A = bundle;
    if (argsY0 === null) argsY0 = jdToSIyear(j2000JD);
    const y = jdToSIyear(jd);
    const Ntrop = tropicalOrbitsBetween(argsY0, y);
    const Naps = apsidalOfDateCyclesBetween(argsY0, y);
    const Nnod = nodalOfDateCyclesBetween(argsY0, y);
    if (Ntrop === null || Naps === null || Nnod === null) return null;   // tidal-lock guard
    const Tj = (jd - j2000JD) / julianCenturyDays;
    const dy = y - argsY0;
    // ONE equinox for the three of-date longitudes (plan 23): pFix = ∫(p_dyn − p_kin),
    // the model's own precession of date beyond the chains' kinematic mean, rides
    // L′, ϖ AND Ω alike, so the frame-free arguments M′ = L′ − ϖ and F = L′ − Ω
    // cancel it exactly at every epoch. The apsidal/nodal chains run the PHYSICAL
    // exponents (the frame's T² is no longer frozen inside them); the Lieske share
    // they gave up minus pFix's in-window T² rides the obliquity carrier as
    // frameRemainder, as L′'s figure+frame part does, so ϖ and Ω stay Meeus-exact
    // in T²; the tapered rate anchors self-measure. (Before plan 23 pFix rode L′ only while the chains
    // carried the frame share in the Meeus-effective exponents: in the window the
    // two agreed to 0.006″/cy², beyond it M′ and F inherited the whole wobble —
    // measured 2.5° at ±10 kyr, 39° at −1 Myr.)
    const pF = rateCompInit().pFix(dy), fr = frameRemainder(Tj), sc = apsidalNodalSecularCompletion(Tj);
    const Lp = A.LP0 + 360 * Ntrop + planetaryCarrier(Tj) + obliquityCarrier(Tj)
      + lpSecularCompletion(Tj) + pF;
    const w = (A.LP0 - A.MP0) + 360 * Naps + pF + fr + sc.w;     // perigee ϖ (of-date, advance)
    const om = (A.LP0 - A.F0) - 360 * Nnod + pF + fr + sc.om;    // node Ω (of-date, regression)
    const Lsun = sunMeanLonDegAtJdTT(jd);          // the certified Sun's mean longitude (unwrapped)
    const ws = sunPerihelionLonDegAtJdTT(jd) + 180;   // the Sun's perihelion = Earth's mean ϖ of date + 180° (wrapped; M wraps)
    void A;
    return { Lp, w, om, Lsun, ws, dy };
  }

  /** @param {number} jd @returns {MoonArgsDeg | null} */
  function fwArgsDeep(jd) {
    const P = fwArgsDeepParts(jd);
    if (P === null) return null;
    let { Lp, w, om, Lsun, ws } = P;
    const AN = anchorsInit();
    if (AN.ok) {
      const I = iEnv(P.dy, AN.Tq);
      Lp += AN.Lp * I;
      w += AN.w * I;
      om += AN.om * I;
      Lsun += AN.Lsun * I;
      ws += AN.ws * I;
    }
    /** @param {number} x */
    const wrap = (x) => ((x % 360) + 360) % 360;
    return {
      Lp: wrap(Lp), D: wrap(Lp - Lsun), M: wrap(Lsun - ws),
      Mp: wrap(Lp - w), F: wrap(Lp - om),
    };
  }

  /** Framework-native args {Lp, D, M, Mp, F} (degrees, of-date) at JD_TT.
   *  Deep time: the chains; else the certified polynomial skeleton with the
   *  phase-aware channel perigee/node and identity-composed D/M.
   *  @param {number} jdTT @returns {MoonArgsDeg} */
  function fwArgs(jdTT) {
    // the deep chains first, the certified polynomial skeleton below where the chains are undefined —
    // ONE path, every runtime's (plan 76 B4)
    const dt = fwArgsDeep(jdTT);
    if (dt !== null) return dt;
    const A = bundle;
    const T = (jdTT - j2000JD) / julianCenturyDays;
    /** @param {number} x */
    const wrap = (x) => ((x % 360) + 360) % 360;
    // Polynomial tails clamped at |T| ≤ 100 cy — see the header.
    const Tc = Math.max(-100, Math.min(100, T));
    const Tc2 = Tc * Tc, Tc3 = Tc2 * Tc, Tc4 = Tc3 * Tc;
    const Lp = A.LP0 + A.LPR * T + A.T2_LP * Tc2 + Tc3 / 538841 - Tc4 / 65194000;
    // Perigee and node (of-date), plan 23: the ICRF rate on the PHYSICAL channel
    // exponent plus the Meeus polynomial's frame, p₀·T + T2F·T² (clamped with the
    // other tails) — the T² is Meeus-exact as before, the frame share no longer
    // rides the eccentricity channel's wiggle. The deep branch carries the model's
    // own precession of date (pFix) in its place.
    const sc = apsidalNodalSecularCompletion(T);   // the secular-ë completion, as the deep branch's (doc 111 §1.41 d)
    const w = (A.LP0 - A.MP0) + A.W_ICRF * (T + channelIntegral(T, A.S_W_PHYS)) + A.P0 * T + A.T2F * Tc2 + sc.w;   // perigee ϖ (of-date)
    const om = (A.LP0 - A.F0) + A.N_ICRF * (T + channelIntegral(T, A.S_N_PHYS)) + A.P0 * T + A.T2F * Tc2 + sc.om;   // node Ω (of-date)
    const Lsun = sunMeanLonDegAtJdTT(jdTT);               // the certified Sun's mean longitude of date
    const ws = sunPerihelionLonDegAtJdTT(jdTT) + 180;     // the Sun's perihelion of date
    return {
      Lp: wrap(Lp), D: wrap(Lp - Lsun), M: wrap(Lsun - ws),
      Mp: wrap(Lp - w), F: wrap(Lp - om),
    };
  }

  /** Pure Meeus Ch. 47 polynomial reference (A/B mode) — exact fractions.
   *  @param {number} jdTT @returns {MoonArgsDeg} */
  function pureMeeusArgs(jdTT) {
    const T = (jdTT - j2000JD) / julianCenturyDays;
    const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    /** @param {number} x */
    const wrap = (x) => ((x % 360) + 360) % 360;
    const R = MEEUS_ARGUMENT_RATES_DEG_PER_CY;   // the rates' ONE home (plan 23)
    return {
      Lp: wrap(218.3164477 + R.Lp * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000),
      D:  wrap(297.8501921 + R.D * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000),
      M:  wrap(357.5291092 + R.M * T - 0.0001536 * T2 + T3 / 24490000),
      Mp: wrap(134.9633964 + R.Mp * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000),
      F:  wrap( 93.2720950 + R.F * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000),
    };
  }

  /** The arguments of date — the framework-native form, the ONE form every runtime reads (plan 76 B4);
   *  `pureMeeusArgs` stays a method for the console meter and the A/B instruments.
   *  @param {number} jdTT @returns {MoonArgsDeg} */
  function argsAt(jdTT) {
    return fwArgs(jdTT);
  }

  /** The MEAN elongation D = L′ − L_sun UNWRAPPED (degrees, continuous and monotone in jdTT): the
   *  syzygy count's axis of the eclipse formula (plan 33; eclipse/formula.cjs) — the k-th mean new
   *  Moon from J2000 is D = 360k, the k-th full Moon 360k + 180°. The same branches as argsAt,
   *  before the wrap: the deep chains with the tapered rate anchors, null where their chains are
   *  undefined (the caller clamps to the navigable domain, where the chains hold); the certified
   *  polynomial skeleton on the certified Sun is kept below as the chains' own fallback form.
   *  @param {number} jdTT @returns {number | null} */
  function meanElongationUnwrappedDeg(jdTT) {
    const P = fwArgsDeepParts(jdTT);
    if (P !== null) {
      let { Lp, Lsun } = P;
      const AN = anchorsInit();
      if (AN.ok) {
        const I = iEnv(P.dy, AN.Tq);
        Lp += AN.Lp * I;
        Lsun += AN.Lsun * I;
      }
      return Lp - Lsun;
    }
    return null;
  }
  /** The certified polynomial skeleton's mean elongation on the certified Sun — a named reader beside the chains'
   *  form (no caller in the model; the A/B instruments' reference). @param {number} jdTT @returns {number} */
  function meanElongationSkeletonDeg(jdTT) {
    const A = bundle;
    const T = (jdTT - j2000JD) / julianCenturyDays;
    const Tc = Math.max(-100, Math.min(100, T));
    const Tc2 = Tc * Tc, Tc3 = Tc2 * Tc, Tc4 = Tc3 * Tc;
    const Lp = A.LP0 + A.LPR * T + A.T2_LP * Tc2 + Tc3 / 538841 - Tc4 / 65194000;
    return Lp - sunMeanLonDegAtJdTT(jdTT);
  }

  // _rateCompletion: probe hook (instruments/verification) — the (d′) state:
  // whether the completion is live, its measured ṗΔ, and the five anchors.
  return { argsAt, meanElongationUnwrappedDeg, meanElongationSkeletonDeg, fwArgs, fwArgsDeep, pureMeeusArgs, planetaryCarrier, obliquityCarrier, lpSecularCompletion, apsidalNodalSecularCompletion, bundle,
    recordCarrierPrefixes, carrierSeatStatus,
    _rateCompletion: () => ({ rc: rateCompInit(), anchors: anchorsInit() }) };
}

module.exports = { createMoonArguments, jdToDecimalYear, SECULAR_COMPLETION_TAPER_YEARS };
