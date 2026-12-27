// P5/K2 — the Keplerian planet chain, NODE BINDING. The evaluator lives ONCE
// in @essrt/physics/planets/keplerian-chain (pure — the doctrine header and
// all physics are there); this module binds the two Node-side single homes:
// the model's OWN AU (tools/lib/constants — never the IAU literal; under
// Driver 2 the AU and every a scale ∝ 1/M☉(t), and the deep-time consumption
// takes those scaled values, same doctrine) and the governed artifact on disk
// (data/nbody-secular-frequencies.json — regenerated from the constants
// whenever they change, so a changed planet mass propagates engine →
// artifact → here; the freshness gate carries the causal chain).

'use strict';

const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..', '..');
const C = require(path.join(ROOT, 'tools', 'lib', 'constants.js'));
const KC = require('@essrt/physics/planets/keplerian-chain');

const AU_KM = C.currentAUDistance;

const ARTIFACT_PATH = path.join(ROOT, 'data', 'nbody-secular-frequencies.json');

/** @returns {object} the governed engine-D artifact (parsed fresh). */
function loadEngineDArtifact() {
  return JSON.parse(fs.readFileSync(ARTIFACT_PATH, 'utf8'));
}

// The planets' elements of date WITH the secular-series handover are the model's
// (MODEL.planets.elementsAtYear, read by the scene twin since plan 76 E); this
// module binds the bare chain only — the on-disk artifact for the research
// instruments (k45-*: the skeleton extraction) and the evaluator's pure helpers.

/** Full osculating elements from a heliocentric ecliptic-J2000 state vector,
 *  in the model's own AU (bound here — the pure core takes auKm explicitly).
 *  @param {number[]} rKm @param {number[]} vKmS @param {number} muKm3S2
 *  @returns {object} */
function computeOsculatingElements(rKm, vKmS, muKm3S2) {
  return KC.computeOsculatingElements(rKm, vKmS, muKm3S2, AU_KM);
}

/** The chain's canonical constructor (K2.1 → K4.6c): EVERY input from the
 *  governed engine-D artifact on disk. One home; see the package module for
 *  the option contract ({skeletonOnly} — the extraction/solve instruments).
 *  @param {{skeletonOnly?:boolean}=} opts @returns {Object<string,object>} */
function buildPlanetChainsFromArtifact(opts = {}) {
  return KC.buildPlanetChainsFromArtifactData(loadEngineDArtifact(), opts);
}

module.exports = {
  ANCHOR_EPOCH_YEAR: KC.ANCHOR_EPOCH_YEAR,
  ANCHOR_EPOCH_JD: KC.ANCHOR_EPOCH_JD,
  buildPlanetChainsFromArtifact,
  computePoissonArgRad: KC.computePoissonArgRad,
  computeOsculatingElements,
  computeHeliocentricEclipticFromElements: KC.computeHeliocentricEclipticFromElements,
  computePlanetElementsAtYear: KC.computePlanetElementsAtYear,
};
