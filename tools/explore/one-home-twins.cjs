#!/usr/bin/env node
/**
 * Plan 72 piece A — the one-home sweep's INSTRUMENT: every quantity of date the Node side computes twice, both sides
 * evaluated at the same instants and read bit by bit, BEFORE any collapse (holisticuniverse plan 72 §1, §4 A;
 * the owner's "Start piece A", 2026-12-21). Print-only; frozen research one-off.
 *
 * THE QUESTION PER PAIR. Two functions carry one name (or one quantity's name twice). Are they the SAME function —
 * bit-identical at every probe epoch, so one can become a reader of the other (R72-1) — or TWO QUANTITIES that a
 * name has been hiding (a different day base, a different year, a different axis), which get two names and no
 * tolerance? The verdict is read off `Object.is` at the probes; the distance is printed in ulps of the compared
 * value and in SI seconds (or days), so the CLASS of a split is named, not just its presence.
 *
 * THE PAIRS (plan 72 §1; A = the model slice through `createModel()`'s surface, B = the chain through tools/lib's
 * Node twin, C = the browser fixture where one exists):
 *   P1 the ΔT twin           A `epoch.deltaTSecondsAtYear`           B `meanDeltaTSecondsAtAge` + the fit's anchor  → expected TWIN
 *   P2 the observable day    A `lengths.lodRealSeconds`              B `computeLodRealSecondsAtEpoch`, C `lodReal@…Ma` → expected TWIN
 *   P3 the year in days      A `lengths.tropicalYearDays`            B `meanYearInDaysAtAge`, `meanTropicalYearDaysAtAge` → expected TWO
 *   P4 the sidereal day      A `lengths.siderealDaySeconds`          B `meanSiderealDayAtAge`                          → expected TWO
 *   P5 the stellar day       A `lengths.stellarDaySeconds`           B the chain's `meanStellarDayProjectedAtAge` (what tools/lib
 *                            exports under the name `meanStellarDayAtAge`, its line 86), B″ the chain's unprojected
 *                            `meanStellarDayAtAge`, the J2000 constant tools/lib `meanStellarDay`, the referee `stellarDay` (IAU) → expected TWO
 *   P6 the ΔT cycle-flag list — where the literal ['bond','hallstatt','jose5','jose4'] is WRITTEN, by file:line.
 *
 * THE PROBES. The engine years the gates probe (2000, 1900, 1000, 0, −2000, −4000, 6000, 32682) and the deep rows
 * (−25,000, −100,000, −302,635, −1 Myr, 10 Ma, 100 Ma, 500 Ma, 2,460 Ma, 4,000 Ma) — the age axis through the ONE
 * anchor, J2000 = 2000.0 (doc 111 §1.53). A side that answers null or NaN prints "—" and the probe is not counted.
 *
 * EXIT. 1 when a pair §1 EXPECTS to be a twin reads apart at any probe — that is a finding, recorded in plan 72 §10
 * before anything is collapsed; 0 otherwise (a TWO-QUANTITIES pair is the expected reading, not a failure).
 *
 *   node tools/explore/one-home-twins.cjs                      every pair
 *   ONE_HOME_PAIRS=P5,P6 node tools/explore/one-home-twins.cjs  a subset (the deep probes of P4/P5 take minutes)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..');
const P = require('@essrt/physics');
const { createModel, DEFAULT_CONSTANTS: K, FITTED_COEFFICIENTS: F } = P;
const DT = require(path.join(ROOT, 'tools/lib/deep-time.js'));
const C = require(path.join(ROOT, 'tools/lib/constants.js'));
// The chain itself, built as tools/lib builds it (its lines 53–61), to reach the two stellar-day FORMS by their own
// names — tools/lib exports the projected one under the unprojected one's name.
const { DEEP_MODES_ARTIFACT } = require('@essrt/physics/moon/deep-modes-artifact');
const { MOON_DISTANCE_ARTIFACT } = require('@essrt/physics/deltat/moon-distance-artifact');
const CH = P.createDeepTimeChain({
  constants: K, fitted: F, deepModes: DEEP_MODES_ARTIFACT, moonDistanceArtifact: MOON_DISTANCE_ARTIFACT,
  ageAnchorYear: 2000, stellarDayRaProjection: C.STELLAR_DAY_RA_PROJECTION,
});
const ONLY = (process.env.ONE_HOME_PAIRS || '').split(',').map((s) => s.trim()).filter(Boolean);
const want = (id) => ONLY.length === 0 || ONLY.includes(id);

const M = createModel();
const yearToTMa = (year) => (2000 - year) / 1e6;
const ulpOf = (x) => Math.pow(2, Math.floor(Math.log2(Math.abs(x))) - 52);
const finite = (x) => typeof x === 'number' && Number.isFinite(x);

const PROBE_YEARS = [2000, 1900, 1000, 0, -2000, -4000, 6000, 32682, -25000, -100000, -302635, -1000000];
const PROBE_AGES_MA = [10, 100, 500, 2460, 4000];
const PROBES = [...PROBE_YEARS, ...PROBE_AGES_MA.map((tMa) => 2000 - tMa * 1e6)];
const labelOf = (year) => (Math.abs(year) < 1e7 ? String(year) : `${((2000 - year) / 1e6).toFixed(0)} Ma`);

const fmt = (x, digits = 6) => (finite(x) ? x.toFixed(digits) : '—');
const fmtUlp = (d, ref) => (finite(d) && finite(ref) ? (d / ulpOf(ref)).toFixed(1) : '—');

/** Read one pair at every probe; return {rows, twin, maxAbs, maxUlp, n}. */
function readPair(name, unit, sides, digits = 6) {
  if (!want(name.slice(0, 2))) return { skipped: true, twin: false, maxAbs: NaN, maxUlp: NaN, n: 0 };
  const rows = [];
  let twin = true, maxAbs = 0, maxUlp = 0, n = 0;
  for (const year of PROBES) {
    const vals = sides.map((s) => { try { return s.fn(year); } catch (e) { return NaN; } });
    const [a, b] = vals;
    const ok = finite(a) && finite(b);
    if (ok) {
      n++;
      const d = Math.abs(a - b);
      if (!Object.is(a, b)) twin = false;
      maxAbs = Math.max(maxAbs, d);
      maxUlp = Math.max(maxUlp, d / ulpOf(b));
    }
    rows.push({ year, vals, d: ok ? a - b : NaN });
  }
  console.log(`\n${name}  [${unit}]`);
  console.log(`  ${'probe'.padStart(10)}  ${sides.map((s) => s.label.padStart(20)).join('  ')}  ${'A − B'.padStart(14)}  ${'ulp(B)'.padStart(8)}`);
  for (const r of rows) {
    console.log(`  ${labelOf(r.year).padStart(10)}  ${r.vals.map((v) => fmt(v, digits).padStart(20)).join('  ')}  ${(finite(r.d) ? r.d.toExponential(3) : '—').padStart(14)}  ${fmtUlp(Math.abs(r.d), r.vals[1]).padStart(8)}`);
  }
  twin = n > 0 && twin;   // an unanswered pair is not a twin
  const verdict = n === 0 ? 'NO PROBE ANSWERED' : twin ? 'TWIN — bit-identical at every probe' : `TWO QUANTITIES — max |A − B| ${maxAbs.toExponential(3)} ${unit} (${maxUlp.toFixed(0)} ulp) over ${n} probes`;
  console.log(`  verdict: ${verdict}`);
  return { skipped: false, twin, maxAbs, maxUlp, n };
}

