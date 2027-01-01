#!/usr/bin/env node
/**
 * THE PREDICTION FOR THE HONGSHUIZHUANG CORE — the model's cycle-thickness ratios at 1450 Ma, written and committed
 * BEFORE the core's spectrum is read (holisticuniverse plan 84, item 1, A1; the commit order is the pre-registration).
 *
 *   node tools/verify/hongshuizhuang-core-prediction.js --write    (re)write data/hongshuizhuang-core-prediction.json
 *   node tools/verify/hongshuizhuang-core-prediction.js            reproduce the record (exit 1 on divergence)
 *
 * WHY. Cheng et al. 2020 read the YuanJi-2 core of the Hongshuizhuang Formation (1450 Ma) as a 19.7 ± 0.2 h day; the
 * model's day there is shorter, so the two readings imply different precession constants (Zhou et al. 2024's calculator
 * maps Cheng's day to 76.14 ″/yr; the chain reads its own, below) and therefore different POSITIONS of the precession and
 * obliquity peaks relative to the long-eccentricity (g₂ − g₅, "405-kyr") line. A ratio of two cycle thicknesses in the
 * same core cancels the sedimentation rate, so the prediction needs no age model. The raw proxies are in hand (the
 * owner's copy of the Mendeley dataset, doi:10.17632/dtvn4nwfxy.1, CC BY-NC — out of the repository); nobody has read
 * them on the model's ratios. This record is what the read (scripts/hongshuizhuang_core_spectrum.py, A2) is judged
 * against; it is written first and may not be edited after the spectrum runs (a change is a new pre-registration, its
 * cause named in the commit).
 *
 * THE LINES OF DATE — the climate-lines home (data/l1-physical-lines.json, the engine's own frequencies) evaluated at the
 * core's age exactly as doc 99's "Predicted climate lines at each age" tables are (tools/docs/render-doc99-tables.mjs):
 *   a climatic-precession line  1,296,000 / (ψ̇(t) + (f_line − p₀))      kyr, ψ̇(t) the composed rate of date;
 *   an obliquity line           1,296,000 / (ψ̇ᵢₙ(t) + (f_line − p_obl))  kyr, ψ̇ᵢₙ = ψ̇ · p_in/p₀ the inertial rate of date,
 *                                                                          p_obl the window-mean pole rate the lines were
 *                                                                          derived on;
 *   the unit: the g₂ − g₅ line at J2000 scaled by the two-expansions law P ∝ μ^(−x) with μ(t) the chain's own solar mass
 *   ratio (a few 10⁻⁴ at this age — below any resolution the read will have, carried for completeness).
 * Each line's RATIO = unit / line period = cycles per long-eccentricity cycle.
 *
 * THE REFEREE — Cheng et al. 2020's abstract (J. Asian Earth Sci. 199, 104408), transcribed: eccentricity ~405, ~125, ~115
 * and ~90 kyr; "~28–20 kyr, ~18.2 kyr and ~16.3–14 kyr" as "the obliquity or precession cycles"; 3.94 cm/kyr, ~3.1 Myr. As
 * ratios at his 405: obliquity 20–28 kyr → 14.5–20.3 cycles per 405; precession 14–18.2 kyr → 22.3–29.0.
 *
 * THE VERDICT WINDOWS (plan 84 R84-3), fixed here: the two readings' clusters overlap between ~20 and ~29 cycles per 405,
 * so the discriminating windows are where only one reading predicts power —
 *   model-only:  the model's short precession lines p+g2..p+g4, above Cheng's precession band (ratios 29.4–33.0);
 *   Cheng-only:  Cheng's obliquity band, below the model's longest obliquity line (ratios 14.5–19.0);
 *   shared:      between (19.0–29.4) — listed, no verdict.
 * The read also records the obliquity/precession period ratio of the strongest peak in each cluster (the model's main
 * lines p+s3 / p+g5; Cheng's band centres), a ratio the long-eccentricity peak's coarse position does not touch.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const REBASELINE = process.argv.includes('--rebaseline');

const P = require('@essrt/physics');
const { createInsolationOfDate } = require(path.join(ROOT, 'packages/physics/src/sun/insolation-of-date.cjs'));

const OUT = path.join(ROOT, 'data', 'hongshuizhuang-core-prediction.json');
const INPUT_FILES = ['data/l1-physical-lines.json', 'data/t1-engine-frequencies.json', 'data/w5-mass-exponents.json',
  'packages/physics/src/constants/generated.js', 'data/astrogeo22-earth-moon.json', 'packages/physics/src/deltat/deep-time-chain.js',
  'packages/physics/src/earth/precession-composed.cjs', 'packages/physics/src/sun/insolation-of-date.cjs', ...modelSourceFiles()];

const AGE_MA = 1450;
const L1 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/l1-physical-lines.json'), 'utf8'));
const FREQ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/t1-engine-frequencies.json'), 'utf8'));
const W5 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/w5-mass-exponents.json'), 'utf8'));

const model = P.createModel();
const chain = model.deepTimeChain;
const p0 = FREQ.pArcsecPerYr, pIn = FREQ.pInertialArcsecPerYr, pObl = FREQ.pInertialMeanLr04ArcsecPerYr;
const psi = chain.meanLunisolarPrecessionRateArcsecPerYrAtAge(AGE_MA);
const psiIn = psi * (pIn / p0);
/** a p-carrying line's period at the core's age, kyr — the doc 99 writer's form */
const lineKyr = (l) => (l.family === 'obliquity' ? 1296000 / (psiIn + (l.arcsecPerYr - pObl)) : 1296000 / (psi + (l.arcsecPerYr - p0))) / 1000;

