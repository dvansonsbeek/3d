// ═══════════════════════════════════════════════════════════════════════════
// THE SHIPPED MODEL — the Node tools' ONE instance of @essrt/physics createModel()
//
// Built as the API builds it (packages/api/src/app.js): the governed secular
// series injected (the SERIES tier — the movement the browser renders; the
// mode tail alone is 6 s coarser on the anomalistic year at J2000), with the
// spin-axis checkpoint bank, the lunar cumulative bank and the obliquity beat
// table beside it when they exist under data/ (absent → the package-only
// tiers, as a package-only consumer sees them).
//
// constants.js binds its derived scalars and tables to this instance at load
// (the SI-year axis, the planet records, the mass chain — independent of the
// injected artifacts, measured), deep-time.js its year lengths of date,
// orbital-engine.js its cardinal surface. A Node consumer reads THIS instance;
// a createModel() of its own is a second engine (the API and the parity gate
// build theirs the same way, which is the point).
// ═══════════════════════════════════════════════════════════════════════════

'use strict';

const fs = require('fs');
const path = require('path');
const { createModel } = require('@essrt/physics');

const DATA = path.resolve(__dirname, '..', '..', 'data');
/** @param {string} name @returns {any} the parsed artifact, or null when it is not on disk */
const readArtifact = (name) => {
  try { return JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8')); } catch { return null; }
};

const secularSeriesArtifact = readArtifact('nbody-secular-series.json');
const MODEL = createModel(undefined, secularSeriesArtifact ? {
  secularSeriesArtifact,
  spinCheckpointsArtifact: readArtifact('spin-axis-checkpoints.json'),
  lunarCheckpointsArtifact: readArtifact('lunar-cumulative-checkpoints.json'),
  obliquityBeatTableArtifact: readArtifact('obliquity-beat-table.json'),
} : undefined);

module.exports = { MODEL };
