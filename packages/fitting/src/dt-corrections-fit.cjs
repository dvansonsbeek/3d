#!/usr/bin/env node
/**
 * ΔT correction fitting — the four-cycle millennial stack + Core-mantle swing (Resonator).
 *
 * ═══ JOINT WORLD (authoritative since 2026-07-23) ═══
 * The production fit is the JOINT mode: 4 flags + the Core-mantle swing
 * episode in ONE equality-constrained solve —
 *
 *   DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --joint          # report
 *   DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --joint --write  # SHIP
 *
 * Design (see runJointMode below; the joint/impulse prototypes that shaped it
 * are not shipped — pre-joint-world scripts that cannot reproduce; the design
 * and its evidence live here and in docs/104):
 *   • columns: 4 flag cos/sin pairs + 3 resonator IMPULSE-CONSISTENT unit
 *     shapes (sin-only kicks — displacement-continuous; switch-on-compensated
 *     drive tone; phases locked to the convention) + free intercept (= the
 *     deltaTStart trend anchor; not shipped)
 *   • hard USNO closure row (weight 1e10): Σ δLOD_j(2000)·x_j = targetOffset
 *     — the anchor is met EXACTLY by construction, resonator included
 *   • amplitude caps (cascade): Hallstatt 80 / Jose5 50 / Jose4 50 /
 *     resonator kick1 773.335 / kick2 179.324 / tone 186.140 (the tone is
 *     RETIRED since the D7 follow-up — ships at 0, diagnostic column only) — FIXED
 *     convention constants (never derived from the mutable JSON: cap creep)
 *   • sweep over USNO; TRUE Espenak scoring with free per-USNO deltaTStart;
 *     COMPOSITE selection (best Espenak subject to full-window RMS ≤ 40 s —
 *     Espenak-only selection degenerates)
 *   • --write ships atomically: data/deltaT-4flag-fit.json (flag coefficients
 *     + optimum + usno_anchor), data/core-mantle-resonator-stage1.json
 *     (resonator amplitudes; T₀/Q/epochs stay the convention); the anchor
 *     deltaTStart ships INSIDE the fit artifact (optimum.deltaTStart, embedded
 *     as FIT.DT_ANCHOR — plan 14: it no longer touches astro-reference.json). The
 *     engines read the JSONs directly; the website consumes the published
 *     packages — regenerate + republish @essrt/model-values after a refit
 *     (npm run values:package:write). Then run the gate
 *     tools/verify/resonator-invariants.js (the swing's OFF/ON invariants).
 *   Shipped state (the ecliptic term on the nodal period):
 *   USNO 86400.0021 (fit measured-day basis), deltaTStart 54.55, Espenak
 *   13.4 s, full-window 28.8 s; episode −1600 → +1600;
 *   resonator default-ON runtime-wide (opt-out DT_RESONATOR_DISABLED=1).
 *   Narrative: docs/104.
 *
 * ═══ LEGACY single-shot cascade (diagnostic only since the joint flip) ═══
 * The original stage-wise fit below (Bond solo → +Hallstatt → +Jose5 →
 * +Jose4 anchored → Stage E h253 → Bond-only closure) is retained for its
 * stage-wise diagnostics (collinearity warnings, Stage-E phantom check, the
 * anchor-shadow-price meter) — do NOT use its --write for shipping anymore.
 *
 *   1. Set DT_CORRECTIONS_DISABLED=1 in env so the model ΔT is pure-tidal.
 *   2. Load Stephenson 2016 ΔT polynomial from JSON.
 *   3. Sample residual R(y) = Stephenson(y) − model(y) on a year grid.
 *   4. Cascade fit:
 *        Bond solo   → free amp/phase (unconstrained; Bond is the primary anchor)
 *        Bond+Hallstatt joint → scale Hallstatt to target amp (constrained prior)
 *        Bond+Hallstatt+Jose5 joint → scale Jose5 to target amp (constrained prior)
 *   5. Emit per-cycle {cos, sin, raw@J2000, amplitude, phase} to
 *      data/deltaT-4flag-fit.json.
 *   6. Warn if collinearity is severe (Bond phase shift > 25°, any amp blow-up > 2×).
 *
 * The scaling is done because free-fit amplitudes for Hallstatt and Jose5 are
 * inflated by nearby-frequency collinearity with Bond. The shipped values use
 * SOLO-fit phases (least contaminated) with constrained amplitudes below the
 * free-fit values — see docs/104.
 *
 * Other diagnostic modes:
 *   DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --sweep-usno
 *     → legacy-cascade joint-optimum sweep (USNO × deltaTStart vs Espenak).
 *   DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --sweep-epoch
 *     → 2D epoch sweep (trajectory offset δ × USNO) — the experiment that
 *       established the time-varying nature of the millennial swing.
 *
 * All fitting/write modes require DT_CORRECTIONS_DISABLED=1: this ensures
 * the residual samples reflect the raw model, not the model +
 * previously-shipped corrections (which would produce a delta, not an
 * absolute fit). Note the integrator master-gate: DT_CORRECTIONS_DISABLED=1
 * also removes the resonator from the model ΔT, so no extra env is needed.
 *
 * KNOWN LIMITATION: The fit's inner `fitCycles()` subtracts a polynomial
 * trend (1 + t + t²) before fitting the harmonic components, so the harmonic
 * amplitudes represent the OSCILLATORY residual only. When we ship, only the
 * harmonic coefficients are emitted — the polynomial part is discarded (the
 * model carries no polynomial motion-model correction; see memory
 * feedback_no_polynomial_corrections).
 *
 * With the ecliptic missing-motion term inside the integrand of
 * meanDeltaTSecondsAtAge (LOD_real = LOD_mean + LOD_mean/(T_s₃·mSY), ~3.44 ms
 * at J2000), the residual acquires a linear-in-year secular shift. That shift
 * lives entirely in the polynomial part of the fit and is DROPPED at ship
 * time. The shipped-stack Stephenson-residual RMS therefore inherits a
 * deep-past mismatch that is a known limitation of the harmonic-only ship.
 *
 * USNO ANCHOR (legacy cascade; Stage D, from 2026-07-18): the final Stage D
 * fit adds a soft constraint `Σ cycleLodCorrection_i(2000) = TARGET_LOD_OFFSET`
 * where TARGET_LOD_OFFSET = USNO_target − o.lodKinematic − h5Correction(2000),
 * so that at J2000 the sum of the DT-cycle δLOD contributions lands exactly
 * on the USNO Earth Orientation Center's LOD value. In the JOINT world the
 * shipped USNO target is 86400.0021 (fit measured-day basis; target offset
 * ≈ −2.155 ms, resonator included in the sum — see the joint-mode section
 * above); the value in
 * CONFIG/`usno_anchor` follows the shipped optimum in data/deltaT-4flag-
 * fit.json. Implemented in the legacy cascade as an extra weighted row in
 * the design matrix; in joint mode as the hard closure row (weight 1e10).
 */

const fs = require('fs');
const path = require('path');
// 9-3f: moved from tools/fit (shim remains); tools/lib via the runtime bridge.
const ROOT = path.resolve(__dirname, '..', '..', '..');
const TOOLS_LIB = path.join(ROOT, 'tools', 'lib');
// Governance: the two shipped artifacts carry an `inputs` block like every
// other governed artifact, so the freshness gate FAILS when the physics they
// were fitted on moves (the class of a stack fitted on one engine, shipped on
// another, unseen for weeks).
const { buildInputsBlock } = require(path.join(TOOLS_LIB, 'artifact-inputs.js'));
// the four cycle terms' names and order — ONE home, the cycles module (plan 72 piece C); declared below as an input
const { DT_CYCLE_FLAG_NAMES } = require(path.join(ROOT, 'packages', 'physics', 'src', 'deltat', 'cycles.cjs'));

// ─── Guard: DT_CORRECTIONS_DISABLED must be set for --write ───
const WRITE = process.argv.includes('--write');
const FIXED_ANCHORS = process.argv.includes('--fixed-anchors');
// --gia-only-rate <per yr>: the posterior fitter's profile scan (packages/fitting/src/gia-rate-posterior.cjs) — the
// chain's GIA-only solve input overridden for THIS run through ESSRT_GIA_ONLY_RATE_OVERRIDE, which tools/lib/deep-time.js
// reads at load (so it is set here, before the chain is required). A scan point is not the shipped world: --write refused.
const GIA_RATE_OVERRIDE = (() => { const i = process.argv.indexOf('--gia-only-rate'); return i >= 0 ? Number(process.argv[i + 1]) : null; })();
if (GIA_RATE_OVERRIDE !== null) {
  if (!Number.isFinite(GIA_RATE_OVERRIDE)) { console.log('✗ --gia-only-rate needs a number (J̇₂ per year, e.g. -4.0e-11)'); process.exit(1); }
  if (WRITE) { console.log('✗ REFUSING TO WRITE under --gia-only-rate: a scan point is not the shipped world'); process.exit(1); }
  process.env.ESSRT_GIA_ONLY_RATE_OVERRIDE = String(GIA_RATE_OVERRIDE);
}
if (WRITE && process.env.DT_CORRECTIONS_DISABLED !== '1') {
  console.log('✗ REFUSING TO WRITE: DT_CORRECTIONS_DISABLED=1 is not set.');
  console.log('  Without it, the framework model ΔT already includes the currently-shipped');
  console.log('  Bond+Hallstatt+Jose5 corrections. The residual sampled here would then be a');
  console.log('  DELTA on top of shipped, not the absolute fit target — writing that would');
  console.log('  break the runtime. Re-run with:');
  console.log('    DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --write');
  process.exit(1);
}

// ─── Guard: the generated constants must equal their JSON sources ───
// The residual runs through the deep-time chain, which reads the climate coefficients (the
// GIA α channel) and every other input through the GENERATED embeds in
// packages/physics/src/constants/, while this artifact stamps the JSON sources. A re-close on
// a stale embed fits physics the stamp cannot see: the 2026-11-12 close ran on an intermediate
// embed and did not reproduce from its own commit, every declared input verifying (1e-8
// relative; doc 111 §1.53). The generator's check mode is the gate (exit 1 if stale): REFUSE
// to write on a stale embed, warn on a diagnostic run.
{
  const { spawnSync } = require('child_process');
  const check = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'constants', 'generate.mjs')], { encoding: 'utf8' });
  if (check.status !== 0) {
    const why = ' the generated constants are STALE relative to their JSON sources — the chain this fit runs'
              + ' through reads the EMBED, the artifact stamps the JSON. Run `npm run constants:generate` first.';
    if (WRITE) { console.log('✗ REFUSING TO WRITE:' + why); process.exit(1); }
    console.log('⚠ WARNING:' + why + ' (diagnostic run continues on the stale embed)');
  }
}

const DT = require(path.join(TOOLS_LIB, 'deep-time.js'));
const C = require(path.join(TOOLS_LIB, 'constants.js'));

// ─── Config: periods, target amplitudes, taper, fit window ───
// The `structural` notes below are the HISTORICAL selection record, not
// predictions (the T5 verdict, docs/109 §22). The periods are fitted millennial
// periods at the canonical Bond / Hallstatt / Jose values and are STATED IN
// YEARS in every presentation surface — `period_yr` below is what the runtimes
// read; nothing derives a period from anything else. `structural` keeps the
// historical selection record only.
// The artifact's own description — ONE string for the legacy and the joint
// writers (the joint ship refreshes `_meta` and `config` from the code, so the
// record follows the fitter and no fossil field survives a re-close).
const META_DESCRIPTION = 'Sub-Milankovitch millennial ΔT correction stack (periods stated in years) fit against the Addendum 2020 record (Morrison, Stephenson, Hohenkerk & Zawilski 2021 as the IERS long-term series tabulates it — public/input/morrison-2021-addendum-deltaT.json), every sample weighted by the record\'s own standard error with the model\'s telescopic-era residual class in quadrature (plan 69 D; the referee\'s vintage moved from the 2016 spline at plan 69 F2\'s follow-up). The GIA channel\'s solve input is the eclipse-constrained posterior (data/gia-rate-posterior.json) — the ONE input informed by the record, declared; the stack and the swing are never fitted to the eclipses. Four cycles — Bond 1,466 yr, Hallstatt 2,430 yr, 5×Jose 897 yr, 4×Jose 716 yr — plus the core-mantle resonator episode, fitted JOINTLY (--joint: one design matrix, the USNO/deltaTStart anchors re-optimised with the coefficients, hard closure at J2000, amplitude caps). The legacy single-shot cascade (Bond solo → +Hallstatt → +Jose5 → +Jose4) survives as a stage-wise diagnostic only (fit_metrics). The periods were selected on a retired divisor set (the records are in each cycle\'s `structural` string and docs/102); the Eddy (999 yr) and Emp862 (862 yr) candidates were tested as 5th/6th flags and rolled back — see the rollback notes in CONFIG.cycles. Narrative: docs/104; the flag audit: docs/105.';

// The fit's PRIMARIES are recorded at their physical precision (doc 111 §1.32, the
// loop's hand node): the coefficient vector and every seconds-valued field at 1 ms,
// χ²_red at 1e-4 — three orders below the fit's own resolution (the sweep moves the
// anchor 2–5 s per 0.1 ms of USNO LOD). Every other written field is DERIVED from
// the recorded primaries, so the artifact's content is a fixed point of the cascade
// loop it sits in (ΔT fit → embed → orbital histories → ice response → forecast →
// GIA channel → ΔT fit): a re-close on identical physics writes identical content.
const RECORDED_DECIMALS = { seconds: 3, chi2: 4 };
// a recorded value within this distance of a rounding boundary is flagged in the
// print: ten times the loop's measured turn (2.4e-5 s on the anchor per pass)
const RECORDED_BOUNDARY_FLAG_S = 2.4e-4;
let recordedBoundaryDistanceS = Infinity;
function recordAt(v, decimals) {
  if (!Number.isFinite(v)) return v;
  const q = Math.abs(v) * 10 ** decimals;
  const d = Math.abs((q - Math.floor(q)) - 0.5) / 10 ** decimals;
  if (decimals === RECORDED_DECIMALS.seconds && d < recordedBoundaryDistanceS) recordedBoundaryDistanceS = d;
  return Number(v.toFixed(decimals));
}

