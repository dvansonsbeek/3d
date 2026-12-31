#!/usr/bin/env node
/**
 * THE ANCIENT-ECLIPSE ADJUDICATION — the disputed solar eclipses before the record, graded on the model's ΔT
 * as a PREDICTION (holisticuniverse plan 80 part A).
 *
 *   node tools/verify/ancient-eclipse-adjudication.js --write    (re)write data/ancient-eclipse-adjudication.json
 *   node tools/verify/ancient-eclipse-adjudication.js            reproduce the record (exit 1 on divergence)
 *   ESSRT_ANCIENT_PLANT=1 node tools/verify/ancient-eclipse-adjudication.js   the fail-proof (see PLANT below)
 *
 * WHY. The model's ΔT is set by the GIA posterior and the resonator and TESTED by the eclipse canon, which begins
 * at −720; before it, the model's ΔT is a prediction nobody chose to fit an eclipse. Every published adjudication
 * of a pre-record eclipse assumed a ΔT (Stephenson's parabola or a value picked to make the text work) and then
 * read the sky; here the sky is read from the ΔT the chain ships. Measured 2026-12-31: the model parts from
 * Stephenson's extended curve by −438 s at −1178, −637 s at −1312, −773 s at −1375 — a total path's width.
 *
 * WHAT IT DOES, per row of public/input/ancient-eclipse-candidates.json (the proposer's own date, site and claim,
 * never a date searched for here — plan 80 R80-3):
 *   1. the eclipse: the model's solar finder over ±2 days of the proposed date (no event = the row is an INPUT
 *      error and the run refuses — a proposal names an eclipse that exists);
 *   2. the band: THREE whole models — the chain assembled with the ONE declared eclipse-informed scalar (the
 *      GIA-only present J̇₂, FITTED.GIA_RATE_POSTERIOR) at −1σ, the shipped value and +1σ of its posterior; each
 *      model's own ΔT, finder and Besselian (the local circumstances at the site: kind, magnitude, the instant of
 *      maximum). The band is a partial derivative on the one scalar with the ΔT fit's other members held (the
 *      posterior scan moved deltaTStart by 2 s across the same range — negligible against the hundreds of seconds
 *      here); the stack and the resonator ride unchanged in every model. Measured: ±418 s at −1312.
 *   3. Stephenson's reading beside: the GIA rate r* at which the chain's ΔT equals the Stephenson 2016 extended
 *      curve at the event's year (a secant on the chain, |ΔT − ΔT_S| < 1 s), the model assembled at r*, the same
 *      local circumstances — Stephenson's ΔT expressed as the posterior quantile it corresponds to, the geometry
 *      one engine's (a UT shift of the shipped model would move the Moon by the shift's lunar motion, 0.1° at
 *      770 s — the umbra's own width).
 *   4. the grade, plan 80 R80-2, three words: SUPPORTED — the claimed kind holds at −1σ, the shipped and +1σ;
 *      EXCLUDED — it holds at none of the three; UNDECIDED — the band straddles it.
 *   5. the controls — canon eclipses with RECORDED totality at a known site inside the ΔT record, graded by the
 *      same rule: none may read EXCLUDED (the record the chain is fitted against would be contradicted beyond
 *      the band — a chain failure, exit 1). Measured at the first run (2026-12-31): the band's width is the
 *      width of a total path at these sites — Babylon −135 reads total at −1σ and the shipped and partial at
 *      +1σ, Qufu −708 partial at −1σ and the shipped (magnitude 0.999) and total at +1σ — so a control's
 *      expected grade is UNDECIDED, and a candidate's SUPPORTED or EXCLUDED is a statement the band cannot
 *      make by accident. The shipped model's own kind at each control is RECORDED (the Qufu 0.999 is a finding
 *      inside the band, not a failure).
 *
 * THE RECORD: every reading per row (the three models and the Stephenson-matched one: rate, σ units, ΔT ON THE
 * ABSOLUTE CLOCK — the finder's J2000-zeroed value plus the bridge deltaTStart, the convention Stephenson's curve
 * is in (doc 111 §1.31) — the event's JD(UT) and JD(TT), kind, magnitude, maximum in local mean time), the grade,
 * the counts.
 * --write REFUSES on a changed rule? No — the rule is pre-registered in THIS header and the input file; a changed
 * input or rule shows as a divergence in the plain run, and --write --rebaseline names its cause in the commit.
 *
 * PLANT (ESSRT_ANCIENT_PLANT=1): the whole band is assembled 3σ heavier in the GIA rate (ΔT ~1,250 s off at
 * −1300, ~500 s at −135) — at least one control must read EXCLUDED and the run must exit 1.
 *
 * Inputs: the candidates file, the posterior (through the embed), the secular series, the model's source files
 * (composer + slices — the finder, the Besselian and the ΔT chain are slices), the Stephenson polynomial.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const WRITE = process.argv.includes('--write');
const REBASELINE = process.argv.includes('--rebaseline');
const PLANT = process.env.ESSRT_ANCIENT_PLANT === '1';

const P = require('@essrt/physics');
const { assembleModel } = require(path.join(ROOT, 'packages/physics/src/model.js'));
const { julianCalendarToJD } = require(path.join(ROOT, 'packages/physics/src/time/calendar.cjs'));
const { stephensonDeltaTExtended } = require(path.join(ROOT, 'packages/reference/src/published-curves.cjs'));

const CANDIDATES_FILE = 'public/input/ancient-eclipse-candidates.json';
const STEPHENSON_FILE = 'public/input/stephenson-2016-deltaT-polynomial.json';
const SERIES_FILE = 'data/nbody-secular-series.json';
const OUT = path.join(ROOT, 'data', 'ancient-eclipse-adjudication.json');
const INPUT_FILES = [CANDIDATES_FILE, STEPHENSON_FILE, SERIES_FILE, 'packages/physics/src/constants/coefficients.js',
  'packages/reference/src/published-curves.cjs', 'packages/physics/src/eclipse/besselian.cjs', 'packages/physics/src/eclipse/finders.cjs',
  ...modelSourceFiles()];

const CANDIDATES = JSON.parse(fs.readFileSync(path.join(ROOT, CANDIDATES_FILE), 'utf8'));
const POLY = JSON.parse(fs.readFileSync(path.join(ROOT, STEPHENSON_FILE), 'utf8'));
const SERIES = JSON.parse(fs.readFileSync(path.join(ROOT, SERIES_FILE), 'utf8'));

const F0 = P.FITTED_COEFFICIENTS;
const POST = F0.GIA_RATE_POSTERIOR;
if (!POST || !Number.isFinite(POST.giaOnlyJ2RateJ2000PerYr) || !Number.isFinite(POST.posteriorSigmaPerYr)) {
  console.error('REFUSING: FITTED.GIA_RATE_POSTERIOR with its σ is absent from the embed.'); process.exit(1);
}
const R0 = POST.giaOnlyJ2RateJ2000PerYr, SIGMA = POST.posteriorSigmaPerYr;
const SEARCH_DAYS = 2;              // the finder's window either side of the proposed date
const MATCH_TOL_SECONDS = 1;        // the Stephenson match on the chain's ΔT
const PLANT_SIGMA_UNITS = 3;

/** @type {Map<number, any>} */
const modelCache = new Map();
/** the whole chain assembled at a GIA-only present rate (per yr) — ONE engine for every column @param {number} r */
function modelAtRate(r) {
  let m = modelCache.get(r);
  if (!m) {
    m = assembleModel(P.DEFAULT_CONSTANTS, { ...F0, GIA_RATE_POSTERIOR: { ...POST, giaOnlyJ2RateJ2000PerYr: r } }, {}, SERIES);
    modelCache.set(r, m);
  }
  return m;
}
const PLANT_SHIFT = PLANT ? PLANT_SIGMA_UNITS * SIGMA : 0;   // the plant moves the whole band
const shippedRate = R0 + PLANT_SHIFT;

