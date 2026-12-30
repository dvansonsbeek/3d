#!/usr/bin/env node
/**
 * RESONATOR INVARIANTS — the Core-mantle swing's OFF/ON sweep of the shipped world. A GATE: fails or passes, writes nothing.
 *
 * The ΔT stack's millennial swing (the resonator of the joint fit, dt-corrections-fit.js) is a BOUNDED episode on the
 * historical era: switching it off (DT_RESONATOR_DISABLED=1) may move ΔT inside the era and nowhere else. Four exact
 * invariants, read through the Node adapter twice (the module cache cleared between the two worlds):
 *   1. ΔT(J2000) = 0 with the swing off and on (the trend anchor is the fit's own deltaTStart);
 *   2. the pure-physics LOD at J2000 identical (< 1e-12 s) — the swing is a ΔT correction, never the day's law;
 *   3. the deep ΔT identical off vs on at ±1, ±10, ±200 Myr (< 1e-6 s) — the episode and its taper vanish;
 *   4. the Layer-3 LOD identical there (< 1e-9 s).
 * The Layer-3 LOD shift at J2000 (the swing's own δLOD, ≈ +0.6 ms) is printed, not judged: the TOTAL closes the USNO
 * anchor inside the joint fit (its hard closure row).
 *
 * Run after every `dt-corrections-fit.js --joint --write` + `npm run constants:generate` (tools/fit/README.md), and in
 * the verify suite. It replaces tools/fit/validate-resonator.js, which also WROTE data/core-mantle-resonator-stage3-
 * validation.json with a demeaned residual against the Stephenson-2016 spline that the registry published as
 * stephensonFullWindowRmsSeconds — retired 2026-12-30: the fit's referee is the Addendum 2020 record (v31.0), the fit
 * record carries its residuals (deltaTStackFullWindowRmsSeconds), and the ungoverned record had sat stale for three
 * weeks under a published key (doc 111 §1.54's class — a number is recorded by the instrument that measures it, and
 * an instrument nothing governs measures nothing).
 *
 * Fail-proven: ESSRT_RESONATOR_PLANT=1 adds 1 s to the ON world's deep ΔT at 200 Myr (invariant 3 fails; the deep ΔT
 * there is ~1.5e14 s, whose double ULP is 0.03 s — a smaller plant is absorbed by the rounding, measured).
 */
'use strict';

const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const PLANT = process.env.ESSRT_RESONATOR_PLANT === '1';
const DEEP_MA = [-200, -10, -1, 1, 10, 200];
const TOL_LOD_PURE_S = 1e-12, TOL_DEEP_DT_S = 1e-6, TOL_DEEP_LOD3_S = 1e-9;

/** The Node adapter's deep-time readers in one world. @param {boolean} resonatorOn */
function freshDT(resonatorOn) {
  for (const k of Object.keys(require.cache)) delete require.cache[k];
  if (resonatorOn) delete process.env.DT_RESONATOR_DISABLED;
  else process.env.DT_RESONATOR_DISABLED = '1';
  return require(path.join(ROOT, 'tools', 'lib', 'deep-time.js'));
}

/** @param {boolean} on */
function sweep(on) {
  const DT = freshDT(on);
  return {
    dtJ2000: DT.meanDeltaTSecondsAtAge(0),
    lodPureJ2000: DT.meanLodSecondsAtAge(0),
    lodLayer3J2000: DT.meanLodSecondsWithCorrectionsAtAge(0),
    deep: DEEP_MA.map((tMa) => ({
      tMa,
      dt: DT.meanDeltaTSecondsAtAge(tMa) + (PLANT && on && tMa === 200 ? 1 : 0),
      lod3: DT.meanLodSecondsWithCorrectionsAtAge(tMa),
    })),
  };
}

const off = sweep(false);
const on = sweep(true);
/** @type {string[]} */
const failures = [];

console.log('RESONATOR INVARIANTS — the Core-mantle swing off vs on, the shipped world');
console.log('==========================================================================');
if (PLANT) console.log('  (ESSRT_RESONATOR_PLANT=1: +1 s planted on the ON world\'s ΔT at 200 Myr)');

const ok1 = off.dtJ2000 === 0 && on.dtJ2000 === 0;
console.log(`  ${ok1 ? 'ok  ' : 'FAIL'} 1. ΔT(J2000): off ${off.dtJ2000}  on ${on.dtJ2000}  (both 0)`);
if (!ok1) failures.push('ΔT(J2000) is not 0 in both worlds');

const dLodPure = Math.abs(off.lodPureJ2000 - on.lodPureJ2000);
const ok2 = dLodPure < TOL_LOD_PURE_S;
console.log(`  ${ok2 ? 'ok  ' : 'FAIL'} 2. pure LOD(J2000): off ${off.lodPureJ2000.toFixed(9)}  on ${on.lodPureJ2000.toFixed(9)}  Δ ${dLodPure.toExponential(1)} s (< ${TOL_LOD_PURE_S})`);
if (!ok2) failures.push('the pure LOD at J2000 moves with the swing');

console.log(`       Layer-3 LOD(J2000): off ${off.lodLayer3J2000.toFixed(9)}  on ${on.lodLayer3J2000.toFixed(9)}  → the swing's δLOD ${((on.lodLayer3J2000 - off.lodLayer3J2000) * 1e3).toFixed(4)} ms (printed; the total closes the USNO anchor in the fit)`);

let ok3 = true, ok4 = true;
for (let i = 0; i < DEEP_MA.length; i++) {
  const dDt = Math.abs(off.deep[i].dt - on.deep[i].dt), dL = Math.abs(off.deep[i].lod3 - on.deep[i].lod3);
  const rowOk = dDt < TOL_DEEP_DT_S && dL < TOL_DEEP_LOD3_S;
  if (dDt >= TOL_DEEP_DT_S) ok3 = false;
  if (dL >= TOL_DEEP_LOD3_S) ok4 = false;
  console.log(`  ${rowOk ? 'ok  ' : 'FAIL'} 3/4. t = ${String(DEEP_MA[i]).padStart(4)} Ma: |ΔΔT| ${dDt.toExponential(1)} s (< ${TOL_DEEP_DT_S}), |ΔLOD₃| ${dL.toExponential(1)} s (< ${TOL_DEEP_LOD3_S})`);
}
if (!ok3) failures.push('the deep ΔT differs off vs on — the episode or its taper reaches deep time');
if (!ok4) failures.push('the deep Layer-3 LOD differs off vs on');

if (failures.length) {
  console.error(`\nFAIL — resonator invariants: ${failures.join('; ')}`);
  process.exit(1);
}
console.log('\nPASS — the Core-mantle swing is a bounded episode: ΔT(J2000) = 0 in both worlds, the pure day untouched, deep time identical off vs on.');
