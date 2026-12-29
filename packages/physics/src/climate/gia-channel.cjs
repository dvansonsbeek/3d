/**
 * THE GIA CHANNEL FROM LOAD PHYSICS — ONE home (holisticuniverse plan 69; doc 111 §1.59). The oblateness and the
 * polar moment of date as the solid Earth's degree-2 response to the ICE LOAD, in place of the retired lagged-proxy
 * channel (doc 109 §23: the anchor on Cox & Chao's observed J̇₂, the factor 2.0 and the fitted τ).
 *
 * THE FORM. A two-mode viscoelastic Earth under the load L(t), the ice above present in metres of sea-level equivalent:
 *
 *   δJ₂(t)/J₂₀ = c · [ (1 + k_e)·L(t) + (k_f − k_e)·( (1 − f)·(L ∗ h_τ₁)(t) + f·(L ∗ h_τ₂)(t) ) ],   h_τ = (1/τ)·e^(−t/τ)
 *
 * c = −(ρ_w·A_ocean / M⊕)·(⟨P₂⟩ice − ⟨P₂⟩ocean)/J₂₀ the rigid-Earth response per metre, k_e / k_f the cited elastic and
 * fluid degree-2 load Love numbers, τ₁ the fast mode (1 kyr); the slow mode's share f and time τ₂ are SOLVED at
 * construction on two published quantities with their bands (public/input/gia-load-physics.json referees): the
 * glacial-peak amplitude relative to present (Farhat, Laskar & Boué 2022) and the GIA-ONLY present rate J̇₂ (the
 * viscous modes' rate at J2000 with the load on its Holocene plateau — the referees' definition, an ice model at
 * rest after the deglaciation; the rate equation is linear in f, the amplitude fixes τ₂ by bisection). Everything
 * else is a PREDICTION of the solved form: the last interglacial, the 3-Myr mean, the day swing, the Holocene
 * history the eclipse era sees, the J2000 budget's GIA share. α follows by the degree-2 identity for a surface
 * redistribution, Δα = (2/3)·ΔJ₂ (doc 99), so one table carries both observables.
 *
 * THE LOAD, from the records, relative to the present plateau: the sea-level stack (Spratt & Lisiecki 2016, long PC1,
 * 0–800 ka — ice volume directly) joined C¹ over two of its grains onto its 4.2-ka value and held there to J2000
 * (Lambeck et al. 2014: ≤ 1 m since 4.2 ka, below the stack's grain); LR04 (Lisiecki & Raymo 2005) mapped to the stack's metres by an ordinary least-squares line on
 * their overlap (the record's own m/‰ — plan 26's 67, measured here, never typed) from 800 ka to the record's end,
 * 5.32 Ma; the cited ice inventory beyond it (Greenland absent before the NH glaciation, all ice before the Antarctic
 * one — the same baseline as before, now FULLY COMPENSATED at depth, (1 + k_f)·L, as a load of Myr age is); and
 * AHEAD of J2000 the ice threshold model (plan 70; climate/ice-threshold-model.cjs — Paillard's 1998 three-regime
 * model on the model's own summer-maximum insolation of date, the inception threshold shifted by the cited CO₂ rule's
 * slope under the DRAWN scenario), run from the fit's recorded J2000 state on the forward forcing: the same metres the
 * fit artifact's forward table carries, to the forcing's reach (+1 Myr); today's ice beyond. The records are read by a
 * C¹ shape-preserving cubic through their nodes (climate/ice-response interpMonotoneCubic): a 1-kyr record read
 * linearly has a slope that jumps at every node, and the elastic response carries each jump into the day's rate.
 * Every join is the regimes' C¹ smoothstep over ±50 kyr (one-sided over 100 kyr at the record's ends). The response
 * is tabulated ONCE at construction on a 0.1-kyr grid over the table's domain by the exact recursion of each mode for
 * a load linear between nodes, and read by linear interpolation — PURE in the year, visit-order independent (the
 * sampler-purity gate). Beyond the table the response is the quasi-static (1 + k_f)·c·L of a load that moves on Myr
 * scales (the baseline), and zero beyond the forecast: the ice state is today's where no record and no forecast
 * applies — no claim, said so. The anthropogenic melt of the next millennia is NOT in the threshold model's form (CO₂
 * enters only the inception threshold): it is the CITED committed loss of the present ice sheets per cumulative emission
 * (climate/committed-melt.cjs on public/input/committed-sea-level-rise.json — Van Breedam et al. 2020's 10-kyr
 * commitments, Winkelmann et al. 2015's first-millennium share), subtracted from the forecast's ice and weighted by the
 * model's distance from the full-glacial state.
 *
 * THE J2000 RATES are the record's: at J2000 the derivative is read on the past side of the node (the plateau — the
 * pre-industrial state the referees and the eclipse budget describe); ahead of it the forecast's. The modern melt
 * is a cited registry row, never added here (doc 111 §1.59).
 */
