// ═══════════════════════════════════════════════════════════════════════════
// ORBITAL ENGINE — the Node tools' Earth-and-planet element readers
// Extracted from src/script.js for the Node tools.
//
// What is left here (an ADAPTER: every export binds the package, nothing is
// computed here):
//   OBLIQUITY   — a planet's axial tilt of date from the spin channel
//   CARDINAL    — the cardinal instants, their RA and year lengths, read from
//                 the shipped model's cardinal surface (tools/lib/model.js)
// (The planets' elements of date have one home, the N-body chain; the
// Earth's e/ε/ϖ of date the one-source movement the scene graph injects; the
// year lengths of date in days are deep-time.js's *YearDaysOfDate.)
//
// Consumers: scene-graph.js (the spin channel), the solar-measurements
// exporter, the fixtures, the cross-engine test and the explore scripts.
// ═══════════════════════════════════════════════════════════════════════════

const C = require('./constants');

// ═══════════════════════════════════════════════════════════════════════════
// OBLIQUITY
// ═══════════════════════════════════════════════════════════════════════════

// The published obliquity of date is the hybrid ε(t) of the one-source
// movement (deep-orbital-history.js createOneSourceMovement().epsDeg —
// scene-graph injects it).

// The planets' obliquity rides the spin channel (ONE home
// @essrt/physics/planets/spin-channel, the same construction the package
// model and the browser use): α from the planet's own torques, the spin
// integrated on its own ζ plane history from the IAU J2000 pole. Built
// lazily per planet from the governed artifacts.
let _planetSpinChannels = null;
function _planetSpin(planetName) {
  if (!_planetSpinChannels) _planetSpinChannels = new Map();
  let ch = _planetSpinChannels.get(planetName);
  if (!ch) {
    const { createPlanetSpinChannelFromArtifacts } = require('@essrt/physics/planets/spin-channel');
    const deepModes = JSON.parse(require('fs').readFileSync(
      require('path').resolve(__dirname, '..', '..', 'data', 'nbody-deep-secular-modes.json'), 'utf8'));
    const planetZeta = {};
    for (const [k, m] of Object.entries(deepModes.modes)) planetZeta[k] = m.zeta;
    ch = createPlanetSpinChannelFromArtifacts({
      key: planetName,
      planetSpinPhysical: C.PLANET_SPIN_PHYSICAL,
      chainAnchorElements: C.CHAIN_DATA.j2000AnchorElements,
      planetZeta,
      massFractionOfSun: C.massFraction[planetName],
      gmSunKm3S2: C.GM_SUN,
      obliquityJ2000Deg: C.ASTRO_REFERENCE.obliquityJ2000_deg,
    });
    _planetSpinChannels.set(planetName, ch);
  }
  return ch;
}

/**
 * The planet's obliquity to its own orbit of date, degrees, from the spin
 * channel (angular-momentum sense: Venus ≈ 177°, Uranus ≈ 98°; Mercury's
 * Cassini lock returns its constant). `year` is the ENGINE year (Julian
 * years from J2000 on the chain's TT axis — the browser twin converts its
 * scene year first). Returns the J2000 tilt outside the channel's ±10-Myr
 * domain so a renderer never receives null. Mirror: src/script.js
 * computePlanetObliquity.
 *
 * @param {string} planetName - e.g. 'mercury', 'mars'
 * @param {number} year - engine year
 * @returns {number} obliquity in degrees
 */
function computePlanetObliquity(planetName, year) {
  const p = C.planets[planetName];
  if (!p || !C.PLANET_SPIN_PHYSICAL || !C.PLANET_SPIN_PHYSICAL[planetName]) return p ? p.axialTiltJ2000 : 0;
  const ch = _planetSpin(planetName);
  const eps = ch.obliquityDegAtYear(year);
  return eps === null ? ch.obliquityJ2000Deg : eps;
}

// ═══════════════════════════════════════════════════════════════════════════
// CARDINAL INSTANTS (Earth only) — the shipped model's cardinal surface:
// the crossings of the ONE certified Sun (@essrt/physics/cardinal) on the
// series tier with the banks beside it (tools/lib/model.js — the ONE instance;
// this module built a second one until plan 74 D).
// ═══════════════════════════════════════════════════════════════════════════

const { MODEL } = require('./model');

/**
 * The RA (in degrees) at which a cardinal point occurs — the model's cardinal
 * surface (cardinal.raDeg): at a crossing the RA is the target longitude by
 * construction (λ = 0/90/180/270 ⇒ RA = 0/90/180/270).
 *
 * @param {number} year - calendar year
 * @param {'SS'|'WS'|'VE'|'AE'} [type='SS'] - cardinal point type
 * @returns {number} RA in degrees
 */
function computeSolsticeRA(year, type) { return MODEL.cardinal.raDeg(year, type); }

/**
 * The Julian Day (UT) of a cardinal point of the calendar year — the model's
 * cardinal surface (cardinal.jd).
 *
 * @param {number} year - calendar year
 * @param {'SS'|'WS'|'VE'|'AE'} [type='SS'] - cardinal point type
 * @returns {number} Julian Day of the cardinal point
 */
function computeSolsticeJD(year, type) { return MODEL.cardinal.jd(year, type); }

/**
 * The cardinal-point year length — the interval between successive crossings
 * of the one certified Sun (SI days), from the model's cardinal surface.
 *
 * @param {number} year - calendar year
 * @param {'SS'|'WS'|'VE'|'AE'} [type='SS'] - cardinal point type
 * @returns {number} year length in days
 */
function computeSolsticeYearLength(year, type) { return MODEL.cardinal.yearLengthDays(year, type); }

module.exports = {
  // Obliquity
  computePlanetObliquity,
  planetSpinChannel: _planetSpin,   // the scene twin places each planet's pole from the channel's ŝ(t)

  // Cardinal instants (the names say "Solstice"; the type argument covers the equinoxes too)
  computeSolsticeRA,
  computeSolsticeJD,
  computeSolsticeYearLength,
};
