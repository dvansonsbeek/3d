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
