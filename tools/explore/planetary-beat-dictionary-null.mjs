#!/usr/bin/env node
// THE PLANETARY-BEAT DICTIONARY, FALSIFIED OR NOT — a pre-registered null test (hu plan 41, 2026-11-29).
//
// THE HYPOTHESIS UNDER TEST (the owner's, in its honest form): the millennial structure of the ΔT
// residual is carried by periods that are integer multiples of the Jupiter–Saturn synodic period
// (the shipped four sit within 0.1–0.4 % of 36, 45, 74 and 122 synodic periods), so a stack built
// from that dictionary should PREDICT the record beyond its fit window — better than the trend
// anchor alone, better than an equal-density RANDOM dictionary, and at least as well as the shipped
// four. No mechanism supplies an amplitude law, so the amplitudes are fitted exactly as the shipped
// stack's are: this is a test of the dictionary's predictive power, not of a physical channel.
//
// THE INSTRUMENT is the fitter's own cross-validation hook (DT_FIT_WINDOW: trains the joint solve on
// a sub-window, scores it on the complement), run on temporary COPIES of the fitter whose four
// period lines are substituted (the fitter itself — a token-hashed input of the governed fit — is
// never edited; the copy is written beside it so its requires resolve, run, and deleted). Caps,
// swing kicks, closure: the shipped protocol, unchanged. Three splits as in the withheld-era ladder:
// post-CE (train 0..2017, score −720..−10), the early half (train −720..900, score forward) and the
// late half (train 900..2017, score backward).
//
// THE CANDIDATES (periods in years; P_JS = the engine's Jupiter–Saturn synodic period from the chain's
// own input periods, printed at the top of the run):
//   shipped        the four as shipped (the reference)
//   S1 snapped     36, 45, 74, 122 × P_JS — the shipped four moved onto the dictionary
//   S2a comb-low   4, 5, 6, 7 × 9 P_JS   — the first Jose harmonics in the band, the comb read literally
//   S2b comb-near  4, 5, 8, 13 × 9 P_JS  — the Jose harmonics nearest the shipped four
//   S3 greedy      the four best multiples k × P_JS (k = 25..150, 500–3,000 yr) by forward selection on
//                  the in-sample full-window RMS — "build the formula from all the beats, find the amplitudes"
// THE NULLS, matched to the candidates:
//   N-fixed        200 random four-period sets, uniform in 700–2,500 yr (the null for S1/S2)
//   N-greedy       10 random dictionaries of the same density as the multiples (126 periods uniform in
//                  500–3,000 yr), each greedy-selected exactly as S3 (the null for S3)
//
// THE RULE, pre-registered before the run (plan 41 §1): the hypothesis survives only if at least one
// of S1/S2a/S2b/S3 (a) beats the anchor-alone baseline on EVERY split, and (b) sits below the 5th
// percentile of its matched null's held-out RMS on every split. Anything else is a falsification of
// the dictionary's predictive power on this record; in-sample improvement counts for nothing.
//
//   node tools/explore/planetary-beat-dictionary-null.mjs --smoke     # S1 on the post-CE split (~5 s)
//   node tools/explore/planetary-beat-dictionary-null.mjs             # the full test (~2 h), writes the .local.json record
// Record: tools/explore/planetary-beat-dictionary-null.local.json (gitignored); the headline goes to doc 105.
//
// RESULT (the run of 2026-11-29, doc 105 §5 carries the table): FALSIFIED on every candidate. Held-out
// RMS post-CE / early-half / late-half in seconds — shipped 148.8 / 143.9 / 730.3; S1 149.5 / 146.4 /
// 772.1; S2a 556.8 / 273.7 / 667.9; S2b 170.6 / 141.7 / 762.3; S3 129.8 / 75.7 / 661.8 — against the
// anchor alone at ~114 / ~230–270 / ~275 and the nulls' 5th percentiles 177.2 / 115.5 / 240.7 (N-fixed)
// and 109.3 / 38.7 / 170.3 (N-greedy, its best of ten). No candidate beats the anchor on every split or
// its null's p05 on every split; one of ten RANDOM greedy dictionaries outperformed every planetary
// candidate on every split, two of 200 random fixed sets beat the anchor on all three. The Jupiter–Saturn
// multiples carry no advantage over a random dictionary of the same density.

