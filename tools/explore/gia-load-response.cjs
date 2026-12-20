#!/usr/bin/env node
/**
 * Plan 67 piece A — the GIA channel as a LOAD RESPONSE on the cited degree-2 load Love numbers, measured on the
 * model's own ice proxy before any shipped line moves. Print-only; frozen research one-off (its result lives in
 * holisticuniverse plan 67 §10; named there and in 3d doc 111 §1.59).
 *
 *   δJ₂(t)/J₂₀ = c · (L ∗ h)(t),   h(t) = (1 + k_e) δ(t) + (k_f − k_e) · (1/τ) e^{−t/τ}
 *
 * L(t) the ice above present in metres of sea-level equivalent from the channel's own proxy (plan 26: the three
 * LR04 regimes in their windows, the 405-kyr line out, the inventory's 120-m LGM swing as the ‰ → m rule),
 * c = −(ρ_w A_ocean / M⊕) · G / J₂₀ the rigid-Earth response per metre with G = ⟨P₂⟩ice − ⟨P₂⟩ocean,
 * k_e = −0.24, k_f = −0.98 (Farhat, Laskar & Boué 2022; plan 49 §1), τ SOLVED on the observed J̇₂ (Cox & Chao 2002).
 * The referee's numbers: @essrt/reference GIA_FARHAT_2022. Rules: plan 67 §2 (R1, R4, R5).
 *
 * Measured 2026-12-14: the anchor pins τ to ~1 kyr at every geometry and Love-number variant (the form's J̇₂ today
 * peaks at 7× the observed near τ = 13 kyr), so the glacial cycle leaves ~2 % of the rigid response — R1 and R4
 * FAIL; a one-mode Earth pinned to today's J̇₂ cannot carry the referee's cycle (plan 67 §10).
 *
 *   node tools/explore/gia-load-response.cjs
 */
'use strict';
const { createModel, DEFAULT_CONSTANTS: K, FITTED_COEFFICIENTS: F, REFERENCE_DATA } = require('@essrt/physics');
const { GIA_FARHAT_2022 } = require('@essrt/reference').publishedCurves;
const { evalClimateL1OrbitalPermil } = require('../../packages/physics/src/climate/l1-orbital.cjs');

// ── constants (cited) ──
const RHO_W = 1000, A_OCEAN_M2 = 3.619e14;      // Eakins & Sharman 2010 (NOAA): 361.9 × 10⁶ km²
const M_EARTH_KG = 5.9722e24;                   // IAU 2015 nominal GM⊕ / CODATA G
const J2 = K.physicalConstants.earthJ2, J2DOT = REFERENCE_DATA.giaCoxChaoPeltier.dJ2DtPerYr;   // 1.0826e-3; −2.7e-11 /yr (Cox & Chao 2002 — a citation since plan 69)
const ALPHA0 = K.physicalConstants.earthMoiFactorJ2000, J2_TO_ALPHA = 2;   // dα/dt = J̇₂ / 2 — the RETIRED channel's factor this instrument measured against (plan 69; doc 109 §23.3); this frozen instrument's own record since the key left astro-reference.json (plan 69 F3)
const K_E = -0.24, K_F = -0.98;                 // degree-2 load Love numbers, elastic and fluid (Farhat 2022)
const INV = K.deepTime.iceInventory;
const dJ2relPerDAlphaRel = J2 / (J2_TO_ALPHA * ALPHA0);   // Δα/α₀ = (δJ₂/J₂) · J₂/(2α₀)
const dayMsPerJ2rel = 86400e3 * dJ2relPerDAlphaRel;       // ms of day per unit of δJ₂/J₂

// ── the ocean's mean P₂ from a latitude-band ocean-fraction table (approximate; a cited mask before any shipped form) ──
const OCEAN_FRACTION_BY_BAND = [ // [latFrom, latTo, fraction] (north positive)
  [80, 90, 0.93], [70, 80, 0.71], [60, 70, 0.29], [50, 60, 0.43], [40, 50, 0.48], [30, 40, 0.57], [20, 30, 0.62], [10, 20, 0.74], [0, 10, 0.77],
  [-10, 0, 0.76], [-20, -10, 0.78], [-30, -20, 0.77], [-40, -30, 0.89], [-50, -40, 0.97], [-60, -50, 0.99], [-70, -60, 0.90], [-80, -70, 0.25], [-90, -80, 0.0],
];
const P2 = (latDeg) => { const s = Math.sin(latDeg * Math.PI / 180); return (3 * s * s - 1) / 2; };
let num = 0, den = 0;
for (const [a, b, f] of OCEAN_FRACTION_BY_BAND) { const mid = (a + b) / 2, area = Math.sin(b * Math.PI / 180) - Math.sin(a * Math.PI / 180); num += f * area * P2(mid); den += f * area; }
const P2_OCEAN = num / den;