const CONFIG = {
  cycles: [
    { name: 'bond',      period_yr: 1465.8666666666666,
      structural: 'historical selection record: 74 × J-S synodic; the former divisor 1830 (gcd 61)',
      fit_stage:  'solo',
      target_amp_s: null /* unconstrained */ },
    { name: 'hallstatt', period_yr: 2429.8333333333335,
      structural: 'historical selection record: the former divisor 1104 (gcd 23)',
      fit_stage:  'with_bond',
      target_amp_s: 80 },
    { name: 'jose5',     period_yr: 897.469387755102,
      structural: '5×Jose 179 yr; historical selection record: the former divisor 2989 (gcd 61)',
      fit_stage:  'with_bond_hallstatt',
      target_amp_s: 50 },
    { name: 'jose4',    period_yr: 715.5337423312883,
      structural: '4×Jose 179 yr = 715.5 yr; historical selection record: the former divisor 3749 (gcd 23). Cross-archive coherent in Steinhilber solar Φ + EPICA CO2 (the retired harmonic scan — the record is docs/102). Also degenerate with Bond/2 at ~733 yr; 4×Jose is the tighter anchor (0.083 % vs 2.5 %).',
      fit_stage:  'with_bond_hallstatt_jose5',
      target_amp_s: 50 },
    { name: 'h253',     period_yr: 1325.3636363636363,
      structural: '1,325.4 yr; historical selection record: the former divisor 253 = 11·23 (gcd 23), the 184th harmonic of the retired perihelion-family divisor. Identified 2026-07-22 by the L-5b §14 post-4-flag residual scan (flat ΔR² = 0.031 peak over divisors 2015–2024, the gcd-compliant flank chosen) — see data/deltaT-h253-fifth-cycle-scan.json (GO verdict: medieval 990-bump window 98 → 17 s, no ancient regression). EPICA CO2 significant (amp 5.9 ppm vs p95 2.9, the retired harmonic scan); Steinhilber marginal (~95 % threshold); cap-only ship keeps the amplitude below the free fit.',
      fit_stage:  'frozen_residual_after_D',
      target_amp_s: 75 },
    // Eddy (999.45 yr) TESTED AND ROLLED BACK 2026-07-12: the 5-cycle joint fit
    // showed Bond amp inflating 375 s → 646 s (collinearity) and L-5b metrics
    // regressed by +12 s RMS. Eddy modestly improved 1200-1300 CE (~-70 s) but
    // regressed ancient BCE (-800 to -300) by ~70-86 s per century, net worse.
    // At the year 990 MWP peak Eddy contributed only 0.79 s (phase near null
    // there). Cross-archive coherence in Steinhilber Φ + EPICA CO2 is real — the
    // 999-yr Eddy solar cycle is empirically present — but it cannot be fit
    // against ΔT residual without hurting the ancient window. See docs/104.
    // Emp862 (862 yr) TESTED AND ROLLED BACK 2026-07-12: the 6-cycle fit was
    // rank-deficient — Bond amp blew up to 9,898 s (from 375 s baseline) with
    // Bond phase shifted -90°, and Emp862's own free-fit reached 29,961 s. Root
    // cause: the beat period between Eddy (999 yr) and Emp862 (862 yr) is
    // ~6,255 yr, unresolvable by the 2.7-kyr Stephenson window. 3-archive
    // evidence for 862 yr remains valid but the cycle cannot be fit against ΔT
    // residual here.
  ],
  // The SHIPPED application window of the stack: the four cycles run at full
  // strength to ±full_halfwidth_yr from J2000 and fade to zero at
  // ±total_halfwidth_yr (@essrt/physics deltat/cycles). Written to the artifact
  // as `shipped_taper`, assembled into DEFAULT_CONSTANTS.deepTime
  // .dtStackTaper*HalfwidthYr by tools/constants/generate.mjs — the stack and
  // its window are ONE artifact. (The fit window below lies deep inside it, so
  // the taper is 1 on every fitted sample and these values do not enter the
  // solve.)
  shipped_taper: {
    full_halfwidth_yr:  300000,
    total_halfwidth_yr: 400000,
  },
  fit_window: {
    year_start: -720,
    year_end:   2017,
    step_yr:    10,
  },
  // THE REFEREE: the Addendum 2020 record (Morrison, Stephenson, Hohenkerk & Zawilski 2021, the same authors' revision
  // of the 2016 analysis with new observations) as the IERS long-term series tabulates it — ΔT AND its standard error by
  // year (scripts/import_addendum2020_deltaT.py). It replaced the 2016 spline weighted by Morrison & Stephenson 2004's
  // σ at plan 69 F2's follow-up: the newer vintage, 2–3× tighter σ (170 s at 700 BC, 15 s over 1000–1600).
  referee_source: 'public/input/morrison-2021-addendum-deltaT.json',
  // the model's own telescopic-era residual class, added to the record's σ in quadrature (the decadal core signal the
  // stack does not carry; doc 111 §1.66) — where the record's σ fall below it, this is the floor
  model_floor_seconds: 10,
  // The record's own precision (plan 69 D, 2026-12-15): the joint fit weights every sample by 1/σ(year)², σ the
  // referee's own standard error (its σ column) with the model's telescopic-era residual class added in quadrature.
  // A uniform fit judged any term with era curvature at the second level by a curve whose long-term shape is a
  // parabola (a constant acceleration); the σ-weighted fit lets the ancient window carry the uncertainty it has
  // (hundreds of seconds) and the telescopic window the precision it has (seconds). The Espenak scoring is unchanged.
  // The ancient-window guard of the USNO sweep, in σ units: a solution is eligible when its
  // reduced χ² over the whole window is at most this (the uniform fit's guard was 40 s of RMS —
  // a number in seconds that could not tell a 400-s collapse of the ancient window from a
  // physical cubic inside the record's own band).
  joint_guard_chi2_reduced: 2.0,

  // Per-sample weighting knob: bias the fit toward the modern era (well-observed).
  // Samples with year ≥ modern_start_year get `modern_weight`; older samples get 1×.
  // Set modern_weight = 1 (default) to disable and use uniform weighting.
  //
  // EMPIRICAL FINDING (2026-07-18): 4× weight on ≥1600 samples slightly improved
  // the 1870-1910 dip (~+17 s error at 1900 vs +28 s uniform) but destroyed the
  // 1650-1800 fit (from +30-40 s off to −40-55 s off). The four-cycle stack
  // simply cannot fit both eras simultaneously — Bond (1466 yr period)
  // dominates monotonically across the fit window, so any weighting just moves
  // the residual from one era to another. Left at 1 (disabled) as the honest
  // default. Non-1 values are for diagnostic exploration only.
  modern_era_weight: {
    modern_start_year: 1600,
    modern_weight: 1,   // DISABLED. See empirical note above.
  },

  // USNO LOD anchor (applied at Stage D only). Enforces `Σ cycleLodCorrection_i(2000)
  // = target_lod_offset_s` via a high-weight extra row in the design matrix.
  //   target_lod_offset_s = usno_target_lod_s − lodKinematic(J2000) − h5Correction(2000)
  //                       [derived at runtime — see computeUsnoTargetOffset() below]
  // Change `usno_target_lod_s` to explore other anchor targets (e.g. IERS ≈ 86400.001,
  // or exactly 86400 to zero out any J2000 kinematic offset). The offset value is
  // recomputed each run against the current kinematic day + the ecliptic term, so
  // upstream shifts (a refit, an mSY change) are handled automatically without
  // needing to hand-edit a derived value.
  usno_anchor: {
    enabled: true,
    // usno_target_lod_s: DEFAULT/FALLBACK only. The main pipeline auto-selects
    // the joint-optimum USNO + deltaTStart pair against the Espenak reference
    // (see findJointOptimum + ESPENAK_REFERENCE). This CONFIG value is used only
    // when --fixed-anchors is passed (auto-optimum skipped) or when
    // DT_CORRECTIONS_DISABLED=1 is not set (unsafe to sweep).
    //
    // The SHIPPED pair is the artifact's — data/deltaT-4flag-fit.json
    // `usno_anchor` and `deltaTStart`, written by the joint sweep and embedded
    // from there (the USNO target and deltaTStart are a PAIR, never moved one
    // without the other). This value is only the sweep's fallback, in the fit's
    // MEASURED-day basis; the physical EO-class value is ~86400.0016, the
    // two-J2000-day-bases spread (doc 99).
    usno_target_lod_s: 86400.0018,
    weight: 1e6,                     // multiplier on the anchor row before least-squares
    apply_at_stage: 'D',             // only the final 4-cycle fit is anchored
  },
};

// ── Fit-window override (cross-validation hook) ────────────────────────────
// DT_FIT_WINDOW="start:end" or "start:end:step" trains the fit on a SUB-WINDOW
// of the Stephenson residual so the held-out remainder can score it. Purely a
// diagnostic hook for doc 105 (the archived stack-flag-audit plan) Stage 2 — when the
// variable is unset nothing is touched and output is byte-identical.
//
// Refuses to combine with --write: a stack fitted on a sub-window must never be
// shipped, since its coefficients are deliberately not fitted to the full record.
//
//   DT_FIT_WINDOW="-720:900" node tools/fit/dt-corrections-fit.js --joint
if (process.env.DT_FIT_WINDOW) {
  const parts = process.env.DT_FIT_WINDOW.split(':').map(s => Number(s.trim()));
  if (parts.length < 2 || parts.length > 3 || !parts.every(Number.isFinite)) {
    console.error(`DT_FIT_WINDOW must be "start:end" or "start:end:step" — got "${process.env.DT_FIT_WINDOW}"`);
    process.exit(1);
  }
  const [start, end, step] = parts;
  if (end <= start) {
    console.error(`DT_FIT_WINDOW end (${end}) must exceed start (${start}).`);
    process.exit(1);
  }
  if (process.argv.includes('--write')) {
    console.error('DT_FIT_WINDOW cannot be combined with --write: a stack');
    console.error('fitted on a sub-window is a cross-validation artifact, not a shippable fit.');
    process.exit(1);
  }
  CONFIG.fit_window.year_start = start;
  CONFIG.fit_window.year_end   = end;
  if (step !== undefined) CONFIG.fit_window.step_yr = step;
  console.log(`  [DT_FIT_WINDOW] training window overridden → ${start}..${end} `
            + `step ${CONFIG.fit_window.step_yr} (diagnostic; --write disabled)\n`);
}

// ── Flag-subset override (configuration sweep hook) ────────────────────────
// DT_FLAGS="bond,hallstatt" runs the joint fit with only those flags in the
// design matrix — Stage 3 of doc 105 (the archived stack-flag-audit plan), answering
// "what is each flag actually buying?". Unset = all four, unchanged.
//
// Refuses --write: the ship path writes resonator coefficients by fixed index
// and assumes all four flags are present, so a reduced fit must never reach it.
const _ALL_FLAGS = [...DT_CYCLE_FLAG_NAMES];
let ACTIVE_FLAGS = _ALL_FLAGS;
if (process.env.DT_FLAGS) {
  const want = process.env.DT_FLAGS.split(',').map(s => s.trim()).filter(Boolean);
  const bad = want.filter(f => !_ALL_FLAGS.includes(f));
  if (bad.length) {
    console.error(`DT_FLAGS: unknown flag(s) ${bad.join(', ')}. Valid: ${_ALL_FLAGS.join(', ')}`);
    process.exit(1);
  }
  // Canonical cascade order preserved regardless of the order given.
  ACTIVE_FLAGS = _ALL_FLAGS.filter(f => want.includes(f));
  if (!ACTIVE_FLAGS.length) {
    console.error('DT_FLAGS: at least one flag required.');
    process.exit(1);
  }
  if (process.argv.includes('--write')) {
    console.error('DT_FLAGS cannot be combined with --write: the ship path');
    console.error('assumes the full four-flag design matrix. Reduced fits are diagnostic.');
    process.exit(1);
  }
  console.log(`  [DT_FLAGS] joint fit restricted to: ${ACTIVE_FLAGS.join(', ')}`
            + ` (diagnostic; --write disabled)\n`);
}

// ── Resonator-component override (diagnostic) ─────────────────────────────
// DT_RESONATOR_COMPONENTS="kick1,kick2" runs the joint fit with only those
// Core-mantle swing columns in the design matrix (kick1 · kick2 · tone; the
// empty string = no swing at all) — "what is each component actually buying?"
// (the lagged GIA channel took most of the drive tone).
// Refuses --write, like DT_FLAGS: the ship path writes all three by index.
const _ALL_RES = ['kick1', 'kick2', 'tone'];
// SHIPPED design: the two impulse kicks only. The drive tone at the
// bond−hallstatt difference frequency was measured to buy nothing once the GIA
// channel became the lagged response (kicks-only 11.89 / 21.04 s vs all three
// 12.04 / 21.34 s, Espenak / full-window; tone-only 23.9 / 43.8) and ships at
// amplitude 0. It remains available as a DIAGNOSTIC column via
// DT_RESONATOR_COMPONENTS="kick1,kick2,tone".
let ACTIVE_RES = ['kick1', 'kick2'];
if (process.env.DT_RESONATOR_COMPONENTS !== undefined) {
  const want = process.env.DT_RESONATOR_COMPONENTS.split(',').map(s => s.trim()).filter(Boolean);
  const bad = want.filter(f => !_ALL_RES.includes(f));
  if (bad.length) {
    console.error(`DT_RESONATOR_COMPONENTS: unknown component(s) ${bad.join(', ')}. Valid: ${_ALL_RES.join(', ')}`);
    process.exit(1);
  }
  ACTIVE_RES = _ALL_RES.filter(f => want.includes(f));
  if (process.argv.includes('--write')) {
    console.error('DT_RESONATOR_COMPONENTS cannot be combined with --write: the ship');
    console.error('path writes all three swing components by index. Reduced fits are diagnostic.');
    process.exit(1);
  }
  console.log(`  [DT_RESONATOR_COMPONENTS] swing columns: ${ACTIVE_RES.join(', ') || 'none'}`
            + ` (diagnostic; --write disabled)\n`);
}

// Runtime constant needed for the cycleLodCorrection weight formula.
// Matches script.js: `const MEAN_TROPICAL_YEAR_J2000_S = meansolaryearlengthinDays * meanlengthofday;`
// Approximation using 86400 s (vs runtime's 86399.99968 s) introduces ~1e-11 relative
// error in the weights — well below the μs-scale anchor residual.
const MEAN_TROPICAL_YEAR_J2000_S = C.meanSolarYearDays * 86400;

// ── Core-mantle swing (Resonator driver) closure hook — Stage 3.2 ──────────
// JOINT world (2026-07-23): the resonator is default-ON (opt-out via
// DT_RESONATOR_DISABLED=1, mirroring the runtime). Its δLOD(2000) joins the
// legacy cascade's USNO pre-adjust sums below like h253's. NOTE: since the
// joint-world flip, --joint is the AUTHORITATIVE fit (it carries the
// resonator inside its design matrix and closure row directly); the legacy
// single-shot cascade below remains as a stage-wise diagnostic only.
const RESONATOR_IN_CLOSURE = process.env.DT_RESONATOR_DISABLED !== '1';
function resonatorLodAtJ2000() {
  if (!RESONATOR_IN_CLOSURE) return 0;
  const p = path.join(ROOT, 'data', 'core-mantle-resonator-stage1.json');
  if (!fs.existsSync(p)) return 0;
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  const res = (j.proposed_shipped_coefficients || {}).resonator;
  return res ? res.lod_raw_at_j2000_s_per_day : 0;
}

// Derive the required `Σ cycleLodCorrection(2000) = target` from the USNO knob.
// Mirrors the runtime formula:
//   predictions.lodReal = o.lodKinematic + h5Correction(2000) + dtCycleLodCorrectionSum(2000)
// Setting lodReal = USNO gives:
//   dtCycleLodCorrectionSum(2000) = USNO − o.lodKinematic − h5Correction(2000)
// which is exactly the anchor target for this fit.
function computeUsnoTargetOffset(usnoTargetLodS) {
  // The kinematic day at J2000 is the model's ω₀ — the SI day
  // (C.meanLengthOfDay = 86,400 s). The runtime's kinematic day of date is the
  // Layer-0 tidal mean LOD, exactly ω₀ at J2000, so the closure target and the
  // runtime composite share ONE basis.
  const sidDays2000 = C.meanSiderealYearDays;
  const lodKinematic = C.meanLengthOfDay;

  // The solar day's ecliptic missing-motion term at 2000 — read from the ONE
  // runtime home (tools/lib deep-time → the shared factory), so the closure
  // target and the runtime composite can never desync (the term rides the nodal
  // period 1,296,000/|s₃|; a private copy here was once caught by the registry's
  // lodRealPhysical basis-consistency gate at exactly the 0.087-ms difference).
  const h5At2000 = DT.h5Correction(2000);

  const targetOffset = usnoTargetLodS - lodKinematic - h5At2000;
  return { targetOffset, lodKinematic, h5At2000, sidDays2000 };
}

// ─── The referee: the Addendum 2020 record as a [year, ΔT, σ] table (CONFIG.referee_source) ───
let _referee = null;
function loadReferee() {
  if (!_referee) {
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, CONFIG.referee_source), 'utf8'));
    _referee = { rows: raw.rows, source: raw.source.citation + ' — ' + raw.source.series };
  }
  return _referee;
}
/** linear interpolation of a [year, …] table's column in year; NaN outside the table */
function tableColumnAt(rows, year, col) {
  if (year < rows[0][0] || year > rows[rows.length - 1][0]) return NaN;
  let lo = 0, hi = rows.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (rows[mid][0] <= year) lo = mid; else hi = mid; }
  const a = rows[lo], b = rows[hi];
  if (b[0] === a[0]) return a[col];
  return a[col] + (b[col] - a[col]) * (year - a[0]) / (b[0] - a[0]);
}

// ─── The record's standard error by epoch: the referee's own σ column, the model's telescopic-era floor in quadrature ───
function loadRecordUncertainty() {
  const t = loadReferee(), floor = CONFIG.model_floor_seconds;
  const sigmaAt = (year) => {
    const y = Math.min(Math.max(year, t.rows[0][0]), t.rows[t.rows.length - 1][0]);
    const s = tableColumnAt(t.rows, y, 2);
    return Math.sqrt(s * s + floor * floor);
  };
  return { sigmaAt, floor, rows: t.rows.map((r) => [r[0], r[2]]), source: t.source };
}

/** the referee's ΔT at a year (NaN outside the record). @param {number} year @param {{rows: number[][]}} ref */
function refereeDeltaT(year, ref) {
  return tableColumnAt(ref.rows, year, 1);
}
// (the 2016 spline's evaluator left this fitter with its referee role; the 2016 segments stay a published curve for the
//  L-5b diagnostics in tools/verify — eclipse-audit, lunar-alignment — never again the fit's referee)

// ─── Framework model ΔT (pure-tidal via DT_CORRECTIONS_DISABLED) — the record's two ages ───
// The record (Stephenson 2016, Espenak) is tabulated on the CIVIL calendar year — proleptic
// Julian before 1582-10-15, Gregorian after — and the fitted cycles ride that axis (the
// runtime evaluates them at the civil year of the UT count). The raw integral is a function of
// the TT instant: its age is Julian years of TT BEFORE J2000 (the chain's unit — Layer 0's
// epochYear is 2000, the raw integral is 0 at J2000), the UT↔TT bridge's `tMaOfJdTT`. The
// civil year y is its Jan 1.0 UT (time/calendar's calendarToJD, the calendar of date), reaching
// TT by the record's own ΔT. The former `(2000 − y)/1e6` for the raw age read the civil year
// as the Julian year (12.5 days in the proleptic Julian era, plan 27 §8 J3); the runtime's
// scene-anchored readers and the bridge, meanwhile, made their ages from the scene epoch 2000.5
// and read the whole stack half a year deep against this fit — the bridge's ΔT at a civil
// instant was the fitted model shifted by 0.5 yr: 9.3 s at −1000, 5.2 s at AD 0, 0.78 s at
// 1500, 0.22 s at J2000 itself (doc 111 §1.53). Both sides now anchor at J2000.
const { calendarToJD } = require(path.join(ROOT, 'packages', 'physics', 'src', 'time', 'calendar.cjs'));
const { J2000_JD, DAYS_PER_JULIAN_YEAR } = require(path.join(ROOT, 'packages', 'physics', 'src', 'constants', 'units.cjs'));
function rawAgeMaOfCivilYear(year, recordDeltaTSeconds) {
  const y0 = Math.floor(year);
  const jdUT = calendarToJD(y0, 1, 1) + (year - y0) * DAYS_PER_JULIAN_YEAR;
  const jdTT = jdUT + (Number.isFinite(recordDeltaTSeconds) ? recordDeltaTSeconds : 0) / 86400;
  return (J2000_JD - jdTT) / DAYS_PER_JULIAN_YEAR / 1e6;
}
function correctionsAgeMaOfCivilYear(year) {
  return (2000 - year) / 1e6;
}
function frameworkModelDeltaT(year, recordDeltaTSeconds = 0) {
  return DT.meanDeltaTSecondsAtAges(rawAgeMaOfCivilYear(year, recordDeltaTSeconds), correctionsAgeMaOfCivilYear(year));
}

