/**
 * RISE-SET-PANEL GATE (plan 66 C) — the Tools › Analysis "Rise & set at a place" panel shows what the
 * observer tier answers: every field the panel formats (UT, local mean time, civil) is read back through
 * the hook beside the JD it came from and compared with the Node package's riseSetAtDay on the same
 * seated model inputs, at the same local mean day and place.
 *
 * Rows, with the scene's clock jumped to 2026-06-21 12:00 UT through the hook:
 *   1. Greenwich (51.4778° N, 0°): both bodies answered; the Sun's state normal; every instant within
 *      TOL_S of the Node tier's; every UT string ≡ HH:MM:SS of its JD; local mean time ≡ UT at λ = 0;
 *      the civil column ≡ UT + the typed offset;
 *   2. Babylon (44.42° E) with the typed offset 3 h: local mean time = UT + 2:57:44 on every instant,
 *      the civil column = UT + 3 h; the local mean day holds the scene's instant;
 *   3. Tromsø on the same day: the Sun always-up (no rise, no set, a transit); the table says so;
 *   4. the −382 Dec 23 day at Babylon (the clock jumped there): the Moon sets before the Sun rises,
 *      as doc 102's eclipse record requires; a day at −9000 reads the era refusal, not a table;
 *   5. the panel's table text carries the rows the state carries (the DOM is what the state says);
 *   6. the page came up without errors.
 *
 * FAIL-PROVEN: ESSRT_RISE_SET_PANEL_PLANT=1 compares the panel against the Node tier one minute later —
 * every instant row goes red.
 *
 *   node test/browser/rise-set-panel.test.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSimulator } from './harness.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const P = require('@essrt/physics');
const PLANT = process.env.ESSRT_RISE_SET_PANEL_PLANT === '1';
const PLANT_SHIFT_DAYS = PLANT ? 60 / 86400 : 0;
/** the browser's model is seated on the banks, the Node one here too — the two instruments bisect to 0.1 s each */
const TOL_S = 2;

const rd = (f) => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const model = P.createModel(undefined, {
  secularSeriesArtifact: rd('data/nbody-secular-series.json'),
  spinCheckpointsArtifact: rd('data/spin-axis-checkpoints.json'),
  lunarCheckpointsArtifact: rd('data/lunar-cumulative-checkpoints.json'),
});
const hms = (h) => { const s = ((Math.round(h * 3600) % 86400) + 86400) % 86400; return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

let fail = 0;
const check = (label, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!ok) fail++; };

/** Compare one panel state with the Node tier at the state's own day and place. */
function compareWithNode(label, s) {
  if (!s || s.refused) { check(`${label}: the panel answered`, false, JSON.stringify(s).slice(0, 200)); return; }
  let worst = 0, n = 0, stringBad = 0;
  for (const body of ['sun', 'moon']) {
    const node = P.riseSetAtDay(model, s.jdUTStart, s.latDeg, s.lonDeg, body);
    const panel = s.bodies[body];
    if (!panel) { check(`${label}: ${body} answered`, false); continue; }
    check(`${label}: ${body} state ${panel.state} ≡ the Node tier's ${node.state}`, panel.state === node.state);
    for (const ev of ['rise', 'set', 'transit']) {
      const a = panel[ev], b = node[ev];
      if (a === null && b === null) continue;
      if (a === null || b === null) { check(`${label}: ${body} ${ev} present on both sides`, false, `panel ${a && a.jdUT}, node ${b}`); continue; }
      const ds = Math.abs(a.jdUT - (b + PLANT_SHIFT_DAYS)) * 86400;
      worst = Math.max(worst, ds); n++;
      if (a.ut !== hms(P.utHours(a.jdUT)) || a.localMeanTime !== hms(P.localMeanTimeHours(a.jdUT, s.lonDeg)) || a.civil !== hms(P.utHours(a.jdUT) + s.civilOffsetHours)) stringBad++;
    }
  }
  check(`${label}: ${n} instants within ${TOL_S} s of the Node tier`, n > 0 && worst <= TOL_S, `worst ${worst.toFixed(2)} s`);
  check(`${label}: every UT / local mean / civil string is HH:MM:SS of its JD (λ/15 = ${(s.lonDeg / 15).toFixed(4)} h, offset ${s.civilOffsetHours} h)`, stringBad === 0, `${stringBad} bad`);
}

