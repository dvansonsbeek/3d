---
docVersion: 1.0
modelVersion: v34.1
coefficients: sha256:f958c725d0b22916
status: current
---

# Architecture — the simulator's overview

This is the first document a contributor to the browser simulator reads. It
says what the page is made of, where each part's authority lives, and which
rules the render loop obeys. It states nothing twice: the scene graph's
frames and layers are [doc 41](41-scene-graph-hierarchy.md); the line-by-line
map of `src/script.js` (the banners, the render loop step by step, the GUI
build, the test hooks, the workflows) is **the simulator source map in the
plans repo** (`/simulation-dev-reference`); the rules every edit obeys are
[CLAUDE.md](../CLAUDE.md). Read in that order: this doc, doc 41, the source
map.

---

## Purpose and shape

The simulator is one ES module, `src/script.js` (~38,900 lines), on Three.js
and Tweakpane, bundled by Parcel and served as a static page. It renders the
Sun, the Earth, the Moon and the seven planets Mercury–Neptune, places every
body of date from the model's own engine, and navigates the one navigable
domain from the Earth–Moon genesis (4.43 Ga) to +1 Gyr — deep time is the
shipped mode, not an option (no flag selects it).

**Two engines, one clock.** Every placement reads the one engine year —
`_engineYearTT(jdUT)`, true TT in Julian years from J2000 — and two
placement paths share it (doc 41 lede, Parts 5, 7, 9):

- **The seven planets ride the N-body chain.** Their meshes, orbit rings,
  traces, perihelion markers, the Planet Orbit Analysis and the
  invariable-plane machinery (heights, the mass-weighted balance, the Sun–SSB
  offset) are computed from `@essrt/physics/planets/keplerian-chain` on the
  governed artifact `data/nbody-secular-frequencies.json` — the ONLY planet
  path. The planets are siblings of the Sun under `barycenterEarthAndSun`,
  each beside its `[planet]PerihelionFromEarth` marker layer. The invariable
  plane follows Souami & Souchay's ten-body convention (Jupiter
  <!--v:invPlaneMomentumShareJupiterPct-->61.5<!--/v--> %, Saturn
  <!--v:invPlaneMomentumShareSaturnPct-->24.9<!--/v--> % of the angular
  momentum); Pluto enters that sum as an input and is not rendered.
- **The Earth, the Sun and the Moon ride the engine-placed frame.** Every
  frame `_applyEngineEarthFrame(jdUT)` places `earth.rotationAxis` (RA 0 is
  the equinox of date), the sun plane and the apsidal pair's angle ϖ_Sun(t),
  the offset arm −e(t)·100, the Sun's wheel angle SET from the certified
  longitude, and the Moon stack's base on the Laplace plane of date with its
  layers from the lunar arguments (ONE home `moon/plane-of-date`). The Moon's
  mesh is then placed by the override inside `updatePositions` (the
  Meeus-derived RA/Dec/distance of date). The Earth's spin angle IS the
  eclipse tier's `gmstDegAtJD`; the drawn obliquity follows
  `earth/scene-obliquity` beyond the hybrid's ±10 Myr. Nothing about the
  Earth, the Sun or the Moon is a tuned start angle.

The world frame is the J2000 ecliptic (`computeSceneWorldFrameJ2000`,
doc 41 Part 2); the Earth sits at the origin. The Node twin of the scene graph
is `tools/lib/scene-graph.js`; both it and the browser read the ONE model
instance for every quantity of date, and `test/cross-engine.test.mjs` holds
the two PLACEMENTS of that one model to each other.

---

## Module boundaries and data flow