import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FITTER = path.join(ROOT, 'packages/fitting/src/dt-corrections-fit.cjs');
const SMOKE = process.argv.includes('--smoke');
const OUT = path.join(HERE, 'planetary-beat-dictionary-null.local.json');

// The dictionary's unit: the engine's Jupiter–Saturn synodic period from the chain's input periods.
const registry = JSON.parse(readFileSync(path.join(ROOT, 'packages/model-values/src/model-values.generated.json'), 'utf8')).values;
const days = (k) => parseFloat(String(registry[k]).replace(/,/g, ''));
const P_JS = 1 / (1 / days('jupiterOrbitalPeriodInputDays') - 1 / days('saturnOrbitalPeriodInputDays')) / 365.25;
const JOSE = 9 * P_JS;

const SHIPPED = { bond: 1465.8666666666666, hallstatt: 2429.8333333333335, jose5: 897.469387755102, jose4: 715.5337423312883 };
const SHIPPED_LINES = {
  bond: "{ name: 'bond',      period_yr: 1465.8666666666666,",
  hallstatt: "{ name: 'hallstatt', period_yr: 2429.8333333333335,",
  jose5: "{ name: 'jose5',     period_yr: 897.469387755102,",
  jose4: "{ name: 'jose4',    period_yr: 715.5337423312883,",
};
const SPLITS = [
  { id: 'post_ce', train: '0:2017:10' },
  { id: 'early_half', train: '-720:900:10' },
  { id: 'late_half', train: '900:2017:10' },
];
const num = (s) => Number(String(s).replace('−', '-'));

/** The caps are tied to the fitter's SLOTS (bond uncapped, hallstatt 80 s, jose5 50 s, jose4 50 s), so a
 *  candidate set must keep the shipped structure: by descending period the shipped slots are
 *  hallstatt (2430), bond (1466), jose5 (897), jose4 (716) — the second-longest line is the uncapped one.
 *  A fixed set is mapped by that rank rule; a greedy set fills the slots in selection order, as the
 *  shipped cascade did (Bond first). The smoke run showed why this matters: with the longest period
 *  in the uncapped slot the snapped set read Espenak 65 s against the shipped 12.5. */
const slotsByRank = (periods) => { const s = [...periods].sort((a, b) => b - a); return { hallstatt: s[0], bond: s[1], jose5: s[2], jose4: s[3] }; };

/** Write a copy of the fitter with the four period lines replaced by the given slot map. */
function variantFor(map) {
  let src = readFileSync(FITTER, 'utf8');
  for (const [name, line] of Object.entries(SHIPPED_LINES)) {
    if (src.split(line).length !== 2) throw new Error(`fitter line not found exactly once: ${line}`);
    src = src.replace(line, line.replace(String(SHIPPED[name]), String(map[name])));
  }
  const p = path.join(path.dirname(FITTER), `.dt-corrections-fit.variant-${process.pid}.cjs`);
  writeFileSync(p, src);
  return p;
}
process.on('exit', () => { const p = path.join(path.dirname(FITTER), `.dt-corrections-fit.variant-${process.pid}.cjs`); if (existsSync(p)) unlinkSync(p); });

/** One fitter run on the variant: in-sample numbers (BEST line) and, with a training window, the held-out block. */
function runFitter(variant, train, flags = 'bond,hallstatt,jose5,jose4') {
  const env = { ...process.env, DT_CORRECTIONS_DISABLED: '1', DT_FLAGS: flags, DT_RESONATOR_COMPONENTS: 'kick1,kick2' };
  if (train) env.DT_FIT_WINDOW = train; else delete env.DT_FIT_WINDOW;
  const r = spawnSync(process.execPath, [variant, '--joint'], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`fitter exited ${r.status}\n${(r.stderr || r.stdout).slice(-800)}`);
  const out = r.stdout;
  const grab = (re, what) => { const m = out.match(re); if (!m) throw new Error(`fitter output lacks ${what}`); return m; };
  const best = grab(/BEST: USNO ([\d.]+)\s+deltaTStart ([-−\d.]+) s\s+Espenak RMS ([\d.]+) s\s+full ([\d.]+) s/, 'the BEST line');
  const res = { espenak_rms_s: num(best[3]), full_window_rms_s: num(best[4]) };
  if (train) {
    const fitted = grab(/fitted stack\s+RMS\s+([\d.]+) s/, 'the held-out fitted RMS');
    const inter = grab(/intercept only\s+RMS\s+([\d.]+) s/, 'the held-out intercept-only RMS');
    const none = grab(/no correction\s+RMS\s+([\d.]+) s/, 'the held-out no-correction RMS');
    res.held_out = { rms_fitted_stack_s: num(fitted[1]), rms_intercept_only_s: num(inter[1]), rms_no_correction_s: num(none[1]) };
  }
  return res;
}

