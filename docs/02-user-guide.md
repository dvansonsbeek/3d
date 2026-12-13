---
docVersion: 1.0
modelVersion: v27.21
coefficients: sha256:2f3adeea10c60a99
status: current
---

# User Guide: 3D Solar System Simulation

This guide explains how to use the Interactive 3D Solar System Simulation - the heart of ESSRT where theory becomes something you can explore and verify.

## Getting Started

### Accessing the Simulation

Open the simulation at: **https://3d.holisticuniverse.com**

The simulation runs entirely in your browser using Three.js - no installation required.

### Initial View

When you first load the simulation, you'll see:
- Earth at the origin, in the default bird's-eye view of it
- The Sun and the other planets in their orbits
- The current date and time displayed
- Control panels on the sides

---

## Basic Controls

### Mouse Controls

| Action | Result |
|--------|--------|
| **Left-click + drag** | Rotate the 3D view |
| **Scroll wheel** | Zoom in/out |
| **Right-click + drag** | Pan the view |

### Reset View

Click any planet to focus the camera on it; **Tools › Camera** sets the viewpoint by RA, Dec and distance; reloading the page restores the default bird's-eye view of Earth. With the Sun in focus a small yellow ring marks where the Earth is (the Earth locator: it faces the camera and keeps the same size on screen at every zoom).

### Touch Controls (Mobile/Tablet)

| Action | Result |
|--------|--------|
| **One finger drag** | Rotate view |
| **Pinch** | Zoom in/out |
| **Two finger drag** | Pan view |

### Mobile Layout

On phones and tablets, the interface adapts automatically:

- **Control panel**: Hidden by default. Tap the **gear icon** (⚙) in the top-right corner to open it as an overlay. Tap the dark backdrop or the gear again to close.
- **Planet info panel**: Automatically switches to a 2-column layout (label + value) when the panel is narrow, hiding the unit column.
- **Touch targets**: Buttons and inputs are enlarged for easier tapping on touchscreens.

---

## Time Controls

### Time Speed

Two controls in **Simulation Controls** set how fast time passes: the **Time step** dropdown is the simulated time per real second, and the **Speed ×** slider (−5 … +5 in steps of 0.5) multiplies it — a negative value runs time backwards. Every step is the SI duration its label names at every epoch: a "day" is 86,400 s at the genesis too, where the solar day of date is 5.5 h.

