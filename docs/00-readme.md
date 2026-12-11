---
docVersion: 1.0
modelVersion: v27.21
coefficients: sha256:2f3adeea10c60a99
status: current
---

# Expanding Solar System Resonance Theory (ESSRT) — Documentation

This is the technical documentation for the [3D Solar System Simulation](https://3d.holisticuniverse.com). It covers the theory, calculations, architecture, and tooling behind the model. If you're looking for the scientific background, visit [holisticuniverse.com](https://holisticuniverse.com).

**Who is this for?**
- **Curious readers** — start with the [Introduction](01-introduction.md) and [ESSRT](99-expanding-solar-system-resonance-theory.md)
- **Users of the simulation** — see the [User Guide](02-user-guide.md)
- **Contributors & developers** — the [Architecture](40-architecture.md) and [Constants Reference](20-constants-reference.md) are your starting points

Document **numbers are stable identifiers**, not a reading order — the
archival of retired docs left gaps in the numbering (git history carries
their diffs), and the sections below give the intended reading order instead.

---

## Reading Order

### Five documents, in order

If you read nothing else: [00](00-readme.md) this index → [99](99-expanding-solar-system-resonance-theory.md) the theory → [110](110-calculation-map.md) every published quantity traced to its formula, code and live value → [113](113-model-of-date.md) what moves with time, by which law, reading what → [20](20-constants-reference.md) the constants and their provenance → [111](111-measured-traps-and-gate-origins.md) the measured traps behind every rule. Developers add [40](40-architecture.md) and [41](41-scene-graph-hierarchy.md).

### Start here

| # | Document | Description |
|---|----------|-------------|
| 01 | [Introduction](01-introduction.md) | Core concepts, the two counter-rotating precessions, the lunisolar precession clock |
| 02 | [User Guide](02-user-guide.md) | How to use the 3D simulation — controls, panels, features |
| 03 | [Glossary](03-glossary.md) | Essential terms and definitions |

### The model

| # | Document | Description |
|---|----------|-------------|
| 99 | [Expanding Solar System Resonance Theory (ESSRT)](99-expanding-solar-system-resonance-theory.md) | The theory: the two expansions — Earth's spin tier on the tidal history (the composed lunisolar precession clock: the day lengthens, the Moon recedes, the precession period grows), every orbit on the solar-mass history; the two-tier scaling split (the precession band moves with the clock, the 405-kyr metronome does not) confirmed at 1.4 and 2.46 Ga; the deep-time predictions and the falsification criteria |
| 109 | [The model's own N-body: engine, frequencies, the retirement record](109-model-nbody-engine.md) | The re-evaluation record: the Wisdom–Holman engine reproduces every planet's rates from Newton + the measured masses (Mercury's −43″/cy closed by the 1PN term alone); the secular g/s to 0.1–1%; the lattice tested at its own quantity type (divisors retyped as means / present-epoch / window values); the bound experiments (§12) that showed the retired eccentricity law was only the epoch-local tangent of Earth's free eccentricity vector; §22 the record table of the comb-era research deleted at plan 09; §23 the planet-channel and era-device retirement record (plans 07–11) |
| 110 | [The calculation map](110-calculation-map.md) | The audit's instrument: every published quantity traced to its inputs, formula, engine/type, code location and LIVE value (script-written, freshness-gated) — the spreadsheet-checkable statement of what the model computes; chain 1 = Earth's eccentricity into the lunar chain |
| 111 | [Measured traps and gate origins](111-measured-traps-and-gate-origins.md) | The record behind CLAUDE.md's one-line rules: each trap's measurement (numbers, commits, the gate that pins it), the browser tier's gates and the owner reports they were born from, and the falsification criterion's long form |
| 112 | [The residual spectra](112-residual-spectra.md) | Plan 32's sweep: every residual series against an external record through one spectral harness with a pre-registered decision rule — no survivor without external physics; the Jose pair a fit convenience, the Sun tier's drifting arguments and missing sidebands, the swap gate's interpolation error, the lunar finder's opposition-versus-greatest-eclipse definition (tables script-written from `data/residual-spectrum-sweep.json`) |
| 113 | [The model of date](113-model-of-date.md) | What moves with time, by which law, reading what: every `…AtYear` / `…AtAge` / `…AtJD` function of the physics package — its home, axis, the of-date functions it reads (the derivation graph's edges), the law in the code's own words, its window — the time axis first, then the chain modules and the composer's slices in composition order, the forward bindings, the measures (tables script-written from the package's source by `render-model-of-date.mjs`) |

### Earth: time & motion

| # | Document | Description |
|---|----------|-------------|
| 11 | [Day & Year Length Formulas](11-length-day-year-formulas.md) | Tropical year and day length: measurement methods, validation, the one-source year lengths and the three day bases |
| 13 | [Perihelion Precession](13-perihelion-precession.md) | The two perihelion coordinates and their methods, the Earth-frame projection account (§1.5, gate-pinned for all seven planets), and the Laplace–Lagrange comparison |

### The planets

| # | Document | Description |
|---|----------|-------------|
| 04 | [Orbital Elements: the Chain and the Devices](04-orbital-elements.md) | The three tiers: the Keplerian chain (THE planet path — source-of-truth doctrine, elements of date, secular shapes), the engine-K hierarchy (Earth/Moon/Sun), and the no-chain bodies |
| 05 | [The Invariable Plane](05-invariable-plane-overview.md) | The plane the model banks from its own chain artifact (K5c s-frame + derived Souami & Souchay origin conversion), heights, nodes, crossings, and the two live self-checks |

### The Moon

| # | Document | Description |
|---|----------|-------------|
| 66 | [Moon Meeus Corrections](66-derived-moon.md) | The Derived Moon: the framework-native fundamental arguments, the full Ch. 47 series + derived extension tails, the Cassini tilt derivation, and the current accuracy gates |
| 24 | [The Δa Mass Derivation](24-delta-a-mass-derivation.md) | GM_Earth/GM_Moon from the Moon's orbit via Δa; the universal mass-from-moon formula for all moon-bearing planets; the exact symmetric Sun-side Δa identity and the Sun-SSB chart |

### Deep time & validation

| # | Document | Description |
|---|----------|-------------|
| 106 | [Deep-Time Validation Dossier](106-deep-time-validation-dossier.md) | The single entry point for "how well does the model match the geological and historical record, and how would we know if it stopped?" Four evidence classes, gate-backed (41 paleo anchors, Phanerozoic MAD <!--v:paleoMadPhanPct-->0.48<!--/v-->%), including **the honesty ledger** — documented deviations asserted as bands so an unexplained improvement fails CI too |
| 102 | [Pure-tidal + GIA α(t) vs the historical lunar record](102-gia-alpha-lunar-validation.md) | <!--v:lunarEventsTotal-->267<!--/v--> primary-source lunar observations (Stephenson 2016): model mean \|residual\| **<!--v:lunarResidualMinutes-->20.2<!--/v--> min** vs NASA's fitted polynomial at <!--v:nasaLunarResidualMinutes-->20.0<!--/v--> min, with zero ΔT-polynomial fitting; the α(t) GIA channel from independent satellite gravimetry; the shipped 4-flag ΔT stack and its gate-backed results (the stack's identification is doc 105, its comb-era record doc 109 §22) |
| 104 | [The Millennial Rotation Swing](104-millennial-rotation-swing.md) | The core–mantle identification of the post-stack residual: one aperiodic swing, independently confirmed against archeomagnetic core-flow ΔLOD (r = +0.91), the lattice closed under difference tones, and the low-Q Magneto-Coriolis eigenmode reading |
| 105 | [ΔT stack: what each flag buys](105-dt-stack-flag-audit.md) | Audit of the four ΔT correction flags under pre-fixed criteria: the shipped set is optimal in-sample (Espenak RMS <!--v:deltaTEspenakRmsSeconds-->12.5<!--/v--> s) but does not beat the anchor alone out of sample on the recorded ladder, whose skill belongs to the caps (plan 40); the two measurement traps (stage_* metrics rank backwards; Jose5/Jose4 are a coupled pair) |
| 103 | [-135 Babylonian solar eclipse case study](103-babylon-eclipse-bce135.md) | The flagship ancient event: BestGap <!--v:babylon135BestGapKm-->111<!--/v--> km (off-peak verdict), documented UT matched to 9 minutes, local magnitude 0.988, the ΔT-free cascade selecting the traditional date uniquely — plus the component decomposition and the α(t) sensitivity proof |
| 107 | [Ancient-record review — identification adjudication](107-ancient-record-review.md) | Local-circumstance re-testing of the audit's ancient rows: every first-hand record validates at its traditional date; the "geographic" verdicts are identification errors in second-hand chains; the Lu −708 record identified uniquely by the chronology-free ganzhi filter |

### Climate

| # | Document | Description |
|---|----------|-------------|
| 92 | [Climate Formula — Architecture, Variance Decomposition & Implementation](92-climate-formula.md) | The canonical L1 + L2 + L3 climate formula: per-regime ridge-fit architecture, five-layer variance decomposition, LR04 R² = 0.87 post-MPT (0.93 stitched), EPICA CO₂ cross-proxy R² = 0.84, and the reproducing pipeline |
| 94 | [Insolation Extension Test (no fourth layer)](94-insolation-null-test.md) | Adding classical Berger insolation features to the climate formula yields no cross-window-stable gain — measured on the shipped model with the model's own orbit and with La2004/La2010; the lines already carry the insolation-relevant variance |

### Reference

| # | Document | Description |
|---|----------|-------------|
| 20 | [Constants Reference](20-constants-reference.md) | **Single source of truth** for all constants, parameters, and their sources |
| 21 | [Orbital Formulas Reference](21-orbital-formulas-reference.md) | Formula implementations and the OrbitalFormulas helper |
| 22 | [Coordinate Frames](22-coordinate-frames.md) | ICRF, ecliptic, equatorial, and invariable plane transformations |
| 23 | [Verification Data Reference](23-verification-data-reference.md) | The embedded verification datasets: transits, oppositions, conjunctions, Tycho's Mars observations — and the independent-observation RMS findings |

### Architecture & UI

| # | Document | Description |
|---|----------|-------------|
| 40 | [Architecture](40-architecture.md) | Code structure, file organization, module responsibilities, and the one-source movement |
| 41 | [Scene Graph Hierarchy](41-scene-graph-hierarchy.md) | Three.js nested rotation layers — the engine-K hierarchy and the chain rendering path |
| 50 | [UI Panels Reference](50-ui-panels-reference.md) | Every panel: the Planet Info sidebar, the invariable-plane panels, and the Tools-menu modals (Perihelion of Planets Verification, Earth Climate Analysis, Earth–Moon Genesis Analysis, Earth dLOD/dt Analysis, Framework Verification, Framework Images) with their code locations |
| 51 | [Planet Orbit Analysis Reference](51-planet-inspector-reference.md) | Planet Orbit Analysis — the orbit of date from the N-body chain: sources, visual, camera, readouts |
| 52 | [Analysis & Export Tools](52-analysis-export-tools.md) | Report generation, data export, the frame-time readout, and the map from the former console tests to their gates |

---

## Appendices

**Verification scripts** — `tools/verify/` holds the gates and the artifact generators: every script there either fails (`npm run test:verify` runs the gates) or writes a tracked `data/*.json` under `--write` (`npm run regen:cascade` lists the stale ones in regeneration order). `npm run test:verify:list` prints the classification with each script's note.

The research one-offs that print and never fail live in `tools/explore/` (its README states the rule: a script stays while something names it). The ones this documentation names:

| Script | Description |
|--------|-------------|
| [ascending-node-optimization.js](../tools/explore/ascending-node-optimization.js) | Numerical optimization to calculate ascending node values |
| [analytical-ascending-nodes.js](../tools/explore/analytical-ascending-nodes.js) | Analytical (closed-form) calculation using spherical trigonometry — the derivation `astro-reference.json`'s `ascendingNodeInvPlaneClosedForm` cites |
| [ascending-node-verification.js](../tools/explore/ascending-node-verification.js) | Verifies J2000-verified values produce correct ecliptic inclinations |
| [ascending-node-souami-souchay.js](../tools/explore/ascending-node-souami-souchay.js) | Compares Souami & Souchay original vs verified ascending node accuracy |
| [measure-rms-historical-vs-jpl.js](../tools/explore/measure-rms-historical-vs-jpl.js) | The model against the independent historical observations (Tier 1) and against JPL/IMCCE at the same epochs (Tier 2) — [doc 23](23-verification-data-reference.md) |
| [moon-deltat-comparison.js](../tools/explore/moon-deltat-comparison.js) | The Moon's timing against the ΔT stack |

> **Note:** `ascending-node-optimization.js` and `analytical-ascending-nodes.js` calculate the same ascending node values using different methods (numerical vs analytical). Both produce identical results, proving the geometric validity of the approach.

---

## Project Infrastructure

The repository's layout — the browser monolith, the Node engine in `tools/lib/`, the published packages, the gates and generators in `tools/verify/`, the fitters, the shipped artifacts — is stated once in [CLAUDE.md § Key paths](../CLAUDE.md); `npm run test:verify:list` prints the gate/generator classification and `npm run regen:cascade` the artifact regeneration order. The sections below index what that table does not list.

### `tools/pipeline/` — Reference Data Pipeline

Scripts that fetch, enrich, and export reference data from JPL Horizons:

| File | Description |
|------|-------------|
| `enrich-with-jpl.js` | Fetch JPL ephemeris data for reference dates |
| `enrich-planet-reference.js` | Generate enriched planet reference data |
| `generate-moon-reference.js` | Generate moon reference data |
| `add-jpl-reference-points.js` | Add JPL data points to reference dataset |
| `export-reference-data.js` | Export the planet test dates (`public/input/planet-test-dates.json`) to `data/reference-data.json` with tier metadata |
| `import-tycho-mars.js` | Import Tycho Brahe Mars observations |
| `import-vsop87.js` | Import the truncated VSOP87A series for the Standard-Model (K8) reference overlay |
| `import-elp-mpp02.js` | Import the ELP/MPP02 lunar series (reference overlay + lunar cross-checks) |

### `tools/explore/` — Investigation Scripts

Ad-hoc analysis and exploration scripts used during development. See the scripts themselves for descriptions — each has a header comment explaining its purpose.

### `tools/fit/` — Fitting & Derivation Scripts

Centralized scripts for fitting harmonics, deriving constants, and generating training data.
Run in dependency order when model parameters change. See [`tools/fit/README.md`](../tools/fit/README.md) for the complete script listing, dependency chain, and step-by-step pipeline instructions.

### `data/` — Runtime Data

| File | Description |
|------|-------------|
| `reference-data.json` | JPL-verified reference positions for all planets |
| `jpl-cache.json` | Cached JPL Horizons API responses |
| `tycho-mars-raw.csv` | Tycho Brahe's Mars opposition observations (1580–1600) |

### `scripts/` — Python Analysis

The analysis and verification scripts: the climate formula and its tests, the ΔT/LOD stack, the eclipse data pipeline, the deep-time cross-check and the browser-modal exports. Install dependencies with `pip install -r requirements.txt`; the [Python Scripts README](../scripts/README.md) is the index.

> The shared Python library (`constants_scripts.py`) lives in [`tools/lib/python/`](../tools/lib/python/README.md).

See the [Python Scripts README](../scripts/README.md) for details.

---

## Key Concepts

| Concept | Value | Description |
|---------|-------|-------------|
| The clock | <!--v:lunisolarPeriodJ2000Yr-->25,771.6<!--/v--> years | The mean lunisolar precession period at J2000 — Earth's spin clock; the other cycles are read against it as ratios |
| Axial Precession | <!--v:axialPrecRound-->~25,772<!--/v--> yr | Earth's wobble around the EARTH-WOBBLE-CENTER |
| Apsidal Precession | <!--v:apsidalPrecYears-->~111,581<!--/v--> yr | PERIHELION-OF-EARTH orbit period against the stars (<!--v:lunisolarApsidalPerPrecessionJ2000-->4.330<!--/v--> precession periods today) |
| Perihelion Precession | <!--v:periPrecYears-->~20,936<!--/v--> yr | The perihelion-of-date cycle: the axial and apsidal rates add |
| Obliquity Range | <!--v:mainstreamObliqRange-->~22.1° to ~24.5°<!--/v--> | Earth's axial tilt oscillation |

For all constants and their sources, see the [Constants Reference](20-constants-reference.md).
