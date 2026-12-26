/**
 * Eclipse geometry — sun longitude + the predictive finders (Phase 8.5).
 *
 * Single-copy extraction from the browser (there was never a Node twin;
 * the moon series beneath is shared since 8.2 — the engines inject their
 * own truncated-series evaluators and ΔT convention).
 *
 * sunLonDegAt — Meeus Ch. 25 low-precision Sun geocentric ecliptic
 * longitude. Accepts JD_UT; converts internally to JD_TT via the injected
 * ΔT. Returns MEAN GEOMETRIC longitude, NOT apparent — LOAD-BEARING: the
 * framework's SUN_HARMONICS was fitted against observed eclipses that
 * already include aberration/nutation, so adding raw aberration here
 * double-counted the correction (measured 2026-07: 2024 Dallas 12→24 km
 * worse). Upgrading to apparent longitude requires refitting
 * SUN_HARMONICS with the correction active.
 *
 * findLunarEclipsesInRange — per-opposition shadow geometry (the Danjon
 * ~2% atmospheric enlargement, as used by the NASA Lunar Canon and Meeus
 * Ch. 54 — the pure geometric shadow under-classifies borderline events,
 * e.g. 2021-05-26), zero-crossing + 40-step bisection to ~1 s.
 *
 * findSolarEclipsesInRange — per-conjunction geometry (topocentric Moon
 * disk distinguishes total from annular), then refinement from
 * longitude-conjunction to MINIMUM γ — NASA's "greatest eclipse"
 * convention, typically 5–15 min apart.
 *
 * Sun distance and the synodic month arrive as GETTERS (both are
 * epoch-mutable engine globals). Sun-distance variation over the orbit
 * (~0.5%) is currently neglected — refinement recorded (Phase L-4).
 *
 * The scene-umbra conventions (piercing point / NASA radial projection)
 * are NOT here: they navigate the THREE scene through the Tychosium-
 * derived scaffold, which never enters this package (§2h).
 */

'use strict';

// The shadow geometry and the type rules — ONE home, eclipse/formula.cjs (plan 33): the formula
// of date and the finders classify with the same functions (moved from here verbatim; the fixtures
// stood bit-identical).
const { lunarShadowGeometry, lunarTypeAt, solarShadowGeometry, solarTypeAt, axisDistanceDeg, gammaEarthRadii } = require('./formula.cjs');

/**
 * @typedef {Object} FrameworkSunDeps
 * @property {number} sunMeanLongitudeJ2000Deg - L0 anchor (input anchor, 280.46646)
 * @property {number} tropicalRateDegPerCy - the framework tropical rate (from the year chain)
 * @property {(year: number) => number} eccentricityAt - the framework e(t) law
 * @property {(year: number) => number} perihelionLongitudeDegAt - the framework ϖ(t) law (heliocentric)
 * @property {(year: number) => number} [meanLongitudeDegAt] - optional epoch-dependent
 *   mean longitude L(t) (e.g. L0 + ∫rate·dt from the f(Y) tropical-year chain);
 *   absent = the linear form L0 + rate·T
 */

/**
 * @typedef {Object} EclipseFinderDeps
 * @property {(jd: number) => number} moonLonDegAt - truncated-series ecliptic longitude
 * @property {(jd: number) => number} moonBetaDegAt - truncated-series ecliptic latitude
 * @property {(jd: number) => number} moonDistanceKmAt - truncated-series distance
 * @property {(jd: number) => number} deltaTSecondsAt - the engine's ΔT convention
 * @property {() => number} getSynodicMonthDays - live (epoch-mutable)
 * @property {(jdUT?: number) => number} getSunDistanceKm - the Sun's distance, km, at a UT JD (the scan's start) —
 *   the AU of date on the model (plan 76 B6); a zero-argument getter (the J2000 constant) stays valid
 * @property {FrameworkSunDeps} [frameworkSun] - E4 (the native-Sun landing,
 *   plan §12i item 11): when present, sunLonDegAt uses the FRAMEWORK form —
 *   linear tropical rate + Kepler EoC (to e³) on the framework e(t)/ϖ(t)
 *   laws, TT clock unchanged — instead of the Meeus Ch. 25 polynomials.
 *   Absent = the historical Meeus form (every certified number's current
 *   basis). The swap is a conscious matched-pair event: the D2 completion's
 *   fitted 2lE residue and the certified statistics re-measure with it.
 * @property {{ rEarthMetres: number, moonDiameterKm: number,
 *   sunDiameterKm: number, j2000JD: number, julianCenturyDays: number }} constants
 */

