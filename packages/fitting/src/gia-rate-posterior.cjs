#!/usr/bin/env node
/**
 * THE GIA-ONLY PRESENT RATE'S POSTERIOR — the one eclipse-constrained input of the day-length budget, declared.
 * (holisticuniverse plan 69 §10 "The F2 decision" and its follow-up, 2026-12-20; doc 111 §1.59.)
 *
 * WHAT IT MEASURES. The GIA channel's slow mode is solved on the GIA-only present J̇₂ (public/input/gia-load-physics.json
 * referees). That quantity has TWO measurements: the satellite-minus-melt measure (Kiani Shahvandi et al. 2024's
 * independent −0.80 ± 0.10 ms/cy, the PRIOR: −4.5 ± 0.57 × 10⁻¹¹/yr through the degree-2 identity) and the historical
 * eclipse record, which resolves the eclipse-era secular day-length rate to ±0.04 ms/cy — twice as sharp as the first.
 * With the lunar and solar tides at the tide models' values (the LLR recession through conservation; Daher et al. 2021's
 * solar constituents), the ΔT joint fit's χ² against the Addendum 2020 record (Morrison, Stephenson, Hohenkerk &
 * Zawilski 2021, the referee with its own σ) is a PROFILE LIKELIHOOD over the rate: this fitter runs the ΔT fitter at
 * every candidate rate (`--gia-only-rate`, the chain's solve input overridden for that run alone — the stack re-fitted
 * at each point, so the millennial terms are never asked to carry the secular shortfall: their caps hold), reads the
 * curve, and combines it with the prior:
 *
 *   likelihood: the floor of χ²_red(r) fitted by a parabola on the points within FLOOR_DCHI2 of the minimum; its width
 *               from Δχ²_tot = N_eff · a · δr² = 1, N_eff the number of referee rows inside the fit window whose own σ
 *               exceed the model's telescopic floor (the rows that carry independent information on the secular rate —
 *               the modern rows sit at the floor and constrain the stack, not the rate)
 *   posterior:  the Gaussian product of the prior and the likelihood; the SHIPPED value its mean at the recording grain
 *   blind:      χ²_red at the prior's mean — the forward model's reading, recorded as the test it is
 *
 * WHAT STAYS A TEST. Only this one scalar is informed by the record. The ΔT curve's shape across the window, the 267
 * lunar timings, the solar audit's geography, the canon's recall and the millennial structure are tested on it, not
 * fitted to it; no tidal term and no millennial term is ever fitted to the eclipses (the caps), and the millennial
 * terms stay bounded, zero-mean harmonics. The record's own words for this operation are PNAS's "deduce the GIA
 * contribution from the eclipse budget" and Stephenson 2016's non-tidal remainder — done here on load physics.
 *
 * THE LOOP, CUT AT THE SOURCE (doc 111 §1.32). The posterior feeds the embed the ΔT fit runs on, so this artifact
 * declares the SOURCES (this fitter, the ΔT fitter, the referee record, the inputs, the physics sources), never the
 * ΔT fit's coefficients or the embed; the ΔT fit declares this artifact. The scan overrides the rate per run, so its
 * curve does not depend on the shipped posterior: re-running it is its own reproduction check (the fixed point).
 *
 *   node tools/fit/gia-rate-posterior.js            # prints the scan, the likelihood, the prior, the posterior, the blind
 *   node tools/fit/gia-rate-posterior.js --write    # writes data/gia-rate-posterior.json; then npm run constants:generate,
 *                                                   # then the ΔT re-close (a FIT, by hand), then regen:cascade --run
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const TOOLS_LIB = path.join(ROOT, 'tools', 'lib');
const { buildInputsBlock, modelSourceFilesExcluding } = require(path.join(TOOLS_LIB, 'artifact-inputs.js'));

const WRITE = process.argv.includes('--write');
const OUT = path.join(ROOT, 'data', 'gia-rate-posterior.json');
const INPUT = path.join(ROOT, 'public', 'input', 'gia-load-physics.json');
const DT_FITTER = path.join(ROOT, 'tools', 'fit', 'dt-corrections-fit.js');
const REFEREE = 'public/input/morrison-2021-addendum-deltaT.json';

const CONFIG = Object.freeze({
  // the scan: the published band [−5.5, −3.4] × 10⁻¹¹/yr widened on both sides so the curve's walls are seen
  scan_from_per_yr: -3.0e-11,
  scan_to_per_yr: -5.6e-11,
  scan_step_per_yr: -0.1e-11,
  // the floor: points within this of the minimum χ²_red enter the parabola (the walls where the caps bind are excluded)
  floor_dchi2_red: 0.15,
  // the recording grain of the shipped value (per yr): 1 % of 10⁻¹¹ — well inside the posterior's σ, so a re-run cannot
  // churn the embed at the ulp (doc 111 §1.32)
  recording_grain_per_yr: 1e-13,
  generator: 'node tools/fit/gia-rate-posterior.js --write <a FIT — re-close by hand, then the ΔT fit, then npm run regen:cascade --run>',
});

/** one run of the ΔT fitter at an overridden GIA-only rate; the JOINT-RESULT line parsed */
function jointFitAt(ratePerYr) {
  const env = { ...process.env, DT_CORRECTIONS_DISABLED: '1' };
  delete env.ESSRT_GIA_ONLY_RATE_OVERRIDE;
  const args = [DT_FITTER, '--joint', '--gia-only-rate', String(ratePerYr)];
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`the ΔT fitter failed at rate ${ratePerYr}:\n${(r.stdout || '').slice(-2000)}\n${(r.stderr || '').slice(-2000)}`);
  const line = (r.stdout || '').split('\n').find((l) => l.trim().startsWith('JOINT-RESULT '));
  if (!line) throw new Error(`no JOINT-RESULT line from the ΔT fitter at rate ${ratePerYr}`);
  const j = JSON.parse(line.trim().slice('JOINT-RESULT '.length));
  if (j.giaOnlyRateOverride !== ratePerYr) throw new Error(`the ΔT fitter ran at ${j.giaOnlyRateOverride}, not the requested ${ratePerYr}`);
  return j;
}

