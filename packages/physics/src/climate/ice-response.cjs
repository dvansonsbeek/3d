/**
 * THE ICE RESPONSE — ONE home of the fitted ice-volume driver's FORM (holisticuniverse plan 68 C, the fitter;
 * plan 69 C, the channel): the ice state ahead of J2000 as a RESPONSE to the model's own orbital forcing with
 * the CO₂ state,
 *
 *   V(t) = a + b_e·e(t − τ) + b_ε·ε(t − τ) + b_p·e·sin ϖ(t − τ) + c · R_τc[ ln(C/280) ](t)
 *
 * in ‰ of the detrended LR04 record. The orbital terms are read at a LAG τ (the forcing is smooth and periodic;
 * a delay is the operator the record fits). The CO₂ term is the radiative forcing ln(C/280) through a
 * critically damped second-order relaxation R_τc — two cascaded first-order stages of τ_c/2 each — because a
 * scenario STEPS at its release and ice volume cannot: the response to a step starts with zero slope and rises
 * over ~τ_c (the delay a slowly varying record cannot tell from a lag: at low frequency the two operators have
 * the same phase, so the record fits τ_c where it fitted a lead). Every number the form runs on is read from
 * one place: the fitted set (data/ice-response-fit.json, embedded as FITTED_COEFFICIENTS.ICE_RESPONSE), the
 * model's own histories (the T7 export and its forward twin), the measured CO₂ (EPICA, CenCO2PIP) and the
 * cited scenarios (public/input/co2-scenarios.json). The fitter (packages/fitting/src/ice-response-fit.cjs)
 * and the GIA channel (climate/gia-channel.cjs) both evaluate THIS module, so the channel's forward ≡ the fit's
 * forward table by construction.
 *
 * Grids and conventions: an age is kyr BP (before J2000 = 2000.0), NEGATIVE ahead of J2000; the relaxation runs
 * on a 1-kyr grid from ICE_RESPONSE_CO2_START_KYR_BP (900 ka, inside the coarse record — the warm-up decays by
 * e⁻¹⁰⁰⁄⁽τc⁄²⁾ before the fit window) forward to the series' end; the measured CO₂ is EPICA inside its span and
 * CenCO2PIP beyond it, the youngest bin held to J2000; a scenario is the measured record before J2000 and its
 * own curve from the release on (Archer 2005's airborne fraction on the scenario file's convention). numpy.interp
 * semantics everywhere (linear inside, the end values outside), so the Python instrument reproduces the fitter.
 */
'use strict';

/** the relaxation series' start, kyr BP — inside the coarse CO₂ record, 100 kyr before the fit window */
const ICE_RESPONSE_CO2_START_KYR_BP = 900;

/** numpy.interp: linear inside, clamped to the end values outside (xs ascending). @param {number} x @param {ArrayLike<number>} xs @param {ArrayLike<number>} ys @returns {number} */
function interpAscending(x, xs, ys) {
  const n = xs.length;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
  const f = (x - xs[lo]) / (xs[hi] - xs[lo]);
  return ys[lo] + f * (ys[hi] - ys[lo]);
}

/**
 * A C¹ shape-preserving cubic through sampled nodes (Fritsch & Carlson 1980: the node slopes the harmonic mean of the
 * adjacent secants, zero at a local extremum — no overshoot, the nodes exact), clamped to the end values outside
 * (xs ascending, uniform or not). The ice-load records (plan 70 piece D): a 1-kyr record read linearly has a slope that
 * JUMPS at every node, and the elastic response carries each jump straight into the day's rate — a square wave the
 * record never claimed; the C¹ read gives the continuous rate a sampled smooth load supports, and leaves a flat
 * stretch (the Holocene plateau) exactly flat.
 * @param {number} x @param {ArrayLike<number>} xs @param {ArrayLike<number>} ys @returns {number}
 */
