#!/usr/bin/env node
/**
 * Plan 69 piece A — the GIA channel from LOAD PHYSICS, measured before any shipped line moves (holisticuniverse
 * plan 69 §2–§3; the owner's "proceed with piece A", 2026-12-14). Print-only; frozen research one-off.
 *
 * THE FORM. The degree-2 response of a viscoelastic Earth to the ice load L(t) (metres of sea-level equivalent
 * above present), with TWO relaxation modes — a fast one (the upper mantle, τ₁) and a slow one (the lower mantle,
 * τ₂) carrying a share f of the viscous compensation:
 *
 *   δJ₂(t)/J₂₀ = c · [ (1 + k_e) L(t) + (k_f − k_e) · ( (1 − f) (L ∗ h_τ₁)(t) + f (L ∗ h_τ₂)(t) ) ],   h_τ = (1/τ) e^{−t/τ}
 *
 * c = −(ρ_w A_ocean / M⊕) · G / J₂₀ the rigid-Earth response per metre (G = ⟨P₂⟩ice − ⟨P₂⟩ocean), k_e = −0.24 and
 * k_f = −0.98 the degree-2 load Love numbers (Farhat, Laskar & Boué 2022). Plan 67 A showed ONE mode pinned to today's
 * J̇₂ cannot carry the cycle (τ ≈ 1 kyr). Here the two mode parameters (f, τ₂) are SOLVED on two published quantities,
 * each with its band: (1) the glacial-peak amplitude relative to present — Farhat 2022 −0.11 % (Ghelichkhan 2020 ~2×,
 * Mitrovica & Forte 1995 −0.3 % the band) — and (2) the GIA-ONLY present rate J̇₂/J₂ (the GIA models: Ghelichkhan 2020's
 * ice-age calculation −5.1e-8 /yr in δH/H ≈ δJ₂/J₂; Mitrovica 2015's VM1/ICE-5G prediction below the observed
 * −3.4…−4.0e-11 /yr in J₂ — the band −3.4e-11 … −5.5e-11 in J₂). The §2 decomposition of plan 69 is then READ off the
 * solution: G_eff = the effective compensation at the glacial-cycle timescale, T(t) = the slow mode's transient since
 * the last deglaciation. Every other quantity is a PREDICTION of the solved form: the last interglacial, the 3-Myr mean
 * (R-amp), the GIA day-length share (R-rate), the J2000 budget (R-budget), the day swing, the Holocene LOD history.
 *
 * THE LOAD. L(t) from three records: (a) the sea-level stack (Spratt & Lisiecki 2016, long PC1, 0–800 ka — ice volume
 * directly; the record the transient is solved on), (b) LR04 at the measured 67 m/‰ (plan 26 §2M.2; 0–3 Myr for the
 * secular mean), (c) the channel's own windowed line sums unlagged (the model's own history, for comparison).
 *
 * THE GEOMETRY. No open source of the regional LGM ice split was obtainable (Lambeck 2014's text is closed; its abstract:
 * −134 m at 21 ka, 52 × 10⁶ km³ above today, the main deglaciation 16.5–8.2 ka at 12 m/kyr), so ⟨P₂⟩ice carries plan 67 A's
 * band 0.60–0.80 (0.70 central) and ⟨P₂⟩ocean the band-table −0.036 — plan 69 R-G is NOT closed here, said so.
 *
 * THE BUDGET REFEREES (read at the source 2026-12-14): Stephenson, Morrison & Hohenkerk 2016 — the eclipse-era secular
 * lod rate +1.78 ± 0.03 ms/cy (apex 1825) against tidal friction's +2.3 ± 0.1 (lunar AND solar), a non-tidal −0.52 ± 0.14
 * "in part" the post-glacial rebound; Kiani Shahvandi et al. 2024 (PNAS) — GIA −0.80 ± 0.10 from the models, −0.70 ± 0.10
 * from the eclipse budget, lunar tidal +2.40 ± 0.01, the climate-induced +0.3 … +1.0 in the 20th century; the model's
 * registry — tidal (lunar-only recession) +2.12, the solar share of today's dissipation 17 %, GIA −0.35, IERS +1.75.
 *
 *   node tools/explore/gia-load-physics.cjs
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..');
const { createModel, DEFAULT_CONSTANTS: K, FITTED_COEFFICIENTS: F } = require('@essrt/physics');
const { evalClimateL1OrbitalPermil } = require(path.join(ROOT, 'packages/physics/src/climate/l1-orbital.cjs'));
const { GIA_FARHAT_2022 } = require('@essrt/reference').publishedCurves;

// ── constants, cited ──
const RHO_W = 1000, A_OCEAN_M2 = 3.619e14, M_EARTH_KG = 5.9722e24;   // Eakins & Sharman 2010; IAU 2015 nominal GM⊕ / G
const J2 = K.physicalConstants.earthJ2, ALPHA0 = K.physicalConstants.earthMoiFactorJ2000;
const K_E = -0.24, K_F = -0.98;                                       // Farhat 2022 (plan 49 §1)
const P2_OCEAN = -0.036;                                              // the band table (plan 67 A); a cited mask is piece B's
const P2_ICE_BAND = [0.60, 0.70, 0.80];
const TAU1_KYR = 1.0;                                                 // the fast mode: plan 67 A's one-mode root
const AMP_REF = { 'Farhat 2022': -0.0011, 'Ghelichkhan 2020 (≈2×)': -0.0022, 'Mitrovica & Forte 1995': -0.0030 };   // δJ₂/J₂ at the glacial peaks, relative to present
const RATE_REF = { 'Mitrovica 2015 obs. lower': -3.4e-11, 'mid': -4.5e-11, 'Ghelichkhan 2020 GIA-only': -5.5e-11 }; // J̇₂ /yr, the GIA-only present rate's band
const LGM_WINDOW_KYR = [15, 30];
const MIS5E_KYR = 123, LGM_STAGE_KYR = 21;
// the budget, ms/cy
const MODEL_TIDAL_LUNAR = 2.12, MODEL_SOLAR_SHARE = 0.17, MODEL_GIA = -0.35, IERS = 1.75;
const SMH_SECULAR = [1.78, 0.03], SMH_TIDAL = [2.3, 0.1], SHAHVANDI_GIA_MODELS = [-0.80, 0.10], SHAHVANDI_GIA_ECLIPSE = [-0.70, 0.10], SHAHVANDI_LUNAR = [2.40, 0.01];
const MELT_J2DOT = 2.0e-11;                                           // Mitrovica 2015's glacier melt (Ghelichkhan 2020's reading); 20th century
// the degree-2 identity for α (ΔJ₂ = (3/2)Δα; doc 99): Δα/α₀ = (2/3)(J₂/α₀)·(δJ₂/J₂)
const DALPHA_PER_DJ2REL = (2 / 3) * J2 / ALPHA0;
const lodMsPerCyFromJ2dot = (j2dotPerYr) => 86400e3 * (2 / 3) * j2dotPerYr / ALPHA0 * 100;
const dayMsPerJ2rel = 86400e3 * DALPHA_PER_DJ2REL;

// ── the loads: kyr BP ascending on a 0.1-kyr grid over 0 … 800 ka (the solve) and 1 kyr over 0 … 3000 ka (the mean) ──
function loadSeaLevel() {
  const ages = [], vals = [];
  for (const line of fs.readFileSync(path.join(ROOT, 'data/spratt-lisiecki-2016-sea-level.txt'), 'utf8').split('\n')) {
    if (line.startsWith('#') || line.startsWith('age_')) continue;
    const p = line.trim().split(/\s+/); if (p.length < 6) continue;
    const a = Number(p[0]), v = Number(p[5]); if (Number.isFinite(a) && Number.isFinite(v)) { ages.push(a); vals.push(v); }
  }
  return { ages, vals };
}
function loadLr04() {
  const ages = [], vals = [];
  for (const line of fs.readFileSync(path.join(ROOT, 'data/lr04-stack.txt'), 'utf8').split('\n')) {
    const p = line.trim().split(/\s+/); if (p.length < 2) continue;
    const a = Number(p[0]), v = Number(p[1]); if (Number.isFinite(a) && Number.isFinite(v)) { ages.push(a); vals.push(v); }
  }
  return { ages, vals };
}
function interp(x, xs, ys) { if (x <= xs[0]) return ys[0]; if (x >= xs[xs.length - 1]) return ys[ys.length - 1]; let lo = 0, hi = xs.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m; } const f = (x - xs[lo]) / (xs[hi] - xs[lo]); return ys[lo] + f * (ys[hi] - ys[lo]); }
const SL = loadSeaLevel(), LR = loadLr04();
const slAt = (kyr) => interp(kyr, SL.ages, SL.vals);              // sea level, m relative to present (negative = lower)
const lr04At = (kyr) => interp(kyr, LR.ages, LR.vals);            // ‰
const M_PER_PERMIL = 67;                                          // plan 26 §2M.2
// (c) the channel's own windowed, unlagged line sums → metres through the inventory's rule
const REG = F.CLIMATE_FORMULA_COEFFS.regimes, JOIN = 50;
const set = ['lr04-post-mpt', 'lr04-inhg-mpt', 'lr04-pre-inhg'].map((k) => ({ l1Terms: REG[k].L1.filter((c) => c.period_kyr <= 400), yStdDenormalization: REG[k].denormalization.y_std, windowKyr: REG[k].window_kyr }));
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const weight = (i, age) => { const [lo, hi] = set[i].windowKyr; let v = 1; if (i > 0) v *= smooth((age - lo + JOIN) / (2 * JOIN)); if (i < set.length - 1) v *= 1 - smooth((age - hi + JOIN) / (2 * JOIN)); else v *= 1 - smooth((age - hi) / (2 * JOIN)); return v; };
const todayPermil = evalClimateL1OrbitalPermil(2000, set[0]);
const regimesPermilAt = (kyr) => { let v = 0, w = 0; for (let i = 0; i < set.length; i++) { const wi = weight(i, kyr); if (wi > 0) { v += wi * evalClimateL1OrbitalPermil(2000 - kyr * 1000, set[i]); w += wi; } } return v + (1 - w) * todayPermil; };
let lo = Infinity, hi = -Infinity; for (let k = 0; k <= 800; k++) { const v = evalClimateL1OrbitalPermil(2000 - k * 1000, set[0]); if (v < lo) lo = v; if (v > hi) hi = v; }
const permilPerMetre = (hi - lo) / K.deepTime.iceInventory.lgmSeaLevelDropM;

const LOADS = {
  'sea-level stack (Spratt & Lisiecki 2016)': (kyr) => -slAt(kyr),                                  // ice above present, m
  'LR04 at 67 m/‰': (kyr) => (lr04At(kyr) - lr04At(0)) * M_PER_PERMIL,
  "the channel's own regimes (unlagged, 120 m / swing)": (kyr) => (regimesPermilAt(kyr) - regimesPermilAt(0)) / permilPerMetre,
};

// ── the response on a grid (kyr BP descending = time ascending), the two-mode kernel by recursion ──
function responseOnGrid(L, tMaxKyr, stepKyr, f, tau2, cPerM) {
  const n = Math.round(tMaxKyr / stepKyr), age = [], J = [], I1 = [], I2 = [];
  let i1 = L(tMaxKyr), i2 = L(tMaxKyr);                              // start relaxed
  const a1 = Math.exp(-stepKyr / TAU1_KYR), a2 = Math.exp(-stepKyr / tau2);
  for (let k = 0; k <= n; k++) {
    const t = tMaxKyr - k * stepKyr, l = L(t);
    if (k > 0) { i1 = a1 * i1 + (1 - a1) * l; i2 = a2 * i2 + (1 - a2) * l; }
    age.push(t); I1.push(i1); I2.push(i2);
    J.push(cPerM * ((1 + K_E) * l + (K_F - K_E) * ((1 - f) * i1 + f * i2)));
  }
  return { age, J, I1, I2 };
}
const cPerMetre = (p2ice) => -(RHO_W * A_OCEAN_M2 / M_EARTH_KG) * (p2ice - P2_OCEAN) / J2;

/** solve f from the present-rate equation at a given τ₂ (linear in f), then the LGM-amplitude residual */
function solveAt(L, tau2, cPerM, rateRefRel, ampRef) {
  const step = 0.05, tMax = 800;
  const g0 = responseOnGrid(L, tMax, step, 0, tau2, cPerM), g1 = responseOnGrid(L, tMax, step, 1, tau2, cPerM);
  const n = g0.J.length - 1;
  const rate = (g) => (g.J[n] - g.J[n - 1]) / (step * 1000);         // per year, at J2000 (time ascending)
  const r0 = rate(g0), r1 = rate(g1);
  const f = (rateRefRel - r0) / (r1 - r0);
  const g = responseOnGrid(L, tMax, step, f, tau2, cPerM);
  const idx = (kyr) => Math.round((tMax - kyr) / step);
  let peak = Infinity; for (let kyr = LGM_WINDOW_KYR[0]; kyr <= LGM_WINDOW_KYR[1]; kyr += step) peak = Math.min(peak, g.J[idx(kyr)] - g.J[n]);
  return { f, peak, g, idx, n, residual: peak - ampRef };
}
function solve(L, cPerM, rateRefRel, ampRef) {
  // scan τ₂ on a log grid for a sign change of the amplitude residual with f ∈ [0, 1]; refine by bisection
  const taus = []; for (let x = Math.log10(2); x <= Math.log10(500) + 1e-9; x += 0.05) taus.push(10 ** x);
  const res = taus.map((t) => solveAt(L, t, cPerM, rateRefRel, ampRef));
  let best = null;
  for (let i = 1; i < taus.length; i++) {
    if (Math.sign(res[i].residual) !== Math.sign(res[i - 1].residual)) {
      let a = taus[i - 1], b = taus[i], ra = res[i - 1].residual;
      for (let k = 0; k < 40; k++) { const m = Math.sqrt(a * b), rm = solveAt(L, m, cPerM, rateRefRel, ampRef).residual; if (Math.sign(rm) === Math.sign(ra)) { a = m; ra = rm; } else b = m; }
      const sol = solveAt(L, Math.sqrt(a * b), cPerM, rateRefRel, ampRef);
      if (!best || (sol.f >= 0 && sol.f <= 1 && !(best.f >= 0 && best.f <= 1))) best = { tau2: Math.sqrt(a * b), ...sol };
    }
  }
  if (!best) { const i = res.reduce((m, r, k) => Math.abs(r.residual) < Math.abs(res[m].residual) ? k : m, 0); best = { tau2: taus[i], ...res[i], noRoot: true }; }
  return best;
}

