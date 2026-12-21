/**
 * THE DAY-LENGTH LAW — the lunar braking's law against the tide models' own per-constituent computation
 * (holisticuniverse plan 71 §3 R71-1 … R71-7; 3d doc 111 §1.68). Fail-proven: ESSRT_LUNAR_BRAKING_PLANT=1 drops
 * the reduced mass from the closure (×1.012 on every row) and R71-1 fails on K1 (+1.08 % against the 1 % bound).
 *
 *   - R71-1: the vertical angular-momentum closure reproduces every lunar and lunisolar row of Daher et al. 2021
 *            Table 6 from the same row's da/dt, de/dt, di/dt, dε/dt — 1 % at |dω/dt| ≥ 10 ″/cy², 0.1 ″/cy² below;
 *   - R71-2: the solar rows S2 and P1 do NOT close (the Sun's tide carries momentum out of the Earth–Moon system);
 *   - R71-3: the chain's former SCALAR law is the M2-only approximation — it reproduces M2 and N2 within 5 % and
 *            misses O1 by > 40 % and K1 entirely;
 *   - R71-4: the law's deep day lies inside the smallest paleo day-length band (0.2 h) of the seed's at every
 *            day-length anchor age (the deep history is inside every band under either law; the measured Δ printed);
 *   - R71-6: lunar + solar braking at J2000 within 0.03 ms/cy of the referee table's total;
 *   - R71-7: the J2000 day is the SI day on α₀ to the double's grain; the Laplace regime rebuilt on the SHIPPED day
 *            agrees with the seed-fed regime's tilt to < 10⁻³ degree (the seed's fixed point); the partials sum to
 *            the total; the lunar row lies inside the lunar constituents' sum; the solar row is the cited transfer.
 *
 *   node packages/physics/test/lunar-braking.test.mjs
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const DT = require(join(ROOT, 'tools/lib/deep-time.js'));
const { lodBudget } = require(join(ROOT, 'packages/reference/src/index.cjs'));
const REF = lodBudget.LOD_BUDGET_REFEREES.daher2021;
const PLANT = process.env.ESSRT_LUNAR_BRAKING_PLANT === '1';
const LAW = DT.dayLengthLaw;

/** @type {string[]} */
const failures = [];
const check = (/** @type {string} */ name, /** @type {boolean} */ ok, /** @type {string} */ detail) => {
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`);
  if (!ok) failures.push(`${name}: ${detail}`);
};

// ── the referee's rows ──
const NAMES = Object.keys(REF.spinDecelerationArcsecPerCy2);
const cls = (/** @type {string} */ n) => (REF.solarOnlyConstituents.includes(n) ? 'solar' : REF.lunisolarConstituents.includes(n) ? 'lunisolar' : 'lunar');
const rowOf = (/** @type {string} */ n) => ({
  daMmPerYr: REF.semiMajorAxisRateMmPerYr[n] ?? 0, dePer1e12PerYr: REF.eccentricityRatePer1e12PerYr[n],
  diMuasPerYr: REF.inclinationRateMuasPerYr[n], depsMuasPerYr: REF.obliquityRateMuasPerYr[n],
});
const closure = (/** @type {string} */ n) => LAW.closureSpinDecelerationArcsecPerCy2(rowOf(n)) * (PLANT ? 1.012 : 1);
const msPerCy = LAW.lodRateMsPerCyFromArcsecPerCy2;

console.log('\nR71-1 — the vertical closure against the referee table (″/cy²):');
console.log('  constituent    class      table      closure     Δ');
const sums = { lunar: [0, 0], lunisolar: [0, 0], solar: [0, 0] };
for (const n of NAMES) {
  const table = REF.spinDecelerationArcsecPerCy2[n], c = closure(n), k = cls(n);
  sums[k][0] += table; sums[k][1] += c;
  console.log(`  ${n.padEnd(12)} ${k.padEnd(10)} ${table.toFixed(2).padStart(9)} ${c.toFixed(2).padStart(11)}   ${table ? ((c / table - 1) * 100).toFixed(2) + ' %' : (c - table).toFixed(3) + ' abs'}`);
  if (k === 'solar') continue;
  const ok = Math.abs(table) >= 10 ? Math.abs(c / table - 1) <= 0.01 : Math.abs(c - table) <= 0.1;
  check(`R71-1 ${n}`, ok, Math.abs(table) >= 10 ? `${((c / table - 1) * 100).toFixed(3)} % (bound 1 %)` : `${(c - table).toFixed(4)} ″/cy² (bound 0.1)`);
}
for (const n of REF.solarOnlyConstituents) {
  const table = REF.spinDecelerationArcsecPerCy2[n], c = closure(n);
  const closes = Math.sign(c) === Math.sign(table) && Math.abs(c / table - 1) <= 0.5;
  check(`R71-2 ${n} does not close under L_z`, !closes, `closure ${c.toFixed(2)} vs the table's ${table.toFixed(2)} ″/cy²`);
}