| Time step | Use Case |
|---------|----------|
| 1 second | Observe current positions in real time |
| 1 minute · 1 hour | Earth's rotation, the Moon against the stars |
| 1 day · 1 week | Daily motion, the lunar phases |
| 30 days | Track lunar cycles (thirty days, not a month of date — the Moon's months are in its Planet Info rows) |
| 1 year | Observe annual patterns |
| 10 years | See planetary alignments |
| 100 years | Watch precession begin |
| 1000 years | Observe significant precession — one axial precession cycle in under half a minute |

### Date/Time Input

You can jump to any date using:
- **Calendar date**: Enter a specific date in Y-M-D format (e.g., "2000-01-01") — the civil calendar on Universal Time at every position (Julian before 1582-10-15, Gregorian from it). A calendar year is 365.25 of today's days, while a year of date holds 403 solar days 400 million years ago and 1,430 at the Earth–Moon genesis, so far back this field counts days rather than orbits: it reads about −6.76 billion at the genesis edge, where the Earth has made 4.43 billion orbits.
- **Time**: Enter Universal Time in 24-hour format (e.g., "12:00:00") — at every epoch the fraction of the solar day of date, so 12:00 is Greenwich mean noon
- **Julian Day**: Enter the astronomical Julian day number directly — the count of solar days, one per solar day of date
- **Year of date**: the Earth's orbit of date — the count of years of date from the calendar year 2000 — and the solar day of date within it, e.g. `-399998000 · day 217/403`. Type a year, with `d217` or `day 217` for the day, to land on it at the Time shown. It agrees with the calendar year today and is the age in uniform time to 0.06 % at the genesis.

The display shows:
- Current UT date and time (one clock everywhere: the Earth's own rotation count) and the year of date beside them
- Julian Day number (continuous solar-day count since 4713 BC)
- The instant in uniform time (the "Engine age (TT)" row under About — the axis radiometric ages are on)
- Simulation speed

**Date range**: the scene navigates from the Earth–Moon genesis (4.43 Ga) to +1 Gyr; a jump to a deep date seats on the nearest banked checkpoint of the spin axis and of the Moon and walks from there (the first deep jump builds the tables and can take up to half a minute). The Earth–Moon Genesis Analysis panel under Tools plots the deep-time evolution over the Moon's whole cited history instead, without moving the scene.

**Deep-time scrubbing (ESSRT).** When you scrub the date by millions of years, the simulation automatically applies **Expanding Solar System Resonance Theory** scaling — length-of-day, the precession period, planet orbital periods, and the Moon's distance all evolve smoothly according to the two physical drivers (Earth-Moon tidal evolution + solar mass loss). This mode is on by default. See [Doc 99 — ESSRT](99-expanding-solar-system-resonance-theory.md) for the full model.

### Playback Controls

| Button | Function |
|--------|----------|
| **Play / Pause** | Start/stop time progression |
| **Back** · **Fwd** | Step one time step backward / forward |
| **Reset** | Return to the start date (J2000) |
| **Now** | Jump to the current time (UTC) |

To run time backwards, set **Speed ×** below zero.

---

## Key Simulation Objects

### EARTH-WOBBLE-CENTER ("The Death Star")

This small grey marker rides Earth's precession frame: it circles Earth once per precession period (<!--v:axialPrecRound-->~25,772<!--/v--> years at J2000) at a fixed display distance, marking the solstice direction — the direction Earth's axis leans within the sun plane. It is a display marker, not a physics node: every instrument measures from Earth itself.

**To observe**: focus on Earth, enable Tracing › Wobble, speed up time to 1,000+ years per second and watch it draw its circle around Earth.

### PERIHELION-OF-EARTH (White Dot)

This white dot marks the point closest to the Sun in Earth's orbit. It moves at the model's measured apsidal rate — in the current era one revolution per <!--v:apsidalPrecYears-->~111,581<!--/v--> years; the displayed direction follows the model's own N-body dynamics.

**To observe**: set the Time step to 1000 years and watch it drift through the zodiac.

### The Invariable Plane

The invariable plane is the solar system's fundamental reference plane, perpendicular to its total angular momentum. When enabled, you can see:
- The plane itself (translucent disk)
- Where each planet crosses above/below it
- Current height of planets above/below the plane

---

## Information Panels

### Positions (Ecliptic)

The **Positions (Ecliptic)** folder displays real-time astronomical coordinates for all bodies (its sub-folders carry the elongations, the perihelion longitudes and the eclipse rows):

| Column | Meaning |
|--------|---------|
| **RA** | Right Ascension (hours, minutes, seconds) |
| **Dec** | Declination (degrees) |
| **Dist** | Distance from Earth (AU or km) |

Use these values to verify against other planetariums like Stellarium.

### Planet Information Panel (planet stats)

Click on any planet to show a collapsible sidebar handle on the left edge. Click the handle to expand the full information panel (the Planet Orbit Analysis under Tools is a different view: the orbit of date from the N-body chain, doc 51):

**Orbital Elements:**
- Semi-major axis (a)
- Eccentricity (e)
- Inclination (i)
- Ascending Node (Ω)
- Argument of Periapsis (ω)
- Mean Anomaly (M)
- True Anomaly (ν)

**Derived Values:**
- Current orbital velocity
- Distance from Sun
- Time since/to perihelion
- Height above invariable plane

### Positions (Invariable Plane)

The **Positions (Invariable Plane)** folder shows which planets are currently above or below the invariable plane (and holds the Balance Trend Analysis and the Plane Verification rows):
- **Above**: Positive height value
- **Below**: Negative height value
- **Crossing**: Near zero, transitioning

---

## Visualization Options

### Show / Hide

The **Show / Hide** folder contains a chip-grid of toggle buttons grouped by planet (Sun, Mercury, Venus, Earth, Moon, Mars, Jupiter, Saturn, Uranus, Neptune). Click any chip to toggle visibility of that object. For the seven chain planets a group holds the planet, **Perihelion at Sun** (the perihelion point of the orbit of date, Sun + a(1−e) in the chain's perihelion direction, with a Sun → P line — the same construction as the Planet Orbit Analysis' P) and **Perihelion at Earth** (the geocentric direction marker at the legacy display radius). Pluto, Halley's and Eros have no group (they are not rendered). The Moon's group is the Moon, **Apsidal Precession** — the perigee of date, Earth + a(1−e) in the orbit plane at the argument F − M′ with an Earth → perigee line, advancing once per ~8.85 yr — and **Nodal Precession** — the line of nodes, the ascending ↑ and descending ↓ nodes on the mean-distance circle at the longitude L′ − F with a dashed line through Earth, regressing once per ~18.6 yr; both are drawn from the framework-native lunar arguments on the ecliptic of date (focus on Earth and zoom in to the Moon's orbit to see them). Earth's group is the Earth, its Wobble Center and its Perihelion. The Sun's group is the Sun, **Sun barycenter** — the Solar System Barycenter as the mass-weighted sum of the chain's heliocentric positions of date (the same sum as the Sun panel's Sun-SSB rows), with a Sun → SSB line and the barycenter's path around the Sun over ±25 years (focus on the Sun and zoom in: the loops span about two solar radii) — and **Sun barycenter at Earth**, the same vector and path drawn from Earth's centre: a transposed display, not a position, so the Sun's wobble reads where the camera usually sits (the loops reach past the Moon's orbit).

### Sky and reference lines (the **Visualization** folder)

| Tool | Description |
|------|-------------|
| **Earth Polar Line** | Shows Earth's axis orientation pointing toward Polaris |
| **Stars › Names** | Labels for prominent stars |
| **Constellations** | Constellation outlines |
| **Zodiac constellations (IAU)** | The band of the thirteen IAU constellations the ecliptic crosses, centred on Earth and fixed to the stars (J2000 boundaries carried with the precession) — the equinox of date and the perihelion marker precess through it |
| **Zodiac signs** | The twelve equal 30° signs of the tropical zodiac, Aries 0° at the vernal equinox of date — fixed to the seasons; the inner ring turns with the equinox against the constellation band, the precession of the equinoxes as the drift between the two |

### Trace Paths

Enable traces to see the path a body has traveled over time. Useful for:
- Venus's 5-petal pattern (8 years)
- Moon's nodal regression
- Planetary conjunctions

### Planet Size and Orbits

In the **Visualization** folder:

| Control | Description |
|---------|-------------|
| **Orbits** | The **Orbits** chip in Show / Hide toggles all orbital path lines on/off — the chip is the only control |
| **Planets Size Boost** | Slider to scale planet sizes for visibility |

### Elongations Display

The **Positions (Ecliptic) › Elongations** folder shows the angular separation between the Sun and each planet as seen from Earth:

| Value | Meaning |
|-------|---------|
| **0°** | Conjunction (planet aligned with Sun) |
| **90°** | Quadrature (planet 90° from Sun) |
| **180°** | Opposition (planet opposite to Sun) |

Elongation is useful for determining planet visibility and predicting conjunctions/oppositions.

### Camera Position Display

The **Tools › Camera** folder shows and sets your viewpoint:

| Field | Description |
|-------|-------------|
| **RA** | Right Ascension of camera position |
| **Dec** | Declination of camera position |
| **Distance** | Distance from the look-at target |

---

## Keyboard Shortcuts

### Planet Orbit Analysis (Tools → Planet Orbit Analysis)

The keys the open Planet Orbit Analysis panel takes are listed in [doc 51 §8](51-planet-inspector-reference.md#8-keyboard).

---

## Common Exploration Tasks

### Watch Axial Precession (≈ <!--v:axialPrecRound-->~25,772<!--/v--> years)

1. Set the Time step to **1000 years**
2. Enable the **Earth Polar Line** (Visualization)
3. Watch Earth's axis trace a circle against the stars
4. Note how the North Celestial Pole moves away from Polaris

### Observe Moon's Nodal Precession (~18.6 years)

1. Set the Time step to **1 year**
2. Enable **Nodal Precession** in the Moon's group of Show / Hide, focus on Earth and zoom in to the Moon's orbit
3. Watch the lunar nodes regress westward
4. One complete cycle takes about 18.6 years

### See Venus's 5-Petal Pattern

1. Set the Time step to **30 days**
2. Enable the Venus trace (Tracing)
3. Watch for 8 years (simulation time)
4. Venus traces a 5-pointed star pattern relative to Earth

### Find sunrise and moonrise at a place

1. Set the scene's date (Simulation Controls) — the clock is UT
2. Open **Tools › Analysis › Sunrise, Sunset, Moonrise, and Moonset**
3. Type your city's name and pick it from the list (every place of 15,000 people or more), or click your place on the world map (it is named after the nearest city), or type a latitude and an east longitude
4. Choose the clock: the local clock (your place's time zone of date, daylight saving included), local mean time or UT; read sunrise, sunset, moonrise, moonset and the two transits for the day that holds the scene's instant in that clock (the sentence above the table reads the scene's clock in it) — a polar day or night, or the Moon's one skipped event a month, is named in the Body column. The panel sits at the left: change the date in Simulation Controls and the rows follow
5. Below the table, the night chart: one row per day for 16 days either side, each night a black bar from that day's sunset to the next morning's sunrise on a pale noon-to-noon axis with its length written in it; the earliest sunset, longest night and latest sunrise in red, their opposites in blue, when they fall inside the window

The times are the physics package's own (held to seconds against astropy by the rise-set gate); the same functions answer the API's `/v1/observer/rise-set`. Details: [doc 50](50-ui-panels-reference.md#sunrise-sunset-moonrise-and-moonset).

### Track Perihelion-Solstice Alignment

1. Enter Julian Day **<!--v:periAlignJD-->2,176,153<!--/v-->** (early 1246 AD — the perihelion–solstice alignment of the IAU mean elements; the model's own orbital series crosses at <!--v:periAlignYearSeries-->1246.1<!--/v--> AD)
2. Note perihelion is near the December solstice direction
3. Advance to year **2000**
4. Perihelion now occurs around January 3

### Compare with Stellarium

1. Note the Julian Day from the simulation
2. Enter the same Julian Day in Stellarium
3. Compare Right Ascension and Declination values
4. Values should match within arcminutes

---

## Verifying Data

### Julian Day Reference

The simulation displays Julian Day (JD) - the continuous count of days since January 1, 4713 BC. This allows precise time comparisons:

| Date | Julian Day |
|------|------------|
| J2000 (Jan 1, 2000, 12:00 TT) | 2451545.0 |
| January 1, 2025 | 2460676.5 |

### Right Ascension Format

RA is displayed in sexagesimal format:
- **12h 34m 56s** = 12 hours, 34 minutes, 56 seconds
- Full circle = 24 hours
- 1 hour = 15 degrees

### Declination Format

Declination is displayed in degrees:
- **+23° 26' 21"** = 23 degrees, 26 arcminutes, 21 arcseconds north
- Range: -90° (south celestial pole) to +90° (north celestial pole)

---

## Tips for Exploration

1. **Start slow**: use a 1-second or 1-day time step to understand basic movements
2. **Use traces**: Enable path tracing to visualize complex patterns
3. **Compare dates**: Jump between historical dates to see changes
4. **Verify externally**: Cross-check positions with Stellarium or NASA Horizons
5. **Read the Inspector**: Click planets to understand their current orbital state

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Slow performance | Reduce the time step, hide some objects; `index.html?perf=1` shows the frame-time readout ([doc 52](52-analysis-export-tools.md) Part 4b) |
| Can't find an object | Use Show / Hide to ensure it's visible |
| View is disoriented | Click a planet to focus the camera on it, or reload the page for the default view |
| Time seems wrong | Check if simulation is paused; verify timezone |

---

**Previous**: [Introduction](01-introduction.md) - Model overview
**Next**: [Glossary](03-glossary.md) - Essential terms defined
