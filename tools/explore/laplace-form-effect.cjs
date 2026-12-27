'use strict';
// The 0.09″ form effect (hu TODO §B, 2026-12-27): laplace-anchor-three-referees.cjs read the shipped composition's
// effective sin ζ latitude amplitude 0.09″ BELOW Meeus's literal −2235 µ° term against MPP02. Which step of the §1.43
// form carries it? Print-only, read-only against the model: the plan-31 A2 forms on the same 4,175 weekly rows
// (1970–2049), each form's latitude regressed against MPP02's full series (the referee that agrees with DE441 to
// 0.04″ on this term) on {1, sin ζ, cos ζ, sin(ζ−M′), sin(ζ+M′)}, plus the form-to-form differences:
//   a  Meeus verbatim — the three flattening terms added to β (−2235 sin L′, +127 sin(L′−M′), −115 sin(L′+M′));
//   b  the three terms replaced by an exact rotation of the plane by θ = 2235 µ°, both coordinates;
//   d  the same rotation applied to β only (λ untouched);
//   e  the SHIPPED composition (moon/plane-of-date.cjs composeEclipticOfDate): the rotation with the anchor's
//      first-order longitude share removed;
//   m  the model's own instance (moon.series.sceneEvalAt), which should be e on the shipped tables.
// A sin ζ coefficient is the difference of effective tilt amplitude between the two sides (MPP02 carries −8.045″ sin ζ).
// Usage: node tools/explore/laplace-form-effect.cjs
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { MODEL } = require(path.join(ROOT, 'tools/lib/model.js'));
const ELP = require(path.join(ROOT, 'tools/lib/elp-mpp02.js'));
const { composeEclipticOfDate } = require(path.join(ROOT, 'packages/physics/src/moon/plane-of-date.cjs'));
const D2R = Math.PI / 180, R2D = 180 / Math.PI, AS = 3600;
const CACHE = path.join(__dirname, 'plan31a2-horizons-moon-vectors.local.json');
if (!fs.existsSync(CACHE)) { console.error(`missing ${path.relative(ROOT, CACHE)} — node tools/explore/plan31a2-era-referee.cjs --fetch`); process.exit(2); }
const { rows } = JSON.parse(fs.readFileSync(CACHE, 'utf8'));

