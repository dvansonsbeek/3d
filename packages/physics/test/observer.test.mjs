/**
 * Plan 66 A — the observer tier (observer/altitude.cjs, observer/rise-set.cjs): the thresholds, the
 * rise/set/transit instrument's own consistency, the polar and the Moon's skipped-event states,
 * the local-mean-time helpers, the era refusal, purity, and the ONE-HOME identity of the moved
 * Moon-altitude function against the API's former body (kept here verbatim as the reference; the
 * one change — the obliquity read at the ENGINE year of the instant instead of the SI count year
 * — is bounded by the row's tolerance: 0.66″ of ε at −746, ≤ 2e-4° of altitude).
 *
 * The accuracy against an external referee is the rise-set gate's (tools/verify/rise-set.js on the
 * astropy record, plan 66 B) — this test holds the instrument to itself.
 *
 *   node packages/physics/test/observer.test.mjs          (exit 1 on fail;
 *     ESSRT_OBSERVER_PLANT=1 hands the tier a model whose GMST is 1° off — four minutes of clock —
 *     while the reference reads the true model; the identity row must fail)
 */
import { createModel, calendarToJD, riseSetAtDay, riseSetThresholdDeg, localMeanDayStartJDUT, localMeanTimeHours, utHours,
  moonAltitudeDegAt, sunAltitudeDegAt, moonHorizontalParallaxDegAt, OBSERVER_ERA_YEARS, OBSERVER_ERA_CODE,
  SUN_RISE_SET_ALTITUDE_DEG, HORIZON_REFRACTION_DEG, MOON_PARALLAX_THRESHOLD_FACTOR } from '../src/index.js';
import { readFileSync } from 'node:fs';

let fail = 0;
/** @param {string} name @param {boolean} ok @param {string} [detail] */
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); if (!ok) fail++; };

const trueModel = createModel();
const PLANT = process.env.ESSRT_OBSERVER_PLANT === '1';
/** @type {any} */
const model = PLANT
  ? { ...trueModel, eclipse: { ...trueModel.eclipse, gmstDegAtJD: (/** @type {number} */ jd) => trueModel.eclipse.gmstDegAtJD(jd) + 1 } }
  : trueModel;

// ── the reference: the API's former moonAltitudeDegAt, verbatim (packages/api/src/app.js before plan 66 A) ──
/** @param {any} m @param {number} jd @param {number} latDeg @param {number} lonDeg @returns {number} */
function legacyMoonAltitudeDegAt(m, jd, latDeg, lonDeg) {
  const D2R = Math.PI / 180;
  const lon = m.moon.lonDegAtJD(jd) * D2R;
  const bet = m.moon.betaDegAtJD(jd) * D2R;
  const eps = m.earth.sceneObliquityDeg(m.time.yearFromJD(jd)) * D2R;
  const dec = Math.asin(Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lon));
  const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lon));
  const gmstDeg = m.eclipse.gmstDegAtJD(jd);
  const hourAngle = ((gmstDeg + lonDeg) * D2R) - ra;
  const lat = latDeg * D2R;
  const sinAlt = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(hourAngle);
  return Math.asin(sinAlt) / D2R;
}

// ── 1. the thresholds (Meeus 1998 ch. 15) ──
check('Sun threshold −0°50′', SUN_RISE_SET_ALTITUDE_DEG === -0.8333 && HORIZON_REFRACTION_DEG === 0.5667 && MOON_PARALLAX_THRESHOLD_FACTOR === 0.7275);
{
  const jd = calendarToJD(2026, 6, 21);
  const pi = moonHorizontalParallaxDegAt(model, jd);
  const expected = Math.asin(model.constants.physicalConstants.earthEquatorialRadiusKm / model.moon.distanceKmAtJD(jd)) * 180 / Math.PI;
  check('Moon horizontal parallax = asin(R⊕/Δ) on the model\'s radius and distance', Math.abs(pi - expected) < 1e-12 && pi > 0.89 && pi < 1.03, `${pi.toFixed(4)}°`);
  const h0 = riseSetThresholdDeg(model, jd, 'moon');
  check('Moon threshold 0.7275π − 34′ (≈ +0.125° at the mean distance)', Math.abs(h0 - (0.7275 * pi - 0.5667)) < 1e-12 && h0 > 0.08 && h0 < 0.18, `${h0.toFixed(3)}°`);
  check('Sun threshold is the constant', riseSetThresholdDeg(model, jd, 'sun') === SUN_RISE_SET_ALTITUDE_DEG);
}