const pct = (x) => (x * 100).toFixed(4) + ' %';
const m = createModel();
const shipped = (y) => m.lunisolar.ellipticityRatioOfDateAtYear(y) - 1;

console.log('══ plan 69 A — the GIA channel from load physics ══');
console.log(`δJ₂/J₂ per metre of SLE (rigid): ${P2_ICE_BAND.map((p) => `⟨P₂⟩ice ${p}: ${cPerMetre(p).toExponential(3)}`).join('; ')}; ⟨P₂⟩ocean ${P2_OCEAN} (band table — R-G not closed: no open regional LGM split obtained)`);
console.log(`the loads at the stages (m of SLE above present): ${Object.entries(LOADS).map(([k, L]) => `${k}: LGM(21) ${L(LGM_STAGE_KYR).toFixed(0)}, min over 15–30 ka ${Math.max(...Array.from({ length: 151 }, (_, i) => L(15 + i * 0.1))).toFixed(0)}, MIS 5e ${L(MIS5E_KYR).toFixed(0)}`).join(' | ')}`);
console.log(`the shipped channel: LGM(21 ka) ${pct(shipped(-19000))}, MIS 5e ${pct(shipped(-121000))} — day swing 49 ms, GIA −0.35 ms/cy`);
console.log(`Love numbers k_e ${K_E}, k_f ${K_F}; τ₁ ${TAU1_KYR} kyr (the fast mode, plan 67 A's one-mode root); the identity Δα/α₀ = (2/3)(J₂/α₀)·δJ₂/J₂ = ${DALPHA_PER_DJ2REL.toExponential(3)} → ${(dayMsPerJ2rel / 1000).toFixed(1)} ms of day per 0.1 % of J₂`);

