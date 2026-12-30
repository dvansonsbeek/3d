/**
 * API GATES (§7a step 3): determinism + provenance, fail-proven BEFORE any
 * physics endpoint exists.
 *
 * Both gates are validators exercised in BOTH directions in this suite:
 * each is first shown to REJECT a deliberately broken response (the
 * fail-proof — a gate that cannot fail proves nothing), then required to
 * accept every real response.
 *
 *   node packages/api/test/api-gates.test.mjs   (exit 1 on fail)
 */
import { createApi } from '../src/app.js';
import { envelopeDefects, REQUIRED_META_FIELDS } from '../src/envelope.js';

const failures = [];
const { handle, model: apiModel } = createApi();

// ── Determinism gate: same request twice ⇒ byte-identical body + same ETag ──
/** @param {{status:number, headers:Record<string,string>, body:string}} a @param {{status:number, headers:Record<string,string>, body:string}} b @returns {string[]} */
const determinismDefects = (a, b) => {
  const defects = [];
  if (a.body !== b.body) defects.push('body differs between identical requests');
  if (a.headers.etag !== b.headers.etag) defects.push('etag differs between identical requests');
  if (!a.headers.etag) defects.push('no strong etag on success response');
  return defects;
};

// Fail-proof: the checker must reject a nondeterministic pair.
{
  const real = handle({ method: 'GET', path: '/v1/versions' });
  const fake = { ...real, body: real.body.slice(0, -1) + ' ', headers: { ...real.headers, etag: '"different"' } };
  if (determinismDefects(real, fake).length === 0) failures.push('FAIL-PROOF: determinism checker accepted a differing pair');
}
// Real: /versions and /versions/{id} twice each.
const LIVE_VERSION = JSON.parse(handle({ method: 'GET', path: '/v1/versions' }).body).data.current;
for (const path of ['/v1/versions', `/v1/versions/${LIVE_VERSION}`]) {
  const a = handle({ method: 'GET', path });
  const b = handle({ method: 'GET', path });
  if (a.status !== 200) { failures.push(`${path}: status ${a.status}`); continue; }
  for (const d of determinismDefects(a, b)) failures.push(`${path}: ${d}`);
}

// ── Provenance gate: every success meta carries the full contract ───────────
// Fail-proof: the checker must reject a meta missing any required field.
for (const field of REQUIRED_META_FIELDS) {
  const complete = JSON.parse(handle({ method: 'GET', path: '/v1/versions' }).body).meta;
  const broken = { ...complete };
  delete broken[field];
  if (!envelopeDefects(broken).includes(field)) {
    failures.push(`FAIL-PROOF: envelope checker missed a deleted "${field}"`);
  }
}
// Real responses must be defect-free and self-consistent with the model identity.
// The pinned id is read from the live listing (LIVE_VERSION above) —
// hardcoding it broke on the v10.0 → v11.0 bump (the version event is
// exactly what this must survive).
const CURRENT_VERSION = LIVE_VERSION;
{
  const res = JSON.parse(handle({ method: 'GET', path: `/v1/versions/${CURRENT_VERSION}` }).body);
  const defects = envelopeDefects(res.meta);
  for (const d of defects) failures.push(`meta missing "${d}"`);
  if (res.meta.modelVersion !== res.data.modelVersion) failures.push('meta/data modelVersion mismatch');
  if (!/^doi:10\./.test(String(res.meta.citation))) failures.push(`citation malformed: ${res.meta.citation}`);
  if (!String(res.meta.inputEcho && JSON.stringify(res.meta.inputEcho)).includes(`/v1/versions/${CURRENT_VERSION}`)) {
    failures.push('inputEcho does not echo the request');
  }
}

// ── Immutability caching: pinned resource is immutable, listing is not ──────
{
  const pinned = handle({ method: 'GET', path: `/v1/versions/${CURRENT_VERSION}` });
  const listing = handle({ method: 'GET', path: '/v1/versions' });
  if (!/immutable/.test(pinned.headers['cache-control'] ?? '')) failures.push('pinned version not cache-immutable');
  if (/immutable/.test(listing.headers['cache-control'] ?? '')) failures.push('mutable listing marked immutable');
}

// ── Slice-1: determinism + envelope over EVERY route ────────────────────────
const SAMPLE_REQUESTS = [
  '/v1/epoch?year=2000',
  '/v1/epoch?jd=2451545',
  '/v1/epoch?start=2000&stop=2100&step=50',
  '/v1/cardinal-points?year=2000&types=SS,VE',
  '/v1/earth?year=2000',
  '/v1/earth?years=2000,1000,-2000',
  '/v1/moon?year=2000',
  '/v1/bodies',
  '/v1/bodies/mercury',
  '/v1/bodies/saturn?year=1000',
  '/v1/values',
  '/v1/values/usnoLodJ2000',
  '/v1/derivations/axialPrecession',
  '/v1/climate?year=2000',
  '/v1/climate?start=0&stop=100000&step=50000',
  '/v1/cross-validation/obliquity-berger1978?years=2000,-100000',
  '/v1/cross-validation/deltat-stephenson2016?year=1000',
  '/v1/eclipses/solar?startYear=2024&stopYear=2025',
  '/v1/eclipses/lunar?startJd=2460310.5&stopJd=2460676.5',
  '/v1/observer/rise-set?lat=51.4778&lon=0&date=2026-06-21',
];
/** @param {string} url @returns {{path: string, query: Record<string, string>}} */
const parseUrl = (url) => {
  const [path, qs] = url.split('?');
  return { path, query: Object.fromEntries(new URLSearchParams(qs ?? '')) };
};
for (const url of SAMPLE_REQUESTS) {
  const { path, query } = parseUrl(url);
  const a = handle({ method: 'GET', path, query });
  const b = handle({ method: 'GET', path, query });
  if (a.status !== 200) { failures.push(`${url}: status ${a.status} — ${a.body.slice(0, 120)}`); continue; }
  for (const d of determinismDefects(a, b)) failures.push(`${url}: ${d}`);
  const parsed = JSON.parse(a.body);
  for (const d of envelopeDefects(parsed.meta)) failures.push(`${url}: meta missing "${d}"`);
}

