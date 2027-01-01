/**
 * Solar-eclipse shadow geometry — the location tier (20.3g).
 *
 * Instantaneous shadow-axis evaluation on the FULL shared series (no
 * precomputed polynomial elements): at any JD(UT) the geocentric Sun and
 * Moon are placed in the equatorial-of-date frame, the umbra axis is
 * intersected with the ellipsoid, and observer local circumstances follow
 * from the observer's perpendicular offset to the axis versus the
 * penumbra/umbra cone radii at the observer's axial plane.
 *
 * THE TWO AXIS CONVENTIONS (both measured against the 15 NASA path-table
 * centerline points, tools/verify/eclipse-audit.js `centerlines`; the raw
 * finder chain read ~61″ shadow-plane, this chain 6.3″ mean / 9.1″ max —
 * within every NASA path half-width):
 *
 *  1. TT bridge. The framework ΔT curve is ZEROED AT J2000 by construction
 *     (it integrates LOD excess from the epoch anchor); the model's
 *     absolute ΔT is deltaTStart + curve — exactly how every other
 *     consumer reads it (the browser accumulator, Meeus geometry, the ΔT
 *     charts; deltaTStart is the joint-world trend anchor, deliberately
 *     ~8 s below the IERS instantaneous 63.6 s — the industrial-era
 *     acceleration the cyclic model does not capture). The eclipse
 *     FINDERS deliberately stay on the zeroed convention — their fitted
 *     anchors (SUN_HARMONICS, canon statistics) were produced through it,
 *     and eclipse TIMING is elongation-class, where the convention
 *     cancels against the fitted phases. GROUND LOCATION is absolute: the
 *     Earth-fixed frame rides true UT rotation, so the bodies are
 *     evaluated at the model's absolute TT. ttBridgeSeconds = deltaTStart
 *     (no new constant; measured BETTER on the NASA reference points than
 *     the observed 63.8/64.2 s — mean 6.3″ vs 7.3″). ~34″ of the raw
 *     offset.
 *
 *  2. Full series, not the truncated finder forms. truncatedBetaDeg omits
 *     the −2235·sin(Lp) latitude family (~8″) and both truncated forms omit
 *     the derived series-extension tail — deliberate for the certified
 *     finder statistics (knife-edge canon events), required here. The
 *     injected moonFullAtDaysTT is the series' sceneEvalAt — the same
 *     evaluation the browser scene ships (the extension inside it: one scene
 *     Moon).
 *
 * APPARENT PLACES (measured — the cancellation the I2 Sun exposed): both bodies are evaluated mean-of-date (nutation is a common
 * rotation of Sun and Moon and cancels in the elongation) but with their
 * PLANETARY ABERRATION: the Sun's derived κ = 2π a/(c T_sid √(1−e²))
 * (≈20.5″, the light-time of a source at rest in the barycentric frame) and
 * the Moon's RELATIVE light-time (its geocentric motion during dist/c,
 * ≈0.7″). For a body co-moving with the observer the stellar aberration
 * cancels against its barycentric light-time displacement — Horizons'
 * apparent Moon coincides with the geometric Moon to that 0.7″ (the
 * truncated series + extension read −1.0″ ± 1.5″ against it over
 * 1970–2049, flat in elongation) — so "aberrate both bodies, it cancels at
 * syzygy" (the former round-3 reasoning) was the wrong physics: it held the
 * Moon 20.5″ from its apparent place, and the fitted moonMeeusLpCorrection
 * (+32.75″ = κ + the Sun's then-missing long inequality + the trend-ΔT
 * offset) absorbed it. That anchor is retired (0) with the Sun's κ applied
 * here. The mean sidereal time of the Earth-fixed mapping pairs with the
 * mean equinox of the body longitudes as before.
 *
 * The remaining centerline residual on NASA's UT instants (2–5″ in
 * 1999–2026) is the model's TREND ΔT against the observed one (9.5 s below
 * IERS at 2000, 2.9 s at 2024, × the Moon's 0.55″/s) — a ΔT-convention
 * floor, never to be fitted here.
 *
 * The scene-umbra conventions (THREE scaffold navigation) never enter this
 * package (§2h) — this is an independent construction on the shared
 * series, cross-checked against the scene twins through the same NASA
 * reference points.
 */

'use strict';

const { wrap180 } = require('../math/angles.cjs');
const { umbraRadiusKm, penumbraRadiusKm } = require('./shadow-cone.cjs');