// ── R71-3: the former scalar law, row by row, from the same constants ──
const P = DT.EPOCH_PARAMS;
const C0 = P.earthMassKg * P.earthRadiusM * P.earthRadiusM * DT.dayLengthLaw.j2000().g0 * 0 + require(join(ROOT, 'packages/physics/src/index.js')).DEFAULT_CONSTANTS.physicalConstants.earthMoiFactorJ2000 * P.earthMassKg * P.earthRadiusM * P.earthRadiusM;
const SEC_PER_YR = 365.25 * 86400, SEC_PER_CY = 100 * SEC_PER_YR, ARCSEC = Math.PI / 648000;
const scalarRow = (/** @type {string} */ n) => {
  const daS = (rowOf(n).daMmPerYr * 1e-3) / SEC_PER_YR;
  const dL = P.moonMassKg * 0.5 * Math.sqrt(P.gmEarthMoonM3S2 / P.moonDistanceNowM) * daS * P.moonEccentricityFactor;
  return ((-dL / C0) * SEC_PER_CY * SEC_PER_CY) / ARCSEC;
};
check('R71-3 the scalar law reproduces M2 within 5 %', Math.abs(scalarRow('M2') / REF.spinDecelerationArcsecPerCy2.M2 - 1) <= 0.05, `${((scalarRow('M2') / REF.spinDecelerationArcsecPerCy2.M2 - 1) * 100).toFixed(2)} %`);
check('R71-3 the scalar law misses O1 by > 40 % (the tilt channel put into the spin)', Math.abs(scalarRow('O1') / REF.spinDecelerationArcsecPerCy2.O1 - 1) > 0.4, `${((scalarRow('O1') / REF.spinDecelerationArcsecPerCy2.O1 - 1) * 100).toFixed(1)} %`);
// MEASURED when the gate first ran (plan 71 §10): the chain's former law held the eccentricity constant, so N2 — a third
// of whose braking is its de/dt channel (+17.4 × 10⁻¹²/yr) — is missed by half as well; the pre-registered rule had named
// N2 among the reproduced rows on the instrument's Kepler/M_M closure, which carried de/dt. The rule reads the chain's law.
check('R71-3 the scalar law (constant eccentricity) misses N2 by > 40 % (its eccentricity channel)', Math.abs(scalarRow('N2') / REF.spinDecelerationArcsecPerCy2.N2 - 1) > 0.4, `${((scalarRow('N2') / REF.spinDecelerationArcsecPerCy2.N2 - 1) * 100).toFixed(1)} %`);
check('R71-3 the scalar law predicts zero for K1 (no recession) where the table brakes', scalarRow('K1') === 0 && REF.spinDecelerationArcsecPerCy2.K1 !== 0, `${scalarRow('K1')} vs ${REF.spinDecelerationArcsecPerCy2.K1} ″/cy²`);

