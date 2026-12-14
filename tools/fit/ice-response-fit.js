#!/usr/bin/env node
/**
 * Plan 68 C: the ice-response fitter lives in @essrt/fitting
 * (packages/fitting/src/ice-response-fit.cjs). Shim keeps the documented CLI
 * path; `--write` passes through (the fitter cross-checks the Python
 * instrument before writing data/ice-response-fit.json).
 */

require('../../packages/fitting/src/ice-response-fit.cjs');
