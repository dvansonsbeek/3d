#!/usr/bin/env node
/**
 * THE DERIVED MOON'S LABORATORY READINGS — generator (plan 73's leftover (b), the rider of 2026-12-29)
 * ======================================================================================================
 *
 * Owns `data/derived-moon-lab.json`: what the derived-Moon laboratories PRINT, recorded instead of
 * typed on the website's derived-Moon page and in doc 66.
 *
 * The question the record answers: how far do the model's own constants and Newtonian gravity
 * reproduce Meeus Ch. 47's fitted lunar amplitudes, the secular T² budget and the Laplace plane's
 * tilt — the numbers the page quotes as "100.0 ± 0.1 %", "99.8 %", "101 ± 8 %", "2 ppm", "closing to
 * 0.08″" and "4.98–5.30°"? The instruments are LIVE research scripts under tools/explore (plan 73's
 * leftover (b) measured that they run, 2026-12-27); this script runs them and parses their stdout by
 * fixed labels. Nothing is computed here that a laboratory does not compute, except the equation-of-
 * centre identity 2e − e³/4, which is arithmetic on the laboratory's own printed e_M.
 *
 * The laboratories (one run each; ~95 s in all, the planetary one 72 s of it):
 *   derive-meeus-amplitudes.js            40 yr, dt 0.01 d — the longitude/latitude amplitudes
 *                                         against Meeus, the free and osculating elements, the
 *                                         node-cycle swing of the osculating inclination
 *   derive-meeus-distance-amplitudes.js   the Σr distance family
 *   derive-planetary-lunar-terms.js       600 yr, dt 0.02 d, 8 bodies + Earth J₂ — the J₂ flattening
 *                                         term in longitude (Lp − F), the planetary A2 family by joint
 *                                         LSQ, the latitude normalisation under three force models
 *   v4-kpl-budget.js                      the L′ T² budget's closure against the primary sources
 *   laplace-solve-candidates.cjs          the Laplace tilt re-solved on its candidate factor sets
 *                                         against the ELP and JPL referees (plan 78 A)
 *   (laplace-anchor-three-referees.cjs is NOT run: it reads a local Horizons cache the repository
 *    does not carry; its reading is doc 111 §1.43's.)
 *
 * Why a record: the page's sentences typed these readings, and two of them no longer match what the
 * laboratories print (the flattening term reads 100.0 %, not 99.8; the A2 family 600 µ° against
 * Meeus's 318, not 322). A number on a page is not a source (doc 111 §1.54); this artifact is.
 *
 *   node tools/verify/derived-moon-lab.js            # reproduce and compare (exit 1 on divergence)
 *   node tools/verify/derived-moon-lab.js --write    # + write the artifact
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const OUT = path.join(ROOT, 'data', 'derived-moon-lab.json');
const WRITE = process.argv.includes('--write');

const LABS = {
  amplitudes: 'tools/explore/derive-meeus-amplitudes.js',
  distance: 'tools/explore/derive-meeus-distance-amplitudes.js',
  planetary: 'tools/explore/derive-planetary-lunar-terms.js',
  budget: 'tools/explore/v4-kpl-budget.js',
  laplace: 'tools/explore/laplace-solve-candidates.cjs',
};

// What the laboratories run on (declared by TOKENS through buildInputsBlock): the scripts
// themselves, the adapter modules they require, the model the Laplace re-solve reads
// (modelSourceFiles — the composer and every slice), and the inputs those bind.
const INPUT_FILES = [
  ...Object.values(LABS),
  'public/input/meeus-lunar-tables.json',   // the ONE home of Meeus's table — the equation-of-centre term is read from it
  'tools/lib/constants.js',
  'tools/lib/deep-time.js',
  'tools/lib/orbital-engine.js',
  'tools/lib/model.js',
  'packages/physics/src/earth/mass-chain.cjs',   // constants.js binds these two directly (plan 74 C)
  'packages/physics/src/math/angles.cjs',
  'packages/physics/src/deltat/deep-time-chain.js',
  // the Laplace re-solve and the series' m of date run on the month chain's periods — the module a tier runs on
  // is declared, never only the chain that imports it (doc 111 §1.16)
  'packages/physics/src/moon/month-chain.cjs',
  'public/input/astro-reference.json',
  ...modelSourceFiles(),
];

/** Meeus Ch. 47 Table 47.A's (0,0,1,0) longitude term in degrees, read from its ONE home (×1e-6 deg in the table). */
function meeusEquationOfCentreDeg() {
  const table = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/input/meeus-lunar-tables.json'), 'utf8'));
  const row = table.longitudeTerms.terms.find((t) => t[0] === 0 && t[1] === 0 && t[2] === 1 && t[3] === 0);
  if (!row) throw new Error('meeus-lunar-tables.json: the (0,0,1,0) longitude term is missing');
  return row[4] * 1e-6;
}

