#!/usr/bin/env node
/**
 * T7 — export the MODEL'S OWN orbital histories for the fixed-phase L1 test
 * (holisticuniverse plan 06 §4 T7; the fitter is scripts/t7_fixed_phase_l1.py).
 *
 *     node tools/explore/t7-export-orbital-histories.mjs            print a summary
 *     node tools/explore/t7-export-orbital-histories.mjs --write    write data/t7-model-orbital-histories.json
 *
 * The SAME construction the scene renders and the API publishes — the
 * one-source movement's factory instance (tools/lib/deep-orbital-history.js
 * createOneSourceTier, the ONE Node assembly of its inputs; twins in
 * packages/physics model/one-source-movement.js and src/script.js
 * _deepHistSeries): the banked ±10-Myr engine run (data/nbody-secular-series.json)
 * for e and the orbit normal, the obliquity hybrid integrated on it with the
 * composed lunisolar TORQUE rate and the precession-of-date factors, the
 * of-date climatic precession as the physical angle from the moving equinox
 * — built ONCE on a 1-kyr grid over 0 … −5.4 Myr (the
 * LR04 span with margin for the climate lag scan), instead of the movement's
 * 5-kyr deep tier (a 5-kyr linear interpolation of a 19–23-kyr line loses
 * amplitude; the test needs the lines intact). Columns per row (t = years
 * from J2000, negative = past): e, ε (deg), ϖ of date (deg, Earth's
 * perihelion from the moving equinox), e·sin ϖ, and the June-solstice daily
 * insolation at 65°N from the same three (Berger's daily form, the
 * simulator's computeDailyInsolationWm2: perigee = ϖ + 180°, S₀ = 1361 W/m²
 * — the amplitude scale is immaterial to an R²).
 *
 * GOVERNED: the artifact carries a top-level `inputs` block (the freshness
 * gate and regen:cascade see it) and no run stamp — a reproduced history is
 * byte-identical, so its consumer (scripts/t7_fixed_phase_l1.py) stays fresh.
 * The columns are RECORDED at their physical precision (RECORDED_DIGITS
 * below): ahead of J2000 the rows run on the GIA channel's forecast, which is
 * the ice-response fit on the forward forcing these rows ARE, so a raw double
 * never settles (doc 111 §1.32); the embed is not declared — the loop is cut
 * here.
 * Before the third maintenance round this generator assembled the factory's
 * inputs itself and had broken against the current deep-time surface
 * unnoticed, while its artifact (generated at the earlier anchor sid/(sid−sol)
 * = 25,771.4 yr, without the precession-of-date factors) sat ungoverned under
 * the pre-registered test.
 *
 * "We are the source": these are the model's numbers; La2004 enters the test
 * only as a confirmation column, read by the fitter from its own file.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_REL = 'data/t7-model-orbital-histories.json';
// plan 68 A — the SAME columns AHEAD of J2000 (0 … +1 Myr) as a second governed artifact: the forward forcing the
// predictive ice channel's fitter and its scenarios read (the past artifact's consumers stay on theirs)
const OUT_FWD_REL = 'data/model-orbital-histories-forward.json';
const SELF_REL = 'tools/explore/t7-export-orbital-histories.mjs';
// what the one-source tier RUNS ON (CLAUDE.md trap §1.16): the series and the
// mode tables, the factory, the Node shim and its two input modules, the chain
// artifact (the J2000 anchor), this script — AND the deep-time chain the shim
// binds (plan 72 §10 C+D's finding: the shim was declared as the chain's proxy
// while the chain had moved into the package, so plan 71 B's close left this
// record stale — the forward ε 1e-4° off its own code — until an unrelated
// shim edit re-ran it): the chain assembly, the LOD/ΔT core and the cycle stack,
// the Layer-0 bundle, the day's law, the composed precession and the Laplace
// regime, the cited Moon-distance history, the GIA channel and the ice forecast
// the J₂ ratio of date rides, the embed (the generated constants and the fitted
// coefficients) and the two fitted inputs. The forecast → J₂ ratio → forward ε
// → ice fit → forecast loop is closed by the cascade's fixed point: the rows are
// recorded at the referee's precision (RECORDED_DIGITS below) and a round moves
// them by a thousandth of the change before it.
const INPUTS = ['data/nbody-secular-series.json', 'data/nbody-deep-secular-modes.json',
  'packages/physics/src/earth/deep-orbital-history.cjs', 'packages/physics/src/planets/chain-artifact.js',
  'tools/lib/deep-orbital-history.js', 'tools/lib/deep-time.js', 'tools/lib/constants.js', SELF_REL,
  'packages/physics/src/earth/mass-chain.cjs', 'packages/physics/src/math/angles.cjs',   // constants.js binds both directly (plan 74 C; §1.16)
  // the bank the tier SEATS on: a seat is a value when the bank is older than the physics, so the cascade must order
  // this exporter after the bank (plan 74 G: measured 2.6e-8° in ϖ at +1 Myr between the old and the regenerated bank)
  'data/spin-axis-checkpoints.json',
  'packages/physics/src/deltat/deep-time-chain.js', 'packages/physics/src/deltat/deep-time.cjs',
  'packages/physics/src/deltat/cycles.cjs', 'packages/physics/src/layer0/index.js',
  'packages/physics/src/layer0/derive-params.js', 'packages/physics/src/earth/day-length-law.cjs',
  'packages/physics/src/earth/precession-composed.cjs', 'packages/physics/src/earth/laplace-plane.cjs',
  'packages/physics/src/deltat/moon-distance-history.cjs', 'packages/physics/src/deltat/moon-distance-artifact.cjs',
  'packages/physics/src/climate/gia-channel.cjs', 'packages/physics/src/climate/ice-response.cjs',
  'packages/physics/src/climate/ice-load-artifact.cjs', 'packages/physics/src/climate/forecast-artifact.cjs',
  'packages/physics/src/climate/ice-threshold-model.cjs', 'packages/physics/src/climate/committed-melt.cjs',
  'packages/physics/src/constants/generated.js', 'packages/physics/src/constants/coefficients.js',
  'public/input/gia-load-physics.json', 'public/input/climate-formula-coefficients.json'];

const T_MIN_YR = -5400000, STEP_YR = 1000;
const T_MAX_FWD_YR = 1000000;   // plan 68 A: the forward artifact's reach (inside the banked ±10-Myr series)
const LAT_DEG = 65, SOLAR_LON_DEG = 90, S0_WM2 = 1361;
const SMX_SCAN_STEP_DEG = 0.5;  // the summer-maximum scan over the solar longitude (plan 68: Ganopolski 2016's smx65 metric)
// The columns are RECORDED at their physical precision (CLAUDE.md §1.32, doc 111 §1.32). Ahead of J2000 the rows
// run on the GIA channel's forecast — the threshold ice on the forward forcing these rows ARE, through the embed's
// forecast artifact — so a raw double never settles: the loop is a smooth CONTRACTION of ~1e-3 per cascade round
// (measured 2026-12-28 on the unseated walk with the forecast embed swapped: a physics change that moved smx65 by
// 3.5e-3 W/m² moved the next round's rows by ε 1.1e-7°, ϖ 2.8e-6°, e·sin ϖ 1.8e-9, the insolations 3.6e-6 W/m²,
// zero at J2000 and growing to +1 Myr; no regime switch moved — a switch moves only under ≥ 1e-2 W/m² of forcing
// noise; e does not ride the loop). The physical precision is the referee's: against La2004 over 0–100 kyr the
// columns read e 2.4e-5, ε 5.4e-3°, ϖ 0.44°, e·sin ϖ 1.7e-4, the insolations 0.17 W/m² RMS (over 1 Myr 0.035°,
// 4.3°, 1.7e-3, 1.8 W/m²); the grains sit ten times below that, so the drawn CO₂ scenario's own effect on the forward
// orbit (ε 5e-3°, smx65 0.27 W/m² between the natural and the 1000-GtC inception) stays resolved while a round's
// contraction flips a recorded digit with a probability of order rows × δ/(2·grain) per column per round, and the
// former six-decimal grains flipped 10–42 rows every round (plan 78's three rounds, plan 70's four). LOOP_DELTA is
// that measured round-2 movement per column (its maximum, reached at +1 Myr; the past rows do not ride the loop);
// the EXPECTED number of forward rows whose recorded digit the next round flips is printed per column and flagged
// from 0.2 up — a nearest-boundary distance says nothing here, since among 6,400 rows one always sits within a
// row-count-th of the grain from a boundary.
const RECORDED_DIGITS = { e: 6, eps_deg: 4, peri_of_date_deg: 2, e_sin_peri: 5, q65n_june_wm2: 2, smx65_wm2: 2 };
const LOOP_DELTA = { e: 0, eps_deg: 1.1e-7, peri_of_date_deg: 2.8e-6, e_sin_peri: 1.8e-9, q65n_june_wm2: 3.6e-6, smx65_wm2: 3.5e-6 };
/** @type {Record<string, number>} the smallest distance of any raw value to a rounding boundary, per column */
const boundaryDistance = Object.fromEntries(Object.keys(RECORDED_DIGITS).map((k) => [k, Infinity]));
/** The recorded value of column k: the raw double at the column's grain (the shortest decimal), the boundary tracked. */
function rec(k, v) {
  const grain = 10 ** -RECORDED_DIGITS[k];
  const q = v / grain;
  const d = Math.abs((q - Math.floor(q)) - 0.5) * grain;
  if (d < boundaryDistance[k]) boundaryDistance[k] = d;
  return Number(v.toFixed(RECORDED_DIGITS[k]));
}

