// ═══════════════════════════════════════════════════════════════════════════
// SCENE GRAPH — the Node twin of the browser's Three.js hierarchy, an ADAPTER
//
// What this module is: the scene's PLACEMENT geometry of its own (the Mat4 and
// Node classes, the hierarchy's rest poses, Three.js's spherical convention)
// and the physics of date READ from the package — the ONE model instance
// (tools/lib/model.js), the deep-time chain (tools/lib/deep-time.js), the
// one-source movement (deep-orbital-history.js) and the Keplerian planet chain
// (keplerian-chain.js). Nothing of date is computed here: a function body is a
// read, a memo or a unit conversion named in the package.
//
// Usage:
//   const { computePlanetPosition } = require('./scene-graph');
//   const pos = computePlanetPosition('mars', 2451716.5);
//   // → { ra, dec, distAU, sunDistAU }  (ra/dec in radians, Three.js theta/phi)
//
// The twin's lunar wiring (the arguments, the series, the plane and the solar
// scales of date) is a SECOND INSTANCE of the model's lunar theory on the same
// package factories: the model publishes the truncated finder forms only
// (moon.lonDegAtJD …), and this twin carries the two A/B toggles the shipped
// model hardwires ON — SG_DEEP_TIME=0 the snapshot mode, MOON_ARGS_PURE_MEEUS=1
// the pure-Meeus arguments (the fixture recorder pins both in child processes).
// The parity gate (packages/physics/test/create-model-parity.test.mjs) holds
// the two wirings bit-identical.
// ═══════════════════════════════════════════════════════════════════════════

const C = require('./constants');
const DT = require('./deep-time');
const { MODEL } = require('./model');
const KC = require('./keplerian-chain.js');
const { FITTED_COEFFICIENTS } = require('@essrt/physics');
const { DAYS_PER_JULIAN_YEAR } = require('@essrt/physics/constants/units');   // the engine age of a TT JD
const { driver2PeriodSecondsAtAge } = require('@essrt/physics/planets/orbit-chain');
const { createMoonArguments, jdToDecimalYear } = require('@essrt/physics/moon/arguments');
const { createChainCycleIntegrator } = require('@essrt/physics/chain-cycles');
const { createMoonApparent } = require('@essrt/physics/moon/apparent');
const { createMoonSeries } = require('@essrt/physics/moon/series');
const { createLunarPlaneScales } = require('@essrt/physics/moon/plane-of-date');
const { createSolarPerturbationScales } = require('@essrt/physics/moon/solar-perturbation-scales');
const _FRAME = require('@essrt/physics/earth/frame-of-date');
const _PLANE = require('@essrt/physics/moon/plane-of-date');
const _SCENE_EPS = require('@essrt/physics/earth/scene-obliquity');
/** @typedef {import('@essrt/physics/moon/series').MeeusTermTable} MeeusTermTable */

// The two A/B toggles (the model hardwires both ON — see the header).
const MOON_ARGS_FRAMEWORK_NATIVE = !process.env.MOON_ARGS_PURE_MEEUS;
// Deep time is ON by default, matching the browser scene — which IS the model
// (measured with it off: the event search chained on C.meanSolarYearDays while
// the scene ran SI_TROPICAL_YEAR_DAYS, a 1.37e-6 d gap — 118 ms/yr on every
// measured year length, 4–6 HOURS on the Babylonian eclipse set).
// SG_DEEP_TIME=0 opts out (snapshot mode).
const DEEP_TIME_ENABLED = process.env.SG_DEEP_TIME !== '0';
// The pure-Meeus E-factor's two coefficients (the A/B branch only; the series'
// term tables are the embed's, below).
const MEEUS_PURE_E = require('../../public/input/meeus-lunar-tables.json').eccentricityCorrection;

// D2 derived additional-argument rates (deg/cy, from the J2000 month inputs —
// derivation record docs/109 §22). The model's lunar-theory slice computes the
// SAME two expressions locally: a twin the package has no home for yet; the
// home rides the slice's next change (a slice edit re-runs the 3-h lunar bank).
const _FW_A2_RATE = 2 * (360 * 36525 / C.moonTropicalMonth)
                  - (360 * 36525 / C.moonAnomalisticMonth)
                  - 2 * (360 * 36525 / C.planets.jupiter.orbitalPeriodInputDays);
const _FW_A3_RATE = 360 * 36525 / C.moonSiderealMonth;

// Jupiter's Driver-2 period of date (T_p(t) = T_p0·(1 − massloss·t)², ONE home
// planets/orbit-chain): the series' A2 argument feed and the lunar bank's fifth
// named chain — ONE function object, so the chain-cycles tables key on it.
const _jupiterPeriodFn = (t_Ma) => driver2PeriodSecondsAtAge(t_Ma, C.planets.jupiter.orbitalPeriodInputDays * 86400, DT.SOLAR_MASS_LOSS_FRAC_PER_YR);
const _mcJupiter = (a, b) => _moonChainCyclesTools(_jupiterPeriodFn, a, b);

// ─── The scene clock: true TT = UT + (deltaTStart + the curve) ──────────────
// Two package reads composed: the fit's own anchor (MODEL.eclipse.ttBridgeSeconds
// — FIT.DT_ANCHOR) and THE ONE BRIDGE, the package calendar's implicit solve
// (DT.deltaTSecondsAtJdUT: the raw integral at the TT age the UT count has
// reached, the era corrections at the civil year; the civil reading outside the
// table — doc 111 §1.36). The browser's _sceneJdTT / _engineYearTT are the same
// composition. The curve ALONE is the eclipse FINDERS' certified axis (the
// series' truncated forms read it; it had leaked into the scene once: at true
// UT the scene Moon sat 30″ west, the Sun 2.2″). NAMED (plan 74 E): the model's
// own time.engineYearFromJDUT and its lunar theory's jdTTFromUT ride that
// finder axis — exactly deltaTStart (58.484 s) earlier than this clock at every
// epoch, measured on sixteen JDs to −5 Myr — so the scene composes its own
// clock from the two reads and does not bind to them.
const _TT_BRIDGE_SECONDS = MODEL.eclipse.ttBridgeSeconds;
/** The FINDERS' curve-only ΔT (seconds) at a UT JD; no bridge. @param {number} jd */
function _finderCurveDeltaTTools(jd) {
  if (!DEEP_TIME_ENABLED) return 0;
  const bridged = DT.deltaTSecondsAtJdUT(jd);
  if (bridged !== null && Number.isFinite(bridged)) return bridged;
  const dT = DT.meanDeltaTSecondsAtAge((C.startmodelYear - jdToDecimalYear(jd)) / 1e6);
  return Number.isFinite(dT) ? dT : 0;
}
/** The scene's TT instant of a UT JD. @param {number} jd */
function _jdTTToolsFromUT(jd) {
  if (!DEEP_TIME_ENABLED) return jd;
  return jd + (_TT_BRIDGE_SECONDS + _finderCurveDeltaTTools(jd)) / 86400;
}
/** The finder-axis JD for a true-UT JD (the package's finder-axis APIs add the curve themselves). @param {number} jdUT */
function _finderAxisJdTools(jdUT) { return jdUT + _TT_BRIDGE_SECONDS / 86400; }
/** THE ENGINE'S YEAR at a true-UT JD — the one argument every read of the one-source
 *  sample (ε, e, ϖ, the frame of date) and the chain planets take: the scene's TT in
 *  JULIAN years from J2000 (the sampler's own coordinate), never the SI-year counter
 *  (10.3 d off at J2000) and never the UT year (at −5.34 Myr the UT-sampled ε read
 *  22.5347° where the TT frame read 22.6944°). Mirror of src/script.js _engineYearTT. */
