/**
 * Planets Size Boost gate (headless, hermetic) — doc 111 §1.63.
 *
 * BORN FROM the owner's report (2026-12-06): "The sun gets boost as well.
 * The Moon gets — besides a size boost — a distance boost as well." Measured
 * on the pre-fix build through the slider's own pane input: the Sun's
 * rotationAxis scaled ×250 with the planets (nothing excluded it: the Sun
 * carries no `isNotPhysicalObject` flag), and the Earth–Moon distance of the
 * placed meshes went 0.0026987 → 0.6746724 AU (×250 exactly) because the
 * Moon override mapped its geocentric vector to world through
 * `earth.rotationAxis.matrixWorld`, which carries the Earth's boost scale;
 * the Moon's Planet Info distance row read the boosted value.
 *
 * The gate drives the slider the way the owner does — the Tweakpane text
 * input of the "Planets Size Boost" row, a `change` event — and reads
 * `sizeBoostProbe()` at 0, at 1 and back at 0:
 *
 *  1. SCALES — every planet's rotationAxis scale is 1 + t·249 (Mercury,
 *     the Earth, the Moon's own sphere), the Sun's stays 1 at every t.
 *  2. THE EARTH–MOON DISTANCE — the placed Moon's distance from the Earth
 *     ≡ the model's distance of date at every t (relative 1e-9), and the
 *     Planet Info distance (`moon.distAU`) reads the same.
 *  3. REVERSIBLE — back at 0 every scale is 1 and the distance unchanged.
 *
 * FAIL-PROVEN: ESSRT_BOOST_PLANT=1 expects the PRE-FIX behaviour (the Sun
 * at 250, the distance ×250) — red on the fixed build.
 */
import { openSimulator } from './harness.mjs';

const PLANT = process.env.ESSRT_BOOST_PLANT === '1';
const BOOST = 250;
const REL_TOL = 1e-9;
const LABEL = 'Planets Size Boost';

const sim = await openSimulator();
let fail = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS' : 'FAIL') + '  ' + n + (d ? '  — ' + d : '')); if (!ok) fail++; };
const rel = (a, b) => Math.abs(a / b - 1);

/** Set the slider through its pane row's text input (Tweakpane listens for `change`). */
const setSlider = (v) => sim.page.evaluate(({ v, LABEL }) => {
  const lbl = Array.from(document.querySelectorAll('.tp-lblv_l')).find((e) => e.textContent.trim() === LABEL);
  if (!lbl) return { found: false };
  const input = lbl.closest('.tp-lblv')?.querySelector('input');
  if (!input) return { found: true, input: false };
  input.value = String(v);
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  return { found: true, input: true };
}, { v, LABEL });
const probe = () => sim.page.evaluate(() => window.__test__.sizeBoostProbe());
const settle = () => sim.page.waitForTimeout(800);   // a few frames: the Moon override places the Moon per frame

try {
  await sim.page.waitForFunction(() => window.__test__ && window.__test__.sizeBoostProbe && window.__test__.paneBindingsDump, null, { timeout: 60000 });
  await settle();

  const rowsAt = async (t, expectSun, expectDistRatio) => {
    const p = await probe();
    const planet = 1 + t * (BOOST - 1);
    check(`t=${t}: slider value read back`, Math.abs(p.sliderValue - t) < 1e-12, `${p.sliderValue}`);
    check(`t=${t}: Mercury scale ${planet}`, rel(p.mercuryScale, planet) < REL_TOL, `${p.mercuryScale}`);
    check(`t=${t}: Earth scale ${planet}`, rel(p.earthScale, planet) < REL_TOL, `${p.earthScale}`);
    check(`t=${t}: Moon sphere scale ${planet}`, rel(p.moonScale, planet) < REL_TOL, `${p.moonScale}`);
    check(`t=${t}: Sun scale ${expectSun} (never boosted)`, rel(p.sunScale, expectSun) < REL_TOL, `${p.sunScale}`);
    const ratio = p.moonWorldDistAU / p.moonModelDistAU;
    check(`t=${t}: placed Earth–Moon distance ≡ model × ${expectDistRatio}`, rel(ratio, expectDistRatio) < REL_TOL,
      `placed ${p.moonWorldDistAU.toFixed(9)} AU, model ${p.moonModelDistAU.toFixed(9)} AU, ratio ${ratio.toFixed(6)}`);
    check(`t=${t}: Planet Info distance ≡ the placed Moon's`, rel(p.moonDistAU, p.moonWorldDistAU) < REL_TOL, `${p.moonDistAU}`);
  };

  await rowsAt(0, 1, 1);

  const set1 = await setSlider(1);
  check('the pane row exists and takes input', set1.found && set1.input, JSON.stringify(set1));
  await settle();
  await rowsAt(1, PLANT ? BOOST : 1, PLANT ? BOOST : 1);

  await setSlider(0);
  await settle();
  await rowsAt(0, 1, 1);
} finally {
  await sim.dispose();
}
console.log(fail ? `\nsize-boost: ${fail} FAILED` : '\nsize-boost: all rows PASS');
process.exit(fail ? 1 : 0);