/** least-squares parabola y = a (x − x0)² + c through the floor points; returns {x0, a, c} */
function parabola(points) {
  // fit y = p x² + q x + s
  let Sx = 0, Sx2 = 0, Sx3 = 0, Sx4 = 0, Sy = 0, Sxy = 0, Sx2y = 0;
  const n = points.length;
  for (const [x, y] of points) { Sx += x; Sx2 += x * x; Sx3 += x ** 3; Sx4 += x ** 4; Sy += y; Sxy += x * y; Sx2y += x * x * y; }
  // normal equations
  const A = [[Sx4, Sx3, Sx2], [Sx3, Sx2, Sx], [Sx2, Sx, n]], b = [Sx2y, Sxy, Sy];
  const sol = solve3(A, b);
  const [p, q, s] = sol;
  const x0 = -q / (2 * p);
  return { x0, a: p, c: s - q * q / (4 * p) };
}
function solve3(A, b) {
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < 3; i++) {
    let piv = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
    [M[i], M[piv]] = [M[piv], M[i]];
    for (let r = 0; r < 3; r++) { if (r === i) continue; const f = M[r][i] / M[i][i]; for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c]; }
  }
  return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
}

function main() {
  const inp = JSON.parse(fs.readFileSync(INPUT, 'utf8')).giaLoadPhysics.referees;
  const priorMean = inp.giaOnlyJ2RatePriorPerYr, priorSigma = inp.giaOnlyJ2RatePriorSigmaPerYr, band = inp.giaOnlyJ2RateJ2000PerYrBand;
  if (!Number.isFinite(priorMean) || !Number.isFinite(priorSigma)) throw new Error('gia-load-physics.json referees: the prior and its σ are required');

  // the embed must equal its JSON sources (the scan's chain reads the embed; this artifact stamps the sources)
  {
    const check = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'constants', 'generate.mjs')], { encoding: 'utf8' });
    if (check.status !== 0) {
      const why = ' the generated constants are STALE relative to their JSON sources — run `npm run constants:generate` first.';
      if (WRITE) { console.log('✗ REFUSING TO WRITE:' + why); process.exit(1); }
      console.log('⚠ WARNING:' + why + ' (diagnostic run continues)');
    }
  }

  console.log('══ THE GIA-ONLY PRESENT RATE — the profile likelihood over the ΔT fit against the Addendum 2020 record, with the satellite-minus-melt prior ══');
  console.log(`  prior ${(priorMean * 1e11).toFixed(2)} ± ${(priorSigma * 1e11).toFixed(2)} × 10⁻¹¹/yr (the independent measure); the published band [${(band[0] * 1e11).toFixed(1)}, ${(band[1] * 1e11).toFixed(1)}]`);
  console.log(`  scan ${(CONFIG.scan_from_per_yr * 1e11).toFixed(1)} → ${(CONFIG.scan_to_per_yr * 1e11).toFixed(1)} step ${(CONFIG.scan_step_per_yr * 1e11).toFixed(1)} (× 10⁻¹¹/yr), the ΔT fitter re-run at each\n`);
  console.log(`  ${'rate'.padStart(7)} ${'χ²_red'.padStart(8)} ${'full rms'.padStart(9)} ${'Espenak'.padStart(8)} ${'USNO'.padStart(11)} ${'ΔT₀'.padStart(7)}  guard`);
  const scan = [];
  for (let r = CONFIG.scan_from_per_yr; r >= CONFIG.scan_to_per_yr - 1e-20; r += CONFIG.scan_step_per_yr) {
    const rate = Number((r * 1e11).toFixed(3)) / 1e11;   // exact tenths
    const j = jointFitAt(rate);
    scan.push({ ratePerYr: rate, chi2Red: j.chi2Red, rmsFullS: j.rmsFull, rmsEspenakS: j.rmsEsp, usnoLodS: j.usno, deltaTStartS: j.deltaTStart, guardMet: j.guardMet });
    console.log(`  ${(rate * 1e11).toFixed(1).padStart(7)} ${j.chi2Red.toFixed(4).padStart(8)} ${j.rmsFull.toFixed(1).padStart(9)} ${j.rmsEsp.toFixed(2).padStart(8)} ${j.usno.toFixed(4).padStart(11)} ${j.deltaTStart.toFixed(2).padStart(7)}  ${j.guardMet ? 'met' : 'UNMET'}`);
  }
  const first = jointFitAt(scan[0].ratePerYr);   // the window and the σ-count, read off the fitter itself
  const nEff = first.refereeRowsAboveFloor, nGrid = first.n, floorS = first.floorS;

  // the likelihood: the floor's parabola
  const minPt = scan.reduce((a, s) => (s.chi2Red < a.chi2Red ? s : a), scan[0]);
  const floorPts = scan.filter((s) => s.chi2Red - minPt.chi2Red <= CONFIG.floor_dchi2_red).map((s) => [s.ratePerYr * 1e11, s.chi2Red]);
  if (floorPts.length < 3) throw new Error(`the floor has ${floorPts.length} point(s) — the scan's step or the floor's width is wrong for this curve`);
  const par = parabola(floorPts);                                   // in units of 10⁻¹¹/yr
  const likeMean = par.x0 * 1e-11;
  const likeSigma = 1 / Math.sqrt(nEff * par.a) * 1e-11;           // Δχ²_tot = N_eff · a · δ² = 1
  // the posterior: the Gaussian product
  const wP = 1 / (priorSigma * priorSigma), wL = 1 / (likeSigma * likeSigma);
  const postMean = (priorMean * wP + likeMean * wL) / (wP + wL), postSigma = Math.sqrt(1 / (wP + wL));
  const shipped = Math.round(postMean / CONFIG.recording_grain_per_yr) * CONFIG.recording_grain_per_yr;
  // the blind: the forward model at the prior's mean
  const blind = jointFitAt(Number((priorMean * 1e11).toFixed(3)) / 1e11);
  const atShipped = jointFitAt(shipped);

  console.log(`\n  the floor (${floorPts.length} points within Δχ²_red ${CONFIG.floor_dchi2_red} of the minimum ${minPt.chi2Red.toFixed(4)} at ${(minPt.ratePerYr * 1e11).toFixed(1)}): parabola minimum ${par.x0.toFixed(3)}, curvature ${par.a.toFixed(3)} per (10⁻¹¹/yr)²`);
  console.log(`  N_eff ${nEff} referee rows inside the window with σ above the model floor ${floorS} s (the grid has ${nGrid} samples; the rows at the floor constrain the stack, not the rate)`);
  console.log(`  likelihood ${(likeMean * 1e11).toFixed(3)} ± ${(likeSigma * 1e11).toFixed(3)} × 10⁻¹¹/yr`);
  console.log(`  prior      ${(priorMean * 1e11).toFixed(3)} ± ${(priorSigma * 1e11).toFixed(3)}  (${((likeMean - priorMean) / priorSigma).toFixed(2)} σ_prior from the likelihood)`);
  console.log(`  POSTERIOR  ${(postMean * 1e11).toFixed(3)} ± ${(postSigma * 1e11).toFixed(3)} × 10⁻¹¹/yr → shipped ${(shipped * 1e11).toFixed(2)} (the grain ${CONFIG.recording_grain_per_yr.toExponential(0)}/yr); the ΔT fit there χ²_red ${atShipped.chi2Red.toFixed(4)}, full rms ${atShipped.rmsFull.toFixed(1)} s, guard ${atShipped.guardMet ? 'met' : 'UNMET'}`);
  console.log(`  BLIND      the forward model at the prior's mean: χ²_red ${blind.chi2Red.toFixed(3)}, full rms ${blind.rmsFull.toFixed(1)} s, guard ${blind.guardMet ? 'met' : 'UNMET'} — the record's verdict on the literature-valued budget, recorded`);
  if (shipped < band[0] || shipped > band[1]) console.log(`  ⚠ the posterior lies OUTSIDE the published band [${band[0]}, ${band[1]}] — a finding on the band, said so`);

  const record = {
    _description: 'The GIA-only present J̇₂ the GIA channel\'s slow mode is solved on — the POSTERIOR of the satellite-minus-melt measure (the prior, public/input/gia-load-physics.json referees) and the eclipse record\'s profile likelihood over the ΔT joint fit against the Addendum 2020 record (Morrison, Stephenson, Hohenkerk & Zawilski 2021); GENERATED by packages/fitting/src/gia-rate-posterior.cjs (node tools/fit/gia-rate-posterior.js --write). The ONE eclipse-constrained input of the day-length budget, declared on every surface; the eclipse timings, the ΔT shape and the millennial structure stay the clock\'s tests. shipped: the value the chain reads (FITTED.GIA_RATE_POSTERIOR). The scan, the likelihood, the prior and the blind reading are the record the registry and the gate quote.',
    generated_by: CONFIG.generator,
    shipped: { giaOnlyJ2RateJ2000PerYr: shipped, posteriorSigmaPerYr: Number((postSigma).toExponential(3)) },
    prior: { meanPerYr: priorMean, sigmaPerYr: priorSigma, source: 'gia-load-physics.json referees giaOnlyJ2RatePriorPerYr — Kiani Shahvandi et al. 2024\'s independent −0.80 ± 0.10 ms/cy through the degree-2 identity', bandPerYr: band },
    likelihood: { meanPerYr: Number(likeMean.toExponential(4)), sigmaPerYr: Number(likeSigma.toExponential(3)), parabola: { minimumRateE11: par.x0, curvaturePerE11Sq: par.a, chi2RedAtMinimum: par.c }, floorPoints: floorPts.length, floorDchi2Red: CONFIG.floor_dchi2_red, nEffRefereeRowsAboveFloor: nEff, gridSamples: nGrid, modelFloorS: floorS, referee: REFEREE },
    posterior: { meanPerYr: Number(postMean.toExponential(4)), sigmaPerYr: Number(postSigma.toExponential(3)), priorPullSigma: Number(((likeMean - priorMean) / priorSigma).toFixed(3)) },
    blindAtPrior: { ratePerYr: Number((priorMean * 1e11).toFixed(3)) / 1e11, chi2Red: blind.chi2Red, rmsFullS: blind.rmsFull, rmsEspenakS: blind.rmsEsp, guardMet: blind.guardMet },
    atShipped: { chi2Red: atShipped.chi2Red, rmsFullS: atShipped.rmsFull, rmsEspenakS: atShipped.rmsEsp, usnoLodS: atShipped.usno, deltaTStartS: atShipped.deltaTStart, guardMet: atShipped.guardMet },
    scan,
    recordingGrainPerYr: CONFIG.recording_grain_per_yr,
  };
  record.inputs = buildInputsBlock(CONFIG.generator, [
    'packages/fitting/src/gia-rate-posterior.cjs',
    'tools/fit/gia-rate-posterior.js',
    'packages/fitting/src/dt-corrections-fit.cjs',
    'tools/fit/dt-corrections-fit.js',
    REFEREE,
    'public/input/gia-load-physics.json',
    'public/input/climate-formula-coefficients.json',
    'public/input/astro-reference.json',
    'data/astrogeo22-earth-moon.json',
    'data/ice-threshold-fit.json',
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
    // the model's slices MINUS the cardinal solve (plan 72 piece B's plant: this was the one declarer left that planned
    // a hand re-close on a cardinal-only edit; the ΔT fit it profiles reads the Addendum record and the chain, never
    // the cardinal instants — only cardinal-instants.js and surface.js read that context)
    ...modelSourceFilesExcluding(['cardinal-instants.js']),
  ]);

  if (WRITE) {
    fs.writeFileSync(OUT, JSON.stringify(record, null, 2) + '\n');
    console.log(`\n  ✓ wrote ${path.relative(ROOT, OUT)} — next: npm run constants:generate, then the ΔT re-close (DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --joint --write), then npm run regen:cascade -- --run`);
  } else if (fs.existsSync(OUT)) {
    const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const same = prev.shipped && prev.shipped.giaOnlyJ2RateJ2000PerYr === shipped;
    console.log(`\n  ${same ? 'REPRODUCED' : 'DIVERGED'}: the recorded shipped value ${prev.shipped && prev.shipped.giaOnlyJ2RateJ2000PerYr} vs this run's ${shipped}${same ? '' : ' — a conscious re-close writes with --write'}`);
    if (!same) process.exit(1);
  } else {
    console.log('\n  Dry run — add --write to record data/gia-rate-posterior.json');
  }
}

main();