/** @param {EclipseFinderDeps} deps */
function createEclipseFinders(deps) {
  const K = deps.constants;

  /** Sun's geocentric ecliptic longitude in degrees (0–360) at given JD_UT.
   * MEAN GEOMETRIC — see the module header. Two forms (E4): the framework
   * form when deps.frameworkSun is injected, else Meeus Ch. 25.
   * @param {number} jd @returns {number} */
  function sunLonDegAt(jd) {
    const _d2r = Math.PI / 180;
    const T = (jd + deps.deltaTSecondsAt(jd) / 86400 - K.j2000JD) / K.julianCenturyDays;
    if (deps.frameworkSun) {
      // E4 framework form: linear tropical rate + Kepler EoC (to e³) on the
      // framework e(t)/ϖ(t) laws. Same TT clock; same L0 input anchor.
      const F = deps.frameworkSun;
      const year = 2000 + T * 100;
      const L = F.meanLongitudeDegAt
        ? F.meanLongitudeDegAt(year)
        : F.sunMeanLongitudeJ2000Deg + F.tropicalRateDegPerCy * T;
      const e = F.eccentricityAt(year);
      const M = (L - (F.perihelionLongitudeDegAt(year) + 180)) * _d2r;
      const C = (2 * e - e * e * e / 4) * Math.sin(M)
              + 1.25 * e * e * Math.sin(2 * M)
              + (13 / 12) * e * e * e * Math.sin(3 * M);
      return ((L + C / _d2r) % 360 + 360) % 360;
    }
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * _d2r;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
            + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
            + 0.000289 * Math.sin(3 * M);
    return ((L0 + C) % 360 + 360) % 360;
  }

  /**
   * Find all lunar-eclipse-class oppositions in [jdStart, jdEnd].
   * Events are timed at GREATEST ECLIPSE — the Moon's least distance from the
   * shadow axis (NASA's canon convention), refined from the opposition in
   * longitude as the solar finder refines its conjunctions to minimum γ. The
   * two instants differ by −(i²Ḟ/2λ̇²)·sin 2F ≈ 29 min × sin 2F (doc 111
   * §1.41 b: 83 % of the canon's dynamical-time residual while the opposition
   * was returned). The type and the magnitudes read the least distance.
   * @param {number} jdStart @param {number} jdEnd
   * @param {{stepDays?: number}} [opts] the scan step in days (default: the J2000 synodic month / 60 — every
   *   era caller, bit-identical; the eclipse-formula gate passes the month OF DATE at the deep positions)
   * @returns {Array<{jd: number, jdOpposition: number, beta: number, leastDistanceDeg: number,
   *   moonDistance_km: number, type: string, magnitudeUmbral: number, magnitudePenumbral: number}>}
   */
  function findLunarEclipsesInRange(jdStart, jdEnd, opts) {
    // Step size: small fraction of synodic month for reliable zero-crossing
    // detection (~6° diff change per step, well clear of the 30° wrap filter).
    const stepOpt = (opts && typeof opts.stepDays === 'number' && Number.isFinite(opts.stepDays) && opts.stepDays > 0) ? opts.stepDays : null;
    const STEP_DAYS = stepOpt !== null ? stepOpt : deps.getSynodicMonthDays() / 60;

    // Per-event-distance geometry — the shadow angular radii are computed
    // PER OPPOSITION using each event's Moon distance (perigee vs apogee
    // varies the threshold by ~5.5%, which dominates type-classification
    // at boundary cases). Shadow radii under DANJON's rule (eclipse/formula.cjs,
    // the ONE home — the Earth's radius enlarged by 1/85, the convention of the
    // NASA Five Millennium Canon the finder is gated on; Chauvenet's 1/50 shipped
    // until the plan-32 follow-up, when the events were still classified by the
    // opposition's |β| rather than the least distance from the axis: the two
    // errors cancelled, 99.49 % type agreement either way; alone on the least
    // distance the ×1.02 read 99.32 % with 135 model-only grazers against
    // Danjon's 99.49 % and 26 — doc 111 §1.41 b).
    const D_SUN_KM = deps.getSunDistanceKm(jdStart);   // the AU of date at the scan's start (2.3 × 10⁻⁷ per Myr: one value per scan)
    /** @param {number} D_MOON_KM */
    const _shadowGeometry = (D_MOON_KM) => lunarShadowGeometry(D_MOON_KM, D_SUN_KM, K);

    // Wrapped opposition diff: 0 means Moon at opposition (Sun + 180°)
    /** @param {number} jd */
    const oppDiff = (jd) => {
      let d = deps.moonLonDegAt(jd) - sunLonDegAt(jd) - 180;
      while (d > 180) d -= 360;
      while (d <= -180) d += 360;
      return d;
    };

    // The Moon's geocentric angular distance σ from the shadow axis (the anti-Sun
    // direction): cos σ = cos β · cos(λ_M − λ_S − 180°). Greatest eclipse is its
    // minimum — in the fundamental plane the canon's distance is D_moon · sin σ,
    // and D_moon moves ~1e-4 over the ±45-min window, so the two minima coincide
    // to the second. (eclipse/formula.cjs axisDistanceDeg — the ONE home.)
    /** @param {number} jd */
    const sigmaDegAt = (jd) => axisDistanceDeg(oppDiff(jd), deps.moonBetaDegAt(jd));

    // Refine the opposition JD to greatest eclipse: a coarse 1-min scan over
    // ±45 min (the offset reaches ±22 min at the node-distance window's edge),
    // then parabolic interpolation on the 3 points around the minimum — the
    // solar finder's refineMinGamma, on σ.
    /** @param {number} jdOpp @returns {{jd: number, sigmaDeg: number}} */
    const refineGreatest = (jdOpp) => {
      const stepMin = 1 / (24 * 60);
      let bestJD = jdOpp, bestS = sigmaDegAt(jdOpp);
      for (let dt = -45; dt <= 45; dt++) {
        if (dt === 0) continue;
        const jd = jdOpp + dt * stepMin;
        const s = sigmaDegAt(jd);
        if (s < bestS) { bestS = s; bestJD = jd; }
      }
      const yL = sigmaDegAt(bestJD - stepMin);
      const y0 = bestS;
      const yR = sigmaDegAt(bestJD + stepMin);
      const denom = yL - 2 * y0 + yR;
      if (Math.abs(denom) > 1e-15) {
        const delta = 0.5 * (yL - yR) / denom;
        if (Math.abs(delta) < 1) {
          const refinedJD = bestJD + delta * stepMin;
          const refinedS = sigmaDegAt(refinedJD);
          if (refinedS < bestS) return { jd: refinedJD, sigmaDeg: refinedS };
        }
      }
      return { jd: bestJD, sigmaDeg: bestS };
    };

    const results = [];
    let prevJD = jdStart;
    let prevDiff = oppDiff(prevJD);

    for (let jd = jdStart + STEP_DAYS; jd <= jdEnd; jd += STEP_DAYS) {
      const d = oppDiff(jd);
      // Zero-crossing: sign change from − to + with no wrap discontinuity
      if (prevDiff < 0 && d >= 0 && (d - prevDiff) < 30) {
        // Bisect to refine opposition to ~1-second precision
        let lo = prevJD, hi = jd;
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (oppDiff(mid) < 0) lo = mid; else hi = mid;
          if (hi - lo < 1 / 86400) break;
        }
        const jdOpp = (lo + hi) / 2;
        // Greatest eclipse: the least distance from the shadow axis, and the
        // instant it is reached — the type and the magnitudes read that distance.
        const greatest = refineGreatest(jdOpp);
        const jdGreatest = greatest.jd;
        const beta = deps.moonBetaDegAt(jdGreatest);
        const absB = greatest.sigmaDeg;

        // Per-event shadow geometry using the actual Moon distance at this
        // instant — closes the ~5.5% perigee/apogee threshold variation.
        const D_moon_jd = deps.moonDistanceKmAt(jdGreatest);
        const G = _shadowGeometry(D_moon_jd);
        const cls = lunarTypeAt(absB, G);   // the ONE type rule (eclipse/formula.cjs)

        if (cls.type) {
          results.push({
            jd: jdGreatest,
            jdOpposition: jdOpp,
            beta: beta,
            leastDistanceDeg: absB,
            moonDistance_km: D_moon_jd,
            type: cls.type,
            magnitudeUmbral: cls.magnitudeUmbral,    // 0 for Penumbral-only; (0,1) Partial; ≥1 Total
            magnitudePenumbral: cls.magnitudePenumbral,
          });
        }
      }
      prevDiff = d;
      prevJD = jd;
    }

    return results;
  }

  /**
   * Find all solar-eclipse-class conjunctions in [jdStart, jdEnd].
   * Events are timed at MINIMUM γ (NASA "greatest eclipse" convention).
   * @param {number} jdStart @param {number} jdEnd
   * @param {{stepDays?: number}} [opts] the scan step in days (default: the J2000 synodic month / 60)
   * @returns {Array<{jd: number, beta: number, moonDistance_km: number,
   *   type: string, moonAppR_topo: number, sunAppR: number, moonSunRatio: number}>}
   */
  function findSolarEclipsesInRange(jdStart, jdEnd, opts) {
    // The scan step: a 60th of the synodic month — the J2000 month by default (every era
    // caller, bit-identical), or the caller's month OF DATE (opts.stepDays) where the month
    // is not the era's: 0.9 d at the Earth–Moon genesis against 29.5 d (doc 111 §1.35).
    const stepOpt = (opts && typeof opts.stepDays === 'number' && Number.isFinite(opts.stepDays) && opts.stepDays > 0) ? opts.stepDays : null;
    const STEP_DAYS = stepOpt !== null ? stepOpt : deps.getSynodicMonthDays() / 60;
    const R_EARTH_KM = K.rEarthMetres / 1000;
    const D_SUN_KM = deps.getSunDistanceKm(jdStart);   // the AU of date at the scan's start (plan 76 B6)

    // Per-event geometry at conjunction (Meeus Ch. 54 simplified geocentric
    // form; eclipse/formula.cjs solarShadowGeometry — the ONE home). "Topocentric"
    // Moon size: at the sub-Moon point an observer is 1 Earth-radius closer than
    // the geocenter (ratio ≈ 1.017) — this is what distinguishes total from
    // annular when geocentric Moon ≈ Sun.
    /** @param {number} D_MOON_KM */
    const _solarGeometry = (D_MOON_KM) => solarShadowGeometry(D_MOON_KM, D_SUN_KM, K);

    // Wrapped conjunction diff: 0 means Moon at conjunction with the Sun
    /** @param {number} jd */
    const conjDiff = (jd) => {
      let d = deps.moonLonDegAt(jd) - sunLonDegAt(jd);
      while (d > 180) d -= 360;
      while (d <= -180) d += 360;
      return d;
    };

    // Geocentric γ (Earth-radii): perpendicular distance from Earth's center
    // to the Sun–Moon line (eclipse/formula.cjs gammaEarthRadii — the ONE home).
    // NASA's "greatest eclipse" TD is the moment of MINIMUM γ — typically 5–15
    // min from longitude conjunction, because at conjunction the Moon may still
    // be approaching in the β direction.
    /** @param {number} jd */
    const gammaAtJd = (jd) => gammaEarthRadii(sunLonDegAt(jd), deps.moonLonDegAt(jd), deps.moonBetaDegAt(jd), deps.moonDistanceKmAt(jd), D_SUN_KM, R_EARTH_KM);

    // Refine conjunction-JD to true min-γ JD: coarse 1-min scan over ±20 min,
    // then parabolic interpolation on the 3 points around the minimum.
    /** @param {number} jdConj */
    const refineMinGamma = (jdConj) => {
      const stepMin = 1 / (24 * 60);
      let bestJD = jdConj, bestG = gammaAtJd(jdConj);
      for (let dt = -20; dt <= 20; dt++) {
        if (dt === 0) continue;
        const jd = jdConj + dt * stepMin;
        const g = gammaAtJd(jd);
        if (g < bestG) { bestG = g; bestJD = jd; }
      }
      const yL = gammaAtJd(bestJD - stepMin);
      const y0 = bestG;
      const yR = gammaAtJd(bestJD + stepMin);
      const denom = yL - 2*y0 + yR;
      if (Math.abs(denom) > 1e-15) {
        const delta = 0.5 * (yL - yR) / denom;  // fractional offset in [-1, +1]
        if (Math.abs(delta) < 1) {
          const refinedJD = bestJD + delta * stepMin;
          const refinedG = gammaAtJd(refinedJD);
          if (refinedG < bestG) return refinedJD;
        }
      }
      return bestJD;
    };

    const results = [];
    let prevJD = jdStart;
    let prevDiff = conjDiff(prevJD);

    for (let jd = jdStart + STEP_DAYS; jd <= jdEnd; jd += STEP_DAYS) {
      const d = conjDiff(jd);
      if (prevDiff < 0 && d >= 0 && (d - prevDiff) < 30) {
        // Bisect to ~1-second precision on conjunction
        let lo = prevJD, hi = jd;
        for (let i = 0; i < 40; i++) {
          const mid = (lo + hi) / 2;
          if (conjDiff(mid) < 0) lo = mid; else hi = mid;
          if (hi - lo < 1 / 86400) break;
        }
        const jdConj = (lo + hi) / 2;
        // Refine to NASA's "greatest eclipse" convention (minimum γ).
        const jdGreatest = refineMinGamma(jdConj);
        const beta = deps.moonBetaDegAt(jdGreatest);
        const absB = Math.abs(beta);
        const D_moon = deps.moonDistanceKmAt(jdGreatest);
        const G = _solarGeometry(D_moon);
        const type = solarTypeAt(absB, G);   // the ONE type rule (eclipse/formula.cjs)

        if (type) {
          results.push({
            jd: jdGreatest,
            beta: beta,
            moonDistance_km: D_moon,
            type: type,
            moonAppR_topo: G.moonAppR_topo,
            sunAppR: G.sunAppR,
            moonSunRatio: G.moonAppR_topo / G.sunAppR,
          });
        }
      }
      prevDiff = d;
      prevJD = jd;
    }

    return results;
  }

  return { sunLonDegAt, findLunarEclipsesInRange, findSolarEclipsesInRange };
}

module.exports = { createEclipseFinders };
