/**
 * The GIA channel from load physics (holisticuniverse plan 69; doc 111 §1.59) — contract pins:
 *   - the anchor is exact: α(2000) ≡ α₀, J₂/J₂₀ ≡ 1, the load at J2000 ≡ 0 (the plateau);
 *   - the inputs (R-G): the geometry inside its published band, the solve's amplitude input ≡ the referee's
 *     glacial-peak stage (one number, two homes: the input and the comparison record);
 *   - the solve: a root, 0 ≤ f ≤ 1, τ₂ inside the scan and not at an edge, the glacial-peak amplitude and the
 *     GIA-only present rate reproduce their inputs (the two equations the slow mode is solved on);
 *   - R-amp: the 3-Myr mean inside ×2 of Farhat 2022's band and with Lourens 2001's sign; the last interglacial
 *     against the referee's +0.10 % is a RECORDED FINDING (0.3× — the form under-reads the Eemian), pinned to its
 *     recorded band so a move is noticed, never a pass;
 *   - R-rate: the GIA day-length share at J2000 inside the literature's −1.10 … −0.50 ms/cy;
 *   - R-budget: lunar + solar + GIA at J2000 within 0.10 ms/cy of the eclipse era's +1.78 ± 0.03;
 *   - R-fore: the channel's forecast ≡ the fit artifact's forward table (the one-home evaluator, bit-exact), the
 *     forecast attached to the plateau with zero slope (the J2000 rates stay the record's), the band edges'
 *     scenarios construct and bracket the drawn one, the volume read C¹ between its nodes;
 *   - R-melt (plan 70 §7 6b): the committed melt reads the cited table at the drawn release and melts nothing under
 *     natural CO₂; every component's course passes through its cited value at the source's horizon; Antarctica's
 *     time constant is SOLVED on Winkelmann 2015's first-millennium metres and Greenland's logistic DERIVED from the
 *     cited peak-rate window (no typed shape number); the melt starts from rest with the horizon rate below the
 *     cited 0.05 m/cy; each sheet enters by its own P₂; the glacial weight is 1 at J2000 and 0 for good after the
 *     first full glacial ahead; the load is the composition identity;
 *   - R-deep: beyond the table the quasi-static response of the cited baseline, in closed form; the solar transfer
 *     is zero at J2000, grows through the record domain and is HELD beyond it (the torque off, the momentum kept);
 *     the J2000 day is untouched;
 *   - the joins are continuous at the record hand-over, the record's end and the forecast's reach; the reads are
 *     pure in the year.
 *
 * ESSRT_GIA_PLANT=1 — the fail-proof: the fluid Love number's sign flipped (+0.98: a load the Earth does not
 * compensate) — the solve has no physical root and R-budget fails.
 *
 *   node packages/physics/test/gia-channel.test.mjs   (exit 1 on fail)
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const DT = require(join(ROOT, 'tools/lib/deep-time.js'));
const { createGiaChannel, DEFAULT_CONSTANTS: C, FITTED_COEFFICIENTS: F, ICE_LOAD_ARTIFACT, FORECAST_ARTIFACT } = await import(join(ROOT, 'packages/physics/src/index.js'));
const { publishedCurves, lodBudget } = require(join(ROOT, 'packages/reference/src/index.cjs'));
const { createCommittedMelt } = require(join(ROOT, 'packages/physics/src/climate/committed-melt.cjs'));
const FIT = JSON.parse((await import('node:fs')).readFileSync(join(ROOT, 'data/ice-threshold-fit.json'), 'utf8'));
const POST = JSON.parse((await import('node:fs')).readFileSync(join(ROOT, 'data/gia-rate-posterior.json'), 'utf8'));   // the eclipse-constrained GIA-only rate's record
const INCEPTION = publishedCurves ? require(join(ROOT, 'packages/reference/src/index.cjs')).glacialInception : null;
const PLANT = process.env.ESSRT_GIA_PLANT === '1';

const LP = C.giaLoadPhysics, REF = lodBudget.LOD_BUDGET_REFEREES, FARHAT = publishedCurves.GIA_FARHAT_2022;
const ALPHA0 = C.physicalConstants.earthMoiFactorJ2000, J2 = C.physicalConstants.earthJ2;
const lodMsPerCyFromJ2dot = (/** @type {number} */ j2dotPerYr) => 86400e3 * (2 / 3) * j2dotPerYr / ALPHA0 * 100;
/** a channel on the shipped inputs with overrides (the band edges, the plant) */
const build = (/** @type {Record<string, any>} */ over = {}) => createGiaChannel({
  loadResponse: { ...LP.loadResponse, ...(over.loadResponse || {}) },
  // the solve's rate input is the eclipse-constrained POSTERIOR (data/gia-rate-posterior.json), as the chain passes it
  referees: { ...LP.referees, giaOnlyJ2RateJ2000PerYr: POST.shipped.giaOnlyJ2RateJ2000PerYr, ...(over.referees || {}) }, iceInventory: C.deepTime.iceInventory,
  iceLoad: ICE_LOAD_ARTIFACT, forecast: FORECAST_ARTIFACT, iceThreshold: F.ICE_THRESHOLD,
  j2J2000: J2, alphaJ2000: ALPHA0, earthMassKg: DT.EPOCH_PARAMS.earthMassKg, iceMeanP2: over.iceMeanP2, forecastScenarioId: over.forecastScenarioId,
});
const g = PLANT ? build({ loadResponse: { loveNumberFluidK2: -LP.loadResponse.loveNumberFluidK2 } }) : DT.alphaGia;
const S = DT.solarTorque;

