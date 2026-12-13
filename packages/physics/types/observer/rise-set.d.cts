export type RiseSetDay = {
    body: "sun" | "moon";
    jdUTStart: number;
    latDeg: number;
    lonDeg: number;
    state: "normal" | "no-rise" | "no-set" | "always-up" | "always-down";
    rise: number | null;
    set: number | null;
    rises: number[];
    sets: number[];
    transit: number | null;
    transitAltitudeDeg: number | null;
    thresholdDeg: number;
};
/** Meeus ch. 15: the Sun's standard rise/set altitude, −0°50′ (34′ refraction + 16′ semidiameter). */
export const SUN_RISE_SET_ALTITUDE_DEG: -0.8333;
/** The mean refraction at the horizon, 34′ (Meeus ch. 15). */
export const HORIZON_REFRACTION_DEG: 0.5667;
/** Meeus eq. 15.1: the Moon's h₀ = 0.7275 π − 34′ (topocentric parallax −π, the upper limb +0.2725 π). */
export const MOON_PARALLAX_THRESHOLD_FACTOR: 0.7275;
/** The sampling step through the day: 10 minutes (no crossing pair of the Sun or the Moon is closer, bar a graze). */
export const SAMPLE_STEP_DAYS: number;
/** The bisection stop: 0.1 s of clock (0.0003° at the horizon at mid-latitudes). */
export const BISECTION_TOLERANCE_DAYS: number;
/**
 * The body's standard rise/set threshold, degrees, at the instant.
 * @param {any} model
 * @param {number} jdUT
 * @param {'sun'|'moon'} body
 * @returns {number}
 */
export function riseSetThresholdDeg(model: any, jdUT: number, body: "sun" | "moon"): number;
/**
 * @typedef {{
 *   body: 'sun'|'moon', jdUTStart: number, latDeg: number, lonDeg: number,
 *   state: 'normal'|'no-rise'|'no-set'|'always-up'|'always-down',
 *   rise: number|null, set: number|null, rises: number[], sets: number[],
 *   transit: number|null, transitAltitudeDeg: number|null, thresholdDeg: number
 * }} RiseSetDay
 */
/**
 * The body's rise, set and upper transit on the UT day [jdUTStart, jdUTStart + 1), JD(UT) each.
 * `rises` / `sets` carry every crossing of the day (two of one kind only at a polar-circle graze);
 * `rise` / `set` are the first of each. `state`: normal (a rise and a set), no-rise / no-set (the
 * Moon's ~50-minute daily delay skips one event about once a month; a polar day's edge), always-up /
 * always-down (the body stays above / below the threshold all day). `transit` is null on the Moon's
 * one transit-less day a month. `thresholdDeg` is the body's threshold at the rise, else the set,
 * else the day's middle.
 * @param {any} model  createModel()'s surface
 * @param {number} jdUTStart  the day's start, JD(UT)
 * @param {number} latDeg  geodetic latitude, degrees north
 * @param {number} lonDeg  longitude, degrees EAST
 * @param {'sun'|'moon'} body
 * @returns {RiseSetDay}
 */
export function riseSetAtDay(model: any, jdUTStart: number, latDeg: number, lonDeg: number, body: "sun" | "moon"): RiseSetDay;
/**
 * The UT instant a place's LOCAL MEAN day begins: the calendar midnight's JD minus λ/360.
 * @param {number} jdCalendarMidnight  the civil date at 0h as a JD (calendarToJD(y, m, d))
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
export function localMeanDayStartJDUT(jdCalendarMidnight: number, lonDeg: number): number;
/**
 * Local mean time of a UT instant, hours in [0, 24): UT + λ/15.
 * @param {number} jdUT
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
export function localMeanTimeHours(jdUT: number, lonDeg: number): number;
/**
 * UT of a JD(UT), hours in [0, 24).
 * @param {number} jdUT
 * @returns {number}
 */
export function utHours(jdUT: number): number;