// ── Semantic anchors ────────────────────────────────────────────────────────
{
  /** @param {string} url @returns {any} */
  const dataOf = (url) => { const { path, query } = parseUrl(url); return JSON.parse(handle({ method: 'GET', path, query }).body).data; };
  const ep = dataOf('/v1/epoch?year=2000').epochs[0];
  if ('h' in ep) failures.push('epoch still serves the unit H');
  // The 'lod' section's two named bases: LOD_real, the observable (= the
  // registry's lodRealPhysical, the simulator's Solar Day), and the Layer-2
  // tidal + GIA mean day; 1.70 ms apart at J2000 (the mean day is the SI day ω₀,
  // LOD_real at J2000 the joint fit's USNO trend value).
  if (Math.abs(ep.lodRealSeconds - 86400.0017) > 1e-4) failures.push(`epoch lodRealSeconds@2000: ${ep.lodRealSeconds}`);
  // the J2000 day length ω₀ is the SI day
  if (Math.abs(ep.lodMeanSeconds - 86400) > 1e-4) failures.push(`epoch lodMeanSeconds@2000: ${ep.lodMeanSeconds}`);
  if ('lodSeconds' in ep) failures.push('epoch still serves the unnamed lodSeconds');
  // The 'yearLengthDays' section: the three years of date counted in BOTH day units — SI days (the
  // IAU convention) and solar days OF DATE on LOD_real (the simulator's "Model (LOD days)" rows) — READS
  // of the model's one home, so the LOD count is EXACTLY the seconds over the day the same record
  // serves (doc 111 §1.69's class: a ratio multiplied onto a day counts THAT day).
  if (Math.abs(ep.tropicalYearSiDays - 365.2421905) > 1e-6) failures.push(`epoch tropicalYearSiDays@2000: ${ep.tropicalYearSiDays}`);
  if (ep.tropicalYearLodDays !== ep.tropicalYearSeconds / ep.lodRealSeconds) failures.push(`epoch tropicalYearLodDays@2000 is not the served seconds over the served LOD_real: ${ep.tropicalYearLodDays}`);
  if (ep.siderealYearLodDays !== ep.siderealYearSeconds / ep.lodRealSeconds) failures.push(`epoch siderealYearLodDays@2000 is not the served seconds over the served LOD_real: ${ep.siderealYearLodDays}`);
  if (Math.abs(ep.anomalisticYearSiDays - 365.2596) > 1e-3) failures.push(`epoch anomalisticYearSiDays@2000: ${ep.anomalisticYearSiDays}`);
  const dev = dataOf('/v1/epoch?year=-379998000').epochs[0];
  // the Devonian day count — the rhythmite class (Wells 1963's ~400): the tropical year in solar days of date
  if (Math.abs(dev.tropicalYearLodDays - 402.19) > 0.5) failures.push(`epoch tropicalYearLodDays@Devonian: ${dev.tropicalYearLodDays}`);
  // the anomalistic pair is null beyond the one-family window — a refusal, never a fallback (doc 111 §1.31)
  if (dev.anomalisticYearSiDays !== null || dev.anomalisticYearLodDays !== null) failures.push(`epoch anomalistic day counts@Devonian should be null: ${dev.anomalisticYearSiDays} / ${dev.anomalisticYearLodDays}`);
  // The 'dayLengths' section — READS of the published days (lengths.*) and of the deep-time chain the
  // 'lod' section's two bases come from, so the layers close on the served bases EXACTLY: tidal + GIA
  // = the mean day + the ecliptic term (3.4 ms at J2000), + all cycles = LOD_real − the core-mantle
  // swing, and the dLOD/dt nets are the channel sums. The sidereal day of date rides LOD_real (the
  // IAU 86,164.0905 s is the nominal-day value; the stellar day is 8.4 ms longer — one precession
  // turn per T_p); the tidal + GIA net at J2000 is the IERS +1.75 ms/cy class (plan 69 F2's finding).
  if (Math.abs(ep.siderealDaySeconds - 86164.0922) > 1e-3) failures.push(`epoch siderealDaySeconds@2000: ${ep.siderealDaySeconds}`);
  if (Math.abs((ep.stellarDaySeconds - ep.siderealDaySeconds) - 0.00838) > 1e-4) failures.push(`epoch stellar − sidereal day@2000: ${ep.stellarDaySeconds - ep.siderealDaySeconds}`);
  if (Math.abs((ep.solarDayTidalGiaSeconds - ep.lodMeanSeconds) - 0.00344) > 1e-4) failures.push(`epoch solarDayTidalGiaSeconds@2000 is not the mean day + the ecliptic term: ${ep.solarDayTidalGiaSeconds - ep.lodMeanSeconds}`);
  if (!(ep.solarDayTidalBaselineSeconds < ep.solarDayTidalGiaSeconds)) failures.push(`epoch solarDayTidalBaselineSeconds@2000 should sit under the α-of-date layer (today's un-relaxed rebound): ${ep.solarDayTidalBaselineSeconds} vs ${ep.solarDayTidalGiaSeconds}`);
  if (Math.abs((ep.lodRealSeconds - ep.solarDayAllCyclesSeconds) - 0.0006) > 2e-4) failures.push(`epoch LOD_real − solarDayAllCyclesSeconds@2000 should be the swing's ms-class δLOD: ${ep.lodRealSeconds - ep.solarDayAllCyclesSeconds}`);
  if (Math.abs(ep.dLodDtNetTidalGiaMsPerCentury - 1.75) > 0.1) failures.push(`epoch dLodDtNetTidalGiaMsPerCentury@2000 (IERS +1.75 class): ${ep.dLodDtNetTidalGiaMsPerCentury}`);
  if (ep.dLodDtNetTidalGiaMsPerCentury !== ep.dLodDtTidalMsPerCentury + ep.dLodDtSolarMsPerCentury + ep.dLodDtGiaMsPerCentury) failures.push('epoch dLodDtNetTidalGiaMsPerCentury is not the three channels\' sum');
  if (ep.dLodDtNetRealMsPerCentury !== ep.dLodDtNetTidalGiaMsPerCentury + ep.dLodDtStackMsPerCentury + ep.dLodDtResonatorMsPerCentury) failures.push('epoch dLodDtNetRealMsPerCentury is not the net + the stack + the swing');
  if (!(dev.siderealDaySeconds < ep.siderealDaySeconds && dev.solarDayTidalGiaSeconds < ep.solarDayTidalGiaSeconds)) failures.push(`epoch days@Devonian should be shorter than today's: ${dev.siderealDaySeconds} / ${dev.solarDayTidalGiaSeconds}`);
  if (!(dev.dLodDtTidalMsPerCentury > 0 && dev.dLodDtTidalMsPerCentury < ep.dLodDtTidalMsPerCentury)) failures.push(`epoch dLodDtTidalMsPerCentury@Devonian should be positive and under today's: ${dev.dLodDtTidalMsPerCentury}`);
  // The 'precessionPeriods' section — the lunisolar surface's faces: the ratios and T_peri are EXACT
  // arithmetic on the served T_p (axialPrecessionYears) and T_aps; the beat at J2000 is the shipped
  // 41,098 yr; the nodal period is the derivations route's; the AU of date at J2000 is the IAU 2012
  // AU, smaller in the past (the Sun heavier, the orbit tighter); the apsidal family is null beyond
  // ±2 Myr.
  if (Math.abs(ep.apsidalPeriodYears - 111581) > 60) failures.push(`epoch apsidalPeriodYears@2000: ${ep.apsidalPeriodYears}`);
  if (ep.apsidalPerPrecession !== ep.apsidalPeriodYears / ep.axialPrecessionYears) failures.push(`epoch apsidalPerPrecession@2000 is not T_aps/T_p on the served values: ${ep.apsidalPerPrecession}`);
  if (ep.perihelionPeriodYears !== 1 / (1 / ep.axialPrecessionYears + 1 / ep.apsidalPeriodYears)) failures.push(`epoch perihelionPeriodYears@2000 is not 1/(1/T_p + 1/T_aps) on the served values: ${ep.perihelionPeriodYears}`);
  if (ep.perihelionPerPrecession !== ep.perihelionPeriodYears / ep.axialPrecessionYears) failures.push(`epoch perihelionPerPrecession@2000 is not T_peri/T_p on the served values: ${ep.perihelionPerPrecession}`);
  if (Math.abs(ep.obliquityBeatYears - 41098.5) > 1) failures.push(`epoch obliquityBeatYears@2000: ${ep.obliquityBeatYears}`);
  if (ep.nodalPeriodYears !== dataOf('/v1/derivations/eclipticPrecession').periodYears) failures.push(`epoch nodalPeriodYears is not the derivations route's T_s₃: ${ep.nodalPeriodYears}`);
  if (Math.abs(ep.astronomicalUnitKm - 149597870.7) > 0.01) failures.push(`epoch astronomicalUnitKm@2000 (IAU 2012): ${ep.astronomicalUnitKm}`);
  if (!(dev.astronomicalUnitKm < ep.astronomicalUnitKm && ep.astronomicalUnitKm - dev.astronomicalUnitKm < 1e4)) failures.push(`epoch astronomicalUnitKm@Devonian should be a few thousand km under today's: ${dev.astronomicalUnitKm}`);
  for (const k of ['apsidalPeriodYears', 'apsidalPerPrecession', 'perihelionPeriodYears', 'perihelionPerPrecession']) {
    if (dev[k] !== null) failures.push(`epoch ${k}@Devonian should be null beyond the published window: ${dev[k]}`);
  }
  if (!(dev.obliquityBeatYears > 0 && dev.obliquityBeatYears < ep.obliquityBeatYears)) failures.push(`epoch obliquityBeatYears@Devonian should be under today's (the faster spin): ${dev.obliquityBeatYears}`);
  // the published of-date family is the one-family route inside ±2 Myr (≈ IAU 25,771 yr at
  // J2000), the composed lunisolar period on the SAME derived anchor beyond (the Devonian record:
  // 21,282 yr at −380 Ma — 1,296,000/the precession RATE of date on the cited Earth–Moon history,
  // Farhat et al. 2022's AstroGeo22: the distance and its mean-obliquity column as
  // cos ε̄(t)/cos ε̄(0) on the constant's scaling, the spin rate of date ω(t)/ω₀ on the whole — the
  // day-length law's (earth/day-length-law: the vertical angular momentum with the spin-dependent
  // moment, the day at 380 Ma 0.04 h longer than the former scalar form's, the period 47 yr longer) —
  // and the Laplace-plane regime factor on the lunar term — the coupled solve's ring on the physical
  // angular momenta and its own factors, its free inclination of date 5.27° at 380 Ma against the
  // J2000 5.157°; the ring's physics is 1.9e-4 of the period here).
  // The J2000 value is 1,296,000/p_A, the IAU 2006 general precession input.
  if (Math.abs(ep.axialPrecessionYears - 25771.575) > 0.5) failures.push(`epoch axialPrecessionYears@2000: ${ep.axialPrecessionYears}`);
  if (Math.abs(ep.tropicalYearSeconds - 31556925.2) > 1) failures.push(`epoch tropicalYearSeconds@2000: ${ep.tropicalYearSeconds}`);
  if (Math.abs(dev.axialPrecessionYears - 21282) > 1) failures.push(`epoch axialPrecessionYears@Devonian (the composed period): ${dev.axialPrecessionYears}`);
  const earth = dataOf('/v1/earth?year=2000').years[0];
  if (Math.abs(earth.obliquityDeg - 23.4393) > 0.0002) failures.push(`earth obliquity@2000: ${earth.obliquityDeg}`);
  // The Moon's month chain of date — READS of the chain, so the months close on each other EXACTLY (the
  // anomalistic and draconic months are the sidereal month's beats against the perigee's and node's periods,
  // the realignment their own beat); the J2000 values are the observed months (synodic 29.530589 d); the
  // node's period is the eclipse statistics' nodeRegressionDays (the chain's, in days); the published
  // siderealMonthDays ≡ the chain's month over the SI day at J2000. At the Devonian the months are SHORTER in
  // SI seconds (the Moon nearer — Kepler; they read longer only in solar days of date, the day being shorter),
  // the perigee and node periods longer, the free inclination larger (5.27° against 5.157°).
  {
    const m = dataOf('/v1/moon?year=2000').years[0];
    const D = 86400;
    if (Math.abs(m.synodicMonthSeconds / D - 29.530589) > 1e-5) failures.push(`moon synodicMonthSeconds@2000: ${m.synodicMonthSeconds / D} d`);
    if (Math.abs(m.anomalisticMonthSeconds / D - 27.55455) > 1e-4) failures.push(`moon anomalisticMonthSeconds@2000: ${m.anomalisticMonthSeconds / D} d`);
    if (Math.abs(m.draconicMonthSeconds / D - 27.21222) > 1e-4) failures.push(`moon draconicMonthSeconds@2000: ${m.draconicMonthSeconds / D} d`);
    if (Math.abs(m.perigeePrecessionSeconds / D - 3232.60) > 0.05) failures.push(`moon perigeePrecessionSeconds@2000: ${m.perigeePrecessionSeconds / D} d`);
    const sid = m.siderealMonthSeconds, per = m.perigeePrecessionSeconds, node = m.nodeRegressionSeconds;
    if (m.anomalisticMonthSeconds !== sid * per / (per - sid)) failures.push('moon anomalisticMonthSeconds is not the sidereal month\'s beat against the perigee period on the served values');
    if (m.draconicMonthSeconds !== sid * node / (node + sid)) failures.push('moon draconicMonthSeconds is not the sidereal month\'s beat against the node period on the served values');
    if (m.apsidalMeetsNodalSeconds !== m.draconicMonthSeconds * m.anomalisticMonthSeconds / (m.anomalisticMonthSeconds - m.draconicMonthSeconds)) failures.push('moon apsidalMeetsNodalSeconds is not the beat of the served anomalistic and draconic months');
    if (Math.abs(node / D - m.eclipseFormula.statistics.nodeRegressionDays) > 1e-5) failures.push(`moon nodeRegressionSeconds (${node / D} d) parts from the statistics' nodeRegressionDays (${m.eclipseFormula.statistics.nodeRegressionDays})`);
    if (Math.abs(sid / D - m.siderealMonthDays) > 1e-12) failures.push(`moon siderealMonthSeconds/86400 (${sid / D}) ≠ the published siderealMonthDays (${m.siderealMonthDays}) at J2000`);
    if (Math.abs(m.freeInclinationDeg - 5.1573) > 1e-3) failures.push(`moon freeInclinationDeg@2000: ${m.freeInclinationDeg}`);
    if (!(m.distanceCorrectedKm > m.distanceKm && m.distanceCorrectedKm - m.distanceKm < 1000)) failures.push(`moon distanceCorrectedKm@2000 should sit a few hundred km above the cited distance: ${m.distanceCorrectedKm} vs ${m.distanceKm}`);
    const dm = dataOf('/v1/moon?year=-379998000').years[0];
    for (const k of ['siderealMonthSeconds', 'synodicMonthSeconds', 'tropicalMonthSeconds', 'anomalisticMonthSeconds', 'draconicMonthSeconds']) {
      if (!(dm[k] < m[k])) failures.push(`moon ${k}@Devonian should be shorter in SI seconds than today's (the Moon nearer): ${dm[k]} vs ${m[k]}`);
    }
    for (const k of ['perigeePrecessionSeconds', 'nodeRegressionSeconds']) {
      if (!(dm[k] > m[k])) failures.push(`moon ${k}@Devonian should be longer than today's: ${dm[k]} vs ${m[k]}`);
    }
    if (!(dm.freeInclinationDeg > m.freeInclinationDeg && dm.freeInclinationDeg < 6)) failures.push(`moon freeInclinationDeg@Devonian: ${dm.freeInclinationDeg}`);
  }
  const ss = dataOf('/v1/cardinal-points?year=2000&types=SS').years[0].points.SS;
  if (Math.abs(ss.jd - 2451716.575) > 0.1) failures.push(`SS 2000 JD: ${ss.jd}`);
  const val = dataOf('/v1/values/usnoLodJ2000');
  if (val.value !== '86,400.0017') failures.push(`values/usnoLodJ2000: ${val.value}`);   // ω₀ = the SI day; the joint re-close's optimum at the GIA-only posterior (doc 111 §1.59)
  const deriv = dataOf('/v1/derivations/axialPrecession');
  if ('latticeDivisor' in deriv) failures.push('derivations/axialPrecession must not serve a divisor (no H on a published surface)');
  if (Math.abs(deriv.periodYears - 25771.575) > 0.5) failures.push(`derivations/axialPrecession period: ${deriv.periodYears}`);
  // S6: the Earth-cycle rows carry the DYNAMICAL periods (the registry's values), never the device H/n.
  // (inclinationPrecession ≈ 111,634: the movement's own apsidal rate of date since 2026-09 — was the chain tangent's
  // 111,570, then 111,580 on the point-sampled series; the running-mean re-bank (v16.2) removed the sampling alias
  // from the series' J2000 slope and the polar interpolation of the hybrid's e-vector removed the component-
  // derivative bias, so the reading is the series' own slope, 11.609 ″/yr = 111,634 yr. The tolerance stays 60 yr
  // where the smooth quantities keep 5 — tight enough to catch the family split (chain tangent vs series, ~90 yr)
  // the "name its window" trap records.)
  // obliquityCycle: v22.0 moved the beat onto the spin axis's INERTIAL precession rate (the hybrid's
  // self-anchor, 50.385 ″/yr at J2000 in the series-driven configuration) — 41,098 yr at the J2000
  // instant; on the general precession alone it read 41,224. v23.0: the climate formula's p+s₀ line
  // carries the pole rate's mean over the LR04 record instead (40,927 yr, registry obliqCycleRealized*),
  // which this J2000 derivation is the instantaneous limit of.
  for (const [q, expect, tol] of /** @type {Array<[string, number, number]>} */ ([['inclinationPrecession', 111634, 60], ['perihelionPrecession', 20936, 5], ['eclipticPrecession', 68751, 5], ['obliquityCycle', 41098, 5]])) {
    const d = dataOf(`/v1/derivations/${q}`);
    if (typeof d.periodYears !== 'number' || Math.abs(d.periodYears - expect) > tol) failures.push(`derivations/${q} period: ${d.periodYears} (expected ≈ ${expect})`);
    if (d.status !== 'current') failures.push(`derivations/${q} status: ${d.status}`);
  }
  // Plan 16: a quantity that is not published is not served — the former RETIRED rows (solarSystemResonanceCycle, law6Lock) are unknown quantities.
  if (handle({ method: 'GET', path: '/v1/derivations/solarSystemResonanceCycle' }).status !== 404) failures.push('derivations/solarSystemResonanceCycle must be an unknown quantity (404)');
  const merc = dataOf('/v1/bodies/mercury');
  // The served record carries the CHAIN's secular periods: 232,437 yr is
  // 1,296,000/g1, the same number the registry publishes as mercuryPeriPeriodICRF
  // — the two surfaces agreeing is the point.
  if (Math.round(merc.record.perihelionEclipticYears) !== 232437) failures.push(`mercury ecl period: ${merc.record.perihelionEclipticYears}`);
  // …and no retired descriptor is served.
  for (const gone of ['fibonacciD', 'antiPhase', 'inclinationCycleAnchor', 'wobblePeriod', 'ascendingNodeCyclesIn8H', 'orbitalEccentricityBase', 'orbitalEccentricityAmplitude', 'invPlaneInclinationAmplitude']) {
    if (gone in merc.record) failures.push(`device field still served: record.${gone}`);
  }
  // v16.2: the elements ride the N-body chain (the path the simulator renders), not the record's linear
  // rates. Pins: Mercury's J2000 row is the chain's anchor (ϖ 77.457 — IAU 77.456; i to the invariable
  // plane 6.3446; node from the S&S origin 32.49 — S&S 2012 32.22), a deep row is the chain moving
  // (Mars ϖ at −3000: 313.23 against 336.01 at J2000 — the BOUNDED chain, v20.0: −3000 is outside
  // the ±2,500-yr affine window, where the unbounded slope had read 313.53), and the frames block
  // names the source.
  if (Math.abs(merc.at[0].perihelionLongitudeDeg - 77.457) > 0.01) failures.push(`mercury ϖ(2000) off the chain anchor: ${merc.at[0].perihelionLongitudeDeg}`);
  if (Math.abs(merc.at[0].invPlaneInclinationDeg - 6.3446) > 0.001) failures.push(`mercury i_inv(2000) off the chain anchor: ${merc.at[0].invPlaneInclinationDeg}`);
  if (Math.abs(merc.at[0].ascendingNodeInvPlaneDeg - 32.49) > 0.05) failures.push(`mercury Ω_inv(2000) off the chain anchor (S&S origin): ${merc.at[0].ascendingNodeInvPlaneDeg}`);
  if (!merc.frames || !/chain/.test(merc.frames.source)) failures.push('bodies/mercury: frames block must name the chain as the source');
  const marsDeep = dataOf('/v1/bodies/mars?year=-3000').at[0];
  if (Math.abs(marsDeep.perihelionLongitudeDeg - 313.23) > 0.05) failures.push(`mars ϖ(−3000) not the chain's: ${marsDeep.perihelionLongitudeDeg}`);
  // Earth's invariable-plane elements are the ONE-SOURCE reading (the engine
  // Earth-orbit normal of date against the banked plane, the simulator's
  // inclInvPlaneModel / ascNodeInvPlaneModel). Pins: J2000 (1.5784° / 284.03°)
  // and a deep row (−100 kyr: 1.906°).
  const earth2000 = dataOf('/v1/earth?year=2000').years[0];
  if (Math.abs(earth2000.inclinationDeg - 1.5784) > 0.001) failures.push(`earth i_inv(2000) off the one-source reading: ${earth2000.inclinationDeg}`);
  if (Math.abs(earth2000.ascendingNodeDeg - 284.03) > 0.05) failures.push(`earth Ω_inv(2000) off the one-source reading (S&S origin): ${earth2000.ascendingNodeDeg}`);
  const earthDeep = dataOf('/v1/earth?year=-100000').years[0];
  if (Math.abs(earthDeep.inclinationDeg - 1.906) > 0.01) failures.push(`earth i_inv(−100000) not the one-source reading: ${earthDeep.inclinationDeg}`);
  // The hybrid obliquity is served inside the banked ζ series' span only (±10 Myr) — null
  // beyond, never extrapolated; the cited mean obliquity of date (Farhat et al. 2022's column) is
  // served beside it to 4,429 Ma (22.23° at the Devonian).
  if (!(Number.isFinite(earthDeep.obliquityDeg) && Math.abs(earthDeep.meanObliquityCitedDeg - 23.254) < 0.01)) failures.push(`earth(−100000): hybrid ${earthDeep.obliquityDeg}, cited mean ${earthDeep.meanObliquityCitedDeg}`);
  const earthDevonian = dataOf('/v1/earth?year=-379998000').years[0];
  if (earthDevonian.obliquityDeg !== null) failures.push(`earth obliquityDeg@Devonian must be null beyond the ζ series' span (the tail is not a prediction): ${earthDevonian.obliquityDeg}`);
  if (Math.abs(earthDevonian.meanObliquityCitedDeg - 22.227) > 0.01) failures.push(`earth meanObliquityCitedDeg@Devonian: ${earthDevonian.meanObliquityCitedDeg}`);
  const earthEdge = dataOf('/v1/earth?year=-9990000').years[0];
  if (!Number.isFinite(earthEdge.obliquityDeg)) failures.push(`earth obliquityDeg@−9,990,000 (inside the series' span) must be served: ${earthEdge.obliquityDeg}`);
  // PLAN 31 A2 — the drawn-scene obliquity and its band are served at EVERY epoch: bit-identical to
  // the hybrid inside its domain, beyond it the cited mean carrying the hybrid's wobble (the band's
  // centre IS the cited mean; the hybrid's own beat mean stays the Quaternary 23.2–23.4° — no tidal
  // evolution of its mean) — the one tilt the simulator draws, a rendering rule, not a claim.
  for (const [label, row] of /** @type {[string, any][]} */ ([['2000', earth2000], ['−100000', earthDeep], ['−9,990,000', earthEdge]])) {
    if (row.sceneObliquityDeg !== row.obliquityDeg) failures.push(`earth sceneObliquityDeg@${label} must equal the hybrid inside its domain: ${row.sceneObliquityDeg} vs ${row.obliquityDeg}`);
    // obliquityBand is the live 41-sample instrument AT the year; the scene band rides the 1-Myr node table
    // (lerped) — the same beat mean to the band's smoothness, not the same instrument
    if (!row.sceneObliquityBand || Math.abs(row.sceneObliquityBand.centreDeg - row.obliquityBand.meanDeg) > 0.01) failures.push(`earth sceneObliquityBand@${label} must centre on the hybrid's beat mean inside its domain: ${JSON.stringify(row.sceneObliquityBand)} vs ${JSON.stringify(row.obliquityBand)}`);
  }
  const sb = earthDevonian.sceneObliquityBand;
  if (!(Number.isFinite(earthDevonian.sceneObliquityDeg) && sb && sb.centreDeg === earthDevonian.meanObliquityCitedDeg
    && sb.minDeg <= earthDevonian.sceneObliquityDeg && earthDevonian.sceneObliquityDeg <= sb.maxDeg && sb.hybridMeanDeg > 23.2 && sb.hybridMeanDeg < 23.4)) {
    failures.push(`earth sceneObliquity@Devonian must be the cited mean carrying the hybrid's wobble: ${earthDevonian.sceneObliquityDeg}, band ${JSON.stringify(sb)}, cited ${earthDevonian.meanObliquityCitedDeg}`);
  }
  // PLAN 33 — the eclipse formula of date rides /moon: at 2000 the next lunar eclipse IS the
  // finder's event (the formula classifies with the finders' geometry — the same event, the
  // instant within 2 s) and the regime 'certified'; the node recurrences are today's shortest
  // three; at the Devonian the regime is 'reproducible' and both next eclipses and the
  // statistics are served (finite seasons per year).
  {
    const m2000 = dataOf('/v1/moon?year=2000').years[0];
    const f = m2000.eclipseFormula;
    const jdUT2000 = /** @type {number} */ (apiModel.time.positionYearToJDUT(2000));
    const finderNext = apiModel.eclipse.findLunarInRange(jdUT2000, jdUT2000 + 400).find((e) => e.jd >= jdUT2000);
    if (!f || f.regime !== 'certified' || !f.nextLunar || !finderNext || Math.abs(f.nextLunar.jdUT - finderNext.jd) * 86400 > 2 || f.nextLunar.type !== finderNext.type) {
      failures.push(`moon eclipseFormula@2000 next lunar must be the finder's event: ${JSON.stringify(f && f.nextLunar)} vs ${JSON.stringify(finderNext)}`);
    }
    const nodePairs = f && f.recurrences ? f.recurrences.node.slice(0, 3).map((/** @type {any} */ r) => `${r.synodicMonths}/${r.cycles}`) : null;
    if (JSON.stringify(nodePairs) !== JSON.stringify(['88/95.5', '135/146.5', '223/242'])) failures.push(`moon eclipseFormula@2000 node recurrences: ${JSON.stringify(nodePairs)}`);
    if (!f || !f.nextSolar || !f.statistics || !(f.statistics.seasonsPerYear > 1.9 && f.statistics.seasonsPerYear < 2.3)) failures.push(`moon eclipseFormula@2000 solar/statistics: ${JSON.stringify(f && { solar: f.nextSolar && f.nextSolar.type, seasons: f.statistics && f.statistics.seasonsPerYear })}`);
    const rowDev = dataOf('/v1/moon?year=-379998000').years[0];
    const fDev = rowDev.eclipseFormula;
    if (!fDev || fDev.regime !== 'reproducible' || !fDev.nextLunar || !fDev.nextSolar || !fDev.statistics || !Number.isFinite(fDev.statistics.seasonsPerYear)) {
      failures.push(`moon eclipseFormula@Devonian: ${JSON.stringify(fDev && { regime: fDev.regime, lunar: !!fDev.nextLunar, solar: !!fDev.nextSolar, seasons: fDev.statistics && fDev.statistics.seasonsPerYear })}`);
    }
    // PLAN 31 B (the plan-34 cascade): the Moon's axial tilt of date rides /moon — today's state 2 at the measured
    // composition (6.70° to the orbit, the band's edges on it), state 2 at the Devonian and at the API's deepest
    // validated year (−498 Myr) with a band that widens into the past; the state-1 edge is beyond the API's
    // validity span and is the epoch gate's and the registry's row (doc 111 §1.49)
    const t2000 = m2000.axialTiltOfDate, tDev = rowDev.axialTiltOfDate;
    const tDeep = dataOf('/v1/moon?year=-498000000').years[0].axialTiltOfDate;
    if (!t2000 || t2000.state !== 2 || Math.abs(Math.abs(t2000.obliquityToOrbitDeg) - 6.6997) > 1e-3 || !t2000.band || t2000.band.maxDeg < 6.69 || t2000.band.minDeg > 6.71) failures.push(`moon axialTiltOfDate@2000: ${JSON.stringify(t2000)}`);
    if (!tDev || tDev.state !== 2 || Math.abs(tDev.obliquityToOrbitDeg) < 6.5 || Math.abs(tDev.obliquityToOrbitDeg) > 8.5) failures.push(`moon axialTiltOfDate@Devonian: ${JSON.stringify(tDev)}`);
    if (!tDeep || tDeep.state !== 2 || Math.abs(tDeep.obliquityToOrbitDeg) < 6.6 || Math.abs(tDeep.obliquityToOrbitDeg) > 9 || !(tDeep.band.maxDeg - tDeep.band.minDeg > t2000.band.maxDeg - t2000.band.minDeg)) failures.push(`moon axialTiltOfDate@-498 Myr: ${JSON.stringify(tDeep)}`);
  }
  if (!merc.accuracy || !merc.accuracy.statement) failures.push('bodies/mercury: missing accuracy statement');
  // JD input equivalence: same instant via jd= and via year= must agree.
  const viaJd = dataOf('/v1/earth?jd=2451545').years[0];
  const viaYearNum = JSON.parse(handle({ method: 'GET', path: '/v1/epoch', query: { jd: '2451545' } }).body).data.epochs[0].year;
  const viaYear = dataOf(`/v1/earth?year=${viaYearNum}`).years[0];
  if (viaJd.obliquityDeg !== viaYear.obliquityDeg) failures.push('jd= vs year= inequivalent on /v1/earth');
}