function interpMonotoneCubic(x, xs, ys) {
  const n = xs.length;
  if (n < 3) return interpAscending(x, xs, ys);
  if (x <= xs[0]) return ys[0];
  if (x >= xs[n - 1]) return ys[n - 1];
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
  const h = xs[hi] - xs[lo];
  const secant = (/** @type {number} */ i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  const slopeAt = (/** @type {number} */ i) => {
    if (i === 0) return secant(0);
    if (i === n - 1) return secant(n - 2);
    const a = secant(i - 1), b = secant(i);
    if (a * b <= 0) return 0;
    const wa = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]), wb = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]);
    return (wa + wb) / (wa / a + wb / b);
  };
  const t = (x - xs[lo]) / h, t2 = t * t, t3 = t2 * t;
  const m0 = slopeAt(lo) * h, m1 = slopeAt(hi) * h;
  return (2 * t3 - 3 * t2 + 1) * ys[lo] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * ys[hi] + (t3 - t2) * m1;
}

/**
 * The model's orbital histories on ONE kyr-BP axis, ascending (the past artifact and the forward one, J2000 shared:
 * the forward rows with t > 0 only). Each artifact: { t_yr_from_j2000[], e[], eps_deg[], e_sin_peri[], smx65_wm2[] }.
 * @param {{t_yr_from_j2000: number[], e: number[], eps_deg: number[], e_sin_peri: number[], smx65_wm2?: number[]}} past
 * @param {{t_yr_from_j2000: number[], e: number[], eps_deg: number[], e_sin_peri: number[], smx65_wm2?: number[]} | null} forward
 * @returns {{ tKyrBP: number[], e: number[], epsDeg: number[], eSinPeri: number[], smx65Wm2: number[] }}
 */
function mergeOrbitalHistories(past, forward) {
  /** @type {{t: number, e: number, eps: number, esp: number, smx: number}[]} */
  const rows = [];
  for (let i = 0; i < past.t_yr_from_j2000.length; i++) rows.push({ t: -past.t_yr_from_j2000[i] / 1000, e: past.e[i], eps: past.eps_deg[i], esp: past.e_sin_peri[i], smx: past.smx65_wm2 ? past.smx65_wm2[i] : NaN });
  if (forward) for (let i = 0; i < forward.t_yr_from_j2000.length; i++) if (forward.t_yr_from_j2000[i] > 0) rows.push({ t: -forward.t_yr_from_j2000[i] / 1000, e: forward.e[i], eps: forward.eps_deg[i], esp: forward.e_sin_peri[i], smx: forward.smx65_wm2 ? forward.smx65_wm2[i] : NaN });
  rows.sort((a, b) => a.t - b.t);
  return { tKyrBP: rows.map((r) => r.t), e: rows.map((r) => r.e), epsDeg: rows.map((r) => r.eps), eSinPeri: rows.map((r) => r.esp), smx65Wm2: rows.map((r) => r.smx) };
}

/**
 * The orbital design row at an age: [1, e(t + lag), ε(t + lag), e·sin ϖ(t + lag)] — the forcing LEADS the proxy by the lag.
 * @param {{ tKyrBP: number[], e: number[], epsDeg: number[], eSinPeri: number[] }} hist @param {number} tKyrBP @param {number} lagKyr
 * @returns {[number, number, number, number]}
 */
function orbitalDesignRow(hist, tKyrBP, lagKyr) {
  const s = tKyrBP + lagKyr;
  return [1, interpAscending(s, hist.tKyrBP, hist.e), interpAscending(s, hist.tKyrBP, hist.epsDeg), interpAscending(s, hist.tKyrBP, hist.eSinPeri)];
}

/**
 * The CO₂ of date, ppm, under a named scenario.
 * @param {{ epica: {age_kyr_BP: number[], co2_ppm: number[]}, cenco2pip: {age_kyr_BP: number[], co2_ppm: number[]},
 *   scenarios: { co2RefPpm: number, gtCPerPpm: number, drawn: string, bandEdges: string[],
 *     airborneFraction: { pointsKyr: number[], byReleaseGtC: Record<string, {fractionPct: number[]}>, tailEfoldKyr: number },
 *     scenarios: {id: string, releaseGtC: number}[] } }} src
 */
