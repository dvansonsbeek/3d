#!/usr/bin/env node
/**
 * THE MESOPROTEROZOIC GAP IN KILOMETRES OF RECESSION — what the chain's open discrepancy against Zhou et al. 2024's measured
 * precession constants is worth on the cited Earth–Moon history (holisticuniverse plan 84, item 2, A3). A DIAGNOSTIC, never
 * a correction: the chain stays on the cited history (CLAUDE.md — no corrections to the motion model).
 *
 *   node tools/explore/mesoproterozoic-gap-km.mjs            print
 *   node tools/explore/mesoproterozoic-gap-km.mjs --write    record data/mesoproterozoic-gap-km.json (inputs-stamped)
 *
 * THE LEVER. At an age t the composed precession constant is ψ̇(t) = [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a)³·R(t)]·cos ε̄(t)/cos ε̄(0)
 * (earth/precession-composed.cjs), with the spin ω(t) following the day-length law on the same distance a — angular momentum
 * conserved up to the solar transfer (earth/day-length-law.cjs, `lodSecondsFromState`). A counterfactual distance a′ at the
 * same age, on the same L_z, obliquity, orbit tilt and α, moves ψ̇ through both the lunar torque and the spin:
 *
 *     ψ̇(a′) = ψ̇(t) · [LOD(t) / LOD(a′)] · [f_S + (1 − f_S)(a₀/a′)³ R] / [f_S + (1 − f_S)(a₀/a)³ R]
 *
 * with R held at the age's value (the Laplace-plane regime factor is within 0.3 % of 1 here). For each of Zhou's three
 * measured rows the a′ at which ψ̇(a′) equals the measured k (and k ± 1σ) is bisected; a′ − a is the gap in kilometres, and
 * against the cited history's own recession between 1.5 and 1.3 Ga it says how much extra recession a dissipation episode
 * there (Zhou's "possible unfound resonance") would have to supply.
 *
 * Inputs: the anchors file (the measured k and its 1σ from each row's method string), the chain and its histories.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(path.join(ROOT, 'package.json'));
const { buildInputsBlock, modelSourceFiles } = require(path.join(ROOT, 'tools/lib/artifact-inputs'));
const P = require('@essrt/physics');

const WRITE = process.argv.includes('--write');
const OUT = path.join(ROOT, 'data', 'mesoproterozoic-gap-km.json');
const ANCHORS_REL = 'data/paleo-validation-anchors.json';
const INPUT_FILES = [ANCHORS_REL, 'packages/physics/src/constants/generated.js', 'data/astrogeo22-earth-moon.json',
  'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/earth/precession-composed.cjs', 'packages/physics/src/earth/day-length-law.cjs', ...modelSourceFiles()];

const model = P.createModel();
const chain = model.deepTimeChain;
const law = chain.dayLengthLaw;
const fS = chain.EPOCH_PARAMS.precessionSolarShareJ2000;
const a0 = chain.EPOCH_PARAMS.moonDistanceNowM;
const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, ANCHORS_REL), 'utf8')).anchors.filter((r) => r.source === 'zhou2024' && r.quantity === 'precArcsecPerYr');

const INTERVAL_MA = [1500, 1300];
const recessionIntervalM = chain.meanMoonDistanceMetresAtAge(INTERVAL_MA[1]) - chain.meanMoonDistanceMetresAtAge(INTERVAL_MA[0]);

/** ψ̇ at a counterfactual distance a′ (metres) at age t, the spin on the law's state at that distance */
function psiDotAtDistance(tMa, aPrimeM) {
  const st = law.stateAtAge(tMa);
  const psi = chain.meanLunisolarPrecessionRateArcsecPerYrAtAge(tMa);
  const R = chain.meanLunarRegimeFactorAtAge(tMa);
  const torque = (a) => fS + (1 - fS) * (a0 / a) ** 3 * R;
  const lod = law.lodSecondsFromState(st), lodPrime = law.lodSecondsFromState({ ...st, aMetres: aPrimeM });
  return psi * (lod / lodPrime) * (torque(aPrimeM) / torque(st.aMetres));
}
/** the a′ at which ψ̇ equals the target (ψ̇ falls with a: the torque and the spin both weaken as the Moon recedes) */
function distanceForPsi(tMa, targetArcsecPerYr) {
  const a = chain.meanMoonDistanceMetresAtAge(tMa);
  let lo = a * 0.8, hi = a * 1.2;
  if (!(psiDotAtDistance(tMa, lo) > targetArcsecPerYr && psiDotAtDistance(tMa, hi) < targetArcsecPerYr)) return null;
  for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (psiDotAtDistance(tMa, mid) > targetArcsecPerYr) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

const rows = anchors.map((r) => {
  const sigma = Number((/±\s*([\d.]+)\s*″\/yr/.exec(r.method) || [])[1]);
  const t = r.ageMa, a = chain.meanMoonDistanceMetresAtAge(t), psi = chain.meanLunisolarPrecessionRateArcsecPerYrAtAge(t);
  const at = (k) => { const ap = distanceForPsi(t, k); return ap === null ? null : { aPrimeKm: ap / 1e3, deltaKm: (ap - a) / 1e3, lodPrimeHours: law.lodSecondsFromState({ ...law.stateAtAge(t), aMetres: ap }) / 3600, fractionOfIntervalRecession: (ap - a) / recessionIntervalM }; };
  return { id: r.id, ageMa: t, measuredK: r.observed, sigmaK: sigma, modelK: psi, deviationPct: 100 * (psi / r.observed - 1),
    modelDistanceKm: a / 1e3, modelLodHours: chain.meanLodHoursAtAge(t),
    atMeasured: at(r.observed), atMinusSigma: at(r.observed - sigma), atPlusSigma: at(r.observed + sigma) };
});

console.log(`the cited history's recession between ${INTERVAL_MA[0]} and ${INTERVAL_MA[1]} Ma: ${(recessionIntervalM / 1e3).toFixed(0)} km`);
for (const r of rows) {
  const m = r.atMeasured;
  console.log(`${r.id.padEnd(28)} ${r.ageMa} Ma: measured k ${r.measuredK} ± ${r.sigmaK} ″/yr, model ${r.modelK.toFixed(2)} (${r.deviationPct >= 0 ? '+' : ''}${r.deviationPct.toFixed(2)} %); the Moon at ${r.modelDistanceKm.toFixed(0)} km, the day ${r.modelLodHours.toFixed(2)} h`);
  if (m) console.log(`    meets the measured k at a′ = ${m.aPrimeKm.toFixed(0)} km — ${m.deltaKm >= 0 ? '+' : ''}${m.deltaKm.toFixed(0)} km (${(100 * m.fractionOfIntervalRecession).toFixed(0)} % of the 1.5–1.3 Ga recession), the day then ${m.lodPrimeHours.toFixed(2)} h; at ±1σ ${r.atPlusSigma ? r.atPlusSigma.deltaKm.toFixed(0) : '—'} … ${r.atMinusSigma ? r.atMinusSigma.deltaKm.toFixed(0) : '—'} km`);
  else console.log('    no solution inside ±20 % of the distance');
}

if (WRITE) {
  const art = {
    _description: 'The Mesoproterozoic gap in kilometres of recession — GENERATED by tools/explore/mesoproterozoic-gap-km.mjs --write (plan 84 A3): for each of Zhou et al. 2024\'s measured precession constants, the Moon\'s distance at which the chain\'s composed constant (the spin on the day-length law at that distance, angular momentum conserved) meets the measurement, against the cited history\'s own recession between 1.5 and 1.3 Ga. A diagnostic of the open discrepancy, never a correction.',
    lever: 'ψ̇(a′) = ψ̇(t) · LOD(t)/LOD(a′) · [f_S + (1 − f_S)(a₀/a′)³R] / [f_S + (1 − f_S)(a₀/a)³R], the regime factor R held at the age\'s value, L_z, ε̄, the orbit tilt and α of date held; a′ is NEGATIVE where the measured constant is above the model\'s: the Moon would have to have been CLOSER (a slower recession before the row, not faster)',
    intervalMa: INTERVAL_MA, intervalRecessionKm: recessionIntervalM / 1e3, solarShare: fS, rows,
    inputs: buildInputsBlock('node tools/explore/mesoproterozoic-gap-km.mjs --write', INPUT_FILES),
  };
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)}`);
}