(async () => {
  const { FITTED_COEFFICIENTS: F } = await import(path.join(ROOT, 'packages/physics/src/constants/coefficients.js'));
  const L = F.MEEUS_LONGITUDE_TERMS, B = F.MEEUS_LATITUDE_TERMS;
  const poly = (c, T) => c[0] + c[1] * T + c[2] * T * T + (c[3] || 0) * T * T * T + (c[4] || 0) * T * T * T * T;
  const ARGS = {
    Lp: [218.3164477, 481267.88123421, -0.0015786, 1 / 538841, -1 / 65194000],
    D: [297.8501921, 445267.1114034, -0.0018819, 1 / 545868, -1 / 113065000],
    M: [357.5291092, 35999.0502909, -0.0001536, 1 / 24490000],
    Mp: [134.9633964, 477198.8675055, 0.0087414, 1 / 69699, -1 / 14712000],
    F: [93.2720950, 483202.0175233, -0.0036539, -1 / 3526000, 1 / 863310000],
  };
  const sumTab = (tab, Dr, Mr, Mpr, Fr, E) => {
    let s = 0;
    for (const r of tab) {
      let t = r[4] * Math.sin(r[0] * Dr + r[1] * Mr + r[2] * Mpr + r[3] * Fr);
      if (Math.abs(r[1]) === 1) t *= E; else if (Math.abs(r[1]) === 2) t *= E * E;
      s += t;
    }
    return s;
  };
  const evalAt = (T) => {
    const Lp = poly(ARGS.Lp, T), D = poly(ARGS.D, T), M = poly(ARGS.M, T), Mp = poly(ARGS.Mp, T), Fd = poly(ARGS.F, T);
    const E = 1 - 0.002516 * T - 0.0000074 * T * T;
    const Dr = D * D2R, Mr = M * D2R, Mpr = Mp * D2R, Fr = Fd * D2R, Lpr = Lp * D2R;
    const A1 = (119.75 + 131.849 * T) * D2R, A2 = (53.09 + 479264.290 * T) * D2R, A3 = (313.45 + 481266.484 * T) * D2R;
    const Sl = sumTab(L, Dr, Mr, Mpr, Fr, E) + 3958 * Math.sin(A1) + 1962 * Math.sin(Lpr - Fr) + 318 * Math.sin(A2);
    const Sb = sumTab(B, Dr, Mr, Mpr, Fr, E) + 382 * Math.sin(A3) + 175 * Math.sin(A1 - Fr) + 175 * Math.sin(A1 + Fr);
    const three = -2235 * Math.sin(Lpr) + 127 * Math.sin(Lpr - Mpr) - 115 * Math.sin(Lpr + Mpr);
    return { lonDeg: Lp + Sl * 1e-6, latBaseDeg: Sb * 1e-6, threeDeg: three * 1e-6, LpDeg: Lp, MpDeg: Mp };
  };
  const rotate = (lonDeg, latDeg, thetaDeg) => {
    const l = lonDeg * D2R, b = latDeg * D2R, t = thetaDeg * D2R;
    const x = Math.cos(b) * Math.cos(l), y = Math.cos(b) * Math.sin(l), z = Math.sin(b);
    const y2 = y * Math.cos(t) + z * Math.sin(t), z2 = -y * Math.sin(t) + z * Math.cos(t);
    return { lonDeg: Math.atan2(y2, x) * R2D, latDeg: Math.asin(z2) * R2D };
  };
  const THETA = 2235e-6;
  const mpp = ELP.loadMpp02();
  const J2000 = 2451545.0, CY = 36525;
  const X = [], lat = { a: [], b: [], d: [], e: [], m: [], ref: [] };
  for (const [jd] of rows) {
    const T = (jd - J2000) / CY;
    const ev = evalAt(T);
    lat.a.push(ev.latBaseDeg + ev.threeDeg);
    lat.b.push(rotate(ev.lonDeg, ev.latBaseDeg, THETA).latDeg);
    lat.d.push(rotate(ev.lonDeg, ev.latBaseDeg, THETA).latDeg);   // d = b in latitude by construction (λ differs)
    lat.e.push(composeEclipticOfDate(ev.lonDeg, ev.latBaseDeg, THETA, 1).latDeg);
    lat.m.push(MODEL.moon.series.sceneEvalAt(jd - J2000).latDeg);
    lat.ref.push(ELP.evalMpp02(T, mpp).lat * R2D);
    const z1 = ev.LpDeg * D2R, mp = ev.MpDeg * D2R;
    X.push([1, Math.sin(z1), Math.cos(z1), Math.sin(z1 - mp), Math.sin(z1 + mp)]);
  }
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
    return { beta, sd, sd0, se1: sd * Math.sqrt(2 / X.length) };
  }
  const diff = (p, q) => lat[p].map((v, i) => (v - lat[q][i]) * AS);
  const line = (name, r) => console.log(`${name.padEnd(14)} sin ζ ${r.beta[1].toFixed(4).padStart(8)} ± ${r.se1.toFixed(4)}   cos ζ ${r.beta[2].toFixed(4).padStart(8)}   sin(ζ−M′) ${r.beta[3].toFixed(4).padStart(8)}   sin(ζ+M′) ${r.beta[4].toFixed(4).padStart(8)}   mean ${r.beta[0].toFixed(4).padStart(8)}   sd before/after ${r.sd0.toFixed(4)}/${r.sd.toFixed(4)}`);
  console.log(`rows ${rows.length}; forms a (Meeus verbatim), b (rotation, both coordinates), e (shipped composition), m (the model's instance); referee MPP02; coefficients in ″`);
  console.log('— each form against the referee —');
  for (const k of ['a', 'b', 'e', 'm']) line(`${k} − MPP02`, lsq(X, diff(k, 'ref')));
  console.log('— form to form (where the form effect lives) —');
  line('a − b', lsq(X, diff('a', 'b')));
  line('b − e', lsq(X, diff('b', 'e')));
  line('a − e', lsq(X, diff('a', 'e')));
  line('m − e', lsq(X, diff('m', 'e')));
  console.log('\nreading: a − b is what replacing the three literal terms by the exact rotation costs; b − e is what the');
  console.log('         first-order longitude-share removal costs; m − e should be 0 (the model IS form e on the shipped tables).');
})().catch((e) => { console.error(e); process.exit(1); });