// ─── Sample residual R(y) = Stephenson(y) − model(y) on year grid ───
function sampleResidual(segments) {
  const { year_start, year_end, step_yr } = CONFIG.fit_window;
  const years = [], stephenson = [], model = [], residual = [];
  for (let y = year_start; y <= year_end; y += step_yr) {
    const dt_s = refereeDeltaT(y, segments);
    const dt_m = frameworkModelDeltaT(y, dt_s);
    if (!Number.isFinite(dt_s) || !Number.isFinite(dt_m)) continue;
    years.push(y);
    stephenson.push(dt_s);
    model.push(dt_m);
    residual.push(dt_s - dt_m);
  }
  return { years, stephenson, model, residual };
}

// ONE home for the periods (years) by cycle name — every stage, the sweep and
// the joint design read CONFIG through this map (three hard-coded divisor
// tables used to live in the sweep and the joint mode).
const PERIOD_YR = Object.fromEntries(CONFIG.cycles.map((c) => [c.name, c.period_yr]));

// Compute the LOD-anchor row coefficients for a set of cycle periods (years).
// Mirrors runtime `_cycleLodCorrection(2000, cos, sin, ω, raw@J2000)` at year=2000
// with taper=1, taper_prime=0 (well inside the 300-kyr Holocene taper window):
//   cycle_LOD(2000) = 86400 × ω × (sin·cos(ω·2000) − cos·sin(ω·2000)) / T_yr
// where T_yr = MEAN_TROPICAL_YEAR_J2000_S. Returns weights indexed to match the
// harmonic block (cols 3..) in the design matrix — polynomial cols get 0.
function computeAnchorRow(cyclePeriodsYr, targetLodOffsetS) {
  const nCol = 3 + 2 * cyclePeriodsYr.length;
  const row = new Array(nCol).fill(0);   // cols 0..2 (poly detrend) = 0
  for (let k = 0; k < cyclePeriodsYr.length; k++) {
    const omega = 2 * Math.PI / cyclePeriodsYr[k];
    const sinW = -86400 * omega * Math.sin(omega * 2000) / MEAN_TROPICAL_YEAR_J2000_S;
    const cosW = +86400 * omega * Math.cos(omega * 2000) / MEAN_TROPICAL_YEAR_J2000_S;
    row[3 + 2 * k]     = sinW;   // weight on beta_cos_k
    row[3 + 2 * k + 1] = cosW;   // weight on beta_sin_k
  }
  return { coefficients: row, target: targetLodOffsetS };
}

// ─── Least-squares fit: R(y) ≈ Σ_i (cos_i·cos(ω_i·y) + sin_i·sin(ω_i·y))
//                              + polynomial detrend (intercept + linear + quadratic)
// Optional soft equality constraint via `anchor = {coefficients, target, weight}` —
// appended as one extra weighted row to the normal equations (∑ w_i β_i = target × W,
// with row scaled by W ~ 1e6). Weight so large the anchor is effectively hard.
// Optional per-sample `sampleWeights` array (same length as `years`) — each row of
// the design matrix and residual is scaled by sqrt(w_i) for standard WLS. Useful for
// biasing the fit toward the well-observed modern era.
// Returns per-cycle {cos, sin} plus fit statistics.
function fitCycles(years, residual, cyclePeriodsYr, anchor = null, sampleWeights = null) {
  const n = years.length;
  const y0 = years.reduce((a, b) => a + b, 0) / n;
  const t = years.map(y => (y - y0) / 1000); // in kyr for polynomial stability
  const nCol = 3 + 2 * cyclePeriodsYr.length;  // [1, t, t², cos+sin per cycle]

  // Weighted-mean subtraction — matches the weighted-LS objective. Falls back
  // to plain mean when weights are unit.
  const weights = sampleWeights || new Array(n).fill(1);
  const wSum = weights.reduce((a, b) => a + b, 0);
  const bar = residual.reduce((s, r, i) => s + r * weights[i], 0) / wSum;

  // Build design matrix. WLS: scale each row by sqrt(w_i) → normal equations
  // (∑ w_i X_i^T X_i) β = ∑ w_i X_i^T b_i are the correct weighted normal equations.
  const X = [];
  const b = [];
  for (let i = 0; i < n; i++) {
    const sw = Math.sqrt(weights[i]);
    const row = new Array(nCol);
    row[0] = sw * 1;
    row[1] = sw * t[i];
    row[2] = sw * t[i] * t[i];
    for (let k = 0; k < cyclePeriodsYr.length; k++) {
      const omega = 2 * Math.PI / cyclePeriodsYr[k];
      row[3 + 2 * k]     = sw * Math.cos(omega * years[i]);
      row[3 + 2 * k + 1] = sw * Math.sin(omega * years[i]);
    }
    X.push(row);
    b.push(sw * (residual[i] - bar));
  }

  // Append anchor row (soft constraint) — high weight ⇒ near-exact equality.
  if (anchor) {
    const W = anchor.weight;
    const scaledRow = anchor.coefficients.map(v => v * W);
    X.push(scaledRow);
    b.push(anchor.target * W);   // note: no `bar` subtraction — anchor target is absolute
  }

  const nRows = X.length;

  // Solve XᵀXβ = Xᵀb via Cholesky
  const ATA = new Array(nCol);
  const ATb = new Array(nCol).fill(0);
  for (let j = 0; j < nCol; j++) {
    ATA[j] = new Array(nCol).fill(0);
    for (let k = 0; k < nCol; k++) {
      let s = 0;
      for (let i = 0; i < nRows; i++) s += X[i][j] * X[i][k];
      ATA[j][k] = s;
    }
    let s = 0;
    for (let i = 0; i < nRows; i++) s += X[i][j] * b[i];
    ATb[j] = s;
  }
  const beta = solveCholesky(ATA, ATb, nCol);

  // Predictions + R² (statistics computed UNWEIGHTED over the ORIGINAL n data
  // rows, so the reported RMS is directly comparable across weighted / unweighted
  // fits and reflects fit-to-observed-data quality. The anchor row is excluded.
  // Rebuild y_hat from UNWEIGHTED design columns; the WLS X had every row scaled
  // by sqrt(w_i), so we can't use it directly.
  const y_hat = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let s = beta[0] + beta[1] * t[i] + beta[2] * t[i] * t[i];
    for (let k = 0; k < cyclePeriodsYr.length; k++) {
      const omega = 2 * Math.PI / cyclePeriodsYr[k];
      s += beta[3 + 2 * k]     * Math.cos(omega * years[i])
         + beta[3 + 2 * k + 1] * Math.sin(omega * years[i]);
    }
    y_hat[i] = s + bar;
  }
  let ss_res = 0, ss_tot = 0;
  const resBar = residual.reduce((a, b) => a + b, 0) / n;
  for (let i = 0; i < n; i++) {
    ss_res += (residual[i] - y_hat[i]) ** 2;
    ss_tot += (residual[i] - resBar) ** 2;
  }
  const r2 = 1 - ss_res / Math.max(ss_tot, 1e-12);
  const rms_post = Math.sqrt(ss_res / n);
  // Sub-window RMS: modern era (year >= 1600) for diagnostic — where the fit
  // is expected to be tightest under per-sample weighting.
  let ss_modern = 0, n_modern = 0;
  for (let i = 0; i < n; i++) {
    if (years[i] >= 1600) {
      ss_modern += (residual[i] - y_hat[i]) ** 2;
      n_modern++;
    }
  }
  const rms_post_modern = n_modern > 0 ? Math.sqrt(ss_modern / n_modern) : null;

  // Extract per-cycle coefficients
  const cycles = [];
  for (let k = 0; k < cyclePeriodsYr.length; k++) {
    const cos_c = beta[3 + 2 * k];
    const sin_c = beta[3 + 2 * k + 1];
    const amplitude = Math.hypot(cos_c, sin_c);
    const phase_deg = Math.atan2(sin_c, cos_c) * 180 / Math.PI;
    cycles.push({ period_yr: cyclePeriodsYr[k], cos: cos_c, sin: sin_c, amplitude, phase_deg });
  }

  // Anchor achievement (only meaningful if anchor was applied).
  let anchorAchieved = null;
  if (anchor) {
    let lhs = 0;
    for (let j = 0; j < nCol; j++) lhs += anchor.coefficients[j] * beta[j];
    anchorAchieved = { target: anchor.target, achieved: lhs, residual_s: lhs - anchor.target };
  }
  return { r2, rms_post, rms_post_modern, cycles, anchorAchieved };
}

function solveCholesky(A, b, n) {
  const L = new Array(n);
  for (let i = 0; i < n; i++) L[i] = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = 0;
      for (let k = 0; k < j; k++) s += L[i][k] * L[j][k];
      if (i === j) L[i][j] = Math.sqrt(Math.max(A[i][i] - s, 1e-30));
      else         L[i][j] = (A[i][j] - s) / L[j][j];
    }
  }
  const y = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < i; k++) s += L[i][k] * y[k];
    y[i] = (b[i] - s) / L[i][i];
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = 0;
    for (let k = i + 1; k < n; k++) s += L[k][i] * x[k];
    x[i] = (y[i] - s) / L[i][i];
  }
  return x;
}

// ─── Espenak / Meeus reference ΔT values (NASA Canon polynomial evaluations) ───
// Used only by the --sweep-usno joint-optimum sweep to score fit quality against
// observed history. Values are the piecewise-polynomial fit ΔT (TT − UT1) in
// seconds. Source: https://eclipse.gsfc.nasa.gov/SEcat5/deltatpoly.html.
const ESPENAK_REFERENCE = {
  1650: 50,   1700: 8.6,   1750: 13.4,  1780: 15.9,  1790: 17.0,  1800: 13.7,
  1820: 12,   1850: 7.14,  1860: 7.75,  1870: 1.04,  1880: -5.11, 1890: -6.02,
  1900: -2.79, 1910: 10.38, 1920: 21.16, 1950: 29.15, 1980: 50.54,
  2000: 63.83, 2010: 66.06, 2017: 68.97,
};

// ─── Closure-design experiments (2026-07-22) — implementations removed ────
// Two alternative anchor closures were implemented and tested this day:
//   1. distributeAnchorClosure — min-norm over ALL uncapped cycles' coeffs
//      (Espenak RMS 23.57 s: dumps distortion into Jose4, damages modern window)
//   2. anchoredCapRefit — active-set refit with the USNO anchor as an in-fit
//      constraint (Espenak RMS 23.16 s: converges to the SAME ~74 s Bond haircut)
// vs the retained Bond-only min-norm closure (21.66 s). Conclusion: the ~74 s
// Bond amplitude cost is the USNO anchor's SHADOW PRICE — the constrained
// optimum pays it in every formulation — and its deficit is what the
// post-closure phantom check quantifies as the apparent ~1,326-yr line.
// Implementations preserved in git history (commit with this note); evidence:
// data/deltaT-h253-fifth-cycle-scan.json (the derivation script is not
// shipped — pre-joint world, cannot reproduce; the JSON is the record).

// ─── Quiet fit: run all 4 stages + shipping + Bond adjustment for a given
// USNO anchor value. Returns the shipped coefficients + fit metrics WITHOUT
// any console output or JSON writes. Used by the --sweep-usno sweep to explore
// the (usno, deltaTStart) joint-optimum surface without perturbing state.
function runFitQuiet(usnoTargetLodS, years, residual) {
  const bondCycle = CONFIG.cycles.find(c => c.name === 'bond');
  const hallCycle = CONFIG.cycles.find(c => c.name === 'hallstatt');
  const joseCycle = CONFIG.cycles.find(c => c.name === 'jose5');
  const jose4Cycle = CONFIG.cycles.find(c => c.name === 'jose4');

  // Per-sample weights (from CONFIG); disabled ⇒ all 1.
  const mw = CONFIG.modern_era_weight;
  const sampleWeights = years.map(y => y >= mw.modern_start_year ? mw.modern_weight : 1);

  // Cap helper — same as main().
  function ship(cycle, free) {
    const target = cycle.target_amp_s;
    const useAsIs = target === null || free.amplitude <= target;
    const scale = useAsIs ? 1 : target / free.amplitude;
    return {
      period_yr: cycle.period_yr, cos: free.cos * scale, sin: free.sin * scale,
      amplitude: useAsIs ? free.amplitude : target, phase_deg: free.phase_deg,
      constrained: !useAsIs,
    };
  }

  // Cycle LOD contribution at year 2000 with taper=1.
  function cycleLodAtJ2000(c) {
    const omega = 2 * Math.PI / c.period_yr;
    return 86400 * omega * (c.sin * Math.cos(omega * 2000) - c.cos * Math.sin(omega * 2000)) / MEAN_TROPICAL_YEAR_J2000_S;
  }

  // Stage D with USNO anchor
  const stageDPeriodsYr = [bondCycle.period_yr, hallCycle.period_yr, joseCycle.period_yr, jose4Cycle.period_yr];
  const derivation = computeUsnoTargetOffset(usnoTargetLodS);
  const anchorRow = computeAnchorRow(stageDPeriodsYr, derivation.targetOffset);
  const anchorArg = { ...anchorRow, weight: CONFIG.usno_anchor.weight };
  const fitD = fitCycles(years, residual, stageDPeriodsYr, anchorArg, sampleWeights);
  const bondD = fitD.cycles[0], hallD = fitD.cycles[1], joseD = fitD.cycles[2], jose4Free = fitD.cycles[3];

  // Shipping (all four from Stage D) + caps
  const bondForShipRaw = bondD;
  const hallForShip = ship(hallCycle, hallD);
  const joseForShip = ship(joseCycle, joseD);
  const jose4ForShip = ship(jose4Cycle, jose4Free);

  // Stage E (mirrors main): h253 frozen-residual fit after the four Stage-D
  // shipped cycles, then included in the anchor re-close sum.
  const h253Cycle = CONFIG.cycles.find(c => c.name === 'h253');
  const frozenFour = [bondForShipRaw, hallForShip, joseForShip, jose4ForShip];
  const residualE = years.map((y, i) => {
    let s = residual[i];
    for (const c of frozenFour) {
      const om = 2 * Math.PI / c.period_yr;
      s -= c.cos * Math.cos(om * y) + c.sin * Math.sin(om * y);
    }
    return s;
  });
  const fitE = fitCycles(years, residualE, [h253Cycle.period_yr], null, sampleWeights);
  const h253Fit = ship(h253Cycle, fitE.cycles[0]);

  // Bond-only min-norm closure (retained — see main() closure notes), with
  // h253 included in the pre-adjust sum.
  const preSum = cycleLodAtJ2000(bondForShipRaw) + cycleLodAtJ2000(hallForShip)
               + cycleLodAtJ2000(joseForShip) + cycleLodAtJ2000(jose4ForShip)
               + cycleLodAtJ2000(h253Fit)
               + resonatorLodAtJ2000();   // 0 unless DT_RESONATOR_ENABLED=1
  const deltaLod = derivation.targetOffset - preSum;
  const omB = 2 * Math.PI / bondCycle.period_yr;
  const wCos = -86400 * omB * Math.sin(omB * 2000) / MEAN_TROPICAL_YEAR_J2000_S;
  const wSin = +86400 * omB * Math.cos(omB * 2000) / MEAN_TROPICAL_YEAR_J2000_S;
  const denom = wCos * wCos + wSin * wSin;
  const bondForShip = {
    period_yr: bondCycle.period_yr,
    cos: bondForShipRaw.cos + wCos * deltaLod / denom,
    sin: bondForShipRaw.sin + wSin * deltaLod / denom,
  };

  return { bond: bondForShip, hall: hallForShip, jose5: joseForShip,
           jose4: jose4ForShip, h253: h253Fit,
           stage_d_rms: fitD.rms_post, stage_d_rms_modern: fitD.rms_post_modern };
}

