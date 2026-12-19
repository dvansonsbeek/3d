/**
 * THE COMMITTED MELT — ONE home of the anthropogenic ice loss ahead of J2000 (holisticuniverse plan 70 §7 piece 6b).
 * Paillard's threshold model (climate/ice-threshold-model.cjs) carries the glacial cycle and no anthropogenic melt: CO₂
 * enters its inception threshold only. The committed multi-millennial loss of the present ice sheets per cumulative
 * emission is a CITED quantity (public/input/committed-sea-level-rise.json: Van Breedam, Goelzer & Huybrechts 2020's
 * commitments by component at their horizon, 10 000 years, against their scenarios' cumulative emissions), and this
 * module evaluates it for a scenario's release. Every component's course passes THROUGH its cited value at the horizon
 * and its shape numbers are DERIVED from the sources' stated timings — none is typed:
 *
 *   Antarctica  m_A(t) = A(E) · h(t) / h(H),   h(t) = 1 − (1 + t/τ_A) · e^(−t/τ_A)      (a collapse from rest)
 *   Greenland + glaciers  m_G(t) = G(E) · (s(t) − s(0)) / (s(H) − s(0)),   s(t) = 1/(1 + e^(−(t − t_G)/w_G))
 *
 * A, G the horizon commitments at the release E (linear between the cited rows, to zero at no release, held above the
 * last row); H the horizon. τ_A is SOLVED so that the course at Winkelmann et al. 2015's release (500 GtC) realises
 * their cited first-millennium metres (1.15 m) of the table's value there; t_G and w_G follow from Van Breedam's "peak
 * rates 4000 to 8000 years from now" read as the rate's full width at half maximum (t_G the midpoint, w_G the window
 * over 2·ln(3 + 2√2)). The steric part is not ice and is excluded. The melt's degree-2 geometry is per component — P₂
 * at each sheet's mean latitude (72° N, 80° S) — so the channel receives the melt in its glacial-geometry metres OF
 * DATE: Σ (P₂ₖ − ⟨P₂⟩ocean)·mₖ(t) / (⟨P₂⟩ice − ⟨P₂⟩ocean). The GIA channel subtracts that from its forecast load
 * relative to J2000, weighted (v_max − v)/(v_max − v_J2000) by the threshold model's state — 1 at J2000, 0 at the full
 * glacial, and 0 for good once the first full-glacial regime ahead has rebuilt the sheets — attached C¹ over the first
 * grain like the rest of the forecast, so the J2000 rates stay the record's. Pure in its inputs.
 */
'use strict';

/**
 * @typedef {{ commitment: { horizonKyr: number, rows: { cumulativeGtC: number, antarcticM: number, greenlandM: number, stericM: number, glaciersM: number, gmslM: number }[] },
 *   timeCourse: { antarctic: { firstMillennium: { cumulativeGtC: number, metres: number } }, greenlandAndGlaciers: { peakRateWindowKyr: number[] } },
 *   geometry: { greenlandLatDeg: number, antarcticLatDeg: number } }} CommittedMeltTable
 */

/** the degree-2 weight of a cap at a latitude, P₂(sin φ). @param {number} latDeg */
const degree2WeightAtLatitude = (latDeg) => (3 * Math.sin(latDeg * Math.PI / 180) ** 2 - 1) / 2;

/** the logistic rate's full width at half maximum in units of its width: 2·ln(3 + 2√2) */
const LOGISTIC_RATE_FWHM_PER_WIDTH = 2 * Math.log(3 + 2 * Math.SQRT2);

/** the collapse-from-rest course's realised fraction at t/τ = x. @param {number} x */
const collapseFraction = (x) => 1 - (1 + x) * Math.exp(-x);

/** linear in the cumulative emission between the rows; to zero at 0 GtC below the first; held above the last.
 *  @param {CommittedMeltTable['commitment']['rows']} rows @param {number} releaseGtC @param {(r: any) => number} pick */
function interpRows(rows, releaseGtC, pick) {
  if (!(releaseGtC > 0)) return 0;
  const r0 = rows[0];
  if (releaseGtC <= r0.cumulativeGtC) return pick(r0) * releaseGtC / r0.cumulativeGtC;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    if (releaseGtC <= b.cumulativeGtC) { const f = (releaseGtC - a.cumulativeGtC) / (b.cumulativeGtC - a.cumulativeGtC); return pick(a) + f * (pick(b) - pick(a)); }
  }
  return pick(rows[rows.length - 1]);
}

/**
 * The shape numbers the table's sentences fix — the same for every release.
 * @param {CommittedMeltTable} table
 * @returns {{ horizonKyr: number, tauAntarcticKyr: number, antarcticFirstMillenniumFraction: number, greenlandPeakKyr: number, greenlandWidthKyr: number }}
 */
