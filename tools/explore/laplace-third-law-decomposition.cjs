'use strict';
// Plan 78 A — the 2.4 % between the Laplace solve's DIRECT ring coefficient β_M = (3/2) n J₂ (R/a)² and the
// THIRD-LAW one it records (betaJ2ThirdLawRadPerYr = α_M,ecl · inclF · L_spin/L_orb, the coefficient the model's
// p_A-anchored lunar precession term implies through Newton's third law), decomposed on the model's own constants.
// The pre-registered rule (plan 78 §0): β_M becomes the third-law coefficient only if the 2.4 % closes on NAMED
// PHYSICS that belongs on the RING; a landing by number is not a derivation. Print-only, read-only against the model.
//
// MEASURED 2026-12-27 (f0 = βTL/βM = 0.975595): the ratio CLOSES to 1e-7 on six named factors —
//   M_E/(M_E+M_M)            0.987849  the solve's L_orb carries M_M where the reduced mass μ belongs (the day-length
//                                      law uses μ — a one-home twin split); a SPIN-side share (α_M), not the ring's
//   1 − 1.5 sin² i           0.987880  the inclination factor f_S carries and the solve normalises to 1 at J2000
//   (1 − e²)^{-2}            1.006055  the torque's (1−e²)^{-3/2} over L's √(1−e²): the ring's OWN e-factor, which the
//                                      direct β_M lacks — and it RAISES θ
//   T_sid/LOD                0.997270  the solve's L_spin = I·2π/LOD rides the SOLAR day where the spin's momentum is
//                                      the sidereal rotation (the day-length law's ω_solar + n_sun) — a spin-side share
//   cos ε_IAU/cos ε̄_cited    0.998609  α = p/cos ε̄ on the cited mean obliquity (the composed law's own convention)
//   B = p_A/(first-order total) 0.997803  the geodesic + planetary content of p_A (0.998458) × the first-order formula's
//                                      own second-order remainder (0.999344) — the anchor's content, never the ring's
// So the third-law share is a COMPOSITE: two spin-side defects (−1.5 %) × the inclination normalisation × the p_A
// conventions, with the ring's own e-factor pulling the other way. The RING's physical first-order coefficient
// (× (1−e²)^{-2}, the inclination factor unnormalised) gives θ·cos i_L = 8.216″ on the OBSERVED solar coefficient
// (the solve's β_S) and 7.90″ on the FIRST-ORDER one ((3/4) n_s²/n (1−e_s²)^{-3/2}, TTN09's r_L form, 4 % larger) —
// the full lunar theory's 8.045 (ELP) / 8.082 (JPL) sits BETWEEN a first-order ring model's two solar conventions:
// the residual is the model's order, the same class as the node's own 4 % between its first-order (6534 d) and
// observed (6793 d) regression. VERDICT under the rule: the third-law form is NOT adopted (number-matching); the
// anchor stays ELP's; the "3 % convention gap" is the first-order ring model's residual, bracketed and named.
// THE FINDING: the two spin-side defects. With α_M on the physical L's (μ, the sidereal rotation; the pair still
// exact) R(t) moves 6.6e-5 at 100 Ma, 6.2e-4 at 1.4 Ga, 8.2e-4 at 2.46 Ga, 1.4e-3 at 3.58 Ga, 6e-3 at the genesis;
// θ(t)/θ(0) ≤ 6e-4; R_raw(0) 1.024937 → 1.009719. With the ring's own factors too (the physical first-order ring):
// R_raw(0) → 1.003522 (the p_A anchor's two conventions, 1.003598, are all the x/x normalisation then absorbs),
// θ(0) 8.301 → 8.250″, the leg-1 rows move ≤ 0.03σ (Chuanlinggou 3.000 → 2.976σ).
// Usage: node tools/explore/laplace-third-law-decomposition.cjs
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..', '..');
const { MODEL } = require(path.join(ROOT, 'tools/lib/model.js'));
const DT = require(path.join(ROOT, 'tools/lib/deep-time.js'));
const KC = require(path.join(ROOT, 'tools/lib/constants.js'));
const RAW = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/input/astro-reference.json'), 'utf8'));
const { testParticleTiltFromEquatorDeg } = require(path.join(ROOT, 'packages/physics/src/earth/laplace-plane.cjs'));
const C = MODEL.deepTimeChain;
const Rg = C.laplaceRegime;
const E = C.EPOCH_PARAMS;
const D2R = Math.PI / 180, AS = 648000 / Math.PI, YR = 365.25 * 86400;

