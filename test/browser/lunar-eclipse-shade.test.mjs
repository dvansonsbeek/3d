/**
 * LUNAR-ECLIPSE-SHADE GATE (doc 111 §1.65) — the Moon's drawn darkening in the Earth's shadow
 * rides the umbral CONE the finder classifies with, not the shadow map's cylinder.
 *
 * Born from the owner's look at the 2026-08-28 eclipse: the canon and the model's finder say a
 * partial eclipse of umbral magnitude 0.93, the scene drew the Moon wholly covered. The cause: the
 * Moon received Three.js's DirectionalLight shadow — parallel rays, a cylinder of the Earth's full
 * radius (6,371 km) where the umbra at the Moon's distance is 4,718 km — so every eclipse above
 * magnitude ~0.5 looked total and the penumbra did not exist. The shade shell now reads
 * lunarShadowGeometry (ONE home, Danjon's 1/85) from the scene's own Sun–Earth–Moon positions.
 *
 * Rows, at the Node finder's own greatest-eclipse instant of 2026-08-28 (jumped through the hook):
 *   1. the Moon is behind the Earth on the shadow axis;
 *   2. the drawn umbra radius is the cone's (within 2 % of the formula's radius at that distance);
 *   3. the drawn coverage implies the finder's umbral magnitude within 0.03;
 *   4. the new Moon of 2026-08-12 (the total solar eclipse: the Moon AHEAD of the Earth) is not shaded;
 *   5. the page came up without errors.
 *
 * FAIL-PROVEN: ESSRT_LUNAR_SHADE_PLANT=1 flips the scene's lunarShadeUseCylinder switch — the shell
 * draws with the shadow map's cylinder radius and rows 2 and 3 go red (magnitude 1.4 against 0.93).
 *
 *   node test/browser/lunar-eclipse-shade.test.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSimulator } from './harness.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const P = require('@essrt/physics');
const PLANT = process.env.ESSRT_LUNAR_SHADE_PLANT === '1';

// the Node finder's own event: the 2026-08-28 partial lunar eclipse (NASA: umbral magnitude 0.930)
const model = P.createModel(undefined, { secularSeriesArtifact: JSON.parse(readFileSync(join(ROOT, 'data/nbody-secular-series.json'), 'utf8')) });
const [ev] = model.eclipse.findLunarInRange(2461270, 2461290);
if (!ev || ev.type !== 'Partial') { console.log('FAIL  the Node finder does not place the 2026-08-28 partial eclipse'); process.exit(1); }
// the bodies' sizes the scene reads (astro-reference.json, the one source of the diameters)
const D = JSON.parse(readFileSync(join(ROOT, 'public/input/astro-reference.json'), 'utf8')).bodyDiametersKm;
const K = { rEarthMetres: (D.earth / 2) * 1000, moonDiameterKm: D.moon, sunDiameterKm: D.sun };
const NEW_MOON_JD = 2461265.240;   // 2026-08-12 17:46 UT, the total solar eclipse

let fail = 0;
const check = (label, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!ok) fail++; };
const sim = await openSimulator();
try {
  if (PLANT) await sim.page.evaluate(() => window.__test__.lunarShadeUseCylinder(true));
  const s = await sim.page.evaluate((jd) => window.__test__.lunarShadeAt(jd), ev.jd);
  check('the Moon is behind the Earth on the shadow axis at greatest eclipse', !!(s && s.behindEarth), JSON.stringify(s));
  // the cone's radius at the SCENE's Moon distance, from the one home — the shell must have read the same function
  const G = P.lunarShadowGeometry(ev.moonDistance_km, 1.0103 * 149597870.7, K);
  const coneUmbraKm = ev.moonDistance_km * Math.tan(G.umbraR * Math.PI / 180);
  check(`the drawn umbra is the cone's radius (${s ? s.umbraRKm.toFixed(0) : '—'} km; the formula ${coneUmbraKm.toFixed(0)} km; the shadow map's cylinder would be 6,371 km)`,
    !!s && Math.abs(s.umbraRKm - coneUmbraKm) / coneUmbraKm < 0.02);
  check(`the drawn coverage implies the finder's umbral magnitude (${s ? s.impliedMagnitude.toFixed(3) : '—'} against ${ev.magnitudeUmbral.toFixed(3)}; the Moon's centre ${s ? s.offsetKm.toFixed(0) : '—'} km off the axis)`,
    !!s && Math.abs(s.impliedMagnitude - ev.magnitudeUmbral) < 0.03);
  const n = await sim.page.evaluate((jd) => window.__test__.lunarShadeAt(jd), NEW_MOON_JD);
  check('the new Moon of 2026-08-12 is ahead of the Earth on the axis and carries no shade', !!(n && n.behindEarth === false && n.impliedMagnitude === 0), JSON.stringify(n));
  check('page came up without errors', sim.errors.length === 0, sim.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('suite ran to completion', false, String((e && e.stack) || e));
} finally {
  await sim.dispose();
}
if (PLANT) console.log('(planted: the shade drawn with the shadow map\'s cylinder radius)');
console.log(fail ? `LUNAR-ECLIPSE-SHADE: ${fail} FAIL` : 'LUNAR-ECLIPSE-SHADE: ALL PASS');
process.exit(fail ? 1 : 0);
