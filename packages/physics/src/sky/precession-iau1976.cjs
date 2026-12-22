/**
 * THE IAU 1976 PRECESSION — ONE home (plan 74 B, 2026-12-22).
 *
 * Lieske, J. H. (1979), "Precession matrix based on IAU (1976) system of astronomical constants", A&A 73,
 * 282–284; Meeus, Astronomical Algorithms (1998) Ch. 21. The three equatorial precession angles from J2000.0
 * to a Julian date, in Julian centuries T of 36,525 days:
 *   ζ_A = 2306.2181″ T + 0.30188″ T² + 0.017998″ T³
 *   z_A = 2306.2181″ T + 1.09468″ T² + 0.018203″ T³
 *   θ_A = 2004.3109″ T − 0.42665″ T² − 0.041833″ T³
 * and the rotation P = R₃(−z_A) · R₂(θ_A) · R₃(−ζ_A) applied to an equatorial J2000 unit vector. Valid for
 * a few centuries around J2000 by construction (a cubic in T); the model's own frames of date (the spin walk's
 * pole, the N-body ecliptic — `earth/frame-of-date`) are what the deep time runs on, and this module is the
 * CONVENTION the referee catalogues and the classical comparisons are stated in: the IAU constellation
 * boundaries' B1875 frame (`sky/ecliptic-constellations`), the of-date RA/Dec of the JPL comparisons
 * (`tools/verify/measure-rms-by-epoch`), the ELP import's angles.
 *
 * Before this module the angles and the matrix lived TWICE — `tools/lib/precession.js` (the Node side,
 * with the RA/Dec wrappers) and `sky/ecliptic-constellations.cjs` (the matrix alone) — the same polynomial,
 * the same arcsecond constant, the same association; the fixtures' `prec.*` rows pin the Node side's values
 * and read bit-identical through this home.
 */
'use strict';

const D2R = Math.PI / 180;
const AS2R = D2R / 3600;
const JD_J2000 = 2451545.0;
const JULIAN_CENTURY_DAYS = 36525;

/**
 * The IAU 1976 equatorial precession angles from J2000.0 to `jd`, radians.
 * @param {number} jd Julian Date (TT)
 * @returns {{ zetaA: number, zA: number, thetaA: number }}
 */
function precessionAnglesIAU1976Rad(jd) {
  const t = (jd - JD_J2000) / JULIAN_CENTURY_DAYS;
  const zetaA = (2306.2181 * t + 0.30188 * t * t + 0.017998 * t * t * t) * AS2R;
  const zA = (2306.2181 * t + 1.09468 * t * t + 0.018203 * t * t * t) * AS2R;
  const thetaA = (2004.3109 * t - 0.42665 * t * t - 0.041833 * t * t * t) * AS2R;
  return { zetaA, zA, thetaA };
}

/**
 * The precession rotation from J2000 to `jd`, P = R₃(−z_A)·R₂(θ_A)·R₃(−ζ_A), as a 3 × 3 matrix applied to an
 * equatorial J2000 unit vector (rows × columns, `[i][j]`).
 * @param {number} jd Julian Date (TT)
 * @returns {number[][]}
 */
function precessionMatrixJ2000To(jd) {
  const { zetaA, zA, thetaA } = precessionAnglesIAU1976Rad(jd);
  const cz = Math.cos(zetaA), sz = Math.sin(zetaA), ct = Math.cos(thetaA), st = Math.sin(thetaA), cZ = Math.cos(zA), sZ = Math.sin(zA);
  return [
    [cZ * ct * cz - sZ * sz, -cZ * ct * sz - sZ * cz, -cZ * st],
    [sZ * ct * cz + cZ * sz, -sZ * ct * sz + cZ * cz, -sZ * st],
    [st * cz, -st * sz, ct],
  ];
}

/**
 * @param {number[][]} M
 * @param {number[]} v
 * @returns {number[]}
 */
const applyMatrix = (M, v) => [
  M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
  M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
  M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
];

/** @param {number} raDeg @param {number} decDeg @returns {number[]} the equatorial unit vector */
const unitVector = (raDeg, decDeg) => {
  const ra = raDeg * D2R, dec = decDeg * D2R, cosD = Math.cos(dec);
  return [cosD * Math.cos(ra), cosD * Math.sin(ra), Math.sin(dec)];
};
/** @param {number[]} v @returns {{ ra: number, dec: number }} degrees, RA in [0, 360) */
const raDecOf = (v) => {
  let ra = Math.atan2(v[1], v[0]) / D2R;
  if (ra < 0) ra += 360;
  const dec = Math.asin(Math.max(-1, Math.min(1, v[2]))) / D2R;
  return { ra, dec };
};

/**
 * J2000/ICRF RA/Dec → equatorial of date at `jd` by the IAU 1976 precession (degrees in, degrees out).
 * @param {number} raJ2000Deg @param {number} decJ2000Deg @param {number} jd
 * @returns {{ ra: number, dec: number }}
 */
function precessJ2000ToOfDateRaDec(raJ2000Deg, decJ2000Deg, jd) {
  return raDecOf(applyMatrix(precessionMatrixJ2000To(jd), unitVector(raJ2000Deg, decJ2000Deg)));
}

/**
 * Equatorial of date at `jd` → J2000/ICRF RA/Dec: the transpose of the precession rotation (its inverse).
 * @param {number} raDateDeg @param {number} decDateDeg @param {number} jd
 * @returns {{ ra: number, dec: number }}
 */
function precessOfDateToJ2000RaDec(raDateDeg, decDateDeg, jd) {
  const P = precessionMatrixJ2000To(jd);
  const T = [[P[0][0], P[1][0], P[2][0]], [P[0][1], P[1][1], P[2][1]], [P[0][2], P[1][2], P[2][2]]];
  return raDecOf(applyMatrix(T, unitVector(raDateDeg, decDateDeg)));
}

module.exports = { JD_J2000, JULIAN_CENTURY_DAYS, precessionAnglesIAU1976Rad, precessionMatrixJ2000To, applyMatrix, precessJ2000ToOfDateRaDec, precessOfDateToJ2000RaDec };
