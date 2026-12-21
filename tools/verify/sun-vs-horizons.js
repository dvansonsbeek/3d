#!/usr/bin/env node
/**
 * SUN AND CARDINAL INSTANTS vs JPL HORIZONS — the observation-class reference
 * over ±3000 years (replaces Meeus ch. 27 as the era reference).
 *
 *   node tools/verify/sun-vs-horizons.js            reproduce + compare against the recorded artifact
 *   node tools/verify/sun-vs-horizons.js --write    (re)write data/sun-vs-horizons-summary.json
 *
 * REFERENCE. data/jpl-sun-ecliptic-longitude-tt.json: Horizons' APPARENT
 * geocentric ecliptic longitude of the Sun (aberration, nutation, light-time
 * included; QUANTITIES=31) on a 10-day grid, −3000..+3000, TIME SCALE TT
 * (TIME_TYPE=TT on every request — fetched by
 * tools/explore/fetch-jpl-sun-longitude-tt.mjs). Because the reference is TT,
 * the model is evaluated on its OWN TT clock: for each reference instant the
 * UT model-JD whose model-TT equals it is found (fixed point on the model's
 * ΔT) and the model's apparent Sun read there — no ΔT enters the comparison.
 *
 * TWO COMPARISONS.
 *   1. THE SUN — model apparent longitude (eclipse.sunApparentLonDegAtJD:
 *      the completed certified Sun − the derived aberration constant + the
 *      leading nutation terms on the model's own arguments) minus Horizons,
 *      arcsec, per century (mean, sd, n) and pooled; the modern registry
 *      window 1970–2049 is reported on THIS (TT) definition beside the
 *      registry instrument's (UT cache + bridge) figure — two definitions,
 *      both recorded, never mixed.
 *   2. THE CARDINAL INSTANTS — Horizons' own equinox/solstice instants
 *      (the crossings of its apparent longitude through 0/90/180/270,
 *      Newton-refined on the local cubic through the four bracketing grid
 *      points with the 6.44″ barycentre wobble taken out of the longitude
 *      first — a cubic across thirty days follows that wobble in step with
 *      the Moon's phase and put a 0.5-min line at 2.715 yr in every series,
 *      doc 111 §1.41 a; ONE home tools/lib/horizons-crossing.js, the sweep
 *      reads the same) minus the model's (cardinal.jd, UT → TT on the
 *      model's ΔT), minutes, per century.
 *
 * Reproduction check: plain run recomputes and compares (1e-6″ / 1e-6 min).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');
const { ROOT, buildInputsBlock, modelSourceFiles } = require('../lib/artifact-inputs');

const OUT = path.join(ROOT, 'data', 'sun-vs-horizons-summary.json');
const CACHE = path.join(ROOT, 'data', 'jpl-sun-ecliptic-longitude-tt.json');
const WRITE = process.argv.includes('--write');
const INPUT_FILES = [
  'data/jpl-sun-ecliptic-longitude-tt.json',
  'data/nbody-secular-series.json',
  'tools/explore/fetch-jpl-sun-longitude-tt.mjs',
  ...modelSourceFiles(),   // the model assembly: the composer plus its slices (plan 15)
  // The Sun's mean longitude of date integrates the one-family tropical year
  // on the movement's own frame of date — the sampler is an input (2026-09:
  // the general-precession booking and the C1 perihelion rate live there).
  'packages/physics/src/earth/deep-orbital-history.cjs',
  'packages/physics/src/earth/sidereal-year-channel.cjs',
  'packages/physics/src/earth/sidereal-channel-artifact.cjs',
  'packages/physics/src/eclipse/finders.cjs',
  'packages/physics/src/eclipse/sun-planetary-completion.cjs',
  'packages/physics/src/earth/year-lengths.cjs',
  // The apparent Sun also rides the Moon (the geocentric Sun carries the
  // Earth–Moon barycentric wobble; nutation from the lunar arguments) and the
  // ΔT stack (UT ↔ TT). Missing here, the deep-eccentricity slope anchor
  // (e338d1bd) moved 266 values at the sixth decimal without this gate seeing
  // it — found regenerating on the untouched code.
  'packages/physics/src/moon/deep-ecc-channel.cjs',
  'packages/physics/src/moon/deep-modes-artifact.cjs',
  'packages/physics/src/moon/arguments.cjs',
  // the barycentre term reads the FULL lunar series of date (λ_M, β_M, r_M — plan 32's exact lunar equation)
  'packages/physics/src/moon/series.cjs',
  'packages/physics/src/moon/series-extension.cjs',
  'packages/physics/src/moon/plane-of-date.cjs',
  'packages/physics/src/deltat/deep-time.cjs',
  'packages/physics/src/earth/laplace-plane.cjs',
  'packages/physics/src/deltat/cycles.cjs',
  'packages/physics/src/deltat/moon-distance-history.cjs',
  'packages/physics/src/deltat/moon-distance-artifact.cjs',
  'packages/physics/src/climate/gia-channel.cjs',
  'packages/physics/src/climate/ice-response.cjs',
  'packages/physics/src/climate/ice-load-artifact.cjs',
  'packages/physics/src/climate/forecast-artifact.cjs',
  'packages/physics/src/climate/ice-threshold-model.cjs',
  'packages/physics/src/climate/committed-melt.cjs',
  'packages/physics/src/earth/day-length-law.cjs',
  'data/ice-threshold-fit.json',
  'public/input/gia-load-physics.json',
  'tools/lib/horizons-crossing.js',   // the crossing finder (de-wobbled cubic) — one home with the sweep
  'tools/verify/sun-vs-horizons.js',
];
const { horizonsCrossingJD: crossingOfRows } = require('../lib/horizons-crossing');

const req = createRequire(path.join(ROOT, 'package.json'));
const { createModel } = req('@essrt/physics');
const series = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'nbody-secular-series.json'), 'utf8'));
const model = createModel(undefined, { secularSeriesArtifact: series });
const J2000 = require('@essrt/physics/constants/units').J2000_JD, AS = 3600;   // ONE home
const wrap180 = (d) => ((((d + 540) % 360) + 360) % 360) - 180;
const dTs = (jd) => model.eclipse.deltaTSecondsAtJD(jd);
const BRIDGE_DAYS = model.eclipse.ttBridgeSeconds / 86400;   // the finder axis = true UT + this bridge (the joint fit's anchor, plan 14)
/** the UT model-JD whose model-TT equals jdTT (fixed point; ΔT varies slowly) */
const utForTT = (jdTT) => { let ut = jdTT - dTs(jdTT) / 86400; ut = jdTT - dTs(ut) / 86400; return jdTT - dTs(ut) / 86400; };
const modelApparentAtTT = (jdTT) => model.eclipse.sunApparentLonDegAtJD(utForTT(jdTT));