/**
 * @typedef {Object} BesselianDeps
 * @property {(dDaysTT: number) => {lonDeg: number, latDeg: number, distKm: number}} moonFullAtDaysTT
 *   full-series Moon: ecliptic-of-date longitude/latitude (deg) + distance (km), TT axis (days since J2000)
 * @property {(jdUT: number) => number} sunLonDegAt - geometric mean sun longitude (deg), JD(UT) axis with the finder's internal ΔT
 * @property {(T: number) => number} sunCompletionDeg - planetary completion (deg) at T centuries TT, SUBTRACTED from the finder sun (see eclipse/sun-planetary-completion.cjs; the finders deliberately stay without it — their fitted anchors and certified canon statistics were produced on the bare form, and elongation-class timing absorbs the omission into the fitted phases)
 * @property {(year: number) => number} sunAberrationDegAt - the Sun's derived planetary aberration κ (deg) at calendar year, SUBTRACTED from the geometric Sun longitude (the apparent Sun; see the header)
 * @property {(jd: number) => number} deltaTSecondsAt - framework ΔT (J2000-zeroed convention)
 * @property {(year: number) => number} obliquityDegAt - framework obliquity (deg) at calendar year
 * @property {(year: number) => number} eccentricityAt - framework Earth-orbit eccentricity at calendar year
 * @property {(year: number) => number} perihelionLongitudeDegAt - framework perihelion longitude (deg) at calendar year
 * @property {(jd: number) => number} yearFromJD - the ENGINE year of the UT JD (the TT Julian year from J2000 — the one axis every of-date read takes; a label year parted from it by 1.3 Gyr at the genesis)
 * @property {(year: number) => number} sunMeanLongitudeDegAt - the Sun's TROPICAL mean longitude of date, degrees (mod 360), at the engine year — the banked table (model/sun-mean-longitude.js); the mean Sun whose hour angle the UT axis counts (the GMST below)
 * @property {{ j2000JD: number, julianCenturyDays: number, earthDiameterKm: number,
 *   moonDiameterKm: number, sunDiameterKm: number, sunDistanceKm: number,
 *   earthFlatteningInverse: number, ttBridgeSeconds: number,
 *   gmstMeanSiderealT0Deg: number, speedOfLightKmS: number }} constants
 */

/** Mean sidereal time at Greenwich, degrees (mean equinox of date — pairs with
 *  the mean-of-date body longitudes). THE ONE GMST of the model: the eclipse
 *  location tier, the API's observer tier, the eclipse and lunar audits, the
 *  drawn Earth's spin and the browser's diagnostics all read it.
 *
 *  Newcomb's definition on the model's OWN mean Sun (doc 111 §1.51): the UT
 *  axis counts SOLAR DAYS OF DATE (§1.36), so the mean Sun's hour angle is
 *  360° per UT day by construction and the sidereal angle is
 *
 *      GMST(jdUT) = T₀ + 360°·(jdUT − J2000) + [L(t) − L(t₀)]
 *
 *  with L the Sun's tropical mean longitude of date at the engine year t of
 *  the UT instant (the banked table, its own slice) and T₀ the IAU J2000
 *  sidereal time — the ONE measured anchor (T₀ − (L₀ − κ_aberration) = 0.53″).
 *  Its rate per solar day is 360°·(1 + 1/Y(t)), Y the tropical year in solar
 *  days of date: the published sidereal day of date (`lengths.siderealDaySeconds`,
 *  LOD·Y/(Y + 1)) by the same law — the drawn spin, the umbra's longitude and
 *  the published day are one quantity, bounded to the genesis edge.
 *
 *  It replaces the IAU 1982 polynomial (T₀ + rate·d + 1.39656″·T² on a
 *  J2000-frozen rate — 270° mod 360 at −1 Myr), now the REFEREE of
 *  `tools/verify/gmst-of-date.js`: the two agree to 0.3″ at 2026 and part by
 *  124″ (8 s of time, 0.03° of longitude) at −135 and 58 s at −3000 — IAU UT1
 *  is linear in the Earth rotation angle, mean solar time is not: 0.3″·T², a
 *  convention the ΔT record cannot resolve. The gate also reads the
 *  non-rotating origin transported on the model's own frames of date against
 *  the IAU 2006 polynomial (0.1″ over the audit window, nothing fitted).
 *  @param {number} jdUT
 *  @param {{ j2000JD: number, gmstMeanSiderealT0Deg: number }} K
 *  @param {(jdUT: number) => number} sunMeanLongitudeDegAtJD the mean Sun's tropical longitude at the UT JD, degrees (mod 360)
 *  @param {number} sunMeanLongitudeJ2000Deg the same function at K.j2000JD (memoised by the caller)
 *  @returns {number} */