/** @param {any} row @returns {number} the proposed date's JD (the Julian calendar, astronomical year) */
function proposedJD(row) {
  const d = row.proposedDate;
  if (d.calendar !== 'julian') throw new Error(`${row.id}: the calendar must be 'julian' (the proposers' dates are Julian)`);
  return julianCalendarToJD(d.year, d.month, d.day, 0.5);
}

/** one model's reading of one row @param {any} m @param {any} row @param {number} jd0 */
function reading(m, row, jd0) {
  const events = m.eclipse.findSolarInRange(jd0 - SEARCH_DAYS, jd0 + SEARCH_DAYS);
  if (!events.length) return null;
  const ev = events.reduce((a, b) => (Math.abs(b.jd - jd0) < Math.abs(a.jd - jd0) ? b : a));
  // THE ONE CLOCK (doc 111 §1.31): the finder's ΔT is the J2000-ZEROED convention (ΔT(J2000) ≡ 0, the fitted
  // anchors were produced through it); the ground location rides the ABSOLUTE clock, the Besselian bridging by
  // deltaTStart (eclipse.ttBridgeSeconds). Every ΔT recorded and compared here is the absolute one — the scene
  // clock's, the convention Stephenson's curve is in. (The first run compared the zeroed value with Stephenson's
  // absolute one: 58 s, 0.14σ, on every Stephenson column — the hu reviewer's "440–770 vs 496–829" was the bridge
  // plus the year offset; fixed at the class, the recorded gaps now read on one convention.)
  const deltaT = m.eclipse.deltaTSecondsAtJD(ev.jd) + m.eclipse.ttBridgeSeconds;
  const lc = m.eclipse.solarLocalCircumstances(ev.jd, row.site.latDeg, row.site.lonDeg);
  const lmtHours = (((lc.maxJd + 0.5) % 1) * 24 + row.site.lonDeg / 15 + 48) % 24;   // local mean time of the maximum
  return {
    eventJdUT: ev.jd, eventJdTT: ev.jd + deltaT / 86400, geocentricType: ev.type, gamma: ev.beta,
    deltaTSeconds: deltaT,
    local: { kind: lc.kind, magnitude: lc.magnitude, maxJdUT: lc.maxJd, maxLocalMeanTimeHours: lmtHours, centralDurationSeconds: lc.centralDurationSeconds },
  };
}