const s0 = Rg.coupledStateAtAge(0);
const f0 = s0.betaJ2ThirdLawRadPerYr / s0.betaJ2RadPerYr;
console.log('--- the solve at J2000 (the shipped state)');
console.log(`θ = ${(s0.thetaDeg * 3600).toFixed(4)}″  βM(direct) = ${s0.betaJ2RadPerYr.toExponential(6)}  βTL = ${s0.betaJ2ThirdLawRadPerYr.toExponential(6)}  f0 = βTL/βM = ${f0.toFixed(6)}  (1/f0 = ${(1 / f0).toFixed(6)})`);
console.log(`αS = ${s0.alphaSolarRadPerYr.toExponential(6)}  αM,ecl = ${s0.alphaLunarEclipticRadPerYr.toExponential(6)}  αM(direct) = ${s0.alphaLunarRadPerYr.toExponential(6)}  ratio αM/αM,ecl = ${(s0.alphaLunarRadPerYr / s0.alphaLunarEclipticRadPerYr).toFixed(6)}`);
console.log(`ε̄(0) the solve runs on = ${s0.epsDeg}°  (IAU 2006 true ε₀ = ${RAW.earthOrbital.obliquityJ2000_deg}°)   i_L(0) = ${s0.freeInclinationDeg}°  L_orb/L_spin = ${s0.lOrbitOverLSpin.toFixed(6)}  R_raw(0) = ${s0.regimeFactorRaw.toFixed(6)}`);

// the constants
const mM = E.moonMassKg, mE = E.earthMassKg, GMt = E.gmEarthMoonM3S2, a0 = E.moonDistanceNowM, eF = E.moonEccentricityFactor;
const e = RAW.moonReference.moonOrbitalEccentricityBase;
const iDeg = RAW.moonReference.moonEclipticInclinationJ2000;
const fS = E.precessionSolarShareJ2000;
const J2 = RAW.physicalConstants.earthJ2, cmr2 = RAW.physicalConstants.earthMoiFactorJ2000;
const R = E.earthRadiusM;
const epsIAU = RAW.earthOrbital.obliquityJ2000_deg * D2R, epsCited = s0.epsDeg * D2R;
const pA = RAW.earthOrbital.generalPrecessionJ2000_arcsecPerYr;
const p0 = C.precessionRateJ2000ArcsecPerYr();
const SID_YEAR = KC.meanSiderealYearSeconds;
console.log('\n--- the constants read');
console.log(`M_M = ${mM.toExponential(6)} kg  M_E = ${mE.toExponential(6)} kg  M_E/M_M = ${(mE / mM).toFixed(4)}  GM_tot = ${GMt.toExponential(6)}  a₀ = ${a0} m  e = ${e}  eF = √(1−e²) = ${eF.toFixed(8)}`);
console.log(`i_ecl(J2000) = ${iDeg}°  f_S = ${fS.toFixed(6)}  (1−f_S)/f_S = ${((1 - fS) / fS).toFixed(6)}  J₂ = ${J2}  C/MR² = ${cmr2}  H = J₂/(C/MR²) = ${(J2 / cmr2).toFixed(8)}  (IAU 2006 H_d = 0.00327379448 → ratio ${(J2 / cmr2 / 0.00327379448).toFixed(6)})`);
console.log(`p₀ (the model's anchor) = ${p0} ″/yr   p_A (IAU 2006) = ${pA} ″/yr   ratio ${(p0 / pA).toFixed(9)}`);
const gmS = KC.GM_SUN, auKm = RAW.physicalConstants.currentAUDistance, eE = RAW.earthOrbital.earthEccentricityJ2000;
console.log(`GM_sun = ${gmS} km³/s²  AU = ${auKm} km  e_E = ${eE}`);

