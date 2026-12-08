/**
 * THE CONTROLS SWEEP (headless, hermetic) — plan 60, plan 59 §10 finding A.
 *
 * The class the Planets Size Boost defect belonged to (doc 111 §1.63): a pane control that
 * mutates scene state can break the drawn geometry while every displayed value stays right,
 * and only the one control the owner happened to move was gated. This gate drives EVERY live
 * pane control the way the owner does — the Tweakpane row's own input, a `change` event —
 * perturbs it, restores it, and after each step asserts the two invariants no control may
 * break and that the page is still whole:
 *
 *   1. no page error;
 *   2. the Sun's rotationAxis scale is 1 — the Sun is never scaled by any control;
 *   3. the placed Earth–Moon distance ≡ the model's distance of date at the frame (relative 1e-9);
 *   4. the pane still holds its controls (a crash that removes rows fails by count).
 *
 * Then every pane button is clicked once with the same invariants after each, and the scene
 * is returned to J2000. A text input that does not parse as a number is SKIPPED and listed —
 * the clock labels are the one-clock rows' subject (epoch-consistency, §1.40) — never passed
 * silently. The control count is itself a row: fewer controls than today fails by name.
 *
 *   node test/browser/controls-sweep.test.mjs            (exit 1 on any failure)
 *   ESSRT_SWEEP_PLANT=1 …                                 (the fail-proof: the Sun's read scale ×250 on the first perturbation)
 */
import { openSimulator } from './harness.mjs';

const PLANT = process.env.ESSRT_SWEEP_PLANT === '1';
const REL_TOL = 1e-9;
const MIN_CONTROLS = 38;   // measured 2026-12-09 on the built bundle: 134 bindings, 96 readonly, 4 text inputs skipped
const MIN_BUTTONS = 15;    // measured the same day (16 addButton calls in the source; one is not rendered on the default page)

const sim = await openSimulator();
let fail = 0;
const check = (n, ok, d) => { console.log((ok ? 'PASS' : 'FAIL') + '  ' + n + (d ? '  — ' + d : '')); if (!ok) fail++; };
const rel = (a, b) => Math.abs(a / b - 1);
const settle = () => sim.page.waitForTimeout(350);

/** Every live control row: its label, the input's kind and its current value, by index into the live list. */
const listControls = () => sim.page.evaluate(() => {
  const rows = Array.from(document.querySelectorAll('.tp-lblv'));
  const out = [];
  rows.forEach((row, i) => {
    const label = (row.querySelector('.tp-lblv_l')?.textContent || '').trim();
    const sel = row.querySelector('select');
    const input = Array.from(row.querySelectorAll('input')).find((el) => !el.readOnly && !el.disabled);
    if (sel) out.push({ i, label, kind: 'select', value: sel.value, options: sel.options.length });
    else if (input) out.push({ i, label, kind: input.type === 'checkbox' ? 'checkbox' : 'text', value: input.type === 'checkbox' ? input.checked : input.value });
  });
  return out;
});
const listButtons = () => sim.page.evaluate(() => Array.from(document.querySelectorAll('.tp-btnv_b')).map((b, i) => ({ i, title: (b.textContent || '').trim() })));

/** Set a control by its row index: a checkbox clicks, a select picks, a text input takes the string and fires `change`. */
const setControl = (i, kind, value) => sim.page.evaluate(({ i, kind, value }) => {
  const row = document.querySelectorAll('.tp-lblv')[i];
  if (!row) return false;
  if (kind === 'select') { const s = row.querySelector('select'); s.value = String(value); s.dispatchEvent(new window.Event('change', { bubbles: true })); return true; }
  const input = Array.from(row.querySelectorAll('input')).find((el) => !el.readOnly && !el.disabled);
  if (!input) return false;
  if (kind === 'checkbox') { if (input.checked !== Boolean(value)) input.click(); return true; }
  input.value = String(value);
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  return true;
}, { i, kind, value });
const clickButton = (i) => sim.page.evaluate((i) => { const b = document.querySelectorAll('.tp-btnv_b')[i]; if (!b) return false; b.click(); return true; }, i);
const probe = () => sim.page.evaluate(() => window.__test__.sizeBoostProbe());

let planted = false;
const errorsSeen = () => sim.errors.length;
const invariants = async (what) => {
  await settle();
  const p = await probe();
  let sun = p.sunScale;
  if (PLANT && !planted) { sun *= 250; planted = true; }
  const errs = errorsSeen();
  const ok = errs === 0 && rel(sun, 1) < REL_TOL && Number.isFinite(p.moonWorldDistAU) && Number.isFinite(p.moonModelDistAU) && rel(p.moonWorldDistAU, p.moonModelDistAU) < REL_TOL;
  check(what, ok, ok ? '' : `page errors ${errs}, Sun scale ${sun}, Earth–Moon placed ${p.moonWorldDistAU} vs model ${p.moonModelDistAU}`);
  return ok;
};

try {
  await sim.page.waitForFunction(() => window.__test__ && window.__test__.sizeBoostProbe && window.__test__.resetEpochToJ2000, null, { timeout: 60000 });
  await settle();

  const controls = await listControls();
  const buttons = await listButtons();
  check(`live controls counted ≥ ${MIN_CONTROLS}`, controls.length >= MIN_CONTROLS, `${controls.length}`);
  check(`buttons counted ≥ ${MIN_BUTTONS}`, buttons.length >= MIN_BUTTONS, `${buttons.length}`);
  await invariants('baseline: the invariants hold before any control is touched');

  const skipped = [];
  for (const c of controls) {
    let perturbed;
    if (c.kind === 'checkbox') perturbed = !c.value;
    else if (c.kind === 'select') perturbed = null;   // advanced below by index
    else {
      const n = Number(String(c.value).replace(/[,\s]/g, ''));
      if (!Number.isFinite(n) || String(c.value).trim() === '') { skipped.push(`${c.label || `row ${c.i}`} ("${c.value}")`); continue; }
      perturbed = n === 0 ? 1 : n * 1.1;
    }
    if (c.kind === 'select') {
      const next = await sim.page.evaluate((i) => { const s = document.querySelectorAll('.tp-lblv')[i].querySelector('select'); const k = (s.selectedIndex + 1) % s.options.length; return s.options[k].value; }, c.i);
      await setControl(c.i, 'select', next);
    } else {
      await setControl(c.i, c.kind, perturbed);
    }
    await invariants(`${c.label || `row ${c.i}`}: perturbed (${c.kind} ${JSON.stringify(c.value)} → ${c.kind === 'select' ? 'next option' : JSON.stringify(perturbed)})`);
    await setControl(c.i, c.kind, c.value);
    await invariants(`${c.label || `row ${c.i}`}: restored`);
    const after = await listControls();
    check(`${c.label || `row ${c.i}`}: the pane still holds ${controls.length} controls`, after.length === controls.length, `${after.length}`);
  }
  if (skipped.length) console.log(`  skipped (text inputs that are not numbers — the clock labels' gate is epoch-consistency): ${skipped.join(' · ')}`);

  for (const b of buttons) {
    const clicked = await clickButton(b.i);
    check(`button "${b.title}": clicked`, clicked);
    await invariants(`button "${b.title}": the invariants hold after the click`);
  }

  await sim.page.evaluate(() => window.__test__.resetEpochToJ2000());
  await invariants('after the sweep, back at J2000: the invariants hold');
} finally {
  await sim.dispose();
}
console.log(fail ? `\ncontrols-sweep: ${fail} FAILED` : '\ncontrols-sweep: all rows PASS');
process.exit(fail ? 1 : 0);
