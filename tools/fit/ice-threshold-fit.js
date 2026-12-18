#!/usr/bin/env node
/**
 * Plan 70: the ice-threshold fitter lives in @essrt/fitting
 * (packages/fitting/src/ice-threshold-fit.cjs). Shim keeps the documented CLI
 * path; `--write` passes through (the fitter cross-checks the Python
 * instrument before writing data/ice-threshold-fit.json).
 */

require('../../packages/fitting/src/ice-threshold-fit.cjs');