// ─── Core joint-optimum solver: for each USNO anchor value in the sweep range,
// runs the quiet fit + computes best deltaTStart + RMS vs Espenak. Returns the
// full result table plus the winning row. Silent (no console output) — the
// caller decides whether to print, apply, or both.
//
// Requires DT_CORRECTIONS_DISABLED=1 so DT.meanDeltaTSecondsAtAge returns pure-
// physics (no cycles) — the "physics baseline" the sweep adds cycles on top of.
function findJointOptimum(years, residual, { sweepMin = 86400.0014, sweepMax = 86400.0030, sweepStep = 0.0001 } = {}) {
  const espenakYears = Object.keys(ESPENAK_REFERENCE).map(Number).sort((a,b) => a-b);
  const physicsByYear = new Map();
  for (const y of espenakYears) {
    physicsByYear.set(y, frameworkModelDeltaT(y, ESPENAK_REFERENCE[y]));
  }

  const sweep = [];
  for (let u = sweepMin; u <= sweepMax + 1e-9; u += sweepStep) sweep.push(Math.round(u * 1e7) / 1e7);

  const rows = [];
  let best = null;
  for (const usno of sweep) {
    const shipped = runFitQuiet(usno, years, residual);
    const div = { bond: PERIOD_YR.bond, hall: PERIOD_YR.hallstatt, jose5: PERIOD_YR.jose5, jose4: PERIOD_YR.jose4, h253: PERIOD_YR.h253 };   // periods, years
    function cyclesAt(year) {
      let s = 0;
      for (const [name, d] of Object.entries(div)) {
        const c = shipped[name];
        const om = 2 * Math.PI / d;
        const raw    = c.cos * Math.cos(om * year) + c.sin * Math.sin(om * year);
        const rawJ2K = c.cos * Math.cos(om * 2000) + c.sin * Math.sin(om * 2000);
        s += raw - rawJ2K;
      }
      return s;
    }
    const modelNoAnchor = espenakYears.map(y => physicsByYear.get(y) + cyclesAt(y));
    const diffs = espenakYears.map((y, i) => ESPENAK_REFERENCE[y] - modelNoAnchor[i]);
    const bestDeltaTStart = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    const residuals = diffs.map(d => d - bestDeltaTStart);
    const rms = Math.sqrt(residuals.reduce((a, r) => a + r * r, 0) / residuals.length);
    const modelJ2000 = bestDeltaTStart + physicsByYear.get(2000) + cyclesAt(2000);
    const bondAmp = Math.hypot(shipped.bond.cos, shipped.bond.sin);
    const row = { usno, bestDeltaTStart, rms, modelJ2000, bondAmp, stageDRms: shipped.stage_d_rms };
    rows.push(row);
    if (!best || rms < best.rms) best = row;
  }
  return { best, rows, espenakYears };
}

// ─── Diagnostic sweep — prints the full table. Does not write or sync. ──────
// ─── 2D EPOCH SWEEP (2026-07-22): Layer-2 LOD trajectory offset δ × USNO ───
// Tests the "one-century epoch offset" hypothesis: the ~730 μs/day linear
// drift in the Stephenson residual (L-5b §15) numerically equals the
// model's observable dLOD/dt (0.764 ms/cy) × ~0.96 century, suggesting
// the LOD anchor (86399.9997 ≈ the ~1870–1900 mean solar day, the SI second's
// calibration epoch) is pinned one century late at J2000. A constant
// trajectory offset δ (s/day) enters the ΔT integral analytically:
// ΔT_δ(y) = ΔT₀(y) − δ·365.2422·(2000−y).
//
// Metrics per (δ, USNO) grid point, after the full quiet 5-stage fit:
//   driftSlope  — linear slope of the final shipped-stack residual (target 0)
//   phantomAmp  — the ~1,326-yr line in the final residual (anchor shadow price)
//   espenakRMS  — modern shape fit (deltaTStart free = trend-offset allowed;
//                 ΔT(2000)_trend reported as a SOFT indicator vs observed
//                 63.8 s — today may legitimately sit above/below trend)
function deltaTWithLodOffset(baseDeltaT, year, deltaLodS) {
  return baseDeltaT - deltaLodS * 365.2422 * (2000 - year);
}

function runSweepEpoch() {
  console.log('═══════════════════════════════════════════════════════════════════════');
  console.log('  2D EPOCH SWEEP — Layer-2 LOD trajectory offset δ × USNO anchor');
  console.log('  Hypothesis: drift ⇔ ~1-century epoch offset of the LOD anchor');
  console.log('═══════════════════════════════════════════════════════════════════════\n');
  if (process.env.DT_CORRECTIONS_DISABLED !== '1') {
    console.log('  ✗ REFUSING: DT_CORRECTIONS_DISABLED=1 not set.');
    return;
  }
  const segments = loadReferee();
  const { year_start, year_end, step_yr } = CONFIG.fit_window;
  const years = [], baseModel = [], steph = [];
  for (let y = year_start; y <= year_end; y += step_yr) {
    const s = refereeDeltaT(y, segments);
    const m = frameworkModelDeltaT(y);
    if (!Number.isFinite(s) || !Number.isFinite(m)) continue;
    years.push(y); steph.push(s); baseModel.push(m);
  }
  const espenakYears = Object.keys(ESPENAK_REFERENCE).map(Number).sort((a, b) => a - b);
  const basePhysEsp = espenakYears.map(y => frameworkModelDeltaT(y, ESPENAK_REFERENCE[y]));

  const DELTAS = [];   // seconds/day
  for (let d = -1500e-6; d <= 1500e-6 + 1e-12; d += 250e-6) DELTAS.push(Math.round(d * 1e6) / 1e6);
  const USNOS = [];
  for (let u = 86400.0016; u <= 86400.0030 + 1e-9; u += 0.0002) USNOS.push(Math.round(u * 1e7) / 1e7);

  function linSlope(ys2, vals) {
    const n2 = ys2.length;
    const mx = ys2.reduce((a, b) => a + b, 0) / n2;
    const my = vals.reduce((a, b) => a + b, 0) / n2;
    let sxy = 0, sxx = 0;
    for (let i = 0; i < n2; i++) { sxy += (ys2[i] - mx) * (vals[i] - my); sxx += (ys2[i] - mx) ** 2; }
    return sxy / sxx;
  }

  console.log('  δ(μs/day)  bestUSNO      drift(s/yr)  phantom(s)  EspRMS(s)  ΔT2000trend(s)  Bond(s)');
  console.log('  ' + '─'.repeat(90));
  const results = [];
  for (const delta of DELTAS) {
    const residual = years.map((y, i) => steph[i] - deltaTWithLodOffset(baseModel[i], y, delta));
    let best = null;
    for (const usno of USNOS) {
      const shipped = runFitQuiet(usno, years, residual);
      const five = [shipped.bond, shipped.hall, shipped.jose5, shipped.jose4, shipped.h253];
      const residFinal = years.map((y, i) => {
        let s = residual[i];
        for (const c of five) {
          const om = 2 * Math.PI / c.period_yr;
          s -= c.cos * Math.cos(om * y) + c.sin * Math.sin(om * y);
        }
        return s;
      });
      const drift = linSlope(years, residFinal);
      const phantom = fitCycles(years, residFinal, [2024], null, null).cycles[0].amplitude;
      // Espenak shape scoring with free deltaTStart (trend offset allowed)
      function cyclesAt(y2) {
        let s = 0;
        for (const c of five) {
          const om = 2 * Math.PI / c.period_yr;
          s += c.cos * Math.cos(om * y2) + c.sin * Math.sin(om * y2)
             - (c.cos * Math.cos(om * 2000) + c.sin * Math.sin(om * 2000));
        }
        return s;
      }
      const modelEsp = espenakYears.map((y2, i) =>
        deltaTWithLodOffset(basePhysEsp[i], y2, delta) + cyclesAt(y2));
      const diffs = espenakYears.map((y2, i) => ESPENAK_REFERENCE[y2] - modelEsp[i]);
      const dts = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const rms = Math.sqrt(diffs.reduce((s2, d2) => s2 + (d2 - dts) ** 2, 0) / diffs.length);
      const row = { delta, usno, drift, phantom, rms, deltaTStart: dts,
                    bondAmp: Math.hypot(shipped.bond.cos, shipped.bond.sin) };
      if (!best || Math.abs(row.drift) < Math.abs(best.drift)) best = row;
      results.push(row);
    }
    console.log(`  ${(delta * 1e6).toFixed(0).padStart(7)}   ${best.usno.toFixed(4)}   ${best.drift.toFixed(4).padStart(10)}   ${best.phantom.toFixed(1).padStart(8)}   ${best.rms.toFixed(2).padStart(8)}   ${best.deltaTStart.toFixed(1).padStart(10)}     ${best.bondAmp.toFixed(0).padStart(5)}`);
  }

  // Global verdict: candidates with |drift| < 0.02 s/yr, ranked by Espenak RMS
  const flat = results.filter(r => Math.abs(r.drift) < 0.02).sort((a, b) => a.rms - b.rms);
  console.log('\n  ── Drift-flat candidates (|slope| < 0.02 s/yr), best 8 by Espenak RMS ──');
  console.log('  δ(μs/day)   USNO        drift(s/yr)  phantom(s)  EspRMS(s)  ΔT2000trend(s)');
  for (const r of flat.slice(0, 8)) {
    console.log(`  ${(r.delta * 1e6).toFixed(0).padStart(7)}   ${r.usno.toFixed(4)}   ${r.drift.toFixed(4).padStart(10)}   ${r.phantom.toFixed(1).padStart(8)}   ${r.rms.toFixed(2).padStart(8)}   ${r.deltaTStart.toFixed(1).padStart(10)}`);
  }
  if (flat.length === 0) console.log('  (none — no grid point flattens the drift)');
  console.log('\n  Reading: hypothesis CONFIRMED if drift-flat candidates cluster near');
  console.log('  δ ≈ ±700–800 μs/day with Espenak RMS ≲ 25 s and |ΔT2000trend − 63.8| ≲ 10 s.');
  console.log('  δ ≈ 0 flat candidates would mean the drift is already stack-absorbable.');
  console.log('  Diagnostic only — nothing written.');
}

function runSweepUsno() {
  console.log('═══════════════════════════════════════════════════════════════════════');
  console.log('  JOINT SWEEP — USNO anchor × best deltaTStart, scored vs Espenak');
  console.log('═══════════════════════════════════════════════════════════════════════\n');

  if (process.env.DT_CORRECTIONS_DISABLED !== '1') {
    console.log('  ✗ REFUSING: DT_CORRECTIONS_DISABLED=1 not set.');
    console.log('    Without it, DT.meanDeltaTSecondsAtAge returns physics + currently-shipped cycles,');
    console.log('    which double-counts when the sweep adds its own trial cycles on top.');
    console.log('    Re-run with:  DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --sweep-usno');
    process.exit(1);
  }

  const segments = loadReferee();
  const { years, residual } = sampleResidual(segments);
  const { best, rows, espenakYears } = findJointOptimum(years, residual);

  console.log('  USNO anchor sweep: [' + rows[0].usno.toFixed(4) + ' … ' + rows[rows.length - 1].usno.toFixed(4) + '] in 0.1 ms steps');
  console.log('  Scoring against Espenak at ' + espenakYears.length + ' years spanning ' + espenakYears[0] + '..' + espenakYears[espenakYears.length - 1] + '\n');
  console.log('  USNO      | Best dTStart | RMS vs Esp  | J2000 model | Bond amp  | Stage-D RMS');
  console.log('  ----------|--------------|-------------|-------------|-----------|-------------');
  for (const r of rows) {
    console.log(
      '  ' + r.usno.toFixed(4) + '  | ' +
      r.bestDeltaTStart.toFixed(3).padStart(12) + ' | ' +
      r.rms.toFixed(3).padStart(11) + ' | ' +
      r.modelJ2000.toFixed(3).padStart(11) + ' | ' +
      r.bondAmp.toFixed(2).padStart(9) + ' | ' +
      r.stageDRms.toFixed(2).padStart(11)
    );
  }

  console.log('\n  ─── OPTIMUM ───');
  console.log('  Best USNO anchor : ' + best.usno.toFixed(4) + ' s');
  console.log('  Best deltaTStart : ' + best.bestDeltaTStart.toFixed(3) + ' s');
  console.log('  Espenak-vs-model RMS : ' + best.rms.toFixed(3) + ' s (across ' + espenakYears.length + ' reference years)');
  console.log('  Model ΔT at J2000 : ' + best.modelJ2000.toFixed(2) + ' s (Espenak: 63.83 s)');
  console.log('  Bond amp (post-adj)  : ' + best.bondAmp.toFixed(2) + ' s');
  console.log('\n  → The main fit (without --fixed-anchors) already selects this pair automatically.');
  console.log('    Sweep is diagnostic only — nothing is written or synced by --sweep-usno.\n');
}