function _osmYearForJD(jdUT) {
  return 2000 + (_jdTTToolsFromUT(jdUT) - C.j2000JD) / 365.25;
}

// ─── The lunar bank, the chain-cycle integrator, the named chains ───────────
// PLAN 25 — data/lunar-cumulative-checkpoints.json: the five chain counts' and
// the two carriers' coarse segment prefixes every 250 kyr; a deep lunar read
// then integrates one segment at most, bit-identical to the unseeded tables.
// Absent → computed. Its `channel` section seats the deep-time chain's
// eccentricity channel (the perigee and node exponents' prefixes — plan 27 §8 K)
// the moment the bank is read.
let _lunarBankM;
function _lunarBank() {
  if (_lunarBankM === undefined) {
    try { _lunarBankM = require('../../data/lunar-cumulative-checkpoints.json'); } catch { _lunarBankM = null; }
    DT._deepEcc().seatPrefixes(_lunarBankM ? _lunarBankM.channel : null);
  }
  return _lunarBankM;
}
// The chain-cycle integrator lives ONCE in @essrt/physics/chain-cycles; the age
// anchor is startmodelYear (the scene's t_Ma convention), the grid anchor
// C(2000) = 0 — grid anchor ≠ age anchor, deliberately.
let _chainCyclesM = null;
function _chainCyclesT() {
  if (_chainCyclesM === null) {
    _chainCyclesM = createChainCycleIntegrator({
      ageAnchorYear: C.startmodelYear,
      tropicalYearJ2000Seconds: C.meanSolarYearDays * C.meanLengthOfDay,   // the SI tick
      isDeepTime: () => DEEP_TIME_ENABLED,
      checkpoints: _lunarBank(),
    });
    // the five bank chains, the SAME names as the package model and the browser (plan 25)
    _chainCyclesM.nameChain('draconic', DT.meanNodalMonthAtAge);
    _chainCyclesM.nameChain('tropical', DT.meanTropicalMonthAtAge);
    _chainCyclesM.nameChain('anomalistic', DT.meanAnomalisticMonthAtAge);
    _chainCyclesM.nameChain('sidereal', DT.meanMoonSiderealMonthAtAge);
    _chainCyclesM.nameChain('jupiter', _jupiterPeriodFn);
  }
  return _chainCyclesM;
}
function _moonChainCyclesTools(periodFn, yearA, yearB) {
  return _chainCyclesT().cyclesBetween(periodFn, yearA, yearB);
}
const _mcDraconic      = (a, b) => _moonChainCyclesTools(DT.meanNodalMonthAtAge, a, b);
const _mcTropical      = (a, b) => _moonChainCyclesTools(DT.meanTropicalMonthAtAge, a, b);
const _mcAnomalistic   = (a, b) => _moonChainCyclesTools(DT.meanAnomalisticMonthAtAge, a, b);
const _mcSidereal      = (a, b) => _moonChainCyclesTools(DT.meanMoonSiderealMonthAtAge, a, b);   // the series' star-referenced A3
const _mcApsidalOfDate = (a, b) => {
  const t = _mcTropical(a, b), n = _mcAnomalistic(a, b);
  return (t === null || n === null) ? null : t - n;
};
const _mcNodalOfDate   = (a, b) => {
  const dr = _mcDraconic(a, b), t = _mcTropical(a, b);
  return (dr === null || t === null) ? null : dr - t;
};
// ONE L′ clock for the ring's Moon (mirror of src/script.js
// moonArgumentOfLatitudeCyclesBetween): the Moon node's in-plane angle is the
// arguments' F = L′ − Ω, counted from the anchor, on the model's SI-year axis.
const _mcArgF = (a, b) => {
  const F = (y) => _moonArgsM().argsAt(C.yearToJD(y)).F;
  return ((((F(b) - F(a)) % 360) + 360) % 360) / 360;
};

// ─── The lunar arguments (ONE home @essrt/physics/moon/arguments) ───────────
// This twin's instance on the deep-time chain's readers and the model's Sun and
// precession of date; the env toggles ride along.
let _moonArgsMTools = null;
function _moonArgsM() {
  if (_moonArgsMTools === null) {
    const AR = C.ASTRO_REFERENCE;
    _moonArgsMTools = createMoonArguments({
      checkpoints: _lunarBank(),   // plan 25: the carriers' coarse segment prefixes (a seat, never a value)
      constants: {
        j2000JD: C.j2000JD, julianCenturyDays: 36525,
        eccentricityJ2000: AR.earthEccentricityJ2000,
        eccentricityDotJ2000: AR.earthEccentricityDotJ2000,
        eccentricityDotDotJ2000: AR.earthEccentricityDotDotJ2000,
        elpEarthFigureJ2ArcsecPerCy2: AR.elpW1T2Decomposition_arcsecPerCy2.earthFigureJ2,
        elpGeneralPrecessionPA_T2ArcsecPerCy2: AR.elpW1T2Decomposition_arcsecPerCy2.generalPrecessionPA_T2_Lieske1976,
        // Decision (ii): the lunar chain reads the ONE deep e end to end
        eccE0: DT._deepEcc().e0,
        // plan 23: the perigee/node sensitivities — the chain's own derived pair (ONE home
        // moon/ecc-sensitivities on the package constants)
        moonEccSensitivities: DT.chain.moonEccSensitivities,
      },
      fns: {
        eccAt: (tYr) => DT._deepEcc().eccAt(tYr),
        channelIntegral: (T, s) => DT._deepEcc().channelIntegral(T, s),
        // The arguments' obliquity carrier reads the PUBLISHED ε (the one-source movement).
        computeObliquityEarth: (y) => _oneSourceM().epsDeg(y),
        // The arguments' Sun is the ONE certified Sun — the model's mean longitude (unwrapped)
        // and mean perihelion of date (wrapped; the arguments wrap M). TT Julian-year axis.
        sunMeanLonDegAtJdTT: /** @param {number} jdTT */ (jdTT) => MODEL.sun.meanLongitudeDegAt(2000 + (jdTT - C.j2000JD) / 365.25),
        sunPerihelionLonDegAtJdTT: /** @param {number} jdTT */ (jdTT) => MODEL.sun.perihelionLongitudeDegAt(2000 + (jdTT - C.j2000JD) / 365.25),
        jdToSIyear: C.jdToYear,
        tropicalOrbitsBetween: _mcTropical,
        apsidalOfDateCyclesBetween: _mcApsidalOfDate,
        nodalOfDateCyclesBetween: _mcNodalOfDate,
        isDeepTime: () => DEEP_TIME_ENABLED,
        isFrameworkNative: () => MOON_ARGS_FRAMEWORK_NATIVE,
        // (d′) of-date rate completion — MATCHED TRIPLE with the model and the browser: the
        // dynamical rate is the published precession period's (degrees per Julian year), the
        // kinematic pair's beat the chain's.
        pDynDegPerYearAt: /** @param {number} year */ (year) => 360 / MODEL.epoch.axialPrecessionYearsAtYear(year),
        pKinDegPerYearAt: /** @param {number} year */ (year) => {
          const t = (C.startmodelYear - year) / 1e6;
          const sid = DT.meanSiderealYearSecondsAtAge(t);
          const trop = DT.meanTropicalYearSecondsAtAge(t);
          return (sid === null || trop === null) ? 0 : 360 * (sid - trop) / sid;
        },
      },
    });
  }
  return _moonArgsMTools;
}
/** The arguments at a TT JD — framework-native by default, Meeus's exact fractions under
 *  MOON_ARGS_PURE_MEEUS=1 (the env toggle is injected above). @param {number} jd_tt */
