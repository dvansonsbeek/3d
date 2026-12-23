#!/usr/bin/env node
/**
 * THE ΔT STACK'S WITHHELD-ERA LADDER — generator (plan 38 §7.1)
 * ==============================================================
 *
 * Owns `data/dt-stack-withheld-era.json`: the out-of-sample test of the
 * millennial ΔT stack, recorded from the fitter itself instead of typed.
 *
 * The question the record answers: trained on the post-CE part of the
 * Stephenson 2016 residual alone (0..2017, the fitter's own grid), how well does
 * each configuration of the stack predict the withheld BCE era (−720..−10, the
 * 72 samples the fit never saw)? The fitter already carries the instrument —
 * its DT_FIT_WINDOW cross-validation hook scores a sub-window solution on the
 * complement of its training window and prints the held-out RMS of the fitted
 * stack beside two baselines: the intercept alone (the trend anchor and nothing
 * else — "the baseline that matters") and no correction at all. DT_FLAGS and
 * DT_RESONATOR_COMPONENTS restrict the design matrix to a subset. This script
 * runs that instrument over a LADDER of configurations and records what it
 * prints; nothing is computed here that the fitter does not compute.
 *
 * Why a record: the website quoted a withheld-era result (85 s against 94–307 s
 * for every reduced set, 223 s with no correction) that no artifact, script or
 * document in either repository produced, and that the current model does not
 * reproduce. A number on a page is not a source; this artifact is.
 *
 * The ladder (one fitter run each, ~1 s):
 *   swing columns  : the shipped two kicks (kick1, kick2) · none (the four
 *                    harmonics alone)
 *   flag sets      : all four · the four leave-one-out triples · the nested
 *                    cascade (bond · bond+hallstatt · bond+hallstatt+jose5)
 *   full window    : every flag set with the shipped kicks, in-sample only;
 *                    and (plan 54 §2.2) the four-harmonic set with each swing
 *                    component set — none · the two kicks · the tone alone ·
 *                    all three — the swing ablation doc 104 quotes, recorded
 *                    instead of typed.
 *
 * The fitter is NOT edited (it is a token-hashed input of the governed ΔT fit;
 * an edit there is a by-hand re-close). Its stdout is the interface: the BEST
 * line, the amplitudes block and the HELD-OUT block, parsed by fixed labels.
 *
 *   node tools/verify/dt-stack-withheld-era.js            # compute + compare with the record (exit 1 on divergence)
 *   node tools/verify/dt-stack-withheld-era.js --write    # + write the artifact
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');

const OUT = path.join(ROOT, 'data', 'dt-stack-withheld-era.json');
const WRITE = process.argv.includes('--write');
const FITTER = 'packages/fitting/src/dt-corrections-fit.cjs';

// The training window: the post-CE record. The fitter's full grid is −720..2017
// step 10, so the held-out complement is −720..−10 (72 samples).
const TRAIN = { year_start: 0, year_end: 2017, step_yr: 10 };

// The other training splits (TODO B option (c), plan 39 phase 5): one split is one reading, and
// the fitter's hook takes any window — so the same ladder is run trained on each HALF of the
// record and scored on the other half. The anchor sweep (USNO closure, Espenak 1650–2017) is the
// fitter's own and runs on every split alike, so the "intercept only" baseline always carries the
// modern anchor; what the split tests is the harmonics' extrapolation across the record's middle.
const SPLITS = [
  { id: 'early_half', train: { year_start: -720, year_end: 900, step_yr: 10 }, note: 'trained on −720..900, scored on 910..2017' },
  { id: 'late_half', train: { year_start: 900, year_end: 2017, step_yr: 10 }, note: 'trained on 900..2017, scored on −720..890' },
];

// Inputs: this script, the fitter whose instrument this is, the record it fits, and the
// pure-tidal chain the residual is taken against — the same physics the governed fit
// declares (data/deltaT-4flag-fit.json `inputs`), so this artifact goes stale exactly
// when that fit does and the cascade regenerates it in a minute.
const INPUT_FILES = [
  'tools/verify/dt-stack-withheld-era.js',
  FITTER,
  'public/input/stephenson-2016-deltaT-polynomial.json',
  'data/core-mantle-resonator-stage1.json',
  'data/astrogeo22-earth-moon.json',
  'packages/physics/src/climate/gia-channel.cjs',
  'packages/physics/src/climate/ice-response.cjs',
  'packages/physics/src/climate/ice-load-artifact.cjs',
  'packages/physics/src/climate/forecast-artifact.cjs',
  'packages/physics/src/climate/ice-threshold-model.cjs',
  'packages/physics/src/climate/committed-melt.cjs',
  'packages/physics/src/earth/day-length-law.cjs',
  'data/ice-threshold-fit.json',
  'public/input/gia-load-physics.json',
  'packages/physics/src/constants/units.cjs',
  'packages/physics/src/deltat/cycles.cjs',
  'packages/physics/src/deltat/deep-time-chain.js',
  'packages/physics/src/deltat/deep-time.cjs',
  'packages/physics/src/deltat/moon-distance-history.cjs',
  'packages/physics/src/earth/laplace-plane.cjs',
  'packages/physics/src/earth/mean-obliquity-history.cjs',
  'packages/physics/src/earth/precession-composed.cjs',
  'packages/physics/src/time/calendar.cjs',
  'public/input/astro-reference.json',
  'public/input/climate-formula-coefficients.json',
  'tools/lib/constants.js',
  'tools/lib/deep-time.js',
  'packages/physics/src/earth/mass-chain.cjs',   // constants.js binds these two directly (plan 74 C) — declared beside it (§1.16)
  'packages/physics/src/math/angles.cjs',
];

const FLAG_SETS = [
  { id: 'all_four', flags: ['bond', 'hallstatt', 'jose5', 'jose4'], kind: 'full' },
  { id: 'without_bond', flags: ['hallstatt', 'jose5', 'jose4'], kind: 'leave_one_out' },
  { id: 'without_hallstatt', flags: ['bond', 'jose5', 'jose4'], kind: 'leave_one_out' },
  { id: 'without_jose5', flags: ['bond', 'hallstatt', 'jose4'], kind: 'leave_one_out' },
  { id: 'without_jose4', flags: ['bond', 'hallstatt', 'jose5'], kind: 'leave_one_out' },
  { id: 'bond_only', flags: ['bond'], kind: 'nested' },
  { id: 'bond_hallstatt', flags: ['bond', 'hallstatt'], kind: 'nested' },
  { id: 'bond_hallstatt_jose5', flags: ['bond', 'hallstatt', 'jose5'], kind: 'nested' },
];
const SWINGS = [
  { id: 'shipped_kicks', components: ['kick1', 'kick2'] },
  { id: 'no_swing', components: [] },
];

const num = (s) => Number(String(s).replace('−', '-'));

// Plan 40 §2.1 — rolling-origin splits: for a cut year Y, train on −720..Y and score forward
// (Y+10..2017), and train on Y..2017 and score backward (−720..Y−10), for the four configurations
// the record's table carries. The curve "does a set predict beyond its fit window" instead of
// two points.
const ROLLING_CUTS = [-250, 0, 250, 500, 750, 1000, 1250, 1500];
const ROLLING_SETS = ['all_four', 'bond_hallstatt', 'without_hallstatt', 'without_jose4'];

// Plan 40 §2.3 — the caps. The three harmonic caps (Hallstatt 80 s, Jose5 50 s, Jose4 50 s) are
// fixed convention constants in the fitter's ALL_CAPS; this run lifts them (1e9 s) to read whether
// the held-out skill depends on them. The fitter is a token-hashed input of the governed fit and is
// NEVER edited: the variant is a temporary COPY written beside the original (so its requires
// resolve), run, and deleted. The substitution must match exactly once or the run refuses.
const CAPS_LIFTED = {
  from: 'const ALL_CAPS = { hallstatt: 80.0, jose5: 50.0, jose4: 50.0,',
  to: 'const ALL_CAPS = { hallstatt: 1e9, jose5: 1e9, jose4: 1e9,',
  note: 'the three harmonic caps lifted to 1e9 s (the swing kicks keep their convention caps); the fitter copied, substituted, run and deleted',
};

/** Run `fn(variantPath)` on a temporary copy of the fitter with `subs` applied (each exactly once). */
function withFitterVariant(subs, fn) {
  const src = fs.readFileSync(path.join(ROOT, FITTER), 'utf8');
  let out = src;
  for (const s of subs) {
    const n = out.split(s.from).length - 1;
    if (n !== 1) throw new Error(`fitter variant: substitution matched ${n} times, expected exactly 1: ${s.from}`);
    out = out.replace(s.from, s.to);
  }
  const variant = path.join(ROOT, path.dirname(FITTER), `.dt-corrections-fit.variant-${process.pid}.cjs`);
  fs.writeFileSync(variant, out);
  const cleanup = () => { try { fs.unlinkSync(variant); } catch { /* already gone */ } };
  process.on('exit', cleanup);
  try { return fn(variant); } finally { cleanup(); }
}