'use strict';

const { createCo2OfDate, interpMonotoneCubic } = require('./ice-response.cjs');
const { createIceThresholdForecast, V_MAX: V_MAX_THRESHOLD } = require('./ice-threshold-model.cjs');
const { createCommittedMelt } = require('./committed-melt.cjs');

/** C¹ smoothstep 0 → 1 over [0, 1]. @param {number} x @returns {number} */
const smoothstep = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** the table's conventions — ONE home (the chain's solar term reads the domain from the channel) */
const GIA_TABLE = Object.freeze({
  stepKyr: 0.1,
  /** the regimes' join half-width (plan 26): ±50 kyr at a shared boundary, 100 kyr one-sided at a record's end */
  joinHalfKyr: 50,
  /** the melt's tail onto the Holocene plateau: the record is joined C¹ to the plateau's constant over this width before
   *  the plateau's start (two of the stack's 1-kyr grains; the stack runs linearly into 4.2 ka at ~1.9 m/kyr and stops dead,
   *  which stepped the elastic rate by 1.1 ms/cy of the day — a load slope cannot jump) */
  plateauJoinKyr: 2,
  /** the sea-level stack ↔ LR04 hand-over, kyr BP, and the overlap the m/‰ line is fitted on */
  stackToLr04Kyr: 800,
  overlapKyr: /** @type {[number, number]} */ ([0, 800]),
  /** the table reaches 180 kyr past the record's old end (the baseline's join, then the modes' relaxation) and 100 kyr past the forecast's */
  pastMarginKyr: 180,
  futureMarginKyr: 100,
  /** the solve's grid: the stack's span at the table's step */
  solveSpanKyr: 800,
  /** the stage ages the gate reads (the referees quote the stage, not the instant) */
  lastInterglacialKyr: 123,
  mean3MyrKyr: 3000,
  /** the slow mode's time is scanned on a log grid between these bounds (kyr), the root refined by bisection */
  tau2ScanKyr: /** @type {[number, number]} */ ([2, 500]),
});

/**
 * @param {{
 *   loadResponse: { loveNumberElasticK2: number, loveNumberFluidK2: number, seaWaterDensityKgM3: number, oceanAreaM2: number, iceMeanP2: number, oceanMeanP2: number, fastModeTau1Kyr: number, holoceneLoadPlateauStartKyr: number, lgmWindowKyr: number[] },
 *   referees: { glacialPeakAmplitudeRel: number, giaOnlyJ2RateJ2000PerYr: number },
 *   iceInventory: { presentIceSeaLevelM: number, greenlandSeaLevelM: number, nhGlaciationOnsetMa: number, nhGlaciationWidthMyr: number, eotMa: number, eotWidthMyr: number },
 *   iceLoad: { seaLevel: { ageKyr: number[], metres: number[] }, lr04: { ageKyr: number[], permil: number[] } },
 *   forecast: { forcing: { t_yr_from_j2000: number[], smx65_wm2: number[] }, co2: { epica: {age_kyr_BP: number[], co2_ppm: number[]}, cenco2pip: {age_kyr_BP: number[], co2_ppm: number[]}, scenarios: any }, committedMelt: import('./committed-melt.cjs').CommittedMeltTable },
 *   iceThreshold: import('./ice-threshold-model.cjs').IceThresholdParams & { seaLevelInterceptM: number, seaLevelPerUnitM: number, stateJ2000: { regime: 'i'|'g'|'G', v: number } },
 *   j2J2000: number, alphaJ2000: number, earthMassKg: number,
 *   iceMeanP2?: number, forecastScenarioId?: string,
 * }} cfg — iceMeanP2 overrides the input's central geometry (the band's edges, for the gate); forecastScenarioId the drawn one by default
 */