// ── Eclipses: the 2024 canon, UT timescale, refusals ────────────────────────
{
  const solar = JSON.parse(handle({ method: 'GET', path: '/v1/eclipses/solar', query: { startYear: '2024', stopYear: '2025' } }).body);
  if (solar.meta.timescale !== 'UT') failures.push(`eclipses timescale: ${solar.meta.timescale}, want UT`);
  if (solar.data.count !== 2) failures.push(`eclipses solar 2024 count: ${solar.data.count}, want 2`);
  const apr8 = solar.data.events[0];
  if (!apr8 || apr8.type !== 'Total' || Math.abs(apr8.jd - 2460409.263) > 0.01) {
    failures.push(`eclipses: 2024-04-08 Total not found (got ${apr8 && `${apr8.jd} ${apr8.type}`})`);
  }
  if (apr8 && !(apr8.jdTT > apr8.jd)) failures.push('eclipses: jdTT must exceed jd (positive deltaT in 2024)');
  const lunar = JSON.parse(handle({ method: 'GET', path: '/v1/eclipses/lunar', query: { startJd: '2460310.5', stopJd: '2460676.5' } }).body);
  if (lunar.data.count !== 2 || lunar.data.events[1].type !== 'Partial') {
    failures.push(`eclipses lunar 2024: count ${lunar.data.count}, [1] ${lunar.data.events[1] && lunar.data.events[1].type}`);
  }
  // Refusals: no window / both window forms → 400; oversized window → 422; unknown kind → 404.
  const cases = [
    ['/v1/eclipses/solar', 400],
    ['/v1/eclipses/solar?startYear=2000&stopYear=2001&startJd=1&stopJd=2', 400],
    ['/v1/eclipses/solar?startYear=2000&stopYear=1999', 400],
    ['/v1/eclipses/solar?startYear=0&stopYear=1000', 422],
    ['/v1/eclipses/annular?startYear=2024&stopYear=2025', 404],
  ];
  for (const [url, want] of cases) {
    const { path, query } = parseUrl(String(url));
    const r = handle({ method: 'GET', path, query });
    if (r.status !== want) failures.push(`eclipses refusal ${url}: status ${r.status}, want ${want}`);
    if (!/problem\+json/.test(r.headers['content-type'] ?? '')) failures.push(`eclipses refusal ${url}: not problem+json`);
  }
}

