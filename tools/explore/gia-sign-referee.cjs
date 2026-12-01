#!/usr/bin/env node
/**
 * The GIA channel's sign and amplitude against a published GIA computation — plan 49 (plan 48 phase 0 b).
 * Print-only; frozen research one-off (its findings live in doc 111 §1.59 and hu plan 49).
 *
 * The model's channel α(t) = α_J2000 − γ_V [V_τ(t) − V_τ(2000)] has a SECOND observable, J₂(t)/J₂₀ (the same
 * mass redistribution read in the geopotential: `j2RatioAt` in packages/physics/src/climate/l1-orbital.cjs,
 * exposed as `createModel().lunisolar.ellipticityRatioOfDateAtYear`). The referee publishes the same quantity
 * from a full glacial-isostatic-adjustment solve: Farhat, Laskar & Boué 2022, JGR Solid Earth 127,
 * e2021JB023323 (arXiv:2103.14682), δH/H₀ relative to the PRESENT (H = (Ma²/C)·J₂, so δH/H ≈ δJ₂/J₂):
 *   "Glacial peaks over the same period [the last Myr] average around −0.11%, and reach −0.17% within the 2σ
 *    envelope. The last interglacial is marked with a global maximum with a relative perturbation of +0.1%."
 *   — the sign: "glaciation involves a net transfer of mass into the poles, reducing the flattening at the
 *    equator … the viscoelastic response attempts to compensate … but the overall perturbation nonetheless
 *    remains negative." (their §4, Fig. 4; the Ghelichkhan et al. 2020 solution in phase, ~2× larger.)
 * Rules (plan 49 §2): R0 the sign at the LGM (negative) and the last interglacial (positive); R1 the amplitude
 * within a factor of 2 of −0.11 % at the LGM and +0.1 % at MIS 5e; R2 the phase (recorded).
 *
 *   node tools/explore/gia-sign-referee.cjs
 */
'use strict';
const { createModel } = require('@essrt/physics');

const REFEREE = {
  citation: 'Farhat, Laskar & Boué 2022, JGR Solid Earth 127, e2021JB023323 (arXiv:2103.14682), §4 and Fig. 4',
  glacialPeakAvgPct: -0.11, glacialPeak2SigmaPct: -0.17, lastInterglacialPct: +0.10,
  secularTrendLastCyclesPct: -0.07, ghelichkhanFactor: 2,
};
const STAGES = [
  ['J2000 (Holocene interglacial)', 2000],
  ['MIS 2 / LGM', -18000], ['MIS 2 / LGM', -22000],
  ['MIS 5e (last interglacial)', -123000],
  ['MIS 6 (glacial)', -138000], ['MIS 7e (interglacial)', -238000],
];
const m = createModel();
const j2 = (y) => m.lunisolar.ellipticityRatioOfDateAtYear(y) - 1;
const a0 = m.epoch.alphaAtYear(2000);
const da = (y) => m.epoch.alphaAtYear(y) / a0 - 1;
const pct = (x) => `${(x * 100).toFixed(4)} %`;
const ms = (x) => `${(86400 * x * 1000).toFixed(1)} ms`;

console.log(`Referee: ${REFEREE.citation}`);
console.log(`  glacial peaks ${REFEREE.glacialPeakAvgPct} % (2σ ${REFEREE.glacialPeak2SigmaPct} %), last interglacial +${REFEREE.lastInterglacialPct} %, relative to present\n`);
console.log('stage | year | shipped δJ₂/J₂ | shipped α/α₀−1 | ΔLOD vs J2000 | L1 proxy (‰, higher = more ice)');
for (const [name, y] of STAGES) {
  console.log(`${name} | ${y} | ${pct(j2(y))} | ${da(y).toExponential(3)} | ${ms(da(y))} | ${m.climate.l1OrbitalPermil(y).toFixed(3)}`);
}
let lo = [Infinity, 0], hi = [-Infinity, 0];
for (let y = -1000000; y <= 2000; y += 500) { const v = j2(y); if (v < lo[0]) lo = [v, y]; if (v > hi[0]) hi = [v, y]; }
console.log(`\nlast 1 Myr: δJ₂/J₂ min ${pct(lo[0])} at ${lo[1]}, max ${pct(hi[0])} at ${hi[1]}, peak-to-peak ${pct(hi[0] - lo[0])} (the referee's ~${(REFEREE.lastInterglacialPct - REFEREE.glacialPeakAvgPct).toFixed(2)} %)`);
console.log(`δJ₂/J₂ ÷ (α/α₀−1) at the LGM = ${(j2(-18000) / da(-18000)).toFixed(1)} (the channel's own J₂-to-α ratio, from the Cox–Chao J̇₂ over the α rate)\n`);

const lgm = j2(-18000), mis5e = j2(-123000);
const r0 = lgm < 0 && mis5e > 0;
const ratioLgm = (lgm * 100) / REFEREE.glacialPeakAvgPct, ratio5e = (mis5e * 100) / REFEREE.lastInterglacialPct;
const r1 = ratioLgm >= 0.5 && ratioLgm <= 2 && ratio5e >= 0.5 && ratio5e <= 2;
console.log(`R0 sign: LGM ${lgm < 0 ? 'negative' : 'POSITIVE'}, last interglacial ${mis5e > 0 ? 'positive' : 'NEGATIVE'} → ${r0 ? 'PASS — the shipped sign is the referee\'s (the net load response: the day is SHORTER at the glacial maxima)' : 'FAIL — the shipped sign is opposite to the referee\'s'}`);
console.log(`R1 amplitude: LGM ${pct(lgm)} vs ${REFEREE.glacialPeakAvgPct} % (ratio ${ratioLgm.toFixed(3)}, ${(1 / ratioLgm).toFixed(1)}× below); MIS 5e ${pct(mis5e)} vs +${REFEREE.lastInterglacialPct} % (ratio ${ratio5e.toFixed(3)}, ${(1 / ratio5e).toFixed(1)}× below) → ${r1 ? 'PASS' : 'FAIL — the channel under-reads the glacial cycle by an order of magnitude'}`);
console.log(`R2 phase (recorded): extrema at ${lo[1]} (min) and ${hi[1]} (max) — at the ice extrema within the proxy's ${m.lunisolar ? '6-kyr' : ''} relaxation; the referee's oscillations are in phase with the ice cycles.`);
console.log('R3 (the finding): both are anchored on the observed pre-1995 J̇₂; the referee reaches −0.11 % through a viscoelastic relaxation (today\'s J̇₂ its post-deglacial transient), the channel through the orbital proxy\'s J2000 slope with one lag and one sign — a convention of the form, not a measurement of the cycle.');
process.exitCode = 0;