/** Score a slot map on the three splits (and in sample on the full window). */
function score(map, label) {
  const variant = variantFor(map);
  const periods = [map.bond, map.hallstatt, map.jose5, map.jose4];
  try {
    const full = runFitter(variant, null);
    const splits = {};
    for (const sp of SPLITS) { const r = runFitter(variant, sp.train); splits[sp.id] = { ...r.held_out, beats_intercept_only: r.held_out.rms_fitted_stack_s < r.held_out.rms_intercept_only_s }; }
    const row = { label, slots: Object.fromEntries(Object.entries(map).map(([k, v]) => [k, Math.round(v * 100) / 100])), periods: periods.map((p) => Math.round(p * 100) / 100), in_sample: full, splits, beats_every_split: SPLITS.every((sp) => splits[sp.id].beats_intercept_only) };
    console.log(`  ${label.padEnd(14)} ${row.periods.map((p) => String(p).padStart(8)).join(' ')}  | in-sample Espenak ${full.espenak_rms_s.toFixed(2).padStart(6)} full ${full.full_window_rms_s.toFixed(1).padStart(6)} | held-out ${SPLITS.map((sp) => `${sp.id} ${splits[sp.id].rms_fitted_stack_s.toFixed(1).padStart(6)} (anchor ${splits[sp.id].rms_intercept_only_s.toFixed(1)})`).join(' · ')}  ${row.beats_every_split ? 'BEATS EVERY SPLIT' : ''}`);
    return row;
  } finally { unlinkSync(variant); }
}

/** Forward selection of four periods from a dictionary by the in-sample full-window RMS, filling the
 *  slots in the shipped cascade's order (bond uncapped first, then hallstatt, jose5, jose4) and running
 *  the fitter with only the filled slots active (DT_FLAGS), as the ladder does. Returns the slot map. */
const SLOT_ORDER = ['bond', 'hallstatt', 'jose5', 'jose4'];
function greedy(dictionary, tag) {
  const map = { ...SHIPPED };   // unfilled slots keep the shipped period but are INACTIVE (DT_FLAGS)
  const chosen = [];
  for (let step = 0; step < 4; step++) {
    const slot = SLOT_ORDER[step];
    const flags = SLOT_ORDER.slice(0, step + 1).join(',');
    let best = null;
    for (const cand of dictionary) {
      if (chosen.includes(cand)) continue;
      const trial = { ...map, [slot]: cand };
      const variant = variantFor(trial);
      let r; try { r = runFitter(variant, null, flags); } finally { unlinkSync(variant); }
      if (!best || r.full_window_rms_s < best.rms) best = { cand, rms: r.full_window_rms_s };
    }
    map[slot] = best.cand; chosen.push(best.cand);
    process.stdout.write(`\r  ${tag} greedy step ${step + 1}: ${slot} ← ${best.cand.toFixed(1)} yr (full-window RMS ${best.rms.toFixed(1)} s)      `);
  }
  console.log();
  return map;
}

// A seeded PRNG so the null is reproducible.
let seed = 20261129;
const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const uniform = (lo, hi) => lo + (hi - lo) * rand();
const pct = (arr, q) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

console.log(`P_JS (engine) = ${P_JS.toFixed(4)} yr · Jose 9× = ${JOSE.toFixed(2)} yr · 36/45/74/122 × = ${[36, 45, 74, 122].map((k) => (k * P_JS).toFixed(1)).join(' / ')}`);
const results = { P_JS, jose: JOSE, candidates: {}, nulls: {} };

if (SMOKE) { score({ ...SHIPPED }, 'shipped'); score(slotsByRank([36, 45, 74, 122].map((k) => k * P_JS)), 'S1 smoke'); process.exit(0); }