const cache = JSON.parse(fs.readFileSync(CACHE, 'utf8'));
const rows = cache.rows;   // [jdTT, lonDeg, latDeg]
const yearOf = (jd) => 2000 + (jd - J2000) / 365.25;

// ── 1. the Sun ──────────────────────────────────────────────────────────────
const stats = (a) => { const n = a.length; if (!n) return { n: 0, mean: null, sd: null }; const m = a.reduce((s, v) => s + v, 0) / n; return { n, mean: m, sd: Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / n) }; };
const byCentury = new Map();
const all = [], win = [];
for (const [jd, lonH] of rows) {
  const d = wrap180(modelApparentAtTT(jd) - lonH) * AS;
  all.push(d);
  const y = yearOf(jd);
  if (y >= 1970 && y < 2050) win.push(d);
  const c = Math.floor(y / 100) * 100;
  if (!byCentury.has(c)) byCentury.set(c, []);
  byCentury.get(c).push(d);
}
const sunPerCentury = [...byCentury.entries()].sort((a, b) => a[0] - b[0]).map(([c, a]) => ({ century: c, ...stats(a) }));
const sunAll = stats(all), sunWin = stats(win);
const perMillennium = [];
for (let m0 = -3000; m0 < 3000; m0 += 1000) { const a = []; for (const [c, v] of byCentury) if (c >= m0 && c < m0 + 1000) a.push(...v); perMillennium.push({ from: m0, to: m0 + 1000, ...stats(a) }); }