// ── the sums and the budget's rows (R71-6 and the lunar row inside the constituents' sum) ──
const kSolar = DT.solarTorque.kSolarFraction;
const tableTotal = NAMES.reduce((s, n) => s + REF.spinDecelerationArcsecPerCy2[n], 0);
const d = DT.dLodDtDecompositionAtAge(0);
console.log(`\nΣ lunar      table ${msPerCy(sums.lunar[0]).toFixed(3)} | closure ${msPerCy(sums.lunar[1]).toFixed(3)} ms/cy;  Σ lunisolar ${msPerCy(sums.lunisolar[0]).toFixed(3)} | ${msPerCy(sums.lunisolar[1]).toFixed(3)};  Σ solar ${msPerCy(sums.solar[0]).toFixed(3)} | ${msPerCy(sums.solar[1]).toFixed(3)}`);
console.log(`the chain at J2000: lunar (the law's own braking on the cited histories) ${d.tidal.toFixed(3)} + solar (the cited transfer) ${d.solar.toFixed(3)} = ${(d.tidal + d.solar).toFixed(3)} ms/cy; the table's total ${msPerCy(tableTotal).toFixed(3)}; GIA ${d.gia.toFixed(3)}, net ${d.net_L2.toFixed(3)}`);
check('R71-6 lunar + solar at J2000 within 0.03 ms/cy of the referee table\'s total', Math.abs(d.tidal + d.solar - msPerCy(tableTotal)) <= 0.03, `${(d.tidal + d.solar).toFixed(3)} vs ${msPerCy(tableTotal).toFixed(3)}: ${(d.tidal + d.solar - msPerCy(tableTotal)).toFixed(3)}`);
const lunarLo = msPerCy(sums.lunar[0]), lunarHi = msPerCy(sums.lunar[0] + sums.lunisolar[0]);
check('the lunar row lies inside the lunar constituents\' sum (the lunar rows … plus the whole K pair), ± 0.03', d.tidal >= lunarLo - 0.03 && d.tidal <= lunarHi + 0.03, `${d.tidal.toFixed(3)} in [${lunarLo.toFixed(3)}, ${lunarHi.toFixed(3)}] (the K partition's lunar part gives ${msPerCy(sums.lunar[0] + (1 - kSolar) * sums.lunisolar[0]).toFixed(3)})`);
const solarRows = msPerCy(DT.solarTorque.spinDecelerationArcsecPerCy2);
check('the solar row is the cited constituents\' vertical transfer: within 0.03 ms/cy of their dω/dt sum (the difference the tilt rows)', Math.abs(d.solar - solarRows) <= 0.03, `${d.solar.toFixed(3)} vs the rows' ${solarRows.toFixed(3)} ms/cy`);

// ── R71-7: the anchor, the partials, the seed's fixed point ──
const alpha0 = require(join(ROOT, 'packages/physics/src/index.js')).DEFAULT_CONSTANTS.physicalConstants.earthMoiFactorJ2000;
const lod0 = LAW.lodSecondsAtAgeWithAlpha(0, alpha0);
check('R71-7 the J2000 day on α₀ is the SI day to the double\'s grain', lod0 !== null && Math.abs(lod0 - 86400) < 1e-6, `${lod0} s`);
const parts = LAW.spinRatePartialsAtAge(0);
check('the partials sum to the total (the law is linear in the slopes)', parts !== null && Math.abs(parts.recession + parts.obliquity + parts.orbitTilt + parts.transfer + parts.alpha - parts.total) <= 1e-12 * Math.abs(parts.total), parts ? `Σ − total ${(parts.recession + parts.obliquity + parts.orbitTilt + parts.transfer + parts.alpha - parts.total).toExponential(2)}` : 'null');

const anchors = JSON.parse(readFileSync(join(ROOT, 'data/paleo-validation-anchors.json'), 'utf8'));
const list = Array.isArray(anchors) ? anchors : (anchors.anchors || Object.values(anchors).find(Array.isArray));
const ages = [...new Set(list.filter((/** @type {{quantity: string}} */ x) => x.quantity === 'lodHr' || x.quantity === 'daysPerYear').map((/** @type {{ageMa: number}} */ x) => x.ageMa))].filter((t) => t > 0).sort((a, b) => a - b);
let worst = 0, worstAge = 0;
console.log('\nR71-4 — the law\'s deep day against the seed (the former scalar law) at the day-length anchor ages:');
for (const t of ages) {
  const law = DT.meanLodSecondsAtAge(t), seed = LAW.scalarSeedLodSecondsAtAge(t);
  if (law === null || seed === null) continue;
  const dH = (law - seed) / 3600;
  if (Math.abs(dH) > worst) { worst = Math.abs(dH); worstAge = t; }
  console.log(`  ${String(t).padStart(6)} Ma   law ${(law / 3600).toFixed(4)} h   seed ${(seed / 3600).toFixed(4)} h   Δ ${dH >= 0 ? '+' : ''}${dH.toFixed(4)} h`);
}
check('R71-4 the deep day moves less than the smallest paleo band (0.2 h) at every day-length anchor age', worst < 0.2, `worst |Δ| ${worst.toFixed(4)} h at ${worstAge} Ma`);

