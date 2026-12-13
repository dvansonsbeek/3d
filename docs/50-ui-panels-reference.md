---
docVersion: 1.0
modelVersion: v27.21
coefficients: sha256:2f3adeea10c60a99
status: current
---

# UI Panels Reference

This document provides technical reference for the UI panels in the 3D Solar System Simulation.

---

## Overview

The simulation includes several interactive panels for inspecting planetary data:

| Panel | Purpose |
|-------|---------|
| **Planet Orbit Analysis** | The orbit of date of a chain planet from the N-body chain: elements, orbit plane with nodes and extremes, perihelion, anomalies, position report — see [doc 51](51-planet-inspector-reference.md) |
| **PlanetStats Panel** | Per-planet data display with collapsible groups, charts, and dynamic rows |
| **Positions (Invariable Plane)** | View planet heights above/below the invariable plane |
| **Balance Trend Analysis** | Track mass-weighted balance over time |
| **Standard Model overlay (VSOP87 · MPP02)** | K8 reference overlay: pale-blue ghost bodies (Sun, Moon + seven planets) at the standard theory's positions + live per-body Δ readout (″, astrometric both sides). Planets/Sun: truncated VSOP87A, measured 0.3–3.6″ RMS vs JPL 1600–2400; Moon: ELP/MPP02, measured 0.22″ RMS over the observed-ΔT era. One-way reference — nothing in the model consumes it |
| **Perihelion of Planets Verification** | Observed perihelion-precession history from JPL WebGeoCalc (1900–2026) per planet — its section below |
| **Earth Climate Analysis** | L1+L2+L3 climate formula visualized across LR04 / CENOGRID / EPICA / CenCO2PIP, multiple time windows — its section below; the formula is [doc 92](92-climate-formula.md) |
| **Earth–Moon Genesis Analysis** | Deep-time evolution of the precession clock, LOD, year length, the AU and the Moon's distance under Expanding Solar System Resonance Theory — its section below; the theory is [doc 99](99-expanding-solar-system-resonance-theory.md) |
| **Earth dLOD/dt Analysis** | dLOD/dt driver layers (Tidal (L1) / + GIA (L2) / + Cycles (L3) / + Core-mantle (L4)) vs named climate periods + GISP2/LR04 temperature; Σ_stack ↔ Bond 2001 IRD comparison — physics in [doc 102](102-gia-alpha-lunar-validation.md) + [doc 104](104-millennial-rotation-swing.md) |
| **Framework Verification** | Model vs published celestial-mechanics formulas — 28 categories in six groups on four standard windows (1000–2500 AD to ±1 Myr) — its section below |
| **Framework Images** | The website's twelve explanatory figures drawn from the model — every printed number a model surface, every date a computed crossing; exported one at a time through the standard export modal |

> **Scope note (ESSRT).** Each panel is intrinsically a present-epoch UI that reads from the live simulation state — what users see at any time reflects whatever date is currently active. When users scrub the simulation date by millions of years, the panels reflect ESSRT-evolved values automatically (per `DEEP_TIME_MODE_ENABLED` in `src/script.js`). The Earth–Moon Genesis Analysis is the dedicated visualization for how the clock, the day, the year and the Moon's distance evolve at deep time. See [doc 99 — ESSRT](99-expanding-solar-system-resonance-theory.md) for the formalism.

---

## Planet Orbit Analysis

### Purpose

One view per chain planet of the orbit the scene renders: the N-body element
chain's elements of date, the orbit plane against the ecliptic of date with
its nodes and extremes, the perihelion, the true and mean anomalies, and the
position report against the NASA/JPL test dates. Everything it shows comes
from the evaluators that place the planet (`_chainElementsOfDate`,
`_chainHelioAU`, the frame bridge, the engine ecliptic of date) — nothing is
computed on a path of its own. Full description: [doc 51](51-planet-inspector-reference.md).

### Accessing the Inspector

1. Open the Tweakpane Tools folder
2. Click "Planet Orbit Analysis"
3. Select a planet from the dropdown (← / → switch planets)
4. **Orbit view** looks down onto the ecliptic of date at the Sun, equinox to the right; **Planet view** looks from behind the planet toward the Sun
5. **Generate report** in the Position Report section runs the NASA/JPL test-date comparison on demand
6. **Export** in the header prints the orbit picture of the selected planet at the scene date — the Orbit view drawn flat with the nodes, the apsides, the planet and a month ring — as the standard export page (doc 51 §7)

### Visual Markers

| Marker | Color | Construction |
|--------|-------|-------------|
| Orbit outline and fan | white outline, green above / red below | the chain orbit over one period, fanned from the Sun, split by height above the ecliptic of date |
| Ecliptic ring | blue dashed | the ecliptic of date at the semi-major axis |
| Ascending / descending node | magenta ↑ / cyan ↓ | the sampled orbit's crossings of the ecliptic of date; yellow dashed line of nodes |
| Highest / lowest point | green ↑ / red ↓ | the samples of maximum / minimum height |
| Perihelion "P" and Sun → P line | green | the chain elements' perihelion direction at a(1 − e) |
| Sun → planet line, ν arc | amber | the true anomaly swept at the Sun |
| M arc | cyan dashed | the chain's mean anomaly beside ν |
| Locator ring | cyan | around the rendered planet |

### Code Locations

The panel's code locations are listed in [doc 51 §9](51-planet-inspector-reference.md#9-code-locations).

---

## PlanetStats Panel

### Purpose

The PlanetStats panel is the primary per-planet data display. When a planet is selected (clicked or via "Look At"), a collapsible sidebar handle appears on the left edge of the screen. Clicking the handle expands the full panel showing orbital parameters, precession data, and interactive charts organized in a tabbed interface.

#### Collapsible Sidebar

The panel uses a collapsible sidebar pattern controlled by the `pl-collapsed` CSS class:

| State | Width | Content |
|-------|-------|---------|
| **Collapsed** (default) | 36px | Handle with "i" icon, "PLANET INFO" label, and chevron |
| **Expanded** | 33.333vw (desktop) / 85vw (mobile) | Full panel with tabs, data rows, and charts |

- Panel always starts collapsed when a planet is first selected
- Click the handle to expand; click the thin left edge strip to collapse
- Close (×) button collapses the panel and hides orbit lines
- Switching to Free Camera keeps the sidebar collapsed with the last planet's data
- Performance: grid rebuild is skipped while collapsed; a fresh rebuild is triggered immediately on expand

#### Mobile Responsive Layout

The panel uses CSS **container queries** to automatically switch between 2-column and 3-column layouts based on actual panel width (not viewport width):

| Panel width | Columns | What's shown |
|------------|---------|-------------|
| > 380px | 3 | Label, Value, Unit |
| ≤ 380px | 2 | Label, Value (unit column hidden) |

The grid is `minmax(0,1fr) max-content`: the value column gets priority over the label column, which truncates with ellipsis when space is tight; a prose-length value is a `pl-wide` row, its value on its own line ([doc 111 §1.46](111-measured-traps-and-gate-origins.md)).

Panel width varies by device:
- **Desktop**: 33.333vw ≈ 640px → 3 columns
- **iPad landscape**: 33.333vw ≈ 393px → 3 columns
- **iPad portrait**: 33.333vw ≈ 270px → 2 columns
- **iPhone portrait**: 85vw ≈ 352px → 2 columns
- **iPhone landscape**: 33.333vw ≈ 299px → 2 columns

#### Tweakpane Mobile Toggle

On mobile/tablet, the Tweakpane control panel is hidden by default to give the 3D scene full screen space:

- A **gear icon** (⚙) button appears in the top-right corner on screens < 768px wide or < 500px tall
- Tapping the gear slides the Tweakpane panel in as an overlay (85vw on portrait, 50vw on landscape)
- A dark **backdrop overlay** appears behind the panel; tapping it closes the panel
- Touch targets are enlarged on touch devices via `@media (pointer: coarse)`

### Tabbed View

Rows are distributed across tabs to reduce scrolling. The tab bar appears between the planet header and the data rows.

#### Tab Layout by Planet Type

| Planet Type | Tabs | Notes |
|-------------|------|-------|
| **Standard planets** (Mercury–Neptune) | GENERAL, ORBIT, POSITION, CYCLES | 4 tabs |
| **Earth** | GENERAL, ORBIT, POSITION, CYCLES | Same 4 tabs; extra Date Specific + Precession Cycles sections go into CYCLES |
| **Moon** | GENERAL, ORBIT, POSITION, CYCLES | 4 tabs; eclipse cycles in CYCLES |
| **Sun** | GENERAL, POSITION, CYCLES | The Sun's header map (TAB_CONFIG.sunHeaderMap) — POSITION carries the **Solar Mass Loss (Driver 2)** block: the radiative (L☉/c²) and solar-wind mass-loss rates, their total as Ṁ/M per year against the Pitjeva & Pitjev (2012) ephemeris bound, the implied AU growth against Pitjeva & Standish (2009), and the implied sidereal-year drift (T ∝ M⁻²) that the Framework Verification Sidereal Year panel carries and the μ-consistency falsification leg rides — the model's second driver on a surface, registry-driven, no typed numbers |