// ── 2. the instrument's consistency on a normal day (Greenwich, the Sun and the Moon) ──
const GW = { lat: 51.4778, lon: 0 };
for (const body of /** @type {const} */ (['sun', 'moon'])) {
  for (const [y, m, d] of [[2026, 6, 21], [2026, 12, 21], [1900, 3, 1]]) {
    const jd0 = localMeanDayStartJDUT(calendarToJD(y, m, d), GW.lon);
    const r = riseSetAtDay(model, jd0, GW.lat, GW.lon, body);
    const altAt = body === 'sun' ? sunAltitudeDegAt : moonAltitudeDegAt;
    const tag = `${body} Greenwich ${y}-${m}-${d}`;
    check(`${tag}: a rise and a set inside the day`, r.state === 'normal' && r.rise !== null && r.set !== null && r.rise >= jd0 && r.set < jd0 + 1, r.state);
    if (r.rise !== null) check(`${tag}: altitude at the rise instant is the threshold`, Math.abs(altAt(model, r.rise, GW.lat, GW.lon) - riseSetThresholdDeg(model, r.rise, body)) < 2e-3);
    if (r.set !== null) check(`${tag}: altitude at the set instant is the threshold`, Math.abs(altAt(model, r.set, GW.lat, GW.lon) - riseSetThresholdDeg(model, r.set, body)) < 2e-3);
    if (r.transit !== null && r.transitAltitudeDeg !== null) {
      let maxAlt = -90;
      for (let k = 0; k <= 1440; k++) maxAlt = Math.max(maxAlt, altAt(model, jd0 + k / 1440, GW.lat, GW.lon));
      // The transit is the MERIDIAN passage. The Sun's declination moves ≤ 0.4°/day, so its transit is the day's
      // maximum to 1e-3°; the Moon's moves up to 5°/day, which displaces its maximum off the meridian by up to
      // ~0.02° of altitude (measured 0.011° at Greenwich) — the row holds the Moon to 0.03°.
      const tol = body === 'sun' ? 0.01 : 0.03;
      check(`${tag}: the transit altitude is the day's maximum within ${tol}°`, Math.abs(r.transitAltitudeDeg - maxAlt) < tol, `${r.transitAltitudeDeg.toFixed(3)}° vs sampled ${maxAlt.toFixed(3)}°`);
    } else check(`${tag}: a transit inside the day`, body === 'moon', 'the Moon skips a transit about once a month; the Sun never does');
  }
}
{
  // the Sun at Greenwich on the June solstice: rise before transit before set, transit near 12:02 UT
  const r = riseSetAtDay(model, localMeanDayStartJDUT(calendarToJD(2026, 6, 21), 0), GW.lat, GW.lon, 'sun');
  check('Sun Greenwich 2026-06-21: rise < transit < set, transit within 5 min of mean noon + the equation of time', r.rise !== null && r.transit !== null && r.set !== null && r.rise < r.transit && r.transit < r.set && Math.abs(utHours(r.transit) - 12.03) < 5 / 60, r.transit ? utHours(r.transit).toFixed(3) + ' h' : '—');
}

// ── 3. the polar states and the Moon's skipped events ──
const TROMSO = { lat: 69.6492, lon: 18.9553 };
{
  const up = riseSetAtDay(model, localMeanDayStartJDUT(calendarToJD(2026, 6, 21), TROMSO.lon), TROMSO.lat, TROMSO.lon, 'sun');
  check('Tromsø 2026-06-21: the Sun is always up', up.state === 'always-up' && up.rise === null && up.set === null && up.transitAltitudeDeg !== null && up.transitAltitudeDeg > 40, up.state);
  const down = riseSetAtDay(model, localMeanDayStartJDUT(calendarToJD(2026, 12, 21), TROMSO.lon), TROMSO.lat, TROMSO.lon, 'sun');
  check('Tromsø 2026-12-21: the Sun is always down', down.state === 'always-down' && down.rise === null && down.set === null && down.transitAltitudeDeg !== null && down.transitAltitudeDeg < 0, down.state);
}
{
  const BAB = { lat: 32.5364, lon: 44.4208 };
  /** @type {Record<string, number>} */ const counts = {};
  for (let d = 1; d <= 30; d++) {
    const r = riseSetAtDay(model, localMeanDayStartJDUT(calendarToJD(2026, 6, d), BAB.lon), BAB.lat, BAB.lon, 'moon');
    counts[r.state] = (counts[r.state] || 0) + 1;
  }
  check('Babylon June 2026: one Moon day without a rise, one without a set, the rest normal', counts['no-rise'] === 1 && counts['no-set'] === 1 && counts.normal === 28, JSON.stringify(counts));
}

