/**
 * Plan 71's rider — the cardinal secant's criterion on its function's GRAIN (model/cardinal-instants.js):
 * the apparent-Sun longitude the solver reads is a double-precision staircase whose step is one ulp of
 * the JD (1.7 µas in the era, 27–215 µas at −100 kyr … −1 Myr), and the former fixed 1e-10° (0.36 µas)
 * criterion sat below it everywhere — met by luck at two of eight probe epochs, the 40 steps exhausted at
 * the other six, the landing then wherever the last-bit roundings sent it (560 ULP apart between two
 * runtimes at the −4000 winter solstice; doc 111 §1.57's class — a criterion finer than the axis it is
 * read on). The solve now measures the grain at its seed and stops on it.
 *
 * Rows, at nine epochs × four cardinal types:
 *   1. CONVERGED — the iteration stops before its 40-step bound at every probe (never exhausted);
 *   2. ON THE GRAIN — the residual at the landing is within GRAIN_SPREAD angular steps of the grain the
 *      TEST measures itself at the landing, and the instrument's own grain reading agrees with it within
 *      the same factor (the grain is a max over seven doubling samples, measured 2.0–2.5× apart between
 *      the seed and the landing; the bound is the next power of two, 4);
 *   3. PATH — four seeds (−7, −0.3, +0.3, +7 d) land within PATH_PLATEAUS plateaus of each other
 *      (measured 0–8 ulp before the change, the plateau 1–4 ulp in the era);
 *   4. PURE — the same seed twice is bit-identical;
 *   5. SURFACE — `cardinal.jdNearUT` ≡ the detail's landing (one solver, two names).
 *
 *   node packages/physics/test/cardinal-solver.test.mjs          (exit 1 on fail;
 *     ESSRT_CARDINAL_PLANT=1 hands the solver a grain 1000× coarser than measured — row 2 must fail)
 */
import { createModel } from '../src/index.js';

let fail = 0;
/** @param {string} name @param {boolean} ok @param {string} [detail] */
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); if (!ok) fail++; };

const PLANT = process.env.ESSRT_CARDINAL_PLANT === '1';
const opts = PLANT ? { grainScale: 1000 } : undefined;
const m = createModel();
const J2000 = 2451545, SI_YEAR = 365.2422;
const EPOCHS = [2000, 1000, -2000, -4000, 6000, 32682, -100000, -400000, -1000000];
const TYPES = ['VE', 'SS', 'AE', 'WS'];
const SEED_OFFSETS = [-7, -0.3, 0.3, 7];
const PATH_PLATEAUS = 16;
const GRAIN_SPREAD = 4;
const ulpOf = (/** @type {number} */ x) => 2 ** (Math.floor(Math.log2(Math.abs(x))) - 52);
const wrapDeg = (/** @type {number} */ x) => ((((x) + 540) % 360 + 360) % 360) - 180;
/** @type {Record<string, number>} */
const targetDeg = { VE: 0, SS: 90, AE: 180, WS: 270 };

let rows = 0;
for (const year of EPOCHS) {
  for (const type of TYPES) {
    const seed = J2000 + (year - 2000) * SI_YEAR + 79.3 + (targetDeg[type] / 360) * SI_YEAR;
    const d = m.cardinal.solveDetailNearUT(seed, type, opts);
    const label = `${type}@${year}`;
    rows++;
    // 1. converged
    check(`converged  ${label}`, d.iterations < 40, `${d.iterations} iterations`);
    // 2. on the grain — the test's own grain reading at the landing (on the finder axis: the landing plus the bridge)
    const jdFinder = d.jdUT + m.eclipse.ttBridgeSeconds / 86400;
    const g = m.cardinal.grainAtUT(jdFinder);
    // The grain is a max over seven doubling samples; read at the seed and at the landing it differed by
    // 2.0–2.5× (measured at −4000, 32682 and −400 kyr): the bound is the next power of two, GRAIN_SPREAD.
    const tol = GRAIN_SPREAD * Math.max(1e-10, g.stepDeg);
    const residualHere = wrapDeg(m.eclipse.sunApparentLonDegAtJD(jdFinder) - targetDeg[type]);
    check(`on-grain   ${label}`, Math.abs(residualHere) <= tol && d.grainStepDeg <= GRAIN_SPREAD * g.stepDeg && g.stepDeg <= GRAIN_SPREAD * Math.max(d.grainStepDeg, 1e-15),
      `residual ${(residualHere * 3600e6).toFixed(2)} µas, grain step ${(g.stepDeg * 3600e6).toFixed(2)} µas (instrument ${(d.grainStepDeg * 3600e6).toFixed(2)}), plateau ${(g.widthDays / ulpOf(jdFinder)).toFixed(0)} ulp`);
    // 3. path independence across seeds — within PATH_PLATEAUS grains of TIME (the angular grain over the
    //    Sun's rate, never less than the plateau the function cannot resolve inside)
    const landings = SEED_OFFSETS.map((off) => m.cardinal.solveDetailNearUT(seed + off, type, opts).jdUT);
    const spreadDays = Math.max(...landings) - Math.min(...landings);
    const rateDegPerDay = 360 / SI_YEAR;
    const grainDays = Math.max(g.widthDays, g.stepDeg / rateDegPerDay);
    check(`path       ${label}`, spreadDays <= PATH_PLATEAUS * grainDays, `${(spreadDays / ulpOf(d.jdUT)).toFixed(0)} ulp across four seeds (${PATH_PLATEAUS} × ${(grainDays / ulpOf(d.jdUT)).toFixed(1)}-ulp grains allowed)`);
    // 4. pure
    check(`pure       ${label}`, m.cardinal.solveDetailNearUT(seed, type, opts).jdUT === d.jdUT);
    // 5. one solver
    if (!PLANT) check(`surface    ${label}`, m.cardinal.jdNearUT(seed, type) === d.jdUT);
  }
}

console.log(`\n${rows} solves × ${PLANT ? 4 : 5} rows; ${fail} failure(s)${PLANT ? ' (ESSRT_CARDINAL_PLANT=1 — the on-grain rows must fail)' : ''}`);
process.exit(fail ? 1 : 0);