// ── the solve on the sea-level stack, over the two referee bands ──
const L = LOADS['sea-level stack (Spratt & Lisiecki 2016)'];
console.log('\n── (f, τ₂) solved on the sea-level load at ⟨P₂⟩ice 0.70: the glacial-peak amplitude (rows) × the GIA-only present rate (columns) ──');
const cC = cPerMetre(0.70);
const table = {};
for (const [aName, amp] of Object.entries(AMP_REF)) {
  const row = [];
  for (const [rName, j2dot] of Object.entries(RATE_REF)) {
    const s = solve(L, cC, j2dot / J2, amp);
    const g = s.g, n = s.n, idx = s.idx;
    const d = (kyr) => g.J[idx(kyr)] - g.J[n];
    // the predictions: the last interglacial, the last-Myr extrema (0–800 here), the day swing, the GIA LOD share, G_eff
    let mn = Infinity, mx = -Infinity; for (let k = idx(800); k <= n; k++) { const v = g.J[k] - g.J[n]; mn = Math.min(mn, v); mx = Math.max(mx, v); }
    const rateRel = (g.J[n] - g.J[n - 1]) / (0.05 * 1000);
    const lod = lodMsPerCyFromJ2dot(rateRel * J2);
    const gEff = s.peak / (cC * Math.max(...Array.from({ length: 151 }, (_, i) => L(15 + i * 0.1))));   // the effective fraction of rigid at the peak
    table[`${aName} × ${rName}`] = { f: s.f, tau2: s.tau2, peak: s.peak, mis5e: d(MIS5E_KYR), pp: mx - mn, lod, gEff, noRoot: !!s.noRoot };
    row.push(`f ${s.f.toFixed(3)} τ₂ ${s.tau2.toFixed(1)} kyr${s.noRoot ? ' (NO ROOT, nearest)' : ''}${s.f < 0 || s.f > 1 ? ' (f UNPHYSICAL)' : ''}: peak ${pct(s.peak)}, MIS 5e ${pct(d(MIS5E_KYR))}, p-p ${pct(mx - mn)} → day ${(dayMsPerJ2rel * (mx - mn)).toFixed(0)} ms, GIA ${lod.toFixed(2)} ms/cy, G_eff ${gEff.toFixed(2)} of rigid`);
  }
  console.log(`  ${aName.padEnd(26)} (amp ${pct(amp)}):`); for (let i = 0; i < row.length; i++) console.log(`     rate ${Object.keys(RATE_REF)[i].padEnd(27)} → ${row[i]}`);
}