```
public/input/*.json ─┐  (the JSON inputs: astro-reference, the Meeus tables,
                      │   the proxies, the eclipse canons, the catalogues)
data/*.json ─────────┤  (the fit artifacts, the N-body artifacts, the banks)
                      ▼
      npm run constants:generate  →  the generated constants module
                      │              (DEFAULT_CONSTANTS, REFERENCE_DATA,
                      │               FITTED_COEFFICIENTS, the hashes)
                      ▼
            @essrt/physics  ──────────────────────────► src/script.js
            (the constants, createModel, the deep-time   │   ONE import, line 16
             chain, the chain planets, the Earth frame,  │
             the lunar plane, the eclipse finders, …)    │
                                                         │
            @essrt/reference ───(one-way, comparison)───►│   line 46
            (VSOP87 / MPP02 ghosts, published curves)    │
                                                         ▼
      ./sky-of-date.js  ./moon-origin-chapter.js  ./framework-images.js
```

- **One import from `@essrt/physics`** carries the generated constants
  (`DEFAULT_CONSTANTS as K`, `REFERENCE_DATA as R`, `FITTED_COEFFICIENTS as
  FIT`, the hashes, `MODEL_VERSION`), the engine factories and the one-home
  helpers (`time/calendar`, `math/angles`, `earth/mass-chain`,
  `constants/units`). The constants module is generated from the JSON inputs
  and the fit artifacts, never hand-edited; `npm run test:constants` fails
  when it is stale, and browser ≡ Node by construction because both import
  the same module.
- **One one-way import from `@essrt/reference`** — the standard-model ghost
  bodies and the published curves, comparison only; nothing in the model
  chain depends on it (`npm run check:boundaries` pins the direction).
- **No formula lives in the browser.** The browser builds the package model
  ONCE per artifact landing (`_tierModelB()`, its memo and the four artifact
  holders declared at the top of the file, before every reader) and READS its
  published instances (plan 75): the deep-time chain is the model's
  `deepTimeChain` (`_dtc()` a one-line read, the browser's `mean*AtAge` family
  its delegates), the lunar theory `moon.*`, the one-source movement and the
  year lengths `earth.*` / `yearLengths`, the deep calendar `time.*`, the
  Earth's inv-plane pair `earth.inclinationDeg` / `ascendingNodeDeg`. What
  stays the browser's own: the Three.js geometry and placement, the UI, the
  fetch lifecycle, the early-recession scenario and the charts' no-handover
  series variant (both constructions over public factories, named as such).
  The layer gates, the browser goldens, the
  surface rows and the twins probe (`test/browser/model-twins-probe.mjs`)
  hold the reads. A quantity's home is found by its slice's filename under
  `src/model/` or `packages/physics/src/`.
- **The Node tools read the package through ONE adapter layer**, `tools/lib/`
  (plan 74): every module there either binds `@essrt/physics` to the Node
  side's artifacts, constants and conventions (`model.js` the ONE shipped
  model instance, `constants.js`, `deep-time.js`, `orbital-engine.js`, the
  Keplerian chain and the one-source movement as Node bindings of the package
  factories, `scene-graph.js` the scene twin — its own placement geometry,
  every quantity of date a read) or is reference data (the ELP evaluators,
  the Horizons client, the Laskar table). Nothing of date is computed in the
  layer. Two of its bindings are DELIBERATE second instances of a factory the
  model's slices run too, kept because the shared instance cannot serve their
  callers: `deep-time.js`'s chain is the COUNTERFACTUAL chain (the fitting
  pipeline's env gates `DT_CORRECTIONS_DISABLED`, `DT_RESONATOR_DISABLED`,
  `ESSRT_GIA_ONLY_RATE_OVERRIDE` folded into its flags and fitted inputs), and
  `deep-orbital-history.js`'s one-source movement is the UNSEATED walk the
  bank generators run on (the model instance is seated on their output, so a
  generator reading it would reproduce its own input). With no gate set both
  read bit-identical to the model, leaf by leaf — the chain member
  `test:adapter-parity` pins it (plan 77). `tools/lib` is lint- and
  typecheck-covered, and `check:boundaries` pins that physics imports nothing
  from it (the layer carries the GPL evaluators and the Tychosium scaffold).