// ── 2. the cardinal instants ─────────────────────────────────────────────────
const TARGETS = { VE: 0, SS: 90, AE: 180, WS: 270 };
/** Horizons crossing of `target` inside the grid cell [i, i+1]: the Lagrange
 *  cubic through points i−1..i+2 on the longitude with the barycentre wobble
 *  removed, Newton-refined (ONE home: tools/lib/horizons-crossing.js). */
function horizonsCrossingJD(i, target) { return crossingOfRows(rows, i, target, 4); }
const cardByCentury = new Map();
const cardAll = [];
for (let i = 1; i < rows.length - 2; i++) {
  const a = rows[i][1], b = rows[i + 1][1];
  for (const [type, target] of Object.entries(TARGETS)) {
    const da = wrap180(a - target), db = wrap180(b - target);
    if (!(da < 0 && db >= 0 && (db - da) < 40)) continue;            // ascending crossing inside the cell
    const jdH = horizonsCrossingJD(i, target);
    const yH = yearOf(jdH);
    // the model's instant for the calendar year of the Horizons instant
    const year = Math.round(yH - 0.5 + (target / 360));               // VE ≈ .22, SS ≈ .47, AE ≈ .72, WS ≈ .97 of the year
    // cardinal.jd is TRUE UT: TT = UT + deltaTStart + curve (the finder axis is UT + bridge)
    const ttOf = (jdUT) => { const jb = jdUT + BRIDGE_DAYS; return jb + dTs(jb) / 86400; };
    const jdM_UT = model.cardinal.jd(year, type);
    const jdM_TT = ttOf(jdM_UT);
    // guard: the model instant must be the same event (within 60 d), else the year label is off by one
    let dMin = (jdM_TT - jdH) * 1440;
    if (Math.abs(dMin) > 60 * 1440) { const alt = model.cardinal.jd(year + (dMin < 0 ? 1 : -1), type); dMin = (ttOf(alt) - jdH) * 1440; }
    cardAll.push(dMin);
    const c = Math.floor(yH / 100) * 100;
    if (!cardByCentury.has(c)) cardByCentury.set(c, []);
    cardByCentury.get(c).push(dMin);
  }
}
const cardPerCentury = [...cardByCentury.entries()].sort((a, b) => a[0] - b[0]).map(([c, a]) => ({ century: c, ...stats(a) }));
const cardAllStats = stats(cardAll);
const cardPerMillennium = [];
for (let m0 = -3000; m0 < 3000; m0 += 1000) { const a = []; for (const [c, v] of cardByCentury) if (c >= m0 && c < m0 + 1000) a.push(...v); cardPerMillennium.push({ from: m0, to: m0 + 1000, ...stats(a) }); }