function createCo2OfDate({ epica, cenco2pip, scenarios }) {
  const epMax = epica.age_kyr_BP[epica.age_kyr_BP.length - 1];
  /** the measured record: EPICA inside its span (its youngest bin held to J2000), CenCO2PIP's coarse bins beyond. @param {number} tKyrBP */
  const measuredAt = (tKyrBP) => (tKyrBP <= epMax ? interpAscending(tKyrBP, epica.age_kyr_BP, epica.co2_ppm) : interpAscending(tKyrBP, cenco2pip.age_kyr_BP, cenco2pip.co2_ppm));
  /** CenCO2PIP everywhere (the cross-window CO₂ before the ice cores). @param {number} tKyrBP */
  const coarseAt = (tKyrBP) => interpAscending(tKyrBP, cenco2pip.age_kyr_BP, cenco2pip.co2_ppm);
  const af = scenarios.airborneFraction;
  /** Archer 2005 Table 1 — log-linear in time between the tabulated points, the first kyr at the 1-kyr value, the e-fold beyond the last. @param {number} tSinceKyr @param {number} releaseGtC */
  const fraction = (tSinceKyr, releaseGtC) => {
    const row = af.byReleaseGtC[String(releaseGtC)];
    if (!row) throw new Error(`co2-scenarios: no airborne-fraction row for ${releaseGtC} Gt C`);
    const pts = af.pointsKyr, fr = row.fractionPct.map((v) => v / 100);
    const t = Math.max(tSinceKyr, pts[0]);
    if (t > pts[pts.length - 1]) return fr[fr.length - 1] * Math.exp(-(t - pts[pts.length - 1]) / af.tailEfoldKyr);
    return Math.exp(interpAscending(Math.log(t), pts.map(Math.log), fr.map(Math.log)));
  };
  const byId = new Map(scenarios.scenarios.map((s) => [s.id, s]));
  /** the scenario's CO₂: the measured record up to and AT J2000 (the record's last node), its own curve from the first node
   *  after the release on — so the J2000 state is the record's, and the release's ramp lies inside the first forward kyr.
   *  @param {string} id @param {number} tKyrBP */
  const scenarioAt = (id, tKyrBP) => {
    const sc = byId.get(id);
    if (!sc) throw new Error(`co2-scenarios: unknown scenario "${id}"`);
    if (tKyrBP >= 0) return measuredAt(tKyrBP);
    return sc.releaseGtC > 0 ? scenarios.co2RefPpm + (sc.releaseGtC / scenarios.gtCPerPpm) * fraction(-tKyrBP, sc.releaseGtC) : scenarios.co2RefPpm;
  };
  return Object.freeze({
    measuredAt, coarseAt, scenarioAt,
    refPpm: scenarios.co2RefPpm,
    drawnScenarioId: scenarios.drawn,
    bandEdgeScenarioIds: /** @type {string[]} */ (scenarios.bandEdges),
    scenarioIds: scenarios.scenarios.map((s) => s.id),
    scenarios: scenarios.scenarios,
  });
}

/**
 * A critically damped second-order relaxation on a grid: two cascaded first-order stages of τ/2, each EXACT for an input
 * linear between the grid's nodes (y₁ = a·y₀ + (1 − a)·x₀ + (x₁ − x₀)·(1 − (τs/h)(1 − a)), a = e^(−h/τs)); the first node
 * at the steady state; τ ≤ 0 is the identity. Time ascends with the index.
 * @param {ArrayLike<number>} x @param {number} stepKyr @param {number} tauKyr @returns {Float64Array}
 */