- **Static files are addressed by their repo-relative path** (`public/…`,
  `data/…`): `fetchRepoJson` reads the local copy first and falls back to the
  repository's `main` branch on a miss. The build ships `public/` and
  `data/nbody-secular-series.json` beside `index.html`; the two checkpoint
  banks (`data/spin-axis-checkpoints.json`,
  `data/lunar-cumulative-checkpoints.json`) are fetched the same way and
  seated when they land.
- **The sky is its own scene, the Galaxy a third.** `skyScene` is a backdrop
  at infinity on the main camera's pose (the Milky Way dome, the catalogue
  stars of date from `src/sky-of-date.js`, the Gaia arrivals integrated in a
  worker); `galaxyScene` is in parsecs (the generated face-on map, the three
  nearest galaxies, the 273 companions). `renderFrame()` runs the passes.

The state is one object, `o` (`let o = {` in `src/script.js`): the GUI
bindings, the time (`o.pos`, `o.julianDay`, `o.Date`, `o.Time`,
`o.currentYear`), the flags. Tweakpane reads and writes it directly; code
that changes scene state sets `positionChanged = true` so the throttled
subsystems run once more. Several year axes coexist in it — the position's
day count, the UT instant, the Year of date, the SI year, the engine year —
and the source map's time-axes table names each; name the axis at every
boundary.

---

## The one-source movement

Earth's rendered movement — ε(t), e(t), ϖ(t), the equinox ψ(t), the seven
planets and the invariable plane — comes from **one source**: the model's own
N-body secular series (`data/nbody-secular-series.json`, ±10 Myr; the NAFF
mode tail beyond), evaluated through the `@essrt/physics` factories
(`createDeepOrbitalHistory`, `createYearLengths`, `createModel().cardinal`).
The displayed and served year lengths and precession beats are ONE family
from these factories (chart ≡ panel ≡ report ≡ API ≡ Node engine). The motion
model carries no fitted correction: the movements are the composed precession
clock and the N-body series.

The published periods are dynamical; the *displayed of-date* values are the
beats of the one-source family (axial ≈
<!--v:lunisolarPeriodJ2000Yr-->25,771.6<!--/v--> yr at J2000, declining with
date). The registry values are [doc 20 § Precession
Periods](20-constants-reference.md); the quantity → formula → code → value
map is [doc 110](110-calculation-map.md).

| Cycle | Source |
|-------|--------|
| Axial precession | 1,296,000/p_A at J2000 (IAU 2006 input); the composed T_p(t) at deep time |
| Perihelion precession | the perihelion-of-date beat, 1/T_peri = 1/T_p + 1/T_aps |
| Apsidal precession | the one-family anomalistic/sidereal beat |
| Obliquity cycle | the beat 2π/(ψ̇ᵢₙ − \|s₃\|); the range <!--v:mainstreamObliqRange-->~22.1° to ~24.5°<!--/v--> |
| Eccentricity cycle | the N-body secular series (the <!--v:earthDeepBeatPeriodKyr-->405.6<!--/v-->-kyr g₂ − g₅ line) |

Earth's perihelion of date is the series' ϖ
(`createModel().earth.perihelionLongitudeDeg`); a planet's perihelion rate in
the Earth frame is `perihelionFrameBreakdown(planetKey, year)` — the chain's
ecliptic rate, its equatorial projection and their sum, a kinematic identity
([doc 13 §1.5](13-perihelion-precession.md)).

---

## The render loop and the idle rules

`render(now)` is idle-optimised: when nothing changes — paused, camera
still — the frame returns before any update, render or GPU work. The loop
step by step is the source map's render-loop section; the rules are these:

- **No frame cap.** `requestAnimationFrame` paces at the display's rate and
  the simulation step is an EMA of the frame gap (clamped 4–100 ms) — the
  former `< 16 ms → return` skipped every other vsync on 75–144 Hz displays
  (plan 20 §1b.16).
