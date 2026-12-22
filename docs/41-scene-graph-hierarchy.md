---
docVersion: 1.0
modelVersion: v32.0
coefficients: sha256:0f5b5242462ad2eb
status: current
---

# Scene Graph Hierarchy

This document describes the Three.js scene graph hierarchy used in the ESSRT simulation. Understanding this nested structure is essential because **all astronomical motions are implemented through composed rotations** of parent-child relationships.

**Engine-D rendering (the ONLY planet path):** the seven planets' rendered positions, orbit rings, traces, perihelion markers, panels and the invariable-plane machinery (heights, mass gauge, Sun-SSB) are computed from the model's own N-body chain (`@essrt/physics/planets/keplerian-chain` + the governed artifact `data/nbody-secular-frequencies.json`); Earth, the Moon and the Sun stay on the hierarchy (the two-engine interface — the Sun's chain hangs from the perihelion-of-Earth construction and every historical gate is calibrated on it). The geometric hierarchy below still exists and rotates, but serves only as anchor scaffolding for the display markers (the no-chain bodies Pluto, Halley and Eros are not rendered).

**Related Documents:**
- [13 - Perihelion Precession](13-perihelion-precession.md) - How precession affects apparent measurements
- [40 - Architecture](40-architecture.md) - Overall code structure
- [04 - Orbital Elements: the Chain and the Engine-K Hierarchy](04-orbital-elements.md) - which tier each body's elements come from

**Source:** [Technical Guide](https://www.holisticuniverse.com/en/simulation/technical-guide) on holisticuniverse.com

---

## Overview

The simulation models complex astronomical cycles (precession periods from 18 years to a hundred thousand years and beyond) by nesting rotation layers in a parent-child hierarchy. Each layer applies one rotation, and the final world position of any object is the composition of all parent transformations.

**Key Principle:** A child object inherits all parent rotations. When measuring positions from different reference frames (e.g., Earth-equatorial vs. ecliptic), different portions of this hierarchy apply.

---

## Part 1: Fundamental Calculations

At its core, the entire simulation is based upon two surprisingly simple calculations:

| Concept | Value | Meaning |
|---------|-------|---------|
| **One Solar year** | 2π radians | A complete circle = 6.283185307... |
| **One AU** | 100 scene units | The radius of Earth's orbit |

Since the circumference of a circle is `2π × r`, all calculations derive from these two values:

- **Length of a Solar year:** 1 year = 2π radians = <!--v:meanSolarYearDays-->365.2421905<!--/v--> days (the J2000 mean tropical year, derived from the IAU sidereal year and p_A)
- **Length of an AU:** 100 scene units = <!--v:oneAU-->149,597,870.698828<!--/v--> km (currently)

All other calculations are relative to:
- The solar year as **2π**
- The AU as **100**

**Start Date:** The simulation is aligned to the **June Solstice of 21 June 2000, 00:00 UTC**.

---

## Part 2: The world frame — the J2000 ecliptic

The scene's world frame IS the J2000 ecliptic: world Y is
the J2000 ecliptic pole and the J2000 equinox lies in the world XZ plane at
the view azimuth `SCENE_EQUINOX_VIEW_AZIMUTH_DEG` = 90° (atan2(x, z)) — the
equinox along world +X, so the June-solstice Sun of the landing epoch stands
at +90° in the top view: the frame the skydome texture and the default
camera were authored against. Every gated quantity is frame-invariant, so
the `perihelion-at-sun` gate pins the convention against the frame's own
columns (the measurement behind that gate: doc 111 §2).
The frame bridge R = `computeSceneWorldFrameJ2000()` (`@essrt/physics`
earth/frame-of-date — ONE home; browser `_chainR`, Node `_chainR`) maps every
J2000-ecliptic vector to world, and every frame of date — Earth's axis, the
sun plane, the Moon stack, the planets' poles, paths and markers — is placed
from the engine through it (Part 5). No observable rides R: every physical
reading is taken in the placed Earth frame, which is R-invariant by
construction; only the view is R.

The scene carries three display literals and no pose constants: the view
azimuth above, the Wobble marker's radius (`WOBBLE_MARKER_RADIUS_SCENE_UNITS`)
and the inclination-path loop's angular zero (`INCLINATION_PATH_ZERO_DEG`).
The perihelion pair hangs on Earth's pivot; nothing between them turns on a
recorded period.

---

## Part 3: Object Structure

Every object in the scene follows this internal structure:

```
containerObj (orbitContainer)
└── orbitObj          → Rotation layer (rotation.y = angular position)
    ├── orbitLine     → Orbit path visualization (optional)
    ├── pivotObj      → Translation layer (position on ellipse); children attach here
    └── rotationAxis  → Axial tilt + daily rotation
        └── planetObj → The actual sphere mesh
```

Note: `pivotObj` and `rotationAxis` are **siblings** under `orbitObj`, not top-level children of `containerObj`. The hierarchy wiring (`.add()` calls) attaches child objects to `pivotObj`. The visual mesh lives under `rotationAxis`.

### 2.1 Component Purposes

| Component | Purpose | How Updated |
|-----------|---------|-------------|
| **containerObj** | Orbital plane orientation (tilt) | `createPlanet` sets it ONCE from `orbitTilta/b`; the Earth frame, the sun plane and the Moon stack's base are world-placed every frame, the moon container's `rotation.z` re-posed to the free inclination of date (§2.2) |
| **orbitObj** | Angular position in orbit | `moon.orbitObj` and the planets' orbit nodes turn by their integrator tags; every other node rests at `speed: 0, startPos: 0` and is ENGINE-PLACED (§2.2) |
| **pivotObj** | Radial position (distance from focus) | `position.set(x, 0, z)` for elliptical orbits; the Moon's and the planets' pivots are then overridden — the series' place, the chain's |
| **rotationAxis** | Axial tilt and daily spin | `rotation.z` = axial tilt (the Moon's the Cassini state of date), `rotation.y` = day rotation (the Earth's the tier's GMST, §15.4) |
| **planetObj** | Visual mesh (sphere with textures) | No transform updates |

### 2.2 The in-plane angle — what turns and what is placed

The `createPlanet` device's rest form is the snapshot multiplication

```
θ = speed × pos - startPos × (π/180)
```

(`speed` in radians per simulation year, `pos` the simulation time,
`startPos` the phase offset in degrees). The shipped scene turns by it
nowhere that matters:

- **`moon.orbitObj`** — the arguments' F = L′ − Ω of date, counted from the
  anchor by `_dtMoonIntegrator` (the draconitic clock; §15.2) — the ONE
  node of the Moon stack that turns;
- **the planets' orbit nodes** — `_dtPlanetIntegrator` (§15.2), while their
  meshes, rings and perihelion markers are placed from the N-body chain
  (Part 9);
- **everything else** — the Earth's axis, the perihelion pair, the Sun's
  wheel and the five Moon ring layers — has `speed: 0, startPos: 0,
  tilt: 0` and is ENGINE-PLACED every frame by `_applyEngineEarthFrame`
  (Parts 5, 7, 8), identical ops in both twins.

---

## Part 4: Complete Scene Hierarchy

The complete nesting order from the technical guide:

```
startingPoint (scene root)                            ← the world frame: the J2000 ecliptic (Part 2)
└── Earth (pivot; its container turned π/2 for the June-solstice start view)
    ├── earth.rotationAxis                            ← ENGINE-PLACED: [ŝ×ĝ, ŝ, ĝ] of date through R
    ├── EARTH-WOBBLE-CENTER (marker)                  ← display-only, placed from the rendered axis in the sun plane
    ├── Inclination path loop                         ← display-only
    ├── Perihelion Precession 1                       ← ENGINE-PLACED: the sun plane [ĝ, n̂, ĝ×n̂], angle ϖ_Sun(t)
    │   └── Perihelion Precession 2                   ← angle −ϖ_Sun(t), offset arm −e(t)·100
    │       └── Barycenter (pivot)
    │           ├── Sun                               ← sibling, NOT parent; wheel angle from the certified longitude
    │           ├── PERIHELION-OF-EARTH               ← sibling
    │           └── [All planet chains]               ← siblings of Sun; every rendered planet quantity is the chain's
    │
    └── Moon Hierarchy (see Part 8)                   ← base ENGINE-PLACED on the Laplace plane of date; layers from the lunar arguments
```

---

## Part 5: Earth Precession Layers

> **One Earth frame.** The layers below are the model's
> animation of Earth's cycles; they are no longer where the physics frame
> comes from. Every frame, after the layers have animated, the engine's
> one-source sample at the true-TT instant is turned into the Earth frame of
> date (`@essrt/physics/earth/frame-of-date`: the ecliptic pole n̂ of date,
> the equinox ĝ ∝ ŝ×n̂, the spin axis ŝ) and PLACED — the perihelion wheel's
> container takes [X = ĝ, Y = n̂, Z = ĝ×n̂] (the sun plane), the apsidal wheel
> pair turns ±ϖ_Sun(t) (the offset arm −e(t)·û toward the Sun's aphelion), the
> Sun sits on the wheel at the angle that realizes the certified longitude on
> the offset circle, `earth.rotationAxis` takes [X = ŝ×ĝ, Y = ŝ, Z = ĝ]
> (RA 0 IS the equinox of date), and the Moon stack's root container takes
> [X = n̂×ĝ, Y = n̂, Z = ĝ] turned about ĝ by the Laplace plane's tilt of
> date θ(t) (§5.6, ONE home `moon/plane-of-date`) — the ring's plane on the
> LAPLACE plane of date, its node zero on the true equinox (the scene
> convention's longitude zero is a quarter turn from ĝ); below it the moon
> container's tilt is re-posed to the free inclination of date and the
> Moon's axis to the Cassini state of date (Part 8). On that plane the
> ring sits 0.09–0.22° off the rendered Moon's orbit plane at every epoch
> (the measurement: doc 111 §1.44).
> `_applyEngineEarthFrame` in both twins,
> identical ops; the bridge everything is placed through is R, the J2000
> ecliptic frame (Part 2). The engine sampler's time coordinate is Julian
> years from J2000 TT — not the scene's SI-year counter, which sits 10.3 d
> off at J2000 and drifts 0.0078 d/yr (1.417″ of frame rotation if fed to the
> absolute equinox longitude).
>
> **The engine year — one argument.** Every read of the one-source
> sample — the frame above, `o.obliquityEarth`, the Predictions ε/e rows, the
> Earth ϖ-of-date rows, the solstice ε of the cardinal panel, the offset arm's
> e(t), the Moon's ecliptic→equatorial ε, the shadow-direction and sun-light ε
> — takes ONE argument, `_engineYearTT(jdUT)` in the browser and
> `_osmYearForJD(jdUT)` in the Node twin (identical ops): the scene's true TT
> (UT + the bridge + the ΔT curve in deep-time mode) in Julian years from J2000.
> Two surfaces reading the same instant through different year coordinates
> part at deep time (ΔT on the model's LOD history is 3,505 yr at −5.34 Myr;
> the measured 0.16° obliquity split that fixed this rule: doc 111 §1.11); on
> the one argument browser ≡ Node for the planets to ≤0.004″ at every probed
> epoch out to −5.34 Myr. The Moon-argument obliquity CARRIER (C·∫(ε−ε₀)
> inside the lunar chain) samples ε at `2000 + t·100` with t in Julian
> centuries of TT from J2000 — the engine-year axis. The SI-year coordinate
> (`jdToSIyear(jdTT)`) enters the lunar arguments only where cycles are
> COUNTED — the chain integrals, the rate-completion table and the anchors'
> timeline conversion — a coordinate proportional to TT, the right axis for
> counting.

### 5.1 Earth Layer (Core)

The Earth object: its container is turned π/2 for the June-solstice start
view, its orbit node rests and its rotation axis is ENGINE-PLACED every frame:

| Property | Value | Meaning |
|----------|-------|---------|
| orbitRadius | 0 | Earth sits at the scene origin; every instrument measures from `earth.planetObj` (measuring from a displaced wobble centre would run the perihelion 8% fast — the offset chain carries the full e(t)·û(ϖ) itself). The visible wobble-centre marker is a display-only *child* of Earth at the literal radius `WOBBLE_MARKER_RADIUS_SCENE_UNITS`, placed each frame from the rendered axis projected into the sun plane (the solstice direction); nothing reads it |
| speed | 0 | nothing turns this node — the pivot frame is the fixed world frame; the axis of date is engine-placed |
| rotationSpeed | 0 — the daily spin is **the tier's GMST at the scene's UT JD**, set every frame (`createModel().eclipse.gmstDegAtJD`; GMST = 270° + `rotation.y` under the Greenwich-at-−X chart; doc 111 §1.34) | Daily spin |
| tilt | 0 (rest pose) | `earth.rotationAxis` takes [X = ŝ×ĝ, Y = ŝ, Z = ĝ] of date through R every frame; before the series artifact arrives the J2000 frame from the embedded anchors is placed, so the rest pose never renders |

### 5.2 Perihelion Precession 1 & 2

The model's precession periods are the dynamical values of
[Constants Reference](20-constants-reference.md) Part 2 (T_p, the obliquity
beat, the apsidal and nodal modes); no scene layer turns on a precession
period — the two layers below are ENGINE-PLACED: Perihelion 1's container takes the sun
plane [X = ĝ, Y = n̂, Z = ĝ×n̂] of date through R, the pair turns ±ϖ_Sun(t):

| Property | Perihelion 1 | Perihelion 2 |
|----------|--------------|--------------|
| speed / startPos | 0 / 0 (rest) — the angle is set every frame | 0 / 0 (rest) — the angle is set every frame |
| orbitTilta | 0 (the container is world-placed) | 0 |
| orbitCentera | 0 | −e(t) × 100 — **animated every frame** |

**Purpose:** the paired inverse rotations realize the perihelion direction
of date on the offset circle: the apsidal wheel's arm −e(t)·û points at the
Sun's aphelion and the Sun rides the inner wheel at the angle that realizes
the certified longitude.

**Earth's eccentricity in the scene.** Earth's
eccentricity is the N-body secular series on every path. The scene
realizes it as ONE arm: Perihelion Precession 2's centre carries
−e(t)·100 every frame (`moveModel` in both twins), pointing at the
perihelion phase +180° — an ellipse centre, measured θ_p1 ≡ the Sun's
perihelion phase at every epoch. There is no second arm: the Barycenter
sits at the Sun's orbit centre itself (the wobble-centre marker is display
only, not a scene arm). The full
vector matters beyond the Sun: the
planet chains replicate the Sun *geometrically* (centre + circle, no
equation of centre), so a constant mean offset left them 0.0012 AU short
(Venus −80″ vs JPL, measured). The Sun's wheel angle is then placed from
the certified longitude on that same realized offset circle every frame
(§7.3): no equation of centre is evaluated for the Sun.

### 5.6 Summary Table

| Layer | Placement |
|-------|-----------|
| Earth (axis) | ENGINE-PLACED every frame: [ŝ×ĝ, ŝ, ĝ] of date through R |
| Perihelion 1 (the sun plane) | ENGINE-PLACED: [ĝ, n̂, ĝ×n̂] of date, angle ϖ_Sun(t) |
| Perihelion 2 (the offset arm) | angle −ϖ_Sun(t), arm −e(t)·100 |
| Sun | the wheel angle that realizes the certified longitude on the offset circle |
| Moon stack base | ENGINE-PLACED: the LAPLACE plane of date — [n̂×ĝ, n̂, ĝ] of date turned about ĝ by the tilt the rendered Moon's latitude rides (plan 31 A2, ONE home `moon/plane-of-date`: 8″ today, 11.8° at the edge); the Moon container's tilt the free inclination of date; the layers from the lunar arguments (Part 8) |

---

## Part 6: World-axis readers

The world frame is the J2000 ecliptic itself (Part 2), so world Y IS the
J2000 ecliptic pole and a reader that rotates about world Y rotates about
that pole exactly. A reader that needs the ecliptic pole OF DATE (the
NASA-convention umbra diagnostic's annual aberration) builds it in the
rotation-axis frame of date — the ~47″/cy tilt of the ecliptic is what the
world-Y form would miss (doc 111 §1).

---

## Part 7: Sun and Perihelion Point

### 7.1 Barycenter Sun

| Property | Value | Meaning |
|----------|-------|---------|
| orbitRadius | 0 | The Sun's orbit centre itself — the one eccentricity law has a single arm, carried by Perihelion Precession 2 (see §5.2) |

### 7.2 Sun Position

| Property | Value | Meaning |
|----------|-------|---------|
| orbitRadius | 100 (1 AU) | Always 1 AU from perihelion point |
| speed | 2π | Exactly one solar year |
| startPos | 0 | The rest pose — the engine places the Sun at the certified longitude every frame |
| rotation tilt | -7.155° | Solar axis inclination |

**The Sun on the wheel.** The Sun's wheel angle is SET, every
frame, to the value that realizes the certified completed longitude
`sunLonCompletedDegAtJD` (true TT: the finder-axis API plus the bridge) on the
offset circle — two Newton steps in plain geometry
(`solveWheelAngleForLongitude`), no scene read: the K wheel animates, the
engine places. Both runtimes carry the identical placement
(`_applyEngineEarthFrame`). Every body of date — Sun, axis, sun plane, Moon,
planets — rides one clock, true TT; both twins take the one engine year, the
browser golden carries 105 planet rows and the cross-engine gate compares
them, parity ≤2e-6″. The equinox IS the sun plane's node on the equator, by
construction, because both are placed from the engine. The eclipse umbra never reads the wheel: the
package besselian in `@essrt/physics` is the **single umbra implementation**
end to end — the scene consumes its output.

**The chain frame bridge** (ecliptic-J2000 → scene world, the one rotation
every chain planet, orbit ring, perihelion marker and Standard-Model ghost is
placed through, and the frame the engine Earth frame is placed in; browser
`_chainR`, Node `_chainR`, identical ops) is R = `computeSceneWorldFrameJ2000()`,
the J2000 ecliptic (Part 2) — a constant, nothing derived from a first
frame's Sun, nothing to re-derive when the series artifact lands. What the
landing block DOES do is request one paused frame (and drop the umbra tier's
one-JD memo with the tier model it served): the rebuilt package model's
chain-cycle tables and the Moon factory's normalisations are lazy builds
(~1.2 s), and nothing renders while paused, so without that frame they landed
on the first Play frame — the measured "wait before the scene starts". Against
Horizons the rendered Sun reads ΔDec −0.28″ (March) / +0.19″ (September) at
the 2000 equinoxes, browser ≡ Node to 0.000″. The Node fast Sun path
(`computeSunPositionFast`, the Step 6a instrument) rides the same frame; the
6a2 window CSV is based on it.

---

### 7.3 The equation-of-centre split

The engine places the Sun's wheel angle from the certified longitude every frame (`_applyEngineEarthFrame`, Part 7.2), so no equation-of-centre is evaluated for the Sun; the geometric offset arm (the −e(t)·100 position of the Perihelion Precession 2 centre) is the one place the eccentricity enters the scene's geometry.

## Part 8: Moon Hierarchy

The Moon's stack is nested within Earth's frame and turns on no period:
`_applyEngineEarthFrame` places every layer each frame from the lunar
arguments of date — every ring layer `speed: 0, startPos: 0, tilt: 0`,
the clock the override's true TT (`_moonArgsAt(_sceneJdTT(jdUT))`), the
mirror `tools/lib/scene-graph.js`:

```
earth.pivotObj
└── moonApsidalPrecession.containerObj          ← the stack's BASE, world-placed: the LAPLACE PLANE of date — [n̂×ĝ, n̂, ĝ] turned about ĝ by θ(t) (ONE home moon/plane-of-date; 8″ today, 11.8° at the edge)
    │   .orbitObj                               ← the perigee of date: θ = ϖ − 90°, ϖ = L′ − M′ (the ring's eccentric offset a·e toward the apogee)
    └── moonApsidalNodalPrecession1.containerObj    ← inert pair, rests at 0
        └── moonApsidalNodalPrecession2.containerObj    ← inert pair, rests at 0
            └── moonLunarLevelingCyclePrecession.containerObj    ← the apsidal canceller, −θ: the nodal layer's zero is the base's
                └── moonNodalPrecession.containerObj    ← the ascending node of date: θ = Ω − 180°, Ω = L′ − F — rotates the tilted plane below
                    └── moon.containerObj    ← rotation.z = −i_L(t), the FREE INCLINATION of date (`_moonFreeInclinationDegAtJD`: 5.16° today, 16° at the edge)
                        └── moon.orbitObj    ← the ONE turning node: the arguments' F = L′ − Ω counted from the anchor (`_dtMoonIntegrator`, §15.2)
                            ├── moon.pivotObj          ← POSITIONED by the override on the series' λ, β, r of date (doc 66 §1.4)
                            └── moon.rotationAxis      ← the same position; rotation.z the AXIAL tilt of date — the Cassini state (`_moonAxialTiltDegAtJD`, ONE home moon/cassini-state)
```

The inclination to the ecliptic of date is the composition of the two
tilts, `composeEclipticInclinationDeg(i_L, θ, Ω)`: |i_L − θ| … i_L + θ over
the node cycle (5.1551–5.1595° today; 4.5–28.1° at the cited history's
end). The apsidal and nodal periods of date are published quantities
(Planet Info, the registry), not angles any layer turns through.

**The rendered Moon is the shared series on the framework-native arguments,
and the two runtimes must agree.** The browser and the Node
engine build the same `@essrt/physics` Moon-argument factory with the same
injected chains and the same one-source ε, at the same true-TT instant. The
factory's lazy normalisations (the obliquity carrier's (ε₀, C) and the
self-measured rate anchors) are reset by the artifact-landing block when the
secular-series artifact lands, and the cross-engine gate carries Moon-series
rows (browser fixture lon/lat/dist vs the engine at the same JD, 0.002″
in-era / 0.02″ deep). Rule: anything a lazy normalisation derives from a
flag-dependent evaluator before the flag settles must be re-derived when it
does (the measured race: doc 111 §1.25).

**Tilt/spin composition rule.** `createPlanet` applies orbit tilts STATICALLY
on `containerObj`; the animated Y-spin runs inside it. A layer's own spin can
therefore never rotate its own tilt — an orbit PLANE follows only its PARENT
rotations. Any layer that must visibly rotate a tilted plane needs the tilt
placed on a CHILD container (this is why the Moon's inclination lives on
the moon container below the nodal spin — re-posed there to the free
inclination of date every frame; with the tilt on the nodal layer itself,
the plane silently followed the parent sum — prograde — masked by the
RA/Dec override).

### 8.1 What each layer carries — of date

| Layer | Placed every frame | From |
|-------|--------------------|------|
| **Apsidal Precession** (the base's orbitObj) | θ = ϖ − 90°, ϖ = L′ − M′ | the lunar arguments at the scene's TT |
| **Apsidal-Nodal 1, 2** | 0 | inert |
| **Lunar Leveling Cycle** | −θ (the apsidal canceller) | so the nodal layer's zero is the base's |
| **Nodal Precession** | Ω − 180°, Ω = L′ − F | the lunar arguments |
| **moon.containerObj** | rotation.z = −i_L(t) | the chain's free inclination of date (`meanLunarFreeInclinationDegAtAge`; sin i_L ∝ a^{−1/2}) |
| **moon.orbitObj** | F = L′ − Ω counted from the anchor | `_dtMoonIntegrator` — the one turning node |
| **moon.rotationAxis** | the Cassini state's obliquity to the orbit normal: −6.70° today (state 2; the J2000 composition is the anchor, ratio 0.996), −7.14° at −400 Myr, under a degree in the first ~100 Myr (state 1), tens of degrees around 4.1 Ga | `moon/cassini-state` on the regime of date — the browser epoch gate reads the drawn axis against the Node model's `moon.axialTiltAtYear` |

---

## Part 9: Outer Planet Hierarchy

All seven planets, Mercury to Neptune, are **siblings** of the Sun under `barycenterEarthAndSun`, not children of the Sun.

```
barycenterEarthAndSun.pivotObj
├── sun.containerObj                                           ← sibling
├── earthPerihelionFromEarth.containerObj                      ← sibling
├── [Planet]PerihelionFromEarth.containerObj                   ← sibling (one per planet): the "Perihelion at Earth" marker + trace
├── [planet].containerObj → orbitObj → [pivotObj, rotationAxis → planetObj]   ← sibling (one per planet)
├── [Next Planet]PerihelionFromEarth.containerObj              ← sibling
├── [next planet].containerObj
│     └── ...
```

### 9.1 Planet Perihelion Precession Pattern

Each planet hangs on the barycenter beside its Perihelion-at-Earth marker
layer; no apsidal wheel turns between them. The planet meshes, the orbit
rings and the perihelion markers are placed every frame from the N-body
chain; the focused planet's orbit-plane grid is a scene child placed at the
rendered Sun with its normal along the chain's orbit normal of date (the
`perihelion-at-sun` gate pins both). The Node twin `tools/lib/scene-graph.js`
places the planets from the same chain and carries no planet wheel. Each planet's perihelion period is the chain's inertial apsidal period
1,296,000/g — the values are in [Constants Reference](20-constants-reference.md).

---

## Part 11: RA/Declination Calculation

The browser calculates celestial positions deterministically:

1. **Query** three.js world positions for Earth, Sun, and target body
2. **Transform** planet vector to Earth's rotational frame via `worldToLocal()`
3. **Convert** Cartesian to spherical coordinates
4. **Map** θ (theta) → Right Ascension, φ (phi) → Declination
5. **Format** as sexagesimal strings (12h34m56s / ±12°34′56″)

Updates occur after every precession frame, reflecting live tilt changes.

---

## Part 12: Mathematical Constants

For current values, see [Constants Reference](20-constants-reference.md).

| Constant | Value | Description |
|----------|-------|-------------|
| 1 Solar year | 2π radians | `meanSolarYearDays` days |
| 1 AU | 100 scene units | <!--v:oneAU-->149,597,870.698828<!--/v--> km |
| World frame | `SCENE_EQUINOX_VIEW_AZIMUTH_DEG` (`@essrt/physics` earth/frame-of-date) | The J2000 ecliptic as the world frame: world Y its pole, the J2000 equinox along world +X (azimuth 90°) — a scene literal (Part 2) |
| Obliquity of date | the hybrid integration (`@essrt/physics` earth/deep-orbital-history) | its J2000 anchor the astro-reference input; the axis is engine-placed |
| Eccentricity of date | the N-body series | the offset arm carries e(t)·û(ϖ) every frame; the rest pose before the first frame is e(J2000) |
| Wobble marker radius | `WOBBLE_MARKER_RADIUS_SCENE_UNITS` | display only — nothing reads it |

---

## Part 14: Summary Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                           SCENE HIERARCHY                                     │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  startingPoint (scene root — the world frame IS the J2000 ecliptic)          │
│    └── Earth (pivot; axis ENGINE-PLACED every frame)                          │
│          │                                                                    │
│          ├── Moon Hierarchy (base ENGINE-PLACED; layers from the arguments)   │
│          │                                                                    │
│          └── Perihelion 1 (ENGINE-PLACED: the sun plane, angle ϖ_Sun(t))     │
│                │                                                              │
│                └── Perihelion 2 (angle −ϖ_Sun(t), offset arm −e(t)·100)      │
│                      │                                                        │
│                      └── Barycenter                                           │
│                            ├── Sun (sibling; the certified longitude)         │
│                            └── All Planet Chains (the N-body chain)           │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Part 15: Deep-Time Mode (DEEP_TIME_MODE_ENABLED)

The scene graph described above operates in two rendering modes, selected by the `DEEP_TIME_MODE_ENABLED` flag in `src/script.js`.

### 15.1 Snapshot mode (`DEEP_TIME_MODE_ENABLED = false`)

Modern-era / J2000-anchored simulation. Each frame's rotation is the standard snapshot multiplication described in §2.2:

```
θ = obj.speed × pos − obj.startPos × (π/180)
```

This is correct when the rate `obj.speed` has been constant since simulation start — i.e., across the modern era (~±10 millennia around J2000). The per-planet periods are held at their J2000-anchored values.

### 15.2 Integrator mode (`DEEP_TIME_MODE_ENABLED = true` — the shipped default)

Deep-time / Phanerozoic / Hadean simulation. The same scene graph is rendered, but each frame's rotation is computed via **per-node integrator tags** that account for the epoch-dependent evolution of the precession period T_p(t), LOD(t), and planet orbital periods per the [Expanding Solar System Resonance Theory (Doc 99)](99-expanding-solar-system-resonance-theory.md) — and the Earth frame itself is engine-placed every frame (Part 5). The tag families:

| Tag | Time base | Used for | Integrator |
|---|---|---|---|
| `_dtMoonIntegrator`, `_dtMoonAnchor`, `_dtMoonSign` | TT (`_currentYearSI_TT`) | `moon.orbitObj` — the arguments' F = L′ − Ω counted from the anchor (one tagged node; Part 8) | `obj._dtMoonIntegrator(anchor, year)` |
| `_dtPlanetIntegrator`, `_dtPlanetAnchor`, `_dtPlanetSign` | TT (`_currentYearSI_TT`) | Planet orbital nodes (Mercury–Neptune, 7 nodes) | `obj._dtPlanetIntegrator(anchor, year)` |

The Earth frame, the perihelion pair, the Sun's wheel, the Moon stack's
base and its five ring layers, the moon container's tilt and the Moon's
axis carry no tag: they are engine-placed every frame from the engine year
(Parts 5, 8).

**The one deep clock (plan 27, doc 111 §1.36).** The scene's time coordinate `pos` is a tropical-year count of date from the scene epoch; its TT instant is the package calendar's position table (`phase/deep-calendar`, SI days per tropical year of date, one home with the Node twin and the model's own bridge); the UT Julian Day the scene navigates and labels by — the solar-day count the UT clock keeps — is that instant minus the engine's full ΔT, and a UT→position read solves that bridge implicitly (`jdUTToYear`). Each of the three reads its own axis (doc 111 §1.37): the position table's integrand is the tropical year of date at the age of the INSTANT (never at the count: dJD/dcount = D(age(JD)), an implicit trapezoid per cell with a closed-form inverse), the raw ΔT integral counts solar days per JULIAN year of its age axis, and its age is Julian years of TT ahead of the scene epoch (the civil year there is Gregorian) — so the UT day is the chain's day and a count year is a tropical year of date from +1 Gyr to the genesis (gate `deep-clock-axes.js`). So a label's age IS the age the physics draws: the epoch anchors, the Moon's ring and the Predictions rows read one age with the rendered Moon, Sun and frame. **The label — ONE clock, the calendar everywhere, the year of date beside it (plan 29, doc 111 §1.40).** Every label is written on the UT clock, the solar-day count the Earth's own rotation keeps and the records' axis, and the Date is the civil calendar date of the UT Julian Day at every position (`daysToDate`: Julian before 1582-10-15, Gregorian from it) — one format, one clock, no seam a visitor sees. A calendar year is 365.25 of today's days while a year of date holds 403 solar days at 400 Ma and 1,430 at the genesis, so far back the Date field counts days, not orbits: −6.76 billion at the 4.43-Ga edge, where the Earth has made 4.43 billion orbits. The **Year of date** field beside it counts those orbits — the tropical years of date from the calendar year 2000 (year 2000 · day 1 is 2000-01-01; `_orbitYearZeroPos`), the position's own unit — and the solar day of date within the current one, with the days that year holds: `−399998000 · day 217/403` (`yearOfDateLabel`; the day grid decides the year, the day holding the year's first instant being day 1). Typing a year, with `d217` or `day 217` for the day, lands on it at the Time shown (`posFromYearOfDate`); the two fields agree in the era (the count parts from the calendar by a day per ~3,300 yr today, 7.8 days per millennium under the Julian calendar) and the orbit count is the age in uniform time to 0.06 % at the genesis. The Time is the fraction of the solar day of date in 24 "hours" at every epoch, so 12:00 is Greenwich mean noon and the globe turns 15° per hour; a whole-year step moves the civil date by N years at the same time of day — a whole number of solar days, the globe's lit face staying put. The Date, the Time and the Year of date are read off ONE instant rounded to the second, or to twice the double's ulp where that is coarser (`_labelJdOfPos`; a 24:00:00 carries into the next date, a typed midnight at depth stays a grid point). The ENGINE-facing scene year (`o.currentYear`, `sceneYearOfDate`: the civil year of the TT instant beyond ±3,000 yr) is untouched — it is the age every physics read and the epoch sync take; beyond that seam the per-year solves (the cardinal rows, the perihelion-date rows, the Orbit Analysis paper) run in the ORBIT year (`_sceneLabelYear`, `_labelYearMidJD`, `_labelYearDayJD`), where a calendar year of 365.25 UT days may hold a cardinal point twice or not at all. A read-only "Engine age (TT)" row under About gives the instant in Julian years of uniform time, the axis radiometric ages are on: one instant, three counts (4,429 Myr of TT, 4.432 billion orbits, 2.471 trillion solar days at the genesis edge — the registry's `genesisEdge*` keys). The two earlier label forms and their measurements: doc 111 §1.40. The navigable domain is the engine's (the civil TT year 2000 ∓ the navigable years); the position table carries its own margin beyond it, and every entry (the Julian Day, Date/Time and Year of date fields, a jump, a whole-year step, Play) lands on the edge, never past it. The render loop derives `o.julianDay` from the position (`jdFromPos`), never from the strings.

### 15.3 Both modes use the same scene graph

The scene-graph hierarchy from Parts 3, 7, and 8 is identical in both modes. The only difference is **how each node's rotation is computed each frame**:

- **Snapshot mode** reads `obj.speed` and `obj.startPos` directly (the J2000-anchored values mutated by `setEpoch()` if needed; the engine-placed nodes rest at 0/0 in both modes)
- **Integrator mode** reads the `_dt*` tags and computes the integrated cycle count via the appropriate epoch-dependent helper (`meanLodSecondsAtAge`, `lunisolarPrecessionPeriodYearsAtAge`, `meanPlanetOrbitalPeriodAtAge`, etc. — see [Doc 20 § "ESSRT epoch dependence"](20-constants-reference.md#essrt-epoch-dependence--most-tabulated-values-are-j2000-anchored) for the full helper map)

Integrator mode preserves bit-equivalence to snapshot mode at the J2000 anchor (`anchor === STARTMODEL_YEAR_SI` → integrator returns 0 cycles → composition reduces to the snapshot path). At deep time, integrator mode produces physically-correct positions while snapshot mode would silently apply the J2000 rate retroactively to the full simulated interval.

### 15.4 Earth's daily spin and the ΔT / LOD layering — three consumers

The dLOD/dt layers (L1 tidal baseline · L2 + GIA α(t) · L3 + 4-flag ΔT stack · L4 + Core-mantle swing) are consumed at three distinct places in `src/script.js`, each deliberately using a different depth:

| Consumer | Layers applied | Where / why |
|---|---|---|
| **Ephemeris & eclipse chain** | **Full Layer 4** | `meanDeltaTSecondsAtAge()` integrates the Layer-2 LOD (tidal + GIA) with the ecliptic missing-motion kinematic term (on the nodal period T_s₃, doc 11; the code identifier keeps its historical `h5` name), then adds the 4-flag stack + the Core-mantle swing post-integration (each component zero-anchored at J2000). Read through the ONE bridge (plan 27, doc 111 §1.36): the package calendar's implicit solve — the raw integral at the TT age the UT count has reached, the era corrections at the civil calendar year (`meanDeltaTSecondsAtAges(tMaRaw, tMaCorrections)`), a Newton step with slope 86,400/LOD — which `_sceneJdTT`, the Moon series, the model's finders, the besselian tier and the Node twin all call; the position table (SI days per tropical year of date, `phase/deep-calendar`, built and read under the shipped α) gives the TT instant of a position and the UT Julian Day is that instant minus the full ΔT. All validated rotation claims (26-event solar audit, 267-event lunar test, ΔT charts) run through this path. |
| **Deep-time epoch anchors** | **Layer 2 only** | `recomputeEpochAnchors()` sets `meanlengthofday` from `meanLodSecondsAtAge()` (tidal + GIA). The stack + swing are a zero-mean ±ms *modulation* around the epoch mean, so folding them into the mean-LOD anchor would inject a phase-dependent offset into every derived day count. `meanLodSecondsWithCorrectionsAtAge()` exists for consistency with the corrected ΔT curve and is consumed only by the ESSRT modal display. |
| **Visible scene-graph spin** | **The tier's GMST at the scene's UT JD** | The Earth's `rotation.y` is `createModel().eclipse.gmstDegAtJD(jdUT) − 270°` every frame — the ONE Earth rotation angle the certified umbra, the observer tier and the audits read (doc 111 §1.34). Since §1.51 it is Newcomb's definition on the model's own mean Sun — T₀ + 360°·d + [L(t) − L₀], L the Sun's tropical mean longitude of date at the engine year of the UT instant — so the mean Sun stands on the Greenwich meridian at UT noon at every age and the spin's rate per solar day is the published sidereal day of date; the IAU 1982 polynomial's T² (meaningless at −2 Gyr) is the gate's referee now, not the scene's. |

In short: **the full corrected curve (Layer 4) governs all validated rotation physics, Layer 2 governs epoch means, and the rendered globe turns by the tier's GMST of date.** Deep-time LOD and precession-period evolution remains visible in the calculator displays and the ESSRT modal, which read `meanLodSecondsAtAge()` / `_axialPrecessionPeriodYearsAtAge()` directly.

### 15.5 References

- [Doc 99 — Expanding Solar System Resonance Theory (ESSRT)](99-expanding-solar-system-resonance-theory.md) — canonical chain from `t_Ma` through LOD, T_p, AU, M_Sun, Kepler year, Moon distance, planet orbital + synodic periods
- [Doc 20 § "ESSRT epoch dependence"](20-constants-reference.md#essrt-epoch-dependence--most-tabulated-values-are-j2000-anchored) — J2000-constant → `mean*AtAge(t_Ma)` helper map

### 15.6 The Earth's surface by age (plan 27 step E)

The Earth's day map is chosen by the TT age of the scene epoch from ONE table,
`public/textures/earth/manifest.json` (written by
`tools/pipeline/build-earth-tiers.js`, gated by `tools/verify/surface-tiers.js`):
the satellite map from the end of the LGM on, Scotese's cited paleogeography
(PaleoAtlas v3, CC BY 4.0) at the atlas's own 5-Myr steps from 21 ka to 750 Ma
— prepared with the present-day coastlines and political boundaries the atlas
draws in ink over every reconstruction removed
(`tools/pipeline/lib/remove-drawn-lines.js`; the change is stated in the
manifest and PROVENANCE) —,
and generated illustration beyond — the Proterozoic, the Archean cratons, the
early ocean world, and at the genesis the Hadean magma ocean, the steam
atmosphere over the solidifying crust and the rain-out into the first oceans
(the water was in the planet all along and condensed; the three spans are a
reading of Hamano 2013, Zahnle 2007, Sleep 2001 and the 4,400-Ma Jack Hills
zircons, said so in their labels) — with the three
Snowball episodes cut in (Makganyene, Sturtian, Marinoan). Each tier
cross-fades to the next younger tier's map over `fadeMyr` at its younger edge
(`updateEra` in `makeRealisticEarth`; the night maps keep their JD boundary).
Each tier also carries `clouds` and `atmosphere` factors (both 0 over the
magma ocean, 1 elsewhere) that scale the cloud shell and the blue atmosphere
shell, and the shader's modern weight (1 on
the present-day tier, 0 on any other, both following the cross-fade) fades the
modern relief normal map and the modern ocean-glint mask out: they belong to
today's continents only. Maps load on demand; a tier's map is shown once
decoded — the decode wakes the idle render loop — and only the active tier's
and its two neighbours' stay resident. The About folder's "Earth map" row
names the active tier, its hover the tier's age span and what it IS — a
published reconstruction or a generated map; the model does
not model continents. The browser golden pins the tier and the mix at ages on
both sides of every boundary class.

**The ice ages, the sky and the future (steps G and H).** For the last
2.5 Myr the Earth's ice cover is a MODEL result: the ice fraction of date is
the climate formula's orbital L1 layer on the LR04 regimes (the climate
chart's own stitched curve, `cfmEvalStitched` — one home with the chart),
read as 0 at today's value and 1 at its 21-ka value (the Last Glacial
Maximum), and the day map blends today's satellite map and Scotese's 21-ka
reconstruction by that fraction (`iceFractionAtAgeMa`, `updateEra`); ahead
of today the same formula is carried forward as a labelled FORECAST to
+150 kyr (beyond that the fitted line sum is unconstrained — measured 2.7× the
LGM swing at +500 kyr), the hover naming Berger & Loutre 2002 and the
Ganopolski 2016 CO₂ caveat. Each tier may carry a `skyTint`: the atmosphere
shell's colour follows it across the cross-fades (today's blue; the Archean's
and the ocean world's orange organic haze before the Great Oxidation Event,
Zahnle 2006 / Arney 2016, over an iron-green sea; the steam tiers' grey). The
future to the domain's edge: two DERIVED tiers from today's map — the end of
the land biosphere (+600 to +900 Myr: the vegetation desaturated to an ochre
desert; Caldeira & Kasting 1992, Franck 2006) and the moist greenhouse (+900
Myr to the edge: the seas darkened under a vapour deck; Leconte 2013, Wolf &
Toon 2015) — the mirror of the genesis sequence, their spans a reading of
those papers and said so; the present-day tier is the one the manifest marks
`present: true` (the gate requires exactly one per body), never index 0.
The continents ahead MOVE: a snapshot every 5 Myr to
+250 Myr — the atlas's own step and convention, each tier ± 2.5 Myr around
its age with a 2.5-Myr cross-fade, the present tier fading into the +5-Myr
snapshot over its first 2.5 Myr (Australia moves 285 km per step, so a fade
reads as drift; a 50-Myr step cannot be cross-faded — every continent showed
twice at +10 Myr) —
today's continents as hand-drawn plate polygons rotated by their measured
present-day Euler poles and rates (NNR-MORVEL56, DeMets et al. 2010), robust
for ~100 Myr (Australia reaches New Guinea, Africa closes the Mediterranean,
the Atlantic widens to 5,500 km at the equator) and held beyond, then
Scotese's Pangaea Proxima scenario (the Atlantic closes from +100 Myr at
3 cm/yr until the Americas meet Africa and Europe at +250; one reading of
several — Davies et al. 2018 name Amasia, Novopangaea and Aurica); the
pipeline prints the velocities at known places (Sydney 5.7 cm/yr NNE, New
York 1.7 W, Paris 2.2 NE), the equatorial Atlantic's width per step (2,886 km
today, 0 at +250) and the land fraction. The biosphere's end and the
greenhouse are drawn on the +250-Myr continents. `public/Earth.jpg` is
Pacific-centred (its left edge Greenwich, longitude 0–360° east) — the first
render read it as (lon + 180)/360 and painted the continents 180° off.
**The night side** is one picture of today's city lights on black, switched
on at the first lit cities (`JD_NIGHT_BOUNDARY`, a 300-year fade) — a record
of TODAY's geography: in the shader the lights ride the present-day map's
weight (`u_modernMix`, the weight of the modern relief and the ocean glint),
so they dim under the forecast ice and are out 2.5 Myr ahead, where the map
is no longer today's. The night texture carries no land.

**The Origin tour (step D).** The "Origin Tour" button on the Tools folder's
Analysis page (beside the genesis analysis; the owner's placement)
runs its stations from the Moon's origin through today to the edge of
the domain (first the Moon's origin as an illustrated CHAPTER on its own
scenario clock, the simulator's instant staying on the genesis edge, then
4,429 → 4,415 → 4,200 → 3,800 → 3,200 → 2,460 → 2,400 → 1,400 →
700 → 540 → 380 → 250 → 66 → 0.021 → 0 Ma, then +80 kyr, +50, +250, +600,
+950 and +1,000 Myr — twenty-two; 12 s per station, Next / Back / Pause on the
card, × closes, Escape closes). Each station: the card first with a landing line (the first
deep jump builds the tables, up to half a minute),
then on the next tick a seated jump by position to January 1 of the station's engine year (plan 29: the Date field counts orbits beyond the seam) with the camera framed
on the Earth 3.5 radii out from the sunlit side, then the full card
(`#origin-tour`): the title, the age, one sentence on what the scene shows,
one on what the model or the source says, the rows — the day, the sidereal
year in solar days (the tropical year is ill-defined where the clock
collapses to years), the Moon's distance and apparent diameter, the
precession clock, the obliquity (a value inside the hybrid's ±10-Myr domain,
the range it swings over beyond, the beat in the hover) and, inside the ice
history, the ice cover — each with its
provenance tag (measured / cited / derived / forecast — the certification
status is the card's footer, never a row's tag;
ahead of today the Moon's recession is held at the LLR rate, so its rows are
forecasts), and the gated rock anchor where one exists (Lantink 2.46 Ga,
Xiamaling 1.4 Ga, Wells 380 and 65 Ma, the LR04 stack at the LGM — named,
their numbers in the Framework Verification panel). The hold is armed on the
station's first RESPONSIVE frame (a hold armed at the jump expired behind a
10-s first frame, measured). Every number is read live from the package model
the registry runs on (`tourStationValues`, pure in the station — no hand
number); the browser golden pins every station's card text and the start /
next / pause / close states, and the epoch-consistency gate compares each
station's day, Moon and clock with the Node model at the same engine year
(1e-9) and the Devonian station with the registry's own keys (5e-3).

**The Moon, Mercury and Saturn (step F).** The same table form, one
`public/textures/<body>/manifest.json` per body (written by
`tools/pipeline/build-body-tiers.js`, checked by the same gate,
`tools/verify/surface-tiers.js`), read by `makeSurfaceTiers` — a planet's
`tiersUrl` registers it in `createPlanet`, and `updateSurfaceTiers` runs every
frame beside `updateEra`. A body's map cross-fades at a boundary over the
tier's `fadeMyr` (the Earth's rule): the next younger tier's map rides a
second sphere a hair larger, the same material class, at opacity = mix, a
child of the mesh so it follows the spin; Saturn's tier carries `rings`, and
the ring mesh's opacity ramps under the same fade (the rings grow in over
420 → 400 Ma instead of switching on; `showHideObject` honours the factor).
The Moon has eight tiers — its young ray systems suppressed before their
impacts (Tycho 109 Ma, Aristarchus ~450 Ma, Copernicus and Kepler ~800 Ma:
Stöffler & Ryder 2001; each system the positive 8-to-60-px band-pass inside a
weight around its crater, the maria tiers deriving from the no-rays map;
step G2), then the lunar magma ocean (generated) to
4,350 Ma, the highland crust derived from the present-day map with the maria
raised, then the maria at one third and two thirds of their present darkness
(3,800–3,550–3,300 Ma, the mare flooding), then the present-day map; Mercury
two — a generated early crust before its oldest preserved surfaces (4,100 Ma),
then the present-day map; Mars four — the Amazonian present-day map, the
Hesperian with a northern sea below the Deuteronilus shoreline (−3,792 m) and
the Noachian with an ocean below the Arabia shoreline (−2,090 m), both
derived from today's map and the MOLA 4-pixel/degree topography (NASA PDS,
fetched and hash-pinned by the script) at Carr & Head 2003's contested levels
(Di Achille & Hynek 2010 for the deltas), the epochs' boundaries Hartmann &
Neukum 2001 (3.0 and 3.7 Ga, the Noachian from ~4.1), then a generated
pre-Noachian crust; Saturn three — its rings hidden before 400 Ma and
gone again after ~+200 Myr ahead (Cassini's ring rain, O'Donoghue 2019; the
opacity ramps out over +100 → +200 Myr; step H2), the rings' ages being cited
bands, not values. The About folder's "Moon & planet
maps" row lists the bodies whose active tier is not the present-day one, its
hover what each map IS and the cited ages; the browser golden pins each body's
tier on both sides of every
boundary.

### 15.7 What a row shows at deep time (plan 30)

The panels' values are the model's at every epoch (plan 30's dump: every
Planet Info row on the published family agrees with `createModel()` at the
same engine year to 1e-7 or better, the genesis included). What a row SAYS
about its value follows five rules, each born from a measured defect (doc 111
§1.38):

1. **One unit per row, named.** A period divided by the day OF DATE — the
   Moon's months and cycles, the eclipse-cycle rows, the Kepler-verification
   periods, the "solar days of date" year columns — is in solar days of date;
   a period in days of 86,400 s — the planets' Julian-year periods, the
   perihelion timing, the "Orbital period (solar/sidereal)" rows — is in SI
   days. The five unit words have ONE home (`UNIT_SI_DAYS`,
   `UNIT_SOLAR_DAYS_OF_DATE`, `UNIT_TROPICAL_YEARS_OF_DATE`,
   `UNIT_DEG_PER_SI_DAY`, `UNIT_DEG_PER_SOLAR_DAY_OF_DATE`); the Moon's month
   rows carry the same month in hours in their hover (3.94 solar days of date
   = 21.70 h at the genesis — the cell is for the unit word, the owner's call). Where a formula takes a year or a month, it takes it in the
   unit the day it divides by implies — the pane's sidereal day on the year in
   solar days of date, the Moon's mean speed on the month in seconds.
2. **One window per quantity, the package's.** The one-source measured years
   (tropical, anomalistic, the cardinal years) and every beat made of them are
   shown inside ±2 Myr of J2000 (`ONE_FAMILY_WINDOW_YEARS`); beyond it the
   tropical year and the axial precession are the deep chain's law — the
   package's `epoch.*` published form — and the anomalistic year, the cardinal
   years, the climatic-precession beat and the lunisolar apsidal ratios have no
   value. The planets' derived spin rows are read inside ±10 Myr, the span of
   their orbit-plane tables. The scene's switch has ONE home
   (`_cardinalYearSeconds`); the epoch-consistency gate reads the rows against
   the Node model's published values at −1 Myr, −400 Myr, −2 Gyr and inside the
   genesis edge.
3. **A row without a value reads "—"**, never a number, a blank or NaN — the
   renderer's form for every non-finite value, the pane's for its windowed
   rows — and its hover names the window.
4. **A hover describes the quantity OF DATE** and names what it rides (the
   semi-major axis of date, the Moon's distance, the day of date, the month
   chain at the epoch), keeping today's value as the reference ("≈ 363,296 km
   today"); it never qualifies a moving value with "(at J2000)" — the literal
   is a vocabulary-ratchet term. A J2000 ANCHOR named beside an of-date
   statement is a different sentence and stays.
5. **The pane shows the landing it is on.** The loop-driven monitors are
   re-read on active frames; opening a folder or selecting a tab wakes one
   frame for what it reveals, and a paused landing's cardinal-point rows are
   solved on a timer right after its frame (the hold is Play's). The
   epoch-consistency gate reads the pane's view against the live field with
   the folders open.

The **time steps** are SI durations at every epoch: the dropdown captures its
options at load in J2000 position units and `stepPosOfDate` converts a chosen
step to the epoch's position units at use (Play's advance and the Step
buttons), so one "day" is 86,400 s at the genesis as today — 4.4 solar days of
date there, where the day is 5.5 h — and the "30 days" step (once "1 month")
is thirty of them; the whole-year steps move the civil date (the measurement
behind the rule: doc 111 §1.38).
The whole
surface — 768 Planet Info rows and 22 Predictions fields at seven epochs to the
genesis edge, value, unit and class — is the `surface-rows` golden of the
browser tier (doc 111 §2).

---

**Previous**: [40 - Architecture](40-architecture.md)
**Next**: [50 - UI Panels Reference](50-ui-panels-reference.md)
