#!/usr/bin/env node
/**
 * RISE AND SET AT A PLACE — the observer tier against its external referee (plan 66 B). A GATE: fails or passes.
 *
 *   node tools/verify/rise-set.js
 *
 * Reads data/rise-set-reference.json — astropy's TOPOCENTRIC geometric altitude of the Sun's and the
 * Moon's centre (ERFA's built-in bodies) with the standard thresholds at twelve places through the
 * local mean day of the 15th of every month of 2026, written by scripts/rise_set_reference.py --write —
 * and runs the model's own instrument (packages/physics/src/observer/rise-set.cjs riseSetAtDay: the
 * GEOCENTRIC altitude on the model's apparent places of date, the Moon's threshold on its parallax of
 * date) on the same 288 site-days:
 *   1. the record names the CURRENT referee script and the CURRENT inputs it read (their fingerprints in
 *      tools/lib/artifact-inputs.js's convention — a JSON by its content minus the documentation keys, so a
 *      description edit moves nothing, the script by its bytes: the lunar list the ten sites come from, the
 *      astro reference the Moon's diameter comes from) — a change without a regenerated record fails naming
 *      the command; the referee's thresholds — its own copy of Meeus's
 *      convention, an unavoidable twin — ≡ the package's constants and the Moon's radius ≡ the model's
 *      lunar diameter / 2 (the twin pinned to its one home);
 *   2. every row's STATE agrees (normal / no-rise / no-set / always-up / always-down), and every event
 *      is present on both sides or on neither;
 *   3. every instant within the tolerance MEASURED before this gate was written (843 events on the
 *      plan-66 build: rise and set rms 2–4 s, the Moon 2–3 s early on average — the truncated series
 *      and no nutation —, the transit within 3 s; the one wide spread Tromsø's shallow horizon, 28 s):
 *      rise and set within RISE_SET_TOLERANCE_S below 60° latitude and within POLAR_TOLERANCE_S at or
 *      above it, the transit within TRANSIT_TOLERANCE_S — each ~3× the measured maximum of its class.
 * The summary prints the per-class rms and maximum so a drift inside the tolerance is seen.
 *
 * Fail-proven: ESSRT_RISE_SET_PLANT=1 hands the tier a model whose GMST is 0.25° off (one minute of
 * clock) — every rise, set and transit fails its tolerance.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { matchesRecorded, fingerprint } = require('../lib/artifact-inputs.js');

const ROOT = path.join(__dirname, '..', '..');
const RECORD = 'data/rise-set-reference.json';
const SCRIPT = 'scripts/rise_set_reference.py';
const PLANT = process.env.ESSRT_RISE_SET_PLANT === '1';

const RISE_SET_TOLERANCE_S = 20;     // |lat| < 60°: measured max 6.3 s (the Moon at Herrevad Abbey)
const POLAR_TOLERANCE_S = 90;        // |lat| ≥ 60°: measured max 28.4 s (the Sun at Tromsø)
const TRANSIT_TOLERANCE_S = 10;      // measured max 3.0 s
const POLAR_LAT_DEG = 60;

let fail = 0;
/** @param {string} msg */
const bad = (msg) => { console.log(`FAIL  ${msg}`); fail++; };
/** @param {string} msg */
const ok = (msg) => console.log(`PASS  ${msg}`);