/** One fitter run; the printed BEST / amplitudes blocks parsed, and the HELD-OUT block where a training
 *  window is given (`train` null = the fitter's own full window −720..2017, in-sample only). */
function runFitter(flags, components, train = TRAIN, fitterPath = path.join(ROOT, FITTER)) {
  const env = {
    ...process.env,
    DT_CORRECTIONS_DISABLED: '1',
    DT_FLAGS: flags.join(','),
    DT_RESONATOR_COMPONENTS: components.join(','),
  };
  if (train) env.DT_FIT_WINDOW = `${train.year_start}:${train.year_end}:${train.step_yr}`;
  else delete env.DT_FIT_WINDOW;
  const r = spawnSync(process.execPath, [fitterPath, '--joint'], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`fitter exited ${r.status} for flags=${flags} swing=${components}:\n${r.stderr || r.stdout}`);
  const out = r.stdout;
  const grab = (re, what) => {
    const m = out.match(re);
    if (!m) throw new Error(`fitter output lacks ${what} (flags=${flags}, swing=${components})`);
    return m;
  };
  const best = grab(/BEST: USNO ([\d.]+)\s+deltaTStart ([-−\d.]+) s\s+Espenak RMS ([\d.]+) s\s+full ([\d.]+) s/, 'the BEST line');
  let heldOut = null;
  if (train) {
    const held = grab(/test years ([-−\d]+)\.\.([-−\d]+)\s+\(n = (\d+)/, 'the held-out window');
    const fitted = grab(/fitted stack\s+RMS\s+([\d.]+) s\s+R²\s+([-−+\d.]+)/, 'the fitted-stack held-out RMS');
    const intercept = grab(/intercept only\s+RMS\s+([\d.]+) s/, 'the intercept-only held-out RMS');
    const none = grab(/no correction\s+RMS\s+([\d.]+) s/, 'the no-correction held-out RMS');
    heldOut = {
      year_start: num(held[1]), year_end: num(held[2]), n: num(held[3]),
      rms_fitted_stack_s: num(fitted[1]), r2_fitted_stack: num(fitted[2]),
      rms_intercept_only_s: num(intercept[1]), rms_no_correction_s: num(none[1]),
    };
  }
  const amplitudes = {};
  for (const m of out.matchAll(/^\s{4}(bond|hallstatt|jose5|jose4|res_kick1|res_kick2|res_tone)\s+([\d.]+) s\s+\((free|cap [\d.]+(?: — AT CAP)?)\)/gm)) {
    amplitudes[m[1]] = { amplitude_s: num(m[2]), at_cap: / AT CAP/.test(m[3]), free: m[3] === 'free' };
  }
  const inter = grab(/intercept\s+([-−\d.]+) s\s+\(folds/, 'the intercept');
  return {
    train: { usno_target_lod_s: num(best[1]), deltaTStart_s: num(best[2]), espenak_rms_s: num(best[3]), full_window_rms_s: num(best[4]) },
    amplitudes_s: Object.fromEntries(Object.entries(amplitudes).map(([k, v]) => [k, v.amplitude_s])),
    at_cap: Object.entries(amplitudes).filter(([, v]) => v.at_cap).map(([k]) => k),
    intercept_s: num(inter[1]),
    held_out: heldOut,
  };
}

// The in-sample twin: the same ladder on the fitter's own full window (−720..2017), no held-out
// block — what each configuration's closure costs on the record it is fitted to (the Espenak
// 1650–2017 RMS and the full-window RMS the fitter prints), beside the shipped set's.
const fullWindow = [];
for (const fsOpt of FLAG_SETS) {
  const r = runFitter(fsOpt.flags, SWINGS[0].components, null);
  fullWindow.push({ id: `shipped_kicks:${fsOpt.id}`, swing: SWINGS[0].id, flag_set: fsOpt.id, flags: fsOpt.flags, kind: fsOpt.kind,
    train: r.train, amplitudes_s: r.amplitudes_s, at_cap: r.at_cap, intercept_s: r.intercept_s });
  console.log(`  full window    ${fsOpt.id.padEnd(22)} Espenak RMS ${r.train.espenak_rms_s.toFixed(2).padStart(6)} s · full-window RMS ${r.train.full_window_rms_s.toFixed(2).padStart(6)} s`);
}

// Plan 54 §2.2 — the swing ablation on the full window: the four-harmonic set with each swing
// component set, in-sample only. Doc 104's claim that the episode is load-bearing as the two
// impulse kicks and that the drive tone buys nothing reads these rows. `kicks_only` IS the shipped
// set: the shipped fit runs without the tone column, so the tone ships at amplitude 0; `all_three`
// records what the tone column buys when it is fitted jointly (measured 2026-12-07: the tone fits
// at 168 s, the Espenak RMS moves 0.06 s, the full-window RMS worsens by 3.8 s — nothing bought).
const FULL_WINDOW_SWINGS = [
  { id: 'no_swing', components: [] },
  { id: 'kicks_only', components: ['kick1', 'kick2'] },
  { id: 'tone_only', components: ['tone'] },
  { id: 'all_three', components: ['kick1', 'kick2', 'tone'] },
];
const ALL_FOUR = FLAG_SETS.find((f) => f.id === 'all_four');
const fullWindowSwings = [];
for (const sw of FULL_WINDOW_SWINGS) {
  const r = runFitter(ALL_FOUR.flags, sw.components, null);
  fullWindowSwings.push({ id: `${sw.id}:all_four`, swing: sw.id, swing_components: sw.components, flag_set: ALL_FOUR.id, flags: ALL_FOUR.flags,
    train: r.train, amplitudes_s: r.amplitudes_s, at_cap: r.at_cap, intercept_s: r.intercept_s });
  console.log(`  full window    all_four · swing ${sw.id.padEnd(11)} Espenak RMS ${r.train.espenak_rms_s.toFixed(2).padStart(6)} s · full-window RMS ${r.train.full_window_rms_s.toFixed(2).padStart(6)} s`);
}

/** The ladder (SWINGS × FLAG_SETS) trained on one window and scored on its complement. */
function runLadder(train, tag) {
  const out = [];
  for (const sw of SWINGS) {
    for (const fsOpt of FLAG_SETS) {
      const r = runFitter(fsOpt.flags, sw.components, train);
      const h = r.held_out;
      out.push({
        id: `${sw.id}:${fsOpt.id}`, swing: sw.id, swing_components: sw.components, flag_set: fsOpt.id, flags: fsOpt.flags, kind: fsOpt.kind,
        ...r,
        verdict: {
          beats_intercept_only: h.rms_fitted_stack_s < h.rms_intercept_only_s,
          beats_no_correction: h.rms_fitted_stack_s < h.rms_no_correction_s,
        },
      });
      console.log(`  ${tag.padEnd(11)} ${sw.id.padEnd(14)} ${fsOpt.id.padEnd(22)} held-out RMS ${h.rms_fitted_stack_s.toFixed(1).padStart(6)} s`
        + `  (intercept only ${h.rms_intercept_only_s.toFixed(1)}, no correction ${h.rms_no_correction_s.toFixed(1)})`
        + `  train Espenak ${r.train.espenak_rms_s.toFixed(2)} / full ${r.train.full_window_rms_s.toFixed(2)}`);
    }
  }
  return out;
}
const rows = runLadder(TRAIN, 'post-CE');

function summary(swingId, set = rows.filter((r) => r.swing === swingId)) {
  const full = set.find((r) => r.kind === 'full');
  const reduced = set.filter((r) => r.kind !== 'full');
  const rmsRed = reduced.map((r) => r.held_out.rms_fitted_stack_s);
  return {
    swing: swingId,
    full_set_rms_s: full.held_out.rms_fitted_stack_s,
    reduced_sets_rms_min_s: Math.min(...rmsRed),
    reduced_sets_rms_max_s: Math.max(...rmsRed),
    reduced_sets_better_than_full: reduced.filter((r) => r.held_out.rms_fitted_stack_s < full.held_out.rms_fitted_stack_s).map((r) => r.flag_set),
    intercept_only_rms_s: full.held_out.rms_intercept_only_s,
    no_correction_rms_s: full.held_out.rms_no_correction_s,
    full_set_beats_every_reduced_set: rmsRed.every((v) => full.held_out.rms_fitted_stack_s < v),
    full_set_beats_intercept_only: full.verdict.beats_intercept_only,
    full_set_beats_no_correction: full.verdict.beats_no_correction,
  };
}
const summaries = Object.fromEntries(SWINGS.map((s) => [s.id, summary(s.id)]));
const win = rows[0].held_out;
for (const s of Object.values(summaries)) {
  console.log(`\n  [${s.swing}] full set ${s.full_set_rms_s} s · reduced ${s.reduced_sets_rms_min_s}–${s.reduced_sets_rms_max_s} s`
    + ` · intercept only ${s.intercept_only_rms_s} s · no correction ${s.no_correction_rms_s} s`
    + ` → beats every reduced set: ${s.full_set_beats_every_reduced_set}; beats the intercept-only baseline: ${s.full_set_beats_intercept_only};`
    + ` beats no correction: ${s.full_set_beats_no_correction}`);
}

// The half-splits: the same ladder trained on each half and scored on the other.
const splits = {};
for (const sp of SPLITS) {
  console.log(`\n  split ${sp.id}: ${sp.note}`);
  const spRows = runLadder(sp.train, sp.id);
  const spSummaries = Object.fromEntries(SWINGS.map((s) => [s.id, summary(s.id, spRows.filter((r) => r.swing === s.id))]));
  const w = spRows[0].held_out;
  splits[sp.id] = {
    note: sp.note,
    training_window: sp.train,
    held_out_window: { year_start: w.year_start, year_end: w.year_end, step_yr: sp.train.step_yr, n: w.n },
    summary: spSummaries,
    ladder: spRows,
  };
  for (const s of Object.values(spSummaries)) {
    console.log(`  [${sp.id} · ${s.swing}] full set ${s.full_set_rms_s} s · reduced ${s.reduced_sets_rms_min_s}–${s.reduced_sets_rms_max_s} s`
      + ` · intercept only ${s.intercept_only_rms_s} s · no correction ${s.no_correction_rms_s} s`
      + ` → beats the intercept-only baseline: ${s.full_set_beats_intercept_only}; reduced sets better: ${s.reduced_sets_better_than_full.join(',') || 'none'}`);
  }
}

// Plan 40 §2.1 — the rolling-origin splits.
const flagsOf = (id) => FLAG_SETS.find((f) => f.id === id).flags;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const rollingRows = [];
console.log('\n  rolling-origin splits (plan 40 §2.1):');
for (const cut of ROLLING_CUTS) {
  for (const [direction, train] of [['forward', { year_start: -720, year_end: cut, step_yr: 10 }], ['backward', { year_start: cut, year_end: 2017, step_yr: 10 }]]) {
    for (const flagSet of ROLLING_SETS) {
      const r = runFitter(flagsOf(flagSet), SWINGS[0].components, train);
      const h = r.held_out;
      rollingRows.push({
        id: `${cut}:${direction}:${flagSet}`, cut_year: cut, direction, flag_set: flagSet, flags: flagsOf(flagSet), swing: SWINGS[0].id,
        training_window: train, held_out: h, train: r.train, amplitudes_s: r.amplitudes_s, at_cap: r.at_cap,
        beats_intercept_only: h.rms_fitted_stack_s < h.rms_intercept_only_s,
        beats_no_correction: h.rms_fitted_stack_s < h.rms_no_correction_s,
      });
      console.log(`    cut ${String(cut).padStart(5)} ${direction.padEnd(8)} ${flagSet.padEnd(18)} held-out RMS ${h.rms_fitted_stack_s.toFixed(1).padStart(7)} s  (intercept only ${h.rms_intercept_only_s.toFixed(1)}, n = ${h.n})`);
    }
  }
}
const rollingSummary = Object.fromEntries(ROLLING_SETS.map((flagSet) => {
  const set = rollingRows.filter((r) => r.flag_set === flagSet);
  const fwd = set.filter((r) => r.direction === 'forward'), bwd = set.filter((r) => r.direction === 'backward');
  return [flagSet, {
    splits: set.length,
    beats_intercept_only: set.filter((r) => r.beats_intercept_only).length,
    beats_no_correction: set.filter((r) => r.beats_no_correction).length,
    forward_beats_intercept_only: fwd.filter((r) => r.beats_intercept_only).length,
    backward_beats_intercept_only: bwd.filter((r) => r.beats_intercept_only).length,
    median_rms_forward_s: median(fwd.map((r) => r.held_out.rms_fitted_stack_s)),
    median_rms_backward_s: median(bwd.map((r) => r.held_out.rms_fitted_stack_s)),
    worst_rms_s: Math.max(...set.map((r) => r.held_out.rms_fitted_stack_s)),
  }];
}));
for (const [k, s] of Object.entries(rollingSummary)) {
  console.log(`  [rolling · ${k}] beats the intercept-only baseline on ${s.beats_intercept_only}/${s.splits} splits (forward ${s.forward_beats_intercept_only}/${ROLLING_CUTS.length}, backward ${s.backward_beats_intercept_only}/${ROLLING_CUTS.length}); median RMS forward ${s.median_rms_forward_s} s, backward ${s.median_rms_backward_s} s`);
}

// Plan 40 §2.3 — the three main splits with the harmonic caps lifted, for the same four sets.
const MAIN_SPLITS = [{ id: 'post_ce', train: TRAIN }, ...SPLITS.map((s) => ({ id: s.id, train: s.train }))];
const capsLiftedRows = withFitterVariant([CAPS_LIFTED], (variant) => {
  const out = [];
  console.log('\n  caps lifted (plan 40 §2.3):');
  for (const sp of MAIN_SPLITS) {
    for (const flagSet of ROLLING_SETS) {
      const r = runFitter(flagsOf(flagSet), SWINGS[0].components, sp.train, variant);
      const h = r.held_out;
      out.push({ id: `${sp.id}:${flagSet}`, split: sp.id, flag_set: flagSet, flags: flagsOf(flagSet), training_window: sp.train, held_out: h, train: r.train,
        amplitudes_s: r.amplitudes_s, at_cap: r.at_cap, beats_intercept_only: h.rms_fitted_stack_s < h.rms_intercept_only_s, beats_no_correction: h.rms_fitted_stack_s < h.rms_no_correction_s });
      console.log(`    ${sp.id.padEnd(11)} ${flagSet.padEnd(18)} held-out RMS ${h.rms_fitted_stack_s.toFixed(1).padStart(7)} s  (intercept only ${h.rms_intercept_only_s.toFixed(1)})  amplitudes ${JSON.stringify(r.amplitudes_s)}`);
    }
  }
  return out;
});
const capsLiftedSummary = Object.fromEntries(ROLLING_SETS.map((flagSet) => {
  const set = capsLiftedRows.filter((r) => r.flag_set === flagSet);
  return [flagSet, { splits: set.length, beats_intercept_only: set.filter((r) => r.beats_intercept_only).length,
    rms_by_split_s: Object.fromEntries(set.map((r) => [r.split, r.held_out.rms_fitted_stack_s])) }];
}));

// Reproduction check against the record (the fitter prints RMS to 0.1 s; equality at that grain).
let diverged = 0;
const compareRows = (now, recorded, tag) => {
  const prevRows = new Map((recorded || []).map((r) => [r.id, r]));
  for (const r of now) {
    const p = prevRows.get(r.id);
    const a = r.held_out.rms_fitted_stack_s, was = p && p.held_out.rms_fitted_stack_s;
    const same = p && Math.abs(a - was) < 0.05 && Math.abs(r.held_out.rms_intercept_only_s - p.held_out.rms_intercept_only_s) < 0.05
      && Math.abs(r.held_out.rms_no_correction_s - p.held_out.rms_no_correction_s) < 0.05;
    if (!same) diverged++;
    console.log(`  ${same ? 'REPRODUCED' : 'DIVERGED  '} ${tag}${r.id}: recorded ${was === undefined ? '—' : was}, computed ${a}`);
  }
};
// The full-window rows carry no held-out block: compared on the two in-sample RMS the fitter prints
// to 0.01 s (equality at that grain).
const compareFullWindowRows = (now, recorded, tag) => {
  const prevRows = new Map((recorded || []).map((r) => [r.id, r]));
  for (const r of now) {
    const p = prevRows.get(r.id);
    const same = p && Math.abs(r.train.espenak_rms_s - p.train.espenak_rms_s) < 0.005
      && Math.abs(r.train.full_window_rms_s - p.train.full_window_rms_s) < 0.005;
    if (!same) diverged++;
    console.log(`  ${same ? 'REPRODUCED' : 'DIVERGED  '} ${tag}${r.id}: recorded ${p ? `${p.train.espenak_rms_s} / ${p.train.full_window_rms_s}` : '—'}, computed ${r.train.espenak_rms_s} / ${r.train.full_window_rms_s}`);
  }
};
if (fs.existsSync(OUT)) {
  const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  compareRows(rows, prev.ladder, '');
  for (const sp of SPLITS) compareRows(splits[sp.id].ladder, prev.splits && prev.splits[sp.id] && prev.splits[sp.id].ladder, `${sp.id}:`);
  compareRows(rollingRows, prev.rolling && prev.rolling.rows, 'rolling:');
  compareRows(capsLiftedRows, prev.caps_lifted && prev.caps_lifted.rows, 'caps-lifted:');
  compareFullWindowRows(fullWindow, prev.full_window_in_sample && prev.full_window_in_sample.rows, 'full-window:');
  compareFullWindowRows(fullWindowSwings, prev.full_window_swings && prev.full_window_swings.rows, 'full-window-swing:');
} else {
  console.log('\n  (no record yet — nothing to compare)');
}

const artifact = {
  _description:
    'The ΔT stack\'s withheld-era ladder — GENERATED by tools/verify/dt-stack-withheld-era.js --write: '
    + 'the joint fitter (packages/fitting/src/dt-corrections-fit.cjs --joint, its DT_FIT_WINDOW cross-validation '
    + 'hook) trained on the post-CE Stephenson 2016 residual alone (0..2017, step 10) and scored on the withheld BCE '
    + 'era (-720..-10, 72 samples the fit never saw), for the full four-harmonic set, the four leave-one-out triples '
    + 'and the nested cascade, each with the shipped two swing kicks and with no swing columns; the held-out RMS of '
    + 'the fitted stack beside the intercept-only and no-correction baselines, as the fitter prints them (0.1 s). '
    + 'Nothing is fitted or computed outside the fitter; the shipped stack (data/deltaT-4flag-fit.json) is '
    + 'untouched. The inputs block is verified by the artifact-freshness gate on every npm run check. '
    + '`splits` carries the same ladder trained on each HALF of the record (−720..900 and 900..2017) and scored on the '
    + 'other half (TODO B option (c)): one split is one reading. The anchor sweep is the fitter\'s own on every split. '
    + '`rolling` (plan 40 §2.1) carries the rolling-origin splits — for each cut year, trained on −720..cut and scored forward, '
    + 'and trained on cut..2017 and scored backward — for the four configurations of the record\'s table; `caps_lifted` '
    + '(plan 40 §2.3) the three main splits for the same four sets with the three harmonic caps lifted, run on a temporary '
    + 'copy of the fitter (the fitter itself untouched). `full_window_swings` (plan 54 §2.2) the four-harmonic set on the '
    + 'full window with each swing component set — none, the two kicks (the shipped set), the tone alone, all three — the '
    + 'swing ablation doc 104 quotes, in-sample only.',
  training_window: TRAIN,
  held_out_window: { year_start: win.year_start, year_end: win.year_end, step_yr: TRAIN.step_yr, n: win.n },
  summary: summaries,
  ladder: rows,
  splits,
  rolling: { cut_years: ROLLING_CUTS, flag_sets: ROLLING_SETS, swing: SWINGS[0].id, summary: rollingSummary, rows: rollingRows },
  caps_lifted: { substitution: CAPS_LIFTED, splits: MAIN_SPLITS.map((s) => s.id), flag_sets: ROLLING_SETS, summary: capsLiftedSummary, rows: capsLiftedRows },
  full_window_in_sample: {
    _note: 'the same configurations fitted on the fitter\'s own full window (−720..2017): in-sample closure only, no held-out block; the shipped set is all_four',
    rows: fullWindow,
  },
  full_window_swings: {
    _note: 'plan 54 §2.2 — the four-harmonic set on the full window with each swing component set (in-sample closure only): no_swing (the harmonics alone), kicks_only (the shipped two impulse kicks), tone_only (the drive tone alone), all_three; the shipped fit runs without the tone column (the tone ships at amplitude 0), all_three records what that column buys when fitted jointly',
    swings: FULL_WINDOW_SWINGS,
    rows: fullWindowSwings,
  },
  inputs: buildInputsBlock('node tools/verify/dt-stack-withheld-era.js --write', INPUT_FILES),
};

if (WRITE) {
  fs.writeFileSync(OUT, JSON.stringify(artifact, null, 2) + '\n');
  console.log(`\n  ✓ wrote ${path.relative(ROOT, OUT)}`);
} else if (diverged) {
  console.log(`\n  ✗ ${diverged} ladder row(s) diverge from the record — re-run with --write after a model change`);
  process.exit(1);
} else {
  console.log('\n  dry run — pass --write to update the artifact');
}
