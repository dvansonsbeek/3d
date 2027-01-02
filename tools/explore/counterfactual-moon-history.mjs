#!/usr/bin/env node
/**
 * THE DISSIPATION EPISODE AS A STATED COUNTERFACTUAL HISTORY — the cited Earth–Moon history reshaped between two stated ages
 * by ONE two-parameter rule so that the chain meets Zhou et al. 2024's three measured precession constants, assembled as a
 * SECOND chain instance beside the shipped one, every anchor in the window read under both (holisticuniverse plan 85, item 2).
 * An alternative INPUT stated for the record; the chain, the shipped artifact and every gate stay on the cited history.
 *
 *   node tools/explore/counterfactual-moon-history.mjs            print
 *   node tools/explore/counterfactual-moon-history.mjs --write    record data/counterfactual-moon-history.json (inputs-stamped)
 *
 * THE RULE (plan 85 R85-4), written before the first run:
 *   interval — [T_YOUNG, T_OLD] = [1200, 1600] Ma; outside it the table is Farhat et al. 2022's, untouched;
 *   shape    — a′(t) = a(t) − D·B(t), B a raised-cosine bump on the interval with its peak at the centre c: B = ½(1 + cos(π(c − t)/(c − T_YOUNG)))
 *              on [T_YOUNG, c], ½(1 + cos(π(t − c)/(T_OLD − c))) on [c, T_OLD], 0 outside — the Moon CLOSER inside the interval
 *              by up to D, rejoining the cited history at both ends (a recession FASTER than the cited history on the young
 *              side of c and slower on the old side; the interval's total recession unchanged); the interval's uncertainty
 *              columns move with a′;
 *   solve    — (D, c) by least squares on the three measured rows (the anchors' zhou2024 precArcsecPerYr rows: Chuanlinggou
 *              1634, Wumishan 1480, Yemahe 1215), Σ((k_alt − k)/σ)², on a grid then a refinement; both parameters and the
 *              residuals recorded;
 *   read     — every anchor with 1100 ≤ age ≤ 1700 Ma under the cited and the alternative chain with its observed value and
 *              expectation (the recipes of data/paleo-validation-anchors.json `_meta.recipes`), plus the day, the distance and the
 *              constant at the three ages — printed, recorded, never asserted: the anchors gate itself runs only on the cited
 *              history.
 *
 * THE SECOND CHAIN is built the adapter's way (tools/lib/deep-time.js passes `moonDistanceArtifact` to the package's chain
 * factory) with the reshaped table in the artifact's place — the adapter itself is untouched (its tokens are declared by
 * records; an override hook there would re-stale them for a diagnostic).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(path.join(ROOT, 'package.json'));
const { buildInputsBlock, modelSourceFiles } = require(path.join(ROOT, 'tools/lib/artifact-inputs'));
const C = require(path.join(ROOT, 'tools/lib/constants'));
const P = require('@essrt/physics');
const { DEEP_MODES_ARTIFACT } = require('@essrt/physics/moon/deep-modes-artifact');
const { MOON_DISTANCE_ARTIFACT } = require('@essrt/physics/deltat/moon-distance-artifact');

const WRITE = process.argv.includes('--write');
const OUT = path.join(ROOT, 'data', 'counterfactual-moon-history.json');
const ANCHORS_REL = 'data/paleo-validation-anchors.json';
const INPUT_FILES = [ANCHORS_REL, 'packages/physics/src/constants/generated.js', 'data/astrogeo22-earth-moon.json',
  'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/deltat/moon-distance-history.cjs',
  'packages/physics/src/earth/precession-composed.cjs', 'packages/physics/src/earth/day-length-law.cjs', ...modelSourceFiles()];

const T_YOUNG = 1200, T_OLD = 1600;
const WINDOW_MA = [1100, 1700];
const ANCHORS = JSON.parse(fs.readFileSync(path.join(ROOT, ANCHORS_REL), 'utf8')).anchors;
const TARGETS = ANCHORS.filter((a) => a.source === 'zhou2024' && a.quantity === 'precArcsecPerYr').map((a) => ({ id: a.id, ageMa: a.ageMa, k: a.observed, sigma: Number((/±\s*([\d.]+)\s*″\/yr/.exec(a.method) || [])[1]) }));

const flags = Object.freeze({ bond: true, hallstatt: true, jose5: true, jose4: true, resonator: true, resonatorDeltaT: true });
const planetAuRatios = {};
for (const k of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) planetAuRatios[k] = C.derived[k].orbitDistance;
/** a chain on a Moon-distance table — the adapter's construction (tools/lib/deep-time.js) with the table in the artifact's place */
function chainOn(table) {
  return P.createDeepTimeChain({ constants: P.DEFAULT_CONSTANTS, fitted: P.FITTED_COEFFICIENTS, deepModes: DEEP_MODES_ARTIFACT, moonDistanceArtifact: table,
    ageAnchorYear: 2000, flagsAt: () => flags, planetAuRatios, stellarDayRaProjection: C.STELLAR_DAY_RA_PROJECTION });
}
const R_E_KM = MOON_DISTANCE_ARTIFACT.earthRadiusKm;
// THE AMENDMENT (plan 85 §4a, named before the read that counts): the first run's raised-cosine BUMP inside [1200, 1600] Ma
// broke the history's monotone recession — a 5,000-km deficit cannot sit inside an interval whose cited recession is 4,069 km
// and rejoin at both ends (the reader refuses a non-monotone table, moon-distance-history.cjs). A recession faster than the
// cited one between c and 1200 Ma means the Moon was CLOSER at every age older than the episode; the physical shapes are
// therefore two, both two-parameter, both read:
//   step    — a′(t) = a(t) − D·S(t), S a raised-cosine STEP from 0 at 1200 Ma to 1 at 1600 Ma centred on c (the deficit held
//             at every older age: the older anchors — Joffre, Dales Gorge at 2.46 Ga — move with it, and are read);
//   recover — the same step on the young side, and on the old side the deficit RECOVERED at the cited recession's own rate
//             (the alternative history flat at a(c) until it meets the cited curve) — the earliest monotone rejoin, so the
//             older anchors stay where they are; its old extent follows from D and the cited rate, no third parameter.
// A table that fails the monotone check is refused by the reader and scored as no solution.
/** the raised-cosine step, 0 at T_YOUNG … 1 at T_OLD, centred on c (the two halves scaled to the centre) */
function step(t, c) {
  if (t <= T_YOUNG) return 0;
  if (t >= T_OLD) return 1;
  return t <= c ? 0.5 * (1 - Math.cos(Math.PI * 0.5 * (t - T_YOUNG) / (c - T_YOUNG))) : 0.5 + 0.5 * Math.sin(Math.PI * 0.5 * (t - c) / (T_OLD - c));
}
/** the reshaped table for a variant; null where the result is not monotone into the past */
function reshaped(variant, dKm, c) {
  const A = MOON_DISTANCE_ARTIFACT;
  const dRe = dKm / R_E_KM;
  let aRE;
  if (variant === 'step') aRE = A.aEarthRadii.map((a, i) => a - dRe * step(A.ageMa[i], c));
  else {
    // recover: the step on the young side up to c; older than c the history is held at a′(c) until the cited curve meets it
    const iC = A.ageMa.findIndex((t) => t >= c);
    const aC = A.aEarthRadii[iC] - dRe * step(A.ageMa[iC], c);
    aRE = A.aEarthRadii.map((a, i) => (A.ageMa[i] <= c ? a - dRe * step(A.ageMa[i], c) : Math.min(a, aC)));
  }
  for (let i = 1; i < aRE.length; i++) if (aRE[i] > aRE[i - 1] + 1e-12) return null;
  const shift = A.aEarthRadii.map((a, i) => a - aRE[i]);
  return { ...A, aEarthRadii: aRE, aMinEarthRadii: A.aMinEarthRadii.map((a, i) => a - shift[i]), aMaxEarthRadii: A.aMaxEarthRadii.map((a, i) => a - shift[i]) };
}
function misfit(variant, dKm, c) {
  const T = reshaped(variant, dKm, c);
  if (T === null) return Infinity;
  const ch = chainOn(T);
  let s = 0;
  for (const t of TARGETS) { const k = ch.meanLunisolarPrecessionRateArcsecPerYrAtAge(t.ageMa); s += ((k - t.k) / t.sigma) ** 2; }
  return s;
}
/** the solve for one variant: a grid, then two refinements around the best cell */
function solve(variant) {
  let best = { dKm: 0, c: (T_YOUNG + T_OLD) / 2, chi2: misfit(variant, 0, (T_YOUNG + T_OLD) / 2) };
  // a chain build is seconds, so the grid is coarse and refined twice around the best cell (the grain of the result: 50 km, 5 Myr)
  for (let d = 0; d <= 12000; d += 1000) for (let c = 1250; c <= 1550; c += 100) { const s = misfit(variant, d, c); if (s < best.chi2) best = { dKm: d, c, chi2: s }; }
  for (let d = Math.max(0, best.dKm - 1000); d <= best.dKm + 1000; d += 250) for (let c = Math.max(1210, best.c - 100); c <= Math.min(1590, best.c + 100); c += 25) { const s = misfit(variant, d, c); if (s < best.chi2) best = { dKm: d, c, chi2: s }; }
  for (let d = Math.max(0, best.dKm - 250); d <= best.dKm + 250; d += 50) for (let c = Math.max(1210, best.c - 25); c <= Math.min(1590, best.c + 25); c += 5) { const s = misfit(variant, d, c); if (s < best.chi2) best = { dKm: d, c, chi2: s }; }
  return best;
}