async function main() {
  const { createModel, riseSetAtDay, SUN_RISE_SET_ALTITUDE_DEG, HORIZON_REFRACTION_DEG } = await import('@essrt/physics');
  const rec = JSON.parse(fs.readFileSync(path.join(ROOT, RECORD), 'utf8'));

  // 1. the record names the current referee script and the current inputs it read
  for (const file of [SCRIPT, 'public/input/lunar-eclipses-historical.json', 'public/input/astro-reference.json']) {
    const recorded = rec.inputs && rec.inputs[file] && rec.inputs[file].fingerprint;
    if (!matchesRecorded(file, recorded)) bad(`${RECORD} was generated on another ${file} (recorded ${String(recorded).slice(0, 28)}… vs ${fingerprint(file).slice(0, 28)}…) — regenerate: python3 ${SCRIPT} --write`);
    else ok(`${RECORD} names the current ${file} (${String(recorded).slice(0, 28)}…)`);
  }
  console.log(`      referee: astropy ${rec.referee.astropy}, erfa ${rec.referee.erfa}, ${rec.referee.ephemeris}`);

  const trueModel = createModel();
  // the referee's thresholds — its own copy of Meeus's convention — pinned to the package's constants and the model's lunar diameter
  const th = rec.referee.thresholds || {};
  const moonRadiusModelKm = trueModel.constants.bodyDiametersKm.moon / 2;
  if (th.sunDeg === SUN_RISE_SET_ALTITUDE_DEG && th.horizonRefractionDeg === HORIZON_REFRACTION_DEG && th.moonRadiusKm === moonRadiusModelKm) {
    ok(`the referee's thresholds ≡ the package's (Sun ${th.sunDeg}°, refraction ${th.horizonRefractionDeg}°) and its Moon radius ≡ the model's diameter / 2 (${th.moonRadiusKm} km)`);
  } else bad(`the referee's thresholds part from their one home: record ${JSON.stringify(th)} vs package ${SUN_RISE_SET_ALTITUDE_DEG} / ${HORIZON_REFRACTION_DEG}, model Moon radius ${moonRadiusModelKm} km`);
  /** @type {any} */
  const model = PLANT
    ? { ...trueModel, eclipse: { ...trueModel.eclipse, gmstDegAtJD: (/** @type {number} */ jd) => trueModel.eclipse.gmstDegAtJD(jd) + 0.25 } }
    : trueModel;

  // 2 + 3. every row
  /** @type {Record<string, number[]>} */
  const diffs = {};
  let stateBad = 0, presenceBad = 0, toleranceBad = 0, events = 0;
  for (const r of rec.rows) {
    const m = riseSetAtDay(model, r.jdUTStart, r.latDeg, r.lonDeg, r.body);
    if (m.state !== r.state) { stateBad++; bad(`${r.site} ${r.date} ${r.body}: state ${m.state} vs the referee's ${r.state}`); }
    const polar = Math.abs(r.latDeg) >= POLAR_LAT_DEG;
    for (const ev of /** @type {const} */ (['rise', 'set', 'transit'])) {
      const a = m[ev], b = r[ev];
      if (a === null && b === null) continue;
      if (a === null || b === null) { presenceBad++; bad(`${r.site} ${r.date} ${r.body} ${ev}: model ${a === null ? 'none' : 'present'}, referee ${b === null ? 'none' : 'present'}`); continue; }
      const ds = (a - b) * 86400;
      events++;
      (diffs[`${r.body} ${ev}`] ||= []).push(ds);
      const tol = ev === 'transit' ? TRANSIT_TOLERANCE_S : polar ? POLAR_TOLERANCE_S : RISE_SET_TOLERANCE_S;
      if (!(Math.abs(ds) <= tol)) { toleranceBad++; if (toleranceBad <= 12) bad(`${r.site} ${r.date} ${r.body} ${ev}: model − referee ${ds.toFixed(1)} s > ${tol} s`); }
    }
  }
  if (toleranceBad > 12) bad(`… ${toleranceBad - 12} more tolerance failures`);
  if (stateBad === 0) ok(`every state agrees (${rec.rows.length} site-days)`);
  if (presenceBad === 0) ok(`every event present on both sides or on neither (${events} events)`);
  if (toleranceBad === 0) ok(`every event within its tolerance (rise/set ${RISE_SET_TOLERANCE_S} s below ${POLAR_LAT_DEG}°, ${POLAR_TOLERANCE_S} s at or above; transit ${TRANSIT_TOLERANCE_S} s)`);
  for (const k of Object.keys(diffs).sort()) {
    const a = diffs[k];
    const mean = a.reduce((s, x) => s + x, 0) / a.length;
    const rms = Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
    const max = Math.max(...a.map(Math.abs));
    console.log(`      ${k.padEnd(13)} n ${String(a.length).padStart(3)}  mean ${mean.toFixed(2).padStart(6)} s  rms ${rms.toFixed(2).padStart(5)} s  max ${max.toFixed(1).padStart(5)} s`);
  }
  console.log(fail ? `\nrise-set: ${fail} FAILED` : '\nrise-set: all passed');
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