// --- the factorisation of f0 = βTL/βM
// βTL = αM,ecl · inclF · L_spin/L_orb  with inclF ≡ 1 at J2000, L_orb = M_M √(GM_tot a) eF, L_spin = I · 2π/LOD   (the solve's)
// βM  = 1.5 n J₂ (R/a)², n² = GM_tot/a³                                                                           (the solve's)
// textbook lunar torque on the spin: αM,tb = 1.5 (J₂ M_E R²/C) (G M_M/a³) (1−e²)^{-3/2} (1 − 1.5 sin² i) / ω_sid
// the third law on the TRUE ring: torque = βM,phys · L_orb,phys, L_orb,phys = μ √(GM_tot a) √(1−e²), βM,phys = 1.5 n J₂ (R/a)² /(1−e²)²
//   → βM,phys · L_orb,phys = 1.5 G M_M M_E J₂ R² (1−e²)^{-3/2} / a³  ≡ the textbook torque without the inclination factor
const shMass = mE / (mE + mM);
const shIncl = 1 - 1.5 * Math.sin(iDeg * D2R) ** 2;
const shEcc = Math.pow(1 - e * e, -2);
const shObl = Math.cos(epsIAU) / Math.cos(epsCited);
const G = GMt / (mE + mM);
const sidDay = 86400 / (1 + 86400 / SID_YEAR);
const omega = 2 * Math.PI / sidDay;
const Hm = J2 / cmr2;
const lunTb = 1.5 * Hm * (G * mM / a0 ** 3) * Math.pow(1 - e * e, -1.5) * shIncl * Math.cos(epsIAU) / omega * YR * AS;
const solTb = 1.5 * Hm * (gmS * 1e9 / (auKm * 1e3) ** 3) * Math.pow(1 - eE * eE, -1.5) * Math.cos(epsIAU) / omega * YR * AS;
const lunModel = p0 * (1 - fS);
const shBracket = lunModel / lunTb;
const psiA = 5038.481507 / 100, pGeo = 1.9198825 / 100;          // IAU 2006 (P03): the lunisolar precession ψ_A and the geodesic precession, ″/yr
const shGeoPlan = pA / (psiA - pGeo);
const shFormula = (psiA - pGeo) / (lunTb + solTb);
const shSpin = sidDay / 86400;
console.log('\n--- the factorisation  f0 = βTL/βM = [M_E/M_tot] × [1 − 1.5 sin² i] × [(1−e²)^{-2}] × [T_sid/LOD] × [cos ε_IAU/cos ε̄_cited] × B,  B = p_A(1−f_S) / textbook lunar on the model\'s J₂, C/MR²');
console.log(`  M_E/M_tot (the reduced mass the solve's L_orb lacks)        ${shMass.toFixed(6)}   (${((shMass - 1) * 100).toFixed(3)} %)`);
console.log(`  1 − 1.5 sin² i (normalised to 1 at J2000 in the solve)       ${shIncl.toFixed(6)}   (${((shIncl - 1) * 100).toFixed(3)} %)`);
console.log(`  (1−e²)^{-2} (the torque's e-factor over L's)                 ${shEcc.toFixed(6)}   (+${((shEcc - 1) * 100).toFixed(3)} %)`);
console.log(`  T_sid/LOD (L_spin on the solar day; the spin is sidereal)     ${shSpin.toFixed(6)}   (${((shSpin - 1) * 100).toFixed(3)} %)   [T_sid ${sidDay.toFixed(4)} s]`);
console.log(`  cos ε_IAU / cos ε̄_cited (α's obliquity convention)           ${shObl.toFixed(6)}   (${((shObl - 1) * 100).toFixed(3)} %)`);
console.log(`  B = p₀(1−f_S) / lunar textbook                                ${shBracket.toFixed(6)}   (${((shBracket - 1) * 100).toFixed(3)} %)   [lunar model ${lunModel.toFixed(4)} ″/yr, textbook ${lunTb.toFixed(4)} ″/yr]`);
console.log(`     B's parts: p_A/(ψ_A − p_geo) (geodesic + planetary)        ${shGeoPlan.toFixed(6)}   (${((shGeoPlan - 1) * 100).toFixed(3)} %)`);
console.log(`              (ψ_A − p_geo)/(textbook lunar + solar)           ${shFormula.toFixed(6)}   (${((shFormula - 1) * 100).toFixed(3)} %)   [textbook total ${(lunTb + solTb).toFixed(3)} ″/yr vs ${(psiA - pGeo).toFixed(3)}; solar tb ${solTb.toFixed(4)}, model solar ${(p0 * fS).toFixed(4)}]`);
console.log(`              the split's own ratio: (1−f_S)/f_S vs lunTb/solTb  ${((1 - fS) / fS / (lunTb / solTb)).toFixed(6)}`);
const product = shMass * shIncl * shEcc * shObl * shBracket * shSpin;
console.log(`  PRODUCT of the six named shares                               ${product.toFixed(6)}   vs f0 ${f0.toFixed(6)}   REMAINDER ${(f0 / product).toFixed(7)} (${((f0 / product - 1) * 100).toFixed(5)} %)`);

