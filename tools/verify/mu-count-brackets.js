#!/usr/bin/env node
/**
 * THE ROCK-BASED SOLAR MASS HISTORY — every dated count-bracket section weighs the Sun, and the sections together are
 * a line (holisticuniverse plan 80 part B).
 *
 *   node tools/verify/mu-count-brackets.js --write    (re)write data/mu-count-brackets.json
 *   node tools/verify/mu-count-brackets.js            reproduce the record (exit 1 on divergence)
 *   ESSRT_MU_BRACKETS_PLANT=1 node tools/verify/mu-count-brackets.js   the fail-proof (see PLANT below)
 *
 * WHY. Leg 3 of the falsification criterion had ONE point — the Kuruman bracket's μ(2.48 Ga) = 1.00 ± 0.05 — and one
 * point cannot tell the model's law (μ − 1 linear in age, the measured loss rate held constant) from the massive-young-Sun
 * shape (the mass lost over the first ~2 Gyr). Several dated sections can. The input is every published section with an
 * integer count of long-eccentricity cycles between two radiometric horizons (public/input/mu-count-brackets.json, each
 * row cited); the arithmetic is ONE home, packages/physics/src/sun/mu-count-bracket.cjs.
 *
 * WHAT IT DOES
 *   1. per row, μ ± σ at the three slopes the house quotes — first order (x = 1), the Newtonian and the real system's
 *      measured exponents read from the W5 campaign record — with the bracket-only σ (the published convention) and the
 *      σ with the count's ambiguity folded in quadrature; P₄₀₅ is the engine's own J2000 beat period (the deep secular
 *      modes record), as W5 reads it;
 *   2. the identity gate: the Kuruman row reproduces the W5 record's own block BIT-EXACTLY at every slope (that block is
 *      the deliberate second instance of the inversion; this is what pins it);
 *   3. the controls: every Phanerozoic row (kind 'control'), where the model's own μ − 1 is below 10⁻⁴, must read μ = 1
 *      within 2σ (the σ with the count) — a control off 1 is an instrument failure (a count error, a chaos drift beyond
 *      the folded term), exit 1;
 *   4. the line μ − 1 = κ·t through μ(0) = 1 over the 'section' rows, weighted by the σ with the count, at each slope —
 *      a MEASUREMENT set beside the model's law κ_model = the measured loss fraction per year (EPOCH_PARAMS) and beside
 *      the massive-young-Sun shape between its two cited anchors (Minton & Malhotra 2007: today's rate held for the past
 *      2.3 Gyr, M(0) = 1.026 M☉ at the Sun's birth); pre-registered readings: the model's law is CONSISTENT when
 *      |κ − κ_model| ≤ 2σ_κ; a section EXCLUDES the massive-young-Sun shape when μ_i + 2σ_i < μ_MYS(t_i) (only sections
 *      older than the hold can). Never written into the chain (CLAUDE.md: no polynomial corrections).
 *
 * PLANT (ESSRT_MU_BRACKETS_PLANT=1): every row's count + 1 — the Kuruman identity fails (and any control reads off 1).
 *
 * Inputs: the sections file, the W5 record (the exponents), the deep secular modes record (P₄₀₅), the inversion module
 * (by tokens), the reference package (the anchors), the constants embed (κ_model through the model).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const REBASELINE = process.argv.includes('--rebaseline');
const PLANT = process.env.ESSRT_MU_BRACKETS_PLANT === '1';

const P = require('@essrt/physics');
const { invertCountBracket, fitMuSlopeThroughOrigin, massiveYoungSunMuAtAgeMa } = require(path.join(ROOT, 'packages/physics/src/sun/mu-count-bracket.cjs'));
const { SOLAR_MASS_MINTON_MALHOTRA_2007: MM } = require(path.join(ROOT, 'packages/reference/src/published-curves.cjs'));

const SECTIONS_FILE = 'public/input/mu-count-brackets.json';
const W5_FILE = 'data/w5-mass-exponents.json';
const MODES_FILE = 'data/nbody-deep-secular-modes.json';
const OUT = path.join(ROOT, 'data', 'mu-count-brackets.json');
const INPUT_FILES = [SECTIONS_FILE, W5_FILE, MODES_FILE, 'packages/physics/src/sun/mu-count-bracket.cjs',
  'packages/reference/src/published-curves.cjs', 'packages/physics/src/constants/generated.js'];

const SECTIONS = JSON.parse(fs.readFileSync(path.join(ROOT, SECTIONS_FILE), 'utf8'));
const W5 = JSON.parse(fs.readFileSync(path.join(ROOT, W5_FILE), 'utf8'));
const P405_KYR = JSON.parse(fs.readFileSync(path.join(ROOT, MODES_FILE), 'utf8')).verdict.strongestBeatPeriodKyr;
const SLOPES = { first_order: 1, newtonian: W5.newtonian.beat_exponent, real_system: W5.real_system.beat_exponent };
const KAPPA_MODEL = P.createModel().deepTimeChain.EPOCH_PARAMS.solarMassLossFracPerYear;
const MYS = { initialMassRatio: MM.initialMassRatioMin, holdGyr: MM.massLossHoldGyr, solarAgeGyr: MM.solarAgeGyr };
const CONTROL_SIGMAS = 2;

const failures = [];
const rows = [];
for (const row of SECTIONS.rows) {
  const bracket = { olderHorizon: row.olderHorizon, youngerHorizon: row.youngerHorizon, cyclesCounted: row.cyclesCounted + (PLANT ? 1 : 0), countSigmaCycles: row.countSigmaCycles };
  const at = Object.fromEntries(Object.entries(SLOPES).map(([k, x]) => [k, invertCountBracket(bracket, P405_KYR, x)]));
  const ageMa = (row.olderHorizon.ageMa + row.youngerHorizon.ageMa) / 2;
  const mys = massiveYoungSunMuAtAgeMa(ageMa, MYS);
  const r = at.real_system;
  const out = {
    id: row.id, kind: row.kind, label: row.label, ageMa, citation: row.citation,
    bracket: { olderHorizon: row.olderHorizon, youngerHorizon: row.youngerHorizon, cyclesCounted: row.cyclesCounted, countSigmaCycles: row.countSigmaCycles ?? 0.5 },
    durationMyr: r.dtMyr, durationSigmaMyr: r.sDtMyr, rockPeriodKyr: r.pLeKyr,
    mu: at,
    massiveYoungSun: { muAtAge: mys, excludedAtTwoSigma: ageMa / 1000 > MYS.holdGyr && r.mu + 2 * r.sigmaWithCount < mys },
    modelMuAtAge: 1 / (1 - KAPPA_MODEL * ageMa * 1e6),
  };
  if (row.kind === 'control' && Math.abs(r.mu - 1) > CONTROL_SIGMAS * r.sigmaWithCount) failures.push(`${row.id}: the control reads μ = ${r.mu.toFixed(4)} ± ${r.sigmaWithCount.toFixed(4)}, off 1 at ${CONTROL_SIGMAS}σ`);
  rows.push(out);
  console.log(`${row.kind.padEnd(8)} ${row.id.padEnd(22)} ${ageMa.toFixed(0).padStart(5)} Ma  Δt ${r.dtMyr.toFixed(2)} ± ${r.sDtMyr.toFixed(2)} Myr / ${row.cyclesCounted} cycles = ${r.pLeKyr.toFixed(1)} kyr → μ ${r.mu.toFixed(4)} ± ${r.sigma.toFixed(4)} (± ${r.sigmaWithCount.toFixed(4)} with the count) at x = ${SLOPES.real_system.toFixed(3)}; first order ${at.first_order.mu.toFixed(4)} ± ${at.first_order.sigma.toFixed(4)}; MYS shape ${mys.toFixed(4)}${out.massiveYoungSun.excludedAtTwoSigma ? ' EXCLUDED' : ''}`);
}

// the identity gate with W5's Kuruman block
const kur = rows.find((r) => r.id === 'kuruman-2480');
const W5B = W5.mu_at_2480_ma;
if (!kur) failures.push('the Kuruman row (id kuruman-2480) is absent — the identity gate with the W5 record has nothing to pin');
else for (const slope of ['first_order', 'newtonian', 'real_system']) {
  if (kur.mu[slope].mu !== W5B[slope].mu || kur.mu[slope].sigma !== W5B[slope].sigma) failures.push(`Kuruman ${slope}: μ ${kur.mu[slope].mu} ± ${kur.mu[slope].sigma} ≠ the W5 record's ${W5B[slope].mu} ± ${W5B[slope].sigma}`);
}

// the line over the sections, at each slope
const sections = rows.filter((r) => r.kind === 'section');
const line = Object.fromEntries(Object.keys(SLOPES).map((k) => {
  const fit = fitMuSlopeThroughOrigin(sections.map((r) => ({ ageMa: r.ageMa, mu: r.mu[k].mu, sigma: r.mu[k].sigmaWithCount })));
  return [k, { ...fit, kappaModelPerYr: KAPPA_MODEL, kappaMinusModelSigmaUnits: (fit.kappaPerYr - KAPPA_MODEL) / fit.sigmaPerYr, modelConsistent: Math.abs(fit.kappaPerYr - KAPPA_MODEL) <= 2 * fit.sigmaPerYr }];
}));
const L = line.real_system;
console.log(`\nthe line μ − 1 = κ·t through μ(0) = 1 over ${sections.length} section(s) at the real system's slope: κ = ${L.kappaPerYr.toExponential(3)} ± ${L.sigmaPerYr.toExponential(3)} /yr; the model's law ${KAPPA_MODEL.toExponential(3)} /yr (${L.kappaMinusModelSigmaUnits >= 0 ? '+' : ''}${L.kappaMinusModelSigmaUnits.toFixed(2)}σ, ${L.modelConsistent ? 'CONSISTENT' : 'NOT consistent'} at 2σ); χ² ${L.chi2.toFixed(2)}; massive-young-Sun shape excluded by ${rows.filter((r) => r.massiveYoungSun.excludedAtTwoSigma).length} section(s)`);

if (failures.length) { for (const f of failures) console.error('  FAIL ' + f); console.error(`FAIL — ${failures.length} failure(s)${PLANT ? ' (the plant: every count + 1)' : ''}.`); process.exit(1); }
if (PLANT) { console.error('FAIL — the plant moved nothing: the identity gate is blind.'); process.exit(1); }

const art = {
  _description: 'The rock-based solar mass history — GENERATED by tools/verify/mu-count-brackets.js --write (plan 80 B). Every dated section with an integer count of long-eccentricity cycles between two radiometric horizons (public/input/mu-count-brackets.json, each row cited) inverted to μ = M/M₀ at deposition through ONE home (packages/physics/src/sun/mu-count-bracket.cjs) at the three slopes the house quotes (first order, the Newtonian and the real system\'s measured exponents from the W5 record), the Kuruman row pinned bit-exactly to the W5 record\'s own block; the Phanerozoic controls must read 1 within 2σ; the line μ − 1 = κ·t through μ(0) = 1 over the sections beside the model\'s law and the massive-young-Sun shape between its cited anchors — a measurement, never a correction.',
  rule: { inversion: 'μ = (P₄₀₅/P_le)^{1/x}, σ_μ = μ·(σ_Δt/Δt)/x (the bracket\'s 1σ); the count\'s ±½ cycle a second term, in quadrature for the line', controls: `a control reads 1 within ${CONTROL_SIGMAS}σ (with the count) or the run fails`, line: 'weighted least squares through the origin on the σ with the count; the model\'s law consistent at |κ − κ_model| ≤ 2σ_κ', massiveYoungSun: 'the shape between the cited anchors (the rate held for the past massLossHoldGyr, the initial mass at the birth); a section excludes it when μ + 2σ < the shape at its age' },
  p405ReferenceKyr: P405_KYR, slopes: SLOPES, kappaModelPerYr: KAPPA_MODEL, massiveYoungSunAnchors: MYS,
  counts: { sections: sections.length, controls: rows.length - sections.length, massiveYoungSunExcluded: rows.filter((r) => r.massiveYoungSun.excludedAtTwoSigma).length },
  rows, line,
  inputs: buildInputsBlock('node tools/verify/mu-count-brackets.js --write', INPUT_FILES),
};

if (WRITE) {
  if (fs.existsSync(OUT) && !REBASELINE) {
    const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const moved = [];
    if (rec.line && rec.line.real_system && rec.line.real_system.modelConsistent !== L.modelConsistent) moved.push(`the model-consistency reading: ${rec.line.real_system.modelConsistent} → ${L.modelConsistent}`);
    for (const r of rows) { const p = (rec.rows || []).find((x) => x.id === r.id); if (p && p.massiveYoungSun.excludedAtTwoSigma !== r.massiveYoungSun.excludedAtTwoSigma) moved.push(`${r.id}: the massive-young-Sun reading moved`); }
    if (moved.length) { for (const m of moved) console.error('  READING MOVED ' + m); console.error('REFUSING: a recorded reading moved; name the cause and re-run with --write --rebaseline.'); process.exit(1); }
  }
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)} — ${rows.length} rows (${sections.length} sections, ${rows.length - sections.length} controls)`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/mu-count-brackets.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const bad = [];
  (function walk(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) bad.push(`${p}: recorded ${b}, computed ${a}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '/' + k); return; }
    if (a !== b) bad.push(`${p}: recorded ${JSON.stringify(b)}, computed ${JSON.stringify(a)}`);
  })({ rows: art.rows, line: art.line, counts: art.counts, slopes: art.slopes, p405ReferenceKyr: art.p405ReferenceKyr, kappaModelPerYr: art.kappaModelPerYr }, { rows: rec.rows, line: rec.line, counts: rec.counts, slopes: rec.slopes, p405ReferenceKyr: rec.p405ReferenceKyr, kappaModelPerYr: rec.kappaModelPerYr }, '');
  if (bad.length) { for (const l of bad.slice(0, 20)) console.error('  DIVERGED ' + l); console.error(`FAIL — ${bad.length} value(s) diverged from the recording. Investigate; if this is a conscious re-measurement, --write --rebaseline with the cause named in the commit.`); process.exit(1); }
  console.log(`PASS — the recorded rock-based μ history is reproduced (${rows.length} rows; κ = ${L.kappaPerYr.toExponential(3)} ± ${L.sigmaPerYr.toExponential(3)} /yr, the model ${L.modelConsistent ? 'consistent' : 'NOT consistent'}).`);
}
