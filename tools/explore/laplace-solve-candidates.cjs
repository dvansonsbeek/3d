'use strict';
// The coupled solve's 8.30″ against the 0.04″ referee (hu TODO §B; plan 76 §10 A's candidates measured singly):
// the ring equation re-solved at J2000 on the SHIPPED state's own coefficients (earth/laplace-plane.cjs
// coupledStateAtAge(0)) with the candidate factors, now in combination, under plan 76's pre-registered rule — the
// solve's form changes only if a DERIVED form lands within the referee's resolution. The referee (plan 76 A's
// re-fit refined by laplace-anchor-three-referees.cjs, 2026-12-27): ELP/MPP02's own term 8.045″, JPL DE441's
// effective 8.082″, resolution 0.04″. Print-only, read-only against the model.
//
// MEASURED 2026-12-27: the shipped solve 8.301″; × the third-law share (the J₂ ring coefficient the model's own
// p_A-anchored lunar precession term implies through Newton's third law — the mutual torque pair the solve's comment
// names and records as betaJ2ThirdLawRadPerYr) 8.098″ — INSIDE the band (0.016″ from JPL, 0.053″ from ELP); × the
// physical inclination factor alone 8.200″ (outside); both factors 8.000″ (outside); the combination "physical
// inclination × third-law share with β_S taken as the observed rate" 8.032″ — inside, but it stacks two conventions,
// one of which (dropping the 1/cos i₀ on β_S) contradicts the ring's own derivation. The one physically motivated
// landing is the third-law share: the precession constant and the Laplace tilt become ONE observable through the
// third law. A model change, not made here: βM = the third-law coefficient would move θ(0) to 8.098″, the regime
// gate's pinned ratio 0.9693 → 0.9935, every reader's shape θ(t)/θ(0) only at second order, and the regime factor
// R(t) inside the Laplace radius (> 1 % only inside 3.6 Ga) — a deep-time-chain edit with its cascade, the owner's
// decision on the dry run's price.
// Usage: node tools/explore/laplace-solve-candidates.cjs
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { MODEL } = require(path.join(ROOT, 'tools/lib/model.js'));
const DT = require(path.join(ROOT, 'tools/lib/deep-time.js'));
const AS = 206264.806247;
const s = MODEL.deepTimeChain.laplaceRegime.coupledStateAtAge(0);
const iL0 = DT.meanLunarFreeInclinationDegAtAge(0);
const physIncl = 1 - 1.5 * Math.sin(iL0 * Math.PI / 180) ** 2;   // the orbit-averaged quadrupole factor at the free inclination
const incl0 = physIncl / s.inclinationFactor;                       // the solve's J2000 normaliser (inclF = phys/incl0)
const eps = DT.meanObliquityCitedDegAtAge(0) * Math.PI / 180;
const i0 = iL0 * Math.PI / 180;
console.log(`state at J2000: θ ${(s.thetaDeg * 3600).toFixed(4)}″, φ ${(s.phiDeg * 3600).toFixed(2)}″, ε̄₀ ${(eps * 180 / Math.PI).toFixed(4)}°`);
console.log(`  βM ${s.betaJ2RadPerYr.toExponential(4)} βS ${s.betaSolarRadPerYr.toExponential(4)} αS ${s.alphaSolarRadPerYr.toExponential(3)} αM ${s.alphaLunarRadPerYr.toExponential(3)} ringJ2 ${s.ringJ2RadPerYr.toExponential(4)} βJ2(third law) ${s.betaJ2ThirdLawRadPerYr.toExponential(4)}`);
console.log(`  inclF ${s.inclinationFactor.toFixed(6)} · physical (1 − 1.5 sin² i_L) ${physIncl.toFixed(6)} · incl0 ${incl0.toFixed(6)} · cos i₀ ${Math.cos(i0).toFixed(6)} · third-law share ${(s.betaJ2ThirdLawRadPerYr / s.betaJ2RadPerYr).toFixed(6)}`);

/** the solve's own steady state: Ω(θ) from the spin equation, θ from the ring's (bisection on [0, ε̄]) */
function solveTheta(alphaS, alphaM, betaS, betaM) {
  const e = eps, sinE = Math.sin(e), cosE = Math.cos(e);
  const F = (th) => (alphaS * cosE + (alphaM * Math.cos(e - th) * Math.sin(e - th)) / sinE) * Math.sin(th) - betaS * Math.cos(th) * Math.sin(th) + betaM * Math.cos(e - th) * Math.sin(e - th);
  let lo = 0, hi = e;
  for (let k = 0; k < 200 && hi - lo > 1e-16; k++) { const mid = 0.5 * (lo + hi); if (F(mid) > 0) lo = mid; else hi = mid; }
  return 0.5 * (lo + hi);
}
const base = solveTheta(s.alphaSolarRadPerYr, s.alphaLunarRadPerYr, s.betaSolarRadPerYr, s.betaJ2RadPerYr) * AS;
const thirdLaw = s.betaJ2ThirdLawRadPerYr / s.betaJ2RadPerYr;
const ELP = 8.045, JPL = 8.082, RES = 0.04;
const cases = [
  ['base (the shipped solve)', 1, 1],
  ['× physical inclination factor (no J2000 normalisation)', incl0, 1],
  ['× third-law share (p_A-anchored lunar torque)', thirdLaw, 1],
  ['× physical inclination × third-law share', incl0 * thirdLaw, 1],
  ['× cos i₀ on β_M', Math.cos(i0), 1],
  ['β_S without the 1/cos i₀ (the observed rate as is)', 1, Math.cos(i0)],
  ['× physical inclination, β_S as is', incl0, Math.cos(i0)],
  ['× third-law share, β_S as is', thirdLaw, Math.cos(i0)],
  ['× physical inclination × third-law share, β_S as is', incl0 * thirdLaw, Math.cos(i0)],
];
console.log(`\nθ(J2000) re-solved on the ring equation (a ring factor scales β_M and the spin coupling α_M alike); the referee: ELP ${ELP}″, JPL ${JPL}″, resolution ${RES}″`);
for (const [name, fM, fS] of cases) {
  const th = solveTheta(s.alphaSolarRadPerYr, s.alphaLunarRadPerYr * fM, s.betaSolarRadPerYr * fS, s.betaJ2RadPerYr * fM) * AS;
  const inside = th >= ELP - RES && th <= JPL + RES;
  console.log(`  ${name.padEnd(58)} ${th.toFixed(3)}″  (${((th / base - 1) * 100).toFixed(2).padStart(6)} %)  ELP ${(th - ELP >= 0 ? '+' : '') + (th - ELP).toFixed(3)}  JPL ${(th - JPL >= 0 ? '+' : '') + (th - JPL).toFixed(3)}${inside ? '  ← inside the band' : ''}`);
}