// ── the one-source movement's construction, one grid ───────────────────────
const { createOneSourceTier } = require(path.join(ROOT, 'tools/lib/deep-orbital-history.js'));
const DT = require(path.join(ROOT, 'tools/lib/deep-time.js'));
const { buildInputsBlock } = require(path.join(ROOT, 'tools/lib/artifact-inputs.js'));
const hist = createOneSourceTier();
if (!hist) { console.error('data/nbody-secular-series.json is absent — the one-source tier cannot be built'); process.exit(1); }
const axial0 = DT.certifiedAxialPrecessionJ2000Years();   // the tier's J2000 anchor (plan 09: the IAU p_A), reported in the conventions
const t0 = Date.now();
const hist_build = hist.build(T_MAX_FWD_YR, T_MIN_YR, STEP_YR);   // one build, the forward reach included (plan 68 A)
const buildMs = Date.now() - t0;

/** Berger daily-mean insolation (W/m²) — the simulator's computeDailyInsolationWm2, same conventions. */
function dailyInsolationWm2(e, epsDeg, periDeg, latDeg, lamDeg) {
  const D = Math.PI / 180;
  const eps = epsDeg * D, phi = latDeg * D, lam = lamDeg * D, perigee = (periDeg + 180) * D;
  const rho2 = Math.pow(1 + e * Math.cos(lam - perigee), 2) / Math.pow(1 - e * e, 2);
  const delta = Math.asin(Math.sin(eps) * Math.sin(lam));
  const x = -Math.tan(phi) * Math.tan(delta);
  const H0h = x <= -1 ? Math.PI : x >= 1 ? 0 : Math.acos(x);
  return (S0_WM2 / Math.PI) * rho2 * (H0h * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(H0h));
}