- **The idle check has four flags** plus one condition:
  `active = o.Run || cameraMoved || positionChanged || needsLabelUpdate`, or
  the origin chapter running with the tour not paused. `cameraMoved` uses an
  epsilon (`CAM_EPS` = 1e-6 per axis) so OrbitControls damping settles to
  zero. A forced update (`forceAllUpdates = positionChanged`) bypasses every
  throttle for one frame and also sets `needsLabelUpdate`, so the labels
  re-project in the frame the scene moved.
- **What sets `positionChanged`:** the Tweakpane `gui.on('change')` listener
  (which IGNORES readonly/monitor bindings — a Tweakpane 4 monitor re-emits
  `change` on every poll tick), `controls` `start`, `onWindowResize`,
  `showHideObject`, and any user interaction on the document (`click`,
  `change`, `input`, `keydown`, `pointerup`, capture phase) for ONE frame —
  the structural guard for a UI path that forgets the flag. Code that stops
  the simulation does `o.Run = false; positionChanged = true;`;
  `forceSceneUpdate(mode)` clears the label cache and forces one full pass
  after a programmatic scene change.
- **The follow target is the mesh.** `controls.target` follows the inspector
  target or `o.lookAtObj.planetObj` (the pivot only as a fallback), and is
  recomputed ONLY when `o.Run || forceAllUpdates` — on a pure camera move the
  `getWorldPosition()` matrix math would otherwise jitter the loop awake.
- **One label pass over both scenes.**
  `labelRenderer.renderPasses([[skyScene, skyCamera], [scene, camera]])` runs
  once per frame, only when `needsLabelUpdate` — a second call per frame
  found the CSS2D renderer's one-shot flag consumed and dropped every planet
  label.
- **The throttles** (active frames only): 20 Hz the clock fields, the sky of
  date and the deep-time auto-sync (`setEpochByAge`); 10 Hz the astronomy
  (predictions, nodes, anomalies, the invariable plane, the Planet Orbit
  Analysis); 30 Hz lighting and flares; 5 Hz the Planet Info grid and the
  pane's readonly rows — those rows are loop-driven, with no poll timers.
- **The pixel ratio adapts** on the smoothed FPS of active frames: it drops
  to 1 under 30 fps and restores to the capped start-up ratio above 40, after
  the condition held `PR_DWELL_MS` and at most once per `PR_MIN_GAP_MS`;
  `?dpr=` pins it. `?perf=1` shows the frame-time readout
  ([doc 52 Part 4b](52-analysis-export-tools.md)).

The perf gate's paused-idle and monitor-polling rows pin the idle rules; the
browser tier (`npm run test:browser`) is the only tier that guards this
file.

---

## The GUI

`setupGUI()` builds the whole Tweakpane pane. Folders in order: **About**,
**Simulation Controls**, **Tracing**, **Invariable Plane**, **Predictions for
Earth**, **Visualization**, **Reports**, **Tools** (two tabs of buttons, the
Standard Model overlay folder, the Camera folder). The folder tree is the
code's `addFolder` titles; [doc 50](50-ui-panels-reference.md) is the panel
reference, [doc 51](51-planet-inspector-reference.md) the Planet Info panel,
[doc 52](52-analysis-export-tools.md) the exporters, and
[doc 02](02-user-guide.md) the user's walkthrough. Each Tools panel builds
its DOM once with its own CSS prefix and exports the current view; the
`tools-panels` and `chart-export` snapshot gates cover them. The pattern for a
new panel, a new Planet Info row or a new chart is in the source map.

---

## Dependencies