// ─── Main pipeline ───
function main() {
  console.log('═══════════════════════════════════════════════════════════════════════');
  console.log('  3-FLAG ΔT CORRECTION FIT — Bond + Hallstatt + Jose5');
  console.log('═══════════════════════════════════════════════════════════════════════\n');

  if (process.env.DT_CORRECTIONS_DISABLED !== '1') {
    console.log('  ⚠ DT_CORRECTIONS_DISABLED=1 not set — this is a diagnostic dry-run.');
    console.log('    Framework model ΔT INCLUDES currently-shipped corrections; residual');
    console.log('    is a DELTA on top of shipped, not absolute. Add the env var for a');
    console.log('    proper structural refit.\n');
  } else {
    console.log('  ✓ DT_CORRECTIONS_DISABLED=1 — pure-tidal framework model.\n');
  }

  console.log('  Config:');
  for (const c of CONFIG.cycles) {
    console.log(`    ${c.name.padEnd(9)} period=${c.period_yr.toFixed(2)} yr  ` +
                `target_amp=${c.target_amp_s === null ? 'free' : c.target_amp_s + ' s'}  ` +
                `structural: ${c.structural}`);
  }
  console.log('');

  // Sample residual
  const segments = loadReferee();
  const { years, residual } = sampleResidual(segments);
  const rmsResidual = Math.sqrt(residual.reduce((a, r) => a + r * r, 0) / residual.length);
  console.log(`  Residual sampled: n=${residual.length} pts over years ${years[0]}..${years[years.length-1]} AD`);
  console.log(`  Raw residual RMS: ${rmsResidual.toFixed(1)} s`);

  // Per-sample weights: bias toward the modern well-observed era.
  const mw = CONFIG.modern_era_weight;
  const sampleWeights = years.map(y => y >= mw.modern_start_year ? mw.modern_weight : 1);
  const nModern = sampleWeights.filter(w => w > 1).length;
  if (mw.modern_weight !== 1) {
    console.log(`  Modern-era weight: ${mw.modern_weight}× on ${nModern} samples (year ≥ ${mw.modern_start_year}); 1× on ${years.length - nModern} older samples\n`);
  } else {
    console.log(`  Modern-era weight: DISABLED (uniform)\n`);
  }

  // ─── Joint-optimum auto-selection ─────────────────────────────────
  // Default: sweep USNO anchor × best deltaTStart against Espenak reference,
  // pick the (usno, deltaTStart) pair with lowest RMS, use those for the
  // Stage-D fit + JSON output + sync. Override with --fixed-anchors to keep
  // CONFIG.usno_target_lod_s as-is (skip auto-selection).
  let effectiveUsnoTarget = CONFIG.usno_anchor.usno_target_lod_s;
  let effectiveDeltaTStart = null;   // null → not auto-selected; caller uses existing src/script.js value
  let optimumRow = null;
  if (!FIXED_ANCHORS) {
    if (process.env.DT_CORRECTIONS_DISABLED !== '1') {
      console.log('  ⚠ Skipping auto-optimum sweep — DT_CORRECTIONS_DISABLED=1 not set.');
      console.log('    Using CONFIG.usno_target_lod_s = ' + effectiveUsnoTarget + ' and existing src/script.js deltaTStart.\n');
    } else {
      console.log('── Joint optimum sweep (USNO × deltaTStart vs Espenak) ──');
      const { best, rows } = findJointOptimum(years, residual);
      effectiveUsnoTarget = best.usno;
      effectiveDeltaTStart = best.bestDeltaTStart;
      optimumRow = best;
      console.log(`  Swept ${rows.length} USNO values → optimum:`);
      console.log(`    USNO         = ${best.usno.toFixed(4)}   (CONFIG default: ${CONFIG.usno_anchor.usno_target_lod_s})`);
      console.log(`    deltaTStart  = ${best.bestDeltaTStart.toFixed(3)} s   (will sync to src/script.js)`);
      console.log(`    Espenak RMS  = ${best.rms.toFixed(3)} s`);
      console.log(`    Bond amp     = ${best.bondAmp.toFixed(2)} s`);
      console.log(`  (Use --fixed-anchors to skip auto-optimum and force CONFIG values.)\n`);
    }
  } else {
    console.log('  --fixed-anchors: skipping auto-optimum sweep. Using CONFIG.usno_target_lod_s = ' + effectiveUsnoTarget + '.\n');
  }

  // Shipped-cycle helper: cap free-fit amplitude at target_amp_s (scale down + preserve
  // phase) when free > target; otherwise use free-fit as-is. Ensures a constrained
  // "physical prior" only DEFLATES an inflated free-fit, never inflates a modest one.
  function shipCycle(cycle, free) {
    const target = cycle.target_amp_s;
    const useFreeAsIs = target === null || free.amplitude <= target;
    const scale = useFreeAsIs ? 1 : target / free.amplitude;
    return {
      period_yr: cycle.period_yr,
      cos:       free.cos * scale,
      sin:       free.sin * scale,
      amplitude: useFreeAsIs ? free.amplitude : target,
      phase_deg: free.phase_deg,
      constrained: !useFreeAsIs,
    };
  }

  // ─── Stage A: Bond solo ─────────────────────────────────────
  const bondCycle = CONFIG.cycles.find(c => c.name === 'bond');
  const fitA = fitCycles(years, residual, [bondCycle.period_yr], null, sampleWeights);
  const bondSolo = fitA.cycles[0];
  console.log('── Stage A: Bond solo (unconstrained; the primary anchor) ──');
  console.log(`  R² = ${fitA.r2.toFixed(4)}, RMS post = ${fitA.rms_post.toFixed(1)} s (all)  ${fitA.rms_post_modern ? fitA.rms_post_modern.toFixed(1) + ' s (≥1600)' : ''}`);
  console.log(`  Bond  amp = ${bondSolo.amplitude.toFixed(2)} s  phase = ${bondSolo.phase_deg.toFixed(2)}°`);
  console.log(`  Bond  cos = ${bondSolo.cos.toFixed(6)}  sin = ${bondSolo.sin.toFixed(6)}\n`);

  // ─── Stage B: Bond + Hallstatt joint; scale Hallstatt to target ─────
  const hallCycle = CONFIG.cycles.find(c => c.name === 'hallstatt');
  const fitB = fitCycles(years, residual, [bondCycle.period_yr, hallCycle.period_yr], null, sampleWeights);
  const bondB = fitB.cycles[0], hallFree = fitB.cycles[1];
  const hallShipped = shipCycle(hallCycle, hallFree);
  const bondPhaseShiftB = bondB.phase_deg - bondSolo.phase_deg;
  const bondAmpDeltaB   = bondB.amplitude - bondSolo.amplitude;
  console.log('── Stage B: Bond + Hallstatt joint (Hallstatt scaled to target) ──');
  console.log(`  R² = ${fitB.r2.toFixed(4)}, RMS post = ${fitB.rms_post.toFixed(1)} s (all)  ${fitB.rms_post_modern ? fitB.rms_post_modern.toFixed(1) + ' s (≥1600)' : ''}`);
  console.log(`  Bond      amp = ${bondB.amplitude.toFixed(2)} s (Δ vs solo = ${bondAmpDeltaB.toFixed(2)})  phase = ${bondB.phase_deg.toFixed(2)}° (Δ = ${bondPhaseShiftB >= 0 ? '+' : ''}${bondPhaseShiftB.toFixed(2)}°)`);
  console.log(`  Hallstatt free amp = ${hallFree.amplitude.toFixed(2)} s  phase = ${hallFree.phase_deg.toFixed(2)}°`);
  console.log(`  Hallstatt ${hallShipped.constrained ? 'CAPPED at ' + hallCycle.target_amp_s : 'kept at free-fit ' + hallShipped.amplitude.toFixed(2)} s: cos = ${hallShipped.cos.toFixed(6)}  sin = ${hallShipped.sin.toFixed(6)}\n`);

  // ─── Stage C: Bond + Hallstatt + Jose5 joint; scale Jose5 to target ─────
  const joseCycle = CONFIG.cycles.find(c => c.name === 'jose5');
  const fitC = fitCycles(years, residual, [bondCycle.period_yr, hallCycle.period_yr, joseCycle.period_yr], null, sampleWeights);
  const bondC = fitC.cycles[0], hallC = fitC.cycles[1], joseFree = fitC.cycles[2];
  const joseShipped = shipCycle(joseCycle, joseFree);
  const bondPhaseShiftC = bondC.phase_deg - bondSolo.phase_deg;
  console.log('── Stage C: Bond + Hallstatt + Jose5 joint (Jose5 scaled to target) ──');
  console.log(`  R² = ${fitC.r2.toFixed(4)}, RMS post = ${fitC.rms_post.toFixed(1)} s (all)  ${fitC.rms_post_modern ? fitC.rms_post_modern.toFixed(1) + ' s (≥1600)' : ''}`);
  console.log(`  Bond amp = ${bondC.amplitude.toFixed(2)} s (Δ vs solo = ${(bondC.amplitude - bondSolo.amplitude).toFixed(2)})  phase Δ vs solo = ${bondPhaseShiftC.toFixed(2)}°`);
  console.log(`  Hallstatt free amp = ${hallC.amplitude.toFixed(2)} s (Δ vs pair = ${(hallC.amplitude - hallFree.amplitude).toFixed(2)})`);
  console.log(`  Jose5 free amp = ${joseFree.amplitude.toFixed(2)} s  phase = ${joseFree.phase_deg.toFixed(2)}°`);
  console.log(`  Jose5 ${joseShipped.constrained ? 'CAPPED at ' + joseCycle.target_amp_s : 'kept at free-fit ' + joseShipped.amplitude.toFixed(2)} s: cos = ${joseShipped.cos.toFixed(6)}  sin = ${joseShipped.sin.toFixed(6)}\n`);

  // ─── Stage D: Bond + Hallstatt + Jose5 + Jose4 joint (with USNO LOD anchor) ─────
  const jose4Cycle = CONFIG.cycles.find(c => c.name === 'jose4');
  const stageDPeriodsYr = [bondCycle.period_yr, hallCycle.period_yr, joseCycle.period_yr, jose4Cycle.period_yr];
  // Apply USNO LOD anchor at Stage D only (if enabled). Forces
  // Σ cycleLodCorrection_i(2000) = usnoTargetOffset (derived from usno_target_lod_s).
  let anchorArg = null;
  let usnoDerivation = null;
  if (CONFIG.usno_anchor.enabled && CONFIG.usno_anchor.apply_at_stage === 'D') {
    usnoDerivation = computeUsnoTargetOffset(effectiveUsnoTarget);
    const anchorRow = computeAnchorRow(stageDPeriodsYr, usnoDerivation.targetOffset);
    anchorArg = { ...anchorRow, weight: CONFIG.usno_anchor.weight };
    console.log('── USNO LOD anchor active for Stage D ──');
    console.log(`  USNO target (${FIXED_ANCHORS ? 'CONFIG override' : 'auto-optimum'}): lodReal(2000) = ${effectiveUsnoTarget} s`);
    console.log(`  o.lodKinematic(2000)  = ${usnoDerivation.lodKinematic.toFixed(9)} s   (IAU_sid_sec / fitted sid_days@2000 = ${usnoDerivation.sidDays2000})`);
    console.log(`  h5Correction(2000)    = ${(usnoDerivation.h5At2000 * 1000).toFixed(6)} ms   (LOD_mean / (T_s₃·mSY), the runtime's own value)`);
    console.log(`  → derived target: Σ cycleLodCorrection(2000) = ${(usnoDerivation.targetOffset * 1000).toFixed(4)} ms`);
    console.log(`  Soft-constraint weight: ${CONFIG.usno_anchor.weight.toExponential(0)}\n`);
  }
  const fitD = fitCycles(years, residual, stageDPeriodsYr, anchorArg, sampleWeights);
  const bondD = fitD.cycles[0], hallD = fitD.cycles[1], joseD = fitD.cycles[2], jose4Free = fitD.cycles[3];
  const jose4Shipped = shipCycle(jose4Cycle, jose4Free);
  const bondPhaseShiftD = bondD.phase_deg - bondSolo.phase_deg;
  console.log('── Stage D: Bond + Hallstatt + Jose5 + Jose4 joint (Jose4 scaled to target) ──');
  console.log(`  R² = ${fitD.r2.toFixed(4)}, RMS post = ${fitD.rms_post.toFixed(1)} s (all)  ${fitD.rms_post_modern ? fitD.rms_post_modern.toFixed(1) + ' s (≥1600)' : ''}`);
  console.log(`  Bond amp = ${bondD.amplitude.toFixed(2)} s (Δ vs solo = ${(bondD.amplitude - bondSolo.amplitude).toFixed(2)})  phase Δ vs solo = ${bondPhaseShiftD.toFixed(2)}°`);
  console.log(`  Hallstatt free amp = ${hallD.amplitude.toFixed(2)} s`);
  console.log(`  Jose5    free amp = ${joseD.amplitude.toFixed(2)} s`);
  console.log(`  Jose4   free amp = ${jose4Free.amplitude.toFixed(2)} s  phase = ${jose4Free.phase_deg.toFixed(2)}°`);
  console.log(`  Jose4 ${jose4Shipped.constrained ? 'CAPPED at ' + jose4Cycle.target_amp_s : 'kept at free-fit ' + jose4Shipped.amplitude.toFixed(2)} s: cos = ${jose4Shipped.cos.toFixed(6)}  sin = ${jose4Shipped.sin.toFixed(6)}`);
  if (fitD.anchorAchieved) {
    const a = fitD.anchorAchieved;
    console.log(`  USNO anchor: target=${(a.target*1000).toFixed(4)} ms  achieved=${(a.achieved*1000).toFixed(4)} ms  residual=${(a.residual_s*1e6).toFixed(3)} μs`);
  }
  console.log('');

  // ─── Collinearity warnings ─────────────────────────────────
  console.log('── Collinearity check ──');
  const warnings = [];
  if (Math.abs(bondPhaseShiftB) > 25) warnings.push(`Bond phase shifted ${bondPhaseShiftB.toFixed(1)}° when Hallstatt added (>25° threshold)`);
  if (Math.abs(bondPhaseShiftC) > 25) warnings.push(`Bond phase shifted ${bondPhaseShiftC.toFixed(1)}° when Jose5 added (>25° threshold)`);
  if (Math.abs(bondPhaseShiftD) > 25) warnings.push(`Bond phase shifted ${bondPhaseShiftD.toFixed(1)}° when Jose4 added (>25° threshold)`);
  if (hallFree.amplitude > 400)      warnings.push(`Hallstatt free-fit amp ${hallFree.amplitude.toFixed(0)} s exceeds 400 s guardrail`);
  if (joseFree.amplitude > 200)      warnings.push(`Jose5 free-fit amp ${joseFree.amplitude.toFixed(0)} s exceeds 200 s guardrail`);
  if (jose4Free.amplitude > 200)      warnings.push(`Jose4 free-fit amp ${jose4Free.amplitude.toFixed(0)} s exceeds 200 s guardrail (Bond/2 degeneracy may inflate)`);
  // (h253 guardrail is checked inside Stage E below — it runs after this block.)
  if (warnings.length === 0) {
    console.log('  ✓ No collinearity concerns detected.');
  } else {
    for (const w of warnings) console.log('  ⚠', w);
  }
  console.log('');

  // ─── Compute raw@J2000 anchor values ───
  function rawAtJ2000(c) {
    const omega = 2 * Math.PI / c.period_yr;
    return c.cos * Math.cos(omega * 2000) + c.sin * Math.sin(omega * 2000);
  }

  // ─── Ship-selection strategy ───────────────────────────────────
  // If the USNO anchor is active (Stage D), ALL FOUR cycles ship from Stage D so
  // the anchor's effect on the coefficients is preserved. Bond loses the
  // "solo-phase" advantage but gains USNO alignment (design shift 2026-07-18).
  // Amplitude caps for Hallstatt/Jose5/Jose4 are still applied from Stage D
  // free-fit values (scale down if free > target, preserve phase).
  //
  // BUT: capping Hallstatt/Jose5/Jose4 (which the fit relied on to hit the
  // anchor) drifts ΣcycleLOD(2000) away from the target. So after caps we
  // apply a minimum-norm shift to Bond's (cos, sin) to recover the anchor
  // exactly — 2 unknowns, 1 constraint, minimum-norm solution:
  //   delta_cos = w_cos × Δ / (w_cos² + w_sin²)
  //   delta_sin = w_sin × Δ / (w_cos² + w_sin²)
  // Bond ends up close to Stage D's anchored value but adjusted to close the
  // cap-induced drift. This is small (~0.6 ms LOD / ~5 s in Bond amplitude).
  //
  // Without the anchor (usno_anchor.enabled = false), reverts to the original
  // cascade shipping: Bond=solo, Hallstatt=Stage B, Jose5=Stage C, Jose4=Stage D.
  const anchorActive = CONFIG.usno_anchor.enabled && fitD.anchorAchieved !== null;
  const bondForShipRaw = anchorActive ? bondD : bondSolo;
  const hallForShip = anchorActive ? shipCycle(hallCycle, hallD) : hallShipped;
  const joseForShip = anchorActive ? shipCycle(joseCycle, joseD) : joseShipped;
  const jose4ForShip = jose4Shipped;   // always from Stage D (unchanged)

  // ─── Stage E: h253 frozen-residual fit (2026-07-22) ────────────────────
  // The four Stage-D cycles are FROZEN (post-cap shipped values) and their
  // contribution subtracted from the residual; h253 fits alone on what's
  // left. This is structurally immune to the Bond-collinearity blowup that
  // rolled back Eddy-999 (1,326 yr vs Bond 1,466 yr beat ≈ 14 kyr — a joint
  // fit would be near-degenerate over the 2.7-kyr window; the frozen fit
  // sidesteps it). GO evidence: data/deltaT-h253-fifth-cycle-scan.json.
  const h253Cycle = CONFIG.cycles.find(c => c.name === 'h253');
  const frozenFour = [bondForShipRaw, hallForShip, joseForShip, jose4ForShip];
  const residualE = years.map((y, i) => {
    let s = residual[i];
    for (const c of frozenFour) {
      const om = 2 * Math.PI / c.period_yr;
      s -= c.cos * Math.cos(om * y) + c.sin * Math.sin(om * y);
    }
    return s;
  });
  const fitE = fitCycles(years, residualE, [h253Cycle.period_yr], null, sampleWeights);
  const h253Free = fitE.cycles[0];
  const h253ForShip = shipCycle(h253Cycle, h253Free);
  console.log('── Stage E: h253 (frozen-residual fit after the four Stage-D cycles) ──');
  console.log(`  R² = ${fitE.r2.toFixed(4)}, RMS post = ${fitE.rms_post.toFixed(1)} s (all)  ${fitE.rms_post_modern ? fitE.rms_post_modern.toFixed(1) + ' s (≥1600)' : ''}`);
  console.log(`  h253 free amp = ${h253Free.amplitude.toFixed(2)} s  phase = ${h253Free.phase_deg.toFixed(2)}°`);
  console.log(`  h253 ${h253ForShip.constrained ? 'CAPPED at ' + h253Cycle.target_amp_s : 'kept at free-fit ' + h253ForShip.amplitude.toFixed(2)} s: cos = ${h253ForShip.cos.toFixed(6)}  sin = ${h253ForShip.sin.toFixed(6)}`);
  if (h253Free.amplitude > 200) {
    warnings.push(`h253 free-fit amp ${h253Free.amplitude.toFixed(0)} s exceeds 200 s guardrail`);
    console.log(`  ⚠ h253 free-fit amp ${h253Free.amplitude.toFixed(0)} s exceeds 200 s guardrail`);
  }
  console.log('');

  // cycleLOD-at-J2000 helper (identity with runtime _cycleLodCorrection at
  // year=2000 with taper=1, taper_prime=0).
  function cycleLodAtJ2000(c) {
    const omega = 2 * Math.PI / c.period_yr;
    return 86400 * omega * (c.sin * Math.cos(omega * 2000) - c.cos * Math.sin(omega * 2000)) / MEAN_TROPICAL_YEAR_J2000_S;
  }

  // Post-cap anchor closure. h253's J2000 LOD contribution is included in
  // the pre-adjust sum so the full stack closes onto the USNO anchor exactly.
  //
  // CORE-MANTLE SWING (Resonator driver) — closure INTEGRATED (Stage 3.2):
  // when DT_RESONATOR_ENABLED=1 the episode's δLOD(2000) = +0.0988 ms/day
  // (from data/core-mantle-resonator-stage1.json) joins the pre-adjust sums
  // via resonatorLodAtJ2000(), so a resonator-aware fit closes the composite
  // Layer-3 LOD onto the USNO anchor exactly (the h253 lesson). Default runs
  // (env unset) are bit-identical to the pre-resonator closure. Note the
  // coupling loop: a resonator-aware closure shifts Bond, which shifts the
  // residual the resonator was fitted on — quantified in Stage 3.3; one
  // refit iteration converges (the shift is ~10% of the closure budget).
  let bondForShip = bondForShipRaw;
  let bondAdjustment = null;
  const anchorTarget = usnoDerivation ? usnoDerivation.targetOffset : null;
  if (anchorActive) {
    // Bond-only min-norm closure — RETAINED after the 2026-07-22 closure-design
    // experiments. Alternatives tested the same day and rejected on Espenak
    // scoring: distributed min-norm over uncapped cycles (23.57 s — dumps the
    // distortion into Jose4 and damages the modern window) and an anchored
    // cap-refit with the in-fit USNO constraint (23.16 s — converges to the
    // SAME ~74 s Bond haircut). Bond-only scores 21.66 s. Conclusion: the
    // ~74 s Bond amplitude cost is the SHADOW PRICE of the USNO anchor itself
    // (the constrained optimum pays it in every formulation), and its deficit
    // is what the post-closure phantom check below quantifies as the apparent
    // ~1,326-yr residual line. See data/deltaT-h253-fifth-cycle-scan.json;
    // rejected closure implementations preserved in git history (see the
    // closure-design experiment note above the quiet-fit section).
    const preAdjSum = cycleLodAtJ2000(bondForShipRaw)
                    + cycleLodAtJ2000(hallForShip)
                    + cycleLodAtJ2000(joseForShip)
                    + cycleLodAtJ2000(jose4ForShip)
                    + cycleLodAtJ2000(h253ForShip)
                    + resonatorLodAtJ2000();   // 0 unless DT_RESONATOR_ENABLED=1
    const deltaLod = anchorTarget - preAdjSum;

    const omB = 2 * Math.PI / bondCycle.period_yr;
    const wCos = -86400 * omB * Math.sin(omB * 2000) / MEAN_TROPICAL_YEAR_J2000_S;
    const wSin = +86400 * omB * Math.cos(omB * 2000) / MEAN_TROPICAL_YEAR_J2000_S;
    const denom = wCos * wCos + wSin * wSin;
    const dCos = wCos * deltaLod / denom;
    const dSin = wSin * deltaLod / denom;
    const cosAdj = bondForShipRaw.cos + dCos;
    const sinAdj = bondForShipRaw.sin + dSin;
    bondForShip = {
      period_yr: bondForShipRaw.period_yr,
      cos: cosAdj,
      sin: sinAdj,
      amplitude: Math.hypot(cosAdj, sinAdj),
      phase_deg: Math.atan2(sinAdj, cosAdj) * 180 / Math.PI,
    };
    bondAdjustment = {
      closure_mode: 'bond-only min-norm (retained; see 2026-07-22 closure-design experiment notes above)',
      pre_adj_sum_lod_s: preAdjSum,
      delta_lod_s: deltaLod,
      cos_shift_s: dCos,
      sin_shift_s: dSin,
      amp_shift_s: bondForShip.amplitude - bondForShipRaw.amplitude,
      phase_shift_deg: bondForShip.phase_deg - bondForShipRaw.phase_deg,
    };
  }

  // ─── Post-closure phantom check ────────────────────────────────────────
  // Re-fit the ~1,326-yr line against the FINAL shipped-stack residual. Under
  // the old Bond-only closure this phantom measured ~73–85 s (the Bond
  // haircut leaking into the ~1,326-yr band); target after the distributed
  // closure is ≲ the Stage-E irreducible level (~12 s).
  {
    const finalFive = [bondForShip, hallForShip, joseForShip, jose4ForShip, h253ForShip];
    const residualFinal = years.map((y, i) => {
      let s = residual[i];
      for (const c of finalFive) {
        const om = 2 * Math.PI / c.period_yr;
        s -= c.cos * Math.cos(om * y) + c.sin * Math.sin(om * y);
      }
      return s;
    });
    const fitPhantom = fitCycles(years, residualFinal, [2024], null, sampleWeights);
    const ph = fitPhantom.cycles[0];
    const polyOnly = fitCycles(years, residualFinal, [], null, sampleWeights);
    console.log('── Post-closure phantom check (the retired phantom line vs final shipped residual) ──');
    console.log(`  phantom amp = ${ph.amplitude.toFixed(2)} s  (Bond-only closure historically ~73–85 s; target ≲ 12 s)`);
    console.log(`  final shipped-stack residual RMS (poly-detrended) = ${polyOnly.rms_post.toFixed(1)} s (all)  ${polyOnly.rms_post_modern ? polyOnly.rms_post_modern.toFixed(1) + ' s (≥1600)' : ''}`);
    console.log('');
  }

  const bondJ2000 = rawAtJ2000(bondForShip);
  const hallJ2000 = rawAtJ2000(hallForShip);
  const joseJ2000 = rawAtJ2000(joseForShip);
  const jose4J2000 = rawAtJ2000(jose4ForShip);
  const h253J2000 = rawAtJ2000(h253ForShip);

  const sumLodAtJ2000 =
      cycleLodAtJ2000(bondForShip)
    + cycleLodAtJ2000(hallForShip)
    + cycleLodAtJ2000(joseForShip)
    + cycleLodAtJ2000(jose4ForShip)
    + cycleLodAtJ2000(h253ForShip);

  // ─── Print shipped coefficients ───
  console.log('── Shipped coefficients ' +
    (anchorActive ? '(all 4 from anchored Stage D; caps applied post-fit)'
                  : '(bond=solo phase; others=cap-only)') + ' ──');
  console.log(`  BOND      cos = ${bondForShip.cos}`);
  console.log(`  BOND      sin = ${bondForShip.sin}`);
  console.log(`  BOND      raw@J2000 = ${bondJ2000.toFixed(6)}`);
  console.log(`  HALLSTATT cos = ${hallForShip.cos}`);
  console.log(`  HALLSTATT sin = ${hallForShip.sin}`);
  console.log(`  HALLSTATT raw@J2000 = ${hallJ2000.toFixed(6)}`);
  console.log(`  JOSE5     cos = ${joseForShip.cos}`);
  console.log(`  JOSE5     sin = ${joseForShip.sin}`);
  console.log(`  JOSE5     raw@J2000 = ${joseJ2000.toFixed(6)}`);
  console.log(`  JOSE4    cos = ${jose4ForShip.cos}`);
  console.log(`  JOSE4    sin = ${jose4ForShip.sin}`);
  console.log(`  JOSE4    raw@J2000 = ${jose4J2000.toFixed(6)}`);
  console.log(`  H253     cos = ${h253ForShip.cos}`);
  console.log(`  H253     sin = ${h253ForShip.sin}`);
  console.log(`  H253     raw@J2000 = ${h253J2000.toFixed(6)}`);
  if (anchorActive) {
    const driftMs = (sumLodAtJ2000 - anchorTarget) * 1000;
    console.log(`  ── USNO LOD anchor achievement (post-cap + Bond adjustment) ──`);
    if (bondAdjustment) {
      console.log(`  pre-Bond-adjust Σ cycleLOD(2000) = ${(bondAdjustment.pre_adj_sum_lod_s * 1000).toFixed(4)} ms`);
      console.log(`  Bond shift to close anchor: Δcos=${bondAdjustment.cos_shift_s.toFixed(3)}s  Δsin=${bondAdjustment.sin_shift_s.toFixed(3)}s`);
      console.log(`    → Bond amp shift ${bondAdjustment.amp_shift_s >= 0 ? '+' : ''}${bondAdjustment.amp_shift_s.toFixed(2)}s  phase shift ${bondAdjustment.phase_shift_deg >= 0 ? '+' : ''}${bondAdjustment.phase_shift_deg.toFixed(3)}°`);
    }
    console.log(`  target       Σ cycleLOD(2000) = ${(anchorTarget * 1000).toFixed(4)} ms`);
    console.log(`  shipped      Σ cycleLOD(2000) = ${(sumLodAtJ2000 * 1000).toFixed(4)} ms`);
    console.log(`  drift from anchor            = ${driftMs.toFixed(6)} ms  ${Math.abs(driftMs) < 0.001 ? '✓ (< 1 μs)' : Math.abs(driftMs) < 0.010 ? '✓ (< 10 μs)' : '⚠'}`);
  }
  console.log('');

  // ─── Write JSON artifact ───
  const output = {
    _meta: {
      description: META_DESCRIPTION,
      generator: 'tools/fit/dt-corrections-fit.js',
      dt_corrections_disabled: process.env.DT_CORRECTIONS_DISABLED === '1',
    },
    config: CONFIG,
    // the stack's application window — read by generate.mjs into the deepTime block
    shipped_taper: CONFIG.shipped_taper,
    fit_metrics: {
      _WARNING_NOT_THE_SHIPPED_FIT:
        'These stage_* metrics come from the LEGACY single-shot cascade, which is a '
        + 'stage-wise diagnostic only. They are NOT the shipped fit and must NOT be used '
        + 'to judge whether a flag earns its place: --joint is the authoritative fit and '
        + 're-optimises the USNO/deltaTStart anchors together with the coefficients, which '
        + 'reverses the ranking. Worked example: these metrics show stage_d (adding Jose4) '
        + 'RAISING rms_post 19.75 -> 21.21 s, while under --joint Jose4 is the single '
        + 'largest contributor (Espenak RMS 34.89 -> 12.60 s). To compare configurations '
        + 'use DT_FLAGS with --joint. See docs/105-dt-stack-flag-audit.md.',
      stage_a_bond_solo:                     { r2: fitA.r2, rms_post: fitA.rms_post, rms_post_modern: fitA.rms_post_modern },
      stage_b_bond_hallstatt_joint:          { r2: fitB.r2, rms_post: fitB.rms_post, rms_post_modern: fitB.rms_post_modern, bond_phase_shift_deg: bondPhaseShiftB, hallstatt_free_amp_s: hallFree.amplitude },
      stage_c_bond_hallstatt_jose5:          { r2: fitC.r2, rms_post: fitC.rms_post, rms_post_modern: fitC.rms_post_modern, bond_phase_shift_deg: bondPhaseShiftC, jose5_free_amp_s: joseFree.amplitude },
      stage_d_bond_hallstatt_jose5_jose4:   { r2: fitD.r2, rms_post: fitD.rms_post, rms_post_modern: fitD.rms_post_modern, bond_phase_shift_deg: bondPhaseShiftD, jose4_free_amp_s: jose4Free.amplitude },
      stage_e_h253_frozen_residual:          { r2: fitE.r2, rms_post: fitE.rms_post, rms_post_modern: fitE.rms_post_modern, h253_free_amp_s: h253Free.amplitude, h253_free_phase_deg: h253Free.phase_deg },
    },
    collinearity_warnings: warnings,
    optimum: (effectiveDeltaTStart !== null) ? {
      // Joint-optimum values selected by findJointOptimum() against the
      // ESPENAK_REFERENCE year list. deltaTStart ships HERE (the fit's own
      // artifact, embedded as FIT.DT_ANCHOR.deltaTStartSeconds);
      // usno_target_lod_s stays inside the fit config (JSON).
      usno_target_lod_s: effectiveUsnoTarget,
      deltaTStart:       effectiveDeltaTStart,
      espenak_rms_s:     optimumRow ? optimumRow.rms : null,
      selected_by:       'auto (--sweep default; disable with --fixed-anchors)',
    } : {
      usno_target_lod_s: effectiveUsnoTarget,
      deltaTStart:       null,   // not auto-selected; keep whatever is in src/script.js
      selected_by:       FIXED_ANCHORS ? 'manual (--fixed-anchors)' : 'CONFIG default (auto-optimum skipped: DT_CORRECTIONS_DISABLED not set)',
    },
    usno_anchor: anchorActive ? {
      enabled: true,
      usno_target_lod_s: effectiveUsnoTarget,
      derived_target_offset_s: anchorTarget,
      derivation: {
        lod_kinematic_at_j2000_s: usnoDerivation.lodKinematic,
        fitted_sidereal_days_at_2000: usnoDerivation.sidDays2000,
        h5_correction_s: usnoDerivation.h5At2000,
      },
      shipped_sum_lod_at_j2000_s: sumLodAtJ2000,
      drift_from_target_s: sumLodAtJ2000 - anchorTarget,
      fit_stage: 'D',
      soft_constraint_weight: CONFIG.usno_anchor.weight,
      fit_residual_s: fitD.anchorAchieved ? fitD.anchorAchieved.residual_s : null,
      post_cap_bond_adjustment: bondAdjustment,
    } : { enabled: false },
    shipped_coefficients: {
      bond: {
        period_yr: bondCycle.period_yr,
        cos_coeff_s: bondForShip.cos,
        sin_coeff_s: bondForShip.sin,
        raw_at_j2000_s: bondJ2000,
        amplitude_s: bondForShip.amplitude,
        phase_deg: bondForShip.phase_deg,
        source: anchorActive ? 'Stage D anchored fit (USNO LOD constraint active)' : 'Stage A solo fit',
      },
      hallstatt: {
        period_yr: hallCycle.period_yr,
        cos_coeff_s: hallForShip.cos,
        sin_coeff_s: hallForShip.sin,
        raw_at_j2000_s: hallJ2000,
        amplitude_s: hallForShip.amplitude,
        phase_deg: hallForShip.phase_deg,
        target_amp_source: hallForShip.constrained
          ? `CAPPED from ${anchorActive ? 'anchored quad' : 'pair'}-fit free amp ${(anchorActive ? hallD.amplitude : hallFree.amplitude).toFixed(2)} s → ${hallCycle.target_amp_s} s prior`
          : `unconstrained: ${anchorActive ? 'anchored quad' : 'pair'}-fit free amp ${(anchorActive ? hallD.amplitude : hallFree.amplitude).toFixed(2)} s (below ${hallCycle.target_amp_s} s prior — no cap applied)`,
      },
      jose5: {
        period_yr: joseCycle.period_yr,
        cos_coeff_s: joseForShip.cos,
        sin_coeff_s: joseForShip.sin,
        raw_at_j2000_s: joseJ2000,
        amplitude_s: joseForShip.amplitude,
        phase_deg: joseForShip.phase_deg,
        target_amp_source: joseForShip.constrained
          ? `CAPPED from ${anchorActive ? 'anchored quad' : 'triple'}-fit free amp ${(anchorActive ? joseD.amplitude : joseFree.amplitude).toFixed(2)} s → ${joseCycle.target_amp_s} s prior`
          : `unconstrained: ${anchorActive ? 'anchored quad' : 'triple'}-fit free amp ${(anchorActive ? joseD.amplitude : joseFree.amplitude).toFixed(2)} s (below ${joseCycle.target_amp_s} s prior — no cap applied)`,
      },
      jose4: {
        period_yr: jose4Cycle.period_yr,
        cos_coeff_s: jose4ForShip.cos,
        sin_coeff_s: jose4ForShip.sin,
        raw_at_j2000_s: jose4J2000,
        amplitude_s: jose4ForShip.amplitude,
        phase_deg: jose4ForShip.phase_deg,
        target_amp_source: jose4ForShip.constrained
          ? `CAPPED from quad-fit free amp ${jose4Free.amplitude.toFixed(2)} s → ${jose4Cycle.target_amp_s} s prior`
          : `unconstrained: quad-fit free amp ${jose4Free.amplitude.toFixed(2)} s (below ${jose4Cycle.target_amp_s} s prior — no cap applied)`,
      },
      h253: {
        period_yr: h253Cycle.period_yr,
        cos_coeff_s: h253ForShip.cos,
        sin_coeff_s: h253ForShip.sin,
        raw_at_j2000_s: h253J2000,
        amplitude_s: h253ForShip.amplitude,
        phase_deg: h253ForShip.phase_deg,
        target_amp_source: h253ForShip.constrained
          ? `CAPPED from Stage-E frozen-residual free amp ${h253Free.amplitude.toFixed(2)} s → ${h253Cycle.target_amp_s} s prior`
          : `unconstrained: Stage-E frozen-residual free amp ${h253Free.amplitude.toFixed(2)} s (below ${h253Cycle.target_amp_s} s prior — no cap applied)`,
        source: 'Stage E frozen-residual fit (four Stage-D cycles subtracted; immune to Bond collinearity)',
      },
    },
  };

  if (WRITE) {
    const outPath = path.join(ROOT, 'data', 'deltaT-4flag-fit.json');
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n');
    console.log(`  ✓ Written to ${outPath}`);
    // deltaTStart is the fit's OUTPUT and lives HERE (optimum.deltaTStart),
    // embedded by constants:generate as FIT.DT_ANCHOR.deltaTStartSeconds — never
    // written into public/input/astro-reference.json (an INPUT the N-body node
    // hashes wholesale). The WEBSITE consumes the published @essrt packages; a
    // refit reaches it via values:package:write + republish, deliberately manual:
    // a fitter must not publish across a repo boundary as a side effect of --write.
    console.log('  → then: npm run regen:cascade -- --run (constants LAST), npm run values:package:write, republish @essrt/model-values');
  } else {
    console.log('  (dry run — add --write to persist to data/deltaT-4flag-fit.json)');
  }
}

