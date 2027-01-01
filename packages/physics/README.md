# @essrt/physics

The physics core of **ESSRT** — the Expanding Solar System Resonance Theory —
as implemented by the [ESSRT simulator](https://3d.holisticuniverse.com)
([source, AGPL-3.0](https://github.com/dvansonsbeek/3d)). Pure computation:
no I/O, no globals, no DOM, constants injected. The package ships the
**complete model**, including the fitted coefficients, so an installed copy
reproduces the simulator's engine on the shared golden masters (bit-exact in
Node; the browser build is held to a measured cross-runtime tolerance).

## Versioning — two axes, deliberately

- **Package semver** (this package's `version`) tracks the **API axis** —
  what `import` gives you.
- **Model identity** rides *inside* every published version: the
  `essrt.modelVersion` field in `package.json` plus `CONSTANTS_HASH` and
  `COEFFICIENTS_HASH` in `src/constants/`. A refit or structural model
  change always lands as a new package version — npm's immutability then
  guarantees a pinned version's results never change. The hashes cover
  VALUES: the artifacts' provenance stamps (their `inputs` blocks) are
  excluded, so a re-stamp that moves no number moves no hash.

Cite results as *model vX.Y (package A.B.C)*.

## Usage

```js
import { DEFAULT_CONSTANTS, FITTED_COEFFICIENTS, createEpochPrimitives } from '@essrt/physics';
```

Domain modules are CJS subpath exports, each a `create*` factory taking its
dependencies explicitly (the injectable-constants design — counterfactual
runs are first-class):

```js
const { createEclipseFinders } = require('@essrt/physics/eclipse/finders');
const { createMoonSeries } = require('@essrt/physics/moon/series');
```

**TypeScript**: the package ships declaration files (`types/`, one per
subpath export) generated from the sources' JSDoc — `import` from
`@essrt/physics` or any subpath is fully typed; no ambient shim needed.

The full surface, written from the `exports` map in `package.json`:

<!-- generated:physics-readme-exports -->
53 subpath exports beside the root (`@essrt/physics`), each a CJS module with its declaration file in `types/`:

- **(top level)** — `chain-cycles`
- **cardinal** — `cardinal/one-source-structure`
- **climate** — `climate/l1-orbital`, `climate/forward-extrema`
- **constants** — `constants/units`
- **deltat** — `deltat/deep-time-chain`, `deltat/cycles`, `deltat/deep-time`, `deltat/historical`, `deltat/moon-distance-history`, `deltat/moon-distance-artifact`
- **earth** — `earth/mass-chain`, `earth/deep-orbital-history`, `earth/sidereal-year-channel`, `earth/year-lengths`, `earth/year-day-counts`, `earth/precession-composed`, `earth/frame-of-date`, `earth/scene-obliquity`
- **eclipse** — `eclipse/finders`, `eclipse/shadow-cone`, `eclipse/eclipse-horizons`, `eclipse/formula`, `eclipse/sun-planetary-completion`
- **math** — `math/angles`
- **moon** — `moon/deep-ecc-channel`, `moon/ecc-sensitivities`, `moon/deep-modes-artifact`, `moon/month-chain`, `moon/arguments`, `moon/series`, `moon/series-extension`, `moon/plane-of-date`, `moon/solar-perturbation-scales`, `moon/cassini-state`, `moon/early-recession`, `moon/apparent`
- **phase** — `phase/deep-calendar`
- **planets** — `planets/geometry`, `planets/orbit-chain`, `planets/keplerian-chain`, `planets/spin-channel`, `planets/secular-shape`, `planets/inv-plane-frame`, `planets/secular-series`, `planets/model`, `planets/display-names`
- **sky** — `sky/galactic-frame`
- **sun** — `sun/insolation-of-date`, `sun/mu-count-bracket`
- **time** — `time/calendar`, `time/scene-clock`, `time/navigable-domain`
<!-- /generated:physics-readme-exports -->

For rendered display values (day/year lengths, precession rates, orbital
elements as preformatted strings), see
[`@essrt/model-values`](https://www.npmjs.com/package/@essrt/model-values) —
generated from this engine at the same model version.

## The assembled model — `createModel()`

The canonical assembly, wired once inside the package:

<!-- generated:physics-readme-example -->
```js
import { createModel, DEFAULT_CONSTANTS } from '@essrt/physics';

const model = createModel();
model.identity.modelVersion;          // 'v35.0' — the shipped model identity, both content hashes beside it
model.lunisolar.meanPeriodYearsAtYear(2000 - 380e6); // 21282 — the Devonian precession period
model.epoch.lodSecondsAtYear(2000 - 380e6);          // 78457 — the Devonian day (Wells 1963's coral count)
model.earth.obliquityDeg(2000);       // 23.4393
model.cardinal.jd(2000, 'SS');        // 2451716.5750 — June solstice 2000, the apparent Sun's crossing (USNO 2451716.575)
model.lengths.tropicalYearDays(2000); // 365.24219

// Counterfactual (§2d): inject different constants, get a different solar
// system — self-identifying, with its own constants hash.
const cf = createModel({
  ...DEFAULT_CONSTANTS,
  earthOrbital: { ...DEFAULT_CONSTANTS.earthOrbital, obliquityJ2000_deg: 23.5 },
});
cf.earth.obliquityDeg(2000);          // 23.5 — the injected anchor read through the assembly
cf.identity.counterfactual;           // true
```
<!-- /generated:physics-readme-example -->

The values in the comments are written by the repository's `render-package-readmes.mjs` from this package at the version you are reading; they are not typed.

<!-- generated:physics-readme-groups -->
`createModel()` returns 19 groups: `constants`, `hash`, `eccentricity`, `identity`, `time`, `massChain`, `sun`, `epoch`, `deepTimeChain`, `lunisolar`, `earth`, `lengths`, `cardinal`, `cardinalStructure`, `yearLengths`, `moon`, `eclipse`, `climate`, `planets`.
<!-- /generated:physics-readme-groups -->

The main groups: `time` (exact JD ↔ model-year conversion on the SI
axis the fits were anchored on — callers holding a JD convert here, never
with their own formula), `identity` (version + hashes + citation DOI), `epoch`
(the internal unit, LOD, α, ΔT, the precession period and the deep-time
quantities at any year ±500 Myr), `lunisolar` (the mean lunisolar precession
period and rate at any year, its solar/lunar torque split, the nodal mode
and the obliquity beat, the apsidal and perihelion-of-date periods and their
ratios over the published window), `earth`
(obliquity, eccentricity, inclination, perihelion), `lengths` (year and
day lengths), `cardinal` (solstice/equinox JD, RA, year length), `moon`
(distance and months at epoch, plus the apparent-position chain on the
JD(UT) axis — ecliptic longitude, latitude and distance from the shared
Meeus series over framework-native arguments), `eclipse` (geocentric
solar/lunar eclipse search over a JD window, greatest-eclipse convention),
`climate` (the L1 orbital-forcing formula) and `planets` (the N-body chain's
elements of date — perihelion longitude, node and inclination on the
invariable plane, eccentricity — and spin). Validation targets are refused as
inputs — a counterfactual cannot move the goalposts it is judged by.

### The series artifact

Earth's published orbit history (eccentricity, perihelion, obliquity) is
the engine's banked N-body series — a 9-MB governed artifact kept in the
[public repository](https://github.com/dvansonsbeek/3d)
(`data/nbody-secular-series.json`), not inside this package. Pass it in to
get the published values:

<!-- generated:physics-readme-series -->
```js
const series = JSON.parse(readFileSync('nbody-secular-series.json', 'utf8'));
const model = createModel(undefined, { secularSeriesArtifact: series });
model.earth.eccentricity(2000 - 100000);   // 0.04009 — the series (La2004: 0.04006)
createModel().earth.eccentricity(2000 - 100000);   // 0.03373 — the mode table
```
<!-- /generated:physics-readme-series -->

`model.identity.earthElements` names which one a result came from
(`'secular-series'` or `'mode-table'`), so a stored value is never ambiguous.
Without the artifact `createModel()` evaluates the embedded 18-term mode
table at every epoch: exact at J2000, a compact approximation away from it
(RMS 3.6·10⁻³ in e against La2010a over the last 500 kyr, where the series
reads 2.5·10⁻⁵). The API handler, the MCP server and the simulator always
pass the artifact.

## Underneath: a parts library

`createModel()` is assembly over unassembled factories. Each factory
receives everything through one deps object — plain numbers plus
functions — and no module imports another; that is what makes
counterfactuals first-class and lets the same core run in Node and the
browser. The assembly itself is `src/model.js`, a composer of the named
slices in `src/model/` (one file per family of quantities —
`one-source-movement`, `lunar-theory`, `sun-and-eclipses`, `surface`, …),
so a quantity is found by its slice's filename. For custom wiring (different α channel, subset assembly), use
the factories directly: the reference adapter is `tools/lib/` in the
[public repository](https://github.com/dvansonsbeek/3d) — the hosted
simulator and the project's verification gates run on it. A service
surface over `createModel()` lives in the same repository
(`packages/api`, an OpenAPI 3.1 handler with zero runtime dependencies)
— build-only until the hosting decision.

## Provenance

Every value derives from the model parameters and fitted coefficients in
this package; the fitting pipeline, verification gates, dataset manifest and
documentation live in the [public repository](https://github.com/dvansonsbeek/3d).
Preprint: <https://doi.org/10.21203/rs.3.rs-8758810/v5>.

## Licence

AGPL-3.0-or-later. Commercial licensing: dennis@sonsbeek.com.