function relaxSeries(x, stepKyr, tauKyr) {
  if (!(tauKyr > 0)) return Float64Array.from(x);
  const ts = tauKyr / 2, a = Math.exp(-stepKyr / ts), g = 1 - (ts / stepKyr) * (1 - a);
  let u = Float64Array.from(x);
  for (let stage = 0; stage < 2; stage++) {
    const y = new Float64Array(u.length);
    y[0] = u[0];
    for (let i = 1; i < u.length; i++) y[i] = a * y[i - 1] + (1 - a) * u[i - 1] + (u[i] - u[i - 1]) * g;
    u = y;
  }
  return u;
}

/**
 * The CO₂ forcing ln(C/C_ref) through the relaxation, on the kyr-BP grid from startKyrBP DOWN to endKyrBP (time ascending).
 * @param {{ co2AtKyrBP: (t: number) => number, refPpm: number, tauKyr: number, startKyrBP?: number, endKyrBP: number, stepKyr?: number }} o
 * @returns {{ startKyrBP: number, endKyrBP: number, stepKyr: number, values: Float64Array, at: (tKyrBP: number) => number }}
 */
function relaxedLogCo2Series({ co2AtKyrBP, refPpm, tauKyr, startKyrBP = ICE_RESPONSE_CO2_START_KYR_BP, endKyrBP, stepKyr = 1 }) {
  const n = Math.round((startKyrBP - endKyrBP) / stepKyr) + 1;
  const x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = Math.log(co2AtKyrBP(startKyrBP - i * stepKyr) / refPpm);
  const values = relaxSeries(x, stepKyr, tauKyr);
  /** linear between nodes, the end values outside. @param {number} tKyrBP */
  const at = (tKyrBP) => {
    const p = (startKyrBP - tKyrBP) / stepKyr;
    if (p <= 0) return values[0];
    if (p >= n - 1) return values[n - 1];
    const i = Math.floor(p), f = p - i;
    return values[i] + f * (values[i + 1] - values[i]);
  };
  return { startKyrBP, endKyrBP, stepKyr, values, at };
}

/**
 * The fitted form, evaluated: V(t) per scenario on the model's histories and the CO₂ of date.
 * @param {{ shipped: { lagKyr: number, co2RelaxationKyr: number, intercept: number, b_e: number, b_epsDeg: number, b_eSinPeri: number, c_lnCo2: number, co2RefPpm: number },
 *   histories: ReturnType<typeof mergeOrbitalHistories>, co2: ReturnType<typeof createCo2OfDate>, endKyrBP?: number }} o
 */
function createIceResponseEvaluator({ shipped, histories, co2, endKyrBP = -1000 }) {
  const beta = [shipped.intercept, shipped.b_e, shipped.b_epsDeg, shipped.b_eSinPeri];
  /** @type {Map<string, ReturnType<typeof relaxedLogCo2Series>>} */
  const forcing = new Map();
  const forcingFor = (/** @type {string} */ id) => {
    let s = forcing.get(id);
    if (!s) { s = relaxedLogCo2Series({ co2AtKyrBP: (t) => co2.scenarioAt(id, t), refPpm: shipped.co2RefPpm, tauKyr: shipped.co2RelaxationKyr, endKyrBP }); forcing.set(id, s); }
    return s;
  };
  /** the orbital part alone (the CO₂ term at its reference). @param {number} tKyrBP */
  const orbitalPermilAt = (tKyrBP) => { const row = orbitalDesignRow(histories, tKyrBP, shipped.lagKyr); let v = 0; for (let i = 0; i < 4; i++) v += row[i] * beta[i]; return v; };
  /** the response under a scenario. @param {string} scenarioId @param {number} tKyrBP */
  const vPermilAt = (scenarioId, tKyrBP) => orbitalPermilAt(tKyrBP) + shipped.c_lnCo2 * forcingFor(scenarioId).at(tKyrBP);
  return Object.freeze({ orbitalPermilAt, vPermilAt, co2ForcingSeries: forcingFor, endKyrBP });
}

module.exports = { ICE_RESPONSE_CO2_START_KYR_BP, interpAscending, interpMonotoneCubic, mergeOrbitalHistories, orbitalDesignRow, createCo2OfDate, relaxSeries, relaxedLogCo2Series, createIceResponseEvaluator };