let failures = 0;
const expectTwin = (pair, result) => {
  if (result.skipped) return;
  if (!result.twin) { failures++; console.log(`  FINDING: ${pair} is expected to be a twin and reads apart${result.n === 0 ? ' (no probe answered)' : ''}.`); }
};
const expectTwo = (pair, result) => {
  if (result.skipped) return;
  if (result.twin) console.log(`  NOTE: ${pair} was expected to be two quantities and reads bit-identical — a collapse candidate the plan did not list.`);
};

console.log('one-home-twins — plan 72 piece A: both sides of every pair at the probe epochs, read bit by bit');
console.log(`model ${M.meta?.modelVersion ?? '?'} · probes ${PROBES.length} (${PROBE_YEARS.length} engine years, ${PROBE_AGES_MA.length} deep ages)`);

// ── P1 the ΔT twin ────────────────────────────────────────────────────────────────────────────────────────────────
const dtAnchor = F.DT_ANCHOR.deltaTStartSeconds;
const p1 = readPair('P1  ΔT of date (TT − UT)', 's', [
  { label: 'A slice epoch.deltaT', fn: (y) => M.epoch.deltaTSecondsAtYear(y) },
  { label: 'B chain anchor+meanΔT', fn: (y) => dtAnchor + DT.meanDeltaTSecondsAtAge(yearToTMa(y)) },
], 6);
expectTwin('P1', p1);

