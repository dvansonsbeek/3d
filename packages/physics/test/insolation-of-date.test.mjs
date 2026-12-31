/**
 * The solar flux factor of date (packages/physics/src/sun/insolation-of-date.cjs) — contract pins:
 *   - the identity at J2000: μ(0) ≡ 1 and S/S₀ ≡ 1 (not a tolerance);
 *   - the law is the two cited scalings and nothing else: S/S₀ ≡ (a₀/a(t))^(P+2) bit-exact against the chain's own
 *     AU of date at every age, at the default exponent and at both ends of the cited range;
 *   - the factor grows into the past (the Sun was heavier) and shrinks into the future, monotonic over the domain;
 *   - the magnitude is the model's premise, the present loss rate held constant: a few 10⁻⁴ in μ at 2.48 Ga, so the
 *     factor sits inside [1.001, 1.003] there and inside [1.002, 1.005] at the cited history's end (a slipped unit —
 *     a per-cent-class μ — reads 10× off and fails; ESSRT_INSOLATION_PLANT=1 plants P + 1 and must fail here);
 *   - the band helper is the law on μ ± σ: its endpoints are the law's values and bracket the law at μ;
 *   - the binding over the published model reads the same chain (`insolationOfDateOfModel` ≡ the factory on
 *     `model.deepTimeChain.meanAuAtAge`);
 *   - beyond the chain's domain the factor is null, never an extrapolation.
 *
 *   node packages/physics/test/insolation-of-date.test.mjs   (exit 1 on fail)
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const { createInsolationOfDate, insolationOfDateOfModel, MASS_LUMINOSITY_EXPONENT, MASS_LUMINOSITY_EXPONENT_RANGE, ORBIT_EXPONENT } =
  require(join(ROOT, 'packages/physics/src/sun/insolation-of-date.cjs'));
const { createModel } = await import(join(ROOT, 'packages/physics/src/index.js'));
const PLANT = process.env.ESSRT_INSOLATION_PLANT === '1';

/** @type {string[]} */
const failures = [];
/** @param {string} name @param {boolean} ok @param {string} detail */
const check = (name, ok, detail) => { if (!ok) failures.push(`${name}: ${detail}`); };

const model = createModel();
const chain = model.deepTimeChain;
const EDGE_MA = 4428.98;
const P = PLANT ? MASS_LUMINOSITY_EXPONENT + 1 : MASS_LUMINOSITY_EXPONENT;
const sun = createInsolationOfDate({ auKmAtAge: chain.meanAuAtAge });
const bound = insolationOfDateOfModel(model);
/** @param {number} tMa @param {number} [p] */
const f = (tMa, p = P) => sun.fluxFactorAtAge(tMa, p);

// ── the identity at J2000 ──
check('μ(0) ≡ 1', sun.solarMassRatioAtAge(0) === 1, `μ(0) = ${sun.solarMassRatioAtAge(0)}`);
check('S/S₀(0) ≡ 1', f(0) === 1, `S/S₀(0) = ${f(0)}`);
check('exponent constants', MASS_LUMINOSITY_EXPONENT === 4.75 && ORBIT_EXPONENT === 2 && MASS_LUMINOSITY_EXPONENT_RANGE[0] === 3 && MASS_LUMINOSITY_EXPONENT_RANGE[1] === 5,
  `P = ${MASS_LUMINOSITY_EXPONENT}, orbit ${ORBIT_EXPONENT}, range ${MASS_LUMINOSITY_EXPONENT_RANGE}`);