const num = (s) => Number(String(s).replace('−', '-').replace('+', ''));

function run(key, args = []) {
  const rel = LABS[key];
  const r = spawnSync(process.execPath, [path.join(ROOT, rel), ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${rel} exited ${r.status}:\n${r.stderr}`);
  return r.stdout.split('\n');
}

/** One labelled number: the first line matching `re`, its first capture group as a number. */
function pick(lines, re, what) {
  for (const l of lines) { const m = l.match(re); if (m) return num(m[1]); }
  throw new Error(`label not found: ${what} (${re})`);
}

/** The D M M′ F amplitude rows between two section headers: [{args, derived, meeus, matchPct}]. */
function ampRows(lines, fromRe, toRe) {
  const rows = [];
  let on = false;
  for (const l of lines) {
    if (fromRe.test(l)) { on = true; continue; }
    if (on && toRe && toRe.test(l)) break;
    if (!on) continue;
    const m = l.match(/^\s*(-?\d+)\s+(-?\d+)\s+(-?\d+)\s+(-?\d+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+([\d.]+)%/);
    if (m) rows.push({ args: [num(m[1]), num(m[2]), num(m[3]), num(m[4])], derived: num(m[5]), meeus: num(m[6]), matchPct: num(m[7]) });
  }
  if (!rows.length) throw new Error(`no amplitude rows after ${fromRe}`);
  return rows;
}

function measure() {
  // ── the amplitude laboratory ──
  const A = run('amplitudes');
  const eM = pick(A, /e_M\s+([\d.]+)/, 'the framework e_M');
  const eocDeg = (2 * eM - eM ** 3 / 4) * 180 / Math.PI;
  const meeusEoc = meeusEquationOfCentreDeg();
  const lon = ampRows(A, /LONGITUDE amplitudes/, /LATITUDE amplitudes/);
  const lat = ampRows(A, /LATITUDE amplitudes/, /F-phase probe/);
  const latMain = lat.find((r) => r.args.join(',') === '0,0,0,1');
  if (!latMain) throw new Error('the latitude main term (0,0,0,1) is missing');
  const amplitudes = {
    // the protocol as the laboratory PRINTS it ("integrating 40 yr at dt=0.01 d"), never typed here
    run: { years: pick(A, /^integrating ([\d.]+) yr at dt=/, 'the run length'), step_days: pick(A, /^integrating [\d.]+ yr at dt=([\d.]+) d/, 'the run step') },
    framework_e_m: eM,
    equation_of_centre: { identity_deg: eocDeg, meeus_deg: meeusEoc, ppm: (eocDeg / meeusEoc - 1) * 1e6,
      note: '2e − e³/4 at the framework e_M against Meeus\'s (0,0,1,0) term — the identity the e_M input is DEFINED by (the laboratory calibrates on it; this is the closure, not a free comparison)' },
    free_e: pick(A, /^free e\s+([\d.]+)/, 'free e'),
    free_i_deg: pick(A, /^free i\s+([\d.]+)/, 'free i'),
    mean_osculating_i_deg: pick(A, /^mean osculating i\s+([\d.]+)/, 'mean osculating i'),
    osculating_i_swing_deg: { min: pick(A, /^osculating i swing\s+([\d.]+)/, 'swing min'), max: pick(A, /^osculating i swing\s+[\d.]+\s+–\s+([\d.]+)/, 'swing max') },
    sidereal_month_days: pick(A, /^sidereal month\s+([\d.]+)/, 'sidereal month'),
    apsidal_period_days: pick(A, /^apsidal period\s+([\d.]+)/, 'apsidal period'),
    nodal_period_days: pick(A, /^nodal period\s+([\d.]+)/, 'nodal period'),
    longitude_rows: lon,
    latitude_rows: lat,
    longitude_top_match: { n: lon.length, mean_pct: lon.reduce((s, r) => s + r.matchPct, 0) / lon.length, max_abs_deviation_pct: Math.max(...lon.map((r) => Math.abs(r.matchPct - 100))) },
    latitude_main_match_pct: latMain.matchPct,
    f_phase_probe_match_pct: pick(A, /amplitude\/Meeus = ([\d.]+)%/, 'F-phase probe'),
  };

  // ── the distance family ──
  const D = run('distance');
  const distance = {
    rows: ampRows(D, /Σr amplitude derivation/, /amplitude-weighted/),
    weighted_recovery_pct: pick(D, /amplitude-weighted mean recovery:\s+([\d.]+)%/, 'weighted recovery'),
    emergent_mean_distance_km: pick(D, /emergent mean geocentric distance:\s+([\d.]+) km/, 'emergent mean distance'),
    meeus_constant_km: pick(D, /Meeus constant term:\s+([\d.]+) km/, 'Meeus constant'),
    meeus_constant_ppm: pick(D, /Meeus constant term:\s+[\d.]+ km\s+\((-?\d+) ppm\)/, 'Meeus constant ppm'),
  };

  // ── the planetary laboratory ──
  const P = run('planetary');
  const forceModel = (label, re) => {
    for (const l of P) { const m = l.match(re); if (m) return { label, apsidal_days: num(m[1]), nodal_days: num(m[2]), lat_main_deg: num(m[3]), lat_main_pct_of_meeus: num(m[4]) }; }
    throw new Error(`PART A row missing: ${label}`);
  };
  const planetary = {
    // the protocol as the laboratory PRINTS it ("planetary laboratory v2: 600 yr at dt=0.02 d — 8 bodies + Earth J2")
    run: { years: pick(P, /^planetary laboratory v\d+: ([\d.]+) yr at dt=/, 'the planetary run length'), step_days: pick(P, /^planetary laboratory v\d+: [\d.]+ yr at dt=([\d.]+) d/, 'the planetary run step'), bodies: '8 + Earth J2' },
    force_models: [
      forceModel('base3', /^\s*base3 \(D1\)\s+apsidal ([\d.]+) d\s+nodal ([\d.]+) d\s+lat-main ([\d.]+)° \(([\d.]+)% of Meeus\)/),
      forceModel('base3_j2', /^\s*base3 \+ J2\s+apsidal ([\d.]+) d\s+nodal ([\d.]+) d\s+lat-main ([\d.]+)° \(([\d.]+)% of Meeus\)/),
      forceModel('eight_body_j2', /^\s*8-body \+ J2\s+apsidal ([\d.]+) d\s+nodal ([\d.]+) d\s+lat-main ([\d.]+)° \(([\d.]+)% of Meeus\)/),
    ],
    flattening_lp_minus_f: { derived_micro_deg: pick(P, /Lp [−-] F amplitude:\s+(\d+)e-6°/, 'Lp − F derived'), meeus_micro_deg: pick(P, /Lp [−-] F amplitude:\s+\d+e-6°\s+\(Meeus (\d+)/, 'Lp − F Meeus') },
    a1_at_meeus_rate: { derived_micro_deg: pick(P, /A1 at Meeus rate:\s+(\d+)e-6°/, 'A1'), meeus_micro_deg: pick(P, /A1 at Meeus rate:\s+\d+e-6°\s+\(Meeus (\d+)/, 'A1 Meeus') },
    joint_lsq_family: {
      venus_micro_deg: pick(P, /Lp \+ ϖ [−-] 2λ_V\s*:\s+(\d+)e-6°/, 'family V'),
      mars_micro_deg: pick(P, /Lp \+ ϖ [−-] 2λ_Ma\s*:\s+(\d+)e-6°/, 'family Ma'),
      jupiter_a2_micro_deg: pick(P, /Lp \+ ϖ [−-] 2λ_J\s*:\s+(\d+)e-6°/, 'family J (A2)'),
      jupiter_a2_meeus_micro_deg: pick(P, /Lp \+ ϖ [−-] 2λ_J\s*:\s+\d+e-6°\s+\(A2 [—-] Meeus (\d+)\)/, 'A2 Meeus'),
      saturn_micro_deg: pick(P, /Lp \+ ϖ [−-] 2λ_Sa\s*:\s+(\d+)e-6°/, 'family Sa'),
    },
  };
  planetary.flattening_lp_minus_f.match_pct = 100 * planetary.flattening_lp_minus_f.derived_micro_deg / planetary.flattening_lp_minus_f.meeus_micro_deg;
  planetary.joint_lsq_family.jupiter_a2_vs_meeus_pct = 100 * planetary.joint_lsq_family.jupiter_a2_micro_deg / planetary.joint_lsq_family.jupiter_a2_meeus_micro_deg;

  // ── the T² budget ──
  const B = run('budget');
  const budget = {
    meeus_lp_t2_arcsec_per_cy2: pick(B, /Meeus Lp T² \(of date\):\s+(-?[\d.]+)/, 'Meeus T²'),
    framework_tidal_arcsec_per_cy2: pick(B, /framework tidal.*:\s+(-?[\d.]+)/, 'tidal'),
    shipped_remainder_arcsec_per_cy2: pick(B, /shipped remainder \(K_PL anchor\):\s+\+?(-?[\d.]+)/, 'remainder'),
    planetary_arcsec_per_cy2: pick(B, /planetary perturbations:\s+\+?(-?[\d.]+)/, 'planetary part'),
    earth_figure_arcsec_per_cy2: pick(B, /Earth figure \(J2\):\s+\+?(-?[\d.]+)/, 'figure part'),
    frame_arcsec_per_cy2: pick(B, /frame \(ṗ_A T², of-date bridge\):\s+\+?(-?[\d.]+)/, 'frame part'),
    parts_sum_arcsec_per_cy2: pick(B, /^\s*sum:\s+\+?(-?[\d.]+)/, 'sum'),
    residual_arcsec_per_cy2: pick(B, /residual vs shipped remainder:\s+\+?(-?[\d.]+)/, 'residual'),
    gamma_embedded_in_meeus_arcsec_per_cy2: pick(B, /Γ embedded in Meeus's polynomial = (-?[\d.]+)/, 'Γ embedded'),
  };

  // ── the Laplace tilt's candidate re-solve (plan 78 A) ──
  const L = run('laplace');
  const candidates = [];
  for (const l of L) {
    const m = l.match(/^\s{2}(\S.*?)\s{2,}([\d.]+)″\s+\(\s*(-?[\d.]+) %\)\s+ELP ([+−-][\d.]+)\s+JPL ([+−-][\d.]+)/);
    if (m) candidates.push({ label: m[1].trim(), tilt_arcsec: num(m[2]), vs_shipped_pct: num(m[3]), minus_elp_arcsec: num(m[4]), minus_jpl_arcsec: num(m[5]) });
  }
  if (candidates.length < 4) throw new Error(`Laplace candidates: ${candidates.length} rows parsed`);
  const laplace = {
    shipped_tilt_arcsec: pick(L, /state at J2000: θ ([\d.]+)″/, 'θ at J2000'),
    referees: { elp_arcsec: pick(L, /the referee: ELP ([\d.]+)″/, 'ELP referee'), jpl_arcsec: pick(L, /JPL ([\d.]+)″, resolution/, 'JPL referee'), resolution_arcsec: pick(L, /resolution ([\d.]+)″/, 'resolution') },
    candidates,
    candidate_min_arcsec: Math.min(...candidates.map((c) => c.tilt_arcsec)),
    candidate_max_arcsec: Math.max(...candidates.map((c) => c.tilt_arcsec)),
  };

  return { amplitudes, distance, planetary, budget, laplace };
}

// ── compare / write ──────────────────────────────────────────────────────────────────────────────
const payload = measure();

const flatten = (o, p = '', out = {}) => {
  if (Array.isArray(o)) o.forEach((v, i) => flatten(v, `${p}[${i}]`, out));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) flatten(v, p ? `${p}.${k}` : k, out);
  else out[p] = o;
  return out;
};

let recorded = null;
try { recorded = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch { /* first write */ }

let diverged = 0;
if (recorded) {
  const a = flatten({ amplitudes: recorded.amplitudes, distance: recorded.distance, planetary: recorded.planetary, budget: recorded.budget, laplace: recorded.laplace });
  const b = flatten(payload);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!Object.is(a[k], b[k])) { diverged++; if (diverged <= 12) console.log(`  DIVERGED   ${k}: recorded ${a[k]}, computed ${b[k]}`); }
  }
}

console.log('DERIVED MOON — the laboratories\' readings');
console.log('='.repeat(74));
console.log(`  longitude top ${payload.amplitudes.longitude_top_match.n}: mean ${payload.amplitudes.longitude_top_match.mean_pct.toFixed(2)} %, max |dev| ${payload.amplitudes.longitude_top_match.max_abs_deviation_pct.toFixed(2)} %; latitude main ${payload.amplitudes.latitude_main_match_pct} %; distance ${payload.distance.weighted_recovery_pct} %`);
console.log(`  equation of centre identity ${payload.amplitudes.equation_of_centre.ppm.toFixed(1)} ppm; osculating i ${payload.amplitudes.osculating_i_swing_deg.min}–${payload.amplitudes.osculating_i_swing_deg.max}°`);
console.log(`  Lp − F ${payload.planetary.flattening_lp_minus_f.derived_micro_deg} vs Meeus ${payload.planetary.flattening_lp_minus_f.meeus_micro_deg} µ° (${payload.planetary.flattening_lp_minus_f.match_pct.toFixed(1)} %); A2 joint LSQ ${payload.planetary.joint_lsq_family.jupiter_a2_micro_deg} vs Meeus ${payload.planetary.joint_lsq_family.jupiter_a2_meeus_micro_deg} µ° (${payload.planetary.joint_lsq_family.jupiter_a2_vs_meeus_pct.toFixed(0)} %)`);
console.log(`  T² budget residual ${payload.budget.residual_arcsec_per_cy2}″/cy²; Laplace tilt ${payload.laplace.shipped_tilt_arcsec}″ (ELP ${payload.laplace.referees.elp_arcsec}, JPL ${payload.laplace.referees.jpl_arcsec}), candidates ${payload.laplace.candidate_min_arcsec}–${payload.laplace.candidate_max_arcsec}″`);

if (WRITE) {
  const artifact = {
    _description: 'The derived Moon\'s laboratory readings — GENERATED by tools/verify/derived-moon-lab.js --write: what the four live amplitude laboratories under tools/explore and the Laplace tilt\'s candidate re-solve PRINT, parsed by fixed labels, so the derived-Moon page and doc 66 read a record instead of typing a reading. The equation-of-centre identity is arithmetic on the laboratory\'s own e_M; nothing else is computed here. laplace-anchor-three-referees.cjs is not run (a local Horizons cache); its reading is doc 111 §1.43\'s.',
    ...payload,
    inputs: buildInputsBlock('node tools/verify/derived-moon-lab.js --write', INPUT_FILES),
  };
  fs.writeFileSync(OUT, JSON.stringify(artifact, null, 2) + '\n');
  console.log(`\n  wrote ${path.relative(ROOT, OUT)}${recorded ? ` (${diverged} value(s) changed)` : ' (first write)'}`);
} else if (!recorded) {
  console.log(`\n  ✗ ${path.relative(ROOT, OUT)} does not exist — run with --write`);
  process.exit(1);
} else if (diverged) {
  console.log(`\n  ✗ ${diverged} value(s) diverge from the record — re-run with --write after a model or laboratory change`);
  process.exit(1);
} else {
  console.log('\n  ✓ the record reproduces');
}