// ── P2 the observable day composite ───────────────────────────────────────────────────────────────────────────────
const p2 = readPair('P2  the observable day LOD_real (kinematic + ecliptic term + cycle stack)', 's', [
  { label: 'A slice lodRealSeconds', fn: (y) => M.lengths.lodRealSeconds(y) },
  { label: 'B chain computeLodReal', fn: (y) => DT.computeLodRealSecondsAtEpoch(y) },
], 9);
expectTwin('P2', p2);
// the browser side: the fixture's lodReal@…Ma rows against B (the cross-engine gate's exact class)
if (want('P2')) {
  const fixture = JSON.parse(fs.readFileSync(path.join(ROOT, 'packages/fixtures/regression/script-js.json'), 'utf8')).values;
  let nC = 0, exactC = 0;
  for (const [key, browserVal] of Object.entries(fixture)) {
    const m = key.match(/^lodReal@(-?\d+(?:\.\d+)?)Ma$/);
    if (!m) continue;
    const nodeVal = DT.computeLodRealSecondsAtEpoch(2000 - Number(m[1]) * 1e6);
    nC++; if (Object.is(browserVal, nodeVal)) exactC++;
    else console.log(`  C browser ${key}: ${browserVal} vs B ${nodeVal} — ${(Math.abs(browserVal - nodeVal) / ulpOf(nodeVal)).toFixed(1)} ulp`);
  }
  console.log(`  C the browser fixture's lodReal rows ≡ B: ${exactC}/${nC} bit-identical`);
  if (exactC !== nC) { failures++; console.log('  FINDING: the browser\'s composite reads apart from the chain\'s.'); }
}

// ── P3 the year in days ────────────────────────────────────────────────────────────────────────────────────────────
const p3 = readPair('P3  the tropical year in days of date', 'd', [
  { label: 'A slice tropicalYearDays', fn: (y) => M.lengths.tropicalYearDays(y) },
  { label: 'B chain meanYearInDays', fn: (y) => DT.meanYearInDaysAtAge(yearToTMa(y)) },
  { label: 'B′ chain tropYearDays(SI)', fn: (y) => DT.meanTropicalYearDaysAtAge(yearToTMa(y)) },
  { label: 'A′ deep year / kinematic', fn: (y) => DT.meanTropicalYearSecondsAtAge(yearToTMa(y)) / DT.computeLodKinematicSecondsAtEpoch(y) },
], 9);
expectTwo('P3', p3);
console.log('  what differs: A divides the ONE-FAMILY year (route B inside its window, the deep law beyond) by the KINEMATIC day;');
console.log('  B divides the deep law\'s year by the SOLAR day (kinematic + ecliptic term); A′ isolates the day base from the year.');

// ── P4 the sidereal day ────────────────────────────────────────────────────────────────────────────────────────────
const p4 = readPair('P4  the mean sidereal day of date', 's', [
  { label: 'A slice siderealDay', fn: (y) => M.lengths.siderealDaySeconds(y) },
  { label: 'B chain meanSiderealDay', fn: (y) => DT.meanSiderealDayAtAge(yearToTMa(y)) },
  { label: 'A′ A\'s form on kinematic', fn: (y) => { const Y = M.lengths.tropicalYearDays(y); return DT.computeLodKinematicSecondsAtEpoch(y) * Y / (Y + 1); } },
], 9);
expectTwo('P4', p4);
console.log('  what differs: A = LOD_real · Y/(Y+1) on the tropical year in days (the browser\'s form, the Days & Years row);');
console.log('  B = T_sid / (T_sid/LOD_kin + 1 + 1/T_p) on the KINEMATIC day and the SIDEREAL year with the precession turn.');