// ── /observer/rise-set (plan 66 D): the observer tier through the HTTP surface ──
{
  // Greenwich on the 2026 June solstice: the Sun rises 03:42:45 UT and sets 20:20:53 UT on the plan-66
  // build (the astropy referee within 3 s there, tools/verify/rise-set.js); held to a minute here — the
  // seconds are the verify gate's business, the semantics (state, order, both bodies, local mean time =
  // UT at λ = 0) are this gate's.
  const r = handle({ method: 'GET', path: '/v1/observer/rise-set', query: { lat: '51.4778', lon: '0', date: '2026-06-21' } });
  if (r.status !== 200) failures.push(`rise-set: status ${r.status} — ${r.body.slice(0, 160)}`);
  else {
    const doc = JSON.parse(r.body);
    if (doc.meta.timescale !== 'UT') failures.push(`rise-set timescale: ${doc.meta.timescale}, want UT`);
    const sun = doc.data.bodies.sun, moon = doc.data.bodies.moon;
    const day0 = doc.data.localMeanDayStartJdUT;
    const hoursOf = (/** @type {{jdUT: number}|null} */ x) => (x ? (x.jdUT - day0) * 24 : NaN);
    if (!sun || sun.state !== 'normal' || !sun.rise || !sun.set || !sun.transit) failures.push(`rise-set: Greenwich Sun not a normal day: ${JSON.stringify(sun).slice(0, 200)}`);
    else {
      if (Math.abs(hoursOf(sun.rise) - (3 + 42 / 60 + 45 / 3600)) > 1 / 60) failures.push(`rise-set: Greenwich sunrise ${sun.rise.ut}, want 03:42:45 ± 1 min`);
      if (Math.abs(hoursOf(sun.set) - (20 + 20 / 60 + 53 / 3600)) > 1 / 60) failures.push(`rise-set: Greenwich sunset ${sun.set.ut}, want 20:20:53 ± 1 min`);
      if (!(sun.rise.jdUT < sun.transit.jdUT && sun.transit.jdUT < sun.set.jdUT)) failures.push('rise-set: Greenwich Sun rise < transit < set violated');
      if (sun.rise.ut !== sun.rise.localMeanTime) failures.push(`rise-set: at λ = 0 local mean time must equal UT (${sun.rise.ut} vs ${sun.rise.localMeanTime})`);
      if (!(sun.transitAltitudeDeg > 61 && sun.transitAltitudeDeg < 63)) failures.push(`rise-set: Greenwich solstice noon altitude ${sun.transitAltitudeDeg}, want 61–63°`);
    }
    if (!moon || !['normal', 'no-rise', 'no-set'].includes(moon.state)) failures.push(`rise-set: Greenwich Moon state ${moon && moon.state}`);
    if (doc.data.localMeanOffsetHours !== 0) failures.push(`rise-set: λ = 0 offset ${doc.data.localMeanOffsetHours}`);
  }
  // body=sun alone; Tromsø's polar day; the local mean offset east
  const one = JSON.parse(handle({ method: 'GET', path: '/v1/observer/rise-set', query: { lat: '69.6492', lon: '18.9553', date: '2026-06-21', body: 'sun' } }).body);
  if (!one.data || one.data.bodies.moon !== undefined || !one.data.bodies.sun || one.data.bodies.sun.state !== 'always-up') failures.push(`rise-set: Tromsø body=sun: ${JSON.stringify(one.data && one.data.bodies).slice(0, 160)}`);
  if (one.data && Math.abs(one.data.localMeanOffsetHours - 18.9553 / 15) > 1e-12) failures.push(`rise-set: Tromsø local mean offset ${one.data.localMeanOffsetHours}`);
  // Refusals: no lat/lon or a bad one → 400; a bad date → 400; a bad body → 400; outside the era → 422.
  const cases = [
    ['/v1/observer/rise-set?date=2026-06-21', 400],
    ['/v1/observer/rise-set?lat=91&lon=0&date=2026-06-21', 400],
    ['/v1/observer/rise-set?lat=0&lon=0', 400],
    ['/v1/observer/rise-set?lat=0&lon=0&date=2026-13-01', 400],
    ['/v1/observer/rise-set?lat=0&lon=0&date=2026-06-21&body=mars', 400],
    ['/v1/observer/rise-set?lat=0&lon=0&date=-9000-01-01', 422],
  ];
  for (const [url, want] of cases) {
    const { path, query } = parseUrl(String(url));
    const rr = handle({ method: 'GET', path, query });
    if (rr.status !== want) failures.push(`rise-set refusal ${url}: status ${rr.status}, want ${want}`);
    if (!/problem\+json/.test(rr.headers['content-type'] ?? '')) failures.push(`rise-set refusal ${url}: not problem+json`);
  }
}