function shapeOf(table) {
  const H = table.commitment.horizonKyr;
  // Antarctica: τ from the cited first-millennium metres at the cited release — h(1/τ)/h(H/τ) = metres / A(release)
  const fm = table.timeCourse.antarctic.firstMillennium;
  const aAtCited = interpRows(table.commitment.rows, fm.cumulativeGtC, (r) => r.antarcticM);
  const target = fm.metres / aAtCited;
  if (!(target > 0 && target < 1)) throw new Error(`committed-melt: the cited first-millennium metres (${fm.metres} m at ${fm.cumulativeGtC} GtC) are not inside the table's value there (${aAtCited} m)`);
  // the realised first-millennium fraction rises monotonically with x = 1/τ: bisect on log x
  let lo = Math.log(1e-4), hi = Math.log(1e4);
  const fracAt = (/** @type {number} */ lx) => { const x = Math.exp(lx); return collapseFraction(x) / collapseFraction(H * x); };
  for (let it = 0; it < 200; it++) { const mid = 0.5 * (lo + hi); if (fracAt(mid) < target) lo = mid; else hi = mid; }
  const tauA = 1 / Math.exp(0.5 * (lo + hi));
  // Greenland + glaciers: the cited peak-rate window is the logistic rate's FWHM
  const [wLo, wHi] = table.timeCourse.greenlandAndGlaciers.peakRateWindowKyr;
  if (!(wHi > wLo && wLo > 0)) throw new Error('committed-melt: the peak-rate window must be two ascending positive kyr values');
  return { horizonKyr: H, tauAntarcticKyr: tauA, antarcticFirstMillenniumFraction: target, greenlandPeakKyr: 0.5 * (wLo + wHi), greenlandWidthKyr: (wHi - wLo) / LOGISTIC_RATE_FWHM_PER_WIDTH };
}

/**
 * The committed melt for one release.
 * @param {{ table: CommittedMeltTable, releaseGtC: number }} o
 */
function createCommittedMelt({ table, releaseGtC }) {
  const rows = table.commitment.rows;
  const A = interpRows(rows, releaseGtC, (r) => r.antarcticM);
  const G = interpRows(rows, releaseGtC, (r) => r.greenlandM + r.glaciersM);
  const shape = shapeOf(table);
  const H = shape.horizonKyr, tauA = shape.tauAntarcticKyr, tG = shape.greenlandPeakKyr, wG = shape.greenlandWidthKyr;
  const hA = (/** @type {number} */ t) => collapseFraction(t / tauA);
  const hAH = hA(H);
  const s = (/** @type {number} */ t) => 1 / (1 + Math.exp(-(t - tG) / wG));
  const s0 = s(0), sH = s(H);
  /** Antarctica's ice removed since J2000, metres of sea-level equivalent, at kyr ahead (≥ 0). @param {number} kyrAhead */
  const antarcticMetresAt = (kyrAhead) => (!(kyrAhead > 0) || !(A > 0) ? 0 : A * hA(kyrAhead) / hAH);
  /** Greenland's and the glaciers' ice removed since J2000. @param {number} kyrAhead */
  const greenlandAndGlaciersMetresAt = (kyrAhead) => (!(kyrAhead > 0) || !(G > 0) ? 0 : G * (s(kyrAhead) - s0) / (sH - s0));
  /** the ice removed since J2000, metres of sea-level equivalent, at kyr ahead (≥ 0). @param {number} kyrAhead */
  const metresAt = (kyrAhead) => antarcticMetresAt(kyrAhead) + greenlandAndGlaciersMetresAt(kyrAhead);
  /** its rate, metres per kyr. @param {number} kyrAhead */
  const rateMetresPerKyrAt = (kyrAhead) => {
    if (!(kyrAhead > 0)) return 0;
    const sv = s(kyrAhead);
    return (A > 0 ? (A / hAH) * (kyrAhead / (tauA * tauA)) * Math.exp(-kyrAhead / tauA) : 0) + (G > 0 ? G * (sv * (1 - sv) / wG) / (sH - s0) : 0);
  };
  // the degree-2 geometry: each sheet's P₂ at its mean latitude; the commitment's mean for the registry
  const p2A = degree2WeightAtLatitude(table.geometry.antarcticLatDeg), p2G = degree2WeightAtLatitude(table.geometry.greenlandLatDeg);
  const meanP2 = A + G > 0 ? (A * p2A + G * p2G) / (A + G) : p2G;
  /** the melt in the channel's glacial-geometry metres of date: Σ (P₂ₖ − ⟨P₂⟩ocean)·mₖ(t) / (⟨P₂⟩ice − ⟨P₂⟩ocean).
   *  @param {number} kyrAhead @param {number} iceMeanP2 the channel's glacial sheets' ⟨P₂⟩ @param {number} oceanMeanP2 */
  const glacialMetresAt = (kyrAhead, iceMeanP2, oceanMeanP2) => ((p2A - oceanMeanP2) * antarcticMetresAt(kyrAhead) + (p2G - oceanMeanP2) * greenlandAndGlaciersMetresAt(kyrAhead)) / (iceMeanP2 - oceanMeanP2);
  return Object.freeze({
    releaseGtC, horizonKyr: H, antarcticHorizonMetres: A, greenlandAndGlaciersHorizonMetres: G, commitmentMetres: A + G,
    tauAntarcticKyr: tauA, antarcticFirstMillenniumFraction: shape.antarcticFirstMillenniumFraction, greenlandPeakKyr: tG, greenlandWidthKyr: wG,
    meanP2, antarcticP2: p2A, greenlandP2: p2G,
    antarcticMetresAt, greenlandAndGlaciersMetresAt, metresAt, rateMetresPerKyrAt, glacialMetresAt,
  });
}

module.exports = { createCommittedMelt, interpRows, shapeOf, degree2WeightAtLatitude, collapseFraction, LOGISTIC_RATE_FWHM_PER_WIDTH };
