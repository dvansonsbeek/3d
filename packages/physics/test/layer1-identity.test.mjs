/**
 * Layer 1 must reproduce what `src/script.js` puts in its mutable epoch globals.
 *
 * The comparison is against `packages/fixtures/regression/script-js.json`
 * `epoch@tMa.*` — values recorded FROM THE BROWSER, in headless Chromium, by
 * calling `setEpochByAge(t)` and reading the globals back. So this is not
 * layer1 versus another of my own implementations; it is layer1 versus the
 * thing that actually ships.
 *
 * That matters for B.3. Once the globals become a cache filled from Layer 1,
 * they must land on these same numbers — and this test says so BEFORE the
 * rewiring, not after.
 *
 * The deep epochs are compared at a measured ULP distance, not bit-exactly:
 * the browser's V8 and Node's differ at the last bit of transcendental Math
 * on 5–15 % of arguments (tools/explore/runtime-math-fingerprint.mjs,
 * 2026-09-22; doc 111 §1.29's cross-runtime corollary), and a Myr-deep chain
 * amplifies that — the +5 Myr day read 1 ULP apart on 2026-12-29 after a
 * forward-only change, having agreed by luck before. DEEP_ULPS is the class's
 * measured 1–2 ULP with room; a spelling defect reads thousands.
 *
 *   node packages/physics/test/layer1-identity.test.mjs
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createEpochPrimitives } from '../src/layer0/index.js';
import { createDerivedViews } from '../src/layer1/index.js';
import { CROSS_RUNTIME_DEEP_ULPS } from '../../fixtures/src/index.js';

const require = createRequire(import.meta.url);
// Runtime-assembled path: tools/lib is pre-migration and outside the typecheck
// scope. See the same note in layer0-identity.test.mjs.
const TOOLS_LIB = '../../../tools/lib/';
const DT = require(`${TOOLS_LIB}deep-time.js`);

const FIXTURE = new URL('../../fixtures/regression/script-js.json', import.meta.url);
const recorded = JSON.parse(readFileSync(FIXTURE, 'utf8')).values;

const L0 = createEpochPrimitives({ params: DT.EPOCH_PARAMS, moonDistanceMetresAtAge: DT.meanMoonDistanceMetresAtAge, lodSecondsAtAge: DT.dayLengthLaw.lodSecondsAtAge, siderealYearSecondsAtAge: DT.meanSiderealYearSecondsAtAge, tropicalYearSecondsAtAge: DT.meanTropicalYearSecondsAtAge });
const L1 = createDerivedViews({ primitives: L0 });

// Global name in script.js -> the Layer 0/1 view that must reproduce it.
const MAPPING = [
  // (plan 09 step 7b: the holisticyearLength / H rows — the unit, no longer an epoch state — are deleted)
  { global: 'meanlengthofday', view: L0.lodSeconds },
  { global: 'meansiderealyearlengthinSeconds', view: L0.siderealYearSeconds },
  { global: 'meansiderealyearlengthinDays', view: L1.siderealYearDays },
  { global: 'meansolaryearlengthinDays', view: L1.tropicalYearDays },
  // (plan 09 step 5d: the lattice route `siderealYearDaysViaLattice` — the
  // tropical year inverted through H/(H − 13) — left with the identity; the
  // tropical year of date is one equinox turn per T_p(t).)
];

// t = 0 is EXCLUDED, deliberately. Since B.3b, resetEpochToJ2000 restores the
// module-load SEEDS exactly, so epoch@0Ma.* records the fitted kinematic
// constants — while layer1's f(2000) is the deep-time CHAIN at J2000. The two
// differ by R1's fit-basis gap (118 ms on the sidereal year) until the Phase
// C/D refit closes it. Comparing them here would assert the wrong identity.
// The chain's own t=0 values are pinned elsewhere: the layer0 gate (12-epoch
// grid includes 0) and the tools-lib fixture (deeptime.H@0Ma, lod.meanAtAge0).
const EPOCHS_MA = [...new Set(
  Object.keys(recorded)
    .filter((k) => k.startsWith('epoch@'))
    .map((k) => Number(k.slice('epoch@'.length, k.indexOf('Ma.')))),
)].filter((t) => t !== 0);

/** The cross-runtime class (header), ONE home in @essrt/fixtures beside the goldens it qualifies. */
const DEEP_ULPS = CROSS_RUNTIME_DEEP_ULPS;
/** One ULP of a finite non-zero double. @param {number} x */
const ulpOf = (x) => 2 ** (Math.floor(Math.log2(Math.abs(x))) - 52);
/** The distance between two doubles in ULP of the recorded one. @param {number} got @param {number} want */
const ulpsBetween = (got, want) => Math.abs(got - want) / ulpOf(want);

let checked = 0, exact = 0;
/** @type {{key: string, want: number, got: number|null, ulps: number}[]} */
const drift = [];
for (const t of EPOCHS_MA) {
  const year = DT.EPOCH_PARAMS.epochYear - t * 1e6;
  for (const { global: g, view } of MAPPING) {
    const key = `epoch@${t}Ma.${g}`;
    if (!(key in recorded)) continue;
    checked += 1;
    const got = view(year);
    if (Object.is(got, recorded[key])) { exact += 1; continue; }
    const ulps = got === null || !Number.isFinite(got) ? Infinity : ulpsBetween(got, recorded[key]);
    if (ulps > DEEP_ULPS) drift.push({ key, want: recorded[key], got, ulps });
  }
}

console.log('LAYER 1 — vs the browser-recorded epoch globals');
console.log('='.repeat(74));
console.log(`  ${checked} comparisons across ${EPOCHS_MA.length} epochs — ${exact} bit-exact, the rest within ${DEEP_ULPS} ULP (the cross-runtime class)`);

for (const d of drift) {
  const got = d.got ?? NaN;
  const rel = d.want ? (got - d.want) / d.want : NaN;
  console.log(`\n  DRIFT ${d.key}`);
  console.log(`    browser ${d.want}`);
  console.log(`    layer1  ${d.got}`);
  console.log(`    delta   ${got - d.want}  (${rel.toExponential(3)} relative, ${d.ulps.toFixed(1)} ULP > ${DEEP_ULPS})`);
}
if (drift.length) {
  console.log(`\nFAIL — ${drift.length} drifted.`);
  process.exit(1);
}
console.log(`\nPASS — layer1 reproduces the browser globals (${exact}/${checked} bit-exact, none beyond ${DEEP_ULPS} ULP).`);