// ── Counterfactual POST: determinism, own hash, flow, refusals ──────────────
{
  // the injected constant is the obliquity anchor — earth.obliquityDeg(2000) returns the
  // context's IAU input by construction (the physics counterfactual gate)
  const body = JSON.stringify({ overrides: { 'earthOrbital.obliquityJ2000_deg': 23.5 }, year: 2000 });
  const a = handle({ method: 'POST', path: '/v1/counterfactual', body });
  const b = handle({ method: 'POST', path: '/v1/counterfactual', body });
  if (a.status !== 200) failures.push(`counterfactual: status ${a.status} — ${a.body.slice(0, 140)}`);
  else {
    if (a.body !== b.body) failures.push('counterfactual: nondeterministic');
    const doc = JSON.parse(a.body);
    for (const d of envelopeDefects(doc.meta)) failures.push(`counterfactual meta missing "${d}"`);
    const base = JSON.parse(handle({ method: 'GET', path: '/v1/versions' }).body).meta.constantsHash;
    if (doc.meta.constantsHash === base) failures.push('counterfactual: served the DEFAULT hash');
    if (Math.abs(doc.data.earth.obliquityDeg - 23.5) > 1e-6) failures.push(`counterfactual obliquity did not flow: ${doc.data.earth.obliquityDeg}`);
    if ('h' in doc.data.epoch) failures.push('counterfactual still serves the unit H');
    if (!/no-store/.test(a.headers['cache-control'] ?? '')) failures.push('counterfactual not no-store');
  }
  // Refusals: validation-target injection, unknown path, non-numeric value, bad JSON.
  const cases = [
    [JSON.stringify({ overrides: { 'laplaceLagrangeBounds': 1 } }), 422],
    [JSON.stringify({ overrides: { 'foundational.notAThing': 1 } }), 422],
    [JSON.stringify({ overrides: { 'earthOrbital.obliquityJ2000_deg': 'big' } }), 422],
    ['{nope', 400],
  ];
  for (const [cfBody, want] of cases) {
    const r = handle({ method: 'POST', path: '/v1/counterfactual', body: String(cfBody) });
    if (r.status !== want) failures.push(`counterfactual refusal (${String(cfBody).slice(0, 40)}): status ${r.status}, want ${want}`);
    if (!/problem\+json/.test(r.headers['content-type'] ?? '')) failures.push('counterfactual refusal not problem+json');
  }
}

// ── Cross-validation semantics ──────────────────────────────────────────────
{
  const res = JSON.parse(handle({ method: 'GET', path: '/v1/cross-validation/obliquity-berger1978', query: { year: '2000' } }).body);
  const row = res.data.years[0];
  if (Math.abs(row.model - row.published) > 0.05) failures.push(`obliquity model vs Berger @2000 diverges: ${row.delta}`);
  const unknown = handle({ method: 'GET', path: '/v1/cross-validation/nope', query: { year: '2000' } });
  if (unknown.status !== 404) failures.push('unknown curve not 404');
}

