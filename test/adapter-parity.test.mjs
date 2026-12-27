/**
 * Adapter-parity gate (plan 77): the Node adapter layer's DELIBERATE second instances read
 * bit-identical to the ONE shipped model's published instances, leaf by leaf.
 *
 *   node test/adapter-parity.test.mjs          (exit 1 on any leaf apart)
 *   ESSRT_ADAPTER_PARITY_PLANT=1 …              (the fail-proof: one adapter leaf perturbed by one part in 10¹²)
 *
 * Two constructions in `tools/lib` are the same @essrt/physics factory the model's slices run, on
 * the same inputs, kept as their own instances for a reason the shared instance cannot serve:
 *   - `tools/lib/deep-time.js`'s chain — the COUNTERFACTUAL chain: `createDeepTimeChain` with the
 *     fitting pipeline's env gates (DT_CORRECTIONS_DISABLED, DT_RESONATOR_DISABLED,
 *     ESSRT_GIA_ONLY_RATE_OVERRIDE) folded into its flags and fitted inputs; identical to
 *     `MODEL.deepTimeChain` when no gate is set — this gate runs with none set;
 *   - `tools/lib/deep-orbital-history.js`'s one-source movement — the UNSEATED walk the bank
 *     generators run on (the model instance is seated on their output).
 * What can part the two instances is an INPUT that moved on one side only (the planets' AU ratios,
 * the stellar day's projection, the age anchor, a bank seat): a difference here is a finding about
 * that input, never a tolerance. EXACT means `a === b`, or both null, or both NaN.
 *
 * The four comparisons (the plan's draft measurement, `p77-measure.cjs`, 2026-12-27: all EXACT):
 *   1. every common one-argument function of the two chains at the age set (ages in Myr before
 *      J2000) or, for the year-keyed ones, at the year set;
 *   2. the adapter's deep-calendar readers (pos ↔ JD, the TT instant, the ΔT bridge) vs the model's
 *      `time.*` and `eclipse.deltaTSecondsAtJD` at five positions to the domain's edges and four era JDs;
 *   3. the adapter's one-source sample and its year-length family vs `earth.oneSourceSampleAt` and
 *      `yearLengths` at the year set (the year lengths inside the published ±2 Myr window);
 *   4. the lunar plane scales built on the adapter's chain vs `moon.planeScalesAtAge` at the ages
 *      (the scene twin reads the model's since plan 77; this pins the chain's two regime readers).
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const DT = require('../tools/lib/deep-time.js');
const C = require('../tools/lib/constants.js');
const { MODEL } = require('../tools/lib/model.js');
const DOH = require('../tools/lib/deep-orbital-history.js');
const { createLunarPlaneScales } = require('@essrt/physics/moon/plane-of-date');

const PLANT = process.env.ESSRT_ADAPTER_PARITY_PLANT === '1';
const AGES_MA = [-1, -0.3, -0.0001, 0, 0.0001, 0.3, 1, 5, 100, 400, 2460, 4425];
const YEARS = [-4998000, -998000, -302635, -25000, -4000, 0, 2000, 2025, 6000, 32682, 1002000];
const POSITIONS = [0, -1e6, -400e6, -2000e6, 500e6];
const ERA_JDS = [2451545.0, 2415020.5, 1721057.5, 2451545.0 - 25000 * 365.25];
const YEAR_KEYED = /AtYear$|AtEpoch$|Correction$|Rate$|Sum$|^h5Correction$/;

/** @type {Array<{ what: string, a: unknown, b: unknown }>} */
const apart = [];
let leaves = 0;

/** @param {unknown} a @param {unknown} b @returns {boolean} */
function exact(a, b) {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return Number.isNaN(a) && Number.isNaN(b);
  return false;
}
/** Compare two values leaf by leaf (numbers, nulls, plain objects of them). @param {string} what @param {unknown} a @param {unknown} b */
function compare(what, a, b) {
  if (a !== null && typeof a === 'object' && b !== null && typeof b === 'object') {
    const ka = Object.keys(a), kb = Object.keys(b);
    for (const k of new Set([...ka, ...kb])) compare(`${what}.${k}`, /** @type {Record<string, unknown>} */ (a)[k], /** @type {Record<string, unknown>} */ (b)[k]);
    return;
  }
  leaves++;
  if (!exact(a, b)) apart.push({ what, a, b });
}
/** @param {() => unknown} f @returns {unknown} the value, or the string 'throw' */
const safe = (f) => { try { return f(); } catch { return 'throw'; } };

