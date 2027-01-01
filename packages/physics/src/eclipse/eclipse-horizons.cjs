'use strict';
/**
 * THE ECLIPSE HORIZONS OF DATE — ONE home for the best-case ground geometry of date and the age where it changes
 * sign (holisticuniverse plan 82). The generator tools/verify/eclipse-horizons.js runs it over three geometries and
 * records the result; the simulator's Solar Eclipses folder runs the mean-geometry crossing live for its landing.
 *
 * The geometry (plan 82 R82-1): the umbra's SIGNED radius at the sub-lunar point — the Moon at the zenith, along
 * = d☾ − R⊕, d_SM = d☉ − d☾ (eclipse/shadow-cone.cjs) — for the Moon's mean distance of date × `moonFactor` and the
 * AU of date × `sunFactor`; ≤ 0 a total eclipse is possible somewhere on Earth, > 0 only an annular one. The factors
 * are the caller's convention (1 and 1 for the mean geometry; the lunar series' extreme perigee ratio against
 * 1 + e_max for the last total, the generator's rule).
 *
 * The solve: the umbra is monotone in age (the Moon recedes, the Sun's distance grows), so the root is one; it is
 * bracketed at `scanStepMa` from the oldest age toward the future and bisected to `grainMa` on the same rule. Ages
 * are Myr before J2000 (`tMa`, positive past); a null from the chain is skipped (beyond its domain).
 */

const { umbraRadiusAtSubLunarPointKm } = require('./shadow-cone.cjs');

/**
 * @param {{ moonDistanceKmAtAge: (tMa: number) => number|null, auKmAtAge: (tMa: number) => number|null,
 *           sunRadiusKm: number, moonRadiusKm: number, earthRadiusKm: number }} deps
 */
function createEclipseHorizons(deps) {
  /**
   * The umbra's signed radius at the sub-lunar point at an age for a geometry (null beyond the chain's domain).
   * @param {number} tMa @param {{ moonFactor: number, sunFactor: number }} g @param {number} [sunRadiusKm]
   * @returns {{ umbraKm: number, moonDistanceKm: number, sunDistanceKm: number }|null}
   */
  function umbraAtSubLunarPointAtAge(tMa, g, sunRadiusKm = deps.sunRadiusKm) {
    const d = deps.moonDistanceKmAtAge(tMa), au = deps.auKmAtAge(tMa);
    if (d === null || au === null || !Number.isFinite(d) || !Number.isFinite(au)) return null;
    return { umbraKm: umbraRadiusAtSubLunarPointKm({ moonDistanceKm: d * g.moonFactor, sunDistanceKm: au * g.sunFactor, sunRadiusKm, moonRadiusKm: deps.moonRadiusKm, earthRadiusKm: deps.earthRadiusKm }), moonDistanceKm: d, sunDistanceKm: au };
  }

  /**
   * The one age where the geometry's umbra changes sign — total (≤ 0) on the older side, annular (> 0) on the younger.
   * @param {{ moonFactor: number, sunFactor: number }} g
   * @param {{ oldestMa: number, futureMa: number, scanStepMa?: number, grainMa?: number, sunRadiusKm?: number }} o
   *   oldestMa the scan's start (the oldest age, positive), futureMa its end (negative for the future)
   * @returns {{ ageMa: number|null, crossings: number, moonDistanceKm?: number, sunDistanceKm?: number }}
   */
  function solveHorizon(g, o) {
    const step = o.scanStepMa ?? 1, grain = o.grainMa ?? 0.01, rSun = o.sunRadiusKm ?? deps.sunRadiusKm;
    let older = null, olderU = 0, crossings = 0, bracket = null;
    for (let t = Math.floor(o.oldestMa); t >= o.futureMa; t -= step) {
      const u = umbraAtSubLunarPointAtAge(t, g, rSun);
      if (u === null) continue;
      if (older !== null && olderU <= 0 && u.umbraKm > 0) { crossings++; if (!bracket) bracket = [older, t]; }
      older = t; olderU = u.umbraKm;
    }
    if (!bracket) return { ageMa: null, crossings };
    let [a, b] = bracket;   // umbra(a) ≤ 0 (older), umbra(b) > 0 (younger)
    while (a - b > grain) { const m = (a + b) / 2; const u = umbraAtSubLunarPointAtAge(m, g, rSun); if (u === null || u.umbraKm <= 0) a = m; else b = m; }
    const ageMa = (a + b) / 2;
    const at = umbraAtSubLunarPointAtAge(ageMa, g, rSun);
    return { ageMa, crossings, moonDistanceKm: at ? at.moonDistanceKm : undefined, sunDistanceKm: at ? at.sunDistanceKm : undefined };
  }

  return { umbraAtSubLunarPointAtAge, solveHorizon };
}

/** The mean geometry — the Moon at its mean distance of date, the Sun at the AU of date. */
const MEAN_GEOMETRY = Object.freeze({ moonFactor: 1, sunFactor: 1 });

/**
 * The binding over the published model: the chain's mean Moon distance and AU of date, the J2000 radii.
 * @param {{ deepTimeChain: { meanMoonDistanceAtAge: (tMa: number) => number|null, meanAuAtAge: (tMa: number) => number },
 *           constants: { bodyDiametersKm: { sun: number, moon: number, earth: number } } }} model
 */
function eclipseHorizonsOfModel(model) {
  const D = model.constants.bodyDiametersKm;
  return createEclipseHorizons({ moonDistanceKmAtAge: model.deepTimeChain.meanMoonDistanceAtAge, auKmAtAge: model.deepTimeChain.meanAuAtAge, sunRadiusKm: D.sun / 2, moonRadiusKm: D.moon / 2, earthRadiusKm: D.earth / 2 });
}

module.exports = { createEclipseHorizons, eclipseHorizonsOfModel, MEAN_GEOMETRY };