/** The summer MAXIMUM of the daily-mean insolation at 65°N — the maximum over the solar longitude of the same
 *  Berger form (Ganopolski, Winkelmann & Schellnhuber 2016's smx65, the inception relation's metric; plan 68). */
function summerMaxInsolationWm2(e, epsDeg, periDeg) {
  let best = -Infinity;
  for (let lam = 0; lam < 360; lam += SMX_SCAN_STEP_DEG) { const q = dailyInsolationWm2(e, epsDeg, periDeg, LAT_DEG, lam); if (q > best) best = q; }
  return best;
}
/** The columns over [tFrom … tTo] (years from J2000, descending by STEP_YR). */
function buildRows(tFrom, tTo) {
  const rows = { t_yr_from_j2000: [], e: [], eps_deg: [], peri_of_date_deg: [], e_sin_peri: [], q65n_june_wm2: [], smx65_wm2: [] };
  for (let t = tFrom; t >= tTo; t -= STEP_YR) {
    const s = hist_build.at(t);
    rows.t_yr_from_j2000.push(t);
    rows.e.push(rec('e', s.e));
    rows.eps_deg.push(rec('eps_deg', s.epsDeg));
    rows.peri_of_date_deg.push(rec('peri_of_date_deg', s.periOfDateDeg));
    rows.e_sin_peri.push(rec('e_sin_peri', s.eSinPeri));
    rows.q65n_june_wm2.push(rec('q65n_june_wm2', dailyInsolationWm2(s.e, s.epsDeg, s.periOfDateDeg, LAT_DEG, SOLAR_LON_DEG)));
    rows.smx65_wm2.push(rec('smx65_wm2', summerMaxInsolationWm2(s.e, s.epsDeg, s.periOfDateDeg)));
  }
  return rows;
}
const rows = buildRows(0, T_MIN_YR);
const rowsFwd = buildRows(T_MAX_FWD_YR, 0);   // 0 … +1 Myr, J2000 included (the continuity row)
const j2000 = hist_build.at(0);
const n = rows.e.length;
const stats = (a) => ({ min: Math.min(...a), max: Math.max(...a), mean: a.reduce((x, y) => x + y, 0) / a.length });
console.log(`T7 histories: ${n} rows, ${STEP_YR}-yr grid, 0 … ${T_MIN_YR} yr (build ${buildMs} ms)`);
console.log(`  J2000: e ${j2000.e.toFixed(7)} · ε ${j2000.epsDeg.toFixed(5)}° · ϖ ${j2000.periOfDateDeg.toFixed(4)}° · e·sin ϖ ${j2000.eSinPeri.toFixed(6)} · Q65N ${rows.q65n_june_wm2[0].toFixed(2)} W/m² · smx65 ${rows.smx65_wm2[0].toFixed(2)} W/m²`);
for (const k of ['e', 'eps_deg', 'e_sin_peri', 'q65n_june_wm2', 'smx65_wm2']) { const s = stats(rows[k]); console.log(`  ${k.padEnd(14)} min ${s.min.toFixed(5)}  max ${s.max.toFixed(5)}  mean ${s.mean.toFixed(5)}`); }
console.log(`Forward (plan 68 A): ${rowsFwd.e.length} rows, 0 … +${T_MAX_FWD_YR} yr`);
for (const k of ['e', 'eps_deg', 'e_sin_peri', 'q65n_june_wm2', 'smx65_wm2']) { const s = stats(rowsFwd[k]); console.log(`  ${k.padEnd(14)} min ${s.min.toFixed(5)}  max ${s.max.toFixed(5)}  mean ${s.mean.toFixed(5)}`); }
console.log('Recorded grain per column (both artifacts), the nearest rounding boundary over every row, and the forward rows the next cascade round is expected to flip (rows × δ/(2·grain)):');
for (const [k, d] of Object.entries(RECORDED_DIGITS)) {
  const dist = boundaryDistance[k];
  const expectedFlips = rowsFwd.e.length * LOOP_DELTA[k] / (2 * 10 ** -d);
  console.log(`  ${k.padEnd(18)} 1e-${d}  boundary ${dist.toExponential(2)} away  expected flips ${expectedFlips.toFixed(3)}${expectedFlips >= 0.2 ? ' — THE GRAIN IS INSIDE THE LOOP\'S ROUND DELTA: another cascade round is likely' : ''}`);
}