function createGiaChannel(cfg) {
  const LR = cfg.loadResponse, REF = cfg.referees, INV = cfg.iceInventory;
  const kE = LR.loveNumberElasticK2, kF = LR.loveNumberFluidK2, tau1 = LR.fastModeTau1Kyr;
  const p2Ice = cfg.iceMeanP2 ?? LR.iceMeanP2;
  /** δJ₂/J₂₀ per metre of sea-level equivalent on the rigid Earth */
  const cPerMetre = -(LR.seaWaterDensityKgM3 * LR.oceanAreaM2 / cfg.earthMassKg) * (p2Ice - LR.oceanMeanP2) / cfg.j2J2000;
  const STEP = GIA_TABLE.stepKyr, JOIN = GIA_TABLE.joinHalfKyr;

  // ── the records: the stack (metres, present-relative sea level → ice above present = −SL) and LR04 mapped onto it ──
  const SL = cfg.iceLoad.seaLevel, L4 = cfg.iceLoad.lr04;
  const stackIceAt = (/** @type {number} */ kyr) => -interpMonotoneCubic(kyr, SL.ageKyr, SL.metres);
  const lr04At = (/** @type {number} */ kyr) => interpMonotoneCubic(kyr, L4.ageKyr, L4.permil);
  // the m/‰ line: ordinary least squares of the stack's ice on LR04 over their overlap, on the stack's own grid
  let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let i = 0; i < SL.ageKyr.length; i++) {
    const a = SL.ageKyr[i];
    if (a < GIA_TABLE.overlapKyr[0] || a > GIA_TABLE.overlapKyr[1]) continue;
    const x = lr04At(a), y = -SL.metres[i];
    n++; sx += x; sy += y; sxx += x * x; sxy += x * y;
  }
  const metresPerPermil = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const lineIntercept = (sy - metresPerPermil * sx) / n;
  const lr04IceAt = (/** @type {number} */ kyr) => metresPerPermil * lr04At(kyr) + lineIntercept;
  const recordEndKyr = L4.ageKyr[L4.ageKyr.length - 1];
  const plateauKyr = LR.holoceneLoadPlateauStartKyr;
  /** the present level: the stack at the plateau's start — every load below is relative to it */
  const presentMetres = stackIceAt(plateauKyr);
  /** the ice baseline beyond the record, metres relative to today (less ice → negative), the cited inventory's ages. @param {number} kyr */
  const baselineAt = (kyr) => {
    const ageMa = kyr / 1000;
    const sNh = smoothstep((ageMa - INV.nhGlaciationOnsetMa) / INV.nhGlaciationWidthMyr), sEot = smoothstep((ageMa - INV.eotMa) / INV.eotWidthMyr);
    return -(INV.greenlandSeaLevelM * sNh + (INV.presentIceSeaLevelM - INV.greenlandSeaLevelM) * sEot);
  };
  /** the PAST load relative to the present plateau, metres, at an age in kyr BP ≥ 0. @param {number} kyr */
  const pastLoadAt = (kyr) => {
    if (kyr <= plateauKyr) return 0;
    const H = GIA_TABLE.stackToLr04Kyr;
    // the melt's tail: the stack's load joins the plateau's zero C¹ over plateauJoinKyr (the join's weight is 1 beyond it)
    const onto = smoothstep((kyr - plateauKyr) / GIA_TABLE.plateauJoinKyr);
    if (kyr <= H - JOIN) return onto * (stackIceAt(kyr) - presentMetres);
    if (kyr < H + JOIN) { const w = smoothstep((kyr - H + JOIN) / (2 * JOIN)); return (1 - w) * (stackIceAt(kyr) - presentMetres) + w * (lr04IceAt(kyr) - presentMetres); }
    if (kyr <= recordEndKyr) return lr04IceAt(kyr) - presentMetres;
    const w = smoothstep((kyr - recordEndKyr) / (2 * JOIN));   // the record's end: a one-sided join to the baseline over 100 kyr
    return (1 - w) * (lr04IceAt(recordEndKyr) - presentMetres) + w * baselineAt(kyr);
  };

  // ── the forecast: the threshold model from its recorded J2000 state under the drawn scenario, the record's metres relative to J2000 ──
  const FC = cfg.forecast;
  // the forcing's one read column, ages ascending (kyr BP; the forward rows negative — the furthest ahead first)
  const histories = (() => {
    const rows = FC.forcing.t_yr_from_j2000.map((t, i) => ({ t: -t / 1000, smx: FC.forcing.smx65_wm2[i] })).sort((a, b) => a.t - b.t);
    return { tKyrBP: rows.map((r) => r.t), smx65Wm2: rows.map((r) => r.smx) };
  })();
  const co2 = createCo2OfDate({ epica: FC.co2.epica, cenco2pip: FC.co2.cenco2pip, scenarios: FC.co2.scenarios });
  const scenarioId = cfg.forecastScenarioId ?? co2.drawnScenarioId;
  const forecastEndKyrAhead = -histories.tKyrBP[0];   // the forcing's reach (its oldest row is the furthest ahead)
  const forecast = createIceThresholdForecast({ shipped: cfg.iceThreshold, histories, co2, endKyrBP: -forecastEndKyrAhead });
  // the committed anthropogenic melt of the present ice sheets under the scenario's release (ONE home climate/committed-melt.cjs;
  // the cited table in the forecast artifact) — the threshold model carries no melt
  const scenarioRelease = co2.scenarios.find((s) => s.id === scenarioId);
  const melt = createCommittedMelt({ table: FC.committedMelt, releaseGtC: scenarioRelease ? scenarioRelease.releaseGtC : 0 });
  // a metre of the melting polar sheets (P₂ 0.86 Greenland, 0.96 Antarctica) moves J₂ more than a metre of the glacial
  // sheets the channel's c per metre is built on (⟨P₂⟩ice 0.70): the melt enters the load in glacial-geometry metres,
  // each component by its own P₂ (the geometry OF DATE — Antarctica's first, Greenland's later); the commitment's mean
  // ratio is the registry's reading
  const meltGeometryRatio = (melt.meanP2 - LR.oceanMeanP2) / (LR.iceMeanP2 - LR.oceanMeanP2);
  const meltGlacialMetresAt = (/** @type {number} */ kyrAhead) => melt.glacialMetresAt(kyrAhead, p2Ice, LR.oceanMeanP2);
  // the deficit is the present interglacial's: weighted 1 at the J2000 state, 0 at the full glacial, and 0 for good once the
  // first full-glacial regime ahead has rebuilt the sheets (the following interglacials carry them again)
  const vJ2000 = cfg.iceThreshold.stateJ2000.v;
  const firstFullGlacial = forecast.runFor(scenarioId).transitions.find((t) => t.to === 'G');
  const firstFullGlacialKyrAhead = firstFullGlacial ? -firstFullGlacial.tKyrBP : Infinity;
  const meltWeightAt = (/** @type {number} */ kyrAhead) => (kyrAhead >= firstFullGlacialKyrAhead ? 0 : Math.max(0, Math.min(1, (V_MAX_THRESHOLD - forecast.vAt(scenarioId, -kyrAhead)) / (V_MAX_THRESHOLD - vJ2000))));
  /** the forecast's own grain, kyr — the forcing's grid step; the forecast attaches to the plateau over its first step */
  const forecastStepKyr = histories.tKyrBP[1] - histories.tKyrBP[0];
  /** the forecast's ice relative to the J2000 state before the attachment: the threshold model's ice MINUS the committed melt
   *  in glacial-geometry metres, weighted as above. @param {number} kyrAhead */
  const forecastLoadRawAt = (kyrAhead) => forecast.loadMetresRelJ2000At(scenarioId, -kyrAhead) - meltWeightAt(kyrAhead) * meltGlacialMetresAt(kyrAhead);
  /** the FUTURE load relative to the present, metres, at kyr BP < 0: the forecast's ice above the J2000 state — joined to the
   *  plateau C¹ over the forecast's first grain (a 1-kyr-grain forecast says nothing about the first century: the J2000 rates
   *  stay the record's) — and held through a one-sided join beyond the forecast's reach. @param {number} kyr */
  const futureLoadAt = (kyr) => {
    const ahead = -kyr;
    if (ahead <= forecastEndKyrAhead) return smoothstep(ahead / forecastStepKyr) * forecastLoadRawAt(ahead);
    const w = smoothstep((ahead - forecastEndKyrAhead) / (2 * JOIN));
    return (1 - w) * forecastLoadRawAt(forecastEndKyrAhead);
  };
  /** the load relative to the present, metres, at an age in kyr BP (negative ahead). @param {number} kyr */
  const loadAt = (kyr) => (kyr >= 0 ? pastLoadAt(kyr) : futureLoadAt(kyr));

  // ── the response on a grid: time ascending, each mode by the exact recursion for a load linear between nodes ──
  /** @param {(kyr: number) => number} L @param {number} startKyrBP @param {number} endKyrBP @param {number} f @param {number} tau2 */
  const responseOnGrid = (L, startKyrBP, endKyrBP, f, tau2) => {
    const count = Math.round((startKyrBP - endKyrBP) / STEP) + 1;
    const J = new Float64Array(count), I1 = new Float64Array(count), I2 = new Float64Array(count), Lv = new Float64Array(count);
    const a1 = Math.exp(-STEP / tau1), g1 = 1 - (tau1 / STEP) * (1 - a1);
    const a2 = Math.exp(-STEP / tau2), g2 = 1 - (tau2 / STEP) * (1 - a2);
    let l0 = L(startKyrBP), i1 = l0, i2 = l0;   // start relaxed
    for (let k = 0; k < count; k++) {
      const l = k === 0 ? l0 : L(startKyrBP - k * STEP);
      if (k > 0) { i1 = a1 * i1 + (1 - a1) * l0 + (l - l0) * g1; i2 = a2 * i2 + (1 - a2) * l0 + (l - l0) * g2; }
      Lv[k] = l; I1[k] = i1; I2[k] = i2;
      J[k] = cPerMetre * ((1 + kE) * l + (kF - kE) * ((1 - f) * i1 + f * i2));
      l0 = l;
    }
    return { startKyrBP, endKyrBP, count, J, I1, I2, L: Lv, idx: (/** @type {number} */ kyr) => Math.round((startKyrBP - kyr) / STEP) };
  };
  /** the viscous modes' rate at a node, δJ₂/J₂₀ per YEAR (the GIA-only rate the referees define). @param {ReturnType<typeof responseOnGrid>} g @param {number} k @param {number} f @param {number} tau2 */
  const viscousRatePerYrAt = (g, k, f, tau2) => cPerMetre * (kF - kE) * ((1 - f) * (g.L[k] - g.I1[k]) / tau1 + f * (g.L[k] - g.I2[k]) / tau2) / 1000;

  // ── the solve: f from the GIA-only present rate (linear in f) at a trial τ₂, τ₂ from the glacial-peak amplitude ──
  const SOLVE_START = GIA_TABLE.solveSpanKyr;
  const [lgmLo, lgmHi] = LR.lgmWindowKyr;
  const rateRefRel = REF.giaOnlyJ2RateJ2000PerYr / cfg.j2J2000;
  const solveAt = (/** @type {number} */ tau2) => {
    const g0 = responseOnGrid(pastLoadAt, SOLVE_START, 0, 0, tau2), g1 = responseOnGrid(pastLoadAt, SOLVE_START, 0, 1, tau2);
    const k0 = g0.count - 1;
    const r0 = viscousRatePerYrAt(g0, k0, 0, tau2), r1 = viscousRatePerYrAt(g1, k0, 1, tau2);
    const f = (rateRefRel - r0) / (r1 - r0);
    const g = responseOnGrid(pastLoadAt, SOLVE_START, 0, f, tau2);
    let peak = Infinity;
    for (let k = g.idx(lgmHi); k <= g.idx(lgmLo); k++) peak = Math.min(peak, g.J[k] - g.J[k0]);
    return { f, tau2, peak, residual: peak - REF.glacialPeakAmplitudeRel, g };
  };
  const solve = () => {
    const [lo, hi] = GIA_TABLE.tau2ScanKyr;
    const taus = []; for (let x = Math.log10(lo); x <= Math.log10(hi) + 1e-9; x += 0.05) taus.push(10 ** x);
    const res = taus.map(solveAt);
    let best = null;
    for (let i = 1; i < taus.length; i++) {
      if (Math.sign(res[i].residual) === Math.sign(res[i - 1].residual)) continue;
      let a = taus[i - 1], b = taus[i], ra = res[i - 1].residual;
      for (let it = 0; it < 40; it++) { const m = Math.sqrt(a * b), rm = solveAt(m).residual; if (Math.sign(rm) === Math.sign(ra)) { a = m; ra = rm; } else b = m; }
      const sol = solveAt(Math.sqrt(a * b));
      const physical = sol.f >= 0 && sol.f <= 1;
      if (!best || (physical && !(best.f >= 0 && best.f <= 1))) best = { ...sol, root: true };
    }
    if (!best) { const i = res.reduce((m, r, k) => (Math.abs(r.residual) < Math.abs(res[m].residual) ? k : m), 0); best = { ...res[i], root: false }; }
    return best;
  };
  const sol = solve();
  const f = sol.f, tau2 = sol.tau2;

  // ── the table over the channel's domain ──
  const tableStartKyrBP = recordEndKyr + GIA_TABLE.pastMarginKyr;
  const tableEndKyrBP = -(forecastEndKyrAhead + GIA_TABLE.futureMarginKyr);
  const T = responseOnGrid(loadAt, tableStartKyrBP, tableEndKyrBP, f, tau2);
  const kJ2000 = T.idx(0);
  const jJ2000 = T.J[kJ2000];
  /** δJ₂/J₂₀ relative to J2000 at an age in kyr BP: the table inside its domain, the quasi-static baseline before it, the table's
   *  relaxed end held beyond the forecast (the forecast's load joined to zero and relaxed: today's un-relaxed rebound seen from a relaxed Earth). @param {number} kyr */
  const deltaJ2RelAt = (kyr) => {
    const p = (tableStartKyrBP - kyr) / STEP;
    if (p <= 0) return cPerMetre * (1 + kF) * baselineAt(kyr) - jJ2000;
    if (p >= T.count - 1) return T.J[T.count - 1] - jJ2000;
    const i = Math.floor(p), w = p - i;
    return T.J[i] + w * (T.J[i + 1] - T.J[i]) - jJ2000;
  };
  /** d(δJ₂/J₂₀)/dyear at an age: the table's mean slope over ONE grain ending at the instant — continuous in the age
   *  (the chord slope of the segment the instant falls in is a staircase, a step every 0.1 kyr: 0.25 ms/cy per step
   *  of the day's rate while the forecast attaches — the owner's "jumps" on the dLOD/dt panel), and at a node exactly
   *  the segment on the PAST side (J2000: the record's — the budget's definition), per year. @param {number} kyr */
  const deltaJ2RelRateAt = (kyr) => {
    const p = (tableStartKyrBP - kyr) / STEP;
    if (p <= 0 || p >= T.count - 1) return 0;
    const jAt = (/** @type {number} */ q) => { const i = Math.floor(q), w = q - i; return T.J[i] + w * (T.J[i + 1] - T.J[i]); };
    const q0 = Math.max(0, p - 1);
    return (jAt(p) - jAt(q0)) / ((p - q0) * STEP * 1000);
  };
  const yearToKyrBP = (/** @type {number} */ year) => (2000 - year) / 1000;
  const alphaPerDeltaJ2Rel = (2 / 3) * cfg.j2J2000;   // Δα = (2/3)·ΔJ₂ = (2/3)·J₂₀·(δJ₂/J₂₀)

  // ── the readings the gate and the registry quote (the central solution's predictions) ──
  const relAt = (/** @type {number} */ kyr) => deltaJ2RelAt(kyr);
  let mn = Infinity, mx = -Infinity;
  for (let k = T.idx(GIA_TABLE.solveSpanKyr); k <= kJ2000; k++) { const v = T.J[k] - jJ2000; if (v < mn) mn = v; if (v > mx) mx = v; }
  let mean3 = 0, n3 = 0;
  for (let k = T.idx(GIA_TABLE.mean3MyrKyr); k <= kJ2000; k++) { mean3 += T.J[k] - jJ2000; n3++; }
  const giaOnlyJ2RateJ2000PerYr = viscousRatePerYrAt(T, kJ2000, f, tau2) * cfg.j2J2000;
  const j2RateJ2000PerYr = deltaJ2RelRateAt(0) * cfg.j2J2000;

  return Object.freeze({
    /** α(t) of date — PURE in the year. @param {number} year */
    alphaAt: (year) => cfg.alphaJ2000 + alphaPerDeltaJ2Rel * deltaJ2RelAt(yearToKyrBP(year)),
    /** J₂(t)/J₂₀ — PURE in the year. @param {number} year */
    j2RatioAt: (year) => 1 + deltaJ2RelAt(yearToKyrBP(year)),
    /** dα/dyear at a year (the record's side at J2000). @param {number} year */
    alphaRateAt: (year) => alphaPerDeltaJ2Rel * deltaJ2RelRateAt(yearToKyrBP(year)),
    /** d(J₂/J₂₀)/dyear at a year. @param {number} year */
    j2RatioRateAt: (year) => deltaJ2RelRateAt(yearToKyrBP(year)),
    /** the ice load relative to the present plateau, metres of sea-level equivalent. @param {number} year */
    loadMetresAt: (year) => loadAt(yearToKyrBP(year)),
    /** the threshold forecast under the drawn scenario in the record's ‰ (the sea level through the record's own m/‰ line). @param {number} year */
    forecastPermilAt: (year) => (-forecast.seaLevelMetresAt(scenarioId, yearToKyrBP(year)) - lineIntercept) / metresPerPermil,
    /** the threshold forecast's ice above its J2000 state, metres of sea-level equivalent — the fit artifact's forward table. @param {number} year */
    forecastLoadMetresRelJ2000At: (year) => forecast.loadMetresRelJ2000At(scenarioId, yearToKyrBP(year)),
    /** the first glacial inception ahead under the drawn scenario, kyr ahead of J2000 (null inside the reach: none) */
    forecastInceptionKyrAhead: forecast.inceptionKyrAhead(scenarioId),
    /** the committed melt of the present ice sheets under the drawn scenario: the ice removed since J2000, metres of sea-level equivalent (before the geometry and the glacial weight). @param {number} year */
    forecastMeltMetresAt: (year) => melt.metresAt(-yearToKyrBP(year)),
    /** the same in the channel's glacial-geometry metres (each component by its own P₂), before the glacial weight. @param {number} year */
    forecastMeltGlacialMetresAt: (year) => meltGlacialMetresAt(-yearToKyrBP(year)),
    /** the melt's own object — the per-component courses and rates (the gate's instrument) */
    forecastMeltCourse: melt,
    /** the scenario's committed melt — the cited horizon commitments (Antarctica; Greenland + glaciers), the release they are read at,
     *  the derived shape numbers, the melt's degree-2 weight and its ratio to the channel's glacial geometry, the weight's end (the first full glacial ahead) */
    forecastMelt: Object.freeze({ releaseGtC: melt.releaseGtC, horizonKyr: melt.horizonKyr, antarcticHorizonMetres: melt.antarcticHorizonMetres, greenlandAndGlaciersHorizonMetres: melt.greenlandAndGlaciersHorizonMetres, commitmentMetres: melt.commitmentMetres,
      tauAntarcticKyr: melt.tauAntarcticKyr, greenlandPeakKyr: melt.greenlandPeakKyr, greenlandWidthKyr: melt.greenlandWidthKyr,
      meanP2: melt.meanP2, geometryRatio: meltGeometryRatio, weightEndsKyrAhead: firstFullGlacialKyrAhead }),
    /** the melt's weight of date (1 at the J2000 state, 0 at the full glacial and after the first one ahead). @param {number} year */
    forecastMeltWeightAt: (year) => meltWeightAt(-yearToKyrBP(year)),
    /** the forecast's regime of date under the drawn scenario. @param {number} year */
    forecastRegimeAt: (year) => forecast.regimeAt(scenarioId, yearToKyrBP(year)),
    forecastScenarioId: scenarioId,
    scenarioIds: co2.scenarioIds,
    bandEdgeScenarioIds: co2.bandEdgeScenarioIds,
    /** the solved slow mode and the derived scales */
    solved: Object.freeze({ f, tau2Kyr: tau2, root: sol.root, cPerMetre, metresPerPermil, lineInterceptMetres: lineIntercept, presentMetres, iceMeanP2: p2Ice, glacialPeakRel: sol.peak }),
    /** the J2000 rates, per year in J₂: the GIA-only (viscous) rate the slow mode is solved to, and the whole channel's on the record side */
    budget: Object.freeze({ giaOnlyJ2RateJ2000PerYr, j2RateJ2000PerYr, elasticJ2RateJ2000PerYr: j2RateJ2000PerYr - giaOnlyJ2RateJ2000PerYr }),
    /** the stage readings relative to J2000 (δJ₂/J₂₀): the last interglacial, the last-800-kyr extremes, the 3-Myr mean */
    readings: Object.freeze({ lastInterglacialRel: relAt(GIA_TABLE.lastInterglacialKyr), last800KyrMinRel: mn, last800KyrMaxRel: mx, mean3MyrRel: mean3 / n3 }),
    /** the table's domain, kyr BP (negative ahead): the record's end and the forecast's reach, each with its one-sided join */
    domain: Object.freeze({ recordEndKyrBP: recordEndKyr, forecastEndKyrBP: -forecastEndKyrAhead, joinKyr: 2 * JOIN, tableStartKyrBP, tableEndKyrBP, stepKyr: STEP, plateauStartKyr: plateauKyr }),
    /** the degree-2 identity's factor, Δα per unit of δJ₂/J₂₀ */
    alphaPerDeltaJ2Rel,
  });
}

module.exports = { createGiaChannel, GIA_TABLE, smoothstep };