| Package | Version (`package.json`) | Role |
|---------|--------------------------|------|
| `three` | ^0.183.0 | the renderer, `OrbitControls`, `CSS2DRenderer` |
| `tweakpane` | ^4.0.5 | the control pane |
| `parcel` (dev) | ^2.16.4 | the bundler — `npm start` (dev mode is ANOTHER bundler mode: test it too; `disableSharedBundles` keeps the worker's bundle whole) and `npm run build` → `dist/` |
| `playwright` (dev) | ^1.62.1 | the headless browser tier (`test/browser/harness.mjs` serves `dist/` in Chromium) |
| `xlsx` (dev) | ^0.18.5 | the headless `reports-export` gate's SheetJS |

At runtime the page loads SheetJS 0.18.5 from jsdelivr on demand when a
Reports "Create file" button is pressed, and `fetchRepoJson` falls back to the
repository for a missing static file; apart from these the page runs on what
the build ships.

---

## The data the page loads

| Path | Contents |
|------|----------|
| `public/input/astro-reference.json` | the constants' source (bound to `K`/`R` in the C-section of `script.js`) |
| `public/input/meeus-lunar-tables.json`, the eclipse canons, the proxies | the Meeus tables, the NASA and Stephenson 2016 eclipse records, LR04 / CENOGRID / EPICA / CenCO2PIP, La2004 / La2010, the WebGeoCalc rows |
| `public/input/stars.json` | the GENERATED bright-star catalogue — Hipparcos-2 to V 8 with Gaia DR3 / Pulkovo radial velocities, the BSC designations and the IAU names (41,394 rows; `npm run import:stars`) |
| `public/input/stars-gaia.bin` + `.json` | the arriving stars (Gaia DR3 within 1.5 kpc that ever reach V 8; `npm run import:gaia`) |
| `public/input/constellations.json` | 204 HIP-keyed constellation strokes |
| `public/input/constellation-boundaries.json`, `galactic-companions.json` | the IAU boundaries (B1875 coordinate lines), the 273 Galactic companions |
| `public/textures/<body>/` | the surface tiers by age (Earth, Moon, Mercury, Mars, Saturn — each with its `manifest.json`), the Milky Way dome, the Galaxy map, the nearest galaxies; ~23 MB |
| `data/nbody-secular-series.json`, the two checkpoint banks | the one-source series (±10 Myr) and the spin-axis and lunar cumulative banks a deep landing seats on |

Every dataset is manifest-covered in `data/PROVENANCE.md` (`check:data`);
every surface tier table is held to its rasters by `check:surface-tiers`.

---

## Known limitations

1. **GPU-bound frame rate** — on a large high-ratio display the draw, not the
   loop's JavaScript, sets the frame rate; the adaptive pixel ratio and the
   `?perf=1` readout above are the instruments.
2. **Memory** — the textures are the bulk of the page's memory; not
   re-measured since the surface-tier set changed.
3. **No persistence** — the state is lost on a page refresh (nothing is
   written to storage).
4. **A deep landing is a cost, on the main thread** — a read at a NEW age
   seats on the nearest checkpoint of the spin-axis bank (−4,425 / +1,000 Myr)
   or the lunar cumulative bank (the navigable domain) and walks from there,
   20–30 ms per region ([doc 111 §1.44](111-measured-traps-and-gate-origins.md)),
   never from J2000; only the sky's worker integrates off the main thread.
   Until a bank's fetch lands — or without the files — the same tables
   integrate from J2000 and the same walk runs: the numbers never depend on a
   bank, only the wait. A sampler asked outside the navigable domain answers
   at the edge ([doc 111 §1.36](111-measured-traps-and-gate-origins.md)).

---

## Related documents

- [41 — Scene Graph Hierarchy](41-scene-graph-hierarchy.md) — the frames, the
  Earth layers, the Sun on the wheel, the Moon stack, the planets, deep-time
  mode (Part 15)
- the simulator source map in the plans repo (`/simulation-dev-reference`) —
  the banners of `src/script.js`, the render loop step by step, the GUI
  build, the test hooks, the workflows and gates, the retired constructs
- [110 — Calculation Map](110-calculation-map.md) — every published quantity
  → formula → code → live value
- [111 — Measured Traps and Gate Origins](111-measured-traps-and-gate-origins.md)
  — what each browser gate guards and the owner report it was born from
- [109 — The N-body Engine](109-model-nbody-engine.md) §23 — the retirements
- [99 — ESSRT](99-expanding-solar-system-resonance-theory.md) — the deep-time
  physics the integrators implement