// the unit: the g₂ − g₅ line at J2000 under the two-expansions law at the chain's own μ(t)
const unitJ2000 = L1.lines.find((l) => /eccentricity/.test(l.family) && l.periodKyr > 380 && l.periodKyr < 430);
if (!unitJ2000) throw new Error('the climate-lines home carries no g₂ − g₅ line');
const mu = createInsolationOfDate({ auKmAtAge: chain.meanAuAtAge }).solarMassRatioAtAge(AGE_MA);
const xReal = W5.mu_at_2480_ma.real_system.exponent;
const unitKyr = unitJ2000.periodKyr * mu ** (-xReal);

const lines = L1.lines.filter((l) => l.family === 'obliquity' || l.family === 'climatic precession').map((l) => {
  const k = lineKyr(l);
  return { label: l.label, family: l.family, periodJ2000Kyr: l.periodKyr, periodAtAgeKyr: k, cyclesPerUnit: unitKyr / k, relAmp: l.relAmp ?? null };
}).sort((a, b) => a.periodAtAgeKyr - b.periodAtAgeKyr);
const main = (fam) => lines.filter((l) => l.family === fam).reduce((a, b) => ((b.relAmp ?? 0) > (a.relAmp ?? 0) ? b : a));
const mainObl = main('obliquity'), mainPrec = main('climatic precession');

const referee = {
  citation: 'Cheng, D., Zhang, S., Zhang, Z., Zhou, C., Wang, H., Yuan, X., Chen, X. (2020). J. Asian Earth Sci. 199, 104408, doi:10.1016/j.jseaes.2020.104408 — the abstract (the body is closed); the day 19.7 ± 0.2 h as Zhou et al. 2024 Table S3 carries it (the original article\'s), k 76.14 ± 1.74 ″/yr on their calculator',
  unitKyr: 405, sedimentationRateCmPerKyr: 3.94, durationMyr: 3.1,
  eccentricityKyr: [405, 125, 115, 90],
  obliquityBandKyr: [20, 28], precessionBandKyr: [14, 18.2], precessionLineKyr: 18.2,
  obliquityBandCyclesPerUnit: [405 / 28, 405 / 20], precessionBandCyclesPerUnit: [405 / 18.2, 405 / 14],
  obliquityOverPrecessionCentre: 24 / 16.1,
};
const modelOnlyLow = Math.min(...lines.filter((l) => l.family === 'climatic precession' && l.cyclesPerUnit > 405 / 14).map((l) => l.cyclesPerUnit)) * 0.995;
const modelOnlyHigh = Math.max(...lines.filter((l) => l.family === 'climatic precession').map((l) => l.cyclesPerUnit)) * 1.005;
const chengOnlyHigh = Math.min(...lines.filter((l) => l.family === 'obliquity').map((l) => l.cyclesPerUnit)) * 0.995;
const windows = {
  modelOnlyPrecession: { cyclesPerUnit: [modelOnlyLow, modelOnlyHigh], reads: 'power above the level here favours the model (its short precession lines p+g2..p+g4 sit above Cheng\'s precession band)' },
  chengOnlyObliquity: { cyclesPerUnit: [referee.obliquityBandCyclesPerUnit[0], chengOnlyHigh], reads: 'power above the level here favours Cheng\'s reading (his obliquity band, below the model\'s longest obliquity line)' },
  shared: { cyclesPerUnit: [chengOnlyHigh, modelOnlyLow], reads: 'both readings put lines here — listed, no verdict' },
  obliquityOverPrecession: { model: mainObl.periodAtAgeKyr / mainPrec.periodAtAgeKyr, cheng: referee.obliquityOverPrecessionCentre, reads: 'the strongest obliquity peak\'s period over the strongest precession peak\'s — a ratio the coarse long-eccentricity position does not touch' },
};

