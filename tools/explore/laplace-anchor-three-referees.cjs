'use strict';
// The Moon's Laplace-plane tilt anchor at J2000 — "three numbers that should be one" (hu TODO §B, plan 76 §10 A).
// Print-only, read-only against the model. The three numbers: the shipped anchor 8.046″ (Meeus's −2235 µ° sin L′,
// from ELP2000-82B), the coupled solve's 8.301″ (earth/laplace-plane.cjs), the DE441 referee re-fit's 8.152 ± 0.022″
// (plan 76 A). Plan 76 A left ONE untested hypothesis: the referee's 0.1″ above ELP's term is the regression's aliasing
// at argument L′, not a tilt. This instrument reads the same amplitude off THREE referees in ONE frame (the mean
// ecliptic and equinox of date):
//   (1) ELP/MPP02's own latitude series (tools/lib/elp-mpp02.js) — its ζ-only perturbation term is −8.045″ sin ζ by
//       inspection of data/lunar-series/elp-mpp02/elp_pert.latT0 (0.000039003 rad at phase −π): Meeus's anchor IS
//       ELP's value;
//   (2) the SHIPPED composition's latitude of date — moon.series.sceneEvalAt, the full Ch. 47 tables in the Moon's
//       mean plane rotated by the anchor × the regime's shape (moon/plane-of-date.cjs; NOT moon.betaDegAtJD, which is
//       the eclipse finders' truncated latitude: its missing terms read as a 1.45″ cos ζ offset and a 1.17″ residual);
//   (3) Horizons DE441's geometric Moon, J2000 ecliptic → mean ecliptic of date by Meeus 21.5/21.7 (the plan-31 A2
//       rows, tools/explore/plan31a2-horizons-moon-vectors.local.json — gitignored; plan31a2-era-referee.cjs --fetch
//       rebuilds it).
// Each pairwise latitude difference is regressed on {1, sin ζ, cos ζ, sin(ζ−M′), sin(ζ+M′)} over the 4,175 weekly
// rows 1970–2049; the sin ζ coefficient (″) is the tilt-anchor difference each pair sees.
//
// MEASURED 2026-12-27:  DE441 − MPP02  sin ζ −0.037″ (sd 0.030″ → 0.002″) — JPL and ELP agree on the term to 0.04″;
//                        model − MPP02  sin ζ +0.092″ ± 0.006, cos ζ −0.119″ (sd 0.31″ → 0.29″, the truncation) — the
//                        rotation form carries an EFFECTIVE amplitude 0.09″ below the literal term;
//                        DE441 − model  sin ζ −0.129″ ± 0.006 — plan 76 A's "wants 8.152″" was the composition's 0.09″
//                        form effect plus JPL's 0.04″, credited to the anchor. The aliasing hypothesis is rejected;
//                        the anchor's physics stands at 8.05–8.08″; the solve's 8.30″ stays the open question.
// Usage: node tools/explore/laplace-anchor-three-referees.cjs
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { MODEL } = require(path.join(ROOT, 'tools/lib/model.js'));
const ELP = require(path.join(ROOT, 'tools/lib/elp-mpp02.js'));
const D2R = Math.PI / 180, R2D = 180 / Math.PI, AS = 3600;
const CACHE = path.join(__dirname, 'plan31a2-horizons-moon-vectors.local.json');
if (!fs.existsSync(CACHE)) { console.error(`missing ${path.relative(ROOT, CACHE)} — node tools/explore/plan31a2-era-referee.cjs --fetch`); process.exit(2); }
const { rows } = JSON.parse(fs.readFileSync(CACHE, 'utf8'));

// Meeus 21.5 / 21.7 — J2000 ecliptic → mean ecliptic and equinox of date (the A2 instrument's own precess)
function precess(x, y, z, T) {
  const eta = (47.0029 * T - 0.03302 * T * T + 0.000060 * T * T * T) / AS * D2R;
  const Pi = (174.876384 - (869.8089 * T + 0.03536 * T * T) / AS) * D2R;
  const p = (5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T) / AS * D2R;
  const r = Math.hypot(x, y, z);
  const lon0 = Math.atan2(y, x), lat0 = Math.asin(z / r);
  const A = Math.cos(eta) * Math.cos(lat0) * Math.sin(Pi - lon0) - Math.sin(eta) * Math.sin(lat0);
  const B = Math.cos(lat0) * Math.cos(Pi - lon0);
  const C = Math.cos(eta) * Math.sin(lat0) + Math.sin(eta) * Math.cos(lat0) * Math.sin(Pi - lon0);
  const lon = p + Pi - Math.atan2(A, B);
  return { lonDeg: ((lon * R2D) % 360 + 360) % 360, latDeg: Math.asin(C) * R2D };
}