const cited = chainOn(MOON_DISTANCE_ARTIFACT);
const chi2Cited = misfit('step', 0, 1400);
const variants = {};
for (const v of ['step', 'recover']) {
  const best = solve(v);
  const T = reshaped(v, best.dKm, best.c);
  variants[v] = { ...best, chain: chainOn(T), table: T };
}
const PRIMARY = 'recover';
const best = variants[PRIMARY];
const alt = best.chain;
const recipes = {
  daysPerYear: (ch, t) => ch.meanYearInDaysAtAge(t),
  lodHr: (ch, t) => ch.meanLodSecondsAtAge(t) / 3600,
  precArcsecPerYr: (ch, t) => ch.meanLunisolarPrecessionRateArcsecPerYrAtAge(t),
  moonDistanceRawRE: (ch, t) => ch.meanMoonDistanceMetresAtAge(t) / 1000 / R_E_KM,
  moonDistanceRE: (ch, t) => ch.meanMoonDistanceMetresAtAge(t) / 1000 / R_E_KM,
};
const targetsOf = (ch) => TARGETS.map((t) => { const kc = cited.meanLunisolarPrecessionRateArcsecPerYrAtAge(t.ageMa), ka = ch.meanLunisolarPrecessionRateArcsecPerYrAtAge(t.ageMa); return { ...t, kCited: kc, kAlt: ka, sigmaCited: (kc - t.k) / t.sigma, sigmaAlt: (ka - t.k) / t.sigma }; });
/** every anchor in the window — and the 2.46-Ga precession rows, which a held deficit moves — under the cited and a variant chain */
const READ_IDS_OLD = ['lantink-prec-2460', 'zhou2024s3-dalesgorge-prec-2465', 'lantink-joffre-lod-2460'];
const windowOf = (ch) => ANCHORS.filter((a) => ((a.ageMa >= WINDOW_MA[0] && a.ageMa <= WINDOW_MA[1]) || READ_IDS_OLD.includes(a.id)) && recipes[a.quantity]).map((a) => {
  const f = recipes[a.quantity];
  const vc = f(cited, a.ageMa), va = f(ch, a.ageMa);
  const obs = a.observed ?? (a.observedRange ? (a.observedRange[0] + a.observedRange[1]) / 2 : null);
  const dev = (v) => (obs ? 100 * (v / obs - 1) : null);
  const inside = (d) => (d === null ? null : a.expectation.type === 'relativePct' ? Math.abs(d) <= a.expectation.tolerancePct : a.expectation.type === 'deviationBandPct' ? d >= a.expectation.band[0] && d <= a.expectation.band[1] : null);
  return { id: a.id, ageMa: a.ageMa, quantity: a.quantity, observed: obs, cited: vc, alternative: va, citedDeviationPct: dev(vc), alternativeDeviationPct: dev(va), expectation: a.expectation, citedInsideExpectation: inside(dev(vc)), alternativeInsideExpectation: inside(dev(va)) };
});
const at = (ch, t) => ({ ageMa: t, moonDistanceKm: ch.meanMoonDistanceMetresAtAge(t) / 1000, lodHours: ch.meanLodHoursAtAge(t), kArcsecPerYr: ch.meanLunisolarPrecessionRateArcsecPerYrAtAge(t) });
const PROFILE_AGES = [2465, 2000, 1700, 1634, 1600, 1550, 1500, 1480, 1450, 1400, 1350, 1300, 1250, 1215, 1200, 1100];
const recessionCitedKm = (cited.meanMoonDistanceMetresAtAge(T_YOUNG) - cited.meanMoonDistanceMetresAtAge(T_OLD)) / 1000;
const out = {};
for (const [v, b] of Object.entries(variants)) {
  const T = b.table;
  const rejoinAgeMa = v === 'recover' ? (() => { for (let i = 0; i < T.ageMa.length; i++) if (T.ageMa[i] > b.c && Math.abs(T.aEarthRadii[i] - MOON_DISTANCE_ARTIFACT.aEarthRadii[i]) < 1e-12) return T.ageMa[i]; return null; })() : null;
  out[v] = { dKm: b.dKm, centreMa: b.c, chi2: b.chi2, rejoinAgeMa, targets: targetsOf(b.chain), window: windowOf(b.chain), profile: PROFILE_AGES.map((t) => ({ cited: at(cited, t), alternative: at(b.chain, t) })),
    recessionOverIntervalKm: (b.chain.meanMoonDistanceMetresAtAge(T_YOUNG) - b.chain.meanMoonDistanceMetresAtAge(T_OLD)) / 1000 };
}

