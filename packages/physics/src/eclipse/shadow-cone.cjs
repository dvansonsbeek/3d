'use strict';
/**
 * THE SHADOW CONE'S RADII — ONE home for the umbra and penumbra of a sphere lit by a sphere (holisticuniverse plan 82).
 *
 * The Besselian tier (eclipse/besselian.cjs) reads these two functions for the cone radii at the observer's axial plane
 * and on the fundamental plane; the eclipse-horizons generator (tools/verify/eclipse-horizons.js) reads them for the
 * best-case ground geometry of date. Before this module the tier carried the arithmetic in two closures — the same
 * expression twice; a third copy for the horizons would have been the twin the "one home" rule forbids.
 *
 * The geometry, in the tier's own convention. `alongKm` is the distance from the Moon's centre to the plane in question
 * along the shadow axis (positive toward the Earth), `sunMoonKm` the Sun–Moon distance. With the half-angles
 * tan f₁ = (R☉ + R☾)/d_SM (penumbral) and tan f₂ = (R☉ − R☾)/d_SM (umbral):
 *
 *     penumbra radius = R☾ + along · tan f₁
 *     umbra radius    = along · tan f₂ − R☾        SIGNED: > 0 annular (beyond the umbral vertex), < 0 total;
 *                                                  |umbra| is the central zone's radius either way (Meeus Ch. 54's l₂).
 *
 * The expression ORDER is the tier's (the division first, then the multiply, then the sum): the browser goldens pin the
 * tier's values bit-exactly, and a reordering would move the last bit (doc 111 §1.56).
 *
 * The umbral cone's length from the Moon's centre — the `along` at which the umbra radius is zero — is
 * L = R☾ · d_SM / (R☉ − R☾); a total eclipse is possible on the ground iff L reaches the surface. The best case is the
 * sub-lunar point (the Moon at the zenith): along = d☾ − R⊕, d_SM = d☉ − d☾ (plan 82 R82-1).
 */

/**
 * The umbra's radius at a plane `alongKm` from the Moon's centre along the shadow axis — SIGNED (> 0 annular, < 0 total).
 * @param {number} alongKm distance from the Moon's centre to the plane along the axis, toward the Earth (km)
 * @param {number} sunMoonKm the Sun–Moon distance (km)
 * @param {number} sunRadiusKm @param {number} moonRadiusKm
 * @returns {number} km
 */
function umbraRadiusKm(alongKm, sunMoonKm, sunRadiusKm, moonRadiusKm) {
  return alongKm * ((sunRadiusKm - moonRadiusKm) / sunMoonKm) - moonRadiusKm;
}

/**
 * The penumbra's radius at a plane `alongKm` from the Moon's centre along the shadow axis (always positive).
 * @param {number} alongKm @param {number} sunMoonKm @param {number} sunRadiusKm @param {number} moonRadiusKm
 * @returns {number} km
 */
function penumbraRadiusKm(alongKm, sunMoonKm, sunRadiusKm, moonRadiusKm) {
  return moonRadiusKm + alongKm * ((sunRadiusKm + moonRadiusKm) / sunMoonKm);
}

/**
 * The umbral cone's length from the Moon's centre — the `along` at which the umbra's radius is zero.
 * @param {number} sunMoonKm @param {number} sunRadiusKm @param {number} moonRadiusKm
 * @returns {number} km
 */
function umbraLengthKm(sunMoonKm, sunRadiusKm, moonRadiusKm) {
  return moonRadiusKm * sunMoonKm / (sunRadiusKm - moonRadiusKm);
}

/**
 * The best-case ground geometry (plan 82 R82-1): the umbra's SIGNED radius at the sub-lunar point — the Moon at the
 * zenith, the observer R⊕ from the geocentre toward the Moon — for given geocentric distances of the Moon and the Sun.
 * Negative: a total eclipse is possible somewhere on the Earth at these distances; positive: only an annular one.
 * @param {{ moonDistanceKm: number, sunDistanceKm: number, sunRadiusKm: number, moonRadiusKm: number, earthRadiusKm: number }} g
 * @returns {number} km
 */
function umbraRadiusAtSubLunarPointKm(g) {
  return umbraRadiusKm(g.moonDistanceKm - g.earthRadiusKm, g.sunDistanceKm - g.moonDistanceKm, g.sunRadiusKm, g.moonRadiusKm);
}

module.exports = { umbraRadiusKm, penumbraRadiusKm, umbraLengthKm, umbraRadiusAtSubLunarPointKm };