// ── the proxy: the chain's windowed, unlagged line sums (the chain's own arguments, deltat/deep-time-chain.js) ──
const REG = F.CLIMATE_FORMULA_COEFFS.regimes;
const JOIN = 50, EXCL = 400;
const keep = (c) => c.period_kyr <= EXCL;
const set = ['lr04-post-mpt', 'lr04-inhg-mpt', 'lr04-pre-inhg'].map((k) => ({ l1Terms: REG[k].L1.filter(keep), yStdDenormalization: REG[k].denormalization.y_std, windowKyr: REG[k].window_kyr }));
const smoothstep = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const weight = (i, age) => { const [lo, hi] = set[i].windowKyr; let v = 1; if (i > 0) v *= smoothstep((age - lo + JOIN) / (2 * JOIN)); if (i < set.length - 1) v *= 1 - smoothstep((age - hi + JOIN) / (2 * JOIN)); else v *= 1 - smoothstep((age - hi) / (2 * JOIN)); return v; };
const todayPermil = evalClimateL1OrbitalPermil(2000, set[0]);
const orbitalPermilAt = (year) => { const age = (2000 - year) / 1000; let v = 0, w = 0; for (let i = 0; i < set.length; i++) { const wi = weight(i, age); if (wi > 0) { v += wi * evalClimateL1OrbitalPermil(year, set[i]); w += wi; } } return v + (1 - w) * todayPermil; };
let lo = Infinity, hi = -Infinity;
for (let kyr = 0; kyr <= 800; kyr++) { const v = evalClimateL1OrbitalPermil(2000 - kyr * 1000, set[0]); if (v < lo) lo = v; if (v > hi) hi = v; }
const permilPerMetre = (hi - lo) / INV.lgmSeaLevelDropM;
const nhM = INV.greenlandSeaLevelM, antM = INV.presentIceSeaLevelM - INV.greenlandSeaLevelM;
const baselinePermilAt = (year) => { const ma = (2000 - year) / 1e6; return -permilPerMetre * (nhM * smoothstep((ma - INV.nhGlaciationOnsetMa) / INV.nhGlaciationWidthMyr) + antM * smoothstep((ma - INV.eotMa) / INV.eotWidthMyr)); };
const vAt = (year) => orbitalPermilAt(year) + baselinePermilAt(year);
const v2000 = vAt(2000);
const iceMetresAbovePresentAt = (year) => (vAt(year) - v2000) / permilPerMetre;   // + = more ice than today

// ── the grid: 3.6 Myr before J2000 to J2000, 50-yr step; the response by recursion ──
const STEP_KYR = 0.05, SPAN_KYR = 3600;
const N = Math.round(SPAN_KYR / STEP_KYR);
const ages = new Float64Array(N + 1), L = new Float64Array(N + 1);
for (let i = 0; i <= N; i++) { ages[i] = SPAN_KYR - i * STEP_KYR; L[i] = iceMetresAbovePresentAt(2000 - ages[i] * 1000); }
const idxOfAge = (ageKyr) => Math.round((SPAN_KYR - ageKyr) / STEP_KYR);
/** the response R(t) = (1+k_e) L + (k_f − k_e) · I(t), I the exponentially weighted past of L (unit kernel) */
function response(tauKyr, kE = K_E, kF = K_F) {
  const R = new Float64Array(N + 1); const a = Math.exp(-STEP_KYR / tauKyr); let I = L[0];   // start relaxed on the first sample
  for (let i = 0; i <= N; i++) { if (i > 0) I = a * I + (1 - a) * L[i]; R[i] = (1 + kE) * L[i] + (kF - kE) * I; }
  return R;
}
const cPerMetre = (G) => -(RHO_W * A_OCEAN_M2 / M_EARTH_KG) * G / J2;   // δJ₂/J₂ per metre of SLE moved from the ocean onto the ice
const j2dotRelAt = (R, G, i) => cPerMetre(G) * (R[i + 1] - R[i - 1]) / (2 * STEP_KYR * 1000);   // per year (ages run backward: R[i+1] is younger)

