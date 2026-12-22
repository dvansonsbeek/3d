#!/usr/bin/env node
/**
 * W2 — THE RATIO-METHOD SOLAR-MASS BOUND at 2.46 Ga (plan 04 §4 W2; a GENERATOR since plan 73 D).
 *
 *   node tools/verify/w2-mass-bound.js --write    (re)write data/w2-mass-bound.json
 *   node tools/verify/w2-mass-bound.js            reproduce the record at its printed grain, exit 1 on divergence
 *
 * At epoch t the stratigraphic precession : long-eccentricity period ratio is
 *   ρ = P_le / P_cp = (p + ḡ·μ) / (Δg₀·μ),   μ = M(t)/M₀
 * (every g scales ∝ μ — the verified law, tools/explore/solar-mass-scaling.mjs; p the independent Earth–Moon
 * clock), so μ = p / (ρ·Δg₀ − ḡ). The published pipeline (Lantink et al. 2022) fixes μ = 1 and solves for p —
 * its p = 108.6 ± 8.5 ″/yr is CONDITIONAL on a constant-mass Sun. Inverting with μ free needs an independent p:
 * the μ-independent anchor is the tidal rhythmite at the same epoch (Weeli Wolli, 2450 Ma, LOD 17.95 ± 1.32 h —
 * the Moon read directly), which gives p at the rhythmite grade.
 *
 * THE RECORD: the paper's "μ = 1.007 ± 0.139 at 2.46 Ga" was typed from this script's printout while it sat in
 * tools/explore/archive/ (doc 111 §1.54). It now writes the bound as a governed record the registry reads
 * (muRatioMethod* keys). The inputs are of two kinds and the record says which: the MODEL's Δg₀ — the engine's
 * own g₂ − g₅ beat, read from the deep-modes record (never a typed 405,600 yr); and the CITED values (the
 * independent p, the thickness ratio, the amplitude-weighted ḡ, the chaotic-drift allowance), typed here with
 * their provenance as the literature inputs they are (R73-4). The count-bracket inversion (the registry's
 * muAt2480* keys) is the sharper bound; this one is the ratio method's, quoted beside it.
 */
'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const OUT = path.join(ROOT, 'data', 'w2-mass-bound.json');

/** the MODEL's long-eccentricity beat: the engine's own ±10-Myr g₂ − g₅ (the registry's earthDeepBeatPeriodKyr) */
const deepModes = require(path.join(ROOT, 'data', 'nbody-deep-secular-modes.json'));
const beatPeriodYr = deepModes.verdict.strongestBeatPeriodKyr * 1000;
const D_G0 = 1296000 / beatPeriodYr;                 // Δg₀ today, ″/yr

/** the CITED inputs, each with its provenance — literature values, never model values */
const CITED = {
  pIndependentArcsecPerYr: { value: 107, sigma: 0.08 * 107, source: 'the independent Earth–Moon clock at 2.45 Ga from the Weeli Wolli tidal rhythmite (Walker & Zahnle 1986; Williams 2000): LOD 17.95 ± 1.32 h, 7.3 % — p at the rhythmite grade, ±8 %' },
  thicknessRatio: { value: 36.7, sigma: 3.7, source: 'Lantink et al. 2022, the Joffre/Kuruman cyclostratigraphy: the long-eccentricity to climatic-precession thickness ratio, 3.3 m / 9 cm, ±10 % (the thickness-ratio class)' },
  gbarArcsecPerYr: { value: 11.0, sigma: 1.5, source: 'the amplitude-weighted mean g of the climatic-precession multiplet, ″/yr (plan 04 §4 W2)' },
  chaosFraction: { value: 0.01, source: 'W4: the g₂ − g₅ chaotic-drift allowance over 2.5 Gyr, fractional' },
  lantinkPArcsecPerYr: { value: 108.6, sigma: 8.5, source: 'Lantink et al. 2022\'s published p, conditional on μ = 1 — the sanity check\'s referee' },
};

function invert(p, sp, rho, srho, gbar, sg) {
  const den = rho * D_G0 - gbar;
  const mu = p / den;
  const dmu_p = mu / p;
  const dmu_rho = mu * D_G0 / den;
  const dmu_g = mu / den;
  const s = Math.hypot(dmu_p * sp, dmu_rho * srho, dmu_g * sg, mu * CITED.chaosFraction.value * (rho * D_G0) / den);
  return [mu, s];
}