// ── the central solution's predictions: R-amp, R-rate, R-budget, the Holocene LOD history, the 3-Myr mean ──
const central = solve(L, cC, RATE_REF.mid / J2, AMP_REF['Farhat 2022']);
console.log(`\n── the central solution (Farhat's amplitude × the mid rate): f ${central.f.toFixed(3)}, τ₂ ${central.tau2.toFixed(1)} kyr ──`);
const gC = central.g, nC = central.n, idxC = central.idx;
const dC = (kyr) => gC.J[idxC(kyr)] - gC.J[nC];
console.log(`  R-amp: MIS 5e ${pct(dC(MIS5E_KYR))} vs the referee +0.1000 % → ratio ${(dC(MIS5E_KYR) / 0.001).toFixed(2)} (${Math.abs(dC(MIS5E_KYR) / 0.001) >= 0.5 && Math.abs(dC(MIS5E_KYR) / 0.001) <= 2 ? 'inside' : 'OUTSIDE'} ×2)`);
// the 3-Myr mean on LR04 (the sea-level stack ends at 800 ka): the solved form on the LR04 load, relative to present
{
  const LL = LOADS['LR04 at 67 m/‰'];
  const g3 = responseOnGrid(LL, 3000, 0.2, central.f, central.tau2, cC); const n3 = g3.J.length - 1;
  let s = 0; for (let k = 0; k <= n3; k++) s += g3.J[k] - g3.J[n3]; const mean3 = s / (n3 + 1);
  const peakLr = (() => { let p = Infinity; for (let k = 0; k <= n3; k++) if (g3.age[k] >= 15 && g3.age[k] <= 30) p = Math.min(p, g3.J[k] - g3.J[n3]); return p; })();
  console.log(`  R-amp: the 3-Myr mean on the LR04 load ${pct(mean3)} vs the referee [−0.0310, −0.0550] % → ${mean3 <= -0.00031 * 0.5 && mean3 >= -0.00055 * 2 ? 'inside' : 'OUTSIDE'} ×2;  the LGM peak on the LR04 load ${pct(peakLr)} (the sea-level solve's ${pct(central.peak)}; Lourens 2001: the 3-Myr mean lower than present → ${mean3 < 0 ? 'the sign agrees' : 'the SIGN DISAGREES'})`);
}
const rateC = (gC.J[nC] - gC.J[nC - 1]) / (0.05 * 1000) * J2;
const giaLod = lodMsPerCyFromJ2dot(rateC);
console.log(`  R-rate: the present GIA-only J̇₂ ${rateC.toExponential(3)} /yr (by construction the mid of the band) → the GIA day-length share ${giaLod.toFixed(2)} ms/cy vs the models' −0.80 ± 0.10 and the eclipse budget's −0.70 ± 0.10 → ${giaLod <= -0.5 && giaLod >= -1.1 ? 'inside' : 'OUTSIDE'} the literature's −0.50 … −1.10`);
const solar = MODEL_TIDAL_LUNAR * MODEL_SOLAR_SHARE / (1 - MODEL_SOLAR_SHARE);
const melt = lodMsPerCyFromJ2dot(MELT_J2DOT);
const preInd = MODEL_TIDAL_LUNAR + solar + giaLod;
const preIndLit = SMH_TIDAL[0] + giaLod;
console.log(`  R-budget (pre-industrial, the eclipse era's +${SMH_SECULAR[0]} ± ${SMH_SECULAR[1]} ms/cy — SMH 2016): the model's lunar ${MODEL_TIDAL_LUNAR} + solar ${solar.toFixed(2)} (the registry's ${MODEL_SOLAR_SHARE * 100} % share) + GIA ${giaLod.toFixed(2)} = ${preInd.toFixed(2)} (${Math.abs(preInd - SMH_SECULAR[0]) <= 0.10 ? 'within' : 'OUTSIDE'} 0.10);  with the literature's tidal total ${SMH_TIDAL[0]} ± ${SMH_TIDAL[1]}: ${preIndLit.toFixed(2)};  the shipped pair ${MODEL_TIDAL_LUNAR} + ${MODEL_GIA} = ${(MODEL_TIDAL_LUNAR + MODEL_GIA).toFixed(2)}`);
console.log(`  R-budget (J2000 instantaneous, IERS +${IERS}): + the 20th-century melt ${melt.toFixed(2)} ms/cy (Mitrovica 2015's +2.0e-11 in J₂ through the identity) → ${(preInd + melt).toFixed(2)} on the model's tidal, ${(preIndLit + melt).toFixed(2)} on the literature's; Shahvandi 2024's climate-induced +0.3 … +1.0 in the 20th century`);
console.log('  the Holocene day-length history the eclipse era sees (the GIA share, ms/cy, the solved form vs the shipped channel):');
const shippedAlpha = (y) => m.epoch.alphaAtYear(y);
for (const kyr of [3, 2, 1, 0.5, 0]) {
  const k = idxC(kyr); const r = (gC.J[k + 1 > nC ? nC : k + 1] - gC.J[k - 1]) / ((k + 1 > nC ? 1 : 2) * 0.05 * 1000) * J2;
  const y = 2000 - kyr * 1000; const rs = (shippedAlpha(y + 50) - shippedAlpha(y - 50)) / 100;
  console.log(`     −${kyr} ka: solved ${lodMsPerCyFromJ2dot(r).toFixed(2)} ms/cy   shipped ${(86400e3 * rs / ALPHA0 * 100).toFixed(2)} ms/cy`);
}
console.log('  the transient T(t) read off the solution (the slow mode\'s un-relaxed share of the last deglaciation), δJ₂/J₂ relative to present: ' + [10, 5, 2, 0].map((kyr) => `−${kyr} ka ${pct(dC(kyr))}`).join(', '));
console.log(`  the geometry band: at ⟨P₂⟩ice 0.60 / 0.80 the same referee pair re-solves to f ${[0.60, 0.80].map((p) => solve(L, cPerMetre(p), RATE_REF.mid / J2, AMP_REF['Farhat 2022'])).map((s) => `${s.f.toFixed(3)} (τ₂ ${s.tau2.toFixed(1)})`).join(' / ')}`);
console.log('\nThe reading is plan 69 §3; nothing here is shipped.');