/** @type {string[]} */
const failures = [];
/** @param {string} name @param {boolean} ok @param {string} detail */
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${detail ? ' — ' + detail : ''}`); if (!ok) failures.push(`${name}: ${detail}`); };
const pct = (/** @type {number} */ x) => (x * 100).toFixed(4) + ' %';

// ── the anchor ──
check('α(2000) ≡ α₀', g.alphaAt(2000) === ALPHA0, `${g.alphaAt(2000)}`);
check('J₂/J₂₀ ≡ 1 at J2000', g.j2RatioAt(2000) === 1, `${g.j2RatioAt(2000)}`);
check('the load at J2000 ≡ 0 (the Holocene plateau)', g.loadMetresAt(2000) === 0 && g.loadMetresAt(2000 - LP.loadResponse.holoceneLoadPlateauStartKyr * 1000 + 1) === 0, `${g.loadMetresAt(2000)}`);
check('the J2000 day untouched by the solar term', S.lEmAtAgeKgm2S(0) === DT.EPOCH_PARAMS.totalAngularMomentumKgM2S && Math.abs(DT.meanLodSecondsAtAge(0) - DT.LOD_KINEMATIC_J2000_S) < 1e-10, `L_EM(0) ≡ L_EM,0; the day ${DT.meanLodSecondsAtAge(0)} (the Layer-0 round trip's ulp)`);

// ── R-G: the inputs ──
const [p2lo, p2hi] = LP.loadResponse.iceMeanP2Band;
check('R-G: ⟨P₂⟩ice inside its band', g.solved.iceMeanP2 >= p2lo && g.solved.iceMeanP2 <= p2hi, `${g.solved.iceMeanP2} in [${p2lo}, ${p2hi}] (ICE-6G_C's window spread, plan 69 F1)`);
check('R-G: the solve\'s amplitude input ≡ the referee stage', Math.abs(LP.referees.glacialPeakAmplitudeRel - FARHAT.stages[0].permil / 1000) < 1e-15, `${LP.referees.glacialPeakAmplitudeRel} vs ${FARHAT.stages[0].permil} ‰`);
check('R-G: the referee bands bracket the inputs (the amplitude; the GIA-only rate\'s prior AND its posterior)', LP.referees.glacialPeakAmplitudeRelBand[0] <= LP.referees.glacialPeakAmplitudeRel && LP.referees.glacialPeakAmplitudeRel <= LP.referees.glacialPeakAmplitudeRelBand[1] && LP.referees.giaOnlyJ2RateJ2000PerYrBand[0] <= LP.referees.giaOnlyJ2RatePriorPerYr && LP.referees.giaOnlyJ2RatePriorPerYr <= LP.referees.giaOnlyJ2RateJ2000PerYrBand[1] && LP.referees.giaOnlyJ2RateJ2000PerYrBand[0] <= POST.shipped.giaOnlyJ2RateJ2000PerYr && POST.shipped.giaOnlyJ2RateJ2000PerYr <= LP.referees.giaOnlyJ2RateJ2000PerYrBand[1], `prior ${LP.referees.giaOnlyJ2RatePriorPerYr}, posterior ${POST.shipped.giaOnlyJ2RateJ2000PerYr} in [${LP.referees.giaOnlyJ2RateJ2000PerYrBand}]`);
// ── the eclipse-constrained input (plan 69 F2's follow-up): the posterior artifact, its two measurements and the blind reading ──
check('the chain\'s solve input IS the posterior artifact\'s shipped value (FITTED.GIA_RATE_POSTERIOR ≡ data/gia-rate-posterior.json)', F.GIA_RATE_POSTERIOR && F.GIA_RATE_POSTERIOR.giaOnlyJ2RateJ2000PerYr === POST.shipped.giaOnlyJ2RateJ2000PerYr, `${F.GIA_RATE_POSTERIOR && F.GIA_RATE_POSTERIOR.giaOnlyJ2RateJ2000PerYr} vs ${POST.shipped.giaOnlyJ2RateJ2000PerYr}`);
check('the posterior sits within 2σ of its prior (the independent measure) and is sharper than it', Math.abs(POST.posterior.meanPerYr - LP.referees.giaOnlyJ2RatePriorPerYr) <= 2 * LP.referees.giaOnlyJ2RatePriorSigmaPerYr && POST.posterior.sigmaPerYr < LP.referees.giaOnlyJ2RatePriorSigmaPerYr, `posterior ${POST.posterior.meanPerYr} ± ${POST.posterior.sigmaPerYr} vs prior ${LP.referees.giaOnlyJ2RatePriorPerYr} ± ${LP.referees.giaOnlyJ2RatePriorSigmaPerYr} (pull ${POST.posterior.priorPullSigma} σ)`);
check('the posterior\'s prior is the input\'s (ONE home)', POST.prior.meanPerYr === LP.referees.giaOnlyJ2RatePriorPerYr && POST.prior.sigmaPerYr === LP.referees.giaOnlyJ2RatePriorSigmaPerYr, `${POST.prior.meanPerYr} ± ${POST.prior.sigmaPerYr}`);
// the recorded band re-based 2026-12-20 (plan 71 B): the day-length law lowers the tidal total by 0.05 ms/cy, so the forward
// model at the prior's mean sits 0.17 ms/cy from the record where 0.12 had — χ²_red 28 → 69, the quadratic of the gap; the
// band moved with its reason, the row still reads the blind value the posterior artifact records
check('the BLIND reading — the forward model at the prior\'s mean — fails the fit\'s guard (the record\'s verdict on the literature-valued budget, RECORDED, inside its recorded band)', !POST.blindAtPrior.guardMet && POST.blindAtPrior.chi2Red >= 10 && POST.blindAtPrior.chi2Red <= 100, `χ²_red ${POST.blindAtPrior.chi2Red} at ${POST.blindAtPrior.ratePerYr}`);
check('the ΔT fit at the shipped posterior meets the guard', POST.atShipped.guardMet && POST.atShipped.chi2Red <= 2, `χ²_red ${POST.atShipped.chi2Red}, full rms ${POST.atShipped.rmsFullS} s`);
check('the m/‰ line is the record\'s (plan 26 measured ~67)', g.solved.metresPerPermil > 50 && g.solved.metresPerPermil < 85, `${g.solved.metresPerPermil.toFixed(2)} m/‰`);

// ── the solve ──
const sv = g.solved;
check('the solve found a root with a physical share', sv.root && sv.f >= 0 && sv.f <= 1, `f ${sv.f.toFixed(4)}, root ${sv.root}`);
check('τ₂ inside the scan, not at an edge', sv.tau2Kyr > 2.2 && sv.tau2Kyr < 450, `τ₂ ${sv.tau2Kyr.toFixed(2)} kyr`);
check('the glacial-peak amplitude reproduces its input', Math.abs(sv.glacialPeakRel - LP.referees.glacialPeakAmplitudeRel) < 1e-9, `${pct(sv.glacialPeakRel)} vs ${pct(LP.referees.glacialPeakAmplitudeRel)}`);
check('the GIA-only present rate reproduces its solve input (the posterior)', Math.abs(g.budget.giaOnlyJ2RateJ2000PerYr / POST.shipped.giaOnlyJ2RateJ2000PerYr - 1) < 1e-6, `${g.budget.giaOnlyJ2RateJ2000PerYr.toExponential(4)} vs ${POST.shipped.giaOnlyJ2RateJ2000PerYr}`);
check('the J2000 rate is the record\'s: the elastic term on the plateau ≈ 0', Math.abs(g.budget.elasticJ2RateJ2000PerYr) < 1e-12, `${g.budget.elasticJ2RateJ2000PerYr.toExponential(3)} /yr`);

// ── R-amp ──
const r = g.readings;
const [fLo, fHi] = FARHAT.meanLast3MyrPermil.map((/** @type {number} */ v) => v / 1000);
check('R-amp: the 3-Myr mean inside ×2 of Farhat 2022\'s band', r.mean3MyrRel <= fHi / 2 && r.mean3MyrRel >= fLo * 2, `${pct(r.mean3MyrRel)} vs [${pct(fLo)}, ${pct(fHi)}]`);
check('R-amp: the secular mean has Lourens 2001\'s sign', Math.sign(r.mean3MyrRel) === REF.lourens2001.meanLast3MyrSign, `${pct(r.mean3MyrRel)}`);
const eemianRatio = r.lastInterglacialRel / (FARHAT.stages[1].permil / 1000);
check('R-amp: the last interglacial — the RECORDED FINDING (0.3× the referee), inside its recorded band', eemianRatio >= 0.25 && eemianRatio <= 0.5, `${pct(r.lastInterglacialRel)} vs ${FARHAT.stages[1].permil} ‰: ${eemianRatio.toFixed(3)}× (outside ×2 of the referee — the form under-reads the Eemian; plan 69 §10)`);
check('the last-800-kyr extremes carry the referees\' class of amplitude', r.last800KyrMinRel < -0.0009 && r.last800KyrMaxRel > 0, `${pct(r.last800KyrMinRel)} … ${pct(r.last800KyrMaxRel)} — the day swing ${(86400e3 * g.alphaPerDeltaJ2Rel * (r.last800KyrMaxRel - r.last800KyrMinRel) / ALPHA0).toFixed(0)} ms`);

// ── R-rate and R-budget at J2000 (the record's side) ──
const d = DT.dLodDtDecompositionAtAge(0);
const [bLo, bHi] = REF.kianiShahvandi2024.giaLodRateLiteratureBandMsPerCy;
check('R-rate: the GIA share inside the literature band', d.gia >= bLo && d.gia <= bHi, `${d.gia.toFixed(3)} ms/cy in [${bLo}, ${bHi}] (the models' ${REF.kianiShahvandi2024.giaLodRateModelsMsPerCy} ± ${REF.kianiShahvandi2024.giaLodRateModelsSigmaMsPerCy}, the eclipse budget's ${REF.kianiShahvandi2024.giaLodRateEclipseBudgetMsPerCy} ± ${REF.kianiShahvandi2024.giaLodRateEclipseBudgetSigmaMsPerCy})`);
// the day's response to a moment change under the day-length law (plan 71 B): LOD = 2π/(ω − n′) and C(ω) = A(1 + κω²),
// so dLOD/LOD = (ω/(ω − n′))·(1 + κω²)/(1 + 3κω²)·dα/α — the identity's bare dLOD/LOD = dα/α times 0.9978 at J2000
const LAW = DT.dayLengthLaw, W_SID = LAW.siderealSpinRateJ2000RadPerS, KW2 = LAW.kappaS2 * W_SID * W_SID;
const momentResponse = (W_SID / (2 * Math.PI / 86400)) * (1 + KW2) / (1 + 3 * KW2);
check('the GIA row IS the channel\'s solved rate through the identity, on the law\'s response of the day to the moment', Math.abs(d.gia - lodMsPerCyFromJ2dot(g.budget.j2RateJ2000PerYr) * momentResponse) < 1e-6, `${d.gia.toFixed(6)} vs ${(lodMsPerCyFromJ2dot(g.budget.j2RateJ2000PerYr) * momentResponse).toFixed(6)} (the bare identity ${lodMsPerCyFromJ2dot(g.budget.j2RateJ2000PerYr).toFixed(6)}, the response ${momentResponse.toFixed(5)})`);
const smh = REF.stephensonMorrisonHohenkerk2016;
check('R-budget: lunar + solar + GIA within 0.10 ms/cy of the eclipse era\'s secular rate', Math.abs(d.net_L2 - smh.secularLodRateMsPerCy) <= 0.10, `${d.tidal.toFixed(3)} + ${d.solar.toFixed(3)} + ${d.gia.toFixed(3)} = ${d.net_L2.toFixed(3)} vs ${smh.secularLodRateMsPerCy} ± ${smh.secularLodRateSigmaMsPerCy} (SMH 2016); IERS ${DT.EPOCH_PARAMS ? '' : ''}`);
// ── R-tide (plan 69 F2): the tidal half against the literature total and the constituent table ──
const KS = REF.kianiShahvandi2024, DH = REF.daher2021, ST = LP.solarTide;
const omegaArcsecPerCy = C.physicalConstants.gmstMeanSiderealRateDegPerDay * 3600 * 36525;
const msPerCyOf = (/** @type {number} */ arcsecPerCy2) => -86400e3 * arcsecPerCy2 / omegaArcsecPerCy;
/** @type {Record<string, number>} */
const d6 = DH.spinDecelerationArcsecPerCy2;
const tableTotal = Object.values(d6).reduce((s, v) => s + v, 0);
check('R-tide: the solar input\'s constituents ≡ the referee table\'s rows, and its table total', ['S2', 'P1', 'K1', 'K2'].every((k) => ST.constituentSpinDecelerationArcsecPerCy2[k] === d6[k]) && Math.abs(ST.tableTotalArcsecPerCy2 - tableTotal) < 0.05, `${JSON.stringify(ST.constituentSpinDecelerationArcsecPerCy2)}; Σ ${tableTotal.toFixed(1)} vs ${ST.tableTotalArcsecPerCy2} ″/cy²`);
check('R-tide: the referee table sums to the literature\'s tidal total — the 2.40 is lunar + solar', Math.abs(msPerCyOf(tableTotal) - KS.tidalLodRateMsPerCy) <= KS.tidalLodRateSigmaMsPerCy, `${msPerCyOf(tableTotal).toFixed(3)} vs ${KS.tidalLodRateMsPerCy} ± ${KS.tidalLodRateSigmaMsPerCy} ms/cy (Williams & Boggs 2016 via Kiani Shahvandi 2024)`);
// the solar row is the cited constituents' VERTICAL transfer through the law (plan 71 B): dω/dt = −T_z (1 + κω²)/(C cos ε̄ (1 + 3κω²)),
// T_z from the cited rows' dω/dt AND dε/dt (gia-load-physics.json solarTide) — recomputed here from the chain's own pieces
const EPS0 = (DT.meanObliquityCitedDegAtAge(0) * Math.PI) / 180, LOD0 = DT.meanLodSecondsAtAge(0);
const transferMsPerCy = ((LOD0 * LOD0) / (2 * Math.PI)) * ((S.torqueZKgM2PerS2 * (1 + KW2)) / (DT.iEarthAtAge(0) * Math.cos(EPS0) * (1 + 3 * KW2))) * 365.25 * 86400 * 100 * 1000;
check('the solar row IS the cited constituents\' vertical transfer (S2 + P1 + the Sun\'s part of K1 and K2, their dω/dt and dε/dt rows through the law)', Math.abs(d.solar - transferMsPerCy) < 1e-9 && Math.abs(S.kSolarFraction - 0.315) < 0.01, `${d.solar.toFixed(4)} vs ${transferMsPerCy.toFixed(4)} ms/cy (the rows' bare dω/dt sum ${msPerCyOf(S.spinDecelerationArcsecPerCy2).toFixed(4)}); r ${S.tideRaisingRatio.toFixed(4)}, the K partition ${S.kSolarFraction.toFixed(4)} (Doodson 0.317); the derived share ${S.shareOfBrakingTorque.toFixed(4)}`);
const sumOf = (/** @type {readonly string[]} */ names) => names.reduce((/** @type {number} */ s, /** @type {string} */ k) => s + d6[k], 0);
const solarFloor = sumOf(DH.solarOnlyConstituents), solarCeil = solarFloor + S.kSolarFraction * sumOf(DH.lunisolarConstituents);
const lunarLo = msPerCyOf(tableTotal - solarCeil), lunarHi = msPerCyOf(tableTotal - solarFloor);
check('R-tide (ii): the lunar row inside the lunar constituents\' sum', d.tidal >= lunarLo - KS.tidalLodRateSigmaMsPerCy && d.tidal <= lunarHi + KS.tidalLodRateSigmaMsPerCy, `${d.tidal.toFixed(3)} in [${lunarLo.toFixed(3)}, ${lunarHi.toFixed(3)}] ± ${KS.tidalLodRateSigmaMsPerCy}`);
const tidalExcess = d.tidal + d.solar - KS.tidalLodRateMsPerCy;
check('R71-6 (plan 71 B): lunar + solar against the literature\'s tidal total — within 0.03 ms/cy (the chain\'s LLR recession 38.2 against the table\'s Earth-tide 38.8 mm/yr carries the residual; plan 69\'s recorded +0.07 of the scalar law dissolved by the vertical law)', Math.abs(tidalExcess) <= 0.03, `${(d.tidal + d.solar).toFixed(3)} vs ${KS.tidalLodRateMsPerCy} ± ${KS.tidalLodRateSigmaMsPerCy}: ${tidalExcess >= 0 ? '+' : ''}${tidalExcess.toFixed(3)} ms/cy`);

// ── R-fore ──
const fw = FIT.forward[g.forecastScenarioId];
let maxd = 0, offRows = 0; for (let i = 0; i < fw.kyrAhead.length; i++) { const v = g.forecastLoadMetresRelJ2000At(2000 + fw.kyrAhead[i] * 1000); maxd = Math.max(maxd, Math.abs(v - fw.loadMetresRelJ2000[i])); if (Number(v.toFixed(3)) !== fw.loadMetresRelJ2000[i]) offRows++; }
check('R-fore: the channel\'s forecast ≡ the fit artifact\'s forward table (the one-home model from the recorded J2000 state; the table\'s 1-mm primaries reproduced exactly)', offRows === 0, `${offRows} row(s) off; max |Δ| ${maxd.toExponential(2)} m over ${fw.kyrAhead.length} rows (${g.forecastScenarioId})`);
check('R-fore: the forecast\'s switches ≡ the table\'s', JSON.stringify(fw.transitions.map((/** @type {{kyrAhead: number, to: string}} */ t) => `${t.kyrAhead}${t.to}`)) === JSON.stringify([...Array(fw.kyrAhead.length).keys()].flatMap((k) => (k > 0 && g.forecastRegimeAt(2000 + k * 1000) !== g.forecastRegimeAt(2000 + (k - 1) * 1000) ? [`${k}${g.forecastRegimeAt(2000 + k * 1000)}`] : []))), `${fw.transitions.map((/** @type {{kyrAhead: number, from: string, to: string}} */ t) => `+${t.kyrAhead} ${t.from}→${t.to}`).join(', ')}; the first inception ${g.forecastInceptionKyrAhead} kyr ahead`);
// plan 70 §3 — the pre-registered rules, read off the fit record: 1 and 3 pass; 2 and 4 are RECORDED FINDINGS pinned so a move is noticed, never a pass
check('plan-70 rule 1: the switch level sits above the rule\'s inception level', FIT.rules.rule1.pass === true, `${FIT.rules.rule1.i0RefWm2.toFixed(1)} > β ${FIT.rules.rule1.betaWm2} W/m²`);
check('plan-70 rule 3: the hindcast\'s R² ≥ the orbital line\'s', FIT.rules.rule3.pass === true && FIT.rules.rule3.r2 >= FIT.rules.rule3.orbitalLineR2, `${FIT.rules.rule3.r2} vs ${FIT.rules.rule3.orbitalLineR2.toFixed(4)}`);
const r2m = FIT.rules.rule2.matches, r2miss = r2m.filter((/** @type {{modelMinusRecordKyr: number|null}} */ m) => m.modelMinusRecordKyr === null || Math.abs(m.modelMinusRecordKyr) > FIT.rules.rule2.tolKyr);
check('plan-70 rule 2 — the RECORDED FINDING: seven of eight terminations inside ±6 kyr, T8 at +9 (the forcing agrees with La2004 within 1 kyr there: the ice model\'s own)', r2m.length === 8 && r2miss.length === 1 && r2miss[0].recordKyr > 700 && r2miss[0].recordKyr < 710 && r2miss[0].modelMinusRecordKyr > 6 && r2miss[0].modelMinusRecordKyr < 12, r2m.map((/** @type {{recordKyr: number, modelMinusRecordKyr: number|null}} */ m) => `${m.recordKyr}${m.modelMinusRecordKyr === null ? '(none)' : (m.modelMinusRecordKyr >= 0 ? '+' : '') + m.modelMinusRecordKyr}`).join(' '));
const r4 = FIT.rules.rule4.byScenario;
check('plan-70 rule 4 — the RECORDED FINDING: the rule\'s 15-m inception and the model\'s switch select different insolation minima (gaps 44–357 kyr, the thresholds 11 W/m² apart in a low-eccentricity future)', FIT.rules.rule4.pass === false && Object.values(r4).every((/** @type {any} */ s) => s.ruleMinusModelKyr === null || s.ruleMinusModelKyr > 20), Object.entries(r4).map(([id, s]) => `${id}: switch +${s.modelSwitchKyrAhead} / rule +${s.ruleInceptionKyrAhead}`).join('; '));
// plan 68 R3's bars on the cited inception years (Archer & Ganopolski 2005, Ganopolski 2016 — comparison data, never an input): natural ±10 kyr of 50, 1000 Gt C ±20 kyr of 130
if (INCEPTION) {
  const ag = INCEPTION.GLACIAL_INCEPTION_REFEREES.archerGanopolski2005;
  const sw = (/** @type {string} */ id) => r4[id]?.modelSwitchKyrAhead;
  check('R-ref: the natural inception within ±10 kyr of the cited 50 kyr', Math.abs(sw('natural') - ag.naturalNextInceptionKyr) <= 10, `the model's switch +${sw('natural')} kyr vs ${ag.naturalNextInceptionKyr} (Berger & Loutre 2002; Archer & Ganopolski 2005; Ganopolski 2016)`);
  check('R-ref: the 1000 Gt C inception within ±20 kyr of the cited 130 kyr', Math.abs(sw('anthropogenic-1000GtC') - ag.nextInceptionKyrByGtC[1000]) <= 20, `the model's switch +${sw('anthropogenic-1000GtC')} kyr vs ${ag.nextInceptionKyrByGtC[1000]} (Archer & Ganopolski 2005); 300 Gt C +${sw('anthropogenic-300GtC')} vs ${ag.nextInceptionKyrByGtC[300]}; 5000 Gt C +${sw('anthropogenic-5000GtC')} vs ${ag.nextInceptionKyrByGtC[5000]} (recorded)`);
}
check('R-fore: the drawn scenario is the input file\'s', g.forecastScenarioId === FORECAST_ARTIFACT.co2.scenarios.drawn, g.forecastScenarioId);
// the attachment's instant moved from +500 to +100 yr (plan 70 §7 6b): with the committed melt in the forecast a 500-yr-old
// rate IS physical (Antarctica's first-millennium loss); the J2000 rates stay the record's, read within the first century
check('R-fore: the forecast attaches to the plateau with zero slope', Math.abs(g.loadMetresAt(2001)) < 1e-4 && Math.abs(g.alphaRateAt(2000.1) - g.alphaRateAt(2000)) < 0.05 * Math.abs(g.alphaRateAt(2000)), `load(2001) ${g.loadMetresAt(2001).toExponential(2)} m; dα/dyr 2000 → 2000.1: ${g.alphaRateAt(2000).toExponential(4)} → ${g.alphaRateAt(2000.1).toExponential(4)}`);
// the committed melt (plan 70 §7 6b; ONE home climate/committed-melt.cjs on public/input/committed-sea-level-rise.json)
const MELT = FORECAST_ARTIFACT.committedMelt;
const meltRow = (/** @type {number} */ gtc) => { const r = MELT.commitment.rows; if (gtc <= r[0].cumulativeGtC) return { a: r[0].antarcticM * gtc / r[0].cumulativeGtC, g: (r[0].greenlandM + r[0].glaciersM) * gtc / r[0].cumulativeGtC }; for (let i = 1; i < r.length; i++) if (gtc <= r[i].cumulativeGtC) { const f = (gtc - r[i - 1].cumulativeGtC) / (r[i].cumulativeGtC - r[i - 1].cumulativeGtC); return { a: r[i - 1].antarcticM + f * (r[i].antarcticM - r[i - 1].antarcticM), g: (r[i - 1].greenlandM + r[i - 1].glaciersM) + f * ((r[i].greenlandM + r[i].glaciersM) - (r[i - 1].greenlandM + r[i - 1].glaciersM)) }; } const l = r[r.length - 1]; return { a: l.antarcticM, g: l.greenlandM + l.glaciersM }; };
const drawnGtC = FORECAST_ARTIFACT.co2.scenarios.scenarios.find((/** @type {any} */ s) => s.id === g.forecastScenarioId).releaseGtC;
const mr = meltRow(drawnGtC);
const MC = g.forecastMeltCourse, H = MC.horizonKyr;
check('R-melt: the drawn scenario\'s committed melt reads the cited table at its release', Math.abs(g.forecastMelt.antarcticHorizonMetres - mr.a) < 1e-9 && Math.abs(g.forecastMelt.greenlandAndGlaciersHorizonMetres - mr.g) < 1e-9, `${drawnGtC} Gt C: Antarctica ${g.forecastMelt.antarcticHorizonMetres.toFixed(2)} m, Greenland + glaciers ${g.forecastMelt.greenlandAndGlaciersHorizonMetres.toFixed(2)} m after ${H} kyr (Van Breedam 2020 Tables 1/A3, linear in the release)`);
check('R-melt: the natural scenario melts nothing', build({ forecastScenarioId: 'natural' }).forecastMelt.commitmentMetres === 0, '');
check('R-melt: every component\'s course passes THROUGH its cited value at the source\'s horizon', Math.abs(MC.antarcticMetresAt(H) - MC.antarcticHorizonMetres) < 1e-9 && Math.abs(MC.greenlandAndGlaciersMetresAt(H) - MC.greenlandAndGlaciersHorizonMetres) < 1e-9, `at +${H} kyr: ${MC.antarcticMetresAt(H).toFixed(3)} / ${MC.greenlandAndGlaciersMetresAt(H).toFixed(3)} m`);
const FM = MELT.timeCourse.antarctic.firstMillennium;
const meltCited = createCommittedMelt({ table: MELT, releaseGtC: FM.cumulativeGtC });
check('R-melt: Antarctica\'s first millennium at the cited release ≡ Winkelmann 2015\'s metres — τ SOLVED on the sentence, never typed', Math.abs(meltCited.antarcticMetresAt(1) - FM.metres) < 1e-6 && MC.tauAntarcticKyr === meltCited.tauAntarcticKyr, `${meltCited.antarcticMetresAt(1).toFixed(4)} m of ${meltCited.antarcticHorizonMetres.toFixed(3)} at ${FM.cumulativeGtC} Gt C (${(MC.antarcticFirstMillenniumFraction * 100).toFixed(0)} %: "most of the ice loss within the first millennium"); τ_A ${MC.tauAntarcticKyr.toFixed(3)} kyr`);
const dG = (/** @type {number} */ t) => (MC.greenlandAndGlaciersMetresAt(t + 1e-3) - MC.greenlandAndGlaciersMetresAt(t - 1e-3)) / 2e-3;
const [wLo, wHi] = MELT.timeCourse.greenlandAndGlaciers.peakRateWindowKyr, rPeak = dG(MC.greenlandPeakKyr);
check('R-melt: Greenland\'s rate has the cited 4000–8000-yr window as its half-maximum window (the centre and width DERIVED, never typed)', Math.abs(dG(wLo) / rPeak - 0.5) < 1e-4 && Math.abs(dG(wHi) / rPeak - 0.5) < 1e-4 && MC.greenlandPeakKyr === 0.5 * (wLo + wHi), `peak ${rPeak.toFixed(3)} m/kyr at +${MC.greenlandPeakKyr} kyr; ${(dG(wLo) / rPeak * 100).toFixed(2)} % at +${wLo}, ${(dG(wHi) / rPeak * 100).toFixed(2)} % at +${wHi}; w ${MC.greenlandWidthKyr.toFixed(3)} kyr`);
check('R-melt: the melt starts from rest and is semi-equilibrated at the horizon — the rate there below the abstract\'s 0.05 m per century (Van Breedam 2020), a consequence of the derived shapes', MC.rateMetresPerKyrAt(1e-9) < MC.rateMetresPerKyrAt(H) && MC.rateMetresPerKyrAt(H) / 10 < 0.05, `rate at J2000⁺ ${MC.rateMetresPerKyrAt(1e-9).toExponential(2)} m/kyr, at +${H} kyr ${(MC.rateMetresPerKyrAt(H) / 10).toFixed(3)} m/cy; ${g.forecastMeltMetresAt(3000).toFixed(2)} m by +1 kyr`);
const LRg = LP.loadResponse;
check('R-melt: the geometry — each sheet enters by its own P₂ (Greenland\'s below Antarctica\'s, both above the glacial sheets\'), the commitment\'s mean ratio above 1', MC.greenlandP2 < MC.meanP2 && MC.meanP2 < MC.antarcticP2 && MC.greenlandP2 > LRg.iceMeanP2 && Math.abs(g.forecastMelt.geometryRatio - (MC.meanP2 - LRg.oceanMeanP2) / (LRg.iceMeanP2 - LRg.oceanMeanP2)) < 1e-12 && g.forecastMelt.geometryRatio > 1, `P₂ Greenland ${MC.greenlandP2.toFixed(3)}, Antarctica ${MC.antarcticP2.toFixed(3)}, the commitment's mean ${MC.meanP2.toFixed(3)} vs the glacial sheets' ${LRg.iceMeanP2}; the mean ratio ${g.forecastMelt.geometryRatio.toFixed(3)} glacial m per m`);
const wEnd = g.forecastMelt.weightEndsKyrAhead;
check('R-melt: the glacial weight is 1 at J2000, 0 at the first full glacial ahead and after it', g.forecastMeltWeightAt(2000) === 1 && Number.isFinite(wEnd) && g.forecastMeltWeightAt(2000 + wEnd * 1000) === 0 && g.forecastMeltWeightAt(2000 + (wEnd + 100) * 1000) === 0, `the weight ends +${wEnd} kyr; at +100 kyr ${g.forecastMeltWeightAt(102000).toFixed(3)}`);
// the forecast's volume is read C¹ between its 1-kyr nodes (plan 70's review): the load's second difference over ±50 yr at the nodes
// is of the mid-segments' order — a chord read puts every bend at the nodes (0.10 m measured) and NONE at the mids (1e-14)
{
  const Lf = (/** @type {number} */ k) => g.forecastLoadMetresRelJ2000At(2000 + k * 1000), dk = 0.05;
  const nearSwitch = new Set(); for (let k = 1; k <= 400; k++) if (g.forecastRegimeAt(2000 + k * 1000) !== g.forecastRegimeAt(2000 + (k - 1) * 1000)) { nearSwitch.add(k - 1); nearSwitch.add(k); nearSwitch.add(k + 1); }
  let atNodes = 0, atMids = 0;
  for (let k = 2; k <= 400; k++) { if (!nearSwitch.has(k)) atNodes = Math.max(atNodes, Math.abs(Lf(k + dk) - 2 * Lf(k) + Lf(k - dk))); atMids = Math.max(atMids, Math.abs(Lf(k + 0.5 + dk) - 2 * Lf(k + 0.5) + Lf(k + 0.5 - dk))); }
  check('R-fore: the forecast\'s volume is read C¹ between its nodes — the load\'s bends at the nodes within 2× the mid-segments\' (away from the regime switches), the mids\' not zero', atNodes <= 2 * atMids && atMids > 1e-6, `second difference over ±50 yr: nodes ${atNodes.toExponential(2)} m, mid-segments ${atMids.toExponential(2)} m (a chord read: 0.10 m / 1e-14)`);
}
const yComp = 2000 + 5000;
check('R-melt: the forecast load ≡ the model\'s ice minus the weighted melt in glacial-geometry metres (the composition identity, past the attachment)', Math.abs(g.loadMetresAt(yComp) - (g.forecastLoadMetresRelJ2000At(yComp) - g.forecastMeltWeightAt(yComp) * g.forecastMeltGlacialMetresAt(yComp))) < 1e-9, `at +5 kyr: ${g.loadMetresAt(yComp).toFixed(3)} = ${g.forecastLoadMetresRelJ2000At(yComp).toFixed(3)} − ${g.forecastMeltWeightAt(yComp).toFixed(3)} × ${g.forecastMeltGlacialMetresAt(yComp).toFixed(3)} m`);
const edges = g.bandEdgeScenarioIds.map((/** @type {string} */ id) => ({ id, ch: build({ forecastScenarioId: id }) }));
const swingMs = (/** @type {any} */ ch, /** @type {number} */ y0, /** @type {number} */ y1) => { let lo = Infinity, hi = -Infinity; for (let y = y0; y <= y1; y += 1000) { const v = ch.j2RatioAt(y) - 1; lo = Math.min(lo, v); hi = Math.max(hi, v); } return 86400e3 * ch.alphaPerDeltaJ2Rel * (hi - lo) / ALPHA0; };
check('R-fore: the band edges\' scenarios construct on the same solve', edges.every((/** @type {{id: string, ch: any}} */ e) => e.ch.solved.f === g.solved.f && e.ch.solved.tau2Kyr === g.solved.tau2Kyr), edges.map((/** @type {{id: string, ch: any}} */ e) => `${e.id}: the next 300 kyr's day swing ${swingMs(e.ch, 2000, 302000).toFixed(0)} ms`).join('; ') + `; drawn ${swingMs(g, 2000, 302000).toFixed(0)} ms`);

// ── R-deep and the solar transfer ──
const D = g.domain;
const deepY = 2000 - (D.tableStartKyrBP + 500) * 1000;
check('R-deep: beyond the table the response is the quasi-static baseline', Math.abs(g.alphaRateAt(deepY)) === 0 && Math.abs(g.j2RatioAt(deepY) - g.j2RatioAt(deepY - 1e6)) < 1e-9, `J₂/J₂₀ − 1 at ${deepY}: ${pct(g.j2RatioAt(deepY) - 1)} (today's un-relaxed rebound seen from a relaxed Earth)`);
const iceFree = g.j2RatioAt(2000 - 100e6) - g.j2RatioAt(2000 - 10e6);
check('R-deep: the ice-free Earth sits above the Greenland-free one (the compensated baseline)', iceFree > 0 && iceFree < 2e-4, `${pct(iceFree)}`);
const tPast = D.recordEndKyrBP / 1000, tHeld = tPast + D.joinKyr / 1000;
const EP = DT.EPOCH_PARAMS, lSpin0 = EP.totalAngularMomentumKgM2S - EP.moonMassKg * Math.sqrt(EP.gmEarthMoonM3S2 * EP.moonDistanceNowM) * EP.moonEccentricityFactor;
check('the solar transfer: zero at J2000, grows inside the record domain, held beyond it', S.lEmAtAgeKgm2S(tPast) > S.lEmAtAgeKgm2S(0) && S.lEmAtAgeKgm2S(tHeld + 50) === S.lEmAtAgeKgm2S(tHeld) && S.lEmRateKgm2SPerYrAtAge(tHeld + 1) === 0 && S.lEmRateKgm2SPerYrAtAge(1) === -(S.torqueKgM2PerS2 * (365.25 * 86400)), `ΔL_EM at the record's end ${(S.lEmAtAgeKgm2S(tPast) - S.lEmAtAgeKgm2S(0)).toExponential(3)} kg m²/s (${((S.lEmAtAgeKgm2S(tPast) - S.lEmAtAgeKgm2S(0)) / lSpin0 * 86400).toFixed(1)} s of the J2000 day's spin)`);
check('the solar transfer is symmetric ahead of J2000 and off beyond the forecast', S.lEmAtAgeKgm2S(-0.5) < S.lEmAtAgeKgm2S(0) && S.lEmRateKgm2SPerYrAtAge(-(1 - D.forecastEndKyrBP / 1000 + D.joinKyr / 1000)) === 0, '');

// ── the joins and purity ──
const yAt = (/** @type {number} */ kyr) => 2000 - kyr * 1000;
for (const [name, kyr] of [['the stack → LR04 hand-over (−50 kyr)', 750], ['the stack → LR04 hand-over (+50 kyr)', 850], ['the record\'s end', D.recordEndKyrBP], ['the record\'s end + the join', D.recordEndKyrBP + D.joinKyr], ['the forecast\'s reach', D.forecastEndKyrBP], ['the forecast\'s reach + the join', D.forecastEndKyrBP - D.joinKyr]]) {
  const a = g.loadMetresAt(yAt(kyr - 1e-9)), b = g.loadMetresAt(yAt(kyr + 1e-9));   // ±1 yr: the load's own slope is below 1e-6 m across it
  check(`the load is continuous at ${name}`, Math.abs(a - b) < 1e-6, `${a.toFixed(4)} | ${b.toFixed(4)} m`);
}
check('the response is continuous at the table\'s ends', Math.abs(g.j2RatioAt(yAt(D.tableStartKyrBP) + 1) - g.j2RatioAt(yAt(D.tableStartKyrBP) - 1)) < 1e-7 && Math.abs(g.j2RatioAt(yAt(D.tableEndKyrBP) + 1) - g.j2RatioAt(yAt(D.tableEndKyrBP) - 1)) < 1e-7, `${(g.j2RatioAt(yAt(D.tableStartKyrBP) + 1) - g.j2RatioAt(yAt(D.tableStartKyrBP) - 1)).toExponential(2)} / ${(g.j2RatioAt(yAt(D.tableEndKyrBP) + 1) - g.j2RatioAt(yAt(D.tableEndKyrBP) - 1)).toExponential(2)}`);
const ys = [-1234567.5, 1999.5, 2024.25, -5000000.5, 123456.75];
const a1 = ys.map((y) => g.alphaAt(y)), a2 = [...ys].reverse().map((y) => g.alphaAt(y)).reverse();
check('pure in the year (visit order)', a1.every((v, i) => v === a2[i]), '');

console.log(`\nthe solved slow mode: f ${sv.f.toFixed(4)}, τ₂ ${sv.tau2Kyr.toFixed(2)} kyr (τ₁ ${LP.loadResponse.fastModeTau1Kyr} kyr); c ${sv.cPerMetre.toExponential(4)} per m; the last interglacial ${pct(r.lastInterglacialRel)}; the 3-Myr mean ${pct(r.mean3MyrRel)}; GIA ${d.gia.toFixed(3)} ms/cy; the budget ${d.net_L2.toFixed(3)} ms/cy`);
if (failures.length) { console.log(`\nFAIL — ${failures.length} row(s):\n  ${failures.join('\n  ')}`); process.exit(1); }
console.log(`\nPASS — the GIA channel from load physics holds its ${PLANT ? 'planted ' : ''}contract.`);
