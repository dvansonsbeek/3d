/**
 * MODEL VALUES REGISTRY — the shared definition of every number the prose
 * quotes, and how to render it.
 *
 * THIS IS THE PIECE BOTH REPOS SHARE. The renderers cannot be shared: the
 * website resolves keys through MDX + `<V k="…"/>` at build time, while
 * `3d/docs/*.md` is static markdown read on GitHub and must carry the digits
 * literally. What they must agree on is the VALUE — one definition, one
 * derivation, one rounding. That is this file.
 *
 * Trajectory (§2i, Phases 20/21): this registry moves into the published
 * `@essrt/physics` package, and the website's `src/data/model-values.compute.ts`
 * imports it instead of computing from synced copies of the constants. Until
 * then it lives here and reads the engine directly — which is already one copy
 * fewer than the alternative, because the engine IS the original.
 *
 * ADDING A KEY. Give it a `get()` that derives from the engine or a tracked
 * artifact — never a typed literal, or the registry becomes the thing that
 * goes stale. If a value cannot be derived outside the browser, do NOT add it:
 * leave the doc manual and say so, rather than bake a guess into automation.
 *
 * KEY NAMES AND RENDERING ARE THE WEBSITE'S CONTRACT. When the site imports
 * this registry it stops computing these numbers, so any name or precision we
 * choose differently silently changes what every page displays. Match
 * `model-values.generated.json` exactly — `tools/docs/parity-model-values.mjs`
 * measures it. Keys the site does not define are fine; keys it defines
 * DIFFERENTLY are a defect in this file until proven otherwise.
 */
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { SOLAR_TIDE_SHARES, createSolarTidePaleoReader } from '../lib/solar-tide-paleo.js';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(import.meta.url);
const rd = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
// |s₃|, ″/yr — the dominant nodal mode of Earth's orbit on the invariable plane (the engine's deep
// secular modes; the obliquity beat's partner). Lazy + memoized; ONE reader for every key that needs it.
const s3ArcsecPerYr = (() => {
  let v;
  return () => {
    if (v === undefined) {
      const z = rd('data/nbody-deep-secular-modes.json').modes.earth.zeta
        .filter((m) => Math.abs(m.omegaRadPerYr) > 1e-9)
        .sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))[0];
      v = Math.abs(z.omegaRadPerYr * 180 / Math.PI) * 3600;
    }
    return v;
  };
})();

const C = require(join(ROOT, 'tools', 'lib', 'constants.js'));
/** Lazy deep-time engine (loads the ΔT/LOD chain on first key that needs it). */
const dtl = () => require(join(ROOT, 'tools', 'lib', 'deep-time.js'));
/** THE shipped model instance (tools/lib/model.js) — the published surface the API and the browser read; a registry
 *  key that IS a published surface value reads it here instead of composing it a second time (plan 76 D). */
const model = () => require(join(ROOT, 'tools', 'lib', 'model.js')).MODEL;
// The embedded fit coefficients and the package's ΔT-cycle evaluator: the Core-mantle swing's keys read the
// SHIPPED set and evaluate the shipped episode through the same function the chain runs (plan 54 §2.2's reader).
const { FITTED_COEFFICIENTS: FITTED_EMBED } = await import(join(ROOT, 'packages', 'physics', 'src', 'constants', 'coefficients.js'));
const { createDeltaTCycles } = require(join(ROOT, 'packages', 'physics', 'src', 'deltat', 'cycles.cjs'));
/** The solar flux factor of date over the adapter's AU of date (≡ the model's by test:adapter-parity); lazy. */
let _sunOfDateM = null;
const sunOfDate = () => _sunOfDateM || (_sunOfDateM = require(join(ROOT, 'packages', 'physics', 'src', 'sun', 'insolation-of-date.cjs')).createInsolationOfDate({ auKmAtAge: dtl().meanAuAtAge }));
/** The cited referees of the reference package (comparison only, never an input). */
const PC = require(join(ROOT, 'packages', 'reference', 'src', 'published-curves.cjs'));
// THE published of-date year-length / precession family is the one-family
// route — the Node engine's instance of the package factory
// (deep-orbital-history.js createOneSourceMovement().yearLengths, the same
// construction as the package model and the browser).
let _oneMovementM = null;
const oneMovement = () => {
  if (!_oneMovementM) {
    _oneMovementM = require(join(ROOT, 'tools', 'lib', 'deep-orbital-history.js')).createOneSourceMovement();
    if (!_oneMovementM) throw new Error('model-values: the one-source movement needs data/nbody-secular-series.json');
  }
  return _oneMovementM;
};
const oneYL = () => oneMovement().yearLengths;
// THE published obliquity is the hybrid (the one-source movement's ε); the
// kinematic-day keys' mean-ε RA projection rides the IAU J2000 obliquity input
// (STELLAR_DAY_RA_PROJECTION).
const oneEps = (y) => oneMovement().epsDeg(y);
// The published e's range over the last Myr (the N-body series, 500-yr samples)
// — the insolation extremes ride it.
let _seriesERangeM = null;
const seriesERange = () => {
  if (!_seriesERangeM) {
    let lo = Infinity, hi = -Infinity;
    for (let y = -1000000; y <= 2000; y += 500) { const e = oneMovement().e(y); if (e < lo) lo = e; if (e > hi) hi = e; }
    _seriesERangeM = { lo, hi };
  }
  return _seriesERangeM;
};

/** The SHIPPED predictive-precession basis, browser-true: the shared
 *  @essrt/physics predict module (snapshot planet-side phases — the basis the
 *  physical coefficients were fitted against) wired with the browser's
 *  deep-time Earth scalars (integrated-phase perihelion/ERD/obliquity,
 *  epoch-H ERD ω). Lazy singleton shared by every key family that evaluates
 *  fluctuations. */
let _predictHelpersM = null;
function predictiveMachinery() {
  if (_predictHelpersM) return _predictHelpersM;
  // The PUBLISHED perihelion of date is the one-source series' ϖ of date — the
  // MEAN element (the series' own J2000 node is its anchor, plan 21), ecliptic
  // of date: the apsidal direction that Meeus's and Standish's mean elements
  // tabulate and that the eclipses and the cardinal points ride; ONE function
  // with the eclipse Sun (createModel().sun.perihelionLongitudeDegAt ≡
  // earth.perihelionLongitudeDeg). The rate is the ±50-yr central difference
  // in ″/cy.
  const earthPeriOfDateDeg = (year) => physModel().earth.perihelionLongitudeDeg(year);
  const earthPeriOfDateRateArcsecCy = (year) => {
    const d = earthPeriOfDateDeg(year + 50) - earthPeriOfDateDeg(year - 50);
    return (((d + 540) % 360) - 180) * 3600;   // ° per century → ″/cy
  };
  // The Earth-frame RA rate of a planet's perihelion motion IS the equatorial
  // projection of the chain motion (doc 13 §1.5; twin: src/script.js
  // perihelionFrameBreakdown, identical ops):
  //   α̇ = rate_ecl · dα/dλ(λ, ε) + ∂α/∂ε(λ, ε) · ε̇
  // λ the chain's perihelion longitude of date, ε the published one-source ε
  // and ε̇ its ±50-yr central difference. The chain's DYNAMICAL rate of date is
  // a different quantity (a window rate; the outer planets' are
  // great-inequality-dominated, Neptune's ϖ swings ~16°/cy on its near-zero e).
  const D2R = Math.PI / 180;
  // The motion projected is THE CHAIN'S — the sidereal rate is the 1800–2100
  // window rate with 1PN OFF (the NEWTONIAN window), the perihelion longitude
  // of date is the chain's ϖ (J2000 ecliptic frame, the series handover beyond
  // each planet's boundary). The Newtonian window is ONE base across the whole
  // doc-13 projection family, so the paper's stated closure (projection excess
  // + obliquity-rate term = the Earth-frame rate) holds on a single rate, and
  // the relativistic supplement stays an explicit, stated addition rather than
  // something already folded into the projected number. The model's TOTAL rate
  // of date is <p>PeriRateNowArcsecCy. Browser twin: src/script.js
  // perihelionFrameBreakdown, identical ops.
  const chainBaseline = (planet) => chainWindowNewton(planet);
  // The projection terms of the chain motion at year y (doc 13 §1.5
  // "projection excess + obliquity-rate term"): the Earth-frame rate minus
  // the sidereal rate. Its extremes over one secular perihelion period (the
  // `<p>FluctuationMin/Max` keys) are a property of the projection — λ
  // against the equinox.
  const chainFluct = (y, p) => {
    const eps = oneEps(y) * D2R;
    const epsRate = (oneEps(y + 50) - oneEps(y - 50)) * 3600;
    const lam = physModel().planets.perihelionLongitudeDeg(p, y) * D2R;
    const den = Math.cos(lam) ** 2 + Math.sin(lam) ** 2 * Math.cos(eps) ** 2;
    const rate = chainBaseline(p);
    return rate * (Math.cos(eps) / den - 1) + (-Math.sin(lam) * Math.cos(lam) * Math.sin(eps) / den) * epsRate;
  };
  const fluct = chainFluct;
  const totalPrecession = (y, p) => chainBaseline(p) + chainFluct(y, p);   // the Earth-frame RA rate, frame (b)
  _predictHelpersM = { fluct, chainFluct, earthPeriOfDateDeg, earthPeriOfDateRateArcsecCy, totalPrecession, chainBaseline };
  return _predictHelpersM;
}
const astro = rd('public/input/astro-reference.json');   // the ONE input file
const versionInfo = rd('public/input/model-version.json');
const dtFit = rd('data/deltaT-4flag-fit.json');
// The cited Earth–Moon history WITH its published interval (data/astrogeo22-earth-moon.json,
// Farhat et al. 2022): the chain's only uncertainty source on the Ledger-2 path — nothing is
// fitted there — so a deep-time row's MODEL BAND is the input's own half-interval at that age
// (the chain reproduces the solution's day-length column to 0.14 h at 2.46 Ga; plan 36 phase 4).
const astroGeo = (() => { /** @type {any} */ let a; return () => a || (a = rd('data/astrogeo22-earth-moon.json')); })();
const ASTROGEO_COLUMNS = {
  a: ['aEarthRadii', 'aMinEarthRadii', 'aMaxEarthRadii'],
  lod: ['lodHours', 'lodMinHours', 'lodMaxHours'],
  prec: ['precessionArcsecPerYr', 'precessionMinArcsecPerYr', 'precessionMaxArcsecPerYr'],
};
/** half-width of the cited interval at an integer age, in % of its central value
 *  @param {'a'|'lod'|'prec'} column @param {number} ageMa */
const citedBandPct = (column, ageMa) => {
  const c = astroGeo().columns, i = c.ageMa.indexOf(ageMa);
  if (i < 0) throw new Error(`AstroGeo22 has no sample at ${ageMa} Ma`);
  const [mid, lo, hi] = ASTROGEO_COLUMNS[column].map((k) => c[k][i]);
  return (hi - lo) / 2 / mid * 100;
};
// THE CHAIN ARTIFACT as the planets' one home: secular eigenfrequencies g/s
// (″/yr, the leading z/ζ modes of the 1-Myr WH+NAFF run), the 1800–2100 window
// rates (1PN and Newtonian), the J2000 anchor elements. Every planet key below
// reads it; the key NAMES stay so the markers re-render.
const chainArt = (() => { /** @type {any} */ let a; return () => a || (a = rd('data/nbody-secular-frequencies.json')); })();

// THE TWINS (plan 59 B). Every record this registry reads that the constants EMBED also carries is asserted ≡ the
// embed on the fields read here, once, at load — the resonator class (doc 111 §1.54): a registry key once read a
// record's VARIANT of a shipped quantity and published it. An inequality means a generator wrote after the last
// `constants:generate` (§1.19) or the embed stopped carrying a field a key reads; either way the registry refuses
// rather than publish a second home. The records that have no embedded twin (the verdicts, the audits, the campaign
// records) are read as themselves — this registry IS their reader.
{
  const { CHAIN_ARTIFACT } = await import(join(ROOT, 'packages', 'physics', 'src', 'planets', 'chain-artifact.js'));
  const { DEEP_MODES_ARTIFACT } = require(join(ROOT, 'packages', 'physics', 'src', 'moon', 'deep-modes-artifact.cjs'));
  const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => JSON.stringify(a) === JSON.stringify(b);
  const stripDoc = (/** @type {any} */ v) => (Array.isArray(v) ? v.map(stripDoc) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith('_')).map(([k, x]) => [k, stripDoc(x)])) : v);
  const refuse = (/** @type {string} */ what) => { throw new Error(`model-values: ${what} ≠ the constants embed — a record was written after the last constants:generate (run it), or the embed no longer carries a field a key reads`); };
  const { inputs: _chainStamp, ...chainRecord } = chainArt();
  if (!same(chainRecord, CHAIN_ARTIFACT)) refuse('data/nbody-secular-frequencies.json (minus its stamp)');
  const dm = rd('data/nbody-deep-secular-modes.json');
  if (!same(dm.modes.earth.z, DEEP_MODES_ARTIFACT.earthZ) || !same(dm.modes.earth.zeta, DEEP_MODES_ARTIFACT.earthZeta)) refuse('data/nbody-deep-secular-modes.json modes.earth');
  for (const p of Object.keys(dm.modes)) if (p !== 'earth' && (!same(dm.modes[p].z, DEEP_MODES_ARTIFACT.planetZ[p]) || !same(dm.modes[p].zeta, DEEP_MODES_ARTIFACT.planetZeta[p]))) refuse(`data/nbody-deep-secular-modes.json modes.${p}`);
  const clim = stripDoc(rd('public/input/climate-formula-coefficients.json'));
  if (!same(clim.config, FITTED_EMBED.CLIMATE_FORMULA_COEFFS.config) || !same(clim.regimes, FITTED_EMBED.CLIMATE_FORMULA_COEFFS.regimes)) refuse('public/input/climate-formula-coefficients.json config/regimes');
  if (!same(dtFit.shipped_coefficients, FITTED_EMBED.DT_STACK)) refuse('data/deltaT-4flag-fit.json shipped_coefficients');
}
/** Leading secular apsidal frequency, ″/yr, prograde positive. @param {string} p */
const chainG = (p) => chainArt().g[p].arcsecPerYr;
/** The era window rates (1800–2100), ″/cy: gr = 1PN on, newton = off. @param {string} p */
const chainWindowGr = (p) => chainArt().windowRatesArcsecCy.gr[p];
const chainWindowNewton = (p) => chainArt().windowRatesArcsecCy.newton[p];
/** The J2000 general precession rate, ″/yr (the one-family beat at 2000). */
const pAJ2000ArcsecPerYr = () => 1296000 / oneYL().axialPrecessionYearsAtYear(2000);
/** The Sun's maximum barycentric excursion, km: Σ_b a_b · M_b / M_S over the
 *  eight planets — the all-planets-aligned bound of the centre-of-mass sum
 *  (doc 24; the simulator's Sun-SSB chart computes the same bound for its
 *  fixed axes). a_b THE CHAIN's J2000 semi-major axes (Earth's included), M_b
 *  the DE440 SYSTEM masses (Earth: the Earth–Moon system from the mass chain). */
const SSB_PLANETS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const sunSsbMaxExcursionKm = () => SSB_PLANETS.reduce((s, p) => s
  + chainArt().j2000AnchorElements[p].aAU * C.currentAUDistance
  * (p === 'earth' ? C.GM_EARTH_MOON_SYSTEM / C.GM_SUN : C.massFraction[p]), 0);
/** The chain's inclination to the invariable plane over the banked ±10-Myr
 *  series (the API's `invPlaneInclinationDeg`, sampled every 2 kyr): mean and
 *  half-range — the engine's replacement of the ψ law's mean/amplitude. A
 *  multi-mode quantity has no single amplitude; the half-range is stated as
 *  such in the notes. @param {string} p */
const chainInclStats = (() => {
  /** @type {Record<string, {mean:number, min:number, max:number}>} */ const memo = {};
  return (p) => {
    if (memo[p]) return memo[p];
    // Earth's inclination to the invariable plane is the engine's own normal
    // (model.earth.inclinationDeg); the planets' is the chain's.
    const f = p === 'earth'
      ? (/** @param {string} _ @param {number} y */ (_, y) => physModel().earth.inclinationDeg(y))
      : physModel().planets.invPlaneInclinationDeg;
    let s = 0, n = 0, mn = Infinity, mx = -Infinity;
    for (let y = -9996000; y <= 9996000; y += 2000) { const v = f(p, 2000 + y); s += v; n++; if (v < mn) mn = v; if (v > mx) mx = v; }
    // (a multi-mode quantity is published as its mean and its range, never a half-range)
    memo[p] = { mean: s / n, min: mn, max: mx };
    return memo[p];
  };
})();
// The package model on the SERIES tier (the API's construction), built lazily
// on the first key that reads it (the spin-channel keys).
const phys = await import('@essrt/physics');
/** The reference package's published constant-rate solar-day line (Bills & Ray 1999), built once on the model's own
 *  J2000 JD and Julian century — the two keys billsRayNetLod* read it, never a typed slope. */
const billsRayCurve = (() => {
  let f = null;
  return () => {
    if (!f) {
      const { createPublishedCurves } = require(join(ROOT, 'packages', 'reference', 'src', 'published-curves.cjs'));
      f = createPublishedCurves({ yearToJDApprox: (y) => C.j2000JD + (y - 2000) * (C.julianCenturyDays / 100), j2000JD: C.j2000JD, julianCenturyDays: C.julianCenturyDays }).solarDayPeters;
    }
    return f;
  };
})();
const { scaffoldOrbitInputs } = (await import('@essrt/physics/planets/geometry')).default;   // the planets' sidereal periods (ONE home)
const physModel = (() => {
  /** @type {any} */ let m;
  return () => {
    // seated on both banks (plan 27 step C): the genesis keys read the model at the navigable
    // domain's past edge, where an unseated walk is hours
    if (!m) m = phys.createModel(undefined, { secularSeriesArtifact: rd('data/nbody-secular-series.json'), spinCheckpointsArtifact: rd('data/spin-axis-checkpoints.json'), lunarCheckpointsArtifact: rd('data/lunar-cumulative-checkpoints.json') });
    return m;
  };
})();
// The published series against La2010a (Laskar et al. 2011, A&A 532, A89) over the solution's span
// (−500 kyr → 0 at 1 kyr, public/input/la2010-orbital-elements.json, invariable-plane frame): the
// ONE computation behind the deep-eccentricity figure (tools/explore/deep-ecc-history.mjs) and the
// browser's inv-tab note — theory against theory, published either way it falls. Memoised.
const seriesVsLa2010a = (() => {
  /** @type {{eccRms:number, eccMaxAbs:number, inclRmsDeg:number, n:number}|undefined} */ let memo;
  return () => {
    if (memo) return memo;
    const la = rd('public/input/la2010-orbital-elements.json');
    const m = physModel();
    let s2e = 0, s2i = 0, mx = 0, n = 0;
    for (const r of la.data) {
      const y = 2000 + r.year;   // the file's years count from J2000
      const de = m.earth.eccentricity(y) - r.eccentricity;
      const di = m.earth.inclinationDeg(y) - r.inclination;
      s2e += de * de; s2i += di * di; mx = Math.max(mx, Math.abs(de)); n++;
    }
    memo = { eccRms: Math.sqrt(s2e / n), eccMaxAbs: mx, inclRmsDeg: Math.sqrt(s2i / n), n };
    return memo;
  };
})();

/** `1234567.89` -> `1,234,567.89` (the form the prose uses for H). */
/** a planet-name value rendered as the proper name the prose uses — the registry's three planet-valued keys
 *  (the chain's worst JPL target, the counterfactual's two closure planets) printed "venus" beside a paragraph
 *  that capitalises Mercury and Saturn (the owner's review, 2026-12-22) */
const planetName = (/** @type {unknown} */ v) => { const s = String(v); return s.charAt(0).toUpperCase() + s.slice(1); };
const thousands = (n, dp = 0) => {
  const [i, f] = Number(n).toFixed(dp).split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
};
/** A secular-mode label in the PROSE's form — the one rendering every label key uses (the hu review of 2027-01-02 found
 *  "p+zeta4" on one page beside "p+ζ₄" on another): ζ the Greek letter, every index a subscript digit, the Unicode minus
 *  between two modes. The engine's own labels mix forms (p+g4, p+ζ14, g4−g5, g₂−g₅); the paper's macro generator sets
 *  the result as math. @param {string} label */
const modeLabel = (label) => String(label).replace(/zeta/g, 'ζ').replace(/-/g, '−')
  .replace(/([gszζp])(\d+)/g, (_m, l, d) => l + [...d].map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join(''));

/** The website's scientific-notation convention: mantissa × 10 with unicode
 *  superscript exponent (e.g. -3.93 × 10⁻⁷). Replicates its fmtSci exactly. */
const fmtSci = (n, mantissaDecimals = 1) => {
  if (!Number.isFinite(n) || n === 0) return String(n);
  let exp = Math.floor(Math.log10(Math.abs(n)));
  let mantissa = n / Math.pow(10, exp);
  // Normalize the rounding boundary: 9.99999e-7 at 1 dp is '1.0 × 10⁻⁶',
  // not '10.0 × 10⁻⁷'. (The site's fmtSci shares this latent edge but only
  // ever receives pre-rounded literals, so it never fires there.)
  if (Math.abs(Number(mantissa.toFixed(mantissaDecimals))) >= 10) {
    mantissa /= 10;
    exp += 1;
  }
  const supMap = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  const expStr = String(exp).split('').map((c) => supMap[c] ?? c).join('');
  return `${mantissa.toFixed(mantissaDecimals)} × 10${expStr}`;
};

/** The website's signed-percent convention: below the rendering threshold the
 *  string is "< 0.01"-style rather than a misleading "+0.00". */
const fmtSignedPct = (n, decimals = 2) => {
  const abs = Math.abs(n);
  if (abs < 10 ** -decimals) return `< 0.${'0'.repeat(decimals - 1)}1`;
  return `${n >= 0 ? '+' : '-'}${abs.toFixed(decimals)}`;
};

/**
 * key -> { get, render, unit, note }
 *   get()    derives the raw number
 *   render() the exact string the prose should contain
 * Both renderers (this repo's markdown baker, the website's V component)
 * must produce the same string for the same key.
 */
export const VALUES = {
  deltaTStart: {
    get: () => dtFit.optimum.deltaTStart,
    render: (v) => Number(v).toFixed(2),
    unit: 's',
    note: 'ΔT trend anchor at J2000, joint-fit optimum',
  },
  // The shipped ΔT (the chain's trend + the four harmonics + the swing) at a civil UT instant: the
  // trend anchor at J2000 plus the runtime's own UT↔TT bridge (deltaTSecondsAtJdUT — the raw integral
  // at the TT age, the era cycles at the civil year, 0 at J2000; the anchor is the consumers' to add,
  // as the fitter's intercept is: doc 111 §1.53). A forecast the IERS will have measured by the date:
  // the website's "value to check in 2030".
  deltaT2030PredictedSeconds: {
    get: () => {
      const DT = require(join(ROOT, 'tools', 'lib', 'deep-time.js'));
      const { calendarToJD } = require(join(ROOT, 'packages', 'physics', 'src', 'time', 'calendar.cjs'));
      return dtFit.optimum.deltaTStart + DT.deltaTSecondsAtJdUT(calendarToJD(2030, 1, 1));
    },
    render: (v) => Number(v).toFixed(1),
    unit: 's',
    note: 'the shipped ΔT formula (trend + the four harmonics + the Core-mantle swing) at 2030-01-01 UT — a forecast; its band is the fit\'s own 1650–2017 Espenak scatter (deltaTEspenakRmsSeconds), the decadal wobble the trend averages over excluded by design',
  },
  usnoLodJ2000: {
    get: () => dtFit.optimum.usno_target_lod_s,
    render: (v) => thousands(v, 4),
    unit: 's',
    note: 'USNO Earth Orientation Center J2000 LOD anchor — the joint fit\'s hard-equality closure target',
  },
  deltaTEspenakRmsSeconds: {
    get: () => dtFit.optimum.espenak_rms_s,
    render: (v) => Number(v).toFixed(1),
    unit: 's',
    note: 'joint-fit RMS over the Espenak window (1650–2015), the fit record\'s own figure — NOT a full-window residual: the two have been confused before',
  },
  deltaTStackChi2Reduced: {
    get: () => dtFit.optimum.chi2_reduced,
    render: (v) => Number(v).toFixed(2),
    note: 'the joint fit\'s reduced χ² over the whole −720…2017 window in the record\'s own standard errors (Morrison & Stephenson 2004 Table 1, the 10-s model floor in quadrature) — the ancient window inside its σ at ≤ 1 (doc 111 §1.66)',
  },
  deltaTStackFullWindowRmsSeconds: {
    get: () => dtFit.optimum.full_window_rms_s,
    render: (v) => Number(v).toFixed(0),
    unit: 's',
    note: 'the same residual as a plain RMS in seconds — dominated by the ancient window, where the record\'s σ is hundreds of seconds; reported, never the judge',
  },
  // ── Layer-4 solar-day family (§12h) — engine twins of the tweakpane ─────
  // Website contract: lodRealPhysical / lodH5Only / stackNetLodJ2000Ms in
  // model-values.compute.ts (the dayLength.ts port). ONE J2000 day basis — the
  // kinematic day of date is the Layer-0 tidal mean, exactly ω₀ (the SI day)
  // at J2000, and the ΔT joint fit closes on that same day. The gate inside
  // lodRealPhysical holds the closure to 1e-8 s on every docs build.
  lodRealPhysical: {
    get: () => {
      const v = dtl().computeLodRealSecondsAtEpoch(2000);
      // §12h basis-consistency gate: display-basis composite + basis spread
      // must land on the fit's closure target TO THE RECORDING GRAIN. Ties the
      // engine, the 6d anchor (the astro-reference year-length inputs) and the
      // joint fit (deltaT-4flag-fit.json) together — fires if any is reshipped
      // without the others. The fitter records every coefficient at 1 ms (doc
      // 111 §1.32), so its hard closure Σ w_j x_j holds on the RECORDED vector
      // only to Σ|w_j|·g/2, w_j = ∂δLOD(2000)/∂x_j ≤ 2π/(P_j·365.25) per second
      // of coefficient — the bound is DERIVED here from the shipped periods (the
      // stack's cycles, the swing's kicks), plus 1e-8 s for the fitter's
      // 86400-approx h5 and its Σ against the runtime Σ (measured ~8e-10 s).
      // A flat 1e-8 had passed on a lucky rounding draw and failed at 2.3e-8
      // on plan 69 F's re-close. Assumes the shipped flag set: running docs
      // under DT_*_DISABLED= envs fails here by design — the doc numbers
      // assert the shipped world.
      const target = dtFit.optimum.usno_target_lod_s;
      const RECORDING_GRAIN_S = 1e-3;                                   // the fitter's RECORDED_DECIMALS.seconds = 3
      const perCoeff = (/** @type {number} */ periodYr) => 2 * Math.PI / (periodYr * 365.25);
      let sumW = 0;
      for (const c of Object.values(dtFit.shipped_coefficients)) sumW += 2 * perCoeff(c.period_yr);   // cos and sin
      sumW += FITTED_EMBED.DT_RESONATOR.kick_coefficients_s.length * 2 * perCoeff(FITTED_EMBED.DT_RESONATOR.T0_yr);
      const tolerance = 1e-8 + sumW * RECORDING_GRAIN_S / 2;
      if (Math.abs(v - target) > tolerance) {
        throw new Error('model-values: lodRealPhysical basis-consistency gate FAILED: '
          + `composite ${v}, but the joint fit's USNO closure target is ${target} (tolerance ${tolerance.toExponential(2)} s from the recording grain). `
          + 'The engine and the ΔT joint fit have desynced (run Step 7c, then constants:generate).');
      }
      return v;
    },
    render: (v) => thousands(v, 6),
    unit: 's',
    note: 'Layer-4 physical solar day at J2000 (tweakpane Solar Day) — closes on usnoLodJ2000, the one J2000 day basis',
  },
  measuredMeanSolarDayJ2000Seconds: {
    // ONE J2000 day basis — the SI day ω₀. The key stays for its readers.
    get: () => C.meanLengthOfDay,
    render: (v) => thousands(v, 6),
    unit: 's',
    note: 'the scene day basis at J2000 — the SI day ω₀',
  },
  lodH5Only: {
    get: () => dtl().computeLodKinematicSecondsAtEpoch(2000) + dtl().h5Correction(2000),
    render: (v) => thousands(v, 6),
    unit: 's',
    note: 'kinematic solar day + the ecliptic missing-motion term at J2000 (no ΔT cycles) — intermediate, not the physical readout (key name kept)',
  },
  stackNetLodJ2000Ms: {
    get: () => dtl().dtCycleLodCorrectionSum(2000) * 1000,
    render: (v) => fmtSignedPct(v, 2),
    unit: 'ms',
    note: '4-flag stack + Core-mantle swing δLOD sum at J2000 — basis-independent (= lodRealPhysical − lodH5Only)',
  },
  h5LodCorrectionMs: {
    get: () => dtl().h5Correction(2000) * 1000,
    render: (v) => Number(v).toFixed(3),
    unit: 'ms',
    note: 'the solar day’s ecliptic missing-motion LOD correction at J2000 — LOD_mean/(T_s₃·mSY) on the nodal period 1,296,000/|s₃| (orbital; key name kept)',
  },
  // Ours-only: doc 99 quotes the Layer-2-vs-Layer-4 display gap.
  layer2MinusLayer4GapMs: {
    get: () => {
      const tMa = (C.startmodelYear - 2000) / 1e6;
      const layer2 = dtl().meanLodSecondsAtAge(tMa) + dtl().h5Correction(2000);
      return (layer2 - dtl().computeLodRealSecondsAtEpoch(2000)) * 1000;
    },
    render: (v) => Number(v).toFixed(2),
    unit: 'ms',
    note: 'Layer 2 (tidal+GIA physics baseline + the ecliptic term) minus Layer 4 (shipped observable) at J2000',
  },
  // Ours-only: doc 99's solar-day layer table. Layer 1 (climate-MEAN α) stays
  // manual — its α-mean chain (meanLodSecondsAtAgeMeanAlpha) is browser-only.
  solarDayLayer2J2000: {
    get: () => {
      const tMa = (C.startmodelYear - 2000) / 1e6;
      return dtl().meanLodSecondsAtAge(tMa) + dtl().h5Correction(2000);
    },
    render: (v) => thousands(v, 6),
    unit: 's',
    note: 'Layer 2 solar day at J2000: tidal + GIA physics baseline + the ecliptic term (browser solarDayLayer2 at year 2000)',
  },
  solarDayLayer3J2000: {
    get: () => dtl().computeLodKinematicSecondsAtEpoch(2000) + dtl().h5Correction(2000)
             + (dtl().dtCycleLodCorrectionSum(2000) - dtl().resonatorSwingLodCorrection(2000)),
    render: (v) => thousands(v, 6),
    unit: 's',
    note: 'Layer 3 solar day at J2000: kinematic + the ecliptic term + 4-flag cycles WITHOUT the Core-mantle swing (browser solarDayLayer3 at year 2000)',
  },
  // ── Earth's precession periods ─────────────────────────────────────────
  // The website's convention, reproduced exactly: a `~` prefix on the rounded
  // ones, and axial precession alone carried to 2dp (it is the one compared
  // against the IAU figure). Earth's cycle periods are the model's OWN J2000
  // dynamical values. Named for what they ARE since model-values 25.26.0
  // (plan 36 §5): apsidalPrec* is the perihelion's turn against the stars,
  // nodalPrec* the orbit plane's nodal mode s₃ — the former inclPrec*/eclPrec*
  // names were misnomers and stay one release as DEPRECATED aliases (appended
  // below VALUES). The *Formula keys (consumed by the website appendix) render
  // the derivation.
  apsidalPrecYears: {
    get: () => oneYL().inclinationPrecessionYearsAtYear(2000),
    render: (v) => `~${thousands(Math.round(v))}`,
    unit: 'yr',
    note: 'apsidal precession period at J2000, Julian years — the perihelion against the stars, the ONE movement’s own apsidal rate of date (the scene’s perihelion; anom/(anom − sid) of the one family, the Prec. cell’s rate)',
  },
  apsidalPrecFormula: { get: () => oneYL().inclinationPrecessionYearsAtYear(2000), render: () => 'the beat of the one-family anomalistic and sidereal years at J2000, T_anom·T_sid/(T_anom − T_sid) — the movement’s own apsidal rate of date' },
  nodalPrecYears: {
    get: () => 1296000 / s3ArcsecPerYr(),
    render: (v) => `~${thousands(Math.round(v))}`,
    unit: 'yr',
    note: 'nodal precession period of Earth’s orbit — the dominant nodal mode s₃ on the invariable plane, from the engine’s deep secular modes (the obliquity beat’s partner; the of-date tangent wanders far from it)',
  },
  nodalPrecFormula: { get: () => 1296000 / s3ArcsecPerYr(), render: () => 'the N-body chain’s dominant nodal mode s₃, 1,296,000/|s₃|' },
  obliqCycleYears: {
    get: () => 1296000 / (physModel().lunisolar.spinAxisInertialRateArcsecPerYrJ2000 - s3ArcsecPerYr()),
    render: (v) => `~${thousands(Math.round(v))}`,
    unit: 'yr',
    note: 'obliquity cycle at J2000 — the beat 2π/(ψ̇ᵢₙ − |s₃|) of the spin axis\'s INERTIAL precession rate (the self-anchored rate the hybrid integrates on: the general precession plus the planetary mean, 50.385 ″/yr — IAU\'s ψ_A − p_A) against the nodal mode (≡ obliqBeatJ2000Kyr; falsification leg 1) — the INSTANTANEOUS limit: a dated record sees the beat of the pole rate\'s mean over its own window (obliqCycleRealized*Years; 40,927 over the LR04 record, the climate formula\'s p+s₀ line since v23.0; La2004\'s own series reads 40,900 on the same window — compare realized with realized, never this instant with Laskar\'s long-window precession frequency 50.476). On the general precession alone it read 41,224',
  },
  obliqCycleFormula: { get: () => 1296000 / (physModel().lunisolar.spinAxisInertialRateArcsecPerYrJ2000 - s3ArcsecPerYr()), render: () => 'the beat of the spin axis\'s inertial precession against the nodal mode s₃, 1,296,000/(ψ̇ᵢₙ − |s₃|)' },
  // The three RATES beside the three periods above — the same evaluators,
  // 1,296,000″ per period (model-values 23.1.0).
  apsidalPrecRateArcsecPerYr: { get: () => 1296000 / oneYL().inclinationPrecessionYearsAtYear(2000), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'apsidal precession rate at J2000 — 1,296,000″ / apsidalPrecYears, the one movement\'s own apsidal rate of date' },
  nodalPrecRateArcsecPerYr: { get: () => Math.abs(s3ArcsecPerYr()), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'nodal precession rate of Earth\'s orbit — |s₃|, the dominant nodal mode on the invariable plane (regression, quoted as a magnitude); 1,296,000″ / nodalPrecYears' },
  obliqCycleRateArcsecPerYr: { get: () => physModel().lunisolar.spinAxisInertialRateArcsecPerYrJ2000 - s3ArcsecPerYr(), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the obliquity beat rate at J2000, ψ̇ᵢₙ − |s₃| — 1,296,000″ / obliqCycleYears (the instantaneous limit; a record sees the window mean)' },
  // v23.0 — THE REALIZED OBLIQUITY PERIOD: what a record spanning a window sees — the window mean of the
  // pole rate (the inertial rate of date × solar torque at e(t) × J₂(t)/J₂₀ × cos ε(t)/cos ε₀) minus |s₃|.
  // ONE home createModel().lunisolar.obliquityPeriodRealizedYears; the windows are the climate formula's
  // regimes (data/milankovitch-climate-formula.json regime_fits.*.window_kyr, kyr BP). The J2000 beat
  // (obliqCycleYears) is the instantaneous limit. Measured on the model's own ε(t) and on La2004
  // (obliquity-hybrid-verdict.json realized.*): 40,922 / 40,900 over 0–5.32 Ma, the prediction 40,930.
  ...Object.fromEntries(Object.entries({ Lr04: 'lr04-full', PostMpt: 'post-mpt', InhgMpt: 'inhg-mpt', PreInhg: 'pre-inhg' }).flatMap(([key, reg]) => {
    const win = () => { const w = rd('data/milankovitch-climate-formula.json').regime_fits[reg].window_kyr; return [2000 - w[1] * 1000, 2000 - w[0] * 1000]; };
    return [
      [`obliqCycleRealized${key}Years`, { get: () => physModel().lunisolar.obliquityPeriodRealizedYears(...win()), render: (v) => `~${thousands(Math.round(v))}`, unit: 'yr', note: `the realized obliquity period over the ${reg} window — the window mean of the pole rate minus |s₃| (what the record sees; the J2000 beat is the instantaneous limit)` }],
      [`spinAxisInertialRateMean${key}ArcsecPerYr`, { get: () => physModel().lunisolar.spinAxisInertialRateMeanArcsecPerYr(...win()), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: `the realized pole rate over the ${reg} window — the inertial rate of date with its three of-date factors, averaged (the rate the window's obliquity lines carry)` }],
    ];
  })),
  obliqCycleRealizedFitLr04Years: { get: () => rd('data/obliquity-hybrid-verdict.json').verdict.realized.modelFit.periodYr, render: (v) => `~${thousands(Math.round(v))}`, unit: 'yr', note: 'the dominant obliquity line of the model\'s OWN ε(t) over the LR04 window, fitted with the full line set and one free p (obliquity-hybrid-verdict.json) — gated to the window-mean prediction within 0.1 %' },
  obliqCycleLa2004FitLr04Years: { get: () => rd('data/obliquity-hybrid-verdict.json').verdict.realized.la2004Fit.periodYr, render: (v) => `~${thousands(Math.round(v))}`, unit: 'yr', note: 'La2004\'s own obliquity series on the same fit over the same window — a THEORY reference label, never an input' },
  obliqCycleRealizedVsLa2004Pct: { get: () => 100 * (rd('data/obliquity-hybrid-verdict.json').verdict.realized.modelFit.periodYr / rd('data/obliquity-hybrid-verdict.json').verdict.realized.la2004Fit.periodYr - 1), render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '%', note: 'the model\'s realized obliquity period against La2004\'s on the same window and fit — the convergence statement, like for like' },
  // The axial precession period is the model's ONE J2000 reading — the one-family route's beat at
  // 2000 (≈ 25,771.6 yr, the IAU p_A period). Key names kept (P4).
  axialPrecYears: {
    get: () => oneYL().axialPrecessionYearsAtYear(2000),
    render: (v) => thousands(v, 2),
    unit: 'yr',
    note: 'axial precession period at J2000, Julian years — the of-date year laws’ beat (one-family route), the model’s one J2000 precession reading; the same number as 360°/the frame’s precession rate per Julian year',
  },
  axialPrecFormula: { get: () => oneYL().axialPrecessionYearsAtYear(2000), render: () => 'the of-date year laws’ beat at J2000, T_sid·T_trop/((T_sid − T_trop)·365.25 d)', note: 'consumed by the website appendix' },
  periPrecYears: {
    get: () => oneYL().perihelionPrecessionYearsAtYear(2000),
    render: (v) => `~${thousands(Math.round(v))}`,
    unit: 'yr',
    note: 'perihelion-of-date period at J2000 — the axial and apsidal rates add (the one-family route’s beat)',
  },
  periPrecFormula: { get: () => oneYL().perihelionPrecessionYearsAtYear(2000), render: () => 'the perihelion-of-date beat of the one-family route at J2000: 1/T_peri = 1/T_p + 1/T_aps' },
  // Two cycles the website also surfaces at the other rounding.
  axialPrecRound: {
    get: () => oneYL().axialPrecessionYearsAtYear(2000),
    render: (v) => `~${thousands(Math.round(v))}`,
    unit: 'yr',
    note: 'axial precession at J2000, whole years (axialPrecYears carries 2dp) — the of-date reading',
  },
  obliquityRateJ2000: {
    get: () => ((oneEps(2001) - oneEps(1999)) / 2) * 3600,
    render: (v) => Number(v).toFixed(4),
    unit: '″/yr',
    note: 'central difference of the published obliquity (the hybrid) at J2000 — IAU 2006: −0.46840 ″/yr',
  },
  // J2000-instantaneous precession rates. UNITS LESSON (measured, 2026-08):
  // the engine's computeLengthOfSiderealYear counts the year in LOD-days
  // (deep-time base T_sid_s/LOD_s — correct for the tweakpane mirror), while
  // computeLengthOfSolarYear counts SI-JD days. Feeding that mix into
  // sid/(sid−sol) inflates the denominator by 1e-4 and gives 50.294 against
  // the IAU-confirmed 50.289 (period 25,771 yr). The ratio needs ONE day
  // unit, so the sidereal term is re-based onto the IAU SI-day mean here.
  // SI days ≠ LOD days — the first naming rule, as arithmetic.
  // Both J2000 rates are the one-family route's beats (one family, SI seconds
  // throughout).
  axialRateJ2000: {
    get: () => 1296000 / oneYL().axialPrecessionYearsAtYear(2000),
    render: (v) => Number(v).toFixed(3),
    unit: '″/yr',
    note: 'axial precession rate at J2000 — the one-family route (B): 1,296,000 / its sidereal–tropical beat',
  },
  // The equinox's motion projected on the equator, m = p·cos ε (model-values 25.28.0, plan 37 §7):
  // what a meridian clock sees of the general precession — the stellar–sidereal day gap rides it,
  // not the ecliptic rate p (the website's Days & Years page).
  axialRateEquatorialProjectionJ2000: {
    get: () => (1296000 / oneYL().axialPrecessionYearsAtYear(2000)) * Math.cos(astro.earthOrbital.obliquityJ2000_deg * Math.PI / 180),
    render: (v) => Number(v).toFixed(2),
    unit: '″/yr',
    note: 'the general precession projected on the equator at J2000, m = p·cos ε (p the one-family axial rate, ε the IAU 2006 J2000 obliquity) — the rate a meridian clock sees; the stellar–sidereal day gap is its one-rotation-per-year identity',
  },
  periRateJ2000: {
    get: () => 1296000 / oneYL().perihelionPrecessionYearsAtYear(2000),
    render: (v) => Number(v).toFixed(3),
    unit: '″/yr',
    note: 'perihelion (climatic) precession rate at J2000 — the one-family route (B): 1,296,000 / its anomalistic–tropical beat',
  },
  // ── Earth figure (display) ──────────────────────────────────────────────
  // Derived from the PARALLAX radius, not the IAU nominal equatorial radius:
  // two distinct quantities, both shipped in astro-reference (see
  // _earthRadiiNote there). The parallax radius is the matched pair of
  // currentAUDistance via the appendix chain and is what the website's
  // EARTH_RADIUS_KM carries; the equatorial nominal (6378.1366) serves the
  // J2 figure-of-Earth term. Resolved with Dennis 2026-08 after the earlier
  // "one constant must win" framing turned out to be a unit conflation.
  earthRadius: {
    get: () => astro.physicalConstants.earthParallaxRadiusKm,
    render: (v) => thousands(v, 2),
    unit: 'km',
  },
  earthDiameter: {
    get: () => 2 * astro.physicalConstants.earthParallaxRadiusKm,
    render: (v) => thousands(v, 2),
    unit: 'km',
  },
  earthCircumference: {
    get: () => 2 * Math.PI * astro.physicalConstants.earthParallaxRadiusKm,
    render: (v) => thousands(v, 2),
    unit: 'km',
  },

  // ── Earth eccentricity family ───────────────────────────────────────────
  // base and amplitude are the fitted pair (model-parameters); the rest are
  // derived: mean = √(base² + amp²) — the RMS of the two-component cycle, the
  // same formula the website's EARTH_ECC_MEAN uses — and min/max = base ∓ amp,
  // which the website types as prose ('~0.0140'/'~0.0167') but we derive.
  j2000Eccentricity: {
    get: () => astro.earthOrbital.earthEccentricityJ2000,
    render: (v) => Number(v).toFixed(8),
    note: 'the IAU/Standish MEAN element (JPL Keplerian-elements table) — a calibration input, not a fit product; the series\' secular element is earthSeriesEccJ2000',
  },
  // Plan 21 — the published Earth e-vector at J2000 IS the one-source series' own
  // mean element (its de-rotated 1-kyr boxcar at the J2000 node — the anchor the
  // deep-modes embed carries; Simon 1994 reads 102.9373° / 0.0167086): ONE ϖ and
  // ONE e with the eclipse Sun. The osculating J2000 snapshot (the chain's Earth
  // anchor, 102.9179° / 0.0167024) is the planets' path, not a published Earth value.
  earthMeanPerihelionJ2000Deg: {
    get: () => physModel().earth.perihelionLongitudeDeg(2000),
    render: (v) => Number(v).toFixed(4),
    unit: '°',
    note: 'Earth\'s perihelion longitude at J2000 (ecliptic and equinox J2000) — the series\' mean element, the one value the API, the Earth panel and the eclipse Sun share',
  },
  earthMeanEccentricityJ2000: {
    get: () => physModel().earth.eccentricity(2000),
    render: (v) => Number(v).toFixed(7),
    note: 'Earth\'s eccentricity at J2000 — the series\' mean element (the eclipse Sun\'s e; Simon 1994: 0.0167086)',
  },
  // ── The two J2000 mean elements, labelled ──────────────────────────────
  // The published Earth surface reads the one-source N-body series — since plan
  // 21 the MEAN element of date, the fast planetary wobble averaged out in the
  // co-rotating frame and the J2000 anchor the series' own node (Simon 1994's
  // class). The Calibration Inputs carry the IAU/Standish mean element — a
  // 1800–2050 window fit, a different averaging. The gap between the two is a
  // window convention, labelled — every surface names which it shows.
  earthSeriesEccJ2000: {
    get: () => oneMovement().e(2000),
    render: (v) => Number(v).toFixed(8),
    note: 'the one-source series\' e at J2000 — the MEAN element of date the Earth panel, the scene and the eclipse Sun read (Simon 1994: 0.0167086)',
  },
  earthSeriesPeriLongJ2000: {
    get: () => oneMovement().periOfDateDeg(2000),
    render: (v) => Number(v).toFixed(3),
    unit: '°',
    note: 'the one-source series\' equinox-referenced ϖ of date at J2000 — the MEAN element of date the Earth panel and the eclipse Sun read (Simon 1994: 102.937°)',
  },
  earthConventionGapEcc: {
    get: () => astro.earthOrbital.earthEccentricityJ2000 - oneMovement().e(2000),
    render: (v) => Number(v).toExponential(1),
    note: 'IAU/Standish 1800–2050 mean element − the series\' J2000 mean element (two averaging windows, labelled not reconciled)',
  },
  earthConventionGapPeriArcsec: {
    get: () => (astro.earthOrbital.earthPerihelionLongitudeJ2000 - oneMovement().periOfDateDeg(2000)) * 3600,
    render: (v) => Number(v).toFixed(0),
    unit: '″',
    note: 'IAU/Standish 1800–2050 mean element − the series\' J2000 mean element (two averaging windows, labelled not reconciled)',
  },
  earthEccSeriesVsLa2010aRms: {
    get: () => seriesVsLa2010a().eccRms,
    render: (v) => Number(v).toExponential(1),
    note: 'rms of the published series\' Earth eccentricity against La2010a over the solution\'s span (−500 kyr → 0, 501 rows at 1 kyr; theory against theory, the deep-eccentricity figure\'s measured difference)',
  },
  earthEccSeriesVsLa2010aMaxAbs: {
    get: () => seriesVsLa2010a().eccMaxAbs,
    render: (v) => Number(v).toExponential(1),
    note: 'largest |Δe| of the published series against La2010a over the same span',
  },
  earthInclSeriesVsLa2010aRmsDeg: {
    get: () => seriesVsLa2010a().inclRmsDeg,
    render: (v) => Number(v).toFixed(4),
    unit: '°',
    note: 'rms of the series\' Earth inclination to the invariable plane against La2010a over the same span (the browser\'s inv-tab overlay note)',
  },
  lodKinematicFourierJ2000Seconds: {
    get: () => dtl().computeLodKinematicSecondsAtEpoch(2000),
    render: (v) => thousands(v, 6), unit: 's',
    note: 'o.lodKinematic at J2000: the kinematic day of date (the Layer-0 tidal mean) at J2000 = ω₀, the SI day (the key name is historical)',
  },

  // ── Earth–Sun distances and insolation (from the AU chain + eccentricity) ─
  // AU = currentAUDistance — the parallax-chain value astro-reference ships
  // (matched pair of earthParallaxRadiusKm). Distances use the OBSERVED
  // e(J2000); the insolation extremes use the model's base ∓ amplitude, i.e.
  // 1/√(1−e²) − 1 at the eccentricity-cycle extremes.
  // ── Insolation extension test (doc 94): tracked results of the three
  //    instruments scripts/milankovitch_insolation_{extension,laskar_check,
  //    stability}.py — measured on the shipped model (the physical-line L1,
  //    the N-body eccentricity series as e(t)). ΔR² rendered signed.
  ...(() => {
    const sdr = (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(4);
    const ext = () => rd('data/insolation-extension-results.json');
    const las = () => rd('data/insolation-laskar-check-results.json');
    const stb = () => rd('data/insolation-stability-results.json');
    const out = {};
    for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg'], ['Lr04Full', 'lr04-full'], ['EpicaCo2', 'epica-co2']]) {
      out[`insolExtDeltaR2${key}`] = { get: () => ext().regime_results[reg].delta_r2_linsol, render: sdr, note: `in-sample ΔR² of L_insol (model e, ϖ, ε) on L1+L2+L3, regime ${reg}` };
      out[`insolExtR2Canon${key}`] = { get: () => ext().regime_results[reg].r2_l1_l2_l3, render: (v) => Number(v).toFixed(4), note: `R² of the canonical L1+L2+L3 fit, regime ${reg}` };
      out[`insolExtR2Full${key}`] = { get: () => ext().regime_results[reg].r2_l1_l2_l3_linsol, render: (v) => Number(v).toFixed(4), note: `R² with L_insol added, regime ${reg}` };
    }
    out.insolExtMaxDeltaR2 = { get: () => ext().max_delta_r2, render: sdr, note: 'max in-sample ΔR² across the LR04 regimes + EPICA (the pre-registered decision statistic)' };
    for (const [key, field] of [['Eps', 'gamma_eps_anom'], ['Ecc', 'gamma_ecc'], ['ESin', 'gamma_e_sin_peri'], ['ECos', 'gamma_e_cos_peri']]) {
      out[`insolExtGamma${key}PostMpt`] = { get: () => ext().regime_results['post-mpt'].linsol_coefs[field], render: sdr, note: `standardized L_insol coefficient ${field}, post-MPT regime` };
    }
    out.insolExtVerdict = { get: () => ext().verdict, render: (v) => String(v), note: 'the extension script\'s own verdict string under its pre-registered bands' };
    out.insolLaskarV1DeltaR2Lr04 = { get: () => las().lr04_three_way.v1_delta_r2, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(5), note: '0–500 kyr LR04: ΔR² with MODEL insolation features' };
    out.insolLaskarV2DeltaR2Lr04 = { get: () => las().lr04_three_way.v2_delta_r2, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(5), note: '0–500 kyr LR04: ΔR² with La2010a insolation features' };
    out.insolLaskarV1DeltaR2Epica = { get: () => las().epica_three_way.v1_delta_r2, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(5), note: '0–500 kyr EPICA CO₂: ΔR² with MODEL insolation features' };
    out.insolLaskarV2DeltaR2Epica = { get: () => las().epica_three_way.v2_delta_r2, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(5), note: '0–500 kyr EPICA CO₂: ΔR² with La2010a insolation features' };
    out.insolLaskarVerdict = { get: () => las().verdict, render: (v) => String(v) };
    for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg'], ['Lr04Full', 'lr04-full']]) {
      out[`insolStabModelCv${key}`] = { get: () => stb().regime_results[reg].model_cv_delta_r2, render: sdr, note: `split-half cross-validated ΔR² of L_insol with the MODEL features, regime ${reg}` };
      out[`insolStabLaskarDeltaR2${key}`] = { get: () => stb().regime_results[reg].laskar_delta_r2, render: sdr, note: `in-sample ΔR² with La2004 e, ϖ (model ε), regime ${reg}` };
      out[`insolStabLaskarCv${key}`] = { get: () => stb().regime_results[reg].laskar_cv_delta_r2, render: sdr, note: `split-half cross-validated ΔR² with La2004 features, regime ${reg}` };
    }
    out.insolStabMaxModelCv = { get: () => stb().max_model_cv_delta_r2, render: sdr, note: 'max cross-validated ΔR² (model features) across the LR04 regimes' };
    out.insolStabMaxLaskarCv = { get: () => stb().max_laskar_cv_delta_r2, render: sdr, note: 'max cross-validated ΔR² (La2004 features) across the LR04 regimes' };
    out.insolStabEccMinModel = { get: () => stb().ecc_range_model_0_5320kyr[0], render: (v) => Number(v).toFixed(4), note: 'the model e(t) (N-body series) minimum over the LR04 span (0–5320 kyr)' };
    out.insolStabEccMaxModel = { get: () => stb().ecc_range_model_0_5320kyr[1], render: (v) => Number(v).toFixed(4), note: 'the model e(t) (N-body series) maximum over the LR04 span (0–5320 kyr)' };
    out.insolStabEccMinLaskar = { get: () => stb().ecc_range_laskar_0_5320kyr[0], render: (v) => Number(v).toFixed(4), note: 'La2004 e(t) minimum over the LR04 span' };
    out.insolStabEccMaxLaskar = { get: () => stb().ecc_range_laskar_0_5320kyr[1], render: (v) => Number(v).toFixed(4), note: 'La2004 e(t) maximum over the LR04 span' };
    // L1 line audit (every shipped physical line on the doc-94 footing) and the ~100-kyr band period scan
    const aud = () => rd('data/l1-line-audit-results.json');
    const scn = () => rd('data/ecc-period-scan-results.json');
    const kyr1 = (v) => Number(v).toFixed(1);
    const signedPct1 = (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(1);
    out.l1LineCount = { get: () => aud().metadata.n_lines, render: (v) => String(v), note: 'number of shipped L1 lines (data/l1-physical-lines.json)' };
    for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg'], ['Lr04Full', 'lr04-full']]) {
      out[`l1AuditR2${key}`] = { get: () => aud().regime_results[reg].r2_l1_l2_l3, render: (v) => Number(v).toFixed(4), note: `R² of the shipped L1+L2+L3 fit, regime ${reg}` };
      out[`l1AuditCvPositive${key}`] = { get: () => aud().regime_results[reg].n_cv_positive, render: (v) => String(v), note: `shipped lines with a positive cross-validated pair ΔR² (dropped, refitted, re-added as a free-phase pair, split-half CV), regime ${reg}` };
      out[`l1AuditBestCvLine${key}`] = { get: () => aud().regime_results[reg].best_cv_line.label, render: (v) => String(v), note: `the line with the largest cross-validated pair ΔR², regime ${reg}` };
      out[`l1AuditBestCvLineKyr${key}`] = { get: () => aud().regime_results[reg].best_cv_line.period_kyr, render: kyr1, unit: 'kyr', note: `that line's period, regime ${reg}` };
      out[`l1AuditBestCvDeltaR2${key}`] = { get: () => aud().regime_results[reg].best_cv_line.pair_cv, render: sdr, note: `that line's cross-validated pair ΔR², regime ${reg}` };
      out[`l1AuditLargestLooLine${key}`] = { get: () => aud().regime_results[reg].largest_loo_line.label, render: (v) => String(v), note: `the line whose removal costs the most in-sample R², regime ${reg}` };
      out[`l1AuditLargestLooDeltaR2${key}`] = { get: () => aud().regime_results[reg].largest_loo_line.loo_in, render: sdr, note: `that leave-one-out R² loss, regime ${reg}` };
    }
    const scnOpen = (reg) => scn().regime_results[reg].open;
    const cvAtNearest = (reg) => { const o = scnOpen(reg); return o.at_lines[Number(o.nearest_line_to_cv_peak.period_kyr).toFixed(4)].cv; };
    out.eccScanBandLines = { get: () => scn().metadata.band_lines_removed_for_open.length, render: (v) => String(v), note: 'shipped L1 lines inside the 75–130-kyr band, removed for the band-open baseline' };
    out.eccScanPreInhgCvBestKyr = { get: () => scn().summary.pre_inhg_cv_best_kyr_open, render: kyr1, unit: 'kyr', note: 'pre-iNHG cross-validated best free period in the ~100-kyr band (band-open baseline)' };
    out.eccScanPreInhgMaxCv = { get: () => scn().summary.pre_inhg_max_cv_open, render: sdr, note: 'its cross-validated ΔR²' };
    out.eccScanPreInhgCvHalfmaxLoKyr = { get: () => scn().summary.pre_inhg_cv_halfmax_kyr_open[0], render: kyr1, unit: 'kyr', note: 'lower edge of the CV half-max band' };
    out.eccScanPreInhgCvHalfmaxHiKyr = { get: () => scn().summary.pre_inhg_cv_halfmax_kyr_open[1], render: kyr1, unit: 'kyr', note: 'upper edge of the CV half-max band' };
    out.eccScanPreInhgNearestLineLabel = { get: () => scn().summary.pre_inhg_nearest_line_open.label, render: (v) => String(v), note: 'the shipped line nearest the pre-iNHG CV peak' };
    out.eccScanPreInhgNearestLineKyr = { get: () => scn().summary.pre_inhg_nearest_line_open.period_kyr, render: kyr1, unit: 'kyr', note: 'its period' };
    out.eccScanPreInhgOffsetFromNearestLinePct = { get: () => scn().summary.pre_inhg_nearest_line_open.offset_pct, render: signedPct1, unit: '%', note: 'the pre-iNHG CV peak relative to that line' };
    out.eccScanPreInhgCvAtNearestLine = { get: () => scn().summary.pre_inhg_cv_at_nearest_line_open, render: sdr, note: 'CV ΔR² of a free-phase pair at that line\'s own period, pre-iNHG, band-open baseline' };
    out.eccScanPreInhgInBestKyr = { get: () => scnOpen('pre-inhg').argmax_in_kyr, render: kyr1, unit: 'kyr', note: 'pre-iNHG IN-SAMPLE best free period (the non-stationary ~100-kyr power)' };
    out.eccScanPreInhgInBestCv = { get: () => scnOpen('pre-inhg').cv_at_in_peak, render: sdr, note: 'CV ΔR² at the in-sample power peak, pre-iNHG — negative: not phase-stable' };
    out.eccScanPreInhgBestCvShippedLineLabel = { get: () => scnOpen('pre-inhg').best_cv_shipped_line.label, render: (v) => String(v), note: 'the shipped band line with the largest CV ΔR² at its own period, pre-iNHG' };
    out.eccScanPreInhgBestCvShippedLineCv = { get: () => scnOpen('pre-inhg').best_cv_shipped_line.cv, render: sdr, note: 'that CV ΔR²' };
    out.eccScanPostMptCvBestKyr = { get: () => scnOpen('post-mpt').argmax_cv_kyr, render: kyr1, unit: 'kyr', note: 'post-MPT cross-validated best free period in the band (band-open baseline)' };
    out.eccScanPostMptNearestLineLabel = { get: () => scnOpen('post-mpt').nearest_line_to_cv_peak.label, render: (v) => String(v), note: 'the shipped line nearest the post-MPT CV peak' };
    out.eccScanPostMptNearestLineKyr = { get: () => scnOpen('post-mpt').nearest_line_to_cv_peak.period_kyr, render: kyr1, unit: 'kyr', note: 'its period' };
    out.eccScanPostMptOffsetFromNearestLinePct = { get: () => scnOpen('post-mpt').nearest_line_to_cv_peak.offset_pct, render: signedPct1, unit: '%', note: 'the post-MPT CV peak relative to that line' };
    out.eccScanPostMptCvAtNearestLine = { get: () => cvAtNearest('post-mpt'), render: sdr, note: 'CV ΔR² of a free-phase pair at that line\'s own period, post-MPT, band-open baseline' };
    // The clock-of-date test (scripts/test_evolving_clock_climate_formula.py): the p-carrying lines on the composed clock
    const clk = () => rd('data/evolving-clock-test.json');
    const signed5 = (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(5);
    out.evolvingClockTpJ2000Yr = { get: () => clk().clock_source.T_p_2000_yr, render: (v) => Number(v).toFixed(0), unit: 'yr', note: 'the composed precession period at J2000 the clock test is anchored on' };
    for (const [key, w] of [['PostMpt', 'post-mpt'], ['Pleistocene', 'pleistocene'], ['Lr04Full', 'lr04-full'], ['Epica', 'epica'], ['InhgMpt', 'inhg-mpt'], ['Cenogrid', 'cenogrid'], ['Mesozoic', 'mesozoic'], ['Phanerozoic', 'phanerozoic']]) {
      out[`evolvingClockMeanRatio${key}`] = { get: () => clk().clock_window_means[w].mean_period_ratio, render: (v) => Number(v).toFixed(5), note: `window mean of T_p(t)/T_p(2000) on the composed clock, ${w}` };
      out[`evolvingClockPeriodCorrectionPct${key}`] = { get: () => clk().clock_window_means[w].period_correction_pct, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '%', note: `the p-lines' mean period over the window relative to J2000, ${w}` };
      out[`evolvingClockExtraCycles${key}`] = { get: () => clk().clock_window_means[w].extra_cycles_over_window, render: (v) => Number(v).toFixed(2), note: `extra precession cycles accumulated over the window, ${w}` };
    }
    for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg'], ['Lr04Full', 'lr04-full'], ['Cenogrid', 'cenogrid'], ['Cheng', 'cheng']]) {
      out[`evolvingClockDeltaR2L1${key}`] = { get: () => clk().results[reg].delta_r2_l1, render: signed5, note: `ΔR² (L1 only) of the clock-of-date fit against the J2000-period fit, ${reg}` };
      out[`evolvingClockDeltaR2Total${key}`] = { get: () => clk().results[reg].delta_r2_total, render: signed5, note: `ΔR² (L1+L2+L3) of the clock-of-date fit against the J2000-period fit, ${reg}` };
      out[`evolvingClockMaxShiftKyr${key}`] = { get: () => clk().results[reg].max_shift_kyr, render: kyr1, unit: 'kyr', note: `largest line-time shift at the window end (the longest p-line), ${reg}` };
      out[`evolvingClockBestScale${key}`] = { get: () => clk().results[reg].scale_scan.best_scale, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(1), note: `the warp scale k the record prefers (k = 1 the model's clock, 0 the shipped fit), ${reg}` };
      out[`evolvingClockDeltaR2AtScaleMinusOne${key}`] = { get: () => clk().results[reg].scale_scan.at_minus_one, render: signed5, note: `ΔR² total with the counter-rotating warp (k = −1) — the sign control, ${reg}` };
      out[`evolvingClockHalfADeltaR2${key}`] = { get: () => clk().results[reg].halves_delta_r2_total_at_one[0], render: signed5, note: `ΔR² total at k = 1 on the younger half of the window, fitted alone, ${reg}` };
      out[`evolvingClockHalfBDeltaR2${key}`] = { get: () => clk().results[reg].halves_delta_r2_total_at_one[1], render: signed5, note: `ΔR² total at k = 1 on the older half of the window, fitted alone, ${reg}` };
      out[`evolvingClockPreferredDeltaP${key}`] = { get: () => clk().results[reg].dp_scan.best_dp_arcsec_per_yr, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '″/yr', note: `the constant frequency offset on the p-lines the record prefers (k = 0), ${reg}` };
      out[`evolvingClockPreferredP${key}`] = { get: () => clk().results[reg].dp_scan.implied_p_arcsec_per_yr, render: (v) => Number(v).toFixed(2), unit: '″/yr', note: `the precession rate implied by that offset (artifact p + δp), ${reg}` };
      out[`evolvingClockDeltaR2AtPreferredP${key}`] = { get: () => clk().results[reg].dp_scan.best_delta_r2_total, render: signed5, note: `ΔR² total at the preferred δp, k = 0, ${reg}` };
      out[`evolvingClockGainAtPreferredP${key}`] = { get: () => clk().results[reg].dp_scan.clock_gain_at_best_dp, render: signed5, note: `the composed clock's own gain (k = 1) on top of the preferred δp, ${reg}` };
      out[`evolvingClockPreferredDeltaPObliquity${key}`] = { get: () => clk().results[reg].dp_scan_by_family['obliquity'].best_dp_arcsec_per_yr, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '″/yr', note: `the preferred constant offset on the OBLIQUITY lines alone (the climatic-precession lines at their shipped periods), ${reg}` };
      out[`evolvingClockDeltaR2AtPreferredPObliquity${key}`] = { get: () => clk().results[reg].dp_scan_by_family['obliquity'].best_delta_r2_total, render: signed5, note: `ΔR² total at that obliquity-only offset, ${reg}` };
      out[`evolvingClockPreferredDeltaPPrecession${key}`] = { get: () => clk().results[reg].dp_scan_by_family['climatic precession'].best_dp_arcsec_per_yr, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '″/yr', note: `the preferred constant offset on the CLIMATIC-PRECESSION lines alone (the obliquity lines at their shipped periods), ${reg}` };
      out[`evolvingClockDeltaR2AtPreferredPPrecession${key}`] = { get: () => clk().results[reg].dp_scan_by_family['climatic precession'].best_delta_r2_total, render: signed5, note: `ΔR² total at that precession-only offset, ${reg}` };
    }
    out.evolvingClockArtifactPArcsecPerYr = { get: () => clk().p_artifact_arcsec_per_yr, render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the general precession in longitude the climatic-precession lines were derived with (data/l1-physical-lines.json config.pArcsecPerYr)' };
    out.evolvingClockArtifactPInertialArcsecPerYr = { get: () => clk().p_inertial_artifact_arcsec_per_yr, render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the rate the obliquity lines were derived with (data/l1-physical-lines.json config.pObliquityArcsecPerYr): v23.0 the realized pole rate over the LR04 window — the spin axis\'s inertial rate of date with its of-date factors, averaged; v22.0 took the J2000 instant (50.385)' };
    // The two J2000 precession rates of the model surface — ONE home for the line derivation's inputs
    out.spinAxisInertialRateArcsecPerYrJ2000 = { get: () => physModel().lunisolar.spinAxisInertialRateArcsecPerYrJ2000, render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the spin axis\'s INERTIAL precession rate at J2000 — the self-anchored rate the hybrid obliquity integrates on (the general precession plus the planetary mean the N-body ecliptic\'s motion carries, +0.097 ≡ IAU\'s planetary precession ψ_A − p_A); the obliquity lines p + sᵢ carry it. La2004\'s precession frequency (50.476) sits 0.09 above it.' };
    out.spinAxisInertialPeriodYearsJ2000 = { get: () => physModel().lunisolar.spinAxisInertialPeriodYearsJ2000, render: (v) => thousands(v, 0), unit: 'yr', note: 'the same as a period' };
    out.spinAxisInertialMinusGeneralArcsecPerYr = { get: () => physModel().lunisolar.spinAxisInertialRateArcsecPerYrJ2000 - physModel().lunisolar.meanRateArcsecPerYrAtYear(2000), render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(3), unit: '″/yr', note: 'the planetary mean: the inertial spin-axis rate minus the general precession in longitude at J2000' };
    out.evolvingClockGainAfterPreferredPMax = { get: () => clk().verdict.max_clock_gain_after_preferred_dp, render: signed5, note: 'largest gain of the composed clock (k = 1) on top of the preferred δp over all windows' };
    out.evolvingClockPreferredDeltaPMinLr04 = { get: () => clk().verdict.preferred_dp_lr04_min, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '″/yr', note: 'smallest preferred δp over the four LR04 windows' };
    out.evolvingClockPreferredDeltaPMaxLr04 = { get: () => clk().verdict.preferred_dp_lr04_max, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '″/yr', note: 'largest preferred δp over the four LR04 windows' };
    // Fit-methodology diagnostics on the shipped lines (scripts/fit_methodology_diagnostics.py, doc 92 §9.5)
    const fdg = () => rd('data/fit-methodology-diagnostics.json');
    const f3s = (v) => Number(v).toFixed(3);
    out.fitDiagLineCount = { get: () => fdg().metadata.n_lines, render: (v) => String(v), note: 'shipped L1 lines in the design matrix' };
    for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg'], ['Lr04Full', 'lr04-full']]) {
      // three significant figures; the large regimes' values in the site's scientific notation (a bare 1.77e+6 typesets as a binary plus in TeX)
      const sig3 = (v) => (Math.abs(v) >= 1e4 ? fmtSci(v, 2) : String(Number(Number(v).toPrecision(3))));   // 3230, not 3.23e+3
      out[`fitDiagCond${key}`] = { get: () => fdg().regimes[reg].conditioning.condition_number, render: sig3, note: `condition number of the centred L1 design matrix, ${reg}` };
      out[`fitDiagMaxVif${key}`] = { get: () => fdg().regimes[reg].vif.max_vif, render: sig3, note: `largest variance inflation factor among the L1 columns, ${reg}` };
      out[`fitDiagUnresolvedGroups${key}`] = { get: () => fdg().regimes[reg].rayleigh.n_unresolved_groups, render: (v) => String(v), note: `groups of lines closer than one Rayleigh element (1/T) of the window, ${reg}` };
      out[`fitDiagUnresolvedLines${key}`] = { get: () => fdg().regimes[reg].rayleigh.n_lines_in_unresolved_groups, render: (v) => String(v), note: `lines inside those groups, ${reg}` };
      out[`fitDiagOlsR2${key}`] = { get: () => fdg().regimes[reg].ols.r2_l1, render: (v) => Number(v).toFixed(4), note: `L1-layer R² of plain OLS on normalized data, ${reg}` };
      out[`fitDiagRidgeR2${key}`] = { get: () => fdg().regimes[reg].ridge_shipped.r2_l1, render: (v) => Number(v).toFixed(4), note: `L1-layer R² of the shipped ridge (λ = L1_RIDGE_LAMBDA), ${reg}` };
      out[`fitDiagOlsMaxAmp${key}`] = { get: () => fdg().regimes[reg].ols.max_amp, render: f3s, note: `largest L1 amplitude under OLS (normalized units), ${reg}` };
      out[`fitDiagRidgeMaxAmp${key}`] = { get: () => fdg().regimes[reg].ridge_shipped.max_amp, render: f3s, note: `largest L1 amplitude under the shipped ridge (normalized units), ${reg}` };
      out[`fitDiagForwardGrowth${key}`] = { get: () => fdg().regimes[reg].shipped_fit_forward_growth.growth_ratio_total_ptp, render: (v) => Number(v).toFixed(2), unit: '×', note: `shipped fit (L1 ridge + L3): forward-grid ptp over in-sample ptp, ${reg}` };
    }
    const lad = () => fdg().ladder_post_mpt;
    const ladRow = (lambda) => lad().rows.find((r) => r.lambda === lambda && !r.kept_lines);
    out.fitDiagLadderOlsForwardMin = { get: () => ladRow(0).forward_min, render: (v) => Number(v).toFixed(2), note: 'post-MPT OLS L1 layer, forward-grid minimum (normalized units)' };
    out.fitDiagLadderOlsForwardMax = { get: () => ladRow(0).forward_max, render: (v) => Number(v).toFixed(2), note: 'post-MPT OLS L1 layer, forward-grid maximum' };
    out.fitDiagLadderOlsForwardPtp = { get: () => ladRow(0).forward_ptp, render: (v) => Number(v).toFixed(2), note: 'post-MPT OLS L1 layer, forward-grid peak-to-peak' };
    out.fitDiagLadderOlsInSamplePtp = { get: () => ladRow(0).in_sample_ptp, render: (v) => Number(v).toFixed(2), note: 'post-MPT OLS L1 layer, in-sample peak-to-peak' };
    out.fitDiagLadderRidgeForwardMin = { get: () => ladRow(1).forward_min, render: (v) => Number(v).toFixed(2), note: 'post-MPT ridge λ = 1 L1 layer, forward-grid minimum' };
    out.fitDiagLadderRidgeForwardMax = { get: () => ladRow(1).forward_max, render: (v) => Number(v).toFixed(2), note: 'post-MPT ridge λ = 1 L1 layer, forward-grid maximum' };
    out.fitDiagLadderRidgeForwardPtp = { get: () => ladRow(1).forward_ptp, render: (v) => Number(v).toFixed(2), note: 'post-MPT ridge λ = 1 L1 layer, forward-grid peak-to-peak' };
    out.fitDiagLadderRidgeMinusOlsR2 = { get: () => lad().ridge_minus_ols_r2, render: sdr, note: 'post-MPT L1-layer R², ridge λ = 1 minus OLS' };
    out.fitDiagLadderOlsOverRidgeMaxAmp = { get: () => lad().ols_over_ridge_max_amp, render: (v) => Number(v).toFixed(1), unit: '×', note: 'post-MPT largest L1 amplitude, OLS over ridge λ = 1' };
    out.fitDiagLadderThinnedLines = { get: () => lad().rows.find((r) => r.kept_lines).n_lines, render: (v) => String(v), note: 'lines kept by the Rayleigh-spacing thin, post-MPT' };
    out.fitDiagLadderThinnedMinusRidgeR2 = { get: () => lad().thinned_minus_ridge_r2, render: sdr, note: 'post-MPT L1-layer R², Rayleigh-thinned OLS minus ridge λ = 1' };
    out.evolvingClockMaxDeltaR2Total = { get: () => clk().verdict.max_delta_r2_total, render: signed5, note: 'largest total ΔR² of the clock-of-date fit over all windows' };
    out.evolvingClockMaterialThreshold = { get: () => clk().verdict.material_threshold, render: (v) => String(v), note: 'the pre-stated ΔR² a clock-of-date gain must exceed to count as material' };
    for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg'], ['Lr04Full', 'lr04-full']]) {
      out[`insolExtInsolOnlyR2${key}`] = { get: () => ext().regime_results._insol_only_r2[reg], render: (v) => Number(v).toFixed(4), note: `R² of the four classical insolation features ALONE (no L1/L2/L3), regime ${reg}` };
      out[`insolExtR2L1${key}`] = { get: () => ext().regime_results[reg].r2_l1, render: (v) => Number(v).toFixed(3), note: `R² of L1 alone, regime ${reg}` };
      out[`insolExtL1OverInsol${key}`] = { get: () => ext().regime_results[reg].r2_l1 / ext().regime_results._insol_only_r2[reg], render: (v) => `${Math.round(Number(v))}×`, note: `R²(L1) / R²(insolation alone), regime ${reg}` };
    }
    for (const [key, blk] of [['Lr04', 'lr04_insol_only'], ['Epica', 'epica_insol_only']]) {
      out[`insolLaskarModelOnlyR2${key}`] = { get: () => las()[blk].model_only_r2, render: (v) => Number(v).toFixed(3), note: `0–500 kyr ${key}: R² of the MODEL insolation features alone (no L1/L2/L3)` };
      out[`insolLaskarLaskarOnlyR2${key}`] = { get: () => las()[blk].laskar_only_r2, render: (v) => Number(v).toFixed(3), note: `0–500 kyr ${key}: R² of the La2010a insolation features alone` };
      out[`insolLaskarOnlyGainPct${key}`] = { get: () => (las()[blk].laskar_only_r2 / las()[blk].model_only_r2 - 1) * 100, render: (v) => `${Math.round(Number(v))}%`, note: `0–500 kyr ${key}: how much more variance La2010a's features alone explain than the model's` };
    }
    for (const [key, blk] of [['Lr04', 'lr04_three_way'], ['Epica', 'epica_three_way']]) {
      out[`insolLaskarV0R2${key}`] = { get: () => las()[blk].r2_l1_l2_l3, render: (v) => Number(v).toFixed(4), note: `0–500 kyr ${key}: R² of L1+L2+L3 only` };
      out[`insolLaskarV1R2${key}`] = { get: () => las()[blk].v1_model_r2, render: (v) => Number(v).toFixed(4), note: `0–500 kyr ${key}: R² with MODEL insolation features` };
      out[`insolLaskarV2R2${key}`] = { get: () => las()[blk].v2_laskar_r2, render: (v) => Number(v).toFixed(4), note: `0–500 kyr ${key}: R² with La2010a insolation features` };
    }
    return out;
  })(),

  earthSunOffsetKm: {
    get: () => Math.round(astro.earthOrbital.earthEccentricityJ2000 * astro.physicalConstants.currentAUDistance),
    render: (v) => thousands(v),
    unit: 'km',
    note: 'a × e — the wobble-center offset',
  },
  earthPerihelionDistanceKm: {
    get: () => Math.round(astro.physicalConstants.currentAUDistance * (1 - astro.earthOrbital.earthEccentricityJ2000)),
    render: (v) => thousands(v),
    unit: 'km',
  },
  earthAphelionDistanceKm: {
    get: () => Math.round(astro.physicalConstants.currentAUDistance * (1 + astro.earthOrbital.earthEccentricityJ2000)),
    render: (v) => thousands(v),
    unit: 'km',
  },
  earthApsidalDifferenceKm: {
    get: () => Math.round(2 * astro.earthOrbital.earthEccentricityJ2000 * astro.physicalConstants.currentAUDistance),
    render: (v) => thousands(v),
    unit: 'km',
  },
  earthPeriApoFluxRatioPct: {
    get: () => {
      const e = astro.earthOrbital.earthEccentricityJ2000;
      return ((1 + e) / (1 - e)) ** 2 * 100 - 100;
    },
    render: (v) => Number(v).toFixed(1),
    unit: '%',
  },
  // The insolation extremes ride the published e's range over the last Myr —
  // the N-body series.
  earthInsolationIncreaseMaxPct: {
    get: () => {
      const e = seriesERange().hi;
      return (1 / Math.sqrt(1 - e * e) - 1) * 100;
    },
    render: (v) => Number(v).toFixed(3),
    unit: '%',
    note: 'orbit-averaged flux excess over circular at the series’ maximum e over the last Myr',
  },
  earthInsolationIncreaseMinPct: {
    get: () => {
      const e = seriesERange().lo;
      return (1 / Math.sqrt(1 - e * e) - 1) * 100;
    },
    render: (v) => Number(v).toFixed(3),
    unit: '%',
    note: 'orbit-averaged flux excess over circular at the series’ minimum e over the last Myr',
  },
  earthInsolationDifferencePct: {
    get: () => {
      const hi = seriesERange().hi;
      const lo = seriesERange().lo;
      return ((1 / Math.sqrt(1 - hi * hi)) - (1 / Math.sqrt(1 - lo * lo))) * 100;
    },
    render: (v) => Number(v).toFixed(3),
    unit: '%',
  },

  // ── Per-planet eccentricities ───────────────────────────────────────────
  // What is published here is the OBSERVATION: orbitalEccentricityJ2000, the
  // JPL value each planet's chain is anchored on.
  ...Object.fromEntries(['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
    .map((p) => [`${p}EccJ2000`, {
      get: () => C.planets[p].orbitalEccentricityJ2000,
      render: (v) => Number(v).toFixed(5),
      note: 'JPL observed',
    }])),

  // ── Per-planet inclinations and ascending nodes ─────────────────────────
  // InclEcl: the J2000 ecliptic inclination (composed constants).
  // OmegaSS: Souami & Souchay (2012) Table 2 invariable-plane nodes — the
  //   website TYPES these as literals; we derive them from astro-reference's
  //   ascendingNodesSouamiSouchay block (same digits, one source).
  // OmegaDelta: the CHAIN's invariable-plane node of date at J2000, expressed
  //   in the S&S longitude origin via the DERIVED conversion (the K5c
  //   node-origin derivation; inv-plane-frame.cjs), minus the S&S reference —
  //   the honest delta from the path that ships. Residual is element class
  //   (chain elements-of-date vs S&S mean elements), scaling as 1/sin(i_inv).
  ...(() => {
    let chainCache = null;
    const chainNodeSS = (p) => {
      if (!chainCache) {
        const KC = require(join(ROOT, 'packages', 'physics', 'src', 'planets', 'keplerian-chain.cjs'));
        const IPF = require(join(ROOT, 'packages', 'physics', 'src', 'planets', 'inv-plane-frame.cjs'));
        const ART = require(join(ROOT, 'packages', 'physics', 'src', 'planets', 'chain-artifact.js')).CHAIN_ARTIFACT;
        const chains = KC.buildPlanetChainsFromArtifactData(ART);
        const origin = IPF.computeEquatorNodeOriginSFrameDeg(ART.invariablePlane, astro.earthOrbital.obliquityJ2000_deg);
        chainCache = { KC, chains, origin };
      }
      const s = chainCache.KC.computePlanetElementsAtYear(2000, chainCache.chains[p], chainCache.chains).ascNodeInvPlaneDeg;
      return (((s - chainCache.origin) % 360) + 360) % 360;
    };
    // The spherical-triangle identity cos i_ecl = cos i_P cos i_E + sin i_P sin i_E cos(Ω_P − Ω_E)
    // — the closed-form node calibration (tools/explore/analytical-ascending-nodes.js) run
    // forward. Three node sets are closed against JPL's J2000 ecliptic inclination: S&S 2012
    // as published, the closed-form VERIFIED node (astro-reference planetOrbitalElements
    // .ascendingNodeInvPlaneClosedForm, solved to close this identity — a reference
    // derivation), and the chain's own
    // J2000 (i, Ω) pairs on the banked plane, Earth's included (the origin cancels in ΔΩ).
    const D = Math.PI / 180;
    const iEclDeg = (ip, Wp, ie, We) => Math.acos(Math.cos(ip * D) * Math.cos(ie * D) + Math.sin(ip * D) * Math.sin(ie * D) * Math.cos((Wp - We) * D)) / D;
    const closureArcsec = (p, omegaDeg) => (iEclDeg(astro.planetOrbitalElements[p].invPlaneInclinationJ2000, omegaDeg,
      astro.earthOrbital.earthInclinationJ2000_deg, astro.earthOrbital.earthAscendingNodeInvPlane)
      - astro.planetOrbitalElements[p].eclipticInclinationJ2000) * 3600;
    const chainEl = (p) => { chainNodeSS(p === 'earth' ? 'mercury' : p); return chainCache.KC.computePlanetElementsAtYear(2000, chainCache.chains[p], chainCache.chains); };
    return Object.fromEntries(['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
      .flatMap((p) => [
        [`${p}InclEcl`, {
          get: () => C.planets[p].eclipticInclinationJ2000,
          render: (v) => Number(v).toFixed(3),
          unit: '°',
        }],
        [`${p}OmegaSS`, {
          get: () => astro.ascendingNodesSouamiSouchay[p],
          render: (v) => Number(v).toFixed(2),
          unit: '°',
          note: 'Souami & Souchay 2012, external reference',
        }],
        [`${p}OmegaDelta`, {
          get: () => {
            const d = chainNodeSS(p) - astro.ascendingNodesSouamiSouchay[p];
            return ((d + 540) % 360) - 180;
          },
          render: (v) => fmtSignedPct(v, 2),
          unit: '°',
          note: 'chain node (S&S convention, derived conversion) minus S&S 2012 — element class (of-date vs mean elements)',
        }],
        [`${p}OmegaVerified`, {
          get: () => astro.planetOrbitalElements[p].ascendingNodeInvPlaneClosedForm,
          render: (v) => Number(v).toFixed(2),
          unit: '°',
          note: 'closed-form J2000 node: Ω solved from the spherical triangle (JPL J2000 ecliptic inclination, S&S invariable-plane inclination, Earth’s S&S inclination and node) — astro-reference ascendingNodeInvPlaneClosedForm; S&S origin',
        }],
        [`${p}EclInclSSClosureArcsec`, {
          get: () => closureArcsec(p, astro.ascendingNodesSouamiSouchay[p]),
          render: (v) => fmtSignedPct(v, 1),
          unit: '″',
          note: 'ecliptic inclination from the spherical triangle on the S&S 2012 node, minus JPL J2000 (arcsec)',
        }],
        [`${p}EclInclVerifiedClosureArcsec`, {
          get: () => closureArcsec(p, astro.planetOrbitalElements[p].ascendingNodeInvPlaneClosedForm),
          render: (v) => fmtSignedPct(v, 1),
          unit: '″',
          note: 'ecliptic inclination from the spherical triangle on the closed-form verified node, minus JPL J2000 (arcsec; zero by construction up to the stored node’s 2-dp rounding)',
        }],
        [`${p}EclInclChainClosureArcsec`, {
          get: () => {
            const e = chainEl(p), E = chainEl('earth');
            return (iEclDeg(e.inclInvPlaneDeg, e.ascNodeInvPlaneDeg, E.inclInvPlaneDeg, E.ascNodeInvPlaneDeg) - astro.planetOrbitalElements[p].eclipticInclinationJ2000) * 3600;
          },
          render: (v) => fmtSignedPct(v, 1),
          unit: '″',
          note: 'the same identity on the chain’s own J2000 (i, Ω) pairs — planet and Earth on the banked invariable plane — minus JPL J2000 (arcsec): the chain’s J2000 ecliptic inclination against the catalog',
        }],
      ]));
  })(),

  // ── Obliquity family ────────────────────────────────────────────────────
  // Min/max are the envelope of the PUBLISHED obliquity — the hybrid — over
  // the last million years (100-yr samples; the La2004 comparison window,
  // doc 109 §18).
  ...(() => {
    const envelope = () => {
      let min = Infinity, max = -Infinity;
      for (let y = -1_000_000; y <= 2000; y += 100) {
        const obliq = oneEps(y);
        if (obliq < min) min = obliq;
        if (obliq > max) max = obliq;
      }
      return { min, max };
    };
    let cached;
    const env = () => (cached ??= envelope());
    return {
      obliquityMin: { get: () => env().min, render: (v) => Number(v).toFixed(2), unit: '°' },
      obliquityMax: { get: () => env().max, render: (v) => Number(v).toFixed(2), unit: '°' },
      obliquityMinRound: { get: () => env().min, render: (v) => Number(v).toFixed(2), unit: '°' },
      obliquityMaxRound: { get: () => env().max, render: (v) => Number(v).toFixed(2), unit: '°' },
      obliquityRangeInline: {
        // get() must return a number for resolveAll's sanity guard; render
        // reads both extrema from the cached envelope directly.
        get: () => env().min,
        render: () => `~${env().min.toFixed(2)}° – ~${env().max.toFixed(2)}°`,
      },
    };
  })(),

  // ── Cycle timing (phase-dependent scans) ────────────────────────────────
  // These ask WHEN, not how much — extremum searches over the runtime
  // evaluators: the hybrid obliquity and the one-source inclination — the two
  // published quantities (the one-source route puts the last inclination
  // maximum where the engine's Earth-orbit normal does).
  ...(() => {
    let obliqScan;
    const nextObliqMin = () => {
      if (!obliqScan) {
        const f = oneEps;   // the published obliquity (the hybrid)
        let mn = Infinity, mnYr = 0;
        for (let y = 2000; y <= 35000; y++) {
          const o = f(y);
          if (o < mn) { mn = o; mnYr = y; }
        }
        obliqScan = { mn, mnYr };
      }
      return obliqScan;
    };
    return {
      obliquityNextMin: { get: () => nextObliqMin().mn, render: (v) => Number(v).toFixed(2), unit: '°' },
      obliquityNextMinYear: { get: () => nextObliqMin().mnYr, render: (v) => thousands(v) },
    };
  })(),
  // ── Precession family (11-2m) — the scan keys ───────────────────────────
  // The scans ride the ONE published family (the one-family route — the beats
  // of its own years, SI seconds). Porting these surfaced the fourth WEBSITE
  // defect: its forecast scan used the cardinal-mean solar year +
  // snapshot-phase sidereal Fourier and read 25,314 @ 12,411 where the
  // simulator computes 25,312 @ 12,440 (site routes corrected in
  // dayYear.ts/precession.ts, snapshot regenerated). The full-cycle envelope
  // and J2000 rates were robust to the route difference; only the ±35 kyr
  // forecast extrema moved.
  ...(() => {
    // The published family is the one-family route — the beats of ITS years
    // (the scans stay inside ±2 Myr, the published window).
    const precAt = (y) => {
      const Y = oneYL();
      return { a: Y.axialPrecessionYearsAtYear(y), p: Y.perihelionPrecessionYearsAtYear(y), i: Y.inclinationPrecessionYearsAtYear(y) };
    };
    let forecast = null, cycle = null;
    const axialForecast = () => {
      if (!forecast) {
        let mn = Infinity, mnYr = 0, mx = -Infinity, mxYr = 0;
        for (let y = 2000; y <= 35000; y++) {
          const a = precAt(y).a;
          if (a < mn) { mn = a; mnYr = y; }
          if (a > mx) { mx = a; mxYr = y; }
        }
        forecast = { mn, mnYr, mx, mxYr };
      }
      return forecast;
    };
    const cycleScan = () => {
      if (!cycle) {
        let aMn = Infinity, aMx = -Infinity, pMn = Infinity, pMx = -Infinity, iMn = Infinity, iMx = -Infinity;
        // one apsidal circulation of Earth's orbit from J2000 — the span of the
        // of-date factors' dominant modulation
        const span = Math.round(oneYL().inclinationPrecessionYearsAtYear(2000));
        for (let y = 2000; y <= 2000 + span; y++) {
          const r = precAt(y);
          if (r.a < aMn) aMn = r.a;
          if (r.a > aMx) aMx = r.a;
          if (r.p < pMn) pMn = r.p;
          if (r.p > pMx) pMx = r.p;
          if (r.i < iMn) iMn = r.i;
          if (r.i > iMx) iMx = r.i;
        }
        cycle = { aMn, aMx, pMn, pMx, iMn, iMx };
      }
      return cycle;
    };
    const wholeYears = (v) => thousands(Math.round(v));
    return {
      axialPrecMinPeriod: { get: () => axialForecast().mn, render: wholeYears, unit: 'yr', note: 'next forecast minimum of the axial precession period (scan 2000..+35000)' },
      axialPrecMinYear:   { get: () => axialForecast().mnYr, render: (v) => thousands(v) },
      axialPrecMaxPeriod: { get: () => axialForecast().mx, render: wholeYears, unit: 'yr' },
      axialPrecMaxYear:   { get: () => axialForecast().mxYr, render: (v) => thousands(v) },
      axialPrecCycleMin:  { get: () => cycleScan().aMn, render: wholeYears, unit: 'yr', note: 'axial precession period extrema over one apsidal circulation from J2000' },
      axialPrecCycleMax:  { get: () => cycleScan().aMx, render: wholeYears, unit: 'yr' },
      periPrecCycleMin:   { get: () => cycleScan().pMn, render: wholeYears, unit: 'yr' },
      periPrecCycleMax:   { get: () => cycleScan().pMx, render: wholeYears, unit: 'yr' },
      axialPrecJ2000:     { get: () => precAt(2000).a, render: wholeYears, unit: 'yr', note: 'instantaneous J2000 axial precession period — the one-family route, the published family' },
      periPrecJ2000:      { get: () => precAt(2000).p, render: wholeYears, unit: 'yr' },
    };
  })(),

  // ── Obliquity reference tables (11-2n) — Model vs La2004 vs Chapront ────
  // Model values from the engine's computeObliquityEarth; La2004 values
  // DERIVED from the tracked artifact public/input/la2004-orbital-solution
  // .json (1-kyr grid, years-from-J2000 axis, linear interpolation at the
  // three off-grid epochs) — the website typed all twelve as literals citing
  // exactly that file; Chapront (2002) citation values from astro-reference's
  // obliquityChapront2002 block (the 11-2i Souami pattern: citations live in
  // the tracked reference JSON, one source).
  ...(() => {
    const laskarObliquityDeg = (calYear) => {
      const rows = new Map(rd('public/input/la2004-orbital-solution.json').data
        .map((r) => [r.year, r.obliquity]));
      const t = calYear - 2000;
      if (rows.has(t)) return rows.get(t);
      const lo = Math.floor(t / 1000) * 1000;
      const hi = lo + 1000;
      if (!rows.has(lo) || !rows.has(hi)) {
        throw new Error(`model-values: La2004 grid has no bracket for calendar year ${calYear}`);
      }
      return rows.get(lo) + ((t - lo) / 1000) * (rows.get(hi) - rows.get(lo));
    };
    const oeOb = (y) => oneEps(y);   // the published obliquity (the hybrid)
    const refs = [
      { year: -10000, key: '10000BC', chapront: 'deg10000BC' },
      { year: -9233,  key: '9233BC' },
      { year: -1000,  key: '1000BC' },
      { year: 2000,   key: '2000AD' },
      { year: 2050,   key: '2050AD' },
      { year: 3000,   key: '3000AD' },
      { year: 5000,   key: '5000AD' },
      { year: 7000,   key: '7000AD' },
      { year: 10000,  key: '10000AD', chapront: 'deg10000AD' },
      { year: 11725,  key: '11725AD' },
      { year: 12000,  key: '12000AD' },
      { year: 20000,  key: '20000AD' },
    ];
    const out = {};
    for (const r of refs) {
      out[`obliqModel${r.key}`] = {
        get: () => oeOb(r.year),
        render: (v) => Number(v).toFixed(4),
        unit: '°',
      };
      out[`obliqLaskar${r.key}`] = {
        get: () => laskarObliquityDeg(r.year),
        render: (v) => Number(v).toFixed(4),
        unit: '°',
        note: 'La2004 obliquity from the tracked artifact (interpolated where off-grid)',
      };
      out[`obliqModelMinusLaskar${r.key}Deg`] = {
        get: () => oeOb(r.year) - laskarObliquityDeg(r.year),
        render: (v) => (Math.abs(Number(v)) < 5e-5 ? '0.0000' : (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(4)),
        unit: '°',
        note: 'the published obliquity minus La2004 at this epoch — two integrations compared, the Difference column of the paper\'s derived-vs-references table',
      };
      if (r.chapront) {
        out[`obliqChapront${r.key}`] = {
          get: () => astro.obliquityChapront2002[r.chapront],
          render: (v) => Number(v).toFixed(4),
          unit: '°',
          note: 'Chapront, Chapront-Touze & Francou (2002) citation value',
        };
      }
    }
    out.obliquityCurrent = {
      get: () => oeOb(2000),
      render: (v) => Number(v).toFixed(4),
      unit: '°',
    };
    return out;
  })(),

  // Next turning points of the millennial LOD cycle — sign-change scan of the
  // 4-flag + swing δLOD sum, mirroring the website's forward scan (descending
  // phase at J2000, so trough first, then peak).
  ...(() => {
    let turns = null;
    const stackTurns = () => {
      if (!turns) {
        let prev = dtl().dtCycleLodCorrectionSum(2000);
        let prevSign = 0, trough = 0, peak = 0;
        for (let y = 2001; y <= 6000 && (trough === 0 || peak === 0); y++) {
          const v = dtl().dtCycleLodCorrectionSum(y);
          const s = Math.sign(v - prev);
          if (prevSign !== 0 && s !== 0 && s !== prevSign) {
            if (prevSign < 0 && trough === 0) trough = y - 1;
            else if (prevSign > 0 && trough !== 0 && peak === 0) peak = y - 1;
          }
          if (s !== 0) prevSign = s;
          prev = v;
        }
        turns = { trough, peak };
      }
      return turns;
    };
    return {
      stackNextTroughYear: { get: () => stackTurns().trough, render: (v) => thousands(v) },
      stackNextPeakYear:   { get: () => stackTurns().peak, render: (v) => thousands(v) },
    };
  })(),

  // ── Earth invariable-plane inclination family (11-2o) ───────────────────
  // The mean, minimum and maximum of Earth's inclination to the invariable
  // plane over the banked ±10-Myr series — the engine's own normal (the API's
  // earth.inclinationDeg); J2000 / node / anchor from astro-reference
  // earthOrbital (the node is the Souami & Souchay value).
  earthInclMean: {
    get: () => chainInclStats('earth').mean,
    render: (v) => Number(v).toFixed(5),
    unit: '°',
    note: 'the mean of Earth\'s inclination to the invariable plane over the banked ±10-Myr series — the engine\'s one-source normal ',
  },
  earthInclMin: {
    get: () => chainInclStats('earth').min,
    render: (v) => Number(v).toFixed(3),
    unit: '°',
    note: 'the minimum of Earth\'s inclination to the invariable plane over the banked ±10-Myr series',
  },
  earthInclMax: {
    get: () => chainInclStats('earth').max,
    render: (v) => Number(v).toFixed(3),
    unit: '°',
    note: 'the maximum of Earth\'s inclination to the invariable plane over the banked ±10-Myr series',
  },
  earthInclJ2000: {
    get: () => astro.earthOrbital.earthInclinationJ2000_deg,
    render: (v) => Number(v).toFixed(5),
    unit: '°',
  },
  earthAscNodeJ2000: {
    get: () => astro.earthOrbital.earthAscendingNodeInvPlane,
    render: (v) => Number(v).toFixed(2),
    unit: '°',
    note: 'Souami & Souchay invariable-plane ascending node',
  },

  // ── Year/day-length family (11-2p) — the unit-trap tier ─────────────────
  // Every quantity pinned to its exact browser twin. MEAN family: the
  // kinematic day basis — meanLengthOfDay, NOT Layer-4 LOD_real. J2000 family:
  // SI seconds, SI days (the one-family route at 2000).
  // stellarDayJ2000 uses OF-DATE obliquity at 2000 — porting it surfaced the
  // fifth website defect: its J2000 constant used the MEAN-ε RA projection,
  // one final digit below the simulator's readout (86,164.098895 vs .098896;
  // fixed website-side, snapshot regenerated).
  ...(() => {
    // the mean sidereal and stellar day at J2000 — the deep-time chain's days of date at age 0 (ONE home
    // deltat/deep-time-chain `meanSiderealDayAtAge` / `meanStellarDayAtAge`; tools/lib carries no J2000 constant)
    const meanSiderealDaySeconds = () => dtl().meanSiderealDayAtAge(0);
    const meanStellarDaySeconds = () => dtl().meanStellarDayAtAge(0);
    return {
      meanSolarYearDays:     { get: () => C.meanSolarYearDays, render: (v) => thousands(v, 7), unit: 'd' },
      meanSolarYearDaysFull: { get: () => C.meanSolarYearDays, render: (v) => thousands(v, 12), unit: 'd', note: 'full-precision form for derivation contexts' },
      // The J2000 year lengths of date are the one-family route — SI seconds, SI days.
      solarYearJ2000Days:    { get: () => oneYL().tropicalYearSecondsAtYear(2000) / 86400, render: (v) => thousands(v, 7), unit: 'd', note: 'the one-family tropical year of date at J2000, SI days (tweakpane predictions.solarYearDays)' },
      solarYearJ2000Seconds: { get: () => oneYL().tropicalYearSecondsAtYear(2000), render: (v) => thousands(v, 2), unit: 's', note: 'tweakpane predictions.solarYearSeconds — the one-family tropical year of date at J2000' },
      meanSiderealYearDays:  { get: () => C.meanSiderealYearDays, render: (v) => thousands(v, 7), unit: 'd', note: 'the IAU sidereal year in days' },
      meanSiderealYearDaysFull: { get: () => C.meanSiderealYearDays, render: (v) => v.toFixed(9), unit: 'd', note: '9-dp render of meanSiderealYearDays' },
      siderealYearSeconds:   { get: () => C.meanSiderealYearSeconds, render: (v) => thousands(v, 2), unit: 's', note: 'IAU sidereal year in SI seconds (31,558,149.7635)' },
      siderealYearJ2000Days: { get: () => oneYL().siderealYearSecondsAtYear(2000) / 86400, render: (v) => thousands(v, 8), unit: 'd', note: 'the one-family sidereal year of date at J2000 (the λ̇ channel), SI days' },
      anomalisticYearDays:   { get: () => oneYL().anomalisticYearSecondsAtYear(2000) / 86400, render: (v) => thousands(v, 7), unit: 'd' },
      anomalisticYearDaysFull: { get: () => oneYL().anomalisticYearSecondsAtYear(2000) / 86400, render: (v) => v.toFixed(9), unit: 'd', note: '9-dp render of the J2000 anomalistic year — the one-family law of date at 2000' },
      anomalisticYearSeconds: { get: () => oneYL().anomalisticYearSecondsAtYear(2000), render: (v) => thousands(v, 2), unit: 's', note: 'the J2000 anomalistic year, SI seconds — the law of date at 2000' },
      anomalisticYearSimon1994Days: { get: () => astro.knownValues.simon1994AnomalisticYearDays, render: (v) => String(v), unit: 'days', note: 'Simon et al. 1994 MEAN element — a citation (apsidal rate 11.6124 ″/yr); the model derives its own' },
      anomalisticYearSimon1994DeltaSeconds: { get: () => oneYL().anomalisticYearSecondsAtYear(2000) - astro.knownValues.simon1994AnomalisticYearDays * 86400, render: (v) => (v >= 0 ? '+' : '') + Number(v).toFixed(3), unit: 's', note: 'model (the series\' secular apsidal tangent) − Simon (mean element): the secular-vs-mean-element convention, 0.0031 ″/yr of apsidal rate' },
      anomalisticYearJ2000Days: { get: () => oneYL().anomalisticYearSecondsAtYear(2000) / 86400, render: (v) => thousands(v, 7), unit: 'd', note: 'the one-family anomalistic year of date at J2000 (the movement’s own apsidal line — the scene’s perihelion), SI days' },
      anomalisticYearJ2000Seconds: { get: () => oneYL().anomalisticYearSecondsAtYear(2000), render: (v) => thousands(v, 2), unit: 's' },
      siderealSolarDiffSeconds: {
        get: () => oneYL().siderealYearSecondsAtYear(2000) - oneYL().tropicalYearSecondsAtYear(2000),
        render: (v) => thousands(v, 1),
        unit: 's',
        note: 'sidereal − tropical year at J2000, the one-family route, SI seconds',
      },
      siderealSolarMeanDiffSeconds: {
        get: () => (C.meanSiderealYearDays - C.meanSolarYearDays) * C.meanLengthOfDay,
        render: (v) => thousands(v, 2),
        unit: 's',
      },
      meanSolarDaySeconds:    { get: () => C.meanLengthOfDay, render: (v) => thousands(v, 6), unit: 's', note: 'LOD_mean, the kinematic day' },
      meanSiderealDaySeconds: { get: meanSiderealDaySeconds, render: (v) => thousands(v, 7), unit: 's' },
      meanStellarDaySeconds:  { get: meanStellarDaySeconds, render: (v) => thousands(v, 7), unit: 's' },
      stellarSiderealDayDiffMs: {
        get: () => (meanStellarDaySeconds() - meanSiderealDaySeconds()) * 1000,
        render: (v) => thousands(v, 2),
        unit: 'ms',
        note: 'the RA-projected (m = p·cos ε) offset — compare IAU 8.373 ms',
      },
      axialCoinRotationMs: {
        get: () => (meanSiderealDaySeconds() / dtl().certifiedAxialPrecessionJ2000Years()) / (C.meanSolarYearDays + 1) * 1000,
        render: (v) => thousands(v, 2),
        unit: 'ms',
        note: 'UNPROJECTED ecliptic-frame count — one extra sidereal day per precession period T_p (the certified J2000 reading) — deliberately not the 8.37 ms projected offset',
      },
      // The two days on the model's PHYSICAL day of J2000 — LOD_real, the
      // tweakpane Solar Day row's day — which the simulator's Days & Years rows
      // and its Framework Verification panel read since 2026-10-03. The
      // published bases are two (owner, 2026-10-09): the SI day of exactly
      // 86,400 s (the IAU inputs siderealDayInputSeconds / stellarDayInputSeconds)
      // and LOD_real (these); the stellar day's RA projection reads the
      // published hybrid ε of date. READ from the model's published surface
      // (lengths.siderealDaySeconds / stellarDaySeconds at 2000 — plan 76 D):
      // the registry had composed both itself with Y the year in KINEMATIC
      // days on the LOD_real day — the same mixed pair the package carried
      // until plan 76 B2 (4.6 µs at J2000), a third copy the fix did not reach.
      siderealDayJ2000Physical: {
        get: () => model().lengths.siderealDaySeconds(2000),
        render: (v) => thousands(v, 6),
        unit: 's',
        note: 'sidereal day on LOD_real of J2000 — the simulator readout basis (solar day of date × Y/(Y + 1), Y the year in LOD_real days); the model\'s published lengths.siderealDaySeconds',
      },
      stellarDayJ2000Physical: {
        get: () => model().lengths.stellarDaySeconds(2000),
        render: (v) => thousands(v, 6),
        unit: 's',
        note: 'stellar day on LOD_real of J2000 — the simulator readout basis (sidereal × (1 + cos ε/(T_p·(Y + 1))), of-date ε); the model\'s published lengths.stellarDaySeconds',
      },
      lodRealJ2000ExcessMs: {
        get: () => (dtl().computeLodRealSecondsAtEpoch(2000) - 86400) * 1000,
        render: (v) => Number(v).toFixed(2),
        unit: 'ms',
        note: 'LOD_real of J2000 minus the SI day of 86,400 s — the split between the IAU day constants and the simulator\'s sidereal/stellar day readouts',
      },
      // The SAME split on each derived day: the published day on LOD_real minus its IAU input on the 86,400-s
      // day. Not the solar excess itself — that excess scaled by the sidereal (stellar) day's ratio to the solar
      // day, 1.695 ms against 1.70 (the paper's "differ by the day's excess" was the approximation; the hu
      // reviewer's finding, 2026-12-27, after plan 76 B2 moved the pair across a rounding boundary).
      siderealDayJ2000ExcessMs: {
        get: () => (model().lengths.siderealDaySeconds(2000) - astro.yearLengthRef.siderealDay) * 1000,
        render: (v) => Number(v).toFixed(2),
        unit: 'ms',
        note: 'siderealDayJ2000Physical minus siderealDayInputSeconds — the sidereal day\'s own excess on LOD_real over its IAU value',
      },
      stellarDayJ2000ExcessMs: {
        get: () => (model().lengths.stellarDaySeconds(2000) - astro.yearLengthRef.stellarDay) * 1000,
        render: (v) => Number(v).toFixed(2),
        unit: 'ms',
        note: 'stellarDayJ2000Physical minus stellarDayInputSeconds — the stellar day\'s own excess on LOD_real over its IAU 2000A value',
      },
    };
  })(),

  // ── dLOD/dt decomposition + J2000 day identities (11-2q) ────────────────
  // The channels come LIVE from the engine's dLodDtDecompositionAtAge at
  // t_Ma = −5e-7 (model epoch 2000.5 — the convention the website's DLOD_*
  // keys are defined on), so the registry carries the derivation itself
  // rather than synced literals. Nets are the engine's own net_L2/L3/L4, not sums of
  // rounded channels — verified to render identically. solarDayJ2000 is the
  // SI day definition (86400 exactly), NOT lodRealPhysical.
  ...(() => {
    let dlod = null;
    const dl = () => { if (!dlod) dlod = dtl().dLodDtDecompositionAtAge(-5e-7); return dlod; };
    const signed2 = (v) => fmtSignedPct(v, 2);
    return {
      dLodDtTidalJ2000:      { get: () => dl().tidal, render: signed2, unit: 'ms/cy', note: 'the lunar tide: the Earth–Moon system\'s own braking under the day-length law (plan 71 B) — the recession\'s, the mean obliquity\'s and the orbit tilt\'s terms of the vertical angular-momentum budget on the cited histories (Farhat 2022 / LLR α₁); the tide models\' lunar constituents read lunarBrakingRefereeMsPerCy' },
      dLodDtSolarJ2000:      { get: () => dl().solar, render: signed2, unit: 'ms/cy', note: 'the solar tide\'s vertical angular-momentum transfer out of the Earth–Moon system — the cited constituents\' dω/dt AND dε/dt rows (Daher 2021 Table 6: S2 + P1 + the Sun\'s part of K1 and K2 on the model\'s tide-raising ratio) through the day-length law (plan 69 F2, plan 71 B)' },
      dLodDtGiaJ2000:        { get: () => dl().gia, render: signed2, unit: 'ms/cy', note: 'the GIA channel from load physics: the solid Earth\'s relaxation after the last deglaciation, the slow mode solved on the GIA-only present rate (plan 69)' },
      dLodDtMeltJ2000:       { get: () => 86400e3 * (2 / 3) * phys.REFERENCE_DATA.giaModernMelt.j2RateJ2000PerYr / astro.physicalConstants.earthMoiFactorJ2000 * 100, render: signed2, unit: 'ms/cy', note: 'CITATION, not in the model\'s budget: the 20th-century glacier melt\'s J̇₂ (Mitrovica et al. 2015, +2.0 × 10⁻¹¹ /yr) through the degree-2 identity — the channel\'s J2000 rates are pre-industrial' },
      dLodDtAllCyclesJ2000:  { get: () => dl().stack, render: signed2, unit: 'ms/cy', note: 'Σ d/dt of the 4-flag stack' },
      dLodDtResonatorJ2000:  { get: () => dl().resonator, render: signed2, unit: 'ms/cy', note: 'Core-mantle swing (analytic rate)' },
      dLodDtNetSecularJ2000: { get: () => dl().net_L2, render: signed2, unit: 'ms/cy', note: 'lunar + solar + GIA — the pre-industrial secular rate, against the eclipse era\'s +1.78 ± 0.03 (Stephenson, Morrison & Hohenkerk 2016) and IERS +1.75' },
      dLodDtNetL3J2000:      { get: () => dl().net_L3, render: signed2, unit: 'ms/cy' },
      dLodDtNetFullJ2000:    { get: () => dl().net_L4, render: signed2, unit: 'ms/cy', note: 'the shipped Layer-4 observable rate' },
      iersObservedDLodDt: {
        get: () => astro.knownValues.iersObservedDLodDtMsPerCy,
        render: signed2,
        unit: 'ms/cy',
        note: 'IERS observed secular LOD rate — citation, the model comparator',
      },
      solarDayJ2000: {
        get: () => 86400,
        render: (v) => thousands(v, 6),
        unit: 's',
        note: 'the SI day definition — NOT lodRealPhysical (Layer-4 actual LOD)',
      },
      eclipticSiderealDayJ2000: {
        get: () => {
          const sol = dtl().tropicalYearDaysOfDate(2000);
          const sidDay = (sol * dtl().computeLodKinematicSecondsAtEpoch(2000)) / (sol + 1);
          const meanSidDay = (C.meanSolarYearDays / (C.meanSolarYearDays + 1)) * C.meanLengthOfDay;
          const axialCoinMs = (meanSidDay / dtl().certifiedAxialPrecessionJ2000Years()) / (C.meanSolarYearDays + 1) * 1000;
          return sidDay + axialCoinMs / 1000;
        },
        render: (v) => thousands(v, 6),
        unit: 's',
        note: 'sidereal day + the UNPROJECTED per-day precession (ecliptic-longitude counterpart of the stellar day)',
      },
      stackOvershootMs: {
        get: () => ((dtl().computeLodKinematicSecondsAtEpoch(2000) + dtl().h5Correction(2000))
                    - dtl().computeLodRealSecondsAtEpoch(2000)) * 1000,
        render: (v) => thousands(v, 2),
        unit: 'ms',
        note: 'the kinematic day + the ecliptic term minus Layer 4 — |stackNetLodJ2000Ms|, kept in lockstep by derivation',
      },
    };
  })(),

  // ── Eclipse audit + LOD-climate (11-2r) ─────────────────────────────────
  // The eclipse and correlation numbers are MEASURED CAMPAIGN RESULTS with
  // no engine derivation; their tracked homes are the two data/ summary
  // JSONs (provenance in each _description — the website typed all of them
  // as literals). The model-vs-NASA gap keys and percentages are DERIVED
  // from the artifact so a re-run flows through.
  ...(() => {
    const ecl = rd('data/eclipse-audit-summary.json');
    const clim = rd('data/lod-climate-correlation-summary.json');
    const L = ecl.lunar, S = ecl.solar;
    return {
      // The model's apparent Sun and its cardinal instants against JPL Horizons
      // over ±3000 yr (TT cache; tools/verify/sun-vs-horizons.js).
      ...(() => {
        const svh = rd('data/sun-vs-horizons-summary.json');
        const mil = (from) => svh.sun.perMillennium.find((m) => m.from === from);
        const cmil = (from) => svh.cardinal.perMillennium.find((m) => m.from === from);
        const f1 = (v) => Number(v).toFixed(1).replace('-', '−'), f2 = (v) => Number(v).toFixed(2).replace('-', '−');
        const out = {
          sunVsHorizonsSdArcsec:        { get: () => svh.sun.all.sd, render: f2, unit: '″', note: 'model apparent Sun − Horizons, sd over −3000..+3000 (TT, 219k instants)' },
          sunVsHorizonsMeanArcsec:      { get: () => svh.sun.all.mean, render: f2, unit: '″', note: 'model apparent Sun − Horizons, mean over −3000..+3000' },
          sunVsHorizonsModernSdArcsec:  { get: () => svh.sun.window1970to2049.sd, render: f2, unit: '″', note: '1970–2049 sd on the TT-cache definition (the registry instrument\'s UT-cache figure is frameworkSunVsJplRms)' },
          sunVsHorizonsModernMeanArcsec:{ get: () => svh.sun.window1970to2049.mean, render: f2, unit: '″', note: '1970–2049 mean offset (the L0 anchor + aberration conventions)' },
          cardinalVsHorizonsMeanMin:    { get: () => svh.cardinal.all.mean, render: f2, unit: 'min', note: 'model cardinal instants − Horizons\' own crossings, mean over −3000..+3000 (24k events)' },
          cardinalVsHorizonsSdMin:      { get: () => svh.cardinal.all.sd, render: f2, unit: 'min', note: 'model cardinal instants − Horizons, sd over −3000..+3000' },
          sunVsHorizonsN:               { get: () => svh.sun.all.n, render: (v) => thousands(v), note: 'Horizons TT instants compared (10-day grid, ±3000 yr)' },
          sunVsHorizonsWorstMillenniumMeanArcsec: { get: () => Math.max(...svh.sun.perMillennium.map((m) => Math.abs(m.mean))), render: f1, unit: '″', note: 'the largest per-millennium |mean| of model apparent Sun − Horizons over −3000..+3000 — whichever millennium it is (the difference between two equinoxes of date: the model\'s and Horizons\' IAU76/80 frame)' },
          cardinalVsHorizonsWorstMillenniumMeanMin: { get: () => Math.max(...svh.cardinal.perMillennium.map((m) => Math.abs(m.mean))), render: f1, unit: 'min', note: 'the largest per-millennium |mean| of model cardinal instants − Horizons over −3000..+3000' },
        };
        for (const from of [-3000, -2000, -1000, 0, 1000, 2000]) {
          const tag = from < 0 ? `M${-from}` : `P${from}`;
          out[`sunVsHorizonsMean${tag}Arcsec`] = { get: () => mil(from).mean, render: f1, unit: '″', note: `model apparent Sun − Horizons, mean over the millennium ${from}..${from + 1000}` };
          out[`sunVsHorizonsSd${tag}Arcsec`] = { get: () => mil(from).sd, render: f1, unit: '″', note: `sd over the millennium ${from}..${from + 1000}` };
          out[`cardinalVsHorizonsMean${tag}Min`] = { get: () => cmil(from).mean, render: f2, unit: 'min', note: `model cardinal instants − Horizons, mean over ${from}..${from + 1000}` };
        }
        return out;
      })(),
      // THE PRECESSION OF DATE against its two theory referees
      // (tools/verify/equinox-vs-vondrak.js): the equinox vs Vondrák et al. 2011
      // over ±3000 yr, the obliquity vs La2004 over the last Myr, each beside
      // the secular law alone; and the two factors themselves.
      ...(() => {
        const evv = rd('data/equinox-vs-vondrak.json');
        const row = (y) => evv.equinox.rows.find((r) => r.year === y);
        const win = (a, b) => evv.obliquity.windows.find((w) => w.fromKyr === a && w.toKyr === b);
        const s1 = (v) => (v > 0 ? '+' : '') + Number(v).toFixed(1).replace('-', '−'), f1 = (v) => Number(v).toFixed(1), f2 = (v) => Number(v).toFixed(2);
        const out = {
          equinoxVsVondrakMaxAbsArcsec:        { get: () => evv.equinox.maxAbsArcsec, render: f1, unit: '″', note: 'max |model − Vondrák 2011| of the equinox of date over ±3000 yr (theory vs theory; the Sun\'s of-date longitude moves by the negative)' },
          equinoxVsVondrakMaxAbsInnerArcsec:   { get: () => evv.equinox.maxAbsInnerArcsec, render: f1, unit: '″', note: 'the same inside −500…+2500' },
          equinoxSecularOnlyMaxAbsArcsec:      { get: () => evv.equinox.secularOnlyMaxAbsArcsec, render: f1, unit: '″', note: 'max |Δequinox| over ±3000 yr on the secular precession law ALONE (without the two factors of date) — what the factors close' },
          obliqVsVondrakMaxAbsArcsec:          { get: () => evv.equinox.obliquityMaxAbsArcsec, render: f1, unit: '″', note: 'max |model − Vondrák 2011| of the mean obliquity over ±3000 yr' },
          obliqVsLa2004RmsLastMyrArcsec:       { get: () => win(-1000, 0).modelRmsArcsec, render: f1, unit: '″', note: 'obliquity, model − La2004, rms over the last million years (theory vs theory)' },
          obliqSecularOnlyVsLa2004RmsLastMyrArcsec: { get: () => win(-1000, 0).secularOnlyRmsArcsec, render: f1, unit: '″', note: 'the same on the secular precession law alone — the J2000-frozen solar torque drifts out of phase with La2004' },
          obliqVsLa2004RmsLast100KyrArcsec:    { get: () => win(-100, 0).modelRmsArcsec, render: f1, unit: '″', note: 'obliquity, model − La2004, rms over the last 100 kyr' },
          precOfDateSolarTorqueMeanLastMyrPct: { get: () => evv.factors.lastMyr.solarTorque.meanMinusOne * 100, render: (v) => Number(v).toFixed(3), unit: '%', note: 'mean over the last Myr of the solar-torque factor of date minus 1 — the mean e² sits above today\'s, so the precession runs this much faster than the J2000-frozen torque' },
          precOfDateSolarTorqueMaxLastMyrPct:  { get: () => evv.factors.lastMyr.solarTorque.maxMinusOne * 100, render: f2, unit: '%', note: 'largest solar-torque factor of date minus 1 over the last Myr (at the eccentricity maxima)' },
          precOfDateEllipticityAmpLastMyrPct:  { get: () => Math.max(Math.abs(evv.factors.lastMyr.ellipticity.minMinusOne), Math.abs(evv.factors.lastMyr.ellipticity.maxMinusOne)) * 100, render: f2, unit: '%', note: 'largest excursion of J₂(t)/J₂₀ from 1 over the last Myr (the ice-age oblateness; bounded, no secular part)' },
          precOfDateEquinoxShiftAtM1MyrDeg:    { get: () => evv.obliquity.equinoxShiftAtM1MyrDeg, render: f1, unit: '°', note: 'accumulated equinox at −1 Myr, the movement minus the secular law alone' },
          j2RateJ2000Per1e11Yr:                { get: () => evv.factors.j2RateJ2000PerYr * 1e11, render: (v) => Number(v).toFixed(1).replace('-', '−'), unit: '×10⁻¹¹ /yr', note: 'the GIA channel\'s realized dJ₂/dt at J2000 — the observed satellite rate (Cox & Chao 2002) by construction; the model-parameters input j2RateJ2000PerYr' },
        };
        for (const y of [-3000, -2500, -2000, -1500, -1000, -500, 0, 1000, 3000]) {
          const tag = y < 0 ? `M${-y}` : `P${y}`;
          out[`equinoxVsVondrak${tag}Arcsec`] = { get: () => row(y).equinoxArcsec, render: s1, unit: '″', note: `equinox of date, model − Vondrák 2011 at ${y} (+ = east)` };
          out[`equinoxSecularOnly${tag}Arcsec`] = { get: () => row(y).secularOnlyArcsec, render: s1, unit: '″', note: `the same on the secular precession law alone at ${y}` };
        }
        // plan 21 step 2 — the residual decomposed, and the second referee inside its validity window
        out.equinoxLunisolarPartM3000Arcsec = { get: () => evv.equinox.decomposition.atMinus3000.lunisolarPart, render: (v) => (v > 0 ? '+' : '') + Number(v).toFixed(2).replace('-', '−'), unit: '″', note: 'the shipped integration run on Vondrák\'s own ecliptic (P_A/Q_A), minus Vondrák, at −3000 — the LUNISOLAR part of the residual' };
        out.equinoxPlanetaryPartM3000Arcsec = { get: () => evv.equinox.decomposition.atMinus3000.planetaryPart, render: (v) => (v > 0 ? '+' : '') + Number(v).toFixed(2).replace('-', '−'), unit: '″', note: 'what the model\'s N-body ecliptic contributes to the residual at −3000 (shipped − the integration on the referee\'s ecliptic)' };
        out.equinoxPlanetaryPartMaxAbsArcsec = { get: () => evv.equinox.decomposition.planetaryPartMaxAbsArcsec, render: f2, unit: '″', note: 'largest |planetary part| of the equinox residual over ±3000 yr' };
        out.equinoxVsIau2006InnerMaxArcsec = { get: () => evv.equinox.iau2006.modelMaxAbsArcsec, render: f2, unit: '″', note: `max |model − IAU 2006 (P03)| of the equinox of date inside ±${evv.equinox.iau2006.windowYr} yr of J2000 (the polynomials' validity class)` };
        out.equinoxRefereesIau2006InnerMaxArcsec = { get: () => evv.equinox.iau2006.refereesMaxAbsArcsec, render: f2, unit: '″', note: `max |Vondrák 2011 − IAU 2006| inside ±${evv.equinox.iau2006.windowYr} yr — the two referees against each other` };
        return out;
      })(),
      // Mean |residual|, never an RMS — the former key name (lunarResidualRmsSeconds)
      // described the wrong statistic for a value that has always been the mean
      // absolute residual, and the website published it in a table column headed
      // "Mean |residual|" beside NASA's mean-abs figure. Same value as
      // lunarDtBandsFrameworkMeanAbsSeconds below.
      lunarResidualMeanAbsSeconds: { get: () => L.frameworkMeanAbsResidualSeconds, render: (v) => thousands(v), unit: 's', note: 'mean |residual| of the framework against the primary-source lunar timings' },
      lunarResidualMinutes:      { get: () => L.frameworkMeanAbsResidualSeconds / 60, render: (v) => Number(v).toFixed(1), unit: 'min' },
      solarResidualSecondsModel: { get: () => S.frameworkMeanAbsResidualSeconds, render: (v) => thousands(v), unit: 's' },
      solarResidualMinutes:      { get: () => S.frameworkMeanAbsResidualSeconds / 60, render: (v) => Number(v).toFixed(1), unit: 'min' },
      nasaLunarResidualSeconds:  { get: () => L.nasaMeanAbsResidualSeconds, render: (v) => thousands(v), unit: 's' },
      nasaLunarResidualMinutes:  { get: () => L.nasaMeanAbsResidualSeconds / 60, render: (v) => Number(v).toFixed(1), unit: 'min' },
      solarResidualSecondsNasa:  { get: () => S.nasaMeanAbsResidualSeconds, render: (v) => thousands(v), unit: 's' },
      nasaSolarResidualMinutes:  { get: () => S.nasaMeanAbsResidualSeconds / 60, render: (v) => Number(v).toFixed(1), unit: 'min' },
      lunarEventsBeatingNasa:    { get: () => L.eventsBeatingNasa, render: (v) => thousands(v) },
      lunarEventsTotal:          { get: () => L.eventsTotal, render: (v) => thousands(v) },
      lunarEventsRawTotal:       { get: () => L.eventsRawTotal, render: (v) => thousands(v), note: 'raw count before the NASA-polynomial validity filter' },
      lunarBeatingNasaPct:       { get: () => 100 * L.eventsBeatingNasa / L.eventsTotal, render: (v) => Number(v).toFixed(1), unit: '%' },
      solarEventsBeatingNasa:    { get: () => S.eventsBeatingNasa, render: (v) => thousands(v) },
      solarEventsTotal:          { get: () => S.eventsTotal, render: (v) => thousands(v) },
      solarBeatingNasaPct:       { get: () => 100 * S.eventsBeatingNasa / S.eventsTotal, render: (v) => Number(v).toFixed(1), unit: '%' },
      lunarResidualGapAboveNasaSeconds: { get: () => L.frameworkMeanAbsResidualSeconds - L.nasaMeanAbsResidualSeconds, render: (v) => thousands(v), unit: 's' },
      lunarResidualGapAboveNasaMinutes: { get: () => (L.frameworkMeanAbsResidualSeconds - L.nasaMeanAbsResidualSeconds) / 60, render: (v) => Number(v).toFixed(1), unit: 'min' },
      solarResidualGapAboveNasaSeconds: { get: () => S.frameworkMeanAbsResidualSeconds - S.nasaMeanAbsResidualSeconds, render: (v) => fmtSignedPct(v, 0), unit: 's' },
      bondIrdCorrelation:            { get: () => clim.bondIrdPearsonR, render: (v) => fmtSignedPct(v, 2), note: 'out-of-sample Pearson r vs Bond 2001 IRD — shipped as open correspondence, NOT validation (fails the docs/103 null tests)' },
      gisp2CorrelationForComparison: { get: () => clim.gisp2PearsonR, render: (v) => fmtSignedPct(v, 2) },
      signConventionHitsWindow:      { get: () => clim.signConventionHits, render: (v) => String(v) },
      signConventionTotalWindow:     { get: () => clim.signConventionTotal, render: (v) => String(v) },
      validatedWindowStartBC:        { get: () => -clim.validatedWindowStartYear, render: (v) => thousands(v), note: 'rendered as the BC year number' },
      validatedWindowEndAD:          { get: () => clim.validatedWindowEndYear, render: (v) => thousands(v) },
      // The ΔT stack's fitted periods, STATED IN YEARS from the fit file.
      bondYr:      { get: () => Math.round(dtFit.shipped_coefficients.bond.period_yr), render: (v) => thousands(v), unit: 'yr', note: 'the Bond harmonic\'s FIXED period — stated in years and held fixed in the amplitude solve (the amplitudes and phases are the fitted quantities); numerically close to Bond 2001\'s ~1470-yr North Atlantic IRD cycle, an identification the paper carries as a hypothesis' },
      hallstattYr: { get: () => Math.round(dtFit.shipped_coefficients.hallstatt.period_yr), render: (v) => thousands(v), unit: 'yr', note: 'the Hallstatt harmonic\'s FIXED period (held fixed in the solve; amplitude and phase fitted) — numerically close to the solar-activity Hallstatt cycle' },
      joseFiveYr:  { get: () => Math.round(dtFit.shipped_coefficients.jose5.period_yr), render: (v) => thousands(v), unit: 'yr', note: 'the Jose5 harmonic\'s FIXED period (held fixed in the solve; amplitude and phase fitted) — numerically close to 5 × Charvátová\'s 179-yr Jose cycle; no integer ratio enters the model' },
      joseFourYr:  { get: () => Math.round(dtFit.shipped_coefficients.jose4.period_yr), render: (v) => thousands(v), unit: 'yr', note: 'the Jose4 harmonic\'s FIXED period (held fixed in the solve; amplitude and phase fitted) — numerically close to 4 × Charvátová\'s 179-yr Jose cycle; no integer ratio enters the model' },
      // The stack's fitted amplitudes and phases (the joint solve's shipped coefficients; each cycle is
      // A·cos(2πy/P − φ) on the Julian year y, anchored to 0 at y = 2000), the amplitude priors three of
      // them sit at, and the taper that takes the stack to zero beyond ±400 kyr (plan 36 phase 4).
      ...(() => {
        /** @type {Record<string, any>} */ const o = {};
        for (const [K, k] of [['Bond', 'bond'], ['Hallstatt', 'hallstatt'], ['JoseFive', 'jose5'], ['JoseFour', 'jose4']]) {
          o[`dtStack${K}AmplitudeSeconds`] = { get: () => dtFit.shipped_coefficients[k].amplitude_s, render: (v) => Number(v).toFixed(1), unit: 's', note: `the ${k} cycle's fitted ΔT amplitude A = √(c² + s²) (data/deltaT-4flag-fit.json shipped_coefficients)` };
          o[`dtStack${K}PhaseDeg`] = { get: () => dtFit.shipped_coefficients[k].phase_deg, render: (v) => (v < 0 ? '−' : '') + Math.abs(Number(v)).toFixed(1), unit: '°', note: `the ${k} cycle's fitted phase φ in A·cos(2πy/P − φ), y the Julian year` };
          const cap = dtFit.config.cycles.find((c) => c.name === k).target_amp_s;
          if (cap !== null) o[`dtStack${K}AmplitudeCapSeconds`] = { get: () => cap, render: (v) => Number(v).toFixed(0), unit: 's', note: `the amplitude prior (cap) the joint solve holds the ${k} cycle to` };
          // The amplitude the legacy cascade stage read BEFORE the cap — the fitter carries it in
          // target_amp_source ("… (the legacy cascade stage's free amp 100.73 s)") beside the JOINT
          // verdict (CAPPED at the prior / unconstrained), which is the shipped state since model
          // v27.21 (plan 39 §2.3 blind spot 1; TODO A rider 3).
          if (cap !== null) o[`dtStack${K}FreeAmplitudeSeconds`] = {
            get: () => { const m = /free amp ([0-9.]+) s/.exec(String(dtFit.shipped_coefficients[k].target_amp_source ?? '')); if (!m) throw new Error(`deltaT-4flag-fit ${k}: no free amplitude recorded in target_amp_source`); return Number(m[1]); },
            render: (v) => Number(v).toFixed(1), unit: 's',
            note: `the ${k} cycle's amplitude in the legacy cascade stage's solve before the cap, as the fitter records it in target_amp_source; the JOINT solve holds the cycle to its cap (the shipped amplitude), the phase preserved`,
          };
        }
        o.dtStackTaperFullHalfwidthKyr = { get: () => dtFit.shipped_taper.full_halfwidth_yr / 1000, render: (v) => Number(v).toFixed(0), unit: 'kyr', note: 'the stack is at full strength within this half-width of J2000' };
        o.dtStackTaperTotalHalfwidthKyr = { get: () => dtFit.shipped_taper.total_halfwidth_yr / 1000, render: (v) => Number(v).toFixed(0), unit: 'kyr', note: 'the stack is zero beyond this half-width of J2000 (a cosine roll-off between the two)' };
        return o;
      })(),
    };
  })(),

  // ── The GIA channel from load physics (plan 69) + audit-26 + Babylon −135 (11-2s) ────────────────
  // alphaJ2000 from astro physicalConstants; the channel's solved slow mode, its scales
  // and its readings LIVE from the engine (deep-time.js alphaGia — reaching the website
  // through @essrt/model-values); the inputs from public/input/gia-load-physics.json
  // through DEFAULT_CONSTANTS.giaLoadPhysics; Cox & Chao's observed dJ2/dt stays a
  // citation (the channel's own J2000 rate is a prediction beside it). The audit-26
  // verdict counts and the Babylon −135 case study are campaign measurements —
  // recorded in eclipse-audit-summary.json's audit26/babylon135 sections (same
  // maintenance note + planned generator), with the alignment/scan-reach/total rollups derived.
  ...(() => {
    const ecl = rd('data/eclipse-audit-summary.json');
    const a26 = ecl.audit26, b135 = ecl.babylon135;
    const alignment = () => a26.confirmed + a26.offPeak;
    const scanReach = () => alignment() + a26.regional + a26.dtRegional;
    const gia = () => dtl().alphaGia;
    const lp = () => phys.DEFAULT_CONSTANTS.giaLoadPhysics;
    let _giaPost = null;
    const giaPost = () => (_giaPost ??= rd('data/gia-rate-posterior.json'));   // the eclipse-constrained GIA-only rate's record (plan 69 F2's follow-up)
    const alpha0 = astro.physicalConstants.earthMoiFactorJ2000;
    const dayMsPerRel = () => 86400e3 * gia().alphaPerDeltaJ2Rel / alpha0;   // ms of day per unit of δJ₂/J₂₀
    return {
      alphaJ2000:         { get: () => alpha0, render: (v) => String(v), note: 'IERS Conventions 2010 Earth moment-of-inertia factor' },
      giaLoveNumberElasticK2: { get: () => lp().loadResponse.loveNumberElasticK2, render: (v) => String(v), note: 'the degree-2 elastic load Love number — Farhat, Laskar & Boué 2022 (the channel\'s input)' },
      giaLoveNumberFluidK2:   { get: () => lp().loadResponse.loveNumberFluidK2, render: (v) => String(v), note: 'the degree-2 fluid load Love number — Farhat, Laskar & Boué 2022 (the channel\'s input)' },
      giaIceMeanP2:           { get: () => lp().loadResponse.iceMeanP2, render: (v) => Number(v).toFixed(3), note: 'the ice sheets\' mean degree-2 weight over the ice above present — derived from ICE-6G_C (VM5a)\'s grids, the mean over the LGM window\'s epochs (plan 69 F1; the band its spread)' },
      giaFastModeTau1Kyr:     { get: () => lp().loadResponse.fastModeTau1Kyr, render: (v) => String(v), unit: 'kyr', note: 'the fast relaxation mode — a model choice (plan 67 A\'s one-mode root)' },
      giaSlowModeTau2Kyr:     { get: () => gia().solved.tau2Kyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the slow relaxation mode\'s time — SOLVED at construction on the glacial-peak amplitude (Farhat 2022) and the GIA-only present rate; live from the engine' },
      giaSlowModeShare:       { get: () => gia().solved.f, render: (v) => Number(v).toFixed(3), note: 'the slow mode\'s share of the viscous compensation — solved with τ₂; live from the engine' },
      giaRigidResponsePerMetre: { get: () => gia().solved.cPerMetre, render: (v) => fmtSci(v, 3), unit: 'per m', note: 'δJ₂/J₂₀ per metre of sea-level equivalent on the rigid Earth, from the cited geometry' },
      giaMetresPerPermil:     { get: () => gia().solved.metresPerPermil, render: (v) => Number(v).toFixed(1), unit: 'm/‰', note: 'the sea-level stack on LR04 over 0–800 ka — the record\'s own line (plan 26 measured ~67), fitted at construction' },
      giaHolocenePlateauKyr:  { get: () => lp().loadResponse.holoceneLoadPlateauStartKyr, render: (v) => String(v), unit: 'ka', note: 'the ice load held from this age to J2000 — Lambeck et al. 2014 (≤ 1 m since 4.2 ka)' },
      giaGlacialPeakInputPct: { get: () => lp().referees.glacialPeakAmplitudeRel * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'δJ₂/J₂ at the glacial maxima relative to present — Farhat 2022, the amplitude the slow mode is solved on (band −0.30 … −0.11 %)' },
      giaOnlyJ2RateInputPerYr: { get: () => giaPost().shipped.giaOnlyJ2RateJ2000PerYr, render: (v) => fmtSci(v, 2), unit: '/yr', note: 'the GIA-only present J̇₂ the slow mode is solved on — the POSTERIOR of the satellite-minus-melt prior and the eclipse record\'s profile likelihood (data/gia-rate-posterior.json; the ONE eclipse-constrained input, declared)' },
      giaOnlyJ2RatePriorPerYr: { get: () => lp().referees.giaOnlyJ2RatePriorPerYr, render: (v) => fmtSci(v, 2), unit: '/yr', note: 'the prior: Kiani Shahvandi 2024\'s independent satellite-minus-melt GIA measure through the degree-2 identity (the band\'s middle)' },
      giaOnlyJ2RatePriorSigmaPerYr: { get: () => lp().referees.giaOnlyJ2RatePriorSigmaPerYr, render: (v) => fmtSci(v, 2), unit: '/yr', note: 'the prior\'s standard error (±0.10 ms/cy through the identity)' },
      giaOnlyJ2RateLikelihoodPerYr: { get: () => giaPost().likelihood.meanPerYr, render: (v) => fmtSci(v, 3), unit: '/yr', note: 'the eclipse record\'s own reading: the minimum of the ΔT fit\'s profile χ² over the rate (the Addendum 2020 referee)' },
      giaOnlyJ2RateLikelihoodSigmaPerYr: { get: () => giaPost().likelihood.sigmaPerYr, render: (v) => fmtSci(v, 2), unit: '/yr', note: 'the record\'s resolving power on the rate (Δχ² = 1 over the referee rows above the model floor)' },
      giaOnlyJ2RatePosteriorSigmaPerYr: { get: () => giaPost().posterior.sigmaPerYr, render: (v) => fmtSci(v, 2), unit: '/yr', note: 'the posterior\'s standard error' },
      giaOnlyJ2RatePriorPullSigma: { get: () => giaPost().posterior.priorPullSigma, render: (v) => Number(v).toFixed(2), unit: 'σ', note: 'how far the record\'s reading sits from the prior, in the prior\'s σ' },
      giaRateBlindChi2Red: { get: () => giaPost().blindAtPrior.chi2Red, render: (v) => Number(v).toFixed(1), note: 'the BLIND reading: the ΔT fit\'s χ²_red with the GIA-only rate at the prior\'s mean — the record\'s verdict on the literature-valued budget (the guard is 2)' },
      giaRateFitChi2Red: { get: () => giaPost().atShipped.chi2Red, render: (v) => Number(v).toFixed(2), note: 'the ΔT fit\'s χ²_red at the shipped posterior against the Addendum 2020 record' },
      giaJ2RateJ2000PerYr:    { get: () => gia().budget.j2RateJ2000PerYr, render: (v) => fmtSci(v, 2), unit: '/yr', note: 'the channel\'s own J̇₂ at J2000 — the record\'s side (the plateau): the solved viscous rate, a prediction against the observed satellite rate' },
      giaLastInterglacialPct: { get: () => gia().readings.lastInterglacialRel * 100, render: (v) => Number(v).toFixed(3), unit: '%', note: 'δJ₂/J₂ at the last interglacial (123 ka) relative to present — against Farhat 2022\'s +0.10 %: the RECORDED FINDING (the form under-reads the Eemian, ~0.35×)' },
      giaMean3MyrPct:         { get: () => gia().readings.mean3MyrRel * 100, render: (v) => Number(v).toFixed(4), unit: '%', note: 'the mean δJ₂/J₂ over the last 3 Myr — inside Farhat 2022\'s [−0.031, −0.055] %, Lourens 2001\'s sign' },
      giaDaySwingLast800KyrMs: { get: () => dayMsPerRel() * (gia().readings.last800KyrMaxRel - gia().readings.last800KyrMinRel), render: (v) => Number(v).toFixed(0), unit: 'ms', note: 'the peak-to-peak swing of the day length from the GIA channel over the last 800 kyr (the glacial cycle in the day), on the degree-2 identity' },
      giaForecastScenario:    { get: () => gia().forecastScenarioId, render: (v) => String(v), note: 'the CO₂ scenario the channel\'s forecast runs on (public/input/co2-scenarios.json drawn)' },
      // The ice threshold model AHEAD of J2000 (plan 70; data/ice-threshold-fit.json, ONE home climate/ice-threshold-model.cjs):
      // Paillard 1998's three-regime model on the model's own smx65 of date, the inception threshold shifted by the cited
      // CO₂ rule's slope; the source's parameters shipped, the record's numbers (the hindcast, the J2000 state, the
      // forward per scenario) from the fit record; the inception ahead LIVE from the engine's channel.
      ...(() => {
        const it = () => rd('data/ice-threshold-fit.json');
        const sw = (/** @type {string} */ id) => it().rules.rule4.byScenario[id]?.modelSwitchKyrAhead;
        const kyrOrNone = (/** @type {any} */ v) => (v === null || v === undefined ? 'none inside the reach' : String(v));
        return {
          iceThresholdSource:          { get: () => 'Paillard (1998), Nature 391, 378–381', render: String, note: 'the three-regime threshold model the ice ahead of J2000 runs on — the second (differential) model of the letter' },
          iceThresholdI0Sd:            { get: () => it().shipped.i0RefSd, render: (v) => String(v), unit: 'sd', note: 'the i → g (inception) threshold on the normalised insolation at the reference CO₂ — the source\'s value' },
          iceThresholdI1Sd:            { get: () => it().shipped.i1Sd, render: (v) => String(v), unit: 'sd', note: 'the G → i (termination) threshold — the source\'s value' },
          iceThresholdTauGKyr:         { get: () => it().shipped.tauGKyr, render: (v) => String(v), unit: 'kyr', note: 'the glacial regimes\' relaxation time τ_g = τ_G — the source\'s value' },
          iceThresholdTauFKyr:         { get: () => it().shipped.tauFKyr, render: (v) => String(v), unit: 'kyr', note: 'the forcing\'s time constant τ_F — the source\'s value' },
          iceThresholdForcingMeanWm2:  { get: () => it().shipped.forcingMeanWm2, render: (v) => Number(v).toFixed(1), unit: 'W/m²', note: 'the model\'s own summer-maximum insolation at 65° N, mean over the fit window 0–800 ka' },
          iceThresholdForcingSdWm2:    { get: () => it().shipped.forcingSdWm2, render: (v) => Number(v).toFixed(1), unit: 'W/m²', note: 'its standard deviation on the window (one \'sd\' of the thresholds)' },
          iceThresholdI0Wm2:           { get: () => it().rules.rule1.i0RefWm2, render: (v) => Number(v).toFixed(1), unit: 'W/m²', note: 'the switch level in the forcing\'s units — above the cited 15-m inception level (465 W/m² at 280 ppm): the switch starts the growth' },
          iceThresholdHindcastR2:      { get: () => it().scores.r2, render: (v) => Number(v).toFixed(2), note: 'the hindcast against the sea-level stack over 0–800 ka through one metre line, the source\'s parameters unchanged' },
          iceThresholdOrbitalLineR2:   { get: () => it().scores.orbitalLineR2, render: (v) => Number(v).toFixed(2), note: 'the linear orbital response\'s R² on the same window (the plan-68 form without its CO₂ regressor) — the forward it replaces' },
          iceThresholdTerminationsMatched: { get: () => it().rules.rule2.matches.filter((/** @type {any} */ m) => m.modelMinusRecordKyr !== null && Math.abs(m.modelMinusRecordKyr) <= it().rules.rule2.tolKyr).length, render: String, note: 'the record\'s terminations (mid-rise instants) the hindcast matches within ±6 kyr' },
          iceThresholdTerminationsTotal:   { get: () => it().rules.rule2.matches.length, render: String, note: 'the record\'s terminations on the window' },
          iceThresholdT8OffsetKyr:     { get: () => it().rules.rule2.matches.find((/** @type {any} */ m) => m.recordKyr > 700 && m.recordKyr < 710)?.modelMinusRecordKyr, render: (v) => Number(v).toFixed(0), unit: 'kyr', note: 'the one termination outside ±6 kyr (T8, ~705 ka): the model\'s mid-rise later than the record\'s — the ice model\'s own, the forcing agreeing with La2004 within 1 kyr there' },
          iceThresholdMetresPerUnit:   { get: () => -it().shipped.seaLevelPerUnitM, render: (v) => Number(v).toFixed(0), unit: 'm', note: 'the record\'s metres of sea-level equivalent per unit of the model\'s normalised ice volume (the fitted line)' },
          iceThresholdStateJ2000:      { get: () => `${it().shipped.stateJ2000.regime} (v ${Number(it().shipped.stateJ2000.v).toFixed(2)})`, render: String, note: 'the regime and volume the hindcast leaves at J2000 — the forward starts here' },
          iceThresholdInceptionNaturalKyr: { get: () => kyrOrNone(sw('natural')), render: String, unit: 'kyr', note: 'the next glacial inception (the i → g switch) under natural CO₂, kyr after 2000 AD — the cited model years 50 (Berger & Loutre 2002; Archer & Ganopolski 2005; Ganopolski 2016)' },
          iceThresholdInception300GtCKyr:  { get: () => kyrOrNone(sw('anthropogenic-300GtC')), render: String, unit: 'kyr', note: 'under 300 Gt C cumulative — Archer & Ganopolski 2005: the natural timing' },
          iceThresholdInception1000GtCKyr: { get: () => kyrOrNone(sw('anthropogenic-1000GtC')), render: String, unit: 'kyr', note: 'under 1000 Gt C (the drawn scenario) — Archer & Ganopolski 2005: 130 kyr; Ganopolski 2016: at least 100 kyr' },
          iceThresholdInception2000GtCKyr: { get: () => kyrOrNone(sw('anthropogenic-2000GtC')), render: String, unit: 'kyr', note: 'under 2000 Gt C' },
          iceThresholdInception5000GtCKyr: { get: () => kyrOrNone(sw('anthropogenic-5000GtC')), render: String, unit: 'kyr', note: 'under 5000 Gt C — Archer & Ganopolski 2005: 500 kyr (recorded, not matched: the scenario\'s CO₂ tail is Archer 2005\'s airborne fraction)' },
          iceThresholdRuleInception1000GtCKyr: { get: () => kyrOrNone(it().rules.rule4.byScenario['anthropogenic-1000GtC']?.ruleInceptionKyrAhead), render: String, unit: 'kyr', note: 'the cited 15-m inception rule\'s own year under 1000 Gt C on the same forcing (Talento 2024 eq. 5) — a different event and threshold, 11 W/m² lower: it selects a later insolation minimum (the recorded finding)' },
          iceThresholdForecastInceptionKyr: { get: () => kyrOrNone(gia().forecastInceptionKyrAhead), render: String, unit: 'kyr', note: 'the channel\'s own forecast inception under the drawn scenario — live from the engine, ≡ the fit record\'s (gated)' },
          // the committed melt of the present ice sheets (plan 70 §7 6b; ONE home climate/committed-melt.cjs on public/input/committed-sea-level-rise.json)
          committedMeltDrawnScenarioM:   { get: () => gia().forecastMelt.commitmentMetres, render: (v) => Number(v).toFixed(1), unit: 'm', note: 'the committed land-ice loss after 10 000 years under the drawn CO₂ scenario, metres of sea-level equivalent — Van Breedam, Goelzer & Huybrechts 2020 Tables 1/A3 read linearly at the release (the steric part excluded: not ice); every component\'s course passes through its cited value at that horizon' },
          committedMeltDrawnAntarcticM:  { get: () => gia().forecastMelt.antarcticHorizonMetres, render: (v) => Number(v).toFixed(1), unit: 'm', note: 'Antarctica\'s share of it — a collapse from rest whose one time constant is solved on Winkelmann et al. 2015\'s 1.15 m within the first millennium at 500 Gt C' },
          committedMeltDrawnGreenlandM:  { get: () => gia().forecastMelt.greenlandAndGlaciersHorizonMetres, render: (v) => Number(v).toFixed(1), unit: 'm', note: 'Greenland\'s and the glaciers\' share — a logistic whose peak-rate window is Van Breedam et al. 2020\'s 4000–8000 years' },
          committedMeltTauAntarcticKyr:  { get: () => gia().forecastMelt.tauAntarcticKyr, render: (v) => Number(v).toFixed(2), unit: 'kyr', note: 'the Antarctic course\'s solved time constant (the peak rate at this instant; ≈ 67 % realised in the first millennium)' },
          committedMeltGreenlandPeakKyr: { get: () => gia().forecastMelt.greenlandPeakKyr, render: (v) => Number(v).toFixed(0), unit: 'kyr', note: 'the Greenland course\'s peak-rate instant — the cited window\'s midpoint' },
          committedMeltAt1kyrM:          { get: () => gia().forecastMeltMetresAt(3000), render: (v) => Number(v).toFixed(1), unit: 'm', note: 'the ice removed by +1 kyr under the drawn scenario, metres of sea-level equivalent' },
          committedMeltGeometryRatio:    { get: () => gia().forecastMelt.geometryRatio, render: (v) => Number(v).toFixed(2), note: 'glacial-geometry metres per metre of the commitment: the melting polar sheets\' mean P₂ against the channel\'s glacial sheets\' (each component enters by its own P₂)' },
          // the forecast's swing against the record's (plan 69 piece E, the owner's reading of the ±1-Myr GIA figure): the metre
          // line is the hindcast's least-squares calibration, so the forecast's sea-level amplitude is √R² of the stack's by
          // construction; the J₂ swing ahead, past the first full glacial (the melt's weight gone), against the record window's
          giaForecastAmplitudeRatio:     { get: () => Math.sqrt(it().scores.r2), render: (v) => Number(v).toFixed(2), note: 'the threshold forecast\'s sea-level swing as a fraction of the stack\'s on 0–800 ka — √R² of the hindcast, the least-squares calibration\'s own shrinkage (a line through the model\'s two reference regimes gives the same slope: the model\'s maxima, not the calibration)' },
          giaForecastJ2SwingRatio:       { get: () => { const g = gia(); const w = it().shipped.windowKyr[1] - it().shipped.windowKyr[0]; const start = Number.isFinite(g.forecastMelt.weightEndsKyrAhead) ? g.forecastMelt.weightEndsKyrAhead : 0; const sd = (/** @type {number} */ y0, /** @type {number} */ y1) => { let n = 0, s = 0, q = 0; for (let y = y0; y <= y1; y += 1000) { const v = g.j2RatioAt(y) - 1; n++; s += v; q += v * v; } const m = s / n; return Math.sqrt(q / n - m * m); }; return sd(2000 + start * 1000, 2000 + (start + w) * 1000) / sd(2000 - w * 1000, 2000); }, render: (v) => Number(v).toFixed(2), note: 'the J₂ swing (sd) over one fit-window length ahead of the first full glacial ahead — the committed melt\'s weight gone — as a fraction of the swing over the fit window behind J2000: the model\'s amplitude and its gentler terminations (the fast mode\'s overshoot after an abrupt deglaciation), the mean the same' },
        };
      })(),
      solarTideTorqueShare:   { get: () => dtl().solarTorque.shareOfBrakingTorque, render: (v) => Number(v).toFixed(3), note: 'the solar fraction of the total braking torque at J2000 — DERIVED: the cited solar deceleration against the lunar torque from the recession\'s slope (plan 69 F2)' },
      solarTideSpinDecelerationArcsecPerCy2: { get: () => dtl().solarTorque.spinDecelerationArcsecPerCy2, render: (v) => Number(v).toFixed(1), unit: '″/cy²', note: 'the cited solar deceleration of the spin — Daher et al. 2021 Table 6: S2 + P1 + the Sun\'s part of K1 and K2 (gia-load-physics.json solarTide)' },
      solarTideKSolarFraction: { get: () => dtl().solarTorque.kSolarFraction, render: (v) => Number(v).toFixed(3), note: 'the Sun\'s part of the lunisolar K1 and K2 bulges, r/(1 + r) on the model\'s solar/lunar tide-raising ratio (Doodson\'s harmonic amplitudes: 0.317)' },
      // The day-length law (plan 71 B; earth/day-length-law, ONE home): its three refinements, its referee closure and its deep-day shift
      dayLawReducedMassRatio: { get: () => dtl().dayLengthLaw.reducedMassKg / dtl().EPOCH_PARAMS.moonMassKg, render: (v) => Number(v).toFixed(5), note: 'μ/M_M — the lunar orbit\'s angular momentum on the reduced mass (the exact two-body form)' },
      dayLawSunPerturbationSA0: { get: () => dtl().dayLengthLaw.sunPerturbationSA0, render: (v) => Number(v).toFixed(5), note: 'S_A = 1 + 2n′²/n² at J2000 — the Sun-perturbed relation between the lunar semi-major axis and the mean motion (Daher et al. 2021 eq. 21)' },
      dayLawSpinMomentSW0: { get: () => dtl().dayLengthLaw.spinMomentSW0, render: (v) => Number(v).toFixed(5), note: 'S_W = d(Cω)/dω ÷ C at J2000 — the polar moment of inertia\'s spin dependence through the rotational flattening (Daher et al. 2021 eqs. 16–17; k_2f 0.93, s_f 0.09)' },
      lunarBrakingRefereeMsPerCy: { get: () => { const R = require(join(ROOT, 'packages', 'reference', 'src', 'lod-budget-referees.cjs')).LOD_BUDGET_REFEREES.daher2021, d = dtl(); const k = d.solarTorque.kSolarFraction; let s = 0; for (const [n, v] of Object.entries(R.spinDecelerationArcsecPerCy2)) s += R.solarOnlyConstituents.includes(n) ? 0 : R.lunisolarConstituents.includes(n) ? (1 - k) * v : v; return d.dayLengthLaw.lodRateMsPerCyFromArcsecPerCy2(s); }, render: (v) => fmtSignedPct(v, 2), unit: 'ms/cy', note: 'the tide models\' own lunar braking: Daher et al. 2021 Table 6\'s lunar constituents plus the lunar part of K1 and K2 on the model\'s partition — the referee of the chain\'s lunar row, never its source' },
      lunarBrakingClosureWorstRowPct: { get: () => { const R = require(join(ROOT, 'packages', 'reference', 'src', 'lod-budget-referees.cjs')).LOD_BUDGET_REFEREES.daher2021, L = dtl().dayLengthLaw; let w = 0; for (const [n, v] of Object.entries(R.spinDecelerationArcsecPerCy2)) { if (R.solarOnlyConstituents.includes(n) || Math.abs(v) < 10) continue; const c = L.closureSpinDecelerationArcsecPerCy2({ daMmPerYr: R.semiMajorAxisRateMmPerYr[n] ?? 0, dePer1e12PerYr: R.eccentricityRatePer1e12PerYr[n], diMuasPerYr: R.inclinationRateMuasPerYr[n], depsMuasPerYr: R.obliquityRateMuasPerYr[n] }); w = Math.max(w, Math.abs(c / v - 1) * 100); } return w; }, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the worst lunar or lunisolar row (|dω/dt| ≥ 10 ″/cy²) of the vertical law\'s closure against the tide models\' table — the law\'s test, row by row (test:lunar-braking)' },
      // The Solar Day figure's red comparator — the reference package's published constant-rate line
      // (published-curves.cjs solarDayPeters: the eclipse and lunar-laser era's constant NET lengthening, registered on
      // the chart as Bills & Ray 1999, doi:10.1029/1999GL008348) — read off the curve itself: its slope over one
      // Julian century and the year it crosses the 86,400-s day. The paper's caption had typed it as a 3.8 cm/yr
      // tidal extrapolation after Dickey 1994 (the hu reviewer's finding, 2026-12-27): a different source, quantity
      // and physics — the line is the observed net rate, the tide alone sits at tidalBrakingTotalMsPerCy.
      billsRayNetLodRateMsPerCy: {
        get: () => { const f = billsRayCurve(); return (f(2100) - f(2000)) * 1000; },
        render: (v) => Number(v).toFixed(2), unit: 'ms/cy',
        note: 'the slope of the published constant-rate solar-day line (Bills & Ray 1999) over one Julian century — the observed net rate of the eclipse and lunar-laser era',
      },
      billsRayNetLodZeroYear: {
        get: () => { const f = billsRayCurve(); return Math.round(2000 - 100 * (f(2000) - 86400) / (f(2100) - f(2000))); },
        render: (v) => String(v), unit: 'yr',
        note: 'the year the published constant-rate solar-day line crosses the 86,400-s day (its anchor — the SI second\'s calibration era)',
      },
      tidalBrakingTotalMsPerCy: { get: () => { const d = dtl().dLodDtDecompositionAtAge(-5e-7); return d.tidal + d.solar; }, render: (v) => fmtSignedPct(v, 2), unit: 'ms/cy', note: 'lunar + solar braking at J2000 under the day-length law — against the tide models\' table total (tidalBrakingTableTotalMsPerCy) and the literature\'s +2.40 ± 0.01' },
      tidalBrakingTableTotalMsPerCy: { get: () => { const R = require(join(ROOT, 'packages', 'reference', 'src', 'lod-budget-referees.cjs')).LOD_BUDGET_REFEREES.daher2021; return dtl().dayLengthLaw.lodRateMsPerCyFromArcsecPerCy2(Object.values(R.spinDecelerationArcsecPerCy2).reduce((s, v) => s + v, 0)); }, render: (v) => fmtSignedPct(v, 2), unit: 'ms/cy', note: 'Daher et al. 2021 Table 6\'s fourteen Earth-tide constituents summed, on the model\'s J2000 day' },
      dayLawDeepDayShiftAt2460Hr: { get: () => { const d = dtl(); return (d.meanLodSecondsAtAge(2460) - d.dayLengthLaw.scalarSeedLodSecondsAtAge(2460)) / 3600; }, render: (v) => fmtSignedPct(v, 3), unit: 'h', note: 'the day at 2.46 Ga under the vertical law minus the former scalar law\'s (the spin-dependent moment lengthens it) — a quarter of the smallest paleo band' },
      coxChaoDJ2Dt:       { get: () => astro.giaCoxChaoPeltier.dJ2DtPerYr, render: (v) => fmtSci(v, 1), unit: '/yr', note: 'Cox & Chao 2002 satellite gravimetry — citation (the observed total, melt included)' },
      solarAudit26Confirmed:  { get: () => a26.confirmed, render: (v) => thousands(v) },
      solarAudit26OffPeak:    { get: () => a26.offPeak, render: (v) => thousands(v) },
      solarAudit26Regional:   { get: () => a26.regional, render: (v) => thousands(v) },
      solarAudit26DTRegional: { get: () => a26.dtRegional, render: (v) => thousands(v) },
      solarAudit26Geographic: { get: () => a26.geographic, render: (v) => thousands(v) },
      solarAudit26Alignment:  { get: alignment, render: (v) => thousands(v), note: 'derived: confirmed + off-peak' },
      solarAudit26ScanReach:  { get: scanReach, render: (v) => thousands(v), note: 'derived: alignment + regional + ΔT-regional' },
      solarAudit26Total:      { get: () => scanReach() + a26.geographic, render: (v) => thousands(v), note: 'derived rollup of the five verdict categories' },
      // The 26-event audit tallied against Stephenson 2016's solar tables (data/solar-audit-corpus-overlap.json,
      // tools/verify/solar-audit-corpus-overlap.js; plan 39 §2.3 blind spot 3): which audit events sit inside the
      // corpus whose ΔT residual calibrated the millennial stack (same calendar year — the tables carry years only).
      solarAuditEventsInStephensonSolarTables: { get: () => rd('data/solar-audit-corpus-overlap.json').summary.overlappingEvents, render: (v) => thousands(v), note: 'audit events sharing their year with a Stephenson 2016 solar row (S03/S06/S08): inside the stack\'s calibration corpus (the six Cairo records of 977–1004 and Babylon −135)' },
      solarAuditEventsOutsideStephensonSolarTables: { get: () => rd('data/solar-audit-corpus-overlap.json').summary.outsideEvents, render: (v) => thousands(v), note: 'audit events with no Stephenson 2016 solar row in their year: outside the stack\'s calibration corpus' },
      solarAuditEventsInStephensonSolarTablesList: { get: () => rd('data/solar-audit-corpus-overlap.json').summary.overlappingLabels.join('; '), render: (v) => String(v), note: 'the overlapping audit events by label' },
      // The 405-kyr period's solar-mass exponent in a SECOND integrator (data/w5-rebound-cross-check.json,
      // tools/verify/w5-rebound-cross-check.js — REBOUND WHFast on the campaign's J2000 seed at λ = 1 ∓ δ, an
      // independent frequency extractor; TODO B after plan 40): the independent leg of W5's single-source
      // P405 ∝ M^−1.153 (doc 109 §14), which falsification leg 3 quotes through the first-order slope until two-source.
      ...(() => {
        const w5 = () => rd('data/w5-rebound-cross-check.json');
        const signed3 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(3);
        const signed4 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(4);
        return {
          p405MassExponentRebound: { get: () => w5().exponents.beat_g2_minus_g5, render: (v) => Number(v).toFixed(3), note: 'd ln(g₂ − g₅)/d ln M☉ in REBOUND WHFast, NEWTONIAN system (P405 ∝ M☉^−this), by central difference over λ = 1 ∓ δ on the adiabatic image of the J2000 seed' },
          p405MassExponentReboundMinusEngine: { get: () => w5().agreement.difference, render: signed3, note: 'the REBOUND Newtonian exponent minus the engine\'s Newtonian one' },
          // the REAL system in the second integrator (plan 42 B): REBOUNDx gr_potential + the Earth–Moon quadrupole as J2 on Earth.
          // plan 43: the keys were RE-SOURCED to the ramp-and-twin protocol (W5's own, run inside REBOUND) — the central-difference
          // full-physics leg of plan 42 read 1.211 with a resolution of ~0.1 (the real system's g₂ wanders 0.018 ″/yr between 4-Myr
          // windows with no mass change) and is retired. plan 44: re-sourced again to the NAFF cell — REBOUND's runs read by the
          // ENGINE's own extractor (plan 43 found the two integrators 0.007 apart on one extractor and the two extractors 0.017 apart);
          // the Hann cell and the spreads are keyed beside. The names stay, the values move with this reason.
          p405MassExponentRealSystemRebound: { get: () => w5().full_physics.naff.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'd ln(g₂ − g₅)/d ln M☉ in REBOUND WHFast with REBOUNDx\'s 1PN potential and the Earth–Moon quadrupole on — the REAL system\'s exponent in the second integrator, by W5\'s own ramp-and-twin protocol (the Sun\'s mass ramped in flight between two 4-Myr windows, a constant-mass twin, the controlled ratio; the mean over δ = 1 % and 0.5 %), read by the ENGINE\'s NAFF on REBOUND\'s dumps (the record\'s instrument, plan 44) — like for like with p405MassExponentRealSystem' },
          p405MassExponentRealSystemReboundSigma: { get: () => w5().full_physics.naff.sigma, render: (v) => Number(v).toFixed(3), note: 'the spread between the two ramp amplitudes, REBOUND real system, NAFF cell (W5\'s σ convention)' },
          p405MassExponentRealSystemReboundMinusEngine: { get: () => w5().full_physics.agreement.naff_vs_engine.difference, render: signed3, note: 'the REBOUND real-system beat exponent minus the engine\'s, both read by the engine\'s NAFF (plan 44 R1″: agreement is |Δ| ≤ p405MassExponentReboundNaffAgreementTolerance, the measured cross-integrator offset plus the two NAFF δ-spreads)' },
          p405MassExponentRealSystemReboundAgrees: { get: () => (w5().full_physics.agreement.naff_vs_engine.within_tolerance ? 'yes' : 'no'), render: (v) => String(v), note: 'does the REBOUND real-system reading meet plan 44 R1″ against the engine\'s on the record\'s own instrument — the pre-registered rule that licenses leg 3 on the real system\'s exponent' },
          p405MassExponentReboundNaffAgreementTolerance: { get: () => w5().full_physics.agreement.naff_vs_engine.tolerance, render: (v) => Number(v).toFixed(3), note: 'plan 44 R1″\'s tolerance on the beat exponent: the cross-integrator offset plan 43 measured on the Hann cell (0.007) plus the two NAFF δ-spreads' },
          gTwoMassExponentRealSystemRebound: { get: () => w5().full_physics.naff.g2_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉, real system, REBOUND by the ramp-and-twin protocol, NAFF cell — the line where the real system\'s whole difference from the Newtonian one lives' },
          gTwoMassExponentRealSystemReboundMinusEngine: { get: () => w5().full_physics.agreement.naff_vs_engine.g2_difference, render: signed4, note: 'the REBOUND real-system g₂ exponent minus the engine\'s, NAFF cells (recorded; the rule is on the beat)' },
          p405MassExponentRealSystemReboundTwinWanderGTwoArcsecPerYr: { get: () => w5().full_physics.hann.twin_wander.g2_arcsec_per_yr, render: signed4, unit: '″/yr', note: 'the constant-mass twin\'s own change of the real system\'s g₂ line (Earth\'s z, the Hann reading) from window W0 to W1 in REBOUND — the wander a central difference over separate runs carries as noise and the twin removes (plan 42 §4 measured +0.018 ″/yr on the engine; plan 43 reproduced it here to 2 %)' },
          p405MassExponentReboundRampNewtonian: { get: () => w5().newtonian_ramp.naff.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'the NEWTONIAN beat exponent in REBOUND by the ramp-and-twin protocol, NAFF cell — the control: the integrators compared in W5\'s own scope on the record\'s instrument (plan 44 R1″)' },
          p405MassExponentReboundRampNewtonianMinusEngine: { get: () => w5().newtonian_ramp.agreement.naff_vs_engine.difference, render: signed3, note: 'the REBOUND Newtonian ramp-and-twin beat exponent minus the engine\'s, NAFF cells (R1″, the control)' },
          p405MassExponentReboundRampNewtonianAgrees: { get: () => (w5().newtonian_ramp.agreement.naff_vs_engine.within_tolerance ? 'yes' : 'no'), render: (v) => String(v), note: 'does the Newtonian control meet R1″' },
          // the Hann cells (the REBOUND leg's own extractor on the same runs) and the extractor spreads — the 2 × 2 table's other column (plan 44 R3″)
          p405MassExponentRealSystemReboundHann: { get: () => w5().full_physics.hann.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'the REBOUND real-system ramp-and-twin beat exponent read by the Hann extractor (Earth\'s z near the nominal centres) — plan 43\'s reading, reproduced (R2″)' },
          p405MassExponentReboundRampNewtonianHann: { get: () => w5().newtonian_ramp.hann.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'the REBOUND Newtonian ramp-and-twin beat exponent by the Hann extractor' },
          p405MassExponentRealSystemReboundHannMinusEngineHann: { get: () => w5().full_physics.agreement.hann_vs_engine_hann.difference, render: signed3, note: 'REBOUND minus the engine on the HANN reading, real system — the cross-integrator offset on one extractor (plan 43: −0.007)' },
          p405MassExponentReboundRampNewtonianHannMinusEngineHann: { get: () => w5().newtonian_ramp.agreement.hann_vs_engine_hann.difference, render: signed3, note: 'the same for the Newtonian system' },
          p405MassExponentReboundHannReproducesPlan43: { get: () => (w5().full_physics.agreement.hann_reproduces_plan43.within_tolerance && w5().newtonian_ramp.agreement.hann_reproduces_plan43.within_tolerance ? 'yes' : 'no'), render: (v) => String(v), note: 'plan 44 R2″: do the Hann cells reproduce plan 43\'s refused run within 0.002 (the generator refuses to write otherwise)' },
          p405MassExponentExtractorSpreadReboundRealSystem: { get: () => w5().full_physics.extractor_spread.rebound_beat, render: signed3, note: 'NAFF − Hann on the real system\'s beat exponent, the same REBOUND runs read two ways (R3″)' },
          p405MassExponentExtractorSpreadReboundNewtonian: { get: () => w5().newtonian_ramp.extractor_spread.rebound_beat, render: signed3, note: 'NAFF − Hann on the Newtonian beat exponent, REBOUND' },
          p405MassExponentRealMinusNewtonianRebound: { get: () => w5().full_physics.real_minus_newtonian_beat_exponent.rebound_naff, render: signed3, note: 'the real system\'s exponent minus the Newtonian system\'s in REBOUND, NAFF cells — what GR and the quadrupole do to the response (the engine: p405MassExponentRealMinusNewtonian)' },
          p405ReboundPeriodRealSystemKyr: { get: () => w5().full_physics.naff.period_w0_kyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the g₂ − g₅ beat period REBOUND reads at M₀ (the ramp run\'s first window, NAFF: Venus\'s line minus Jupiter\'s) WITH GR and the Earth–Moon quadrupole (the Newtonian 421.6 was W5\'s scope; the engine\'s same-window value is the banked series\')' },
          reboundxGrSelfTestRatio: { get: () => w5().full_physics.force_self_test.gr.ratio, render: (v) => Number(v).toFixed(4), note: 'two-body self-test: REBOUNDx gr_potential\'s apsidal rate over the analytic 3GMn/(c²a(1−e²)) (refused beyond 1 %)' },
          reboundxLunarQuadrupoleSelfTestRatio: { get: () => w5().full_physics.force_self_test.lunar_quadrupole.ratio, render: (v) => Number(v).toFixed(4), note: 'two-body self-test: REBOUNDx J2-form Earth–Moon quadrupole\'s apsidal rate over the engine\'s (3/4) n q̃ (a_M/a)² f (refused beyond 1 %)' },
          p405MassExponentReboundAgrees: { get: () => (w5().agreement.within_tolerance ? 'yes' : 'no'), render: (v) => String(v), note: `is the REBOUND exponent within ±${0.01} of the engine's (the tolerance the generator records)` },
          p405MassExponentReboundSpanMyr: { get: () => w5().protocol.span_myr, render: (v) => Number(v).toFixed(1), unit: 'Myr', note: 'the REBOUND leg\'s window per solar mass' },
          p405MassExponentReboundDeltaPct: { get: () => 100 * w5().protocol.delta, render: (v) => Number(v).toFixed(0), unit: '%', note: 'the REBOUND leg\'s solar-mass step on either side of M☉' },
          p405ReboundPeriodKyr: { get: () => w5().runs.find((r) => r.lambda === 1).beat_period_kyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the g₂ − g₅ beat period REBOUND reads at λ = 1 on the same J2000 seed (the engine\'s is earthDeepBeatPeriodKyr)' },
          gFiveMassIndependentShareReboundPct: { get: () => 100 * w5().exponents.g5_mass_independent_share, render: (v) => Number(v).toFixed(1), unit: '%', note: 'g₅\'s mass-independent (second-order) share as REBOUND reads it, 1 − d ln g₅/d ln M☉ (W5: 11.7 %)' },
          gTwoMassExponentRebound: { get: () => w5().exponents.g2, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉ in REBOUND, Newtonian (first order predicts exactly 1)' },
        };
      })(),
      // The ENGINE's own measurement of the 405-kyr period's solar-mass exponents, both systems (data/w5-mass-exponents.json,
      // tools/verify/w5-mass-exponents.js — W5's protocol run by a generator, plan 42 A; until then the engine's 1.153 reached
      // the registry as a typed constant inside the REBOUND generator, CLAUDE.md §1.54). The Newtonian pair is the two-source
      // benchmark; the REAL system's exponent is the physical statement falsification leg 3 carries. Also here: the first-order
      // prediction of the real system's exponents from the mode table and the Kuruman count-bracket μ(2.48 Ga) at each slope.
      ...(() => {
        const me = () => rd('data/w5-mass-exponents.json');
        const signed3 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(3);
        const signed4 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(4);
        return {
          p405MassExponentEngine: { get: () => me().newtonian.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'd ln(g₂ − g₅)/d ln M☉ measured by the framework\'s own WH engine for the NEWTONIAN system (W5\'s protocol: an in-flight 1 % and 0.5 % mass step, twin-controlled NAFF; the mean of the two amplitudes) — the reference the REBOUND Newtonian leg is read against' },
          p405MassExponentEngineSigma: { get: () => me().newtonian.sigma, render: (v) => Number(v).toFixed(3), note: 'the spread between the two ramp amplitudes, Newtonian' },
          p405MassExponentRealSystem: { get: () => me().real_system.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'd ln(g₂ − g₅)/d ln M☉ measured by the engine with the 1PN term and the Earth–Moon quadrupole ON — the REAL system\'s exponent (P405 ∝ M☉^−this): both added rates scale as M⁴ under solar mass loss, so it is steeper than the Newtonian one' },
          p405MassExponentRealSystemSigma: { get: () => me().real_system.sigma, render: (v) => Number(v).toFixed(3), note: 'the spread between the two ramp amplitudes, real system' },
          p405MassExponentRealMinusNewtonian: { get: () => me().real_minus_newtonian_beat_exponent, render: signed3, note: 'the real system\'s exponent minus the Newtonian system\'s, same engine, same protocol' },
          p405MassExponentRealSystemPredictedFirstOrder: { get: () => me().first_order_prediction.predicted_full_physics.beat, render: (v) => Number(v).toFixed(3), note: 'the real system\'s beat exponent predicted at first order from the mode table (the Λ-weighted eigenvector weights of g₂ and g₅ on GR\'s per-planet advances and the lunar quadrupole, each ∝ M⁴) and the engine\'s measured Newtonian exponents — the generator\'s re-derivation of the frozen instrument\'s pre-registered 1.258 (w5-g2-shift-attribution.py composed on W5\'s typed Newtonian g₂ exponent 1.000; here the measured 0.996), doc 109 §14' },
          p405MassExponentRealSystemMinusPredicted: { get: () => me().prediction_check.beat_measured_minus_predicted, render: signed3, note: 'measured minus predicted, real system\'s beat exponent (the pre-registered threshold for a finding was ±0.02)' },
          gTwoMassExponentRealSystem: { get: () => me().real_system.g2_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉, real system, the engine (first order on the Newtonian system predicts exactly 1; GR\'s share raises it)' },
          gFiveMassExponentRealSystem: { get: () => me().real_system.g5_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₅/d ln M☉, real system, the engine (Jupiter\'s mode: the Great-Inequality second-order share leaves it below 1, unchanged by GR)' },
          gTwoMassExponentEngineNewtonian: { get: () => me().newtonian.g2_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉, Newtonian system, the engine' },
          // the engine's own dumps read by the REBOUND leg's Hann extractor (plan 44 — the 2 × 2 table's other cells) and the spreads
          p405MassExponentEngineHann: { get: () => me().newtonian.hann.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'the engine\'s Newtonian ramp-and-twin beat exponent read by the Hann extractor (Earth\'s z near the nominal centres — the REBOUND leg\'s reading method) on the SAME dumps as the NAFF record' },
          p405MassExponentRealSystemEngineHann: { get: () => me().real_system.hann.beat_exponent, render: (v) => Number(v).toFixed(3), note: 'the same for the real system' },
          p405MassExponentExtractorSpreadEngineNewtonian: { get: () => me().extractor_spread.newtonian_beat, render: signed3, note: 'NAFF − Hann on the engine\'s Newtonian beat exponent, the same dumps read two ways (plan 44 R3″)' },
          p405MassExponentExtractorSpreadEngineRealSystem: { get: () => me().extractor_spread.real_system_beat, render: signed3, note: 'NAFF − Hann on the engine\'s real-system beat exponent — the reading-method spread plan 43 found behind the first REBOUND leg\'s 0.051 gap and its own control rule\'s 0.018' },
          gFiveMassExponentEngineNewtonian: { get: () => me().newtonian.g5_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₅/d ln M☉, Newtonian system, the engine' },
          gTwoShiftPredictedFirstOrderArcsecPerYr: { get: () => me().first_order_prediction.g2.shift_arcsec_per_yr, render: signed4, unit: '″/yr', note: 'the g₂ shift the Newtonian system lacks, predicted at first order: Σⱼ wⱼ δⱼ over GR\'s per-planet advances and the lunar quadrupole on Earth, the weights the mode table\'s Λ-weighted eigenvector shares' },
          gTwoShiftMeasuredArcsecPerYr: { get: () => rd('data/w5-rebound-cross-check.json').engine_same_window.g2_rebound_minus_engine_arcsec_per_yr * -1, render: signed4, unit: '″/yr', note: 'the g₂ shift measured: the engine\'s banked series (with GR and the quadrupole) minus the Newtonian REBOUND run, same 0–4 Myr window, same extractor' },
          gFiveShiftPredictedFirstOrderArcsecPerYr: { get: () => me().first_order_prediction.g5.shift_arcsec_per_yr, render: signed4, unit: '″/yr', note: 'the same for g₅ (Jupiter\'s mode carries almost none of Earth\'s or Mercury\'s added rates)' },
          lunarQuadrupoleApsidalRateArcsecPerYr: { get: () => me().first_order_prediction.rates_arcsec_per_yr.lunar_quadrupole_on_earth, render: (v) => Number(v).toFixed(4), unit: '″/yr', note: 'the Earth–Moon quadrupole\'s secular advance of Earth\'s perihelion, (3/4) n q̃ (a_M/a)² × the engine\'s effective factor, on the seed\'s own elements' },
          grApsidalRateEarthArcsecPerYr: { get: () => me().first_order_prediction.rates_arcsec_per_yr.gr.earth, render: (v) => Number(v).toFixed(4), unit: '″/yr', note: 'GR\'s secular advance of Earth\'s perihelion, 3GMn/(c²a(1−e²)) on the seed\'s own elements' },
          // the ancient Sun's mass from the Kuruman count-bracket inversion (Lantink et al. 2024: two U–Pb horizons, the authors' 19 cycles), at each slope
          muAt2480CountBracketDurationMyr: { get: () => me().mu_at_2480_ma.bracket_duration_myr, render: (v) => Number(v).toFixed(1), unit: 'Myr', note: 'the U–Pb bracket between the Klein Naute Shale and the 212-m shale (Lantink et al. 2024, Kuruman Formation)' },
          muAt2480CountBracketDurationSigmaMyr: { get: () => me().mu_at_2480_ma.bracket_duration_sigma_myr, render: (v) => Number(v).toFixed(2), unit: 'Myr', note: 'its 1σ from the two horizons\' 2σ dates' },
          muAt2480CountBracketCycles: { get: () => me().mu_at_2480_ma.inputs.cycles_counted, render: (v) => String(v), note: 'the long-eccentricity cycles the authors counted across the bracket (their own 405-consistency check)' },
          muAt2480CountBracketPeriodKyr: { get: () => me().mu_at_2480_ma.p_le_kyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the rock\'s long-eccentricity period from the bracket: duration / count — sedimentation-rate-free' },
          muAt2480FirstOrder: { get: () => me().mu_at_2480_ma.first_order.mu, render: (v) => Number(v).toFixed(2), note: 'μ(2.48 Ga) = M/M₀ = (P₄₀₅/P_le)^{1/x} at the first-order slope x = 1 — the conservative quotation (every physical exponent is ≥ 1, so this band is the widest)' },
          muAt2480FirstOrderSigma: { get: () => me().mu_at_2480_ma.first_order.sigma, render: (v) => Number(v).toFixed(3), note: 'its 1σ: the bracket duration\'s 1σ propagated through the slope (the count ambiguity, ±0.5 cycle ≈ 2.7 %, is the next term)' },
          muAt2480Newtonian: { get: () => me().mu_at_2480_ma.newtonian.mu, render: (v) => Number(v).toFixed(2), note: 'μ(2.48 Ga) at the Newtonian system\'s measured slope' },
          muAt2480NewtonianSigma: { get: () => me().mu_at_2480_ma.newtonian.sigma, render: (v) => Number(v).toFixed(3), note: 'its 1σ at the Newtonian slope' },
          muAt2480RealSystem: { get: () => me().mu_at_2480_ma.real_system.mu, render: (v) => Number(v).toFixed(2), note: 'μ(2.48 Ga) at the REAL system\'s measured slope — the physical statement leg 3 carries once the real-system exponent is two-source (plan 44 R1″: the REBOUND run read by the engine\'s own NAFF against the engine\'s record; p405MassExponentRealSystemReboundAgrees)' },
          muAt2480RealSystemSigma: { get: () => me().mu_at_2480_ma.real_system.sigma, render: (v) => Number(v).toFixed(3), note: 'its 1σ at the real system\'s slope: the steeper response maps the same rock uncertainty onto a narrower μ band' },
          muAt2480RealSystemExcludedAbovePct: { get: () => (me().mu_at_2480_ma.real_system.mu + 2 * me().mu_at_2480_ma.real_system.sigma - 1) * 100, render: (v) => String(Math.round(v)), unit: '%', note: 'the massive-young-Sun window the bound closes at 2σ on the real system\'s slope: a Sun heavier than today by more than this at 2.48 Ga is excluded (μ + 2σ − 1; the surfaces had typed the first-order band\'s 14 %)' },
          muAt2480FirstOrderExcludedAbovePct: { get: () => (me().mu_at_2480_ma.first_order.mu + 2 * me().mu_at_2480_ma.first_order.sigma - 1) * 100, render: (v) => String(Math.round(v)), unit: '%', note: 'the same at the first-order slope — the conservative window' },
          // the chaos margin: the beat's own Gyr drift folded into the real-system band in quadrature, δμ = μ·(δP/P)/x — the paper's §ancient-sun clause, which the plan-44 tightening (0.069 → 0.054) put one unit in the last place from a per-cent-class drift
          muAt2480RealSystemSigmaWithMeasuredBeatDrift: { get: () => { const r = me().mu_at_2480_ma.real_system; const d = r.mu * 0.004 / r.exponent; return Math.hypot(r.sigma, d); }, render: (v) => Number(v).toFixed(3), note: 'the real-system 1σ with the MEASURED beat drift folded in: Lantink et al. 2022\'s μ-independent internal ratios read g₁ − g₅ moved 0.4 % since 2.46 Ga (the cited figure the paper quotes) — equal to the band at quoted precision' },
          muAt2480RealSystemSigmaWithPercentBeatDrift: { get: () => { const r = me().mu_at_2480_ma.real_system; const d = r.mu * 0.01 / r.exponent; return Math.hypot(r.sigma, d); }, render: (v) => Number(v).toFixed(3), note: 'the same with the literature\'s saturated per-cent-class Gyr drift (Zeebe & Lantink 2024, a 1 % shift of the beat): one unit in the last place wider than the band' },
          // The solar flux factor of date (packages/physics/src/sun/insolation-of-date.cjs; the Framework Verification
          // "Solar Flux Factor" row): the mass of date through the two cited laws a ∝ 1/M and L ∝ M^P (Minton & Malhotra
          // 2007, P = 4.75 after Whitmire et al. 1995), S/S₀ = μ^(P+2) — the mass term beside the standard luminosity
          // evolution. The model's own factor is the measured present loss rate held constant; leg 3's rock-measured
          // μ(2.48 Ga) ± σ through the same law is the ancient flux the data currently admit.
          solarMassLuminosityExponent: { get: () => sunOfDate().exponent, render: (v) => Number(v).toFixed(2), note: 'the main-sequence mass–luminosity exponent P the factor carries (L ∝ M^P; Minton & Malhotra 2007 adopt it for the early Sun following Whitmire et al.; the cited range 3–5 by the opacity sources)' },
          solarFluxFactorAt2480Ma: { get: () => sunOfDate().fluxFactorAtAge(2480), render: (v) => Number(v).toFixed(4), note: 'S/S₀ at 2.48 Ga from the model\'s own μ(t) — the present loss rate held constant: (a₀/a)^(P+2), a few 10⁻⁴ in μ become 1.6 ‰ in flux' },
          solarFluxFactorAt2480MaPermil: { get: () => (sunOfDate().fluxFactorAtAge(2480) - 1) * 1000, render: (v) => Number(v).toFixed(1), unit: '‰', note: 'the same as a per-mille excess over today\'s flux' },
          solarFluxFactorAtHadean: { get: () => sunOfDate().fluxFactorAtAge(astro.knownValues.moonGenesisAgeGa * 1000), render: (v) => Number(v).toFixed(4), note: 'S/S₀ at the end of the cited history (the Earth–Moon genesis) from the model\'s own μ(t)' },
          solarFluxFactorLeg3At2480MaLow: { get: () => { const r = me().mu_at_2480_ma.real_system; return sunOfDate().fluxFactorBand(r.mu, r.sigma)[0]; }, render: (v) => Number(v).toFixed(2), note: 'the flux factor at μ − σ of leg 3\'s rock-measured μ(2.48 Ga) on the real system\'s slope — the low edge of the ancient flux the Kuruman bracket admits at 1σ through the same law' },
          solarFluxFactorLeg3At2480MaHigh: { get: () => { const r = me().mu_at_2480_ma.real_system; return sunOfDate().fluxFactorBand(r.mu, r.sigma)[1]; }, render: (v) => Number(v).toFixed(2), note: 'its high edge (μ + σ through the law): above Kasting\'s 1.10 water-loss cap, so the 1σ band does not yet discriminate the massive-young-Sun resolution — the quantity a tighter leg 3 sharpens' },
          solarFluxFactorMassiveYoungSunMin: { get: () => Math.pow(PC.SOLAR_MASS_MINTON_MALHOTRA_2007.initialMassRatioMin, sunOfDate().exponent + sunOfDate().orbitExponent), render: (v) => Number(v).toFixed(2), note: 'the initial flux factor of Minton & Malhotra 2007\'s minimum massive young Sun (M(0) = 1.026 M☉, the mass that just keeps the early surface at 273 K) through the same law — a cited comparison, never an input' },
        };
      })(),
      // The rock-based solar mass history (data/mu-count-brackets.json, tools/verify/mu-count-brackets.js; plan 80 B): every
      // dated count-bracket section inverted to μ at deposition through ONE home (sun/mu-count-bracket.cjs), the Kuruman row
      // ≡ the W5 block above bit-exactly; the line μ − 1 = κ·t through μ(0) = 1 over the sections beside the model's law
      // and the massive-young-Sun shape — leg 3 as a line instead of a point. Every μ here is at the REAL system's slope.
      ...(() => {
        const mb = () => rd('data/mu-count-brackets.json');
        const sci = (v) => { const e = Math.floor(Math.log10(Math.abs(v))); const m = v / 10 ** e; return `${m.toFixed(2)} × 10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])}`; };
        const o = /** @type {Record<string, any>} */ ({
          muRockHistorySectionsCount: { get: () => mb().counts.sections, render: (v) => String(v), note: 'the dated Precambrian count-bracket sections the line runs on' },
          muRockHistoryControlsCount: { get: () => mb().counts.controls, render: (v) => String(v), note: 'the Phanerozoic control sections (the model\'s own μ − 1 below 10⁻⁴ there), each required to read 1 within 2σ' },
          muRockHistorySlopePerYr: { get: () => mb().line.real_system.kappaPerYr, render: sci, unit: '/yr', note: 'κ of the weighted line μ − 1 = κ·t through μ(0) = 1 over the sections, at the real system\'s slope — the rock-measured solar mass-loss rate' },
          muRockHistorySlopeSigmaPerYr: { get: () => mb().line.real_system.sigmaPerYr, render: sci, unit: '/yr', note: 'its 1σ, 1/√Σwt² on the sections\' σ with the count ambiguity folded in' },
          muRockHistoryModelSlopePerYr: { get: () => mb().kappaModelPerYr, render: sci, unit: '/yr', note: 'the model\'s law: the measured present loss fraction per year held constant (EPOCH_PARAMS.solarMassLossFracPerYear) — the line is compared with it, never fitted into it' },
          muRockHistorySlopeMinusModelSigmaUnits: { get: () => mb().line.real_system.kappaMinusModelSigmaUnits, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: 'σ', note: '(κ_rock − κ_model)/σ_κ — the model\'s law is consistent with the rocks inside ±2 (the record\'s own verdict is this number; a yes/no twin of it was removed — the hu review of 2027-01-01: a key no surface reads)' },
          muRockHistoryMassiveYoungSunExcludedCount: { get: () => mb().counts.massiveYoungSunExcluded, render: (v) => String(v), note: 'sections whose μ + 2σ falls below the massive-young-Sun shape at their age (only sections older than the cited 2.3-Gyr hold can) — the record\'s per-section verdict on the hypothesis' },
        });
        for (const row of mb().rows) {
          const K = 'muRock' + row.id.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
          const r = () => /** @type {any} */ (mb().rows.find((x) => x.id === row.id));
          o[K + 'AgeMa'] = { get: () => r().ageMa, render: (v) => thousands(Math.round(v)), unit: 'Ma', note: `${row.label}: the bracket's mid-age` };
          o[K + 'RockPeriodKyr'] = { get: () => r().rockPeriodKyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: `${row.label}: the rock period Δt/N` };
          o[K + 'Mu'] = { get: () => r().mu.real_system.mu, render: (v) => Number(v).toFixed(3), note: `${row.label}: μ = M/M₀ at deposition on the real system's slope` };
          o[K + 'MuSigma'] = { get: () => r().mu.real_system.sigma, render: (v) => Number(v).toFixed(3), note: `${row.label}: the bracket's 1σ (the published convention)` };
          o[K + 'MuSigmaWithCount'] = { get: () => r().mu.real_system.sigmaWithCount, render: (v) => Number(v).toFixed(3), note: `${row.label}: the 1σ with the count's ambiguity folded in (the line's weight)` };
          o[K + 'MassiveYoungSunMu'] = { get: () => r().massiveYoungSun.muAtAge, render: (v) => Number(v).toFixed(3), note: `${row.label}: the massive-young-Sun shape at this age (between Minton & Malhotra 2007's cited anchors)` };
          o[K + 'ModelMuMinusOne'] = { get: () => r().modelMuAtAge - 1, render: sci, note: `${row.label}: the model's own μ − 1 at this age (the measured loss rate held constant) — what the row would have to resolve to test the law; the hu review of 2027-01-01 found it typed on two surfaces` };
        }
        return o;
      })(),
      // The mid-Proterozoic day-length stall as a shape test (data/lod-stall-shapes.json, tools/verify/lod-stall-shapes.js; plan 81):
      // on Mitchell & Kirscher 2023's own compilation over their change-point interval, the model's day of date against the best
      // flat line in three pre-registered tiers — Δχ² and a verdict per tier, whether the tier's rows can tell the shapes apart at
      // all, the level offset, the dominant row; the chain's L_EM at the interval's ends. The headline is tier (a).
      ...(() => {
        const ls = () => rd('data/lod-stall-shapes.json');
        const signed1 = (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(1);
        const signed2 = (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2);
        const o = /** @type {Record<string, any>} */ ({
          // (the interval's ends, 2,000 and 1,200 Ma, are the REFEREE's change points — a cited input, not an output: the surfaces
          //  type them with the citation; two keys rendering "2,000" and "1,200" collided with unrelated years on six pages)
          lodStallRowsInInterval: { get: () => ls().rows.length, render: (v) => String(v), note: 'the compilation\'s rows inside the interval' },
          lodStallModelRiseHr: { get: () => { const r = ls().rows; const ages = r.map((x) => x.ageMa); const at = (a) => r.find((x) => x.ageMa === a).modelHr; return at(Math.min(...ages)) - at(Math.max(...ages)); }, render: (v) => Number(v).toFixed(2), unit: 'h', note: 'the model\'s day rises by this much across the interval\'s rows (the youngest row\'s age minus the oldest\'s) — the shape the flat line is tested against' },
          lodStallLEmAtOldChangePointPct: { get: () => ls().angularMomentum.atOldChangePointRel * 100, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(4), unit: '%', note: 'the chain\'s Earth–Moon angular momentum at the older change point relative to J2000 — the conservation the cyclostratigraphic conversion assumes (the referee: a lock would add ≪10 %)' },
        });
        for (const [k, name] of [['a', 'TierA'], ['b', 'TierB'], ['c', 'TierC']]) {
          const t = () => /** @type {any} */ (ls().tiers[k]);
          o[`lodStall${name}Rows`] = { get: () => t().n, render: (v) => String(v), note: `tier (${k}) — ${ls().tiers[k].label}: its row count` };
          o[`lodStall${name}FlatHr`] = { get: () => t().flatHr, render: (v) => Number(v).toFixed(2), unit: 'h', note: `tier (${k}): the flat line's fitted level (its one parameter)` };
          o[`lodStall${name}Chi2Model`] = { get: () => t().chi2Model, render: (v) => Number(v).toFixed(1), note: `tier (${k}): χ² of the model's day of date (no free parameter)` };
          o[`lodStall${name}Chi2Flat`] = { get: () => t().chi2Flat, render: (v) => Number(v).toFixed(1), note: `tier (${k}): χ² of the flat line` };
          o[`lodStall${name}DeltaChi2`] = { get: () => t().deltaChi2, render: signed1, note: `tier (${k}): Δχ² = χ²_flat − χ²_model; the verdict at ±2` };
          o[`lodStall${name}Verdict`] = { get: () => t().verdict, render: (v) => String(v), note: `tier (${k}): PREFERS THE MODEL / PREFERS THE FLAT / DOES NOT DISCRIMINATE` };
          o[`lodStall${name}DeltaChi2IfOnModel`] = { get: () => t().deltaChi2IfDataOnModel, render: signed1, note: `tier (${k}): the Δχ² the tier would read if its rows lay exactly on the model — its power to tell the two shapes apart; below 2 the tier cannot, and a verdict against the model is a level offset` };
          o[`lodStall${name}CanDiscriminate`] = { get: () => (t().canDiscriminateShapes ? 'can' : 'cannot'), render: (v) => String(v), note: `tier (${k}): whether its rows can tell a flat line from the model's rise at all` };
          o[`lodStall${name}LevelOffsetHr`] = { get: () => t().modelLevelOffsetHr, render: signed2, unit: 'h', note: `tier (${k}): the rows' weighted level minus the model's over the same rows — the offset a verdict against the model is made of when the shapes cannot be told apart` };
          o[`lodStall${name}DominantRowUnit`] = { get: () => t().dominantRow.unit, render: (v) => String(v), note: `tier (${k}): the row carrying the largest share of the model's χ²` };
          o[`lodStall${name}DominantRowSharePct`] = { get: () => t().dominantRow.shareOfModelChi2 * 100, render: (v) => String(Math.round(v)), unit: '%', note: `tier (${k}): that row's share of the model's χ²` };
        }
        for (const row of ls().rows) {
          const K = 'lodStallRow' + row.unit.split(/[^A-Za-z0-9]+/).filter(Boolean).slice(0, 2).map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('') + row.ageMa;
          const r = () => /** @type {any} */ (ls().rows.find((x) => x.unit === row.unit && x.ageMa === row.ageMa));
          o[K + 'ResidualSigma'] = { get: () => r().residualSigma, render: signed1, unit: 'σ', note: `${row.unit}, ${row.ageMa} Ma (${row.methodClass}${row.sigmaPublished ? '' : ', σ the 1-h default'}): the row's day minus the model's in its σ` };
          o[K + 'ModelHr'] = { get: () => r().modelHr, render: (v) => Number(v).toFixed(2), unit: 'h', note: `${row.unit}, ${row.ageMa} Ma: the model's day at this age` };
        }
        return o;
      })(),
      // The eclipse horizons of date (data/eclipse-horizons.json, tools/verify/eclipse-horizons.js; plan 82): off the chain's
      // quantities of date through the shadow cone's one home — the age where the mean eclipse turned annular, the last age at
      // which any total eclipse is possible (perigee against the Sun at its farthest on the eccentricity attractor), the first
      // age at which any annular was possible; three sensitivities of the last total, recorded and never applied. Forward of
      // J2000 the Moon's distance is the LLR rate held constant (the cited history has no future).
      ...(() => {
        const eh = () => rd('data/eclipse-horizons.json');
        const signed0 = (v) => (v >= 0 ? '+' : '−') + Math.abs(Math.round(Number(v)));
        return {
          eclipseHorizonMeanGeometryAgeMa: { get: () => eh().horizons.meanGeometry.ageMa, render: (v) => String(Math.round(v)), unit: 'Ma', note: 'the Moon at its mean distance of date against the Sun at the AU of date: the age where the mean eclipse turned from total to annular (the umbra\'s signed radius at the sub-lunar point crosses zero); bracketed at 1 Myr, bisected to 0.01 Myr' },
          eclipseHorizonMeanGeometryMoonDistanceKm: { get: () => eh().horizons.meanGeometry.moonDistanceKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the Moon\'s mean distance at that crossing' },
          eclipseHorizonLastTotalMyrAhead: { get: () => eh().horizons.lastTotal.myrAhead, render: (v) => thousands(Math.round(v)), unit: 'Myr', note: 'the last age at which any total eclipse is possible — the Moon at its nearest (the lunar series\' own extreme perigee over 1900–2100 as a ratio to the mean) against the Sun at its farthest on the eccentricity attractor AU(1 + e_max); on the chain\'s forward branch (the LLR rate held constant), beyond the simulator\'s navigable +1,000 Myr' },
          eclipseHorizonLastTotalMoonDistanceKm: { get: () => eh().horizons.lastTotal.moonDistanceKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the Moon\'s mean distance at the last total eclipse' },
          eclipseHorizonLastTotalNavigable: { get: () => (eh().horizons.lastTotal.insideNavigableRange ? 'inside' : 'beyond'), render: (v) => String(v), note: 'whether the last total eclipse falls inside the simulator\'s navigable range (to +1,000 Myr) or beyond it' },
          eclipseHorizonFirstAnnularAgeMa: { get: () => eh().horizons.firstAnnular.ageMa, render: (v) => thousands(Math.round(v)), unit: 'Ma', note: 'the first age at which any annular eclipse was possible — the Moon at its farthest (the series\' own extreme apogee as a ratio to the mean) against the Sun at its nearest AU(1 − e_max); before it every central eclipse was total' },
          eclipseHorizonFirstAnnularMoonDistanceKm: { get: () => eh().horizons.firstAnnular.moonDistanceKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the Moon\'s mean distance at the first annular eclipse' },
          eclipseHorizonEccentricityAttractorMax: { get: () => eh().heldConstants.eccentricityAttractorMax, render: (v) => Number(v).toFixed(4), note: 'e_max — the deep eccentricity channel\'s maximum over the mode table\'s resolved ±10 Myr, ONE number applied at every age (the attractor is stationary: the eccentricity band does not scale)' },
          eclipseHorizonMoonExtremePerigeeKm: { get: () => eh().heldConstants.moonExtremes.perigeeKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the lunar series\' own nearest geocentric distance over 1900–2100 (quarter-day steps refined to 0.001 d) — the evection swings the eccentricity about its mean element, so this is 7,000 km inside a(1 − e☾); held as a ratio to the mean distance at every age' },
          eclipseHorizonMoonExtremeApogeeKm: { get: () => eh().heldConstants.moonExtremes.apogeeKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the series\' own farthest geocentric distance over the same window' },
          eclipseHorizonLastTotalSunRadiusShiftMyrPerPct: { get: () => eh().sensitivities.lastTotalSunRadiusPlusOnePct.shiftMyr, render: signed0, unit: 'Myr per %', note: 'the last total eclipse\'s shift per per cent of the Sun\'s radius (negative: earlier) — the standard solar model grows the Sun and the model carries no solar radius of date; recorded, never applied' },
          eclipseHorizonLastTotalCircularOrbitMyrAhead: { get: () => eh().sensitivities.lastTotalCircularEarthOrbit.myrAhead, render: (v) => thousands(Math.round(v)), unit: 'Myr', note: 'the last total eclipse with Earth\'s orbit circular — what the attractor\'s extreme buys the totality' },
          eclipseHorizonLastTotalPresentEccentricityMyrAhead: { get: () => eh().sensitivities.lastTotalPresentEccentricity.myrAhead, render: (v) => thousands(Math.round(v)), unit: 'Myr', note: 'the last total eclipse with today\'s eccentricity held at every age (the series\' extreme perigee kept)' },
          eclipseHorizonLastTotalMeanElementPerigeeMyrAhead: { get: () => eh().sensitivities.lastTotalMeanElementPerigee.myrAhead, render: (v) => thousands(Math.round(v)), unit: 'Myr', note: 'the last total eclipse with the mean-element perigee a(1 − e☾) in place of the series\' extreme — what the evection buys the totality' },
          eclipseHorizonLastTotalTextbookAssumptionsMyrAhead: { get: () => eh().sensitivities.lastTotalMeanElementPerigeePresentEccentricity.myrAhead, render: (v) => thousands(Math.round(v)), unit: 'Myr', note: 'the last total eclipse with both the mean-element perigee and today\'s eccentricity held — the textbook figure\'s own assumptions, the model\'s distance and AU of date underneath' },
          eclipseHorizonTodayMeanGeometryUmbraKm: { get: () => eh().today.meanGeometryUmbraKm, render: (v) => Number(v).toFixed(1), unit: 'km', note: 'J2000, the mean Moon against the mean Sun: the umbra\'s radius at the sub-lunar point, positive — the mean disc is already the smaller, the mean eclipse annular by this margin' },
          eclipseHorizonTodayNearestMoonTotalZoneKm: { get: () => -eh().today.nearestMoonPresentAphelionUmbraKm, render: (v) => Number(v).toFixed(1), unit: 'km', note: 'J2000, the Moon at the series\' nearest against the Sun at today\'s aphelion: the total zone\'s radius at the sub-lunar point (the umbra negative by this much)' },
        };
      })(),
      // The Hongshuizhuang core read on the model's ratios (plan 84 item 1): the prediction record (data/hongshuizhuang-core-prediction.json,
      // written and committed BEFORE the read) and the read (data/hongshuizhuang-core-spectrum.json, scripts/hongshuizhuang_core_spectrum.py
      // on the owner's copy of Cheng 2020's raw proxies — the file out of the repository, the derived lines in). The long-eccentricity unit
      // is unresolved at the core's length (the first run); the amended test (plan 84 §4a) is the shared lines of the obliquity–precession
      // band at the referee's own rate, against the model's lines and Cheng's bands, and the strongest pair's ratio.
      ...(() => {
        const cp = () => rd('data/hongshuizhuang-core-prediction.json');
        const cs = () => rd('data/hongshuizhuang-core-spectrum.json');
        const strongest = () => cs().read.sharedLines.reduce((a, b) => (b.strength > a.strength ? b : a));
        return {
          corePredictionPsiDotAt1450ArcsecPerYr: { get: () => cp().model.psiDotArcsecPerYr, render: (v) => Number(v).toFixed(2), unit: '″/yr', note: 'the model\'s composed precession constant at 1450 Ma, the Hongshuizhuang core\'s age — the prediction written before the read (Cheng 2020\'s day maps to 76.14 on Zhou 2024\'s calculator)' },
          corePredictionMainObliquityLineKyr: { get: () => { const p = cp(); return p.model.lines.find((l) => l.label === p.model.mainObliquityLine).periodAtAgeKyr; }, render: (v) => Number(v).toFixed(2), unit: 'kyr', note: 'the model\'s strongest obliquity line (p + s₃) at 1450 Ma' },
          corePredictionMainPrecessionLineKyr: { get: () => { const p = cp(); return p.model.lines.find((l) => l.label === p.model.mainPrecessionLine).periodAtAgeKyr; }, render: (v) => Number(v).toFixed(2), unit: 'kyr', note: 'the model\'s strongest climatic-precession line (p + g₅) at 1450 Ma' },
          corePredictionObliquityOverPrecession: { get: () => cp().windows.obliquityOverPrecession.model, render: (v) => Number(v).toFixed(3), note: 'the model\'s predicted ratio of the strongest obliquity line\'s period to the strongest precession line\'s — rate-free, the fine measure' },
          corePredictionChengObliquityOverPrecession: { get: () => cp().windows.obliquityOverPrecession.cheng, render: (v) => Number(v).toFixed(3), note: 'the same ratio on Cheng et al. 2020\'s band centres (24 / 16.1 kyr) — the referee\'s' },
          coreReadSamples: { get: () => cs().read.nSamples, render: (v) => thousands(v), note: 'the core\'s raw proxy samples (XRF against depth, the owner\'s copy of the Mendeley dataset, out of the repository)' },
          coreReadLengthM: { get: () => cs().read.lengthM, render: (v) => Number(v).toFixed(1), unit: 'm', note: 'the record\'s length; the multitaper bandwidth 2·NW/L is what makes the long-eccentricity line unresolvable here' },
          coreReadBandwidthPerM: { get: () => cs().read.bandwidthPerM, render: (v) => Number(v).toFixed(4), unit: 'm⁻¹', note: 'the multitaper bandwidth (NW = 2) — half the frequency the 405-kyr line should sit at under either reading' },
          coreReadSharedLines: { get: () => cs().verdict.amended.sharedLines, render: (v) => String(v), note: 'the lines of the obliquity–precession band (0.8–2.5 m⁻¹) above the AR1 95 % level in BOTH proxies within one bandwidth (the strongest six)' },
          coreReadSharedOnModelLine: { get: () => cs().verdict.amended.onAModelLine, render: (v) => String(v), note: 'of the shared lines, how many fall on one of the model\'s lines at 1450 Ma when converted at the referee\'s own rate (3.94 cm/kyr), within the bandwidth\'s fraction' },
          coreReadSharedInChengBand: { get: () => cs().verdict.amended.insideAChengBand, render: (v) => String(v), note: 'of the shared lines, how many fall inside one of Cheng\'s bands at his rate' },
          coreReadSharedInChengObliquityBand: { get: () => cs().read.sharedLines.filter((s) => s.chengBands.includes('obliquity')).length, render: (v) => String(v), note: 'of the shared lines, how many fall inside Cheng\'s OBLIQUITY band (20–28 kyr at his rate)' },
          coreReadStrongestLineCm: { get: () => strongest().thicknessCm, render: (v) => Number(v).toFixed(1), unit: 'cm', note: 'the strongest shared line\'s thickness' },
          coreReadStrongestLineKyrAtRefereeRate: { get: () => strongest().kyrAtRefereeRate, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the strongest shared line in kyr at the referee\'s own rate' },
          // a mode label is written as the prose writes it — the index a SUBSCRIPT digit (p+s₃, p+ζ₄), never a baseline digit: the paper's
          // macro generator sets such a label as math (the hu review of 2027-01-02 found "p+s3" upright beside 14 places of $p+s_3$)
          coreReadStrongestLineModelLines: { get: () => strongest().modelLines.map(modeLabel).join(', ') || 'none', render: (v) => String(v), note: 'the model lines the strongest shared line falls on within the bandwidth (the main obliquity line p+s₃ among them); the indices as subscripts, the prose\'s form' },
          coreReadStrongestLineChengBands: { get: () => strongest().chengBands.join(', ') || 'none', render: (v) => String(v), note: 'the Cheng bands the strongest shared line falls in — none: his reading has no line at this period' },
          coreReadStrongestPairRatio: { get: () => cs().verdict.amended.strongestPair.ratio, render: (v) => Number(v).toFixed(3), note: 'the strongest shared pair\'s frequency ratio (rate-free)' },
          coreReadStrongestPairResolutionPct: { get: () => cs().verdict.amended.strongestPair.resolutionFrac * 100, render: (v) => Number(v).toFixed(1), unit: '%', note: 'that ratio\'s resolution — the two lines\' bandwidth fractions summed' },
          coreReadStrongestPairMatches: { get: () => { const q = cs().verdict.amended.strongestPair; return q.matchesModel && q.matchesCheng ? 'both' : q.matchesModel ? 'the model' : q.matchesCheng ? 'Cheng' : 'neither'; }, render: (v) => String(v), note: 'which predicted obliquity/precession ratio the strongest pair matches within its resolution' },
        };
      })(),
      // The Mesoproterozoic gap in kilometres of recession (plan 84 item 2; data/mesoproterozoic-gap-km.json, tools/explore/mesoproterozoic-gap-km.mjs):
      // for each of Zhou 2024's measured precession constants, the Moon's distance at which the chain's composed constant — the spin on the
      // day-length law at that distance, angular momentum conserved — meets the measurement; NEGATIVE where the Moon would have to have been
      // closer. A diagnostic of the open discrepancy against the cited history's own recession over 1.5–1.3 Ga, never a correction.
      ...(() => {
        const mg = () => rd('data/mesoproterozoic-gap-km.json');
        const row = (id) => () => mg().rows.find((r) => r.id === id);
        const signedKm = (v) => (v >= 0 ? '+' : '−') + thousands(Math.abs(Math.round(v)));
        const o = /** @type {Record<string, any>} */ ({
          mesoGapIntervalRecessionKm: { get: () => mg().intervalRecessionKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the cited history\'s own lunar recession between 1.5 and 1.3 Ga (Farhat et al. 2022) — the yardstick the gaps are read against' },
        });
        for (const [id, name, label] of [['zhou-chuanlinggou-prec-1634', 'Chuanlinggou1634', 'Chuanlinggou, 1634 Ma'], ['zhou-wumishan-prec-1480', 'Wumishan1480', 'Wumishan, 1480 Ma'], ['zhou-yemahe-prec-1215', 'Yemahe1215', 'Yemahe, 1215 Ma']]) {
          const r = row(id);
          o[`mesoGap${name}DeltaKm`] = { get: () => r().atMeasured.deltaKm, render: signedKm, unit: 'km', note: `${label}: the Moon's distance at which the chain's composed precession constant meets Zhou 2024's measured one, minus the cited history's distance there — negative: the Moon would have to have been this much CLOSER` };
          // the sign: a HIGHER measured constant needs the Moon closer still, so the +1σ end is the LARGER gap (more negative)
          // and the −1σ end the smaller — the hu review of 2027-01-02 found the two parentheticals swapped here
          o[`mesoGap${name}DeltaPlusSigmaKm`] = { get: () => r().atPlusSigma.deltaKm, render: signedKm, unit: 'km', note: `${label}: the same at the measurement's +1σ — a higher constant needs the Moon closer still, the larger gap` };
          o[`mesoGap${name}DeltaMinusSigmaKm`] = { get: () => r().atMinusSigma.deltaKm, render: signedKm, unit: 'km', note: `${label}: the same at the measurement's −1σ — the smaller gap` };
          o[`mesoGap${name}FractionOfIntervalRecessionPct`] = { get: () => r().atMeasured.fractionOfIntervalRecession * 100, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Math.round(v)), unit: '%', note: `${label}: the gap as a fraction of the cited history's 1.5–1.3 Ga recession` };
          o[`mesoGap${name}DayThenHours`] = { get: () => r().atMeasured.lodPrimeHours, render: (v) => Number(v).toFixed(2), unit: 'h', note: `${label}: the day the law would read at that closer distance (angular momentum conserved)` };
        }
        return o;
      })(),
      // The record on the precession-constant axis (plan 85 item 1; data/precambrian-k-record.json, tools/verify/precambrian-k-record.js):
      // every section of Zhou et al. 2024's Table S3 against the model's composed precession constant of date, by method — A the
      // measured constants (leg-1 tests, gated in the anchors), B/C/D back-converted or thin (documented bands, no gate).
      ...(() => {
        const kr = () => rd('data/precambrian-k-record.json');
        const m = (/** @type {string} */ x) => () => kr().byMethod[x];
        const o = /** @type {Record<string, any>} */ ({
          kRecordRows: { get: () => kr().rows.length, render: (v) => String(v), note: 'the rows of Zhou et al. 2024\'s Table S3 — every cyclostratigraphic section they compiled, 41 Ma to 2.47 Ga' },
          kRecordRowsWithSigma: { get: () => kr().rows.filter((/** @type {any} */ r) => r.deviationSigma !== null).length, render: (v) => String(v), note: 'the rows with a published 1σ — the only rows that can sit inside or outside a σ cut' },
          kRecordRowsNoSigma: { get: () => kr().rows.filter((/** @type {any} */ r) => r.deviationSigma === null).length, render: (v) => String(v), note: 'the rows printed without an uncertainty — neither inside nor outside the cut' },
          kRecordNoSigmaRows: { get: () => kr().rows.filter((/** @type {any} */ r) => r.deviationSigma === null).map((/** @type {any} */ r) => `${r.record} ${r.ageMa} Ma`).join(', ') || 'none', render: (v) => String(v), note: 'those rows by name' },
          kRecordInsideCut: { get: () => kr().rows.filter((/** @type {any} */ r) => r.insideCut === true).length, render: (v) => String(v), note: 'over the whole table: rows the model meets inside 3σ of the row\'s own 1σ' },
          kRecordOutsideCut: { get: () => kr().rows.filter((/** @type {any} */ r) => r.insideCut === false).length, render: (v) => String(v), note: 'over the whole table: rows outside 3σ' },
          paleoAnchorRows: { get: () => rd('data/paleo-validation-anchors.json').anchors.length, render: (v) => String(v), note: 'the rows of data/paleo-validation-anchors.json — every published rock datum the chain is gated against (the count the surfaces typed as "45" until plan 85 added the six measured precession constants)' },
          kRecordPrecambrianARows: { get: () => kr().precambrianA.rows, render: (v) => String(v), note: 'the Precambrian rows with a MEASURED precession constant (method A, robust TimeOptMCMC)' },
          kRecordPrecambrianAInsideCut: { get: () => kr().precambrianA.insideCut, render: (v) => String(v), note: 'of those, how many the model\'s constant of date meets inside the pre-registered 3σ cut of leg 1' },
          kRecordCutSigma: { get: () => kr().rule.cutSigma, render: (v) => String(v), unit: 'σ', note: 'leg 1\'s pre-registered cut, in the section\'s published 1σ' },
        });
        for (const [x, name] of [['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D']]) {
          o[`kRecordMethod${name}Rows`] = { get: () => m(x)().rows, render: (v) => String(v), note: `method ${x} — ${kr().methods[x].split(' — ')[0]}: its rows` };
          o[`kRecordMethod${name}WithSigma`] = { get: () => m(x)().withSigma, render: (v) => String(v), note: `method ${x}: its rows with a published 1σ (inside + outside = this, not rows)` };
          o[`kRecordMethod${name}InsideCut`] = { get: () => m(x)().insideCut, render: (v) => String(v), note: `method ${x}: rows the model meets inside 3σ of the row's own 1σ` };
          o[`kRecordMethod${name}OutsideCut`] = { get: () => m(x)().outsideCut, render: (v) => String(v), note: `method ${x}: rows outside 3σ` };
          // two decimals: a deviation read against an integer σ cut must not round ONTO the cut (2.976σ printed "3.0σ" beside "inside 3σ")
          o[`kRecordMethod${name}LargestSigma`] = { get: () => m(x)().largestAbsSigma, render: (v) => (v === null ? '—' : Number(v).toFixed(2)), unit: 'σ', note: `method ${x}: the largest |deviation| in the row's σ` };
          o[`kRecordMethod${name}LargestSigmaRow`] = { get: () => m(x)().largestAbsSigmaRow ?? 'none', render: (v) => String(v), note: `method ${x}: the row carrying that largest deviation` };
        }
        return o;
      })(),
      // The dissipation episode as a stated counterfactual history (plan 85 item 2; data/counterfactual-moon-history.json,
      // tools/explore/counterfactual-moon-history.mjs): the cited table reshaped by one two-parameter rule in two monotone variants
      // — the deficit HELD at every older age (step) or RECOVERED at the cited rate (recover) — solved so the chain meets Zhou 2024's
      // three measured constants; every anchor in the window and the 2.46-Ga rows read under each. An alternative INPUT for the
      // record; nothing shipped moves. The keys read what the alternative does to the MEASURED rows leg 1 gates.
      ...(() => {
        const cf = () => rd('data/counterfactual-moon-history.json');
        const v = (/** @type {string} */ x) => () => cf().variants[x];
        const win = (/** @type {string} */ x, /** @type {string} */ id) => () => v(x)().window.find((w) => w.id === id);
        const tgt = (/** @type {string} */ x, /** @type {string} */ id) => () => v(x)().targets.find((t) => t.id === id);
        const signed2 = (d) => (d >= 0 ? '+' : '−') + Math.abs(Number(d)).toFixed(2);
        const o = /** @type {Record<string, any>} */ ({
          counterfactualChi2Cited: { get: () => cf().chi2Cited, render: (v) => Number(v).toFixed(1), note: 'χ² of the cited history against Zhou 2024\'s three measured precession constants (the gap the alternative is shaped to close)' },
          counterfactualCitedRecessionOverIntervalKm: { get: () => cf().recessionCitedOverIntervalKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: 'the cited history\'s recession over 1.6–1.2 Ga' },
        });
        for (const [x, name] of [['step', 'Step'], ['recover', 'Recover']]) {
          o[`counterfactual${name}DeficitKm`] = { get: () => v(x)().dKm, render: (v) => thousands(Math.round(v)), unit: 'km', note: `variant ${x}: how much closer the Moon sits at the episode's centre than the cited history reads (the solved D; the grain 50 km)` };
          o[`counterfactual${name}CentreMa`] = { get: () => v(x)().centreMa, render: (v) => thousands(Math.round(v)), unit: 'Ma', note: `variant ${x}: the episode's centre (the solved c; the grain 5 Myr)` };
          o[`counterfactual${name}Chi2`] = { get: () => v(x)().chi2, render: (v) => Number(v).toFixed(2), note: `variant ${x}: χ² over the three measured rows after the solve (two parameters on three rows)` };
          o[`counterfactual${name}MeasuredOutsideCut`] = { get: () => v(x)().window.filter((w) => w.quantity === 'precArcsecPerYr' && !w.id.startsWith('zhou-') && w.alternativeInsideExpectation === false).length, render: (v) => String(v), note: `variant ${x}: the MEASURED precession rows outside the window's three — Xiamaling 1400, Dales Gorge 2465, Joffre 2460 — that the alternative history pushes outside their own leg-1 cut` };
          o[`counterfactual${name}XiamalingDeltaPct`] = { get: () => win(x, 'xiamaling-prec-1400')().alternativeDeviationPct, render: signed2, unit: '%', note: `variant ${x}: the chain's constant at 1400 Ma against Meyers & Malinverno 2018's measured 85.79 ″/yr under the alternative (the cited history reads +0.21 %; the row's cut is 3.2 %)` };
          o[`counterfactual${name}DalesGorgeDeltaPct`] = { get: () => win(x, 'zhou2024s3-dalesgorge-prec-2465')().alternativeDeviationPct, render: signed2, unit: '%', note: `variant ${x}: the chain's constant at 2465 Ma against Dales Gorge's measured 105.26 ″/yr under the alternative (the cited history +2.93 %; the cut 3.85 %)` };
          o[`counterfactual${name}YemaheSigma`] = { get: () => tgt(x, 'zhou-yemahe-prec-1215')().sigmaAlt, render: signed2, unit: 'σ', note: `variant ${x}: the Yemahe row's residual under the alternative (cited −1.16σ)` };
        }
        o.counterfactualRecoverRejoinMa = { get: () => v('recover')().rejoinAgeMa, render: (v) => thousands(Math.round(v)), unit: 'Ma', note: 'variant recover: the age at which the alternative history meets the cited curve again, recovering the deficit at the cited recession\'s own rate' };
        return o;
      })(),
      // The Cryogenian obliquity (plan 82, folded in): the cited mean obliquity of date and the model's own beat band over the
      // Cryogenian (720–635 Ma — the period's ICS bounds, a citation), read beside the high-obliquity Snowball hypothesis's
      // threshold (ε > 54°, Ward 1974 / Williams 1975): a read of an input, weak as evidence, said so on the surfaces.
      ...(() => {
        const CRYOGENIAN_MA = [720, 635];
        const scan = () => {
          const m = physModel(); const c = m.deepTimeChain;
          let citedMin = Infinity, citedMax = -Infinity, bandMin = Infinity, bandMax = -Infinity;
          for (let a = CRYOGENIAN_MA[1]; a <= CRYOGENIAN_MA[0]; a += 1) {
            const e = c.meanObliquityCitedDegAtAge(a); if (e < citedMin) citedMin = e; if (e > citedMax) citedMax = e;
            const b = m.earth.hybridBeatBandAt(2000 - a * 1e6); if (b.minDeg < bandMin) bandMin = b.minDeg; if (b.maxDeg > bandMax) bandMax = b.maxDeg;
          }
          return { citedMin, citedMax, bandMin, bandMax };
        };
        let memo = null; const s = () => (memo ??= scan());
        return {
          obliquityCryogenianCitedMeanMinDeg: { get: () => s().citedMin, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the cited mean obliquity of date (Farhat et al. 2022 — the clock\'s cosine) at its lowest over the Cryogenian, 720–635 Ma, sampled every Myr' },
          obliquityCryogenianCitedMeanMaxDeg: { get: () => s().citedMax, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the same at its highest over the Cryogenian' },
          obliquityCryogenianBandMinDeg: { get: () => s().bandMin, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the model\'s own obliquity beat band (the published ε of date, the spin axis about the moving orbit normal) at its lowest over the Cryogenian — a ±1°-class beat around a mean the hybrid does not evolve' },
          obliquityCryogenianBandMaxDeg: { get: () => s().bandMax, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the same band at its highest over the Cryogenian' },
        };
      })(),
      // The 405-kyr mass exponent from its ORDER STRUCTURE (data/w6-mass-order-scan.json, tools/verify/w6-mass-order-scan.js,
      // plan 45): every planetary mass × ε at fixed GM☉ (ε 0.5 … 1.25, one 4 Myr/ε window per cell), both systems, the engine's
      // NAFF; the quadratic fit f(ε) = a₀ + a₁ε + a₂ε² of every line separates its M⁴ / M¹ / M⁰ parts and PREDICTS the solar-mass
      // exponent with no ramp, (4a₀ + a₁)/(a₀ + a₁ + a₂). The plan STOPPED on its pre-registered resolution rule R0 (the beat's
      // quadratic-vs-cubic spread ≤ 0.010 per system; read 0.023 / 0.015 — a difference of two lines inherits their resolution
      // scaled by the line-to-beat ratio, doc 111 §1.57), so the beat predictions are a RECORD beside the ramp record and license
      // nothing on the surfaces; the per-line exponents, the order shares and the added-rate intercept (R3, R4) stand at their own
      // resolution. These keys are the FREE estimator on window 1 — plan 47's exploration set; the pre-registered test is the
      // constrained estimator on fresh cells (the `…Constrained…` block below).
      ...(() => {
        const os = () => rd('data/w6-mass-order-scan.json');
        const signed3 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(3);
        const signed4 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(4);
        const yesNo = (b) => (b ? 'yes' : 'no');
        return {
          p405MassExponentOrderStructureNewtonian: { get: () => os().verdicts.newtonian.beat_vs_ramp.predicted, render: (v) => Number(v).toFixed(3), note: 'd ln(g₂ − g₅)/d ln M☉ for the NEWTONIAN system PREDICTED from the order structure of the two lines (the planetary-mass scan at fixed GM☉, seven ε points, no ramp): Σ s_k a_k / Σ a_k with s = (4, 1, 0, −1) on the CUBIC fit of the beat in ε, the intercept FREE — the exploration set (R0 failed at four points, plan 45, and again at seven, plan 46; doc 111 §1.57): a record beside the ramp measurement; the second ROUTE is the constrained estimator on fresh cells, p405MassExponentOrderStructureConstrainedNewtonian (plan 47)' },
          p405MassExponentOrderStructureRealSystem: { get: () => os().verdicts.full.beat_vs_ramp.predicted, render: (v) => Number(v).toFixed(3), note: 'the same for the REAL system (the 1PN term and the Earth–Moon quadrupole on, both ε-independent) — its resolution is 0.58: the real system\'s g₂ wanders between 4-Myr windows (0.018 ″/yr, plan 42) and the scan has no twin to remove it' },
          p405MassExponentOrderStructureNewtonianMinusMeasured: { get: () => os().verdicts.newtonian.beat_vs_ramp.difference, render: signed3, note: 'the order-structure prediction minus the ramp record (p405MassExponentEngine), Newtonian — inside the scan\'s own tolerance σ_W5 + 2σ_fit, which R0 rejected first' },
          p405MassExponentOrderStructureRealSystemMinusMeasured: { get: () => os().verdicts.full.beat_vs_ramp.difference, render: signed3, note: 'the same for the real system against p405MassExponentRealSystem' },
          p405MassExponentOrderStructureNewtonianAgrees: { get: () => yesNo(os().verdicts.newtonian.beat_vs_ramp.pass), render: (v) => String(v), note: 'is plan 46\'s R1 met (the Newtonian control: the resolution rule R0 AND the prediction within σ_W5 + 2σ_fit of the ramp record) — no: R0 failed, so R1 is not decided' },
          p405MassExponentOrderStructureRealSystemAgrees: { get: () => yesNo(os().verdicts.full.beat_vs_ramp.pass), render: (v) => String(v), note: 'is plan 46\'s R2 met (the real system by the same formula, on assignment A) — no: R0 failed, so R2 is not decided' },
          p405MassExponentOrderStructureResolutionNewtonian: { get: () => os().verdicts.newtonian.r0_resolution.sigma_fit, render: (v) => Number(v).toFixed(3), note: 'σ_fit, the scan\'s own resolution on the Newtonian beat exponent (plan 46 R0): the larger of the beat\'s direct |x(cubic) − x(quartic)| and the lines\' spreads propagated by the line-to-beat ratios (g₂ × 2.38 + g₅ × 1.38)' },
          p405MassExponentOrderStructureResolutionRealSystem: { get: () => os().verdicts.full.r0_resolution.sigma_fit, render: (v) => Number(v).toFixed(3), note: 'the same for the real system' },
          p405MassExponentOrderStructureResolutionMax: { get: () => os().verdicts.newtonian.r0_resolution.max, render: (v) => Number(v).toFixed(3), note: 'the pre-registered R0 (plans 45 and 46): the beat\'s σ_fit at most this per system, read before any comparison' },
          p405MassExponentOrderStructureResolutionMet: { get: () => yesNo(os().verdicts.newtonian.r0_resolution.pass && os().verdicts.full.r0_resolution.pass), render: (v) => String(v), note: 'is R0 met for both systems on the FREE estimator — no, twice: the plan stopped with the scan recorded (the instrument\'s floor being the lines\' wander between windows); plan 47\'s constrained estimator on fresh cells met it for the Newtonian system and not for the real one (p405MassExponentOrderStructureConstrainedResolutionMetNewtonian / …RealSystem)' },
          gTwoMassExponentOrderStructureNewtonian: { get: () => os().systems.newtonian.g2.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉ predicted from g₂\'s order structure on the cubic fit over seven ε points, Newtonian (the ramp record: gTwoMassExponentEngineNewtonian)' },
          gTwoMassExponentOrderStructureNewtonianResolution: { get: () => os().systems.newtonian.g2.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread — a lower bound on the line\'s resolution (g₅\'s spread understates its gap to the ramp fourfold)' },
          gFiveMassExponentOrderStructureNewtonian: { get: () => os().systems.newtonian.g5.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₅/d ln M☉ predicted from g₅\'s order structure on the cubic, Newtonian (the ramp record: gFiveMassExponentEngineNewtonian) — the cubic and the quartic agree to 0.0008 and both sit 0.003 below the ramp — the free INTERCEPT\'s noise at weight 4 in the estimator (plan 47: with a₀ fixed at zero the line reads the ramp, gFiveMassExponentOrderStructureConstrainedNewtonian); recorded, not quoted' },
          gFiveMassExponentOrderStructureNewtonianResolution: { get: () => os().systems.newtonian.g5.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread' },
          gTwoMassExponentOrderStructureRealSystem: { get: () => os().systems.full.g2.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉ predicted from g₂\'s order structure on the cubic, real system (the ramp record: gTwoMassExponentRealSystem) — the line scatters 0.0038 ″/yr RMS about the cubic across the seven cells (the Newtonian 0.00017): the real system\'s between-window wander, which the quartic amplifies to 0.25 of exponent' },
          gTwoMassExponentOrderStructureRealSystemResolution: { get: () => os().systems.full.g2.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread' },
          gFiveMassExponentOrderStructureRealSystem: { get: () => os().systems.full.g5.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₅/d ln M☉ predicted from g₅\'s order structure on the cubic, real system (the ramp record: gFiveMassExponentRealSystem)' },
          gFiveMassExponentOrderStructureRealSystemResolution: { get: () => os().systems.full.g5.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread' },
          gSixMassExponentOrderStructureNewtonian: { get: () => os().systems.newtonian.g6.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₆/d ln M☉ predicted from g₆\'s order structure on the cubic, Newtonian — Saturn\'s leading line, followed as the largest-amplitude term of every cell (plan 45\'s ε-linear follower had picked a harmonic at ε ≤ 0.75: g₆\'s second order is 3.6 % at ε 0.5); the ramp record carries no g₆ exponent' },
          gSixMassExponentOrderStructureNewtonianResolution: { get: () => os().systems.newtonian.g6.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread — 2.8 points of second-order share, so the share below is NOT resolved' },
          gSixMassExponentOrderStructureRealSystem: { get: () => os().systems.full.g6.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'the same for the real system' },
          gSixMassExponentOrderStructureRealSystemResolution: { get: () => os().systems.full.g6.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread' },
          gFiveSecondOrderMassSharePct: { get: () => os().systems.newtonian.g5.cubic.shares_at_eps1.second_order * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the second-order-in-planetary-mass (M⁰ under solar mass loss) share of g₅ at ε = 1, Newtonian, by the planet-mass axis on the cubic (the quadratic reads 11.75) — W5 read the mass-INDEPENDENT share of the same line at 11.7 % by the solar-mass axis: the same number on two axes to about a point, at the line level — the free fit of window 1; the pre-registered estimator\'s value is gFiveSecondOrderMassShareConstrainedPct' },
          gTwoSecondOrderMassSharePct: { get: () => os().systems.newtonian.g2.cubic.shares_at_eps1.second_order * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the same for g₂ (Venus\'s mode is first order to the per-cent level; the quadratic reads 0.55)' },
          gSixSecondOrderMassSharePct: { get: () => os().systems.newtonian.g6.cubic.shares_at_eps1.second_order * 100, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: '%', note: 'the same for g₆ on the cubic — NOT resolved: the quadratic reads +3.17 and the line\'s resolution is 2.8 points of share; recorded for the paper\'s typed "~10 %" to be measured against one day, never quoted from here' },
          gTwoAddedRateInterceptArcsecPerYr: { get: () => os().verdicts.r4_added_rates.g2_intercept_full_minus_newtonian_arcsec_per_yr, render: signed4, unit: '″/yr', note: 'the ε → 0 intercept of the real system\'s g₂ minus the Newtonian one on the cubic — the planet-mass-INDEPENDENT part of the line, measured on the planet-mass axis' },
          gTwoAddedRateInterceptRatioToFirstOrderShift: { get: () => os().verdicts.r4_added_rates.ratio, render: (v) => Number(v).toFixed(3), note: 'that intercept over the first-order prediction of the g₂ shift (gTwoShiftPredictedFirstOrderArcsecPerYr): the ε → 0 limit of the real system\'s line IS the added rates — the M⁴ assignment\'s basis, measured on a second axis' },
          gTwoAddedRateInterceptAgrees: { get: () => yesNo(os().verdicts.r4_added_rates.pass), render: (v) => String(v), note: 'is R4 met (within 20 % of the first-order shift) — yes at four points (ratio 0.987) and at seven (1.134); NOT on window 2 (ratio 3.9, gTwoAddedRateInterceptWindowTwoRatioToFirstOrderShift): the real system\'s FREE intercept moved 0.12 → 0.42 ″/yr between two windows of the same trajectories, so it is not a measurement at this window length — the reason the constrained estimator fixes it at the first-order shift' },
          gTwoMassExponentOrderStructureRealSystemAssignmentB: { get: () => os().verdicts.r6_cross_terms.g2.assignment_b.predicted, render: (v) => Number(v).toFixed(4), note: 'plan 46 R6 (a record, no rule): the real system\'s g₂ exponent predicted with EVERY added-rate order (the full fit\'s coefficients minus the Newtonian\'s, k = 0..3) weighted M⁴ — assignment B — beside assignment A (gTwoMassExponentOrderStructureRealSystem: the order rule on the full fit as it stands). A and B agree to 1e-6 because the cross terms cancel in the weighted sum, and both sit inside a resolution of 0.25: the reading pre-registered for this case is "undecidable at this resolution"' },
          p405MassExponentOrderStructureRealSystemAssignmentB: { get: () => os().verdicts.r6_cross_terms.beat.assignment_b.predicted, render: (v) => Number(v).toFixed(3), note: 'the same for the beat (A: p405MassExponentOrderStructureRealSystem)' },
          gTwoCrossTermFirstOrderArcsecPerYr: { get: () => os().verdicts.r6_cross_terms.g2.delta_coefficients_full_minus_newtonian_arcsec_per_yr.a1, render: signed4, unit: '″/yr', note: 'the first-order-in-ε cross term of the added rates on g₂: the cubic\'s a₁ for the real system minus the Newtonian one — the added rates\' dependence on the planetary masses, at the level of the real g₂ line\'s own scatter (0.0038 ″/yr RMS per point, 0.1 ″/yr of leverage on a₁); recorded, not resolved' },
        };
      })(),
      // Plan 47 — the CONSTRAINED order-structure estimator on FRESH cells (data/w6-mass-order-scan-window2.json: the same
      // generator with --window 2, the second 4 Myr/ε window of the same trajectories, the rules written before the run). The
      // estimator is the cubic in ε with the intercept FIXED at its physical value — 0 for a Newtonian line (no planet-mass-
      // independent rate exists) and the ramp record's first-order added-rate shift for the real system's g₂, g₅ and beat — the
      // quartic with the same intercept its resolution. R0 (σ_fit ≤ 0.010 on the beat) and R1 (within σ_W5 + 2σ_fit of the ramp)
      // PASS for the Newtonian system, whose exponent is derived on two ROUTES since; R0 FAILS for the real system (0.017 — its
      // g₂'s between-window wander, measured by R7 on the instrument itself), so R2 is not decided and leg 3 stays the ramp's
      // measurement. R4 fails on window 2 (the FREE intercept moved 0.12 → 0.42 ″/yr between windows: not a measurement at this
      // window length); R6 and R7 are records with their reading written first (doc 111 §1.57, doc 109 §14).
      ...(() => {
        const w2 = () => rd('data/w6-mass-order-scan-window2.json');
        const signed3 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(3);
        const signed4 = (v) => (v < 0 ? '−' : '+') + Math.abs(Number(v)).toFixed(4);
        const yesNo = (b) => (b ? 'yes' : 'no');
        const r7 = (sys, line) => w2().plan47.r7_between_window_wander.systems[sys][line];
        const miss = () => w2().plan47.r6_real_system_miss.beat;
        return {
          p405MassExponentOrderStructureConstrainedNewtonian: { get: () => w2().verdicts.newtonian.beat_vs_ramp.predicted, render: (v) => Number(v).toFixed(3), note: 'd ln(g₂ − g₅)/d ln M☉ for the NEWTONIAN system from the order structure of the two lines on FRESH cells (plan 47: window 2 of the seven-ε scan), the cubic with the intercept FIXED at zero — a Newtonian line has no planet-mass-independent rate; R0 and R1 pass, so the Newtonian exponent is derived on two ROUTES, the ramp (p405MassExponentEngine) and this, agreeing to p405MassExponentOrderStructureConstrainedNewtonianMinusMeasured' },
          p405MassExponentOrderStructureConstrainedNewtonianResolution: { get: () => w2().verdicts.newtonian.r0_resolution.sigma_fit, render: (v) => Number(v).toFixed(3), note: 'σ_fit on the constrained Newtonian beat: the larger of its cubic-vs-quartic spread and the lines\' spreads propagated by the line-to-beat ratios (g₂ × 2.38 + g₅ × 1.38) — R0 (≤ 0.010) met' },
          p405MassExponentOrderStructureConstrainedNewtonianMinusMeasured: { get: () => w2().verdicts.newtonian.beat_vs_ramp.difference, render: signed3, note: 'the constrained order-structure prediction minus the ramp record, Newtonian — inside R1\'s σ_W5 + 2σ_fit (p405MassExponentOrderStructureConstrainedNewtonianTolerance); of the size of the estimator\'s own between-window wander (p405MassExponentOrderStructureWanderNewtonian)' },
          p405MassExponentOrderStructureConstrainedNewtonianTolerance: { get: () => w2().verdicts.newtonian.beat_vs_ramp.tolerance, render: (v) => Number(v).toFixed(3), note: 'R1\'s tolerance σ_W5 + 2σ_fit on the Newtonian beat' },
          p405MassExponentOrderStructureConstrainedNewtonianAgrees: { get: () => yesNo(w2().verdicts.newtonian.beat_vs_ramp.pass), render: (v) => String(v), note: 'is plan 47\'s R1 met (R0 on the constrained estimator AND the prediction within σ_W5 + 2σ_fit of the ramp record, fresh cells) — yes: the Newtonian exponent is two-route' },
          p405MassExponentOrderStructureConstrainedResolutionMetNewtonian: { get: () => yesNo(w2().verdicts.newtonian.r0_resolution.pass), render: (v) => String(v), note: 'is R0 met on the constrained Newtonian beat (fresh cells) — yes' },
          p405MassExponentOrderStructureConstrainedRealSystem: { get: () => w2().verdicts.full.beat_vs_ramp.predicted, render: (v) => Number(v).toFixed(3), note: 'the same for the REAL system (the 1PN term and the Earth–Moon quadrupole on), the intercept fixed at the ramp record\'s first-order added-rate shift (assignment A) — R0 FAILED (p405MassExponentOrderStructureConstrainedRealSystemResolution), so R2 is not decided and nothing on the surfaces rests on it; leg 3 stays the ramp\'s two-source measurement' },
          p405MassExponentOrderStructureConstrainedRealSystemResolution: { get: () => w2().verdicts.full.r0_resolution.sigma_fit, render: (v) => Number(v).toFixed(3), note: 'σ_fit on the constrained real-system beat — above R0\'s 0.010: the real g₂\'s constrained spread 0.007 × 2.33, the line\'s wander between windows (R7: gTwoMassExponentOrderStructureWanderRealSystem), which only a twin on the planet-mass axis would remove' },
          p405MassExponentOrderStructureConstrainedRealSystemMinusMeasured: { get: () => w2().verdicts.full.beat_vs_ramp.difference, render: signed3, note: 'the constrained prediction minus the ramp record, real system — inside the formula\'s σ_W5 + 2σ_fit only because σ_fit is the failed R0\'s: "inside the spread at a spread the rule rejected is not a pass" (doc 111 §1.57); not decided' },
          p405MassExponentOrderStructureConstrainedRealSystemTolerance: { get: () => w2().verdicts.full.beat_vs_ramp.tolerance, render: (v) => Number(v).toFixed(3), note: 'σ_W5 + 2σ_fit on the real-system beat — wide by the failed R0' },
          p405MassExponentOrderStructureConstrainedRealSystemAgrees: { get: () => yesNo(w2().verdicts.full.beat_vs_ramp.pass), render: (v) => String(v), note: 'is plan 47\'s R2 met — no: R0 failed for the real system, so R2 is not decided' },
          p405MassExponentOrderStructureConstrainedResolutionMetRealSystem: { get: () => yesNo(w2().verdicts.full.r0_resolution.pass), render: (v) => String(v), note: 'is R0 met on the constrained real-system beat — no' },
          p405MassExponentOrderStructureConstrainedNewtonianExploration: { get: () => r7('newtonian', 'beat').window1, render: (v) => Number(v).toFixed(3), note: 'the same constrained estimator on the window-1 cells (plan 46\'s post-hoc reading, the exploration set) — recorded beside the fresh-cell value; decides nothing' },
          p405MassExponentOrderStructureConstrainedRealSystemExploration: { get: () => r7('full', 'beat').window1, render: (v) => Number(v).toFixed(3), note: 'the same for the real system on the window-1 cells' },
          gTwoMassExponentOrderStructureConstrainedNewtonian: { get: () => w2().systems.newtonian.g2.constrained.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉ from g₂\'s order structure on fresh cells, the intercept fixed at zero, Newtonian (the ramp record: gTwoMassExponentEngineNewtonian)' },
          gTwoMassExponentOrderStructureConstrainedNewtonianResolution: { get: () => w2().systems.newtonian.g2.constrained.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread with the intercept fixed' },
          gFiveMassExponentOrderStructureConstrainedNewtonian: { get: () => w2().systems.newtonian.g5.constrained.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₅/d ln M☉ from g₅\'s order structure on fresh cells, the intercept fixed at zero, Newtonian (the ramp record: gFiveMassExponentEngineNewtonian) — the plan-46 gap of 0.003 was the free intercept\'s noise; the line is stable to 3e-5 between windows' },
          gFiveMassExponentOrderStructureConstrainedNewtonianResolution: { get: () => w2().systems.newtonian.g5.constrained.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread with the intercept fixed' },
          gSixMassExponentOrderStructureConstrainedNewtonian: { get: () => w2().systems.newtonian.g6.constrained.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₆/d ln M☉ from g₆\'s order structure on fresh cells, the intercept fixed at zero, Newtonian — the ramp record carries no g₆ exponent; the real system\'s g₆ has no recorded first-order shift to fix its intercept at, so it carries no constrained key' },
          gSixMassExponentOrderStructureConstrainedNewtonianResolution: { get: () => w2().systems.newtonian.g6.constrained.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread with the intercept fixed' },
          gTwoMassExponentOrderStructureConstrainedRealSystem: { get: () => w2().systems.full.g2.constrained.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₂/d ln M☉ from g₂\'s order structure on fresh cells, the intercept fixed at the first-order added-rate shift, real system (the ramp record: gTwoMassExponentRealSystem) — the line that carries the real system\'s wander' },
          gTwoMassExponentOrderStructureConstrainedRealSystemResolution: { get: () => w2().systems.full.g2.constrained.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread with the intercept fixed — the real system\'s R0 failure propagates from here' },
          gFiveMassExponentOrderStructureConstrainedRealSystem: { get: () => w2().systems.full.g5.constrained.cubic.predicted_exponent, render: (v) => Number(v).toFixed(4), note: 'd ln g₅/d ln M☉ from g₅\'s order structure on fresh cells, the intercept fixed at the first-order shift, real system (the ramp record: gFiveMassExponentRealSystem)' },
          gFiveMassExponentOrderStructureConstrainedRealSystemResolution: { get: () => w2().systems.full.g5.constrained.resolution, render: (v) => Number(v).toFixed(4), note: 'its cubic-vs-quartic spread with the intercept fixed' },
          gFiveSecondOrderMassShareConstrainedPct: { get: () => w2().systems.newtonian.g5.constrained.cubic.shares_at_eps1.second_order * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the second-order-in-planetary-mass (M⁰ under solar mass loss) share of g₅ at ε = 1, Newtonian, on the constrained cubic of the fresh cells — the pre-registered estimator\'s value, the one the paper quotes for g₅\'s share (W5 read the same line\'s mass-independent share at 11.7 % by the solar-mass axis)' },
          gSixSecondOrderMassShareConstrainedPct: { get: () => w2().systems.newtonian.g6.constrained.cubic.shares_at_eps1.second_order * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the same for g₆ on the constrained cubic — its line\'s spread is 0.3 points of share here (the free fit\'s was 2.8), still a single-window reading: the paper\'s typed "~10 %" stays typed (plan 47 R5)' },
          gTwoAddedRateInterceptWindowTwoArcsecPerYr: { get: () => w2().verdicts.r4_added_rates.g2_intercept_full_minus_newtonian_arcsec_per_yr, render: signed4, unit: '″/yr', note: 'the FREE fits\' ε → 0 intercept of the real system\'s g₂ minus the Newtonian one on window 2 (R4\'s quantity) — 0.12 on window 1, 0.42 here: the free intercept of the real system is not a measurement at this window length' },
          gTwoAddedRateInterceptWindowTwoRatioToFirstOrderShift: { get: () => w2().verdicts.r4_added_rates.ratio, render: (v) => Number(v).toFixed(3), note: 'that intercept over the first-order g₂ shift (gTwoShiftPredictedFirstOrderArcsecPerYr) on window 2' },
          gTwoAddedRateInterceptWindowTwoAgrees: { get: () => yesNo(w2().verdicts.r4_added_rates.pass), render: (v) => String(v), note: 'is R4 met on window 2 (within 20 %) — no' },
          p405MassExponentOrderStructureRealSystemEstimatorB: { get: () => miss().b_measured_intercept.predicted, render: (v) => Number(v).toFixed(3), note: 'plan 47 R6 (a record, no rule): the real system\'s beat exponent with the intercept fixed at the MEASURED free-fit intercept difference of window 2 (estimator B) — far outside, because that intercept is the free fit\'s wander, not the added rates' },
          p405MassExponentOrderStructureRealSystemEstimatorC: { get: () => miss().c_cross_terms_at_m4.predicted, render: (v) => Number(v).toFixed(3), note: 'R6 estimator C: every full − Newtonian order of the constrained fits weighted M⁴ (assignment B of the cross terms) — within R6\'s tolerance of the ramp (p405MassExponentOrderStructureRealSystemMissTolerance), as is A (p405MassExponentOrderStructureConstrainedRealSystem); the tolerance is the failed R0\'s, so the reading is recorded, not decided' },
          p405MassExponentOrderStructureRealSystemMissTolerance: { get: () => miss().tolerance, render: (v) => Number(v).toFixed(3), note: 'R6\'s σ_W5 + 2σ_fit on the real-system beat (σ_fit the failed R0\'s)' },
          p405MassExponentOrderStructureWanderNewtonian: { get: () => r7('newtonian', 'beat').difference, render: signed3, note: 'R7: the constrained Newtonian beat exponent\'s change from window 1 to window 2 of the same trajectories — the estimator\'s between-window wander, the instrument\'s floor measured on itself (a record, never a rule)' },
          p405MassExponentOrderStructureWanderRealSystem: { get: () => r7('full', 'beat').difference, render: signed3, note: 'the same for the real system — four times the Newtonian, the floor R0 read' },
          gTwoMassExponentOrderStructureWanderNewtonian: { get: () => r7('newtonian', 'g2').difference, render: signed4, note: 'R7 on the g₂ line, Newtonian' },
          gTwoMassExponentOrderStructureWanderRealSystem: { get: () => r7('full', 'g2').difference, render: signed4, note: 'R7 on the g₂ line, real system — the line that wanders (plan 42\'s 0.018 ″/yr between 4-Myr windows read as exponent)' },
          gFiveMassExponentOrderStructureWanderMax: { get: () => Math.max(Math.abs(r7('newtonian', 'g5').difference), Math.abs(r7('full', 'g5').difference)), render: (v) => (Number(v) < 5e-5 ? '< 0.0001' : Number(v).toFixed(4)), note: 'R7 on the g₅ line, the larger of the two systems — g₅ does not wander between windows at this resolution' },
        };
      })(),
      babylon135BestGapKm:   { get: () => b135.bestGapKm, render: (v) => String(v), unit: 'km' },
      babylon135BestDeltaUT: { get: () => b135.bestDeltaUT, render: (v) => String(v) },
      babylon135FrameworkUT: { get: () => b135.frameworkUT, render: (v) => String(v) },
      babylon135DocumentedUT: { get: () => b135.documentedUT, render: (v) => String(v) },
      // The ancient first-hand rows of the 26-event audit, per preset — recorded by the generator since the paper
      // had typed them from the console (the four read 9 / 104 / 174 / 211 km for a state the audit no longer
      // reproduces). Each carries the ±4h scan's closest approach of the umbra to the site at the CONVENTIONAL
      // documented date (bestGapKm, the verdict's own quantity, the babylon135 keys' twin), the distance at the
      // documented instant itself (gapAtDateKm) and the scan's ΔUT.
      ...(() => {
        const row = (label) => { const p = (a26.presets || []).find((x) => x.label === label); if (!p) throw new Error(`eclipse-audit-summary.json audit26.presets has no row '${label}' — regenerate: node tools/verify/eclipse-audit.js --write`); return p; };
        const keysFor = (name, label) => ({
          [`solarAudit${name}BestGapKm`]: { get: () => row(label).bestGapKm, render: (v) => String(v), unit: 'km', note: `the ±4h scan's closest approach of the umbra to the site, ${label} at the conventional documented date — recorded by the audit` },
          [`solarAudit${name}AtDateKm`]: { get: () => row(label).gapAtDateKm, render: (v) => String(v), unit: 'km', note: `the umbra's distance from the site at the documented instant itself, ${label}` },
          [`solarAudit${name}BestDeltaUT`]: { get: () => row(label).bestDeltaUT, render: (v) => String(v), note: `the scan's ΔUT of the closest approach, ${label}` },
        });
        return {
          ...keysFor('LuState708', '-708 Jul 17 Total'),
          ...keysFor('Nabonidus556', '-556 May 19 Total'),
          ...keysFor('Nineveh762', '-762 Jun 15 Total'),
          ...keysFor('Thales584', '-584 May 28 Total'),
        };
      })(),
      // The record's bound on the net non-lunar tidal braking (doc 99 §"The J₂ → α conversion factor"; ONE home
      // tools/lib/solar-tide-paleo.js, the explore script's reader too): the day-length and day-count anchors of
      // data/paleo-validation-anchors.json re-read with a solar tide OF DATE in the deep LOD (the solar/lunar torque
      // ratio r₀·(a/a₀)⁶, the past day shorter), through the gate's own expectation types. The deep LOD is the lunar
      // angular-momentum transfer alone — a solar tide brakes the Earth without moving the Moon — and the record is
      // what bounds the net non-lunar share. Computed LIVE on the seated model (the paleo-anchors gate's recipes).
      ...(() => {
        /** @type {ReturnType<typeof createSolarTidePaleoReader> | undefined} */ let r;
        const reader = () => { if (!r) r = createSolarTidePaleoReader(physModel(), rd('data/paleo-validation-anchors.json')); return r; };
        const pct = (v) => Number(v).toFixed(1);
        return {
          paleoDayAnchorsCount: { get: () => reader().anchorCount, render: (v) => String(v), note: 'the day-length (lodHr) and day-count (daysPerYear) anchors of data/paleo-validation-anchors.json — the rows the solar-tide reading re-reads' },
          solarTideShareJ2000PairPct: { get: () => SOLAR_TIDE_SHARES.j2000Pair * 100, render: pct, unit: '%', note: 'the J2000 LOD budget\'s physical pair: the degree-2 identity\'s 1.5 plus a net solar tide of this share of the lunar transfer (doc 99 §"dLOD/dt decomposition at J2000")' },
          solarTideShareDissipationPct: { get: () => SOLAR_TIDE_SHARES.dissipationBudget * 100, render: (v) => Number(v).toFixed(1), unit: '%', note: 'the solar constituents\' share of today\'s braking torque — the chain\'s derived share: the cited constituent decelerations (Daher et al. 2021 Table 6 with the K partition) against the lunar torque (plan 69 F2)' },
          solarTideShareEqualLagsPct: { get: () => SOLAR_TIDE_SHARES.equalLags * 100, render: pct, unit: '%', note: 'the equal-lag solar/lunar tidal torque ratio (M_S/M_M)²·(a_M/a_S)⁶ on the DE440-class masses' },
          solarTideShareLa2004Pct: { get: () => SOLAR_TIDE_SHARES.la2004Measured * 100, render: (v) => String(Math.round(v)), unit: '%', note: 'La2004\'s spin history as measured over the last 10 Myr — its precession-rate excess over the composed law regressed on the law\'s spin share (tools/explore/la2004-precession-attribution.mjs; doc 112 §8)' },
          solarTideAnchorsOutsideShipped: { get: () => reader().readAt(0).filter((x) => !x.shipped.ok).length, render: (v) => String(v), note: 'the anchors outside their expectation on the shipped lunar-only chain (the paleo-anchors gate holds this at 0)' },
          solarTideAnchorsOutsideAtJ2000Pair: { get: () => reader().outsideAt(SOLAR_TIDE_SHARES.j2000Pair), render: (v) => String(v), note: 'the anchors a solar tide of date at the J2000 pair\'s share would put outside their expectations' },
          solarTideAnchorsOutsideAtDissipation: { get: () => reader().outsideAt(SOLAR_TIDE_SHARES.dissipationBudget), render: (v) => String(v), note: 'the anchors outside at the chain\'s solar share (the cited constituents\' against the lunar torque)' },
          solarTideAnchorsOutsideAtEqualLags: { get: () => reader().outsideAt(SOLAR_TIDE_SHARES.equalLags), render: (v) => String(v), note: 'the anchors outside at the equal-lag share' },
          solarTideAnchorsOutsideAtLa2004: { get: () => reader().outsideAt(SOLAR_TIDE_SHARES.la2004Measured), render: (v) => String(v), note: 'the anchors outside at the share La2004\'s spin history carries' },
          netNonLunarBrakingBoundPct: { get: () => reader().boundShare() * 100, render: pct, unit: '%', note: 'the largest solar-tide share (0.1 % steps) at which no anchor leaves its expectation — the record\'s bound on the net non-lunar tidal braking over the Phanerozoic, as a share of the lunar transfer; the Wells 405 Ma count (±0.5 %) is the binding row' },
        };
      })(),
      // ── the paper's typed model numbers, as keys (the paper review's pass 2) ──────────────────────────────
      // Every number here had been typed into the paper from a console or an earlier state; each now reads the
      // artifact or the model that produces it. The statistics of retired explore runs (the null tests, the
      // bispectrum, the Tycho comparison) stay typed in the paper, named as the recorded run's.
      ...(() => {
        const PRb = () => { const b = Object.values(physModel()).find((o) => o && typeof o === 'object' && typeof o.torqueTermAtYear === 'function'); if (!b) throw new Error('the precession block was not found on the model surface'); return b; };
        /** Wu et al. 2024 (sciadv.ado2412) day counts per year, their TimeOptB inversion at the century marks — citation values */
        const WU_DAYS = { 100: 370.65, 200: 369.87, 300: 385.31, 400: 403.03, 500: 413.48, 650: 418.62 };
        const wuDelta = (t) => (dtl().meanYearInDaysAtAge(t) / WU_DAYS[t] - 1) * 100;
        const wuDeltas = () => Object.keys(WU_DAYS).map((t) => wuDelta(Number(t)));
        const signedPct = (v) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
        const signed2 = (v) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
        const lineKyr = (label) => { const l = rd('data/l1-line-audit-results.json').metadata.lines.find((x) => x.label.replace(/\s+/g, '') === label); if (!l) throw new Error(`data/l1-line-audit-results.json has no line '${label}'`); return l.period_kyr; };
        // The Core-mantle swing's SHIPPED set — the joint fit's block, asserted ≡ the embed's DT_RESONATOR — never the
        // stage-1 record's selected VARIANT: that variant (kicks −800 / 1600, RMS 53 s, peak 648 s) is the superseded first
        // stage of the two-stage fit and printed "excited around 800 BC" on every surface until 2026-12-07 (doc 111 §1.54).
        const res = () => {
          const shipped = rd('data/core-mantle-resonator-stage1.json').proposed_shipped_coefficients.resonator;
          const emb = FITTED_EMBED.DT_RESONATOR;
          if (JSON.stringify(shipped.kick_epochs_year) !== JSON.stringify(emb.kick_epochs_year)
            || JSON.stringify(shipped.kick_coefficients_s) !== JSON.stringify(emb.kick_coefficients_s)
            || shipped.T0_yr !== emb.T0_yr || shipped.Q !== emb.Q) {
            throw new Error('core-mantle-resonator-stage1.json proposed_shipped_coefficients.resonator ≠ the embed DT_RESONATOR — run npm run constants:generate');
          }
          return shipped;
        };
        // The shipped episode through the package's own evaluator (deltat/cycles.cjs, the function the chain runs): the raw
        // displacement's extreme over −2000..2100 (the taper is 1 there) — what the plotted swing shows, never a typed peak.
        const swingPeak = (() => {
          let memo;
          return () => memo || (memo = (() => {
            const R = res();
            const zero = { periodYears: 1000, cosCoeffSeconds: 0, sinCoeffSeconds: 0 };
            const cyc = createDeltaTCycles({
              taperFullHalfwidthYears: C.DT_STACK_TAPER_FULL_HALFWIDTH_YR,
              taperTotalHalfwidthYears: C.DT_STACK_TAPER_TOTAL_HALFWIDTH_YR,
              tropicalYearSecondsJ2000: C.meanSolarYearDays * C.meanLengthOfDay,   // the chain's own (deep-time-chain.js); the δLOD denominator — the ΔT scan below never divides by it
              cycles: { bond: zero, hallstatt: zero, jose5: zero, jose4: zero },
              resonator: {
                t0Years: R.T0_yr, q: R.Q,
                kicks: R.kick_epochs_year.map((t, i) => ({ tYear: t, cosSeconds: R.kick_coefficients_s[i].cos, sinSeconds: R.kick_coefficients_s[i].sin })),
                tones: R.drive_tones.map((t) => ({ periodYears: t.period_yr, phiLockedRad: t.phi_locked_rad, ampSeconds: t.amp_s })),
              },
            });
            // The record's raw_at_j2000_s is VERIFIED against the evaluator before it anchors the peak: before the
            // first kick the raw displacement is 0 by construction, so the anchored value there is −raw(2000)
            // exactly (the taper is 1). The record's deep_time_checks_s are NOT asserted — they describe the
            // stage-1 variant and throw until the joint writer recomputes them (the TODO's rider).
            const rawAtJ2000 = -cyc.swingDeltaTSecondsAt(R.kick_epochs_year[0] - 400);
            if (Math.abs(rawAtJ2000 - R.raw_at_j2000_s) > 1e-9) {
              throw new Error(`core-mantle-resonator-stage1.json raw_at_j2000_s ${R.raw_at_j2000_s} ≠ the shipped evaluator's ${rawAtJ2000} — the record is stale`);
            }
            let peak = { seconds: 0, year: null };
            for (let y = -2000; y <= 2100; y++) {
              const raw = cyc.swingDeltaTSecondsAt(y) + rawAtJ2000;
              if (Math.abs(raw) > Math.abs(peak.seconds)) peak = { seconds: raw, year: y };
            }
            return peak;
          })());
        })();
        const fit = () => rd('data/deltaT-4flag-fit.json');
        const stagesRms = () => { const m = fit().fit_metrics; return { bond: m.stage_a_bond_solo.rms_post, bh: m.stage_b_bond_hallstatt_joint.rms_post, bhj5: m.stage_c_bond_hallstatt_jose5.rms_post, all: m.stage_d_bond_hallstatt_jose5_jose4.rms_post }; };
        /** the semi-major axis by Kepler's law on the planet's SIDEREAL period — the chain's era-window mean motion
         *  (ONE home scaffoldOrbitInputs; the astro-reference input period is the NASA fact sheet's TROPICAL period,
         *  0.6 % short for Neptune), the IAU AU, the planet's mass neglected */
        const planetAKm = (p) => Math.pow(scaffoldOrbitInputs(p, rd('data/nbody-secular-frequencies.json'), astro.planetOrbitalElements[p].orbitalPeriodInputDays).periodDays / C.meanSiderealYearDays, 2 / 3) * C.currentAUDistance;
        const shrinkDevonian = () => dtl().EPOCH_PARAMS.solarMassLossFracPerYear * 380e6;
        /** the minimum of one decomposition field over an age window, 100-yr steps: {v, tMa} */
        const scanMin = (fromMa, toMa, pick) => { let best = null; for (let t = fromMa; t <= toMa + 1e-12; t += 1e-4) { const v = pick(dtl().dLodDtDecompositionAtAge(t)); if (best === null || v < best.v) best = { v, tMa: t }; } return best; };
        const yearLabel = (y) => { const a = Math.abs(Math.round(y)); const s = a >= 10000 ? thousands(a) : String(a); return y < 0 ? `${s} BC` : `${s} AD`; };
        const eraLabel = (tMa) => yearLabel(2000 - tMa * 1e6);
        const ice = () => phys.DEFAULT_CONSTANTS.deepTime.iceInventory;
        const wuKeys = {};
        for (const t of Object.keys(WU_DAYS)) {
          // the registry's digit form (daysPerYearAt200Ma); the TeX generator spells the digits
          wuKeys[`daysPerYearWuDeltaAt${t}MaPct`] = { get: () => wuDelta(Number(t)), render: signedPct, unit: '%', note: `the model's day count at ${t} Ma against Wu et al. 2024's ${WU_DAYS[t]} d/yr (their TimeOptB inversion, cited)` };
          wuKeys[`daysPerYearWuCitedBandAt${t}MaPct`] = { get: () => citedBandPct('lod', Number(t)), render: (v) => Number(v).toFixed(1), unit: '%', note: `the model band at ${t} Ma: the cited history's own half-interval in day length there (the day count scales inversely with the day)` };
        }
        // The 28 L1 lines from THE ONE HOME (data/l1-physical-lines.json: family, label, period, relative
        // mode amplitude) with each line's fitted post-MPT amplitude (public/input/climate-formula-
        // coefficients.json: √(a² + b²) on the normalised proxy times the regime's y_std, in ‰ of δ¹⁸O) —
        // the paper's line table (plan 36 phase 4). Index-aligned with the coefficients' L1 array, guarded.
        const lOneLineKeys = (() => {
          /** @type {Record<string, any>} */ const o = {};
          const lines = () => rd('data/l1-physical-lines.json').lines;
          const postMpt = () => rd('public/input/climate-formula-coefficients.json').regimes['lr04-post-mpt'];
          const n = lines().length;
          for (let i = 0; i < n; i++) {
            const idx = String(i + 1).padStart(2, '0');
            // the label in the prose's form (modeLabel: ζ as the Greek letter, the index a subscript, the Unicode minus) — the former
            // ASCII spelling ("p+zeta4", a baseline digit) left the climate-formula page disagreeing with the supporting-evidence page
            // on the same mode (the hu review of 2027-01-02); the paper's macro generator sets such a label as math
            o[`lOneLine${idx}Label`] = { get: () => modeLabel(lines()[i].label), render: (v) => String(v), note: `L1 line ${i + 1}: its beat label (${lines()[i].family})` };
            o[`lOneLine${idx}PeriodKyr`] = { get: () => lines()[i].periodKyr, render: (v) => Number(v).toFixed(2), unit: 'kyr', note: `L1 line ${i + 1} (${lines()[i].label}): the period on the engine's own modes and clock` };
            o[`lOneLine${idx}RelAmp`] = { get: () => lines()[i].relAmp ?? '—', render: (v) => (typeof v === 'string' ? v : Number(v).toFixed(3)), note: `L1 line ${i + 1} (${lines()[i].label}): relative mode amplitude within its family (the selection admits ≥ 0.1); the 405-kyr family carries none` };
            o[`lOneLine${idx}PostMptAmplitudePermil`] = {
              get: () => { const r = postMpt(), e = r.L1[i]; if (Math.abs(e.period_kyr - lines()[i].periodKyr) > 1e-9) throw new Error(`climate-formula-coefficients L1[${i}] is not line ${i + 1} of l1-physical-lines`); return Math.hypot(e.a, e.b) * r.denormalization.y_std; },
              render: (v) => Number(v).toFixed(3), unit: '‰',
              note: `L1 line ${i + 1} (${lines()[i].label}): the fitted post-MPT LR04 amplitude, √(a² + b²) × the regime's y_std`,
            };
          }
          o.canonPostMptNSamples = { get: () => postMpt().n_samples, render: (v) => thousands(v), note: 'the post-MPT LR04 regime fit: samples on the 1-kyr grid (0–1 Ma)' };
          o.l1CoefficientsPerRegime = { get: () => 2 * n, render: (v) => String(v), note: 'the free numbers of one regime\'s L1 fit: a cos and a sin coefficient per line' };
          // The selection rule's edge and the closure test's power (plan 39 §2.3 blind spots 7 and 8).
          const withAmp = () => lines().filter((l) => l.relAmp != null);
          o.l1LinesWithinTenPctOfThresholdCount = { get: () => withAmp().filter((l) => l.relAmp >= 0.1 && l.relAmp < 0.11).length, render: (v) => String(v), note: 'the L1 lines whose relative mode amplitude lies within 10 % above the 0.1 selection threshold (0.100–0.110): the lines a slightly stricter threshold would drop' };
          o.l1MinRelAmp = { get: () => Math.min(...withAmp().map((l) => l.relAmp)), render: (v) => Number(v).toFixed(3), note: 'the smallest relative mode amplitude among the selected L1 lines (the threshold is 0.1)' };
          // The share of the 10–500-kyr period axis (log-spaced) that lies within one Rayleigh element
          // (Δf = 1/T, T the record length) of at least one of the 28 lines: the closure test
          // ("no significant peak where the model has no line") can only fail outside that share.
          const rayleighCoveragePct = (/** @type {string} */ regime) => {
            const w = rd('public/input/climate-formula-coefficients.json').regimes[regime].window_kyr;
            const df = 1 / (w[1] - w[0]);
            const f = lines().map((l) => 1 / l.periodKyr);
            const N = 20000; let hit = 0;
            for (let i = 0; i < N; i++) { const fp = 1 / (10 * 50 ** ((i + 0.5) / N)); if (f.some((q) => Math.abs(fp - q) <= df)) hit++; }
            return (100 * hit) / N;
          };
          o.l1ClosureRayleighCoverageFullRecordPct = { get: () => rayleighCoveragePct('lr04-full'), render: (v) => Number(v).toFixed(0), unit: '%', note: 'the share of the 10–500-kyr period axis (log-spaced) within one Rayleigh element of an L1 line at the full LR04 record length (5.32 Myr): the closure test has power only on the rest' };
          o.l1ClosureRayleighCoveragePostMptPct = { get: () => rayleighCoveragePct('lr04-post-mpt'), render: (v) => Number(v).toFixed(0), unit: '%', note: 'the same share at the post-MPT window length (1 Myr), where the lines blur into each other' };
          return o;
        })();
        return {
          ...wuKeys,
          ...lOneLineKeys,
          daysPerYearWuDeltaMinPct: { get: () => Math.min(...wuDeltas()), render: signedPct, unit: '%', note: 'the smallest (most negative) deviation of the model\'s day count from Wu et al. 2024\'s six century-mark counts' },
          daysPerYearWuDeltaMaxPct: { get: () => Math.max(...wuDeltas()), render: signedPct, unit: '%', note: 'the largest deviation from Wu et al. 2024\'s six counts' },
          daysPerYearWuDeltaMeanAbsPct: { get: () => wuDeltas().reduce((s, v) => s + Math.abs(v), 0) / wuDeltas().length, render: (v) => Number(v).toFixed(1), unit: '%', note: 'the mean absolute deviation over the six Wu et al. 2024 counts' },
          lOneLineGFourGFiveKyr: { get: () => lineKyr('eccentricityg4−g5'), render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the L1 eccentricity line g₄ − g₅ (the recorded line audit, data/l1-line-audit-results.json)' },
          lOneLineGThreeGFiveKyr: { get: () => lineKyr('eccentricityg3−g5'), render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the L1 eccentricity line g₃ − g₅' },
          lOneLineGThreeGOneKyr: { get: () => lineKyr('eccentricityg3−g1'), render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the L1 eccentricity line g₃ − g₁' },
          resonatorTZeroYr: { get: () => res().T0_yr, render: (v) => thousands(v), unit: 'yr', note: 'the Core-mantle swing\'s eigenperiod T₀ (the shipped DT_RESONATOR, pinned from the stage-1 convention)' },
          resonatorQ: { get: () => res().Q, render: (v) => Number(v).toFixed(1), note: 'the Core-mantle swing\'s quality factor (the shipped DT_RESONATOR)' },
          resonatorPeakAmplitudeSeconds: { get: () => Math.abs(swingPeak().seconds), render: (v) => thousands(v), unit: 's', note: 'the shipped episode\'s largest raw displacement over −2000..2100, read through the package\'s own evaluator (deltat/cycles.cjs) — never the stage-1 variant\'s peak_amp_s, a superseded first stage' },
          resonatorPeakYearLabel: { get: () => yearLabel(swingPeak().year), render: (v) => String(v), note: 'the year of the shipped episode\'s largest displacement' },
          resonatorExcitationLabel: { get: () => yearLabel(res().kick_epochs_year[0]), render: (v) => String(v), note: 'the first kick\'s epoch (the shipped DT_RESONATOR.kick_epochs_year) — a CONVENTION, not data-dated: the record opens at −720 with the swing already at full strength (doc 104)' },
          resonatorTerminationLabel: { get: () => yearLabel(res().kick_epochs_year[res().kick_epochs_year.length - 1]), render: (v) => String(v), note: 'the second kick\'s epoch (the shipped DT_RESONATOR.kick_epochs_year); the kick fits to resonatorKickTwoSeconds against the first\'s resonatorKickOneSeconds and moves ΔT by under half a second — the decline after it is the eigenmode\'s damping, not a termination (doc 104)' },
          dtStackBondHallstattToneYr: { get: () => { const b = fit().shipped_coefficients.bond.period_yr, h = fit().shipped_coefficients.hallstatt.period_yr; return 1 / (1 / b - 1 / h); }, render: (v) => thousands(v), unit: 'yr', note: 'the Bond–Hallstatt difference tone 1/(1/T_B − 1/T_H) — the structure through which the core-mantle episode was first found, NOT a shipped component: the shipped fit runs without the tone column and fitted jointly it buys nothing (doc 104; the ladder\'s full_window_swings rows)' },
          dtStackLadderRmsBondOnlySeconds: { get: () => stagesRms().bond, render: (v) => Number(v).toFixed(1), unit: 's', note: 'the joint ΔT fit\'s ladder: post-fit RMS with Bond alone (fit_metrics.stage_a)' },
          dtStackLadderRmsBondHallstattSeconds: { get: () => stagesRms().bh, render: (v) => Number(v).toFixed(1), unit: 's', note: 'with Bond and Hallstatt (stage_b)' },
          dtStackLadderRmsThreeSeconds: { get: () => stagesRms().bhj5, render: (v) => Number(v).toFixed(1), unit: 's', note: 'with Bond, Hallstatt and Jose5 (stage_c)' },
          dtStackLadderRmsAllFourSeconds: { get: () => stagesRms().all, render: (v) => Number(v).toFixed(1), unit: 's', note: 'with all four harmonics (stage_d)' },
          // The withheld-era ladder (plan 38 §7.1): data/dt-stack-withheld-era.json, written by
          // tools/verify/dt-stack-withheld-era.js from the joint fitter's own cross-validation hook —
          // trained on the post-CE residual alone (0..2017), scored on −720..−10 (72 samples), with the
          // shipped swing kicks unless a key says otherwise. A website sentence once typed this test's
          // numbers with no artifact behind them; these keys are the record.
          ...(() => {
            const wh = () => rd('data/dt-stack-withheld-era.json');
            const S = () => wh().summary.shipped_kicks;
            const row = (swing, flagSet) => wh().ladder.find((r) => r.swing === swing && r.flag_set === flagSet);
            const fw = (flagSet) => wh().full_window_in_sample.rows.find((r) => r.flag_set === flagSet);
            // Plan 54 §2.2: the swing ablation on the full window (the four-harmonic set with each swing component set).
            const fws = (swing) => wh().full_window_swings.rows.find((r) => r.swing === swing);
            const SWING_LABEL = { no_swing: 'no swing columns (the four harmonics alone)', kicks_only: 'the two impulse kicks only (the shipped set)',
              tone_only: 'the drive tone only', all_three: 'the two kicks and the drive tone' };
            const LABEL = { without_bond: 'without Bond', without_hallstatt: 'without Hallstatt', without_jose5: 'without Jose5', without_jose4: 'without Jose4',
              bond_only: 'Bond alone', bond_hallstatt: 'Bond and Hallstatt', bond_hallstatt_jose5: 'Bond, Hallstatt and Jose5' };
            const reduced = () => wh().ladder.filter((r) => r.swing === 'shipped_kicks' && r.kind !== 'full');
            const bestReduced = () => reduced().reduce((a, r) => (!a || r.held_out.rms_fitted_stack_s < a.held_out.rms_fitted_stack_s ? r : a), null);
            // The ladder names one configuration twice, on purpose: the leave-one-out family's
            // `without_jose4` and the nested family's `bond_hallstatt_jose5` are the same three
            // flags (bond+hallstatt+jose5) under two names, each meaningful in its own family.
            // Eight ROWS, seven distinct flag sets, six of them reduced. The rows are the right
            // record, but a COUNT of "sets" has to dedupe on the flags or it double-counts that
            // configuration: the summary array listed both names, so the paper read "2 of the
            // seven reduced sets predict the era better" where ONE distinct reduced set does.
            // A min/max over the rows is unaffected — the duplicate carries the same RMS.
            const flagSig = (r) => [...r.flags].sort().join('+');
            const distinctSets = (rs) => [...new Map(rs.map((r) => [flagSig(r), r])).values()];
            const betterThanFull = (rs, fullRms) => distinctSets(rs.filter((r) => r.held_out.rms_fitted_stack_s < fullRms));
            const s1 = (v) => Number(v).toFixed(1);
            const yr = (v) => String(v).replace('-', '−');
            const loo = ['Bond', 'Hallstatt', 'Jose5', 'Jose4'];
            const o = {
              dtStackWithheldEraTrainStartYear: { get: () => wh().training_window.year_start, render: yr, note: 'the withheld-era test\'s training window starts here (the post-CE record)' },
              dtStackWithheldEraTrainEndYear: { get: () => wh().training_window.year_end, render: yr, note: 'the training window\'s last year' },
              dtStackWithheldEraTestStartYear: { get: () => wh().held_out_window.year_start, render: yr, note: 'the withheld era\'s first year (the fitter\'s grid, step 10)' },
              dtStackWithheldEraTestEndYear: { get: () => wh().held_out_window.year_end, render: yr, note: 'the withheld era\'s last sample' },
              dtStackWithheldEraTestN: { get: () => wh().held_out_window.n, render: (v) => String(v), note: 'the withheld samples the fit never saw' },
              dtStackWithheldEraRmsFullSetSeconds: { get: () => S().full_set_rms_s, render: s1, unit: 's', note: 'held-out RMS of the full four-harmonic set with the shipped swing kicks, trained on the post-CE record alone' },
              dtStackWithheldEraRmsInterceptOnlySeconds: { get: () => S().intercept_only_rms_s, render: s1, unit: 's', note: 'held-out RMS of the trend anchor alone (the fitter\'s "baseline that matters")' },
              dtStackWithheldEraRmsNoCorrectionSeconds: { get: () => S().no_correction_rms_s, render: s1, unit: 's', note: 'held-out RMS with no correction at all (the pure-tidal + GIA residual)' },
              dtStackWithheldEraRmsReducedMinSeconds: { get: () => S().reduced_sets_rms_min_s, render: s1, unit: 's', note: 'the best held-out RMS among the seven recorded reduced rows, six distinct sets (four leave-one-out triples, the nested cascade); a min/max over the rows is unaffected by the duplicate name' },
              dtStackWithheldEraRmsReducedMaxSeconds: { get: () => S().reduced_sets_rms_max_s, render: s1, unit: 's', note: 'the worst held-out RMS among the seven recorded reduced rows, six distinct sets' },
              dtStackWithheldEraBestReducedSetLabel: { get: () => LABEL[bestReduced().flag_set], render: (v) => String(v), note: 'the reduced set with the best held-out RMS' },
              dtStackWithheldEraWorstReducedSetLabel: { get: () => LABEL[reduced().reduce((a, r) => (!a || r.held_out.rms_fitted_stack_s > a.held_out.rms_fitted_stack_s ? r : a), null).flag_set], render: (v) => String(v), note: 'the reduced set with the worst held-out RMS — the set a surface names beside dtStackWithheldEraRmsReducedMaxSeconds (a typed name beside a keyed number drifted apart: the prose read "without Bond" while the record\'s worst was "without Jose5")' },
              dtStackWithheldEraReducedSetsBetterThanFull: { get: () => betterThanFull(reduced(), S().full_set_rms_s).length, render: (v) => String(v), note: 'how many DISTINCT reduced sets predict the withheld era better than the full set — the record\'s own array lists ROWS, and two of its names (without_jose4, bond_hallstatt_jose5) are one configuration, so this dedupes on the flags' },
              dtStackWithheldEraReducedSetsCount: { get: () => distinctSets(reduced()).length, render: (v) => String(v), note: 'how many DISTINCT reduced sets the ladder carries — six, from seven recorded reduced rows (without_jose4 ≡ bond_hallstatt_jose5); the denominator a surface should name instead of typing "seven"' },
              dtStackWithheldEraRmsFullSetNoSwingSeconds: { get: () => wh().summary.no_swing.full_set_rms_s, render: s1, unit: 's', note: 'the full four-harmonic set with NO swing columns (the harmonics alone), held-out RMS' },
              dtStackWithheldEraRmsBondHallstattSeconds: { get: () => row('shipped_kicks', 'bond_hallstatt').held_out.rms_fitted_stack_s, render: s1, unit: 's', note: 'held-out RMS of Bond and Hallstatt alone (with the swing kicks)' },
              dtStackWithheldEraFullSetBeatsBaselines: { get: () => (S().full_set_beats_intercept_only && S().full_set_beats_no_correction ? 'yes' : 'no'), render: (v) => String(v), note: 'does the full set beat BOTH baselines out of sample' },
              dtStackFullWindowEspenakRmsAllFourSeconds: { get: () => fw('all_four').train.espenak_rms_s, render: s1, unit: 's', note: 'the same ladder on the fitter\'s full window: the Espenak 1650–2017 RMS of the full set (≡ the shipped optimum)' },
              dtStackFullWindowEspenakRmsWithoutMinSeconds: { get: () => Math.min(...loo.map((n) => fw(`without_${n.toLowerCase()}`).train.espenak_rms_s)), render: s1, unit: 's', note: 'the smallest Espenak RMS among the four leave-one-out triples on the full window' },
              // Plan 53 phase 2: the in-sample closure of EVERY configuration the ladder fits on the full window
              // (docs 104, 105, 112 had typed these rows from an earlier model state), and the shipped swing kicks
              // as the same record carries them (two decimals; the full-precision pair is FITTED_COEFFICIENTS.DT_RESONATOR).
              ...Object.fromEntries(Object.entries({ AllFour: 'all_four', BondOnly: 'bond_only', BondHallstatt: 'bond_hallstatt', BondHallstattJose5: 'bond_hallstatt_jose5',
                WithoutBond: 'without_bond', WithoutHallstatt: 'without_hallstatt', WithoutJose5: 'without_jose5', WithoutJose4: 'without_jose4' }).flatMap(([K, fs]) => [
                [`dtStackFullWindowEspenakRms${K}Seconds`, { get: () => fw(fs).train.espenak_rms_s, render: (v) => Number(v).toFixed(2), unit: 's', note: `Espenak RMS of the ${fs === 'all_four' ? 'shipped four-harmonic set' : `${LABEL[fs] ?? fs} configuration`} fitted on the fitter's own full window (−720..2017), in-sample — data/dt-stack-withheld-era.json full_window_in_sample` }],
                [`dtStackFullWindowRms${K}Seconds`, { get: () => fw(fs).train.full_window_rms_s, render: (v) => Number(v).toFixed(2), unit: 's', note: `full-window RMS (every anchor and the Espenak era) of the ${fs === 'all_four' ? 'shipped four-harmonic set' : `${LABEL[fs] ?? fs} configuration`} fitted on the fitter's own full window, in-sample` }],
              ]).filter(([k]) => k !== 'dtStackFullWindowEspenakRmsAllFourSeconds')),
              // Plan 54 §2.2: the swing ablation doc 104 quotes — the four-harmonic set on the full window with each swing
              // component set, RECORDED by the ladder (the typed pair had no artifact; the shipped fit runs without the tone
              // column, so the tone ships at 0 — all_three records what that column buys when fitted jointly).
              ...Object.fromEntries(Object.entries({ NoSwing: 'no_swing', KicksOnly: 'kicks_only', ToneOnly: 'tone_only', AllThree: 'all_three' }).flatMap(([K, sw]) => [
                [`dtStackFullWindowEspenakRms${K}Seconds`, { get: () => fws(sw).train.espenak_rms_s, render: (v) => Number(v).toFixed(2), unit: 's', note: `Espenak 1650–2017 RMS of the four-harmonic set with ${SWING_LABEL[sw]} on the fitter's full window (in-sample closure, the withheld-era ladder's record)` }],
                [`dtStackFullWindowRms${K}Seconds`, { get: () => fws(sw).train.full_window_rms_s, render: (v) => Number(v).toFixed(2), unit: 's', note: `full-window RMS (−720..2017) of the four-harmonic set with ${SWING_LABEL[sw]} (in-sample closure, the withheld-era ladder's record)` }],
              ])),
              resonatorKickOneSeconds: { get: () => fw('all_four').amplitudes_s.res_kick1, render: (v) => Number(v).toFixed(2), unit: 's', note: 'the Core-mantle swing\'s first kick amplitude (the −1600 kick, sin coefficient) as the withheld-era record carries the shipped set; the full-precision value is FITTED_COEFFICIENTS.DT_RESONATOR.kick_coefficients_s[0].sin' },
              resonatorKickTwoSeconds: { get: () => fw('all_four').amplitudes_s.res_kick2, render: (v) => Number(v).toFixed(2), unit: 's', note: 'the Core-mantle swing\'s second kick amplitude (the +1600 kick, sin coefficient) as the withheld-era record carries the shipped set' },
              dtStackFullWindowEspenakRmsWithoutMaxSeconds: { get: () => Math.max(...loo.map((n) => fw(`without_${n.toLowerCase()}`).train.espenak_rms_s)), render: s1, unit: 's', note: 'the largest Espenak RMS among the four leave-one-out triples on the full window' },
            };
            for (const n of loo) {
              o[`dtStackWithheldEraRmsWithout${n}Seconds`] = { get: () => row('shipped_kicks', `without_${n.toLowerCase()}`).held_out.rms_fitted_stack_s, render: s1, unit: 's', note: `held-out RMS of the three-harmonic set without ${n} (with the swing kicks)` };
              o[`dtStackFullWindowEspenakRmsWithout${n}Seconds`] = { get: () => fw(`without_${n.toLowerCase()}`).train.espenak_rms_s, render: s1, unit: 's', note: `the full-window fit without ${n}: its Espenak 1650–2017 RMS` };
              o[`dtStackFullWindowRmsWithout${n}Seconds`] = { get: () => fw(`without_${n.toLowerCase()}`).train.full_window_rms_s, render: s1, unit: 's', note: `the full-window fit without ${n}: its RMS over the whole −720..2017 record` };
            }
            // The half-splits (TODO B option (c), plan 39 phase 5): the same ladder trained on each half of the
            // record and scored on the other half — `splits` in the artifact; one split is one reading.
            for (const [K, id, label] of [['EarlyHalf', 'early_half', 'trained on −720..900, scored on 910..2017'], ['LateHalf', 'late_half', 'trained on 900..2017, scored on −720..890']]) {
              const sp = () => wh().splits[id];
              const SS = () => sp().summary.shipped_kicks;
              const sRow = (flagSet) => sp().ladder.find((r) => r.swing === 'shipped_kicks' && r.flag_set === flagSet);
              const sReduced = () => sp().ladder.filter((r) => r.swing === 'shipped_kicks' && r.kind !== 'full');
              const sBest = () => sReduced().reduce((a, r) => (!a || r.held_out.rms_fitted_stack_s < a.held_out.rms_fitted_stack_s ? r : a), null);
              o[`dtStackWithheldEra${K}TrainStartYear`] = { get: () => sp().training_window.year_start, render: yr, note: `the ${label.split(',')[0]} split: the training window's first year` };
              o[`dtStackWithheldEra${K}TrainEndYear`] = { get: () => sp().training_window.year_end, render: yr, note: `the same split: the training window's last year` };
              o[`dtStackWithheldEra${K}TestStartYear`] = { get: () => sp().held_out_window.year_start, render: yr, note: `the same split: the held-out half's first sample` };
              o[`dtStackWithheldEra${K}TestEndYear`] = { get: () => sp().held_out_window.year_end, render: yr, note: `the same split: the held-out half's last sample` };
              o[`dtStackWithheldEra${K}TestN`] = { get: () => sp().held_out_window.n, render: (v) => String(v), note: `the same split: held-out samples the fit never saw` };
              o[`dtStackWithheldEra${K}RmsFullSetSeconds`] = { get: () => SS().full_set_rms_s, render: s1, unit: 's', note: `held-out RMS of the full four-harmonic set with the shipped swing kicks, ${label}` };
              o[`dtStackWithheldEra${K}RmsInterceptOnlySeconds`] = { get: () => SS().intercept_only_rms_s, render: s1, unit: 's', note: `the same split: the trend anchor alone on the held-out half` };
              o[`dtStackWithheldEra${K}RmsNoCorrectionSeconds`] = { get: () => SS().no_correction_rms_s, render: s1, unit: 's', note: `the same split: no correction on the held-out half` };
              o[`dtStackWithheldEra${K}RmsReducedMinSeconds`] = { get: () => SS().reduced_sets_rms_min_s, render: s1, unit: 's', note: `the same split: the best held-out RMS among the seven recorded reduced rows, six distinct sets` };
              o[`dtStackWithheldEra${K}BestReducedSetLabel`] = { get: () => LABEL[sBest().flag_set], render: (v) => String(v), note: `the same split: the reduced set with the best held-out RMS` };
              o[`dtStackWithheldEra${K}ReducedSetsBetterThanFull`] = { get: () => betterThanFull(sReduced(), SS().full_set_rms_s).length, render: (v) => String(v), note: `the same split: how many DISTINCT reduced sets predict the held-out half better than the full set (deduped on the flags — see dtStackWithheldEraReducedSetsBetterThanFull)` };
              o[`dtStackWithheldEra${K}FullSetBeatsBaselines`] = { get: () => (SS().full_set_beats_intercept_only && SS().full_set_beats_no_correction ? 'yes' : 'no'), render: (v) => String(v), note: `the same split: does the full set beat BOTH baselines on the held-out half` };
              o[`dtStackWithheldEra${K}RmsWithoutHallstattSeconds`] = { get: () => sRow('without_hallstatt').held_out.rms_fitted_stack_s, render: s1, unit: 's', note: `the same split: the three-harmonic set without Hallstatt (with the swing kicks) on the held-out half` };
            }
            // Plan 40 §2.1 / §2.3: the rolling-origin splits and the caps-lifted run (`rolling`, `caps_lifted`).
            const SETS = [['AllFour', 'all_four', 'the shipped four'], ['BondHallstatt', 'bond_hallstatt', 'Bond + Hallstatt'], ['WithoutHallstatt', 'without_hallstatt', 'without Hallstatt'], ['WithoutJose4', 'without_jose4', 'without Jose4']];
            const roll = () => wh().rolling;
            o.dtStackRollingSplitsCount = { get: () => roll().rows.length / roll().flag_sets.length, render: (v) => String(v), note: 'the rolling-origin splits per configuration: one cut year every 250 yr from −250 to 1500, each scored forward (trained −720..cut) and backward (trained cut..2017)' };
            o.dtStackRollingCutsCount = { get: () => roll().cut_years.length, render: (v) => String(v), note: 'the cut years of the rolling-origin splits' };
            for (const [K, id, label] of SETS) {
              const rs = () => roll().summary[id];
              o[`dtStackRolling${K}BeatsBaselineCount`] = { get: () => rs().beats_intercept_only, render: (v) => String(v), note: `${label}: the rolling-origin splits (of ${'the count key'}) on which it beats the anchor-alone baseline out of sample` };
              o[`dtStackRolling${K}ForwardBeatsBaselineCount`] = { get: () => rs().forward_beats_intercept_only, render: (v) => String(v), note: `${label}: the forward splits on which it beats the anchor-alone baseline` };
              o[`dtStackRolling${K}BackwardBeatsBaselineCount`] = { get: () => rs().backward_beats_intercept_only, render: (v) => String(v), note: `${label}: the backward splits on which it beats the anchor-alone baseline` };
              o[`dtStackRolling${K}MedianRmsForwardSeconds`] = { get: () => rs().median_rms_forward_s, render: s1, unit: 's', note: `${label}: the median held-out RMS over the forward splits` };
              o[`dtStackRolling${K}MedianRmsBackwardSeconds`] = { get: () => rs().median_rms_backward_s, render: s1, unit: 's', note: `${label}: the median held-out RMS over the backward splits` };
            }
            const cl = () => wh().caps_lifted;
            for (const [K, id, label] of SETS.slice(0, 2)) {
              o[`dtStackCapsLifted${K}BeatsBaselineCount`] = { get: () => cl().summary[id].beats_intercept_only, render: (v) => String(v), note: `${label} with the three harmonic caps lifted: the main splits (of three) on which it beats the anchor-alone baseline` };
              for (const [S, sid] of [['PostCe', 'post_ce'], ['EarlyHalf', 'early_half'], ['LateHalf', 'late_half']]) {
                o[`dtStackCapsLifted${K}Rms${S}Seconds`] = { get: () => cl().summary[id].rms_by_split_s[sid], render: s1, unit: 's', note: `${label} with the three harmonic caps lifted: held-out RMS on the ${sid.replace('_', ' ')} split` };
              }
            }
            return o;
          })(),
          mercuryDistanceJ2000Km: { get: () => planetAKm('mercury'), render: (v) => thousands(v), unit: 'km', note: 'Mercury\'s semi-major axis from the chain\'s sidereal period by Kepler\'s law on the IAU AU' },
          mercuryDistanceDevonianKm: { get: () => planetAKm('mercury') * (1 - shrinkDevonian()), render: (v) => thousands(v), unit: 'km', note: 'the same at the Devonian under Driver 2 (a·M☉ constant)' },
          jupiterDistanceJ2000Km: { get: () => planetAKm('jupiter'), render: (v) => thousands(v), unit: 'km', note: 'Jupiter\'s semi-major axis from the chain\'s sidereal period' },
          jupiterDistanceDevonianKm: { get: () => planetAKm('jupiter') * (1 - shrinkDevonian()), render: (v) => thousands(v), unit: 'km', note: 'the same at the Devonian' },
          neptuneDistanceJ2000Km: { get: () => planetAKm('neptune'), render: (v) => thousands(v), unit: 'km', note: 'Neptune\'s semi-major axis from the chain\'s sidereal period' },
          neptuneDistanceDevonianKm: { get: () => planetAKm('neptune') * (1 - shrinkDevonian()), render: (v) => thousands(v), unit: 'km', note: 'the same at the Devonian' },
          earthPrecSolarShareTwoFourSixZeroMaPct: { get: () => PRb().solarShareJ2000 / PRb().torqueTermAtYear(2000 - 2.46e9) * 100, render: (v) => String(Math.round(v)), unit: '%', note: 'the solar share of the precession torque at 2.46 Ga — f_S over the composed law\'s torque term of date' },
          dLodDtGiaMinLastDeglacialMsCy: { get: () => scanMin(0, 0.03, (d) => d.gia).v, render: signed2, unit: 'ms/cy', note: 'the GIA channel\'s rate minimum over the last 30 kyr (100-yr scan of the decomposition)' },
          dLodDtGiaMinLastDeglacialLabel: { get: () => eraLabel(scanMin(0, 0.03, (d) => d.gia).tMa), render: (v) => String(v), note: 'the epoch of that minimum' },
          dLodDtGiaMinPenultimateDeglacialMsCy: { get: () => scanMin(0.10, 0.15, (d) => d.gia).v, render: signed2, unit: 'ms/cy', note: 'the GIA channel\'s rate minimum over 100–150 ka (the penultimate deglaciation)' },
          dLodDtGiaMinPenultimateDeglacialLabel: { get: () => eraLabel(scanMin(0.10, 0.15, (d) => d.gia).tMa), render: (v) => String(v), note: 'the epoch of that minimum' },
          dLodDtSecularMinLastDeglacialMsCy: { get: () => scanMin(0, 0.03, (d) => d.net_L2).v, render: signed2, unit: 'ms/cy', note: 'the Tidal + GIA baseline\'s minimum over the last 30 kyr' },
          dLodDtSecularMinLastDeglacialLabel: { get: () => eraLabel(scanMin(0, 0.03, (d) => d.net_L2).tMa), render: (v) => String(v), note: 'the epoch of that minimum' },
          dLodDtNetMinLastDeglacialMsCy: { get: () => scanMin(0, 0.03, (d) => d.net_L4).v, render: signed2, unit: 'ms/cy', note: 'the full Layer-4 rate\'s minimum over the last 30 kyr (the deepest negative excursion)' },
          dLodDtNetMinLastDeglacialLabel: { get: () => eraLabel(scanMin(0, 0.03, (d) => d.net_L4).tMa), render: (v) => String(v), note: 'the epoch of that minimum' },
          ...(() => {
            /** the sub-zero episodes of the full Layer-4 rate over the last 25 kyr, 100-yr scan: {fractionPct, first, last} */
            const subZero = () => { let n = 0, tot = 0, first = null, last = null; for (let t = 0; t <= 0.025 + 1e-12; t += 1e-4) { tot++; if (dtl().dLodDtDecompositionAtAge(t).net_L4 < 0) { n++; if (first === null) first = t; last = t; } } return { fractionPct: 100 * n / tot, first, last }; };
            return {
              dLodDtNetSubZeroFractionLastGlacialPct: { get: () => subZero().fractionPct, render: (v) => String(Math.round(v)), unit: '%', note: 'the share of the last 25 kyr in which the full Layer-4 rate is negative (the day transiently shortening), 100-yr scan' },
              dLodDtNetSubZeroYoungestLabel: { get: () => eraLabel(subZero().first), render: (v) => String(v), note: 'the youngest sub-zero epoch of the full rate in the last 25 kyr' },
              dLodDtNetSubZeroOldestLabel: { get: () => eraLabel(subZero().last), render: (v) => String(v), note: 'the oldest sub-zero epoch of the full rate in the last 25 kyr' },
            };
          })(),
          ...(() => {
            /** the integrated non-tidal LOD swing over the solar-day figure's window (248 kyr BC .. 102 kyr AD):
             *  LOD(t) − tidal trend = ∫ channel dt, 100-yr steps, read as a peak-to-peak; {giaMs, netMs}. The paper's
             *  former "~250 ms" was the pre-plan-26 channel's. */
            let memo = null;
            const swing = () => {
              if (memo) return memo;
              const step = 1e-4; let g = 0, n = 0, gMin = Infinity, gMax = -Infinity, nMin = Infinity, nMax = -Infinity;
              for (let t = -0.102; t <= 0.248 + 1e-12; t += step) {
                const d = dtl().dLodDtDecompositionAtAge(t);
                g -= d.gia * step * 1e4; n -= (d.net_L4 - d.tidal) * step * 1e4;   // ms/cy × centuries, walked into the past
                if (g < gMin) gMin = g; if (g > gMax) gMax = g; if (n < nMin) nMin = n; if (n > nMax) nMax = n;
              }
              return (memo = { giaMs: gMax - gMin, netMs: nMax - nMin });
            };
            return {
              lodMilankovitchGiaSwingPeakToPeakMs: { get: () => swing().giaMs, render: (v) => String(Math.round(v)), unit: 'ms', note: 'the GIA channel integrated over the solar-day figure\'s window (248 kyr BC .. 102 kyr AD): the peak-to-peak LOD swing the α(t) coupling puts on the tidal trend, 100-yr steps' },
              lodMilankovitchNetSwingPeakToPeakMs: { get: () => swing().netMs, render: (v) => String(Math.round(v)), unit: 'ms', note: 'the same with the cycle stack and the Core-mantle swing included (the full Layer-4 rate minus the tidal trend, integrated)' },
            };
          })(),
          bondIrdVariancePct: { get: () => rd('data/lod-climate-correlation-summary.json').bondIrdPearsonR ** 2 * 100, render: (v) => String(Math.round(v)), unit: '%', note: 'the Bond IRD correlation squared — the share of variance it accounts for (the recorded campaign\'s r)' },
          giaGreenlandSeaLevelM: { get: () => ice().greenlandSeaLevelM, render: (v) => String(v), unit: 'm', note: 'the cited ice inventory: Greenland\'s sea-level equivalent' },
          giaPresentIceSeaLevelM: { get: () => ice().presentIceSeaLevelM, render: (v) => String(v), unit: 'm', note: 'the cited ice inventory: all present ice' },
          giaLgmSeaLevelDropM: { get: () => ice().lgmSeaLevelDropM, render: (v) => String(v), unit: 'm', note: 'the cited LGM-to-present sea-level cycle' },
          giaNhGlaciationOnsetMa: { get: () => ice().nhGlaciationOnsetMa, render: (v) => Number(v).toFixed(2), unit: 'Ma', note: 'the Northern-Hemisphere glaciation onset the ice baseline is stepped at' },
          giaNhGlaciationWidthMyr: { get: () => ice().nhGlaciationWidthMyr, render: (v) => Number(v).toFixed(2), unit: 'Myr', note: 'its transition width' },
          giaEotMa: { get: () => ice().eotMa, render: (v) => Number(v).toFixed(1), unit: 'Ma', note: 'the Eocene–Oligocene transition the Antarctic baseline is stepped at' },
          giaEotWidthMyr: { get: () => ice().eotWidthMyr, render: (v) => Number(v).toFixed(1), unit: 'Myr', note: 'its transition width' },
          jTwoIceFreeRatioMinusOne: { get: () => PRb().ellipticityRatioOfDateAtYear(2000 - 40e6) - 1, render: (v) => fmtSci(v, 1), note: 'J₂/J₂₀ − 1 before the Antarctic glaciation (read at −40 Myr): the ice-free baseline the GIA channel and the precession of date share' },
        };
      })(),
      // NASA centerline instrument — DERIVED live from the generated
      // eclipse-audit artifact's per-point shadow-plane residuals, so a
      // regenerated audit run moves these automatically (no hand-typed copy).
      centerlinesEvents: { get: () => ecl.centerlines.events.length, render: (v) => thousands(v), note: 'derived: NASA eclipse-path reference events tracked' },
      centerlinesPoints: { get: () => ecl.centerlines.events.reduce((n, e) => n + e.points.length, 0), render: (v) => thousands(v), note: 'derived: fixed-UT reference points across the tracked events' },
      centerlinesMeanArcsec: { get: () => {
        const pts = ecl.centerlines.events.flatMap((e) => e.points.map((p) => p.shadowPlaneArcsec));
        return pts.reduce((a, b) => a + b, 0) / pts.length;
      }, render: (v) => Number(v).toFixed(1), unit: '″', note: 'derived: mean shadow-plane centerline residual over all tracked points' },
      centerlinesMaxArcsec: { get: () => Math.max(...ecl.centerlines.events.flatMap((e) => e.points.map((p) => p.shadowPlaneArcsec))), render: (v) => Number(v).toFixed(1), unit: '″', note: 'derived: worst shadow-plane centerline residual' },
    };
  })(),

  // ── Lunar-alignment gate artifact (Phase A) ──────────────────────────────
  // Keys read data/lunar-alignment-summary.json — the recorded baseline of
  // tools/verify/lunar-alignment.js (same reproduction convention as
  // eclipse-audit). Docs 102/103/106 consume the per-century Babylonian
  // convergence and the −135 untimed-bounds headline.
  ...(() => {
    const la = rd('data/lunar-alignment-summary.json');
    const b = la.dtBounds.babylon135;
    const centuries = Object.entries(la.dtBandsByCentury);
    const absResMin = centuries.map(([, r]) => Math.abs(r.residualHours) * 60);
    /** @type {Record<string, any>} */
    const keys = {
      lunarDtBoundsBabylon135LowSeconds:  { get: () => b.boundsLowSeconds, render: (v) => thousands(v), unit: 's' },
      lunarDtBoundsBabylon135HighSeconds: { get: () => b.boundsHighSeconds, render: (v) => thousands(v), unit: 's' },
      lunarDtBoundsBabylon135FrameworkSeconds: { get: () => b.frameworkSeconds, render: (v) => thousands(v), unit: 's' },
      lunarCenturyResidualMinMinutes: { get: () => Math.round(Math.min(...absResMin)), render: (v) => String(v), unit: 'min', note: 'derived: smallest per-century |residual| across the Babylonian bins' },
      lunarCenturyResidualMaxMinutes: { get: () => Math.round(Math.max(...absResMin)), render: (v) => String(v), unit: 'min', note: 'derived: largest per-century |residual| across the Babylonian bins' },
    };
    for (const [cent, row] of centuries) {
      const tag = String(Math.abs(Number(cent)));
      keys[`lunarCentury${tag}N`] = { get: () => row.n, render: (v) => String(v) };
      keys[`lunarCentury${tag}ObsHours`] = { get: () => row.meanObservedHours, render: (v) => Number(v).toFixed(2), unit: 'hr' };
      keys[`lunarCentury${tag}FrameworkHours`] = { get: () => row.meanFrameworkHours, render: (v) => Number(v).toFixed(2), unit: 'hr' };
      keys[`lunarCentury${tag}ResidualHours`] = { get: () => row.residualHours, render: (v) => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v).toFixed(2), unit: 'hr' };
    }
    // Headline rollups for the doc-106 dossier entry.
    keys.lunarCanonEvents = { get: () => la.canonGeometry.canonEvents, render: (v) => thousands(v) };
    keys.lunarCanonMatched = { get: () => la.canonGeometry.matched, render: (v) => thousands(v) };
    keys.lunarCanonTypeAgree = { get: () => la.canonGeometry.typeAgree, render: (v) => thousands(v) };
    keys.lunarVisibilityInsideAgree = { get: () => la.visibility.insideAgree, render: (v) => String(v) };
    keys.lunarVisibilityChecked = { get: () => la.visibility.entriesChecked, render: (v) => String(v) };
    // the historical entries' documented sites: the Moon above the site's horizon during the umbral phase
    keys.lunarSitesChecked = { get: () => la.sites.entriesChecked, render: (v) => String(v) };
    keys.lunarSitesVisibleDuringUmbra = { get: () => la.sites.visibleDuringUmbra, render: (v) => String(v) };
    keys.lunarBabylon746MagnitudeUmbral = { get: () => la.babylon746.magnitudeUmbral, render: (v) => Number(v).toFixed(3) };
    keys.lunarBabylon746CanonMagnitudeUmbral = { get: () => la.babylon746.canonMagnitudeUmbral, render: (v) => Number(v).toFixed(3) };
    keys.lunarBabylon746AltitudeDeg = { get: () => la.babylon746.babylonMoonAltitudeDeg, render: (v) => Number(v).toFixed(1), unit: '°' };
    keys.lunarDtBandsFrameworkMeanAbsSeconds = { get: () => la.dtBands.overall.frameworkMeanAbsSeconds, render: (v) => thousands(v), unit: 's' };
    keys.lunarDtBandsSplineMeanAbsSeconds = { get: () => la.dtBands.overall.stephensonSplineMeanAbsSeconds, render: (v) => thousands(v), unit: 's' };
    keys.lunarDtBandsN = { get: () => la.dtBands.overall.n, render: (v) => String(v) };
    keys.lunarS13FrameworkInside = { get: () => la.dtBounds.S13.frameworkInside, render: (v) => String(v) };
    keys.lunarS13N = { get: () => la.dtBounds.S13.n, render: (v) => String(v) };
    // Phase C — the differential re-reduction of the Babylonian corpus against the pre-registered
    // per-century column (lunar-alignment.js phaseC; docs 102 § Phase C verdict, 106 §C).
    keys.lunarPhaseCIdentified = { get: () => la.phaseC.identified, render: (v) => String(v), note: 'Phase C: Babylonian observations identified by the differential re-reduction (S01/S02/S04, −800…−301)' };
    keys.lunarPhaseCTotal = { get: () => la.phaseC.identified + la.phaseC.viaYearStraddle + la.phaseC.ambiguous + la.phaseC.dropped, render: (v) => String(v), note: 'Phase C: the corpus size the re-reduction worked through (identified + via year straddle + ambiguous + dropped)' };
    keys.lunarPhaseCChi2 = { get: () => la.phaseC.chi2, render: (v) => Number(v).toFixed(1), note: 'Phase C: χ² of the per-century medians against the pre-registered column' };
    keys.lunarPhaseCCenturies = { get: () => la.phaseC.chi2Centuries, render: (v) => String(v), note: 'Phase C: the number of centuries the χ² runs over' };
    // The dense-target corpus — the full timed record (S01/S02/S04/S05/S09, −800..+1280) through the
    // same differential machinery, and the per-cycle ablation χ² (lunar-alignment.js denseTargets;
    // doc 102 § The dense-target corpus). Doc 102 had typed these by hand from an earlier run
    // (full stack 46.0, minus resonator 135.8, minus Bond 59.3 against the artifact's 55.7 /
    // 121.1 / 61.7) — the keys make the artifact the one home.
    const dt = la.denseTargets;
    keys.lunarDenseIdentified = { get: () => dt.identified, render: (v) => String(v), note: 'Dense-target corpus: timed observations identified by the differential re-reduction (S01/S02/S04 Babylonian + S05 Chinese + S09 Arab, −800..+1280)' };
    keys.lunarDenseTotal = { get: () => dt.identified + dt.viaYearStraddle + dt.ambiguous + dt.dropped, render: (v) => String(v), note: 'Dense-target corpus: the corpus size the re-reduction worked through (identified + via year straddle + ambiguous + dropped)' };
    keys.lunarDenseCenturies = { get: () => dt.chi2CenturiesUsed.length, render: (v) => String(v), note: 'Dense-target corpus: the number of centuries (n ≥ 5) the ablation χ² runs over' };
    keys.lunarDenseSePlus1000Seconds = { get: () => dt.perCentury['1000'].seSeconds, render: (v) => String(v), unit: 's', note: 'Dense-target corpus: the +1000 century median\'s MAD-derived standard error' };
    keys.lunarDenseNPlus1000 = { get: () => dt.perCentury['1000'].n, render: (v) => String(v), note: 'Dense-target corpus: observations in the +1000 century' };
    keys.lunarDenseSeMinus400Seconds = { get: () => dt.perCentury['-400'].seSeconds, render: (v) => String(v), unit: 's', note: 'Dense-target corpus: the −400 century median\'s MAD-derived standard error' };
    keys.lunarDenseNMinus400 = { get: () => dt.perCentury['-400'].n, render: (v) => String(v), note: 'Dense-target corpus: observations in the −400 century' };
    const abl = (/** @type {string} */ k, /** @type {string} */ what) => ({ get: () => dt.ablationChi2[k], render: (/** @type {number} */ v) => Number(v).toFixed(1), note: `Dense-target corpus: the per-century ablation χ² ${what}` });
    keys.lunarDenseChi2FullStack = abl('fullStack', 'of the full ΔT stack (the certified Sun with the derived torque term)');
    keys.lunarDenseChi2MinusResonator = abl('minus_resonator', 'with the Core-mantle swing removed');
    keys.lunarDenseChi2MinusBond = abl('minus_bond', 'with the Bond cycle removed');
    keys.lunarDenseChi2MinusHallstatt = abl('minus_hallstatt', 'with the Hallstatt cycle removed');
    keys.lunarDenseChi2MinusJose5 = abl('minus_jose5', 'with the Jose5 cycle removed');
    keys.lunarDenseChi2MinusJose4 = abl('minus_jose4', 'with the Jose4 cycle removed');
    keys.lunarDenseChi2NoCycles = abl('noCycles', 'with every cycle removed');
    // theoryDrift: the framework-vs-ELP-class secular drift and the
    // pre-registered re-reduction prediction (doc 102 §lunar-theory drift).
    const signedMin = (/** @type {number} */ v) => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v).toFixed(1);
    keys.lunarTheoryDriftDeltaNdot = { get: () => la.theoryDrift.effectiveDeltaNdotArcsecPerCy2, render: (v) => Number(v).toFixed(2), unit: '″/cy²' };
    for (const [cent, bin] of [['-800', '-750'], ['-700', '-650'], ['-600', '-550'], ['-500', '-450'], ['-400', '-350']]) {
      const tag = String(Math.abs(Number(cent)));
      keys[`lunarDrift${tag}Minutes`] = { get: () => la.theoryDrift.driftVsModernMinutes[bin], render: (v) => signedMin(v), unit: 'min' };
      keys[`lunarPredictedReduced${tag}Minutes`] = { get: () => la.theoryDrift.predictedReducedResidualMinutes[cent], render: (v) => signedMin(v), unit: 'min' };
    }
    return keys;
  })(),

  // ── Scene anchors + Moon months (11-2t) ─────────────────────────────────
  // Anchor years/JDs and offsets from the engine constants (porting these
  // surfaced the SIXTH website defect: its hardcoded PERI_ALIGN_JD 2,176,152
  // sat one day below the simulator's constant 2,176,153 — the raw value
  // lands on a 0.5 rounding boundary and the sim's FP evaluation is the
  // shipped convention; fixed website-side, both dependent keys moved). The
  // Moon months from the engine's month chain on the IAU inputs.
  ...(() => {
    return {
      meanSolarDay: { get: () => C.meanLengthOfDay, render: (v) => '~' + thousands(v, 0), unit: 's', note: 'prose approximation' },
      // the two prose approximations read the same chain functions as meanSiderealDaySeconds / meanStellarDaySeconds
      siderealDay:  { get: () => dtl().meanSiderealDayAtAge(0), render: (v) => '~' + thousands(v, 2), unit: 's' },
      stellarDay:   { get: () => dtl().meanStellarDayAtAge(0), render: (v) => '~' + thousands(v, 2), unit: 's' },
      oneAU: { get: () => C.currentAUDistance, render: (v) => thousands(v, 6), unit: 'km', note: 'the model-derived AU' },
      periAlignYear:    { get: () => C.perihelionalignmentYear, render: (v) => String(v), note: 'the perihelion-alignment epoch — Meeus\'s mean-element root of ϖ_of-date = 90° (1246.1); the model\'s own series crosses later: periAlignYearSeries' },
      // the model's OWN perihelion–solstice alignment: the year the published
      // (series) longitude of perihelion of date crosses 90° — 2.3 yr after the
      // mean-element anchor (the series' secular element sits 70″ below the IAU
      // mean element at J2000, plus its own rate). Two conventions, labelled.
      periAlignYearSeries: { get: () => { const pom = (y) => ((physModel().earth.perihelionLongitudeDeg(y) % 360) + 360) % 360; let lo = 1100, hi = 1400; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pom(mid) > 90) hi = mid; else lo = mid; } return (lo + hi) / 2; }, render: (v) => Number(v).toFixed(1), unit: 'AD', note: 'the year the model\'s own (series) longitude of perihelion of date = 90° — the perihelion at the December solstice by the model\'s dynamics; the device anchors at periAlignYear (Meeus)' },
      periAlignYearRound: { get: () => C.perihelionalignmentYear, render: (v) => Number(v).toFixed(2) },
      periAlignJD:      { get: () => C.perihelionalignmentJD, render: (v) => thousands(v), unit: 'JD' },
      preprintDoi: { get: () => versionInfo.preprintDoi, render: (v) => String(v), note: 'canonical preprint DOI — single source: model-version.json' },
      moonDiameter:       { get: () => astro.bodyDiametersKm.moon, render: (v) => thousands(v, 1), unit: 'km' },
      moonOrbitalRadius:  { get: () => C.moonDistance, render: (v) => thousands(v, 2), unit: 'km' },
      moonOrbitalCircumference: { get: () => 2 * Math.PI * C.moonDistance, render: (v) => thousands(v, 2), unit: 'km' },
      siderealMonth:    { get: () => C.moonSiderealMonth, render: (v) => thousands(v, 10), unit: 'd' },
      synodicMonth:     { get: () => C.moonSynodicMonth, render: (v) => thousands(v, 10), unit: 'd' },
      anomalisticMonth: { get: () => C.moonAnomalisticMonth, render: (v) => thousands(v, 10), unit: 'd' },
      draconicMonth:    { get: () => C.moonNodalMonth, render: (v) => thousands(v, 10), unit: 'd' },
      tropicalMonth:    { get: () => C.moonTropicalMonth, render: (v) => thousands(v, 10), unit: 'd' },
      fullMoonCycleICRF: { get: () => C.moonFullMoonCycleICRF, render: (v) => thousands(v, 10), unit: 'd' },
    };
  })(),

  // ── The Moon's precession periods (11-2u) ───────────────────────────────
  // The of-date periods are the inputs (apsidalPrecICRF / nodalPrecICRF); the
  // ICRF/Earth day-values are the engine's month-chain outputs.
  ...(() => {
    return {
      fullMoonCycleEarth:      { get: () => C.moonFullMoonCycleEarth, render: (v) => thousands(v, 2), unit: 'd', note: 'observed supermoon cycle' },
      fullMoonCycleEarthExact: { get: () => C.moonFullMoonCycleEarth, render: (v) => thousands(v, 10), unit: 'd' },
      draconicYearICRF:  { get: () => C.moonDraconicYearICRF, render: (v) => thousands(v, 10), unit: 'd', note: 'the lunar chain\'s fixed-frame (inertial) draconic year' },
      draconicYearEarth: { get: () => C.moonDraconicYearEarth, render: (v) => thousands(v, 10), unit: 'd', note: 'observed eclipse year' },
      // The Moon's apsidal and nodal periods, named by FRAME: `moonApsidalPrecessionDaysOfDate`
      // is the Meeus period against the mean equinox OF DATE (8.8475 yr; the node 18.6134 yr),
      // `…Inertial` the star-referenced one (1/T_inertial = 1/T_of-date ∓ 1/T_p: 8.8506 and
      // 18.5999 yr). The constants carry the same names since model v27.21.
      moonApsidalPeriodOfDateYears:   { get: () => C.moonApsidalPrecessionDaysOfDate / C.meanSolarYearDays, render: (v) => thousands(v, 5), unit: 'yr', note: 'the Moon\'s apsidal period against the mean equinox of date (Meeus\'s perigee rate) — the constant is named …ICRF' },
      moonApsidalPeriodInertialYears: { get: () => C.moonApsidalPrecessionDaysInertial / C.meanSolarYearDays, render: (v) => thousands(v, 5), unit: 'yr', note: 'the Moon\'s apsidal period against the fixed frame (ICRF): the of-date rate less the general precession — the constant is named …Earth' },
      moonNodalPeriodOfDateYears:     { get: () => C.moonNodalPrecessionDaysOfDate / C.meanSolarYearDays, render: (v) => thousands(v, 5), unit: 'yr', note: 'the Moon\'s nodal period against the mean equinox of date (Meeus\'s node rate, the 18.6-yr cycle as observed) — the constant is named …ICRF' },
      moonNodalPeriodInertialYears:   { get: () => C.moonNodalPrecessionDaysInertial / C.meanSolarYearDays, render: (v) => thousands(v, 5), unit: 'yr', note: 'the Moon\'s nodal period against the fixed frame (ICRF): the retrograde node gains the general precession — the constant is named …Earth' },
      moonNodalPeriodOfDateRoundYears: { get: () => C.moonNodalPrecessionDaysOfDate / C.meanSolarYearDays, render: (v) => '~' + thousands(v, 1), unit: 'yr', note: 'the rounded 18.6-yr nodal cycle of date' },
      moonLevelingCycle: { get: () => C.moonLunarLevelingCycleDays / C.meanSolarYearDays, render: (v) => '~' + thousands(v, 2), unit: 'yr' },
    };
  })(),

  // ── The lunar perigee/node eccentricity sensitivities (plan 23) ──────────
  // The Meeus-effective pair the record fixes and the PHYSICAL pair the runtime
  // derives from it (moon/ecc-sensitivities.cjs, the ONE home) — read from the
  // model, never typed.
  ...(() => {
    const S = () => physModel().moon.eccSensitivities;
    return {
      moonEccSensitivityPerigeeEffective: { get: () => S().perigeeEffective, render: (v) => v.toFixed(3), note: 'Meeus-effective s_ϖ — reproduces Meeus Ch. 47\'s of-date perigee T² exactly, the frame\'s T² inside it (doc 66 §1)' },
      moonEccSensitivityNodeEffective: { get: () => S().nodeEffective, render: (v) => v.toFixed(3), note: 'Meeus-effective s_Ω — the node T² exactly, the frame\'s T² inside it' },
      moonEccSensitivityPerigeePhysical: { get: () => S().perigeePhysical, render: (v) => v.toFixed(3), note: 'the PHYSICAL s_ϖ the live channel runs: the frame\'s T² removed; the three-body laboratory\'s pure-gravity value is 2.486 (doc 66 §1)' },
      moonEccSensitivityNodePhysical: { get: () => S().nodePhysical, render: (v) => v.toFixed(3), note: 'the PHYSICAL s_Ω the live channel runs; the laboratory\'s pure-gravity value is 0.880' },
      moonEccSensitivityFrameT2ArcsecPerCy2: { get: () => S().frameT2DegPerCy2 * 3600, render: (v) => v.toFixed(5), unit: 'arcsec/cy²', note: 'the general precession\'s T² coefficient the of-date Meeus polynomials embed (Lieske 1976) — the frame share that left the exponents and rides the model\'s own precession of date instead' },
    };
  })(),

  // ── Moon inclination + Cassini obliquity labs (11-2v) ───────────────────
  // The dynamical inclination and Brown/ELP constant from astro moonReference
  // (the DYNAMICAL 5.1573 vs the theory constant 5.1454 — documented
  // partners, not interchangeable); GRAIL/LLR gravity from the new
  // moonGrailWilliams2014 citation block; the Cassini lab results from
  // data/cassini-moontilt-results.json (both generator scripts exist and
  // reproduce the ε values — only --write is missing, see the plan's
  // follow-up list; pct ratios as published).
  ...(() => {
    const cas = rd('data/cassini-moontilt-results.json');
    return {
      moonEclipticInclination: { get: () => astro.moonReference.moonEclipticInclinationJ2000, render: (v) => String(v), unit: '°', note: 'dynamical mean osculating inclination (v4 E3c)' },
      moonInclinationConstantBrownELP: { get: () => astro.moonReference.moonInclinationConstantBrownELP, render: (v) => String(v), unit: '°', note: 'Brown/ELP latitude sinF normalization constant' },
      moonObliquityEcliptic: { get: () => astro.moonReference.moonObliquityEclipticJ2000, render: (v) => String(v), unit: '°', note: 'measured lunar spin-to-ecliptic obliquity' },
      moonJ2Grail:  { get: () => astro.moonGrailWilliams2014.j2E6, render: (v) => String(v), note: 'lunar J₂ ×10⁻⁶ (GRAIL; Williams 2014)' },
      moonC22Grail: { get: () => astro.moonGrailWilliams2014.c22E6, render: (v) => String(v), note: 'lunar C₂₂ ×10⁻⁶ (GRAIL; Williams 2014)' },
      moonCMR2:     { get: () => astro.moonGrailWilliams2014.cMR2, render: (v) => String(v), note: 'lunar polar moment C/MR² (GRAIL+LLR)' },
      cassiniObliquityDerived:    { get: () => cas.rigidEllipse.epsilonDeg, render: (v) => Number(v).toFixed(4), unit: '°', note: 'rigid-figure torque-averaged Cassini equilibrium' },
      cassiniObliquityPct:        { get: () => cas.rigidEllipse.pctOfMeasured, render: (v) => Number(v).toFixed(1), unit: '%' },
      cassiniObliquityCoupled:    { get: () => cas.coupledAverage.epsilonDeg, render: (v) => Number(v).toFixed(4), unit: '°', note: 'coupled average over the real ELP orbit' },
      cassiniObliquityCoupledPct: { get: () => cas.coupledAverage.pctOfMeasured, render: (v) => Number(v).toFixed(2), unit: '%' },
      cassiniObliquityEuler:      { get: () => cas.eulerIntegration.epsilonDeg, render: (v) => Number(v).toFixed(4), unit: '°', note: 'full Euler integration — no averaging assumption' },
      cassiniObliquityEulerPct:   { get: () => cas.eulerIntegration.pctOfMeasured, render: (v) => Number(v).toFixed(2), unit: '%' },
    };
  })(),

  // ── Input constants + Meeus/Sun validation stats (11-2w) ────────────────
  // Inputs from the engine constants and astro-reference; the eccDot pair
  // renders in exponent form with the site's unicode leading minus; the
  // validation statistics live in knownValues (recorded campaign snapshots,
  // per its _description). meeusLongitude/LatitudeTerms are the Meeus 47.A/B
  // CANONICAL counts (structural, like earthInclD): the tracked longitude
  // table carries 59 rows because the canonical 60th is the
  // zero-longitude-coefficient distance-only term.
  ...(() => {
    const uMinus = (s) => s.replace(/^-/, '−');
    return {
      moonOrbitalEccentricity:     { get: () => C.moonOrbitalEccentricity, render: (v) => Number(v).toFixed(4) },
      moonOrbitalEccentricityFull: { get: () => C.moonOrbitalEccentricity, render: (v) => String(v) },
      siderealYearInputDays: { get: () => C.meanSiderealYearSeconds / 86400, render: (v) => Number(v).toFixed(9), unit: 'd', note: 'IAU J2000 sidereal year input' },
      massRatioEarthMoon:    { get: () => C.MASS_RATIO_EARTH_MOON, render: (v) => String(v), note: 'DE440 SPICE kernel' },
      llrTidalGamma:         { get: () => astro.knownValues.llrTidalGammaArcsecPerCy2, render: (v) => uMinus(Number(v).toFixed(2)), unit: '″/cy²', note: 'LLR tidal acceleration (α₁ chain anchor)' },
      earthEccDotJ2000:      { get: () => astro.earthOrbital.earthEccentricityDotJ2000, render: (v) => fmtSci(v, 4), unit: '/cy' },
      earthEccDotDotJ2000:   { get: () => astro.earthOrbital.earthEccentricityDotDotJ2000, render: (v) => uMinus(Number(v).toExponential()), unit: '/cy²' },
      earthPerihelionLongitudeJ2000: { get: () => astro.earthOrbital.earthPerihelionLongitudeJ2000, render: (v) => Number(v).toFixed(3), unit: '°' },
      sunMeanLongitudeJ2000: { get: () => astro.earthOrbital.sunMeanLongitudeJ2000_deg, render: (v) => String(v), unit: '°', note: 'D5 aberration anchor' },
      moonSiderealMonthInput: { get: () => C.moonSiderealMonthInput, render: (v) => Number(v).toFixed(8), unit: 'd', note: 'the one dynamical lunar input' },
      moonAxialTilt: { get: () => C.moonTilt, render: (v) => String(v), unit: '°', note: 'to orbit plane' },
      moonApsidalPrecessionDaysInput: { get: () => C.moonApsidalPrecessionDaysOfDateInput, render: (v) => thousands(v, 3), unit: 'd' },
      moonNodalPrecessionDaysInput:   { get: () => C.moonNodalPrecessionDaysOfDateInput, render: (v) => thousands(v, 2), unit: 'd' },
      moonKeplerEffectiveDistance: { get: () => astro.knownValues.moonKeplerEffectiveDistanceKm, render: (v) => thousands(v), unit: 'km', note: 'DLT-1 §3 three-body a (vs two-body 384,748)' },
      // The Moon-Kepler mass chain (docs 24; the website's "mass from the Moon"
      // page) — read from the ONE place that computes it, createModel().massChain
      // (physics 22.1.0; the pages carried these as hand-typed literals,
      // recomputed by hand at the v24.0 update). References: JPL DE440
      // (Park et al. 2021), astro-reference knownValues.
      moonKeplerLunarSmallParameter: { get: () => physModel().massChain.lunarSmallParameter, render: (v) => Number(v).toFixed(8), note: 'm = T_M / T_sidereal-year (Hill 1878), the lunar small parameter on the IAU inputs' },
      moonKeplerMassFraction: { get: () => physModel().massChain.moonMassFraction, render: (v) => Number(v).toFixed(8), note: 'μ = M_Moon / (M_Earth + M_Moon) = 1 / (ratio + 1) on the DE440 mass ratio' },
      moonKeplerSolarTidalShiftKm: { get: () => physModel().massChain.solarTidalShiftKm, render: (v) => Number(v).toFixed(2), unit: 'km', note: 'Δa = a_M · μ · m — the solar-tidal shift that makes Kepler III return the DE440 GM (a re-parameterisation of Hill-Brown\'s ½·m² correction, doc 24 §3)' },
      moonKeplerCorrectedDistanceKm: { get: () => physModel().massChain.moonDistanceCorrectedKm, render: (v) => thousands(v, 2), unit: 'km', note: 'a_M + Δa, the Kepler-effective Earth–Moon distance on the IAU mean distance' },
      moonKeplerMonthSeconds: { get: () => physModel().massChain.moonSiderealMonthDays * physModel().massChain.dayLengthSeconds, render: (v) => thousands(v, 2), unit: 's', note: 'the IAU sidereal month in SI seconds (T_M × the SI day)' },
      // the chain's three inputs as keys, so the derivation tables on docs/24 and the website's mass-from-moon
      // page carry no typed number (TODO 2026-10-15: both pages had the chain hand-recomputed at v24.0)
      moonKeplerSiderealMonthDays: { get: () => physModel().massChain.moonSiderealMonthDays, render: (v) => Number(v).toFixed(6), unit: 'd', note: 'T_M, the IAU sidereal month the GM chain runs on (the model’s J2000 input)' },
      moonKeplerDayLengthSeconds: { get: () => physModel().massChain.dayLengthSeconds, render: (v) => thousands(v, 0), unit: 's', note: 'the day the month is converted to seconds with — the SI day the IAU inputs are stated in' },
      moonKeplerEarthMassFraction: { get: () => 1 - physModel().massChain.moonMassFraction, render: (v) => Number(v).toFixed(6), note: 'ratio/(ratio + 1) = M_Earth/(M_Earth + M_Moon), the factor GM_Earth takes of the system GM' },
      gmEarthMoonSystemModelKm3S2: { get: () => physModel().massChain.gmEarthMoonSystemKm3S2, render: (v) => thousands(v, 2), unit: 'km³/s²', note: 'G(M_Earth + M_Moon) = 4π²·a_corrected³/T²' },
      gmEarthModelKm3S2: { get: () => physModel().massChain.gmEarthKm3S2, render: (v) => thousands(v, 2), unit: 'km³/s²', note: 'GM_Earth = G(M_E + M_M) · ratio/(ratio + 1)' },
      gmMoonModelKm3S2: { get: () => physModel().massChain.gmMoonKm3S2, render: (v) => thousands(v, 2), unit: 'km³/s²', note: 'GM_Moon = G(M_E + M_M) / (ratio + 1)' },
      gmSunModelKm3S2: { get: () => physModel().massChain.gmSunKm3S2, render: (v) => thousands(v, 0), unit: 'km³/s²', note: 'GM_Sun = 4π²·AU³/T_sid² − GM_Earth (the downstream chain)' },
      earthMassModelKg: { get: () => physModel().massChain.earthMassKg, render: (v) => (v / 1e24).toFixed(6) + ' × 10²⁴', unit: 'kg', note: 'GM_Earth / G with CODATA G = 6.6743×10⁻²⁰ km³/(kg·s²); G\'s ~22 ppm sets the floor' },
      gmEarthDE440Km3S2: { get: () => astro.knownValues.de440GmEarthKm3S2, render: (v) => thousands(v, 2), unit: 'km³/s²', note: 'JPL DE440 (Park et al. 2021) — the reference the model chain is compared against' },
      gmMoonDE440Km3S2: { get: () => astro.knownValues.de440GmMoonKm3S2, render: (v) => thousands(v, 2), unit: 'km³/s²', note: 'JPL DE440 (Park et al. 2021)' },
      gmSunDE440Km3S2: { get: () => astro.knownValues.de440GmSunKm3S2, render: (v) => thousands(v, 0), unit: 'km³/s²', note: 'JPL DE440 (Park et al. 2021)' },
      gmEarthResidualPpm: { get: () => (physModel().massChain.gmEarthKm3S2 / astro.knownValues.de440GmEarthKm3S2 - 1) * 1e6, render: (v) => Number(v).toFixed(1), unit: 'ppm', note: 'the model GM_Earth against DE440 — the Δa chain\'s residual (doc 24 §8)' },
      gmMoonResidualPpm: { get: () => (physModel().massChain.gmMoonKm3S2 / astro.knownValues.de440GmMoonKm3S2 - 1) * 1e6, render: (v) => Number(v).toFixed(1), unit: 'ppm', note: 'the model GM_Moon against DE440 (the same ratio as GM_Earth: the split is DE440\'s mass ratio)' },
      gmSunResidualPpm: { get: () => (physModel().massChain.gmSunKm3S2 / astro.knownValues.de440GmSunKm3S2 - 1) * 1e6, render: (v) => Number(v).toFixed(2), unit: 'ppm', note: 'the model GM_Sun against DE440' },
      a1RateDegPerCy: { get: () => astro.knownValues.meeusA1RateDegPerCy, render: (v) => String(v), unit: '°/cy', note: 'Meeus A1 rate (18V−16E−M′ resonance) — the input knownValues.meeusA1RateDegPerCy, the one home' },
      meeusLongitudeTerms: { get: () => 60, render: (v) => String(v), note: 'Meeus 47.A canonical count — tracked table carries 59 (60th is the distance-only term)' },
      meeusLatitudeTerms:  { get: () => 60, render: (v) => String(v), note: 'Meeus 47.B canonical count' },
      meeusEclipsesTestCount: { get: () => astro.knownValues.meeusEclipsesTestCount, render: (v) => String(v) },
      meeusEclipseRMS:        { get: () => astro.knownValues.meeusEclipseRmsDegrees, render: (v) => Number(v).toFixed(2), unit: '°', note: 'RMS geocentric Moon–Sun separation at the 58 Meeus test eclipses — DEGREES (tools/explore/moon-parallax-analysis.js; the input was named …Minutes until model v27.21)' },
      meeusParallaxResidual:  { get: () => astro.knownValues.meeusParallaxResidualArcsec, render: (v) => Number(v).toFixed(2), unit: '″' },
      meeusPearsonR:          { get: () => astro.knownValues.meeusPearsonR, render: (v) => String(v) },
      meeusJPLDecRMS:         { get: () => astro.knownValues.meeusJplDecRmsDeg, render: (v) => Number(v).toFixed(2), unit: '°' },
      sunModelDecRMS:    { get: () => astro.knownValues.sunModelDecRmsDeg, render: (v) => String(v), unit: '°' },
      sunModelTrueError: { get: () => astro.knownValues.sunModelTrueErrorDeg, render: (v) => String(v), unit: '°' },
      frameworkSunVsJplRms:  { get: () => astro.knownValues.frameworkSunVsJplRmsArcsec, render: (v) => Number(v).toFixed(2), unit: '″', note: 'E4/E5 certified apparent solar longitude vs JPL, modern window (doc 99)' },
      meeusCh25SunVsJplRms:  { get: () => astro.knownValues.meeusCh25SunVsJplRmsArcsec, render: (v) => Number(v).toFixed(2), unit: '″', note: 'Meeus Ch. 25 reference on the same window/instrument' },
      moonSeriesLonVsJplRms: { get: () => astro.knownValues.moonSeriesLonVsJplRmsArcsec, render: (v) => Number(v).toFixed(2), unit: '″', note: 'shipped derived lunar series, all-phase λ vs JPL after the 20.3h round-2 Delaunay tail (doc 66)' },
      moonSeriesLatVsJplRms: { get: () => astro.knownValues.moonSeriesLatVsJplRmsArcsec, render: (v) => Number(v).toFixed(2), unit: '″', note: 'shipped derived lunar series, all-phase β vs JPL (doc 66)' },
      sunTropicalYearDiff: { get: () => astro.knownValues.sunTropicalYearDiffSeconds, render: (v) => fmtSignedPct(v, 2), unit: 's' },
      sunSiderealYearDiff: { get: () => astro.knownValues.sunSiderealYearDiffSeconds, render: (v) => fmtSignedPct(v, 2), unit: 's' },
      sunDiameter: { get: () => astro.bodyDiametersKm.sun, render: (v) => thousands(v), unit: 'km' },
      // Plan 54 §2.3: the Sun's maximum barycentric excursion, computed from the chain's J2000 semi-major axes and
      // the DE440 system masses (never typed); doc 24 quotes both forms, the Sun-SSB chart computes the same bound.
      sunSsbMaxExcursionKm: { get: sunSsbMaxExcursionKm, render: (v) => thousands(Math.round(v / 1e4) * 1e4), unit: 'km', note: 'Σ_b a_b · M_b / M_Sun over the eight planets — the Sun–SSB distance when all planets align (the centre-of-mass sum\'s bound, doc 24); a_b the chain\'s J2000 semi-major axes, M_b the DE440 system masses (Earth: the Earth–Moon system); rendered to 10,000 km' },
      sunSsbMaxExcursionSolarRadii: { get: () => sunSsbMaxExcursionKm() / (astro.bodyDiametersKm.sun / 2), render: (v) => Number(v).toFixed(2), unit: 'R☉', note: 'the same bound in solar radii (R☉ = the mean diameter / 2); the simulator\'s Sun-SSB chart fixes its axes to this bound' },
      sunOrbitalCircumference: { get: () => 2 * Math.PI * C.currentAUDistance, render: (v) => thousands(v, 2), unit: 'km', note: '2π × model AU' },
      arcsecInCircle: { get: () => 360 * 3600, render: (v) => thousands(v), note: 'structural: 360 × 3600' },
    };
  })(),

  // ── Parallax chain (11-2x) ──────────────────────────────────────────────
  // The parallax-chain members from astro physicalConstants (solarParallax is
  // the IAU 1976 defining constant; arcsecDisplacement is the historical
  // primitive the website builds its AU from — displacement × 648000/π =
  // currentAUDistance to 0.2 mm, see the chain note).
  ...(() => {
    const APR = () => (180 * 3600) / Math.PI;
    return {
      arcsecPerRadian:    { get: APR, render: (v) => thousands(v, 9), note: 'structural: 180·3600/π' },
      arcsecDisplacement: { get: () => astro.physicalConstants.arcsecDisplacementKm, render: (v) => thousands(v, 12), unit: 'km', note: '1-arcsec displacement at 1 AU — the historical parallax-chain primitive' },
      oneParsec:          { get: () => C.currentAUDistance * APR(), render: (v) => thousands(v, 1), unit: 'km' },
      solarParallax:      { get: () => astro.physicalConstants.solarParallaxArcsec, render: (v) => String(v), unit: '″', note: 'IAU 1976 defining constant' },
    };
  })(),

  // ── The invariable plane's node + mainstream comparisons (11-2y) ────────
  // The mainstream* family is conventional-theory literature for the
  // comparison tables, tracked in knownValues; the invariable plane's own
  // ecliptic node joins the Souami block.
  ...(() => {
    // (The registry publishes live quantities only; the recorded constants of the
    // retired integer laws, ψ and K, are doc 109's record.)
    return {
      invPlaneAscNode: { get: () => astro.ascendingNodesSouamiSouchay.invariablePlaneOnEclipticDeg, render: (v) => String(v), unit: '°', note: 'the invariable plane\'s node on the ecliptic (Souami & Souchay 2012)' },
      mainstreamAxialPrec:  { get: () => astro.knownValues.mainstreamAxialPrecKyr, render: (v) => `~${v}k`, unit: 'yr' },
      mainstreamPeriPrec:   { get: () => astro.knownValues.mainstreamPeriPrecKyr, render: (v) => `~${v}k`, unit: 'yr' },
      mainstreamObliqCycle: { get: () => astro.knownValues.mainstreamObliqCycleKyr, render: (v) => `~${v}k`, unit: 'yr' },
      mainstreamInclCycle:  { get: () => astro.knownValues.mainstreamInclCycleKyr, render: (v) => `~${v}k`, unit: 'yr' },
      mainstreamApsidalPrec: { get: () => astro.knownValues.mainstreamApsidalPrecKyr, render: (v) => `~${v}k`, unit: 'yr' },
      mainstreamObliqRange: {
        get: () => astro.knownValues.mainstreamObliqRangeMinDeg,
        render: (v) => `~${v}° to ~${astro.knownValues.mainstreamObliqRangeMaxDeg}°`,
      },
      mainstreamAxialPrecExact:  { get: () => dtl().certifiedAxialPrecessionJ2000Years(), render: (v) => `~${thousands(v)}`, unit: 'yr', note: 'the mainstream axial-precession period — 1,296,000″ / the IAU 2006 general precession p_A (the model’s own J2000 input since plan 09), DERIVED here, not typed beside it (was knownValues.mainstreamAxialPrecExactYr 25771)' },
      mainstreamPeriPrecExact:   { get: () => astro.knownValues.mainstreamPeriPrecExactYr, render: (v) => `~${thousands(v)}`, unit: 'yr' },
      mainstreamObliqCycleExact: { get: () => astro.knownValues.mainstreamObliqCycleExactYr, render: (v) => `~${thousands(v)}`, unit: 'yr' },
      mainstreamInclCycleExact:  { get: () => astro.knownValues.mainstreamInclCycleExactYr, render: (v) => `~${thousands(v)}`, unit: 'yr' },
      mainstreamApsidalPrecExact: { get: () => astro.knownValues.mainstreamApsidalPrecExactYr, render: (v) => `~${thousands(v)}`, unit: 'yr' },
    };
  })(),

  // ── Planet perihelion periods + J2000 eccentricities (11-2z) ────────────
  // Periods and rates from the chain (below); eccentricities from the
  // per-planet JPL DE440 J2000 elements (Earth from astro earthOrbital).
  ...(() => {
    const out = {};
    // The perihelion period and rate of each planet are THE CHAIN'S —
    // `<p>PeriPeriod` the perihelion period AGAINST THE EQUINOX OF DATE,
    // 1,296,000/(g + p_A) yr (the same quantity Earth's row has always
    // published — the of-date beat), `<p>PeriPeriodICRF` / `<p>IcrfPeriod` the
    // inertial period 1,296,000/|g| yr, `<p>PeriRate` the of-date rate in °/yr;
    // g the leading secular apsidal eigenfrequency (type A — bounded for every
    // planet, the quantity the deep-time chain and the climate lines ride),
    // p_A the J2000 general precession. The era window rate (1800–2100, 1PN)
    // is <p>PeriRateNowArcsecCy, Newtonian in <p>ModelBaseline. The notes below
    // say which of the two a page should quote; Neptune's window rate is
    // ill-conditioned (e = 0.011) and its secular mode is the only bounded
    // statement.
    const PERI_NOTE = (p) => `of-date perihelion period/rate: the chain's secular g (${chainArt().g[p].nearestLaskar.mode}, ${chainG(p).toFixed(4)} ″/yr) + the J2000 general precession; inertial twin <${p}PeriPeriodICRF>, era window <${p}PeriRateNowArcsecCy>`;
    for (const planet of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      const ofDateArcsecPerYr = () => chainG(planet) + pAJ2000ArcsecPerYr();
      out[`${planet}PeriPeriod`] = {
        get: () => 1296000 / ofDateArcsecPerYr(),
        render: (v) => thousands(Math.round(v)),
        unit: 'yr',
        note: PERI_NOTE(planet),
      };
      out[`${planet}PeriFormula`] = { get: () => `${chainArt().g[planet].nearestLaskar.mode} + p_A`, render: (v) => String(v), note: `the leading secular apsidal mode of the chain plus the J2000 general precession` };
      out[`${planet}PeriRate`] = {
        get: () => ofDateArcsecPerYr() / 3600,
        render: (v) => thousands(v, 6),
        unit: '°/yr',
        note: PERI_NOTE(planet),
      };
    }
    // Earth's perihelion-of-date period is the one-family route's beat.
    out.earthPeriRate = { get: () => 360 / oneYL().perihelionPrecessionYearsAtYear(2000), render: (v) => thousands(v, 6), unit: '°/yr', note: 'perihelion-of-date rate at J2000 — the of-date year laws’ beat' };
    out.earthPeriPeriod = { get: () => oneYL().perihelionPrecessionYearsAtYear(2000), render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'perihelion-of-date period at J2000 — the one-family route’s beat' };
    const eccSources = {
      mercury: () => C.planets.mercury.orbitalEccentricityJ2000,
      venus:   () => C.planets.venus.orbitalEccentricityJ2000,
      earth:   () => astro.earthOrbital.earthEccentricityJ2000,
      mars:    () => C.planets.mars.orbitalEccentricityJ2000,
      jupiter: () => C.planets.jupiter.orbitalEccentricityJ2000,
      saturn:  () => C.planets.saturn.orbitalEccentricityJ2000,
      uranus:  () => C.planets.uranus.orbitalEccentricityJ2000,
      neptune: () => C.planets.neptune.orbitalEccentricityJ2000,
    };
    for (const [planet, get] of Object.entries(eccSources)) {
      out[`${planet}EccJ2000`] = { get, render: (v) => Number(v).toFixed(5), note: 'JPL DE440 J2000 element' };
    }
    return out;
  })(),

  // ── The two-engine composed precession (doc 99 "one solar system") ──────
  // The W3 forward model as derived keys: Earth's PHYSICAL axial-precession
  // rate at age t is the two engines composed — engine K's spin ω(t) and
  // recession history a_m(t) carrying the lunar torque, engine D's side the
  // solar torque: ψ̇(t) = [ω(t)/ω₀]·(p_S + p_L·(a_m0/a_m(t))³) at μ = 1.
  // The composed rate IS the model's ψ̇(t) — ONE home
  // @essrt/physics/earth/precession-composed inside the deep-time factory,
  // read here through the Node engine (tools/lib/deep-time.js), the same
  // evaluator the hybrid precesses on and the paleo-anchors gate's
  // precArcsecPerYr rows check. Instrument twin:
  // tools/explore/w3-precession-crosscoupling.mjs.
  ...(() => {
    const composedAt = (ageMa) => dtl().meanLunisolarPrecessionRateArcsecPerYrAtAge(ageMa);
    const out = {
      earthPrecSolarShareJ2000Pct: { get: () => 100 * dtl().PRECESSION_SOLAR_SHARE_J2000, render: (v) => Number(v).toFixed(1), unit: '%', note: 'solar fraction of Earth’s J2000 precession torque, derived from the shared constants (the W3 split; the lunar part is the rest)' },
      // Four decimals, not one: the published comparison against IAU 2006's
      // 50.2880 ″/yr (5,028.796195″/cy, P03) turns on a 0.0007 % difference, which 50.3 cannot carry —
      // the website had to hard-code the rate to state it at all.
      // The IAU 2006 (P03, Hilton et al. 2006) general precession p_A as published: per Julian century and
      // per year — the model's J2000 input (astro-reference earthOrbital.generalPrecessionJ2000_arcsecPerYr),
      // so a page quoting the standard beside the model quotes ONE number twice; the website's hand-typed
      // 50.2875 / 50.2879 were a transcription slip and a truncation (TODO 2026-10-09).
      generalPrecessionIau2006ArcsecPerCy: { get: () => 100 * astro.earthOrbital.generalPrecessionJ2000_arcsecPerYr, render: (v) => thousands(v, 6), unit: '″/cy', note: 'IAU 2006 general precession in longitude p_A at J2000, 5,028.796195″ per Julian century (P03; Hilton et al. 2006) — the model’s input' },
      generalPrecessionIau2006ArcsecPerYr: { get: () => astro.earthOrbital.generalPrecessionJ2000_arcsecPerYr, render: (v) => Number(v).toFixed(4), unit: '″/yr', note: 'IAU 2006 general precession p_A per year, 50.2880 — the model’s J2000 precession rate IS this input (plan 09), so earthPrecRateJ2000ArcsecPerYr equals it exactly' },
      earthPrecRateJ2000ArcsecPerYr: { get: () => dtl().precessionRateJ2000ArcsecPerYr(), render: (v) => Number(v).toFixed(4), unit: '″/yr', note: 'the model’s J2000 axial-precession rate — 1,296,000/T_p(J2000), the certified year laws’ beat at 2000 (IAU 2006 50.2880)' },
      earthPrecSolarJ2000ArcsecPerYr: { get: () => dtl().precessionRateJ2000ArcsecPerYr() * dtl().PRECESSION_SOLAR_SHARE_J2000, render: (v) => Number(v).toFixed(4), unit: '″/yr',note: 'the solar torque’s share of the J2000 rate, f_S · ψ̇₀' },
      earthPrecLunarJ2000ArcsecPerYr: { get: () => dtl().precessionRateJ2000ArcsecPerYr() * (1 - dtl().PRECESSION_SOLAR_SHARE_J2000), render: (v) => Number(v).toFixed(4), unit: '″/yr',note: 'the lunar torque’s share of the J2000 rate, (1 − f_S) · ψ̇₀' },
    };
    for (const age of [650, 1400, 2460]) {
      out[`earthPrecComposed${age}MaArcsecPerYr`] = { get: () => composedAt(age), render: (v) => Number(v).toFixed(1), unit: '″/yr', note: `the precession RATE of date at ${age} Ma: ω(t) × (solar torque + lunar torque on the cited recession history) × cos ε̄(t)/cos ε̄(0) on the cited mean obliquity, μ = 1 — the model’s ψ̇(t)` };
      out[`earthPrecTorque${age}MaArcsecPerYr`] = { get: () => dtl().meanLunisolarTorqueRateArcsecPerYrAtAge(age), render: (v) => Number(v).toFixed(1), unit: '″/yr', note: `the precession CONSTANT of date at ${age} Ma as a rate on the J2000 obliquity — the spin and torque scaling alone (what the hybrid obliquity integration takes; the pre-§8 published rate)` };
      out[`earthMeanObliquityCited${age}MaDeg`] = { get: () => dtl().meanObliquityCitedDegAtAge(age), render: (v) => Number(v).toFixed(2), unit: '°', note: `the cited mean obliquity of date at ${age} Ma — Farhat et al. 2022’s own column of the Earth–Moon history (a Myr-scale mean; 23.25° at age 0), read as cos ε̄(t)/cos ε̄(0) on the precession rate` };
      out[`earthPrecObliquityFactor${age}MaPct`] = { get: () => 100 * (dtl().precessionObliquityFactorAtAge(age) - 1), render: (v) => Number(v).toFixed(2), unit: '%', note: `cos ε̄(t)/cos ε̄(0) − 1 at ${age} Ma — what the cited mean obliquity adds to the precession rate of date over the constant’s scaling` };
    }
    out.earthMeanObliquityCitedJ2000Deg = { get: () => dtl().meanObliquityCitedDegAtAge(0), render: (v) => Number(v).toFixed(2), unit: '°', note: 'the cited mean obliquity at age 0 (Farhat et al. 2022) — a Myr-scale MEAN of a secular solution, against the J2000 instant 23.44° the hybrid starts from; the rate’s factor is the RATIO cos ε̄(t)/cos ε̄(0), so the model keeps its own J2000 obliquity' };
    out.earthMeanObliquityCitedDevonianDeg = { get: () => dtl().meanObliquityCitedDegAtAge(380), render: (v) => Number(v).toFixed(2), unit: '°', note: 'the cited mean obliquity at the Devonian (380 Ma) — Farhat et al. 2022’s column' };
    /** the leg-1 referee at 650 Ma and the spin-only reading beside the composed one: ω(t)/ω₀ × p₀ — the law
     *  without the lunar torque's growth and the obliquity factor (the paper's "pure spin scaling") */
    out.wuPrecession650MaArcsecPerYr = { get: () => 67.64, render: (v) => Number(v).toFixed(2), unit: '″/yr', note: 'Wu et al. 2024 (sciadv.ado2412): the cyclostratigraphic precession constant inferred at 650 Ma — a citation value, the leg-1 referee' };
    out.earthPrecSpinOnly650MaArcsecPerYr = { get: () => dtl().precessionRateJ2000ArcsecPerYr() * dtl().meanLodSecondsAtAge(0) / dtl().meanLodSecondsAtAge(650), render: (v) => Number(v).toFixed(1), unit: '″/yr', note: 'p₀ scaled by the spin alone, ω(650 Ma)/ω₀ on the chain\'s LOD — no lunar-torque growth, no obliquity factor' };
    /** The two percentages are read beside their PRINTED operands ("70.0″/yr against 67.64", "59.2″/yr"), so each is
     *  computed from the operand AS RENDERED and shown to one decimal: the printed pair reproduces the printed percentage
     *  by construction. An integer computed from the unrounded rate failed this when 3.52 % rounded up while the printed
     *  70.0/67.64 read 3.49 % (the shortfall alike: 12.52 against the printed 12.48). */
    const printedRateArcsecPerYr = (/** @type {string} */ key) => registryNumber(out[key].render(out[key].get()));
    out.earthPrecSpinOnlyShortfall650MaPct = { get: () => 100 * (1 - printedRateArcsecPerYr('earthPrecSpinOnly650MaArcsecPerYr') / 67.64), render: (v) => Number(v).toFixed(1), unit: '%', note: 'how far the spin-only rate falls short of Wu 2024\'s 650 Ma constant — on the rate as PRINTED (earthPrecSpinOnly650MaArcsecPerYr), one decimal, so the printed pair reproduces it' };
    out.earthPrecComposedVsWu650MaPct = { get: () => 100 * (printedRateArcsecPerYr('earthPrecComposed650MaArcsecPerYr') / 67.64 - 1), render: (v) => Number(v).toFixed(1), unit: '%', note: 'the composed precession rate of date at 650 Ma against Wu 2024\'s cyclostratigraphic constant, (ψ̇(650 Ma)/67.64 − 1) × 100 — leg 1\'s headline margin (the abstract\'s "to within"), on the rate as PRINTED (earthPrecComposed650MaArcsecPerYr), one decimal, so the printed pair reproduces it' };
    out.earthPrecObliquityFactorDevonianPct = { get: () => 100 * (dtl().precessionObliquityFactorAtAge(380) - 1), render: (v) => Number(v).toFixed(2), unit: '%', note: 'cos ε̄(t)/cos ε̄(0) − 1 at the Devonian — what the cited mean obliquity adds to the precession rate of date' };
    return out;
  })(),

  // ── The lunisolar clock's ratios ────────────────────────────────────────
  // Spoken in periods and ratios — no unit, no integer. T_p is the PUBLISHED
  // of-date precession period (the one-family route, ≈ 25,771.6 at J2000 —
  // the model's one J2000 reading). T_aps/T_p (the apsidal period — the ONE
  // movement's own apsidal rate of date, the SAME helper the Prec. cell and
  // the one-family anomalistic use) and T_peri/T_p with
  // T_peri = 1/(1/T_p + 1/T_aps) the perihelion-of-date period (frame
  // arithmetic at every epoch). The wander keys are the owner's by-hand
  // finding, measured: over ±26 kyr the ratio is nowhere pinned.
  ...(() => {
    // T_aps: the ONE movement's own apsidal period of date (anom/(anom − sid)
    // of the one family — the scene's perihelion; year-lengths.cjs), Julian years.
    const tApsYr = (y) => oneYL().inclinationPrecessionYearsAtYear(y);
    const tPYr = (y) => oneYL().axialPrecessionYearsAtYear(y);   // the published of-date T_p (S5), Julian years
    const apsPerPrec = (y) => tApsYr(y) / tPYr(y);
    const periPerPrec = (y) => { const tp = tPYr(y), ta = tApsYr(y); return (1 / (1 / tp + 1 / ta)) / tp; };
    let wander = null;
    const wanderScan = () => {
      if (!wander) {
        let mn = Infinity, mx = -Infinity, mnYr = 0, mxYr = 0;
        for (let y = -26000; y <= 26000; y += 500) { const r = apsPerPrec(y); if (r < mn) { mn = r; mnYr = y; } if (r > mx) { mx = r; mxYr = y; } }
        wander = { mn, mx, mnYr, mxYr };
      }
      return wander;
    };
    return {
      lunisolarPeriodJ2000Yr: { get: () => tPYr(2000), render: (v) => thousands(v, 1), unit: 'yr', note: 'the lunisolar precession period T_p at J2000, JULIAN years — the model’s ONE J2000 precession reading (the of-date year laws’ beat ≡ 360°/the frame’s rate per Julian year ≡ the composed clock’s anchor; IAU 25,771.6)' },
      lunisolarApsidalPerPrecessionJ2000: { get: () => apsPerPrec(2000), render: (v) => Number(v).toFixed(3), note: 'T_aps/T_p at J2000 — the perihelion’s period against the stars (the ONE movement’s own apsidal rate of date, the scene’s perihelion) in of-date precession periods; a J2000 reading, not a law' },
      lunisolarPeriOfDatePerPrecessionJ2000: { get: () => periPerPrec(2000), render: (v) => Number(v).toFixed(4), note: 'T_peri/T_p at J2000, T_peri = 1/(1/T_p + 1/T_aps) the perihelion-of-date period (equinox precession + inertial perihelion motion — frame arithmetic at every epoch)' },
      lunisolarApsidalPerPrecessionWanderMin: { get: () => wanderScan().mn, render: (v) => Number(v).toFixed(2), note: 'minimum of T_aps/T_p over ±26 kyr (500-yr scan) — the ratio is not pinned' },
      lunisolarApsidalPerPrecessionWanderMax: { get: () => wanderScan().mx, render: (v) => Number(v).toFixed(2), note: 'maximum of T_aps/T_p over ±26 kyr (500-yr scan)' },
      lunisolarTorqueConstantJ2000ArcsecPerYr: { get: () => (1296000 / tPYr(2000)) / Math.cos((astro.earthOrbital.obliquityJ2000_deg * Math.PI) / 180), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the hybrid’s precession constant α = p₀ / cos ε₀ (p₀ = 1,296,000/T_p(J2000), the derived rate); literature ≈ 54.9' },
    };
  })(),

  // ── Engine-D secular frequencies (Batch D: P1b of the restatement) ──────
  // The A/B-typed keys read data/nbody-secular-frequencies.json — the
  // governed artifact written by tools/verify/nbody-secular.js (--write)
  // from the model's own WH+NAFF pipeline (1PN on; g = leading ecliptic
  // z-mode, s = leading INVARIABLE ζ mode; Laskar 2004 labels are reference
  // only). The derived relativistic supplement's ONE home is
  // <p>PeriAnomalyGrArcsecCy (the P1 projection group below); the generator
  // re-derives the same formula only as the P8b closure assertion.
  ...(() => {
    const nsf = () => rd('data/nbody-secular-frequencies.json');
    const planets8 = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    const out = {};
    for (const p of planets8) {
      out[`${p}PeriFreqArcsecPerYr`] = {
        get: () => nsf().g[p].arcsecPerYr,
        render: (v) => Number(v).toFixed(3),
        unit: '″/yr',
        note: 'type A — engine-D long-term apsidal frequency (leading z-mode, 1-Myr WH+NAFF, 1PN on); the artifact records the nearest Laskar 2004 g-mode (Earth and Uranus lead with g5, not their own mode)',
      };
      out[`${p}NodeFreqArcsecPerYr`] = {
        get: () => nsf().s[p].arcsecPerYr,
        render: (v) => Number(v).toFixed(3),
        unit: '″/yr',
        note: 'type A — engine-D long-term nodal frequency (leading ζ-mode, invariable plane, 1-Myr WH+NAFF); nearest Laskar 2004 s-mode in the artifact (Jupiter’s own s5 ≡ 0 by definition of the plane)',
      };
      out[`${p}PeriRateNowArcsecCy`] = {
        get: () => nsf().windowRatesArcsecCy.gr[p],
        render: (v) => (v >= 0 ? '' : '−') + thousands(Math.abs(v), 1),
        unit: '″/cy',
        note: 'type B — engine-D mean ecliptic dϖ/dt over 1800–2100 (1PN on), the present-epoch window rate',
      };
    }
    return out;
  })(),

  // ── Engine-D chain elements of date at J2000 (K7: the element-set keys) ─
  // Evaluated by the SHIPPED evaluator over the embedded governed artifact
  // (@essrt/physics/planets/keplerian-chain + chain-artifact) — the same
  // numbers the simulator panels and the website calculator display at
  // year 2000. Of-date values AT J2000, not catalog inputs (compare the
  // …J2000Full catalog family below). Inv-plane pair = the ENGINE'S OWN
  // banked invariable plane (K5c s-frame).
  ...(() => {
    let cache = null;
    const el = (p) => {
      if (!cache) {
        const KC = require(join(ROOT, 'packages', 'physics', 'src', 'planets', 'keplerian-chain.cjs'));
        const ART = require(join(ROOT, 'packages', 'physics', 'src', 'planets', 'chain-artifact.js')).CHAIN_ARTIFACT;
        const chains = KC.buildPlanetChainsFromArtifactData(ART);
        cache = { KC, chains, ART };
      }
      return cache.KC.computePlanetElementsAtYear(2000, cache.chains[p], cache.chains);
    };
    const planets8 = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    const out = {};
    for (const p of planets8) {
      out[`${p}ChainEccJ2000`] = { get: () => el(p).e, render: (v) => Number(v).toFixed(6), note: 'engine-D chain eccentricity of date at J2000 (dimensionless)' };
      out[`${p}ChainPeriLongJ2000Deg`] = { get: () => el(p).lonPeriEclipticDeg, render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'engine-D chain ecliptic longitude of perihelion of date at J2000' };
      out[`${p}ChainInclEclJ2000Deg`] = { get: () => el(p).inclEclipticDeg, render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'engine-D chain inclination to the ecliptic, of date at J2000' };
      out[`${p}ChainAscNodeEclJ2000Deg`] = { get: () => el(p).ascNodeEclipticDeg, render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'engine-D chain ascending node on the ecliptic, of date at J2000' };
      out[`${p}ChainInclInvJ2000Deg`] = { get: () => el(p).inclInvPlaneDeg, render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'engine-D chain inclination to the engine’s own invariable plane (K5c), of date at J2000' };
      out[`${p}ChainAscNodeInvJ2000Deg`] = { get: () => el(p).ascNodeInvPlaneDeg, render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'engine-D chain node on the engine’s own invariable plane (K5c s-frame; node origin = ecliptic-X projected into the plane), of date at J2000' };
      out[`${p}ChainAscNodeInvSSJ2000Deg`] = { get: () => convertToSS(el(p).ascNodeInvPlaneDeg), render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'engine-D chain node on the engine’s own invariable plane, of date at J2000, expressed in the Souami & Souchay (2012) longitude origin (the inv plane’s ascending node on the ICRF equator) via the DERIVED conversion — zero fitted constants (inv-plane-frame.cjs)' };
    }
    const art = () => {
      el('earth');   // ensure cache
      return cache.ART.invariablePlane;
    };
    const originSS = () => {
      const IPF = require(join(ROOT, 'packages', 'physics', 'src', 'planets', 'inv-plane-frame.cjs'));
      return IPF.computeEquatorNodeOriginSFrameDeg(art(), astro.earthOrbital.obliquityJ2000_deg);
    };
    const convertToSS = (sFrameDeg) => (((sFrameDeg - originSS()) % 360) + 360) % 360;
    out.invPlaneNodeOriginSFrameDeg = { get: () => originSS(), render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'the S&S (2012) longitude origin — the invariable plane’s ascending node on the ICRF equator — expressed as an engine s-frame longitude; DERIVED from the banked plane + the J2000 mean obliquity (reproduces S&S’s published node RA 3°51′9.4″ to 0.4 mdeg)' };
    out.invPlaneInclEngineDeg = { get: () => art().inclEclipticDeg, render: (v) => Number(v).toFixed(5), unit: 'deg', note: 'the ENGINE’S OWN invariable plane: inclination to ecliptic J2000 (banked from the J2000-seed total angular momentum; S&S 2012 give 1.5787 as the external reference)' };
    out.invPlaneNodeEngineDeg = { get: () => art().ascNodeEclipticDeg, render: (v) => Number(v).toFixed(4), unit: 'deg', note: 'the ENGINE’S OWN invariable plane: node on the ecliptic (banked, K5c; S&S 2012 give 107.58 as the external reference)' };
    return out;
  })(),

  // ── The residual spectra sweep (plan 32, doc 112) ──────────────────────────
  // Reads data/residual-spectrum-sweep.json — the governed artifact written by
  // tools/explore/residual-spectra/write-sweep.mjs --write: every residual series the model
  // produces against an external record through one spectral harness, the probes that read its
  // lines, and the decision's counts. PUBLISHED research content: what stands and what does not.
  ...(() => {
    const sw = () => rd('data/residual-spectrum-sweep.json');
    return {
      residualSweepSeriesCount: { get: () => sw().decision.seriesAnalysed, render: (v) => String(v), note: 'the residual series analysed by the plan-32 sweep (ΔT, LR04, the paleo anchors, the Sun and its cardinal instants against Horizons, the lunar canon, La2004)' },
      residualSweepLinesAboveFloor: { get: () => sw().decision.linesAboveRedNoiseFloor, render: (v) => String(v), note: 'spectral lines above the red-noise p < 0.01 floor across the sweep, span-scale families excluded' },
      residualSweepLinesNamed: { get: () => sw().decision.linesNamedByAnArgumentOrTone, render: (v) => String(v), note: 'of those, the lines a named astronomical argument or a primary-family mixing tone accounts for within half the resolution' },
      residualSweepSurvivorsWithoutPhysics: { get: () => sw().decision.survivorsWithoutExternalPhysicsInTwoSeries, render: (v) => String(v), note: 'the pre-registered criterion: a line without external physics standing in two independent series — none' },
      lunarCanonNodeTermCorrelation: { get: () => sw().probes.lunarNode.onNodeDistance.r, render: (v) => Number(v).toFixed(2), note: 'the correlation of the lunar canon\'s dynamical-time timing residual with the eclipse\'s node distance — the opposition-versus-greatest-eclipse definition term' },
      lunarCanonNodeTermSlopeMinPerDeg: { get: () => sw().probes.lunarNode.onNodeDistance.slope, render: (v) => Number(v).toFixed(2), unit: 'min/°', note: 'its slope: minutes of timing residual per degree of node distance' },
      lunarCanonTimingSdTDMin: { get: () => sw().probes.lunarNode.sdTDMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the lunar canon\'s timing residual in dynamical time (canon TD − model TT) at the OPPOSITION instant the finder bisects first — the pre-follow-up instant, kept on every event as jdOpposition; sd over 12,064 eclipses' },
      lunarCanonTimingSdGreatestMin: { get: () => sw().probes.lunarGreatest.sdTDMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the same at the finder\'s shipped instant — greatest eclipse (the least distance from the shadow axis) since the plan-32 follow-up' },
      lunarCanonGreatestNodeTermMin: { get: () => sw().probes.lunarGreatest.fiveTerm.coefficients.sin2F, render: (v) => Number(v).toFixed(2), unit: 'min', note: 'the node term (sin 2F) left in the shipped instant\'s residual — the definition term removed' },
      lunarCanonGreatestAnomalyTermMin: { get: () => sw().probes.lunarGreatest.anomalyTwoTerm.amplitudeMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the direct anomaly term (cos M′, sin M′) of the shipped instant\'s residual over −1999…3000 — the model\'s M′ phase against the ephemeris\'s — the line that stood before the ϖ/Ω completion (plan 32 follow-up step B)' },
      lunarCanonGreatestRemainderMin: { get: () => sw().probes.lunarGreatest.anomalyTwoTerm.sdAfterMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the shipped instant\'s residual after that pair — the finder\'s own remainder against the canon' },
      lunarCanonTimingSdAfterNodeTermMin: { get: () => sw().probes.lunarNode.sdAfterSin2FMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the same after the node-distance (sin 2F) term alone' },
      lunarCanonTimingSdAfterFiveTermMin: { get: () => sw().probes.lunarNode.fiveTerm.sdAfterMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the same after the five-term fit (the node term, its anomaly sidebands and the direct anomaly phase) — the finder\'s own remainder' },
      lunarCanonFiveTermRemainderFmcLineMin: { get: () => sw().series['lunar-canon-TD-opposition-five-term-removed'].lines[0].amplitude, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the full-moon-cycle line left in the opposition instant\'s five-term remainder — the anomaly term\'s growth with age, which one span-wide coefficient cannot remove' },
      lunarCanonNodeTermFittedMin: { get: () => sw().probes.lunarNode.fiveTerm.coefficients.sin2F, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the node term\'s coefficient in the five-term fit (minutes per unit sin 2F)' },
      lunarCanonNodeTermPredictedMin: { get: () => sw().probes.lunarNode.fiveTerm.predicted.slopeMinPerSin2F, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the coefficient the shadow geometry predicts for the greatest-eclipse offset: −i²Ḟ/2λ̇²' },
      lunarCanonDirectAnomalyTermMin: { get: () => sw().probes.lunarNode.fiveTerm.directAnomalyAmplitudeMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the direct anomaly term (cos M′, sin M′) of the canon − model timing residual over −1999…3000 — the full-moon-cycle line; zero by the geometry, it is the model\'s M′ phase against the ephemeris\'s' },
      lunarArgumentMpAheadAtMinus1500Deg: { get: () => sw().probes.lunarArguments.find((r) => r.year === -1500).modelMinusPolynomialArcsec.Mp / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the model\'s lunar mean anomaly M′ ahead of the Meeus/ELP polynomial at −1500' },
      lunarArgumentMpAheadAtMinus3000Deg: { get: () => sw().probes.lunarArguments.find((r) => r.year === -3000).modelMinusPolynomialArcsec.Mp / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the same at −3000' },
      lunarArgumentMpAheadAtMinus584Deg: { get: () => sw().probes.lunarArguments.find((r) => r.year === -584).modelMinusPolynomialArcsec.Mp / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the same at −584 (the eclipse audit\'s reference instant; doc 66\'s drift row)' },
      lunarArgumentMpAheadAtMinus135Deg: { get: () => sw().probes.lunarArguments.find((r) => r.year === -135).modelMinusPolynomialArcsec.Mp / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the same at −135 (doc 66\'s drift row)' },
      lunarCanonModelAnomalyTermMinus1000To0Min: { get: () => sw().probes.lunarThirdInstrument.byEra.find((e) => e.era[0] === -1000).modelMinusMeeus.coefficients.cosMp, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the cos M′ coefficient of (model opposition TT − Meeus Ch. 49 full moon TD) over −1000…0 — the model\'s M′ phase against the ephemeris\'s, in eclipse timing' },
      lunarCanonModelAnomalyTermMinus1999ToMinus1000Min: { get: () => sw().probes.lunarThirdInstrument.byEra.find((e) => e.era[0] === -1999).modelMinusMeeus.coefficients.cosMp, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the same over −1999…−1000' },
      lunarArgumentFAheadAtMinus584Deg: { get: () => sw().probes.lunarArguments.find((r) => r.year === -584).modelMinusPolynomialArcsec.F / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the model\'s argument of latitude F against the Meeus/ELP polynomial at −584' },
      lunarPerigeeTailShareAtMinus1500: { get: () => sw().probes.lunarArguments.find((r) => r.year === -1500).shareOfTailCarried.perigee, render: (v) => Number(v).toFixed(2), note: 'the share of the ephemeris polynomial\'s T³+T⁴ tail in the lunar perigee longitude the model\'s apsidal chain carries at −1500 (1 = the polynomial)' },
      lunarNodeTailShareAtMinus1500: { get: () => sw().probes.lunarArguments.find((r) => r.year === -1500).shareOfTailCarried.node, render: (v) => Number(v).toFixed(2), note: 'the same for the node longitude' },
      lunarCompletionFrozenLpPastDeg: { get: () => sw().probes.lunarCompletionSaturation.past.lpDeg, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the L′ secular-ë completion carrier\'s frozen offset beyond the taper edge, past side' },
      lunarCompletionFrozenLpFutureDeg: { get: () => sw().probes.lunarCompletionSaturation.future.lpDeg, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the same, future side' },
      lunarCompletionFrozenPerigeePastDeg: { get: () => sw().probes.lunarCompletionSaturation.past.perigeeDeg, render: (v) => Number(v).toFixed(0), unit: '°', note: 'the perigee ϖ completion\'s frozen offset beyond the taper edge, past side (L′\'s scaled by K_W/K_PL)' },
      lunarCompletionFrozenPerigeeFutureDeg: { get: () => sw().probes.lunarCompletionSaturation.future.perigeeDeg, render: (v) => Number(v).toFixed(0), unit: '°', note: 'the same, future side' },
      lunarCompletionFrozenNodePastDeg: { get: () => sw().probes.lunarCompletionSaturation.past.nodeDeg, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the node Ω completion\'s frozen offset beyond the taper edge, past side' },
      lunarCompletionFrozenNodeFutureDeg: { get: () => sw().probes.lunarCompletionSaturation.future.nodeDeg, render: (v) => Number(v).toFixed(1), unit: '°', note: 'the same, future side' },
      residualSweepLinesStandingWithPhysics: { get: () => sw().decision.linesStandingWithNamedPhysics.length, render: (v) => String(v), note: 'lines standing against their record with physics the instruments do not supply, one series each — none since the ϖ/Ω completion closed the lunar canon\'s full-moon-cycle line' },
      residualSweepLinesClosedByTheFollowUp: { get: () => (sw().decision.closedByTheFollowUp || []).length, render: (v) => String(v), note: 'lines that stood with named physics and were closed by a follow-up — the lunar canon\'s full-moon-cycle line, closed by the ϖ/Ω secular completion (plan 32 follow-up step B)' },
      lunarCanonGreatestAnomalyTermBeforeCompletionMin: { get: () => ((sw().decision.closedByTheFollowUp || sw().decision.linesStandingWithNamedPhysics)[0] || {}).amplitudeBeforeTheCompletionMin, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the shipped instant\'s direct anomaly term as it stood before the ϖ/Ω completion — the sweep\'s record of the line that stood' },
      lunarArgumentMpAheadAtMinus1500DegBeforeCompletion: { get: () => ((sw().decision.closedByTheFollowUp || sw().decision.linesStandingWithNamedPhysics)[0] || {}).modelMinusPolynomialMpArcsecBefore['-1500'] / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the model\'s M′ ahead of the Meeus/ELP polynomial at −1500 as it stood before the ϖ/Ω completion — the sweep\'s record' },
      lunarArgumentMpAheadAtMinus3000DegBeforeCompletion: { get: () => ((sw().decision.closedByTheFollowUp || sw().decision.linesStandingWithNamedPhysics)[0] || {}).modelMinusPolynomialMpArcsecBefore['-3000'] / 3600, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the same at −3000' },
      cardinalGateInterpolationLineMin: { get: () => sw().probes.cardinal.interpolation.cubic4.amplitudesMin.dAlias, render: (v) => Number(v).toFixed(2), unit: 'min', note: 'the 2.715-yr line in the cardinal-instant comparison with the gate\'s cubic crossing (the Moon\'s elongation aliased by the yearly sampling)' },
      cardinalGateInterpolationLineDewobbledMin: { get: () => sw().probes.cardinal.interpolation.cubic4Dewobbled.amplitudesMin.dAlias, render: (v) => Number(v).toFixed(2), unit: 'min', note: 'the same line with the barycentre wobble removed before the interpolation — the line is the gate\'s' },
      josePairRefitLineSeconds: { get: () => sw().series['deltaT-spline-refit-bond+hallstatt'].lines[0].amplitude, render: (v) => Number(v).toFixed(0), unit: 's', note: 'the strongest line of the SMH2016 spline residual re-fitted without the Jose pair' },
      josePairRefitLineFirstHalfSeconds: { get: () => sw().series['deltaT-spline-refit-bond+hallstatt'].lines[0].amplitudeFirstHalf, render: (v) => Number(v).toFixed(0), unit: 's', note: 'that line in the first half of the record (−720…645)' },
      josePairRefitLineSecondHalfSeconds: { get: () => sw().series['deltaT-spline-refit-bond+hallstatt'].lines[0].amplitudeSecondHalf, render: (v) => Number(v).toFixed(0), unit: 's', note: 'and in the second (645…2010) — an episode, not a line' },
      lr04ResidualToneKyr: { get: () => sw().series['lr04-post-mpt'].lines[0].periodYears, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the strongest LR04 residual peak in the post-MPT window — the obliquity − eccentricity difference tone' },
      lr04ResidualToneSharePct: { get: () => 100 * sw().series['lr04-post-mpt'].lines[0].power, render: (v) => Number(v).toFixed(0), unit: '%', note: 'its share of the post-MPT residual variance' },
      la2004PrecessionRateDriftArcsecPerYr: { get: () => sw().series['la2004-perihelion'].trend.slope / 1000, render: (v) => Number(v).toFixed(4), unit: '″/yr', note: 'the linear drift of the perihelion of date against La2004 over −10 Myr…0 — the precession-rate difference between La2004\'s tidal model and the composed law on the cited history' },
    };
  })(),

  // ── Scene-vs-JPL published comparison (K6/K7 verdict keys) ──────────────
  // Reads data/chain-vs-jpl-rms.json — the governed artifact banked by
  // tools/verify/measure-rms-by-epoch.js --write (joint RA+Dec RMS,
  // of-date frame, verify-pipeline Step-10 metric). PUBLISHED model
  // content: agreement and divergence are both reported, never tuned.
  ...(() => {
    const cj = () => rd('data/chain-vs-jpl-rms.json');
    const out = {};
    for (const p of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${p}ChainVsJplRms2000sArcsec`] = {
        get: () => cj().perTarget[p].refRmsArcsec,
        render: (v) => Number(v).toFixed(1), unit: '″',
        note: 'the rendered chain planet vs the JPL Horizons cache, joint RA+Dec RMS over 2000–2099 (published comparison, never tuned)',
      };
      const earliest = () => {
        const b = cj().perTarget[p].buckets;
        const label = Object.keys(b).find((k) => k !== '<1600') || Object.keys(b)[0];
        return { label, rms: b[label].rmsArcsec };
      };
      out[`${p}ChainVsJplRmsEarliestArcsec`] = {
        get: () => earliest().rms,
        render: (v) => Number(v).toFixed(1), unit: '″',
        note: 'the rendered chain planet vs the JPL Horizons cache over its earliest full cache century — the extrapolation end (published comparison, never tuned)',
      };
      out[`${p}ChainVsJplRmsEarliestWindow`] = {
        get: () => earliest().label,
        render: (v) => String(v).replace('-', '–'),
        note: 'the century window the …EarliestArcsec key measures (cache coverage varies per planet)',
      };
    }
    out.moonVsJplRms2000sArcsec = {
      get: () => cj().perTarget.moon.refRmsArcsec,
      render: (v) => Number(v).toFixed(1), unit: '″',
      note: 'the rendered Moon (engine-K lunar series) vs the JPL Horizons cache, joint RA+Dec RMS over 2000–2099',
    };
    // The paper's "every target inside 0.012° across 1800–2100" (abstract, §1.4, §8.6; the website's index and
    // Moon-and-planets twins) as a RECORDED number: the worst joint RA+Dec RMS over the eight rendered targets and
    // the three century buckets 1800–1899, 1900–1999, 2000–2099 of the same artifact (plan 48 phase 4 — the sentence
    // had been typed with no key; the artifact carries no joint window, so the bound is the worst century bucket).
    const worst = () => {
      let w = { rmsDeg: 0, rmsArcsec: 0, target: '', window: '' };
      for (const [t, o] of Object.entries(cj().perTarget)) for (const b of ['1800-1899', '1900-1999', '2000-2099']) {
        const r = o.buckets[b];
        if (r && r.rmsDeg > w.rmsDeg) w = { rmsDeg: r.rmsDeg, rmsArcsec: r.rmsArcsec, target: t, window: b.replace('-', '–') };
      }
      return w;
    };
    out.chainVsJplWorstCenturyRmsDeg1800to2099 = { get: () => worst().rmsDeg, render: (v) => Number(v).toFixed(3), unit: '°', note: 'the worst joint RA+Dec RMS of any rendered target (the seven chain planets and the Moon) in any century bucket of 1800–2099 against the JPL Horizons cache — the recorded form of "every target inside 0.012° across 1800–2100"; which target and century: chainVsJplWorstCenturyRms1800to2099Target / …Window' };
    out.chainVsJplWorstCenturyRmsArcsec1800to2099 = { get: () => worst().rmsArcsec, render: (v) => Number(v).toFixed(1), unit: '″', note: 'the same in arcseconds' };
    out.chainVsJplWorstCenturyRms1800to2099Target = { get: () => worst().target, render: planetName, note: 'the target that sets chainVsJplWorstCenturyRmsDeg1800to2099 (rendered as a proper name: the prose capitalises the planets)' };
    out.chainVsJplWorstCenturyRms1800to2099Window = { get: () => worst().window, render: (v) => String(v), note: 'the century bucket that sets chainVsJplWorstCenturyRmsDeg1800to2099' };
    return out;
  })(),

  // ── The deep-time metronome verdict (engine-switch Stage B, T5c) ────────
  // Reads data/nbody-deep-secular-modes.json — the governed ±10-Myr deep
  // mode table banked by tools/verify/deep-secular-modes.js --write. The
  // engine's OWN dynamics (JPL seed, zero fitted constants) must carry the
  // 405-kyr long-eccentricity metronome; La2004 values are theory reference
  // labels, and the falsification criterion keeps the ROCK 405.6 kyr.
  ...(() => {
    const dm = () => rd('data/nbody-deep-secular-modes.json');
    return {
      earthDeepBeatPeriodKyr: {
        get: () => dm().verdict.strongestBeatPeriodKyr,
        render: (v) => Number(v).toFixed(1), unit: 'kyr',
        note: 'the STRONGEST eccentricity beat of the engine’s own ±10-Myr Earth z (g2−g5 class) — the deep-time metronome, from gravity alone (T5c PASS window 395–415)',
      },
      earthDeepBeatLa2004PeriodKyr: {
        get: () => dm().verdict.la2004BeatPeriodKyr,
        render: (v) => Number(v).toFixed(1), unit: 'kyr',
        note: 'the same beat from La2004 Table-3 g2−g5 (THEORY reference label, never an input)',
      },
      earthDeepBeatRockKyr: {
        get: () => dm().verdict.rockMetronomeKyr,
        render: (v) => Number(v).toFixed(1), unit: 'kyr',
        note: 'the rock-record long-eccentricity metronome — the OBSERVED reference the falsification criterion keeps (plan-04 leg; the engine value reproduces it, never replaces it)',
      },
      earthDeepBeatCompanion124Kyr: {
        get: () => dm().verdict.companion124Kyr,
        render: (v) => Number(v).toFixed(1), unit: 'kyr',
        note: 'the ~124-kyr companion line of the deep e-spectrum (g4−g2 class), present and correctly ranked',
      },
      earthDeepBeatCompanion95Kyr: {
        get: () => dm().verdict.companion95Kyr,
        render: (v) => Number(v).toFixed(1), unit: 'kyr',
        note: 'the ~95-kyr companion line of the deep e-spectrum (g4−g5 class), present and correctly ranked',
      },
      earthDeepG5ArcsecPerYr: {
        get: () => dm().verdict.earthLeadingModesArcsecPerYr[0],
        render: (v) => Number(v).toFixed(4), unit: '″/yr',
        note: 'Earth deep z leading mode (g5, Jupiter’s term) from the ±10-Myr NAFF — La2004 gives 4.2575 (theory label)',
      },
      earthDeepG2ArcsecPerYr: {
        get: () => dm().verdict.earthLeadingModesArcsecPerYr[1],
        render: (v) => Number(v).toFixed(4), unit: '″/yr',
        note: 'Earth deep z second mode (g2, Venus’s term) — La2004 gives 7.452, La2010a 7.453 (theory labels); the point-mass run read 7.4230, and the shipped run’s lunar quadrupole + asteroids close that 0.029 ″/yr gap (doc 109 §17)',
      },
      deepRunSpanYears: {
        get: () => dm().meta.spanYears,
        render: (v) => String(v), unit: 'yr',
        note: 'total span of the deep N-body run behind the metronome verdict (±10 Myr, WH order-2, dt 2 d, 1PN)',
      },
      deepRunConservationMaxDE: {
        get: () => dm().meta.conservationMaxDE,
        render: (v) => Number(v).toExponential(1),
        note: 'max |ΔE/E| of the deep run — the symplectic-bound diagnostic',
      },
    };
  })(),

  // ── The Stage-C obliquity hybrid (engine-switch record, K8b-3 opener) ───
  // Reads data/obliquity-hybrid-verdict.json — banked by
  // tools/verify/obliquity-hybrid.js --write from the one-home lab: ε(t)
  // from the averaged precession equation, orbit plane from engine D's deep
  // ζ-modes, ONE anchor α = p₀/cos ε₀, zero fitted constants. La2004 is a
  // THEORY reference label.
  ...(() => {
    const oh = () => rd('data/obliquity-hybrid-verdict.json');
    return {
      epsHybridRateJ2000ArcsecCy: {
        get: () => oh().verdict.rateEraArcsecPerCy,
        render: (v) => Number(v).toFixed(2), unit: '″/cy',
        note: 'dε/dt at J2000 DERIVED by the hybrid (engine-D ζ-modes + the p₀ anchor, zero fitted constants; the era ζ-tier, where J2000-local quantities live) — the quantity the shipped scene A-solve TARGETS',
      },
      epsHybridIauRateArcsecCy: {
        get: () => oh().verdict.iauRateArcsecPerCy,
        render: (v) => Number(v).toFixed(2), unit: '″/cy',
        note: 'the IAU obliquity-rate reference beside the derived value (astro-reference home)',
      },
      epsHybridAlphaArcsecPerYr: {
        get: () => oh().verdict.alphaArcsecPerYr,
        render: (v) => Number(v).toFixed(3), unit: '″/yr',
        note: 'the precession constant α = p₀/cos ε₀ — the hybrid’s single anchor (literature ~54.9)',
      },
      epsHybridBeatKyr: {
        get: () => oh().verdict.beatKyr,
        render: (v) => Number(v).toFixed(1), unit: 'kyr',
        note: 'the dominant obliquity beat |ψ̇| − |s₃| derived by the hybrid, produced natively',
      },
      epsHybridEraRms13KyrArcsec: {
        get: () => oh().verdict.windowsEra['13'].hybridRmsArcsec,
        render: (v) => Number(v).toFixed(0), unit: '″',
        note: 'hybrid ε vs La2004 over 0–13 kyr (the era ζ-slice of the two-tier verdict)',
      },
      epsModeTableRms13KyrArcsec: {
        get: () => oh().verdict.windowsEra['13'].modeTableRmsArcsec,
        render: (v) => Number(v).toFixed(0), unit: '″',
        note: 'the same hybrid ε integration on the bare model\'s 18-mode ζ table (no series artifact — the series-less configuration) vs La2004 over the same 0–13 kyr window — the budget the series-driven ε beats (the verdict REFUSES otherwise)',
      },
      epsHybridDeepRms1MyrArcsec: {
        get: () => oh().verdict.windowsFull['1000'].hybridRmsArcsec,
        render: (v) => Number(v).toFixed(0), unit: '″',
        note: 'hybrid ε vs La2004 over the full megayear (the deep ζ-table tier) — a flat error profile where the fitted law decorrelates',
      },
      epsHybridDeepCorr1Myr: {
        get: () => oh().verdict.windowsFull['1000'].hybridCorr,
        render: (v) => Number(v).toFixed(3),
        note: 'hybrid-vs-La2004 correlation over the full megayear (the same hybrid on the 18-mode table reads lower there)',
      },
    };
  })(),

  // ── The deep-source insolation features (Stage C-2) ─────────────────────
  // Reads data/insolation-stability-deep-results.json — the stability/null
  // instrument run on data/insolation-features-deep.csv (hybrid ε + deep
  // z/ζ + the physical of-date climatic precession). Published BESIDE the
  // earlier model-e(t) record (insolStab*Model keys), never over it.
  ...(() => {
    const sd = () => rd('data/insolation-stability-deep-results.json');
    return {
      insolStabEccMinDeep: {
        get: () => sd().ecc_range_model_0_5320kyr[0],
        render: (v) => Number(v).toFixed(5),
        note: 'the DEEP-source e(t) minimum over the LR04 span (0–5320 kyr) — beside insolStabEccMinLaskar; the law’s envelope gap closes',
      },
      insolStabEccMaxDeep: {
        get: () => sd().ecc_range_model_0_5320kyr[1],
        render: (v) => Number(v).toFixed(5),
        note: 'the DEEP-source e(t) maximum over the LR04 span — matches the La2004 envelope',
      },
      insolDeepMaxCvDeltaR2: {
        get: () => sd().max_model_cv_delta_r2,
        render: (v) => Number(v).toExponential(2),
        note: 'the deep-source features’ best cross-validated ΔR² on LR04 across regimes — the NULL verdict (no stable positive regime): the climate signal is not a direct e/ε feature, matching the L1 attribution doctrine',
      },
    };
  })(),

  // ── The C-4 spin/Cassini landscape (doc 109 §19) ────────────────────────
  // OUR deep node lines (data/nbody-deep-secular-modes.json — the leading
  // proper ζ mode per planet) beside the OBSERVED spin-precession constants
  // (astro-reference planetSpinObserved — a TARGET block: citations, never
  // inputs). The landscape verdicts live in the two Stage-C-4 labs.
  ...(() => {
    const dm = () => rd('data/nbody-deep-secular-modes.json');
    const lead = (p) => {
      const m = dm().modes[p].zeta.filter((x) => Math.abs(x.omegaRadPerYr) > 1e-9)
        .sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))[0];
      return (m.omegaRadPerYr * 180 / Math.PI) * 3600;
    };
    const sp = astro.planetSpinObserved;
    return {
      deepNodeS8ArcsecPerYr: { get: () => lead('neptune'), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the engine’s OWN s8 (Neptune’s proper nodal mode, deep ζ table) — the line Saturn’s spin is captured at (Ward & Hamilton 2004); Laskar gives −0.692' },
      deepNodeS7ArcsecPerYr: { get: () => lead('uranus'), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the engine’s OWN s7 (Uranus’s proper nodal mode) — the line Jupiter’s spin is entering (Saillenfest 2020); Laskar gives −2.993' },
      deepNodeS1ArcsecPerYr: { get: () => lead('mercury'), render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'the engine’s OWN s1 (Mercury’s proper nodal mode) — the node Mercury’s Cassini-locked spin follows (Margot 2007)' },
      marsSpinPrecObsArcsecPerYr: { get: () => sp.marsSpinPrecessionArcsecPerYr, render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'OBSERVED Mars spin precession (Konopliv 2016 / InSight) — sits INSIDE the engine’s inner s-band: the chaotic-obliquity regime (citation target, never an input)' },
      jupiterSpinPrecObsArcsecPerYr: { get: () => sp.jupiterSpinPrecessionApproxArcsecPerYr, render: (v) => Number(v).toFixed(1), unit: '″/yr', note: 'Jupiter spin precession ≈ (Saillenfest 2020, MoI-dependent −2.7…−2.9) — adjacent to the engine’s s7 (citation target)' },
      saturnSpinPrecLongTermArcsecPerYr: { get: () => sp.saturnSpinPrecessionPresentArcsecPerYr / sp.saturnPresentToLongTermFraction, render: (v) => Number(v).toFixed(3), unit: '″/yr', note: 'Saturn’s long-term pole rate (present −0.45 ÷ 0.68, the Titan-cycle fraction; Ward & Hamilton 2004) — sits on the engine’s s8 to ~4% (citation-derived target)' },
    };
  })(),

  // ── The planets' spin channel — DERIVED ─────────────────────────────────
  // The precession constant from each planet's OWN torques (astro-reference
  // planetSpinPhysical: J₂, C/MR², the IAU pole and spin, the regular
  // satellites; Ward & Hamilton 2004 form) on the model's OWN orbit (chain
  // a/e/n, the deep ζ plane history), the spin integrated from the IAU J2000
  // pole — ONE home packages/physics/src/planets/spin-channel.cjs, read here
  // through the package model. The observed rows above are the closures /
  // targets these are checked against (test:spin-channel).
  ...(() => {
    const spin = (p) => physModel().planets.spin(p);
    const band = (p) => spin(p).obliquityEnvelopeDeg(2000, 1_000_000);
    // the engine's own leading nodal line per planet (the deep ζ table), as the C-4 block reads it
    const leadZeta = (p) => {
      const z = rd('data/nbody-deep-secular-modes.json').modes[p].zeta.filter((x) => Math.abs(x.omegaRadPerYr) > 1e-9)
        .sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))[0];
      return (z.omegaRadPerYr * 180 / Math.PI) * 3600;
    };
    const s8 = () => leadZeta('neptune');
    const s1 = () => leadZeta('mercury');
    /** @type {Record<string, any>} */
    const keys = {};
    const NAMES = { mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' };
    for (const [p, N] of Object.entries(NAMES)) {
      keys[`${p}SpinAlphaDerivedArcsecPerYr`] = { get: () => spin(p).alphaArcsecPerYr, render: (v) => Number(v).toFixed(p === 'uranus' || p === 'neptune' ? 4 : 3), unit: '″/yr', note: `${N}'s precession constant α DERIVED from its own J₂, C/MR², spin and satellites on the model's orbit (Ward & Hamilton 2004 form; the ${p === 'mercury' ? 'free constant — Mercury is Cassini-locked, α_free/|s1| = the lock statement' : 'torque side of the spin channel'})` };
      keys[`${p}SpinMomentOfInertiaFactor`] = { get: () => astro.planetSpinPhysical[p].momentOfInertiaFactor, render: (v) => String(v), unit: '', note: `${N}'s normalized polar moment of inertia C/MR² as INPUT to the spin channel (${astro.planetSpinPhysical[p].momentOfInertiaFactorClass}; source in the astro-reference planetSpinPhysical _description)` };
      keys[`${p}ObliquityJ2000DerivedDeg`] = { get: () => spin(p).obliquityJ2000Deg, render: (v) => Number(v).toFixed(3), unit: '°', note: `${N}'s J2000 obliquity to its own orbit, DERIVED as the angle between the IAU J2000 pole (angular-momentum sense: Venus ≈ 177°, Uranus ≈ 98°) and the chain's J2000 orbit plane — not an input` };
      if (p === 'mercury') continue;
      keys[`${p}SpinPrecDerivedArcsecPerYr`] = { get: () => spin(p).spinPrecessionRateArcsecPerYrJ2000, render: (v) => Number(v).toFixed(p === 'uranus' || p === 'neptune' ? 4 : 3), unit: '″/yr', note: `${N}'s J2000 pole precession rate about its orbit normal, ψ̇ = −α cos ε, DERIVED (negative = retrograde precession of a prograde spinner; Venus's retrograde spin precesses prograde)` };
      keys[`${p}AxialPrecessionPeriodDerivedYr`] = { get: () => spin(p).axialPrecessionPeriodYearsJ2000, render: (v) => thousands(Math.round(v)), unit: 'yr', note: `${N}'s axial precession period at J2000 on the derived channel (2π/|ψ̇|)` };
      keys[`${p}ObliquityBandMinDeg`] = { get: () => band(p).minDeg, render: (v) => Number(v).toFixed(2), unit: '°', note: `${N}'s obliquity minimum over ±1 Myr around J2000, the spin integrated on the planet's own ζ plane history (quasi-periodic tables: the envelope, never chaotic diffusion)` };
      keys[`${p}ObliquityBandMaxDeg`] = { get: () => band(p).maxDeg, render: (v) => Number(v).toFixed(2), unit: '°', note: `${N}'s obliquity maximum over ±1 Myr around J2000 (same integration)` };
    }
    keys.mercurySpinFreeToNodeRatio = { get: () => spin('mercury').alphaArcsecPerYr / Math.abs(s1()), render: (v) => Number(v).toFixed(1), unit: '×', note: 'Mercury: the free precession constant over its own node rate (s1) — ≫ 1 is the Cassini lock (Margot 2007) stated from the model\'s own numbers; the shipped axial row is the node rate' };
    keys.marsSpinPrecClosurePct = { get: () => (spin('mars').spinPrecessionRateArcsecPerYrJ2000 / astro.planetSpinObserved.marsSpinPrecessionArcsecPerYr - 1) * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'Mars: the derived pole rate against the measured −7.606 ″/yr (Konopliv 2016) — a CLOSURE (the source inferred C/MR² from this rate), through the model\'s own a, e, n' };
    keys.venusSpinPrecClosurePct = { get: () => (Math.abs(spin('venus').spinPrecessionRateArcsecPerYrJ2000) / 44.58 - 1) * 100, render: (v) => Number(v).toFixed(2), unit: '%', note: 'Venus: the derived pole rate against the measured 44.58 ± 3.3 ″/yr (Margot et al. 2021) — a closure of their C/MR² inference' };
    keys.saturnSpinPrecVsS8Pct = { get: () => (spin('saturn').spinPrecessionRateArcsecPerYrJ2000 / s8() - 1) * 100, render: (v) => Number(v).toFixed(1), unit: '%', note: 'Saturn: the derived pole rate against the engine\'s OWN s8 (the Ward–Hamilton capture line) at the gravity-constrained C/MR² 0.2181 — the WH04 libration band 0.2257–0.2438 lands within +7…−1 % (measured in the Phase 7 lab)' };
    keys.jupiterSpinAlphaVsSaillenfestLowPct = { get: () => (spin('jupiter').alphaArcsecPerYr / 2.64 - 1) * 100, render: (v) => Number(v).toFixed(1), unit: '%', note: 'Jupiter: the derived α relative to the low end of Saillenfest et al. 2020\'s 2.64–3.17 ″/yr range (positive = inside the range; their range spans the older moment-of-inertia band, the gravity-constrained 0.2639 sits at its low end)' };
    return keys;
  })(),

  // ── The sharpened leg-1 obliquity statement (owner-adopted) ─────────────
  // The obliquity band follows the BEAT 2π/(ψ̇(t) − |s₃|): the spin
  // precession ψ̇(t) the COMPOSED lunisolar rate (on the derived J2000 anchor
  // — the SAME scaling the shipped hybrid precesses on), s₃ at its dynamical
  // value under the measured μ ≈ 1 (engine D). The pre-registered alternative
  // "obliquity period ∝ T_p" (the `obliqPrecScaled*Kyr` keys, D8 (iii)) holds
  // the J2000 beat proportional to T_p(t) — identical to the beat at J2000
  // by construction, the two split at Precambrian ages (plan 02 §8; doc 109
  // §18).
  ...(() => {
    const DT = () => require(join(ROOT, 'tools', 'lib', 'deep-time.js'));
    const s3 = () => {
      const z = rd('data/nbody-deep-secular-modes.json').modes.earth.zeta
        .filter((m) => Math.abs(m.omegaRadPerYr) > 1e-9)
        .sort((a, b) => Math.hypot(b.re, b.im) - Math.hypot(a.re, a.im))[0];
      return Math.abs(z.omegaRadPerYr * 180 / Math.PI) * 3600;   // ″/yr
    };
    // T_p(t) = the composed lunisolar period on the derived J2000 anchor — ONE home; the RATE of
    // date (the cited mean obliquity's cosine on the constant's scaling)
    const axialYr = (tMa) => DT().meanLunisolarPrecessionPeriodYearsAtAge(tMa);
    // The beat rides the spin axis's INERTIAL rate: the composed rate × the hybrid's self-anchor
    // factor (inertial/general at J2000, the multiplicative form the obliquity integration applies).
    const kInertial = () => physModel().epoch.axialPrecessionYearsAtYear(2000) / physModel().lunisolar.spinAxisInertialPeriodYearsJ2000;
    const beatKyr = (tMa) => 1296000 / ((1296000 / axialYr(tMa)) * kInertial() - s3()) / 1000;
    // "obliquity period ∝ T_p": the J2000 beat held proportional to T_p(t) (≡ the beat at J2000)
    const h8Kyr = (tMa) => beatKyr(0.000001) * axialYr(tMa) / axialYr(0.000001);
    const mk = (name, tMa, label) => ({
      [`obliqBeat${name}Kyr`]: { get: () => beatKyr(tMa), render: (v) => Number(v).toFixed(1), unit: 'kyr', note: `the obliquity band as the BEAT 2π/(ψ̇ᵢₙ − |s₃|) at ${label} — ψ̇ᵢₙ the spin axis's inertial rate of date (the composed lunisolar RATE — the constant's scaling × the cited mean obliquity's cos ε̄(t)/cos ε̄(0) — times the hybrid's self-anchor factor), s₃ dynamical under measured μ (the adopted leg-1 form)` },
      [`obliqPrecScaled${name}Kyr`]: { get: () => h8Kyr(tMa), render: (v) => Number(v).toFixed(1), unit: 'kyr', note: `the pure precession-scaling reading "obliquity period ∝ T_p" (the J2000 beat × T_p(t)/T_p(J2000)) at ${label} — identical to the beat at J2000, the discriminated alternative at depth` },
    });
    // The band's WIDTH at depth (plan 39 §2.3 blind spot 5): the hybrid spin integration's swing (max − min of ε)
    // over ONE beat of date, as the obliquity beat table records it at every 1-Myr node (data/obliquity-beat-table.json,
    // tools/verify/obliquity-beat-table.js; the API's 41-sample band instrument) — the min / median / max of that swing
    // over the nodes within a window, since the swing is modulated on the Myr scale. The width is what the model
    // claims at depth beside the period; the phase is not certifiable (doc 111 §1.36).
    const beatSwing = (() => {
      const table = () => rd('data/obliquity-beat-table.json');
      const stats = (centreMyr, halfMyr) => {
        const t = table(); const w = [];
        for (let k = centreMyr - halfMyr; k <= centreMyr + halfMyr; k++) { const n = t.nodes[k - t.kMin]; w.push(n[2] - n[1]); }
        w.sort((a, b) => a - b);
        return { min: w[0], median: w[(w.length - 1) >> 1], max: w[w.length - 1] };
      };
      /** @type {Record<string, any>} */ const o = {};
      for (const [name, c, h, label] of [['2460Ma', -2460, 25, '2.46 Ga (the nodes within ±25 Myr)'], ['1400Ma', -1400, 25, '1.4 Ga (±25 Myr)'], ['400Ma', -400, 25, '400 Ma (±25 Myr)'], ['Last10Myr', -5, 5, 'the last 10 Myr (the nodes −10 … 0 Myr)']]) {
        for (const s of ['Min', 'Median', 'Max']) {
          o[`obliqBeatSwing${name}${s}Deg`] = { get: () => stats(c, h)[s.toLowerCase()], render: (v) => Number(v).toFixed(2), unit: '°', note: `the obliquity band's width at depth: the hybrid spin integration's swing (max − min of ε) over one beat of date, the ${s.toLowerCase()} over the beat table's 1-Myr nodes within ${label} (data/obliquity-beat-table.json)` };
        }
      }
      return o;
    })();
    return {
      ...beatSwing,
      ...mk('J2000', 0.000001, 'J2000'),
      ...mk('Devonian', 380, '380 Ma'),
      ...mk('200MyrFuture', -200, '+200 Myr'),
      ...mk('1400Ma', 1400, '1.4 Ga'),
      ...mk('2460Ma', 2460, '2.46 Ga'),
    };
  })(),

  // ── Full-precision J2000 catalog elements (doc-20 reference tables) ─────
  // Straight reads of astro-reference planetOrbitalElements — the JPL/SPICE
  // catalog inputs, rendered at stored precision (String of the raw value).
  ...(() => {
    const out = {};
    for (const [planet, el] of Object.entries(astro.planetOrbitalElements)) {
      if (planet.startsWith('_') || typeof el !== 'object') continue;
      out[`${planet}EccJ2000Full`] = { get: () => el.orbitalEccentricityJ2000, render: (v) => String(v), note: 'JPL J2000 catalog input' };
      out[`${planet}PeriLongJ2000Full`] = { get: () => el.longitudePerihelion, render: (v) => String(v), unit: 'deg', note: 'JPL J2000 catalog input' };
      out[`${planet}EclInclJ2000Full`] = { get: () => el.eclipticInclinationJ2000, render: (v) => String(v), unit: 'deg', note: 'JPL/SPICE catalog input' };
      out[`${planet}AscNodeEclJ2000`] = { get: () => el.ascendingNode, render: (v) => String(v), unit: 'deg', note: 'JPL/SPICE catalog input' };
      out[`${planet}MeanAnomalyJ2000`] = { get: () => el.meanAnomaly, render: (v) => String(v), unit: 'deg', note: 'JPL J2000 catalog input' };
      out[`${planet}TrueAnomalyJ2000`] = { get: () => el.trueAnomaly, render: (v) => String(v), unit: 'deg', note: 'JPL J2000 catalog input' };
    }
    return out;
  })(),

  // ── External year/day-length inputs (astro-reference yearLengthRef) ─────
  ...(() => {
    const y = astro.yearLengthRef;
    return {
      tropicalYearMeanJ2000Days: { get: () => C.meanSolarYearDays, render: (v) => Number(v).toFixed(9), unit: 'days', note: 'derived: the beat of the IAU sidereal year and the IAU 2006 p_A per Julian year, 1/T = 1/T_sid + p_A/(1,296,000″·365.25 d) — ONE home, @essrt/physics computeMeanTropicalYearJ2000Days (plan 09; was the Meeus & Savoie 1992 input 365.2421897, 66 ms shorter)' },
      tropicalYearVEJ2000Days: { get: () => y.tropicalYearVE, render: (v) => String(v), unit: 'days', note: 'Meeus & Savoie 1992' },
      tropicalYearSSJ2000Days: { get: () => y.tropicalYearSS, render: (v) => String(v), unit: 'days', note: 'Meeus & Savoie 1992' },
      tropicalYearAEJ2000Days: { get: () => y.tropicalYearAE, render: (v) => String(v), unit: 'days', note: 'Meeus & Savoie 1992' },
      tropicalYearWSJ2000Days: { get: () => y.tropicalYearWS, render: (v) => String(v), unit: 'days', note: 'Meeus & Savoie 1992' },
      siderealDayInputSeconds: { get: () => y.siderealDay, render: (v) => thousands(v, 6), unit: 's', note: 'IERS input' },
      stellarDayInputSeconds: { get: () => y.stellarDay, render: (v) => thousands(v, 6), unit: 's', note: 'IERS input' },
      // The observed ΔT's minimum in the Addendum 2020 record (public/input/morrison-2021-addendum-deltaT.json,
      // rows [year, ΔT s, σ s]) — RECORDED, not typed: the website's timekeeping page had typed "~−3 s near 1900"
      // (the 1899 value) where the record's minimum is −5.0 s in 1895 and zero is crossed in 1902 (the hu
      // reviewer's finding, 2026-12-27; §1.54).
      deltaTAddendumMinimumSeconds: {
        get: () => rd('public/input/morrison-2021-addendum-deltaT.json').rows.reduce((m, r) => (r[1] < m[1] ? r : m))[1],
        render: (v) => Number(v).toFixed(1), unit: 's', note: 'the minimum ΔT of the Addendum 2020 record (TT − UT, the IERS long-term series)',
      },
      deltaTAddendumMinimumYear: {
        get: () => Math.floor(rd('public/input/morrison-2021-addendum-deltaT.json').rows.reduce((m, r) => (r[1] < m[1] ? r : m))[0]),
        render: (v) => String(v), unit: 'yr', note: 'the calendar year of the Addendum 2020 record\'s minimum ΔT',
      },
      obliquityJ2000Arcsec: { get: () => astro.earthOrbital.obliquityJ2000_deg * 3600, render: (v) => v.toFixed(3), unit: 'arcsec', note: 'IAU 2006' },
      obliquityRateArcsecPerCy: { get: () => astro.earthOrbital.obliquityRate_arcsecPerCentury, render: (v) => String(v), unit: 'arcsec/cy', note: 'IAU 2006' },
    };
  })(),

  // ── Reference + tuned-parameter keys (doc-20 remainder) ─────────────────
  // Mass ratios, Meeus lunar/solar mean elements, JPL inclination trends,
  // minor-body catalog elements, per-planet tuned parameters — all straight
  // reads of astro-reference / model-parameters / the engine.
  ...(() => {
    const group = (v) => { const [i, f] = String(v).split('.'); return i.replace(/(\d)(?=(\d{3})+$)/g, '$1,') + (f ? '.' + f : ''); };
    const out = {};
    for (const [p, v] of Object.entries(astro.physicalConstants.massRatioDE440)) {
      out[`${p}MassRatioDE440`] = { get: () => v, render: group, note: 'DE440 M_Sun / M_body' };
    }
    for (const p of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${p}MassFraction`] = { get: () => C.massFraction[p], render: (v) => fmtSci(v, 3), note: 'M_planet / M_Sun' };
    }
    for (const [k, v] of Object.entries(astro.moonMeeus)) {
      if (k.startsWith('_') || typeof v !== 'number') continue;
      const key = k.replace(/_deg$/, 'Deg').replace(/_degPerDay$/, 'DegPerDay').replace(/_degPerCentury$/, 'DegPerCentury');
      out[key] = { get: () => v, render: (v2) => String(v2), note: 'Meeus Ch. 47 mean element' };
    }
    for (const [p, v] of Object.entries(astro.jplEclipticInclinationTrends)) {
      if (p.startsWith('_') || typeof v !== 'number') continue;
      out[`${p}EclInclTrendDegPerCy`] = { get: () => v, render: (v2) => String(v2), unit: 'deg/cy', note: 'JPL approx_pos catalog trend' };
    }
    for (const b of ['pluto', 'ceres']) {
      out[`${b}OmegaSS`] = { get: () => astro.ascendingNodesSouamiSouchay[b], render: (v) => String(v), unit: 'deg', note: 'Souami & Souchay 2012' };
    }
    for (const [p, el] of Object.entries(astro.planetOrbitalElements)) {
      if (p.startsWith('_') || typeof el !== 'object') continue;
      out[`${p}OrbitalPeriodInputDays`] = { get: () => el.orbitalPeriodInputDays, render: (v) => String(v), unit: 'days', note: 'JPL orbital period input' };
      out[`${p}AxialTiltJ2000`] = { get: () => el.axialTiltJ2000, render: (v) => String(v), unit: 'deg', note: 'IAU' };
    }
    for (const [b, el] of Object.entries(astro.additionalBodiesReference)) {
      if (b.startsWith('_') || typeof el !== 'object') continue;
      out[`${b}OrbitalPeriodInputDays`] = { get: () => el.orbitalPeriodInputDays, render: group, unit: 'days', note: 'JPL orbital period input' };
      out[`${b}EccJ2000Full`] = { get: () => el.orbitalEccentricityJ2000, render: (v) => String(v), note: 'JPL J2000 catalog input' };
      out[`${b}EclInclJ2000Full`] = { get: () => el.eclipticInclinationJ2000, render: (v) => String(v), unit: 'deg', note: 'JPL catalog input' };
      out[`${b}PeriLongJ2000Full`] = { get: () => el.longitudePerihelion, render: (v) => String(v), unit: 'deg', note: 'JPL catalog input' };
      out[`${b}AscNodeEclJ2000`] = { get: () => el.ascendingNode, render: (v) => String(v), unit: 'deg', note: 'JPL catalog input' };
      out[`${b}InvPlaneInclJ2000`] = { get: () => el.invPlaneInclinationJ2000, render: (v) => String(v), unit: 'deg', note: 'S&S 2012' };
    }
    out.eocEccentricityValue = { get: () => C.sunNodeEocEccentricityJ2000, render: (v) => v.toFixed(5), note: 'derived: e(J2000)/2 — the Sun node\'s EoC half under the one eccentricity law' };
    out.perihelionPassageJD = { get: () => astro.earthOrbital.perihelionPassageJ2000_JD, render: (v) => String(v), unit: 'JD', note: 'USNO (2000 Jan 3)' };
    out.juneSolstice2000JD = { get: () => astro.earthOrbital.juneSolstice2000_JD, render: (v) => String(v), unit: 'JD', note: 'USNO (June 21, 2000)' };
    // R4d: the four observed 2000 cardinal instants (USNO "Earth's Seasons",
    // UTC, minute precision) — reference data, one home (astro-reference
    // cardinalPointAnchors); no runtime reads them.
    for (const [cp, label] of [['VE', 'March equinox'], ['SS', 'June solstice'], ['AE', 'September equinox'], ['WS', 'December solstice']]) {
      out[`cardinalAnchor${cp}2000JD`] = { get: () => astro.cardinalPointAnchors[cp], render: (v) => String(v), unit: 'JD', note: `USNO 2000 ${label} (UTC, minute precision)` };
    }
    // The node cycle SURVIVES as a quantity — it is the chain's leading nodal
    // eigenmode — so the key keeps its name: 1,296,000/|s| yr, the twin of
    // <p>PeriPeriodICRF on the g side.
    for (const p of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${p}AscNodeCycleYears`] = {
        get: () => 1296000 / Math.abs(chainArt().s[p].arcsecPerYr),
        render: (v) => thousands(Math.round(v)),
        unit: 'yr',
        note: `nodal cycle on the invariable plane — the chain's leading secular nodal mode (${chainArt().s[p].nearestLaskar.mode}, ${chainArt().s[p].arcsecPerYr.toFixed(3)} ″/yr; regression, so the period is quoted as a magnitude)`,
      };
    }
    return out;
  })(),

  // ── Inertial (ICRF) perihelion periods ──────────────────────────────────
  // The planets' inertial perihelion period is the chain's secular apsidal
  // mode, 1,296,000/|g| yr, read from the governed artifact — the same number
  // every runtime's `perihelionEclipticYears` carries.
  ...(() => {
    // The planets' inertial (vs the stars) perihelion period is the chain's
    // secular mode, 1,296,000/|g| yr.
    const out = {};
    for (const planet of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${planet}PeriPeriodICRF`] = {
        // S6: Earth's apsidal period against the stars is the one-family route's value.
        get: () => (planet === 'earth' ? oneYL().inclinationPrecessionYearsAtYear(2000) : 1296000 / Math.abs(chainG(planet))),
        render: (v) => thousands(Math.round(v)),
        unit: 'yr',
        note: planet === 'earth' ? 'Earth’s apsidal period vs the stars — the one-family route' : `inertial perihelion period, 1,296,000/|g| — the chain’s leading secular apsidal mode (${chainArt().g[planet].nearestLaskar.mode}); prograde`,
      };
    }
    // Pluto, Halley and Eros are not in the model; Ceres remains only as a
    // force-only perturber in the N-body run and as reference data, neither of
    // which needs a perihelion period. The bodies' OBSERVED values (DE440 mass
    // ratio, J2000 node and inclination) stay — they are external measurements
    // used in the mass-from-moon and ascending-node calibrations, independent
    // of whether anything is drawn.
    return out;
  })(),

  // ── Semi-major axes (11-2aa) — Kepler over the quantized year inputs ────
  // a = (T_planet / mSY)^(2/3), T from the tracked per-planet orbitalPeriodInputDays
  // (the model's quantized orbital period in days); Earth 1.0 by definition.
  ...(() => {
    const out = {};
    for (const planet of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${planet}SemiMajor`] = {
        get: () => Math.pow(C.planets[planet].orbitalPeriodInputDays / C.meanSolarYearDays, 2 / 3),
        render: (v) => Number(v).toFixed(4),
        unit: 'AU',
        note: 'Kepler: (orbitalPeriodInputDays / mSY)^(2/3)',
      };
    }
    // Orbital angular-momentum shares of the eight planets, m·√a normalised — the
    // invariable plane's weights (doc 05): L_i ∝ m_i·√(GM_Sun·a_i) at circular-orbit
    // order, on the DE440 mass fractions and the Kepler semi-major axes of the input
    // periods (Earth a = 1 by definition).
    const aOf = (p) => (p === 'earth' ? 1 : Math.pow(C.planets[p].orbitalPeriodInputDays / C.meanSolarYearDays, 2 / 3));
    const PLANETS8 = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    const lTotal = () => PLANETS8.reduce((s, p) => s + C.massFraction[p] * Math.sqrt(aOf(p)), 0);
    for (const p of PLANETS8) {
      out[`invPlaneMomentumShare${p[0].toUpperCase()}${p.slice(1)}Pct`] = {
        get: () => (100 * C.massFraction[p] * Math.sqrt(aOf(p))) / lTotal(),
        render: (v) => (v >= 1 ? Number(v).toFixed(1) : v >= 0.01 ? Number(v).toFixed(2) : Number(v).toFixed(3)),
        unit: '%',
        note: 'share of the planets’ orbital angular momentum, m·√a normalised — the invariable plane’s weight (doc 05)',
      };
    }
    return out;
  })(),

  // ── Planet invariable-plane inclination family (11-2ab) ─────────────────
  // Mean and range of the CHAIN's inclination to the model's invariable plane
  // over the banked ±10-Myr series (the API's invPlaneInclinationDeg, sampled
  // every 2 kyr). A multi-mode quantity has no single amplitude: the range is
  // published as `<p>InclMin`/`<p>InclMax` (below), never as a symmetric swing
  // about the mean (Mercury's is 0.14°–10.97° about 6.69°). `<p>OmegaJ2000` is
  // the chain's J2000 node from the Souami & Souchay origin (the API's value);
  // `<p>InclJ2000` stays the S&S 2012 reference. (The earlier port surfaced
  // website defect #7, precision loss from 5-dp constants — both site tables
  // carry the registry's full precision.)
  ...(() => {
    const out = {};
    for (const planet of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${planet}InclMean`] = { get: () => chainInclStats(planet).mean, render: (v) => Number(v).toFixed(6), unit: '°', note: 'mean inclination to the invariable plane over the banked ±10-Myr series ' };
      out[`${planet}OmegaJ2000`] = { get: () => physModel().planets.ascendingNodeInvPlaneDeg(planet, 2000), render: (v) => Number(v).toFixed(2), unit: '°', note: 'the chain’s J2000 ascending node on the invariable plane, S&S origin' };
      out[`${planet}InclJ2000`] = { get: () => astro.planetOrbitalElements[planet].invPlaneInclinationJ2000, render: (v) => String(v), unit: '°', note: 'Souami & Souchay 2012 — the reference beside the chain anchor' };
    }
    return out;
  })(),

  // ── Pluto node + the planets' inclination envelopes (11-2ac) ───────────
  // Pluto's Ω is the model's VERIFIED closed-form node (101.06 — deliberately
  // ≠ the raw S&S 107.06; docs/32 table), astro-reference
  // additionalBodiesReference. Min/max are the series' own minimum and maximum
  // at 2 dp (model-values 23.0.0; a symmetric mean ∓ half-range had published
  // Venus's minimum as −0.19° for a range that is 0.00°–3.46° about a mean of
  // 1.54°); the *Round keys are the 3-dp J2000 table forms.
  ...(() => {
    const j2000Of = (planet) => {
      if (planet === 'earth') return astro.earthOrbital.earthInclinationJ2000_deg;
      return astro.planetOrbitalElements[planet].invPlaneInclinationJ2000;
    };
    const out = {
      // What is published for Pluto is observed: the node the ascending-node
      // calibration compares, and the J2000 inclination it is measured against.
      plutoOmegaJ2000: { get: () => astro.additionalBodiesReference.pluto.ascendingNodeInvPlaneClosedForm, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the model\'s VERIFIED closed-form node — deliberately ≠ raw S&S 107.06 (docs/32); astro-reference additionalBodiesReference' },
      plutoInclJ2000: { get: () => astro.additionalBodiesReference.pluto.invPlaneInclinationJ2000, render: (v) => String(v), unit: '°' },
    };
    for (const planet of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${planet}InclMin`] = { get: () => chainInclStats(planet).min, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the minimum of the chain\'s inclination to the invariable plane over the banked ±10-Myr series (model-values 23.0.0; was mean − half-range)' };
      out[`${planet}InclMax`] = { get: () => chainInclStats(planet).max, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the maximum of the chain\'s inclination to the invariable plane over the banked ±10-Myr series (model-values 23.0.0; was mean + half-range)' };
    }
    for (const planet of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${planet}InclJ2000Round`] = { get: () => j2000Of(planet), render: (v) => Number(v).toFixed(3), unit: '°' };
    }
    return out;
  })(),

  // ── Axial-precession identities + perihelion baselines (11-2ad) ─────────
  // `<p>ModelBaseline` is the chain's NEWTONIAN era window rate (1800–2100,
  // 1PN off) in ″/cy — the baseline Mercury's relativistic supplement sits on
  // (gr − newton = 43.0 ″/cy, the engine's own 1PN advance); Earth's row is
  // the one-family apsidal rate vs the stars.
  ...(() => {
    const baselineArcsecCy = (planet) => (planet === 'earth'
      ? 1296000 * 100 / oneYL().inclinationPrecessionYearsAtYear(2000)
      : chainWindowNewton(planet));
    const out = {
      axialPrecExact: { get: () => oneYL().axialPrecessionYearsAtYear(2000), render: (v) => thousands(v, 2), unit: 'yr', note: 'the J2000 of-date axial precession period' },
      siderealYearsPerAxialPrec: { get: () => Math.round(oneYL().axialPrecessionYearsAtYear(2000)) - 1, render: (v) => thousands(v), note: 'one fewer sidereal year than tropical years per axial precession period (coin rotation) — on the J2000 of-date period' },
    };
    for (const planet of ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${planet}ModelBaseline`] = {
        get: () => baselineArcsecCy(planet),
        render: (v) => thousands(v, 1),
        unit: '″/cy',
        note: planet === 'earth' ? 'apsidal rate vs the stars — the one-family route' : 'the chain’s Newtonian era window rate (1800–2100, 1PN off); with 1PN see <p>PeriRateNowArcsecCy',
      };
    }
    return out;
  })(),

  // ── Mercury anomaly + observed-rate citations (11-2ae) ──────────────────
  // The Mercury J2000 "anomaly" keys are the Earth-frame RA rate minus the
  // chain's Newtonian baseline — the projection terms (predictiveMachinery);
  // baseline diff = |textbook Newtonian − the chain's baseline|. The
  // observed-rate family are WebGeocalc/literature citations in knownValues
  // (see its _perihelionRatesNote).
  ...(() => {
    const kv = () => astro.knownValues;
    return {
      mercuryNewtonian:    { get: () => kv().mercuryNewtonianArcsecCy, render: (v) => thousands(v), unit: '″/cy', note: 'textbook Newtonian rate — citation' },
      mercuryObservedICRF: { get: () => kv().mercuryObservedICRFArcsecCy, render: (v) => thousands(v), unit: '″/cy', note: 'textbook 532 + 43 chain' },
      mercuryPark2017Rate: { get: () => kv().mercuryPark2017RateArcsecCy, render: (v) => String(v), unit: '″/cy', note: 'Park 2017 MESSENGER-era determination' },
      mercuryAnomalyClassic: { get: () => kv().mercuryAnomalyClassicArcsecCy, render: (v) => String(v), unit: '″/cy', note: 'the classic GR anomaly — citation' },
      mercuryBaselineDiff: {
        get: () => Math.abs(kv().mercuryNewtonianArcsecCy - chainWindowNewton('mercury')),
        render: (v) => thousands(v, 1),
        unit: '″/cy',
        note: 'textbook Newtonian vs the chain’s Newtonian era window rate',
      },
      mercuryObservedRate: { get: () => kv().mercuryObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy', note: 'WebGeocalc 1900–2000 heliocentric trend' },
      venusObservedRate:   { get: () => kv().venusObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy', note: '~0 — flips sign across sub-windows' },
      earthObservedRate:   { get: () => kv().earthObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy', note: 'geocentric, wrt moving equinox' },
      earthObservedRateHelio: { get: () => kv().earthObservedRateHelioArcsecCy, render: (v) => thousands(v), unit: '″/cy' },
      marsObservedRate:    { get: () => kv().marsObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy' },
      jupiterObservedRate: { get: () => kv().jupiterObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy' },
      saturnObservedRate:  { get: () => kv().saturnObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy', note: 'ecliptic-retrograde' },
      saturnMissingAdvanceArcsec: { get: () => kv().saturnMissingAdvanceArcsec, render: (v) => thousands(v), unit: '″', note: 'bridges heliocentric baseline to geocentric rate' },
      uranusObservedRate:  { get: () => kv().uranusObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy' },
      neptuneObservedRate: { get: () => kv().neptuneObservedRateArcsecCy, render: (v) => thousands(v), unit: '″/cy' },
    };
  })(),

  // ── Fluctuation ranges + geocentric chain (11-2af) ──────────────────────
  // The per-planet "fluctuation" range is the range of the PROJECTION TERMS of
  // the chain motion (predictiveMachinery.chainFluct: projection excess +
  // obliquity-rate term, doc 13 §1.5) over one perihelion cycle centred on
  // J2000 — a property of the perihelion's longitude against the equinox, ε
  // from the published one-source movement. Mercury's extremes are refined to
  // the year. Earth's row stays the ERD form (×360,000, browser form).
  // Geocentric chain = ICRF citations + the general-precession equinox drift
  // (knownValues).
  ...(() => {
    const { chainFluct, earthPeriOfDateRateArcsecCy } = predictiveMachinery();
    let scans = null;
    const scan = () => {
      if (!scans) {
        scans = {};
        // one secular perihelion period, 1,296,000/|g| (the chain's leading mode)
        const cycleOf = (p) => 1296000 / Math.abs(chainG(p));
        {
          const T = cycleOf('mercury');
          let mn = Infinity, mx = -Infinity, mnY = 0, mxY = 0;
          for (let y = Math.round(2000 - T / 2); y <= 2000 + T / 2; y += 100) {
            const f = chainFluct(y, 'mercury');
            if (f < mn) { mn = f; mnY = y; }
            if (f > mx) { mx = f; mxY = y; }
          }
          for (let y = mnY - 100; y <= mnY + 100; y++) { const f = chainFluct(y, 'mercury'); if (f < mn) { mn = f; mnY = y; } }
          for (let y = mxY - 100; y <= mxY + 100; y++) { const f = chainFluct(y, 'mercury'); if (f > mx) { mx = f; mxY = y; } }
          scans.mercury = { mn, mx, mnY, mxY };
        }
        for (const p of ['venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
          const T = cycleOf(p);
          let mn = Infinity, mx = -Infinity;
          for (let y = Math.round(2000 - T / 2); y <= 2000 + T / 2; y += Math.max(100, Math.round(T / 4000))) {
            const f = chainFluct(y, p);
            if (f < mn) mn = f;
            if (f > mx) mx = f;
          }
          scans[p] = { mn, mx };
        }
        {
          // Earth: the series' perihelion-of-date rate minus its mean over one
          // perihelion-of-date period T_peri centred on J2000 — inside the
          // one-family window — the analogue of the planets' scan over one
          // secular period.
          const T = physModel().lunisolar.periOfDatePeriodYearsAtYear(2000);
          const rates = [];
          for (let y = Math.round(2000 - T / 2); y <= 2000 + T / 2; y += 10) rates.push(earthPeriOfDateRateArcsecCy(y));
          const mean = rates.reduce((a, b) => a + b, 0) / rates.length;
          let mn = Infinity, mx = -Infinity;
          for (const r of rates) { const f = r - mean; if (f < mn) mn = f; if (f > mx) mx = f; }
          scans.earth = { mn, mx };
        }
      }
      return scans;
    };
    const fmtSignedInt = (v) => `${v >= 0 ? '+' : '-'}${thousands(Math.abs(Math.round(v)))}`;
    const out = {
      equinoxDriftRate: { get: () => 100 * astro.earthOrbital.generalPrecessionJ2000_arcsecPerYr, render: (v) => thousands(v, 1), unit: '″/cy', note: 'IAU 2006 general precession p_A per Julian century — the model’s J2000 input ×100 (was the rounded knownValues.generalPrecessionArcsecCy 5028.8)' },
      mercuryFluctuationMin: { get: () => scan().mercury.mn, render: fmtSignedInt, unit: '″/cy' },
      mercuryFluctuationMax: { get: () => scan().mercury.mx, render: fmtSignedInt, unit: '″/cy' },
      earthFluctuationMin: { get: () => scan().earth.mn, render: fmtSignedInt, unit: '″/cy', note: 'the series\' perihelion-of-date rate minus its mean over one T_peri centred on J2000' },
      earthFluctuationMax: { get: () => scan().earth.mx, render: fmtSignedInt, unit: '″/cy', note: 'as earthFluctuationMin' },
    };
    for (const p of ['venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${p}FluctuationMin`] = { get: () => scan()[p].mn, render: fmtSignedInt, unit: '″/cy' };
      out[`${p}FluctuationMax`] = { get: () => scan()[p].mx, render: fmtSignedInt, unit: '″/cy' };
    }
    return out;
  })(),

  // ── J2000 rates + BepiColombo projection (11-2ag) ───────────────────────
  // All through the shared predictive machinery: J2000 rate = the chain's
  // Newtonian baseline + fluctuation(2000); the Bepi chain projects MESSENGER's Park
  // 2017 measurement forward 14 yr (2013→2027) with the model's own
  // per-century rate decrease, so all three values stay self-consistent by
  // derivation. Earth's row is the observed heliocentric citation (its own
  // apsidal derivation, not the 7-planet formula).
  ...(() => {
    const pm = predictiveMachinery;
    const rateDecreasePerCy = () => (pm().totalPrecession(1800, 'mercury') - pm().totalPrecession(2100, 'mercury')) / 3;
    const bepiPredictedDiff = () => rateDecreasePerCy() * 14 / 100;   // MESSENGER ~2013 → BepiColombo ~2027
    const fmtSignedInt = (v) => `${v >= 0 ? '+' : '-'}${thousands(Math.abs(Math.round(v)))}`;
    const out = {
      mercuryRateDecreasePerCy: { get: rateDecreasePerCy, render: (v) => thousands(v, 1), unit: '″/cy per cy', note: '1800→2100 delta ÷ 3' },
      mercuryBepiPredictedDiff: { get: bepiPredictedDiff, render: (v) => thousands(v, 2), unit: '″' },
      mercuryBepiPrecisionRatio: {
        get: () => Math.round(bepiPredictedDiff() / astro.knownValues.bepiColomboPrecisionArcsec / 100) * 100,
        render: (v) => thousands(v),
        note: 'predicted gap over BepiColombo\'s 0.0015″ precision, to the nearest hundred',
      },
      mercuryBepicolomboPredict: {
        get: () => astro.knownValues.mercuryPark2017RateArcsecCy - bepiPredictedDiff(),
        render: (v) => thousands(v, 2),
        unit: '″/cy',
      },
    };
    // FRAME NOTE (doc 13 §1.5). Two coordinates carry a perihelion rate:
    //   (a) ecliptic longitude — what observers publish (sidereal: the chain's
    //       Newtonian baseline `<p>ModelBaseline`; of date: + p_A);
    //   (b) right ascension in the scene's equator, which co-moves with its
    //       stars — what the export and the predict basis produce
    //       (= (a) sidereal × dα/dλ + ∂α/∂ε·ε̇, gate-pinned). Nobody observes (b).
    // `<p>J2000Rate`, `<p>J2000Fluct`, `<p>Fluctuation*`, `mercuryHelio*`,
    // `mercuryAnomaly*` are (b); `mercuryGeo*` is (b) + p_A (a coordinate mix,
    // legacy). The *EarthFrameRa* names below are the same getters, correctly
    // named; the legacy names stay for the Dutch pages.
    for (const p of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      out[`${p}EarthFrameRaJ2000`] = { get: () => pm().totalPrecession(2000, p), render: (v) => thousands(Math.round(v)), unit: '″/cy', note: 'Earth-frame RA rate at J2000 (the chain’s Newtonian baseline + the projection terms) — the scene equator co-moves with its stars; not an observable' };
      out[`${p}J2000Fluct`] = { get: () => pm().fluct(2000, p), render: fmtSignedInt, unit: '″/cy', note: 'Earth-frame RA fluctuation at J2000 = projection excess + obliquity-rate term (+κ); not a longitude anomaly' };
    }
    return out;
  })(),

  // ── Mercury epoch tables + prose approximations (11-2ah) ────────────────
  // The 1800/1900/2000/2100 helio/geo/anomaly tables run through the shared
  // predictive machinery (+ the general-precession drift for geocentric);
  // the prose approximations derive from their tracked exact counterparts
  // (orbital path = 2π·AU to the nearest 10M km; period = the IAU mean
  // tropical year; mass ratio and synodic month rounded). The Chandler /
  // Milky Way / Jupiter-barycenter values are literature citations in
  // knownValues.
  ...(() => {
    const pm = predictiveMachinery;
    const out = {};
    // ── Perihelion-advance projection (plan IP-mercury-anomaly-projection, P1) ──
    // The equatorial projection of each planet's ecliptic perihelion advance:
    //   rate_RA = rate_ecl × dα/dλ,   dα/dλ = cos ε / (cos²λ + sin²λ cos²ε)   (β = 0)
    // at the IAU J2000 longitude of perihelion (reading A, the physical
    // perihelion). The obliquity-rate term ∂α/∂ε · ε̇ is what
    // separates the projection from the Earth-frame rate the export measures
    // (Mercury: 574.1 + 4.3 + ~1 = 579.9). The GR perihelion advance is
    // derived from the same constants (6π GM/(c² a (1−e²)) per orbit) so the
    // comparison carries no cited number. Closure gate:
    // tools/verify/perihelion-projection-closure.js.
    const D2R = Math.PI / 180;
    const epsJ2000 = () => astro.earthOrbital.obliquityJ2000_deg;
    const raSlope = (lamDeg, epsDeg) => { const l = lamDeg * D2R, e = epsDeg * D2R; return Math.cos(e) / (Math.cos(l) ** 2 + Math.sin(l) ** 2 * Math.cos(e) ** 2); };
    const dAlphaDeps = (lamDeg, epsDeg) => { const l = lamDeg * D2R, e = epsDeg * D2R; return -Math.sin(l) * Math.cos(l) * Math.sin(e) / (Math.cos(l) ** 2 + Math.sin(l) ** 2 * Math.cos(e) ** 2); };
    const epsRateArcsecCy = () => (oneEps(2050) - oneEps(1950)) * 3600;   // the published obliquity (the hybrid)
    // The ecliptic rate this family publishes is the chain's NEWTONIAN era
    // window (1800–2100, 1PN off). The paper names this key "the chain's
    // Newtonian rate" and builds the published identity on it — newton + the
    // 1PN supplement = the total era window, all three read from the SAME
    // window, so the sum is exact by construction (gr − newton). Projecting the
    // 1PN-inclusive rate would count the 43″ twice (doc 13 §1.5). The model's
    // TOTAL rate of date is <p>PeriRateNowArcsecCy.
    const eclRate = (p) => chainWindowNewton(p);
    const grAdvance = (p) => {   // ″/cy, 6π GM_sun / (c² a (1 − e²)) per orbit × orbits per century
      const P = C.planets[p];
      const aAU = Math.pow(P.orbitalPeriodInputDays / C.meanSiderealYearDays, 2 / 3);
      const aKm = aAU * C.currentAUDistance;
      const perOrbit = 6 * Math.PI * C.GM_SUN / (C.speedOfLight ** 2 * aKm * (1 - P.orbitalEccentricityJ2000 ** 2));
      return perOrbit * (36525 / P.orbitalPeriodInputDays) * 206264.806;
    };
    for (const p of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']) {
      const lamA = () => chainArt().j2000AnchorElements[p].lonPeriEclipticDeg;   // the chain's J2000 ϖ (plan 07; was the IAU input)
      out[`${p}PeriRateEclipticArcsecCy`] = { get: () => eclRate(p), render: (v) => thousands(v, 2), unit: '″/cy', note: 'the chain’s sidereal era window rate (1800–2100, 1PN on) — the projection’s input' };
      out[`${p}PeriRaSlopeJ2000`] = { get: () => raSlope(lamA(), epsJ2000()), render: (v) => Number(v).toFixed(5), note: 'dα/dλ at the chain’s J2000 perihelion longitude, IAU 2006 obliquity' };
      out[`${p}PeriRateRaProjectedJ2000`] = { get: () => eclRate(p) * raSlope(lamA(), epsJ2000()), render: (v) => thousands(v, 2), unit: '″/cy' };
      out[`${p}PeriProjectionExcessJ2000`] = { get: () => eclRate(p) * (raSlope(lamA(), epsJ2000()) - 1), render: (v) => thousands(v, 2), unit: '″/cy', note: 'reading A: the projected rate minus the ecliptic rate' };
      out[`${p}PeriObliquityRateTermJ2000`] = { get: () => eclRate(p) === 0 ? 0 : dAlphaDeps(lamA(), epsJ2000()) * epsRateArcsecCy(), render: (v) => thousands(v, 2), unit: '″/cy', note: '∂α/∂ε · ε̇ at J2000 at the chain’s J2000 perihelion longitude (the chain places the marker; shipped obliquity law, ±50 yr)' };
      out[`${p}PeriRateEarthFrameMeasuredJ2000`] = { get: () => pm().totalPrecession(2000, p), render: (v) => thousands(v, 2), unit: '″/cy', note: 'the export/predict Earth-frame rate (RA) at J2000' };
      out[`${p}PeriAnomalyGrArcsecCy`] = { get: () => grAdvance(p), render: (v) => Number(v).toFixed(2), unit: '″/cy', note: 'general-relativistic advance from the model constants (GM_SUN, c, a from the period, e)' };
    }
    // P8a (Batch D): Earth's supplement (C.planets has no earth entry) and
    // Mercury's split statement. Same one-home formula as grAdvance above.
    out.earthPeriAnomalyGrArcsecCy = {
      get: () => {
        const aKm = C.currentAUDistance;
        const e = astro.earthOrbital.earthEccentricityJ2000;
        const perOrbit = 6 * Math.PI * C.GM_SUN / (C.speedOfLight ** 2 * aKm * (1 - e ** 2));
        return perOrbit * (36525 / C.meanSolarYearDays) * 206264.806;
      },
      render: (v) => Number(v).toFixed(2),
      unit: '″/cy',
      note: 'general-relativistic advance from the model constants (a = 1 AU, e J2000) — documentation-grade beside Earth’s perihelion-of-date chain',
    };
    out.mercuryPeriRateWithRelativisticArcsecCy = {
      get: () => chainWindowGr('mercury'),   // plan 07: the chain's 1PN era window — the Newtonian window PLUS the engine's own relativistic advance
      render: (v) => thousands(v, 1),
      unit: '″/cy',
      note: 'Mercury’s stated total (P8a, design choice A): the chain’s NEWTONIAN era window (529.0 ″/cy, <mercuryModelBaseline> / <mercuryPeriRateEclipticArcsecCy>) + the 1PN supplement (43.0) = the chain’s 1PN era window (572.0) — the engine computes BOTH window rates, so the sum is exact by construction (gr − newton); the analytic 6πGM/(c²a(1−e²)) from the model constants (<mercuryPeriAnomalyGrArcsecCy>) is the INDEPENDENT check of the same 43.0. Additive and stated, never folded into a divisor; lands on the observed 572-window family',
    };
    // The residual of the CLOSED "anomaly = RA projection" reading (doc 13
    // §1.8): the equatorial projection of the Newtonian ecliptic rate against
    // the relativistic advance. Both legs are model quantities, so the gap and
    // its percentage are registry-derived rather than written into the doc —
    // they move with the chain instead of going stale in prose.
    const mercuryProjExcessJ2000 = () => {
      const lam = chainArt().j2000AnchorElements.mercury.lonPeriEclipticDeg;
      return eclRate('mercury') * (raSlope(lam, epsJ2000()) - 1);
    };
    out.mercuryProjectionVsGrGapArcsecCy = {
      get: () => grAdvance('mercury') - mercuryProjExcessJ2000(),
      render: (v) => Number(v).toFixed(2),
      unit: '″/cy',
      note: 'how far the equatorial projection of the Newtonian ecliptic rate falls SHORT of the relativistic advance — the residual that closed the projection reading (doc 13 §1.5); positive = the projection is too small',
    };
    out.mercuryProjectionVsGrDeltaPct = {
      get: () => (grAdvance('mercury') - mercuryProjExcessJ2000()) / grAdvance('mercury') * 100,
      render: (v) => Number(v).toFixed(1),
      unit: '%',
      note: 'the same residual as a fraction of the relativistic advance — the agreement level of the closed projection reading, not an exact identity (doc 13 §1.5)',
    };
    // The model's Newtonian rate against Park 2017's Newtonian subtotal
    // (575.31 ICRF − the GR advance): doc 13 §1.4's agreement figure, derived
    // so it tracks the chain (~0.6 % on the chain's Newtonian era window).
    out.mercuryModelVsParkNewtonianDeltaPct = {
      get: () => {
        const parkNewtonian = astro.knownValues.mercuryPark2017RateArcsecCy - grAdvance('mercury');
        return Math.abs(parkNewtonian - chainWindowNewton('mercury')) / parkNewtonian * 100;
      },
      render: (v) => Number(v).toFixed(1),
      unit: '%',
      note: 'the chain’s Newtonian era window vs Park 2017 minus the derived GR advance (<mercuryNewtonianModern>) — doc 13 §1.4',
    };
    // Earth's perihelion-of-date rate is the one-family beat.
    const earthOfDateArcsecCy = () => 1296000 * 100 / oneYL().perihelionPrecessionYearsAtYear(2000);
    out.earthPeriRateEclipticOfDateArcsecCy = { get: earthOfDateArcsecCy, render: (v) => thousands(v, 2), unit: '″/cy', note: 'the perihelion OF DATE (not the inertial advance) — the one-family beat at J2000' };
    out.earthPeriProjectionExcessJ2000 = { get: () => earthOfDateArcsecCy() * (raSlope(astro.earthOrbital.earthPerihelionLongitudeJ2000, epsJ2000()) - 1), render: (v) => thousands(v, 2), unit: '″/cy' };
    out.obliquityRateJ2000ArcsecCy = { get: epsRateArcsecCy, render: (v) => thousands(v, 1), unit: '″/cy', note: 'shipped obliquity law, central difference 1950–2050' };
    for (const y of [1800, 1900, 2000, 2100]) {
      out[`mercuryEarthFrameRa${y}`] = { get: () => pm().totalPrecession(y, 'mercury'), render: (v) => thousands(v, 2), unit: '″/cy', note: 'Earth-frame RA rate (scene equator co-moving with its stars); not an observable' };
      out[`mercuryEarthFrameExcess${y}`] = { get: () => pm().fluct(y, 'mercury'), render: (v) => thousands(v, 2), unit: '″/cy', note: 'Earth-frame RA rate minus the chain’s Newtonian baseline' };
    }
    // Ecliptic longitude OF DATE (frame a), both reduction systems — doc 13 §1.5 / tools/explore/mercury-perihelion-frames.mjs
    out.generalPrecessionNewcombArcsecCy = { get: () => astro.knownValues.generalPrecessionNewcombArcsecCy, render: (v) => thousands(v, 3), unit: '″/cy', note: 'Newcomb general precession used in the Le Verrier→Clemence reductions — citation' };
    out.mercuryLonOfDateModel = { get: () => chainWindowGr('mercury') + 100 * astro.earthOrbital.generalPrecessionJ2000_arcsecPerYr, render: (v) => thousands(v, 2), unit: '″/cy', note: 'the chain’s 1800–2100 window rate (1PN) + IAU 2006 p_A — the model in frame (a), modern system' };
    out.mercuryLonOfDateModelClassical = { get: () => chainWindowGr('mercury') + astro.knownValues.generalPrecessionNewcombArcsecCy, render: (v) => thousands(v, 2), unit: '″/cy', note: 'the chain’s window rate + Newcomb p_A — the model in frame (a), classical system' };
    out.mercuryObservedLonOfDateClemence = { get: () => astro.knownValues.mercuryObservedLonOfDateClemenceArcsecCy, render: (v) => thousands(v, 2), unit: '″/cy', note: 'Clemence 1947: 1765–1937 longitudes vs the equinox of date (± 0.41) — the only equinox-referred OBSERVATION; a modern-system equinox total does NOT exist and must not be manufactured by adding p_A to an ICRF rate' };
    out.mercuryNewtonianClassical = { get: () => astro.knownValues.mercuryNewtonianClassicalArcsecCy, render: (v) => thousands(v, 2), unit: '″/cy', note: 'Clemence 1947 Newtonian subtotal 5,557.18 − Newcomb p_A — citation' };
    out.mercuryNewtonianModern = { get: () => astro.knownValues.mercuryPark2017RateArcsecCy - grAdvance('mercury'), render: (v) => thousands(v, 2), unit: '″/cy', note: 'Park 2017 ICRF total minus the GR advance derived from the model constants' };
    Object.assign(out, {
      earthOrbitalPath: { get: () => Math.round(2 * Math.PI * C.currentAUDistance / 1e7) * 1e7, render: (v) => `~${thousands(v)}`, unit: 'km' },
      earthOrbitalPeriod: { get: () => C.meanSolarYearDays, render: (v) => `~${Number(v).toFixed(5)}`, unit: 'd', note: 'the derived J2000 mean tropical year (tropicalYearMeanJ2000Days), prose approximation' },
      earthMoonMassRatio: { get: () => C.MASS_RATIO_EARTH_MOON, render: (v) => `~${thousands(v, 1)}` },
      lunarMonthApprox: { get: () => C.moonSynodicMonth, render: (v) => `~${thousands(v, 2)}`, unit: 'd' },
      chandlerWobbleCycle: { get: () => astro.knownValues.chandlerWobbleCycleMonths, render: (v) => `~${v}`, unit: 'months', note: 'citation' },
      chandlerWobbleAmplitude: { get: () => astro.knownValues.chandlerWobbleAmplitudeRange, render: (v) => String(v), unit: 'm', note: 'citation' },
      jupiterBarycenterPeriod: { get: () => astro.knownValues.jupiterBarycenterPeriodYears, render: (v) => `~${v}`, unit: 'yr', note: 'citation' },
      milkyWayDistance: { get: () => astro.knownValues.milkyWayDistanceRangeLy, render: (v) => `~${v}`, unit: 'ly', note: 'citation' },
      milkyWaySpeed: { get: () => astro.knownValues.milkyWaySpeedKmS, render: (v) => `~${v}`, unit: 'km/s', note: 'citation' },
      milkyWayPeriod: { get: () => astro.knownValues.milkyWayPeriodMyr, render: (v) => `~${v}`, unit: 'Myr', note: 'citation' },
    });
    return out;
  })(),

  // The significance statistics and the balance rows left the registry (38
  // keys read by no surface); data/significance-results.json and
  // data/balance-presets.json stays tracked as the archive of a closed campaign
  // (doc 109 §23) — a record under PROVENANCE, read by no key since plan 63 C:
  // its search statistics reached no surface.

  // ── Saturn prediction + Sci weights + start inputs (11-2ak) ─
  // Saturn's predicted eccentricity = in-phase total / Saturn's coefficient
  // (the Law 5 identity — derived, so it moves with the weights); the Sci
  // variants render the same derived weights; the start-model inputs from
  // the engine constants (startSolstice = 1 is the June-solstice start
  // convention, the structural companion of JD 2,451,716.5).
  ...(() => {
    const out = {
      startModelJD: { get: () => C.startmodelJD, render: (v) => thousands(v, 1), unit: 'JD' },
      startModelYear: { get: () => C.startmodelYear, render: (v) => String(v) },
      startSolstice: { get: () => 1, render: (v) => String(v), note: 'June-solstice start convention (structural, pairs with startModelJD)' },
    };
    return out;
  })(),

  // ── Calibration scalars + periLong/ecc comparison tables (11-2al) ───────
  // Model perihelion longitudes through the shared browser-form evaluator;
  // Meeus (1998) citations in knownValues; Laskar eccentricities DERIVED
  // from the tracked la2004 artifact (the site types them while citing that
  // from the tracked la2004 artifact (the site types them while citing that
  // file — same pattern as the obliquity tables); calibration scalars from
  // astro-reference.
  ...(() => {
    const laskarEcc = (calYear) => {
      const rows = new Map(rd('public/input/la2004-orbital-solution.json').data.map((r) => [r.year, r.eccentricity]));
      const t = calYear - 2000;
      if (rows.has(t)) return rows.get(t);
      const lo = Math.floor(t / 1000) * 1000;
      const hi = lo + 1000;
      if (!rows.has(lo) || !rows.has(hi)) throw new Error(`model-values: La2004 grid has no bracket for ${calYear}`);
      return rows.get(lo) + ((t - lo) / 1000) * (rows.get(hi) - rows.get(lo));
    };
    // the PUBLISHED eccentricity — the one-source N-body series (the value the
    // Earth panel, the Sun's equation of centre and the cardinal chain read)
    const oeEcc = (y) => oneMovement().e(y);
    const out = {
      speedOfLight: { get: () => astro.physicalConstants.speedOfLight, render: (v) => thousands(v, 3), unit: 'km/s' },
      periLongJ2000: { get: () => astro.earthOrbital.earthPerihelionLongitudeJ2000, render: (v) => Number(v).toFixed(3), unit: '°', note: 'the IAU/Standish MEAN element (JPL Keplerian-elements table, 1800–2050 fit); the series\' secular element is earthSeriesPeriLongJ2000' },
      periLongShift1246to2000: { get: () => astro.earthOrbital.earthPerihelionLongitudeJ2000 - 90, render: (v) => Number(v).toFixed(3), unit: '°', note: 'derived: J2000 longitude − the 90° alignment value' },
    };
    for (const [year, key] of [[1000, '1000AD'], [1246, '1246AD'], [2000, '2000AD'], [2500, '2500AD'], [3000, '3000AD']]) {
      out[`periLongModel${key}`] = { get: () => predictiveMachinery().earthPeriOfDateDeg(year), render: (v) => Number(v).toFixed(3), unit: '°', note: 'the model\'s perihelion longitude of date, ecliptic of date — the series\' ϖ plus the measured osculating-mean offset, the Sun channel\'s value' };
      out[`periLongMeeus${key}`] = { get: () => astro.knownValues[`meeusPeriLong${key}`], render: (v) => Number(v).toFixed(3), unit: '°', note: 'Meeus (1998) citation' };
      // The signed difference model − Meeus, so no surface carries the delta as
      // a literal (model-values 16.0.0 shipped the model 167° off while every
      // page's hand-typed "+0.010°" column still read agreement).
      out[`periLongDelta${key}`] = { get: () => { const d = predictiveMachinery().earthPeriOfDateDeg(year) - astro.knownValues[`meeusPeriLong${key}`]; return ((d + 540) % 360) - 180; }, render: (v) => (Number(v) >= 0 ? '+' : '') + Number(v).toFixed(3), unit: '°', note: 'model − Meeus (1998), wrapped to ±180°' };
    }
    for (const [year, key] of [[2000, '2000AD'], [3000, '3000AD'], [5000, '5000AD'], [10000, '10000AD'], [11725, '11725AD'], [12000, '12000AD'], [15000, '15000AD'], [27000, '27000AD']]) {
      out[`eccModel${key}`] = { get: () => oeEcc(year), render: (v) => Number(v).toFixed(5) };
      out[`eccLaskar${key}`] = { get: () => laskarEcc(year), render: (v) => Number(v).toFixed(5), note: 'La2004 from the tracked artifact (interpolated where off-grid)' };
    }
    return out;
  })(),

  // ── Planet orientation (11-2am) ─────────────────────────────────────────
  // Perihelion longitudes from the tracked elements; the AXIAL periods from
  // the spin channel — each planet's precession constant DERIVED from its own
  // torques on the model's own orbit (Mercury: Cassini-locked, the row is the
  // chain's node period, as the panel shows); the inertial perihelion periods
  // are the chain's (below); the "mean obliquity" is the derived J2000
  // obliquity (acute). No obliquity CYCLE is claimed for any planet (the bands
  // are the `<planet>ObliquityBand*` keys above).
  ...(() => {
    // The "ICRF" periods are the inertial perihelion periods, 1,296,000/|g| from the
    // chain's leading secular mode (Earth: the one-family route); all prograde.
    const planets7 = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    const out = {
      earthAxialPeriod: { get: () => oneYL().axialPrecessionYearsAtYear(2000), render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the J2000 of-date axial precession period' },
      earthIcrfPeriod: { get: () => oneYL().inclinationPrecessionYearsAtYear(2000), render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'Earth’s apsidal period vs the stars — the one-family route' },
    };
    for (const p of planets7) {
      out[`${p}PeriLongJ2000`] = { get: () => chainArt().j2000AnchorElements[p].lonPeriEclipticDeg, render: (v) => Number(v).toFixed(3), unit: '°', note: 'the chain’s J2000 ecliptic longitude of perihelion (the API’s value)' };
      out[`${p}AxialPeriod`] = {
        get: () => (p === 'mercury'
          ? Math.abs(1296000 * 100 / rd('data/nbody-secular-frequencies.json').windowElementRates.mercury.nodeRateArcsecCy)
          : physModel().planets.spin(p).axialPrecessionPeriodYearsJ2000),
        render: (v) => thousands(Math.round(v)),
        unit: 'yr',
        note: p === 'mercury'
          ? 'Cassini-locked: the spin follows the orbit node — the chain\'s measured window node period (1800–2100)'
          : 'the spin channel\'s J2000 axial precession period, 2π/|ψ̇₀| with ψ̇₀ = −α cos ε₀ DERIVED from the planet\'s own torques (same value as the <planet>AxialPrecessionPeriodDerivedYr key; this name kept for the site)',
      };
      out[`${p}IcrfPeriod`] = {
        get: () => 1296000 / Math.abs(chainG(p)),
        render: (v) => thousands(Math.round(v)),
        unit: 'yr',
        note: `inertial perihelion period — the chain’s leading secular mode (${chainArt().g[p].nearestLaskar.mode}); ≡ <${p}PeriPeriodICRF>`,
      };
      out[`${p}MeanObliq`] = { get: () => C.planets[p].obliquityMean, render: (v) => Number(v).toFixed(2), unit: '°', note: 'the K eccentricity law\'s obliquity input since Phase 7 commit 2: the derived J2000 obliquity (IAU pole vs the chain\'s plane), acute' };
    }
    return out;
  })(),

  // ── Eccentricity cycles (11-2an) ────────────────────────────────────────
  // Cycle periods LIVE from the engine — the chain's OWN g-mode beat
  // (keplerian-chain computeSecularShape).
  ...(() => {
    const planets7 = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
    const out = {};
    for (const p of planets7) {
      out[`${p}EccCycle`] = { get: () => C.planets[p].wobblePeriod, render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the chain\'s OWN g-mode beat (dominant mode × largest companion of the eccentricity vector — the panel\'s "Eccentricity Cycle (g-mode beat)" row)' };
    }
    return out;
  })(),

  // ── Deep-time epoch tables + tidal-lock + Driver-2 scalars (11-2ao) ─────
  // Everything runs LIVE through the deep-time engine at the named epochs:
  // Devonian t = 380 Ma, Hadean t = the moon-genesis age (the END of the cited
  // distance history, 4429 Ma — the epochs derive from the recorded age), future
  // t = −200 Ma. Moon distances use the cited history's mean distance
  // (the site convention — the solar-Δa corrected engine value differs by
  // ~300 km). Lock-state values derive from the angular-momentum asymptote
  // (Kepler at a_lock gives the 47-day mutual day; days/year uses the
  // rounded 47 by the site's convention). Shrink ppm = mass-loss fraction ×
  // elapsed years (the site's Hadean 423 was a hand-rounding of the derived
  // 422 — fixed site-side).
  ...(() => {
    const P = () => dtl().EPOCH_PARAMS;
    // the raw distance is the engine's cited history (the AstroGeo22 shape on
    // the J2000 anchor).
    const rawMoonKm = (tMa) => dtl().meanMoonDistanceAtAge(tMa);
    const genesisMa = () => astro.knownValues.moonGenesisAgeGa * 1000;
    /** The eclipse formula's statistics at J2000 on the seated package model (memoised). @returns {any} */
    const eclipseStatsJ2000 = (() => { /** @type {any} */ let s; return () => { if (!s) { const m = physModel(); s = m.eclipse.formula.statisticsAt(/** @type {number} */ (m.time.positionYearToJDTT(2000))); if (!s) throw new Error('eclipse statistics at J2000: null'); } return s; }; })();
    /** The node family's recurrence the formula names Saros today (ONE home: TODAYS_RECURRENCE_NAMES). @returns {any} */
    const eclipseSaros = (() => { /** @type {any} */ let r; return () => { if (!r) { const m = physModel(); const rec = m.eclipse.formula.recurrencesAt(/** @type {number} */ (m.time.positionYearToJDTT(2000))); r = rec && rec.node.find((/** @type {any} */ x) => /saros/i.test(String(x.name || ''))); if (!r) throw new Error('the Saros is not among the node recurrences at J2000'); } return r; }; })();
    /** The early recession scenario on tools/lib's readers (the Node gates' instrument; the browser builds the same on the chain's). @returns {any} */
    const earlyRecession = (() => { /** @type {any} */ let er; return () => { if (!er) { const d = dtl(), P = d.EPOCH_PARAMS; const { createEarlyRecession } = require(join(ROOT, 'packages', 'physics', 'src', 'moon', 'early-recession.cjs')); er = createEarlyRecession({ constants: { earthRadiusMetres: P.earthRadiusM, moonRadiusMetres: phys.DEFAULT_CONSTANTS.bodyDiametersKm.moon / 2 * 1000, gmEarthMoonM3S2: P.gmEarthMoonM3S2, moonMassKg: P.moonMassKg, earthMassKg: P.earthMassKg, moonEccentricityFactor: P.moonEccentricityFactor }, fns: { moonDistanceMetresAtAge: d.meanMoonDistanceMetresAtAge, lodSecondsAtDistanceMetres: d.dayLengthLaw.lodSecondsBeyondEdgeAtDistance } }); } return er; }; })();
    const lockLodSeconds = () => {
      const p = P();
      return 2 * Math.PI * Math.sqrt(dtl().dayLengthLaw.lockDistanceMetres() ** 3 / p.gmEarthMoonM3S2);   // the day-length law's lock (plan 71 B)
    };
    const epochs = { Devonian: () => 380, Hadean: genesisMa, '200MyrFuture': () => -200 };
    /** The first solar eclipse after the navigable domain's past edge, memoised (one ~30-s scan
     *  on the seated model). @returns {any} */
    const genesisEclipse = (() => {
      /** @type {any} */ let ev;
      return () => {
        if (ev) return ev;
        const m = physModel();
        const jdEdge = m.time.positionYearToJDUT(m.time.navigableYearRange().yearMin);
        const found = m.eclipse.firstSolarEclipseAfterJD(jdEdge, { maxDays: 2000 });
        if (!found) throw new Error('genesisFirstSolarEclipse: no solar eclipse within 2,000 days of the navigable edge');
        ev = { ...found, jdEdge, kind: found.ground ? (found.umbraKm < 0 ? 'total' : 'annular') : 'partial' };
        return ev;
      };
    })();
    const out = {
      daysPerYearAtDevonian: { get: () => dtl().meanYearInDaysAtAge(380), render: (v) => Number(v).toFixed(2), unit: 'd/yr', note: 'matches Wells 1963 ~400 to 0.01%' },
      moonDistanceAtHadeanRE: { get: () => rawMoonKm(genesisMa()) / astro.physicalConstants.earthParallaxRadiusKm, render: (v) => Number(v).toFixed(2), unit: 'R_E' },
      // plan 30 (the owner's "an hour steps 54 minutes" question): the tropical year OF DATE at the
      // end of the cited history is the sidereal year beaten with the composed clock,
      // 1/T_trop = 1/T_sid + 1/T_p(t) — a kinematic relation that holds at every epoch. Plan 31 A: the
      // clock there is the COUPLED spin–orbit precession — inside the Laplace radius the Moon's orbit
      // precesses about the equator and its torque no longer precesses the spin about the ecliptic
      // pole; the lunar term carries the regime factor R(t) (earth/laplace-plane.cjs, ONE home). The
      // former ecliptic form read 8.96 yr at the edge (the lunar term at full strength on the
      // ecliptic); the coupled state reads ~2,000 yr, the solar-only form 17,600 — the Moon's orbit
      // still transmits the Sun's torque on it to the Earth. The tropical year of date follows.
      axialPrecAtHadeanYr: { get: () => dtl().meanLunisolarPrecessionPeriodYearsAtAge(genesisMa()), render: (v) => Number(v).toFixed(2), unit: 'yr', note: 'the composed lunisolar precession period at the end of the cited history, to two decimals (axialPrecAtHadean is the rounded form) — since plan 31 A the coupled spin–orbit precession of the Laplace-plane regime (the lunar term × R(t)); the ecliptic form it replaced is axialPrecAtHadeanEclipticFormYr' },
      axialPrecAtHadeanEclipticFormYr: { get: () => { const t = genesisMa(), d = dtl(); const w = d.LOD_KINEMATIC_J2000_S / d.meanLodSecondsAtAge(t), lf = Math.pow(d.A_MOON_NOW_M / d.meanMoonDistanceMetresAtAge(t), 3), fS = d.PRECESSION_SOLAR_SHARE_J2000, p0 = d.precessionRateJ2000ArcsecPerYr(), c = d.precessionObliquityFactorAtAge(t); return 1296000 / (w * p0 * (fS + (1 - fS) * lf) * c); }, render: (v) => Number(v).toFixed(2), unit: 'yr', note: 'the composed law\'s ECLIPTIC form at the edge — the lunar term at full strength on the ecliptic, R ≡ 1 (the value published before plan 31 A; Farhat et al. 2022\'s own precession column is this form): the record, never a surface' },
      axialPrecAtHadeanSolarOnlyYr: { get: () => { const t = genesisMa(), d = dtl(); const w = d.LOD_KINEMATIC_J2000_S / d.meanLodSecondsAtAge(t), fS = d.PRECESSION_SOLAR_SHARE_J2000, p0 = d.precessionRateJ2000ArcsecPerYr(), c = d.precessionObliquityFactorAtAge(t); return 1296000 / (w * p0 * fS * c); }, render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the solar torque on the bulge alone at the edge (the lunar term gone): the upper bound the coupled state sits under, since the Moon\'s orbit transmits the Sun\'s torque on it' },
      laplaceRadiusJ2000RE: { get: () => dtl().meanLaplaceRadiusMetresAtAge(0) / 1000 / astro.physicalConstants.earthParallaxRadiusKm, render: (v) => Number(v).toFixed(2), unit: 'R_E', note: 'the Laplace radius on the J2000 oblateness — r_L⁵ = J₂R²a_p³(M_E/M_S)(1 − e²)^{3/2}; the lunar orbit precesses about the ecliptic far outside it, about the equator inside (plan 31 A)' },
      laplaceRadiusAtHadeanRE: { get: () => dtl().meanLaplaceRadiusMetresAtAge(genesisMa()) / 1000 / astro.physicalConstants.earthParallaxRadiusKm, render: (v) => Number(v).toFixed(2), unit: 'R_E', note: 'the Laplace radius at the cited history\'s end on the hydrostatic J₂ of date (∝ ω²): the Moon at 6.2 R⊕ is well inside it' },
      lunarRegimeOnePercentAgeMa: { get: () => { const d = dtl(); for (let t = 0; t <= genesisMa(); t += 1) { const r = d.meanLunarRegimeFactorAtAge(Math.min(t, genesisMa())); if (r !== null && 1 - r > 0.01) return t; } return null; }, render: (v) => thousands(Math.round(v)), unit: 'Ma', note: 'the first age (from today) where the Laplace-plane regime moves the composed law\'s lunar term by more than 1 %: outside it the clock is the ecliptic form to that precision' },
      lunarRegimeOnePercentMoonRE: { get: () => { const d = dtl(); for (let t = 0; t <= genesisMa(); t += 1) { const r = d.meanLunarRegimeFactorAtAge(Math.min(t, genesisMa())); if (r !== null && 1 - r > 0.01) return d.meanMoonDistanceMetresAtAge(t) / 1000 / astro.physicalConstants.earthParallaxRadiusKm; } return null; }, render: (v) => Number(v).toFixed(1), unit: 'R_E', note: 'the Moon\'s distance at that age' },
      lunarRegimeLunarTermShiftAt2460MaPct: { get: () => 100 * (1 - dtl().meanLunarRegimeFactorAtAge(2460)), render: (v) => Number(v).toFixed(2), unit: '%', note: 'how far the Laplace-plane regime (the free inclination of date included) moves the lunar term at the Lantink 2022 referee — against its 8 % σ' },
      lunarFreeInclinationAtHadeanDeg: { get: () => dtl().meanLunarFreeInclinationDegAtAge(genesisMa()), render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the Moon\'s free inclination (to the Laplace plane) at the cited history\'s end — DERIVED on the cited distance: sin i_L ∝ a^{−1/2} (the tidal torque along the precession pole; shipped), from 5.157° today; the band\'s other edge is the κ = 1/4 twin' },
      lunarFreeInclinationAtHadeanBandDeg: { get: () => dtl().meanLunarFreeInclinationBandDegAtAge(genesisMa()), render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the same under κ = 1/4 (the constant-lag class) — the band every surface that reads the free inclination carries; Goldreich 1966\'s ~10° at 10 R⊕ sits between the two' },
      lunarFreeInclinationAt2460MaDeg: { get: () => dtl().meanLunarFreeInclinationDegAtAge(2460), render: (v) => Number(v).toFixed(2), unit: 'degrees' },
      lunarFreeInclinationAt2460MaBandDeg: { get: () => dtl().meanLunarFreeInclinationBandDegAtAge(2460), render: (v) => Number(v).toFixed(2), unit: 'degrees' },
      // PLAN 31 B (published in the plan-34 cascade) — the Moon's AXIAL TILT OF DATE: the Cassini state on the
      // regime the model carries (ONE home moon/cassini-state; the package model's own instrument,
      // moon.axialTiltAtYear / axialTiltTransition — the API's /moon rows and the browser pose the Moon's axis
      // from the same). DERIVED on the regime and a cited figure (Yoder 1995, Williams et al. 2014), the early
      // figure hydrostatic inside 15 R⊕ (today's figure frozen holds no state 1 inside 7 R⊕); a labelled band,
      // never a dated event (doc 111 §1.49). The derived-Moon page and the paper read these keys.
      lunarObliquityAtHadeanDeg: { get: () => Math.abs(/** @type {any} */ (physModel().moon.axialTiltAtYear(2000 - genesisMa() * 1e6)).obliquityToOrbitDeg), render: (v) => Number(v).toFixed(2), unit: 'degrees', note: 'the Moon\'s obliquity to its orbit normal at the cited history\'s end — Cassini state 1, the spin axis within a degree of the orbit normal (the shipped reading: the figure hydrostatic inside 15 R⊕, the inclination\'s exponent 1/2)' },
      lunarObliquityAtHadeanState: { get: () => /** @type {any} */ (physModel().moon.axialTiltAtYear(2000 - genesisMa() * 1e6)).state, render: (v) => String(v), unit: 'Cassini state', note: '1 early (the low-obliquity state), 2 today' },
      lunarCassiniTransitionRE: { get: () => /** @type {any} */ (physModel().moon.axialTiltTransition()).moonDistanceRE, render: (v) => Number(v).toFixed(2), unit: 'R_E', note: 'where Cassini state 1 merges with its unstable partner and vanishes on the shipped reading — Ward (1975)\'s 34 R⊕, reproduced on the cited history with nothing fitted' },
      lunarCassiniTransitionMa: { get: () => /** @type {any} */ (physModel().moon.axialTiltTransition()).ageMa, render: (v) => Math.round(Number(v)).toLocaleString('en-US'), unit: 'Ma', note: 'the age of the transition on the shipped reading — the band\'s, not a date (lunarCassiniTransitionEarliestMa … LatestMa)' },
      lunarCassiniTransitionEarliestMa: { get: () => /** @type {any} */ (physModel().moon.axialTiltTransition()).bandAgeMa.earliest, render: (v) => Math.round(Number(v)).toLocaleString('en-US'), unit: 'Ma', note: 'the earliest transition among the band\'s four readings (the figure hydrostatic inside 15 or 21 R⊕ × the inclination\'s exponent 1/2 or 1/4)' },
      lunarCassiniTransitionLatestMa: { get: () => /** @type {any} */ (physModel().moon.axialTiltTransition()).bandAgeMa.latest, render: (v) => Math.round(Number(v)).toLocaleString('en-US'), unit: 'Ma', note: 'the latest transition among the band\'s four readings' },
      lunarObliquityBeforeTransitionDeg: { get: () => Math.abs(/** @type {any} */ (physModel().moon.axialTiltTransition()).lastState1Deg), render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the last obliquity state 1 holds before it vanishes (the shipped reading)' },
      lunarObliquityAfterTransitionDeg: { get: () => Math.abs(/** @type {any} */ (physModel().moon.axialTiltTransition()).state2Deg), render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the state-2 obliquity the Moon falls to at the transition — Ward\'s non-equilibrium episode (a damped oscillation the equilibrium picture draws as a jump); it decays with the recession to today\'s value' },
      lunarObliquityAt2460MaDeg: { get: () => Math.abs(/** @type {any} */ (physModel().moon.axialTiltAtYear(2000 - 2460e6)).obliquityToOrbitDeg), render: (v) => Number(v).toFixed(2), unit: 'degrees', note: 'state 2 at the Lantink et al. 2022 anchor\'s age' },
      lunarObliquityAt1400MaDeg: { get: () => Math.abs(/** @type {any} */ (physModel().moon.axialTiltAtYear(2000 - 1400e6)).obliquityToOrbitDeg), render: (v) => Number(v).toFixed(2), unit: 'degrees', note: 'state 2 at the Xiamaling anchor\'s age' },
      lunarObliquityJ2000DerivedDeg: { get: () => Math.abs(/** @type {any} */ (physModel().moon.axialTiltAtYear(2000)).obliquityToOrbitDeg), render: (v) => Number(v).toFixed(4), unit: 'degrees', note: 'the same instrument at J2000 — anchored on the measured composition (moonAxialTilt in the model\'s own convention), the equation\'s own value 0.4 % off it' },
      // PLAN 33 (published in the plan-34 cascade) — the eclipse formula's STATISTICS at J2000 on the mean
      // elements (ONE home eclipse/formula statisticsAt / recurrencesAt; the API's /moon rows serve the same of
      // date): a band on the mean elements, never a count of dated events.
      eclipseYearDaysJ2000: { get: () => eclipseStatsJ2000().eclipseYearDays, render: (v) => Number(v).toFixed(2), unit: 'days', note: 'the Sun\'s return to the same lunar node: 1/T_ecl = 1/T_sid + 1/T_node' },
      eclipseSeasonsPerYearJ2000: { get: () => eclipseStatsJ2000().seasonsPerYear, render: (v) => Number(v).toFixed(3), unit: 'per year', note: '2·T_trop/T_ecl — the eclipse seasons per tropical year' },
      lunarEclipsesPerYearJ2000: { get: () => eclipseStatsJ2000().lunar.perYear.any, render: (v) => Number(v).toFixed(2), unit: 'per year', note: 'any lunar eclipse (penumbral included) on the mean elements: the share of full Moons with |sin F| inside the penumbral limit times the synodic months per year' },
      lunarUmbralEclipsesPerYearJ2000: { get: () => eclipseStatsJ2000().lunar.perYear.umbral, render: (v) => Number(v).toFixed(2), unit: 'per year', note: 'partial or total (the Moon touches the umbra)' },
      solarEclipsesPerYearJ2000: { get: () => eclipseStatsJ2000().solar.perYear.any, render: (v) => Number(v).toFixed(2), unit: 'per year', note: 'any solar eclipse somewhere on Earth, on the mean elements' },
      solarCentralEclipsesPerYearJ2000: { get: () => eclipseStatsJ2000().solar.perYear.central, render: (v) => Number(v).toFixed(2), unit: 'per year', note: 'total or annular (the axis meets the Earth)' },
      sarosSynodicMonths: { get: () => eclipseSaros().synodicMonths, render: (v) => String(v), unit: 'synodic months', note: 'the node family\'s primitive recurrence the formula names Saros today (223 months ≈ 242 draconic): the recurrences of date keep the (months, cycles) pair, the name is today\'s' },
      sarosDraconicMonths: { get: () => eclipseSaros().cycles, render: (v) => String(v), unit: 'draconic months', note: 'the draconic count of the same pair' },
      // PLAN 31 B+C (published in the plan-34 cascade) — the origin chapter's HAND-OFF: the early recession
      // scenario from the first station to the cited history's first sample (ONE home moon/early-recession; a
      // LABELLED SCENARIO: the input's own law read off its first segment, the band its window), the day, the
      // month and the Moon's apparent size at the first station by the chain's own LOD form (derived).
      lunarOriginFirstStationRE: { get: () => earlyRecession().scenario.firstStationEarthRadii, render: (v) => Number(v).toFixed(1), unit: 'R_E', note: 'where the cited accretion runs assemble the Moon (1.2–1.4 Roche radii: Ida, Canup & Stewart 1997; Kokubo, Ida & Makino 2000) — the origin chapter\'s first station' },
      lodAtFirstStationHr: { get: () => earlyRecession().stateAt(earlyRecession().scenario.firstStationEarthRadii).dayHours, render: (v) => Number(v).toFixed(2), unit: 'hr', note: 'the Earth\'s day when the Moon had gathered at the first station — the chain\'s own angular-momentum form at that distance (DERIVED)' },
      monthAtFirstStationHr: { get: () => earlyRecession().stateAt(earlyRecession().scenario.firstStationEarthRadii).monthHours, render: (v) => Number(v).toFixed(1), unit: 'hr', note: 'the Moon\'s orbital period at the first station (Kepler on the pair\'s GM)' },
      moonDiameterAtFirstStationDeg: { get: () => earlyRecession().stateAt(earlyRecession().scenario.firstStationEarthRadii).moonDiameterDeg, render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the Moon\'s apparent diameter from the Earth at the first station (half a degree today)' },
      lunarOriginHandoverYr: { get: () => /** @type {any} */ (earlyRecession().handover()).years, render: (v) => Number(Number(v).toPrecision(2)).toLocaleString('en-US'), unit: 'yr', note: 'the time from the first station to the cited history\'s first sample on the law its first segment expresses (da/dt ∝ a^(−11/2), the 3-sample window) — the input\'s own extrapolation, a SCENARIO, quoted to two figures' },
      lunarOriginHandoverBandMinYr: { get: () => /** @type {any} */ (earlyRecession().handover()).bandYears[1], render: (v) => Number(Number(v).toPrecision(2)).toLocaleString('en-US'), unit: 'yr', note: 'the same on the 10-sample window (the band\'s short edge)' },
      lunarOriginHandoverBandMaxYr: { get: () => /** @type {any} */ (earlyRecession().handover()).bandYears[0], render: (v) => Number(Number(v).toPrecision(2)).toLocaleString('en-US'), unit: 'yr', note: 'the same on the 1-sample window (the band\'s long edge)' },
      lunarMeanPlaneFromEclipticAtHadeanDeg: { get: () => dtl().meanLaplaceTiltFromEclipticDegAtAge(genesisMa()), render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the lunar orbit\'s MEAN plane (the Laplace plane) at the edge, from the ecliptic — the cited obliquity there less the plane\'s tilt from the equator; the free inclination swings about it with the node cycle' },
      // plan 31 A2 — the lunar plane of date in the SERIES (moon/plane-of-date.cjs): Meeus's
      // "flattening" latitude term −2235 µ° sin L′ IS the Laplace plane's J2000 tilt (the coupled solve
      // reads 8.25″ for its 8.05″; the e·θ sideband 125.8 µ° for Meeus's 127); the series rides the
      // tilt's shape θ(t)/θ(0) on Meeus's anchor and the free inclination's F-class scales.
      lunarMeanPlaneTiltJ2000Arcsec: { get: () => 2235e-6 * 3600, render: (v) => Number(v).toFixed(2), unit: '″', note: 'the Moon\'s mean plane from the ecliptic today — Meeus Ch. 47\'s flattening-of-the-Earth latitude term (−2235 µ° sin L′), the anchor the series\' composition keeps' },
      lunarMeanPlaneTiltModelJ2000Arcsec: { get: () => dtl().meanLaplaceTiltFromEclipticDegAtAge(0) * 3600, render: (v) => Number(v).toFixed(2), unit: '″', note: 'the same from the coupled spin–orbit solve on the model\'s own constants — 3 % above Meeus\'s fitted anchor (the Horizons referee prefers the anchor by 0.003″ of latitude scatter): the shape θ(t)/θ(0) is the physics the series carries' },
      // The derived Moon's LABORATORY readings (plan 73's leftover (b), the rider of 2026-12-29):
      // data/derived-moon-lab.json, written by tools/verify/derived-moon-lab.js from what the four live
      // amplitude laboratories under tools/explore and the Laplace tilt's candidate re-solve PRINT. The
      // derived-Moon page typed these readings ("100.0 ± 0.1 %", "99.8 %", "101 ± 8 %", "2 ppm", "0.08″",
      // "4.98–5.30°") and two had parted from the instruments; these keys are the record (doc 111 §1.54).
      ...(() => {
        const lab = () => rd('data/derived-moon-lab.json');
        return {
          moonLabLongitudeTopMatchMeanPct: { get: () => lab().amplitudes.longitude_top_match.mean_pct, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the 3-body laboratory\'s mean amplitude ratio (derived / Meeus) over the twenty largest longitude terms — 40 yr at 0.01 d on the model\'s own constants, nothing fitted (derive-meeus-amplitudes.js)' },
          moonLabLongitudeTopMatchMaxDeviationPct: { get: () => lab().amplitudes.longitude_top_match.max_abs_deviation_pct, render: (v) => Number(v).toFixed(1), unit: '%', note: 'the largest |ratio − 100| among those twenty (the (2,1,−1,0) term)' },
          moonLabLongitudeTopCount: { get: () => lab().amplitudes.longitude_top_match.n, render: (v) => String(v), note: 'how many longitude terms the laboratory compares' },
          moonLabLatitudeMainMatchPct: { get: () => lab().amplitudes.latitude_main_match_pct, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the leading latitude amplitude (sin F) derived / Meeus\'s 5.128122°' },
          moonLabDistanceRecoveryPct: { get: () => lab().distance.weighted_recovery_pct, render: (v) => Number(v).toFixed(1), unit: '%', note: 'the Σr distance family\'s amplitude-weighted recovery against Meeus\'s distance column (derive-meeus-distance-amplitudes.js)' },
          moonLabEquationOfCentreIdentityPpm: { get: () => Math.abs(lab().amplitudes.equation_of_centre.ppm), render: (v) => Number(v).toFixed(0), unit: 'ppm', note: '|2e − e³/4 at the framework e_M − Meeus\'s 6.288774°| / Meeus — the identity the e_M input is DEFINED by, closed here as arithmetic' },
          moonLabOsculatingInclinationMinDeg: { get: () => lab().amplitudes.osculating_i_swing_deg.min, render: (v) => Number(v).toFixed(2), unit: 'degrees', note: 'the osculating inclination\'s least value over the laboratory\'s run — the node-cycle swing the Sun drives' },
          moonLabOsculatingInclinationMaxDeg: { get: () => lab().amplitudes.osculating_i_swing_deg.max, render: (v) => Number(v).toFixed(2), unit: 'degrees', note: 'its greatest' },
          moonLabFlatteningLpMinusFMatchPct: { get: () => lab().planetary.flattening_lp_minus_f.match_pct, render: (v) => Number(v).toFixed(1), unit: '%', note: 'the longitude\'s J₂ "flattening" term sin(L′ − F): the pure-J₂ differential of the 600-yr planetary laboratory against Meeus\'s 1962 µ° (derive-planetary-lunar-terms.js PART B1)' },
          moonLabA2JointLsqMicroDeg: { get: () => lab().planetary.joint_lsq_family.jupiter_a2_micro_deg, render: (v) => String(v), unit: 'µ°', note: 'the A2 family (L′ + ϖ − 2λ_J) by joint least squares over the laboratory\'s 600 yr — the Jupiter member of the Lp + ϖ − 2λ_P family (PART C)' },
          moonLabA2MeeusMicroDeg: { get: () => lab().planetary.joint_lsq_family.jupiter_a2_meeus_micro_deg, render: (v) => String(v), unit: 'µ°', note: 'Meeus\'s fitted A2 amplitude' },
          moonLabA2JointLsqVsMeeusPct: { get: () => lab().planetary.joint_lsq_family.jupiter_a2_vs_meeus_pct, render: (v) => Number(v).toFixed(0), unit: '%', note: 'the laboratory\'s A2 over Meeus\'s — the one family the laboratory over-reads: a near-resonant planetary term whose amplitude is window-sensitive; the page had typed 101 ± 8 % from an earlier protocol' },
          moonLabKplBudgetResidualArcsecPerCy2: { get: () => lab().budget.residual_arcsec_per_cy2, render: (v) => Number(v).toFixed(3), unit: '″/cy²', note: 'the L′ T² budget: the shipped planetary remainder minus the primary-source parts (Chapront 2002\'s planetary + J₂ figure, Lieske\'s frame) — the residual is the Meeus-era tidal-convention gap (v4-kpl-budget.js)' },
          laplaceTiltRefereeJplArcsec: { get: () => lab().laplace.referees.jpl_arcsec, render: (v) => Number(v).toFixed(3), unit: '″', note: 'the Laplace tilt the DE441 referee re-fit reads (the plan 78 A instrument\'s referee), beside ELP\'s lunarMeanPlaneTiltJ2000Arcsec' },
          laplaceTiltCandidateMinArcsec: { get: () => lab().laplace.candidate_min_arcsec, render: (v) => Number(v).toFixed(2), unit: '″', note: 'the least of the coupled solve\'s re-solves over its candidate factor sets (the physical inclination factor, the third-law share, cos i₀ on β_M, the solar rate as observed — laplace-solve-candidates.cjs)' },
          laplaceTiltCandidateMaxArcsec: { get: () => lab().laplace.candidate_max_arcsec, render: (v) => Number(v).toFixed(2), unit: '″', note: 'its greatest — the band the shipped 8.25″ sits in; the anchor stays ELP\'s' },
        };
      })(),
      lunarLatitudeAmplitudeAtHadeanDeg: { get: () => { const d = dtl(); return 5.128122 * Math.sin(d.meanLunarFreeInclinationDegAtAge(genesisMa()) * Math.PI / 180) / Math.sin(d.meanLunarFreeInclinationDegAtAge(0) * Math.PI / 180); }, render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the leading latitude amplitude (5.128° sin F today) at the cited history\'s end — the F-odd family ∝ sin i_L on the derived free inclination (moon/plane-of-date.cjs)' },
      lunarOrbitEclipticInclinationAtHadeanMinDeg: { get: () => { const d = dtl(), t = genesisMa(); return Math.abs(d.meanLaplaceTiltFromEclipticDegAtAge(t) - d.meanLunarFreeInclinationDegAtAge(t)); }, render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'the lunar orbit\'s inclination to the ECLIPTIC at the edge, its least over the node cycle — the mean plane\'s tilt less the free inclination' },
      lunarOrbitEclipticInclinationAtHadeanMaxDeg: { get: () => { const d = dtl(), t = genesisMa(); return d.meanLaplaceTiltFromEclipticDegAtAge(t) + d.meanLunarFreeInclinationDegAtAge(t); }, render: (v) => Number(v).toFixed(1), unit: 'degrees', note: 'its greatest — the sum; eclipses come in the two seasons where the Sun crosses the mean plane\'s node line' },
      lunarNodeAtHadeanYr: { get: () => dtl().meanLunarNodePrecessionAtAge(genesisMa()) / (365.25 * 86400), render: (v) => Number(v).toFixed(2), unit: 'Julian yr', note: 'the lunar node\'s regression period of date at the edge — the oblateness term dominating (plan 31 A); the solar form alone is lunarNodeSolarAtHadeanYr' },
      lunarNodeSolarAtHadeanYr: { get: () => dtl().meanLunarNodeSolarPrecessionAtAge(genesisMa()) / (365.25 * 86400), render: (v) => thousands(Math.round(v)), unit: 'Julian yr' },
      lunarPerigeeAtHadeanYr: { get: () => dtl().meanLunarPerigeePrecessionAtAge(genesisMa()) / (365.25 * 86400), render: (v) => Number(v).toFixed(2), unit: 'Julian yr', note: 'the lunar perigee\'s advance period of date at the edge — the oblateness term dominating' },
      lunarPerigeeSolarAtHadeanYr: { get: () => dtl().meanLunarPerigeeSolarPrecessionAtAge(genesisMa()) / (365.25 * 86400), render: (v) => thousands(Math.round(v)), unit: 'Julian yr' },
      axialPrecMinimumYr: { get: () => { const d = dtl(); let v = Infinity; for (let t = 4000; t <= genesisMa(); t += 0.1) { const p = d.meanLunisolarPrecessionPeriodYearsAtAge(Math.min(t, genesisMa())); if (p !== null && p < v) v = p; } return v; }, render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the shortest the composed clock ever gets: the coupled state bottoms near twice the Laplace radius and lengthens again as the Moon enters the equatorial regime (plan 31 A)' },
      axialPrecMinimumAgeMa: { get: () => { const d = dtl(); let v = Infinity, at = null; for (let t = 4000; t <= genesisMa(); t += 0.1) { const p = d.meanLunisolarPrecessionPeriodYearsAtAge(Math.min(t, genesisMa())); if (p !== null && p < v) { v = p; at = t; } } return at; }, render: (v) => thousands(Math.round(v)), unit: 'Ma' },
      siderealYearAtHadeanSiDays: { get: () => dtl().meanSiderealYearSecondsAtAge(genesisMa()) / 86400, render: (v) => Number(v).toFixed(2), unit: 'SI d', note: 'the sidereal year of date at the end of the cited history (the solar-mass law)' },
      tropicalYearAtHadeanSiDays: { get: () => dtl().meanTropicalYearSecondsAtAge(genesisMa()) / 86400, render: (v) => Number(v).toFixed(1), unit: 'SI d', note: 'the tropical year of date at the end of the cited history: 1/T_trop = 1/T_sid + 1/T_p(t) with the composed clock — shorter than the sidereal year by one turn of the equinox per clock period, so the gap closes as the clock lengthens' },
      tropicalYearAtHadeanSolarDays: { get: () => dtl().meanYearInDaysAtAge(genesisMa()), render: (v) => thousands(Math.round(v)), unit: 'solar days of date', note: 'the same tropical year in solar days of date (the day 5.5 h): the count a rhythmite would record at the edge' },
      // The length-of-year figure (08_LengthOfYear_genesis.png) plots the SIDEREAL year in solar
      // days, not the tropical one above it: the sidereal year is the orbit's own period and is
      // defined at every epoch, while the tropical year is a beat against a clock that varies by
      // orders of magnitude across this history. The two were 1,590 and 1,429 at the edge under
      // the ecliptic-form clock; since plan 31 A lengthened it they print alike, which is how the
      // site's literals went from harmless to indistinguishable from the tropical key — the
      // reason these two exist rather than the figure borrowing tropicalYearAtHadeanSolarDays.
      // Built as (sidereal / tropical) × meanYearInDaysAtAge rather than from a day of its own:
      // that is the SAME solar day of date the tropical key divides by (kinematic LOD + the
      // ecliptic missing-motion term, doc 111 §1.36), so this pair differs only by the year
      // definition. tools/lib's siderealYearDaysOfDate divides by the bare kinematic LOD and
      // takes a calendar year, so it is not the sibling of the key beside this one.
      siderealYearAtHadeanSolarDays: { get: () => { const d = dtl(), a = genesisMa(); return (d.meanSiderealYearSecondsAtAge(a) / d.meanTropicalYearSecondsAtAge(a)) * d.meanYearInDaysAtAge(a); }, render: (v) => thousands(Math.round(v)), unit: 'solar days of date', note: 'the sidereal year in solar days of date at the end of the cited history — the orbit\'s own period over the day the UT clock counts; the left-hand end of the length-of-year figure' },
      siderealYearAt1GyrFutureSolarDays: { get: () => { const d = dtl(), a = -1000; return (d.meanSiderealYearSecondsAtAge(a) / d.meanTropicalYearSecondsAtAge(a)) * d.meanYearInDaysAtAge(a); }, render: (v) => thousands(Math.round(v)), unit: 'solar days of date', note: 'the same sidereal year in solar days at +1 Gyr (forward-extrapolation region) — the right-hand end of the length-of-year figure' },
      tropicalYearAtHadeanOverJ2000: { get: () => dtl().meanTropicalYearSecondsAtAge(genesisMa()) / dtl().meanTropicalYearSecondsAtAge(0.000001), render: (v) => Number(v).toFixed(4), unit: '', note: 'the ratio of the tropical year at the edge to today\'s — the factor by which a time step sized in the position\'s year count shrinks there (an hour read 54 minutes, plan 30 item I)' },
      // plan 27 step C — the first solar eclipse of the cited history: the model's finder from the
      // navigable domain's past edge (time/navigable-domain through the one bridge — the scene's
      // edge instant), on the Node model seated on both banks. Reproducible, not converged: the
      // clock, the lunar node and perigee (plan 31 A) and the lunar latitude of date (A2: the mean
      // plane's tilt and the free inclination in the series) carry the Laplace-plane regime.
      // The scene's "Jump to Earth–Moon genesis" computes the same live (one home: the
      // package finder); an epoch-consistency row pins the two instants.
      genesisFirstSolarEclipseJD: { get: () => genesisEclipse().jd, render: (v) => Number(v).toFixed(5), unit: 'JD (UT)', note: 'the scene\'s UT axis — the Julian Day field lands on it' },
      genesisFirstSolarEclipseAgeMa: { get: () => genesisEclipse().ageMa, render: (v) => Number(v).toFixed(4), unit: 'Ma' },
      genesisFirstSolarEclipseDaysAfterEdge: { get: () => genesisEclipse().jd - genesisEclipse().jdEdge, render: (v) => Number(v).toFixed(2), unit: 'UT days (solar days of date)' },
      genesisFirstSolarEclipseType: { get: () => genesisEclipse().kind, render: (v) => String(v), unit: '' },
      genesisFirstSolarEclipseGamma: { get: () => genesisEclipse().gamma, render: (v) => Number(v).toFixed(4), unit: '' },
      genesisFirstSolarEclipseUmbraRadiusKm: { get: () => Math.abs(genesisEclipse().umbraKm), render: (v) => thousands(Math.round(v)), unit: 'km', note: 'on the fundamental plane; total where the finder\'s umbra radius is negative' },
      genesisFirstSolarEclipsePenumbraRadiusKm: { get: () => genesisEclipse().penumbraKm, render: (v) => thousands(Math.round(v)), unit: 'km' },
      // the modern comparator of the genesis umbra, on the SAME instrument and the SAME plane: the largest umbra radius
      // on the fundamental plane among the total-geometry solar eclipses the finder lists over 1900–2100 (the JPL-gated
      // century on each side of J2000). A typed comparator had drifted two ways ("under 100 km" in the paper, "a tenth"
      // of 1,551 km on the website): measured 2026-12-28, the maximum 101.9 km (mid-2000, the Moon near perigee), the
      // median 51.9, the 2024-04-08 eclipse 65.2 — the ground path is wider by the oblique projection (doc 111 §1.35).
      solarUmbraRadiusModernMaxKm: { get: () => { const m = physModel(); let best = 0; for (const ev of m.eclipse.findSolarInRange(2415020.5, 2488069.5)) { const u = m.eclipse.shadowRadiiAtJD(ev.jd).umbraKm; if (u < 0 && -u > best) best = -u; } return best; }, render: (v) => String(Math.round(v)), unit: 'km', note: 'the largest umbra radius on the fundamental plane among the total-geometry solar eclipses of 1900–2100, the model\'s own finder and Besselian tier (the genesis row\'s instrument)' },
      genesisFirstSolarEclipseMoonDistanceKm: { get: () => genesisEclipse().moonDistanceKm, render: (v) => thousands(Math.round(v)), unit: 'km' },
      genesisFirstSolarEclipseSynodicMonthDays: { get: () => genesisEclipse().synodicMonthDays, render: (v) => Number(v).toFixed(4), unit: 'd', note: 'the month OF DATE the finder stepped with' },
      tidalLockDaysPerYear: { get: () => C.meanSolarYearDays / Math.round(lockLodSeconds() / 86400), render: (v) => Number(v).toFixed(1), unit: 'd/yr', note: 'over the rounded 47-day lock LOD (site convention)' },
      tidalLockLodDays: { get: () => lockLodSeconds() / 86400, render: (v) => Number(v).toFixed(0), unit: 'd' },
      tidalLockApproachGyr: { get: () => astro.knownValues.tidalLockApproachGyr, render: (v) => String(v), unit: 'Gyr', note: 'prose estimate — beyond the red-giant phase' },
      wellsTidalRate: { get: () => astro.knownValues.wellsTidalRateHrPerMa, render: (v) => String(v), unit: 'hr/Ma', note: 'Wells 1963 citation' },
      wellsRecessionCmYr: { get: () => astro.knownValues.wellsRecessionCmYr, render: (v) => String(v), unit: 'cm/yr' },
      modernLLRRecessionCmYr: { get: () => astro.knownValues.modernLLRRecessionCmYr, render: (v) => String(v), unit: 'cm/yr', note: 'the framework α₁ anchor' },
      ageFromLinearRate: { get: () => 24 / astro.knownValues.wellsTidalRateHrPerMa / 1000, render: (v) => Number(v).toFixed(2), unit: 'Gyr', note: 'derived: 24 hr ÷ the Wells rate' },
      patternEarthAgeGyr: { get: () => astro.knownValues.patternEarthAgeGyr, render: (v) => String(v), unit: 'Gyr', note: 'Patterson 1956 citation' },
      moonGenesisAgeGa: { get: () => astro.knownValues.moonGenesisAgeGa, render: (v) => String(v), unit: 'Ga', note: 'the end of the cited Earth–Moon distance history (Farhat et al. 2022, AstroGeo22; lunar age 4.425 Ga)' },
      // ONE age, three counts (plan 29 option H): the navigable domain's past edge — the scene's
      // Genesis station — measured from the scene epoch through the ONE bridge: in TT Julian years
      // (the axis the physics reads and radiometric ages are in), in orbits (the position's count of
      // tropical years of date), and in solar days (the UT clock's turns of the Earth). The fourth key
      // is what a 365.25-day calendar would print for that day count — a day count in disguise, 53 %
      // over the TT age, written here once so no surface derives it as an age.
      genesisEdgeAgeTTGyr: { get: () => { const m = physModel(); return (C.startmodelJD - m.time.positionYearToJDTT(m.time.navigableYearRange().yearMin)) / 365.25 / 1e9; }, render: (v) => Number(v).toFixed(3), unit: 'Gyr (TT, Julian years)', note: 'the past edge of the navigable domain before the scene epoch, in uniform time' },
      genesisEdgeOrbitsG: { get: () => (C.startmodelYear - physModel().time.navigableYearRange().yearMin) / 1e9, render: (v) => Number(v).toFixed(3), unit: 'billion orbits (tropical years of date)', note: 'the position count: one per circuit of the Sun — 0.06 % more than the Julian years, the years near the genesis being shorter in SI days than today\'s (tropicalYearAtHadeanSiDays)' },
      genesisEdgeSolarDaysT: { get: () => { const m = physModel(); return (C.startmodelJD - m.time.positionYearToJDUT(m.time.navigableYearRange().yearMin)) / 1e12; }, render: (v) => Number(v).toFixed(3), unit: 'trillion solar days', note: 'the UT clock: turns of the Earth since the edge (the day was 5.5 h there)' },
      genesisEdgeUtCalendarYearsG: { get: () => { const m = physModel(); return (C.startmodelJD - m.time.positionYearToJDUT(m.time.navigableYearRange().yearMin)) / 365.25 / 1e9; }, render: (v) => Number(v).toFixed(2), unit: 'billion "years" of 365.25 days', note: 'the day count divided by today\'s days per year — NOT an age: a civil calendar on the UT count prints this, 53 % over the TT age' },
      solarMassLossFracPerYr: { get: () => P().solarMassLossFracPerYear, render: (v) => fmtSci(v, 1), unit: '/yr' },
      solarSystemShrinkDevonianPpm: { get: () => P().solarMassLossFracPerYear * 380e6 * 1e6, render: (v) => String(Math.round(v)), unit: 'ppm' },
      solarSystemShrinkHadeanPpm: { get: () => P().solarMassLossFracPerYear * astro.knownValues.patternEarthAgeGyr * 1e9 * 1e6, render: (v) => String(Math.round(v)), unit: 'ppm' },
      // The formula horizon — DERIVED: on the LLR rate held constant forward (the
      // cited history's forward branch) the Moon reaches the tidal-lock distance
      // at (a_lock/a_now − 1)/|α₁|; the chain's own LOD reads null beyond it.
      // The domain runs from the cited history's END (the genesis age).
      essrtFormulaHorizonGyr: { get: () => (dtl().dayLengthLaw.lockDistanceMetres() / P().moonDistanceNowM - 1) / -P().alpha1PerMa / 1000, render: (v) => Number(v).toFixed(2), unit: 'Gyr', note: 'the LLR rate held constant forward reaches a_lock — a labelled extrapolation' },
      essrtEffectiveDomainGyr: { get: () => astro.knownValues.moonGenesisAgeGa + (dtl().dayLengthLaw.lockDistanceMetres() / P().moonDistanceNowM - 1) / -P().alpha1PerMa / 1000, render: (v) => Number(v).toFixed(1), unit: 'Gyr', note: 'genesis (the cited history\'s end) → the formula horizon' },
      essrtCurrentEpochPct: {
        get: () => {
          const horizon = (dtl().dayLengthLaw.lockDistanceMetres() / P().moonDistanceNowM - 1) / -P().alpha1PerMa / 1000;
          return 100 * astro.knownValues.moonGenesisAgeGa / (astro.knownValues.moonGenesisAgeGa + horizon);
        },
        render: (v) => String(Math.round(v)),
        unit: '%',
      },
      tidalLockKm: { get: () => dtl().dayLengthLaw.lockDistanceMetres() / 1000, render: (v) => thousands(Math.round(v)), unit: 'km' },
      tidalLockRE: { get: () => dtl().dayLengthLaw.lockDistanceMetres() / 1000 / astro.physicalConstants.earthParallaxRadiusKm, render: (v) => Number(v).toFixed(1), unit: 'R_E' },
      // The cited solution's OWN day column against the day-length law on the same distance (Farhat et al. 2022's
      // lodHours — a CROSS-CHECK, never an input; the law reads the distance and the mean obliquity, not the day).
      // delta = the law's day MINUS the cited column, hours, over every row of the artifact (the embed carries no
      // day column, so the artifact is read here). The rows younger than `insideFromMa` differ by the J2000 anchor
      // alone: the cited column reads 23.999996 h at age 0 (14 ms short of the SI day the law is anchored on) and
      // its own interval there is narrower than that.
      ...(() => {
        const cmp = (() => { /** @type {any} */ let m; return () => {
          if (!m) {
            const c = rd('data/astrogeo22-earth-moon.json').columns;
            const d = dtl();
            const oursAt = (/** @type {number} */ age) => d.meanLodSecondsAtAge(age) / 3600;
            const at = (/** @type {number} */ age) => { const i = c.ageMa.indexOf(age); return i < 0 ? null : oursAt(age) - c.lodHours[i]; };
            let maxAbs = 0, maxAge = null, sum2 = 0, n = 0, lastOutside = -1;
            for (let i = 0; i < c.ageMa.length; i++) {
              const ours = oursAt(c.ageMa[i]);
              const delta = ours - c.lodHours[i];
              sum2 += delta * delta; n++;
              if (Math.abs(delta) > maxAbs) { maxAbs = Math.abs(delta); maxAge = c.ageMa[i]; }
              const lo = Math.min(c.lodMinHours[i], c.lodMaxHours[i]), hi = Math.max(c.lodMinHours[i], c.lodMaxHours[i]);
              if (!(ours >= lo && ours <= hi)) lastOutside = c.ageMa[i];
            }
            const edge = c.ageMa.length - 1;
            m = { at, maxAbs, maxAge, rms: Math.sqrt(sum2 / n), insideFromMa: lastOutside + 1, edgeTheirs: c.lodHours[edge], edgeDelta: at(c.ageMa[edge]) };
          }
          return m;
        }; })();
        return {
          farhatLodAtEdgeHr: { get: () => cmp().edgeTheirs, render: (v) => Number(v).toFixed(2), unit: 'h', note: 'the cited solution\'s own day at the end of its history (Farhat et al. 2022, the lodHours column\'s last row)' },
          farhatLodDeltaAt100MaHr: { get: () => cmp().at(100), render: (v) => fmtSignedPct(v, 3), unit: 'h', note: 'the day-length law on the cited distance minus the cited solution\'s own day, at 100 Ma' },
          farhatLodDeltaAt2460MaHr: { get: () => cmp().at(2460), render: (v) => fmtSignedPct(v, 3), unit: 'h', note: 'the day-length law on the cited distance minus the cited solution\'s own day, at 2.46 Ga' },
          farhatLodDeltaAtEdgeHr: { get: () => cmp().edgeDelta, render: (v) => fmtSignedPct(v, 3), unit: 'h', note: 'the day-length law on the cited distance minus the cited solution\'s own day at the end of the history — the solar tide\'s vertical transfer in the law against the solution\'s own ocean model' },
          farhatLodDeltaMaxAbsHr: { get: () => cmp().maxAbs, render: (v) => Number(v).toFixed(3), unit: 'h', note: 'the largest |delta| over every row of the cited history' },
          farhatLodDeltaMaxAbsAgeMa: { get: () => cmp().maxAge, render: (v) => thousands(v), unit: 'Ma', note: 'the age of the largest |delta|' },
          farhatLodDeltaRmsHr: { get: () => cmp().rms, render: (v) => Number(v).toFixed(3), unit: 'h', note: 'the rms delta over every row of the cited history' },
          farhatLodInsideIntervalFromMa: { get: () => cmp().insideFromMa, render: (v) => String(v), unit: 'Ma', note: 'from this age to the edge every row of the law\'s day lies inside the cited solution\'s own uncertainty interval; the younger rows differ by the J2000 anchor alone' },
        };
      })(),
    };
    for (const [key, tOf] of Object.entries(epochs)) {
      out[`lodAt${key}Hr`] = { get: () => dtl().meanLodSecondsAtAge(tOf()) / 3600, render: (v) => Number(v).toFixed(2), unit: 'hr' };
      out[`moonDistanceAt${key}`] = { get: () => rawMoonKm(tOf()), render: (v) => thousands(Math.round(v)), unit: 'km' };
      out[`axialPrecAt${key}`] = { get: () => dtl().meanLunisolarPrecessionPeriodYearsAtAge(tOf()), render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the composed lunisolar precession period at this epoch — 1,296,000/the precession RATE of date, with the cited mean obliquity’s cosine' };
    }
    // The clock at ±1 Gyr (the website's deep-time phase table; the composed period).
    // Forward: the cited history's extrapolation region.
    out.axialPrecAt1GyrAgo = { get: () => dtl().meanLunisolarPrecessionPeriodYearsAtAge(1000), render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the composed lunisolar precession period at −1 Gyr' };
    out.axialPrecAt1GyrFuture = { get: () => dtl().meanLunisolarPrecessionPeriodYearsAtAge(-1000), render: (v) => thousands(Math.round(v)), unit: 'yr', note: 'the composed lunisolar precession period at +1 Gyr (forward-extrapolation region; upper-bound reading)' };
    out.axialPrecOneGyrAgoPct = { get: () => 100 * dtl().meanLunisolarPrecessionPeriodYearsAtAge(1000) / dtl().meanLunisolarPrecessionPeriodYearsAtAge(0.000001), render: (v) => `~${Math.round(v)}`, unit: '%', note: 'the clock one billion years ago as a share of today’s (replaces hOneGyrAgoPct on the website)' };
    return out;
  })(),

  // ── Phase 19: paleo-validation anchors (the dossier's live numbers) ──────
  // Predictions recomputed from the engine with the SAME recipes as the
  // paleo-anchors gate (tools/verify/paleo-anchors.js); observed values and
  // the anchor list come from data/paleo-validation-anchors.json — ONE
  // source for the gate, the doc tables and the summary statistics. Porting
  // these caught the doc-99 statistical summary carrying a pre-proper-physics
  // vintage (claimed max 1.35% Cambrian / 4.16% Williams where the shipped
  // formula gives −0.15% / +5.70%).
  ...(() => {
    const anchors = rd('data/paleo-validation-anchors.json').anchors;
    const RE = () => astro.physicalConstants.earthParallaxRadiusKm;
    /** @type {Record<string, (t: number) => number>} */
    const predictOf = {
      daysPerYear: (t) => dtl().meanYearInDaysAtAge(t),
      lodHr: (t) => dtl().meanLodSecondsAtAge(t) / 3600,
      moonDistanceRE: (t) => dtl().meanMoonDistanceCorrectedAtAge(t) / RE(),
      moonDistanceRawRE: (t) => dtl().meanMoonDistanceAtAge(t) / RE(),
      precArcsecPerYr: (t) => dtl().meanLunisolarPrecessionRateArcsecPerYrAtAge(t),
    };
    const unitOf = { daysPerYear: 'd/yr', lodHr: 'hr', moonDistanceRE: 'R_E', moonDistanceRawRE: 'R_E', precArcsecPerYr: '″/yr' };
    const camel = (id) => id.split('-').map((s, i) => (i === 0 ? s : s.charAt(0).toUpperCase() + s.slice(1))).join('').replace(/[^A-Za-z0-9]/g, '');
    /** @type {Record<string, any>} */
    const out = {};
    for (const a of anchors) {
      const cid = camel(a.id);
      out[`anchor${cid.charAt(0).toUpperCase() + cid.slice(1)}Pred`] = {
        get: () => predictOf[a.quantity](a.ageMa),
        render: (v) => Number(v).toFixed(2),
        unit: unitOf[a.quantity],
        note: `paleo anchor ${a.id} (${a.source})`,
      };
      // the model band: the cited history's own half-interval at the row's age, in the row's quantity
      const bandColumn = /** @type {Record<string, 'a'|'lod'|'prec'>} */ ({ daysPerYear: 'lod', lodHr: 'lod', moonDistanceRE: 'a', moonDistanceRawRE: 'a', precArcsecPerYr: 'prec' })[a.quantity];
      out[`anchor${cid.charAt(0).toUpperCase() + cid.slice(1)}CitedBandPct`] = {
        get: () => citedBandPct(bandColumn, a.ageMa),
        render: (v) => Number(v).toFixed(1),
        unit: '%',
        note: `paleo anchor ${a.id}: the model band — the cited history's own half-interval at ${a.ageMa} Ma in the row's quantity (no parameter is fitted on this path)`,
      };
      if (a.observed !== undefined) {
        out[`anchor${cid.charAt(0).toUpperCase() + cid.slice(1)}DeltaPct`] = {
          get: () => (predictOf[a.quantity](a.ageMa) / a.observed - 1) * 100,
          render: (v) => `${v >= 0 ? '+' : '−'}${Math.abs(Number(v)).toFixed(2)}`,
          unit: '%',
        };
      }
    }
    // Summary statistics over the scalar days/yr set (the doc-99 "independent
    // paleontological datapoints" — Wells ×9 + Winter + Pannella + Triassic +
    // the flagship 380 + Williams).
    const daysSet = anchors.filter((a) => a.quantity === 'daysPerYear' && a.observed !== undefined);
    const deltas = (list) => list.map((a) => (predictOf[a.quantity](a.ageMa) / a.observed - 1) * 100);
    const phan = () => daysSet.filter((a) => a.ageMa <= 500);
    const mad = (ds) => ds.reduce((s, d) => s + Math.abs(d), 0) / ds.length;
    const rms = (ds) => Math.sqrt(ds.reduce((s, d) => s + d * d, 0) / ds.length);
    const maxAbs = (ds) => Math.max(...ds.map(Math.abs));
    out.paleoAnchorCountAll = { get: () => daysSet.length, render: (v) => String(v), note: 'scalar days/yr anchors in the dossier set' };
    out.paleoAnchorCountPhan = { get: () => phan().length, render: (v) => String(v) };
    out.paleoMadPhanPct = { get: () => mad(deltas(phan())), render: (v) => Number(v).toFixed(2), unit: '%' };
    out.paleoMadAllPct = { get: () => mad(deltas(daysSet)), render: (v) => Number(v).toFixed(2), unit: '%' };
    out.paleoRmsPhanPct = { get: () => rms(deltas(phan())), render: (v) => Number(v).toFixed(2), unit: '%' };
    out.paleoRmsAllPct = { get: () => rms(deltas(daysSet)), render: (v) => Number(v).toFixed(2), unit: '%' };
    out.paleoMaxPhanPct = { get: () => maxAbs(deltas(phan())), render: (v) => Number(v).toFixed(2), unit: '%' };
    out.paleoMaxAllPct = { get: () => maxAbs(deltas(daysSet)), render: (v) => Number(v).toFixed(2), unit: '%' };
    // The open Mesoproterozoic discrepancy as a RANGE (model-values 25.28.0, plan 37 §7): the three Zhou 2024
    // precession-rate rows, their deviations below the observed rates and the same in the rows' own 1σ
    // (parsed from the anchor's method string, "±X ″/yr" — the one place the uncertainty is recorded).
    // The paper's "1.9–5.5 % below (0.9–2.7σ)" and two website pages typed these by hand.
    const zhouPrec = anchors.filter((a) => a.source === 'zhou2024' && a.quantity === 'precArcsecPerYr' && a.observed !== undefined);
    const zhouBelowPct = () => zhouPrec.map((a) => -(predictOf[a.quantity](a.ageMa) / a.observed - 1) * 100);
    const zhouSigma = () => zhouPrec.map((a) => {
      const m = /±\s*([\d.]+)\s*″\/yr/.exec(a.method ?? '');
      if (!m) throw new Error(`model-values: anchor ${a.id} carries no ±σ in its method string`);
      return Math.abs(predictOf[a.quantity](a.ageMa) - a.observed) / Number(m[1]);
    });
    out.zhouPrecBelowMinPct = { get: () => Math.min(...zhouBelowPct()), render: (v) => Number(v).toFixed(1), unit: '%', note: 'the smallest of the three Zhou 2024 precession-rate deviations (the composed rate below the observed), the open Mesoproterozoic discrepancy\'s range' };
    out.zhouPrecBelowMaxPct = { get: () => Math.max(...zhouBelowPct()), render: (v) => Number(v).toFixed(1), unit: '%', note: 'the largest of the three Zhou 2024 precession-rate deviations (the composed rate below the observed)' };
    // two decimals, as every deviation read beside an integer σ cut: one decimal can round a value onto the cut it is inside of
    out.zhouPrecSigmaMin = { get: () => Math.min(...zhouSigma()), render: (v) => Number(v).toFixed(2), unit: 'σ', note: 'the smallest Zhou 2024 precession-rate deviation in the row\'s own 1σ' };
    out.zhouPrecSigmaMax = { get: () => Math.max(...zhouSigma()), render: (v) => Number(v).toFixed(2), unit: 'σ', note: 'the largest Zhou 2024 precession-rate deviation in the row\'s own 1σ' };
    out.paleoWithin1All = { get: () => `${deltas(daysSet).filter((d) => Math.abs(d) < 1).length}/${daysSet.length}`, render: (v) => String(v) };
    out.paleoWithin2All = { get: () => `${deltas(daysSet).filter((d) => Math.abs(d) < 2).length}/${daysSet.length}`, render: (v) => String(v) };
    out.paleoWithin1Phan = { get: () => `${deltas(phan()).filter((d) => Math.abs(d) < 1).length}/${phan().length}`, render: (v) => String(v) };
    out.paleoWithin2Phan = { get: () => `${deltas(phan()).filter((d) => Math.abs(d) < 2).length}/${phan().length}`, render: (v) => String(v) };
    // Generic days/yr-at-age keys for the website's Wu et al. 2024 rows
    // (its table converts Wu's inversion to days/yr at round ages).
    for (const t of [100, 200, 300, 400, 500, 620, 650]) {
      out[`daysPerYearAt${t}Ma`] = { get: () => dtl().meanYearInDaysAtAge(t), render: (v) => Number(v).toFixed(2), unit: 'd/yr' };
    }
    return out;
  })(),

  // ── Asc-node residuals + climate/ECS + null tests (11-2ap — the last
  // actionable batch). Residuals LIVE from the falsification artifact's
  // deep-analysis best anchor (porting caught five of seven site snapshots
  // stale vs the current artifact — defect #11); Charney ECS trio from the
  // seeded Monte-Carlo artifact; ice-albedo shares and the MPT pair from
  // the per-regime artifact (the +31 pp shift DERIVED from its own pre/post
  // values); the doc 97/98/103 campaign scalars from knownValues.
  ...(() => {
    let ecsM = null, regM = null;
    const ecs = () => { if (!ecsM) ecsM = rd('data/climate-ecs-monte-carlo.json'); return ecsM; };
    const reg = () => { if (!regM) regM = rd('data/climate-ecs-per-regime.json'); return regM; };
    const share = (regime, band) => 100 * reg()[regime].by_band[band].ice_share_weighted;
    const kv = () => astro.knownValues;
    const out = {
      charneyECS:     { get: () => ecs().overall.median, render: (v) => Number(v).toFixed(2), unit: 'K' },
      charneyECSLow:  { get: () => ecs().overall.p5, render: (v) => Number(v).toFixed(2), unit: 'K' },
      charneyECSHigh: { get: () => ecs().overall.p95, render: (v) => Number(v).toFixed(2), unit: 'K' },
      iceAlbedoShare100k:       { get: () => share('post_mpt', '100-kyr band (75-130)'), render: (v) => String(Math.round(v)), unit: '%' },
      iceAlbedoShareObliquity:  { get: () => share('post_mpt', 'obliquity (35-50)'), render: (v) => String(Math.round(v)), unit: '%' },
      iceAlbedoSharePrecession: { get: () => share('post_mpt', 'precession (18-26)'), render: (v) => String(Math.round(v)), unit: '%' },
      iceAlbedoShareLong: { get: () => kv().iceAlbedoShareLongPct, render: (v) => String(v), unit: '%', note: 'doc 97 table — the per-regime artifact carries only the sub-130-kyr bands' },
      // No iNHG-MPT obliquity-band share: on the shipped lines that band has no
      // phase-concordant line in the 1–2 Myr window (four obliquity lines within
      // 2 kyr of each other, below the window's resolution) — the per-line
      // instrument cannot read it. The two bands it does resolve there:
      mptObliquityIceSharePost: { get: () => share('post_mpt', 'obliquity (35-50)'), render: (v) => String(Math.round(v)), unit: '%' },
      mptHundredIceSharePre:    { get: () => share('inhg_mpt', '100-kyr band (75-130)'), render: (v) => String(Math.round(v)), unit: '%', note: 'iNHG-MPT 100-kyr-band ice-albedo share of total forcing (climate-ecs-per-regime)' },
      mptPrecessionIceSharePre: { get: () => share('inhg_mpt', 'precession (18-26)'), render: (v) => String(Math.round(v)), unit: '%', note: 'iNHG-MPT precession-band ice-albedo share of total forcing (climate-ecs-per-regime)' },
      // doc 92 Tier A/B prose values (tables generated by scripts/generate_doc97_tables.py)
      ...(() => {
        const cf = () => rd('data/milankovitch-climate-formula.json');
        const f4 = (v) => Number(v).toFixed(4), f3 = (v) => Number(v).toFixed(3), f2 = (v) => Number(v).toFixed(2);
        const o = {};
        for (const [key, reg] of [['Full', 'lr04-full'], ['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg']]) {
          o[`canonR2${key}`] = { get: () => cf().regime_fits[reg].r2_l1_l2_l3, render: f4, note: `canonical L1+L2+L3 R² (sequential ridge), ${reg}` };
        }
        o.canonR2Epica = { get: () => cf().epica_evaluation.r2_l1_l2_l3, render: f4, note: 'canonical formula on EPICA CO₂ (0–800 kyr)' };
        o.canonR2L1PostMpt = { get: () => cf().regime_fits['post-mpt'].r2_l1_only, render: f4, note: 'canonical fit, L1 layer only, post-MPT' };
        // the eight-regime R² breakdown the browser explorer and the paper table use (climate-formula-coefficients.json)
        const cc = () => rd('public/input/climate-formula-coefficients.json');
        const f3s = (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(3);
        for (const [key, reg] of [['PostMpt', 'lr04-post-mpt'], ['InhgMpt', 'lr04-inhg-mpt'], ['PreInhg', 'lr04-pre-inhg'], ['Lr04Full', 'lr04-full'],
                                  ['EpicaCo2', 'epica-co2'], ['Cenco2pip', 'cenco2pip'], ['CenogridD18o', 'cenogrid-d18o'], ['CenogridD13c', 'cenogrid-d13c']]) {
          o[`canon${key}L1Only`] = { get: () => cc().regimes[reg].r2.l1_only, render: f3, note: `canonical formula, L1 layer alone, ${reg}` };
          o[`canon${key}DeltaL2`] = { get: () => cc().regimes[reg].r2.delta_l2, render: f3s, note: `canonical formula, ΔR² from L2, ${reg}` };
          o[`canon${key}DeltaL3`] = { get: () => cc().regimes[reg].r2.delta_l3, render: f3s, note: `canonical formula, ΔR² from L3, ${reg}` };
          o[`canon${key}Total`] = { get: () => cc().regimes[reg].r2.l1_l2_l3, render: f3, note: `canonical formula, total R², ${reg}` };
        }
        o.canonR2Stitched = { get: () => cc().meta.stitched_lr04_r2, render: f2, note: 'three-regime stitched canonical fit evaluated over the full LR04 record (export_climate_formula_browser.py)' };
        o.canonR2CenCo2pip = { get: () => cf().cenco2pip_evaluation.r2_l1_l2_l3, render: f4, note: 'canonical formula on CenCO2PIP CO₂ (0–66 Ma)' };
        o.canonL5FloorPostMpt = { get: () => 100 * (1 - cf().regime_fits['post-mpt'].r2_l1_l2_l3), render: (v) => String(Math.round(v)), unit: '%', note: 'post-MPT L5 stochastic floor, 1 − R²' };
        // The forward figure's markers (15_LR04_Forward.png — the Earth Climate Analysis panel's future tab): the
        // glacial maxima and interglacial peaks of the formula carried 250 kyr past 2000 AD, under the rule the
        // figure draws them with — ONE home packages/physics/src/climate/forward-extrema.cjs (doc 111 §1.52: two
        // lists over one curve on two selection rules drifted apart in the prose). The prose cites THESE keys; the
        // figure's labels round the grid's half-kyr the same way (Math.round).
        const fwd = (() => { /** @type {any} */ let m; return () => { if (!m) { const { computeClimateForwardExtrema } = require(join(ROOT, 'packages', 'physics', 'src', 'climate', 'forward-extrema.cjs')); m = computeClimateForwardExtrema(cc()); } return m; }; })();
        const kyr = (v) => String(Math.round(v));
        const kyrList = (/** @type {Array<{kyrFromNow: number}>} */ ms) => { const s = ms.map((p) => kyr(p.kyrFromNow)); return s.length > 1 ? s.slice(0, -1).join(', ') + ' and ' + s[s.length - 1] : (s[0] || '—'); };
        const strongest = () => fwd().glacials.reduce((/** @type {any} */ a, /** @type {any} */ p) => (p.permil > a.permil ? p : a));
        const warmest = () => fwd().interglacials.reduce((/** @type {any} */ a, /** @type {any} */ p) => (p.permil < a.permil ? p : a));
        o.climateForwardWindowKyr = { get: () => -fwd().rule.windowKyrBP[0], render: kyr, unit: 'kyr', note: 'the forward figure\'s reach past 2000 AD (its window is symmetric: as far back)' };
        o.climateForwardGridKyr = { get: () => fwd().gridKyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: 'the forward figure\'s sample spacing (1,000 samples across the window)' };
        o.climateForwardEdgeMarginKyr = { get: () => fwd().edgeMarginKyr, render: kyr, unit: 'kyr', note: 'the neighbourhood a marker must dominate on each side — so the last stretch of the window before its edge carries no marker' };
        o.climateForwardProminencePermil = { get: () => fwd().rule.prominencePermil, render: (v) => Number(v).toFixed(1), unit: '‰', note: 'the least δ¹⁸O excursion against its neighbourhood for a marker' };
        o.climateForwardGlacialThresholdPermil = { get: () => fwd().rule.glacialMinPermil, render: (v) => Number(v).toFixed(1), unit: '‰', note: 'a glacial marker\'s least δ¹⁸O (mid- to full-glacial; LR04\'s glacials read 4.8–5.3)' };
        o.climateForwardInterglacialThresholdPermil = { get: () => fwd().rule.interglacialMaxPermil, render: (v) => Number(v).toFixed(1), unit: '‰', note: 'an interglacial marker\'s greatest δ¹⁸O (the Holocene ≈ 3.2)' };
        o.climateForwardGlacialCount = { get: () => fwd().glacials.length, render: String, note: 'glacial maxima the forward figure marks' };
        o.climateForwardInterglacialCount = { get: () => fwd().interglacials.length, render: String, note: 'interglacial peaks the forward figure marks' };
        o.climateForwardGlacialKyrList = { get: () => kyrList(fwd().glacials), render: String, unit: 'kyr', note: 'the marked glacial maxima, kyr after 2000 AD, in order' };
        o.climateForwardInterglacialKyrList = { get: () => kyrList(fwd().interglacials), render: String, unit: 'kyr', note: 'the marked interglacial peaks, kyr after 2000 AD, in order' };
        o.climateForwardNextGlacialKyr = { get: () => fwd().glacials[0].kyrFromNow, render: kyr, unit: 'kyr', note: 'the first marked glacial maximum after 2000 AD' };
        o.climateForwardNextGlacialPermil = { get: () => fwd().glacials[0].permil, render: f2, unit: '‰', note: 'δ¹⁸O at the first marked glacial maximum' };
        o.climateForwardNextInterglacialKyr = { get: () => fwd().interglacials[0].kyrFromNow, render: kyr, unit: 'kyr', note: 'the first marked interglacial peak after 2000 AD' };
        o.climateForwardNextInterglacialPermil = { get: () => fwd().interglacials[0].permil, render: f2, unit: '‰', note: 'δ¹⁸O at the first marked interglacial peak' };
        o.climateForwardStrongestGlacialKyr = { get: () => strongest().kyrFromNow, render: kyr, unit: 'kyr', note: 'the marked glacial maximum with the highest δ¹⁸O in the forward window' };
        o.climateForwardStrongestGlacialPermil = { get: () => strongest().permil, render: f2, unit: '‰', note: 'δ¹⁸O at the strongest marked glacial maximum' };
        // The forcing's own reason the forward curves part from the record's sawtooth: the next hundred kyr sit at
        // the node of the long-eccentricity cycle, so the precession-driven summer insolation never falls far below
        // the threshold model's inception line. Read from the model's forward orbital history (the rows the ice
        // fits and the forward figure ride, data/model-orbital-histories-forward.json: e of date at 1 kyr).
        const ECC_NODE_WINDOW_KYR = 100;
        const eccNode = (() => { /** @type {{ e: number, kyr: number } | null} */ let m = null; return () => {
          if (!m) {
            const rows = rd('data/model-orbital-histories-forward.json');
            let e = Infinity, kyr = 0;
            for (let i = 0; i < rows.t_yr_from_j2000.length; i++) {
              const t = rows.t_yr_from_j2000[i];
              if (t < 0 || t > ECC_NODE_WINDOW_KYR * 1000) continue;
              if (rows.e[i] < e) { e = rows.e[i]; kyr = t / 1000; }
            }
            m = { e, kyr };
          }
          return m;
        }; })();
        // La2004's own minimum in the SAME window, from the tracked artifact — the comparison is minimum against
        // minimum, each at its own epoch, never one series read at the other's epoch (the "27,000 AD" rows of the
        // eccentricity tables are a sample on the decline, +25 kyr, not the minimum: 0.00263 against 0.00240).
        const laskarNode = (() => { /** @type {{ e: number, kyr: number } | null} */ let m = null; return () => {
          if (!m) {
            const rows = rd('public/input/la2004-orbital-solution.json').data;
            let e = Infinity, kyr = 0;
            for (const r of rows) {
              if (r.year < 0 || r.year > ECC_NODE_WINDOW_KYR * 1000) continue;
              if (r.eccentricity < e) { e = r.eccentricity; kyr = r.year / 1000; }
            }
            m = { e, kyr };
          }
          return m;
        }; })();
        // Every epoch of the node is published in BOTH frames by the registry, never converted by hand: the
        // calendar year is kyr × 1000 + 2000 (a "+27 kyr" written as "27,000 AD" moved the minimum two
        // millennia and read 0.00265 for 0.00237 — the owner's review of 2026-12-22).
        const adOf = (/** @type {number} */ k) => 2000 + k * 1000;
        o.orbitForwardEccentricityWindowKyr = { get: () => ECC_NODE_WINDOW_KYR, render: kyr, unit: 'kyr', note: 'the span after 2000 AD the eccentricity minima below are searched in' };
        o.orbitForwardEccentricityMinimum = { get: () => eccNode().e, render: (v) => Number(v).toFixed(5), note: 'the least eccentricity of the model\'s own forward orbit within that span — the node of the long-eccentricity cycle (today\'s value: earthMeanEccentricityJ2000)' };
        o.orbitForwardEccentricityMinimumKyr = { get: () => eccNode().kyr, render: kyr, unit: 'kyr', note: 'when that minimum falls, kyr after 2000 AD' };
        o.orbitForwardEccentricityMinimumAD = { get: () => adOf(eccNode().kyr), render: (v) => thousands(v, 0), unit: 'AD', note: 'the same epoch as a calendar year (kyr × 1000 + 2000) — the prose quotes this key, never a hand conversion' };
        o.eccLaskarForwardMinimum = { get: () => laskarNode().e, render: (v) => Number(v).toFixed(5), note: 'La2004\'s own least eccentricity within the same span, from the tracked artifact' };
        o.eccLaskarForwardMinimumKyr = { get: () => laskarNode().kyr, render: kyr, unit: 'kyr', note: 'when La2004\'s minimum falls, kyr after 2000 AD' };
        o.eccLaskarForwardMinimumAD = { get: () => adOf(laskarNode().kyr), render: (v) => thousands(v, 0), unit: 'AD', note: 'La2004\'s minimum as a calendar year' };
        // The mass counterfactual (plan 73 B): GM_jupiter × 1.01 on the banked 1800–2100 window, recorded by its
        // own instrument (tools/explore/k6-mass-counterfactual.mjs --write → data/k6-mass-counterfactual.json);
        // the paper's §1 and the website's supporting-evidence §12 typed these from the printout before.
        const k6 = () => rd('data/k6-mass-counterfactual.json');
        const signed3 = (/** @type {number} */ v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(3);
        o.counterfactualGmScalePct = { get: () => 100 * (k6().scenario.gmScale - 1), render: (v) => String(Math.round(v)), unit: '%', note: 'the perturbation: Jupiter\'s GM scaled by this much' };
        o.counterfactualMercuryResponseArcsecCy = { get: () => k6().mercury.responseArcsecCy, render: signed3, unit: '″/cy', note: 'Mercury\'s apsidal-rate response on the 1800–2100 window' };
        o.counterfactualMercuryFirstOrderShareArcsecCy = { get: () => k6().mercury.firstOrderShareArcsecCy, render: (v) => '+' + Number(v).toFixed(2), unit: '″/cy', note: 'the external label: one percent of Jupiter\'s first-order Laplace–Lagrange share of Mercury\'s precession (≈ 153.6 ″/cy) — a referee, not a model value' };
        o.counterfactualMercuryResponseOverShare = { get: () => k6().mercury.responseOverShare, render: (v) => Number(v).toFixed(3), note: 'the response over the first-order share' };
        o.counterfactualClosureWorstRelPct = { get: () => k6().closure.worstRelPct, render: (v) => Number(v).toFixed(2), unit: '%', note: 'the baseline\'s worst relative departure from the banked window rates (the planet: counterfactualClosureWorstRelPlanet)' };
        o.counterfactualClosureWorstRelPlanet = { get: () => k6().closure.worstRelPlanet, render: planetName, note: 'the planet of that worst relative closure' };
        o.counterfactualClosureWorstAbsArcsecCy = { get: () => k6().closure.worstAbsArcsecCy, render: (v) => Number(v).toFixed(2), unit: '″/cy', note: 'the baseline\'s worst absolute departure (the planet: counterfactualClosureWorstAbsPlanet)' };
        o.counterfactualClosureWorstAbsPlanet = { get: () => k6().closure.worstAbsPlanet, render: planetName, note: 'the planet of that worst absolute closure' };
        for (const p of ['saturn', 'uranus', 'neptune']) {
          const P = p[0].toUpperCase() + p.slice(1);
          o[`counterfactual${P}ResponseArcsecCy`] = { get: () => k6().windowRatesArcsecCy[p].response, render: signed3, unit: '″/cy', note: `${P}'s signed apsidal-rate response on the window` };
        }
        // The GMST frame referee (plan 73 C): the gate tools/verify/gmst-of-date.js writes its three readings'
        // rows (--write → data/gmst-of-date.json); the paper and the website quoted its residuals by hand
        // (0.12″ / 0.1″ / 0.3″ for one quantity, a 225 s gap) and none was current.
        const gmst = () => rd('data/gmst-of-date.json');
        const refereeRow = (/** @type {number} */ y) => { const r = gmst().referee.find((x) => x.yearAD === y); if (!r) throw new Error(`gmst-of-date.json: no referee row at ${y}`); return r; };
        const shippedRow = (/** @type {string} */ label) => { const r = gmst().shipped.find((x) => x.label === label); if (!r) throw new Error(`gmst-of-date.json: no shipped row "${label}"`); return r; };
        const abs2 = (/** @type {number} */ v) => Math.abs(v).toFixed(2);
        o.gmstRefereeWorstAuditWindowArcsec = { get: () => gmst().refereeWorstAuditWindow.diffArcsec, render: abs2, unit: '″', note: 'the largest |model − IAU 2006| of the non-rotating origin\'s GMST − ERA over the audit window −135 … 2026 (the year: gmstRefereeWorstAuditWindowYearAD)' };
        o.gmstRefereeWorstAuditWindowYearAD = { get: () => gmst().refereeWorstAuditWindow.yearAD, render: String, unit: 'AD', note: 'the epoch of that largest residual' };
        o.gmstRefereeDiffAtBabylonArcsec = { get: () => refereeRow(-135).diffArcsec, render: abs2, unit: '″', note: '|model − IAU 2006| at −135 (the Babylon eclipse era)' };
        o.gmstRefereeDiffAt2026Arcsec = { get: () => refereeRow(2026).diffArcsec, render: abs2, unit: '″', note: '|model − IAU 2006| at 2026' };
        o.gmstRefereeDiffAtMinus3000Arcsec = { get: () => refereeRow(-3000).diffArcsec, render: abs2, unit: '″', note: '|model − IAU 2006| at −3000, outside the audit window' };
        o.gmstRefereeBoundAuditWindowArcsec = { get: () => refereeRow(-135).boundArcsec, render: String, unit: '″', note: 'the gate\'s bound on the audit-window rows' };
        o.gmstShippedGapAtBabylonSeconds = { get: () => shippedRow('−135 (Babylon)').gapSeconds, render: (v) => Number(v).toFixed(1), unit: 's', note: 'the shipped angle\'s convention gap against the IAU 1982 polynomial at −135, in seconds of time (the mean Sun at the TT instant against the UT1 argument, plus the polynomial\'s own T² and rate terms)' };
        o.gmstShippedGapAtMinus3000Seconds = { get: () => shippedRow('−3000').gapSeconds, render: (v) => Number(v).toFixed(0), unit: 's', note: 'the same gap at −3000' };
        // The cardinal points' year-drift rates (plan 73 F): tools/verify/cardinal-year-drift.js --write →
        // data/cardinal-year-drift.json; the Days & Years page typed "SS +0.4, WS −0.4, VE +1.5, AE −1.6 s/century".
        const cyd = () => rd('data/cardinal-year-drift.json');
        const signed1 = (/** @type {number} */ v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1);
        for (const t of ['VE', 'SS', 'AE', 'WS']) {
          o[`cardinalYearDrift${t}SecPerCy`] = { get: () => cyd().points[t].driftVsMeanSecPerCy, render: signed1, unit: 's/century', note: `the ${t} tropical year's drift rate relative to the common mean over the record's window (cardinalYearDriftWindow)` };
        }
        o.cardinalYearDriftWindow = { get: () => cyd().method.windowYearsAD.join('–'), render: String, unit: 'AD', note: 'the two-century window the drift rates are fitted over (an OLS slope of the yearly one-source year lengths)' };
        o.cardinalYearDriftSumSecPerCy = { get: () => cyd().sumOfDriftsSecPerCy, render: signed1, unit: 's/century', note: 'the four drifts\' sum — the quadrature structure expressed in rates' };
        o.cardinalYearDriftCommonMeanSecPerCy = { get: () => cyd().commonMeanRateSecPerCy, render: signed1, unit: 's/century', note: 'the common mean year\'s own rate over the window' };
        // The analemma's equation-of-time envelope (plan 73 E): tools/verify/analemma-envelope.js --write →
        // data/analemma-envelope.json; the caption and the alt text typed "±15.6 to ±12.2 minutes".
        const ana = () => rd('data/analemma-envelope.json');
        const epochAt = (/** @type {number} */ i) => { const r = ana().epochs[i]; if (!r) throw new Error(`analemma-envelope.json: no epoch ${i}`); return r; };
        for (let i = 0; i < 4; i++) {
          o[`analemmaEpoch${i + 1}AD`] = { get: () => epochAt(i).yearAD, render: String, unit: 'AD', note: `the analemma figure's epoch ${i + 1} (the perihelion's passage of a cardinal point)` };
          o[`analemmaEotHalfRangeMinutesEpoch${i + 1}`] = { get: () => epochAt(i).halfRangeMinutes, render: (v) => Number(v).toFixed(1), unit: 'min', note: `the equation of time's half-range over the year at epoch ${i + 1} — the figure's ±` };
        }
        o.analemmaEotHalfRangeMinutesFirst = { get: () => epochAt(0).halfRangeMinutes, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the envelope at the first epoch' };
        o.analemmaEotHalfRangeMinutesLast = { get: () => epochAt(3).halfRangeMinutes, render: (v) => Number(v).toFixed(1), unit: 'min', note: 'the envelope at the last epoch' };
        // The ratio-method solar-mass bound (plan 73 D): tools/verify/w2-mass-bound.js --write → data/w2-mass-bound.json;
        // the paper's §Weighing typed "μ = 1.007 ± 0.139 at 2.46 Ga" from the archived script's printout. The
        // count-bracket inversion (muAt2480*) is the sharper bound; this is the ratio method's beside it.
        const w2 = () => rd('data/w2-mass-bound.json');
        o.muRatioMethod2460Ma = { get: () => w2().mu, render: (v) => Number(v).toFixed(3), note: 'μ = M(2.46 Ga)/M₀ by the ratio method on the Joffre/Kuruman thickness ratio with the rhythmite-grade independent p and the model\'s own Δg₀' };
        o.muRatioMethod2460MaSigma = { get: () => w2().muSigma, render: (v) => Number(v).toFixed(3), note: 'its 1σ (p ±8 %, the ratio ±10 %, ḡ ±1.5 ″/yr, the chaotic-drift allowance 1 %, in quadrature)' };
        o.muRatioMethodExcessUpper2SigmaPct = { get: () => w2().excessUpper2SigmaPct, render: String, unit: '%', note: 'the early-mass excess the ratio method excludes above, at 2σ' };
        o.muRatioMethodSanityPArcsecPerYr = { get: () => w2().sanity.pAtMuOneArcsecPerYr, render: (v) => Number(v).toFixed(1), unit: '″/yr', note: 'the pipeline check: μ = 1 gives this p against Lantink et al. 2022\'s published 108.6 ± 8.5' };
        o.muRatioMethodDeltaG0ArcsecPerYr = { get: () => w2().model.deltaG0ArcsecPerYr, render: (v) => Number(v).toFixed(4), unit: '″/yr', note: 'Δg₀ = 1,296,000 / the engine\'s own g₂ − g₅ beat period (earthDeepBeatPeriodKyr) — the model input of the inversion' };
        // The climate-formula analysis statistics the surfaces typed (plan 73 H): the L3 step layer's share of the
        // fitted variance per CENOGRID window (data/milankovitch-climate-formula.json cenogrid_evaluation — the
        // site's "~60 % over 67 Myr" was the 23-Myr Neogene window's share; the 67-Myr window's is 99 %), and the
        // ECS decomposition's four calibration constants (data/climate-ecs-full-forcing.json constants).
        const cenoEval = (/** @type {string} */ proxy, /** @type {string} */ regime) => { const e = rd('data/milankovitch-climate-formula.json').cenogrid_evaluation.find((x) => x.proxy === proxy && x.regime === regime); if (!e) throw new Error(`cenogrid_evaluation: no ${proxy} ${regime}`); return e; };
        const l3Share = (/** @type {string} */ proxy, /** @type {string} */ regime) => { const e = cenoEval(proxy, regime); return 100 * e.delta_r2_l3 / e.r2_l1_l2_l3; };
        o.canonL3ShareCenogrid67MyrPct = { get: () => l3Share('δ¹⁸O', 'cenogrid'), render: (v) => String(Math.round(v)), unit: '%', note: 'the L3 step layer\'s share of the fitted variance (ΔR²_L3 / R²_total) on CENOGRID δ¹⁸O over 0–67 Myr' };
        o.canonL3ShareNeogene23MyrPct = { get: () => l3Share('δ¹⁸O', 'neogene'), render: (v) => String(Math.round(v)), unit: '%', note: 'the same share on the 0–23 Myr Neogene window of CENOGRID δ¹⁸O' };
        o.canonL3ShareCenogrid67MyrCarbonPct = { get: () => l3Share('δ¹³C', 'cenogrid'), render: (v) => String(Math.round(v)), unit: '%', note: 'the same share on CENOGRID δ¹³C over 0–67 Myr' };
        o.canonR2Cenogrid67Myr = { get: () => cenoEval('δ¹⁸O', 'cenogrid').r2_l1_l2_l3, render: (v) => Number(v).toFixed(2), note: 'the total R² (L1+L3) on CENOGRID δ¹⁸O over 0–67 Myr' };
        const ecsConst = () => rd('data/climate-ecs-full-forcing.json').constants;
        o.ecsConstIceFractionOfLr04 = { get: () => ecsConst().ice_fraction_of_lr04, render: (v) => Number(v).toFixed(1), note: 'the ECS decomposition\'s ice fraction of LR04 δ¹⁸O over the post-MPT regime (a calibration constant)' };
        o.ecsConstSeaLevelPerPermilM = { get: () => ecsConst().sea_level_per_permil_ice_m, render: (v) => String(v), unit: 'm/‰', note: 'the sea-level-per-mille conversion (a calibration constant)' };
        o.ecsConstForcingPerMSeaLevelWm2 = { get: () => ecsConst().forcing_per_m_sea_level_Wm2, render: (v) => Number(v).toFixed(2), unit: 'W/m² per m', note: 'the ice-albedo forcing per metre of sea level (a calibration constant)' };
        o.ecsConstOtherGhgMultiplier = { get: () => ecsConst().other_ghg_multiplier, render: (v) => Number(v).toFixed(1), note: 'the non-CO₂ greenhouse multiplier on the CO₂ forcing (a calibration constant)' };
        o.climateForwardWarmestInterglacialKyr = { get: () => warmest().kyrFromNow, render: kyr, unit: 'kyr', note: 'the marked interglacial peak with the lowest δ¹⁸O in the forward window' };
        o.climateForwardWarmestInterglacialPermil = { get: () => warmest().permil, render: f2, unit: '‰', note: 'δ¹⁸O at the warmest marked interglacial peak' };
        o.climateForwardCurveMinimumKyr = { get: () => fwd().curveMinimum.kyrFromNow, render: kyr, unit: 'kyr', note: 'where the forward curve itself is lowest (warmest) inside the window — inside the edge margin, so it carries no marker' };
        o.climateForwardCurveMinimumPermil = { get: () => fwd().curveMinimum.permil, render: f2, unit: '‰', note: 'δ¹⁸O at the forward curve\'s own minimum' };
        // The lunar finder's completeness over the NASA Five Millennium Canon (data/lunar-canon-recall.json,
        // tools/verify/lunar-canon-recall.js): −1999…+3000, UT axis, ±3 h and same type = matched; the former
        // console-test L-4, promoted in the third maintenance round.
        const lcr = () => rd('data/lunar-canon-recall.json');
        // (the `lunarCanon*` keys above are lunar-alignment's 1600–2200 geometry; these are the full-canon recall)
        o.lunarCanonRecallEvents = { get: () => lcr().canonEvents, render: (v) => Number(v).toLocaleString('en-US'), note: 'NASA Five Millennium Lunar Canon events in −1999…+3000 the recall is scored on' };
        o.lunarCanonRecallPercent = { get: () => lcr().recallPercent, render: f2, unit: '%', note: 'canon lunar eclipses the model finder finds within ±3 h (any type)' };
        o.lunarCanonRecallMissed = { get: () => lcr().nasaOnly, render: (v) => String(v), note: 'canon lunar eclipses the model finder does NOT find within ±3 h' };
        o.lunarCanonRecallTypeAccuracyPercent = { get: () => lcr().typeAccuracyPercent, render: f2, unit: '%', note: 'matched canon eclipses whose type (penumbral / partial / total) the finder reproduces' };
        o.lunarCanonRecallTightPercent = { get: () => lcr().tightRecallPercent, render: f2, unit: '%', note: 'canon eclipses matched within ±15 min of NASA\'s UT — the ΔT-agreement sub-statistic' };
        o.lunarCanonRecallModelOnly = { get: () => lcr().modelOnly, render: (v) => String(v), note: 'finder events with no canon counterpart within ±3 h (penumbral grazers at the limit)' };
        o.lunarCanonRecallTypeMismatches = { get: () => lcr().typeMismatch, render: (v) => String(v), note: 'matched canon eclipses whose type the finder does not reproduce — boundary straddlers at the γ ≈ 1.0/1.5 limits' };
        // The ancient-eclipse adjudication (data/ancient-eclipse-adjudication.json, tools/verify/ancient-eclipse-adjudication.js;
        // plan 80 A): the disputed solar eclipses BEFORE the ΔT record at their proposers' own dates and sites, graded on three
        // whole models (the chain at −1σ, the shipped and +1σ of the GIA-only present rate's posterior — the one declared
        // eclipse-informed scalar) with Stephenson 2016's ΔT read beside as the posterior quantile it corresponds to.
        const aea = () => rd('data/ancient-eclipse-adjudication.json');
        o.ancientEclipseCandidatesCount = { get: () => aea().rows.filter((r) => r.kind === 'candidate').length, render: (v) => String(v), note: 'the disputed pre-record candidates graded (each at its proposer\'s date and site)' };
        o.ancientEclipseControlsCount = { get: () => aea().rows.filter((r) => r.kind === 'control').length, render: (v) => String(v), note: 'the canon controls with recorded totality inside the ΔT record, graded by the same rule' };
        o.ancientEclipseCandidatesSupported = { get: () => aea().counts.supported, render: (v) => String(v), note: 'candidates whose claimed kind holds at −1σ, the shipped and +1σ of the band' };
        o.ancientEclipseCandidatesExcluded = { get: () => aea().counts.excluded, render: (v) => String(v), note: 'candidates whose claimed kind holds at none of the three' };
        o.ancientEclipseCandidatesUndecided = { get: () => aea().counts.undecided, render: (v) => String(v), note: 'candidates the ±1σ band straddles' };
        for (const row of aea().rows) {
          const K = 'ancientEclipse' + row.id.split('-').map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join('');
          const r = () => /** @type {any} */ (aea().rows.find((x) => x.id === row.id));
          o[K + 'Grade'] = { get: () => r().grade, render: (v) => String(v), note: `${row.label}: the grade (SUPPORTED / EXCLUDED / UNDECIDED) — the claim ${row.claim} at ${row.site.name}` };
          o[K + 'ShippedKind'] = { get: () => r().band.shipped.reading.local.kind, render: (v) => String(v), note: `${row.label}: the local kind on the shipped model` };
          o[K + 'BandKinds'] = { get: () => r().kindsAcrossBand.join(' / '), render: (v) => String(v), note: `${row.label}: the local kinds at −1σ / the shipped / +1σ of the band — the grade's own evidence (a surface says the three kinds through this key, never typed; the hu reviewer's class of 2026-12-31)` };
          o[K + 'ShippedMagnitude'] = { get: () => r().band.shipped.reading.local.magnitude, render: (v) => Number(v).toFixed(3), note: `${row.label}: the Besselian magnitude at the site on the shipped model` };
          o[K + 'ShippedDeltaTSeconds'] = { get: () => r().band.shipped.reading.deltaTSeconds, render: (v) => thousands(Math.round(v)), unit: 's', note: `${row.label}: the model's ΔT at the event on the absolute clock (the finder's J2000-zeroed value plus deltaTStart — the convention Stephenson's curve is in)` };
          o[K + 'BandHalfWidthSeconds'] = { get: () => (r().band.plusSigma.reading.deltaTSeconds - r().band.minusSigma.reading.deltaTSeconds) / 2, render: (v) => String(Math.round(v)), unit: 's', note: `${row.label}: the ±1σ posterior band's half-width in ΔT at the event` };
          o[K + 'StephensonDeltaTSeconds'] = { get: () => r().stephensonMatched.targetDeltaTSeconds, render: (v) => thousands(Math.round(v)), unit: 's', note: `${row.label}: Stephenson 2016's extended ΔT at the event` };
          o[K + 'StephensonSigmaUnits'] = { get: () => r().stephensonMatched.sigmaUnits, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), unit: 'σ', note: `${row.label}: Stephenson's ΔT as the posterior quantile the chain matches it at` };
          o[K + 'StephensonKind'] = { get: () => (r().stephensonMatched.reading ? r().stephensonMatched.reading.local.kind : 'none'), render: (v) => String(v), note: `${row.label}: the local kind on the chain assembled at Stephenson's ΔT` };
        }
        o.lunarCanonRecallModelEvents = { get: () => lcr().modelEvents, render: (v) => Number(v).toLocaleString('en-US'), note: 'lunar eclipses the finder finds over −1999…+3000' };
        // T7 — the fixed-phase L1 test (data/t7-fixed-phase-l1.json): the model's own e, ε, e·sin ϖ with one
        // coefficient each + one climate lag, against the shipped free-phase L1 — the description-vs-prediction split doc 92 quotes.
        const t7 = () => rd('data/t7-fixed-phase-l1.json');
        for (const [key, reg] of [['PostMpt', 'post-mpt'], ['InhgMpt', 'inhg-mpt'], ['PreInhg', 'pre-inhg']]) {
          o[`t7FixedR2${key}`] = { get: () => t7().results[reg].fixed_a_e_eps_esinw.in_window.r2, render: f3, note: `T7: fixed-phase (e, ε, e·sin ϖ + lag) in-window R², ${reg}` };
          o[`t7FixedHoldout${key}`] = { get: () => t7().results[reg].fixed_a_e_eps_esinw.holdout.r2_holdout_mean, render: f3, note: `T7: fixed-phase hold-out R² (half split, both orders, mean), ${reg}` };
          o[`t7FixedBlockCv${key}`] = { get: () => t7().results[reg].robustness.block_cv.fixed_a.mean, render: f3s, note: `T7: fixed-phase 4-block leave-one-out R² (mean), ${reg}` };
          o[`t7FreeR2${key}`] = { get: () => t7().results[reg].free_28_lines.r2, render: f3, note: `T7: shipped free-phase L1 in-window R² (L1 only, ridge λ = 1), ${reg}` };
          o[`t7FreeHoldout${key}`] = { get: () => t7().results[reg].free_28_lines.holdout.r2_holdout_mean, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), note: `T7: shipped free-phase L1 hold-out R² (half split, mean), ${reg}` };
          o[`t7FreeBestHoldout${key}`] = { get: () => t7().results[reg].free_28_lines.best_holdout_any_lambda, render: (v) => (v >= 0 ? '+' : '−') + Math.abs(Number(v)).toFixed(2), note: `T7: free-phase L1 hold-out R² at the best ridge λ of 1/10/100/1000, ${reg}` };
          o[`t7NullP95${key}`] = { get: () => t7().results[reg].null_phase_randomised_a.in_window.p95, render: f3, note: `T7: phase-randomised null, 95th percentile of in-window R² (same regressors, random Fourier phases), ${reg}` };
          o[`t7LagKyr${key}`] = { get: () => t7().results[reg].fixed_a_e_eps_esinw.in_window.lag_kyr, render: (v) => Number(v).toFixed(1), unit: 'kyr', note: `T7: fitted climate lag of the fixed-phase model, ${reg}` };
          o[`t7La2004R2${key}`] = { get: () => t7().results[reg].fixed_a_e_eps_esinw_la2004.in_window.r2, render: f3, note: `T7: the same fixed-phase model on La2004's e, ε, ϖ̄ — the confirmation column, in-window R², ${reg}` };
        }
        o.t7Record100kSharePostMpt = { get: () => t7().results['post-mpt'].robustness.band_variance_fraction_of_record.hundred_kyr_85_135.record, render: f2, note: 'T7: fraction of post-MPT LR04 variance in the 85–135-kyr band' };
        o.t7Fixed100kLeftPostMpt = { get: () => t7().results['post-mpt'].robustness.band_variance_fraction_of_record.hundred_kyr_85_135.left_by_fixed_a, render: f2, note: 'T7: fraction of post-MPT LR04 variance in the 85–135-kyr band left unexplained by the fixed-phase model' };
        o.t7LagHalfHeightLoPostMpt = { get: () => t7().results['post-mpt'].robustness.lag_profile_a.half_height_range_kyr[0], render: (v) => Number(v).toFixed(0), unit: 'kyr', note: 'T7: lower end of the lag profile\'s half-height range, post-MPT' };
        o.t7LagHalfHeightHiPostMpt = { get: () => t7().results['post-mpt'].robustness.lag_profile_a.half_height_range_kyr[1], render: (v) => Number(v).toFixed(0), unit: 'kyr', note: 'T7: upper end of the lag profile\'s half-height range, post-MPT' };
        o.t7Local30kR2Free = { get: () => t7().results['post-mpt'].robustness.local_fidelity_normalised['0_30'].r2_free, render: f2, note: 'T7: free-phase fit\'s local R² over 0–30 kyr (inside its window) — the hindcast α(t) feels' };
        o.t7Local30kR2Fixed = { get: () => t7().results['post-mpt'].robustness.local_fidelity_normalised['0_30'].r2_fixed_a, render: f2, note: 'T7: fixed-phase model\'s local R² over 0–30 kyr' };
        // (the T7/WP2 proxy comparison through the ΔT joint fitter and the α-consequence rows measured the retired
        // lagged-proxy channel and left with it — plan 69, doc 109 §23.3)
        return o;
      })(),
      // The ECS family (scripts/climate_ecs_*.py on the shipped physical lines; doc 97 is archived).
      // No iNHG-MPT obliquity-band key: on the shipped set that band has no
      // phase-concordant line in a 1-Myr window (its four obliquity lines sit
      // within 2 kyr of each other, below the window's resolution).
      ecsInhgHundredK: { get: () => reg().inhg_mpt.by_band['100-kyr band (75-130)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'iNHG-MPT 100-kyr-band ECS, CenCO2PIP CO₂' },
      ecsFullForcingHundredK: { get: () => rd('data/climate-ecs-full-forcing.json').by_band['100-kyr band (75-130)'].full.weighted_mean_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT 100-kyr-band full-forcing ECS with constant f_ice' },
      ecsTightPostHundredK: { get: () => rd('data/climate-ecs-tight.json').regimes.post_mpt.by_band['100-kyr band (75-130)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT 100-kyr-band ECS with frequency-dependent f_ice' },
      ecsBoronInhgObliquityK: { get: () => rd('data/climate-ecs-boron.json').regimes.inhg_mpt_dyez.by_band['obliquity (35-50)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'iNHG-MPT obliquity-band ECS with boron-isotope CO₂ (Dyez 2018)' },
      ecsBoronPreObliquityDyezK: { get: () => rd('data/climate-ecs-boron.json').regimes.pre_inhg_dyez.by_band['obliquity (35-50)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'pre-iNHG obliquity-band ECS, Dyez 2018 boron CO₂' },
      ecsBoronMbObliquityK: { get: () => rd('data/climate-ecs-boron.json').regimes.inhg_boundary_mb.by_band['obliquity (35-50)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'iNHG-boundary obliquity-band ECS, Martinez-Boti 2015 boron CO₂' },
      ecsBoronPreObliquityDelavegaK: { get: () => rd('data/climate-ecs-boron.json').regimes.pre_inhg_delavega.by_band['obliquity (35-50)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'pre-iNHG obliquity-band ECS, de la Vega 2020 boron CO₂' },
      // The boron-vs-ice-core cross-check, band by band (tightened analysis vs climate_ecs_boron.py)
      ecsTightPostObliquityK: { get: () => rd('data/climate-ecs-tight.json').regimes.post_mpt.by_band['obliquity (35-50)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT obliquity-band ECS, tightened analysis (EPICA CO₂)' },
      ecsTightPostPrecessionK: { get: () => rd('data/climate-ecs-tight.json').regimes.post_mpt.by_band['precession (18-26)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT precession-band ECS, tightened analysis (EPICA CO₂)' },
      ecsTightInhgHundredK: { get: () => rd('data/climate-ecs-tight.json').regimes.inhg_mpt.by_band['100-kyr band (75-130)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'iNHG-MPT 100-kyr-band ECS, tightened analysis (CenCO2PIP, 100-kyr-smoothed)' },
      ecsBoronPostObliquityK: { get: () => rd('data/climate-ecs-boron.json').regimes.post_mpt_chalk.by_band['obliquity (35-50)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT obliquity-band ECS with boron-isotope CO₂ (Chalk 2017)' },
      ecsBoronPostHundredK: { get: () => rd('data/climate-ecs-boron.json').regimes.post_mpt_chalk.by_band['100-kyr band (75-130)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT 100-kyr-band ECS with boron-isotope CO₂ (Chalk 2017)' },
      ecsBoronPostPrecessionK: { get: () => rd('data/climate-ecs-boron.json').regimes.post_mpt_chalk.by_band['precession (18-26)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'post-MPT precession-band ECS with boron-isotope CO₂ (Chalk 2017)' },
      ecsBoronInhgHundredK: { get: () => rd('data/climate-ecs-boron.json').regimes.inhg_mpt_dyez.by_band['100-kyr band (75-130)'].ecs_weighted_K, render: (v) => Number(v).toFixed(2), unit: 'K', note: 'iNHG-MPT 100-kyr-band ECS with boron-isotope CO₂ (Dyez 2018)' },
      tightFiceObliquity: { get: () => rd('data/climate-ecs-tight.json').band_f_ice['obliquity (35-50)'].f_ice, render: (v) => Number(v).toFixed(2), note: 'frequency-dependent ice fraction, obliquity band' },
      tightFiceHundred: { get: () => rd('data/climate-ecs-tight.json').band_f_ice['100-kyr band (75-130)'].f_ice, render: (v) => Number(v).toFixed(2), note: 'frequency-dependent ice fraction, 100-kyr band' },
      tightFicePrecession: { get: () => rd('data/climate-ecs-tight.json').band_f_ice['precession (18-26)'].f_ice, render: (v) => Number(v).toFixed(2), note: 'frequency-dependent ice fraction, precession band' },
      // Re-run campaign artifacts (the shipped physical lines) — bound to their generators, not snapshots.
      chengR2: { get: () => rd('data/climate-ecs-cross-proxy.json').cheng_R2_L1, render: (v) => Number(v).toFixed(2), note: 'the full L1 line set fitted to Cheng 2016 Asian-monsoon δ¹⁸O, R² L1-only over 0–640 kyr (climate_ecs_cross_proxy.py)' },
      testAObliquityLagPercentile: { get: () => kv().testAObliquityLagPercentile, render: (v) => String(v), unit: '%' },
      testAObliquityPeakMatch: { get: () => kv().testAObliquityPeakMatch, render: (v) => String(v) },
      testAEccentricityNull: { get: () => kv().testAEccentricityNullPct, render: (v) => String(v), unit: '%' },
      eightHDerivabilityTopPct: { get: () => kv().eightHDerivabilityTopPct, render: (v) => String(v), unit: '%' },
      testCBalanceSaturnMult: { get: () => kv().testCBalanceSaturnMult, render: (v) => String(v) },
      testCBalancePValue: { get: () => kv().testCBalancePValue, render: (v) => fmtSci(v, 0) },
      testC50Window: { get: () => kv().testC50WindowMyr, render: (v) => `−${Math.abs(v)}`, unit: 'Myr' },
    };
    return out;
  })(),

  // ── solarOrbitalSpeed (11-2aq) ──────────────────────────────────────────
  // DERIVED as 2π·AU/T_sid in km/h (follow-up item 5 decided — the site's
  // former 9-dp hardcode sat 0.59 m/h below its own derivation; both trees
  // now derive from one source).
  ...(() => ({
    solarOrbitalSpeed: {
      get: () => 2 * Math.PI * C.currentAUDistance / C.meanSiderealYearSeconds * 3600,
      render: (v) => thousands(v, 9),
      unit: 'km/h',
      note: 'derived: 2π·AU / sidereal year — one source (item 5 decision)',
    },
  }))(),

  // Ours-only: the docs need a comma-free H for code contexts, and the IAU
  // 2006 obliquity anchor which the website does not surface as a key.
  obliquityJ2000Deg: {
    get: () => astro.earthOrbital.obliquityJ2000_deg,
    render: (v) => Number(v).toFixed(6),
    unit: '°',
    note: 'IAU 2006 obliquity at J2000 (84381.406″)',
  },
};

// DEPRECATED aliases (model-values 25.26.0, plan 36 §5). Earth's apsidal and
// nodal periods were published as inclPrec* / eclPrec* — misnomers: the
// perihelion's turn is no inclination precession, and "ecliptic precession"
// named the orbit plane's nodal mode. The old six keys stay ONE release on the
// SAME getters so no installed consumer breaks, and leave at the next MAJOR.
// New consumers read apsidalPrec* / nodalPrec*.
// (The six aliases left at model-values 26.0.0, plan 53 phase 4.)

/**
 * DELIBERATELY ABSENT — values the prose quotes that cannot yet be derived
 * outside the browser. Listed so their absence is a recorded decision rather
 * than an oversight, and so nobody "helpfully" adds them as literals.
 *
 * Currently EMPTY. The founding entries (lodReal / rawH5Kinematic /
 * layer2MinusLayer4Gap) lifted into VALUES as lodRealPhysical / lodH5Only /
 * stackNetLodJ2000Ms / layer2MinusLayer4GapMs after the §12h strangler
 * extraction (tools/lib/deep-time.js `computeLodRealSecondsAtEpoch`,
 * bit-identical to the tweakpane) resolved the 0.32 ms fit-vs-display gap as
 * a day-basis spread — measured-anchor vs Fourier-direct sidereal days at
 * 2000. The basis identity is now enforced on every docs build by the gate
 * inside lodRealPhysical's get().
 */
export const NOT_DERIVABLE = [];

/** key -> rendered string, for the renderers to substitute. */
// §12g-3: the predict-form pinning gate (tools/verify/predict-form-pinning.js)
// compares the TRAINED Node scalar form against this module's browser-form
// mirror (the §12h parity-proven wiring above). Exported for that gate only.
export const _predictiveMachineryForGate = () => predictiveMachinery();

export function resolveAll() {
  const out = new Map();
  for (const [key, spec] of Object.entries(VALUES)) {
    const raw = spec.get();
    const okString = typeof raw === 'string' && raw.length > 0;   // e.g. the Babylon UT strings
    if (!okString && (raw === undefined || raw === null || Number.isNaN(Number(raw)))) {
      throw new Error(`model-values: key "${key}" resolved to ${raw} — the engine or artifact it reads has moved`);
    }
    out.set(key, typographicSign(spec.render(raw)));
  }
  return out;
}

/**
 * A rendered value never BEGINS with an ASCII hyphen as a sign: a renderer that formats a negative number
 * plainly (toFixed, toLocaleString, "0h50", "13%") emits U+002D, which is a hyphen in every text font —
 * 102 keys did on 2026-11-30, six of them visible as 3.3-pt hyphens beside 6.3-pt minus signs in the paper's
 * spin table. The sign is the typographic minus U+2212 (what the signed renderers already write and what the
 * paper's emitter maps to \ensuremath{-}). ONE home, applied to every key here, so no renderer can regress it;
 * a hyphen anywhere else in a string (a range, an exponent, a date) is left alone.
 */
export const typographicSign = (s) => (typeof s === 'string' ? s.replace(/^(~?)-(?=\d)/, '$1−') : s);
// Its inverse — the ONE parser for a rendered registry value read back as a number (doc 111 §1.58): a rendered
// string is a string (U+2212 as the sign since 25.42.0, en-US thousands separators), and Number() on it is NaN.
export const registryNumber = (s) => Number(String(s).replace(/,/g, '').replace(/^(~?)−/, '$1-'));
