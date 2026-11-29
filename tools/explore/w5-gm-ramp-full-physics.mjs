#!/usr/bin/env node
// W5 with the FULL physics on — the mass-scaling exponent of the REAL system (doc 109 §14).
//
// W5 (w5-gm-ramp.mjs, frozen — the explore folder's rule: supersede, never edit) measured the
// 405-kyr beat's solar-mass exponent NEWTON ONLY: 1.153 ± 0.002, reproduced in REBOUND at 1.160. The
// REBOUND leg's absolute period then exposed what that scope leaves out: GR and the Earth–Moon
// quadrupole add ~0.107 ″/yr to g₂ (the Venus–Earth mode), and under adiabatic solar mass loss both
// terms scale as M⁴ (n ∝ M², a ∝ 1/M: GR's advance ∝ (GM)^{3/2} a^{-5/2}, the quadrupole's ∝ n (a_M/a)²)
// — the record's own "1 + 3f" rule (plan 04's table; g₂ measured 1.035 with GR alone). So the real
// system's exponent is steeper than the Newtonian one, and this script measures it with W5's exact
// protocol, the two terms switched ON:
//
//   t ∈ [0, 4.0] Myr        M = M₀                (window W0)
//   t ∈ [4.0, 4.5] Myr      smootherstep M₀ → (1 − δ)·M₀   (the in-flight ramp)
//   t ∈ [4.5, 8.5] Myr      M = (1 − δ)·M₀        (window W1)
//
// WH order 2, dt 2 d, 9 bodies from the Horizons J2000 seed (j2000-state.mjs), gr: true (the 1PN
// Sun–planet term reads the ramped GM☉ in flight — makeWH's GM_S), the lunar quadrupole on Earth as
// lattice-long-window-test.mjs applies it ((3/4) q̃ a_EM² × the calibrated effective factor, reading
// the ramped GM☉ through its GMS argument); elements sampled every 200 yr; NAFF per window by the
// campaign's naff-frequencies.mjs; a constant-mass TWIN of the same physics removes the natural
// window-to-window wander (controlled ratio R = (f1/f0)_ramp ÷ (f1/f0)_twin).
//
// PRE-REGISTERED PREDICTION (tools/explore/w5-g2-shift-attribution.py, composed at first order from
// the engine's mode table and W5's Newtonian exponents, written BEFORE this run): the g₂ − g₅ beat
// responds as M^(1.258) (Newtonian 1.161), g₂ as M^(1.044) (plan 04's GR-only 1.035), g₅ unchanged at
// M^(0.883). A result outside ±0.02 of 1.258 on the beat is a finding about the composition.
//
// Usage:
//   node tools/explore/w5-gm-ramp-full-physics.mjs --run        # ramp run, full physics (~2 h)
//   node tools/explore/w5-gm-ramp-full-physics.mjs --run-ref    # constant-mass twin, full physics (~2 h)
//   node tools/explore/w5-gm-ramp-full-physics.mjs --analyze    # NAFF + controlled exponents
//   W5_FULL_SPAN_SCALE=0.05 node … --run --run-ref --analyze    # a pipeline smoke on 5 % of the span (minutes; lines unresolved)
// Dumps: tools/explore/w5-full-{w0,w1}{,-ref}.local.json + NAFF mode tables (gitignored).

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { makeWH } from './nbody-wh.mjs';
import { HZ, GM_SUN, NAMES, gmOf, LUNAR_QUAD_EFFECTIVE_FACTOR } from './j2000-state.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const TL = createRequire(ROOT + 'package.json')(ROOT + 'tools/lib/constants.js');

