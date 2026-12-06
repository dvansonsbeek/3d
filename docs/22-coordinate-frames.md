---
docVersion: 1.0
modelVersion: v27.20
coefficients: sha256:ca72029de8f1229d
status: current
---

# Coordinate Frames Reference

This document describes the coordinate reference frames and transformations used in the ESSRT simulation.

**Related Documents:**
- [20 - Constants Reference](20-constants-reference.md) - J2000-anchored constants + epoch helpers
- [21 - Orbital Formulas Reference](21-orbital-formulas-reference.md) - Calculation functions
- [05 - The Invariable Plane](05-invariable-plane-overview.md) - Height calculations and node conventions
- [99 - Expanding Solar System Resonance Theory](99-expanding-solar-system-resonance-theory.md) - Deep-time scaling of the precession period T_p(t) and ε

---

## Overview

The simulation uses multiple coordinate reference frames to accurately represent planetary positions and orbital elements. Understanding these frames is essential for interpreting the data displayed.

| Frame | Origin | Reference Plane | Primary Use |
|-------|--------|-----------------|-------------|
| **ICRF** | Solar System Barycenter | Equator of J2000 | Fixed inertial reference |
| **Ecliptic** | Sun | Earth's orbital plane | Traditional astronomy |
| **Equatorial** | Earth | Earth's equator | RA/Dec positions |
| **Invariable Plane** | Sun | Total angular momentum | Fundamental physics |
| **Heliocentric** | Sun | Ecliptic or Invariable | Distance calculations |