// --- the ring's SOLAR coefficient: the observed node regression (the solve's) vs the first-order secular rate (TTN09's r_L)
const nMoon = 2 * Math.PI / C.moonSiderealMonthJ2000Seconds * YR, nSun = 2 * Math.PI / SID_YEAR * YR;
const betaS1st = 0.75 * nSun * nSun / nMoon * Math.pow(1 - eE * eE, -1.5);
console.log(`\n--- the ring's SOLAR coefficient: observed (the solve, 1/cos i₀) ${s0.betaSolarRadPerYr.toFixed(6)} rad/yr (node ${(2 * Math.PI / (s0.betaSolarRadPerYr * Math.cos(iDeg * D2R)) * 365.25).toFixed(1)} d) · first-order (3/4) n_s²/n (1−e_s²)^{-3/2} ${betaS1st.toFixed(6)} (node ${(2 * Math.PI / (betaS1st * Math.cos(iDeg * D2R)) * 365.25).toFixed(1)} d) · ratio ${(betaS1st / s0.betaSolarRadPerYr).toFixed(4)}`);
const rL = Rg.laplaceRadiusMetresAtAge(0);
const thTTN = (s0.epsDeg - testParticleTiltFromEquatorDeg(a0, s0.epsDeg, rL)) * 3600;
console.log(`TTN09 closed form on r_L (the first-order solar coefficient, the direct J₂ ring): θ ${thTTN.toFixed(3)}″  θ·cos i_L ${(thTTN * Math.cos(s0.freeInclinationDeg * D2R)).toFixed(3)}″   [r_L ${(rL / R).toFixed(3)} R⊕]`);

console.log('\n--- where each share belongs (the physics, not the number)');
console.log('  βM,phys (the relative orbit\'s node regression under J₂, the ring circular & equatorial): 1.5 n J₂ (R/a)² (1−e²)^{-2}  — the e-factor ON βM, the mass share NOT (it is L_orb\'s: μ, not M_M)');
console.log('  the inclination factor: the orbit-averaged quadrupole of an orbit inclined i_L to its Laplace plane — on the TORQUE PAIR (both βM and αM); the solve carries it as inclF normalised to 1 at J2000');
console.log('  T_sid/LOD: L_spin — the spin side only');
console.log('  B and cos ε̄: the p_A anchor\'s content (geodesic, planetary, the first-order formula\'s remainder, the cited mean obliquity) — on the SPIN side (α), never on the ring');