const YR = 365.25 * 86400;
const DT = 2 * 86400;
const DELTA = parseFloat(process.env.W5_DELTA || '0.01');
const SCALE = parseFloat(process.env.W5_FULL_SPAN_SCALE || '1');   // < 1 = pipeline smoke only
const T_RAMP0 = 4.0e6 * YR * SCALE, T_RAMP1 = 4.5e6 * YR * SCALE, T_END = 8.5e6 * YR * SCALE;
const CADENCE_YR = 200;
const D2R = Math.PI / 180;
const LASKAR_G = { g1: 5.59, g2: 7.452, g3: 17.368, g4: 17.916, g5: 4.257452, g6: 28.2450, g7: 3.087951, g8: 0.673021 };
const PREDICTED = { beat: 1.258, g2: 1.044, g5: 0.883, tolerance: 0.02 };

const smoother = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));
const gmSunOfT = (tSec) => GM_SUN * (1 - DELTA * smoother((tSec - T_RAMP0) / (T_RAMP1 - T_RAMP0)));

// The lunar-quadrupole force exactly as lattice-long-window-test.mjs applies it (Earth only, index 2):
// coefficient (3/4)·q̃·a_EM² × the calibrated effective factor, times the GM☉ in force at the step.
const Q_TILDE_EM = TL.MASS_RATIO_EARTH_MOON / ((TL.MASS_RATIO_EARTH_MOON + 1) ** 2);
const QUAD_K_EM = (3 / 4) * Q_TILDE_EM * TL.moonDistance * TL.moonDistance * LUNAR_QUAD_EFFECTIVE_FACTOR;
const EARTH_PLANET_I0 = NAMES.indexOf('earth');
const lunarQuadForce = (r, v, t, GMS, i) => {
  if (i !== EARTH_PLANET_I0) return [0, 0, 0];
  const r2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
  const k = -GMS * QUAD_K_EM / (r2 * r2 * Math.sqrt(r2));
  return [k * r[0], k * r[1], k * r[2]];
};