function _moonArgsAtTools(jd_tt) { return _moonArgsM().argsAt(jd_tt); }

// ─── The Moon's apparent place, plane of date, solar scales, series ─────────
// (each ONE home in the package; this twin's instances on the chain's readers)
let _moonApparentMTools = null;
function _moonApparentM() {
  if (_moonApparentMTools === null) _moonApparentMTools = createMoonApparent();
  return _moonApparentMTools;
}
// plan 31 A2: the lunar plane of date — null in snapshot mode keeps the era's unity scales
let _lunarPlaneScalesMTools = null;
function _lunarPlaneScalesAtAgeTools() {
  if (_lunarPlaneScalesMTools === null) {
    _lunarPlaneScalesMTools = createLunarPlaneScales({
      tiltDegAtAge: DT.meanLaplaceTiltFromEclipticDegAtAge,
      freeInclinationDegAtAge: DT.meanLunarFreeInclinationDegAtAge,
    });
  }
  return _lunarPlaneScalesMTools;
}
// PLAN 33 step 1 — the solar perturbation of date on the chain's month, year, distance and AU of date
let _solarScalesMTools = null;
function _solarScalesAtAgeTools() {
  if (_solarScalesMTools === null) {
    _solarScalesMTools = createSolarPerturbationScales({
      siderealMonthSecondsAtAge: DT.meanMoonSiderealMonthAtAge,
      siderealYearSecondsAtAge: DT.meanSiderealYearSecondsAtAge,
      moonDistanceKmAtAge: DT.meanMoonDistanceCorrectedAtAge,
      auAtAge: DT.meanAuAtAge,
    });
  }
  return _solarScalesMTools;
}
let _moonSeriesMTools = null;
function _moonSeriesM() {
  if (_moonSeriesMTools === null) {
    _moonSeriesMTools = createMoonSeries({
      constants: {
        // the Meeus Ch. 47 term tables — the embed's (≡ public/input/meeus-lunar-tables.json, test:constants);
        // the generated literal types as number[][], the series takes its five-tuples
        moonL: /** @type {MeeusTermTable} */ (FITTED_COEFFICIENTS.MEEUS_LONGITUDE_TERMS),
        moonB: /** @type {MeeusTermTable} */ (FITTED_COEFFICIENTS.MEEUS_LATITUDE_TERMS),
        moonR: /** @type {MeeusTermTable} */ (FITTED_COEFFICIENTS.MEEUS_DISTANCE_TERMS.terms),
        moonRMeanKm: FITTED_COEFFICIENTS.MEEUS_DISTANCE_TERMS.meanKm,
        moonDistanceJ2000Km: C.moonDistance,
        j2000JD: C.j2000JD, julianCenturyDays: C.julianCenturyDays,
        fwA2RateDegPerCy: _FW_A2_RATE, fwA3RateDegPerCy: _FW_A3_RATE,
      },
      fns: {
        argsAt: _moonArgsAtTools,
        eFactorForD: _fwEFactorTools,
        eFactorAtJdTT: (jdTT, T, T2) => _fwEFactorTools(jdTT - C.j2000JD, T, T2),
        // the Driver-1 ratio at the EVALUATED epoch — the ENGINE age (Julian years from J2000.0 on
        // the TT instant), matched with the browser and the model (doc 111 §1.31); snapshot mode
        // keeps the J2000 constant
        getMoonDistanceKm: (jdTT) => {
          if (!DEEP_TIME_ENABLED || jdTT === undefined) return C.moonDistance;
          const d = DT.meanMoonDistanceMetresAtAge((C.j2000JD - jdTT) / DAYS_PER_JULIAN_YEAR / 1e6);
          return d === null ? C.moonDistance : d / 1000;
        },
        getEccentricityBase: () => C.moonOrbitalEccentricity,
        lunarPlaneScalesAt: (dDaysTT) => (DEEP_TIME_ENABLED
          ? _lunarPlaneScalesAtAgeTools()(-dDaysTT / DAYS_PER_JULIAN_YEAR / 1e6) : null),
        solarScalesAt: (dDaysTT) => (DEEP_TIME_ENABLED
          ? _solarScalesAtAgeTools()(-dDaysTT / DAYS_PER_JULIAN_YEAR / 1e6) : null),
        // The TRUNCATED finder forms keep the FINDERS' certified curve-only axis; the true-TT
        // bridge belongs to the SCENE walk (_jdTTToolsFromUT at the sceneEvalAt call site), never here.
        deltaTSeconds: (jd) => _finderCurveDeltaTTools(jd),
        jdToSIyear: C.jdToYear,
        tropicalOrbitsBetween: _mcTropical,
        apsidalOfDateCyclesBetween: _mcApsidalOfDate,
        siderealOrbitsBetween: _mcSidereal,
        jupiterOrbitsBetween: _mcJupiter,
        isDeepTime: () => DEEP_TIME_ENABLED,
        isFrameworkNative: () => MOON_ARGS_FRAMEWORK_NATIVE,
      },
    });
  }
  return _moonSeriesMTools;
}
/** Bounded Meeus E-factor: e_E(t)/e_E(J2000) from the ONE deep e channel (framework-native);
 *  Meeus's own 1 + e1·T + e2·T² under MOON_ARGS_PURE_MEEUS=1. */
function _fwEFactorTools(d_days, T, T2) {
  if (!MOON_ARGS_FRAMEWORK_NATIVE) return 1 + MEEUS_PURE_E.e1 * T + MEEUS_PURE_E.e2 * T2;
  // on the channel's Julian-year axis (the model's fwEFactor is the same read)
  return DT._deepEcc().eFactorAt(d_days / 365.25);
}

// ═══════════════════════════════════════════════════════════════════════════
// PLACEMENT GEOMETRY — the twin's own: a minimal Matrix4 (column-major, the
// Three.js convention), the scene node, Three.js's spherical convention
// ═══════════════════════════════════════════════════════════════════════════

class Mat4 {
  constructor() { this.e = new Float64Array(16); this.e[0]=this.e[5]=this.e[10]=this.e[15]=1; }

  identity() { this.e.fill(0); this.e[0]=this.e[5]=this.e[10]=this.e[15]=1; return this; }

  copy(m) { for (let i=0;i<16;i++) this.e[i]=m.e[i]; return this; }

  // C = A * B  (this = a * b)
  multiplyMatrices(a, b) {
    const ae = a.e, be = b.e, te = this.e;
    const a11=ae[0],a21=ae[1],a31=ae[2],a41=ae[3];
    const a12=ae[4],a22=ae[5],a32=ae[6],a42=ae[7];
    const a13=ae[8],a23=ae[9],a33=ae[10],a43=ae[11];
    const a14=ae[12],a24=ae[13],a34=ae[14],a44=ae[15];
    const b11=be[0],b21=be[1],b31=be[2],b41=be[3];
    const b12=be[4],b22=be[5],b32=be[6],b42=be[7];
    const b13=be[8],b23=be[9],b33=be[10],b43=be[11];
    const b14=be[12],b24=be[13],b34=be[14],b44=be[15];
    te[0]=a11*b11+a12*b21+a13*b31+a14*b41;
    te[4]=a11*b12+a12*b22+a13*b32+a14*b42;
    te[8]=a11*b13+a12*b23+a13*b33+a14*b43;
    te[12]=a11*b14+a12*b24+a13*b34+a14*b44;
    te[1]=a21*b11+a22*b21+a23*b31+a24*b41;
    te[5]=a21*b12+a22*b22+a23*b32+a24*b42;
    te[9]=a21*b13+a22*b23+a23*b33+a24*b43;
    te[13]=a21*b14+a22*b24+a23*b34+a24*b44;
    te[2]=a31*b11+a32*b21+a33*b31+a34*b41;
    te[6]=a31*b12+a32*b22+a33*b32+a34*b42;
    te[10]=a31*b13+a32*b23+a33*b33+a34*b43;
    te[14]=a31*b14+a32*b24+a33*b34+a34*b44;
    te[3]=a41*b11+a42*b21+a43*b31+a44*b41;
    te[7]=a41*b12+a42*b22+a43*b32+a44*b42;
    te[11]=a41*b13+a42*b23+a43*b33+a44*b43;
    te[15]=a41*b14+a42*b24+a43*b34+a44*b44;
    return this;
  }