// 1. the chains
const A = DT.chain, M = MODEL.deepTimeChain;
/** @type {string[]} */
const common = Object.keys(A).filter((k) => typeof A[k] === 'function' && typeof M[k] === 'function' && A[k].length === 1);
const onlyA = Object.keys(A).filter((k) => !(k in M)), onlyM = Object.keys(M).filter((k) => !(k in A));
for (const k of common) {
  const xs = YEAR_KEYED.test(k) ? YEARS : AGES_MA;
  for (const x of xs) {
    let a = safe(() => A[k](x));
    if (PLANT && k === 'meanLodSecondsAtAge' && x === 100 && typeof a === 'number') a *= 1 + 1e-12;
    compare(`chain.${k}(${x})`, a, safe(() => M[k](x)));
  }
}
if (onlyA.length || onlyM.length) apart.push({ what: 'chain key sets', a: onlyA.join(','), b: onlyM.join(',') });

// 2. the deep calendar's readers
for (const pos of POSITIONS) {
  const year = C.startmodelYear + pos;
  const jd = DT.jdFromPos(pos);
  compare(`calendar.jdFromPos(${pos})`, jd, MODEL.time.positionYearToJDUT(year));
  compare(`calendar.jdTTFromPos(${pos})`, DT.jdTTFromPos(pos), MODEL.time.positionYearToJDTT(year));
  if (typeof jd === 'number') {
    const p = MODEL.time.jdUTToPositionYear(jd);
    compare(`calendar.posFromJD(${pos})`, DT.posFromJD(jd), p === null ? null : p - C.startmodelYear);
    compare(`calendar.deltaTSecondsAtJdUT(${pos})`, DT.deltaTSecondsAtJdUT(jd), MODEL.eclipse.deltaTSecondsAtJD(jd));
  }
}
for (const jd of ERA_JDS) compare(`calendar.frameworkDeltaT(${jd})`, DT.frameworkDeltaT(jd), MODEL.eclipse.deltaTSecondsAtJD(jd));

// 3. the one-source movement
const osm = DOH.createOneSourceMovement();
for (const y of YEARS) {
  const a = osm.sampleAt(y), b = MODEL.earth.oneSourceSampleAt(y);
  for (const k of Object.keys(a)) if (typeof a[k] === 'number') compare(`oneSource.sampleAt(${y}).${k}`, a[k], b[k]);
}
const YL = ['tropicalYearSecondsAtYear', 'siderealYearSecondsAtYear', 'anomalisticYearSecondsAtYear', 'axialPrecessionYearsAtYear', 'perihelionPrecessionYearsAtYear'];
for (const y of YEARS.filter((y) => Math.abs(y - 2000) <= MODEL.lunisolar.publishedWindowYears)) for (const k of YL) compare(`yearLengths.${k}(${y})`, osm.yearLengths[k](y), MODEL.yearLengths[k](y));

// 4. the lunar plane scales on the adapter's chain
const scales = createLunarPlaneScales({ tiltDegAtAge: DT.meanLaplaceTiltFromEclipticDegAtAge, freeInclinationDegAtAge: DT.meanLunarFreeInclinationDegAtAge });
for (const t of AGES_MA.filter((t) => t >= 0)) compare(`planeScales(${t})`, scales(t), MODEL.moon.planeScalesAtAge(t));

console.log(`adapter parity — ${common.length} chain functions, ${leaves} leaves compared; ${apart.length} apart${PLANT ? ' (PLANT set: one chain leaf perturbed by 1e-12)' : ''}`);
for (const r of apart.slice(0, 12)) console.log(`  APART  ${r.what}: adapter ${String(r.a)} | model ${String(r.b)}`);
if (apart.length) { console.log('FAIL — an adapter instance parted from the model: an input moved on one side (never a tolerance)'); process.exit(1); }
console.log('PASS — every adapter instance ≡ the model, bit-exact');