function seed() {
  const gms = [GM_SUN, ...NAMES.map(gmOf)], n = gms.length;
  const st = [{ r: [0, 0, 0], v: [0, 0, 0] }, ...NAMES.map((p) => ({ r: HZ[p].slice(0, 3), v: HZ[p].slice(3, 6) }))];
  const M = gms.reduce((s, x) => s + x, 0);
  const rB = [0, 1, 2].map((c) => st.reduce((s, b, i) => s + gms[i] * b.r[c], 0) / M);
  const vB = [0, 1, 2].map((c) => st.reduce((s, b, i) => s + gms[i] * b.v[c], 0) / M);
  const Y0 = new Float64Array(6 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { Y0[3 * i + c] = st[i].r[c] - rB[c]; Y0[3 * n + 3 * i + c] = st[i].v[c] - vB[c]; }
  return { gms, Y0 };
}

function oscul(r, v, mu) {
  const hv = [r[1] * v[2] - r[2] * v[1], r[2] * v[0] - r[0] * v[2], r[0] * v[1] - r[1] * v[0]];
  const rn = Math.hypot(...r);
  const ev = [0, 1, 2].map((c) => (v[(c + 1) % 3] * hv[(c + 2) % 3] - v[(c + 2) % 3] * hv[(c + 1) % 3]) / mu - r[c] / rn);
  const hn = Math.hypot(...hv), inc = Math.acos(hv[2] / hn);
  const Om = Math.atan2(hv[0], -hv[1]);
  const en = Math.hypot(...ev);
  let om = Math.acos(Math.max(-1, Math.min(1, (Math.cos(Om) * ev[0] + Math.sin(Om) * ev[1]) / en)));
  if (ev[2] < 0) om = 2 * Math.PI - om;
  if (inc < 1e-6) om = Math.atan2(ev[1], ev[0]) - Om;
  const a = 1 / (2 / rn - (v[0] ** 2 + v[1] ** 2 + v[2] ** 2) / mu);
  return { w: (Om + om) / D2R, Om: Om / D2R, e: en, inc: inc / D2R, a };
}

const mkStore = () => ({ t: [], gm: [], elements: Object.fromEntries(NAMES.map((k) => [k, { w: [], Om: [], e: [], inc: [], a: [] }])) });
const label = (w, ref) => `full-${w}${ref ? '-ref' : ''}${SCALE === 1 ? '' : `-s${Math.round(SCALE * 1000)}`}`;

function run(ref = false) {
  const { gms, Y0 } = seed();
  const sim = makeWH({ gms, Y0, dt: DT, gr: true, order: 2, extraForces: [lunarQuadForce], gmSunOfT: ref ? null : gmSunOfT });
  const stepsPerSample = Math.round(CADENCE_YR * YR / DT);
  const nSamples = Math.floor(T_END / (CADENCE_YR * YR));
  const w0 = mkStore(), w1 = mkStore();
  const t0 = Date.now();
  for (let s = 0; s <= nSamples; s++) {
    if (s > 0) sim.step(stepsPerSample);
    const tYr = sim.t / YR;
    const store = tYr <= T_RAMP0 / YR ? w0 : tYr >= T_RAMP1 / YR ? w1 : null;
    if (store) {
      store.t.push(tYr); store.gm.push(sim.gm / GM_SUN);
      NAMES.forEach((p, i) => { const { r, v } = sim.helio(i + 1); const o = oscul(r, v, sim.gm + gms[i + 1]); const E = store.elements[p]; E.w.push(o.w); E.Om.push(o.Om); E.e.push(o.e); E.inc.push(o.inc); E.a.push(o.a); });
    }
    if (s % 500 === 0) process.stdout.write(`\r${ref ? 'twin' : 'ramp'} ${(tYr / 1e6).toFixed(2)} Myr  (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
  }
  for (const [w, S] of [['w0', w0], ['w1', w1]]) {
    const lab = label(w, ref);
    const tBase = S.t[0];
    const out = { years: Math.round(S.t[S.t.length - 1] - tBase), integrator: 'wh', dt: DT / 86400, gr: 1, lunarQuadrupole: { qTilde: Q_TILDE_EM, aEmKm: TL.moonDistance, effectiveFactor: LUNAR_QUAD_EFFECTIVE_FACTOR }, frame: 'ecliptic', sampleDays: CADENCE_YR * 365.25, gmOverGm0: S.gm[0], t: S.t.map((y) => y - tBase), elements: {} };
    for (const k of NAMES) { const { a, ...rest } = S.elements[k]; out.elements[k] = rest; }
    writeFileSync(`${HERE}w5-${lab}.local.json`, JSON.stringify(out));
    const aM = Object.fromEntries(NAMES.map((k) => [k, S.elements[k].a.reduce((s2, a2, i2) => s2 + a2 * S.gm[i2], 0) / S.t.length]));
    writeFileSync(`${HERE}w5-${lab}-am.local.json`, JSON.stringify({ gmOverGm0: S.gm[0], meanAMkm: aM }));
    console.log(`\nwrote w5-${lab}.local.json (${S.t.length} samples, M/M0 = ${S.gm[0]})`);
  }
}

function analyze() {
  const labels = [label('w0'), label('w1'), label('w0', true), label('w1', true)];
  for (const lab of labels) {
    if (!existsSync(`${HERE}w5-${lab}.local.json`)) { console.error(`missing w5-${lab}.local.json — run --run and --run-ref first`); process.exit(1); }
    if (!existsSync(`${HERE}w5-${lab}-modes.local.json`))
      execFileSync('node', [`${HERE}naff-frequencies.mjs`, `file=${HERE}w5-${lab}.local.json`, 'terms=8', `out=${HERE}w5-${lab}-modes.local.json`], { stdio: 'ignore' });
  }
  const modes = (lab) => JSON.parse(readFileSync(`${HERE}w5-${lab}-modes.local.json`, 'utf8')).modes;
  const M0 = modes(labels[0]), M1 = modes(labels[1]), R0 = modes(labels[2]), R1 = modes(labels[3]);
  const A0 = JSON.parse(readFileSync(`${HERE}w5-${labels[0]}-am.local.json`, 'utf8'));
  const A1 = JSON.parse(readFileSync(`${HERE}w5-${labels[1]}-am.local.json`, 'utf8'));
  const asy = (m) => m.omegaRadPerYr / D2R * 3600, amp = (m) => Math.hypot(m.re, m.im);
  const nearestG = (f) => Object.entries(LASKAR_G).reduce((b, [k2, v2]) => (Math.abs(f - v2) < Math.abs(f - b[1]) ? [k2, v2] : b), ['?', 1e9])[0];
  const match = (table, f) => table.reduce((b, m) => (Math.abs(asy(m) - f) < Math.abs(asy(b) - f) ? m : b), table[0]);
  const lnR = Math.log(1 - DELTA);
  console.log(`W5, full physics (1PN + lunar quadrupole), δ = ${DELTA}${SCALE === 1 ? '' : ` — SMOKE on ${SCALE} of the span, lines unresolved`}`);
  console.log('controlled: R = (f1/f0)_ramp ÷ (f1/f0)_twin; exponent = ln R / ln(1 − δ)\n');
  console.log('planet    leading mode   f(W0) ″/yr   f(W1) ″/yr   R (controlled)   exponent');
  const lead = {};
  for (const p of NAMES) {
    const m0 = M0[p].z[0];
    const m1 = match(M1[p].z, asy(m0) * (1 - DELTA));
    const r0 = match(R0[p].z, asy(m0)), r1 = match(R1[p].z, asy(m0));
    const R = (asy(m1) / asy(m0)) / (asy(r1) / asy(r0));
    lead[p] = { f0: asy(m0), f1: asy(m1), r0: asy(r0), r1: asy(r1) };
    console.log(`${p.padEnd(9)} ${nearestG(asy(m0)).padEnd(12)} ${asy(m0).toFixed(6).padStart(11)} ${asy(m1).toFixed(6).padStart(12)} ${R.toFixed(7).padStart(14)} ${(Math.log(R) / lnR).toFixed(4).padStart(10)}   amp ratio ${(amp(m1) / amp(m0)).toFixed(5)}`);
  }
  const b0 = lead.venus.f0 - lead.jupiter.f0, b1 = lead.venus.f1 - lead.jupiter.f1;
  const c0 = lead.venus.r0 - lead.jupiter.r0, c1 = lead.venus.r1 - lead.jupiter.r1;
  const Rb = (b1 / b0) / (c1 / c0);
  const expBeat = Math.log(Rb) / lnR;
  const expG2 = Math.log((lead.venus.f1 / lead.venus.f0) / (lead.venus.r1 / lead.venus.r0)) / lnR;
  const expG5 = Math.log((lead.jupiter.f1 / lead.jupiter.f0) / (lead.jupiter.r1 / lead.jupiter.r0)) / lnR;
  console.log(`\ng2 − g5 beat: ${b0.toFixed(6)} → ${b1.toFixed(6)} ″/yr (W0 period ${(1296000 / b0 / 1000).toFixed(2)} kyr); controlled R ${Rb.toFixed(7)}`);
  console.log(`EXPONENTS (full physics): beat ${expBeat.toFixed(4)}   g2 ${expG2.toFixed(4)}   g5 ${expG5.toFixed(4)}`);
  console.log(`PREDICTED (first order, pre-registered): beat ${PREDICTED.beat}   g2 ${PREDICTED.g2}   g5 ${PREDICTED.g5}   → beat ${Math.abs(expBeat - PREDICTED.beat) <= PREDICTED.tolerance ? 'INSIDE' : 'OUTSIDE'} ±${PREDICTED.tolerance}`);
  console.log(`Newtonian reference: W5 1.153 ± 0.002, REBOUND 1.160`);
  console.log(`\nadiabatic invariant (windowed-mean a·M, W1/W0; prediction 1):`);
  for (const p of NAMES) console.log(`  ${p.padEnd(9)} ${(A1.meanAMkm[p] / A0.meanAMkm[p]).toFixed(9)}`);
}

const args = process.argv.slice(2);
if (!args.length) console.log('usage: --run | --run-ref | --analyze (combinable)');
if (args.includes('--run')) run(false);
if (args.includes('--run-ref')) run(true);
if (args.includes('--analyze')) analyze();