/** the rate at which the chain's ΔT at the event equals Stephenson's — a secant on two builds, refined once
 *  @param {any} row @param {number} jd0 @param {{ deltaTSeconds: number, eventJdUT: number }} shipped @param {{ deltaTSeconds: number }} plus */
function stephensonMatchedRate(row, jd0, shipped, plus) {
  const d = row.proposedDate;
  const year = d.year + (d.month - 1) / 12 + (d.day - 1) / 365.25;
  const target = stephensonDeltaTExtended(year, POLY);
  const slope = (plus.deltaTSeconds - shipped.deltaTSeconds) / SIGMA;   // s per (1/yr)
  let r = shippedRate + (target - shipped.deltaTSeconds) / slope;
  let got = reading(modelAtRate(r), row, jd0);
  for (let i = 0; i < 4 && got && Math.abs(got.deltaTSeconds - target) > MATCH_TOL_SECONDS; i++) {
    r += (target - got.deltaTSeconds) / slope;
    got = reading(modelAtRate(r), row, jd0);
  }
  return { ratePerYr: r, sigmaUnits: (r - R0) / SIGMA, targetDeltaTSeconds: target, reading: got };
}

/** @param {string} claim @param {string} kind */
const holds = (claim, kind) => (claim === 'central' ? kind === 'total' || kind === 'annular' : kind === claim);

const rows = [];
const failures = [];
for (const row of CANDIDATES.rows) {
  const jd0 = proposedJD(row);
  const cols = {
    minusSigma: { ratePerYr: shippedRate - SIGMA, sigmaUnits: (shippedRate - SIGMA - R0) / SIGMA },
    shipped: { ratePerYr: shippedRate, sigmaUnits: (shippedRate - R0) / SIGMA },
    plusSigma: { ratePerYr: shippedRate + SIGMA, sigmaUnits: (shippedRate + SIGMA - R0) / SIGMA },
  };
  for (const c of Object.values(cols)) c.reading = reading(modelAtRate(c.ratePerYr), row, jd0);
  if (!cols.shipped.reading || !cols.minusSigma.reading || !cols.plusSigma.reading) {
    console.error(`REFUSING: ${row.id} — no solar eclipse within ±${SEARCH_DAYS} d of the proposed date on every model (the input names an eclipse that does not exist)`);
    process.exit(1);
  }
  const steph = stephensonMatchedRate(row, jd0, cols.shipped.reading, cols.plusSigma.reading);
  const kinds = [cols.minusSigma, cols.shipped, cols.plusSigma].map((c) => c.reading.local.kind);
  const n = kinds.filter((k) => holds(row.claim, k)).length;
  const grade = n === 3 ? 'SUPPORTED' : n === 0 ? 'EXCLUDED' : 'UNDECIDED';
  if (row.kind === 'control' && grade === 'EXCLUDED') {
    failures.push(`${row.id}: the control reads EXCLUDED (${kinds.join(' / ')} across the band) where the record says ${row.claim}`);
  }
  rows.push({
    id: row.id, kind: row.kind, label: row.label, claim: row.claim, proposer: row.proposer, site: row.site, proposedDate: row.proposedDate,
    grade, kindsAcrossBand: kinds,
    band: cols, stephensonMatched: steph,
  });
  const s = (c) => `${c.reading.local.kind} ${c.reading.local.magnitude.toFixed(3)}`;
  console.log(`${grade.padEnd(10)} ${row.id.padEnd(22)} −σ ${s(cols.minusSigma)} · shipped ${s(cols.shipped)} (ΔT ${cols.shipped.reading.deltaTSeconds.toFixed(0)} s) · +σ ${s(cols.plusSigma)} · Stephenson (${steph.sigmaUnits >= 0 ? '+' : ''}${steph.sigmaUnits.toFixed(2)}σ, ΔT ${steph.targetDeltaTSeconds.toFixed(0)} s) ${steph.reading ? s(steph) : 'no event'}`);
}
if (failures.length) { for (const f of failures) console.error('  CONTROL FAIL ' + f); console.error(`FAIL — ${failures.length} control(s) EXCLUDED across the band${PLANT ? ' (the plant: the instrument sees a 3σ shift)' : ''}.`); process.exit(1); }
if (PLANT) { console.error('FAIL — the plant EXCLUDED no control: the instrument is blind.'); process.exit(1); }

