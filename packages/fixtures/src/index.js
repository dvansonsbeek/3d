/**
 * @essrt/fixtures — golden masters: what the tree does TODAY, pinned bit-exact
 * (regression/; see README.md). Re-recorded only with an intended behaviour
 * change, said so in the commit message.
 *
 * JSON is read at call time rather than imported, so consumers do not need
 * import-attributes support and a stale fixture cannot be baked into a bundle.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('../', import.meta.url));

const read = (/** @type {string} */ rel) =>
  JSON.parse(readFileSync(join(DIR, rel), 'utf8'));

/** @returns {Record<string, number>} what `tools/lib` produces today. */
export const toolsLibRegression = () => read('regression/tools-lib.json').values;

/** @returns {Record<string, number>} what `src/script.js` produces today, at J2000. */
export const scriptJsRegression = () => read('regression/script-js.json').values;

/**
 * The cross-runtime class, ONE home for the two gates that compare the browser's
 * recorded values with Node's on a Myr-deep chain (packages/physics/test/
 * layer1-identity.test.mjs, test/cross-engine.test.mjs's deep lodReal probes).
 * Bit-exact holds within one runtime; Chromium's V8 and Node's differ at the
 * last bit of the transcendental Math functions on 5–15 % of arguments
 * (tools/explore/runtime-math-fingerprint.mjs prints the engine pair it
 * compares), and a Myr-long chain carries that to 1–2 ULP of a day or a JD —
 * measured 1 ULP on the +5 Myr day on 2026-12-29 (doc 111 §1.29's corollary).
 * Four ULP is the class with room; a spelling defect reads thousands.
 */
export const CROSS_RUNTIME_DEEP_ULPS = 4;
