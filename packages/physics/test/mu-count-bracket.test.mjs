/**
 * The count-bracket inversion (packages/physics/src/sun/mu-count-bracket.cjs; plan 80 B) — contract pins:
 *   - the identity with the W5 campaign record's own Kuruman block: the module on the record's cited rows, the record's
 *     P₄₀₅ and its three exponents reproduces the record's μ and σ BIT-EXACTLY (the record's block is the deliberate
 *     second instance; this gate is what pins it — ESSRT_MU_BRACKET_PLANT=1 halves the older horizon's 2σ on the way in
 *     and the σ rows must fail);
 *   - μ ≡ 1 when the rock period equals P₄₀₅ (no mass change), above 1 when the rock period is shorter, by 1/x;
 *   - the line through the origin recovers a planted slope exactly on exact rows and its σ is 1/√Σwt²;
 *   - the massive-young-Sun shape is 1 inside the hold and the initial mass at the Sun's birth;
 *   - a bracket with the horizons reversed or a zero count is refused.
 *
 *   node packages/physics/test/mu-count-bracket.test.mjs   (exit 1 on fail)
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(join(ROOT, 'package.json'));
const { invertCountBracket, fitMuSlopeThroughOrigin, massiveYoungSunMuAtAgeMa } = require(join(ROOT, 'packages/physics/src/sun/mu-count-bracket.cjs'));
const W5 = JSON.parse(readFileSync(join(ROOT, 'data/w5-mass-exponents.json'), 'utf8'));
const PLANT = process.env.ESSRT_MU_BRACKET_PLANT === '1';

/** @type {string[]} */
const failures = [];
/** @param {string} name @param {boolean} ok @param {string} detail */
const check = (name, ok, detail) => { if (!ok) failures.push(`${name}: ${detail}`); };

// ── the identity with W5's Kuruman block ──
const B = W5.mu_at_2480_ma;
const bracket = {
  olderHorizon: { ageMa: B.inputs.older_horizon.age_ma, twoSigmaMa: B.inputs.older_horizon.two_sigma_ma * (PLANT ? 0.5 : 1) },
  youngerHorizon: { ageMa: B.inputs.younger_horizon.age_ma, twoSigmaMa: B.inputs.younger_horizon.two_sigma_ma },
  cyclesCounted: B.inputs.cycles_counted,
};
for (const [slope, x] of [['first_order', B.first_order.exponent], ['newtonian', B.newtonian.exponent], ['real_system', B.real_system.exponent]]) {
  const r = invertCountBracket(bracket, B.p405_reference_kyr, x);
  check(`Kuruman μ at the ${slope} slope ≡ W5`, r.mu === B[slope].mu, `${r.mu} vs ${B[slope].mu}`);
  check(`Kuruman σ at the ${slope} slope ≡ W5`, r.sigma === B[slope].sigma, `${r.sigma} vs ${B[slope].sigma}`);
}
check('the bracket duration ≡ W5', invertCountBracket(bracket, B.p405_reference_kyr, 1).dtMyr === B.bracket_duration_myr, 'differs');
check('the rock period ≡ W5', invertCountBracket(bracket, B.p405_reference_kyr, 1).pLeKyr === B.p_le_kyr, 'differs');

// ── the law's sense ──
const same = invertCountBracket({ olderHorizon: { ageMa: 1000 + 4.056, twoSigmaMa: 0.2 }, youngerHorizon: { ageMa: 1000, twoSigmaMa: 0.2 }, cyclesCounted: 10 }, 405.6, 1);
check('μ ≡ 1 when the rock period is P₄₀₅', Math.abs(same.mu - 1) < 1e-12, `${same.mu}`);
const shorter = invertCountBracket({ olderHorizon: { ageMa: 1004, twoSigmaMa: 0.2 }, youngerHorizon: { ageMa: 1000, twoSigmaMa: 0.2 }, cyclesCounted: 10 }, 405.6, 1);
check('a shorter rock period reads a heavier Sun', shorter.mu > 1, `${shorter.mu}`);
const byX = invertCountBracket({ olderHorizon: { ageMa: 1004, twoSigmaMa: 0.2 }, youngerHorizon: { ageMa: 1000, twoSigmaMa: 0.2 }, cyclesCounted: 10 }, 405.6, 2);
check('the exponent halves the log-response', Math.abs(Math.log(byX.mu) * 2 - Math.log(shorter.mu)) < 1e-12, `${byX.mu} vs ${shorter.mu}`);
check('the count term is its own σ', shorter.sigmaCount > 0 && shorter.sigmaWithCount > shorter.sigma, `${shorter.sigmaCount}`);

// ── the line ──
const kappa = 9.3e-14;
const rows = [500, 1400, 2480, 3300].map((ageMa) => ({ ageMa, mu: 1 + kappa * ageMa * 1e6, sigma: 0.05 }));
const fit = fitMuSlopeThroughOrigin(rows);
check('the line recovers a planted slope', Math.abs(fit.kappaPerYr - kappa) < 1e-24, `${fit.kappaPerYr}`);
const swtt = rows.reduce((s, r) => s + (r.ageMa * 1e6) ** 2 / 0.0025, 0);
check('the slope σ is 1/√Σwt²', Math.abs(fit.sigmaPerYr / (1 / Math.sqrt(swtt)) - 1) < 1e-12, `${fit.sigmaPerYr} vs ${1 / Math.sqrt(swtt)}`);
check('χ² ≡ 0 on exact rows', fit.chi2 < 1e-20, `${fit.chi2}`);

// ── the massive-young-Sun shape ──
const A = { initialMassRatio: 1.026, holdGyr: 2.3, solarAgeGyr: 4.57 };
check('MYS shape is 1 inside the hold', massiveYoungSunMuAtAgeMa(2000, A) === 1, `${massiveYoungSunMuAtAgeMa(2000, A)}`);
check('MYS shape is the initial mass at the birth', Math.abs(massiveYoungSunMuAtAgeMa(4570, A) - 1.026) < 1e-12, `${massiveYoungSunMuAtAgeMa(4570, A)}`);
check('MYS shape rises between', massiveYoungSunMuAtAgeMa(3435, A) > 1 && massiveYoungSunMuAtAgeMa(3435, A) < 1.026, `${massiveYoungSunMuAtAgeMa(3435, A)}`);

// ── refusals ──
let threw = 0;
try { invertCountBracket({ olderHorizon: { ageMa: 1000, twoSigmaMa: 1 }, youngerHorizon: { ageMa: 1004, twoSigmaMa: 1 }, cyclesCounted: 10 }, 405.6, 1); } catch { threw++; }
try { invertCountBracket({ olderHorizon: { ageMa: 1004, twoSigmaMa: 1 }, youngerHorizon: { ageMa: 1000, twoSigmaMa: 1 }, cyclesCounted: 0 }, 405.6, 1); } catch { threw++; }
check('reversed horizons and a zero count are refused', threw === 2, `${threw} of 2 threw`);

if (failures.length) {
  console.error(`✗ mu-count-bracket: ${failures.length} failure(s)`);
  for (const m of failures) console.error('  ' + m);
  process.exit(1);
}
console.log(`✓ mu-count-bracket: the Kuruman block ≡ W5 at three slopes (bit-exact), the law's sense, the line through the origin, the massive-young-Sun shape, the refusals`);