console.log(`the cited history alone: χ² over the three measured rows ${chi2Cited.toFixed(1)}; its recession over ${T_OLD}–${T_YOUNG} Ma ${recessionCitedKm.toFixed(0)} km`);
for (const [v, r] of Object.entries(out)) {
  console.log(`\n── variant ${v}: D = ${r.dKm} km, centre ${r.centreMa} Ma, χ² ${r.chi2.toFixed(2)} (two parameters on three rows)${r.rejoinAgeMa ? `; rejoins the cited history at ${r.rejoinAgeMa} Ma` : '; the deficit held at every older age'}; the alternative's recession over the interval ${r.recessionOverIntervalKm.toFixed(0)} km`);
  for (const t of r.targets) console.log(`  ${t.id.padEnd(30)} k ${t.k} ± ${t.sigma}: cited ${t.kCited.toFixed(2)} (${t.sigmaCited >= 0 ? '+' : ''}${t.sigmaCited.toFixed(2)}σ) → ${t.kAlt.toFixed(2)} (${t.sigmaAlt >= 0 ? '+' : ''}${t.sigmaAlt.toFixed(2)}σ)`);
  for (const w of r.window) console.log(`  ${w.id.padEnd(32)} ${w.quantity.padEnd(17)} obs ${w.observed === null ? '—' : w.observed}  cited ${w.cited.toFixed(3)} (${w.citedDeviationPct === null ? '—' : (w.citedDeviationPct >= 0 ? '+' : '') + w.citedDeviationPct.toFixed(2) + ' %'}${w.citedInsideExpectation === null ? '' : w.citedInsideExpectation ? ' ✓' : ' ✗'})  alt ${w.alternative.toFixed(3)} (${w.alternativeDeviationPct === null ? '—' : (w.alternativeDeviationPct >= 0 ? '+' : '') + w.alternativeDeviationPct.toFixed(2) + ' %'}${w.alternativeInsideExpectation === null ? '' : w.alternativeInsideExpectation ? ' ✓' : ' ✗'})`);
}