// ── P5 the stellar day ─────────────────────────────────────────────────────────────────────────────────────────────
const p5 = readPair('P5  the mean stellar day of date', 's', [
  { label: 'A slice stellarDay', fn: (y) => M.lengths.stellarDaySeconds(y) },
  { label: 'B chain stellarProjected', fn: (y) => CH.meanStellarDayProjectedAtAge(yearToTMa(y)) },
  { label: 'B″ chain stellar(unproj.)', fn: (y) => CH.meanStellarDayAtAge(yearToTMa(y)) },
  { label: 'tools/lib meanStellarDayAtAge', fn: (y) => DT.meanStellarDayAtAge(yearToTMa(y)) },
], 9);
expectTwo('P5', p5);
if (want('P5')) {
  console.log('  what differs: A = the slice\'s sidereal day (on LOD_real, the tropical-year form) + the equinox\'s daily regression projected');
  console.log('  by cos ε(t) (the hybrid ε of date); B = the chain\'s sidereal day (kinematic day, sidereal year) + the same regression projected by');
  console.log('  the J2000 constant cos ε₀ (deps.stellarDayRaProjection); B″ drops the projection. tools/lib exports B under B″\'s NAME (its line 86).');
  const findKey = (obj, key, depth = 0) => {
    if (!obj || typeof obj !== 'object' || depth > 4) return undefined;
    if (key in obj) return obj[key];
    for (const v of Object.values(obj)) { const r = findKey(v, key, depth + 1); if (r !== undefined) return r; }
    return undefined;
  };
  const referee = findKey(K, 'stellarDay');
  const atJ2000 = {
    'A slice stellarDay(2000)': M.lengths.stellarDaySeconds(2000),
    'B chain projected(0)': CH.meanStellarDayProjectedAtAge(0),
    'B″ chain unprojected(0)': CH.meanStellarDayAtAge(0),
    'tools/lib meanStellarDayAtAge(0) (= B)': DT.meanStellarDayAtAge(0),
    'tools/lib meanStellarDay (J2000 const)': C.meanStellarDay,
    'referee K.stellarDay (IAU, on 86,400 s)': referee,
    'A′ A\'s form on the kinematic day': (() => { const Y = M.lengths.tropicalYearDays(2000); const sid = DT.computeLodKinematicSecondsAtEpoch(2000) * Y / (Y + 1); const Tp = DT.certifiedAxialPrecessionJ2000Years(); return sid * (1 + C.STELLAR_DAY_RA_PROJECTION / (Tp * (Y + 1))); })(),
  };
  console.log('  at J2000, every form against the IAU referee (seconds; Δ vs the referee in ms):');
  for (const [k, v] of Object.entries(atJ2000)) {
    console.log(`    ${k.padEnd(42)} ${fmt(v, 7).padStart(16)}  ${finite(v) && finite(referee) ? ((v - referee) * 1e3).toFixed(4).padStart(9) + ' ms' : ''}`);
  }
  console.log('  the referee rides the SI day of exactly 86,400 s; the forms of date ride LOD_real (A) or the kinematic day (B) — the J2000');
  console.log('  split between them is the day base (LOD_real − 86,400 = ' + ((M.lengths.lodRealSeconds(2000) - 86400) * 1e3).toFixed(3) + ' ms), not the projection; R72-4 decides on the form.');
}

// ── P6 the cycle-flag list, written where ──────────────────────────────────────────────────────────────────────────
if (want('P6')) {
  const files = [
    'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/deltat/cycles.cjs', 'packages/physics/src/constants/coefficients.js',
    'tools/lib/deep-time.js', 'src/script.js', 'packages/fitting/src/dt-corrections-fit.cjs', 'tools/fit/dt-corrections-fit.js',
  ];
  // a list ['bond', 'hallstatt', …] or an object literal { bond: true, hallstatt: true, … } — up to 16 characters
  // between the names covers both; a doc comment that merely names the four in order is listed too
  const re = /bond.{1,16}?hallstatt.{1,16}?jose5.{1,16}?jose4/;
  console.log('\nP6  the ΔT cycle-flag list — every place the four names are written in order (a list or an object literal):');
  let hits = 0;
  for (const f of files) {
    const p = path.join(ROOT, f);
    if (!fs.existsSync(p)) continue;
    fs.readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      if (re.test(line)) { hits++; console.log(`  ${f}:${i + 1}  ${line.trim().slice(0, 110)}`); }
    });
  }
  console.log(`  ${hits} literal(s); the home candidate is deltat/cycles.cjs (the cycle definitions) — every list above becomes a read of it.`);
}

console.log(`\n${failures === 0 ? 'OK' : 'FINDINGS'} — expected twins: ${failures === 0 ? 'all bit-identical' : failures + ' read apart'}; the TWO-QUANTITIES pairs are the plan\'s §1 as measured.`);
process.exit(failures === 0 ? 0 : 1);