console.log('\nCANDIDATES');
results.candidates.shipped = score({ ...SHIPPED }, 'shipped');
results.candidates.S1_snapped = score(slotsByRank([36, 45, 74, 122].map((k) => k * P_JS)), 'S1 snapped');
results.candidates.S2a_comb_low = score(slotsByRank([4, 5, 6, 7].map((k) => k * JOSE)), 'S2a comb-low');
results.candidates.S2b_comb_near = score(slotsByRank([4, 5, 8, 13].map((k) => k * JOSE)), 'S2b comb-near');
const DICT = []; for (let k = 25; k <= 150; k++) DICT.push(k * P_JS);
const s3 = greedy(DICT, 'S3');
results.candidates.S3_greedy = score(s3, 'S3 greedy');

console.log('\nNULL N-fixed: 200 random four-period sets in 700–2500 yr');
const nFixed = [];
for (let i = 0; i < 200; i++) {
  const p = [uniform(700, 2500), uniform(700, 2500), uniform(700, 2500), uniform(700, 2500)];
  const variant = variantFor(slotsByRank(p));
  try {
    const splits = {};
    for (const sp of SPLITS) { const r = runFitter(variant, sp.train); splits[sp.id] = r.held_out.rms_fitted_stack_s; }
    nFixed.push({ periods: p, splits });
  } finally { unlinkSync(variant); }
  if (i % 20 === 19) process.stdout.write(`\r  ${i + 1}/200`);
}
console.log();
results.nulls.N_fixed = { n: nFixed.length, percentiles: Object.fromEntries(SPLITS.map((sp) => [sp.id, { p05: pct(nFixed.map((r) => r.splits[sp.id]), 0.05), p50: pct(nFixed.map((r) => r.splits[sp.id]), 0.5), p95: pct(nFixed.map((r) => r.splits[sp.id]), 0.95) }])), rows: nFixed };

console.log('\nNULL N-greedy: 10 random dictionaries of 126 periods in 500–3000 yr, each greedy-selected like S3');
const nGreedy = [];
for (let i = 0; i < 10; i++) {
  const dict = Array.from({ length: 126 }, () => uniform(500, 3000)).sort((a, b) => a - b);
  const chosen = greedy(dict, `N-greedy ${i + 1}`);
  const variant = variantFor(chosen);
  try {
    const splits = {};
    for (const sp of SPLITS) { const r = runFitter(variant, sp.train); splits[sp.id] = r.held_out.rms_fitted_stack_s; }
    nGreedy.push({ slots: chosen, splits });
  } finally { unlinkSync(variant); }
}
results.nulls.N_greedy = { n: nGreedy.length, percentiles: Object.fromEntries(SPLITS.map((sp) => [sp.id, { p05: pct(nGreedy.map((r) => r.splits[sp.id]), 0.05), p50: pct(nGreedy.map((r) => r.splits[sp.id]), 0.5), min: Math.min(...nGreedy.map((r) => r.splits[sp.id])) }])), rows: nGreedy };

// The verdict under the pre-registered rule.
const verdict = {};
for (const [k, c] of Object.entries(results.candidates)) {
  if (k === 'shipped') continue;
  const nullSet = k === 'S3_greedy' ? results.nulls.N_greedy : results.nulls.N_fixed;
  const belowNull = SPLITS.every((sp) => c.splits[sp.id].rms_fitted_stack_s < nullSet.percentiles[sp.id].p05);
  verdict[k] = { beats_anchor_every_split: c.beats_every_split, below_null_p05_every_split: belowNull, survives: c.beats_every_split && belowNull };
}
results.verdict = verdict;
results.hypothesis_survives = Object.values(verdict).some((v) => v.survives);
console.log('\nVERDICT (rule: beats the anchor alone on every split AND below the matched null\'s 5th percentile on every split)');
for (const [k, v] of Object.entries(verdict)) console.log(`  ${k.padEnd(14)} anchor on every split: ${v.beats_anchor_every_split}   below null p05 on every split: ${v.below_null_p05_every_split}   → ${v.survives ? 'SURVIVES' : 'falsified'}`);
console.log(`  hypothesis ${results.hypothesis_survives ? 'SURVIVES on at least one candidate' : 'FALSIFIED on every candidate'}`);
writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log(`\nwrote ${path.relative(ROOT, OUT)}`);