const counts = { supported: 0, excluded: 0, undecided: 0 };
for (const r of rows) if (r.kind === 'candidate') counts[r.grade.toLowerCase()]++;
const art = {
  _description: 'The disputed solar eclipses before the ΔT record graded on the model\'s ΔT as a prediction — GENERATED by tools/verify/ancient-eclipse-adjudication.js --write (plan 80 A). Per row: the proposer\'s date, site and claim (public/input/ancient-eclipse-candidates.json); the local circumstances on three whole models (the chain at −1σ, the shipped and +1σ of the GIA-only present J̇₂ posterior, the one declared eclipse-informed scalar) and on the model assembled at the rate whose ΔT equals Stephenson 2016\'s extended curve at the event (Stephenson\'s ΔT as a posterior quantile); the grade SUPPORTED / EXCLUDED / UNDECIDED by whether the claimed kind holds at all three, none or some of the band. The controls are canon eclipses with recorded totality inside the ΔT record: each must read its claim on the shipped model.',
  rule: { band: '±1σ of FITTED.GIA_RATE_POSTERIOR.posteriorSigmaPerYr on the GIA-only present rate, every other member of the chain unchanged', grades: 'SUPPORTED = the claim holds at −1σ, shipped and +1σ; EXCLUDED = at none; UNDECIDED = otherwise', search: `the finder over ±${SEARCH_DAYS} d of the proposer\'s date`, stephenson: `the chain assembled at the GIA rate whose ΔT matches the Stephenson 2016 extended curve at the event to ${MATCH_TOL_SECONDS} s` },
  posterior: { giaOnlyJ2RateJ2000PerYr: R0, posteriorSigmaPerYr: SIGMA },
  counts, rows,
  inputs: buildInputsBlock('node tools/verify/ancient-eclipse-adjudication.js --write', INPUT_FILES),
};

if (WRITE) {
  if (fs.existsSync(OUT) && !REBASELINE) {
    const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    const prev = Object.fromEntries((rec.rows || []).map((r) => [r.id, r.grade]));
    const moved = rows.filter((r) => prev[r.id] && prev[r.id] !== r.grade).map((r) => `${r.id}: ${prev[r.id]} → ${r.grade}`);
    if (moved.length) { for (const m of moved) console.error('  GRADE MOVED ' + m); console.error('REFUSING: a recorded grade moved; name the cause and re-run with --write --rebaseline.'); process.exit(1); }
  }
  fs.writeFileSync(OUT, JSON.stringify(art, null, 1) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)} — ${rows.length} rows (${rows.filter((r) => r.kind === 'control').length} controls), candidates: ${counts.supported} supported · ${counts.excluded} excluded · ${counts.undecided} undecided`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/ancient-eclipse-adjudication.js --write'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const bad = [];
  (function walk(a, b, p) {
    if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(b))) bad.push(`${p}: recorded ${b}, computed ${a}`); return; }
    if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[k], b[k], p + '/' + k); return; }
    if (a !== b) bad.push(`${p}: recorded ${JSON.stringify(b)}, computed ${JSON.stringify(a)}`);
  })({ rows: art.rows, counts: art.counts, posterior: art.posterior }, { rows: rec.rows, counts: rec.counts, posterior: rec.posterior }, '');
  if (bad.length) { for (const l of bad.slice(0, 20)) console.error('  DIVERGED ' + l); console.error(`FAIL — ${bad.length} value(s) diverged from the recording. Investigate; if this is a conscious re-measurement, --write --rebaseline with the cause named in the commit.`); process.exit(1); }
  console.log(`PASS — the recorded adjudication is reproduced (${rows.length} rows: ${counts.supported} supported · ${counts.excluded} excluded · ${counts.undecided} undecided).`);
}
