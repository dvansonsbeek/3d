/**
 * DEV-BUILD SMOKE (plan 59's audit, finding D; doc 111 §1.48: the dev build is another bundler
 * mode). Parcel's development bundling — no scope hoisting, no minification — once split the orbit
 * worker's physics modules into a shared bundle the worker never loaded: the worker died at its
 * first line, the sky's load never resolved, every sprite sat at the origin, and every gate on the
 * production build stayed green. The fix (`disableSharedBundles` on the default bundler) had no
 * test. This gate builds the bundle the way the dev server bundles it (`--no-scope-hoist
 * --no-optimize`; the HMR runtime is the one difference), serves it through the harness
 * (ESSRT_DIST_DIR) and reads two rows: the page comes up without a page or console error; the
 * orbit worker is present and has answered, the sky settled.
 *
 * FAIL-PROVEN: ESSRT_DEV_SMOKE_PLANT=1 deletes the built worker bundle before the page opens —
 * the worker errors, the sky hands the orbits to the main thread with a console error, and both
 * rows go red.
 *
 *   node test/browser/dev-build-smoke.test.mjs      (~3 s build + the page)
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const DIST = join(ROOT, 'dist-dev-smoke');
const PLANT = process.env.ESSRT_DEV_SMOKE_PLANT === '1';

const t0 = Date.now();
rmSync(DIST, { recursive: true, force: true });
execFileSync(join(ROOT, 'node_modules/.bin/parcel'),
  ['build', 'src/index.html', '--dist-dir', DIST, '--public-url', './', '--no-scope-hoist', '--no-optimize', '--cache-dir', '.parcel-cache-dev-smoke'],
  { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
execFileSync(process.execPath, [join(ROOT, 'tools/copy-refdata.mjs'), DIST], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
const builtSeconds = ((Date.now() - t0) / 1000).toFixed(1);
if (PLANT) for (const f of readdirSync(DIST)) if (/^sky-orbits-worker\..*\.js$/.test(f)) unlinkSync(join(DIST, f));

process.env.ESSRT_DIST_DIR = DIST;
const { openSimulator } = await import('./harness.mjs');

let fail = 0;
const check = (label, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!ok) fail++; };
const sim = await openSimulator();
try {
  await sim.page.waitForFunction(() => window.__test__.skySettled(), null, { timeout: 60000 }).catch(() => {});
  const s = await sim.page.evaluate(() => { const S = window.__test__.skyState(); return { present: S.worker.present, updates: S.worker.updates, settled: S.settled }; });
  check(`the dev-mode bundle (no scope hoisting, no minification; built in ${builtSeconds} s) comes up without a page or console error`,
    sim.errors.length === 0, sim.errors.slice(0, 3).join(' | '));
  check('the orbit worker is present and has answered; the sky settled', s.present === true && s.updates > 0 && s.settled === true, JSON.stringify(s));
} catch (e) {
  check('suite ran to completion', false, String((e && e.stack) || e));
} finally {
  await sim.dispose();
}
if (PLANT) console.log('(planted: the worker bundle deleted from the dev build)');
console.log(fail ? `DEV-BUILD-SMOKE: ${fail} FAIL` : 'DEV-BUILD-SMOKE: ALL PASS');
process.exit(fail ? 1 : 0);