const r2 = (v) => (v === null ? null : Math.round(v * 1e6) / 1e6);
const doc = {
  _description: 'The model\'s apparent Sun and its cardinal instants against JPL Horizons over ±3000 yr — GENERATED by tools/verify/sun-vs-horizons.js --write. Reference: data/jpl-sun-ecliptic-longitude-tt.json (Horizons apparent geocentric ecliptic longitude, 10-day grid, TT). The model is evaluated on its own TT clock (UT model-JD found for each TT instant), so no ΔT enters. Sun: model apparent (completed certified Sun − derived aberration + leading nutation) minus Horizons, arcsec. Cardinal: Horizons\' own crossings (a cubic on the longitude with the 6.44″ barycentre wobble removed, Newton-refined on the grid — tools/lib/horizons-crossing.js) minus the model\'s cardinal.jd (→ TT), minutes. The observation-class reference; both statistics are reported in both directions.',
  reference: { file: 'data/jpl-sun-ecliptic-longitude-tt.json', timeScale: 'TT', stepDays: cache.meta.stepDays, n: rows.length, yearFrom: cache.meta.yearFrom, yearTo: cache.meta.yearTo },
  sun: {
    unit: 'arcsec (model − Horizons)',
    all: { n: sunAll.n, mean: r2(sunAll.mean), sd: r2(sunAll.sd) },
    window1970to2049: { n: sunWin.n, mean: r2(sunWin.mean), sd: r2(sunWin.sd), note: 'TT-clock definition; the registry key frameworkSunVsJplRmsArcsec is the UT-cache + bridge instrument (fq7s-sun-registry-metric.mjs) — two definitions, both recorded' },
    perMillennium: perMillennium.map((m) => ({ ...m, mean: r2(m.mean), sd: r2(m.sd) })),
    perCentury: sunPerCentury.map((c) => ({ ...c, mean: r2(c.mean), sd: r2(c.sd) })),
  },
  cardinal: {
    unit: 'minutes (model − Horizons, TT)',
    all: { n: cardAllStats.n, mean: r2(cardAllStats.mean), sd: r2(cardAllStats.sd) },
    perMillennium: cardPerMillennium.map((m) => ({ ...m, mean: r2(m.mean), sd: r2(m.sd) })),
    perCentury: cardPerCentury.map((c) => ({ ...c, mean: r2(c.mean), sd: r2(c.sd) })),
  },
  inputs: buildInputsBlock('node tools/verify/sun-vs-horizons.js --write', INPUT_FILES),
};

console.log(`Sun vs Horizons (TT), ${sunAll.n} instants −3000..+3000: mean ${sunAll.mean.toFixed(2)}″ sd ${sunAll.sd.toFixed(2)}″; 1970–2049: mean ${sunWin.mean.toFixed(2)}″ sd ${sunWin.sd.toFixed(2)}″`);
for (const m of perMillennium) console.log(`  ${String(m.from).padStart(6)}..${String(m.to).padStart(5)}  Sun mean ${m.mean.toFixed(2).padStart(8)}″ sd ${m.sd.toFixed(2).padStart(6)}″`);
console.log(`Cardinal instants vs Horizons, ${cardAllStats.n} events: mean ${cardAllStats.mean.toFixed(2)} min sd ${cardAllStats.sd.toFixed(2)} min`);
for (const m of cardPerMillennium) console.log(`  ${String(m.from).padStart(6)}..${String(m.to).padStart(5)}  cardinal mean ${m.mean.toFixed(2).padStart(7)} min sd ${m.sd.toFixed(2).padStart(6)} min (n ${m.n})`);

if (WRITE) {
  fs.writeFileSync(OUT, JSON.stringify(doc, null, 2) + '\n');
  console.log(`✓ wrote ${path.relative(ROOT, OUT)}`);
} else {
  if (!fs.existsSync(OUT)) { console.error('FAIL — no recorded artifact. First run: node tools/verify/sun-vs-horizons.js --write'); process.exit(1); }
  const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const ok = Math.abs(prev.sun.all.sd - doc.sun.all.sd) < 1e-6 && Math.abs(prev.sun.all.mean - doc.sun.all.mean) < 1e-6
    && Math.abs(prev.cardinal.all.mean - doc.cardinal.all.mean) < 1e-6 && Math.abs(prev.cardinal.all.sd - doc.cardinal.all.sd) < 1e-6;
  console.log(`${ok ? 'REPRODUCED' : 'DIVERGED'}  recorded Sun sd ${prev.sun.all.sd}″ / cardinal mean ${prev.cardinal.all.mean} min vs computed ${doc.sun.all.sd}″ / ${doc.cardinal.all.mean} min`);
  if (!ok) { console.error('Investigate; if this is a conscious re-measurement, run with --write.'); process.exit(1); }
  console.log('PASS');
}