const sim = await openSimulator();
try {
  await sim.page.waitForFunction(() => window.__test__ && window.__test__.riseSetPanel && window.__test__.enterJulianDay, null, { timeout: 60000 });
  const JD_2026_06_21_NOON = P.calendarToJD(2026, 6, 21, 0.5);
  const run = (jd, lat, lon, off, site) => sim.page.evaluate(async ({ jd, lat, lon, off, site }) => {
    const T = window.__test__;
    T.enterJulianDay(jd);
    T.riseSetPanel.open();
    T.riseSetPanel.set(lat, lon, off, site);
    await new Promise((r) => setTimeout(r, 400));
    return { state: T.riseSetPanel.state(), text: T.riseSetPanel.tableText(), visible: !!document.querySelector('#riseSetPanel.visible') };
  }, { jd, lat, lon, off, site });

  // 1. Greenwich
  const gw = await run(JD_2026_06_21_NOON, 51.4778, 0, 0, 'Greenwich');
  check('the panel opens and is visible', gw.visible);
  check('Greenwich: the local mean day holds the scene instant', gw.state && gw.state.jdUTStart <= gw.state.jdUT && gw.state.jdUT < gw.state.jdUTStart + 1 && gw.state.localDate === '2026-06-21', gw.state && `${gw.state.localDate} / ${gw.state.sceneDate}`);
  compareWithNode('Greenwich 2026-06-21', gw.state);
  check('Greenwich: local mean time ≡ UT at λ = 0', gw.state && gw.state.bodies.sun.rise && gw.state.bodies.sun.rise.ut === gw.state.bodies.sun.rise.localMeanTime);

  // 2. Babylon with a typed civil offset of 3 h
  const bab = await run(JD_2026_06_21_NOON, 32.5364, 44.4209, 3, 'Babylon');
  compareWithNode('Babylon 2026-06-21 (offset 3 h)', bab.state);
  if (bab.state && bab.state.bodies.sun.rise) {
    const r = bab.state.bodies.sun.rise;
    check(`Babylon: local mean time = UT + 2:57:44 and civil = UT + 3 h (${r.ut} → ${r.localMeanTime} / ${r.civil})`,
      r.localMeanTime === hms(P.utHours(r.jdUT) + 44.4209 / 15) && r.civil === hms(P.utHours(r.jdUT) + 3));
  }

  // 3. Tromsø: the Sun always up
  const tr = await run(JD_2026_06_21_NOON, 69.6492, 18.9553, 1, 'Tromsø');
  const trs = tr.state && tr.state.bodies.sun;
  check('Tromsø 2026-06-21: the Sun is always up (no rise, no set, a transit) and the table says so', !!trs && trs.state === 'always-up' && trs.rise === null && trs.set === null && trs.transit !== null && /always above the horizon/.test(tr.text || ''), trs && trs.state);
  compareWithNode('Tromsø 2026-06-21', tr.state);

  // 4. the −382 Dec 23 day at Babylon; a day at −9000 refused
  const JD_382 = 1581888.7102;   // 05:02 UT, the canon's instant as UT
  const ancient = await run(JD_382, 32.5364, 44.4209, 3, 'Babylon');
  const am = ancient.state && ancient.state.bodies.moon, as = ancient.state && ancient.state.bodies.sun;
  check(`Babylon −382 Dec 23: the Moon sets (${am && am.set && am.set.ut} UT) before the Sun rises (${as && as.rise && as.rise.ut} UT) — doc 102's record`,
    !!am && !!as && am.set !== null && as.rise !== null && am.set.jdUT < as.rise.jdUT && ancient.state.localDate === '−0382-12-23', ancient.state && ancient.state.localDate);
  compareWithNode('Babylon −382 Dec 23', ancient.state);
  const deep = await run(P.calendarToJD(-9000, 6, 1, 0.5), 32.5364, 44.4209, 3, 'Babylon');
  check('a day at −9000 reads the era refusal, not a table', !!deep.state && typeof deep.state.refused === 'string' && /-8000\.\.12000/.test(deep.state.refused) && /8000/.test(deep.text || ''), deep.state && String(deep.state.refused).slice(0, 80));

  // 5. the DOM carries the state's rows (back at Greenwich)
  const again = await run(JD_2026_06_21_NOON, 51.4778, 0, 0, 'Greenwich');
  const sunRise = again.state && again.state.bodies.sun.rise;
  check('the table text carries the Sun\'s rise and set strings the state carries', !!sunRise && (again.text || '').includes(sunRise.ut) && (again.text || '').includes(again.state.bodies.sun.set.ut) && /Sun/.test(again.text) && /Moon/.test(again.text));
  await sim.page.evaluate(() => window.__test__.riseSetPanel.close());
  const closed = await sim.page.evaluate(() => !!document.querySelector('#riseSetPanel.visible'));
  check('the panel closes', closed === false);

  // 6.
  check('page came up without errors', sim.errors.length === 0, sim.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('suite ran to completion', false, String((e && e.stack) || e));
} finally {
  await sim.dispose();
}
if (PLANT) console.log('(planted: the Node tier read one minute later)');
console.log(fail ? `RISE-SET-PANEL: ${fail} FAIL` : 'RISE-SET-PANEL: ALL PASS');
process.exit(fail ? 1 : 0);