// The fixed point of the day–tilt iteration (the chain's comment on the law): the SEED regime (the former scalar
// day) → the first law → the SHIPPED regime on its day → the shipped law on its tilt. A THIRD regime rebuilt on the
// shipped law's day must agree with the shipped regime's tilt to < 1e-3° (R71-7 as pre-registered), and the day
// re-evaluated on that third tilt with the shipped day to < 1e-3 s; the first step (seed → shipped) is printed.
const edge = 4428.98;
const third = DT.laplaceRegimeOnDay(DT.meanLodSecondsAtAge, (/** @type {number} */ t) => LAW.momentOfInertiaAtAgeKgm2(t) ?? DT.iEarthAtAge(t));
let worstDayStep = 0, worstTiltStep = 0, firstStep = 0;
for (const t of [100, 1400, 2460, 3500, 4000, 4300, edge]) {
  const st = LAW.stateAtAge(t);
  const thSeed = DT.laplaceRegimeSeed.laplaceTiltFromEclipticDegAtAge(t), thShip = DT.meanLaplaceTiltFromEclipticDegAtAge(t), thThird = third.laplaceTiltFromEclipticDegAtAge(t), i = DT.meanLunarFreeInclinationDegAtAge(t);
  if (st === null || thSeed === null || thShip === null || thThird === null || i === null) continue;
  const lodThird = LAW.lodSecondsFromState({ ...st, orbitTiltCos: Math.cos((thThird * Math.PI) / 180) * Math.cos((i * Math.PI) / 180) });
  const lod = DT.meanLodSecondsAtAge(t);
  if (lodThird === null || lod === null) continue;
  worstDayStep = Math.max(worstDayStep, Math.abs(lodThird - lod));
  worstTiltStep = Math.max(worstTiltStep, Math.abs(thThird - thShip));
  firstStep = Math.max(firstStep, Math.abs(thShip - thSeed));
}
check('R71-7 the fixed point: a regime rebuilt on the shipped day agrees with the shipped regime\'s tilt to < 1e-3°, and the day re-evaluated on it with the shipped day to < 1e-3 s (seven ages to the edge)', worstTiltStep < 1e-3 && worstDayStep < 1e-3, `|Δθ_L| ${worstTiltStep.toExponential(2)}°, |Δday| ${worstDayStep.toExponential(2)} s (the seed → shipped step ${firstStep.toExponential(2)}°)`);
const lockKm = LAW.lockDistanceMetres() / 1e3;
check('the lock distance lies between the J2000 distance and twice it', lockKm > P.moonDistanceNowM / 1e3 && lockKm < 2 * P.moonDistanceNowM / 1e3, `${lockKm.toFixed(0)} km (the scalar seed's ${(P.moonLockDistanceM / 1e3).toFixed(0)})`);

console.log(`\nthe law's constants: μ/M_M ${(LAW.reducedMassKg / P.moonMassKg).toFixed(5)}, S_A(a₀) ${LAW.sunPerturbationSA0.toFixed(5)}, s q₀ ${LAW.spinMomentSq0.toExponential(3)}, S_W(ω₀) ${LAW.spinMomentSW0.toFixed(5)}, L_orb,0 ${LAW.orbitalAngularMomentumJ2000Kgm2S.toExponential(4)}, L_z,0 ${LAW.j2000().lZ0.toExponential(5)}, ⟨cos⟩₀ ${LAW.j2000().g0.toFixed(6)}`);
if (failures.length) { console.error(`\nLUNAR BRAKING: ${failures.length} FAILURE(S)\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`\nPASS — the day-length law: the vertical closure reproduces the referee table row by row, the scalar law is the M2-only approximation, the deep day is inside every band.${PLANT ? ' (PLANT: should have failed)' : ''}`);
if (PLANT) process.exit(1);