function computeGmstDeg(jdUT, K, sunMeanLongitudeDegAtJD, sunMeanLongitudeJ2000Deg) {
  const d = jdUT - K.j2000JD;
  const dayFrac = d - Math.floor(d);   // 360°·d reduced before the multiply: the UT JD's own grain, not 360× it
  const dL = sunMeanLongitudeDegAtJD(jdUT) - sunMeanLongitudeJ2000Deg;
  return ((K.gmstMeanSiderealT0Deg + 360 * dayFrac + dL) % 360 + 360) % 360;
}

/** @param {BesselianDeps} deps */
function createBesselian(deps) {
  const K = deps.constants;
  const D2R = Math.PI / 180;
  const R_E_KM = K.earthDiameterKm / 2;
  const R_SUN_KM = K.sunDiameterKm / 2;
  const R_MOON_KM = K.moonDiameterKm / 2;
  const F = 1 / K.earthFlatteningInverse;

  /** the mean Sun's tropical longitude at the UT JD — read at the ENGINE year of the instant (deps.yearFromJD)
   *  @param {number} jdUT @returns {number} */
  const sunMeanLongitudeDegAtJD = (jdUT) => deps.sunMeanLongitudeDegAt(deps.yearFromJD(jdUT));
  /** @type {number|undefined} */
  let sunMeanLongitudeJ2000Memo;
  /** @param {number} jdUT @returns {number} */
  const gmstDeg = (jdUT) => {
    if (sunMeanLongitudeJ2000Memo === undefined) sunMeanLongitudeJ2000Memo = sunMeanLongitudeDegAtJD(K.j2000JD);
    return computeGmstDeg(jdUT, K, sunMeanLongitudeDegAtJD, sunMeanLongitudeJ2000Memo);
  };

  /** Ecliptic-of-date → equatorial-of-date vector (km).
   *  @param {number} lonDeg @param {number} betDeg @param {number} distKm
   *  @param {number} epsRad @returns {[number, number, number]} */
  function eclToEq(lonDeg, betDeg, distKm, epsRad) {
    const lam = lonDeg * D2R, bet = betDeg * D2R;
    const x = Math.cos(bet) * Math.cos(lam);
    const y = Math.cos(bet) * Math.sin(lam) * Math.cos(epsRad) - Math.sin(bet) * Math.sin(epsRad);
    const z = Math.cos(bet) * Math.sin(lam) * Math.sin(epsRad) + Math.sin(bet) * Math.cos(epsRad);
    return [distKm * x, distKm * y, distKm * z];
  }

  /** Elliptical Sun distance — FRAMEWORK-NATIVE: the model's own
   *  eccentricity and perihelion longitude of date close the ellipse, with
   *  the true anomaly from the
   *  already-computed sun longitude (v = λ − (ϖ + 180°), geocentric-perigee
   *  convention). Agrees with the Meeus Ch. 25 polynomial to ±0.001% over a
   *  year, with no fitted external coefficients, and stays honest at deep
   *  time (e and ϖ evolve with the model). The distance is LOAD-BEARING for
   *  the umbral cone radius — a small difference of large terms: the
   *  mean-AU approximation's ±1.7% seasonal error became tens of percent of
   *  umbra radius (measured: Carbondale 2017 central duration 95 s vs the
   *  real 158 s; elliptical gives 157 s).
   *  @param {number} year @param {number} sunLonDeg @returns {number} km */
  function sunDistanceKm(year, sunLonDeg) {
    const e = deps.eccentricityAt(year);
    const v = (sunLonDeg - (deps.perihelionLongitudeDegAt(year) + 180)) * D2R;
    return K.sunDistanceKm * (1 - e * e) / (1 + e * Math.cos(v));
  }

  /** Sun and Moon geocentric equatorial-of-date vectors at true TT.
   *  @param {number} jdUT @returns {{S: [number,number,number], M: [number,number,number]}} */
  function bodiesAt(jdUT) {
    const jb = jdUT + K.ttBridgeSeconds / 86400;          // finder-axis input → its internal ΔT lands on true TT
    const year = deps.yearFromJD(jb);
    const eps = deps.obliquityDegAt(year) * D2R;
    const dTT = (jb - K.j2000JD) + deps.deltaTSecondsAt(jb) / 86400;
    // the APPARENT Sun: geometric completed longitude minus its derived aberration κ
    const sunLon = deps.sunLonDegAt(jb) - deps.sunCompletionDeg(dTT / K.julianCenturyDays) - deps.sunAberrationDegAt(year);
    // the APPARENT Moon: the geometric series displaced by its RELATIVE light-time —
    // the Moon's own geocentric motion (central difference, a point rate at this
    // instant, never a mean rate × span) during τ = dist/c
    const moon = deps.moonFullAtDaysTT(dTT);
    const H_DAYS = 0.02;
    const dLon = deps.moonFullAtDaysTT(dTT + H_DAYS).lonDeg - deps.moonFullAtDaysTT(dTT - H_DAYS).lonDeg;
    const moonRateDegPerDay = wrap180(dLon) / (2 * H_DAYS);
    const tauDays = moon.distKm / K.speedOfLightKmS / 86400;
    return {
      S: eclToEq(sunLon, 0, sunDistanceKm(year, sunLon), eps),
      M: eclToEq(moon.lonDeg - moonRateDegPerDay * tauDays, moon.latDeg, moon.distKm, eps),
    };
  }

  /** Umbra-axis ground intersection at JD(UT): geodetic latitude, east
   *  longitude — or null when the axis misses the ellipsoid.
   *  EXACT axis ∩ ellipsoid: scaling z by 1/(1−f) turns the WGS84 quadric
   *  into a sphere of radius R_E. The earlier R_E-SPHERE intersection put
   *  the hit up to R_E·f·sin²φ ≈ 21 km above the true surface, and the
   *  offset projects into the shadow-plane metric as ~height·cos(alt) —
   *  a latitude/sun-altitude-correlated phantom error (measured: 2021
   *  Antarctica 12.8″ → 6.9″, 2008 Arctic 7.3″ → 1.6″, 2026 Iberia
   *  low-sun 4.4″ → 1.2″; NASA path tables are ellipsoid-based). The
   *  geodetic latitude is then exact for the on-surface point:
   *  tan φ = z / ((1−f)²·ρ).
   *  @param {number} jdUT @returns {{latDeg: number, lonDeg: number} | null} */
  function umbraGroundAt(jdUT) {
    const { S, M } = bodiesAt(jdUT);
    const dv = [M[0] - S[0], M[1] - S[1], M[2] - S[2]];
    const dl = Math.hypot(dv[0], dv[1], dv[2]);
    const d = [dv[0] / dl, dv[1] / dl, dv[2] / dl];
    const w = 1 / (1 - F);
    const Ms = [M[0], M[1], M[2] * w], ds = [d[0], d[1], d[2] * w];
    const A = ds[0] * ds[0] + ds[1] * ds[1] + ds[2] * ds[2];
    const B = Ms[0] * ds[0] + Ms[1] * ds[1] + Ms[2] * ds[2];
    const Cq = Ms[0] * Ms[0] + Ms[1] * Ms[1] + Ms[2] * Ms[2] - R_E_KM * R_E_KM;
    const disc = B * B - A * Cq;
    if (disc < 0) return null;
    const s = (-B - Math.sqrt(disc)) / A;
    // The hit must lie BEYOND the Moon along Sun→Moon (s > 0). At a lunar eclipse the Earth
    // sits before the Moon on that line, both roots are negative and the near one is the
    // SUNLIT face — the always-on umbra disc drew the Moon's umbra there at every lunar
    // eclipse (2025-09-07 total: 8°S 101°W; doc 111 §1.33).
    if (s < 0) return null;
    const hit = [M[0] + s * d[0], M[1] + s * d[1], M[2] + s * d[2]];
    const rho = Math.hypot(hit[0], hit[1]);
    const latDeg = Math.atan2(hit[2], (1 - F) * (1 - F) * rho) / D2R;
    let lonDeg = Math.atan2(hit[1], hit[0]) / D2R - gmstDeg(jdUT);
    lonDeg = ((lonDeg + 540) % 360) - 180;
    return { latDeg, lonDeg };
  }

  /** Observer geocentric position in the equatorial-of-date frame (km).
   *  Geodetic latitude on the ellipsoid (sea level).
   *  @param {number} jdUT @param {number} latDeg @param {number} lonDeg
   *  @returns {[number, number, number]} */
  function observerVec(jdUT, latDeg, lonDeg) {
    const u = Math.atan((1 - F) * Math.tan(latDeg * D2R));     // reduced latitude
    const rho = [Math.cos(u), (1 - F) * Math.sin(u)];          // [equatorial, polar] components / R_E
    const lst = (gmstDeg(jdUT) + lonDeg) * D2R;                // local mean sidereal angle
    return [
      R_E_KM * rho[0] * Math.cos(lst),
      R_E_KM * rho[0] * Math.sin(lst),
      R_E_KM * rho[1],
    ];
  }

  /**
   * Instantaneous shadow state at the observer: perpendicular offset from
   * the axis vs cone radii at the observer's axial plane.
   * @param {number} jdUT @param {number} latDeg @param {number} lonDeg
   * @returns {{offsetKm: number, penumbraKm: number, umbraKm: number, magnitude: number}}
   *   umbraKm is SIGNED: positive = annular (beyond the umbral vertex),
   *   negative = total; |umbraKm| is the central-zone radius either way.
   */
  function shadowStateAt(jdUT, latDeg, lonDeg) {
    const { S, M } = bodiesAt(jdUT);
    const O = observerVec(jdUT, latDeg, lonDeg);
    const dv = [M[0] - S[0], M[1] - S[1], M[2] - S[2]];
    const dl = Math.hypot(dv[0], dv[1], dv[2]);
    const d = [dv[0] / dl, dv[1] / dl, dv[2] / dl];            // Sun→Moon (toward Earth)
    const OM = [O[0] - M[0], O[1] - M[1], O[2] - M[2]];
    const along = OM[0] * d[0] + OM[1] * d[1] + OM[2] * d[2];  // axial distance Moon→observer plane
    const w = [OM[0] - along * d[0], OM[1] - along * d[1], OM[2] - along * d[2]];
    const offsetKm = Math.hypot(w[0], w[1], w[2]);
    const penumbraKm = penumbraRadiusKm(along, dl, R_SUN_KM, R_MOON_KM);   // the cone's ONE home (eclipse/shadow-cone.cjs)
    const umbraKm = umbraRadiusKm(along, dl, R_SUN_KM, R_MOON_KM);         // signed: >0 annular, <0 total
    // Besselian magnitude convention: SIGNED umbral radius in the
    // denominator — total events read >1 at the centre, annular <1.
    const magnitude = (penumbraKm - offsetKm) / (penumbraKm + umbraKm);
    return { offsetKm, penumbraKm, umbraKm, magnitude };
  }

  /** The shadow cone's radii on the FUNDAMENTAL plane (through the geocentre, normal to
   *  the axis) at JD(UT) — the Besselian l₁ (penumbra) and l₂ (umbra, signed: >0 annular,
   *  <0 total) in km — with γ (the axis's distance from the geocentre in Earth radii) and
   *  the Moon's geocentric distance. The size of the umbra and penumbra a panel quotes;
   *  the ground footprint is their projection onto the sphere (doc 111 §1.35).
   *  @param {number} jdUT @returns {{penumbraKm: number, umbraKm: number, gamma: number, moonDistanceKm: number}} */
  function shadowRadiiAt(jdUT) {
    const { S, M } = bodiesAt(jdUT);
    const dv = [M[0] - S[0], M[1] - S[1], M[2] - S[2]];
    const dl = Math.hypot(dv[0], dv[1], dv[2]);
    const d = [dv[0] / dl, dv[1] / dl, dv[2] / dl];            // Sun→Moon (toward Earth)
    const along = -(M[0] * d[0] + M[1] * d[1] + M[2] * d[2]);  // Moon → the geocentre's plane, along the axis
    const w = [M[0] + along * d[0], M[1] + along * d[1], M[2] + along * d[2]];   // the axis in that plane
    return {
      penumbraKm: penumbraRadiusKm(along, dl, R_SUN_KM, R_MOON_KM),   // the cone's ONE home (eclipse/shadow-cone.cjs)
      umbraKm: umbraRadiusKm(along, dl, R_SUN_KM, R_MOON_KM),
      gamma: Math.hypot(w[0], w[1], w[2]) / R_E_KM,
      moonDistanceKm: Math.hypot(M[0], M[1], M[2]),
    };
  }

  /**
   * Local circumstances for an observer around one solar eclipse.
   * Scans ±4 h around jdGreatest at 30 s, bisects contacts to ~1 s.
   * @param {number} jdGreatest - the finder's greatest-eclipse JD(UT)
   * @param {number} latDeg @param {number} lonDeg
   * @returns {{kind: 'none'|'partial'|'annular'|'total',
   *   magnitude: number, maxJd: number,
   *   contacts: {c1: number|null, c2: number|null, c3: number|null, c4: number|null},
   *   centralDurationSeconds: number|null}}
   */
  function localCircumstances(jdGreatest, latDeg, lonDeg) {
    const HALF_WIN = 4 / 24, STEP = 30 / 86400;
    // maximum: minimize offset − nothing fancier than a fine scan + refine
    let best = { t: jdGreatest, magnitude: -Infinity };
    for (let t = jdGreatest - HALF_WIN; t <= jdGreatest + HALF_WIN; t += STEP) {
      const st = shadowStateAt(t, latDeg, lonDeg);
      if (st.magnitude > best.magnitude) best = { t, magnitude: st.magnitude };
    }
    // golden-section-ish refine on magnitude around the best sample
    let lo = best.t - STEP, hi = best.t + STEP;
    for (let i = 0; i < 30; i++) {
      const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
      if (shadowStateAt(m1, latDeg, lonDeg).magnitude
        < shadowStateAt(m2, latDeg, lonDeg).magnitude) lo = m1; else hi = m2;
    }
    const maxJd = (lo + hi) / 2;
    const atMax = shadowStateAt(maxJd, latDeg, lonDeg);

    /** Bisect a sign change of fn between a (negative) and b (positive).
     *  @param {(t: number) => number} fn @param {number} a @param {number} b
     *  @returns {number} */
    const bisect = (fn, a, b) => {
      for (let i = 0; i < 40; i++) {
        const m = (a + b) / 2;
        if (fn(m) < 0) a = m; else b = m;
      }
      return (a + b) / 2;
    };
    /** @param {number} t @returns {number} >0 inside the penumbra */
    const penEdge = (t) => {
      const st = shadowStateAt(t, latDeg, lonDeg);
      return st.penumbraKm - st.offsetKm;
    };
    /** @param {number} t @returns {number} >0 inside the central zone */
    const umbEdge = (t) => {
      const st = shadowStateAt(t, latDeg, lonDeg);
      return Math.abs(st.umbraKm) - st.offsetKm;
    };

    /** @type {{c1: number|null, c2: number|null, c3: number|null, c4: number|null}} */
    const contacts = { c1: null, c2: null, c3: null, c4: null };
    let kind = /** @type {'none'|'partial'|'annular'|'total'} */ ('none');
    if (penEdge(maxJd) > 0) {
      kind = 'partial';
      // outer contacts: walk out from max until outside, then bisect
      for (let t = maxJd; t >= maxJd - HALF_WIN; t -= STEP) {
        if (penEdge(t) < 0) { contacts.c1 = bisect(penEdge, t, t + STEP); break; }
      }
      for (let t = maxJd; t <= maxJd + HALF_WIN; t += STEP) {
        if (penEdge(t) < 0) { contacts.c4 = bisect(/** @param {number} x */ (x) => -penEdge(x), t - STEP, t); break; }
      }
      if (umbEdge(maxJd) > 0) {
        kind = atMax.umbraKm < 0 ? 'total' : 'annular';
        for (let t = maxJd; t >= maxJd - HALF_WIN; t -= STEP) {
          if (umbEdge(t) < 0) { contacts.c2 = bisect(umbEdge, t, t + STEP); break; }
        }
        for (let t = maxJd; t <= maxJd + HALF_WIN; t += STEP) {
          if (umbEdge(t) < 0) { contacts.c3 = bisect(/** @param {number} x */ (x) => -umbEdge(x), t - STEP, t); break; }
        }
      }
    }
    const centralDurationSeconds = (contacts.c2 !== null && contacts.c3 !== null)
      ? (contacts.c3 - contacts.c2) * 86400 : null;
    return { kind, magnitude: Math.max(0, atMax.magnitude), maxJd, contacts, centralDurationSeconds };
  }

  return { umbraGroundAt, shadowStateAt, shadowRadiiAt, localCircumstances, gmstDeg };
}

module.exports = { createBesselian, computeGmstDeg };