if (process.argv.includes('--write')) {
  const out = {
    _description: 'T7 fixed-phase L1 test — the MODEL\'S OWN orbital histories on a 1-kyr grid over 0 … −5.4 Myr: the one-source movement\'s construction (banked ±10-Myr engine run + obliquity hybrid on the composed lunisolar torque rate with the precession-of-date factors + physical of-date climatic precession), built once at 1 kyr by the Node shim\'s createOneSourceTier. Consumer: scripts/t7_fixed_phase_l1.py. Regenerate: node tools/explore/t7-export-orbital-histories.mjs --write',
    meta: {
      grid: { t_min_yr: T_MIN_YR, t_max_yr: 0, step_yr: STEP_YR, rows: n, t_axis: 'years from J2000 (negative = past); kyr BP ≈ −t/1000 (the 50-yr 1950 offset is below the grid)' },
      conventions: {
        eps_deg: 'obliquity of date, the hybrid (ds/dt = α(ŝ·n̂)(ŝ×n̂) on the banked ζ history, α from the composed lunisolar torque rate × the precession-of-date factors)',
        peri_of_date_deg: 'Earth\'s perihelion longitude of date from the moving equinox (the physical angle ŝ×n̂ → perihelion in the orbit plane)',
        e_sin_peri: 'e · sin(peri_of_date_deg) — the climatic precession index (Earth\'s perihelion; the Sun\'s is +180°, a sign flip)',
        q65n_june_wm2: `daily-mean insolation at ${LAT_DEG}°N for solar longitude ${SOLAR_LON_DEG}° (June solstice), Berger's form as the simulator's computeDailyInsolationWm2 (perigee = ϖ + 180°), S₀ = ${S0_WM2} W/m²`,
        smx65_wm2: `the summer MAXIMUM of the same daily-mean insolation at ${LAT_DEG}°N — the maximum over the solar longitude in ${SMX_SCAN_STEP_DEG}° steps (Ganopolski, Winkelmann & Schellnhuber 2016's smx65, the glacial-inception relation's metric; plan 68)`,
        axial_precession_j2000_yr: axial0,
        recorded_digits: { ...RECORDED_DIGITS, note: 'every column is recorded at its physical precision (decimal digits) — the forward rows run on the GIA channel\'s forecast, which is fitted on these rows, so a raw double never settles (doc 111 §1.32)' },
      },
    },
    columns: Object.keys(rows),
    ...rows,
    inputs: buildInputsBlock(`node ${SELF_REL} --write`, INPUTS),
  };
  writeFileSync(path.join(ROOT, OUT_REL), JSON.stringify(out) + '\n');
  console.log(`wrote ${OUT_REL} (${(JSON.stringify(out).length / 1024).toFixed(0)} kB)`);
  // plan 68 A — the forward artifact: the same construction and columns, 0 … +1 Myr
  const outFwd = {
    _description: `The MODEL'S OWN orbital histories AHEAD of J2000 on a 1-kyr grid over 0 … +${T_MAX_FWD_YR / 1e6} Myr — the forward FORCING of the predictive ice channel (holisticuniverse plan 68): the same one-source movement construction and columns as ${OUT_REL} (built by the same run), with the summer-maximum insolation column the inception relation reads. Consumers: the ice-response fitter (packages/fitting) and the CO₂ scenarios' forward evaluation. Regenerate: node ${SELF_REL} --write`,
    meta: { ...out.meta, grid: { t_min_yr: 0, t_max_yr: T_MAX_FWD_YR, step_yr: STEP_YR, rows: rowsFwd.e.length, t_axis: 'years from J2000 (positive = future); the J2000 row is shared with the past artifact (the continuity row)' } },
    columns: Object.keys(rowsFwd),
    ...rowsFwd,
    inputs: buildInputsBlock(`node ${SELF_REL} --write`, INPUTS),
  };
  writeFileSync(path.join(ROOT, OUT_FWD_REL), JSON.stringify(outFwd) + '\n');
  console.log(`wrote ${OUT_FWD_REL} (${(JSON.stringify(outFwd).length / 1024).toFixed(0)} kB)`);
}