  premultiply(m) { return this.multiplyMatrices(m, this); }
  multiply(m) { return this.multiplyMatrices(this, m); }

  makeTranslation(x, y, z) {
    this.identity(); this.e[12]=x; this.e[13]=y; this.e[14]=z; return this;
  }

  makeRotationX(θ) {
    const c=Math.cos(θ), s=Math.sin(θ);
    this.identity(); this.e[5]=c; this.e[9]=-s; this.e[6]=s; this.e[10]=c; return this;
  }
  makeRotationY(θ) {
    const c=Math.cos(θ), s=Math.sin(θ);
    this.identity(); this.e[0]=c; this.e[8]=s; this.e[2]=-s; this.e[10]=c; return this;
  }
  makeRotationZ(θ) {
    const c=Math.cos(θ), s=Math.sin(θ);
    this.identity(); this.e[0]=c; this.e[4]=-s; this.e[1]=s; this.e[5]=c; return this;
  }

  // Compose from position (x,y,z) and Euler XYZ rotation (rx,ry,rz in radians)
  // Matches Three.js Object3D default Euler order 'XYZ'
  // From Three.js src/math/Euler.js makRotationFromEuler case 'XYZ':
  compose(px, py, pz, rx, ry, rz) {
    const a=Math.cos(rx), b=Math.sin(rx);
    const c=Math.cos(ry), d=Math.sin(ry);
    const e=Math.cos(rz), f=Math.sin(rz);
    const ae=a*e, af=a*f, be=b*e, bf=b*f;
    const te = this.e;
    te[0]=c*e;       te[4]=-c*f;       te[8]=d;           te[12]=px;
    te[1]=af+be*d;   te[5]=ae-bf*d;    te[9]=-b*c;        te[13]=py;
    te[2]=bf-ae*d;   te[6]=be+af*d;    te[10]=a*c;        te[14]=pz;
    te[3]=0;         te[7]=0;          te[11]=0;           te[15]=1;
    return this;
  }

  // Invert a 4x4 matrix (general case)
  getInverse(m) {
    const me = m.e, te = this.e;
    const n11=me[0],n21=me[1],n31=me[2],n41=me[3];
    const n12=me[4],n22=me[5],n32=me[6],n42=me[7];
    const n13=me[8],n23=me[9],n33=me[10],n43=me[11];
    const n14=me[12],n24=me[13],n34=me[14],n44=me[15];
    const t11=n23*n34*n42-n24*n33*n42+n24*n32*n43-n22*n34*n43-n23*n32*n44+n22*n33*n44;
    const t12=n14*n33*n42-n13*n34*n42-n14*n32*n43+n12*n34*n43+n13*n32*n44-n12*n33*n44;
    const t13=n13*n24*n42-n14*n23*n42+n14*n22*n43-n12*n24*n43-n13*n22*n44+n12*n23*n44;
    const t14=n14*n23*n32-n13*n24*n32-n14*n22*n33+n12*n24*n33+n13*n22*n34-n12*n23*n34;
    const det=n11*t11+n21*t12+n31*t13+n41*t14;
    if (det === 0) { this.identity(); return this; }
    const d = 1/det;
    te[0]=t11*d;
    te[1]=(n24*n33*n41-n23*n34*n41-n24*n31*n43+n21*n34*n43+n23*n31*n44-n21*n33*n44)*d;
    te[2]=(n22*n34*n41-n24*n32*n41+n24*n31*n42-n21*n34*n42-n22*n31*n44+n21*n32*n44)*d;
    te[3]=(n23*n32*n41-n22*n33*n41-n23*n31*n42+n21*n33*n42+n22*n31*n43-n21*n32*n43)*d;
    te[4]=t12*d;
    te[5]=(n13*n34*n41-n14*n33*n41+n14*n31*n43-n11*n34*n43-n13*n31*n44+n11*n33*n44)*d;
    te[6]=(n14*n32*n41-n12*n34*n41-n14*n31*n42+n11*n34*n42+n12*n31*n44-n11*n32*n44)*d;
    te[7]=(n12*n33*n41-n13*n32*n41+n13*n31*n42-n11*n33*n42-n12*n31*n43+n11*n32*n43)*d;
    te[8]=t13*d;
    te[9]=(n14*n23*n41-n13*n24*n41-n14*n21*n43+n11*n24*n43+n13*n21*n44-n11*n23*n44)*d;
    te[10]=(n12*n24*n41-n14*n22*n41+n14*n21*n42-n11*n24*n42-n12*n21*n44+n11*n22*n44)*d;
    te[11]=(n13*n22*n41-n12*n23*n41-n13*n21*n42+n11*n23*n42+n12*n21*n43-n11*n22*n43)*d;
    te[12]=t14*d;
    te[13]=(n13*n24*n31-n14*n23*n31+n14*n21*n33-n11*n24*n33-n13*n21*n34+n11*n23*n34)*d;
    te[14]=(n14*n22*n31-n12*n24*n31-n14*n21*n32+n11*n24*n32+n12*n21*n34-n11*n22*n34)*d;
    te[15]=(n12*n23*n31-n13*n22*n31+n13*n21*n32-n11*n23*n32-n12*n21*n33+n11*n22*n33)*d;
    return this;
  }

  // Transform a point (x,y,z) by this matrix, return [x,y,z]
  transformPoint(x, y, z) {
    const e = this.e;
    return [
      e[0]*x + e[4]*y + e[8]*z + e[12],
      e[1]*x + e[5]*y + e[9]*z + e[13],
      e[2]*x + e[6]*y + e[10]*z + e[14],
    ];
  }
}

// Three.js Spherical.setFromVector3: theta = atan2(x, z), phi = acos(y/r)
function cartesianToSpherical(x, y, z) {
  const r = Math.sqrt(x*x + y*y + z*z);
  if (r === 0) return { r: 0, theta: 0, phi: 0 };
  return {
    r,
    theta: Math.atan2(x, z),
    phi: Math.acos(Math.min(1, Math.max(-1, y / r))),
  };
}

// Each node is a Three.js Object3D: position (x,y,z), rotation (x,y,z radians),
// children. local = compose(position, rotation); world = parent.world · local.
class Node {
  constructor(name) {
    this.name = name;
    this.px = 0; this.py = 0; this.pz = 0;  // position
    this.rx = 0; this.ry = 0; this.rz = 0;  // rotation (radians)
    this.localMatrix = new Mat4();
    this.worldMatrix = new Mat4();
    this.children = [];
    this.parent = null;
    this.worldRotOverride = null;          // the engine Earth frame: [X, Y, Z] world-frame unit columns (see updateWorldMatrix)
  }

  addChild(child) {
    child.parent = this;
    this.children.push(child);
    return child;
  }

