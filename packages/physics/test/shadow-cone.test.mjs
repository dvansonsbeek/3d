/**
 * The shadow cone's radii (packages/physics/src/eclipse/shadow-cone.cjs; plan 82) — contract pins:
 *   - the sign convention at the Moon's own plane: umbra ≡ −R☾, penumbra ≡ +R☾ (along = 0);
 *   - the cone's length identity: the umbra's radius at along = L is zero to the last bit's class;
 *   - the Besselian tier READS the module: on every solar eclipse the finder lists in 2020–2030 the tier's fundamental-plane
 *     radii satisfy the module's one geometry-free identity (penumbra − R☾)/(umbra + R☾) ≡ (R☉ + R☾)/(R☉ − R☾)
 *     (ESSRT_SHADOW_CONE_PLANT=1 reads the identity with the Moon's radius +1 % and must fail here);
 *   - the best-case ground geometry on the J2000 constants reads the textbook signs: the mean Moon against the mean Sun
 *     ANNULAR (the mean disc is already the smaller), the Moon at perigee against the Sun at aphelion TOTAL, the Moon at
 *     apogee against the Sun at perihelion ANNULAR;
 *   - the sub-lunar helper is the composition it says it is.
 *
 *   node packages/physics/test/shadow-cone.test.mjs   (exit 1 on fail)
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const { umbraRadiusKm, penumbraRadiusKm, umbraLengthKm, umbraRadiusAtSubLunarPointKm } = require(join(ROOT, 'packages/physics/src/eclipse/shadow-cone.cjs'));
const { createModel } = await import(join(ROOT, 'packages/physics/src/index.js'));
const PLANT = process.env.ESSRT_SHADOW_CONE_PLANT === '1';

/** @type {string[]} */
const failures = [];
/** @param {string} name @param {boolean} ok @param {string} detail */
const check = (name, ok, detail) => { if (!ok) failures.push(`${name}: ${detail}`); };

const model = createModel();
const C = model.constants;
const R_SUN = C.bodyDiametersKm.sun / 2, R_MOON_TRUE = C.bodyDiametersKm.moon / 2, R_E = C.bodyDiametersKm.earth / 2;
const R_MOON = PLANT ? R_MOON_TRUE * 1.01 : R_MOON_TRUE;
const D_MOON = C.moonReference.moonDistance, E_MOON = C.moonReference.moonOrbitalEccentricityBase;
const AU = model.deepTimeChain.currentAUDistance, E_EARTH = C.earthOrbital.earthEccentricityJ2000;

// ── the sign convention at the Moon's own plane ──
check('umbra at along = 0 is −R☾', umbraRadiusKm(0, AU, R_SUN, R_MOON) === -R_MOON, `${umbraRadiusKm(0, AU, R_SUN, R_MOON)}`);
check('penumbra at along = 0 is +R☾', penumbraRadiusKm(0, AU, R_SUN, R_MOON) === R_MOON, `${penumbraRadiusKm(0, AU, R_SUN, R_MOON)}`);

// ── the cone's length identity ──
const dSM = AU - D_MOON;
const L = umbraLengthKm(dSM, R_SUN, R_MOON);
check('the umbra vanishes at the cone\'s length', Math.abs(umbraRadiusKm(L, dSM, R_SUN, R_MOON)) < 1e-9, `${umbraRadiusKm(L, dSM, R_SUN, R_MOON)} km at L = ${L} km`);
check('the cone is longer than the Moon is far only at perigee-class distances', L < D_MOON && L > D_MOON * (1 - E_MOON) - R_E, `L = ${L.toFixed(0)} km, mean distance ${D_MOON}`);

// ── the Besselian tier reads the module: one geometry-free identity on every eclipse of a decade ──
const ratioExpected = (R_SUN + R_MOON) / (R_SUN - R_MOON);
const jd0 = model.time.jdFromYear(2020), jd1 = model.time.jdFromYear(2030);
const events = model.eclipse.findSolarInRange(jd0, jd1);
check('the finder lists the decade\'s solar eclipses', events.length >= 20, `${events.length} events`);
let worst = 0;
for (const ev of events) {
  const r = model.eclipse.shadowRadiiAtJD(ev.jd);
  const ratio = (r.penumbraKm - R_MOON) / (r.umbraKm + R_MOON);
  worst = Math.max(worst, Math.abs(ratio / ratioExpected - 1));
}
check('the tier\'s fundamental-plane radii satisfy the module\'s identity', worst < 1e-9, `worst relative departure ${worst.toExponential(2)} over ${events.length} eclipses`);

// ── the best-case ground geometry on the J2000 constants ──
/** @param {number} moonFactor @param {number} sunFactor */
const ground = (moonFactor, sunFactor) => umbraRadiusAtSubLunarPointKm({ moonDistanceKm: D_MOON * moonFactor, sunDistanceKm: AU * sunFactor, sunRadiusKm: R_SUN, moonRadiusKm: R_MOON, earthRadiusKm: R_E });
check('the mean Moon against the mean Sun is annular at the sub-lunar point', ground(1, 1) > 0, `${ground(1, 1).toFixed(1)} km`);
check('perigee against aphelion is total', ground(1 - E_MOON, 1 + E_EARTH) < 0, `${ground(1 - E_MOON, 1 + E_EARTH).toFixed(1)} km`);
check('apogee against perihelion is annular', ground(1 + E_MOON, 1 - E_EARTH) > 0, `${ground(1 + E_MOON, 1 - E_EARTH).toFixed(1)} km`);

// ── the sub-lunar helper is the composition it says it is ──
const direct = umbraRadiusKm(D_MOON - R_E, AU - D_MOON, R_SUN, R_MOON);
check('the sub-lunar helper ≡ umbraRadiusKm(d☾ − R⊕, d☉ − d☾)', ground(1, 1) === direct, `${ground(1, 1)} vs ${direct}`);

if (failures.length) { for (const f of failures) console.error('FAIL ' + f); process.exit(1); }
console.log(`PASS — shadow-cone: ${events.length} eclipses of 2020–2030 satisfy the tier's identity; the mean geometry annular (${ground(1, 1).toFixed(1)} km), perigee/aphelion total (${ground(1 - E_MOON, 1 + E_EARTH).toFixed(1)} km).`);
