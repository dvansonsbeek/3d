#!/usr/bin/env node
/**
 * THE GATE CHAIN, RUN IN PARALLEL — the ONE list stays in package.json.
 *
 *   npm run check                      # = node tools/run-check.mjs check:steps
 *   node tools/run-check.mjs <script>  # any `a && b && c` npm script, run as independent steps
 *   npm run check:steps                # the same list, serially (the plain npm chain — for a bisect)
 *
 * WHY THIS EXISTS (plan 62 E). `npm run check` is a `&&` chain of ~35 gates; three of them — the verify suite
 * (185 s), the fixtures (48 s), the sampler-purity test (47 s) — are independent single-threaded processes that
 * ran one after another on a 16-core box, so the chain cost 4.4 min locally and the owner, at seven commits a
 * day, waited ~50 min a day in series. Every member of the chain is a CHECK (nothing in it writes a tracked file:
 * the recorders and the docs writers run in their check mode here), so the members are independent and can run
 * together. The list is NOT copied here: this runner reads the named npm script from package.json, splits it on
 * `&&`, and runs each member through `npm run`, so the list has one home and `npm run check:steps` is the same
 * list serially.
 *
 * WHAT IT DOES. Up to `availableParallelism()` members run at once (the runner's cores; 4 on the GitHub runner,
 * 16 here), each with its stdout and stderr CAPTURED; a member's output is printed WHOLE, in the list's order, as
 * soon as it and every member before it have finished — so the log reads like the serial chain, never
 * interleaved. The first failure stops new members from starting; the running ones finish and are reported; the
 * exit code is 1 if any member failed, and the summary names the failed member(s) and the wall time.
 *
 * The browser tier (`npm run test:browser`) is NOT run beside this chain — the 2026-12-06 decision stands: its
 * perf gate reads wall clocks, and a parallel chain would move them.
 */

import { readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const scriptName = process.argv[2] || 'check:steps';
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const list = pkg.scripts && pkg.scripts[scriptName];
if (!list) { console.error(`run-check: package.json has no script "${scriptName}"`); process.exit(2); }

/** The members: `npm run X` → X; anything else runs as a shell command of its own. */
const members = list.split('&&').map((s) => s.trim()).filter(Boolean).map((s) => {
  const m = s.match(/^npm run (?:-s )?([\w:.-]+)$/);
  return m ? { label: `npm run ${m[1]}`, argv: ['npm', ['run', m[1]]] } : { label: s, argv: ['sh', ['-c', s]] };
});
const limit = Math.max(1, Math.min(availableParallelism(), Number(process.env.ESSRT_CHECK_JOBS) || Infinity));

console.log(`run-check: ${members.length} members of "${scriptName}", up to ${limit} at once\n`);
const t0 = Date.now();
/** @type {{ label: string, status: number | null, out: string, seconds: number }[]} */
const results = new Array(members.length);
let next = 0, running = 0, printed = 0, failed = 0, stopLaunching = false;

const flush = () => {
  while (printed < members.length && results[printed]) {
    const r = results[printed];
    process.stdout.write(r.out.endsWith('\n') ? r.out : r.out + '\n');
    console.log(`${r.status === 0 ? '✓' : '✗'} ${r.label}  (${r.seconds.toFixed(1)} s)\n`);
    printed++;
  }
};

await new Promise((resolve) => {
  const launch = () => {
    while (running < limit && next < members.length && !stopLaunching) {
      const i = next++;
      const m = members[i];
      running++;
      const t = Date.now();
      let out = '';
      const child = spawn(m.argv[0], m.argv[1], { cwd: ROOT, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
      child.stdout.on('data', (d) => { out += d; });
      child.stderr.on('data', (d) => { out += d; });
      child.on('close', (status) => {
        running--;
        results[i] = { label: m.label, status, out, seconds: (Date.now() - t) / 1000 };
        if (status !== 0) { failed++; stopLaunching = true; }
        flush();
        if (running === 0 && (next >= members.length || stopLaunching)) resolve(undefined);
        else launch();
      });
    }
  };
  launch();
});

const wall = ((Date.now() - t0) / 1000).toFixed(0);
const notRun = members.length - results.filter(Boolean).length;
if (failed) {
  console.log(`run-check: ${failed} member(s) FAILED after ${wall} s${notRun ? `; ${notRun} not started` : ''}:`);
  for (const r of results) if (r && r.status !== 0) console.log(`  ✗ ${r.label} (exit ${r.status})`);
  if (notRun) console.log(`  not started: ${members.slice(results.filter(Boolean).length).map((m) => m.label).join(', ')}`);
  process.exit(1);
}
console.log(`run-check: all ${members.length} members green in ${wall} s (the serial list is \`npm run ${scriptName}\`).`);
