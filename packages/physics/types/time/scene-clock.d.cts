/** The scene's TT Julian Day from a UT Julian Day, the finders' curve ΔT (seconds) at it and the fit's anchor (seconds).
 *  @param {number} jdUT @param {number} curveDeltaTSeconds @param {number} deltaTStartSeconds @returns {number} */
export function sceneJdTTFromCurve(jdUT: number, curveDeltaTSeconds: number, deltaTStartSeconds: number): number;
/** The engine year of a TT Julian Day — Julian years from J2000.0 TT, the one-source sampler's own coordinate.
 *  @param {number} jdTT @returns {number} */
export function engineYearFromJdTT(jdTT: number): number;
