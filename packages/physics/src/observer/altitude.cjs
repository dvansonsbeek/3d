/**
 * The observer tier's altitudes (plan 66 A) — the Sun's and the Moon's GEOMETRIC altitude above
 * the horizon at a place and a UT instant, and the Moon's horizontal parallax of date. ONE home:
 * the API's observer branch, the lunar-alignment gate's site rows and the browser's rise-and-set
 * panel read these functions.
 *
 * The chain: the body's apparent ecliptic place of date (the Sun's apparent longitude —
 * `model.eclipse.sunApparentLonDegAtJD`, latitude 0; the Moon's longitude and latitude from the
 * truncated lunar theory — `model.moon.lonDegAtJD` / `betaDegAtJD`), rotated into the equator of
 * date by the scene's ONE tilt (`model.earth.sceneObliquityDeg` at the ENGINE year of the instant,
 * doc 111 §1.31/§1.44 — the mean obliquity; nutation in obliquity, ≤ 9.2″, is not carried), the
 * hour angle from the ONE GMST (`model.eclipse.gmstDegAtJD`, §1.51 — the MEAN sidereal angle; the
 * equation of the equinoxes, ≤ 1.2″ = 0.08 s of clock, is not carried), the altitude by the
 * spherical triangle (Meeus 1998, eq. 13.6). GEOMETRIC: no refraction and no topocentric
 * parallax — the standard rise/set thresholds in rise-set.cjs carry both as constants.
 *
 * The era: the hour angle rides the accumulated length-of-day drift (the UT clock, §1.36), so the
 * tier answers inside OBSERVER_ERA_YEARS and REFUSES outside it with the reason — the API's
 * `observer-outside-era` problem reads the same constant and text.
 */

'use strict';

const D2R = Math.PI / 180;

/** The observer tier's era, ENGINE years (the TT Julian year of the instant). */
const OBSERVER_ERA_YEARS = Object.freeze({ min: -8000, max: 12000 });
const OBSERVER_ERA_CODE = 'observer-outside-era';
const OBSERVER_ERA_REASON = 'Horizon visibility depends on the hour angle, which accumulated length-of-day drift invalidates at deep time. Observer queries are limited to years -8000..12000.';

/**
 * Refuse an instant outside the observer tier's era.
 * @param {any} model  createModel()'s surface
 * @param {number} jdUT
 * @returns {number} the engine year of the instant
 */
function assertObserverEra(model, jdUT) {
  const year = model.time.engineYearFromJDUT(jdUT);
  if (!(year >= OBSERVER_ERA_YEARS.min && year <= OBSERVER_ERA_YEARS.max)) {
    const err = /** @type {RangeError & {code?: string, year?: number}} */ (new RangeError(OBSERVER_ERA_REASON));
    err.code = OBSERVER_ERA_CODE;
    err.year = year;
    throw err;
  }
  return year;
}

/**
 * Ecliptic of date → equatorial of date on the scene's one tilt at the instant's engine year.
 * @param {any} model
 * @param {number} jdUT
 * @param {number} lonDeg  ecliptic longitude of date
 * @param {number} betaDeg  ecliptic latitude of date
 * @returns {{ raRad: number, decRad: number }}
 */
function equatorialOfDate(model, jdUT, lonDeg, betaDeg) {
  const lon = lonDeg * D2R, bet = betaDeg * D2R;
  const eps = model.earth.sceneObliquityDeg(model.time.engineYearFromJDUT(jdUT)) * D2R;
  const decRad = Math.asin(Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lon));
  const raRad = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lon));
  return { raRad, decRad };
}

/**
 * The Moon's equatorial place of date (right ascension, declination; radians) from the truncated lunar
 * theory's longitude and latitude at JD(UT), on the scene's one tilt.
 * @param {any} model
 * @param {number} jdUT
 * @returns {{ raRad: number, decRad: number }}
 */
function moonEquatorialOfDate(model, jdUT) {
  return equatorialOfDate(model, jdUT, model.moon.lonDegAtJD(jdUT), model.moon.betaDegAtJD(jdUT));
}

/**
 * The Sun's equatorial place of date (right ascension, declination; radians) from the apparent longitude
 * at JD(UT), latitude 0, on the scene's one tilt.
 * @param {any} model
 * @param {number} jdUT
 * @returns {{ raRad: number, decRad: number }}
 */
function sunEquatorialOfDate(model, jdUT) {
  return equatorialOfDate(model, jdUT, model.eclipse.sunApparentLonDegAtJD(jdUT), 0);
}