> **Scope note (ESSRT).** The transformations in this document are geometric and hold at any epoch; the numeric values quoted are J2000-anchored snapshots — see [doc 20 § ESSRT epoch dependence](20-constants-reference.md#essrt-epoch-dependence--most-tabulated-values-are-j2000-anchored) for how they evolve at deep time and the J2000 → `mean*AtAge` helper map.

---

## Part 1: Reference Frame Definitions

### 1.1 ICRF (International Celestial Reference Frame)

The ICRF is the fundamental celestial reference frame defined by the positions of extragalactic radio sources (quasars). It is essentially fixed in space.

**Characteristics:**
- Origin at solar system barycenter
- Axes aligned with J2000.0 mean equator and equinox
- Does not rotate or precess
- Used as the "fixed" background reference

**In the simulation:**
- Earth's apsidal period against the stars is the one-family beat of the anomalistic and sidereal years (registry `apsidalPrecYears`; `inclPrecYears` is its deprecated alias until the next model-values MAJOR)
- Other planets: `<planet>PeriPeriodICRF`, the chain's inertial apsidal period 1,296,000/g

### 1.2 Ecliptic Coordinates

The ecliptic frame uses Earth's orbital plane as the reference.

**Characteristics:**
- Origin at the Sun
- Fundamental plane is Earth's orbital plane (ecliptic)
- Zero longitude points toward vernal equinox (J2000)
- The ecliptic plane itself precesses around the invariable plane

**Key variables:**
| Variable | Description |
|----------|-------------|
| Ecliptic longitude (λ) | Angle measured along ecliptic from vernal equinox |
| Ecliptic latitude (β) | Angle above/below ecliptic plane |
| Ecliptic inclination | Planet's orbital tilt relative to ecliptic |

**Calculation (`src/script.js`):**
```
Ecliptic longitude = Ascending node + Argument of periapsis + True anomaly
```

### 1.3 Equatorial Coordinates

The equatorial frame uses Earth's equator as the reference plane.

**Characteristics:**
- Origin at Earth (geocentric) or Sun (heliocentric)
- Fundamental plane is Earth's equatorial plane
- Projected onto celestial sphere for RA/Dec

**Key variables:**
| Variable | Symbol | Range |
|----------|--------|-------|
| Right Ascension | RA, α | 0h to 24h (or 0° to 360°) |
| Declination | Dec, δ | -90° to +90° |

### 1.4 Invariable Plane Coordinates

The invariable plane is the most fundamental reference for the solar system.

**Characteristics:**
- Origin at Sun (or barycenter)
- Plane perpendicular to total angular momentum vector
- Essentially fixed over astronomical timescales
- All planetary orbits precess around this plane

**Key constants:**
| Constant | Value | Description |
|----------|-------|-------------|
| Inclination to ecliptic | <!--v:invPlaneInclEngineDeg-->1.57851<!--/v-->° | At J2000 (the model's own banked plane) |
| Ascending node on ecliptic | <!--v:invPlaneAscNode-->107.582<!--/v-->° | At J2000 (where invariable plane crosses up through ecliptic) |

### 1.5 Heliocentric Coordinates

Sun-centered coordinates used for orbital mechanics.

**Characteristics:**
- Origin at Sun's center
- Can use ecliptic or invariable plane as reference
- Distance measured in AU

---

## Part 2: Frame Transformations

### 2.1 Ecliptic to Equatorial

Converts ecliptic longitude to Right Ascension using the obliquity of the ecliptic.

**Formula:**
```
RA = atan2(sin(λ) × cos(ε), cos(λ))
```

Where:
- λ = ecliptic longitude
- ε = obliquity (~23.44°)
- RA = Right Ascension

**Implementation (`src/script.js`):**

| Function | Input | Output |
|----------|-------|--------|
| `longitudeToRAHMS(longitudeDeg, obliquityDeg)` | Ecliptic longitude (°) | RA (HMS string) |

**Notes:**
- Obliquity defaults to `o.obliquityEarth` (dynamic, ~23.44°)
- Output RA is in range [0, 2π) radians or [0h, 24h)
- HMS format: "7h 40m 32.45s"

### 2.2 Ecliptic to ICRF (Precession)

Converts precession periods between ecliptic and ICRF frames.

**Formula (Ecliptic → ICRF):**
```
ICRF_period = (ecliptic × reference) / (ecliptic - reference)
```

**Formula (ICRF → Ecliptic):**
```
ecliptic_period = (ICRF × reference) / (ICRF + reference)
```

Where:
- reference = the general precession period T_p (1,296,000/p_A at J2000, the IAU 2006 input)

**Physical meaning:**
- ICRF rates measure precession against fixed stars
- Ecliptic rates measure precession against the moving ecliptic
- The difference accounts for the ecliptic's own precession

### 2.3 Ecliptic to Invariable Plane

Transforms coordinates from ecliptic frame to invariable plane frame.

**Step 1: The ascending node on the invariable plane of date**

The node is the N-body chain's element of date, `_chainElementsOfDate(key, jd).ascNodeInvPlaneDeg` (the ecliptic node beside it, `.ascNodeEclipticDeg`).

**Step 2: Calculate height above invariable plane**
```
h = r⃗ · ẑ_inv
```

Where:
- r⃗ = the chain's heliocentric vector of date
- ẑ_inv = the unit normal of the model's banked invariable plane

**Implementation (`src/script.js`):**
- Function: `updatePlanetInvariablePlaneHeights()`
- Outputs: `o.{planet}HeightAboveInvPlane` (AU), `o.{planet}AboveInvPlane` (boolean)
- Note: every body here is a chain body (the seven planets and Earth); the height is the exact projection of the chain's heliocentric vector, never a trigonometric reconstruction from node and inclination readouts (see [doc 05](05-invariable-plane-overview.md))

### 2.4 Heliocentric Latitude

Calculates the angle above/below a reference plane.

**Formula:**
```
sin(β) = sin(i) × sin(u)
```

Where:
- β = heliocentric latitude
- i = orbital inclination
- u = argument of latitude = ω + ν (argument of periapsis + true anomaly)

**Implementation (`src/script.js`):**
```javascript
heliocentricLatitude(i_deg, omega_deg, nu_deg)
```

---

## Part 3: Dynamic Inclination Calculations

### 3.1 Dynamic Inclination to Invariable Plane

A planet's inclination to the invariable plane of date is the N-body
chain's element (`_chainElementsOfDate(k, jd).inclInvPlaneDeg`).

### 3.2 Dynamic Ecliptic Inclination

The apparent inclination to the ecliptic changes as both the planet's orbit and Earth's orbit precess.

**Method:**

1. Calculate ecliptic normal vector from Earth's orbital plane:
```
n_ecl = (sin(i_E) × sin(Ω_E), sin(i_E) × cos(Ω_E), cos(i_E))
```

2. Calculate planet's orbital plane normal similarly

3. Angle between normals = ecliptic inclination:
```
i_app = arccos(n_ecl · n_planet)
```

**Implementation (`src/script.js`):**
- Function: `updateDynamicInclinations()`
- One value per planet: `o.{planet}EclipticInclinationDynamic` — the chain's own orbit plane (`inclEclipticDeg`, `ascNodeEclipticDeg`) against the engine Earth-orbit normal of date (`_chainEarthEngineOrbitNormalJ2000`), both in the J2000 ecliptic frame. At J2000 it equals the chain's `inclEclipticDeg`; away from it, it is the mutual inclination of the two planes of date.

### 3.3 Earth Inclination to the Invariable Plane

Earth's inclination to the invariable plane is the **one-source engine reading**: the engine's own Earth-orbit normal of date (the banked secular series inside ±10 Myr, the mode tail beyond) against the artifact's invariable plane — it matches La2010 at rms 0.003° over −500 kyr ([doc 05](05-invariable-plane-overview.md)). (Axial tilt — obliquity — is a separate quantity: the hybrid, `model.earth.obliquityDeg`.)

**Formula:**
```
i_inv = acos(n̂_Earth(t) · n̂_inv)
```

**Range:** ~0.85° to ~2.46° over the last 100 kyr (the device's `i_mean − A·cos(phase)` with its ~0.85°–2.12° range is retired)

**Implementation:**
- Function: `inclInvPlaneModel()` in `src/script.js`; `model.earth.inclinationDeg` in `@essrt/physics` (identical ops)
- Related: `_sceneEpsTargetDeg()` / `model.earth.obliquityDeg` (the hybrid) for axial tilt

---

## Part 4: Transformation Chain

The following diagram shows how coordinates transform between frames:

```
                    ICRF (Fixed Stars)
                          ↑
                          | precession rates
                          ↓
    INVARIABLE PLANE ←→ ECLIPTIC COORDINATES
          ↓                      ↓
    height above/below      via obliquity ε
          ↓                      ↓
    z-coordinate        EQUATORIAL (RA/Dec)
```

### 4.1 Complete Position Calculation

To calculate a planet's position in equatorial coordinates:

1. **Orbital elements** → True anomaly (ν)
2. **True anomaly + orbital elements** → Ecliptic longitude (λ)
3. **Ecliptic longitude + obliquity** → Right Ascension (RA)
4. **Heliocentric latitude formula** → Declination (Dec)

### 4.2 Height Above Invariable Plane

To calculate a planet's height above the invariable plane:

1. **Get current ascending node** (accounts for ICRF and ecliptic precession)
2. **Calculate ecliptic longitude** from orbital elements
3. **Apply height formula** with inclination and distance

---

## Part 5: Key Constants

### 5.1 Earth Parameters

For current values, see [Constants Reference](20-constants-reference.md).

| Constant | Description |
|----------|-------------|
| `earthAscendingNodeInvPlaneVerified` | J2000 ascending node (S&S 2012) |

### 5.2 Obliquity

| Constant | Description |
|----------|-------------|
| Default fallback | <!--v:obliquityCurrent-->23.4393<!--/v-->° — used when dynamic value unavailable |

### 5.3 General Precession

| Constant | Value | Description |
|----------|-------|-------------|
| General precession | <!--v:axialPrecExact-->25,771.58<!--/v--> yr | 1,296,000/p_A, p_A the IAU 2006 general precession input (`generalPrecessionJ2000_arcsecPerYr`); the deep-time clock is the composed T_p(t) (see [Constants Reference](20-constants-reference.md)) |

---

## Part 6: Implementation Details

### 6.1 Function Locations

| Function | Purpose |
|----------|---------|
| `longitudeToRAHMS()` | Ecliptic → RA (HMS format) |
| `heliocentricLatitude()` | Latitude calculation |
| `updatePlanetInvariablePlaneHeights()` | Height above invariable plane |
| `updateDynamicInclinations()` | Dynamic inclination updates |

(All in `src/script.js` — search the function name.)

---

## Part 7: References

### 7.1 Academic Sources

- **Souami & Souchay (2012)** - "The solar system's invariable plane" - Defines invariable plane orientation
- **Murray & Dermott (1999)** - "Solar System Dynamics" - Laplace-Lagrange secular theory

### 7.2 Data Sources

- **JPL Horizons** - Reference ephemerides for validation
- **IAU** - Standard values for astronomical constants

---

**Previous**: [21 - Orbital Formulas Reference](21-orbital-formulas-reference.md)
**Next**: [23 - Verification Data Reference](23-verification-data-reference.md)
