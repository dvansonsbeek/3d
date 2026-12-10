/**
 * The screenshot set — a fixed set of views × epochs rendered headlessly from the built bundle, for the owner's
 * eye. NOT a gate: the only assertion is that the page raised no error while rendering them (plan 59 C).
 *
 * WHY. Every browser gate asserts numbers; the owner's reports of this autumn ("the sky is more or less empty at
 * 1.1 Myr", "the stars close by are not in the spiral", "the labels are no longer available") were all VISUAL, and
 * the only oracle for visual plausibility is a person looking. This routine renders the same views at the same
 * epochs on every CI run and uploads them as a run artifact (`screenshots-<sha>`, 30 days), so a change that moves
 * the picture is seen beside the commit that moved it instead of weeks later by chance.
 *
 *   node test/browser/screenshot-set.mjs [--out screenshots]     (~1 min; writes <out>/<view>-<epoch>.png + manifest.json)
 *   npm run shots:set
 *
 * The set: three views — the inner system from above the Sun, the Earth from the Sun's side with the Moon's orbit
 * in frame, the Moon from the Sun's side — placed through the camera hooks the sky and perihelion gates use
 * (`restoreFocus`, `placeCamera`, `zoomToBody`; the scene unit is 1/100 AU), at seven epochs from today to the
 * genesis edge, entered through the clock hooks the surface-rows gate uses (`enterDateTime`, `enterYearOfDate` —
 * the scene's own position, where `setEpochByAge` moves only the f(Y) epoch). Add a row by adding to EPOCHS or
 * VIEWS — the manifest names every file.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openSimulator } from './harness.mjs';

const outArg = process.argv.indexOf('--out');
const OUT = outArg >= 0 ? process.argv[outArg + 1] : 'screenshots';
mkdirSync(OUT, { recursive: true });

/** The scene's clock entries: a civil date on UT, or a year of date with its day (the surface-rows gate's forms). */
const EPOCHS = [
  { tag: 'j2000', date: '2000-06-21' },
  { tag: '10kyr', year: '-8000 d172' },
  { tag: '1Ma', year: '-998000 d172' },
  { tag: '100Ma', year: '-99998000 d172' },
  { tag: '400Ma', year: '-399998000 d172' },
  { tag: '2460Ma', year: '-2459998000 d172' },
  { tag: '4400Ma', year: '-4399998000 d172' },
];
/** The views, as camera placements in scene units (100 units = 1 AU). */
const VIEWS = [
  { tag: 'system', place: (T) => { T.restoreFocus('Sun'); return T.placeCamera([0.15, 1, 0.35], 480); } },
  { tag: 'earth', place: (T) => T.zoomToBody('Earth', 0.7, 'sun') },
  { tag: 'moon', place: (T) => T.zoomToBody('Moon', 0.09, 'sun') },
];

const sim = await openSimulator();
await sim.page.setViewportSize({ width: 1280, height: 800 });
await sim.page.waitForFunction(() => window.__test__ && window.__test__.enterYearOfDate && window.__test__.zoomToBody, null, { timeout: 90_000 });

const manifest = [];
for (const e of EPOCHS) {
  await sim.page.evaluate((e) => { const T = window.__test__; if (e.year) T.enterYearOfDate(e.year, '00:00:00'); else T.enterDateTime(e.date, '00:00:00'); }, e);
  await sim.page.waitForTimeout(1200);
  for (const v of VIEWS) {
    const placed = await sim.page.evaluate((src) => new Function('T', `return (${src})(T)`)(window.__test__), v.place.toString());
    await sim.page.waitForTimeout(1500);
    const file = `${v.tag}-${e.tag}.png`;
    await sim.page.screenshot({ path: join(OUT, file) });
    const label = await sim.page.evaluate(() => { const T = window.__test__; return T.sceneDateLabel && T.scenePos ? T.sceneDateLabel(T.scenePos()) : null; });
    manifest.push({ file, view: v.tag, epoch: e.year || e.date, sceneLabel: label, placed });
    console.log(`shot  ${file}  (${label ?? '?'})`);
  }
}
await sim.page.evaluate(() => { const T = window.__test__; T.enterDateTime('2000-06-21', '00:00:00'); T.restoreFocus('Sun'); });
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), viewport: '1280x800', shots: manifest }, null, 2) + '\n');
const errors = sim.errors.slice();
await sim.dispose();
console.log(`\n${manifest.length} screenshots in ${OUT}/ (manifest.json beside them); page errors: ${errors.length}`);
for (const err of errors.slice(0, 5)) console.log('  ' + err);
process.exit(errors.length ? 1 : 0);
