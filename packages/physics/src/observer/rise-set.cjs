/**
 * Rise, set and transit of the Sun and the Moon at a place on one UT day (plan 66 A) — ONE home:
 * the API route, the MCP tool, the astropy referee's gate and the browser's panel read this.
 *
 * The instrument: the body's geometric altitude (observer/altitude.cjs) minus the body's STANDARD
 * rise/set threshold, sampled every SAMPLE_STEP_DAYS through the day; each sign change is bracketed
 * and bisected to BISECTION_TOLERANCE_DAYS; a day with no sign change is checked for a GRAZING
 * contact (the extremum nearest the threshold refined by golden section — a body that rises and sets
 * inside one sampling interval). The thresholds are Meeus (1998) ch. 15: the Sun's upper limb at the
 * refracted horizon, h₀ = −0°50′ (34′ refraction + 16′ semidiameter); the Moon's h₀ = 0.7275 π − 34′
 * with π the horizontal parallax OF DATE (the lunar theory's distance; the Moon's topocentric
 * parallax lowers it, its semidiameter 0.2725 π raises the upper limb — the net +0.125° at the mean
 * distance). The upper transit is the hour angle's zero crossing — the MERIDIAN passage, which for
 * the Moon (declination moving up to 5°/day) is up to ~0.02° of altitude off the day's maximum.
 *
 * The day is the UT day starting at `jdUTStart`; a place's LOCAL MEAN day starts at
 * `localMeanDayStartJDUT(jdCalendarMidnight, lonDeg)` = midnight − λ/360. Local mean time is UT +
 * λ/15 h — civil zones and daylight saving are politics, not physics, and are not modelled here.
 *
 * Cost (measured on the plan-66 build, the model's seats warm): ≈ 10 ms per Moon day, ≈ 20 ms per
 * Sun day (145 samples and ~60 bisection steps each).
 */

'use strict';

const A = require('./altitude.cjs');

/** Meeus ch. 15: the Sun's standard rise/set altitude, −0°50′ (34′ refraction + 16′ semidiameter). */
const SUN_RISE_SET_ALTITUDE_DEG = -0.8333;
/** The mean refraction at the horizon, 34′ (Meeus ch. 15). */
const HORIZON_REFRACTION_DEG = 0.5667;
/** Meeus eq. 15.1: the Moon's h₀ = 0.7275 π − 34′ (topocentric parallax −π, the upper limb +0.2725 π). */
const MOON_PARALLAX_THRESHOLD_FACTOR = 0.7275;
/** The sampling step through the day: 10 minutes (no crossing pair of the Sun or the Moon is closer, bar a graze). */
const SAMPLE_STEP_DAYS = 10 / 1440;
/** The bisection stop: 0.1 s of clock (0.0003° at the horizon at mid-latitudes). */
const BISECTION_TOLERANCE_DAYS = 0.1 / 86400;
/** A sampled extremum this close to the threshold is refined for a grazing contact (the altitude can
 *  move up to ~0.8° inside half a sampling step at its extremum). */
const GRAZE_MARGIN_DEG = 1.5;

/**
 * The body's standard rise/set threshold, degrees, at the instant.
 * @param {any} model
 * @param {number} jdUT
 * @param {'sun'|'moon'} body
 * @returns {number}
 */
function riseSetThresholdDeg(model, jdUT, body) {
  if (body === 'sun') return SUN_RISE_SET_ALTITUDE_DEG;
  if (body === 'moon') return MOON_PARALLAX_THRESHOLD_FACTOR * A.moonHorizontalParallaxDegAt(model, jdUT) - HORIZON_REFRACTION_DEG;
  throw new RangeError(`observer: unknown body "${body}" (sun | moon)`);
}

/**
 * Bisect f's sign change on [a, b] (f(a) and f(b) of opposite sign) to the tolerance.
 * @param {(jd: number) => number} f
 * @param {number} a
 * @param {number} b
 * @param {number} fa  f(a)
 * @returns {number}
 */