  updateWorldMatrix() {
    this.localMatrix.compose(this.px, this.py, this.pz, this.rx, this.ry, this.rz);
    // THE ENGINE EARTH FRAME (mirror of the browser's quaternion write): a node
    // carrying `worldRotOverride` takes that WORLD rotation exactly, position
    // kept — its local rotation becomes Rpᵀ·W with Rp the parent's world
    // rotation. The physics frame is PLACED from the engine; nothing else sets it.
    if (this.worldRotOverride) {
      const W = this.worldRotOverride;
      const e = this.localMatrix.e;
      if (this.parent) {
        const p = this.parent.worldMatrix.e;
        // local column j = Rpᵀ · W[j]   (Rp rows are p[0],p[4],p[8] / p[1],p[5],p[9] / p[2],p[6],p[10])
        for (let j = 0; j < 3; j++) {
          const w = W[j];
          e[4 * j]     = p[0] * w[0] + p[1] * w[1] + p[2] * w[2];
          e[4 * j + 1] = p[4] * w[0] + p[5] * w[1] + p[6] * w[2];
          e[4 * j + 2] = p[8] * w[0] + p[9] * w[1] + p[10] * w[2];
        }
      } else {
        for (let j = 0; j < 3; j++) { e[4 * j] = W[j][0]; e[4 * j + 1] = W[j][1]; e[4 * j + 2] = W[j][2]; }
      }
    }
    if (this.parent) {
      this.worldMatrix.multiplyMatrices(this.parent.worldMatrix, this.localMatrix);
    } else {
      this.worldMatrix.copy(this.localMatrix);
    }
    for (const child of this.children) child.updateWorldMatrix();
  }

  getWorldPosition() {
    return [this.worldMatrix.e[12], this.worldMatrix.e[13], this.worldMatrix.e[14]];
  }