// ── 4. the local-mean-time helpers ──
check('LMT = UT + λ/15: 12:00 UT at 45°E is 15 h, at 90°W is 6 h', localMeanTimeHours(2461000.0, 45) === 15 && localMeanTimeHours(2461000.0, -90) === 6);
check('the local mean day at 90°E starts a quarter day before the calendar midnight', localMeanDayStartJDUT(2461000.5, 90) === 2461000.25);
check('UT of a JD(UT)', utHours(2461000.5) === 0 && Math.abs(utHours(2461000.75) - 6) < 1e-9);

// ── 5. the era refusal and the input checks ──
check('the era is −8000…12000', OBSERVER_ERA_YEARS.min === -8000 && OBSERVER_ERA_YEARS.max === 12000);
/** @param {() => unknown} fn @returns {string|null} */
const codeOf = (fn) => { try { fn(); return null; } catch (e) { return /** @type {any} */ (e).code ?? 'thrown'; } };
check('riseSetAtDay at −9000 is refused with the code', codeOf(() => riseSetAtDay(model, calendarToJD(-9000, 1, 1), 0, 0, 'sun')) === OBSERVER_ERA_CODE);
check('moonAltitudeDegAt at +13000 is refused with the code', codeOf(() => moonAltitudeDegAt(model, calendarToJD(13000, 1, 1), 0, 0)) === OBSERVER_ERA_CODE);
check('inside the era nothing is thrown', codeOf(() => sunAltitudeDegAt(model, calendarToJD(-7999, 6, 1), 0, 0)) === null && codeOf(() => riseSetAtDay(model, calendarToJD(11999, 6, 1), 0, 0, 'moon')) === null);
check('a bad latitude, longitude or body is refused', codeOf(() => riseSetAtDay(model, 2461000.5, 91, 0, 'sun')) === 'thrown' && codeOf(() => riseSetAtDay(model, 2461000.5, 0, 181, 'sun')) === 'thrown' && codeOf(() => riseSetAtDay(model, 2461000.5, 0, 0, /** @type {any} */ ('mars'))) === 'thrown');

// ── 6. purity ──
{
  const a = riseSetAtDay(model, 2461000.5, 40, -3, 'moon');
  const b = riseSetAtDay(model, 2461000.5, 40, -3, 'moon');
  check('two identical calls answer identically', JSON.stringify(a) === JSON.stringify(b));
}

// ── 7. ONE home: the moved Moon-altitude function ≡ the API's former body at the lunar list's documented instants ──
{
  const list = JSON.parse(readFileSync(new URL('../../../public/input/lunar-eclipses-historical.json', import.meta.url), 'utf8'));
  /** @type {{jd: number, site: {lat: number, lon: number}}[]} */
  const sited = list.entries.filter((/** @type {any} */ e) => e.site);
  let worst = 0;
  for (const e of sited) {
    for (const dh of [-2, 0, 2]) {
      const jd = e.jd + dh / 24;
      worst = Math.max(worst, Math.abs(moonAltitudeDegAt(model, jd, e.site.lat, e.site.lon) - legacyMoonAltitudeDegAt(trueModel, jd, e.site.lat, e.site.lon)));
    }
  }
  check(`moonAltitudeDegAt ≡ the former API body at ${sited.length} sites × 3 instants (−746…2029) within 5e-4°`, sited.length >= 28 && worst < 5e-4, `worst ${worst.toExponential(2)}°`);
}

console.log(fail ? `\n${fail} FAILED` : '\nall passed');
process.exit(fail ? 1 : 0);