// ── τ solved on J̇₂ ──
const target = J2DOT / J2;   // observed J̇₂/J₂ per year
function j2dotTodayRel(tau, G, kE, kF) { const R = response(tau, kE, kF); return cPerMetre(G) * (R[N] - R[N - 1]) / (STEP_KYR * 1000); }
function solveTau(G, kE = K_E, kF = K_F) {
  const taus = []; for (let x = Math.log10(0.3); x <= Math.log10(500); x += 0.02) taus.push(10 ** x);
  const f = taus.map((t) => j2dotTodayRel(t, G, kE, kF) - target);
  const roots = [];
  for (let i = 1; i < taus.length; i++) if (Math.sign(f[i]) !== Math.sign(f[i - 1])) { let a = taus[i - 1], b = taus[i], fa = f[i - 1]; for (let k = 0; k < 60; k++) { const m = Math.sqrt(a * b), fm = j2dotTodayRel(m, G, kE, kF) - target; if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; } roots.push(Math.sqrt(a * b)); }
  const vals = taus.map((t, i) => f[i] + target);
  return { roots, minJ2dot: Math.min(...vals), maxJ2dot: Math.max(...vals), atTau: [taus[vals.indexOf(Math.min(...vals))], taus[vals.indexOf(Math.max(...vals))]] };
}

// ── the stages and the verdicts ──
const m = createModel();
const shipped = (y) => m.lunisolar.ellipticityRatioOfDateAtYear(y) - 1;
const STAGES = [['LGM −18 ka', 18], ['LGM −22 ka', 22], ['MIS 5e −123 ka', 123], ['MIS 6 −138 ka', 138], ['MIS 7e −238 ka', 238]];
const pct = (x) => (x * 100).toFixed(4) + ' %';
function report(label, G, kE, kF, tau) {
  const R = response(tau, kE, kF), c = cPerMetre(G), r0 = R[N];
  const d = (ageKyr) => c * (R[idxOfAge(ageKyr)] - r0);
  let mean3 = 0, n3 = 0, mn = [Infinity, 0], mx = [-Infinity, 0];
  for (let i = idxOfAge(3000); i <= N; i++) { const v = c * (R[i] - r0); mean3 += v; n3++; if (ages[i] <= 1000) { if (v < mn[0]) mn = [v, ages[i]]; if (v > mx[0]) mx = [v, ages[i]]; } }
  mean3 /= n3;
  const lgm = d(18), e5 = d(123);
  const ratioLgm = lgm / (GIA_FARHAT_2022.stages[0].permil / 1000), ratio5e = e5 / (GIA_FARHAT_2022.stages[1].permil / 1000);
  const meanBand = GIA_FARHAT_2022.meanLast3MyrPermil.map((x) => x / 1000);
  const R1 = ratioLgm >= 0.5 && ratioLgm <= 2 && ratio5e >= 0.5 && ratio5e <= 2;
  const R4 = mean3 <= meanBand[1] * 0.5 && mean3 >= meanBand[0] * 2;
  console.log(`\n── ${label}: G ${G.toFixed(3)}, k_e ${kE}, k_f ${kF}, τ ${tau.toFixed(2)} kyr ──`);
  console.log(`  rigid per metre ${c.toExponential(3)} → the 120-m LGM rigid ${pct(c * 120)}; elastic at once ${pct(c * 120 * (1 + kE))}; fully relaxed ${pct(c * 120 * (1 + kF))}`);
  for (const [name, age] of STAGES) console.log(`  ${name.padEnd(16)} new ${pct(d(age)).padStart(11)}   shipped ${pct(shipped(2000 - age * 1000)).padStart(11)}   ice above present ${L[idxOfAge(age)].toFixed(1).padStart(7)} m`);
  console.log(`  last Myr: min ${pct(mn[0])} at −${mn[1].toFixed(2)} ka, max ${pct(mx[0])} at −${mx[1].toFixed(2)} ka, p-p ${pct(mx[0] - mn[0])} → day swing ${(dayMsPerJ2rel * (mx[0] - mn[0])).toFixed(0)} ms (shipped 49 ms; referee ~0.2 % ≈ ${(dayMsPerJ2rel * 0.002).toFixed(0)} ms)`);
  console.log(`  3-Myr mean ${pct(mean3)} (referee [${pct(meanBand[0])}, ${pct(meanBand[1])}])`);
  console.log(`  R1: LGM ratio new/referee ${ratioLgm.toFixed(3)}, MIS 5e ${ratio5e.toFixed(3)} → ${R1 ? 'PASS' : 'FAIL'};  R4: ${R4 ? 'PASS' : 'FAIL'}`);
  console.log('  R5 Holocene ladder (J̇₂/J₂ per yr → the channel\'s dLOD/dt in ms/cy):');
  for (const age of [20, 15, 10, 5, 2, 1, 0.5, 0]) { const i = idxOfAge(age); const jd = i >= N ? (R[N] - R[N - 1]) / (STEP_KYR * 1000) * c : j2dotRelAt(R, G, i); console.log(`    −${String(age).padStart(4)} ka: ${jd.toExponential(3)} /yr → ${(dayMsPerJ2rel * jd * 100).toFixed(2)} ms/cy`); }
  return { lgm, e5, mean3, ratioLgm, ratio5e, R1, R4, pp: mx[0] - mn[0] };
}