// Dispatch: --sweep-usno runs the joint-optimum diagnostic sweep instead of the
// ═══════════════════════════════════════════════════════════════════════════
// JOINT MODE (--joint, Stage 4 2026-07-23) — 4 flags + Core-mantle swing in
// ONE equality-constrained solve.
// ═══════════════════════════════════════════════════════════════════════════
// Motivation: sequential iterate-and-close oscillates (Bond, the 3,695-yr
// drive tone and deltaTStart are collinear in the 2.7-kyr window — see
// data/core-mantle-resonator-default-on-convergence.json). The joint design
// (the stage-4 prototype is not shipped — pre-joint world, cannot reproduce):
//   minimize ||A·x − residual||²  s.t.  Σ δLOD_j(2000)·x_j = targetOffset
//   columns: 4 flag cos/sin pairs (8) + 3 resonator UNIT SHAPES with phases
//   LOCKED to the Stage-1/3 convention (free phases let the cap cascade lock
//   in ballooned phases) + free intercept (absorbs the deltaTStart trend
//   anchor; zero δLOD; NOT shipped). Deliberately NO linear/quadratic
//   detrend columns — the resonator episode IS the trend structure.
//   Caps (cascade, scale-to-cap): Hallstatt 80, Jose5 50, Jose4 50, resonator
//   kick1/kick2/tone at convention amplitudes; Bond free (anchor-bearing).
// Scoring: TRUE Espenak table, free deltaTStart per USNO (findJointOptimum
// convention). Report-only for now — the --write path lands with the atomic
// default-ON package (new anchors + coefficients must move together).