// ── Refusals: out-of-domain, range cap, unknown section/type/key ────────────
{
  /** @param {string} url @returns {{status: number, body: string, headers: Record<string, string>}} */
  const res = (url) => { const { path, query } = parseUrl(url); return handle({ method: 'GET', path, query }); };
  const outOfDomain = res('/v1/epoch?year=600000000');
  if (outOfDomain.status !== 422) failures.push(`out-of-domain status: ${outOfDomain.status}`);
  const oodDoc = JSON.parse(outOfDomain.body);
  if (!oodDoc.validRange || oodDoc.validRange.maxYear === undefined) failures.push('out-of-domain problem lacks machine-readable validRange');
  const tooMany = res('/v1/epoch?start=0&stop=1000000&step=1');
  if (tooMany.status !== 422 || !JSON.parse(tooMany.body).maxPoints) failures.push('range cap problem lacks maxPoints');
  if (res('/v1/epoch?year=2000&sections=nope').status !== 400) failures.push('unknown section not refused');
  if (res('/v1/values/notAKey').status !== 404) failures.push('unknown value key not 404');
  if (res('/v1/bodies/pluto').status !== 404) failures.push('unknown body not 404');
  // CSV negotiation
  const csv = res('/v1/epoch?start=2000&stop=2010&step=5&format=csv');
  if (!/text\/csv/.test(csv.headers['content-type'] ?? '') || !csv.body.startsWith('year,')) failures.push('csv format not served');
}

// ── OpenAPI conformance: handler routes ≡ contract paths, both directions ──
{
  const { readFileSync } = await import('node:fs');
  const { ROUTE_TEMPLATES } = await import('../src/app.js');
  const spec = JSON.parse(readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));
  const specPaths = Object.keys(spec.paths);
  for (const r of ROUTE_TEMPLATES) if (!specPaths.includes(r)) failures.push(`route ${r} missing from openapi.json`);
  for (const p of specPaths) if (!ROUTE_TEMPLATES.includes(p)) failures.push(`openapi path ${p} not implemented`);
  // The contract's version IS the package's version (plan 57: the two had parted, 0.2.0 against 0.3.0, unseen).
  const pkgVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  if (spec.info.version !== pkgVersion) failures.push(`openapi.json info.version ${spec.info.version} ≠ packages/api/package.json version ${pkgVersion}`);

  // ── Payload conformance: every served body ≡ its route's response schema, BOTH directions ──
  // The field documentation lives in components.schemas (one named data schema per route), so a field
  // the handler serves without its schema line fails here, and a schema line no sample serves fails too
  // (a stale description cannot survive). Every success response is walked against
  // allOf[Envelope, {data: XData}]: a served key the schema does not declare, a type outside the declared
  // union, a value outside an enum — each a failure naming its path.
  /** @param {any} s @returns {any} */
  const resolve = (s) => (s && s.$ref ? spec.components.schemas[String(s.$ref).split('/').pop() ?? ''] : s);
  /** @param {any} s @returns {string} */
  const nameOf = (s) => (s && s.$ref ? String(s.$ref).split('/').pop() ?? '' : '');
  /** @param {unknown} v @returns {string} */
  const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
  /** @type {Set<string>} */
  const served = new Set();
  /**
   * @param {any} schema @param {unknown} value @param {string} path @param {string} owner the declaring schema's name for inline objects
   * @param {Set<string>} seen @returns {string[]}
   */
  const walk = (schema, value, path, owner, seen) => {
    /** @type {string[]} */
    const defects = [];
    const s = resolve(schema);
    if (!s) { defects.push(`${path}: unresolved schema`); return defects; }
    const name = nameOf(schema) || owner;
    if (s.oneOf) {
      const branches = s.oneOf.map((/** @type {any} */ b) => walk(b, value, path, owner, seen));
      if (!branches.some((/** @type {string[]} */ d) => d.length === 0)) defects.push(`${path}: ${typeOf(value)} matches no oneOf branch`);
      return defects;
    }
    if (s.allOf) {
      // the branches together declare the object: one merged property map, named after the first referenced schema
      const merged = { type: 'object', properties: Object.assign({}, ...s.allOf.map((/** @type {any} */ b) => resolve(b)?.properties ?? {})) };
      const mergedName = s.allOf.map(nameOf).find((/** @type {string} */ n) => n) ?? owner;
      return walk(merged, value, path, mergedName, seen);
    }
    const t = typeOf(value);
    if (s.type !== undefined) {
      const types = /** @type {string[]} */ ([]).concat(s.type);
      if (!types.includes(t) && !(t === 'number' && types.includes('integer'))) { defects.push(`${path}: ${t} served where ${types.join('|')} is declared`); return defects; }
    }
    if (s.enum && !s.enum.includes(value)) defects.push(`${path}: ${JSON.stringify(value)} is not in the enum ${JSON.stringify(s.enum)}`);
    if (t === 'object' && s.properties) {
      for (const [k, v] of Object.entries(/** @type {Record<string, unknown>} */ (value))) {
        if (k in s.properties) { seen.add(`${name}.${k}`); defects.push(...walk(s.properties[k], v, `${path}.${k}`, `${name}.${k}`, seen)); }
        else if (s.additionalProperties) { if (typeof s.additionalProperties === 'object') defects.push(...walk(s.additionalProperties, v, `${path}.${k}`, name, seen)); }
        else defects.push(`${path}.${k}: served but not declared in ${name}`);
      }
    }
    if (t === 'array' && s.items) for (const [i, x] of /** @type {unknown[]} */ (value).entries()) defects.push(...walk(s.items, x, `${path}[${i}]`, name, seen));
    return defects;
  };
  /** every declared property, named as the walk names a served one @param {any} s @param {string} name @param {Set<string>} out */
  const declare = (s, name, out) => {
    if (!s || s.$ref) return;
    if (s.oneOf) { for (const b of s.oneOf) declare(b, name, out); return; }
    if (s.properties) for (const [k, p] of Object.entries(/** @type {Record<string, any>} */ (s.properties))) { out.add(`${name}.${k}`); declare(p, `${name}.${k}`, out); }
    if (s.items) declare(s.items, name, out);
  };
  /** @type {Set<string>} */
  const declared = new Set();
  for (const [name, s] of Object.entries(/** @type {Record<string, any>} */ (spec.components.schemas))) declare(s, name, declared);
  /** the route template a concrete path belongs to @param {string} p */
  const templateOf = (p) => ROUTE_TEMPLATES.find((tpl) => new RegExp(`^${tpl.replace(/\{[a-z]+\}/g, '[^/]+')}$`).test(p));
  /** @param {string} method @param {string} url @param {string} [body] */
  const conform = (method, url, body) => {
    const { path, query } = parseUrl(url);
    const r = handle({ method, path, query, body });
    if (r.status !== 200) { failures.push(`conformance ${method} ${url}: status ${r.status}`); return; }
    const tpl = templateOf(path);
    const op = tpl && spec.paths[tpl]?.[method.toLowerCase()];
    const schema = op?.responses?.['200']?.content?.['application/json']?.schema;
    if (!schema) { failures.push(`conformance ${method} ${url}: no 200 application/json schema in openapi.json for ${tpl}`); return; }
    for (const d of walk(schema, JSON.parse(r.body), 'body', '', served)) failures.push(`conformance ${method} ${url}: ${d}`);
  };
  // Fail-proofs: an undeclared served key and a declared unserved key must each be caught.
  {
    const epochSchema = spec.paths['/v1/epoch'].get.responses['200'].content['application/json'].schema;
    const real = JSON.parse(handle({ method: 'GET', path: '/v1/epoch', query: { year: '2000' } }).body);
    const planted = { ...real, data: { epochs: [{ ...real.data.epochs[0], h: 1 }] } };
    if (!walk(epochSchema, planted, 'body', '', new Set()).some((d) => /\.h: served but not declared/.test(d))) failures.push('FAIL-PROOF: the conformance walk accepted an undeclared served key');
    const typed = { ...real, data: { epochs: [{ ...real.data.epochs[0], year: 'two thousand' }] } };
    if (!walk(epochSchema, typed, 'body', '', new Set()).some((d) => /year: string served where number/.test(d))) failures.push('FAIL-PROOF: the conformance walk accepted a type outside the declared union');
    const extra = new Set(declared); extra.add('EpochRecord.h');
    if ([...extra].filter((k) => !served.has(k) && k === 'EpochRecord.h').length !== 1) failures.push('FAIL-PROOF: the reverse check cannot see a declared unserved key');
  }
  for (const url of SAMPLE_REQUESTS) conform('GET', url);
  for (const url of [
    '/v1/versions', `/v1/versions/${LIVE_VERSION}`, '/v1/epoch?year=-379998000', '/v1/cardinal-points?year=2000', '/v1/cardinal-structure?year=2000',
    '/v1/earth?year=-50000000', '/v1/moon?year=-379998000', '/v1/bodies/neptune',
    '/v1/eclipses/solar?startYear=2024&stopYear=2025&lat=32.78&lon=-96.80', '/v1/eclipses/lunar?startYear=2024&stopYear=2025&lat=-22.9&lon=-43.2',
    '/v1/observer/rise-set?lat=78.2&lon=15.6&date=2026-06-21&body=sun',
  ]) conform('GET', url);
  conform('POST', '/v1/counterfactual', JSON.stringify({ overrides: { 'earthOrbital.obliquityJ2000_deg': 23.5 }, year: 2000 }));
  // The Problem schema describes the error bodies the RFC 9457 block below exercises — not a payload a
  // success sample serves; everything else declared must be served by some sample above.
  for (const k of declared) if (!served.has(k) && !/^Problem\./.test(k)) failures.push(`openapi.json declares ${k} but no sample request serves it — a stale schema line`);

  // ── The epoch sections ≡ the EpochRecord's bracketed section tags, both directions ──
  // The handler's section list is read off its own 400 (an unknown section names the known ones); each
  // section's served keys (minus year and jd) must be exactly the fields the schema tags with it.
  {
    const bad = JSON.parse(handle({ method: 'GET', path: '/v1/epoch', query: { year: '2000', sections: 'nope' } }).body);
    /** @type {string[]} */
    const sectionsServed = bad.sections ?? [];
    if (sectionsServed.length === 0) failures.push('epoch: the unknown-section problem does not name the sections');
    /** @type {Map<string, Set<string>>} */
    const tagged = new Map();
    for (const [field, p] of Object.entries(/** @type {Record<string, any>} */ (spec.components.schemas.EpochRecord.properties))) {
      const tag = /^\[([A-Za-z]+)\]/.exec(p.description ?? '');
      if (!tag) { if (field !== 'year' && field !== 'jd') failures.push(`EpochRecord.${field} carries no [section] tag`); continue; }
      if (!tagged.has(tag[1])) tagged.set(tag[1], new Set());
      /** @type {Set<string>} */ (tagged.get(tag[1])).add(field);
    }
    for (const section of sectionsServed) {
      const keys = Object.keys(JSON.parse(handle({ method: 'GET', path: '/v1/epoch', query: { year: '2000', sections: section } }).body).data.epochs[0]).filter((k) => k !== 'year' && k !== 'jd');
      const want = tagged.get(section) ?? new Set();
      const missing = keys.filter((k) => !want.has(k)), stale = [...want].filter((k) => !keys.includes(k));
      if (missing.length || stale.length) failures.push(`epoch section ${section}: served ${JSON.stringify(missing)} without a tagged schema line; schema tags ${JSON.stringify(stale)} the handler does not serve`);
    }
    for (const section of tagged.keys()) if (!sectionsServed.includes(section)) failures.push(`EpochRecord tags a section the handler does not know: ${section}`);
  }

  // ── Path-parameter enums ≡ the handler's own lists (each 404 names the known values) ──
  {
    /** @param {string} tpl @param {string} param @returns {string[]} */
    const enumOf = (tpl, param) => (spec.paths[tpl].get.parameters.find((/** @type {any} */ p) => p.name === param)?.schema?.enum ?? []);
    /** @param {string} path @param {string} listKey @returns {string[]} */
    const listOf404 = (path, listKey) => JSON.parse(handle({ method: 'GET', path, query: {} }).body)[listKey] ?? [];
    /** @type {Array<[string, string[], string[]]>} */
    const pairs = [
      ['bodies/{body}', enumOf('/v1/bodies/{body}', 'body'), JSON.parse(handle({ method: 'GET', path: '/v1/bodies', query: {} }).body).data.bodies],
      ['derivations/{quantity}', enumOf('/v1/derivations/{quantity}', 'quantity'), listOf404('/v1/derivations/nope', 'quantities')],
      ['cross-validation/{curve}', enumOf('/v1/cross-validation/{curve}', 'curve'), listOf404('/v1/cross-validation/nope', 'curves')],
      ['eclipses/{kind}', enumOf('/v1/eclipses/{kind}', 'kind'), listOf404('/v1/eclipses/nope', 'kinds')],
    ];
    for (const [label, declaredList, servedList] of pairs) {
      if (JSON.stringify([...declaredList].sort()) !== JSON.stringify([...servedList].sort())) failures.push(`openapi.json ${label} enum ${JSON.stringify(declaredList)} ≠ the handler's ${JSON.stringify(servedList)}`);
    }
  }
}