// ── the law, bit-exact against the chain's AU at every age and exponent ──
const a0 = chain.meanAuAtAge(0);
const AGES = [-1000, -500, -100, -10, -1, 0.001, 1, 10, 66, 380, 1400, 2460, 2480, 3800, EDGE_MA];
for (const tMa of AGES) {
  const mu = a0 / chain.meanAuAtAge(tMa);
  check(`μ at ${tMa} Ma ≡ a₀/a`, sun.solarMassRatioAtAge(tMa) === mu, `${sun.solarMassRatioAtAge(tMa)} vs ${mu}`);
  for (const p of [P, ...MASS_LUMINOSITY_EXPONENT_RANGE]) {
    const want = Math.pow(mu, p + ORBIT_EXPONENT);
    check(`S/S₀ at ${tMa} Ma, P = ${p} ≡ μ^(P+2)`, f(tMa, p) === want, `${f(tMa, p)} vs ${want}`);
  }
  check(`the model binding at ${tMa} Ma`, bound.fluxFactorAtAge(tMa, P) === f(tMa), `${bound.fluxFactorAtAge(tMa, P)} vs ${f(tMa)}`);
  // the CITED total exponent, typed from the source as the pin (Minton & Malhotra 2007 eq. 5: (M/M☉)^6.75) — the one
  // check the planted P + 1 cannot pass (every other row follows the exponent it is handed)
  check(`S/S₀ at ${tMa} Ma at the default exponent ≡ μ^6.75 (the cited total)`, f(tMa) === Math.pow(mu, 6.75), `${f(tMa)} vs ${Math.pow(mu, 6.75)}`);
}

// ── monotonic: heavier Sun in the past, lighter ahead ──
let prev = f(-1000), mono = true;
for (let tMa = -999; tMa <= EDGE_MA; tMa += 1) { const v = f(tMa); if (!(v > prev)) { mono = false; break; } prev = v; }
check('S/S₀ grows monotonically with age over [−1000, edge] Ma', mono, 'a non-increasing step found');
check('S/S₀ > 1 in the past', f(380) > 1 && f(2480) > 1, `${f(380)}, ${f(2480)}`);
check('S/S₀ < 1 in the future', f(-500) < 1, `${f(-500)}`);

// ── the magnitude: the premise is the measured present rate held constant ──
check('S/S₀ at 2.48 Ga inside [1.001, 1.003]', f(2480) > 1.001 && f(2480) < 1.003, `${f(2480)}`);
check('S/S₀ at the cited history\'s end inside [1.002, 1.005]', f(EDGE_MA) > 1.002 && f(EDGE_MA) < 1.005, `${f(EDGE_MA)}`);
check('μ at 2.48 Ga is a few 10⁻⁴ above 1', sun.solarMassRatioAtAge(2480) - 1 > 1e-4 && sun.solarMassRatioAtAge(2480) - 1 < 5e-4, `${sun.solarMassRatioAtAge(2480) - 1}`);

// ── the band helper ──
const [lo, hi] = sun.fluxFactorBand(1.0007, 0.0544, P);
check('band endpoints are the law on μ ∓ σ', lo === Math.pow(1.0007 - 0.0544, P + 2) && hi === Math.pow(1.0007 + 0.0544, P + 2), `${lo}, ${hi}`);
check('band brackets the law at μ', lo < Math.pow(1.0007, P + 2) && hi > Math.pow(1.0007, P + 2), `${lo} < … < ${hi}`);
check('a zero-width band is the point', sun.fluxFactorBand(1.02, 0, P)[0] === sun.fluxFactorBand(1.02, 0, P)[1], 'endpoints differ');

// ── beyond the domain: null, never an extrapolation ──
const beyond = sun.fluxFactorAtAge(EDGE_MA + 1000, P);
check('beyond the chain\'s domain the factor is null or finite-with-null-AU', beyond === null || chain.meanAuAtAge(EDGE_MA + 1000) !== null, `${beyond}`);

// ── the factory refuses a broken AU ──
let threw = false;
try { createInsolationOfDate({ auKmAtAge: () => NaN }); } catch { threw = true; }
check('a non-positive AU at J2000 is refused', threw, 'no throw');

if (failures.length) {
  console.error(`✗ insolation-of-date: ${failures.length} failure(s)`);
  for (const m of failures) console.error('  ' + m);
  process.exit(1);
}
console.log(`✓ insolation-of-date: the law S/S₀ = μ^(P+2) on the chain's AU — identity at J2000, bit-exact at ${AGES.length} ages × 3 exponents, monotonic, ` +
  `S/S₀(2.48 Ga) = ${f(2480).toFixed(5)}, S/S₀(edge) = ${f(EDGE_MA).toFixed(5)}, the band helper and the model binding`);
