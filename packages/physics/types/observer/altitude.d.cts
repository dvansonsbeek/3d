/** The observer tier's era, ENGINE years (the TT Julian year of the instant). */
export const OBSERVER_ERA_YEARS: Readonly<{
    min: -8000;
    max: 12000;
}>;
export const OBSERVER_ERA_CODE: "observer-outside-era";
export const OBSERVER_ERA_REASON: "Horizon visibility depends on the hour angle, which accumulated length-of-day drift invalidates at deep time. Observer queries are limited to years -8000..12000.";
/**
 * Refuse an instant outside the observer tier's era.
 * @param {any} model  createModel()'s surface
 * @param {number} jdUT
 * @returns {number} the engine year of the instant
 */
export function assertObserverEra(model: any, jdUT: number): number;
/**
 * The Moon's geometric altitude at an observer at JD(UT), degrees (the former API function).
 * @param {any} model
 * @param {number} jdUT
 * @param {number} latDeg
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
export function moonAltitudeDegAt(model: any, jdUT: number, latDeg: number, lonDeg: number): number;
/**
 * The Sun's geometric altitude at an observer at JD(UT), degrees — the apparent Sun's centre.
 * @param {any} model
 * @param {number} jdUT
 * @param {number} latDeg
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
export function sunAltitudeDegAt(model: any, jdUT: number, latDeg: number, lonDeg: number): number;
/**
 * The Moon's equatorial horizontal parallax of date, degrees: sin π = R⊕ / Δ on the IAU equatorial
 * radius the model carries (`constants.physicalConstants.earthEquatorialRadiusKm`) and the lunar
 * theory's distance of date. 0.89–1.03° in the modern era.
 * @param {any} model
 * @param {number} jdUT
 * @returns {number}
 */
export function moonHorizontalParallaxDegAt(model: any, jdUT: number): number;
/**
 * The body's geometric altitude, degrees, with no era check — the samplers' inner function.
 * @param {any} model
 * @param {number} jdUT
 * @param {number} latDeg
 * @param {number} lonDeg  east-positive
 * @param {'sun'|'moon'} body
 * @returns {number}
 */
export function bodyAltitudeDegUnchecked(model: any, jdUT: number, latDeg: number, lonDeg: number, body: "sun" | "moon"): number;
/**
 * The body's local hour angle, degrees in (−180, 180], with no era check (0 at upper transit).
 * @param {any} model
 * @param {number} jdUT
 * @param {number} lonDeg  east-positive
 * @param {'sun'|'moon'} body
 * @returns {number}
 */
export function bodyHourAngleDegUnchecked(model: any, jdUT: number, lonDeg: number, body: "sun" | "moon"): number;