/**
 * @param {'sun'|'moon'} body
 * @returns {(model: any, jdUT: number) => { raRad: number, decRad: number }}
 */
function equatorialOfDateFor(body) {
  if (body === 'sun') return sunEquatorialOfDate;
  if (body === 'moon') return moonEquatorialOfDate;
  throw new RangeError(`observer: unknown body "${body}" (sun | moon)`);
}

/**
 * The local hour angle, radians in (−π, π]: GMST + east longitude − right ascension.
 * @param {any} model
 * @param {number} jdUT
 * @param {number} lonDeg  east-positive
 * @param {number} raRad
 * @returns {number}
 */
function hourAngleRad(model, jdUT, lonDeg, raRad) {
  const h = (model.eclipse.gmstDegAtJD(jdUT) + lonDeg) * D2R - raRad;
  return h - 2 * Math.PI * Math.floor((h + Math.PI) / (2 * Math.PI));   // (−π, π]
}

/**
 * Meeus 13.6.
 * @param {number} latDeg
 * @param {number} decRad
 * @param {number} haRad
 * @returns {number} degrees
 */
function altitudeDeg(latDeg, decRad, haRad) {
  const lat = latDeg * D2R;
  const s = Math.sin(lat) * Math.sin(decRad) + Math.cos(lat) * Math.cos(decRad) * Math.cos(haRad);
  return Math.asin(Math.max(-1, Math.min(1, s))) / D2R;
}

/**
 * The body's geometric altitude, degrees, with no era check — the samplers' inner function.
 * @param {any} model
 * @param {number} jdUT
 * @param {number} latDeg
 * @param {number} lonDeg  east-positive
 * @param {'sun'|'moon'} body
 * @returns {number}
 */
function bodyAltitudeDegUnchecked(model, jdUT, latDeg, lonDeg, body) {
  const { raRad, decRad } = equatorialOfDateFor(body)(model, jdUT);
  return altitudeDeg(latDeg, decRad, hourAngleRad(model, jdUT, lonDeg, raRad));
}

/**
 * The body's local hour angle, degrees in (−180, 180], with no era check (0 at upper transit).
 * @param {any} model
 * @param {number} jdUT
 * @param {number} lonDeg  east-positive
 * @param {'sun'|'moon'} body
 * @returns {number}
 */
function bodyHourAngleDegUnchecked(model, jdUT, lonDeg, body) {
  const { raRad } = equatorialOfDateFor(body)(model, jdUT);
  return hourAngleRad(model, jdUT, lonDeg, raRad) / D2R;
}

/**
 * The Moon's geometric altitude at an observer at JD(UT), degrees (the former API function).
 * @param {any} model
 * @param {number} jdUT
 * @param {number} latDeg
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
function moonAltitudeDegAt(model, jdUT, latDeg, lonDeg) {
  assertObserverEra(model, jdUT);
  return bodyAltitudeDegUnchecked(model, jdUT, latDeg, lonDeg, 'moon');
}

/**
 * The Sun's geometric altitude at an observer at JD(UT), degrees — the apparent Sun's centre.
 * @param {any} model
 * @param {number} jdUT
 * @param {number} latDeg
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
function sunAltitudeDegAt(model, jdUT, latDeg, lonDeg) {
  assertObserverEra(model, jdUT);
  return bodyAltitudeDegUnchecked(model, jdUT, latDeg, lonDeg, 'sun');
}

/**
 * The Moon's equatorial horizontal parallax of date, degrees: sin π = R⊕ / Δ on the IAU equatorial
 * radius the model carries (`constants.physicalConstants.earthEquatorialRadiusKm`) and the lunar
 * theory's distance of date. 0.89–1.03° in the modern era.
 * @param {any} model
 * @param {number} jdUT
 * @returns {number}
 */
function moonHorizontalParallaxDegAt(model, jdUT) {
  const rEarthKm = model.constants.physicalConstants.earthEquatorialRadiusKm;
  return Math.asin(rEarthKm / model.moon.distanceKmAtJD(jdUT)) / D2R;
}

module.exports = {
  OBSERVER_ERA_YEARS, OBSERVER_ERA_CODE, OBSERVER_ERA_REASON, assertObserverEra,
  moonAltitudeDegAt, sunAltitudeDegAt, moonHorizontalParallaxDegAt,
  bodyAltitudeDegUnchecked, bodyHourAngleDegUnchecked,
};