const P = CITED.pIndependentArcsecPerYr, RHO = CITED.thicknessRatio, G = CITED.gbarArcsecPerYr;
const [mu, smu] = invert(P.value, P.sigma, RHO.value, RHO.sigma, G.value, G.sigma);
const excessPct = (mu - 1) * 100, excessSigmaPct = smu * 100, upper2SigmaPct = ((mu - 1) + 2 * smu) * 100;
const sanityP = RHO.value * D_G0 - G.value;   // μ = 1 ⇒ p
const probes = [[0.04, 0.05], [0.03, 0.03], [0.02, 0.02]].map(([sp, srho]) => {
  const [, s2] = invert(P.value, sp * P.value, RHO.value, srho * RHO.value, G.value, G.sigma / 2);
  return { pRelSigma: sp, ratioRelSigma: srho, sigmaMuPct: Number((s2 * 100).toFixed(1)) };
});

const r3 = (/** @type {number} */ v) => Number(v.toFixed(3));
console.log('W2 — the 2.46-Ga solar-mass bound from today\'s data (ratio method):');
console.log(`  Δg₀ = 1,296,000 / ${beatPeriodYr.toFixed(1)} yr = ${D_G0.toFixed(4)} ″/yr  (the engine's own g₂ − g₅ beat, data/nbody-deep-secular-modes.json)`);
console.log(`  μ = M(2.46 Ga)/M₀ = ${mu.toFixed(3)} ± ${smu.toFixed(3)}`);
console.log(`  → early mass excess = ${excessPct.toFixed(1)} % ± ${excessSigmaPct.toFixed(1)} %  (2σ bound: < ${upper2SigmaPct.toFixed(0)} %)`);
console.log(`  sanity: μ = 1 ⇒ p = ρΔg₀ − ḡ = ${sanityP.toFixed(1)} ″/yr vs Lantink's ${CITED.lantinkPArcsecPerYr.value} ± ${CITED.lantinkPArcsecPerYr.sigma} (${(100 * Math.abs(sanityP - CITED.lantinkPArcsecPerYr.value) / CITED.lantinkPArcsecPerYr.value).toFixed(1)} %)`);
for (const q of probes) console.log(`  with p to ${(q.pRelSigma * 100).toFixed(0)} % and the ratio to ${(q.ratioRelSigma * 100).toFixed(0)} %: σ_μ = ${q.sigmaMuPct} %`);

const doc = {
  _description: 'The ratio-method solar-mass bound at 2.46 Ga: μ = p / (ρ·Δg₀ − ḡ) on the Joffre/Kuruman precession : long-eccentricity thickness ratio with the independent (rhythmite-grade) p, the model\'s own Δg₀ and the cited ḡ; the error budget in quadrature with the chaotic-drift allowance. GENERATED by node tools/verify/w2-mass-bound.js --write; a plain run reproduces μ, σ and the bound at 0.001 or exits 1. The registry reads it (muRatioMethod* keys). The count-bracket inversion (muAt2480*) is the sharper bound.',
  model: { beatPeriodYr: Number(beatPeriodYr.toFixed(1)), deltaG0ArcsecPerYr: Number(D_G0.toFixed(4)), source: 'data/nbody-deep-secular-modes.json verdict.strongestBeatPeriodKyr — the engine\'s ±10-Myr g₂ − g₅ beat' },
  cited: CITED,
  epochMa: 2460,
  mu: r3(mu), muSigma: r3(smu),
  excessPct: Number(excessPct.toFixed(1)), excessSigmaPct: Number(excessSigmaPct.toFixed(1)), excessUpper2SigmaPct: Number(upper2SigmaPct.toFixed(0)),
  sanity: { pAtMuOneArcsecPerYr: Number(sanityP.toFixed(1)), lantinkPArcsecPerYr: CITED.lantinkPArcsecPerYr.value, relDiffPct: Number((100 * Math.abs(sanityP - CITED.lantinkPArcsecPerYr.value) / CITED.lantinkPArcsecPerYr.value).toFixed(1)) },
  probes,
  inputs: buildInputsBlock('node tools/verify/w2-mass-bound.js --write', ['tools/verify/w2-mass-bound.js', 'data/nbody-deep-secular-modes.json']),
};

if (WRITE) {
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)}`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/w2-mass-bound.js --write'); process.exit(1); }
  const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const diverged = ['mu', 'muSigma', 'excessUpper2SigmaPct'].filter((k) => prev[k] !== doc[k]);
  console.log(`${diverged.length ? 'DIVERGED' : 'REPRODUCED'}  the record ${path.relative(ROOT, OUT)}${diverged.length ? ` — ${diverged.join(', ')}` : ''}`);
  if (diverged.length) { console.error('Investigate; if this is a conscious re-measurement, run with --write.'); process.exit(1); }
  console.log('PASS');
}