console.log(`Observed J̇₂/J₂ ${target.toExponential(3)} /yr (Cox & Chao 2002, ${J2DOT} /yr over J₂ ${J2}); ⟨P₂⟩ocean ${P2_OCEAN.toFixed(3)} (band table, approximate)`);
console.log(`Proxy: ${permilPerMetre.toFixed(5)} ‰ per m (the post-MPT 0–800 kyr swing ${(hi - lo).toFixed(3)} ‰ ↔ 120 m); ice above present at −18 ka ${L[idxOfAge(18)].toFixed(1)} m, at −22 ka ${L[idxOfAge(22)].toFixed(1)} m, at −123 ka ${L[idxOfAge(123)].toFixed(1)} m; the proxy's rate at J2000 ${((L[N] - L[N - 1]) / (STEP_KYR * 1000)).toExponential(3)} m/yr (+ = ice growing)`);
console.log(`Shipped channel for reference: LGM −18 ka ${pct(shipped(-16000))}, MIS 5e ${pct(shipped(-121000))}`);
for (const [gLabel, P2ICE] of [['ice ⟨P₂⟩ 0.60', 0.60], ['ice ⟨P₂⟩ 0.70', 0.70], ['ice ⟨P₂⟩ 0.80', 0.80]]) {
  const G = P2ICE - P2_OCEAN;
  const s = solveTau(G);
  console.log(`\n=== ${gLabel} → G ${G.toFixed(3)}: J̇₂/J₂(τ) over τ 0.3…500 kyr spans ${s.minJ2dot.toExponential(3)} (τ ${s.atTau[0].toFixed(2)}) … ${s.maxJ2dot.toExponential(3)} (τ ${s.atTau[1].toFixed(2)}); target ${target.toExponential(3)}; roots τ = ${s.roots.map((r) => r.toFixed(2) + ' kyr').join(', ') || 'NONE'}`);
  if (s.roots.length) report(`${gLabel}, short root`, G, K_E, K_F, s.roots[0]);
  else for (const tau of [3, 6, 10, 20]) report(`${gLabel}, NO ROOT — shown at τ ${tau} kyr (the anchor NOT met)`, G, K_E, K_F, tau);
}
// sensitivity on the Love numbers at the central geometry
{
  const G = 0.70 - P2_OCEAN;
  for (const [kE, kF] of [[-0.18, -0.98], [-0.30, -0.98], [-0.24, -0.95], [-0.24, -1.0]]) {
    const s = solveTau(G, kE, kF);
    console.log(`\n=== sensitivity k_e ${kE}, k_f ${kF}: roots τ = ${s.roots.map((r) => r.toFixed(2) + ' kyr').join(', ') || 'NONE'}; J̇₂/J₂(τ) spans ${s.minJ2dot.toExponential(2)} … ${s.maxJ2dot.toExponential(2)}`);
    if (s.roots.length) report(`k_e ${kE}, k_f ${kF}, short root`, G, kE, kF, s.roots[0]);
  }
}