// --- θ under each candidate: re-solve on the shipped state's coefficients, β_M and α_M scaled together (the pair held)
function solve(s, eps, fM, fBetaS = 1, fAlphaExtra = 1) {
  const alphaS = s.alphaSolarRadPerYr, alphaM = s.alphaLunarRadPerYr * fM * fAlphaExtra, betaS = s.betaSolarRadPerYr * fBetaS, betaM = s.betaJ2RadPerYr * fM;
  const sinE = Math.sin(eps), cosE = Math.cos(eps);
  const omegaOf = (th) => alphaS * cosE + (alphaM * Math.cos(eps - th) * Math.sin(eps - th)) / sinE;
  const F = (th) => omegaOf(th) * Math.sin(th) - betaS * Math.cos(th) * Math.sin(th) + betaM * Math.cos(eps - th) * Math.sin(eps - th);
  let lo = 0, hi = eps;
  for (let k = 0; k < 200 && hi - lo > 1e-16; k++) { const mid = 0.5 * (lo + hi); if (F(mid) > 0) lo = mid; else hi = mid; }
  const th = 0.5 * (lo + hi);
  return { th, R: (omegaOf(th) - alphaS * cosE) / (s.alphaLunarEclipticRadPerYr * cosE) };
}
const cosIL = Math.cos(s0.freeInclinationDeg * D2R);
const fBS1 = betaS1st / s0.betaSolarRadPerYr;
console.log('\n--- θ (the Laplace tilt from the ecliptic) and the OBSERVABLE sin L amplitude θ·cos i_L, ″ — referees ELP 8.045, JPL 8.082, resolution 0.04');
const rows = [
  ['direct ring (shipped), ε̄ cited', 1, epsCited],
  ['direct ring, ε IAU true', 1, epsIAU],
  ['× (1−e²)^{-2} (βM,phys), ε̄ cited', shEcc, epsCited],
  ['× (1−e²)^{-2} × (1−1.5 sin² i) (the ring\'s own factors), ε̄ cited', shEcc * shIncl, epsCited],
  ['× (1−1.5 sin² i) only (plan 76 A\'s "physical inclination"), ε̄ cited', shIncl, epsCited],
  ['× third-law share f0, ε̄ cited', f0, epsCited],
  ['× third-law share f0, ε IAU true', f0, epsIAU],
  ['× (1−e²)^{-2} × (1−1.5 sin² i) × M_E/M_tot (every share but B and T_sid), ε̄ cited', shEcc * shIncl * shMass, epsCited],
  [`direct ring with β_S first-order (×${fBS1.toFixed(4)}), ε̄ cited`, 1, epsCited, fBS1],
  ['× (1−e²)^{-2} with β_S first-order, ε̄ cited', shEcc, epsCited, fBS1],
  ['× (1−e²)^{-2} × (1−1.5 sin² i) with β_S first-order, ε̄ cited', shEcc * shIncl, epsCited, fBS1],
];
for (const [name, fM, eps, fBS = 1] of rows) {
  const th = solve(s0, eps, fM, fBS).th * AS;
  const obs = th * cosIL;
  const inside = obs > 8.045 - 0.04 && obs < 8.082 + 0.04 ? 'INSIDE' : 'outside';
  console.log(`  ${name.padEnd(84)} θ ${th.toFixed(3)}  θ·cos i_L ${obs.toFixed(3)}  ${inside}`);
}
console.log('\nsensitivity: θ ≈ (βM/βS) sin ε̄ cos ε̄ — a 1 % move of βM is a 1 % move of θ; sin ε cos ε at 23.4393° vs 23.2545° =', (Math.sin(epsIAU) * Math.cos(epsIAU) / (Math.sin(epsCited) * Math.cos(epsCited))).toFixed(5));

// --- the two spin-side defects alone on the DEEP coupled regime: α_M on μ and the sidereal rotation, β_M unchanged (the pair held)
const lodAt = (t) => C.dayLengthLaw.scalarSeedLodSecondsAtAge(t);   // the regime rides the day-length law's SEED (deep-time-chain.js)
const fAt = (t) => { const lod = lodAt(t); const tsid = lod / (1 + lod / SID_YEAR); return shMass * tsid / lod; };
const AGES = [0, 100, 400, 1000, 1400, 2460, 3000, 3583, 4000, 4425];
console.log('\n--- the mutual pair on the PHYSICAL angular momenta (L_orb on μ, L_spin sidereal): α_M × M_E/M_tot × T_sid(t)/LOD(t); β_M unchanged');
console.log('age Ma   θ_ship″   θ_phys″   Δθ/θ      R_ship    R_phys    ΔR/R      (R normalised at its own J2000)');
let base = null;
for (const t of AGES) {
  const s = Rg.coupledStateAtAge(t); if (!s) { console.log(`${t} no state`); continue; }
  const eps = s.epsDeg * D2R;
  const a = solve(s, eps, 1), b = solve(s, eps, 1, 1, fAt(t));
  if (base === null) base = { a, b };
  console.log(`${String(t).padEnd(8)} ${(a.th * AS).toFixed(3).padStart(8)}  ${(b.th * AS).toFixed(3).padStart(8)}  ${(b.th / a.th - 1).toExponential(2).padStart(9)}  ${(a.R / base.a.R).toFixed(6)}  ${(b.R / base.b.R).toFixed(6)}  ${((b.R / base.b.R) / (a.R / base.a.R) - 1).toExponential(2).padStart(9)}`);
}
console.log(`fA(0) = ${fAt(0).toFixed(6)} (the two defects' product at J2000); R_raw(0) shipped ${base.a.R.toFixed(6)} → physical ${base.b.R.toFixed(6)}`);