const art = {
  _description: 'The prediction for the Hongshuizhuang core — GENERATED by tools/verify/hongshuizhuang-core-prediction.js --write (plan 84 A1), written BEFORE the core\'s spectrum is read: the model\'s precession and obliquity lines of date at 1450 Ma on the climate-lines home, as cycles per long-eccentricity cycle (rate-free), the referee\'s bands beside them, and the verdict windows the read is judged in. Not to be edited after the read runs.',
  ageMa: AGE_MA,
  model: { psiDotArcsecPerYr: psi, psiDotInertialArcsecPerYr: psiIn, lodHours: chain.meanLodHoursAtAge(AGE_MA), moonDistanceKm: chain.meanMoonDistanceAtAge(AGE_MA), citedMeanObliquityDeg: chain.meanObliquityCitedDegAtAge(AGE_MA),
    unit: { label: unitJ2000.label, periodJ2000Kyr: unitJ2000.periodKyr, periodAtAgeKyr: unitKyr, solarMassRatio: mu, exponent: xReal },
    lines, mainObliquityLine: mainObl.label, mainPrecessionLine: mainPrec.label },
  referee, windows,
  rule: { read: 'scripts/hongshuizhuang_core_spectrum.py (plan 84 A2): Al and Ca against depth, linear interpolation to a 5-cm grid, linear detrend, multitaper spectrum (NW = 2, 3 tapers), AR1 red-noise 95 % level; the long-eccentricity peak = the dominant line below 1/8 m⁻¹ shared by both proxies; every peak above the level listed with its ratio; the verdict per window above', resolution: 'the read states the Rayleigh width at the record\'s length and the unit peak\'s own width — about seven long cycles, so the ratio\'s resolution is coarse; the obliquity/precession ratio is the fine one' },
  inputs: buildInputsBlock('node tools/verify/hongshuizhuang-core-prediction.js --write', INPUT_FILES),
};

console.log(`ψ̇(${AGE_MA} Ma) = ${psi.toFixed(2)} ″/yr (inertial ${psiIn.toFixed(2)}); the unit g₂−g₅ ${unitKyr.toFixed(2)} kyr (μ ${mu.toFixed(6)})`);
for (const l of lines) console.log(`  ${l.family.padEnd(20)} ${l.label.padEnd(6)} ${l.periodAtAgeKyr.toFixed(2)} kyr  ${l.cyclesPerUnit.toFixed(2)} per unit  amp ${(l.relAmp ?? 0).toFixed(2)}`);
console.log(`windows: model-only ${windows.modelOnlyPrecession.cyclesPerUnit.map((v) => v.toFixed(1)).join('–')}, Cheng-only ${windows.chengOnlyObliquity.cyclesPerUnit.map((v) => v.toFixed(1)).join('–')}, shared ${windows.shared.cyclesPerUnit.map((v) => v.toFixed(1)).join('–')}; obliquity/precession model ${windows.obliquityOverPrecession.model.toFixed(3)} vs Cheng ${windows.obliquityOverPrecession.cheng.toFixed(3)}`);

if (WRITE) {
  if (fs.existsSync(OUT) && !REBASELINE) {
    const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const moved = [];
    for (const l of lines) { const r = rec.model && rec.model.lines && rec.model.lines.find((x) => x.label === l.label); if (r && Math.abs(r.cyclesPerUnit - l.cyclesPerUnit) > 1e-3) moved.push(`${l.label}: ${r.cyclesPerUnit} → ${l.cyclesPerUnit}`); }
    if (moved.length) { for (const m of moved) console.error('  PREDICTION MOVED ' + m); console.error('REFUSING: a recorded prediction moved — a new pre-registration needs its cause named; re-run with --write --rebaseline.'); process.exit(1); }
  }
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)}`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded prediction. First run: node tools/verify/hongshuizhuang-core-prediction.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const bad = [];
  (function walk(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) bad.push(`${p}: recorded ${b}, computed ${a}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '/' + k); return; }
    if (a !== b) bad.push(`${p}: recorded ${JSON.stringify(b)}, computed ${JSON.stringify(a)}`);
  })({ model: art.model, referee: art.referee, windows: art.windows }, { model: rec.model, referee: rec.referee, windows: rec.windows }, '');
  if (bad.length) { for (const l of bad.slice(0, 20)) console.error('  DIVERGED ' + l); console.error(`FAIL — ${bad.length} value(s) diverged from the recorded prediction.`); process.exit(1); }
  console.log('PASS — the recorded prediction is reproduced.');
}