const mpp = ELP.loadMpp02();
const J2000 = 2451545.0, CY = 36525;
const X = [], Y = { modelMinusMpp: [], de441MinusMpp: [], de441MinusModel: [] };
for (const [jd, x, y, z] of rows) {
  const T = (jd - J2000) / CY;                      // the rows are JD TDB (≈ TT) — the series' own argument
  const de = precess(x, y, z, T);
  const mppLat = ELP.evalMpp02(T, mpp).lat * R2D;   // radians → degrees, the mean ecliptic and equinox of date
  const ttMinusUt = MODEL.eclipse.deltaTSecondsAtJD(jd) / 86400;
  const modelLat = MODEL.moon.series.sceneEvalAt(jd - J2000).latDeg;   // the shipped composition, TT days from J2000
  const a = MODEL.moon.arguments.argsAt(jd - ttMinusUt);               // the arguments at the UT JD (ζ to 1′ suffices)
  const z1 = a.Lp * D2R, mp = a.Mp * D2R;
  X.push([1, Math.sin(z1), Math.cos(z1), Math.sin(z1 - mp), Math.sin(z1 + mp)]);
  Y.modelMinusMpp.push((modelLat - mppLat) * AS);
  Y.de441MinusMpp.push((de.latDeg - mppLat) * AS);
  Y.de441MinusModel.push((de.latDeg - modelLat) * AS);
}
// least squares by normal equations (Gaussian elimination with pivoting)
function lsq(X, y) {
  const k = X[0].length, A = Array.from({ length: k }, () => new Array(k).fill(0)), b = new Array(k).fill(0);
  for (let i = 0; i < X.length; i++) for (let r = 0; r < k; r++) { b[r] += X[i][r] * y[i]; for (let c = 0; c < k; c++) A[r][c] += X[i][r] * X[i][c]; }
  for (let c = 0; c < k; c++) {
    let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < k; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j < k; j++) A[r][j] -= f * A[c][j]; b[r] -= f * b[c]; }
  }
  const beta = b.map((v, i) => v / A[i][i]);
  const res = X.map((row, i) => y[i] - row.reduce((s, v, j) => s + v * beta[j], 0));
  const sd = Math.sqrt(res.reduce((s, v) => s + v * v, 0) / (X.length - k));
  const sd0 = Math.sqrt(y.reduce((s, v) => s + v * v, 0) / X.length);
  return { beta, sd, sd0, se1: sd * Math.sqrt(2 / X.length) };   // the sinusoid's formal SE: sd·√(2/N)
}
console.log(`rows ${rows.length} (weekly 1970–2049); basis {1, sin ζ, cos ζ, sin(ζ−M′), sin(ζ+M′)}, ζ = the Moon's mean longitude of date; coefficients in ″`);
for (const [name, y] of Object.entries(Y)) {
  const r = lsq(X, y);
  console.log(`${name.padEnd(18)} sin ζ ${r.beta[1].toFixed(4).padStart(8)} ± ${r.se1.toFixed(4)}   cos ζ ${r.beta[2].toFixed(4).padStart(8)}   sin(ζ−M′) ${r.beta[3].toFixed(4).padStart(8)}   sin(ζ+M′) ${r.beta[4].toFixed(4).padStart(8)}   mean ${r.beta[0].toFixed(4).padStart(8)}   sd before/after ${r.sd0.toFixed(3)}/${r.sd.toFixed(3)}`);
}
console.log('\nreading: the series carry the term as −A sin ζ, A the tilt anchor; a pair\'s sin ζ coefficient is the difference of');
console.log('         effective A between its two sides (MPP02: 8.045″). model − MPP02 > 0 means the composition carries LESS than ELP.');