// --- A2: THE PHYSICAL FIRST-ORDER RING as the candidate form — β_M = 1.5 n J₂ (R/a)² (1−e²)^{-2} (1 − 1.5 sin² i_L) UNNORMALISED,
// α_M = β_M L_orb/L_spin on μ√(GM a)√(1−e²) and the sidereal rotation; β_S the observed (as shipped). The deep table.
console.log('\n--- A2: the PHYSICAL first-order ring (e-factor, inclination factor unnormalised, μ, sidereal spin), β_S observed — vs the shipped solve');
console.log('age Ma   i_L°     fβ        fα        θ_ship″   θ_phys″   shape_ship  shape_phys  Δshape    R_ship    R_phys    ΔR/R');
let b0 = null;
const deepRows = [];
for (const t of AGES) {
  const s = Rg.coupledStateAtAge(t); if (!s) continue;
  const eps = s.epsDeg * D2R;
  const incl = 1 - 1.5 * Math.sin(s.freeInclinationDeg * D2R) ** 2;
  const fB = shEcc * incl / s.inclinationFactor;
  const fA = fB * fAt(t);
  const a = solve(s, eps, 1), b = solve(s, eps, fB, 1, fAt(t));
  if (b0 === null) b0 = { a, b };
  const shA = a.th / b0.a.th, shB = b.th / b0.b.th, RA = a.R / b0.a.R, RB = b.R / b0.b.R;
  deepRows.push({ t, dR: RB / RA - 1 });
  console.log(`${String(t).padEnd(8)} ${s.freeInclinationDeg.toFixed(3).padStart(6)}  ${fB.toFixed(6)}  ${fA.toFixed(6)}  ${(a.th * AS).toFixed(3).padStart(8)}  ${(b.th * AS).toFixed(3).padStart(8)}  ${shA.toFixed(6).padStart(10)}  ${shB.toFixed(6).padStart(10)}  ${(shB / shA - 1).toExponential(2).padStart(9)}  ${RA.toFixed(6)}  ${RB.toFixed(6)}  ${(RB / RA - 1).toExponential(2).padStart(9)}`);
}
console.log(`J2000: θ_phys ${(b0.b.th * AS).toFixed(3)}″ (θ·cos i_L ${(b0.b.th * AS * cosIL).toFixed(3)}″), R_raw(0) shipped ${b0.a.R.toFixed(6)} → physical ${b0.b.R.toFixed(6)} (the p_A anchor's two conventions ${(1 / (shObl * shBracket)).toFixed(6)} remain in the x/x normalisation)`);

// --- A3: the paleo gate's Precambrian precession rows under the physical ring's δR — the composed rate's lunar share × δR
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/paleo-validation-anchors.json'), 'utf8'));
console.log('\n--- A3: the leg-1 rows (precArcsecPerYr) under the physical ring: nσ shipped → nσ with the lunar term × (1 + δR(age)) (the cut 3σ)');
const dRAt = (t) => { let lo = deepRows[0], hi = deepRows[deepRows.length - 1]; for (let i = 1; i < deepRows.length; i++) if (deepRows[i].t >= t) { hi = deepRows[i]; lo = deepRows[i - 1]; break; } const u = (t - lo.t) / (hi.t - lo.t || 1); return lo.dR + u * (hi.dR - lo.dR); };
for (const a of spec.anchors) {
  if (a.quantity !== 'precArcsecPerYr' || a.observed === undefined) continue;
  const m = /±\s*([\d.]+)/.exec(a.method || ''); if (!m) continue;
  const sigma1 = Number(m[1]) / (/2σ/.test(a.method) ? 2 : 1);
  const t = a.ageMa;
  const pred = DT.meanLunisolarPrecessionRateArcsecPerYrAtAge(t);
  const lf = Math.pow(a0 / C.meanMoonDistanceMetresAtAge(t), 3), Rt = C.meanLunarRegimeFactorAtAge(t);
  const lunarShare = (1 - fS) * lf * Rt / (fS + (1 - fS) * lf * Rt);
  const dR = dRAt(t);
  const predNew = pred * (1 + lunarShare * dR);
  const n0 = Math.abs(pred - a.observed) / sigma1, n1 = Math.abs(predNew - a.observed) / sigma1;
  console.log(`  ${String(a.id).padEnd(28)} ${String(t).padStart(5)} Ma  obs ${String(a.observed).padStart(7)} ± ${sigma1}  pred ${pred.toFixed(3)} → ${predNew.toFixed(3)} (δR ${dR.toExponential(2)}, lunar share ${lunarShare.toFixed(3)})   ${n0.toFixed(3)}σ → ${n1.toFixed(3)}σ  Δ ${(n1 - n0).toExponential(2)}`);
}