if (WRITE) {
  const art = {
    _description: 'The dissipation episode as a stated counterfactual history — GENERATED by tools/explore/counterfactual-moon-history.mjs --write (plan 85 item 2): the cited Earth–Moon history reshaped by one two-parameter rule (D km closer, centred on c) in two monotone variants — the deficit HELD at every older age (step) or RECOVERED at the cited recession\'s rate as early as monotonicity allows (recover) — each solved by least squares so the chain meets Zhou et al. 2024\'s three measured precession constants; a second chain instance beside the shipped one, every anchor of 1100–1700 Ma and the 2.46-Ga rows read under both. An alternative INPUT stated for the record; nothing shipped moves. The first run\'s bump shape was refused by the reader as non-monotone (plan 85 §4a).',
    rule: { intervalMa: [T_OLD, T_YOUNG], shapes: { step: 'a′ = a − D·S(t), S a raised-cosine step 0 → 1 over the interval centred on c; the deficit held older', recover: 'the same step to c, then the history held at a′(c) until the cited curve meets it (recovery at the cited rate)' }, monotone: 'a table that is not monotone into the past is refused (the reader\'s own check) and scored as no solution', solve: 'least squares on the three measured rows, a grid then two refinements', windowMa: WINDOW_MA, oldRowsRead: READ_IDS_OLD, primaryVariant: PRIMARY },
    chi2Cited, recessionCitedOverIntervalKm: recessionCitedKm,
    variants: out,
    inputs: buildInputsBlock('node tools/explore/counterfactual-moon-history.mjs --write', INPUT_FILES),
  };
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)}`);
}