// ── RFC 9457: errors are problem+json with typed members, correct statuses ──
{
  const missing = handle({ method: 'GET', path: '/v1/nope' });
  const badMethod = handle({ method: 'POST', path: '/v1/versions' });
  const unknownVersion = handle({ method: 'GET', path: '/v1/versions/v99.9' });
  /** @type {Array<[string, {status: number, headers: Record<string, string>, body: string}, number]>} */
  const errorCases = [['404', missing, 404], ['405', badMethod, 405], ['unknown version', unknownVersion, 404]];
  for (const [label, res, status] of errorCases) {
    if (res.status !== status) failures.push(`${label}: status ${res.status}`);
    if (!/application\/problem\+json/.test(res.headers['content-type'] ?? '')) failures.push(`${label}: not problem+json`);
    const doc = JSON.parse(res.body);
    for (const f of ['type', 'title', 'status', 'detail']) {
      if (doc[f] === undefined) failures.push(`${label}: problem missing "${f}"`);
    }
  }
}

// ── Observer tier (lunar visibility): annotation, identity, refusals ────────
{
  /** @param {string} pathAndQuery @returns {{status:number, body:any}} */
  const res = (pathAndQuery) => {
    const [p, qs] = pathAndQuery.split('?');
    const query = Object.fromEntries(new URLSearchParams(qs ?? ''));
    const r = handle({ method: 'GET', path: p, query });
    return { status: r.status, body: JSON.parse(r.body) };
  };
  const plain = res('/v1/eclipses/lunar?startYear=2024&stopYear=2025');
  const rio = res('/v1/eclipses/lunar?startYear=2024&stopYear=2025&lat=-22.9&lon=-43.2');
  const antipode = res('/v1/eclipses/lunar?startYear=2024&stopYear=2025&lat=22.9&lon=136.8');
  if (plain.body.data.events.some((/** @type {any} */ e) => e.visible !== undefined)) failures.push('observer fields present without observer');
  if (plain.body.data.visibleCount !== undefined) failures.push('visibleCount present without observer');
  if (rio.status !== 200 || rio.body.data.count === 0) failures.push('observer request failed or found no events');
  for (const [i, e] of rio.body.data.events.entries()) {
    if (typeof e.moonAltitudeDeg !== 'number' || typeof e.visible !== 'boolean') failures.push(`event ${i}: observer fields missing`);
    // Structural identity: the exact antipode sees the negated geometric
    // altitude — sin(alt) flips sign under (lat, lon) → (−lat, lon+180°).
    // Self-checking with no external truth; fails on any convention slip.
    const anti = antipode.body.data.events[i];
    if (Math.abs(e.moonAltitudeDeg + anti.moonAltitudeDeg) > 1e-9) failures.push(`event ${i}: antipodal altitude identity broken (${e.moonAltitudeDeg} vs ${anti.moonAltitudeDeg})`);
  }
  if (rio.body.data.visibleCount !== rio.body.data.events.filter((/** @type {any} */ e) => e.visible).length) failures.push('visibleCount disagrees with per-event flags');
  // Semantic anchor: both 2024 lunar eclipses (Mar 25 penumbral, Sep 18
  // partial) were in fact visible from Rio de Janeiro — altitudes 27°/69°.
  if (rio.body.data.visibleCount !== 2) failures.push(`semantic anchor: Rio 2024 visibleCount ${rio.body.data.visibleCount}, expected 2`);
  const only = res('/v1/eclipses/lunar?startYear=2024&stopYear=2025&lat=-22.9&lon=-43.2&visibleOnly=true');
  if (only.body.data.events.length !== only.body.data.visibleCount) failures.push('visibleOnly did not filter to visibleCount');
  if (only.body.data.events.some((/** @type {any} */ e) => !e.visible)) failures.push('visibleOnly returned an invisible event');
  // Refusals — each must be the documented problem, not a silent answer.
  /** @type {Array<[string, string, number, string]>} */
  const refusals = [
    ['solar observer window too large', '/v1/eclipses/solar?startYear=2000&stopYear=2025&lat=0&lon=0', 422, 'location-window-too-large'],
    ['lat without lon', '/v1/eclipses/lunar?startYear=2024&stopYear=2025&lat=10', 400, 'invalid-observer'],
    ['lat out of range', '/v1/eclipses/lunar?startYear=2024&stopYear=2025&lat=91&lon=0', 400, 'invalid-observer'],
    ['visibleOnly without observer', '/v1/eclipses/lunar?startYear=2024&stopYear=2025&visibleOnly=true', 400, 'invalid-observer'],
    ['observer at deep time', '/v1/eclipses/lunar?startYear=-20000&stopYear=-19900&lat=0&lon=0', 422, 'observer-outside-era'],
  ];
  for (const [label, pq, status, type] of refusals) {
    const r = res(pq);
    if (r.status !== status) failures.push(`observer refusal "${label}": status ${r.status}, expected ${status}`);
    else if (!String(r.body.type).endsWith(type)) failures.push(`observer refusal "${label}": problem type ${r.body.type}`);
  }
  // Determinism on the new parameter path.
  const a = handle({ method: 'GET', path: '/v1/eclipses/lunar', query: { startYear: '2024', stopYear: '2025', lat: '-22.9', lon: '-43.2' } });
  const b = handle({ method: 'GET', path: '/v1/eclipses/lunar', query: { startYear: '2024', stopYear: '2025', lat: '-22.9', lon: '-43.2' } });
  for (const d of determinismDefects(a, b)) failures.push(`observer determinism: ${d}`);

  // ── Solar location tier (20.3g) ───────────────────────────────────────────
  // Semantic anchors against the historical record: totality durations and
  // magnitudes at documented sites, and the Madrid/Zaragoza 2026 knife-edge
  // (the umbral band passes just NORTH of Madrid — a widely documented miss).
  {
    /** @param {string} pq @returns {any[]} */
    const solarEvents = (pq) => res(pq).body.data.events;
    const dallas = solarEvents('/v1/eclipses/solar?startYear=2024&stopYear=2025&lat=32.78&lon=-96.80')
      .filter((/** @type {any} */ e) => e.local.kind === 'total');
    if (dallas.length !== 1) failures.push(`solar location: Dallas 2024 total count ${dallas.length}, expected 1`);
    else {
      const d = dallas[0].local;
      // Observed: totality 3m52s (232 s), mag 1.018, max 18:42:41 UT.
      if (!(d.magnitude > 1.0 && d.magnitude < 1.05)) failures.push(`Dallas 2024 magnitude ${d.magnitude}`);
      if (!(d.centralDurationSeconds > 200 && d.centralDurationSeconds < 260)) failures.push(`Dallas 2024 central duration ${d.centralDurationSeconds}`);
      if (Math.abs(d.maxJd - 2460409.2796) > 0.005) failures.push(`Dallas 2024 maxJd ${d.maxJd} (expected ~18:43 UT)`);
      if (!(d.contacts.c1 < d.contacts.c2 && d.contacts.c2 < d.maxJd
        && d.maxJd < d.contacts.c3 && d.contacts.c3 < d.contacts.c4)) failures.push('Dallas 2024 contact ordering broken');
    }
    const carbondale = solarEvents('/v1/eclipses/solar?startYear=2017&stopYear=2018&lat=37.73&lon=-89.22')
      .filter((/** @type {any} */ e) => e.local.kind === 'total');
    // Observed: 2m38s (158 s) of totality at Carbondale.
    if (carbondale.length !== 1 || !(carbondale[0].local.centralDurationSeconds > 130 && carbondale[0].local.centralDurationSeconds < 180)) {
      failures.push(`Carbondale 2017 totality: ${JSON.stringify(carbondale.map((/** @type {any} */ e) => e.local.centralDurationSeconds))}`);
    }
    const madrid = solarEvents('/v1/eclipses/solar?startYear=2026&stopYear=2027&lat=40.42&lon=-3.70')
      .filter((/** @type {any} */ e) => e.local.kind !== 'none');
    const zaragoza = solarEvents('/v1/eclipses/solar?startYear=2026&stopYear=2027&lat=41.65&lon=-0.88')
      .filter((/** @type {any} */ e) => e.local.kind !== 'none');
    if (!madrid.some((/** @type {any} */ e) => e.local.kind === 'partial' && e.local.magnitude > 0.9)) failures.push('Madrid 2026: expected a deep partial (the band passes just north)');
    if (madrid.some((/** @type {any} */ e) => e.local.kind === 'total')) failures.push('Madrid 2026: reported total — the documented miss became a hit');
    if (!zaragoza.some((/** @type {any} */ e) => e.local.kind === 'total')) failures.push('Zaragoza 2026: expected totality');
    // Determinism on the solar observer path.
    const s1 = handle({ method: 'GET', path: '/v1/eclipses/solar', query: { startYear: '2024', stopYear: '2025', lat: '32.78', lon: '-96.80' } });
    const s2 = handle({ method: 'GET', path: '/v1/eclipses/solar', query: { startYear: '2024', stopYear: '2025', lat: '32.78', lon: '-96.80' } });
    for (const d of determinismDefects(s1, s2)) failures.push(`solar observer determinism: ${d}`);
  }

  // ── 20.3g ACCEPTANCE: the umbra ground track vs the NASA path-table
  // centerlines (public/input/solar-eclipse-centerlines-nasa.json, the same
  // cross-checked reference the scene-side gate uses). The acceptance metric
  // is the VECTOR SHADOW-PLANE separation (the true axis distance — the
  // round-3 convention): ground-km amplify by 1/sin(sun-alt) and at the 2026
  // Iberia low-sun points a purely along-sun residual reads 6–9× larger on
  // the ground than the axis error it represents (measured when the 20.3h
  // sun completion landed: shadow-plane mean 6.0″ → 3.6″ / max 5.4″ while
  // the 2026 GROUND numbers ROSE — the projection artifact, not a
  // regression). Recorded class after the Stage-D2 derived tables, the
  // exact axis∩ellipsoid ground mapping, and the A2 planetary Moon tail:
  // mean 2.9″ / max 6.2″ across the 14-event / 42-point set — incl. the
  // 2021 Antarctica extreme-geometry stressor (tracked by owner decision
  // at 5.2″; highest latitude + lowest sun in the sample, the class where
  // the sphere bug hid). The A2 landing trades the correlated 13-event
  // subsample −0.5″ for fleet-wide JPL gains — the owner-accepted tension
  // recorded in moon/series-extension.cjs.
  // PLAN 06 R3 ITEM 1 (measured): the recorded 1.3–2″ class of the modern
  // events was the fitted moonMeeusLpCorrection (+32.75″) compensating the
  // besselian's mean Sun — its aberration κ, the long inequality the Sun
  // lacked before I2, AND the model's trend ΔT against the observed one
  // (9.5 s below IERS at 2000, 2.9 s at 2024; × the Moon's 0.55″/s). With
  // the tier on apparent places and the anchor retired, the PHYSICAL floor
  // on NASA's UT instants is that ΔT convention plus the series' syzygy
  // scatter: mean 6.5″ / max 11.1″ (2001 Jun 21) across the 42 points
  // (2024: 4.4″, 2026: 3.2″, 2023: 1.6″). The gate is restated at 12″ —
  // above that floor, still far below the convention-offset class (~35″)
  // it exists to catch; never re-tighten it by fitting the Moon or ΔT to
  // eclipses. The coarse 60 km ground bound stays as a wild-miss backstop
  // at any sun altitude.
  {
    const { readFileSync } = await import('node:fs');
    const { DEFAULT_CONSTANTS } = await import('@essrt/physics');
    const CL = JSON.parse(readFileSync(new URL('../../../public/input/solar-eclipse-centerlines-nasa.json', import.meta.url), 'utf8'));
    const R_E_KM = DEFAULT_CONSTANTS.bodyDiametersKm.earth / 2;
    const D2R = Math.PI / 180;
    /** @type {(la1:number, lo1:number, la2:number, lo2:number) => number} */
    const gcKm = (la1, lo1, la2, lo2) => {
      const f1 = la1 * D2R, f2 = la2 * D2R, df = (la2 - la1) * D2R, dl = (lo2 - lo1) * D2R;
      const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
      return 2 * R_E_KM * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    };
    // earth-fixed chart unit vector (any consistent chart — pure geometry)
    /** @type {(latDeg:number, lonDeg:number) => [number,number,number]} */
    const efUnit = (latDeg, lonDeg) => {
      const la = latDeg * D2R, lo = lonDeg * D2R;
      return [-Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
    };
    // sub-solar point from the tier's own sun (metric normalization only)
    /** @type {(jdUT:number) => {ssLat:number, ssLon:number}} */
    const subSolar = (jdUT) => {
      const jb = jdUT + apiModel.eclipse.ttBridgeSeconds / 86400;   // the joint fit's anchor (plan 14: FIT.DT_ANCHOR)
      const year = apiModel.time.yearFromJD(jb);
      const eps = apiModel.earth.sceneObliquityDeg(year) * D2R;   // the ONE tilt the tier's ground mapping reads (≡ the hybrid here)
      const lam = apiModel.eclipse.sunLonDegAtJD(jb) * D2R;
      // the ONE GMST (doc 111 §1.51) — this check carried its own copy of the retired IAU 1982 polynomial
      const gmst = apiModel.eclipse.gmstDegAtJD(jdUT);
      const ra = Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) / D2R;
      return { ssLat: Math.asin(Math.sin(lam) * Math.sin(eps)) / D2R, ssLon: ((ra - gmst + 540) % 360) - 180 };
    };
    for (const ev of CL.events) {
      for (const p of ev.points) {
        const u = apiModel.eclipse.umbraGroundAtJD(p.jd);
        if (!u) { failures.push(`centerline acceptance: umbra off Earth at ${ev.label} ${p.utc}`); continue; }
        const groundKm = gcKm(p.latDeg, p.lonDeg, u.latDeg, u.lonDeg);
        const ss = subSolar(p.jd);
        const a = efUnit(p.latDeg, p.lonDeg), b = efUnit(u.latDeg, u.lonDeg), s = efUnit(ss.ssLat, ss.ssLon);
        const gv = [(b[0] - a[0]) * R_E_KM, (b[1] - a[1]) * R_E_KM, (b[2] - a[2]) * R_E_KM];
        const dot = gv[0] * s[0] + gv[1] * s[1] + gv[2] * s[2];
        const shadowArcsec = Math.hypot(gv[0] - dot * s[0], gv[1] - dot * s[1], gv[2] - dot * s[2]) / 1.86;
        if (shadowArcsec > 12) failures.push(`centerline acceptance: ${ev.label} ${p.utc} shadow-plane ${shadowArcsec.toFixed(1)}″ > 12″`);
        if (groundKm > 60) failures.push(`centerline acceptance: ${ev.label} ${p.utc} ground gap ${groundKm.toFixed(1)} km > 60 km`);
      }
    }
  }
}

if (failures.length) {
  console.error(`api gates — ${failures.length} FAILURE(S):`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}
console.log('api gates — determinism (fail-proven) + provenance envelope (fail-proven per field) + immutability caching + OpenAPI conformance (routes ≡ paths, payloads ≡ schemas both directions (fail-proven), epoch sections ≡ schema tags, path enums ≡ the handler) + RFC 9457 errors + observer tier (antipodal identity + refusals): PASS');
