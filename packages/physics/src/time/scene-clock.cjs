'use strict';
/**
 * THE SCENE'S CLOCK — ONE home for the two-line composition both drawn twins and the model's own
 * surface used to carry separately (plan 74 H/close; doc 111 §1.31):
 *
 *   scene TT (JD)   = UT + (deltaTStart + the finders' curve) / 86400
 *   engine year     = 2000 + (TT − J2000) / 365.25          (Julian years from J2000 TT)
 *
 * The finders' curve is the package calendar's bridge (deltaTSecondsAtJdUT — the raw integral at the
 * TT age the UT count has reached, the era corrections at the civil year) WITHOUT the fit's trend
 * anchor; the scene adds the anchor (FIT.DT_ANCHOR.deltaTStartSeconds). The model's
 * `time.engineYearFromJDUT` is the curve-only axis, `time.sceneYearFromJDUT` this one — 58.484 s
 * apart at every epoch (measured, plan 74 E). The callers own the curve's reading and its fallback;
 * this module owns only the arithmetic, so the browser (`_sceneJdTT` / `_engineYearTT`), the model's
 * slice (sun-and-eclipses.js) and the Node scene twin cannot drift on it.
 */
const { DAYS_PER_JULIAN_YEAR, J2000_JD, SECONDS_PER_DAY } = require('../constants/units.cjs');

/** The scene's TT Julian Day from a UT Julian Day, the finders' curve ΔT (seconds) at it and the fit's anchor (seconds).
 *  @param {number} jdUT @param {number} curveDeltaTSeconds @param {number} deltaTStartSeconds @returns {number} */
function sceneJdTTFromCurve(jdUT, curveDeltaTSeconds, deltaTStartSeconds) {
  return jdUT + (deltaTStartSeconds + curveDeltaTSeconds) / SECONDS_PER_DAY;
}

/** The engine year of a TT Julian Day — Julian years from J2000.0 TT, the one-source sampler's own coordinate.
 *  @param {number} jdTT @returns {number} */
function engineYearFromJdTT(jdTT) {
  return 2000 + (jdTT - J2000_JD) / DAYS_PER_JULIAN_YEAR;
}

module.exports = { sceneJdTTFromCurve, engineYearFromJdTT };
