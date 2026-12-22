export const JD_J2000: 2451545;
export const JULIAN_CENTURY_DAYS: 36525;
/**
 * The IAU 1976 equatorial precession angles from J2000.0 to `jd`, radians.
 * @param {number} jd Julian Date (TT)
 * @returns {{ zetaA: number, zA: number, thetaA: number }}
 */
export function precessionAnglesIAU1976Rad(jd: number): {
    zetaA: number;
    zA: number;
    thetaA: number;
};
/**
 * The precession rotation from J2000 to `jd`, P = R₃(−z_A)·R₂(θ_A)·R₃(−ζ_A), as a 3 × 3 matrix applied to an
 * equatorial J2000 unit vector (rows × columns, `[i][j]`).
 * @param {number} jd Julian Date (TT)
 * @returns {number[][]}
 */
export function precessionMatrixJ2000To(jd: number): number[][];
/**
 * @param {number[][]} M
 * @param {number[]} v
 * @returns {number[]}
 */
export function applyMatrix(M: number[][], v: number[]): number[];
/**
 * J2000/ICRF RA/Dec → equatorial of date at `jd` by the IAU 1976 precession (degrees in, degrees out).
 * @param {number} raJ2000Deg @param {number} decJ2000Deg @param {number} jd
 * @returns {{ ra: number, dec: number }}
 */
export function precessJ2000ToOfDateRaDec(raJ2000Deg: number, decJ2000Deg: number, jd: number): {
    ra: number;
    dec: number;
};
/**
 * Equatorial of date at `jd` → J2000/ICRF RA/Dec: the transpose of the precession rotation (its inverse).
 * @param {number} raDateDeg @param {number} decDateDeg @param {number} jd
 * @returns {{ ra: number, dec: number }}
 */
export function precessOfDateToJ2000RaDec(raDateDeg: number, decDateDeg: number, jd: number): {
    ra: number;
    dec: number;
};