#### Tab-to-Section Mapping (Standard Planets)

| Tab 0: GENERAL | Tab 1: ORBIT | Tab 2: POSITION | Tab 3: CYCLES |
|----------------|--------------|------------------|-------------------|
| General Characteristics | Orbital Period & Motion | Orbital Orientation to Ecliptic | Perihelion Precession (apsidal · g) |
| Gravitational Influence Zones | Orbital Shape & Geometry | Orbital Orientation to Invariable Plane | Long-Period Cycles |
| Surface & Physical Properties | Velocities | Position & Anomalies | |
| | Energy & Momentum | Time Calculations | |

(The Perihelion Precession section carries the secular-shape block — base
mode / largest companion / remainder with amplitude shares, plus the
perihelion rate of date — all computed live from the governed artifact. The
"Orbital Period & Motion" rows for the seven chain planets read the
banked per-planet λ̇ channel OF DATE (the C1 mirror of Earth's shipped
sidereal-year channel): n_p(y) = λ̇₀ (the ±10-Myr run's secular J2000
rate, 2-kyr window — it matches JPL-class periods; the era evaluator's
fitted `windowElementRates` keeps its own decomposition, split banked in
`verdict.planetLamDot`) × the planet's own constant-GM N-body drift
(±10 Myr, clamped beyond) ÷ the Driver-2 mass-loss stretch (the model's
falsifiable μ-leg; every factor ≡ 1 at J2000). The ORBIT tab's
semi-major-axis, Shape & Geometry, Velocities and Energy & Momentum rows
for the seven chain planets read the chain's OSCULATING ELEMENTS OF DATE (`_chainOrbEl`, a
per-refresh memo over `_chainElementsOfDate`), and the Length-of-Day rows
compose with the chain period; the one deliberate exception is "Period
(Kepler verification)", which stays on the device inputs because its
purpose is the model's GM↔AU closure (doc 24), not the ephemeris. The
precession-cycles rows follow the same one-family rule: the apsidal
Duration and angular-velocity rows read the SECULAR tier's tangent of date
(the series evaluator over the named ±1,000-yr stencil —
`_chainApsidalPeriodYears`, the same evaluator as the Prec. cell and the
Framework Verification "Perihelion precession" form, one home; plan 07 §9k:
the former ±150-yr full-chain window was the osculating apse's jitter for
the giants, not a precession rate), with the dominant secular g-mode in
hover. The rate row comes in two named readings: "scene, osculating,
±150 yr" — what the perihelion marker does NOW on the full chain, which for
Jupiter and Saturn carries the Great-Inequality phase (Saturn's perihelion
regresses in the current centuries, as JPL's 1900–2100 fit also reads) and
for the near-circular giants is the apse's jitter on the synodic lines — and
"secular tier, ±1,000 yr", the precession proper. Earth's rows stay on its
own one-family apsidal period; the Long-Period
Cycles section carries the axial row, the Eccentricity Cycle (the beat
of the two largest modes), and the Obliquity Cycle, which survives only
as an *observed* row (Mercury ~895 kyr Bills 2005; Mars ~125 kyr) —
Mercury's axial period reads the chain's node rate (Cassini state).
The "Orbital Plane Precession Cycle" chart draws the chain's own
inclination history — elements of date, series-governed at deep time —
over one period of each planet's dominant nodal secular mode.)

#### Tab Behavior

- Active tab has bright background; inactive tabs are dimmed
- Switching tabs resets scroll position
- Column widths are cached independently per planet + tab combination
- Switching planets preserves the active tab (tab memory), with fallback to GENERAL if the remembered tab isn't populated for the new planet (the Sun has three tabs)
- Configuration is in the `TAB_CONFIG` object with `headerMap` and per-planet overrides

### Row Types and Color Coding

Each row has a semantic type that determines its color:

| Type | Property | Color | Meaning |
|------|----------|-------|---------|
| **Constant** | `constant: true` | Green (#8FBC8F) | Derived from model constants, never changes |
| **Static** | `static: true` | White (rgba 255,255,255,.85) | Fixed reference values (e.g., GR prediction) |
| **Observed** | `observed: true` | Blue (#56B4E9) | Values from external observations/references |
| **Dynamic** | (default) | Gold (#EFC04A) | Computed from simulation state, updates in real-time |

### Row Grouping

Within each tab, rows are organized under section headers (e.g., "Perihelion Precession", "Orbital Shape & Geometry"). Related sub-rows use box-drawing characters (`┌ ├ └`) to visually indicate grouped values.

### Inline SVG Charts

One chart type is embedded as inline SVG within planetStats rows.

#### Orbital Plane Precession Cycle Chart

Drawn under CYCLES for Earth and each chain planet
(`buildPerihelionChart`, kept under its historical name):
- **Curve**: the chain's own inclination history — elements of date,
  series-governed at deep time via the chart-only zero-boundary
  evaluator (`_chainChartElementsOfDate`; no handover steps)
- **Window**: one period of the body's dominant nodal secular mode
  (Earth: s₃)
- **Red dot**: the current year, with the inv-plane ascending node
  (S&S origin) and the standard ecliptic ϖ in the label and tooltips —
  each readout naming its frame and its osculating-vs-secular class
- **Cycle windowing**: markers render only inside the current window
  (no modulo wrapping)

### Perihelion-rate rows (Cycles tab)

For Mercury through Neptune the perihelion rate is shown in two coordinates
(doc 13 §1.5), every term computed live by `perihelionFrameBreakdown()`:
the chain's Newtonian era-window rate (`newton`), the equatorial projection
excess (`projection`) and obliquity-rate term (`obliquityTerm`) at the IAU
J2000 perihelion longitude, and the Earth-frame right-ascension rate
(`earthFrame`) as their sum (a kinematic identity; the chain's secular rate of date lives
on the planet panel's chain rows — the series tier over ±1,000 yr). Mercury adds the
general-relativistic advance derived from the model constants
(`relativisticPerihelionAdvanceArcsecCy`).

### Code Locations

| Component | Location |
|-----------|----------|
| `TAB_CONFIG` | `src/script.js` (search the identifier) |
| `planetStats` row definitions | `src/script.js` |
| `updateDomLabel()` | `src/script.js` (renders rows, tab filtering, color classes) |
| `buildPerihelionChart()` | `src/script.js` |
| `perihelionFrameBreakdown()` | `src/script.js` |
| Collapsible sidebar CSS | style.css (`.pl-handle`, `.pl-collapsed`, `@keyframes pl-pulse`) |
| Tab bar + color coding CSS | style.css (`.pl-tab-bar`, `.pl-static`, `.pl-dynamic`) |

---

## Positions (Invariable Plane)

### Purpose

The **Positions (Invariable Plane)** folder of the control panel displays all planets' heights relative to the invariable plane (above / below), along with a mass-weighted balance indicator; it also holds the Balance Trend Analysis and the Plane Verification rows described below.

### Mass-Weighted Balance Calculation

The balance is calculated as:

```
Balance = Σ (m_i × z_i) / M_total

Where:
  m_i     = mass of planet i (Earth masses)
  z_i     = height above invariable plane (AU)
  M_total = total mass of all planets
```

### Planet Masses

The planets' masses and their angular-momentum shares (Jupiter and Saturn dominate, so the "balance" is essentially set by the two gas giants) are the keyed table of [doc 05 § Angular Momentum Validation](05-invariable-plane-overview.md#angular-momentum-validation-option-a-vs-b); this document does not repeat it.

### Data Sources

| Property | Source Function |
|----------|-----------------|
| `o.mercuryHeightAboveInvPlane` | `updatePlanetInvariablePlaneHeights()` |
| `o.venusHeightAboveInvPlane` | `updatePlanetInvariablePlaneHeights()` |
| ... | ... |
| `o.massWeightedBalance` | `updateInvariablePlaneBalance()` |

### Coordinate System Notes

For the chain bodies (Mercury–Neptune, Earth) the height is the **exact projection** `h = r⃗ · ẑ_inv` of the chain's heliocentric vector, and the displayed nodes come from the element set of date (K5c s-frame — see [doc 05](05-invariable-plane-overview.md)).

---

## Balance Trend Analysis

### Purpose

Tracks the mass-weighted balance over time to validate that the invariable plane is correctly positioned. Over long timescales, the balance should average to approximately zero.

### Panel Layout

```
┌─────────────────────────────────────────────────────┐
│ ▼ Balance Trend Analysis                            │
│   ├── [▶ Start Tracking] / [⏹ Stop Tracking]       │
│   ├── Tracking Active          [toggle]             │
│   ├── Started (year)           2000.5               │
│   ├── Years Tracked            243.6                │
│   ├── Sample Count             245                  │
│   ├── Cumulative Sum           -0.130754            │
│   ├── Lifetime Avg (AU)        -0.000534            │
│   ├── Min Seen (AU)            -0.075274            │
│   ├── Max Seen (AU)            +0.073276            │
│   └── [↺ Reset Tracking]                            │
└─────────────────────────────────────────────────────┘
```

### How to Use

1. **Start Tracking**: Click "▶ Start Tracking" to begin recording samples
2. **Run Simulation**: Advance the simulation (samples once per simulated year)
3. **Monitor Progress**: Aim for 165+ years (one Neptune orbit) for meaningful results
4. **Analyze Results**: "Lifetime Avg (AU)" should converge toward zero
5. **Stop/Reset**: Click "⏹ Stop Tracking" or "↺ Reset Tracking"

### Field Descriptions

| Field | Description |
|-------|-------------|
| **Tracking Active** | Whether tracking is recording samples |
| **Started (year)** | Simulation year when tracking began |
| **Years Tracked** | Total simulated years since start |
| **Sample Count** | Number of yearly samples collected |
| **Cumulative Sum** | Running total of all balance samples |
| **Lifetime Avg (AU)** | **KEY METRIC**: Should converge to ~0 |
| **Min Seen (AU)** | Most negative balance observed |
| **Max Seen (AU)** | Most positive balance observed |

### Interpreting Results

| Metric | Expected Value | Meaning |
|--------|----------------|---------|
| **Lifetime Avg** | ±0.001 AU or smaller | ✅ Plane correctly positioned |
| **Lifetime Avg** | Oscillating around 0 | ✅ Normal behavior |
| **Lifetime Avg** | Steady drift away from 0 | ❌ Possible error |
| **Min/Max Seen** | ±0.07 AU | Normal oscillation range |

### State Variables

```javascript
o.balanceTrackingActive = false;     // Is tracking recording?
o.balanceTrackingStartYear = 0;      // Year when tracking started
o.balanceYearsTracked = 0;           // Duration (years)
o.balanceSampleCount = 0;            // Number of samples
o.balanceCumulativeSum = 0;          // Running sum
o.balanceLifetimeAverage = 0;        // Cumulative / count
o.balanceMinSeen = 0;                // Minimum observed
o.balanceMaxSeen = 0;                // Maximum observed
```

---

## Perihelion of Planets Verification

### Purpose

Shows the actual observed perihelion-precession history of each planet from JPL NAIF WebGeoCalc over 1900–2026, plotted alongside the model's own N-body prediction for direct comparison. For each planet the panel displays three charts (longitude of perihelion ϖ, ascending node Ω, argument of periapsis ω) in the ecliptic-of-date frame. The model line is the chain's ϖ(t) — the 1800–2100 window rate splits as Newtonian + the derived relativistic (1PN) share, nothing calibrated to the observations.

### Accessing the Explorer

1. Open the Tweakpane Tools folder
2. Click "Perihelion of Planets Verification"
3. Use the tab row to switch between planets (Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune — Earth excluded because its ecliptic inclination is zero by definition)

### Key Features

| Feature | Description |
|---------|-------------|
| **Primary chart (ϖ vs time)** | Blue = observed, red = the model line — the chain's own ϖ(t) in the plotted ECLIPJ2000 frame (`wgcModelCurves`, the orbital dynamics engine) — with linear OLS trend overlay |
| **Two trend estimates** | Raw OLS (affected by oscillations) and sin+lin (bias-corrected) for each planet |
| **Collapsible charts** | Ascending node Ω and argument of periapsis ω for detailed inspection |
| **Resolvability flag** | Venus, Jupiter, Saturn, Uranus, Neptune are flagged as un-determined: Venus/Jupiter/Uranus/Neptune because their oscillation period exceeds the 126-year baseline (apparent slope flips sign across sub-windows); Saturn because its magnitude varies by ~2× across plausible windows even though direction stays retrograde |
| **Frame note** | Reminder that all angles are in the ECLIPJ2000 frame (Earth's mean ecliptic at J2000), with the period of Earth's orbit-plane precession on the dominant nodal mode s₃ |

### Frame note

All three angles are measured in **ECLIPJ2000** — Earth's mean ecliptic and equinox of J2000, a FIXED frame. The WebGeoCalc queries request it (`tools/lib/webgeocalc-client.js`, `referenceFrame = 'ECLIPJ2000'`; every cached entry carries it) and the model overlay reads the chain's J2000-frame ϖ (`_chainPerihelionEclLonDeg`). Rates in this frame are therefore already star-referenced: no general-precession term enters the comparison. The same motion referred to the moving equinox of date runs faster by the general precession, to first order (the ecliptic's own slow turn aside): ω_of-date ≈ ω_ECLIPJ2000 + p_A (p_A = 50.288 ″/yr, the IAU 2006 general precession, the model's J2000 input). The panel's model line is the N-body chain's ϖ(t) in the plotted frame — nothing is calibrated to the observations; agreement (Mercury: observed 572.0 vs the engine's 572.0 ″/cy window rate, relativity inside as a derived term) is the measurement. [Doc 13 §1.2](13-perihelion-precession.md) has the full frame discussion. Only Mercury and Mars have reliably resolvable trends from the 1900–2026 window; Saturn's direction stays retrograde across windows but its magnitude varies by ~2× (sliding-window range −1,800 to −3,600 ″/cy), so it is flagged as un-determined.

### Data pipeline

```
tools/explore/webgeocalc-client.js        ← HTTP client for WebGeoCalc REST API
        ▼
tools/explore/wgc-perihelion-rates.js     ← queries Ω, ω, ϖ monthly 1800–2100 (the panel plots the 1900–2026 baseline); raw OLS + sin+lin fits
        ▼
public/input/wgc-perihelion-data.json     ← committed JSON of per-planet time series
        ▼
openWGCPanel()  in src/script.js          ← loads JSON via fetch(), renders SVGs
```

The JSON carries per-planet `yrArr`, `omArr` (Ω), `wArr` (ω), `piArr` (ϖ) monthly samples plus a pre-computed `rates` block (`rawPi`, `sinPi`, `oscPeriod`). Re-running `node tools/explore/wgc-perihelion-rates.js` regenerates it from WebGeoCalc — only needed after a JPL ephemeris update. The JSON is fetched at panel-open time (`fetchRepoJson`: the shipped copy under `public/input/`, the repository as the fallback).

### Code Locations

| Component | Location |
|-----------|----------|
| Panel modal | `createWGCPanel()` / `openWGCPanel()` / `closeWGCPanel()` in `src/script.js` |
| Per-planet content · SVG chart · angle unwrapping · linear regression | `wgcRenderPlanet()` · `wgcRenderChart()` · `wgcUnwrap()` · `wgcLinearFit()` in `src/script.js` |
| Data loader | `loadWGCData()` (fetches `public/input/wgc-perihelion-data.json`) |
| Data generator · HTTP client | `tools/explore/wgc-perihelion-rates.js` · `tools/explore/webgeocalc-client.js` |
| CSS | `.wgc-*` classes in `src/style.css` |

---

## Earth Climate Analysis

### Purpose

Modal that visualizes the canonical **L1+L2+L3 climate formula** (see [doc 92](92-climate-formula.md)) overlaid on each of the four climate proxy records — CenCO2PIP (66 Myr), CENOGRID (67 Myr), LR04 (5.3 Myr), EPICA CO₂ (800 kyr) — with multiple sub-windows on LR04 (1.2 Myr post-MPT extended, 800 kyr EPICA, 700 kyr post-MPT, 200 kyr past, forward projection). Lets the user toggle the record and the formula's layers (Proxy data / Total / L1 alone) and switch the CENOGRID proxy between δ¹⁸O and δ¹³C.

### Accessing the Explorer

1. Open the Tweakpane Tools folder
2. Click "Earth Climate Analysis"
3. Use the time-window tabs across the top to switch records
4. Use the three toggles (Proxy data / Total / L1 alone) to show or hide the record and the formula's layers
5. On CENOGRID, use the δ¹⁸O / δ¹³C sub-toggle

### Key Features

| Feature | Description |
|---------|-------------|
| **Eight time-window tabs** | CenCO2PIP 66M, CENOGRID 67M, LR04 5.3M, LR04 1.2M, EPICA 800k, LR04 700k, LR04 200k, forward projection |
| **Toggles (3)** | Proxy data (the record), Total (baseline + L1 + L2 + L3), L1 alone (the orbital lines — the 28 physical lines of doc 92 §2); the L2 carbon-cycle family and the L3 Heaviside steps (PETM/EOT/Mi-1/MMCT/iNHG/MPT) are folded into the Total curve |
| **Proxy chart** | Observed proxy data + the formula evaluated at the same timestamps |
| **CENOGRID proxy sub-toggle** | δ¹⁸O vs δ¹³C |
| **Forward projection tab** | Predicts climate forcing forward — Holocene correctly identified as interglacial; next natural glaciation predicted ~<!--v:climateForwardNextGlacialKyr-->62<!--/v--> kyr ahead |
| **Hover tooltips** | Per-layer breakdown at any timestamp with detailed L1 line composition |

### Code locations

| Component | Location |
|-----------|----------|
| Panel modal | `createClimateFormulaPanel()` / `openClimateFormulaPanel()` / `closeClimateFormulaPanel()` in `src/script.js` |
| Chart renderer · evaluators | `cfmRenderChart()` · `cfmEvalStitched()` / `cfmEvalRaw()` in `src/script.js` |
| Coefficient block | `CLIMATE_FORMULA_COEFFS` (embedded from `public/input/climate-formula-coefficients.json`, the governed fit artifact) |
| Lazy proxy-data loaders | `loadCfmLR04Data()`, `loadCenogridData()`, `loadEpicaData()`, `loadCenco2pipData()` |
| Extrema detection (forward tab) | `@essrt/physics` `climate/forward-extrema` (ONE home; [doc 111 §1.52](111-measured-traps-and-gate-origins.md)) |
| CSS | `.cfm-*` classes in `src/style.css` |

### Full Reference

The formula itself — the L1+L2+L3 architecture, the per-regime ridge fits, the 28 L1 lines, the reproducing pipeline (§14) — is [doc 92](92-climate-formula.md).

---

## Earth–Moon Genesis Analysis

### Purpose

Modal that visualizes the **Expanding Solar System Resonance Theory (ESSRT)** — how the mean lunisolar precession period, the obliquity beat, length-of-day, year length, AU distance, and Moon distance evolve across deep time. The clock lengthens monotonically across geological time via two physically independent drivers: **Earth-Moon tidal evolution (Driver 1)** lengthens LOD and weakens the lunar torque; **solar mass loss (Driver 2)** expands every orbit via Kepler's third law. The climate formula's precession-band lines ride the clock; its eccentricity-band lines (planetary beats) do not.

### Accessing the Explorer

1. Open the Tweakpane Tools folder
2. Click "Earth–Moon Genesis Analysis"
3. Use the **Quantity** tabs (top row, 9 tabs) to select what to plot: Axial Precession, Obliquity period, Obliquity Earth, Obliquity Moon, Incl. Moon, Length of Day, Length of Year, AU Distance, Moon Distance
4. Use the **Range** tabs (second row, teal accent) to select the time range: Full (−4.5 Gyr genesis → +1 Gyr) or Phanerozoic (650 Ma)

### Key Features

| Feature | Description |
|---------|-------------|
| **Quantity tabs (gold, 9)** | Axial Precession (the composed lunisolar period), Obliquity period (the beat), Obliquity Earth (the drawn tilt: the integration inside ±10 Myr, the cited mean beyond), Obliquity Moon (the Cassini state of date), Incl. Moon (the inclination of date on the Laplace-plane regime), Length of Day, Length of Year, AU Distance, Moon Distance — all derived from the cited Earth–Moon distance history (Farhat 2022, AstroGeo22) + angular-momentum conservation + Driver 2 solar mass loss |
| **Range tabs (teal, 2)** | Full deep-time (genesis −4.429 Gyr, the history's end → +1 Gyr) and Phanerozoic 650 Ma |
| **Hover tooltip** | Year and value at any point on the chart, with snap-to-nearest-sample |
| **Export button** | One "Export" — renders the quantity and range tab on screen as the standard export page (title, legend row, the plot with its axes, the credit) in the chart-export modal: Download PNG / Download SVG / Share / Copy |
| **Validation references** | The anchored data points drawn on the curves: the Wu et al. 2024 cyclostratigraphy anchors (`WU_ANCHORS`) and Wells 1963's Devonian coral growth bands |

### Era markers

| t_cal (Ma) | Era | Style |
|---|---|---|
| −4429 | Earth–Moon genesis (the cited distance history's end) | dashed, reddish |
| −541 | Cambrian | dashed |
| −380 | Devonian | dashed |
| −250 | Pangea (mid) | dashed |
| 0 | **J2000 (now)** | solid, gold |

Era labels render rotated below the chart, with overlap avoidance that keeps the most significant markers visible.

### Code locations

| Component | Location |
|-----------|----------|
| Panel modal | `createEssrtPanel()` / `openEssrtPanel()` / `closeEssrtPanel()` in `src/script.js` |
| Tab configs | `ESSRT_QTY_TABS` (9 quantities: axial, obliqCycle, obliquity, moonObliquity, moonInclination, lod, year, au, moon) · `ESSRT_RANGE_TABS` (full, phanero) · `ESSRT_QTY_SPECS` (title, subtitle, compute, yFmt, Wu overlay, footnote) |
| Era markers · Wu 2024 anchors | `ESSRT_ERA_MARKERS` · `WU_ANCHORS` (7 entries with LOD / Moon / axial values + per-quantity ±2σ) |
| Chart · paper export · ticks · sampler | `essrtRenderChart()` · `essrtRenderPaperChart()` · `essrtNiceTicks()` · `essrtComputeSeries()` |
| Underlying physics | the browser's `mean*AtAge` delegates to `createDeepTimeChain` (`meanLodSecondsAtAge`, `lunisolarPrecessionPeriodYearsAtAge`, `meanSiderealYearSecondsAtAge`, `meanTropicalYearSecondsAtAge`, `meanMoonDistanceMetresAtAge`, `meanAuAtAge`, `meanPlanetOrbitalPeriodAtAge`) |
| CSS | `.cfm-*` classes shared with Earth Climate Analysis + ESSRT-specific overrides |

### Full Reference

The theory — Driver 1 (the cited Earth–Moon distance history + angular-momentum conservation), Driver 2 (Kepler scaling under solar mass loss), the T_p(t) / LOD(t) / year(t) laws and the validation against the cyclostratigraphic record — is [doc 99](99-expanding-solar-system-resonance-theory.md); the anchors and their tolerances are [doc 106](106-deep-time-validation-dossier.md).

---

## Earth dLOD/dt Analysis

### Purpose

Modal that plots the model's **dLOD/dt driver decomposition** (the rate curves behind the tweakpane's *dLOD/dt decomposition* sub-folder) against named historical climate periods and an independent paleoclimate temperature proxy. Where the Earth–Moon Genesis Analysis shows the *secular* deep-time LOD evolution, this modal shows the *millennial-scale modulation* on top of it — the 4-flag sub-Milankovitch stack (Bond + Hallstatt + Jose5 + Jose4) plus the Core-mantle swing episode ([doc 104](104-millennial-rotation-swing.md)) — and asks: do the model's predicted warm/cool transitions line up with the climate record?

It is the interactive home of the **Σ_stack ↔ Bond 2001 IRD comparison** — an open correspondence that fails its null tests, not a cross-validation ([doc 102](102-gia-alpha-lunar-validation.md) § "Defensible scientific position" item 7): joint world Pearson **r = +0.41** on the validated window −4000 BC to +1800 AD (the recorded artifact `data/lod-climate-correlation-summary.json`; an earlier run read +0.36; r = +0.27 full overlap; the pre-joint 4-flag stack alone gave +0.49 — the swing is core-supplied, not climate, so folding it in dilutes the climate correlation), out-of-sample since the stack was fit against the Stephenson 2016 ΔT residual, not any climate proxy. Sign convention "Σ > 0 = LOD above baseline = mass equatorward = warm" holds on **4 of 5** named events in-window (Maunder Minimum misses at Σ = +0.45 ms).

### Accessing the Panel

1. Open the Tweakpane Tools folder
2. Click "Earth dLOD/dt Analysis"
3. Pick an **epoch tab** (7 windows; default **750–2050 AD**, the culturally-recognizable MWP → LIA → Modern window)
4. Toggle layers with the legend checkboxes; open the three collapsible evidence panels below the chart

### Key Features

| Feature | Description |
|---------|-------------|
| **Layer toggles (9)** | **Tidal (L1)** (flat rust dashed, <!--v:dLodDtTidalJ2000-->+2.12<!--/v--> ms/cy — pure Moon-recession reference) · **+ GIA (L2)** (teal secular baseline, <!--v:dLodDtNetSecularJ2000-->+1.77<!--/v--> ms/cy at J2000, matches IERS <!--v:iersObservedDLodDt-->+1.75<!--/v-->) · **+ Cycles (L3)** (gold dashed, flags only, <!--v:dLodDtNetL3J2000-->+0.06<!--/v--> ms/cy at J2000; gates the ▲/▼ transition markers) · **+ Core-mantle (L4)** (orange bold, <!--v:dLodDtNetFullJ2000-->+0.07<!--/v--> ms/cy — the shipped observable incl. the Resonator episode) · **Periods** (climate-band shading) · **Bond** (the 1,466-yr Bond harmonic isolated, lavender dashed, default OFF) · **Core** (the Core-mantle swing isolated on the L2 baseline, green, default OFF) · **GISP2** (opt-in proxy overlay, secondary °C axis) · **LR04** (opt-in inverted-δ¹⁸O overlay, green, covers the 200-kyr tab) |
| **Epoch tabs (7)** | 200,000 BC–2050 AD (glacial; fine 3,000-sample grid, crossing triangles suppressed above 120 crossings) · 27,500 BC–2050 AD · 13,000 BC–2050 AD · 4,000 BC–2050 AD · 750–2050 AD (default) · 1,200–2,500 AD (near future) · 13,000 BC–15,000 AD (full). Y-range auto-computed per tab from the currently-visible curves |
| **Climate-period bands** | 18 named periods from mainstream literature (MIS 7 interglacial, Penultimate Glaciation MIS 6, Eemian MIS 5e, Last Glacial Period, LGM, Older/Younger Dryas, Holocene Optimum, 8.2 ka, Bond 4, 4.2 ka, Late Bronze Age Collapse, Iron Age cold, Roman Warm, Late Antique LIA, MWP, LIA incl. Maunder + Dalton, Modern warm) — cold = blue band, warm = red band; wide bands get inline labels, narrow bands get 45° leader labels in the top margin |
| **Transition markers ▲/▼** | Zero-crossings of the stack rate on the + Cycles (L3) curve: ▲ PEAK (stack at max, rate turns negative → Earth spins up vs baseline → warm episode starts), ▼ TROUGH (stack at min → cooling starts) |
| **Temperature overlay** | GISP2 (Alley 2000) Greenland ice-core reconstruction on a secondary right-hand °C-anomaly axis, 27,950 BC–1850 AD at 100-yr resolution — independent reconstruction, not part of any model fit. A 5-kyr rolling-mean detrend (`lcrDetrendSeries`) removes the Milankovitch-scale trend so Bond-scale oscillations are visible |
| **Evidence panels (3, collapsible)** | *Model ↔ Bond 2001 IRD correlation (detrended)* — Pearson r for Σ_stack and for the isolated Bond harmonic, plus best-lag cross-correlation (±500 yr scan) · *Sign convention check* — Σ_stack sign vs warm/cold at 10 named events (dynamic match count; joint world 4/5 within the validated window) · *Bond event ↔ nearest model ▼ TROUGH crossing* — offsets from Bond 0–8 (1450 CE back to 9150 BC) |
| **Export button** | One "Export" — the standard export page (title, one legend entry per toggled layer, the chart, the credit; the Bond-correlation sentence and the fit provenance stay on screen) of the current tab, shown in the chart-export modal with Download PNG / Download SVG / Share / Copy |

### Proxy roles (fixed, no user selector)

- **Chart overlay** = GISP2 (Alley 2000) — smoothest signal across the Holocene window
- **Chart overlay (deep)** = LR04 benthic stack (Lisiecki & Raymo 2005) — derived at load from `public/input/lr04-data.json` (the Earth Climate Analysis's dataset) as inverted δ¹⁸O anomaly vs core-top (positive = warm, same sign convention as Bond IRD); 1-kyr resolution, covers the full 200,000 BC tab where GISP2 ends (~27,950 BC)
- **Correlation target** = Bond 2001 IRD stack — Bond's *own* dataset, the most direct out-of-sample validation of the model's Bond harmonic (the IRD drift-ice signal is the same physical mass-redistribution signal the Bond harmonic (1466 yr) models, which is why it correlates at <!--v:bondIrdCorrelation-->+0.41<!--/v--> where GISP2 gives only +0.24, joint world (the recorded artifact's values))

GISP2 + Bond live in `public/input/climate-proxy.json`; all are loaded/derived by `lcrLoadProxyData()` through `fetchRepoJson` (the copy the build ships beside the page, the repository as the fallback).

### Code Locations

| Item | Location |
|------|----------|
| Modal block (comment header → close) | `src/script.js`, CSS prefix `.lcr-` (reuses `.cfm-*` modal chrome) |
| `LCR_RANGE_TABS` / `LCR_CLIMATE_PERIODS` / `LCR_BOND_EVENTS` / `LCR_SIGN_CHECK_EVENTS` | `src/script.js` (search the identifiers) |
| `lcrComputeSeries` (rate curves + crossings, cached per tab) | `src/script.js` |
| `lcrRenderChart` / `lcrExport` | `src/script.js` |
| `lcrComputeCorrelations` / `lcrRenderCorrelationPanel` / `lcrRenderSignCheckPanel` / `lcrRenderBondMatchTable` | `src/script.js` |
| `createLcrPanel` / `openLcrPanel` / `closeLcrPanel` | `src/script.js` |
| Tools folder button | `src/script.js` (Tweakpane Tools folder) |

### Full Reference

The physics and validation methodology live in [doc 102 — GIA α(t) lunar validation](102-gia-alpha-lunar-validation.md) (4-flag stack derivation, Bond IRD comparison, sign-convention analysis), [doc 104 — the millennial rotation swing](104-millennial-rotation-swing.md) (the Core-mantle swing / Resonator episode), and [doc 99 — ESSRT](99-expanding-solar-system-resonance-theory.md) § "dLOD/dt decomposition at J2000" (the layer taxonomy — Tidal / GIA / All cycles / Core-mantle swing / L2 / L3 / L4 — shared by the tweakpane sub-folder and this modal).

---

## Framework Verification

### Purpose

Compares the model's predictions against published closed-form formulas from celestial-mechanics literature (Meeus, Chapront, Capitaine, Vondrák, Laskar, Berger, Bills & Ray) across 28 categories in six groups on four standard windows (1000–2500 AD up to ±1 Myr), plus two all-planet chart panels ("Inclination of all planets", "Eccentricity of all planets") witnessed by JPL Horizons and La2010. This is the **analytical twin** of the Perihelion of Planets Verification — where WebGeoCalc compares the model against *observed JPL data*, Framework Verification compares it against *published analytical formulas*. Together they validate the model from two independent directions.

### Accessing the Panel

1. Open the Tweakpane Tools folder
2. Click "Framework Verification"
3. Navigate between the categories with the `‹` / `›` arrows or click the category name to open the grouped dropdown

### Key Features

| Feature | Description |
|---------|-------------|
| **Twenty-nine categories, six groups** | The dropdown carries group headers in the order the physics builds up, and the header title reads "group · panel": **Earth orbit** — Eccentricity, Perihelion Longitude, Inclination (invariable plane), Ascending Node (invariable plane), Perihelion — osculating vs mean, Eccentricity — osculating vs mean; **Earth axis** — Obliquity, Axial Precession Period; **Earth cycles** — Precession Periods (all five), Climatic Precession (e·sin ϖ), Summer Insolation (65°N), Milankovitch Overview, Analemma; **Earth clock** — Tropical Year, Sidereal Year, Anomalistic Year, Cardinal Year Lengths, Season Durations, Solar Day Length, Sidereal & Stellar Day, ΔT (TT − UT1), GIA channel (J₂ of date); **Moon** — Mean Arguments, Month Lengths, Perigee Precession, Node Regression; **All planets** — Inclination, Eccentricity, Perihelion precession |
| **A referee of points** | The GIA channel row compares the model's J₂(t)/J₂₀ − 1 (in ‰) against a referee that publishes stage values and bounds rather than a curve: Farhat, Laskar & Boué 2022's full glacial-isostatic computation, drawn as points with their bands at the Last Glacial Maximum and the last interglacial and as the paper's three bounds over the past 3 Myr (the mean band, the maximal-reduction band, the upper-limit line); the stage table under the J2000 table reads the published value, the model's at the same year and their ratio. The J2000 anchor line is the observed J̇₂ the channel's gain is derived from, so the agreement there is by construction; the stage table carries the finding — the sign agrees, the amplitude is an order of magnitude below the referee at the glacial maximum and several times below it at the interglacial, the ratios read live in the table and quoted by the Reading (doc 111 §1.59). |
| **Four standard windows** | Every generic category shows the same tab strip — 1000 → 2500 AD · 23,000 BC → 23,000 AD (default) · 250,000 BC → 100,000 AD · 1,000,000 BC → 1,000,000 AD — sampled 200 / 240 / 400 / 800 points so the 41-kyr obliquity cycle keeps ≥ 10 points per cycle at ±1 Myr; ΔT fills the same four slots with its own windows — 1650 → 2050 AD and the Espenak canon's 2000 BC → 3000 AD in seconds, then 250,000 BC → 100,000 AD and ±1 Myr in years (a per-window unit: axis, hover, J2000 table, caption and export all read it; the same curve, re-expressed); the chosen window is one setting for the whole panel, kept when switching categories |
| **Main chart** | Model curve (amber, named "This model" on every generic panel — no qualifier; the convention or route it follows is the Frame's and the Reading's business; a second model-derived line on the same panel is "This model — what differs", e.g. "This model — long-term mean" on Solar Day Length, and where both lines are the model's own quantities both carry theirs — "This model — sidereal day" / "This model — stellar day"; the two cardinal panels' lines carry quantity names since every line there is the model's own) + every reference formula, each drawn solid inside its declared validity window (`validYears`: the era polynomials ±10 kyr, Vondrák ±200 kyr, Berger ±1 Myr, the La2004 table −250 → +100 kyr, La2010 −500 kyr → 0, Espenak −1999 → 3000, the Stephenson 2016 ΔT spline −720 → 2016) and dotted beyond it; the current-year marker, and the observed / anchor values as points at J2000 |
| **Residual chart** | `reference − model` inside validity, in arcseconds, seconds, milliseconds, degrees or the dimensionless eccentricity depending on the category; collapsible with a "Residual" toggle (one setting for the panel, collapsed by default, kept for the session) — the one place the difference is a curve, since the reference curves lie on top of the model's at the main chart's scale |
| **Hover readout** | A cursor on both charts, moving together, with the year and every shown curve's value evaluated live by the category's own formulas |
| **Reference toggles** | A generic panel with more than one external reference shows ONE by default — the best fit on the ±23 kyr window that stays valid on the deep windows: La2004 on Eccentricity, Perihelion Longitude and Obliquity; Vondrák (2011) on Axial Precession Period and (derived) Tropical Year; Bills & Ray on Solar Day Length; Stephenson et al. (2016) on ΔT — and offers the others as legend pills (dimmed when off), kept per panel for the session. The chart, residual pane, hover, J2000 table, Reading and export follow the shown set; the References block still names every reference, marking a hidden one "(off)". The model line and the default reference are plain entries; the two cardinal panels' lines are the model's own and stay fixed |
| **J2000 comparison table** | Every shown reference formula's value at J2000 + Δ vs Model, with source links |
| **Caption** | The same three blocks on every panel, custom ones included, each its own paragraph under a rule — **Frame**: what is plotted (unit) · the frame or convention · the window, one sentence; **References**: each reference with its validity window and source link (or "none — the lines are the model's own"); **Reading**: the measures first (rms per reference over the visible window, the J2000 anchor with the observed values; on the custom panels their equivalents), then two or three sentences of physics. An empty block is omitted. The paper export carries the same three blocks under the chart through one renderer (label in bold, wrapped lines, a gap between blocks) on every form, generic and custom |
| **Export** | One "Export" button prints the current window as the standard export page (white; title, legend rows, the plot with the screen's y range and ticks, the credit — the Frame / References / Reading caption stays on screen); the references take six print-safe colours in a fixed order (dark red, green, purple, amber, teal, magenta), so no two references on a panel share a colour |
| **All planets · Inclination / Eccentricity** | The two all-planet panels — Inclination (two views: J2000 ecliptic / the model's invariable plane) and Eccentricity (one frame-free view): static charts of the chain's elements of date for all eight planets on the four standard windows (the 1000 → 2500 window is where the Horizons comparison lives), per-planet toggles with all/none, hover readout of every enabled planet at the pointed year, and the one Export button printing the current window |
| **Independent witnesses** | The all-planet panels overlay JPL Horizons DE441 osculating elements (−9998…+9999, the shaded band) with live per-planet Δrms, and La2010 (Laskar et al. 2011) for Earth from the repo's elements table — inclination rms 0.0007°, eccentricity rms 2.5e-5 over the overlap |
| **Earth clock · Cardinal Year Lengths** | The four cardinal-point year lengths (VE→VE, SS→SS, AE→AE, WS→WS) and the mean tropical year of date, in SI days like the Tropical and Sidereal Year panels; the residual chart shows each cardinal year minus the mean in seconds (the ±40-s swings that are the panel's content, rms per line in the Reading). Its equinox years cross the mean some 230 years before the 1246 perihelion–solstice alignment, not at it: a cardinal year is the year-to-year change of the true Sun's timing offset, which carries an eccentricity-decay term 2·sin M·de/dt (about ±4 s today) |
| **Earth clock · Season Durations** | The four northern seasons of the true Sun in days (spring VE→SS, summer SS→AE, autumn AE→WS, winter WS→VE) against the mean quarter year, from the same one-source cardinal structure (a quarter of the tropical year plus the difference of the two ends' timing offsets); with perihelion on the December solstice (1246 AD) spring = summer and autumn = winter exactly; the Meeus year-2000 lengths (92.76 / 93.65 / 89.84 / 88.99 d) as the J2000 anchors |
| **Earth cycles · Precession Periods (all five)** | Earth's five precession periods of date in one static chart on the four standard windows (Export prints the current one): perihelion precession (anomalistic/(anomalistic − tropical)), axial precession (the Axial chart's line) and apsidal precession (the one family's anomalistic/(anomalistic − sidereal) — the movement's own apsidal rate of date, the scene's perihelion) on by default, the obliquity cycle (the local period of the model's own obliquity curve: the interval between successive same-kind events — maxima, minima, running-mean crossings — four full-cycle readings per cycle) and the ecliptic precession (the node-on-invariable-plane tangent) selectable; log/linear y-axis toggle (log by default: every series' percentage swing has the same height); each series against a like-for-like reading of a published table — La2004 ϖ of date, Vondrák (2011) p_A inside its ±200 kyr validity, La2010 ϖ and Ω in the invariable-plane frame, and the same local-period estimator on the La2004 obliquity (its intervals as markers) — with rms per pair over the overlap (the tangent pairs also as a rate in ″/yr, finite across the plateaus, nothing skipped); an optional grey e(t) context trace on a right-hand axis (off by default) (the model's own eccentricity — every swing of the perihelion lines sits on an eccentricity extremum) and the J2000 marker. A tangent period passes through infinity where its angle's rate crosses zero (the perihelion swings back at eccentricity minima), so each series is clamped at three times its own median (high side only — a short period is a fast, well-defined rate), the clamped stretches drawn dotted, and those samples are skipped in the rms |
| **Earth cycles · Climatic Precession (e·sin ϖ)** | The third Milankovitch curve beside eccentricity and obliquity: the eccentricity-modulated precession of Earth's perihelion against the equinox of date, from the series sampler's own e·sin ϖ (the Perihelion Longitude panel's angle), against La2004 built from its own e and ϖ columns with the same convention; Laskar's perigee-based e·sin ϖ̃ is the negative of it (stated in the Reading); the ~21-kyr envelope is the eccentricity of date |
| **Earth cycles · Summer Insolation (65°N)** | The forcing curve the climate record is read against: mean daily insolation at the top of the atmosphere on the June solstice at 65°N, Berger (1978)'s closed form (S₀ = 1361 W/m²) on the model's own e, ε and ϖ of date, against the same formula on La2004's e, ε and ϖ (valid −248 → +102 kyr); a generic panel — four windows, hover, residual, export. Reads ~478 W/m² at J2000 |
| **Earth cycles · Milankovitch Overview** | The classic stacked figure from the model's own curves: seven strips on one time axis — obliquity, eccentricity, perihelion of date (sin ϖ), climatic precession (e·sin ϖ), June-solstice insolation at 65°N, then the LR04 benthic δ¹⁸O stack (axis inverted, colder down) and the EPICA Dome C CO₂ record (the Earth Climate Analysis's app-loaded JSON, fetched on first open); its own four windows (150,000 BC → 20,000 AD · 250,000 BC → 100,000 AD · the figure's 800,000 BC → 800,000 AD · ±1 Myr); each model strip's label carries the period MEASURED on the window as the mean spacing of the curve's prominent maxima (a dip of ≥ 10 % of the range between two maxima), the eccentricity also its envelope; hover reads every strip at one year; Export prints the current window on white. The proxies are shown for their pacing, never fitted — an open correspondence, not a validation. The figure's "axial precession 26,000 years" label on the e·sin ϖ strip is not reproduced: that curve runs at the ~21-kyr climatic precession |
| **Earth cycles · Analemma** | The Sun's figure-8 (declination against the equation of time at a fixed mean solar time) at four editable epochs, defaults 113,000 BC · 44,000 BC · 2000 AD · 28,000 AD: the two-body analemma on the model's elements of date — obliquity (height), eccentricity (size), perihelion longitude of date (tilt and twist) — on one shared scale, sky view facing south, daily dots, the cardinal points and the perihelion marked, e / ε / the Sun's perigee / the perihelion's offset from the nearest cardinal point / the equation-of-time extremes per figure; a "symmetric years" button loads the model's own four years where the perigee sits on a cardinal point (one perihelion cycle from the December-solstice crossing nearest to now); Export prints the four figures on white. Valid across the banked ±10 Myr series span |
| **Moon · Mean Arguments** | The accumulated angles the eclipse chain consumes, shown as ABSOLUTE curves (an argument advances 12–14° a day, so its raw value is a sawtooth of thousands of turns): each argument's secular departure from its own J2000 linear rate, A(t) − (A₀ + Ȧ₀·T), the T² and higher content — the model's framework-native L′, D, M′, F and the pure Meeus Ch. 47 polynomial as two lines per strip against ONE linear reference (Meeus's J2000 constant and rate, so both read 0 at J2000), in arcseconds (degrees when large), a legend above (model in each strip's colour, Meeus magenta), the zero line dashed, the canon's −2000 → 3000 validity shaded, the Meeus line dotted beyond it (its tails run away there — the polynomial, not the model); its own four windows (1000 → 2500 · the canon · ±5 kyr · ±10 kyr — beyond that M′'s secular term would wrap); each label carries the model − Meeus rms and max inside the canon; hover reads model · Meeus · Δ for all four at one year; Export prints the current window. The Month Lengths and precession panels verify the arguments' rates; this panel is their integral, where a curvature split reads as two parabolas parting |
| **Moon · Month Lengths** | The model's five months of date as strips on one time axis, each with its own scale (the months differ by two days while their drifts are fractions of a second): the sidereal and synodic months on by default, the anomalistic, draconic and tropical selectable. THE MODEL SIDE IS THE MEAN-LONGITUDE RATE: each month is 360° over the one-day central-difference rate of the model's own lunar mean argument of date (L′, D, M′, F — the skeleton the Moon evaluator runs on: the tidal month chain plus the planetary, obliquity and secular-completion carriers), the sidereal month with the model's axial precession removed — mirroring Meeus's definition term for term (the Reading states why the chain's orbit-size month is not the model line: it lengthens at the tidal rate alone, while the observed mean longitude also carries the planetary secular term). Each strip against the Meeus Ch. 47 rate of date — tropical 360°/L̇′, sidereal 360°/(L̇′ − ṗ_A) with the IAU 2006 general precession, synodic 360°/Ḋ, anomalistic 360°/Ṁ′, draconic 360°/Ḟ — solid on the canon's −2000 → 3000 range, dotted beyond; the strip label carries the rms inside validity, the Reading the J2000 pairs; hover reads every shown month at one year; the four standard windows; Export prints the current one |
| **Moon · Perigee Precession / Node Regression** | The lunar twin of the Earth precession panels: the period of the perigee's advance (~3,231.5 d, 8.85 yr — the apsidal precession) and of the node's regression (~6,798.4 d, 18.61 yr — the nodal precession) against the equinox of date, in days of 86,400 s (as the planet stats — a "year" is Julian in one place and mean solar in another). THE MODEL LINE is the model's own angle of date: ϖ = L′ − M′ and Ω = L′ − F from the model's lunar arguments (the Moon evaluator's skeleton, one home with the Month Lengths panel), 360° over their ±½-yr rate — the exact mirror of Meeus's d(L′ − M′)/dT and d(L′ − F)/dT; their secular term is the phase-aware solar-eccentricity channel. A clickable second line is the chain's dynamical route (Brouwer–Clemence m² with the same eccentricity modulation, star-referenced, bridged to date through the model's axial precession, 1/T_date = 1/T_star ± 1/T_p) — the deep-time tier the months ride, its split from the mean-argument line kept measurable. The chain's of-date cycle counter (a bookkeeping convention with no orbital physics) stays in the engine, unsurfaced. Reference: the Meeus Ch. 47 mean-argument rates (36,000° over d(L′ − M′)/dT and d(L′ − F)/dT; a J2000-centred polynomial, offered on the canon's −2000 → 3000 range), the registry's J2000 anchors as the observed points |
| **Earth clock · Anomalistic Year** | Perihelion to perihelion, of date, in SI days beside the Tropical and Sidereal Year panels: the model line is the year-lengths factory's construction on the movement's own apsidal line (1/T_anom = 1/T_trop − ϖ̇_eq/(360°·365.25 d), ϖ̇_eq the year-over-year advance of the series' perihelion of date against the equinox — the scene's perihelion passages read it to milliseconds, the scene-sampled gate; the rate family the Precession Periods panel and Earth's Prec. cell show, λ̇-corrected — one home), so the curve swings by minutes with the eccentricity cycle (slow perihelion motion near eccentricity maxima, fast near the minima); NaN before the series has loaded; the witness is "Meeus (1998), derived" — Chapront's sidereal year with the Table 31.B perihelion rate in the J2000 ecliptic frame (the sidereal motion the definition needs), valid ±10 kyr; the IAU anomalistic year (365.259636 d) is the J2000 anchor |
| **Earth-only elsewhere** | The twenty-one Earth formula categories describe Earth's orbit + spin axis (+ ΔT), the four Moon panels its satellite's arguments, months and precession cycles; per-planet observational validation lives in the Perihelion of Planets Verification and the three all-planet panels |

### Reference formulas and code

The reference curves are three classes: the published polynomials (Meeus, Capitaine, Vondrák — valid for a few millennia around J2000), the trigonometric series (Berger 1978, Laskar — ±250 kyr), and the tabulated N-body integrations (La2004 / La2010, fetched from `public/input/la2010-orbital-elements.json` and interpolated). Each category names its default reference and its frame in `VFP_CATEGORIES` (`src/script.js`); the panel is `createVerificationPanel()` / `openVerificationPanel()`, the CSS prefix `.vfp-`. The `chart-export` snapshot gate covers its exports.

---

## Framework Images

### Purpose

The twelve explanatory figures of the website (the hand-made images in `holisticuniverse/public/img`), drawn by the simulator from the model so that a changed model number changes the figure. Each is a white paper page in the export standard: the shared header (title at y = 18, legend rows), the figure, the credit; colour carries meaning only (blue the equinox and the spin axis, green the perihelion and the orbit, magenta the stars, orange the Sun). A number on a figure is a model surface with its unit and its epoch — a period is marked "(J2000)" where the rate of date varies; a date is a computed crossing; nothing is typed.

### Accessing the Panel

1. Open the Tweakpane Tools folder, Analysis group
2. Click "Framework images"
3. Step with `‹` / `›` or pick a figure from the dropdown (two groups); "Export" opens the standard export modal (PNG / SVG / Share / Copy) for the figure shown; a sources line under the figure names the surfaces it reads

### The twelve figures

| Figure | What it shows | Read from |
|---|---|---|
| **Eccentricity vector — Earth-centred / Sun-centred** (`02_CenterAA`, `02_Center03`) | Earth's e-vector z = e·e^{iϖ} over one apsidal revolution from J2000, to scale in e: the J2000 → next-minimum stretch, the next maximum, 10-kyr ticks; the apsidal period of date at J2000, the minimum and the maximum; the J2000 values table | the scene's one-source e, the chain's J2000-ecliptic ϖ, the scene's eccentricity scan, the lunisolar periods of date |
| **The Sun's path seen from Earth** (`02_Earth_Sun_orbit`) | the apparent ellipse to scale with the cardinal instants, mean-orbit perihelion and aphelion (dates, a(1 ∓ e)), the season lengths, the perihelion's angle past the December solstice, the Sun's speed at the apsides | the cardinal finder, the certified Sun's mean elements, the anomalistic year of date, the AU |
| **The cycles at a glance** (`03_bigger_picture`) | eight cells, each a picture, the quantity over 350 kyr (sampled, a "now" dot), its period and its last-Myr range: eccentricity, inclination, ecliptic precession, perihelion precession, axial precession, obliquity (angles to scale), day length (no cycle: the tidal braking), the LR04 record | the one-source series, the earth surface (invariable plane), the hybrid ε, the published periods, LOD_real, LR04 |
| **The precession cone and the pole stars** (`03_great_year_polestars_01`) | the double cone seen sideways, to scale (half-angle ε₀), with the named stars at their true directions and their computed closest approach (year · separation); an inset sky map of the northern path | the realized spin-axis precession (the window mean), `stars.json` (J2000, proper motion neglected — stated) |
| **The seasons against perihelion** (`03_Precession_and_seasons`) | four orbits with perihelion held at the bottom, from the December-solstice passage before the epoch round one cycle: Earth at each season start, the season lengths, the two short seasons beside perihelion in green; the arrows carry each quarter's span, the epoch a dot on the first | the shared perihelion-passage scan, each year's mean elements, each year's cardinal instants |
| **The coin rotation paradox** (`04_coin_paradox_total`) | four snapshots in the seasons frame against the IAU constellation ring: N solar years = N − 1 sidereal years per turn of the equinox, every count naming its year length; T in Julian years beside it | the published length family, the cardinal finder, the axial precession of date |
| **Days and years** (`04_Earth_Orbit_Year`) | the sidereal, stellar and solar day and the solar and sidereal year at the June-2000 solstice, coloured by their reference; one day on the whole figure (the solar day of date), so every count checks by hand | the length family (LOD_real), the AU |
| **Axial meets apsidal** (`04_Earth_precession_CW`) | the seasons frame with the axial (clockwise) and apsidal (anticlockwise) motions meeting in 1/T = 1/T_axial + 1/T_apsidal (J2000), the perihelion's computed passages of the four directions and each quarter's length (the rate of date varies) | the periods of date, the shared perihelion-passage scan |
| **The lunar standstills** (`08_Moon_Lunar_Standstill`) | the Moon's node Ω = L′ − F over 1960–2060 and the band of its monthly declination extremes (the mean orbit, geocentric), the major and minor standstills as computed crossings | the scene's lunar arguments, the hybrid ε, the Moon's mean inclination |
| **The perihelia at the June solstice** (`09_Perihelion_21062000`) | the Sun's and the seven planets' ϖ in one frame (the J2000 ecliptic), the Sun's line of apsides with T through the seasons, a ± for a ϖ that moves more than 0.5° within ±10 yr | the chain at the solstice instant |
| **Antarctic ice cores and the model** (`15_Antarctica_ice_core`) | EPICA Dome C and Vostok temperature, the EPICA CO₂ composite and Vostok CO₂ (data only), and LR04 δ¹⁸O with the model's climate formula on it (r over 400 kyr); the warm periods shaded from the data, the Last Glacial Maximum a computed minimum | `ice-core-data.json` (NOAA), `epica-co2-data.json`, `lr04-data.json`, the shipped climate coefficients |

### Code locations

The renderers live in `src/framework-images.js` (no THREE; each `render(ctx) → { svg, numbers, sources }`); `src/script.js` builds the reader object (`createFrameworkImagesContext`) and the panel shell. The records the panel loads on first open: LR04, `ice-core-data.json` (built by `npm run import:ice-cores` from the three NOAA files in `data/`), the EPICA CO₂ composite and the star catalogue. The chart-export gate renders all twelve, checks the export standard and that the printed numbers are the model's ([doc 111 §2](111-measured-traps-and-gate-origins.md)).

---

## Sunrise, Sunset, Moonrise, and Moonset

### Purpose

Sunrise, sunset, moonrise, moonset and the two upper transits at a place, on the day that holds the scene's instant in the chosen clock (the civil day, the local mean day or the UT day) — the observer tier of the physics package (`packages/physics/src/observer/`, plan 66): the geometric altitude on the model's apparent places of date with the standard rise/set thresholds (Meeus ch. 15: the Sun's upper limb at the refracted horizon, −0°50′; the Moon's 0.7275 π − 34′ on its parallax of date), the transit the meridian passage. The same functions answer the API's `/v1/observer/rise-set` and the MCP tool `essrt_rise_set`; the gate `tools/verify/rise-set.js` holds them to seconds against astropy's topocentric computation at twelve places through 2026.

### Accessing the Panel

1. Open the Tweakpane Tools folder, Analysis tab
2. Click "Sunrise, Sunset, Moonrise, and Moonset"
3. Pick the place one of three ways: type a city name (the list under the field names every place of 15,000 people or more, largest first; Enter or a click chooses), click the map (the present-day Earth map centred on Greenwich: a click's x is the longitude, its y the latitude; the click is named after the nearest city within 100 km and takes its time zone — in the open ocean it is a place of its own), or type a latitude and an east longitude
4. Choose the clock: the **local clock** (the place's zone of date, daylight saving included; a typed UTC offset where no zone is known), **local mean time** or **UT**. The panel is docked at the left and leaves the scene's controls usable: change the date in Simulation Controls and the rows follow

### What it shows

| Element | Meaning |
|---|---|
| **The map** | the manifest's `modern` tier (`public/Earth.jpg`, the satellite map the scene draws at the present day; the image is Pacific-centred and is drawn recentred on Greenwich), with the marker at the chosen place; Greenwich until the first choice |
| **Night length around the date** | one row per day for 16 days either side of the chosen day: that day's sunset, the night as a black bar on a pale noon-to-noon day axis with its length written in it, the next morning's sunrise and date — the civil clock; the chosen day's row highlighted; red marks the earliest sunset, the longest night and the latest sunrise, blue their opposites, each only when it falls strictly inside the window (an extreme at the window's edge is the window's, not the curve's). The 34 exact solves run three per frame, so the rows fill in about half a second; a polar day's rows say so instead of a bar |
| **Place** | the city's name and country, its distance from the clicked point when the click was not on it, the coordinates and the IANA zone — or the coordinates alone with "no city of 15,000 within 100 km" |
| **The scene's clock reads …** | the scene's instant on the chosen clock, e.g. "2000-06-21 02:00:00 — in the local clock of Europe/Amsterdam (UTC+02:00) · 2000-06-20 00:00:00 UT": the date in that reading IS the day the rows describe (midnight to midnight on the chosen clock; its start as a UT Julian Day is in the hover). The instant is rounded to the second before the date and the time are read off it, as every label in the scene is |
| **The clock column** | ONE column, by the selector: the local clock = the place's IANA zone through the browser's own zone database (daylight saving included) from 1884 on (the Meridian Conference), the place's own mean time before that or far from any city, or a typed UTC offset; local mean time = UT + λ/15 (the Sun on the meridian near 12:00, the astronomer's clock); UT. The hook's state carries all three strings for every instant whatever the selector shows |
| **Altitude** | the transit row's altitude (the meridian passage; for the Moon up to 0.02° below its true maximum, its declination moving 5° a day); the rise and set rows show the body's threshold of date |
| **State** | *no rise on this day* / *no set on this day* (the Moon skips one event about once a month; the Sun at a polar circle's edge), *always above* / *always below the horizon* (the polar day and night); on the Moon's one transit-less day a month (its meridian passage straddles local midnight — a full Moon's does) the transit row reads *none on this day* and names the previous and the next passage with their dates, solved on the neighbouring days |
| **Era** | the tier answers inside −8000…12000; outside it the table reads the refusal (the hour angle rides the accumulated length-of-day drift) |

The rows are recomputed only when the local day, the place or the offset changes; a playing scene redraws them once per day crossing.

**Export** (the house's one button): the day's table and the night chart as one picture on white, in the clock shown — the standard export modal (PNG / SVG / Share / Copy), the form `sunrise, sunset, moonrise, and moonset` of the chart-export gate's sixteen.

### Code locations

`createRiseSetPanel` / `updateRiseSetPanel` / `openRiseSetPanel` and the chart's `_riseSetChartEnsure` / `_riseSetChartState` / `_riseSetRenderChart` in `src/script.js` (the `.rsp-` styles in `style.css`); the hook `window.__test__.riseSetPanel` (open, close, set, state, clickMap, markerPercent, chart, tableText, chartText); the browser gate `test/browser/rise-set-panel.test.mjs` compares every shown field and every chart row with the Node tier at the same day and place, the map click's coordinates with the equirectangular rule, the nearest city with its own haversine on the same catalogue, and the zone's offsets of date. The gazetteer: `public/input/cities.json` (GeoNames cities15000, CC BY 4.0; `npm run import:cities`, the dump pinned by sha256; `data/PROVENANCE.md`), fetched when the panel first opens.

## Validation: Angular Momentum Calculation

The Plane Verification rows (Positions (Invariable Plane) › Plane Verification) — the plane's tilt and node from the summed angular momenta against the published Souami & Souchay (2012) values, with each planet's share — are described in [doc 05 § Angular Momentum Validation (Option A vs B)](05-invariable-plane-overview.md#angular-momentum-validation-option-a-vs-b).

---

## Related Documents

| Document | Purpose |
|----------|---------|
| [51 - Planet Orbit Analysis Reference](51-planet-inspector-reference.md) | Planet inspector calculations |
| [05 - The Invariable Plane](05-invariable-plane-overview.md) | Height calculation formulas |
| [20 - Constants Reference](20-constants-reference.md) | Planet masses and orbital elements |
| [92 - Climate Formula](92-climate-formula.md) | L1+L2+L3 architecture for the Earth Climate Analysis |
| [99 - Expanding Solar System Resonance Theory (ESSRT)](99-expanding-solar-system-resonance-theory.md) | Deep-time scaling model for the Earth–Moon Genesis Analysis |

---

**Previous**: [41 - Scene Graph Hierarchy](41-scene-graph-hierarchy.md)
**Next**: [51 - Planet Orbit Analysis Reference](51-planet-inspector-reference.md)
