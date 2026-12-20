#!/usr/bin/env node
/**
 * Plan 69 F2's follow-up: the GIA-only present rate's posterior fitter lives in @essrt/fitting
 * (packages/fitting/src/gia-rate-posterior.cjs). Shim keeps the documented CLI path; `--write` passes through.
 *
 *   node tools/fit/gia-rate-posterior.js            # the profile scan and the posterior, printed
 *   node tools/fit/gia-rate-posterior.js --write    # writes data/gia-rate-posterior.json (then npm run constants:generate)
 */

require('../../packages/fitting/src/gia-rate-posterior.cjs');