  worldToLocal(wx, wy, wz) {
    const inv = new Mat4().getInverse(this.worldMatrix);
    return inv.transformPoint(wx, wy, wz);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// THE HIERARCHY — createPlanet's 3-level structure (src/script.js):
//   container — orbitTiltA/B as rotation.x/z, orbitCenter as position
//     └─ orbit  — rotation.y = θ for circular orbits
//        └─ pivot — position.x = radius
//        └─ rotationAxis — a SIBLING of pivot at the same position, plus the axial tilt
// ═══════════════════════════════════════════════════════════════════════════

const d2r = Math.PI / 180;

function makeObjectNodes(name, def) {
  const container = new Node(name + '.container');
  container.rx = (def.orbitTilta || 0) * d2r;
  container.rz = (def.orbitTiltb || 0) * d2r;
  container.px = def.orbitCentera || 0;
  container.py = def.orbitCenterc || 0;
  container.pz = def.orbitCenterb || 0;

  const orbit = new Node(name + '.orbit');
  container.addChild(orbit);

  const a = def.orbitSemiMajor !== undefined ? def.orbitSemiMajor : def.orbitRadius;
  const b = def.orbitSemiMinor !== undefined ? def.orbitSemiMinor : def.orbitRadius;
  const isEllipse = a !== b;

  const pivot = new Node(name + '.pivot');
  if (!isEllipse) {
    pivot.px = a;  // will be rotated by orbit.ry
  }
  orbit.addChild(pivot);

  const rotAxis = new Node(name + '.rotationAxis');
  rotAxis.rz = (def.tilt || 0) * d2r;
  if (def.tiltb) rotAxis.rx = def.tiltb * d2r;
  if (!isEllipse) {
    rotAxis.px = a;  // same position as pivot
  }
  orbit.addChild(rotAxis);

  return { container, orbit, pivot, rotAxis, a, b, isEllipse, def };
}

// ─── Scene time coordinate ↔ UT JD ──────────────────────────────────────────
// `pos` is the scene's position count from startmodelJD. Deep time: the package
// calendar's position table through deep-time.js (the INTEGRAL of the year of
// date — never a rate times a span, which doubles the accumulated drift exactly;
// plan 74 D). Snapshot mode: the linear J2000 form. The calendar answers at
// every finite JD (measured to both edges of the navigable domain and a million
// days beyond each), so the readers carry no fallback state.
const _SNAPSHOT_POS_PER_DAY = 1 / C.meanSolarYearDays;
function _posFromJDTools(jd) {
  if (!DEEP_TIME_ENABLED) return _SNAPSHOT_POS_PER_DAY * (jd - C.startmodelJD);
  const p = DT.posFromJD(jd);
  return p === null ? NaN : p;
}
function _jdFromPosTools(pos) {
  if (!DEEP_TIME_ENABLED) return C.startmodelJD + pos * C.meanSolarYearDays;
  const j = DT.jdFromPos(pos);
  return j === null ? NaN : j;
}

function buildSceneGraph() {
  const root = new Node('startingPoint');

  // ─── EARTH CHAIN ───────────────────────────────────────────────
  // The Earth wobble circle has radius 0: the wobble centre IS Earth, so every
  // instrument that reads "from the wobble centre" is Earth-frame by
  // construction (measured: a non-zero radius advanced the perihelion 8 % too
  // fast — anomalistic year 365.2611 d vs IAU 365.2596; from Earth the scene
  // reproduces IAU, 365.25962 d). The axis is ENGINE-PLACED every call, so the
  // def is the rest pose only. The world frame is the J2000 ecliptic (_chainR).
  const earthNodes = makeObjectNodes('earth', { orbitRadius: 0 });
  root.addChild(earthNodes.container);

  // The perihelion pair — ENGINE-PLACED: _applyEngineEarthFrame sets both nodes'
  // angles to the series' ϖ of date and the inner node's offset arm to the
  // series' e of date every call; they rest at zero with the J2000 eccentricity.
  const earthPeriPrec1 = makeObjectNodes('earthPerihelionPrecession1', { orbitRadius: 0 });
  earthNodes.pivot.addChild(earthPeriPrec1.container);
  const earthPeriPrec2 = makeObjectNodes('earthPerihelionPrecession2', {
    orbitRadius: 0,
    orbitCentera: -C.ASTRO_REFERENCE.earthEccentricityJ2000 * 100,   // the offset arm's rest pose
  });
  earthPeriPrec1.pivot.addChild(earthPeriPrec2.container);

  // |e| is frame-invariant: the barycenter node is the Sun's orbit centre itself.
  const barycenter = makeObjectNodes('barycenter', { orbitRadius: 0 });
  earthPeriPrec2.pivot.addChild(barycenter.container);

  // The Sun's wheel (under the barycenter): the radius is the scene's AU (100
  // units); the angle on it is set from the certified longitude every call.
  const sunNodes = makeObjectNodes('sun', { orbitRadius: 100 });
  barycenter.pivot.addChild(sunNodes.container);

  // ─── MOON CHAIN (under earth.pivot) ────────────────────────────
  // The five stack layers are ENGINE-PLACED from the lunar arguments (apsidal
  // θ = ϖ − 90°, canceller −θ, the inert pair 0, nodal θ = Ω − 180°; ϖ = L′ − M′,
  // Ω = L′ − F at the scene's TT) — the same arguments that place the rendered
  // Moon. The defs rest at zero.
  const moonApsidalPrec = makeObjectNodes('moonApsidalPrecession', {
    orbitRadius: -(C.moonDistance / C.currentAUDistance) * (C.moonOrbitalEccentricity * 100),   // the ring's eccentric offset a·e toward the apogee
  });
  earthNodes.pivot.addChild(moonApsidalPrec.container);
  const moonApsNodalPrec1 = makeObjectNodes('moonApsidalNodalPrecession1', { orbitRadius: 0 });
  moonApsidalPrec.pivot.addChild(moonApsNodalPrec1.container);
  const moonApsNodalPrec2 = makeObjectNodes('moonApsidalNodalPrecession2', { orbitRadius: 0 });
  moonApsNodalPrec1.pivot.addChild(moonApsNodalPrec2.container);
  const moonLunarLevel = makeObjectNodes('moonLunarLevelingCycle', { orbitRadius: 0 });
  moonApsNodalPrec2.pivot.addChild(moonLunarLevel.container);
  const moonNodalPrec = makeObjectNodes('moonNodalPrecession', { orbitRadius: 0 });   // the inclination tilt lives on the moon def, below this layer's spin, so the nodal spin regresses the plane
  moonLunarLevel.pivot.addChild(moonNodalPrec.container);

  // The Moon node — the ONE wheel this twin animates (moveModel): its angle is
  // the arguments' F on the scene's TT; the container's plane tilt (5.14°, below
  // the nodal spin) is re-placed from the chain's free inclination of date every
  // call. The certified override places the Moon's direction; this node's own
  // position is the twin's geometric pivot (the raw distAU).
  const moonNodes = makeObjectNodes('moon', {
    orbitRadius: (C.moonDistance / C.currentAUDistance) * 100,
    orbitTilta: Math.cos((-90 + 180) * d2r) * -C.moonEclipticInclinationJ2000,
    orbitTiltb: Math.sin((-90 + 180) * d2r) * -C.moonEclipticInclinationJ2000,
    speed: (Math.PI * 2) / (1 / (C.meanSolarYearDays / C.moonNodalMonth)),   // the draconitic-month clock (snapshot mode)
  });
  moonNodalPrec.pivot.addChild(moonNodes.container);

  // (The seven planets are placed from the Keplerian chain in
  // computePlanetPosition — sun + 100·R·helio — and have no wheels here.)

  return {
    root, earthNodes, sunNodes, moonNodes, barycenter,
    earthPeriPrec1, earthPeriPrec2,
    moonApsidalPrec, moonApsNodalPrec1, moonApsNodalPrec2,
    moonLunarLevel, moonNodalPrec,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// THE ONE-SOURCE MOVEMENT — Earth's ε(t), e(t), ϖ(t) and the frame of date from
// the SAME construction the browser runs (deep-orbital-history.js
// createOneSourceMovement: the banked engine series inside ±10 Myr, the deep
// mode tail beyond, α(t) on the composed precession). The model's own movement
// is the same factory on the same artifacts, but its surface publishes the
// scalars (earth.obliquityDeg, sceneObliquityDeg), not the sample the frame
// needs — so the twin binds the Node factory. The series artifact is a TRACKED
// file: its absence is a broken checkout, a loud error, never a different scene.
// ═══════════════════════════════════════════════════════════════════════════
let _osmInstance;   // undefined = unresolved · else {epsDeg, e, periOfDateDeg, sampleAt, …}
function _oneSourceM() {
  if (_osmInstance === undefined) {
    const M = require('./deep-orbital-history.js').createOneSourceMovement();
    if (!M) throw new Error('scene-graph: data/nbody-secular-series.json is absent — the one-source movement is the only Node scene (plan 06 item 3); restore the tracked artifact');
    _osmInstance = M;
  }
  return _osmInstance;
}

// ═══════════════════════════════════════════════════════════════════════════
// MOVE MODEL — the Moon node animated, the Earth frame placed
// ═══════════════════════════════════════════════════════════════════════════
// Every other wheel of the hierarchy rests at zero and is set by
// _applyEngineEarthFrame: the Sun's angle is the certified longitude's, and the
// planets are placed from the Keplerian chain in computePlanetPosition.
function moveModel(graph, pos) {
  const moon = graph.moonNodes;
  const jdUT = _jdFromPosTools(pos);
  // The Moon's in-plane angle: the arguments' F counted from the anchor on the
  // scene's TT (the Moon-chain layers and the override arguments run on ONE
  // clock — a UT convention here once made the ring lag the Moon by the
  // precession rate × ΔT at deep time); the draconitic clock in snapshot mode.
  let θ;
  if (DEEP_TIME_ENABLED) {
    const cyc = _mcArgF(C.startmodelYear, C.jdToYear(_jdTTToolsFromUT(jdUT)));
    θ = (cyc !== null ? cyc : 0) * 2 * Math.PI;
  } else {
    θ = moon.def.speed * pos;
  }
  // The Meeus Ch. 47 series (ONE home @essrt/physics/moon/series) at the scene's
  // TT days from J2000: the longitude excess on the wheel, and the series'
  // longitude, latitude and distance stored for the RA/Dec override. The series
  // distance is the recession-scaled one already (fullDistanceKm).
  const sr = _moonSeriesM().sceneEvalAt(_jdTTToolsFromUT(jdUT) - C.j2000JD);
  θ += sr.thetaAddRad;
  moon._meeusLatDeg = sr.latDeg;
  moon._meeusLonDeg = sr.lonDeg;
  moon._meeusT = sr.T;
  moon._meeusDistKm = sr.distKm;
  moon.orbit.ry = θ;

  // The Earth frame — sun plane, apsidal wheel, Sun and axis, the Moon stack —
  // placed from the engine at the frame's UT JD.
  _applyEngineEarthFrame(graph, jdUT);
}

// Cache the scene graph (built once, reused)
let _graph = null;
function getGraph() {
  if (!_graph) _graph = buildSceneGraph();
  return _graph;
}

// ── The Keplerian planet chain (the ONLY planet path) ── the seven planets from
// the engine-D-driven chain (tools/lib/keplerian-chain.js — anchors + era-typed
// window rates, ALL from the governed artifact); Earth, Moon and Sun stay on the
// engine-K hierarchy. The chain renders the engine raw — no observation-fitted
// correction rides it. R — the scene's world frame — is the J2000 ecliptic,
// ONE home @essrt/physics earth/frame-of-date: world Y the J2000 ecliptic pole,
// the J2000 equinox along world +X (azimuth 90°). Everything of date is placed
// THROUGH R by _applyEngineEarthFrame, so every physical reading taken in the
// placed Earth frame is R-invariant; only the view is R (docs/41).
const CHAIN_PLANETS = new Set(['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);
let _chainChains = null;
const _chainR = _FRAME.computeSceneWorldFrameJ2000();
function _chainHelioAU(target, jd) {
  if (!_chainChains) _chainChains = KC.buildPlanetChainsFromArtifact();
  // The chain's argument is dynamical time — the ONE engine year (true TT,
  // Julian from J2000.0 TT = the KC anchor; browser twin _chainElementsOfDate
  // identical). At UT the planets lagged the Sun by ΔT of mean motion
  // (Mercury 9″ at 2000, 0.8° at −500).
  const year = _osmYearForJD(jd);
  let el = KC.computePlanetElementsAtYear(year, _chainChains[target], _chainChains);
  // Beyond a planet's measured handover boundary the secular elements
  // substitute from the banked engine series (the SAME @essrt/physics module
  // the browser runs); inside the boundary this is a no-op. The browser
  // ADDITIONALLY applies the relative-plane DISPLAY rotation; this twin stays
  // in the raw engine J2000 frame — the physics content, not the display.
  const ov = KC.secularSeriesOverride();
  if (ov) el = ov.applyToElements(target, year, el);
  const p = KC.computeHeliocentricEclipticFromElements(el);
  return [p.xAU, p.yAU, p.zAU];
}

// ═══════════════════════════════════════════════════════════════════════════
// THE EARTH FRAME FROM THE ENGINE (plan 06; mirror of src/script.js
// _applyEngineEarthFrame — identical ops). The physics frame is PLACED, not
// corrected:
//   • the sun plane — the perihelion wheel's container takes the world
//     rotation [X = ĝ, Y = n̂, Z = ĝ × n̂] (equinox, ecliptic pole of date);
//     the outer/inner apsidal wheels turn ±ϖ(t) so the offset arm −e(t)·û(ϖ)
//     points where the engine says; the Sun rides the wheel at the angle that
//     realizes the CERTIFIED longitude on the offset circle (exact, no scene read);
//   • the axis — rotAxis takes [X = ŝ × ĝ, Y = ŝ, Z = ĝ]: RA 0 IS the equinox
//     of date, the pole IS the engine's spin axis;
//   • the Moon stack's base — the LAPLACE PLANE of date (plan 31 A2), and the
//     stack's layers from the lunar arguments.
// One clock: true TT for the year the engine is sampled at and for the
// certified longitude (the finder-axis API plus the bridge). Measured before
// this: the sun plane and the RA frame's ecliptic parted by 20.5″ at J2000 and
// 10′ at −3000, the rendered Sun ∓19″ in declination against Horizons at the
// 2000 equinoxes — docs/41.
// ═══════════════════════════════════════════════════════════════════════════
/** The Laplace plane's tilt from the ecliptic of date, degrees (the series' anchor × the chain's shape). @param {number} jdUT */
function _moonPlaneTiltDegAtJDTools(jdUT) {
  if (!DEEP_TIME_ENABLED) return _PLANE.LUNAR_PLANE_TILT_ANCHOR_DEG;
  const ps = _lunarPlaneScalesAtAgeTools()((2000 - _osmYearForJD(jdUT)) / 1e6);
  return _PLANE.LUNAR_PLANE_TILT_ANCHOR_DEG * (ps ? ps.tiltShape : 1);
}
/** The Moon's free inclination to its Laplace plane of date, degrees (the chain's derived history). @param {number} jdUT */
function _moonFreeInclinationDegAtJDTools(jdUT) {
  if (!DEEP_TIME_ENABLED) return C.moonEclipticInclinationJ2000;
  return DT.meanLunarFreeInclinationDegAtAge((2000 - _osmYearForJD(jdUT)) / 1e6) ?? C.moonEclipticInclinationJ2000;
}
/** The scene's ε at an engine year: the hybrid inside its domain, the cited mean with the hybrid's
 *  wobble beyond (C¹ hand-over) — the model's own published surface (ONE home earth/scene-obliquity).
 *  @param {number} year @param {number} epsHybridDeg */
function _sceneEpsTargetDegTools(year, epsHybridDeg) {
  if (_SCENE_EPS.sceneObliquityHandoverWeight(year, MODEL.earth.obliquityHybridDomainYears) === 0) return epsHybridDeg;
  return MODEL.earth.sceneObliquityDeg(year);
}
/** The one-source sample with the scene's ε in the hybrid's place (the sample itself inside the domain). @param {number} year @param {any} smp */
function _sceneFrameSampleTools(year, smp) {
  const eps = _sceneEpsTargetDegTools(year, smp.epsDeg);
  return eps === smp.epsDeg ? smp : { ...smp, epsDeg: eps };
}
function _applyEngineEarthFrame(graph, jdUT) {
  const R = _chainR;
  // One clock, one argument: the engine year (_osmYearForJD) — the sampler's
  // coordinate is JULIAN years from J2000 TT; the SI-year counter sits 10.3 d
  // off at J2000 and fed to an ABSOLUTE equinox longitude it rotated the whole
  // frame of date by 1.417″ against the J2000 pose (measured).
  const year = _osmYearForJD(jdUT);
  const smp = _oneSourceM().sampleAt(year);
  // the axis takes the SCENE's ε — the API's rule beyond the hybrid's domain
  const F = _FRAME.computeEarthFrameOfDate(_sceneFrameSampleTools(year, smp));
  const toW = (v) => [
    R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2],
    R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2],
    R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2],
  ];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const n = toW(F.n), g = toW(F.g), s = toW(F.s);
  // the sun plane and the apsidal wheel. periOfDateDeg is EARTH's heliocentric
  // perihelion; the geocentric Sun's perihelion is +180°, and the wheel's arm
  // −e·û(θ_p1) must put the orbit centre toward the Sun's APHELION (measured:
  // the other sign leaves the Sun's direction exact but swaps its distance —
  // the planets, placed about that Sun, then read ~1° off).
  graph.earthPeriPrec1.container.worldRotOverride = [g, n, cross(g, n)];
  // the Moon stack's base — the ecliptic OF DATE (pole n, equinox g) turned about
  // the equinox line ĝ by the Laplace tilt the rendered Moon's latitude rides
  // (ONE home moon/plane-of-date; the pole leans toward longitude 90°): 8″ today,
  // 11.8° at the edge; the stack's longitude zero is the scene convention's
  // quarter turn from ĝ (basis [X = n̂ × ĝ, Y = n̂, Z = ĝ]). The Moon container's
  // tilt is the chain's free inclination of date (5.16° today, 16° at the edge).
  const thL = _moonPlaneTiltDegAtJDTools(jdUT) * d2r, cL = Math.cos(thL), sL = Math.sin(thL);
  const X = cross(n, g);
  const XL = [X[0] * cL - n[0] * sL, X[1] * cL - n[1] * sL, X[2] * cL - n[2] * sL];
  const NL = [n[0] * cL + X[0] * sL, n[1] * cL + X[1] * sL, n[2] * cL + X[2] * sL];
  graph.moonApsidalPrec.container.worldRotOverride = [XL, NL, g];
  graph.moonNodes.container.rz = -_moonFreeInclinationDegAtJDTools(jdUT) * d2r;
  // the Moon RING's stack layers from the lunar arguments: in the stack's basis a
  // layer angle θ carries the longitude 90° + θ, the apsidal arm −a·e·X̂ points at
  // the apogee, and the Moon def's fixed tilt puts the ascending node at
  // longitude 180° under zero stack rotation (measured on this twin: the fitted
  // J2000 phases read the Meeus ϖ/Ω to 0.006° through exactly these relations).
  // The clock is the override's — true TT (bridge + curve).
  const margs = _moonArgsAtTools(_jdTTToolsFromUT(jdUT));
  const thApsidal = (margs.Lp - margs.Mp) * d2r - Math.PI / 2;   // perigee at ϖ = L′ − M′
  graph.moonApsidalPrec.orbit.ry = thApsidal;
  graph.moonApsNodalPrec1.orbit.ry = 0;
  graph.moonApsNodalPrec2.orbit.ry = 0;
  graph.moonLunarLevel.orbit.ry = -thApsidal;                      // the canceller: the nodal layer's zero is the base's
  graph.moonNodalPrec.orbit.ry = (margs.Lp - margs.F) * d2r - Math.PI;   // ascending node at Ω = L′ − F
  const peri = (smp.periOfDateDeg + 180) * d2r;
  graph.earthPeriPrec1.orbit.ry = peri;
  graph.earthPeriPrec2.orbit.ry = -peri;
  graph.earthPeriPrec2.container.px = -smp.e * 100;
  // the Sun at the certified longitude (true TT: the finder-axis API adds the curve, the bridge is ours)
  const lam = MODEL.eclipse.sunLonCompletedDegAtJD(_finderAxisJdTools(jdUT)) * d2r;
  graph.sunNodes.orbit.ry = _FRAME.solveWheelAngleForLongitude(lam, smp.e, peri);
  // the axis
  graph.earthNodes.rotAxis.worldRotOverride = [cross(s, g), s, g];
  graph.root.updateWorldMatrix();
}

/**
 * Compute geocentric RA/Dec for a planet, the Moon or the Sun at a UT Julian Day.
 *
 * @param {string} target - 'mercury','venus','mars','jupiter','saturn','uranus','neptune','moon','sun'
 * @param {number} jd - Julian Day number (UT)
 * @returns {{ ra: number, dec: number, distAU: number, sunDistAU: number, meeusDistKm: (number|undefined) }}
 *   ra/dec in radians (Three.js spherical convention: theta/phi)
 */
function computePlanetPosition(target, jd) {
  const graph = getGraph();
  moveModel(graph, _posFromJDTools(jd));

  const earthRotAxisWP = graph.earthNodes.rotAxis.getWorldPosition();

  let targetWP;
  if (target === 'moon') {
    targetWP = graph.moonNodes.pivot.getWorldPosition();
  } else if (target === 'sun') {
    targetWP = graph.sunNodes.pivot.getWorldPosition();
  } else {
    if (!CHAIN_PLANETS.has(target)) throw new Error(`Unknown target: ${target}`);
    // engine-D-driven position: sun + 100·R·helio (scene units, 100/AU), with
    // LIGHT-TIME (astrometric; the uncorrected gap decoded exactly as motion ×
    // delay): re-evaluate the planet at jd − τ, τ = geocentric distance / c —
    // c and AU from the model's single homes.
    const R = _chainR;
    const sun = graph.sunNodes.pivot.getWorldPosition();
    const toWorld = (hv) => [
      sun[0] + 100 * (R[0][0] * hv[0] + R[0][1] * hv[1] + R[0][2] * hv[2]),
      sun[1] + 100 * (R[1][0] * hv[0] + R[1][1] * hv[1] + R[1][2] * hv[2]),
      sun[2] + 100 * (R[2][0] * hv[0] + R[2][1] * hv[1] + R[2][2] * hv[2]),
    ];
    const wp = toWorld(_chainHelioAU(target, jd));
    const dKm = Math.hypot(wp[0] - earthRotAxisWP[0], wp[1] - earthRotAxisWP[1], wp[2] - earthRotAxisWP[2]) / 100 * C.currentAUDistance;
    const tauDays = dKm / C.speedOfLight / 86400;
    targetWP = toWorld(_chainHelioAU(target, jd - tauDays));
  }

  const sunWP = graph.sunNodes.pivot.getWorldPosition();

  const dx = targetWP[0] - earthRotAxisWP[0];
  const dy = targetWP[1] - earthRotAxisWP[1];
  const dz = targetWP[2] - earthRotAxisWP[2];
  const distAU = Math.sqrt(dx*dx + dy*dy + dz*dz) / 100;

  const sdx = targetWP[0] - sunWP[0];
  const sdy = targetWP[1] - sunWP[1];
  const sdz = targetWP[2] - sunWP[2];
  const sunDistAU = Math.sqrt(sdx*sdx + sdy*sdy + sdz*sdz) / 100;

  // Into Earth's equatorial frame (earth.rotationAxis.worldToLocal in script.js), then spherical
  const local = graph.earthNodes.rotAxis.worldToLocal(targetWP[0], targetWP[1], targetWP[2]);
  const sph = cartesianToSpherical(local[0], local[1], local[2]);

  // The Moon's RA/Dec are the series' (ecliptic → equatorial, aberration; ONE home
  // @essrt/physics/moon/apparent) on the PUBLISHED ε at the engine year — the Moon's
  // ecl→eq conversion had ridden the UT-year ε once, 0.16° from the rendered axis at −5.34 Myr.
  if (target === 'moon') {
    const _ov = _moonApparentM().overrideRaDec({
      lonDeg: graph.moonNodes._meeusLonDeg,
      betRad: graph.moonNodes._meeusLatDeg * d2r,
      meeusT: graph.moonNodes._meeusT,
      obliquityDeg: _oneSourceM().epsDeg(_osmYearForJD(jd)),
    });
    sph.theta = _ov.raRad;
    sph.phi = Math.PI / 2 - _ov.decRad;
  }

  return {
    ra: sph.theta,   // radians
    dec: sph.phi,    // radians (Three.js phi convention)
    distAU,
    sunDistAU,
    // Moon only: the SERIES distance the browser places the Moon at (km). distAU
    // above stays the raw pivot distance — pair angles with THIS for any
    // override-vs-ring comparison.
    meeusDistKm: target === 'moon' ? graph.moonNodes._meeusDistKm : undefined,
  };
}

/**
 * Convert Three.js spherical dec (phi) to standard declination in degrees.
 * phi in [0, π] → dec in [-90°, +90°]
 */
function phiToDecDeg(phi) {
  const decRad = (phi <= 0) ? phi + Math.PI / 2 : Math.PI / 2 - phi;
  return decRad * (180 / Math.PI);
}

/**
 * Convert Three.js spherical RA (theta) to degrees [0, 360).
 */
function thetaToRaDeg(theta) {
  const deg = theta * (180 / Math.PI);
  return ((deg % 360) + 360) % 360;
}

// ═══════════════════════════════════════════════════════════════════════════
// FAST SUN POSITION — the Earth frame placed, the Moon left as it stands.
// ~5–10× faster than computePlanetPosition('sun', jd); the cardinal-point and
// year-length exporters scan the Sun's RA with it at high frequency.
// ═══════════════════════════════════════════════════════════════════════════

function computeSunPositionFast(jd) {
  const graph = getGraph();
  // The fast path rides the SAME engine Earth frame as the full scene — sun
  // plane, apsidal wheel, the Sun at the certified longitude, the axis
  // (measured: the bare wheel Sun sat 8–18″ from the scene Sun in 2000).
  _applyEngineEarthFrame(graph, jd);

  const earthRotAxisWP = graph.earthNodes.rotAxis.getWorldPosition();
  const sunWP = graph.sunNodes.pivot.getWorldPosition();

  const dx = sunWP[0] - earthRotAxisWP[0];
  const dy = sunWP[1] - earthRotAxisWP[1];
  const dz = sunWP[2] - earthRotAxisWP[2];
  const distAU = Math.sqrt(dx*dx + dy*dy + dz*dz) / 100;

  const local = graph.earthNodes.rotAxis.worldToLocal(sunWP[0], sunWP[1], sunWP[2]);
  const sph = cartesianToSpherical(local[0], local[1], local[2]);

  // World-angle (sidereal position) and wobble-centre distance
  let worldAngle = Math.atan2(sunWP[2], sunWP[0]) * 180 / Math.PI;
  worldAngle = ((worldAngle % 360) + 360) % 360;
  const wobbleDistAU = Math.sqrt(sunWP[0]*sunWP[0] + sunWP[1]*sunWP[1] + sunWP[2]*sunWP[2]) / 100;

  return { ra: sph.theta, dec: sph.phi, distAU, sunDistAU: distAU, worldAngle, wobbleDistAU };
}

module.exports = {
  computePlanetPosition,
  computeSunPositionFast,
  phiToDecDeg,
  thetaToRaDeg,
  // research probes
  _getGraphForProbe: () => getGraph(),   // the internal graph AFTER a computePlanetPosition call
  _injectKeplerChains: (chains) => { _chainChains = chains; },   // override the chain path's chains (null → reload from the artifact; k46c-scene-share.mjs)
  _moonSeriesForProbe: () => _moonSeriesM(),   // the shared Meeus series (incl. the truncated eclipse-finder forms) — the eclipse audit, the parity test
  // The Moon SERIES inputs at a UT JD (lon/lat deg, dist km) — the cross-engine gate's Moon rows.
  moonSeriesInputsAt: (jd) => { computePlanetPosition('moon', jd); const n = getGraph().moonNodes; return { lonDeg: n._meeusLonDeg, latDeg: n._meeusLatDeg, distKm: n._meeusDistKm }; },
};