function runJointMode() {
  const resPath = path.join(ROOT, 'data', 'core-mantle-resonator-stage1.json');
  const res = JSON.parse(fs.readFileSync(resPath, 'utf8')).proposed_shipped_coefficients.resonator;
  const T0 = res.T0_yr;   // the eigenperiod in years (layer B item 3: no divisor)
  const w0 = 2 * Math.PI / T0;
  const lam = w0 / (2 * res.Q);
  const wd = w0 * Math.sqrt(1 - 1 / (4 * res.Q * res.Q));
  const kicks = res.kick_epochs_year;
  const tone = res.drive_tones[0];
  const wTone = 2 * Math.PI / tone.period_yr;

  // IMPULSE-CONSISTENT forms (2026-07-23): kicks are SIN-ONLY unit shapes
  // (displacement-continuous — the true impulse response; the earlier cos
  // freedom produced an unphysical ~700-s ΔT step at the excitation epoch).
  // The drive tone is SWITCH-ON COMPENSATED: its initial displacement at t1
  // is cancelled by the eigenmode transient (physical switched-on drive).
  function kickUnit(i, y) {
    const dt = y - kicks[i];
    if (dt < 0) return 0;
    return Math.exp(-lam * dt) * Math.sin(wd * dt);
  }
  const toneC0 = Math.cos(wTone * kicks[0] - tone.phi_locked_rad);
  function toneUnit(y) {
    const dt = y - kicks[0];
    if (dt < 0) return 0;
    return Math.exp(-lam * dt)
         * (Math.cos(wTone * y - tone.phi_locked_rad) - toneC0 * Math.cos(wd * dt));
  }

  // DT_FLAGS="bond,hallstatt" restricts the joint fit to a subset of the four
  // flags — the configuration sweep of doc 105 (the archived stack-flag-audit plan)
  // Stage 3. Unset = all four, and the design matrix is then byte-for-byte the
  // shipped one. Column indices are derived, never hardcoded, so a reduced set
  // stays consistent; --write is refused whenever this is set (see the guard
  // near the top of the file), because the ship path assumes all four.
  const ALL_FLAG_PERIODS_YR = { bond: PERIOD_YR.bond, hallstatt: PERIOD_YR.hallstatt, jose5: PERIOD_YR.jose5, jose4: PERIOD_YR.jose4 };   // periods, years
  const FLAG_PERIODS_YR = Object.fromEntries(
    Object.entries(ALL_FLAG_PERIODS_YR).filter(([nm]) => ACTIVE_FLAGS.includes(nm)));

  const colFns = [];
  const names = [];
  const COMP = {};
  for (const [nm, d] of Object.entries(FLAG_PERIODS_YR)) {
    const om = 2 * Math.PI / d;
    COMP[nm] = [colFns.length, colFns.length + 1];
    colFns.push(y => Math.cos(om * y)); names.push(nm + '_cos');
    colFns.push(y => Math.sin(om * y)); names.push(nm + '_sin');
  }
  if (ACTIVE_RES.includes('kick1')) { COMP.res_kick1 = [colFns.length]; colFns.push(y => kickUnit(0, y)); names.push('res_kick1'); }
  if (ACTIVE_RES.includes('kick2')) { COMP.res_kick2 = [colFns.length]; colFns.push(y => kickUnit(1, y)); names.push('res_kick2'); }
  if (ACTIVE_RES.includes('tone'))  { COMP.res_tone  = [colFns.length]; colFns.push(y => toneUnit(y));    names.push('res_tone'); }
  const N = colFns.length + 1;                       // + intercept
  const INTERCEPT = N - 1;
  // Caps are the FIXED Stage-1 convention amplitudes. NEVER derive them from
  // the mutable resonator JSON — a previous --write stores fitted amplitudes
  // there, and deriving caps from those collapses the cap to the last fit
  // ("cap creep": each write shrinks the allowed range). Bug caught 2026-07-23.
  const ALL_CAPS = { hallstatt: 80.0, jose5: 50.0, jose4: 50.0,
                     res_kick1: 773.335, res_kick2: 179.324, res_tone: 186.140 };
  // Only cap components actually present in this run's design matrix.
  const CAPS = Object.fromEntries(Object.entries(ALL_CAPS).filter(([k]) => k in COMP));

  function corrAt(y, x, excludeIntercept) {
    let s = 0;
    for (let j = 0; j < colFns.length; j++) s += x[j] * (colFns[j](y) - colFns[j](2000));
    if (!excludeIntercept) s += x[INTERCEPT];
    return s;
  }

  // δLOD(2000) row (central difference — exact enough at 0.5-yr step; matches
  // the runtime _cycleLodCorrection convention 86400·dC/dy / T_trop_s)
  const lodRow = new Array(N).fill(0);
  for (let j = 0; j < colFns.length; j++) {
    const d = (colFns[j](2000.5) - colFns[j](1999.5));
    lodRow[j] = 86400 * d / MEAN_TROPICAL_YEAR_J2000_S;
  }

  function gaussSolve(M, v) {
    const n = v.length;
    const a = M.map((row, i) => [...row, v[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      [a[c], a[p]] = [a[p], a[c]];
      for (let r = 0; r < n; r++) {
        if (r === c || a[c][c] === 0) continue;
        const f = a[r][c] / a[c][c];
        for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k];
      }
    }
    return a.map((row, i) => row[n] / a[i][i]);
  }

  // `weights` (plan 69 D): one per sample, the row and its residual scaled by w_i (weighted least
  // squares: the normal equations Σ w_i² X_iᵀX_i); the weights are NORMALISED to a mean square of 1
  // by the caller, so the closure row's relative dominance below is unchanged.
  function jointSolveOnce(years, residual, target, weights = null) {
    const n = years.length;
    const X = years.map(y => {
      const row = new Array(N);
      for (let j = 0; j < colFns.length; j++) row[j] = colFns[j](y) - colFns[j](2000);
      row[INTERCEPT] = 1;
      return row;
    });
    // Effectively-hard anchor row: δLOD row entries are ~1e-5-scale, so the
    // weight must be large enough that (W·row)² dominates the A'A entries
    // (~n/2 ≈ 137). W = 1e10 → weighted entries ~1e5, squared ~1e10 ≫ A'A;
    // closure then holds to ~1e-6 ms (verified in the report line below).
    const W = 1e10;
    const fixed = new Map();
    let x = null;
    for (let pass = 0; pass < 10; pass++) {
      const free = [];
      for (let j = 0; j < N; j++) if (!fixed.has(j)) free.push(j);
      const M = free.map(() => new Array(free.length).fill(0));
      const v = new Array(free.length).fill(0);
      for (let i = 0; i < n; i++) {
        let bi = residual[i];
        for (const [j, val] of fixed) bi -= val * X[i][j];
        const w2 = weights ? weights[i] * weights[i] : 1;
        for (let a2 = 0; a2 < free.length; a2++) {
          v[a2] += w2 * X[i][free[a2]] * bi;
          for (let b2 = 0; b2 <= a2; b2++) M[a2][b2] += w2 * X[i][free[a2]] * X[i][free[b2]];
        }
      }
      let tEff = target;
      for (const [j, val] of fixed) tEff -= val * lodRow[j];
      for (let a2 = 0; a2 < free.length; a2++) {
        v[a2] += W * W * lodRow[free[a2]] * tEff;
        for (let b2 = 0; b2 <= a2; b2++) M[a2][b2] += W * W * lodRow[free[a2]] * lodRow[free[b2]];
      }
      for (let a2 = 0; a2 < free.length; a2++)
        for (let b2 = a2 + 1; b2 < free.length; b2++) M[a2][b2] = M[b2][a2];
      const xf = gaussSolve(M, v);
      x = new Array(N).fill(0);
      free.forEach((j, k2) => { x[j] = xf[k2]; });
      for (const [j, val] of fixed) x[j] = val;
      let violated = false;
      for (const [comp, idx] of Object.entries(COMP)) {
        if (comp === 'bond' || idx.every(j => fixed.has(j))) continue;
        const amp = idx.length === 2 ? Math.hypot(x[idx[0]], x[idx[1]]) : Math.abs(x[idx[0]]);
        const cap = CAPS[comp];
        if (cap && amp > cap * (1 + 1e-9)) {
          const s = cap / amp;
          idx.forEach(j => fixed.set(j, x[j] * s));
          violated = true;
          break;
        }
      }
      if (!violated) break;
    }
    return x;
  }

  // ── residual (tool conventions: fit_window, pure-tidal model, NO deltaTStart) ──
  if (process.env.DT_CORRECTIONS_DISABLED !== '1') {
    console.log('  ✗ Run with DT_CORRECTIONS_DISABLED=1 (raw pure-tidal residual required).');
    process.exit(1);
  }
  const segments = loadReferee();
  const { years, residual } = sampleResidual(segments);
  // the record's precision per sample (plan 69 D): σ from the referee's own column + the model floor;
  // the weights 1/σ normalised to a mean square of 1 (the closure row's dominance is relative)
  const unc = loadRecordUncertainty();
  const sigma = years.map((y) => unc.sigmaAt(y));
  const meanInvVar = sigma.reduce((a, s) => a + 1 / (s * s), 0) / sigma.length;
  const weights = sigma.map((s) => (1 / s) / Math.sqrt(meanInvVar));
  console.log('══ JOINT MODE — 4 flags + Core-mantle swing, hard USNO closure, caps — σ-WEIGHTED (the Addendum 2020 record, its own σ) ══');
  console.log(`  REFEREE: ${CONFIG.referee_source} (Morrison, Stephenson, Hohenkerk & Zawilski 2021 as the IERS long-term series tabulates it)${GIA_RATE_OVERRIDE !== null ? `; GIA-only rate OVERRIDDEN to ${GIA_RATE_OVERRIDE} /yr — a scan point of the posterior fitter, not the shipped world` : ''}`);
  console.log(`  weights 1/σ(year): σ ${unc.sigmaAt(years[0]).toFixed(0)} s at ${years[0]}, ${unc.sigmaAt(0).toFixed(0)} s at 0, ${unc.sigmaAt(1000).toFixed(0)} s at 1000, ${unc.sigmaAt(1700).toFixed(1)} s at 1700, ${unc.sigmaAt(1900).toFixed(1)} s at 1900 (the model floor ${unc.floor} s in quadrature); guard χ²_red ≤ ${CONFIG.joint_guard_chi2_reduced}`);
  // Window read from CONFIG so DT_FIT_WINDOW overrides are reported honestly.
  // U+2212 minus preserved so the unset-override output stays byte-identical.
  const _fw = (y) => String(y).replace('-', '−');
  console.log(`  fit window ${_fw(CONFIG.fit_window.year_start)}..${_fw(CONFIG.fit_window.year_end)} step ${CONFIG.fit_window.step_yr}; `
            + `resonator convention: T₀ = ${res.T0_yr.toFixed(1)} yr, Q = ${res.Q}, `
            + `kicks ${kicks[0]}/${kicks[1]}`);

  const espenakYears = Object.keys(ESPENAK_REFERENCE).map(Number).sort((a, b) => a - b);
  const physicsByYear = new Map();
  for (const y of espenakYears) physicsByYear.set(y, frameworkModelDeltaT(y, ESPENAK_REFERENCE[y]));

  // the score of a coefficient vector — ONE function for the sweep's rows and for the
  // RECORDED vector, so the written diagnostics are the shipped set's, not the raw solve's
  const scoreOf = (x) => {
    const diffs = espenakYears.map(y => ESPENAK_REFERENCE[y] - (physicsByYear.get(y) + corrAt(y, x, true)));
    const dts = diffs.reduce((a, b) => a + b, 0) / diffs.length;
    const rmsEsp = Math.sqrt(diffs.reduce((a, d) => a + (d - dts) ** 2, 0) / diffs.length);
    const resid = years.map((y, i) => residual[i] - corrAt(y, x, false));
    const rmsFull = Math.sqrt(resid.reduce((a, r) => a + r * r, 0) / resid.length);
    const chi2Red = resid.reduce((a, r, i) => a + (r / sigma[i]) ** 2, 0) / resid.length;
    // Indices derived from COMP so a reduced DT_FLAGS set still reports correctly.
    const bondAmp = COMP.bond ? Math.hypot(x[COMP.bond[0]], x[COMP.bond[1]]) : 0;
    return { dts, rmsEsp, rmsFull, chi2Red, bondAmp };
  };

  let best = null;
  const rows = [];
  console.log('\n   USNO          deltaTStart  EspenakRMS  fullRMS   χ²red   Bond    kick2   tone');
  for (let u = 86400.0008; u <= 86400.0030 + 1e-9; u += 0.0001) {
    const usno = Math.round(u * 1e7) / 1e7;
    const target = computeUsnoTargetOffset(usno).targetOffset;
    const x = jointSolveOnce(years, residual, target, weights);
    const row = { usno, x, ...scoreOf(x) };
    const { dts, rmsEsp, rmsFull, chi2Red, bondAmp } = row;
    rows.push(row);
    console.log(`   ${usno.toFixed(4)}   ${dts.toFixed(2).padStart(8)}   `
              + `${rmsEsp.toFixed(2).padStart(8)}  ${rmsFull.toFixed(2).padStart(7)}  ${chi2Red.toFixed(3).padStart(6)}  `
              + `${bondAmp.toFixed(1).padStart(6)}  ${(COMP.res_kick2 ? Math.abs(x[COMP.res_kick2[0]]) : 0).toFixed(1).padStart(6)} `
              + `${(COMP.res_tone ? Math.abs(x[COMP.res_tone[0]]) : 0).toFixed(1).padStart(6)}`);
    // Composite selection: best Espenak SUBJECT TO ancient-window quality, read in the record's
    // own σ units (the reduced χ² over the whole window). Espenak-only selection degenerates
    // (prototype lesson: it accepts solutions whose ancient window collapses to ~400 s).
    if (chi2Red <= CONFIG.joint_guard_chi2_reduced && (!best || rmsEsp < best.rmsEsp)) best = row;
  }
  if (!best) {
    // No row met the guard: the minimum-χ² row is taken and SAID — a silent fallback keeps a surface plausible and
    // hides a refusal (doc 111 §1.31; plan 69 F2 read χ²_red 4.6 here and recorded it as the finding it is).
    best = rows.reduce((a, r) => (!a || r.chi2Red < a.chi2Red ? r : a), null);
    console.log(`  ⚠ the guard χ²_red ≤ ${CONFIG.joint_guard_chi2_reduced} is met by NO row of the USNO sweep — the minimum-χ² row is taken (χ²_red ${best.chi2Red.toFixed(3)}); a FINDING on the secular budget, not a fit`);
  }

  // the RECORDED primaries: the coefficient vector at 1 ms, then every diagnostic
  // re-scored ON the recorded vector and itself recorded (doc 111 §1.32)
  recordedBoundaryDistanceS = Infinity;
  const x = best.x.map((v) => recordAt(v, RECORDED_DECIMALS.seconds));
  const shippedScore = scoreOf(x);
  const rec = {
    usno: best.usno,
    dts: recordAt(shippedScore.dts, RECORDED_DECIMALS.seconds),
    rmsEsp: recordAt(shippedScore.rmsEsp, RECORDED_DECIMALS.seconds),
    rmsFull: recordAt(shippedScore.rmsFull, RECORDED_DECIMALS.seconds),
    chi2Red: recordAt(shippedScore.chi2Red, RECORDED_DECIMALS.chi2),
  };
  const closure = lodRow.reduce((a, w, j) => a + w * x[j], 0);
  console.log(`\n  BEST: USNO ${best.usno.toFixed(4)}  deltaTStart ${best.dts.toFixed(2)} s  `
            + `Espenak RMS ${best.rmsEsp.toFixed(2)} s  full ${best.rmsFull.toFixed(2)} s  χ²red ${best.chi2Red.toFixed(3)}`);
  console.log(`  RECORDED at ${RECORDED_DECIMALS.seconds} decimals (s) / ${RECORDED_DECIMALS.chi2} (χ²): deltaTStart ${rec.dts} s  `
            + `Espenak RMS ${rec.rmsEsp} s  full ${rec.rmsFull} s  χ²red ${rec.chi2Red}; `
            + `the nearest rounding boundary ${recordedBoundaryDistanceS.toExponential(2)} s away`
            + (recordedBoundaryDistanceS < RECORDED_BOUNDARY_FLAG_S
              ? ` — WITHIN TEN TIMES THE LOOP'S TURN (${RECORDED_BOUNDARY_FLAG_S} s): a re-close may flip a digit`
              : ''));
  // the machine-readable line the posterior fitter's profile scan parses (packages/fitting/src/gia-rate-posterior.cjs)
  console.log('  JOINT-RESULT ' + JSON.stringify({
    usno: best.usno, deltaTStart: rec.dts, rmsEsp: rec.rmsEsp, rmsFull: rec.rmsFull, chi2Red: rec.chi2Red,
    n: years.length, guardMet: rows.some((r) => r.chi2Red <= CONFIG.joint_guard_chi2_reduced), floorS: unc.floor,
    refereeRowsAboveFloor: unc.rows.filter(([y, s]) => y >= CONFIG.fit_window.year_start && y <= CONFIG.fit_window.year_end && s > unc.floor).length,
    giaOnlyRateOverride: GIA_RATE_OVERRIDE,
  }));
  console.log(`  closure Σ δLOD(2000) = ${(closure * 1000).toFixed(4)} ms `
            + `(target ${(computeUsnoTargetOffset(best.usno).targetOffset * 1000).toFixed(4)} — hard row, weight 1e10)`);
  console.log('  amplitudes:');
  for (const [comp, idx] of Object.entries(COMP)) {
    const amp = idx.length === 2 ? Math.hypot(x[idx[0]], x[idx[1]]) : Math.abs(x[idx[0]]);
    const cap = CAPS[comp];
    console.log(`    ${comp.padEnd(10)} ${amp.toFixed(2).padStart(8)} s`
              + (cap ? `  (cap ${cap.toFixed(2)}${Math.abs(amp - cap) < 1e-6 ? ' — AT CAP' : ''})` : '  (free)'));
  }
  console.log(`    intercept  ${x[INTERCEPT].toFixed(2).padStart(8)} s  (folds into deltaTStart; not shipped)`);

  // ── Held-out scoring (cross-validation hook) ──────────────────────────────
  // Fires automatically whenever DT_FIT_WINDOW narrowed the training set, so a
  // sub-window run can never silently report only its in-sample numbers. Scores
  // THIS solution on the complement of the training window inside the full
  // −720..2017 record — years the fit never saw.
  // Criteria live in doc 105 (the archived stack-flag-audit plan) Stage 2.
  if (process.env.DT_FIT_WINDOW) {
    const FULL_LO = -720, FULL_HI = 2017, FULL_STEP = 10;
    const segsHo = loadReferee();
    const te = [];
    for (let y = FULL_LO; y <= FULL_HI; y += FULL_STEP) {
      if (y >= CONFIG.fit_window.year_start && y <= CONFIG.fit_window.year_end) continue;
      const ds = refereeDeltaT(y, segsHo);
      const dm = frameworkModelDeltaT(y, ds);
      if (Number.isFinite(ds) && Number.isFinite(dm)) te.push({ y, r: ds - dm });
    }
    console.log('\n  ── HELD-OUT (years the fit never saw) ──────────────────────────');
    if (te.length < 10) {
      console.log(`  only ${te.length} held-out samples — too few to score.`);
    } else {
      const rms = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
      const rMod = te.map(t => t.r - corrAt(t.y, x, false));   // fitted stack
      const rInt = te.map(t => t.r - x[INTERCEPT]);            // intercept only
      const rNil = te.map(t => t.r);                           // no correction
      const mean = te.reduce((a, t) => a + t.r, 0) / te.length;
      const ssTot = te.reduce((a, t) => a + (t.r - mean) ** 2, 0);
      const r2 = 1 - rMod.reduce((a, v) => a + v * v, 0) / Math.max(ssTot, 1e-12);
      const lo = te[0].y, hi = te[te.length - 1].y;
      console.log(`  test years ${lo}..${hi}  (n = ${te.length}, discontiguous if the`
                + ` training window is interior)`);
      console.log(`    fitted stack        RMS ${rms(rMod).toFixed(1).padStart(8)} s   R² ${r2 >= 0 ? '+' : ''}${r2.toFixed(4)}`);
      console.log(`    intercept only      RMS ${rms(rInt).toFixed(1).padStart(8)} s   <- the baseline that matters`);
      console.log(`    no correction       RMS ${rms(rNil).toFixed(1).padStart(8)} s`);
      const beat = rms(rMod) < rms(rInt);
      console.log(`  VERDICT: the fitted stack ${beat ? 'BEATS' : 'does NOT beat'} the intercept-only`
                + ` baseline out-of-sample.`);
      if (!beat) {
        console.log('  Per Stage 2 criteria a configuration FAILS if held-out RMS exceeds');
        console.log('  the predict-nothing baseline — extrapolating it is worse than omitting it.');
      }
    }
  }

  // ── Diagnostic solution dump (cross-validation hook) ──────────────────────
  // DT_FIT_DUMP=<path> writes the joint solution to an arbitrary path so a
  // held-out scorer can evaluate THIS fit on years it never saw. Writes only
  // where told; never touches a shipped artifact. See
  // doc 105 (the archived stack-flag-audit plan) Stage 2.
  if (process.env.DT_FIT_DUMP) {
    const dump = {
      _meta: {
        description: 'Diagnostic joint-fit solution. NOT a shipped artifact — written '
                   + 'only via DT_FIT_DUMP for cross-validation scoring.',
        generator: 'tools/fit/dt-corrections-fit.js --joint',
        train_window: { ...CONFIG.fit_window },
        dt_fit_window_override: process.env.DT_FIT_WINDOW || null,
      },
      usno: best.usno,
      deltaTStart: rec.dts,
      rms_espenak_train: rec.rmsEsp,
      rms_full_train: rec.rmsFull,
      chi2_reduced_train: rec.chi2Red,
      x: Array.from(x),
      comp_index: COMP,
      intercept_index: INTERCEPT,
      amplitudes: Object.fromEntries(Object.entries(COMP).map(([comp, idx]) =>
        [comp, idx.length === 2 ? Math.hypot(x[idx[0]], x[idx[1]]) : Math.abs(x[idx[0]])])),
    };
    fs.writeFileSync(process.env.DT_FIT_DUMP, JSON.stringify(dump, null, 2));
    console.log(`\n  [DT_FIT_DUMP] joint solution written → ${process.env.DT_FIT_DUMP}`);
  }

  if (!WRITE) {
    console.log('\n  Dry run — add --write to ship the joint world (updates');
    console.log('  data/deltaT-4flag-fit.json, data/core-mantle-resonator-stage1.json,');
    console.log('  public/input/astro-reference.json). Prototype cross-check');
    console.log('  (historical, pre-joint world): 12.53 s @ 86400.0016, 2-yr grid.');
    return;
  }

  // ── --write: ship the joint world (atomic default-ON package, part 1) ──
  // Anchors + coefficients move TOGETHER: 4-flag JSON, resonator JSON,
  // astro-reference deltaTStart. The engines read the JSONs directly; the
  // website consumes the published packages (values:package:write +
  // republish); defaults flip in the same commit.
  const flagNames = DT_CYCLE_FLAG_NAMES;   // the coefficient order IS the one home's order
  const fitPath = path.join(ROOT, 'data', 'deltaT-4flag-fit.json');
  const fitJson = JSON.parse(fs.readFileSync(fitPath, 'utf8'));
  // The record follows the code: `_meta` and `config` are rewritten from this
  // fitter, never patched (fossil fields once survived four re-closes by being
  // left in place).
  fitJson._meta = {
    description: META_DESCRIPTION,
    generator: 'tools/fit/dt-corrections-fit.js --joint',
    dt_corrections_disabled: process.env.DT_CORRECTIONS_DISABLED === '1',
  };
  fitJson.config = JSON.parse(JSON.stringify(CONFIG));
  flagNames.forEach((nm, k) => {
    const cos = x[2 * k], sin = x[2 * k + 1];
    const d = FLAG_PERIODS_YR[nm];
    const om = 2 * Math.PI / d;
    const c = fitJson.shipped_coefficients[nm];
    c.cos_coeff_s = cos;
    c.sin_coeff_s = sin;
    c.raw_at_j2000_s = cos * Math.cos(om * 2000) + sin * Math.sin(om * 2000);
    c.amplitude_s = Math.hypot(cos, sin);
    c.phase_deg = Math.atan2(sin, cos) * 180 / Math.PI;
    c.joint_mode = true;
    // The record follows the JOINT fit here too (plan 39 blind spot 1 / TODO A rider 3): the
    // legacy writer's `target_amp_source` named the cascade stage's free amplitude while the
    // joint amplitude sat exactly on its cap — one field, two worlds. The cap is the FIXED
    // convention amplitude (ALL_CAPS), never the mutable artifact's.
    // The legacy cascade stage's free amplitude stays in the string as the record of that
    // stage (the registry's dtStack*FreeAmplitudeSeconds parse it: "free amp N s").
    const cap = ALL_CAPS[nm];
    const prev = /free amp ([0-9.]+) s/.exec(String(c.target_amp_source ?? ''));
    const legacyFree = prev ? ` (the legacy cascade stage's free amp ${prev[1]} s)` : '';
    c.target_amp_source = cap === undefined
      ? `free: no amplitude prior in the joint fit${legacyFree}`
      : Math.abs(c.amplitude_s - cap) <= 1e-6 * cap
        ? `CAPPED at the ${cap} s prior by the joint fit${legacyFree}`
        : `unconstrained: joint-fit amplitude ${c.amplitude_s.toFixed(2)} s, below the ${cap} s prior${legacyFree}`;
  });
  fitJson.optimum = {
    usno_target_lod_s: best.usno,
    deltaTStart: rec.dts,
    espenak_rms_s: rec.rmsEsp,
    full_window_rms_s: rec.rmsFull,
    chi2_reduced: rec.chi2Red,
    selected_by: `joint mode (--joint --write; flags + resonator, hard closure, caps; σ-weighted on the referee's own σ, ${CONFIG.referee_source}, the model floor ${CONFIG.model_floor_seconds} s; the guard χ²_red ≤ ${CONFIG.joint_guard_chi2_reduced})`,
    weighting: { source: unc.source, model_floor_s: unc.floor, sigma_s_at: Object.fromEntries([-720, -500, 0, 500, 1000, 1500, 1700, 1900, 2000].map((y) => [String(y), Number(unc.sigmaAt(y).toFixed(2))])) },
  };
  fitJson.usno_anchor.usno_target_lod_s = best.usno;
  // Refresh the WHOLE derivation record, not just the offset: patching
  // derived_target_offset_s alone left a fossil `derivation` sub-block from
  // the last legacy full write. After the 2026-08 6d anchor move that fossil
  // (old fc sidereal anchor 365.25636296…) sat beside an offset computed from
  // the new anchor (365.25636167…) — an internally inconsistent record that
  // made the fit-vs-tweakpane 0.32 ms day-basis spread look unexplained.
  const usnoDerivWrite = computeUsnoTargetOffset(best.usno);
  fitJson.usno_anchor.derived_target_offset_s = usnoDerivWrite.targetOffset;
  fitJson.usno_anchor.derivation = {
    lod_kinematic_at_j2000_s: usnoDerivWrite.lodKinematic,
    fitted_sidereal_days_at_2000: usnoDerivWrite.sidDays2000,
    h5_correction_s: usnoDerivWrite.h5At2000,
  };
  fitJson.usno_anchor.shipped_sum_lod_at_j2000_s = closure;
  fitJson.usno_anchor.joint_mode_note =
    'JOINT world (2026-07-23): closure sum includes the Core-mantle swing '
    + '(Resonator) episode; stage_a..e fit_metrics below predate the joint fit '
    + 'and are kept as historical cascade diagnostics.';
  // the stack's application window — one home, this artifact
  fitJson.shipped_taper = CONFIG.shipped_taper;
  fitJson.config.shipped_taper = CONFIG.shipped_taper;
  delete fitJson.config.holocene_taper;
  // a --write IS the re-close
  delete fitJson._meta.staleness_vs_live_fitter;
  // (written LAST below — after astro-reference and the resonator artifact —
  // so its inputs block hashes those two files as THIS run left them)

  // Resonator JSON: scaled amplitudes (phases/epochs/T0/Q = convention).
  const resJsonPath = resPath;
  const resJson = JSON.parse(fs.readFileSync(resJsonPath, 'utf8'));
  const rb = resJson.proposed_shipped_coefficients.resonator;
  // the stage-1 record's `deep_time_checks_s` described the superseded (stage-1) variant and nothing read them —
  // the joint writer drops them (plan 53's rider; the registry asserts raw_at_j2000_s against the shipped evaluator)
  delete rb.deep_time_checks_s;
  if (resJson.proposed_shipped_coefficients.resonator_free_reference) delete resJson.proposed_shipped_coefficients.resonator_free_reference.deep_time_checks_s;
  // Impulse-consistent: sin-only kicks (cos ≡ 0 — displacement continuity).
  // Indices from COMP (the ship path runs on the default design: kicks only).
  const k1 = x[COMP.res_kick1[0]], k2 = x[COMP.res_kick2[0]];
  const toneAmp = COMP.res_tone ? x[COMP.res_tone[0]] : 0;
  rb.kick_coefficients_s = [
    { cos: 0, sin: k1 },
    { cos: 0, sin: k2 },
  ];
  rb.impulse_consistent = true;
  rb.drive_tones[0].amp_s = toneAmp;
  rb.drive_tones[0].retired = COMP.res_tone ? undefined
    : ('RETIRED (2026-09): shipped at amplitude 0 — measured to buy nothing once the GIA '
       + 'channel became the lagged response (kicks-only 11.89 / 21.04 s vs all three 12.04 / 21.34 s); dn/phase '
       + 'kept as the convention for the diagnostic column (DT_RESONATOR_COMPONENTS).');
  // Raw (unanchored) resonator value + implied δLOD at J2000 — the closure
  // bookkeeping fields consumed by resonatorLodAtJ2000() and the runtime.
  rb.raw_at_j2000_s =
    k1 * kickUnit(0, 2000) + k2 * kickUnit(1, 2000) + toneAmp * toneUnit(2000);
  // dC/dy from a 1-yr central difference (2000.5 − 1999.5 spans exactly 1 yr),
  // then δLOD (s/day) = 86400 · dC/dy / T_trop_s.
  const resDCdy =
    k1 * (kickUnit(0, 2000.5) - kickUnit(0, 1999.5))
    + k2 * (kickUnit(1, 2000.5) - kickUnit(1, 1999.5))
    + toneAmp * (toneUnit(2000.5) - toneUnit(1999.5));
  rb.lod_raw_at_j2000_s_per_day = 86400 * resDCdy / MEAN_TROPICAL_YEAR_J2000_S;
  rb.rms_s = rec.rmsFull;
  rb.status = ('JOINT WORLD SHIPPED (--joint --write): the two impulse kicks from the joint '
    + 'equality-constrained fit, the drive tone retired at amplitude 0; '
    + 'phases/epochs/T0/Q remain the Stage-1/3 convention. Default-ON.');
  console.log(`  deltaTStart = ${rec.dts.toFixed(4)} s (ships inside data/deltaT-4flag-fit.json → FIT.DT_ANCHOR)`);

  // ── GOVERNANCE ──────────────────────────────────────────────────────────
  // The inputs block: the data the fit reads (Stephenson 2016, the GIA τ,
  // the climate coefficients the GIA channel rides, the cited Earth–Moon
  // history), the physics it evaluates ΔT through (the deep-time chain and its
  // modules; the tools/lib twins the fitter requires), the fitter and its
  // shim. NOT the generated constants/coefficients modules — this fit's own
  // output is embedded there (a self-loop). The generator string carries a
  // `<by hand>` marker: regen:cascade lists a stale fit and does not run it —
  // a re-close moves the shipped coefficients and is a decision (doc 111
  // §1.19 / §1.23), run by hand, then `npm run regen:cascade --run`.
  const GEN = 'DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --joint --write <a FIT — re-close by hand, then npm run regen:cascade --run>';
  const COMMON_INPUTS = [
    'packages/fitting/src/dt-corrections-fit.cjs',
    'tools/fit/dt-corrections-fit.js',
    CONFIG.referee_source,
    'data/gia-rate-posterior.json',
    'public/input/climate-formula-coefficients.json',
    'data/astrogeo22-earth-moon.json',
    'tools/lib/deep-time.js',
    'tools/lib/constants.js',
    'packages/physics/src/earth/mass-chain.cjs',   // constants.js binds these two directly (plan 74 C) — declared beside it (§1.16)
    'packages/physics/src/math/angles.cjs',
    'packages/physics/src/deltat/deep-time-chain.js',
    'packages/physics/src/deltat/deep-time.cjs',
    'packages/physics/src/deltat/cycles.cjs',
    'packages/physics/src/deltat/moon-distance-history.cjs',
    'packages/physics/src/earth/mean-obliquity-history.cjs',
    'packages/physics/src/earth/precession-composed.cjs',
    'packages/physics/src/earth/laplace-plane.cjs',
    'packages/physics/src/climate/gia-channel.cjs',
    'packages/physics/src/climate/ice-response.cjs',
    'packages/physics/src/climate/ice-load-artifact.cjs',
    'packages/physics/src/climate/forecast-artifact.cjs',
    'packages/physics/src/climate/ice-threshold-model.cjs',
    'packages/physics/src/climate/committed-melt.cjs',
    'packages/physics/src/earth/day-length-law.cjs',
    'data/ice-threshold-fit.json',
    'public/input/gia-load-physics.json',
    'packages/physics/src/time/calendar.cjs',
    'packages/physics/src/constants/units.cjs',
    'public/input/astro-reference.json',
  ];
  resJson.inputs = buildInputsBlock(GEN, COMMON_INPUTS);
  fs.writeFileSync(resJsonPath, JSON.stringify(resJson, null, 2) + '\n');
  console.log(`  ✓ wrote ${resJsonPath}`);

  // the 4-flag artifact last: its block hashes the resonator artifact too
  fitJson.inputs = buildInputsBlock(GEN, [...COMMON_INPUTS, 'data/core-mantle-resonator-stage1.json']);
  fs.writeFileSync(fitPath, JSON.stringify(fitJson, null, 2) + '\n');
  console.log(`  ✓ wrote ${fitPath}`);
  console.log('\n  Next (atomic package part 2): src/script.js and');
  console.log('  tools/lib/deep-time.js read this JSON directly — run');
  console.log('  `npm run constants:generate` and rebuild. The website syncs');
  console.log('  via npm run values:package:write + package republish. Then flip both runtime');
  console.log('  defaults ON and re-run validation.');
}

// normal single-shot fit. The sweep does NOT write or sync — it prints a table
// of (usno, best deltaTStart, RMS vs Espenak) so the user can pick a value.
if (process.argv.includes('--sweep-usno')) {
  runSweepUsno();
} else if (process.argv.includes('--sweep-epoch')) {
  runSweepEpoch();
} else if (process.argv.includes('--joint')) {
  runJointMode();
} else {
  main();
}