function bisect(f, a, b, fa) {
  let lo = a, hi = b, flo = fa;
  while (hi - lo > BISECTION_TOLERANCE_DAYS) {
    const mid = 0.5 * (lo + hi);
    const fm = f(mid);
    if ((fm < 0) === (flo < 0)) { lo = mid; flo = fm; } else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/**
 * Golden-section extremum of f on [a, b] (a maximum when sign = +1, a minimum when −1).
 * @param {(jd: number) => number} f
 * @param {number} a
 * @param {number} b
 * @param {1|-1} sign
 * @returns {{ jd: number, value: number }}
 */
function goldenExtremum(f, a, b, sign) {
  const g = (Math.sqrt(5) - 1) / 2;
  let lo = a, hi = b;
  let x1 = hi - g * (hi - lo), x2 = lo + g * (hi - lo);
  let f1 = sign * f(x1), f2 = sign * f(x2);
  while (hi - lo > BISECTION_TOLERANCE_DAYS) {
    if (f1 > f2) { hi = x2; x2 = x1; f2 = f1; x1 = hi - g * (hi - lo); f1 = sign * f(x1); }
    else { lo = x1; x1 = x2; f1 = f2; x2 = lo + g * (hi - lo); f2 = sign * f(x2); }
  }
  const jd = 0.5 * (lo + hi);
  return { jd, value: f(jd) };
}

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
function riseSetAtDay(model, jdUTStart, latDeg, lonDeg, body) {
  if (!(Number.isFinite(latDeg) && Math.abs(latDeg) <= 90)) throw new RangeError('observer: latDeg must be in [-90, 90]');
  if (!(Number.isFinite(lonDeg) && Math.abs(lonDeg) <= 180)) throw new RangeError('observer: lonDeg must be in [-180, 180] (east-positive)');
  if (!Number.isFinite(jdUTStart)) throw new RangeError('observer: jdUTStart must be a finite JD(UT)');
  riseSetThresholdDeg(model, jdUTStart, body);          // validates the body
  A.assertObserverEra(model, jdUTStart);
  A.assertObserverEra(model, jdUTStart + 1);

  /**
   * The altitude above the body's threshold at the instant, degrees.
   * @param {number} jd
   * @returns {number}
   */
  const f = (jd) => A.bodyAltitudeDegUnchecked(model, jd, latDeg, lonDeg, body) - riseSetThresholdDeg(model, jd, body);
  /**
   * The body's hour angle at the instant, degrees in (−180, 180].
   * @param {number} jd
   * @returns {number}
   */
  const ha = (jd) => A.bodyHourAngleDegUnchecked(model, jd, lonDeg, body);

  const n = Math.round(1 / SAMPLE_STEP_DAYS);
  /** @type {number[]} */ const t = new Array(n + 1);
  /** @type {number[]} */ const fv = new Array(n + 1);
  /** @type {number[]} */ const hv = new Array(n + 1);
  for (let i = 0; i <= n; i++) { t[i] = jdUTStart + i * SAMPLE_STEP_DAYS; fv[i] = f(t[i]); hv[i] = ha(t[i]); }

  /** @type {number[]} */ const rises = [];
  /** @type {number[]} */ const sets = [];
  for (let i = 0; i < n; i++) {
    if (fv[i] < 0 && fv[i + 1] >= 0) rises.push(bisect(f, t[i], t[i + 1], fv[i]));
    else if (fv[i] >= 0 && fv[i + 1] < 0) sets.push(bisect(f, t[i], t[i + 1], fv[i]));
  }
  if (rises.length === 0 && sets.length === 0) {
    // No sign change at the samples: look for a graze inside one sampling interval.
    let k = 0;
    for (let i = 1; i <= n; i++) if (Math.abs(fv[i]) < Math.abs(fv[k])) k = i;
    if (Math.abs(fv[k]) < GRAZE_MARGIN_DEG) {
      const a = t[Math.max(0, k - 1)], b = t[Math.min(n, k + 1)];
      const above = fv[k] >= 0;
      const ext = goldenExtremum(f, a, b, above ? -1 : 1);
      if ((ext.value < 0) !== (fv[k] < 0)) {
        if (above) { sets.push(bisect(f, a, ext.jd, f(a))); rises.push(bisect(f, ext.jd, b, ext.value)); }
        else { rises.push(bisect(f, a, ext.jd, f(a))); sets.push(bisect(f, ext.jd, b, ext.value)); }
      }
    }
  }

  let transit = null, transitAltitudeDeg = null;
  for (let i = 0; i < n; i++) {
    if (hv[i] < 0 && hv[i + 1] >= 0 && hv[i + 1] - hv[i] < 180) {
      transit = bisect(ha, t[i], t[i + 1], hv[i]);
      transitAltitudeDeg = A.bodyAltitudeDegUnchecked(model, transit, latDeg, lonDeg, body);
      break;
    }
  }

  /** @type {RiseSetDay['state']} */
  let state;
  if (rises.length && sets.length) state = 'normal';
  else if (rises.length) state = 'no-set';
  else if (sets.length) state = 'no-rise';
  else state = fv[n >> 1] >= 0 ? 'always-up' : 'always-down';

  const rise = rises.length ? rises[0] : null;
  const set = sets.length ? sets[0] : null;
  const thresholdDeg = riseSetThresholdDeg(model, rise ?? set ?? jdUTStart + 0.5, body);
  return { body, jdUTStart, latDeg, lonDeg, state, rise, set, rises, sets, transit, transitAltitudeDeg, thresholdDeg };
}

/**
 * The UT instant a place's LOCAL MEAN day begins: the calendar midnight's JD minus λ/360.
 * @param {number} jdCalendarMidnight  the civil date at 0h as a JD (calendarToJD(y, m, d))
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
function localMeanDayStartJDUT(jdCalendarMidnight, lonDeg) {
  return jdCalendarMidnight - lonDeg / 360;
}

/**
 * Local mean time of a UT instant, hours in [0, 24): UT + λ/15.
 * @param {number} jdUT
 * @param {number} lonDeg  east-positive
 * @returns {number}
 */
function localMeanTimeHours(jdUT, lonDeg) {
  const d = jdUT + 0.5 + lonDeg / 360;
  return (d - Math.floor(d)) * 24;
}

/**
 * UT of a JD(UT), hours in [0, 24).
 * @param {number} jdUT
 * @returns {number}
 */
function utHours(jdUT) {
  const d = jdUT + 0.5;
  return (d - Math.floor(d)) * 24;
}

module.exports = {
  SUN_RISE_SET_ALTITUDE_DEG, HORIZON_REFRACTION_DEG, MOON_PARALLAX_THRESHOLD_FACTOR,
  SAMPLE_STEP_DAYS, BISECTION_TOLERANCE_DAYS,
  riseSetThresholdDeg, riseSetAtDay, localMeanDayStartJDUT, localMeanTimeHours, utHours,
};
