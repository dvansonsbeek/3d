---
docVersion: 1.0
modelVersion: v35.0
coefficients: sha256:f958c725d0b22916
status: current
---

# Measured traps and gate origins: the record behind CLAUDE.md

**Purpose.** CLAUDE.md states the project's rules in one line each. This
document carries the MEASUREMENTS those lines were learned from — the
numbers, the commits, the gates that pin each class — moved here verbatim
from CLAUDE.md at plan 13 B5 so the rules file stays readable and nothing
measured is lost. Each section is cited from CLAUDE.md by its number; a
rule without its measurement is a slogan, a measurement without its rule is
a diary — this file and CLAUDE.md are the matched pair.

Three kinds of record live here:

- **§1 Traps** — a bug class measured at least once here, its cause, its
  numbers and the gate that now pins it.
- **§2 The browser tier's gates** — what each `test:browser` /
  `test:snapshot` row guards and the owner report or regression it was born
  from.
- **§3 The falsification criterion, long form** — the three legs with
  their derivation history (the short form is in CLAUDE.md).

The planet-channel and era-device retirement record (the former CLAUDE.md
"integer-law retirement" paragraph) is doc 109 §23.

## Contents

The list is written by `tools/docs/render-doc111-toc.mjs` from the headings
below (`npm run docs:tables` checks it, `npm run docs:doc111:write` re-renders it).

<!-- generated:doc111-toc -->
- **§1 Traps**
  - §1.1 — `Verify at J2000: 0.0000″` is a tautology
  - §1.2 — Errors can cancel
  - §1.3 — Stability and a small formal SE are not evidence of correctness
  - §1.4 — Declination is blind to a longitude error at the solstices
  - §1.5 — Capture a baseline before touching shared machinery
  - §1.6 — The solar-measurements check is the window CSV
  - §1.7 — The deep-time alignment campaign is complete — and the matched-pair rule
  - §1.8 — The braid law's counter-rotating sign is physics, not convention
  - §1.9 — A purity freeze needs its pure twin
  - §1.10 — A cache that changes resolution is mutable state
  - §1.11 — A displayed rate must name its window
  - §1.12 — Orbital quantities ride the μ-tier, spin quantities the H-tier
  - §1.13 — The secular law is not the rate of date
  - §1.14 — The scene is the reference — and it needs its own instrument
  - §1.15 — A term's amplitude is a function of the elements, not a constant
  - §1.16 — A campaign recording hashes what it runs on, or it goes stale unseen
  - §1.17 — A fit-window edge phase-locked to the lattice masquerades as physics
  - §1.18 — A structural list has one home
  - §1.19 — The records run on the embedded coefficients, not the JSON
  - §1.20 — A comb on H-divisors cannot carry a secular drift — three instances
  - §1.21 — A number a doc cannot reproduce from an artifact gets written by the script
  - §1.22 — Two precession rates, two uses — name which one a line carries
  - §1.23 — Run a fitter at its own fit commit before blaming the engine
  - §1.24 — A generator stopped between its two writes leaves a valid-looking artifact
  - §1.25 — "Placed by the engine every frame" does not cover what was aligned once at init
  - §1.26 — A precession constant is not a precession rate — and a seam kicks the pole through n̂, not through its mean plane
  - §1.27 — A mean series anchored on an osculating snapshot carries the wobble's phase as a constant — and a Cartesian boxcar of a rotating vector is biased at every node
  - §1.28 — A frame term frozen inside a channel exponent rides the wrong carrier — and the frame-free arguments inherit whichever argument carries the frame alone
  - §1.29 — A step converged where it was measured is not converged where the period shrinks — and a walk that is pure in its state can be banked, never a walk that accumulates
  - §1.30 — A fitted line cluster is never extrapolated beyond its window — and a baseline is referenced to TODAY's state, not to a window mean
  - §1.31 — A clock has ONE age axis — a third one hides from every gate that rides it
  - §1.32 — An artifact that reads the coefficients it feeds is a loop — cut it at the source, never declare it
  - §1.33 — A scene has ONE navigable domain — three tables with three edges, and a line–sphere root without its sign
  - §1.34 — A drawn body and its certified ground point share ONE rotation angle — two conventions agree only where both were calibrated
  - §1.35 — The Earth–Moon genesis is not where the label says — the scene's deep clock, a tier span that overshot its bank, and a finder stepping the wrong month
  - §1.36 — One deep clock — the UT clock counts solar days, and a bridge solved on the label is a bridge solved on the wrong instant
  - §1.37 — An integrand's year is its axis's year — three more axes inside the one deep clock, and a tolerance per cell that added up
  - §1.38 — A measured family is shown only inside its window — the one-source years beyond ±2 Myr
  - §1.39 — The lunar arguments read the month history at the tick's year — a Moon at 39,700 km orbiting in 27 SI days
  - §1.40 — One clock for the label — a civil year on a deep day count is a day count in disguise, and a seam between two clocks is a step of ΔT
  - §1.41 — A residual's SPECTRUM is a gate the tolerances cannot replace — three things the spectra found inside the instruments, and one under them
  - §1.42 — A ring near the equator does not precess the spin about the ecliptic pole — the Laplace-plane regime, and three things the build measured
  - §1.43 — A fitted constant that IS a plane's tilt rides the plane — the lunar latitude of date (plan 31 A2)
  - §1.44 — A scene draws ONE tilt — the drawn plane rides the series' plane, the drawn axis the API's rule (plan 31 A2, the browser part)
  - §1.45 — A fitted series carries its small parameters at the epoch it was fitted — the m-family of the lunar inequalities (plan 33 step 1)
  - §1.46 — The clock's grain is the eclipse instant's — the edge's eclipses are reproducible to the bridge's jitter, and a leash is in the axis's unit (plan 33, the formula)
  - §1.47 — A backdrop has a frame and a provenance — measure it against the catalogue it shares the sky with (plan 28 §A)
  - §1.48 — A sky is a catalogue with a clock — the stars move, the shapes dissolve, and the referee's model is named (plan 28 §B/C)
  - §1.49 — The Moon's axial tilt of date is a Cassini state, not a composition — and a frozen figure cannot hold the early Moon
  - §1.50 — A documented band is re-read at its source before it is explained — and a distance anchor is checked against its own day by conservation
  - §1.51 — The sidereal angle is the mean Sun's — the last polynomial in deep time, and a UT convention named
  - §1.52 — Two lists over one curve drift apart — a figure's markers are the ONE list, keyed, and a finder's edge margin is published beside it
  - §1.53 — A fit reads the EMBED and stamps the JSON — and an age has ONE anchor
  - §1.54 — A number on a page is not a source — a test's numbers are recorded by the instrument that measures them
  - §1.55 — A key that is right for a ratio and wrong as an absolute line is recorded, never quoted — and the record says why
  - §1.56 — A pre-registered agreement rule that fails is a finding, recorded as such — and diagnosed from the outside in
  - §1.57 — A resolution rule is set on the axis it is read on — a difference of two lines inherits their resolution scaled by the line-to-beat ratio, and a polynomial through p + 1 points is an interpolation, not a fit
  - §1.58 — A rendered value is a string, and a render rule's inverse has ONE home — a gate that parses the registry's strings reads the rule's output, not the number
  - §1.59 — A channel's SIGN is read against a published computation of the same observable, never against the prose that names its mechanism — and an anchor at one instant does not fix a cycle's amplitude
  - §1.60 — A drawn object has the unit of its OWN scene, a scene centred on a body has that body at its origin, and a cap is computed on the field the camera actually has
  - §1.61 — A backdrop's fade takes only what belongs to the backdrop — what sits at a distance is placed at it, and a cross-fade between two drawings needs BOTH their brightness scales
  - §1.62 — A map of measured positions is drawn where the photograph cannot show it — and said so
  - §1.63 — A scale on a frame scales everything mapped THROUGH that frame — a size is not a distance, and a skip rule names what it skips
  - §1.64 — A record field a registry parses is an interface, and a generator's stamp carries every flag that selects what it writes
  - §1.65 — A parallel-ray shadow is a cylinder — a drawn eclipse rides the cone the model computes
  - §1.66 — A reference curve carries its own model — a residual against a smoothed record is judged in the record's σ, never in the curve's
  - §1.67 — A regressor that is the climate state has no forward — a forecast is built from the physics that makes the pattern, and its hindcast is scored on the same event definition as the record
  - §1.68 — A conservation law conserves a COMPONENT, and a scalar form is the dominant constituent's approximation — the day's law is tested row by row on the tide models' own computation
  - §1.69 — A ratio multiplied onto a day counts THAT day — a quantity composed from two measures of one day rides ONE day
  - §1.70 — A gate's finding is a failure or it is nothing — a warning inside a green chain is unread, and a gate that judges history fails on a history it cannot read
  - §1.71 — A record's diagnostic digits are not an input, and a loop's grain is set on its consumer's sensitivity — the forward-forcing loop measured: a smooth contraction, no switch, two banks re-run on a sixth decimal
- **§2 The browser tier's gates and their origins**
- **§3 The falsification criterion — the long form**
<!-- /generated:doc111-toc -->

---

## 1. Traps

### The rules, one line each (moved here from CLAUDE.md on 2026-12-31, plan 79 C1 — the sections below carry each rule's measurement, case and gate)

- **`Verify at J2000: 0.0000″` is a TAUTOLOGY**, not validation — it re-evaluates at the anchor it derived from. Real gate: shipped coefficients against rows the fit never saw, decomposed as `RMS² = bias² + scatter²`. (§1.1)
- **Errors can CANCEL.** If a fix makes an unrelated gate go red, suspect a second compensating error before suspecting the new code. (§1.2)
- **Stability and a small formal SE are not evidence of correctness.** (§1.3)
- **A term can be negligible against the signal and dominant against the residual.**
- **Declination is blind to a longitude error at the solstices** and maximally sensitive at the equinoxes — fastest way to classify a discrepancy. (§1.4)
- **Agreement at the anchor with divergence away from it = stale coefficients**, not a formula bug.
- **Capture a baseline before touching shared machinery.** (§1.5)
- **The solar-measurements check is the WINDOW CSV** — `npm run fit:6a2` + `npm run check:csv-smoke`, regenerated whenever the engine's frame of date moves; the full-period file is retired. `check:csv-smoke:short` (one window containing 2000 — the exporter seeds at J2000, so only that window is cheap; bit-exact) sits in `npm run check` against its FIXTURE (`packages/fixtures/regression/solar-window-1980-2020.csv`), so it runs on the runner too; the full range stays local against the gitignored CSV. (§1.6)
- **Coefficients, runtime evaluation form AND numerics are a MATCHED PAIR** — never ship one without the other. (§1.7)
- **The braid law's counter-rotating sign is physics, not convention.** (§1.8)
- **A purity freeze needs its pure twin** — a J2000 const without its epoch-aware f(Y) replacement silently freezes deep time; the epoch-consistency gate pins it. (§1.9)
- **A cache that changes resolution is mutable state** — values pure in `year`; `test:sampler-purity`. (§1.10)
- **A displayed rate must name its window** — surfaces quoting one physical rate ride ONE family; a mean motion fitted over a window shorter than a resonant inequality absorbs its phase slope. (§1.11)
- **Orbital quantities ride the μ-tier, spin quantities the H-tier** — the deep-time stretch of ANY heliocentric period is the ONE solar-mass law composed with the body's constant-GM N-body drift. (§1.12)
- **The secular law is not the rate of date** — the spin integration multiplies the composed ψ̇(t) by the eccentricity-of-date torque factor and J₂(t)/J₂₀, both 1 at J2000; `equinox-vs-vondrak.js` refuses to write if one is dropped. (§1.13)
- **The scene is the reference — and it needs its own instrument** — sample the scene twin with the exporter's own event definitions and read cumulative angles against TT; gate `scene-year-lengths.js`. (§1.14)
- **A term's amplitude is a function of the elements, not a constant** — derive over the window the rows are used in; test window independence on the COMPOSED function; a term with Σk ≠ ±1 stays a constant row with its window named. (§1.15)
- **A campaign recording hashes what it RUNS ON, or it goes stale unseen** — after a model change run the campaign generators plain even when the freshness gate passes; a declaration names the MODULES a tier runs on, never a shim that re-exports them nor only the chain that imports them (the lunar bank runs on `moon/month-chain` and had not named it). (§1.16)
- **A fit-window edge phase-locked to the lattice masquerades as physics** — check the edge/interior split before believing a phase-binned feature. (§1.17)
- **A structural list has ONE home** — grep for the literal list; a registry key carrying a "kept for X" exception IS the stale value. (§1.18)
- **The records run on the EMBEDDED coefficients, not the JSON** — after ANY fitter write: `constants:generate` FIRST, then the records. (§1.19)
- **A comb on H-divisors cannot carry a secular drift** — a timeline is the integral of the published rate of date, never a comb; a tolerance wide enough to pass a known gap cannot see it closing. (§1.20)
- **A number a doc cannot reproduce from an artifact gets written BY the script** (`npm run docs:tables`). (§1.21)
- **Two precession rates, two uses — name which one a line carries** (p₀ for the tropical year and the climatic-precession lines, ψ̇ᵢₙ for the obliquity family); a RECORD sees the pole rate's WINDOW MEAN, not the J2000 instant. (§1.22)
- **Run a fitter at its own fit commit before blaming the engine** — a fit's commit carries the fitter, its seed and its bounds. (§1.23)
- **A generator stopped between its two writes leaves a VALID-LOOKING artifact** the freshness gate cannot see — diff the artifact's KEYS against HEAD before a cascade. (§1.24)
- **"Placed by the engine every frame" does not cover what was aligned ONCE at init** — grep the top-level `matrixWorld` readers before deleting a pose; a WORLD rotation set against an ancestor's pose is valid only until that ancestor moves — pose ancestors first, in ONE pass. (§1.25)
- **A precession CONSTANT is not a precession RATE** — the composed law scales the constant α(t); the rate is α(t)·cos ε̄(t) on the cited mean obliquity of date; at a series seam the pole continues through n̂, never through its mean plane. (§1.26)
- **A mean series is anchored on its OWN mean, never on an osculating snapshot**, and a moving average of a rotating, curving vector is taken in the co-rotating frame as a local quadratic — a Cartesian boxcar is biased at every node. The swap gate is the external referee's sd on the whole span. (§1.27)
- **A frame term is attributed to the frame and carried by ONE function on every of-date longitude alike** — frozen inside a channel exponent it rides the wrong carrier, and a difference of two of-date longitudes is physical only when both carry the same frame term. (§1.28)
- **An integration step is chosen against the shortest period IN THE DOMAIN, not at the anchor** — the schedule has ONE home and is gated against a finer walk at the deep ages. A walk pure in its state can be BANKED; a walk with an accumulator cannot. A cumulative table is banked by a SEGMENTED association in both paths (prefix + within-segment sum), bit-identical by construction, never a tolerance between bank and no-bank. (§1.29)
- **A fitted line cluster is never extrapolated beyond its window** — window each regime (C¹ joins), carry no orbital term where no proxy exists, and reference a deep baseline to TODAY's state, never to a window mean. The deep obliquity VALUE is a band, never a value. (§1.30)
- **A clock has ONE age axis** — name the axis of every bridge; gate a tier's clock against ANOTHER tier's events, never its own (`scene-year-lengths` deep rows). A getter's fallback that keeps a surface plausible hides a refusal across the cited history's end. (§1.31)
- **An artifact that reads the coefficients it feeds is a LOOP** — a whole-file hash never settles; cut it at the SOURCE: record the quantity at its physical precision and pin ONE BLAS thread in a fitting script; a HAND fit inside the loop records its PRIMARIES so and is re-closed AFTER the cascade settles. (§1.32)
- **A scene has ONE navigable domain** — ONE home `time/navigable-domain`, every deep table built or banked to it. Attribute a screenshot's feature by headless reproduction, never by eye. (§1.33)
- **A drawn body and its certified ground point share ONE rotation angle** — the spin IS the tier's `gmstDegAtJD`; the gate reads it at an epoch the calibration never saw. A point projected radially from the axis's closest approach is a different point from where the axis pierces. (§1.34)
- **The scene's deep labels are UT-axis labels, not ages** — every physics read runs on TT = UT + ΔT, and deep ΔT is geological. **A seated walk is only as cheap as the farthest point asked for** — gate the DEEP end of every seat. A finder's step is the month OF DATE. (§1.35)
- **The UT clock counts SOLAR days, and a bridge is solved on the instant it lands on** — ONE position table (`phase/deep-calendar`), the UT Julian Day its TT instant minus the FULL ΔT, the inverse a Newton solve; a sampler asked outside the domain answers at the edge. **A year COUNT is not an age** — every label that feeds a physics read is the ENGINE's year; a convergence row reads ε as the CONE ANGLE from a state the integrator has not destroyed. (§1.36)
- **An integrand's year is its AXIS's year, an integrand's age is the age of the INSTANT, and a calendar label is not an age** — gate a clock's DERIVATIVES against the chain (`deep-clock-axes.js`); take a difference of Julian Days over a span with room; **a tolerance per cell adds up** — accept an exact fixed point at depth; **a gate's check must exercise what it names** — try a generator's write path on a SHORT span before its long run. (§1.37)
- **A measured family is shown only inside its window** — the scene's year evaluator carries the package's window rule in ONE place; a windowed row outside its window reads "—" with the window in its hover; the panel gate reads the live fields against the Node model at the same ENGINE year. A time step is converted to the epoch's position units at use, so every option is the SI duration its label names. (§1.38)
- **A cumulative integral has TWO axes — the time it counts over and the age it reads its integrand at**; a fallback that keeps a surface plausible hides a refusal better than a dash; gate the RATE of a rendered body against its period of date at the domain's edges. (§1.39)
- **A label is written on ONE clock in ONE format, and a year unit is a unit OF DATE** — the Date stays the civil calendar on UT everywhere; a second field counts the year OF DATE; the age in uniform time is its own read-only row. Every label is read off ONE instant rounded to the second; a test hook and a preset jump take the handler's guard; a step rewrites its strings itself; the per-year solves run in the ORBIT year. (§1.40)
- **A residual's SPECTRUM is a gate the tolerances cannot replace** (doc 112) — take a referee's known oscillation out before interpolating; name the event DEFINITION on both sides before reading a residual; read a smooth function of a sampled argument as its high harmonic; a secular completion is ONE series on named physics, never a polynomial; a regressor shared with the sampling is fitted jointly. (§1.41)
- **A ring near the equator does not precess the spin about the ecliptic pole** — inside the Laplace radius the lunar term carries the regime factor R(t) (ONE home `earth/laplace-plane`), the edge clock is the COUPLED spin–orbit precession; the third law holds EXACTLY inside the coupled solve, on the PHYSICAL angular momenta (a "convention gap" is a residual with its cause unnamed — decompose it); a solve inside a rate is paid by every integrator that reads it — the slow geometry rides a FIXED grid, the direct solve is the gate's instrument. (§1.42)
- **A fitted constant that IS a plane's tilt rides the plane** — Meeus's "flattening" latitude term is the Laplace plane's J2000 tilt; the series evaluates in the Moon's mean plane and composes into the ecliptic by the exact rotation (ONE home `moon/plane-of-date.cjs`); remove the anchor's first order before rotating; derive a quoted rate from the shipped function. (§1.43)
- **A scene draws ONE tilt** — the Moon's drawn plane rides the series' plane (ONE home `moon/plane-of-date`), the Earth's drawn axis follows the API's rule beyond the hybrid's ±10 Myr (ONE home `earth/scene-obliquity`); a year axis is tested where its quantities are not flat, and the gate reads the drawn geometry's two points, never one; a deep read at a NEW age is a seat and a walk, its beat band a lazy node table, never a per-frame instrument. (§1.44)
- **A fitted series carries its small parameters at the epoch it was fitted** — a term's lowest power of each small parameter follows from its ARGUMENT and is TESTED on the fitted amplitudes (ONE home `moon/solar-perturbation-scales`). An era change at the double's grain fails every ulp-exact gate: re-base with the reason, never widen. (§1.45)
- **The clock's grain is the eclipse instant's, and a leash is in the axis's unit** — the eclipse formula of date (`eclipse/formula.cjs`) agrees with the finders to the UT Julian Day's ulp at depth; the edge's eclipses are reproducible to the bridge's grain, never beyond; a slope is the analytic rate of date; a refused syzygy is skipped, never the end of a search. **A prose-length Planet Info value is a `wide` row.** (§1.46)
- **A backdrop has a frame and a provenance — measure it against the catalogue it shares the sky with** — the dome is a DERIVED star-suppressed copy of ESO's panorama (`build-sky-dome.js`), rotated through the SAME frame the catalogues sit on (ONE home `sky/galactic-frame`), mirrored for the inside view; the handedness check is the Magellanic Clouds. (§1.47)
- **A sky is a catalogue with a clock, and a referee's model is named before its tolerance** — ONE catalogue moved in the ENGINE year (`src/sky-of-date.js`), a backdrop at infinity in its own pass; the named stars are INTEGRATED on their Galactic orbits (ONE home `sky/galactic-orbits`), every integration CLAMPED at the handover; the IAU boundaries are B1875 lines on the ecliptic OF DATE; test the dev build too — it is another bundler mode. (§1.48)
- **The Moon's axial tilt of date is a Cassini state, not a composition — and a frozen figure cannot hold the early Moon** (ONE home `moon/cassini-state`; the early figure hydrostatic). **The Moon's origin is a tour chapter on its own scenario clock, never a computation** (ONE home `src/moon-origin-chapter.js`; the hand-off ONE home `moon/early-recession`); a stage is reviewed by headless screenshots of every phase. (§1.49)
- **A documented band is re-read at its SOURCE before it is explained** — a referee's transcription error is corrected with the predictions unmoved and said so; check conservation-tied rows against each other when entering them; a referee's rows have ONE home too (`test:literals` pins the panel twin). (§1.50)
- **The sidereal angle is the hour angle of the clock's own mean Sun** — Newcomb's definition on the model's own Sun table, the rate the published sidereal day of date, the frame referee Guinot's non-rotating origin; gate `gmst-of-date.js`. **A year accessor carries its axis in its name**: `time.engineYearFromJDUT` is the instant's year on the finders' axis, `sceneYearFromJDUT` the drawn frame's (UT + deltaTStart + the curve, 58.484 s later), `jdUTToPositionYear` the position's. (§1.51)
- **Two lists over one curve drift apart — a figure's markers are the ONE list, keyed, and a finder's edge margin is published beside it** (ONE home `climate/forward-extrema`, gate `test:climate-forward`). (§1.52)
- **A fit reads the EMBED and stamps the JSON** — the fitter refuses to write unless `constants:generate` reports the embed ≡ its JSON. **An age has ONE anchor**: Myr before J2000 = 2000.0 everywhere, fitter ≡ runtime by construction; a manual node is never planned by propagation. (§1.53)
- **A number on a page is not a source — a test's numbers are RECORDED by the instrument that measures them** (`dt-stack-withheld-era.js`); before quoting a website number anywhere, find the artifact that made it; where there is none, make one. (§1.54)
- **A key that is right for a RATIO and wrong as an ABSOLUTE line is recorded, never quoted — and the record says why** (the artifact's `physics_scope`, doc 109 §14). A layout change is accepted by MEASURING it against the previous PDF. (§1.55)
- **A pre-registered agreement rule that fails is a FINDING, recorded as such, and diagnosed from the outside in** — measure an instrument's resolution on the quantity BEFORE writing its tolerance; a cross-integrator rule reads both through ONE extractor; an implementation check compares the same quantity on the same instrument; a cross-runtime gate on a deep cycle COUNT judges the same INSTANT in the count's grain, never "the same first event". The real system's 405-kyr exponent is two-source (`w5-mass-exponents.js`, `w5-rebound-cross-check.js`). (§1.56)
- **A resolution rule is set on the axis it is read on, and a polynomial through p + 1 points is an interpolation** — a difference of two lines inherits their resolution times the line-to-beat ratio; a line is followed by its AMPLITUDE; **a parameter the physics fixes is not a parameter**; a quantity not stable between two windows is not a measurement at that window length; "inside the spread" at a rejected spread is not a pass. (§1.57)
- **A rendered registry value is a STRING, and a render rule's inverse has ONE home** — readers use `registryNumber` beside `typographicSign` (`tools/docs/model-values.mjs`); a render-rule change runs `npm run test:browser` before the push; "deployed" is read off `gh run list`, never off the push. (§1.58)
- **A channel's SIGN is read against a published computation of the same observable, never off the prose that names its mechanism — and an anchor at one instant does not fix a cycle's amplitude** — the GIA channel is the solid Earth's two-mode response to the ice LOAD (ONE home `climate/gia-channel`, the records behind J2000, the fitted ice response ahead), its slow mode SOLVED on the cited amplitude AND the GIA-only present rate, the solar tide the tide models' own cited deceleration (its share DERIVED, never an input); the GIA-only rate is the POSTERIOR of the satellite-minus-melt measure and the eclipse record's profile likelihood (`gia-rate-posterior.js`) — the ONE eclipse-constrained input, declared, the blind reading recorded; never a share and never a knob; gate `test:gia-channel`. (§1.59)
- **A drawn object has the unit of its OWN scene, a scene centred on a body has that body at its origin, and a cap is computed on the field the camera has** — the Galaxy from outside (`build-galaxy-disk.js`, an illustration) lives in its OWN parsec-unit scene; a pixel-sized sprite with a size floor carries CONSTANT light (`setDistanceDim`); a family of fits is drawn as fitted inside its range and continued by ONE common rule beyond it. (§1.60)
- **A backdrop's fade takes only what belongs to the backdrop, and a cross-fade between two drawings needs BOTH their brightness scales** — the nearest galaxies are planes at their cited distances riding the DOME's fade (`build-local-galaxies.js`, a STATIC manifest); **a photograph's object is cut at its MEASURED place, the plane placed at the cited one** — the generator measures each centroid and refuses on nothing found. (§1.61)
- **A map of measured positions is drawn where the photograph cannot show it — and said so** — the Galaxy's companions (`import-galactic-companions.js` → `public/input/galactic-companions.json`, ONE `THREE.Points`); gate `galactic-companions.js` recomputes every (l, b) by the CLASSICAL IAU rotation; a disrupted dwarf's anchor tolerance is its own size. (§1.62)
- **A scale on a frame scales everything mapped THROUGH that frame — a size is not a distance, and a skip rule names what it skips** — the Planets Size Boost lives on `rotationAxis.scale`; the Moon's geocentric vector is divided by the Earth frame's SET scale (a decomposed world scale is 1 ± ulp and moves every golden) before the matrix; the Sun is skipped by identity; gate `size-boost` drives the slider through its own pane input. (§1.63)
- **A record field a registry parses is an interface, and a generator's stamp carries every flag that selects what it writes** — change a parsed record string only with its parser and test the parser BEFORE the cascade (`values:package:write`, 2 s); a stamp without its `--window 2` left a node stale through a 14-h pass; a string is CONTENT for every declarer (a wording change re-ran both banks, 4.5 h). (§1.64)
- **A parallel-ray shadow is a CYLINDER — a drawn eclipse rides the cone the model computes** — the directional light's shadow map drew a 0.93 partial lunar eclipse as total (6,371 km against the umbra's 4,718 km at the Moon); the Moon's shade reads ONE home `eclipse/formula` `lunarShadowGeometry` in physical units, only behind the Earth on the axis; gate `lunar-eclipse-shade`. (§1.65)
- **A reference curve carries its own model — a residual against a smoothed record is judged in the record's σ, never in the curve's — and a referee is read at its newest vintage** — the fit's referee is the Addendum 2020 record with its OWN σ column (ONE home `morrison-2021-addendum-deltaT.json`, 2–3× tighter than the 2004 table; the 2016 spline stays a published curve for the L-5b diagnostics); a selection guard is written in σ units; the raw eclipse instruments judge the era. (§1.66)
- **A regressor that is the climate state has no forward** — the ice ahead of J2000 is Paillard's threshold model (ONE home `climate/ice-threshold-model`, the source's parameters); the records and the forecast's volume are read C¹; a cited course's shape numbers are SOLVED from the source's sentences, never typed (`climate/committed-melt`); **a diagnostic that runs on the model lives BESIDE the artifact it judges** (`nbody-secular-walk.json`); a settled hand fit is re-closed BEFORE the cascade. (§1.67)
- **A conservation law conserves a COMPONENT, and a scalar form is the dominant constituent's approximation** — the deep day rides the Earth–Moon system's VERTICAL angular momentum (ONE home `earth/day-length-law`: the reduced mass, the Sun-perturbed mean motion, the spin-dependent moment; the former scalar form the Laplace regime's SEED, the loop cut by iteration), tested ROW BY ROW on the tide models' per-constituent table; gate `test:lunar-braking`. (§1.68)
- **A ratio multiplied onto a day counts THAT day** — the sidereal day Y·d/(Y + 1) is the identity T/(Y + 1) only when Y = T/d on the SAME d; the composition rode a different day in three of its four homes (the package's mean-day Y, the registry tool's kinematic count, the panel's SI-day lines); ONE home `model/one-source-movement` `tropicalYearLodRealDays`, every surface a READ, the probe's `dayRows` pair the instrument. The Moon's solar shift is a·μ·T_M/Y with BOTH periods in seconds (`moon/month-chain`): the J2000 month's day count on the day of date read the Devonian month 97 s short. (§1.69)
- **A gate's finding is a failure or it is nothing** — a warning inside a green chain is unread (a comment edit in a shipped slice passed 40/40 as a ⚠ and failed the next chain as a stale version); a gate that judges history REFUSES a history it cannot read (a depth-1 checkout read every version as covered — CI blind on two pushes); `check:package-bumps`, ci.yml `fetch-depth: 0`. (§1.70)
- **A record's DIAGNOSTIC digits are not an input, and a loop's grain is set on its consumer's sensitivity** — a tier declares the embed that carries the values it runs on, never the fit record beside it (two banks re-ran on an R²'s sixth decimal); an embed carries only what is READ; a loop's round movement is MEASURED on a swapped vintage and the exporter prints the rows the next round flips (`t7-export-orbital-histories.mjs`). (§1.71)

### 1.1 `Verify at J2000: 0.0000″` is a tautology

Not validation — it re-evaluates at the anchor it derived from. It read
clean while a shipped formula was 0.2247″ off across 335,318 rows. Real
gate: shipped coefficients against rows the fit never saw, decomposed as
`RMS² = bias² + scatter²`.

### 1.2 Errors can cancel

Two rectangle-vs-integral bugs were equal and opposite; fixing either alone
sent a fit from ~5.6 min to 1162 min. If a fix makes an unrelated gate go
red, suspect a second compensating error before suspecting the new code.

### 1.3 Stability and a small formal SE are not evidence of correctness

An ill-conditioned regressor returned a rock-stable, tiny-SE, completely
wrong amplitude of 5.06 against a true value of 1.0.

### 1.4 Declination is blind to a longitude error at the solstices

And maximally sensitive at the equinoxes — the fastest way to classify a
discrepancy.

### 1.5 Capture a baseline before touching shared machinery

Two minutes; it has caught a 583.7″ regression.

### 1.6 The solar-measurements check is the window CSV

Step 6a2 (`npm run fit:6a2` → `data/02-solar-measurements-window.csv`,
−4000…+4000, ~48k rows, gitignored) + `npm run check:csv-smoke` (bit-exact
window compare, fail-proven; tools/fit/README Step 6a2) — regenerate it
whenever the engine's frame of date moves. The full compare is local-only and
25 min, and the CSV went 6.3 s stale at −3997 unseen (2026-11-06); since the
plan-32 follow-up `npm run check:csv-smoke:short` sits in `npm run check`
— one window around 2000 (1980..2020, ~10 s), bit-exact at 86 µs of JD, so a
Sun, frame or clock change in the era fails by name (the Sun's lunar-equation
correction read 15 s at 1993 the day it was added). Only a window containing
2000 is cheap: the exporter seeds at J2000 and chains outward, writing every
year on the way. SKIPs where the gitignored CSV is absent. The full-period file
(`data/02-solar-measurements.csv`, 160 MB, one row per year of the anchor
unit) is RETIRED and deleted: it was the C-4b-era campaign record, stale
against every later movement arc (measured SS@−997 off 2.9 h), and no gate
or fitter reads it. The exporter can still write one on demand (2 h 24 m).

### 1.7 The deep-time alignment campaign is complete — and the matched-pair rule

Engine ≡ CSV bit-exact AS OF ITS ERA (the claim is historically scoped:
that CSV was the C-4b-era record and the later movement arcs moved the
engine; Step 6a2 + check:csv-smoke are the living check), all sixteen
R-items closed, the cardinal-point fit (now Step 6d; "6c" in campaign-era
docs) at 0.26–0.29 min over ±270 kyr (Earth-frame) via the §10 derived form
+ edge-trim + the §10g quadrature-locked joint sidebands. Coefficients and
runtime evaluation form are a MATCHED PAIR — never ship one without the
other (~1162-minute-class error), and the pair includes the NUMERICS (the
campaign's ∫1/H trapezoid table was part of its pair). The cardinal-point
fit, its sidebands and that table were deleted at plan 09 step 7a — the
cardinal instants are the certified Sun's crossings; the matched-pair rule
stands for every fitted family that remains. Both campaign plans are
archived in `docs/archive/old-documents/` (untracked).

### 1.8 The braid law's counter-rotating sign is physics, not convention

The seasonal-asymmetry structure is COUNTER-rotating against the perihelion
phase; the co-rotating sense captures nothing (measured on the cardinal
record — the sign experiment, doc 99 "braid law"). The fitted sidebands that
carried it were deleted at plan 09 step 7a; any future cardinal-structure
term must keep the sign.

### 1.9 A purity freeze needs its pure twin

Freezing a mutable-global read to a J2000 const without wiring in the
epoch-aware f(Y) replacement silently freezes deep time (the solar-day panel
read 86400.006 where the model says 86400.156). The epoch-consistency gate
now pins the invariant; extend it when adding f(Y) evaluators.

### 1.10 A cache that changes resolution is mutable state

The one-source movement's grown grid replaced its 100-yr tier with the
1000/5000-yr one after any deep-time probe; rates read through it (±0.5-yr
central differences) became grid-segment averages — the anomalistic year
read +2.6 s, visit-order dependent, and 18 browser goldens were recorded
contaminated (exposed by the early-recorded "Fresh" twin of the same JD).
Per-tier routing + the fail-proven `test:sampler-purity` gate pin the
class: values pure in `year`. Since plan 24 the gate's third block pins the
spin-axis checkpoint bank as a seat, not a value: the banked instance and the
continuous walk read bit-identical nodes at −3, −137 and −498 Myr in either
visit order, on the engine binding and the package model alike (§1.29).

### 1.11 A displayed rate must name its window

The engine's ϖ̇ reads 11.544/11.616/11.624/11.696 ″/yr depending on
evaluator and stencil (100-kyr window mean / chain tangent / series
year-over-year / deep-mode tail); two panel surfaces showing different
windows of the same rate split 111,491 vs 111,570 yr. Surfaces quoting one
physical rate ride ONE family — the anomalistic takes the chain tangent the
Prec. cell shows (`computeApsidalTangentDegPerYr` — the ±150-yr tangent; its former name `computeApsidalSecularDegPerYr` left the API at @essrt/physics 24.0.0 — one home). Second
measured instance (C1): a mean motion FITTED over a window shorter than a
resonant inequality absorbs the inequality's local phase slope into the mean
term — the chain's 300-yr `windowElementRates` gave Neptune 164.71 yr where
the secular (2-kyr-boxcar) λ̇ matches JPL's 164.79; the period rows ride
the banked λ̇ channel, the split is banked as measurement
(`verdict.planetLamDot`).

### 1.12 Orbital quantities ride the μ-tier, spin quantities the H-tier

The retired device scaled planet periods by H(t)·mSY — mixing the recession
driver (Earth spin: precession, LOD) into an orbital quantity. The proper
deep-time stretch for ANY heliocentric period is the ONE Driver-2 solar-mass
law (planet-independence is exact at the two-body level), composed with the
body's own constant-GM N-body drift — Earth's D6 sidereal-year channel is
the pattern (`T(y) = massLossLaw(y)/lamDotRel(y)`, every factor ≡ 1 at
J2000).

### 1.13 The secular law is not the rate of date

The composed ψ̇(t) — leg 1's law, the clock T_p(t) — scales the J2000 rate
on the tidal history. The spin integration multiplies it by two factors of
date, both exactly 1 at J2000: the solar torque's (1 − e²)^(−3/2) at the
eccentricity OF DATE and J₂(t)/J₂₀ from the GIA channel (ONE home
`earth/deep-orbital-history` `alphaAtGeneral`; `climate/l1-orbital`
`j2RatioAt`). On the secular law alone the equinox lagged Vondrák 2011 by
27″ at −3000 — the Sun's whole ancient residual against Horizons — and the
obliquity drifted 80″ rms off La2004 over a million years: the solar-share
formula held e at J2000 (a purity freeze without its twin) and the
polar-moment channel was read on the length-of-day side only. The J₂ side
is scaled on the OBSERVED dJ₂/dt (`j2RateJ2000PerYr`), never through the
J₂→α factor of the length-of-day side. `tools/verify/equinox-vs-vondrak.js`
refuses to write if a factor is dropped.

### 1.14 The scene is the reference — and it needs its own instrument

Owner: "all calculations should match what we measure in the scene."
Sampling the Node scene twin at 16 epochs with the exporter's own event
definitions (2026-09) found three law-level slips the goldens could not see:
the tropical-year law read the equinox's PROJECTED J2000 longitude rate
where the mean longitude of date needs the general precession — the broken
angle through the node of the ecliptic of date (the literature's p_A; the
N-body L = Ω + ω + M is that angle) — equal at J2000 and parting with the
square of the ecliptic's tilt (0.05 s of year at ±4 kyr, ~1 s beyond
100 kyr, 5.9″ of Sun at −3000; `generalPrecessionLonDeg`); the precession
period was counted in TROPICAL years by the pair's beat and realised per
JULIAN year by the frame (26 ms of tropical year, 0.55 yr of period —
periods are now Julian years, and the year relations are rate-form with the
unit named); and the published anomalistic year rode the planet chain's
secular tangent where the scene's perihelion follows the series (3.3 s at
0 AD, 395 s at +25 kyr). The measurement discipline matters as much as the
finding: a per-event `dJD·360/(360 − dWA)` is not a sidereal year (±50 s of
equation-of-centre drift per cardinal type, ~150 s of lunar-equation timing
per event) — remove the planetary completion per event and read the
cumulative angle, four-cardinal mean, against TT. Gate:
`tools/verify/scene-year-lengths.js`. The inertial referee for the sidereal
law is DE441 in the fixed J2000 frame
(`tools/explore/sun-inertial-vs-de441.cjs`, on the DE441 vectors
`fetch-sun-inertial-de441.mjs` fetches): the λ̇ channel's 2-kyr boxcar
of per-step rates telescoped to the osculating longitude's endpoint
difference and left 0.1–0.3 s of node noise, which the Sun's longitude
integrated to +18…28″ at 4000–6500 — now a least-squares quadratic slope
over 10 kyr (rms 5.4″ over ±9000 yr, was 18.9″). The same referee read at
the channel's nine 2-kyr nodes (`lamdot-nodes-vs-de441.cjs`): banked minus
DE441-implied λ̇ within 13 ms rms, the implied values carrying the ~30 ms
long-period inequality residual.

### 1.15 A term's amplitude is a function of the elements, not a constant

And a degenerate basis will "fit" the wrong physics inside any one window.
The Sun's 1,783-yr long inequality shipped as a constant row (I2) that held
inside ±3000 yr and drifted 3.7″ beyond: it is first order in the
eccentricities, so its composed amplitude and phase ride e_X(t)·e^{iϖ_X(t)}
of Earth, Mars and Jupiter (D'Alembert: Σk_λ + Σj_ϖ = 0, the argument's
Σk = −1 gives +ϖ_X). The first D'Alembert cut used θ − ϖ_X — the wrong
sign — and still fitted ±9 kyr to 0.3″ with three near-collinear columns
carrying thousands of ″/e; the ±3100-vs-±9100 window test and a
sliding-window phase track exposed it (the line's period read 1848 yr
against the 1781-yr carrier, the sign that ϖ enters with a plus). With the
right sign the same basis clears the band to 0.05″ over ±20 kyr with a
window-independent composed amplitude. Rules: derive over the window the
rows will be used in; test window independence on the COMPOSED function,
not the coefficients; and a term with Σk ≠ ±1 (the 239-yr 8V−13E, fifth
order, resonant) is a cluster of lines — no single-ϖ form holds; it stays a
constant row with its window named.
`tools/explore/i3-long-period-dalembert.mjs`.

### 1.16 A campaign recording hashes what it runs on, or it goes stale unseen

The deep-eccentricity slope anchor (e338d1bd) moved the lunar-alignment
recording — per-century medians by 100–500 s, identified events 228 → 244 —
and nothing flagged it for four days: the lunar chain's eccentricity
channel, its arguments and the model assembly were not in the inputs block.
After a model change, run the campaign generators plain (the reproduction
check) even when the freshness gate passes.

The same class in a referee RECORD (plan 69, 2026-12-15): the zodiac
band's record (`data/zodiac-boundary-reference.json`, the scene's ecliptic
of date at seven epochs) was stamped with the boundary table's hash and the
model version only — outside the governed set, which keys on
`inputs.generator` + `inputs.files` — so the load-physics channel moved the
frame of date under it unseen (the −10 kyr equinox by 109″, the −1 Myr one by
6.1°: the channel's mean ellipticity over the Myr, §1.28) until the browser
gate's −10 kyr row read the record 1e-4° off. The recorder now stamps what
the frames run on (the table, the solver, the spin bank, the N-body series,
the embed, the model's slices) through `buildInputsBlock`, its command
`npm run record:zodiac` builds the bundle it drives, and the star-catalogue
gate reads the table's entry through the stamp's ONE parser; the cascade
plans the record after the banks (43 governed nodes).

The same class one import deeper (2026-12-30): the lunar cumulative bank's
five chains are keyed on the month chain's periods of date
(`model/lunar-theory.js` names them from `moonChain.*SecondsAtAge`), and the
bank declared `deltat/deep-time-chain.js`, which imports the month chain,
but not `moon/month-chain.cjs` itself — nor did the derived-Moon lab, whose
Laplace re-solve runs on the chain's solar forms. `modelSourceFiles()` is
the composer and the `model/` slices only; a `.cjs` module under
`packages/physics/src` is declared where a record's author named it. So a
month-chain edit alone (the solar shift's fix, §1.69) would have left the
2.9-h bank stale with the freshness gate green. The rule: a declaration
names the MODULE a tier runs on, never only the chain that imports it; both
generators declare the month chain now. The cascade that followed caught the
class a third time: `gmst-of-date.js` SEATS its model on the three banks and
declared none, so the planner ran it in round 1 before the banks and it wrote
its deep rate rows on an inconsistent state (a seat is bit-identical to the
walk only when the bank was walked on the same code; 3e-5° at 400 Ma) — its
own gate failed in the chain, and it declares the banks now. The class stays
open — a declaration built from the import closure (and the seat list) would
close it for every record.

The same class through a SHIM (plan 72, 2026-12-22): the orbital-history
exporter `tools/explore/t7-export-orbital-histories.mjs` (the Pleistocene
e, ε, e·sin ϖ and insolation rows the two ice fits are fitted on, forward
and backward) declared `tools/lib/deep-time.js` as the chain's proxy. The
shim only re-exports the package's chain, so its tokens did not move when
the chain's did: plan 71 B's day-length law and its hand re-close left the
records stale under HEAD — the backward ε off the model's own code by up to
0.028° at −5.03 Myr, 0.0073° inside the ice window, 0.00076° inside 1 Myr;
the forward ε by 1 × 10⁻⁴° at +1 Myr — and `check:artifacts` read 45/45,
because every declared hash still verified. The exporter surfaced only when
plan 72 C's edit to the shim planned it, and the refreshed rows moved the
lunar-alignment campaign's two residual means by 6 × 10⁻⁷ min, which
REFUSED. The exporter now declares the modules the tier runs on (the chain
assembly, the LOD/ΔT core and cycle stack, Layer 0, the day's law, the
composed precession, the Laplace regime, the Moon-distance history, the GIA
channel and the ice forecast, the embed and its two fitted inputs — 28
files where 8 were); the forecast → J₂ ratio → forward rows → ice fits →
embed loop it closes was converged BY HAND on its cheap nodes (two rounds)
before the one cascade, the hand fits re-closed after it bit-identical. The
rule: a declaration names the MODULES a tier runs on, never a shim that
re-exports them; after a chain change, a generator outside the cascade's
plan is run plain once, as the campaigns are.

### 1.17 A fit-window edge phase-locked to the lattice masquerades as physics

The "e(t)-minimum residual peak" was window-edge divergence — both bracket
ends sat at the same perihelion-of-date phase. Check the edge/interior
split before believing any phase-binned feature; the former cardinal-point
fitter edge-trimmed 8%/side for this reason.

### 1.18 A structural list has one home

The L1 divisor list lived in `milankovitch_climate_formula.py` — and in
twelve hard-coded copies (eight test scripts, the four variance-budget
scripts) that a ledger-driven re-run could not see, plus a registry key
whose note said "kept for the family table". When a structural set changes,
grep for the **literal list**, not for imports; a registry key carrying a
"kept for X" exception IS the stale value — fix the key, not its consumers.

### 1.19 The records run on the embedded coefficients, not the JSON

Step 7c writes `data/deltaT-4flag-fit.json`; every createModel consumer
(eclipse-audit, lunar-alignment, Sun-vs-Horizons, the hybrid verdict, the
series verdict) reads `packages/physics/src/constants/coefficients.js`.
Measured (v23.0): records recorded between a 7c write and the next
`npm run constants:generate` sat 0.6 s off the shipped physics with the
freshness gate green (it hashes the JSON). After ANY fitter write:
`constants:generate` FIRST, then the records. `test:constants` catches the
stale embed; it does not catch a record recorded on it.

### 1.20 A comb on H-divisors cannot carry a secular drift — three instances

**First (plan 09 step 3, measured).** The lunar arguments built their Sun
from 360° per mean solar year plus the closed-form integrals of the
year-length combs; that Sun sat 0.2° behind the IAU mean Sun at −2000 (the
comb's curvature is 60 % of the tropical year's real drift, which the
one-family law reproduces to 0.1 s), and the Moon's elongation argument
carried it as tens of arcseconds of ancient residual. The arguments now read
the ONE certified Sun (`model.sun.meanLongitudeDegAt`, the series' unwrapped
perihelion) — D within 15″ of Meeus at −2000, was 656″. Rule: a timeline is
the integral of the published rate of date, never a comb; and when a fitted
chain agrees with the record while one of its inputs is wrong, the other
inputs are compensating — check each input against its own referee. Also
measured on the way: the J2000 day length ω₀ is the SI day (86,400 s, the
day the IAU year inputs are stated in); the retired H/13 identity's
86,399.99968 s put a +0.32 ms/day bias into the raw ΔT integrand that the
fitted stack had to absorb (Espenak RMS 13.4 → 12.45 s once removed).

**Second (step 5c).** The month chain's tropical month, the sidereal day of
date, the equinox-of-date month partners and the lunar series' A3 argument
all counted the equinox's turn as 13 per H(t) — the unit is 13.011
precession periods, so every one ran 0.086 % slow on the precession; the
chain's J2000 tropical month sat 5.85 ms above the IAU input, and one turn
per T_p(t) lands within 0.1 ms of it. The month chain's "cycles per H ∝ H²"
of-date law (doc 99's lunar precession invariant) was the counter's
definition, not dynamics — retired; the of-date perigee/node are the count
compositions of the inertial chain. Rule: `13/H`, `H/13`, `N·(H/H₀)²` in a
physics formula is a device identity standing in for 1/T_p(t) — read the
composed period directly.

**Third (step 5d).** The deep chain's tropical year of date was
T_sid·(1 − 13/H(t)) — 1.04 s/yr slow at J2000 — and it was BOTH the deep
JD↔year calendar's integrand AND the lunar chain-cycle integrator's
seconds-per-year weight, so every lunar count carried a 3.2e-8 J2000 bias
(15° of deep Moon per 100 kyr, absorbed inside the rate anchors' taper,
visible beyond). The epoch-consistency gate's 0.002-d tolerance hid the
1 s/yr gap between the anchor chain and the one-family law; on T_p(t) the
two agree to 1e-11 d. A tolerance wide enough to pass a known device gap is
a gate that cannot see the gap closing — note what a tolerance covers.

### 1.21 A number a doc cannot reproduce from an artifact gets written by the script

Not re-derived in a generator. Two guesses at the §4.7 f_ice recipe gave
0.70 and 0.73 against the documented 0.77; the script's own recipe (stored
since) reproduces it exactly. Docs 92/97 result tables are now generated
blocks (`npm run docs:tables`) for the same reason.

### 1.22 Two precession rates, two uses — name which one a line carries

The general precession in longitude p₀ (50.288 ″/yr, the equinox along the
ecliptic of date — the tropical year, the climatic-precession lines p + gᵢ)
and the spin axis's inertial rate ψ̇ᵢₙ (50.385 in the shipped series-driven
configuration: the general rate plus the planetary mean the N-body
ecliptic's motion carries, +0.097 ≡ IAU's ψ_A − p_A — the hybrid obliquity
integration's self-anchor, the obliquity lines p + sᵢ, the obliquity beat;
La2004's precession frequency 50.476 sits 0.09 above it). The climate lines
carried p₀ for both families; the records flagged it (every LR04 window
wanted +0.2…+0.3 ″/yr, all of it in the obliquity family), the engine's own
self-anchor said the same, and the fix moved ten obliquity periods 0.3 %
(41.22 → 41.10 kyr). TRAP measured on the way: a bare `createModel()` (the
18-mode table) anchors the spin axis 0.18 ″/yr above p₀ where the shipped
series-driven model anchors 0.097 — derive line rates from the shipped
configuration (pass `secularSeriesArtifact`), the g₂-gap trap in a new
coat. Also measured: a clock-of-date "gain" that is really a frequency
offset (test with a constant-offset scan before believing a drift), and a
0.3 % period shift compounding to a different α(t) phase a million years out
(the ΔT stack's GIA term by tens of percent at deep time; the stack
re-closed, Step 7c).

**Second measurement (v23.0): a RECORD sees the pole rate's mean over its
own window, not the J2000 instant.** The dominant obliquity line of the
model's own ε(t) over the LR04 window sits at <!--v:obliqCycleRealizedFitLr04Years-->~40,938<!--/v--> yr (La2004's series:
40,900; the two agree at every window), not at the J2000 beat 41,098: the
pole turned faster in the past (tidal spin +0.06 ″/yr over 5 Myr, lower
mean obliquity +0.05, higher mean eccentricity +0.015 — the three of-date
factors the spin integration already multiplies), and the window mean
<!--v:spinAxisInertialRateMeanLr04ArcsecPerYr-->50.503<!--/v--> predicts the fitted period to 0.02 % (<!--v:obliqCycleRealizedLr04Years-->~40,945<!--/v-->). The records'
"+0.12…+0.20 ″/yr on the obliquity lines" was this mean. ONE home
`lunisolar.spinAxisInertialRateMeanArcsecPerYr` /
`obliquityPeriodRealizedYears`; the obliquity lines ride the LR04-window
mean (the stack's span is the window's one home); the J2000 beat stays as
the instantaneous limit; the hybrid verdict REFUSES if the ε(t) fit parts
from the window-mean prediction by 0.1 %. Compare like with like: a realized
period against a realized period (model vs La2004 0.05 %), never a J2000
beat against Laskar's long-window precession frequency 50.476. Measurement
discipline: a single-line periodogram or phase track inside a 1–2 Myr window
blends s₃ with its −18.30 ″/yr side line (Rayleigh) and reads 0.3 % short —
fit the full line set with ONE free p, and use ≥ 3 Myr. LOOP TRAP
(measured): the J₂(t)/J₂₀ factor is the ice-driven GIA channel, which rides
the climate formula's own post-MPT layer — a line rate that includes it
depends on its own fit (its window mean moved 1.4e-3 ″/yr across one refit,
a loop the freshness gate cannot close). The T1 exporter derives the LINE
rate with `ellipticity: false`; the published realized period and the
hybrid gate keep the full rate (1 yr of period apart).

### 1.23 Run a fitter at its own fit commit before blaming the engine

The banked regime block's note said plan 09 had moved the fitter under it;
`git archive` of the fit commit (node_modules wired, ~1 min) showed the
committed fitter had always produced today's candidate — the shipped block
came from an uncommitted same-day run, and its inputs had moved by parts per
billion. A fit's commit must carry the fitter, its seed and its bounds that
produced it (the matched pair includes the instrument). Plan 12 step 1.

### 1.24 A generator stopped between its two writes leaves a valid-looking artifact

(plan 12 option A, measured) `nbody-secular.js --write` writes the CORE
artifact first (the periodic-term pipeline bootstraps from it) and the
`periodicTerms` layer second, ~25 min later; stopped between the two,
`data/nbody-secular-frequencies.json` carried a fresh inputs block and no
periodic layer — `check:artifacts` PASSED, the cascade regenerated
secular-series, the constants embed, both eclipse records (REBASELINED on
it), the fixtures and the registry on the truncated chain, and only the API
gate's Mars ϖ(−3000) pin (313.23 → 312.92) caught it. After stopping ANY
generator, diff the artifact's KEYS against HEAD before running a cascade;
and never stop a generator to save a pass — generate the constants LAST and
run the cascade ONCE instead.

### 1.25 "Placed by the engine every frame" does not cover what was aligned once at init

Plan 11 step 4 deleted the scene scaffold's pose on the claim that every
frame of date is engine-placed — true for every per-frame reader, and the
star and constellation catalogs copied Earth's axis matrix once at module
init, before the first placement: the sky lost 23.44° of tilt and 68.23° of
equinox offset while every golden stayed bit-identical (goldens record
observables, which are frame-invariant). Before deleting a pose, grep the
top-level `matrixWorld` readers; gate the init-time alignments in the frame
they must sit in. The same holds for a visual that is NOT engine-placed and
rides a parent's pose: Earth's container quarter turn (the former
`whichSolsticeOrEquinox`, the wheel scaffold's 21-June start) was invisible
to every engine-placed frame — removing it moved 73 browser goldens at
≤ 1.2e-13 relative and nothing else — but the inclination-path loop under it
would have turned 90° with no gate noticing. The browser golden now pins that
group's local → world azimuth map (`inclPathWorldAzimuthDeg@local0/90`).

The converse trap (plan 27 step F, found by the perihelion-at-sun rows): a
WORLD rotation set against an ancestor's pose is valid only until that
ancestor moves. The planets' rotation axes were placed as world rotations in
the planet pass against their orbit container, and the container itself was
re-posed from the same elements of date AFTER that, in the loop's 10-Hz
block — in steady state the two agreed; on the frame the series landed the
container moved 6e-9 after the axis was placed, and with no frame following
(the step-F wake frames reordered the load) Saturn's pole read 1.3e-8 from
the channel's, and 7e-7 on the frame after every jump, until the next frame.
Pose ancestors first, in ONE pass, in dependency order
(`_chainPoseOrbitContainer` before `_chainPlacePlanetPole`); a 10-Hz updater
that moves a parent of an engine-placed child is the same bug waiting.

**Also measured (the same class in the browser's lunar arguments, plan 06 R5):** the Moon-argument factory's lazy normalisations — the obliquity carrier's (ε₀, C) and the self-measured rate anchors — initialised on the FIRST Moon evaluation, before the async secular-series artifact had landed, from the fallback ε, while every later call read the hybrid; the rendered Moon parted from the Node twin (which loads the artifact synchronously) by 0.27″ at year 0, 6.7″ at ±100 kyr and 100″ at −5.34 Myr, Lp, D, Mp and F shifted together and M untouched — the signature of a phase error in the mean longitude. A Node emulation of the race reproduced all five numbers to 0.001″. The artifact-landing block resets the factory, and the cross-engine gate carries Moon-series rows (browser fixture lon/lat/dist against the engine at the same JD, 0.002″ in-era / 0.02″ deep). Rule: anything a lazy initialisation derives from a flag- or artifact-dependent evaluator before the flag settles is re-derived when it does.

### 1.26 A precession constant is not a precession rate — and a seam kicks the pole through n̂, not through its mean plane

(plan 12 §8, measured) The composed lunisolar law scales the precession
CONSTANT α(t) — spin times the torque term. The RATE is α(t)·cos ε̄(t), and
the chain held cos ε̄ at its J2000 value at every epoch while the cited
history's own mean-obliquity column (23.25° at 0, 22.23° Devonian, 19.73° at
2.46 Ga) sat unread beside the distance it was reading. The factor is
1 − 2e-7 at 10 kyr and 1.0245 at 2.46 Ga: it closed the composed rate to
Farhat's own precession column (−2.0 % → +0.4 %) and moved every paleo
precession referee toward its source (the Mesoproterozoic gap −7.2 → −5.3 %,
halved, not closed). Rule: name which of the two a surface carries — the
hybrid obliquity integration and the realized pole-rate window mean take the
CONSTANT (their own ŝ·n̂ is the one cosine); T_p(t), the beat, the tropical
year of date and the referees take the RATE. Measured on the way: the
hybrid's ζ-mode tail beyond the series' ±10 Myr was anchored to the J2000
POINT and reached the span edges 1.6°/0.7° off the series; the mean
obliquity stepped +0.9°/+0.3° there and stayed stepped for 500 Myr. The
plan's hypothesis — anchor the tail on the series' MEAN plane — was tested
and is wrong for ε (step +0.74°/+0.57°): the pole follows n̂ adiabatically,
so a DISCONTINUITY in n̂ kicks ε permanently and the mean plane does not.
Joining the tail to the series at each seam (n̂ continuous) leaves
+0.09°/+0.13°. Test the hypothesis against the quantity that is wrong, not
against the quantity the hypothesis names.

### 1.27 A mean series anchored on an osculating snapshot carries the wobble's phase as a constant — and a Cartesian boxcar of a rotating vector is biased at every node

(plan 21, measured) The eclipse Sun needed a measured constant pair over the
one-source series (+70.08″ in ϖ, +5.81e-6 in e, derived as a 220-yr window
mean of osculating − chain and validated on the JPL Sun, 3.23″ → 1.59″) and
the TODO carried it as "a constant standing in for the planetary long-period
movement — derive the movement". Measured on the model's own 1PN runs over
±3 kyr, the movement in the 12 yr … 2 kyr band is 12″-equivalent rms in the
e-vector — 0.4″ on the Sun, below the floor — and the constant was two biases
of the series itself: its J2000 join rotated the whole 1-kyr-boxcar history
onto the dump's t = 0 OSCULATING sample (a point inside the 263″ 11.9-yr
Jupiter term), and the Cartesian boxcar of a vector rotating at 1161 ″/cy
with ė = −4.2e-5/cy sits low by e·(ϖ̇W)²/24 = 2.2e-6 and ë·W²/24 = 1.1e-6
with its direction off by ė·ϖ̇·W²/(12e) = −24″ at every node (the J2000 mean
of the same dump read e +0.6e-6/ϖ −14″ over 220 yr, −2.4e-6/−33″ over 1 kyr,
−12.3e-6/−92″ over 2 kyr against its t = 0 sample: a "mean" that moves with
the window is a filter bias, not a mean). The series was Simon 1994's mean
element in rate (1160.9 vs 1161.2 ″/cy), curvature and ė, and not in its
constant term. Rules: a mean series is anchored on its OWN mean, never on a
snapshot; a moving average of a rotating, curving vector is taken in the
co-rotating frame as a local quadratic (exact for the secular motion inside
the window), blended back to the Cartesian mean where the window turns fast
(e passing near zero); and the swap gate is the external referee's sd on the
whole span — the 1-kyr Cartesian node as the Sun's anchor doubled the modern
window's sd (0.78 → 1.60″), the co-rotating mean left it 0.048″ wide (the
curvature term), the local quadratic improved the ±3-kyr all-phase sd
(2.2575 → 2.2554″) and the cardinal instants (1.0076 → 1.0057 min) while the
modern window gave up 0.018″ — measured in plan 22 as a 0.04″-rms shift of the
Sun's elements (Δϖ −1.8″, Δe +1.1e-7 in 1970–2049) correlated with the existing
residual, not the in-between band (plan 21 had read it as the band's J2000
value: wrong in magnitude — re-read a hand attribution in both directions).
Found on the way: a
comment-only edit of a file the GOVERNED ΔT fit hashes
(`precession-composed.cjs`) flags that fit for a by-hand re-close — price a
header edit by the cascade's dry run before making it.

The equinox residual decomposed (plan 21 step 2, `equinox-vs-vondrak.js`):
the planetary precession is not a factor one can switch off — the integration
generates it from the moving ecliptic n̂(t) — so the decomposition is a VARIANT
that runs the shipped integration on the referee's own ecliptic (Vondrák's
P_A/Q_A as the ζ series). At −3000 the −7.87″ residual is −8.23″ lunisolar
and +0.36″ planetary (the planetary part ≤ 0.4″ at every epoch of ±3 kyr):
the model's N-body ecliptic is not the cause. Inside ±1 kyr the model is
within 0.17″ of the IAU 2006 (P03) polynomials and the two referees agree to
0.06″; beyond it Vondrák is a fit to La93, which carries no secular J₂
change, joined to P03, whose J₂ rate is −3e-11/yr — the observed modern total,
the 20th-century melt included, held constant — against the model's
pre-industrial GIA-only −4.5e-11/yr since plan 69 (the retired channel's
−2.7e-11 was the observed total): the difference integrates to 2.4″ over
2.5 kyr, the gate's inner class since then 3.0″ (0.62″ on the retired
channel) — part of the curvature is the referee's seam. The same seam in
right ascension: the sidereal gate's frame referee (`gmst-of-date.js` row 1,
GMST − ERA against Capitaine 2003 eq. 42) reads −1.78″ at AD 0 and −2.06″ at
−135 on the load-physics channel (−0.09″ and −0.10″ on the retired one; −6.4″
at −3000 where it read +8.3″), its audit-window class 3″ since then and its
plant 5″. The obliquity row
splits the same way: La2004 holds the dynamical ellipticity constant, so the
law WITHOUT the ellipticity of date is the like-for-like comparison (10.0″ rms
over the last Myr, class 20″), and the full model's 121″ (the retired channel:
15″) is the ice-age correction La2004 lacks — the channel's mean ellipticity
over the Myr is −0.054 %, inside Farhat, Laskar & Boué 2022's [−0.031, −0.055] %,
a precession-phase shift of ~7° over the Myr, class 250″. Pre-registered
reading "≤ 2″ planetary → lunisolar, no model change" taken; the model stays
on its own J₂ rate. Rule: when the quantity
in question is generated by geometry rather than by a coefficient, decompose
by swapping the geometry's INPUT for the referee's, not by looking for a
switch.

The second look (plan 22) swapped two more inputs. P03's constant J₂ rate
(−3e-11/yr) in place of the GIA channel moves the −3000 residual to −7.01″
(0.86″) and makes the deep obliquity meaningless (La2004 rms 136″ over
−200..0 kyr, 1790″ over −1000..0 — a constant rate extrapolated a million
years); the composed torque period held at J2000 (the tidal and lunar factors
off) moves it to −8.12″ (0.25″) and costs 52″ of deep obliquity. The GIA J₂
factor is near-linear over ±3 kyr (1.28e-4 at −3000, 5.3e-5 at 0, −2.4e-5 at
+3000). With the planetary part at +0.36″ the whole J₂ history contributes
+16.4″ and the solar torque at the eccentricity of date +3.9″ (the record's
"ellipticity only" and "solar torque only" columns against the secular law's
−28.15″); the −7″ that remains is the difference between the model's J₂
history — anchored on the observed satellite J₂ rate, shaped by glacial
rebound, constrained through the LOD/ΔT record — and a referee whose
long-term part (La93) has no J₂ change and whose near part (P03) has a
constant rate: a doctrine gap of the same class as the J₂ term itself, and
no observation reaches the equinox at the 10″ level 3,000 years ago. Recorded
as a theory-vs-theory tension with its parts named. Three more follow-ups
closed by measurement in the same step with NO change: the ζ series on the
de-rotated quadratic worsens the equinox (−12.5″ at −3000, −4.4″ at 0 AD —
ζ passes through zero at J2000, where the Cartesian mean is right) though the
deep obliquity improves (14.8 → 11.9″ rms); the ζ anchor on the series' own
node moves the referees 0.01″; the planets' 4-kyr series on the quadratic
passes the 0.9–4.3-kyr inequalities the window suppresses (Uranus 1.6°,
Neptune 2.6° in ϖ) while the Cartesian filter's own bias is 1e-4 on
Mercury's e and ≤ 1e-6 elsewhere.

### 1.28 A frame term frozen inside a channel exponent rides the wrong carrier — and the frame-free arguments inherit whichever argument carries the frame alone

**Measured** (plan 23, 2026-10-27). The lunar perigee and node of date ride
the solar-eccentricity channel rate(t) = rate₀·[g(e_E)/g₀]^s with the
Meeus-effective exponents s_ϖ 2.407 / s_Ω 1.018 — the values that
reproduce Meeus's of-date T² exactly. Each of those T² contains the
equinox's own acceleration (the general precession's T² term, 1.111″/cy²
Lieske), so the effective exponents carry a frame share that has nothing to
do with Earth's eccentricity: ~3 % of s. The mean longitude L′ carried the
frame differently — the model's own precession of date, `pFix`, with the
obliquity carrier normalized to Lieske's total. Two consequences, neither
visible to a gate: (1) M′ = L′ − ϖ and F = L′ − Ω, frame-free by physics,
inherited L′'s pFix uncancelled beyond the window — 0.27° at ±3 kyr
(compensated in the window by the frame shares to 0.006″/cy²), 2.47° at
10 kyr, 4.6–5.0° at ±20 kyr, 9.3° at −200 kyr, 38.8° at −1 Myr: 0.22° of
lunar latitude at 10 kyr, 3° at 1 Myr, eclipse geometry wrong by half a
lunar diameter at 10 kyr — recorded in doc 66 as "display-class", which the
measurement contradicts; (2) ϖ and Ω carried 3 % of the eccentricity
channel's own excursion (hundreds of degrees over the 100-kyr e-cycle) as a
spurious frame wobble, tens of degrees at 25 kyr. The lunar campaign stack
is validated inside ±3 kyr and sees neither. **The rule:** a frame
bookkeeping term is attributed to the frame and carried by ONE function on
every of-date longitude alike; a difference of two of-date longitudes is a
physical quantity only when both carry the same frame term. **The
construction:** the physical pair derived from the effective one by the T²
identity (2.4798 / 0.8660 on the Lieske input; the lab's pure-gravity
values are 2.486 / 0.880), pFix on all three longitudes, and the remainder
(Lieske's share minus pFix's measured in-window T², 1.069″/cy²) on the
obliquity carrier as L′ already does, so every argument's T² stays
Meeus-exact. **The window change:** M′ −6″ / F −9″ around 0 AD, +76″ / +57″
at −3000 (8″ of lunar longitude, 16 s of eclipse time), zero on L′, D and
M; a first construction with the frame on the obliquity alone read −33″ at
−3000 — the carrier's curvature, not the exponents — and was dropped. The
gate: `create-model-parity`'s counterfactual (+1″/yr on the dynamical
precession moves L′, ϖ, Ω and leaves M′/F within 1e-3″ to −1 Myr — the
1e-3″ is two ULPs of a 1e8-degree composition) and the closed-form row on
the derived pair. Doc 66's "0.658″/cy², 60 % of Lieske's" for pFix's T² was
stale against the code (1.069, 96 %).

**The follow-up the panel found** (the owner's Node Regression reading, same
day): notches at every multiple of 2,000 years. The arguments' bounded
carriers were, inside ±250 kyr, a single Simpson from J2000 to T whose node
count stepped with the span, so the accumulated error jumped there — 0.3–6″
on the obliquity carrier, 10–15″ on the planetary one at ±6 and ±22 kyr —
invisible on L′'s rate and a 0.5-d notch on the node period once the
remainder rode Ω. **The rule it adds:** an integral read at many endpoints is
a cumulative table from the anchor with a fixed cell, never a whole-span
quadrature whose node count depends on the endpoint — the value may be
accurate at every T and its rate still jumps where N changes, and a
derivative-reading surface (a period panel, a rate gate) sees the jump the
value-reading surfaces hid. All three carriers now ride one table (100-yr
cells to ±250 kyr); the plotted span's 378 notches became none; L′ moved
≤ 1.2″ inside ±3 kyr and up to 42″ at −1 Myr (the removed kinks; doc 109
§23.5). The chain-cycle counts' own 1-kyr tier beyond ±250 kyr showed the
same class as a ±0.3-d sawtooth per cell on the node period — its linear
read made each count's rate piecewise constant, and the of-date node is a
SMALL difference of two large counts (13.4 − 13.37 cycles/yr), so a slope
step of 1e-6 of either count landed fully on it; that tier now reads a
3-point Simpson over the partial cell (three integrand evaluations per read;
`chain-cycles/index.cjs`), 102 kinks over −300…−240 kyr → none; the dense
10-yr grid's linear read, 100× smaller in step and below every reader, stays
byte-identical.

### 1.29 A step converged where it was measured is not converged where the period shrinks — and a walk that is pure in its state can be banked, never a walk that accumulates

**Measured** (plan 24, 2026-10-27). The spin-axis walk's RK4 step was a fixed
250 yr, chosen when the hybrid was banked over ±1 Myr and converged there.
The torque period it integrates shortens from 25,772 yr at J2000 to 21,029
at 500 Ma, 12,036 at 2.5 Ga, 4,903 at 3.5 Ga and 598 yr at 4.4 Ga, so the
same step went from a hundred samples per cycle to two. Against a 50-yr walk
of the identical law the obliquity parted by 0.8″ at 5 Ma, 6.3″ at 25 Ma,
318″ at 100 Ma, 440″ at 500 Ma, 1,159″ at 1 Ga, 7,121″ at 2.46 Ga, and at
4 Ga the axis had collapsed onto the orbit normal (ε 0.07°); the equinox
phase by 101″ at 5 Ma, 1° at 25 Ma, 9° at 100 Ma. No gate saw it: the verdict
scores ±1 Myr, the paleo anchors read the precession RATE (the composed law,
not the walk), and the 2.46-Ga obliquity-period fork is a pre-registered
prediction with no datum yet. The 50-yr walk is converged (0.10″ / 10″ at
100 Ma against 10 yr). **The rule:** an integration step is chosen against
the shortest period IN THE DOMAIN, not at the anchor — state the steps per
period at the far edge, and gate the schedule against a finer walk at the
deep ages, not where the record happens to be. **The construction:** the
step schedule in one home (5 yr inside ±50 kyr; beyond, the largest divisor
of 1,000 up to 50 yr with ≥ 100 steps per period, per 1,000-yr cell), which
makes the walk to genesis 88 million steps (~15 min) — affordable once, not
per jump. Hence the bank: the walk is pure in (ŝ, t) (a node from the state
alone, nothing accumulates, the J2000 anchor an exact state), so its state
every 250 kyr is a seat a runtime resumes from and reaches the SAME nodes
bit-exactly — proven on the record (seat-and-resume per 20th checkpoint) and
on both Node twins (`test:sampler-purity` bank row, −3/−137/−498 Myr, with
and without the bank, both visit orders). The tell for whether a walk can be
banked: does a stored state plus the step rule reproduce the next stored
state bit-for-bit? A walk that carries an accumulator, a cached rate or a
grid-dependent phase cannot be (doc 111 §1.10's class), and banking it would
ship two models. The first ε read at −400 Myr: ~200 s from J2000 in the
browser at the converged step, ≤ 2 s seated (`test:perf`'s absolute row —
absolute, because a missing bank would hide behind the ratio form). **What
the seat does NOT buy, measured:** the full scene jump to −400 Myr still
takes ~220 s headless (84 s in Node) with the bank landed — the lunar
cumulative tables (the chain-cycle counts' 1-kyr coarse tier, the three
carriers) integrate from J2000 to the target and read ε/e at every cell, so
the sampler needs nodes over the WHOLE span and the walk is paid anyway; a
seat helps a point read, never a cumulative integral. The remedy is the
TODO's original clause — bank the cumulative sums beside the spin states, so
a deep table starts at the nearest checkpoint's value — with its own
question (a seeded running sum is not bit-identical to the contiguous one;
the deep lunar phase is a 1e-11 quantity in any case). The rule: price a
"the jump is now fast" claim on the FULL jump, not on the quantity the bank
holds, and gate the one the bank guarantees.

**The cumulative-integral corollary (plan 25).** A seat helps a point read,
never a cumulative integral: the lunar tables integrate from J2000 and read
the integrand at every cell, so with the spin bank seated a deep lunar read
still cost 0.21 s per Myr (84 s at −400 Myr). Banking a cumulative sum has
its own identity question — a seeded running sum is a DIFFERENT association
of the same cells and not bit-identical to the contiguous one. **The rule:**
give the table a segmented association in BOTH paths (within-segment sums
from zero, segment prefixes kept apart, a value = prefix + partial), so the
bank supplies exactly the prefixes the runtime would compute itself and
bank and no-bank are bit-identical by construction; price the one-time
association change (here 1–2 ULP of the cycle count beyond ±250 kyr, 0.016″
of lunar longitude at −3 Myr, nothing inside the dense tier) and record it,
rather than gating a tolerance between two paths that would then be two
models. Measured after: 84 s → 2.9 s at −400 Myr in Node (the dense
±250-kyr grid build, ~1.9 s, is the pre-existing floor of every deep read).
**Its cross-runtime corollary:** "bit-identical" holds within one runtime; a
seat's sanity check that compares a banked value with the runtime's own
must be a relative one, because the browser's V8 and Node's differ at the
last bit (the cross-engine finding above) — the first browser run with both
banks landed still took 215 s at −400 Myr, every lunar seat silently refused
by a bit-exact check of the dense-edge value; at a 1e-9 bound the five chain
counts and the planetary carrier seated (their edges agree to the last bit)
and the obliquity carrier still did not (2.4e-9: its integrand is a
difference of nearly equal obliquities, which amplifies ε's last-bit split),
116 s. The bound is 1e-7 (a counterfactual's class is ≥ 1e-6) and the perf
gate now asserts that every seat TOOK, by name — a refused seat is a
full-span walk and must fail loudly, not hide in a time. The browser tier's
profiler, not a gate, found the first case: the perf row read the number,
the CPU profile named the walk under `computeObliquityEarth`; the seat
diagnostic (`lunarSeatStatus`) named the table. The third case needed an
UNMINIFIED bundle to name its caller: with every seat taking, a 102-s walk
still ran AFTER the jump, in the render loop's lighting update, through the
browser's eclipse finders — which held the `frameworkSunDeps` of the model
instance alive when they were created and were never rebuilt when a bank
landed (the tier model was). **The rule it adds:** every holder of a model
instance's surface is rebuilt on an artifact landing, not only the instance;
grep the captures (`_tierUmbraModel.`) when adding a landing handler. And the
Sun's mean-longitude table (100-yr cells over the whole span) was the next
10 s — seated the same way (plan 26).

**The second measurement the bank made possible — convergence is not
prediction.** Two bank runs in one cascade, on the two sides of the climate
refit the converged walk itself caused (the obliquity-band L1 periods moved
0.6–1.2 ppm, so the GIA J₂(t)/J₂₀ differs by 1.4e-6 at 100 Ma between the
sets), differ by 135″ in ε at 100 Ma, 401″ at 500 Ma, 1.8° at 2.46 Ga and
127° of equinox phase there — a thousand times the step's convergence. **The
rule:** a converged integration of a given α(t) is not a converged VALUE;
state the sensitivity of the deep quantity to its inputs' class (here 1e-6 in
the precession constant → 135″ at 100 Ma) beside the step convergence, and
say beyond which age the input class dominates (~10 Myr here, where the
sensitivity passes 1″). The two runs are the measurement; a single run would
have shipped the bit-exact gates and never seen it.

**Three latent defects the same change exposed, all measured and fixed in
it.** (i) A seat exactly AT a checkpoint that is also a grid node took no
step, so the seat's node was never stored and `at()` threw "outside the
built range" — test bank code at ALIGNED epochs. (ii) The package slice
mapped the engine year to an age with `startmodelYear` (2000.5) where its
own `yearToTMa`, tools/lib and the browser use 2000 — a 1e-6″ twin split in ε
at −100 kyr, invisible until the bank walked by one twin had to seat the
other bit-exactly (`test:sampler-purity` block 3). (iii) The cross-engine
gate's in-era solstice rows (2 ULP of the JD) read 1.5–11.5 ULP apart at
−4000/−2000 once the constants moved: the hybrid's K_LUNI self-anchor divides
a one-year equinox-longitude difference (0.0139°) by itself, amplifying the
runtimes' last-bit Math differences (7 of 120 canaries differ between
HeadlessChrome 151 and Node 22) to a ~1e-12 relative rate, which 84° of
walked precession at −4000 turns into 1e-10 d; the row's tolerance then named
it (16 ULP), the mechanism being pre-plan-06 and the constants' move merely
re-rolling the roundings. After plan 71 B's cascade the −4000 winter solstice
read 560 ULP (1.4 ms) apart, the summer one 21 ULP, the TT bridge identical in
both runtimes to the 0.1 µs: the cardinal secant's residual criterion (1e-10°,
0.36 µas) sits BELOW the Sun-longitude function's resolution there — a
staircase of 3.35-µas steps on 0.08-ms plateaus, one ulp of the quantity it
rides, the same grain on main — so the iteration converges only by luck and
otherwise runs its 40 steps and lands where the last-bit roundings send it,
plateaus apart (§1.57's class: a criterion finer than the axis it is read on).
The solver's criterion is now SET ON THE FUNCTION'S GRAIN (plan 71's rider,
with the year laws' one-home collapse in the same cascade): the solve
measures the grain at its seed — the smallest doubling step k·ulp(JD) at
which the apparent-Sun longitude changes, 1 ulp (0.04 ms, 1.8 µas) at J2000,
4 ulp (0.01 ms, 1.7 µas) at −4000, 1 ulp of 0.6–5 ms (27–215 µas) at −100 kyr
to −1 Myr — and stops when the residual is within one angular step of it or
the next secant step is smaller than the plateau; before, the fixed 1e-10°
(0.36 µas) sat below one ulp everywhere, met by luck at two of eight probe
epochs and the 40 steps exhausted at the other six (measured). **Gate
`test:cardinal-solver`** (`packages/physics/test/cardinal-solver.test.mjs`;
fail-proven: `ESSRT_CARDINAL_PLANT=1` hands the solve a grain 1000× coarser
than measured and the on-grain rows fail): at nine epochs × four types the
solve converges before its bound, lands within two angular steps of the grain
the test measures itself at the landing, four seeds land within 16 plateaus,
the same seed is bit-identical, and `cardinal.jdNearUT` ≡ the detail's
landing. Re-measured on the cross-engine probes after the change: every
in-era solstice instant lands ≤ 2 ULP of the JD apart in the two runtimes
(the −25,000 autumn equinox and the −2000 winter solstice at 2), the year
lengths ≤ 5 ULP of the JD (the −4000 autumn equinox), the rest bit-exact —
inside the self-anchor class, so the row's tolerance returns to the 16 ULP
that named it, the 1024 of the luck-landed solve gone.

---

### 1.30 A fitted line cluster is never extrapolated beyond its window — and a baseline is referenced to TODAY's state, not to a window mean

**Measured** (plan 26, 2026-10-28). The GIA channel read the post-MPT L1 set
(28 lines fitted on 0–1,000 kyr of LR04, R² 0.785 there) at every epoch.
Scored on the other LR04 windows with each window's own mean removed: R²
−26.1 and −26.3, rms 1.5 ‰ against a 0.3-‰ record — the closely spaced lines
(29.0/29.6/29.8 kyr; 94.9–105 kyr) fit the window by cancellation and
de-phase beyond it; the channel's J₂ excursion read 1.7·10⁻⁴ inside the
window and 6.9–7.5·10⁻⁴ beyond, at random phase. The other regimes behave
the same way outside theirs (iNHG–MPT: 0.48 at home, −3.2 / −6.9 away). **The
rule:** a fitted harmonic set is a description of its window; applied
elsewhere it is noise with the record's units, however bounded it looks
inside — window it (C¹ joins), and where no proxy exists carry no orbital
term. **The second finding, the same change:** the deep baseline was first
written as "the inventory's metres below ZERO", and zero was the regime's
window mean, not today's interglacial ice state — the Antarctic-only era read
as MORE ice than today (−7.8·10⁻⁶ instead of +2.0·10⁻⁵). A baseline relative
to the present is referenced to the present's value of the oscillation it
joins (`todayPermil`), so that the deep state is "today's ice minus what was
absent". **Measured consequences:** the era moves 3·10⁻⁹ (the 405-kyr line,
not ice, left the proxy: 24 m/‰ against ~67 for every orbital band), the
Quaternary ≤ 1.7·10⁻⁶, the deep state sits at +1.74·10⁻⁴ before the
Antarctic glaciation and +2.0·10⁻⁵ after it; the deep obliquity's VALUE
moves by degrees (its sensitivity, 450″ per 10⁻⁶ at 100 Ma, is the reason it
is served as a band — §1.29).

**Also measured:** the GIA channel's post-MPT line set scored R² −26 on the older LR04 windows and oscillated at ±7e-4 at random phase for the whole deep past; the Antarctic-only era read as more ice than today when the baseline was a window mean. Plan 55's renderer (doc 113, written from the package's AST) met two traps of its own class: a trailing `//` comment belongs to the line it ends, not to the next declaration (it had become `NAVIGABLE_FUTURE_YEARS`'s doc line until the parser demanded an own-line comment), and a renderer comment that named a plan step was retired vocabulary on a presentation file (`check-vocabulary`'s plan-step label) — a generated doc inherits every word of the code it reads, so the code's comments are surfaces too.

### 1.31 A clock has ONE age axis — a third one hides from every gate that rides it

**Measured** (the A-section review, 2026-11-01). The scene-year-lengths gate,
run at ±100 kyr and ±1 Myr instead of its −4000/+10,000, found every level
exact (RA ≤ 0.23″, the solstice declination against ε 10⁻⁸″, e 2·10⁻⁷, the
perihelion 1.5″, the published cardinal instants ≤ 6 s) and all three measured
years — sidereal, tropical AND anomalistic — long by ONE common amount:
+0.18 s at −1 Myr, +0.05 at −100 kyr, +0.005 at −25 kyr, +0.08 at +1 Myr.
Three years with different physics sharing one offset is the time axis, not
the orbit. Ruled out by measurement: the Sun's mean-longitude table (≡ the
law to 3 ms at every epoch), the gate's own age mapping (0.03 s), every
bridge's rate (the scene's, the package's `jdTTFromUT`, the epoch section —
all within 1 ms/yr of each other). Synthetic crossings pinned it: events of
the mean-longitude table matched the laws everywhere; events of the eclipse
tier's longitude reproduced the gate exactly. **The cause:** the eclipse
tier's ΔT (`frameworkDeltaTSecondsAtJD`, the clock of the certified Sun the
scene displays and the finders search on) read its age off a LINEAR count of
365.2422-d years from the model start, while the Moon, the frame, the
besselian tier and the scene bridge read the CALENDAR decimal year — 365.25-d
years before 1582. Two age axes 2.14·10⁻⁵ apart: 0.04 yr at −3000, 21 yr at
−1 Myr, 9,000 yr at −400 Myr, times the ΔT rate — the certified Sun sat 1.2 s
of TT from the Moon at −3000, 108 s (4.4″) at −25 kyr, 1.9 d (1.9°) at −1 Myr,
850 yr at −400 Myr. In the era below every referee (the canon floor is 20 min);
at depth a Sun on its own clock against the Moon and the planets, and a deep
eclipse list searched with it. **Why no gate saw it:** every deep Sun check
was a tautology on that axis — the published cardinal instants, the RA at the
cardinals and the perihelion level compare the eclipse tier's Sun with itself
or with the frame its longitude is defined in; the era rows of the one gate
that measures against the LAWS sit where the gap is a millisecond. **The
fix:** one ΔT — `frameworkDeltaTSecondsAtJD` computed directly on the
calendar age, and the UT→TT bridge, the finders and the besselian dependency
all read it (never recovered as a JD difference: two JDs near 2.4 million
subtract to 1e-5 s of round-off, which broke the bit-exact parity pin on the
first cut), the audit's referee reads the model's bridge, and the gate
carries the deep rows (±100 kyr, ±1 Myr; the
four-cardinal estimator's floor of ~0.04 s at e = 0.05 named in its
tolerance). The Node twin `frameworkDeltaT` keeps the snapshot's linear count
— `tools/lib/deep-time.js` is a hashed input of the N-body series — and is no
longer a finder axis anywhere. **The rule:** a model has as many clocks as it
has age mappings; name the axis of every bridge at the boundary (the three
year axes of plan 06 — calendar, engine, SI-tropical count — are three
CLOCKS when a ΔT reads them), and gate a tier's clock against another tier's
events, never against its own.

A fourth clock surfaced in plan 27 step F, from a screenshot: the Moon beside
a focused Earth lit from a direction unrelated to the Sun at the genesis,
while the Earth's own shader (the rendered Sun's direction every frame) was
right and a focused Moon was right. The directional light's Earth-focused
rebuild (the shadow map's in-era precision: `updateSunlightForPlanet`) reads
the Sun's longitude through the browser's eclipse finders, whose `_eclDeltaT`
still read `meanDeltaTSecondsAtAge` at the age of the UT day's CIVIL label —
the clock every other browser read had left for the bridge. Measured, the
light against the true Sun → Earth direction: ≤ 0.003° to year 1000, 0.017°
at −100 kyr, 167.6° at −10 Myr, 25.3° at −100 Myr, 107.9° at −1 Gyr, 80.5° at
the genesis — a sub-year error in the longitude's argument is a random
direction. `_eclDeltaT` now reads the scene's one bridge
(`_sceneDeltaTSeconds`, the function `_sceneJdTT` is built on): ≤ 0.006° at
every epoch; in the era the two clocks part by milliseconds, so 74 browser
golden rows moved at ≤ 4e-7 relative (the `dtFw@` rows by −4.7 ms, the
ancient eclipse magnitudes by 4e-7, the umbra ground points by 4e-6°) and
were re-recorded with this reason.

A fifth, from the next screenshot (the first eclipse after the genesis): the
certified umbra ring 49° (5,485 km) from the Moon's rendered shadow, labelled
partial where the rendered geometry is central. The lunar series' distance of
date (`moon/series.cjs fullDistanceKm` — the finders, the shadow radii, the
besselian ground point, the API's `distanceKmAtJD`) read the cited Earth–Moon
history at an age on the SI-LINEAR axis, 365.2422-d years from the model
start, while the navigable domain, the bridge and every other physics read run
on the ENGINE age (Julian years from J2000.0 on the TT instant). The two part
by 2.14e-5 of the span — 95 kyr at the genesis — so the series' age crossed
the history's end inside the navigable domain (which stops 15 kyr before it on
the engine axis): the history refused, and the getter's fallback answered with
the J2000 constant in the package (the eclipse tier's Moon at 366,681 km
where the rendered one sat at 37,834) and with the epoch-mutable global in the
browser — right by accident, which is why the browser's own finder read the
right distance and only the package-placed ring was off. The three getters
(package, browser, tools-lib — the matched triple) now read the history at the
engine age with bit-identical arithmetic; measured after: the tier's Moon
37,834 km, the umbra 1,560 km, the penumbra 1,916 km, γ 0.08. In the era the
age moves by 0.47 yr at J2000 (the chain's 2000.0 anchor against the former
2000.5 model start) and 2.14e-5 of the span beyond: 1.8 cm of Moon distance at
J2000, 2.4 mm at −3000 — the certified instants at their microsecond floor,
re-baselined with this reason. The rule holds its shape: a fallback that
answers a refused age with a CONSTANT hides the refusal; inside the domain a
refusal must not be reachable, and beyond it the answer must say so.

A sixth, the same day, from the Predictions panel's cardinal rows at the
genesis: the panel seeded the finder with the displayed year's calendar
midpoint handed over as a UT instant. Beyond the label seam that calendar JD
is the TT instant, 2.3 Gyr of days from the scene's UT axis, and the bridge
maps it as a UT label to 3.35 Ga — so the rows showed that epoch's crossings
(157 UT days apart, a 633-day "year"), the next-year seed was +365.2422 days
where a UT day is a solar day of date (1,430 in the genesis year), and the
Date rows printed the civil date of the UT count. The scene-year → engine-year
map, the Orbit Analysis paper's cardinal dates and month longitudes and the
report/analemma date strings carried the same pattern. The rule in its third
form: a CALENDAR JD is a UT instant only inside the seam; every seed and every
label goes through the one mapping the Date field uses. Still open in the
finder itself: its Newton step is the J2000 rate per UT day, 3.7× too large at
the genesis (0.2° of residual after 20 steps) — the slope of date, with the
next model-slice edit.

**Also measured:** the browser's eclipse tier kept a civil-label ΔT of its own until plan 27 step F, and the Earth-focused light read the Sun's longitude through it — the Moon beside a focused Earth lit from a random direction at deep time (168° at −10 Myr), exact in the era. The lunar series read the cited distance history at the SI-linear age, 95 kyr past the engine age at the genesis, where the getter's fallback hid the refusal behind a constant (the eclipse tier's Moon at 366,681 km, the rendered one at 37,834; the umbra ring 49° off).

**A seventh (plan 74 E, 2026-12-22), two "engine year" conventions in two
homes, both correct for their readers and 58.484 s apart.** The scene's TT is
UT + (deltaTStart + the calendar's curve) — the browser's `_sceneJdTT` /
`_engineYearTT` and the Node twin's `_osmYearForJD` compose it from the fit's
anchor and the package calendar's bridge. The package's own
`time.engineYearFromJDUT` and its lunar theory's `jdTTFromUT` add the CURVE
alone — the eclipse finders' certified axis, which the series' truncated forms
ride by design. Measured on sixteen UT JDs from the Babylonian era to −5 Myr
(scratch `scene-graph-e-measure.cjs`): the two years differ by exactly
deltaTStart at every one (58.4840 s; 58.4867 s at −5 Myr, the curve's own
grain), so the twin keeps its own composition and does not bind to the
surface's function. The rule's fourth form: a function named for THE engine
year states which ΔT it adds; the surface's JSDoc names the finder axis and
the gap, and since plan 74 H the package publishes the scene's clock as its
own named pair, `time.sceneJdTTFromJDUT` / `time.sceneYearFromJDUT`
(@essrt/physics 33.1.0), which the Node twin binds; the browser's `_sceneJdTT`
/ `_engineYearTT` are the same ops and bind on their next edit.

### 1.32 An artifact that reads the coefficients it feeds is a loop — cut it at the source, never declare it

**Measured** (the vocabulary cascade, 2026-11-01, first read as a run-to-run
non-reproducibility). The T1 export's realized pole rate over the LR04
window — the rate the obliquity lines carry — was recorded at three values
across three cascades on identical declared inputs: 50.519061940870934,
…87394, …87398 ″/yr. Every link proved deterministic: three Node processes
reproduce the mean bit-for-bit; the Python climate export reproduces itself
bit-for-bit on a fixed thread count. **The cause:** the forcing-only mean
reads the climate formula's coefficients — through the GIA α(t) channel in
the LOD of date that scales the composed torque rate (the ellipticity switch
leaves the J₂ factor out of the PRODUCT, not α(t) out of ω(t)) — and those
coefficients are what the lines it feeds come back as, through the embed.
Each recorded value was computed on a different embed; the artifact was
fresh by hash and stale by value, because the coefficients are not in its
inputs block. The loop's gain, measured on the scratchpad twins: 3·10⁻¹² ″/yr
into the rate moves 698 coefficients by at most 1.7·10⁻¹³ (linearly: 10⁻⁹ →
7.4·10⁻¹¹, 10⁻⁶ → 7.4·10⁻⁸), which comes back as 4·10⁻¹⁴ in the rate — 0.013
per pass, convergent, but each pass is a by-hand ΔT re-close (deltaTStart by
a few µs) and a campaign re-baseline for nothing physical. A second hazard
found on the way: the export's ridge solve is BLAS-thread-count dependent —
one thread against sixteen moves 109 coefficients at 10⁻¹⁴ relative on
identical inputs, so a regeneration on another machine moved the governed
hash while every input hash stayed fresh. **Why not declare the
dependency:** the freshness gate hashes whole file bytes; an artifact
declaring the coefficients it feeds is re-stamped after every export,
re-stales the lines, re-stales the export, and never settles. **The fix:**
the rate is recorded at its physical precision — one 500-yr step of window
edge is worth 8·10⁻⁶ ″/yr, the step itself 7·10⁻⁶, the loop ≤ 3·10⁻¹²; 10⁻⁹
sits between, so one cascade reaches the fixed point by construction (the
exporter prints the raw value and its distance to the nearest rounding
boundary, and says so when that distance is within the loop's jitter); and
the two climate scripts pin ONE BLAS thread before numpy loads. **The rule:**
a governed artifact's inputs are what it READS, including the embed it reads
through `createModel`; when what it reads is what it feeds, the loop is cut
at the source by recording the quantity at its physical precision, never by
declaring the input and never by a tolerance downstream.

**Also measured:** three recorded values on identical declared inputs, each a different embed, gain 0.013 per pass and a by-hand ΔT re-close per pass; the loop is cut by recording the quantity at its physical precision (1e-9 ″/yr against a window edge worth 8e-6) and by pinning ONE BLAS thread in a fitting script (1 vs 16 threads: 1e-14 on identical inputs).

**Also measured (plan 69 C, 2026-12-15) — the same loop through the
forecast.** The GIA channel's forecast closed a second loop through the
same embed: the forward orbital histories
(`data/model-orbital-histories-forward.json`, the T7 export's rows ahead of
J2000) are the forcing the ice-response fit runs on and the forecast
artifact embeds, and the channel's forecast moves the precession of date
those rows are computed on. The cascade ran the loop twice before it was
seen — the REBOUND cross-check 2.2 h each pass, re-staled through the
series' verdict rows. On identical declared inputs the forward rows moved
per pass ε 1.4·10⁻¹¹° → 1.5·10⁻¹³°, ϖ 9.8·10⁻¹⁰° → 1.4·10⁻¹²°, e·sin ϖ
6.6·10⁻¹³ → 5.9·10⁻¹⁶, the insolations 6.4·10⁻¹⁰ → 2.9·10⁻¹² W/m² (gain
0.001–0.01; e does not move; the fit's shipped set does not move, its
forward band 5·10⁻⁹ ‰), each pass re-staling the two banks (3.5 h) and the
by-hand ΔT re-close. The cut, as above: the exporter records every column
at its physical precision (e 10⁻⁹, ε 10⁻⁶°, ϖ 10⁻⁵°, e·sin ϖ 10⁻⁸, the
insolations 10⁻⁵ W/m² — four to six orders below the model's accuracy, the
obliquity vs La2004 0.034° RMS over the last Myr, five orders above the
jitter) and prints each column's nearest rounding boundary against ten
times the measured jitter; the fixed point was reached at the second export
(the first carried the rounded rows into the embed) and held bit-exactly on
a further iteration. The embed stays undeclared by the exporter.

**Also measured (plan 69's close-out, 2026-12-16) — the loop's HAND node.**
The exporter's cut settled every AUTOMATIC node, and the loop still turned:
the ΔT joint fit is a by-hand node INSIDE it (ΔT fit → `coefficients.js` →
the LOD and precession of date → the orbital histories → the ice-response
fit → the forecast artifact → the GIA channel ahead of J2000 → the ΔT fit,
which reads data to 2017). Re-closed on the settled cascade, the fit wrote
values identical at the eighth digit — and its raw doubles moved: the anchor
by 24 µs (59.26208 → 59.26206 s), which moved ϖ by 0.063° at −5.3 Myr, ε by
1.2·10⁻³°, e·sin ϖ by 5.8·10⁻⁵ at depth (the forward rows ϖ 3.7·10⁻³°,
e·sin ϖ 2.7·10⁻⁶), the ice fit's intercept by 10⁻⁵ (4.90575 → 4.90580),
and the ΔT pair was stale again — a gain of ~10⁻³ per turn that never
reaches bit-identity on raw doubles, each turn re-staling both banks
(6.5 h). The cut, as above, at the fitter: the coefficient vector and every
seconds-valued field are RECORDED at 1 ms, χ²_red at 10⁻⁴ (the sweep moves
the anchor 2–5 s per 0.1 ms of USNO LOD — the grain is three orders below
the fit's own resolution), every other written field is DERIVED from the
recorded primaries, and the print names the nearest rounding boundary
against ten times the measured turn. A plain re-run on identical physics
must then write identical content — the proof of the fixed point. The
lesson beside it: a hand fit inside a cascade loop is re-closed AFTER the
cascade settles, never before — re-closed first, its embed re-ran the
series and the second integrator (2.2 h) a third time.

### 1.33 A scene has ONE navigable domain — three tables with three edges, and a line–sphere root without its sign

**Measured** (the owner's lunar-eclipse view at −2 Gyr, 2026-11-01, reproduced
headlessly). One screenshot, four defects:

1. **The umbra ground point had no side check.** `eclipse/besselian.cjs
   umbraGroundAt` intersects the Sun→Moon line with the ellipsoid and took the
   near root unconditionally; at a lunar eclipse the Earth lies BEFORE the Moon
   on that line, both roots are negative and the near one is the sunlit face.
   The always-on umbra disc and its halo drew the Moon's umbra there at every
   lunar eclipse, era included (2025-09-07 total: 8°S 101°W; the owner's
   event: 42°N 126°W) — the "penumbra" ring in the picture. The scene's
   closest-approach twin (`umbraNASAConventionAtJd`) had the same blind spot.
   Fix: a negative root is no hit (`s < 0` → null; `t_closest < 0` → null).
   The scene re-learned it once: the footprint shader's fallback (the near
   intersection while the tier refuses, meant for γ at 1) took the root
   without its sign and painted a solar umbra on the sunlit face 1.3 days
   after a total lunar eclipse at the genesis (the owner, JD
   −2469702431722.98); `updateUmbraDisc` now hides the cap unless the axis's
   foot lies ahead of the Moon, and the browser golden pins the cap's state
   at two full Moons and two solar eclipses (`umbraCap.visible@*`).
   No solar event moves; the audit re-stamps.
2. **Two clocks beyond ±500 Myr.** The engines' cumulative position tables
   (JD ↔ scene position, 10-kyr cells) spanned ±500 Myr. Beyond the edge
   `posFromJD` ran its within-cell Newton solve off the grid (one trapezoid
   from the edge cell) while `jdFromPos` fell back to a linear J2000-year
   count: the scene sat 44 kyr off at −700 Myr and 817 kyr off at −2 Gyr
   (requested JD −730,229,465,119.25, panel −729,931,065,878.58). A jump "to
   an eclipse" beyond ±500 Myr showed a random lunar phase — the big soft
   dark disc in the picture is the Moon's shadow-map penumbra at that random,
   near-new-moon instant, not an eclipse feature.
3. **The rendered Moon carried a(t)/a₀ twice.** `moon/series.cjs
   fullDistanceKm` scales the two-term distance by the recession at the
   series' TT date (the one home); both scene twins multiplied by a(t)/a₀
   again (`_meeusDistKm = _sr.distKm * _aRatio`). Measured identity: scene =
   series × a(t)/a₀ to 1 km at −5.34 Myr and 3 km at −400 Myr; the series'
   own 60-day mean at −400 Myr is 370,040 km against the cited 368,396.
   Invisible in the era (0.05 % at −5 Myr), 4.3 % at −400 Myr, 14 % at −2 Gyr;
   no gate read the Moon's distance at depth.
4. **The jump was the unbanked carriers.** With both banks seated at −2 Gyr the
   spin walk cost 0.02 s and the Moon's longitude 298 s in Node, 490 s in
   Chromium: the lunar cumulative bank stopped at ±600 Myr and the two bounded
   Lp carriers (`moon/arguments.cjs makeDeepCarrier`) integrated ε over the
   remaining 1.4 Gyr at 0.21 s per Myr (the chains' Simpson fallback is cheap);
   a second model instance of that walk ran Node out of heap.

**The cause behind 2 and 4:** three tables had three edges — the position
tables ±500 Myr, the lunar bank ±600 Myr, the spin bank −4,425/+1,000 Myr —
and nothing named the one domain the scene can be taken to. **The fix:** ONE
home, `@essrt/physics time/navigable-domain` (−4,425 Myr, the last spin
checkpoint inside the cited Earth–Moon history; +1,000 Myr, the charts'
range), read by both position tables, the chain and carrier caps, the lunar
bank generator (now asymmetric, like the domain) and the spin bank generator.
The Node twin's table over the whole domain builds in 0.38 s and closes the
round trip to 1e-7 yr at −4.4 Gyr. The MODEL's validity stays ±500 Myr: the
domain is where the scene can be looked at, not where the model is certified
(the deep lunar phase is reproducible, not converged; the deep obliquity is a
band). **The rule:** every table a deep jump reads is built or banked to the
SAME named domain; beyond a table's edge the two directions of a round trip
must share one extrapolation or refuse; and a screenshot's feature is
attributed by reproduction (the headless harness, `__test__.jumpJD`), never by
eye — the ring was a solar umbra, the disc a shadow map, and neither was the
eclipse.

### 1.34 A drawn body and its certified ground point share ONE rotation angle — two conventions agree only where both were calibrated

**The observation.** At a solar eclipse near −2 Gyr (JD −730,229,465,078.06)
the certified umbra ring sat about 90° of longitude east of the Moon's
rendered shadow. The lunar-eclipse view of §1.33 had just been fixed; this was
a different defect.

**The measurement.** The scene spun the Earth by the scaffold rule
`rotation.y = rotationSpeed × pos + phase` — a fixed number of sidereal turns
per TROPICAL YEAR OF DATE (`pos` counts the year-of-date integral) plus a
fitted half-day phase anchor — about the engine-placed pole of date, from the
equinox of date. The certified umbra (and the observer tier, the eclipse
audit, the API) maps its hit vector to a longitude with the tier's
`computeGmstDeg(jdUT)` — linear in UT days plus the IAU T² term. Two Earth
rotation angles, read against each other in Node (the Node twin's `posFromJD`
is the browser's, gate-identical):

| epoch | scene − tier | of which the IAU T² term | of which the year-of-date axis |
|---|---|---|---|
| 2024-04-08 (the eclipse) | +0.008° | 0 | +0.008° |
| −3000 | −1.28° | 0.97° | −0.31° |
| −100 kyr | −162° | 28° | −134° |
| −1 Myr | −57° | 273° | −144° |
| −400 Myr | −13° | 240° | −133° |
| −2 Gyr (the owner's JD) | +95° | 270° | +6° |

Two drifts, both random-phase beyond ~100 kyr: the tier's T² term (the IAU
precession-in-RA polynomial — 0.97° at −3000, inside the audit's ground-km
calibration, 270° at −2 Gyr where it means nothing) and the scene's
turns-per-year rule against the tier's turns-per-UT-day (the year of date
holds a different number of days: 7.8 % at the Devonian). The era's 0.008°
(2 s of rotation) was the phase anchor's residual — calibrated at six modern
eclipses and gated nowhere beyond them.

**A false lead, measured on the way.** The scene-relative diagnostic
`umbraNASAConventionAtJd` projects the shadow axis's CLOSEST-APPROACH point
radially to the surface; at γ = 0.34 that is 60°N 163°E where the axis
PIERCES the surface at 25°N 104°W (NASA's greatest-eclipse coordinates are
the piercing point). Its γ is right; its latitude/longitude are a different
point, 93° from the shadow at the 2024 eclipse — not a frame error, a
definition. The snapshot goldens pin it as a scene-chain regression probe,
nothing reads it as a position.

**The fix.** ONE home: the scene's Earth spin IS the tier's GMST at the scene's
UT JD (`createModel().eclipse.gmstDegAtJD`, `GMST = 270° + rotation.y` under
the chart Greenwich-at-−X in the axis basis [ŝ×ĝ, ŝ, ĝ]); the scaffold rate,
the phase anchor and the J2000 sidereal-day constant are deleted. The drawn
Earth and the certified ground point now agree by construction at every JD;
in the era the scene moved by its 0.008° residual (the snapshot goldens'
scene-chain rows re-recorded). The epoch-consistency gate reads the spin
through the frame probe after a jump and pins it to the tier's GMST at the
2024 eclipse and at −700 Myr (1e-9°). **The T² term was the one polynomial
left in deep time; §1.51 replaced it** — the sidereal angle is the mean Sun's,
on the model's own Sun table, and the model's frames of date reproduce the IAU
2006 precession in right ascension to 0.1″ with nothing fitted.
**The rule:** a body drawn from one convention and a point placed on it from
another are aligned only where both were calibrated; the angle that maps a
hit vector to a longitude has ONE home, and the gate reads it at an epoch the
calibration never saw.

### 1.35 The Earth–Moon genesis is not where the label says — the scene's deep clock, a tier span that overshot its bank, and a finder stepping the wrong month

**The request.** Show the first solar eclipse after the Earth–Moon genesis
(the cited history's end, 4,429 Ma) from the eclipse panel, with its umbra and
penumbra. The search from the navigable domain's edge found nothing, and
measuring why found three things.

**(a) The scene's deep clock is split.** The scene's Julian Day is UT (the
calendar date, the Earth's spin, the finders' axis); its position table counts
that UT day count in SI-day years (`meanTropicalYearDaysAtAge`), and so does
every label the position feeds (the Date, the Predictions panel's age). Every
physics read adds ΔT and runs on TT. In the era ΔT is seconds; at deep time it
is the accumulated difference between solar days and SI days, itself
geological:

| labelled epoch (UT axis) | ΔT | TT age the physics draws |
|---|---|---|
| −1 Myr | 123 yr | 1.000 Ma |
| −2 Gyr (the owner's eclipse) | 341 Myr | 1.66 Ga |
| −4.425 Gyr (the position table's edge) | 1.34 Gyr | 3.08 Ga |

Confirmed on the Moon: at the −2 Gyr label the rendered Moon's 61-day mean
distance is 335,614 km — the cited history at 1.66 Ga (335,222), not at 2.0 Ga
(329,626) — while the Predictions row reads the labelled age. At the position
edge the scene shows the 3.08-Ga system; the genesis (TT 4,425 Ma) lies beyond
the navigable domain. A second symptom follows from the same mislabel: the
ΔT bridge takes the LABELLED age (`_sceneJdTT` reads the calendar year of the
UT JD), whose LOD is the 4.4-Ga one, so one Julian Day of the scene advances
0.27 day of physics at the edge — the Sun moves 0.3°/d, the Moon 5.5°/d, and
a search of 400 scene days covers 108 physical days. **Open, a design
decision:** the position table integrates the year in solar days of date
(`meanYearInDaysAtAge` — the Predictions panel's own "LOD days" row), so the
UT day count's year equals the TT age; the era is unchanged to 1e-8; beyond it
every position-labelled surface relabels by ΔT and the deep goldens re-record;
a gate pins the scene's labelled age against the age the Moon series reads.
Until then the deep labels are stated as UT-axis labels, not ages.

**(b) A tier span that overshot its bank — the deep jump's slow half.** The
scene's deep sampler walked the one-source movement to its TIER span,
`_hybridTierSpan(need)` = 1.25 × a need already 1.25 × |t|: for every query
beyond |t| = 2.83 Gyr that span passed the spin bank's deepest checkpoint
(−4,425 Myr) and the walk ran unseated from there (the package's own rule
walks to two grid nodes past the query). Measured on a fresh page (the hook
`earthObliquityHybridAt`): 0.06 s at −2.8 Gyr, 63 s at −2.9 Gyr, 33 s more at
−3.0 Gyr, 130 s for the first jump near the position edge — with the bank
complete and seated, Node reading the same ages in 0.03 s. The fix is the
package's rule; the values are bit-identical (23.3075929° at −2.9 Gyr before
and after); the reads are 0.06 s, the edge jump 0.8 s, the −2 Gyr jump 2.1 s.
The perf gate's row 0b′ reads ε at −4.4 Gyr on a fresh page (≤ 5 s absolute,
the 63-s class far above it). **The rule:** a walk that seats on a bank is
only as cheap as the farthest point it is asked for — a tier's growth factor
is a request for that point; gate the DEEP end of every seat, not only the
first bank epoch.

**(c) A finder stepping the wrong month.** `findSolarEclipsesInRange` steps a
60th of the J2000 synodic month; at the genesis the month is 0.9 days. The
finder takes an optional step (`opts.stepDays`), every era caller unchanged
and bit-identical; `eclipse.firstSolarEclipseAfterJD(jdStart)` scans with the
synodic month OF DATE from the deep-time chain, and
`eclipse.shadowRadiiAtJD` gives the Besselian l₁/l₂ on the fundamental plane
(2024-04-08: umbra 65 km, penumbra 3,418 km; at the 3.08-Ga system the
position edge shows: umbra 267 km, penumbra 3,215 km, the Moon at 321,469 km).
The genesis search itself waits on (a): a first eclipse found "after the
edge" today is the first eclipse of the 3.08-Ga system, 445 scene days in.

### 1.36 One deep clock — the UT clock counts solar days, and a bridge solved on the label is a bridge solved on the wrong instant

**What plan 27 step A measured first (A1).** The chain's deep ΔT is a Simpson
integral of the LOD history whose integrand was `(86400 − LOD) × yearS / 86400`
— SI days per year. The UT clock counts SOLAR days: a year of date holds
`yearS / LOD` of them, and ΔT grows by `86400 − LOD` per solar day, so the
integrand is `(86400 − LOD) × yearS / LOD`. The two are one in the era and
part at depth exactly as 86400/LOD does; the node cap (1,024 Simpson nodes)
costs nothing — the capped and a 1-kyr Simpson of the same integrand agree to
five digits at every age:

| age | shipped ΔT (yr) | exact integral (yr) | exact / shipped |
|---|---|---|---|
| 1 Ma | 123.39 | 123.40 | 1.0002 |
| 400 Ma | 1.874e7 | 2.003e7 | 1.069 |
| 2 Ga | 3.414e8 | 4.313e8 | 1.263 |
| 3.08 Ga | 6.720e8 | 9.097e8 | 1.354 |
| 4.425 Ga (the genesis) | 1.345e9 | 2.321e9 | 1.726 |

The position table rebuilt on solar days of date (§1.35 (a)'s candidate)
reproduces the exact integral to four digits — the two are the same integral.
The era differs by 2e-8 (the LOD day is 86,400.002 s).

**The design, and what the measurements rejected on the way.** The scene's
coordinate stays a tropical-year count of date (every scaffold motion is
`speed × pos` per tropical year). Its TT instant is the position table (SI days
per tropical year of date — the former twins' table, now ONE home in
`phase/deep-calendar`, normalised, analytic partial cell, built and read under
the SHIPPED α: the α-reference pin (`withLatticeAlpha`) moves the J2000 day by 3.7 ms and the era's UT
count by 32 s in 24 years; the former twins built unpinned, 1.65 d apart from a
pinned build at −400 Myr). The UT Julian Day — the solar-day count the UT clock
keeps, the day the scene navigates and labels by — is that instant minus the
engine's FULL ΔT, and a UT→year read solves that bridge implicitly. A second
table of solar days per year, measured and rejected: it counts the MEAN day, so
its UT axis parts from the civil one by the fitted era corrections (24 s in 24
years, 1.3 h at −3000). The bridge has TWO ages, named: the raw integral is a
function of the physical (TT) age the UT count has reached; the fitted era
corrections (the Bond/Hallstatt/Jose cycles, the resonator) were fitted on the
civil calendar year of the UT count and keep it (`meanDeltaTSecondsAtAges(tMaRaw,
tMaCorrections)`); the raw age is read on the civil axis too (the proleptic
Julian count before 1582, the engine's Julian-year axis to a constant 12.5 days
— 1 s of raw integral at −3000 if read on the other, nothing at depth). The
implicit solve is a Newton step with slope 86,400/LOD (solar days per SI day of
date): the fixed point diverges where the UT clock outruns TT by more than 2×,
beyond ~1 Gyr (−8e6 yr at −2 Gyr, +4e9 yr at the edge), and the inverse slope
overshoots (measured both); it starts from the civil label's reading inside the
era and from the table's deepest instant beyond it, where the label's age is
outside the chain's domain (the UT count of 4.4 Ga of TT reads 6.7 Ga).

**The raw integral itself.** A Newton solve calls the raw integral a dozen
times per bridge read, and the chain's per-call Simpson cost 26 ms at the edge
(1,024 nodes over 4.4 Gyr of LOD history, each node an α(t) read): the first
gate run with it sat 18 minutes in one deep jump's finder scans. Its accuracy
was uneven too — the node count `max(32, 10·T)` put 31-kyr nodes on a megayear:
4e-5 of ΔT (two days) at −1 Myr, 3e-6 (6 kyr) at the genesis, while the era
read 1e-10. The raw integral is now a lazily grown cumulative table: 100-yr
cells to ±1 Myr, 10-kyr cells beyond, per-cell Simpson with its midpoint,
read in O(1) with a Simpson over the partial cell — 3e-9 of ΔT at 24 yr
(80 ns), 3e-8 at 300 yr, ≤ 1e-9 everywhere beyond, against a 1-yr/1-kyr
Simpson; 0.04–0.08 ms per bridge call at any depth, the table to the genesis
built in 0.3 s. One 10-kyr cell everywhere was measured first and rejected: the
GIA channel's 20-kyr lines modulate the integrand, and a single quadratic over
10 kyr read 341 s at −10 kyr (1e-3). The difference of the two position tables
(SI days minus solar days) was measured and rejected as the integral's home
too: two trapezoid tables' residues do not cancel (1.9 s at 24 yr, 2e4 s by
10 kyr). The governed ΔT fit, re-closed on the new raw integral, moved its
coefficients inside their 1e-6 noise (deltaTStart by 51 µs). The era
campaigns, which refuse on any divergence, were re-baselined at the bridge's
floor and nowhere else: the eclipse audit's full-precision mean residuals by
18 µs (lunar, on 1,214 s) and 23 µs (solar, on 664 s) with every rounded row,
count and centerline reproduced; the lunar alignment's canon geometry by 4 and
5 µs; the canon recall by one event of ~12,000 across the tight threshold
(9,868 → 9,869) and one era's signed median by 0.01 min — the bridge's 72 ms
at −3000 rounding through a boundary. The N-body series re-stamped
bit-identically.

**The result.** The era bridge moves by 4e-7 s today, 5 ms at −135, 72 ms at
−3000 — the label's own ΔT, the §1.31 class at its floor. The deep labels now
mean the age the physics draws: the −2 Gyr label renders the 2.0-Ga system,
the edge the 4.42-Ga one; round trips close to the double's resolution at
every depth; the scene's Earth makes the year's own number of turns per year
of date. The Date and Time beyond ±3,000 yr of J2000 were put on the civil
date and time of the position's TT instant (the Julian Day field staying the
UT count) — a second clock on the panel, ΔT(3 kyr) = 7 h from the first at
the seam, replaced by the count form on the one UT clock in §1.40. The
epoch-consistency gate reads, at −1 Myr,
−400 Myr, −2 Gyr and the edge: the scene's year of date ≡ the civil year of
the model's bridged TT instant (two runtimes, 1e-6 yr), the TT instant of the
position ≡ the UT JD plus the model's bridge, the Moon's ring ≡ the cited
distance at the labelled age and the placed Moon within the eccentricity of
its ring, the browser's navigable range ≡ the twin's, and a jump past either
edge lands on it. **The rule:** a clock's bridge is solved on the instant it
lands on, never on the label it starts from; the integrand's day is the day
the clock counts; and a quantity with two fitted axes names both
(`…AtAges(tMaRaw, tMaCorrections)`).

**A year COUNT is not an age.** The first deep label wrote the position's
tropical-year count of date as a season date, and the epoch anchors read
that count as the age: the owner's screenshot at the −4.42 Gyr label showed
the Moon well outside its ring. The two axes — the count of tropical years of
date and the civil year of the TT instant (the chain's age, the spin bank's
edges) — part by the year-length history: 0.055 % at the genesis, 2.4 Myr,
over which the cited Moon history moves 20 % (111,384 km at the TT age of
that label against 95,833 km at its count; the gate's edge row had printed a
placed Moon of 98,315 km against a ring of 77,318 and passed, reading only
the ring). The same split put the scene's edge at a TT age of 4,422.57 Ma
while the engine's domain ends at 4,425.0 Ma, so the "first day" read 1,268
solar days per sidereal year where the chain's edge gives 1,360 (the genesis
chart's 1,591 is the cited history's last point at 4,429 Ma, 4 Myr past the
spin bank). The navigable domain is the ENGINE's: the position table
carries a 0.2 % margin in whole cells (the grid inside the former domain is
bit-identical — the build runs outward from J2000), `navigableYearRange` is
the engine edges' image on the position axis, the bridge's deep start is the
engine's edge instant (the table's own edge lies past the history's end,
where the LOD is null), and every label beyond the seam is the TT instant's
civil date and time. One day before the genesis the readers had fallen back
to a linear count (630 solar days per year): the scene now lands on the edge
from every entry (the Julian Day field, the Date/Time fields, a jump, Play —
which stops there), the first bullet of plan 27 step B. The owner's review
then found the step buttons walking past an edge a jump had landed on: the
clamp has ONE home — the render loop clamps every writer of the position once
per frame — and the one clamp function raises a non-modal notice naming the
edge, shown by the loop AFTER the landing: a timer started inside a first
landing (seconds of blocking work) expired before the first paint, so the
first notice never showed (the golden steps 1 Myr back at the edge and pins
the position and the notice). The rule: a label that feeds a physics read is
the engine's own year; a count of years of date is a coordinate, never an
age.

**The edge is the history's end, less the integrators' margin.** The spin
bank had stopped at 4,425 Myr (the lunar-age constraint Farhat et al. fit
to), 4 Myr short of the cited history's last sample at 4,429 Ma: the scene's
"first day" read 1,360 solar days per sidereal year where the Genesis chart's
last point read 1,591. Measured first, and the first measurement was blind:
a convergence test started from the walk's own state at −4,428.75 Myr found
every step from 1 yr to 1/64 yr agreeing to 0.0000″ — because that state
had already collapsed onto the orbit normal, a fixed point for any step.
Started from the −4,425 Myr checkpoint instead (ε 23.157° against the orbit
normal of date) and read at −4,426/−4,427/−4,428 Myr and the edge, the 1-yr
floor collapsed ε to 23.04°, 21.39°, 0.98°, 0.0001°; 0.5 yr to 0.05° at the
edge; 0.25 yr to 20.56°; 1/8 yr read 23.074°, 1/16 23.152°, 1/32 23.154°
(converged, 5.4 µs per step). RK4 damps the component perpendicular to n̂ by
~θ⁶/72 per step — 1e-3 at 9 steps per cycle — and the cone angle the
equation conserves adiabatically is lost to the integrator: the bank's "ε at
the edge" was that collapse, not a band. And from the −4,420 Myr checkpoint
the 100-step integer tier itself (1–2-yr steps at T_p 82–280 yr) still
damped ε by 30″ against a 1/64-yr walk to the edge — the band's own size, an
integrator's artefact. The schedule's rule is now 300 steps per torque
period wherever T_p is under 1,000 yr (the last ~50 Myr before the history's
end), on candidates continuing in binary fractions to 1/32 yr; at T_p ≥
1,000 yr the 100-step rule on the integer candidates is unchanged
(bit-identical checkpoints there); the fallback is the smallest step, never
1 yr; the generator's edge row gates the schedule against a 1/64-yr walk. **A convergence test
starts from a state the integrator has not already destroyed.** The first
form of that edge row then REFUSED: Δε 234″ and Δlon 4,256″ between the
1/32-yr schedule and the 1/64-yr walk over the last 235 kyr. Both are the
precession PHASE: the row measured ε against the J2000 pole, which mixes the
phase in, and the stretch holds 24,700 precession cycles (T_p 9.5 yr) — the
rate is α·cos ε, so a 0.17″ difference in the damped cone angle moves the
rate by 1.6e-7 and that is 1.4° of phase after the stretch. The phase after
25,000 cycles is not a certifiable quantity at any affordable step; the cone
angle against the orbit normal of date (the quantity the equation conserves)
and the mean rate are. The rows now read Δε as that cone angle (the factory
exposes `orbitNormalAt`) and the edge row gates the mean rate (5e-7
relative) while recording the phase; the three era rows keep their 60″ on
the phase (400 cycles at 2.46 Ga). Measured on the physical form: Δε(cone)
−0.17″, the rate 1.6e-7, ε at the edge 23.154°. **A sub-year step needs a
denser seat.** Between 250-kyr checkpoints at 1/32-yr steps one segment is
8 million RK4 steps (~45 s), and a panel row that scans ±10 Myr around the
epoch would have walked 320 million — the owner's "filling in the date
takes a long time" at the genesis, and with the old 1-yr floor already 40
segments of 1.3 s. Where the schedule steps at 2 yr or less (the last
~50 Myr) the bank now also records the state at every 5-kyr grid node of the
deep tier (about 10,000 checkpoints, +1 MB) and at the edge itself, and the
seat is the nearest recorded state by binary search: a node there is a seat
with no walk. The
domain's past edge is now the last sample minus 15 kyr — the sampler's deep
tier walks two 5-kyr nodes past a query, each node's rate is a ±2.5-yr
central difference, and the engine year 2000 − N sits 0.5 yr before the
chain's age N — on the 5-kyr grid (`time/navigable-domain`, one home). The
bank records the edge itself off the 250-kyr grid and the seat is the nearest
checkpoint on the near side by binary search (the former search tried only
spacing multiples: a landing at the edge would have walked 235 kyr unseated,
~25 s), and the generator's convergence gate has an edge row. The Genesis
chart's deep end is the same edge, so the scene's first day and the chart's
last point are one age and one number: a = 6.2 R⊕, a 5.51-h day, 1,590 solar
days per sidereal year. Farhat's own day at the last sample is 5.79 h (1,513
days; their interval 5.25–5.95 h), the conservation day 0.28 h shorter, inside
their band; their best-fit impact is 2 Myr earlier still (4.431 Ga).

**Two costs found by the gate at the edge.** (a) The spin sampler's reads were
unclamped: a windowed display row sampling ±10 Myr around the navigable edge
asked the spin walk for ages beyond the bank's deepest checkpoint, where it
runs UNSEATED into physics the inputs no longer define — 3.4 s per read at
−4,425.5 Myr, 15 s at −4,431 Myr, ε reading 0.8°. The jump itself returned in
17 s; the next trivial call waited 22 minutes behind those frames, and the
first gate run read as hung. The one-source movement's `sampleAt` and the
browser's `_hybridSeriesSampleAt` now clamp the year to the navigable domain
(`time/navigable-domain`, ONE home): beyond the edge a read is the edge's
value in 0 ms. (b) The perihelion calendar — a scaffold display convention
(year 0 at the perihelion–solstice alignment epoch, a Revised-Julian leap
rule) reachable only through its test hooks — converted a JD by a year-by-year
walk: 13 ms per Myr, 90 s of a first jump to the genesis. Retired with its
gate; `perihelionalignmentJD`/`Year` stay as model constants. A first jump to
the genesis on a fresh page is now the seats and the tables (17 s), the
second 0.07 s. **The rule:** a sampler asked for an age outside the domain
answers at the edge, never by walking there.

**The gate's own third clock.** `scene-year-lengths.js` converted each scene
event's UT instant to TT with a clock of its own — ΔT at the civil-label age,
the convention this section retires — and its four deep rows, the ones that
found the certified Sun's third clock (§1.31), now read the gate's: at ±1 Myr
the label is 123 yr short of the TT age, so the gate's ΔT sat 8.8 days off and
its slope was wrong by ΔT′² — 0.011″ on the solstice-ε row and −2.9 s on
every year row at ±1 Myr, nothing at the era rows (ΔT′² is 1e-12 there). The
gate reads the one bridge now; the §1.31 rule extends to the instrument: a
gate converts the axis it samples with the SAME bridge the tier under test
reads, and tests the motion, never a second conversion.

**The price of a comment in a hashed file.** `deep-time-chain.js` is a
recorded input of both banks and of the governed ΔT fit; a one-word comment
change there (the vocabulary ratchet's finding) re-staled the banks directly
(2.2 hours of bit-identical regeneration) and left the fit's input stamp
stale, which the by-hand re-close moved with every coefficient reproduced;
the constants embed came out byte-identical, so the stamp cost only the four
campaigns' re-stamp (12 minutes), not a second bank run. A comment in a
bank- or fit-hashed file is edited together with a physics change, never
alone (plan 22's header-edit lesson, now measured on the banks). Resolved at
the source since the paper review's close-out: a JavaScript source in an
`inputs` stamp is fingerprinted by its TOKENS (`tools/lib/artifact-inputs.js`
on acorn's tokenizer, `sha256-tokens:`), so a comment or whitespace edit
moves no stamp while any literal, identifier or operator does; the freshness
gate and the cascade verify a record in the convention it carries, so the
byte-hash stamps written before stay valid and migrate at each artifact's
next write (the next cascade migrates them all); the Python twin stamps
bytes only. Gate `test:artifact-inputs` — its plant
`ESSRT_ARTIFACT_INPUTS_PLANT=1` makes the source fingerprint the byte hash
again and the comment-edit row fails. The migration cascade itself (29 nodes,
7 h, every artifact's content byte-identical minus its stamp) measured the
second half of the trap, **a stamp of a stamp**: a JSON artifact was hashed by
its bytes INCLUDING its own `inputs` block, so an upstream regenerated with
identical content re-staled every downstream node through its re-written
stamp — the governed ΔT fit pair read stale because the climate coefficients'
stamp had moved with their content identical (the pair's two entries were
migrated by hand after the content check; a re-close is a coefficient move,
§1.23), and an ordinary cascade re-ran both banks on identical content for the
same reason. Resolved the same way: a stamped JSON artifact is fingerprinted
by its CONTENT minus the stamp and minus the two record-only timing keys no
consumer reads (`sha256-json:`; a JSON input without a stamp keeps the byte
hash), and `regen-cascade --run` re-reads a transitively planned node's record
at its turn and skips it when every input still verifies (the planner's
closure had listed both banks behind a constants node that regenerated
byte-identical). The same cascade found the N-body series' VERDICT stale
unseen — its hybrid walk runs on `createModel()` but declared four physics
files (the fork rows 1e-6°, the ±500 Myr band edges 0.0023° off their record;
the series values bit-identical) — the §1.16 class, the model's sources now
declared. **The price of a label in a hashed file** (plan 69's close-out,
2026-12-15): the preprint's DOI vintage and the version label were literals
inside `constants/generated.js`, which both banks, the secular series, the
beat table and the zodiac record declare by its tokens; the preprint's v4 → v5
priced (dry run) at 29 planned nodes — the lunar bank 2.7 h and the spin bank
18 min directly, the rest transitive — for a change no physics reads, and
every version-label bump had paid the same (the reason the label was bumped
BEFORE a cascade). Resolved at the source: the generator writes the two labels
to their own module, `constants/version.js`, which no record declares;
`constants/index.js` re-exports it beside the physics; `test:constants`
covers both files. The split itself moved `generated.js`'s tokens once — its
one cascade is this plan's.

**Also measured (plan 62, the cascade flow audit, 2026-12-09): a description
is not physics, and the price of an edit is read, never remembered.** The
graph read from its own stamps — 40 nodes, 191 inputs, 18 h serial on the
durations plan 53's pass recorded — priced a one-word edit to an underscore
key of `astro-reference.json` (46 such keys, 18 declarers, byte-hashed
because unstamped) at 30 stale nodes and 16.7 h, and to `model-version.json`
(49 keys) at 26 nodes and 6.3 h; nothing in the repository reads an
underscore key (the only `_meta` readers are the importers that write it and
two gates on files no generator declares), and nothing reads the N-body
records' `meta.runCommand` / `meta.dumpFile`, which priced the recipe's file
rename at a full cascade. The 405-kyr campaign — four nodes, 12.2 of the 18 h
— declared `tools/lib/constants.js` and `astro-reference.json` whole while
reading a dozen values (plan 53 measured the consequence: a rename of the
lunar constants invalidated every w6 sidecar, 3.7 h of identical cells). The
generators' costs stood in four homes that disagreed (the lunar bank: 3 min,
25 min, 2.1 h, 126 min measured), and the dry run printed a count. Resolved:
(A) ANY JSON input is fingerprinted by its content minus the stamp, minus
every underscore-prefixed key at any depth and minus the record-only keys,
now including the two provenance strings (`sha256-content:`; the v1
`sha256-json:` and the byte stamps stay verifiable in their own convention;
`regen:cascade -- --restamp` re-encodes every entry that verifies today, 92
entries in 23 artifacts on introduction, and the Python twin asks the Node
module for every fingerprint — the byte-only twin had re-staled its artifacts
on a stamp write); (B) the campaign declares the VALUES it reads through
`data/nbody-campaign-seed.json` (`nbody-campaign-seed.js`, plain run = the
record ≡ its homes), and a w6 sidecar validates on the inputs IT recorded and
rewrites itself to the current set on reuse — the four records were
re-declared from their caches with content identical (w5 15 s, each w6 window
under a minute with all 14 cells reused; the per-cell provenance string
"run" → "reused" is the only content that moved, on a leaf); (C) the runner
writes each node's runtime into its record's `inputs` block and the dry run
prints the serial price and the costliest three; the figures left the
generators' headers, the suite manifest and CLAUDE.md. Gate
`test:artifact-inputs` (the plant: a description edit of a repository JSON
must leave its fingerprint unchanged — under `ESSRT_ARTIFACT_INPUTS_PLANT=1`
it does not). **One record stood outside the convention** (2026-12-19): the
observer tier's astropy referee (`data/rise-set-reference.json`, plan 66 B)
pinned `astro-reference.json` by its BYTES in its own `sha256` field, so the
free `_description` edits of the GIA channel's vocabulary sweep failed the
`rise-set` gate alone while the regen dry run read 0 stale (the record is no
cascade node). Resolved at the class: the referee script stamps its three
inputs through `tools/fit/python/artifact_inputs.py` (`fingerprint` —
`sha256-content:` for the two JSON inputs, bytes for the script) and the gate
reads them through `matchesRecorded`; the content fingerprint of
`astro-reference.json` before and after the description edits is identical
(`6f2b8e95…`), the regenerated record's 843 events unchanged.

**A bank's limit is measured from the anchor, and a segment keeps the cells
before the first undefined one.** The three banked tables — the five chain
counts (`chain-cycles/index.cjs`), the two carriers (`moon/arguments.cjs`) and
the Sun's mean longitude (`model/sun-and-eclipses.js`) — recorded "K = the
whole segments inside the limit from the fine edge", so with the domain's
past edge passed as the limit each asked for one segment past the domain. At
the genesis edge, 15 kyr before the cited history's last sample, that
segment's last cell ends 500 yr past the history (the chain integrator's age
anchor is 2000.5), the four lunar chains' integrand is null there, and the
generator's 2.9-hour unseated walk ended in `REFUSING: chain draconic is
undefined inside the limit` with nothing written; the former 4,425-Myr limit
had 4 Myr of slack and never saw it. Reproduced in 2.7 s on a model seated on
the previous bank (the record then walks only the last 15 segments) — the
cheap reproduction of a generator's refusal is the seated model, never a
second unseated walk. The one rule now in all three tables: K = the segments
whose END lies inside the limit measured from J2000. The second finding sat
in the chain tier's segment builder: one undefined cell set a sticky "side
undefined" flag and returned the whole segment null, so a read at the domain
edge — inside the segment the history ends in — would have fallen to the
adaptive Simpson path AND taken every later coarse read of that side with
it, a visit-order dependence `test:sampler-purity` sees only if it visits the
edge. A segment now keeps the cells before its first undefined one, chains no
P[k+1], and a read lands null only beyond its last defined cell. Measured
after the fix on the seated model: every table reaches the domain with finite
prefixes (17,715 past, 4,000 future), the Moon's longitude at the edge is the
same read first or after a −3 Myr read, and a read 20 kyr past the history
leaves the −3 Myr value unchanged.

**An integral called per read is re-integrated per read.** With both banks
written and seated — the first spin read at the edge 1 ms, every lunar seat
taken — a landing on the genesis edge still read 21 s on a fresh page and
11.5 s on a repeat, with 23–26 s of display frames after each; the gate mirror
and the perf rows (the spin read, the −400 Myr jump) had not measured a full
edge landing. A CPU profile put 34.7 of 35 s in one function: the deep
eccentricity channel's rate integral `channelIntegral(T, s)`
(`moon/deep-ecc-channel.cjs`), a composite Simpson from J2000 to T at a 4-kyr
step, recomputed on every call — 1.1 M evaluations of the 18-mode series per
call at the edge, two calls (perigee, node) per Moon read, ~1 s per read, and
a landing is 30–40 reads. The era form is certified and stays verbatim inside
|T| ≤ 2,500 cy (the carriers' fine range); beyond it the same 4-kyr Simpson
cells ride the segmented cumulative association the lunar tables use (64
cells per segment, grown on demand per s, pure in T — `test:sampler-purity`
Twin 5 pins the edge first-vs-last and the visit order), a one-time walk of
~2.2 M evaluations and three per read after. The perf gate's row 0d measures
a REPEAT landing on the edge, absolute; the values beyond the window move at
the association's rounding level (the deep goldens re-recorded with this
reason), the in-era values not at all.

**Also measured:** the deep ΔT integrand divided by 86,400 where the UT clock counts yearS/LOD solar days read 7 % low at 400 Ma and 73 % at the genesis; the bridge took ΔT at the UT count's label, 341 Myr from the TT age at −2 Gyr; the position's tropical-year count parts from the civil TT year by 0.055 % (2.4 Myr at the genesis, where the Moon's history moves 20 %: the ring 27 % from the placed Moon); the walk's 1-yr floor collapsed ε at the edge from 23.16° to 0.0001° over the last 4 Myr (RK4 damps the perpendicular component ~θ⁶/72 per step at 9 steps per cycle; the 100-step integer tier still lost 30″ over the last 5 Myr); the channel-rate integral walked 4.4 Gyr of Simpson on EVERY Moon read at the edge (11.5 s per repeat landing with both banks seated).

### 1.37 An integrand's year is its axis's year — three more axes inside the one deep clock, and a tolerance per cell that added up

§1.36 put the scene on one deep clock. Checking the year length at the genesis
on that clock (the Predictions panel's cardinal year read 1,317 UT days where
the chain says 1,430 solar days per tropical year of date) showed that the
clock's three functions of one position — the TT instant, the UT instant, the
count — each still read "the age" off an axis that was not the age. All three
were invisible to every gate that read the clock against itself; they show
the moment the clock is read against the CHAIN (the baseline, at eighteen
positions, differences over ±50 count years):

| finding | what read the wrong axis | size |
|---|---|---|
| J1 | the raw ΔT integrand multiplied (86,400 − LOD)/LOD by the TROPICAL year of date, on an age axis of JULIAN years (`year = 2000 − t_Ma·1e6`, the bridge's own `(jdTT − J2000)/365.25`) | low by T_trop(date)/365.25: 2.14e-5 of the raw ΔT in the era — 0.04 s at AD 1000, 0.53 s at −1000, 1.6 s at −3000, 6.8 s at −8000; the UT day (the bridge's dTT/dUT) against the chain's LOD: 1.0e-6 at 100 Ma, 9.8e-6 at 400 Ma, 4.4e-5 at 1 Ga, 5.8e-4 at 4 Ga, 5.1e-3 at 4,425 Ma, 8.3 % at the genesis edge (21,510 s where the history's day is 19,854 s: 5.98 h against 5.51 h) |
| J2 | the position table read its integrand, the tropical year of date, at the COUNT as if the count were the age | the count runs 0.055 % ahead of the TT age (2.59 Myr at the genesis), so the integrand was read 2.4 Myr too deep inside the cited history and on its fallback past the history's end for the last 4.6 Myr of count: 364.94 SI days per count year at the edge where the tropical year of date is 328.74 (11 %), 360.28 against 362.66 at 4,425 Ma, 8.5e-5 at 4.4 Ga; under 2 ms on any instant of the historical window |
| J3 | the UT↔TT bridge read the raw integral's age off the CIVIL decimal year | proleptic Julian before 1582 — the engine's axis to a constant 12.5 days, the fitted convention, unchanged; GREGORIAN ahead of today — 2.05e-5 of the span ahead of the engine year: 20.5 yr at +1 Myr, 2,053 yr at +100 Myr, 20,329 yr at +990 Myr; the UT day 1.2e-6 off at +100 Myr, 1.5e-5 at +990 Myr |

**The fixes.** J1: the integrand counts on its axis's own year
(`SECONDS_PER_JULIAN_YEAR`; the ecliptic missing-motion term keeps its year
of date). J2: the table solves dJD/dcount = D(age(JD)) — each cell the
implicit trapezoid T₁ = T₀ + ½·(D(age(T₀)) + D(age(T₁)))·Δcount by fixed
point, the partial-cell read the same equation from the cell's lower node, and
the inverse in CLOSED FORM (the age of the target instant is known). J3: ahead
of the scene epoch the raw integral's age is Julian years of TT; the past
kept the civil year the fitted convention then read, until the fit itself moved
to the one axis (§1.53). After them the UT day equals
the chain's LOD to 2.9e-8 at 1 Ga, 4.0e-7 at 4 Ga and 1.2e-5 at the edge, and
to 7e-10 at +990 Myr; the count year equals the tropical year of date to 1e-8
inside 4,425 Ma and 3.3e-7 at the edge (1,430.50 UT days per count year
against the chain's 1,430.52). J3 was found by the GATE's design, not by the
plan: the residual left after J1 grew with depth on the future side, and a
tolerance wide enough to pass it would have hidden it (§1.20).

**The governed ΔT pair re-closed by hand** on the new raw integral: the trend
anchor `deltaTStart` 56.076420 → 56.076924 s, the Bond amplitude 368.780 →
368.792 s, the phases by ≤ 0.009°, the Espenak-window RMS 12.4532 → 12.4528 s,
the USNO closure unchanged; the caps and the resonator's shape as before. The
climate chain upstream of the fit came out value-identical. The three eclipse
campaigns refused and were re-baselined as conscious re-measurements, every
move explained by the ΔT: the eclipse audit's mean absolute residuals 1213.7955
→ 1213.7963 s (lunar) and 664.00005 → 664.00026 s (solar), 39 rows reproduced;
the lunar alignment's canon mean 8.517816 → 8.517801 min and RMS 9.823798 →
9.823778 min; the canon recall's oldest era (−2000…−1501, outside the fit's
window, where nothing absorbs J1) signed median −6.42 → −6.40 min, two of
12,064 eclipses across the 15-minute tight limit (81.81 → 81.79 %), the
overall recall unchanged.

**The gate** `tools/verify/deep-clock-axes.js` (in the suite): at ten positions
from +990 Myr to 20 kyr inside the genesis edge, |UT day / LOD_real − 1| and
|SI days per count year / tropical year of date − 1| against tolerances that
are the measured residuals with a margin, by depth (the day 2e-7 to 1 Ga,
2e-6 to 4 Ga, 5e-5 beyond; the year 5e-8, 1e-7 at 4,425 Ma, 2e-6 at the edge)
— the residual is the ΔT table's partial-cell quadrature on the cited
history's interpolation, and the table's own 10-kyr trapezoid where the year
changes fast. Fail-proven: `ESSRT_DEEP_CLOCK_PLANT=1` puts J1's year unit back
into the measured day (9 of 10 rows fail), `=2` stretches the count year by
1e-6 (9 of 10).

**Three traps on the way.**

*A difference of Julian Days needs room.* The first baseline differenced the
table over ±0.5 count years: Julian Days of 10¹⁰ carry 10⁻⁵ d of granularity,
and the day ratio read ±1e-5 of noise at 10–100 Ma — larger than J1 there and
of alternating sign, which looked like a fourth finding. Over ±50 years the
ratio equals J1's prediction at every age.

*A tolerance per cell adds up.* The J2 march first accepted a cell when its
trapezoid image lay within a few units in the last place of the iterate
(`4e-16·|T|`, meant as the double's own floor). With a predictor from the
previous cell's slope — one evaluation per cell — the accepted residual is
SYSTEMATIC, and over the table's 443,000 cells it added up to 0.9 days at the
genesis against the converged form. The test is now below ONE unit in the last
place at depth (1e-9 d in the era), i.e. an exact fixed point: the predictor
form reproduces the converged form bit for bit at all eighteen positions, at
500 ms where the converged form took 765 ms (347 ms before J2).

*A gate's check must exercise what it names.* The lunar bank's
seat-and-resume loop seeded the new channel section with as many prefixes as
the tables (k + 1). The channel's segments are 256 kyr against the tables' 250,
so those prefixes already covered the limit and the seeded side resumed
nothing — the check compared the bank with itself. A trial of the generator on
a ±6-Myr span (a patched copy in the scratchpad, minutes) refused on its own
counter ("no side resumed"); found there, not at the end of the 2-hour run.
The channel is seeded one prefix short of what the limit requires.

**The first landing on the genesis edge (K).** By table, in Node on one model
(`scratchpad/first-landing-steps.mjs`): 8.1 s, of which 6.4 s the Moon's first
read — the eccentricity channel's one-time walk of its two exponents (perigee,
node; 2.2 M evaluations each per direction) —, 0.35 s the position table and
0.5 s the raw ΔT table; the browser builds two models. Two levers taken, one
trimmed: (1) the channel's segment prefixes ride the lunar bank (its `channel`
section: 17,300 past + 3,906 future prefixes per exponent, 0.8 MB; the
carriers' relative seat check) — on the channel alone twelve reads at six ages
take 3.7 ms seated against 5.0 s walking, bit-identical, a truncated seat
resumes every recorded prefix exactly, a bank with another window-edge
integral seats nothing; (2) the one-source sampler's deep tier walked two grid
nodes past the query, and at the clamped edge that was 10 kyr at the 1/32-yr
step — 320,000 RK4 steps beyond a state the spin bank holds; the span has ONE
home (`deepTierWalkSpanYears`, time/navigable-domain) for the package's
sampler and the scene's twin and never passes the edge; (3) the raw ΔT table
evaluated each cell edge twice — once per cell now, the same sum to the bit
(513 → 416 ms). Measured after the bank was regenerated: 2.0 s in Node on one
model (the position table 0.46 s, the ΔT table 0.40 s, the Moon's first read
0.78 s), and headless on a fresh page 7.3 s for the entry where it read ~23 s
(the Origin tour's first card 7.5 s for 24.6 s), 135 ms for the three frames
after it, 32 ms for a repeat landing; every channel side seated (17,300 +
3,906 prefixes, the scene's chain and the tier model alike). The perf gate's
row 0e times the first landing in its sequence, absolute, and its seat row
names an unseated channel. What is left is the two models' position and ΔT
tables, built once each.

**A hole in the freshness gate (§1.16's class).** No generator hashed
`phase/deep-calendar.cjs`, the UT↔TT bridge, and the three eclipse campaigns
did not hash `deltat/deep-time.cjs` either: an edit to the bridge alone would
have moved their recorded numbers with `check:artifacts` green. The three
campaigns and the lunar bank list both files now.

### 1.38 A measured family is shown only inside its window — the one-source years beyond ±2 Myr

The one-source year lengths (the tropical, anomalistic and cardinal years and
every beat made of them) are MEASURED on the sampled movement, and the
package publishes them only inside ±2 Myr of J2000 (`ONE_FAMILY_WINDOW_YEARS`,
`model/published-periods.js`: the deep chain's law beyond). The scene's
Predictions panel never made that switch — `predictions.solarYearSeconds` read
the one-source sampler at every age — and every row derived from it inherited
the measured route: the axial precession (the beat of the two years), the
obliquity beat, the climatic-precession beat, the perihelion timing rows, the
Moon table's "19 Solar years". Inside the window the two routes agree (the
beat parts from the sampler's own period form by 1.4e-7 today); beyond it the
sampler is not resolved, and where the precession period is a few years the
±2.5-yr rate difference on a wrapped angle aliases outright. Measured by plan
30's instrument (the panel rows against `createModel()` at the same engine
year, plan 30 §0a):

| row | 400 Ma | 2.46 Ga | 4.4 Ga | the genesis |
|---|---|---|---|---|
| tropical year, scene vs law | −19 s | +43 s | +2,700 s | 384.6 vs 328.2 SI days |
| axial precession, scene vs law | 20,927 vs 21,196 yr | 12,061 vs 11,863 | 595 vs 566 | −19.57 vs 8.92 yr |
| obliquity beat, scene vs law | 30,002 vs 30,558 | 14,593 vs 14,304 | 599 vs 570 | −20 vs 8.9 |

Beside it the Planet Info panel's LEFT "mean" columns, which read the deep
chain, matched the package to 1e-13 at every epoch — the same screen carried
the law and the aliased measurement side by side under one label.

**The fix** (plan 30 item A): the scene's year evaluator carries the package's
window rule in ONE place (`_cardinalYearSeconds`: the one-source family inside
±2 Myr, the deep chain's tropical year beyond, NaN for the anomalistic and
cardinal years — the apsidal line and the cardinal structure are not resolved
there); the axial row beyond the window IS the composed lunisolar period (the
beat of the chain's two years reproduces it only to four digits); a windowed
row outside its window reads "—" with the window named in its hover, never a
number (the planets' spin rows beyond ±10 Myr the same). **The gate**: the
epoch-consistency rows at −400 Myr, −2 Gyr and inside the genesis edge read
the panel's live fields against the Node model's `epoch.tropicalYearSecondsAtYear`,
`siderealYearSecondsAtYear` and `axialPrecessionYearsAtYear` at the same engine
year (1e-9 relative), and assert the anomalistic field is NaN there.

**The unit words on the same screen** (plan 30 item B, the same instrument):
the panel's sidereal and stellar day divided by the year in SI days where the
solar-day count of date belongs (20 s short at 400 Ma, 38 s at the genesis,
96 s long at +990 Myr — the Planet Info "mean" column beside it had the right
form); the Moon's mean speed multiplied a month in solar days of date by 24
hours (−9 % at 400 Ma, −77 % at the genesis: 2,635 km/h for 11,479); the
Metonic and Callippic solar-year rows stood in SI days beside months in solar
days of date; Earth's "Orbital period (P)" divided the year in SI days by the
year in solar days of date — the day ratio LOD/86,400 (0.906 at 400 Ma)
labelled a period; the anomalistic "mean" column multiplied the J2000 day
count by the day of date (84 SI days at the genesis). Every period cell now
carries one of five unit words from ONE home (`UNIT_SI_DAYS`,
`UNIT_SOLAR_DAYS_OF_DATE`, …), the Moon's month rows carry the same month in
hours in their hover (3.94 solar days of date = 21.70 h at the genesis; the
cell holds the unit word alone — a cell with both did not fit), and the gate's
day rows read the panel's sidereal and stellar day against the package's at
the deep positions (1e-8).

**A pane that shows the previous landing** (plan 30 item D). The same dump
read the Predictions "Length of AU" one landing behind (today's AU at
−400 Myr, the −400 Myr AU at the genesis) and the cardinal-point rows of the
genesis at +990 Myr for more than a minute. Attributed by probe, not by eye
(§1.33): the live fields were current after every landing — the loop's epoch
sync precedes the update in the same frame — and two different things lagged.
The pane's VIEW of a monitor in a collapsed folder: the loop-driven monitors
(the replacement of 319 poll timers) are re-read only while visible, so a
collapsed folder kept the whole-pane refresh the entry path makes BEFORE the
update, and opening the folder did not wake the idle loop. And the cardinal
rows' LIVE values: a hold added for Play (10× the last solve's cost) blocked
the one update a paused landing gets, and an idle page never updates again.
Opening a folder or selecting a tab now wakes one frame (`_wakeOnReveal`,
one home beside the monitor conversion); the hold is Play's only, and a
paused landing's rows are solved on a timer right after its frame — never
inside it, since the perf gate times the landing. The gate's "pane shows
this landing" rows read the pane's view against the live field with the
folders open and time the rows' arrival (1.7 s at −1 Myr, 4.5 s at the edge;
limit 15 s). The lesson is §1.25's for a panel: "refreshed by the loop" does
not cover what the loop only refreshes while someone is looking.

**A finder seeded on the civil year** (plan 30 item E). The cardinal-point
year-length row took the crossing nearest the NEXT CIVIL MIDPOINT, 365.25 SI
days on; at the genesis the tropical year is 328 SI days, so for the vernal
equinox that was the second crossing and the row read 2,854 solar days where
the three other points read 1,430 (§1.35's class: a step is the period OF
DATE). The next event is now the crossing nearest one tropical year of date
after this one, on the UT axis; the gate's row reads every cardinal year
length against the tropical year of date at the four positions (5e-3; the
single-year wobble is 8e-6 today and 1.5e-3 at the edge, a skipped year 1.0).

**A hover that qualifies a moving value with its epoch** (plan 30 item C).
Forty-two Planet Info rows whose value moves with the epoch carried
"(at J2000)" as if it qualified the value — "q = a(1−e) ≈ 363,296 km (at
J2000)" beside a Moon at 39,700 km, the five month rows called "IAU inputs
(at J2000)" while showing 3.94 solar days of date. Each now says OF DATE,
names what it rides (the semi-major axis of date, the Moon's distance, the
day of date, the month chain at the epoch) and keeps today's figure as the
reference — the tour's pattern; 67 more hovers that name J2000 as the ANCHOR
beside an of-date statement stay as they are. The literal is a code-surface
vocabulary-ratchet term since (one hit left, a constant's; the count may only
fall), so the phrase cannot return unseen.

**A retired convention's bookkeeping shown as a second observable** (plan 30
item L). The Moon's table carried a "Full Moon cycle (equinox-frame partner)"
and a "Draconic year (precession-frame partner)" beside the observed rows:
the frame-free conjunction frequencies with the equinox's rate 1/T_p added or
subtracted — the frozen clock's count per anchor interval in the
equinox-co-rotating frame, a device retired in plan 09. The arithmetic was
right and the hovers said "not a directly-observed period"; the LABEL said
there were two Full Moon cycles, 0.018 days apart today and 160 solar days
apart at the genesis (1,595.7 observed, 1,434.4 "partner"). A conjunction has
no frame, so the rows are gone; the "↳ years" sub-rows keep their tropical
years of date and name the Julian-year figure in their hover, since the
Predictions panel's periods are in Julian years (9.61 vs 8.63 for the of-date
apsidal period at the genesis — one quantity, two year units).

**A step sized in the position's year count** (plan 30 item I; the owner:
"1 hour" moved 54 minutes at the genesis). The time-step dropdown captured its
options at load as fractions of the position's tropical-year count — 1/8,760
of a count year per "hour" — and the position counts tropical years OF DATE,
327.8 SI days at the genesis: the hour was 60 × 327.8/365.2422 = 53.9 min
there, the "day" 0.90 SI days, every sub-year step short by the ratio of the
tropical year of date to today's (doc 11's 1/T_trop = 1/T_sid + 1/T_p(t):
0.8975 at the edge). A step is now converted to the epoch's position units at
use (`stepPosOfDate`: the captured step × sDay(t)/sDay(J2000)), so every
option is the SI duration its label names at every epoch and the whole-year
steps move the civil date as before; the gate's row steps one "day" at the
four positions and reads one SI day of TT (2e-3; the count-year form read
0.8975 at the edge).

**The lesson**: a surface that quotes a measured quantity carries the window
it was measured in, and switches to the law at the window's edge exactly
where the package does — the "A displayed rate must name its window" rule
(§1.11) applied to the whole family, not to one row. A row that reads a
correct value through an era convention is a surface defect the model gates
cannot see; the instrument that finds it is the panel dumped beside the package.

**Also measured:** at the genesis the Predictions panel read 384.6 SI days and −19.6 yr of precession for the law's 328.2 and 8.92; the engine year of the instant and the position-count year the UT bridge returns are 25 kyr apart at 400 Ma and 2.6 Myr at the genesis; a "1 hour" step captured as a fraction of the position's year COUNT was 53.9 min at the genesis.

### 1.39 The lunar arguments read the month history at the tick's year — a Moon at 39,700 km orbiting in 27 SI days

Found by the owner's eye after plan 30 had made the Moon's month rows honest:
at the genesis the sidereal-month row read 3.94 solar days of date (21.7 h,
Kepler at 39,700 km), and one visible round of the rendered Moon took 121.15
solar days of date (JD −2470620550205.87 → −2470620550084.72). Measured
(two scratchpad probes, `probe-moon-rate-genesis.mjs` and
`probe-moon-edge-zone2.mjs` — instruments of the session, not repo files): the rendered
Moon's series longitude and the package's `moon.lonDegAtJD` alike advanced
2.7–3.4° per solar day of date everywhere within ~80,000 count-years of the
past edge — the J2000 mean motion, 13.18° per SI day on the TT axis — and 360°
per month of date everywhere else (ratio 1.005 at 100 kyr inside, 0.98 at
400 Ma, 0.9–1.1 at the future edge, the orbit's own wobble).

**The mechanism** is §1.31's axis once more, one layer down. The lunar
arguments build the Moon's mean longitude from the cumulative count of months
of date (`createMoonArguments`, `tropicalOrbitsBetween(argsY0, y)` with
`y = jdToSIyear(jdTT)` — the SI-linear year: 365.2422-day ticks from the scene
start). As the integrator's TIME variable the tick is right — the counts are
cycles per SI year over SI years. As the AGE at which the chain-cycle
integrator read the month history (`tMa = (ageAnchorYear − y)/1e6`, three
sites) it treated a tick as a Julian year: 2.14e-5 of the age ahead — 8.6 kyr
at 400 Ma, 21 kyr at +1 Gyr, 94.7 kyr at the genesis edge, where the cited
history's last sample lies only 15 kyr beyond the edge. Within the last
~80 kyr the integrand was undefined, the counts read null, `fwArgsDeep`
returned null and `fwArgs` fell back to the certified polynomial skeleton at
the J2000 rate. §1.31 had found the same offset in the lunar DISTANCE read
("95 kyr past the engine age at the genesis") and fixed that getter; the
arguments' integrand kept the axis, and the Genesis button lands exactly in
the zone. The finder's "first solar eclipse after the genesis" (the registry's
`genesisFirstSolarEclipse*`, the tour card's "about ninety of those short
days later") was found on that Moon.

**The fix**: ONE conversion in the integrator (`ageMaAtTick`: the tick count
× the SI year over the Julian year, used by the dense table, the coarse cells
and the Simpson fallback alike); the lunar cumulative bank regenerated on it,
the genesis eclipse re-found, the campaigns run plain (none hashes the
integrator — §1.16) and re-baselined where they refused. **The gate**: the
epoch-consistency row "Moon's mean motion / 360° per sidereal month of date"
reads the rendered Moon's series longitude one solar day of date on, against
the package's month of date, at −1 Myr, −400 Myr, −2 Gyr and inside the
genesis edge (15 %: the orbit's wobble is ≤ 10 %, the fallback 0.035).

**The lesson**, §1.31's sharpened: a cumulative integral has TWO axes — the
time it counts over and the age it reads its integrand at — and a tick that is
not a Julian year names both. A fallback that keeps a surface plausible (a
Moon still moving, still eclipsing) hides the refusal better than a dash
would; the month row beside it, made honest by plan 30, is what exposed it.

### 1.40 One clock for the label — a civil year on a deep day count is a day count in disguise, and a seam between two clocks is a step of ΔT

**What the owner saw (2026-11-05).** Typing −999-06-21 and then −1000-06-21
turned the globe 106.3° — ΔT(−1000) = 25,503 s = 7.08 h × 15°/h; every other
one-year step is a fraction of a degree. It was §1.36's label seam working as
designed: inside ±3,000 yr of the scene epoch the Date and Time were the civil
date of the UT Julian Day, beyond it the civil date of the position's TT
instant — two clocks on one panel, handed over silently, mid-year, by two
different predicates (the civil year of the typed label in the parser, the
position count in the writers). Measured on the keystroke route (plan 29
step 0, the pane's inputs): the landing right at every typed date; the future
band 5000-06-21…07-02 a LABEL mismatch of ΔT = 9.31 h (09:18:55 shown for a
typed 00:00:00, the position test saying "beyond" where the civil test said
"inside"); under one-day steps the globe continuous and the label jumping
7.08 h back at the past seam and 9.31 h forward at the future one; and two
more: `posToTime` had no day carry (24:00:00 under the previous date, and the
field round trip then landed a day early), and the `__test__.enterDateTime`
hook bypassed the entry guard, so its `refresh()` re-entered with the TT label
parsed as UT — every hook-typed measurement in the band carried a second ΔT
(18:37:50 for 09:18:55, the globe 140° further).

**Why a UT label failed before, and why that was not UT's fault.** Plan 27
step F had rejected a UT label at depth because the civil date of the UT count
is ΔT from the age drawn (341 Myr at −2 Gyr). The fault is the CALENDAR, not
the clock: it attaches 365.25 of TODAY's days to a year, while a year of date
holds 403 solar days at 400 Ma and 1,430 at the genesis, so a civil year on
the deep day count is a day count in disguise — 6.76 "Gyr" at the 4.43-Ga
edge, 53 % over the age. Measured (Simpson on the deep-time chain beside the
one bridge, plan 29 §3 H): the orbit count — the position's own tropical-year
count — is the TT age to 2.1e-5 out to 100 Myr (the Julian/tropical
difference), 6.3e-5 at 400 Ma, 5.9e-4 at the edge (2.6 Myr of 4.43 Gyr: the
tropical year shortens to 328 SI days there); the 365.25-day "UT years" are
5.0 % over at 400 Ma, 24.9 % at 2.46 Ga, 52.7 % at the edge.

**The design (option H, the owner's decision 2026-11-08: "there cannot be two
clocks; UT is the correct movement of the Earth").** ONE clock, UT, at every
position — and, after the owner's review of the first build, ONE format: the
Date field is the civil calendar on the UT day count everywhere (a calendar
year is 365.25 of today's days, so far back it counts days, not orbits — −6.76
billion at the 4.43-Ga edge, said so in its hover), and a new editable **Year
of date** field beside it counts the orbits: the tropical years of date from
the calendar year 2000 (year 2000 · day 1 is 2000-01-01, so the two fields
agree in the era and part by a day per ~3,300 yr today, 7.8 days per
millennium under the Julian calendar) and the solar day of date within the
current one — `−399998000 · day 217/403`, the edge `−4431580253 · day 1288/1430`;
typing `Y`, `Y d217` or `Y · day 217/403` lands on it at the Time shown, and
the orbit count is the age in uniform time to 0.06 % at the genesis. The
first build had written the orbit count INTO the Date field beyond ±3,000 yr
as `Y dD/N` — a format seam; the owner found the one field in two forms less
clear, not more, and saw the Earth move differently across −1000: the
whole-year Step there added N years of POSITION, 100 tropical years of date
being 36,524.22 solar days, so the 0.22 day turned the globe 79° per 100-yr
step while the civil step inside the seam keeps the time of day and the globe
still. The step is the civil one everywhere now — N calendar years at the
same time of day, a whole number of solar days — and the Date, Time and Year
of date are read off ONE UT instant rounded to the second, or where that is
coarser to a power of two covering both the UT count's ulp and the POSITION's
resolution in solar days of date (one ulp of a 4.4e9-yr position is 1,430 d ×
9.5e-7 yr = 1.4e-3 d): the Time field's quantum at depth — 5 s at 400 Ma, 42 s
at −2 Gyr, 5.6 min of the 5.5-h day at the edge — so a typed midnight stays a
grid point (a typed day 172 00:00 had read back as day 171 23:59 at −2.46 Gyr
and −4.4 Gyr). The parsers take one Newton step on the forward UT map
(`_refinePosToUTJD`), so a typed label lands on the position whose displayed
label it is — the bridge's inverse carries its own tolerance, 2.8 ulps of the
position at the edge. The entry functions hold their own guard, a guarded
refresh serves the preset jumps (the genesis button had re-landed 126 s off
its own label), and the step rewrites its strings itself (two clicks inside
one 20-Hz frame had stepped the same Date twice; the first build's buttons
had stuck at −1000, where the count form gave `addYears` no date to move). The
ENGINE-facing scene year (`o.currentYear`) is untouched — the physics, the
epoch sync and every engine-year reader are bit-identical; beyond ±3,000 yr
the per-year solves (`_sceneLabelYear`: the cardinal rows, the perihelion-date
rows — whose seed had read the TT civil year's calendar JD as a UT day, ΔT
off, the +990 Myr instability of plan 30's dump — and the Orbit Analysis
paper) run in the ORBIT year, where a calendar year of 365.25 UT days holds
0.9 orbits at 400 Ma and may hold a cardinal point twice or not at all. TT is
a read-only row ("Engine age (TT)") and the hovers, and the registry carries
the triple (`genesisEdgeAgeTTGyr` 4.429, `genesisEdgeOrbitsG` 4.432,
`genesisEdgeSolarDaysT` 2.471, `genesisEdgeUtCalendarYearsG` 6.76 — the last
written once, as a day count). Measured after the build: typed ≡ displayed on
the keystroke route through the Date/Time fields AND the Year of date field at
both former seams ± 20 d and at −1 Myr, −400 Myr, −2 Gyr and inside the edge,
to the Time field's half second plus the double's grain of the UT count plus
the POSITION's resolution in UT days (through the Date: 6e-8 d at the seam,
0 at −2 Gyr, 2.9e-3 d inside the edge, the position's resolution — the plan's
defect 8, a first row having read 0 there only because the typed value was
the table's own forward image; through the Year of date: 0 at every depth,
the orbit year being the table's own axis), the strings identical both ways;
one-day walks across both former seams with
the parsed instant advancing one solar day per step and the Year of date's
day with it; the Step buttons ten whole years out and back across each
former seam, every step 1.00 yr of position.

**The gate** (epoch-consistency, §2): the typed-back rows through both
routes; the two walks; the orbit year's day 1 (`Y d1`, `Y` alone and `Y · day
1/N` the same midnight) at −1001, 5001, −399,998,000 and −2 Gyr; the era
agreement (the Year of date is the calendar year, its day the calendar's
day-of-year within one); the Step buttons; the honest edge through the Year
of date field (−5,000,000,000 orbits) and through a Date beyond the edge's
UT count (−9,000,000,000); and the Engine-age row at the past edge against
`genesisEdgeAgeTTGyr`. The surface golden's deep epochs are typed through the
Year of date field and the snapshot's tour dates re-recorded with this reason.

**The lesson.** A label is written on ONE clock, and its year unit is a unit
OF DATE: a calendar that fixes the day count per year prints a day count, not
an age, wherever the day has changed. A seam between two clocks is a step of
ΔT at the seam, and ΔT is never small where records exist (it crosses zero
only near 1900). And a test hook takes the same guard as the handler it
stands in for, or it measures itself.

**Also measured:** a one-year typed step at −1000 turned the globe 106° (ΔT 7.08 h × 15°/h), 140° at +5000; the civil year on the deep day count read 6.76 "Gyr" at the 4.43-Ga edge (53 % over the age); the orbit count from the calendar year 2000 tracks the TT age to 6e-5 at 400 Ma and 5.9e-4 at the edge; the registry's triple for the edge is 4.429 Gyr TT, 4.432 G orbits, 2.471 T solar days; a whole-year Step on the position added 36,524.22 solar days per 100, the 0.22 day turning the globe 79° per step; the genesis button re-landed 126 s off its own label before the handler's guard covered preset jumps.

### 1.41 A residual's SPECTRUM is a gate the tolerances cannot replace — three things the spectra found inside the instruments, and one under them

**What plan 32 did (doc 112 is the record, `data/residual-spectrum-sweep.json`
the artifact).** Every residual series the model produces against an external
record — ΔT against Espenak & Meeus and against Stephenson, Morrison &
Hohenkerk's observations and spline; LR04 against the climate formula per
regime; the 45 paleo anchors; the certified Sun and its cardinal instants
against JPL Horizons; the lunar canon's 12,064 timings; the Earth's e, ε, ϖ
against La2004 — through one harness (a weighted Lomb–Scargle with AR(1) and
white surrogate floors on the maximum over the grid, the edge/interior and
two-halves splits) with a pre-registered rule: a line with no external physics
standing in two independent series reopens the theory. None did. Every line
that stands is known physics (the LR04 residual's 73-kyr tone is the obliquity
minus the 97-kyr eccentricity line — the state-dependent response's mixing
product; the La2004 residuals are one precession-rate history 4 parts in 10⁴
apart over 10 Myr) — or an INSTRUMENT, or, in ONE series, a named difference
between the model and the ephemeris that the instrument's term had covered
(d). Three were inside the instruments:

**(a) A referee read through the gate's own interpolation.** The Horizons
swap gate (`sun-vs-horizons.js`) finds each cardinal crossing with a Lagrange
cubic through four 10-day rows of Horizons' longitude, which carries the
6.44″ barycentre wobble at 29.53 d; a cubic across 30 days follows that
wobble to a few arcseconds, in step with the Moon's phase, and the Moon's
elongation advances 12.368 cycles a year — so every cardinal series carried a
0.5-min line at 2.715 yr and a 6.40-yr doublet, stable over six millennia,
that the apparent Sun's own residual does not hold (its barycentre term is
right to 0.03″). Removing the wobble before interpolating takes the line from
0.53 to 0.07 min and the doublet to 0.007; the gate's cardinal rms is 1.24 min,
not 1.32. The cardinal tier's own part of the residual is 2 s rms. Rule: when a
referee is sampled, the interpolation across its own short-period content is
part of the comparison; take the known oscillation out before interpolating,
or sample the referee densely at the crossings.

*Fixed in the follow-up.* The crossing finder has ONE home,
`tools/lib/horizons-crossing.js`: the Lagrange cubic on the longitude with
the 6.44″ wobble (at the mean elongation, Meeus 47.2 through T²) taken out,
the target shifted by the wobble at the solved instant, three passes — the
probes' de-wobbled method, now the gate's and the sweep's alike (the gate,
`series-sun.mjs` and `probes.mjs` had three copies of the cubic). The wobble
model is an interpolation aid, not the model's barycentre term: an error in it
leaves a residual oscillation the cubic handles as before. The gate's cardinal
sd 1.01 → 0.91 min with the Sun statistic unchanged to the sixth decimal
(0.90 min once (c)'s exact lunar equation moved the Sun itself);
`data/sun-vs-horizons-summary.json` re-recorded as its own reason, the sweep
regenerated on the same finder.

**(b) An event's DEFINITION is part of a comparison.** The lunar canon's
dynamical-time residual (canon TD − model TT, free of both ΔT conventions)
carried one line of 7 min at 3.617 yr, ninety times the floor, in both halves
alike. No combination of the lunar arguments to |k| ≤ 8 matched it; its
frequency is 8 cycles per 358 lunations — the twelfth harmonic of F under
full-moon sampling, which is no perturbation but the sawtooth an eclipse's
node distance traces from season to season: a residual LINEAR in that
distance. Regressed on it: r = −0.91, −0.86 min per degree (±19 min at the
window's ±22° edge; gamma alone r = 0.00, its sign flipping between the
nodes), the sd 10.1 → 4.1 min. The source says why: `findLunarEclipsesInRange`
returns the opposition in longitude, bisected to a second, where the canon
times GREATEST ECLIPSE — the solar finder refines to minimum γ, the lunar
finder does not. The canon-recall gate's "tight" count (9,868 of 12,064
within 15 min) carried the offset from the day it was written. Rule: name the
event convention on both sides of a comparison before reading its residual;
a residual that is a smooth function of a sampled argument shows up as a
HIGH HARMONIC of that argument, not as the argument itself.

*Fixed in the follow-up.* The lunar finder now refines each opposition to
the Moon's least distance from the shadow axis (a 1-min scan over ±45 min
and a parabola, the solar finder's `refineMinGamma` on σ) and classifies by
that distance; the opposition instant stays on the event as `jdOpposition`,
so the sweep's record of the definition term stays reproducible. The
re-measurement exposed a SECOND cancellation (§1.2): the shadow radii carried
Chauvenet's 1/50 enlargement (Meeus Ch. 54's ×1.02) where the canon uses
Danjon's rule (the Earth's radius + 1/85). With the opposition's |β| — 0.5 %
larger than the least distance — the oversized shadow had been hidden:
99.49 % type agreement either way; on the least distance alone the ×1.02 read
99.32 % with 135 model-only grazers, Danjon 99.49 % with 26, so the canon's
own rule ships. Measured: tight recall 81.8 → 97.85 %; the alignment gate's
dynamical-time residual over 1600–2200 rms 9.82 → 0.88 min (max 19.3 → 1.9);
recall 100.00 → 99.92 % (10 penumbral grazers at the limit, against 26
model-only — the scatter is now two-sided where 83 model-only and 0 missed
was one-sided); the Babylon −746 partial 1.3 min; the 2024 pair 2.5 and
2.3 min from NASA's instants (the constant mean-Sun offset). What the
remainder holds is the model's M′ against the ephemeris's — (d).

**(c) A windowed argument outside its window.** The certified Sun's residual
against Horizons at the named planetary arguments, fitted directly in three
300-yr windows: every Venus and Jupiter term keeps a constant phase and grows
linearly with the distance from J2000 (2V − 3E: 0.14″ at 1850, 0.67″ at −250,
1.20″ at −2350), and the growth sorts by the sum of the coefficients — the
frame-free arguments (V − E, 2V − 2E) drift 2.7° per unit at −2350, the
Σk ≠ 0 ones (2V − 3E, 3V − 4E, J) share one extra 22° (0.51° per century).
§1.15's rule, "a term with Σk ≠ ±1 stays a constant row with its window
named", measured outside the window: the constant row's phase is the
window's. Beside it two terms the Sun does not carry at all, the barycentre
term's elliptic sidebands D − M′ (0.43″) and D + M′ (0.18″), the same at every
epoch. Both are bounded harmonics on named periods (the whitelist's rule), a
refit when the owner calls for one.

*Fixed in the follow-up — the sidebands; measured and left — the drift.* The
sidebands were the lunar equation's own: the completion carried the
Earth-around-EMB wobble as 6.44″·sin D, the leading term of a geometry the
model already holds. The wiring now derives it exactly — the Earth sits at
EMB − μ·R_M, so the geocentric Sun's longitude is turned by
atan2(ρ·sin Δ, r_S + ρ·cos Δ) with ρ = μ·r_M·cos β_M from the full lunar
series and Δ = λ_M − λ_S on the Sun's own L(t), e(t), ϖ(t) (the Earth's
perihelion + 180°), r_S of date (`embWobbleArcsecAtT`, `sun-and-eclipses.js`).
Against Horizons D − M′ 0.44 → 0.03″, D + M′ 0.18 → 0.00″, D ∓ M 0.19 / 0.07
→ 0.00″, the D line 0.03 → 0.01″, no constant fitted; the 1700–2000 window
rms 1.627 → 1.586″. The drift was read per COMPOSED family (the ±M sideband
rows share a frequency; a row's own offset is not a quantity): the Σk = 0
families do not drift (≤ 0.05°/cy — the carriers are right to 0.02°/cy), the
Σk = −1 ones drift by 0.58 (2V − 3E, 3V − 4E), 0.36–0.39 (E − 2Ma, E − 2J)
and 0.18°/cy (J) per unit Σk — not one frame rate, not a per-planet carrier
error (Jupiter's would read three values), and the sideband rows on the
e-vectors of date halve one Venus family, leave Mars and Jupiter, flip the
degenerate 3V − 4E pair and add 0.9–1.4″ to Σk = 0 families that carry no
residual. It stays what the table extracted it as, a constant row with its
window named, ≤ 1.3″ at −2650 inside the Sun's ancient scatter; the scratch
measurement is reproducible from the sweep's rows and the table's literals.

**(d) Under the instrument's term, the model's lunar perigee against the
ephemeris's.** The remainder after (b)'s node term was declared "nothing
above a minute" by a probe whose frequency grid stopped at 0.82 of the
Nyquist rate — short of the full-moon cycle's 0.887 cycles per year. The
generator's grid reached it: a 4.9-min line at 1.127 yr, 280 times the floor.
Two faults in the reading, one finding under them. The one-term regression
was BIASED: under eclipse sampling sin 2F correlates with sin M′ (r −0.32),
so the node slope came out −25.9 min where the shadow geometry predicts
−29.6 (−i²Ḟ/2λ̇²) and the five-term fit measures −29.4, with a cos M′
modulation of −0.144 against the speed of date's −0.128 — and a DIRECT
anomaly pair of 5.0 min the geometry puts at zero. The pair was two things,
told apart only by timing the finder at greatest eclipse: its sin M′ part
(4.7 min) was the definition offset's own form beyond the five regressors
and vanished with the instant (0.05 min left); its cos M′ part (1.7 min)
stayed. A cos M′ term in a timing is a phase of M′, and a third instrument
placed it: Meeus Ch. 49's full-moon instants on the ephemeris's own
arguments (both sides oppositions — the finder's instant does not enter). The canon against Meeus
carries the pure definition term in every era and no anomaly term (the
canon's M′ is the polynomial's); the model against Meeus is 0.3 min in the
fit window and grows a cos M′ term into the past, −0.5 / −2.0 / −5.7 min per
millennium before 1000 — the model's M′ 0.05°, 0.20°, 0.55° ahead. Read
directly (the composer's `moonArgs` against `pureMeeusArgs`): the model's ϖ
and Ω match the Meeus polynomials in T² (plan 23's construction) and carry
0.13 and 0.20 of their T³ + T⁴ tails at −1500. The lunar theory's record
had named it (doc 66: "the predicted-ë-vs-secular-ë difference"): ϖ and Ω
ride the deep eccentricity channel on the model's own e(t), whose J2000
curvature is about a seventh of the secular-theory ë that ELP's T³
embodies; L′ carries the secular convention through `lpSecularCompletion`
(derived at 98.8 %, DE441-confirmed), ϖ and Ω have no such carrier — and the
doc's drift row (+0.37° at −135 / +0.58° at −584) was a hand-written number
from an earlier state; it is script-written now. The Moon's longitude error
is EoC · δM′ · cos M′: ~100″ at −750, 650″ at −3000, inside the ancient ΔT
scatter, invisible to every tolerance gate. By the rule it is one series
with its physics named — the completion L′ has, extended to ϖ and Ω, never
a polynomial.

*Fixed in the follow-up.* The open question was whether ELP's ϖ/Ω cubic is
the secular-ë convention alone; the bundle's own documented check answered
it — the secular Taylor on the shipped e₀, ė, ë (`bundle.T3_W`) reproduces
Meeus's ϖ T³ at 96.6 % and Ω's at 113 % of a 4″ term. To first order in
Δ(e²) the channel factor is s · (3/2) · Δ(e²)/(1 − e₀²), so the two
completions are L′'s carrier scaled by K_W/K_PL and K_N/K_PL with
K = rate_ICRF · s_phys · 3/(2(1 − e₀²)) — `apsidalNodalSecularCompletion`,
one carrier, three scalings, no new constant, zero through T², bounded at
the taper edge (the frozen offsets beyond it are L′'s scaled: ≈ −6.5× on ϖ,
≈ +1.1× on Ω — doc 66 carries them script-written). The scaled carrier
predicted the measured drift at 103–108 % before it shipped; live, the
model's M′ sits −124″ from the polynomial at −1500 (was +1,935″), −150″ at
−3000 (was +5,965″), ϖ within 0.05° and Ω within 25″ over ±3,000 yr. Rules:
a documented Taylor check that is "not consumed" is a prediction waiting
to be read against a measurement — read it before building; and a
correction that exists for one of-date longitude is owed to the others
riding the same channel. Rules of the finding: a probe's null names the grid's extent beside it (a line
outside the grid is not absent); a regressor shared with the sampling is
fitted JOINTLY with the terms it correlates with, and its coefficient is
read against the prediction; and a residual term the geometry puts at zero
is a model-vs-reference term — hand it a third instrument on the reference's
own arguments before attributing it.

**The sweep's own lessons** (doc 112 §1): a series is put in TIME ORDER before
its lag-one correlation is read (LR04 arrives by age; the estimator stepping
backwards read ρ = 0, the "red-noise" floor was the white one and eight lines
"stood"); the surrogate floor's trigonometry is computed once per frequency,
not once per surrogate (14 min → seconds per series); a smooth residual at a
dense cadence has ρ ≈ 1 and its AR(1) floor near the whole variance — the
statement is "1.5 cycles seen", never a significance; and a bare
`createModel()` has no banked series (its hybrid domain is null), so a
comparison of the published elements passes the three banked artifacts in.
The gate: `check:artifacts` on the governed artifact; `docs:tables` on doc
112's blocks; the registry's `residualSweep*` keys.

**Also measured:** the referee sampled every 10 days and interpolated with a cubic across its own 29.5-d barycentre wobble (the 0.5-min line at 2.715 yr; the gate's cardinal sd 1.01 → 0.90 min once the known oscillation was taken out before interpolating); the event-definition term was 83 % of the lunar canon residual's variance; the canon's shadow rule shipped with tight recall 82 → 98 % and the 1600–2200 dynamical residual 9.8 → 0.9 min; the D ± M′ sidebands derived on the model's Moon are ≤ 0.04″; the model's M′ was 0.54° ahead of Meeus Ch. 49 at −1500 before the apsidal/nodal secular completion, whose drift the bundle's Taylor check had predicted at 97 %; M′ is within 0.04° of the polynomial over ±3 kyr since.

### 1.42 A ring near the equator does not precess the spin about the ecliptic pole — the Laplace-plane regime, and three things the build measured

**The trap.** The composed lunisolar law carried the Moon's torque at full
strength on the ecliptic at every epoch, with the J2000 inclination factor:
ψ̇ = [ω/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a)³]·cos ε̄/cos ε̄₀. Inside the Laplace
radius r_L — r_L⁵ = J₂R²a_p³(M_E/M_S)(1 − e²)^{3/2}, 8.4 R⊕ today and
15.1 R⊕ at the cited history's end where the hydrostatic J₂ ∝ ω² is 19× —
the lunar orbit precesses about the EQUATOR (Goldreich 1966; Touma &
Wisdom 1994; Tremaine, Touma & Namouni 2009), and a ring in the equator
exerts no torque on an axisymmetric bulge. The law's clock at the edge,
8.96 yr, was the (a₀/a)³ growth of a term that physically shuts off; doc
99 and doc 106 had called it "a floor". Plan 31 A measured the regime
first (the plan's status block; `tools/explore/plan31a-laplace-plane-measure.cjs`
and `plan31a-free-inclination.cjs`, the records), then built it.

**(a) The clock at the edge is ~2,000 yr, not 9 and not 17,600.** The
test-particle closed form — the Laplace plane's tilt φ from the equator,
tan 2φ = sin 2ε̄/(cos 2ε̄ + 2(r_L/a)⁵), the spin's lunar term × sin 2φ/sin 2ε̄
— gave 1,409 yr; the plan's own expectation, "of order 10⁴ yr on the solar
torque alone", was wrong by the same physics it had named: the Moon's
orbit still carries the Sun's torque on IT to the Earth (the small-tilt
limit of the factor is exactly (3/4)(n_s²/n)·L_M/L_spin). The shipped
form is the COUPLED uniformly precessing state (decision 2026-11-11): the
spin ŝ and the lunar mean plane n̂ precess together about the ecliptic
pole at one rate Ω, two equations in (Ω, θ) from the two vector equations
with the mutual J₂ torque pair by the third law — bracketed by the closed
form (L_M → 0) and the rigid-lock bound Ω = (α_S L_s + β_S L_M) cos ε̄/
(L_s + L_M) (a ≪ r_L), both gate rows. The lunar term's regime factor
R(t) is the Moon's share of Ω against the ecliptic form, normalised to 1
at J2000 (x/x: the IAU anchor untouched; the closed form's 1 − g₀ = 7e-5
inside it). Measured on the final build: 1 − R > 1 % only inside 3,583 Ma
(a = 38.7 R⊕); the lunar term moves 1.8e-3 at 1.4 Ga and 2.8e-3 at
2.46 Ga (the referees' σ is 8 %); T_p at the edge 2,006–2,025 yr (the
navigable edge, the table's last sample), bottoming at 453 yr near twice
the Laplace radius (4,421 Ma, 16.5 R⊕) and lengthening again as the Moon
enters the equatorial regime; the tropical year of date at the edge
328 → 365 SI days (1,429 → 1,589 solar days of date). Farhat et al.
2022's own "Luni-solar precession" column tracks the FORMER law to 4 % at
the edge and the coupled one not at all: the cited solution's column is
the classical ecliptic form, a cross-check, never a referee for this
regime — by its authors' own statement (Farhat et al. 2022, their Eq. 7
and Appendix: the precession frequency is (3/2)(GM_S/a_E³ + GM_M/a_M³)·
E_d·(Ω/Ω₀²)·cos ε with the lunar inclination zero and "the Laplace plane
taken as the ecliptic"; "this derivation of the obliquity and precession
frequency evolutions is only valid in the limit of a distant Moon", and
"halts of tidal interaction due to Laplace plane transitions are ignored"
— which is why their figures stop at 3.5 Ga although the published table
runs to 4.429 Ga). The same caveat reaches the cited MEAN OBLIQUITY the
model reads to the edge: inside the transition the column is the authors'
extrapolation past their stated validity; its 11.9° at 6.2 R⊕ agrees with
the standard scenario's "about 10°" when the Moon formed (Goldreich 1966;
Touma & Wisdom 1994; the high-obliquity literature cites both), and the
clock's sensitivity to it is 0.6 % between 10° and 12°. An INDEPENDENT
check of the coupled clock (2026-11-13): the two vector equations
integrated IN TIME by RK4 at 2-day steps from a non-steady start (the
orbit 5° off its plane), with every coefficient rebuilt from first
principles in SI (DE440's GM, the hydrostatic J₂, the chain's LOD, distance,
ε̄ and moment of inertia; the lunar term on the bulge from the masses,
1.0062 of the third-law pair), reads a mean spin precession of 1,912 yr
over 20 kyr at the edge against the steady state's 2,006 on the p_A
anchor and the first-principles lock bound's 1,891 — the anchor's
conventions plus the start's transient; the 9-yr and the 17,600-yr forms
are both excluded by two orders.

**(b) The third law must hold EXACTLY inside the coupled solve — on ONE
ring and on the PHYSICAL angular momenta.** The first build took the
Moon's torque on the spin from the composed law's lunar term — anchored on
the IAU general precession p_A — and the Earth's torque on the ring from
the direct (3/2)·n·J₂·(R/a)²: 2.4 % apart. Inside the Laplace radius the
internal pair is 180× the solar torque, so a 2.4 % mismatch left a net
torque four times the Sun's and moved the clock 9 %; a second build put the
free inclination's cosine on the ring's angular momentum on one side only,
4 % apart, 3 % on the clock. The pair is therefore ONE ring: its angular
momentum, its J₂ coefficient on its quadrupole of date, its torque on the
spin by the third law. **The 2.4 % was then recorded as "the p_A anchor's
convention" and pinned by the gate as such; plan 78 A (2026-12-27,
`tools/explore/laplace-third-law-decomposition.cjs`) decomposed it instead,
and it CLOSES to 1e-7 on six named factors** — the reduced mass the ring's
angular momentum had lacked (M_E/(M_E + M_M), 0.9878 — the day-length law
already carried μ: a twin split), the inclination factor the solve had
normalised to 1 at J2000 (1 − 3/2 sin² i, 0.9879), the ring's own
eccentricity factor the direct coefficient had lacked ((1 − e²)⁻², 1.0061:
the oblateness terms act on the semi-latus rectum), the spin's angular
momentum on the solar day where the rotation is sidereal (T_sid/LOD, 0.9973
— the day-length law's ω_solar + n_sun), the cited mean obliquity's cosine
against the IAU true one (0.9986) and p_A against the first-order formula's
total (0.9978 = the geodesic and planetary shares 0.9985 × the formula's own
remainder 0.9993). The model's H = J₂/(C/MR²) equals the IAU 2006 dynamical
ellipticity to 1e-6 — that was never where the gap lived. Four of the six
belong to the ring or the spin by name and the shipped solve now carries
them (the reduced mass, the sidereal rotation, (R/p)², the unnormalised
inclination factor — plan 78 B); the two that remain are the p_A anchor's
own content, R_raw(0) = 1.0035, and the x/x normalisation absorbs exactly
those (the gate pins R_raw(0) at its value and the third-law ratio at its
1.6 %). What the decomposition also settled: the form that scaled the ring
to the third-law coefficient landed the J2000 tilt inside the referee band
(8.098″) by multiplying two spin-side defects into the ring — number-
matching, rejected under the pre-registered rule; the pre-registered
physics puts the solve at 8.25″ (the sin L amplitude 8.22″) on the observed
solar coefficient and 7.90″ on the first-order one, with the full lunar
theory's 8.045 (ELP) / 8.082 (DE441) BETWEEN them: a first-order ring model's
residual is its order, the same class as the node's own 4 % between its
first-order (6,534 d) and observed (6,793 d) regression — bracketed and
named, never a knob. The coupled rate sits within 1 % of the lock bound at
the edge, where a/r_L = 0.41.

**(c) The free inclination is a derived history, and the hypothesis "the
Moon's inclination started near Earth's tilt and was dragged to the
ecliptic" is right in substance** (the owner, 2026-11-11). Two quantities:
the inclination to the ECLIPTIC, which early on is the obliquity of THAT
time (11.9° in the cited column at the edge, not today's 23°) swung by the
node cycle, and falls to today's 5° through the Laplace-plane transition
(the plane the orbit precesses about moving from the equator to the
ecliptic) — and the FREE inclination to the Laplace plane (5.157° today),
which the Earth's tides damp as the Moon recedes: the secular tidal torque
on the orbit lies along the pole it precesses about, so |L| grows by its
projection and sin i_L ∝ a^{−κ}, κ = 1/2 for the torque fully along the
pole (shipped — the torque model the regime itself rests on, no new
constant), κ = 1/4 the constant-lag class (the band; Goldreich 1966's ~10°
at 10 R⊕ between): 5.4–5.6° at 2.46 Ga, 8–13° at 10 R⊕, 9.1–16.2° at the
edge, a modern rate of 2.6e-10 °/yr (0.9 µas/yr — the module header's 3e-10; three orders below the LLR era's noise). The endpoint is not 0°: that the free
inclination is 5° today where a formation disk gives ~0° is the open lunar
inclination problem (Touma & Wisdom 1998; Ward & Canup 2000; Ćuk et al.
2016), named, not resolved; the Moon's own tides are a stated omission.
The lunar node and perigee of date carry the oblateness term beside the
solar one (the month chain's published periods read the regime home; the
solar forms kept beside them): 3.2 / 1.7 Julian years at the edge against
the solar 560 / 267, equal near 22 R⊕ (4,400 Ma), exact at the anchors.

**(d) A solve inside a rate is paid by every integrator that reads the
rate — the slow geometry goes on a fixed grid, the fast content stays live —
and a new home enters every input list or goes stale unseen.** The first
build solved the coupled state by bisection to 1e-16 rad — 52 evaluations
with four trigonometric pairs each — inside the precession rate, so the
chain's deep reads cost 5–8 µs against the 0.2 µs LOD baseline (the node of
date 8.5 µs for the solar form's 1.4): the lunar bank's 3.2-h walk passed
3.9 h, and the browser's deep calendar builds its tables on the same
tropical year. Three attempts, each measured against the committed code in
a detached worktree (the former law's Node landing path: the edge instant
0.38 s, the first-eclipse finder 1.25 s, the calendar's build 0.56 s):
Newton from the closed-form tilt with the bisection as the deterministic
fallback, plus a memo of the state by age — a first memo evicted "the Map's
first key" through a fresh iterator, and with more distinct ages than
entries (the deep calendar's 731,000) V8's walk over the tombstones made
every miss cost 26 µs for a 3-µs solve, the calendar 19 s; a ring of keys
took it to 2.6 s, and a hit had to prove itself on the LOD it was computed
on, because the chain's α pins change the LOD at a given age (the §1.10
class); the landing still read 6.3 s in Node and 10.8 s in the browser's
perf gate (limit 8), because a memo cannot help a first pass over 731,000
distinct ages. The shipped form is the one the cited histories take: the
coupled state's SLOW GEOMETRY — R_raw, the plane's tilt θ, the node's
eigen-ratio ω_L/β_S and the perigee's oblateness part — on a fixed 20-kyr
grid over the navigable domain, built outward from J2000 in 100-Myr chunks
as deeper ages are asked for (3 µs a node: a jump to −400 Myr four chunks,
the genesis forty-five), each node the direct solve, read by cubic Hermite,
exact at the nodes (node 0 is J2000: R(0) ≡ 1); a node's value never
depends on when its chunk was built, so the table is pure in age — a FIXED
grid, never a cache that changes resolution. Two things the first table got
wrong, both caught by the gate that pins the table against the direct
solve: (i) it tabulated the node and perigee RATES, which carry the solar
coefficient's eccentricity modulation — a 100-kyr cycle of 0.5 % that a
20-kyr grid misses by 3e-5, a degree of node over the era — so the fast
content stays LIVE (the month chain's solar forms, the former law's own
reads) and only the slow factor is interpolated: the era to 5e-9 of the
periods, the transition to 2e-5 (the A/B ratio's own wobble, where the
arguments are reproducible, not converged); (ii) it built under the shipped
α, and in the era R carries the GIA channel's 41-kyr ice wobble through the
LOD at 2e-7, which the grid cannot follow either — rule R2 names the case
("a table holds α at its J2000 reference, or it defines itself through its
own output"), so the table builds under the α-reference pin and the gate's
era tolerance is that wobble (1e-6 of R). Measured on the table: the
calendar's build 1.3 s, the edge instant 0.54 s, a deep read 0.5 µs. And
the pass-1 lunar bank, walked on the solve, no longer seats against the
table (the seat is RELATIVE, 1e-7): the first-eclipse finder at −1 Gyr fell
back to the whole-span walk and did not return in ten minutes — the "between
solutions" state, resolved by the bank's re-recording, never by a tolerance.
Beside it: the bracket test that evaluated F twice is the two inequalities
it reduces to, and the eccentricity channel's e(t) has an exact-argument
memo behind a ring (the chain's α memo pattern). The browser perf gate's
measure of all of it, the first landing on the genesis edge: 3.1 s before
the plan, 10.8 s on the cold solve, 4.4 s on the table with the banks
re-recorded (limit 8); the full jump to −400 Myr back at its 0.5 s; the
spin bank's walk 45 → 21 min, the lunar bank's 233 → 163. And the module had entered no generator's
`INPUT_FILES`: the banks, the campaigns, the N-body series, the fit and the
Horizons comparison all run on it through the chain, and an edit of it
alone would have re-staled nothing (§1.16's class) — it is listed in every
one of the ten now, which re-stamps them all once.

**Slice A2 — the lunar latitude of date — is §1.43.** The scene's drawn
plane and its deep obliquity (the walk's 23.2° at the edge against the cited
11.9° the clock reads) are its browser part.

The gate: `test:laplace-regime` (`packages/physics/test/laplace-plane-regime.test.mjs`,
in `npm run check`) — the anchor identities, the era (|1 − R| < 1e-6 at
10 kyr), the two limits, the referees, the edge row (1,000–3,000 yr, two
orders above the ecliptic form, below the solar-only), the 1 % reach, the
node of date, the free inclination's monotonicity and band; fail-proven with
`ESSRT_LAPLACE_PLANT=1` (an equatorial factor planted at 1.4 Ga). The
registry: `laplaceRadius*`, `lunarRegime*`, `lunarFreeInclination*`,
`lunarMeanPlane*`, `lunarNode*AtHadean*`, `lunarPerigee*AtHadean*`,
`axialPrecAtHadeanEclipticFormYr`, `axialPrecAtHadeanSolarOnlyYr`,
`axialPrecMinimum*`.

**Also measured:** the Laplace radius is 15 R⊕ at the cited history's end on the hydrostatic J₂ ∝ ω²; R(t) is 1 at J2000 and > 1 % only inside 3.4 Ga (2.8e-3 at 1.4 Ga, 4.4e-3 at 2.46 Ga); the free inclination to the Laplace plane derived on the cited distance is 9–16° at the edge; the node and perigee of date carry the oblateness term at 3.4 / 1.8 yr at the edge; the internal spin–orbit pair is 180× the solar torque there, so a 2.4 % mismatch inside the pair moved the coupled clock 9 %.

### 1.43 A fitted constant that IS a plane's tilt rides the plane — the lunar latitude of date (plan 31 A2)

Meeus Ch. 47's latitude carries a "flattening of the Earth" family the
series had kept as three constants: −2235 µ° sin L′ (8.05″) with its
eccentricity sidebands +127 sin(L′ − M′) and −115 sin(L′ + M′). The
coupled spin–orbit solve of §1.42 reads, on the model's own constants and
with nothing fitted, the Laplace plane's tilt from the ecliptic today as
8.25″ and its e·θ sideband as 125.8 µ° — that constant IS the mean orbit
plane's tilt, the 2.5 % the solve sits above the fit is a first-order
ring model's residual against the full lunar theory, bracketed by the
solar coefficient's two conventions (§1.42 b), and at the cited history's
end the same quantity is 11.8°. §1.15 applied: the series is evaluated in the
Moon's mean plane and composed into the ecliptic by the exact rotation of
the plane by 2235 µ° × θ(t)/θ(0) about the equinox line (ONE home
`moon/plane-of-date.cjs`, its shapes composed from the regime's tilt and
free-inclination readers — the regime module, the chain and the Node
engine file stay untouched: their hashes are the N-body series', the
climate chain's, the governed fit's and the spin bank's inputs, and a
first wiring through them listed a six-hour cascade with a by-hand
re-close for identical values; the slice `model/lunar-theory.js` carries
the wiring, so only the model-hashing generators re-run);
every |kF| = 1 amplitude rides sin i_L(t)/sin i₀ on the derived free
inclination (§1.42 c), |kF| = 3 its cube, |kF| = 2 — the reduction to the
ecliptic, 412″ sin 2F in longitude, 110 km of distance — tan²(i_L/2)/tan²(i₀/2).
All three are exactly 1 at J2000. Measured on the build (the measurement
`tools/explore/plan31a2-lunar-plane-measure.cjs`, the referee
`tools/explore/plan31a2-era-referee.cjs` on a cached Horizons DE441
geocentric vector table, weekly 1970–2049, precessed to the mean ecliptic
of date by Meeus 21.5 — its λ mean, −1.006″, reproduces the series' recorded
anchor offset, the frame check):

- **The rotation completes what Meeus truncated.** Against the three
  constants the exact rotation differs by 0.107″ rms (0.31″ max) in the
  era — the sidebands at L′ ± (2D − M′) and L′ ± 2D below Meeus's cutoff —
  and the referee's β scatter drops by exactly that quadrature,
  1.019 → 1.014″; with the solve's own J2000 value in place of the 8.05″
  anchor it reads 1.017″ (the instrument's reading at 8.30″; the solve reads
  8.25″ since plan 78 B): the fitted anchor stays, the shape is the physics (the R
  precedent). The sideband asymmetry alone (127/−115 against the
  geometry's 127/−123) is 0.02″.
- **The longitude's first order is already fitted — re-applying it
  double-counts.** The rotation's longitude share, +θ tan β cos λ (0.36″
  rms), sits inside the fitted 7.06″ sin Ω term and the extension tail's
  derived 0.371″ sin(2F + Ω) = sin(L′ + F) (the tilt's own term, predicted
  at 0.36″ before it was looked up); applied again the λ scatter rose
  2.809 → 2.824″. The composition removes the anchor's first order before
  the rotation: the era longitude is untouched to 3e-4″ (O(θ₀²)), the deep
  plane carries the full geometry.
- **The sizes.** At the edge the leading latitude amplitude 5.13° → 16.0°,
  the orbit's inclination to the ecliptic 4.5–28.1° over the node cycle
  (the plane's 11.8° ± the free 16.3°), the 2F longitude term 412″ → 1.15°,
  eclipses in the two seasons where the Sun crosses the mean plane's node
  line; at 2.46 Ga the scales are 1.094 / 1.198 and the tilt 0.010°; inside
  ±10 Myr the free inclination moves 9″ (5e-4 of the amplitude), the tilt
  0.05″; at ±3 kyr 3e-3″ and 3e-4″ — the era rides §1.15's rule at the
  precision the ephemeris referee can see.
- **The finder was certified WITHOUT the tilt.** The truncated eclipse
  finder's latitude was "table only" by design (doc 66 §Layer 1b: the 8″
  family would move knife-edge canon events) — the canon's Moon has the
  tilt, and at the edge the finder cannot do without 11.8° of it. The pair
  is re-certified on the same composition (ONE evaluation per JD — the
  rotation couples the two coordinates — behind a last-JD memo, pure in
  jdUT) and the campaigns re-recorded with the reason: the before/after
  canon statistics are in the campaign recordings' history.
- **A by-hand rate is not a measurement.** The free inclination's modern
  rate had been written as 2.5e-7 °/yr in a session note and copied into
  this section and the plan; the shipped function reads 2.6e-10 °/yr (the
  module header's 3e-10, 0.9 µas/yr). Derive a quoted rate from the
  shipped function, never from a by-hand estimate.
- **An injected function has as many twins as there are injectors.** The
  scales reached the package model and the browser; the Node engine in
  `tools/lib/scene-graph.js` built the same series without them and ran
  the era's unity scales — `test:model` (createModel ≡ the engine,
  bit-exact) read 1e-7 in β at year 0, the scales' 3-kyr departure from 1.
  Grep every `createMoonSeries({` before calling a wiring complete; the
  parity gate is the check, not the grep.

The gate: `test:laplace-regime` gains the plane rows — the scales ≡ 1 at
J2000 and within 1e-4 at 3 kyr, the edge tilt 11–12.5° on the anchor and
the free-inclination scale 3.0–3.3, the composition's era identity against
Meeus's three terms (0.05–0.2″ rms, < 0.4″ max) with the longitude untouched
to 1e-3″; fail-proven with `ESSRT_LUNAR_PLANE_PLANT=1` (the era tilt planted
at 1.5× its anchor). The registry: `lunarMeanPlaneTiltJ2000Arcsec`,
`lunarMeanPlaneTiltModelJ2000Arcsec`, `lunarLatitudeAmplitudeAtHadeanDeg`,
`lunarOrbitEclipticInclinationAtHadean{Min,Max}Deg`. The scene's drawn
orbit plane and its deep obliquity are §1.44. Open: the
1962 sin Ω longitude term and the 382 sin A3 latitude term (the mean
plane's lag behind the moving ecliptic: 0.47″/yr of ecliptic turn over the
node's 69,600″/yr = 1.39″, Meeus's 1.375″) stay constant rows, named; the
Moon's own axial tilt in the scene keeps the J2000 Cassini composition
(the Cassini state of date is physics the model does not carry).

### 1.44 A scene draws ONE tilt — the drawn plane rides the series' plane, the drawn axis the API's rule (plan 31 A2, the browser part)

Two display quantities had kept a J2000 constant after the physics behind
them had moved. (1) The Moon's drawn orbit plane: the stack's base was the
ecliptic of date and the Moon container's tilt the registry's 5.1573°,
while since §1.43 the RENDERED Moon's latitude rides the Laplace plane of
date (11.8° from the ecliptic at the edge) with the free inclination of
date (16°) — the ring, the node markers and the placed Moon no longer
shared a plane. (2) The Earth's drawn axis: the scene's ε target was the
hybrid at every epoch, and the hybrid carries no tidal evolution of its
mean — MEASURED on the A2 build, its beat mean (41 samples over one beat,
the API's band instrument) reads 23.42° today, 23.37 at 10 Ma, 23.30 at
400 Ma, 23.31 at 2.46 Ga, 23.19 at the history's end — where the cited mean
obliquity of date (Farhat et al. 2022, plan 12 §8 (a)) reads 23.25, 23.23,
22.22, 19.73 and 11.88°. The API had refused the value beyond the ζ
series' ±10 Myr since plan 26 and served the cited mean beside the band;
the scene still drew and printed the walk's 23.2° at the edge, 11° from the
mean the Laplace-plane regime it draws the Moon on reads (§1.42 (ii)).

The build: ONE home for each rule in the package, three twins reading it.

- **The drawn plane rides the series' plane.** `moon/plane-of-date` owns
  the tilt anchor (`LUNAR_PLANE_TILT_ANCHOR_DEG`, Meeus's 2235 µ°; the
  series imports it) and the composed ecliptic inclination
  cos i = cos i_L cos θ + sin i_L sin θ cos Ω. The Moon stack's base is the
  ecliptic of date turned about the equinox line ĝ by θ(t) = anchor × the
  chain's shape (the pole leaning toward longitude 90°, the sign of
  −2235 sin L′: n̂_L = n̂ cos θ + (n̂×ĝ) sin θ), the Moon container's tilt the
  chain's i_L(t); the node markers read the base's basis; the Planet Info
  row "Ecliptic Inclination" is of date (5.1551–5.1595° over the node cycle
  today, 4.5–28.1° at the edge) beside two new rows, the free inclination
  (with the κ = 1/4 band) and the Laplace tilt.
- **The drawn axis follows the API's rule.** `earth/scene-obliquity`:
  inside the hybrid's domain the hybrid; beyond it the CITED mean carrying
  the hybrid's own wobble about its beat mean (the band's amplitude and
  period — the quantity the model predicts there), handed over C¹ by a
  smoothstep across the 10 Myr past the domain's edge (the two means part by
  0.15° at the seam: a step there would turn the drawn axis mid-jump). The
  one-source movement composes it (`oneSourceM.sceneEpsAt`; the obliquity
  beat of date moved home there), the surface serves it as
  `earth.sceneObliquityDeg`, the API's `/earth` serves it beside the hybrid
  and the cited mean as `sceneObliquityDeg` / `sceneObliquityBand` (a
  rendering rule, named so — a reader of the API and a viewer of the scene
  see ONE tilt at every age; the observer tier's Moon altitude reads it too,
  identical inside ±10 Myr), and the ECLIPSE TIER's besselian reads it for
  its ground mapping — the certified ground point sits where the drawn axis
  puts it at every epoch (§1.34's class; γ, the umbra radius and the type are
  frame-invariant and do not move). In the browser the frame's axis (the
  sample's ε replaced; the equinox and the orbit normal are the sample's),
  the Earth panel's tilt rows, the Sun's declination on the drawn globe, the
  RA-of-date projection of the planets' longitudes, the insolation rows and
  the tour card's "Axial tilt" range (centred on the cited mean since) read
  it. The Node scene twin mirrors both rules (`tools/lib/scene-graph.js`).
- **The published movement keeps the hybrid.** Three readers are twins of
  package quantities built on the hybrid and must not follow the drawn
  scene: the lunar arguments' obliquity carrier C·∫(ε − ε₀) — the lunar bank
  is walked on it, and when one build let it read the scene ε the Moon at
  −400 Myr moved 0.76 % of its distance (the epoch gate's Moon row) —, the
  stellar day's RA projection (the package's stellar day; 1.9e-8 s apart at
  the edge, the "Predictions day rows vs the package" row) and the
  perihelion RA rows' ε and ε̇ (the registry's `predictiveMachinery` twin).
  A display rule is applied where the DRAWN geometry is read, never inside
  a quantity another tier certifies.
- **A tier's year axis is tested where its quantities are NOT flat.** The
  owner's first look at the genesis showed the painted umbra beside the
  Moon's shadow, not under it. The besselian read every of-date quantity —
  e, ϖ, the aberration, and now the scene obliquity — at `yearFromJD`, the
  SI-linear count year of the UT JD (time-axis.js), not the engine year of
  the instant: 1.3 Gyr apart at the genesis (§1.31's axis, §1.35's label),
  invisible for years because e, ϖ and the hybrid's ε are flat at depth.
  The cited obliquity is not: on the label's age the history is undefined,
  the composition fell back to the hybrid, and the ground point rode 23°
  while the drawn axis stood at 12°. The SAME class sat in the browser's
  umbra cap: it rebuilds the Sun's direction from λ_S and ε, and read ε at
  a Julian count on the UT day count without the bridge — 6.8 "Gyr" at the
  genesis, 2.3 Gyr beyond the history, the hybrid's 23° again — so the
  cap's footprint (drawn from that reconstructed axis) and the tier's point
  (the cap's geometry) parted by 54° on screen, 6,041 km, while the real
  shadow of the drawn Moon fell elsewhere (the owner's screenshot). Both
  read the engine year now; the cap's two points part by the era's own
  ~110 s between the raw-curve clock and the bridged one (0.46° of longitude,
  53 km in 2024), and in that interval the shadow's ground track moves by the
  Moon's orbital speed PLUS the ground's rotation — 5.2 km/s on the genesis'
  5.5-h day with the Moon at 39,800 km, 1.5 km/s today — in a direction the
  event sets: the edge's first eclipse is another event on each UT clock
  (§1.53) and read 94 km at −47° on one, 188 km at −31° on the next (plan 69's
  solar tide moved the edge's UT day count by 4.4e8). The epoch gate reads the
  cap's two points at the genesis (the tier's ground point and the rendered
  axis's piercing of the globe, in the drawn Earth's frame) against the seam's
  class × the shadow's speed OF DATE at the eclipse's own year (150 s × 5.2 km/s
  = 781 km there), never a kilometre count at one event's latitude; the two
  defects read 6,041 km.
- **A deep read at a NEW age is a seat and a walk, not a lookup.** The
  owner's next ask — the Genesis Analysis panel's "Obliquity Earth" tab, the
  drawn tilt from the genesis to +1 Gyr with its band — rendered in 14–23 s
  for 480 points. Measured: a hybrid read repeated at a known age costs
  1.5 µs; at a new age it seats on the nearest bank checkpoint (250 kyr
  apart off the dense tier) and walks there, 20–30 ms per region at 400 Ma
  (the composed rate's steps, ~16 µs each). The rule's 41-sample beat
  instrument read live therefore cost 30 ms per NEW year — per frame when
  playing at depth, per besselian evaluation in the genesis finder — and
  the chart's 480 points 480 regions. A lazy per-session table of 1-Myr
  nodes (the instrument once per node, linear between: the beat mean moves
  0.2° over 4 Gyr) took the per-frame cost out but still paid one region
  per chart point — 120 points read 14 and 23 s — so the table is a
  GENERATED artifact, `data/obliquity-beat-table.json`
  (`tools/verify/obliquity-beat-table.js --write`: 5,430 nodes over the
  navigable domain in 4 min, J2000 outward so the sampler's walk extends
  contiguously, 30 ms per node), loaded beside the banks by the API, the
  Node scene and the browser; the package's one-source movement and the
  browser's own sampler each hold a table reading the record inside its
  range and the instrument outside it; the tab samples 120 points. The
  record is the instrument: the generator REFUSES unless a second fresh
  model reproduces a spread of 20 nodes bit-exactly and a model loaded with
  the table reads the same drawn obliquity and band as one without at
  38 years, and its check mode re-reads the spread against the file. The
  epoch gate reads the browser's drawn ε against `earth.sceneObliquityDeg`
  of the Node model to 1e-9 (the twin check the earlier row — the browser
  against its own parts — could not make). Grow lazy tables in YEARS (the
  deep-time-scene-cost rule), never put a seat-and-walk inside a per-frame
  read, and bank what a chart would walk. **A served artifact is on the
  copy lists, or the browser falls back silently:** the first headless run
  with the table "loaded" read the tab at 20 and 11 s again — the fetch had
  404'd (the dev server and the build copy a NAMED list of `data/` files,
  `copy:refdata:dev` and `build` in package.json) and the per-node fallback
  computed every node; with the table served the tab renders in 2 ms on
  both ranges and a band read costs 0.03 ms. The browser exposes
  `beatTableLoaded()` so a gate can assert the seat took.

The gate: `test:laplace-regime` gains the two rules' rows (the composed
inclination's end values, the weight's 0/½/1 and zero slopes at both ends
of the window, the beat mean of a cosine wobble, the composition's three
cases); `epoch-consistency` reads the browser at the modern eclipse, at
−400 Myr and at the domain's edge: the drawn ε ≡ the Node package's cited
mean + the hybrid's wobble to 1e-9 with the weight 0 / 1 / 1 and the
rendered axis' chord to the frame 0, the ring's normal against the Laplace
pole ≡ the chain's free inclination of date to 1e-9 and against the
ecliptic pole ≡ the composed row to 1e-6 (the tilt's sign and the node
together), the tilt ≡ anchor × shape to 1e-12; `perihelion-at-sun` keeps its
J2000 ring row (i_L(0) ≡ the registry constant). The surface golden
re-records the Moon's three rows and the Earth's deep tilt rows with the
reason.

**Also measured:** the Moon stack's ring plane on the former flat J2000 base had read 0.54° at −3 kyr, 3.8° at −30 kyr and 8.7° at −5 Myr off the rendered Moon's orbit plane (the Node twin: the plane normal of the raw ring track against the rendered track over a month); on the plane of date it sits 0.09–0.22° off at every epoch. The hybrid carries no tidal evolution of its mean (23.2–23.4° at every age) where the cited mean reads 11.9° at the edge; the hand-over is C¹ across the 10 Myr past the domain's edge, 0.15° apart at the seam; the carrier read the scene ε for one build and moved the −400 Myr Moon 0.76 % of its distance; the cited obliquity put the umbra cap's footprint 54° from the tier's point; a new deep age costs 20–30 ms per region as a seat and walk, and the Obliquity Earth tab's 480 points took 14–23 s before the lazy 1-Myr node table.

### 1.45 A fitted series carries its small parameters at the epoch it was fitted — the m-family of the lunar inequalities (plan 33 step 1)

Meeus Ch. 47's lunar tables are Hill–Brown theory summed at J2000: every
solar inequality is a power series in m = n_S/n_M (Delaunay 1860–67, Hill
1878, Brown 1897–1908) — the variation ∝ m², the evection ∝ m·e_M, the annual
equation ∝ m·e_E, the parallactic inequality ∝ m·a_M/a_S, every solar
sideband at least m¹ — and the model's series had restored two of its three
element dependences (the E factor on e_E of date; sin i_L of date, §1.43)
while the m-family sat at its J2000 amplitude: the §1.9 freeze without its
pure twin, under §1.15's rule. Plan 33's step 0 measured it before the
formula it serves was designed (`tools/explore/plan33-step0-amplitudes.mjs`):
m is ×0.938 at 400 Ma, ×0.764 at 2.46 Ga and ×0.0331 at the cited history's
end, where a 21.8-h month runs against a 365-SI-day year; the J2000 m-family
mis-places a syzygy by 8.8 min at 400 Ma, 26.5 min at 2.46 Ga and 3.6 min
at the edge (the plan's guess of "hours" was wrong — the elongation rate
grows faster than the misfit on a 22-h month), and the latitude by 0.015 /
0.054 / 0.134° (a quarter of the Moon's diameter against the shadow at the
edge). **The rule it adds:** a term's lowest power of each small parameter
follows from its ARGUMENT — the Hill–Brown characteristic, m^(|k_D| − |k_M′|),
at least m¹ for any solar term (k_D ≠ 0 or k_M ≠ 0), m⁰ for the pure lunar
terms; each lunar-eccentricity factor absorbs one power of m in the
D-families (2D m², 2D ∓ M′ m·e, 2D − 2M′ m·e², 4D m⁴, 4D − M′ m³, D m·a/a′) —
and the assignment is TESTED on the fitted amplitudes themselves: divided by
their small parameters to the characteristic's powers, the six named
inequalities read Brown's coefficients (11/8 → 2.05 with the higher orders,
15/4 → 5.41, the annual 2.59, the parallactic 3.15, the equation of the
centre 2.00, 2D − 2M′ 4.55), and a wrong power of m reads 13× off (the
plant). Shipped as the leading order in ONE home,
`moon/solar-perturbation-scales.cjs`, on the chain's own ratios m(t)/m(0) and
(a/a′)(t)/(a/a′)(0) — exactly 1 at J2000, 1.5e-7 per kyr in the era (the
Moon's recession), null beyond the histories — injected into the series by
the three twins the way the plane scales are, every table term (longitude,
latitude, distance) multiplied once. **Its stated limit:** today's fitted
amplitudes hold the higher orders in m (the leading term is ~2/3 of the
variation and the evection), which shrink faster than the leading one, so
the ratio form overstates a deep amplitude by up to a third of the term's
change — ~2 % of the variation at 400 Ma (1.5 min of instant), ~7 % at
2.46 Ga (5 min), nothing at the edge where the terms are 0.04°; the published
Hill–Brown coefficient series is the refinement, if a referee asks. Also
stated: the planetary rows (A1, A2, A3, the extension's tail) stay constant
rows; the lunar eccentricity stays a constant whose band on the instant is
a PHASE (±2e·P_syn/2π: ±9.3 h today, ±0.38 h at the edge — step 0's item 3);
the Earth's oblateness adds periodic terms near the edge that no Meeus term
carries (its secular part, the node and perigee of date, is in the chain,
§1.42). **What the era saw:** the Moon's RA moves 1e-6″ at 2024 and a
cardinal instant 10 µs at −2000 — invisible to every tolerance gate and
visible to every ulp-exact one (the window CSV compares a JD to its last bit,
47–93 µs; the fixtures to 1 ulp): the CSV re-based, the fixtures and the
goldens re-recorded, the campaigns re-baselined with this reason. Gate
`test:solar-scales` (`packages/physics/test/solar-perturbation-scales.test.mjs`):
the 14 classical orders, the six named coefficients in 1–8, the net on every
term above 0.02° in 0.15–25 (Brown's run from 1/4 for 2D + M′ to ~15 for the
evection's annual sideband), the ratios ≡ 1 at J2000 and within 1e-5 at
3 kyr, 0.03–0.04 and 0.09–0.12 at the edge, the evection of date 0.04°
there; fail-proven with `ESSRT_SOLAR_SCALES_PLANT=1` (p + 1 on the
variation). Step 0's fourth measurement, the recurrences of date, is the
argument shift per cycle — ΔF with the half-integer node counts of the inex
and the tritos, ΔM′, Δλ_sun — on primitive pairs: |ΔF| ≤ 1° selects today's
tritos, Saros and inex and nothing shorter, |Δλ| ≤ 1° the Metonic alone; of
date 82/88.5 and 53 months = 4 years at 400 Ma, 214/227.5 and 33 months =
2 years at 2.46 Ga, 307/308 and the eclipse year itself at the edge — none of
today's names survives a few hundred million years (plan 30 L(d)).

### 1.46 The clock's grain is the eclipse instant's — the edge's eclipses are reproducible to the bridge's jitter, and a leash is in the axis's unit (plan 33, the formula)

**The build.** The eclipse formula of date (`packages/physics/src/eclipse/formula.cjs`,
doc 11's section; `createModel().eclipse.formula`) is the finders' condition
in closed form on the arguments of date: the mean syzygy by Newton on the
unwrapped mean elongation of the cumulative counts, the true syzygy by a
fixed-slope walk on the series' elongation, greatest eclipse at
t* = t₀ − β·β̇/(λ̇² + β̇²) with one parabolic refinement, γ and the type by the
SAME functions the finders classify with (the shadow geometry moved out of
the finders into the formula module verbatim — the fixtures, the parity gate
and the lunar-alignment campaign's 348 recorded keys stood bit-identical), the
civil instant through the one bridge, the recurrences as the corollary. In the
era the formula and the finders agree event for event: 119 canon-era events in
25 one-year windows, the greatest-eclipse instant to 0.31 s and the syzygy to
0.30 s (the finders' bisection grain is 1 s and their refinement a 1-min
parabola), σ to 3e-9°, every type the same.

**The grain at depth.** A UT Julian Day of 1.5e11 has a 3-s ulp at 400 Ma,
17 s at −2 Gyr, 47 s at the genesis edge (2.5e12) — doc 111 §1.37's class.
The syzygy differs by 2 ulp at 400 Ma and 1 ulp at −2 Gyr; the greatest
instant, the minimum of a flat function, by 12 and 4 ulp. At the edge a second
limit stands above the grain: the bridge's Newton residual
f = jdTT − ΔT/86400 − jdUT is a difference of three numbers of order 1e12 days
and cannot be evaluated below ~1e-3 d, so the TT instant a UT instant maps to
jitters by a few TT ulps, NON-monotone (measured: the longitude at t₀ ± 8 ulp
identical and 0.4° above the longitude at t₀). On a Moon moving 397° per SI
day that is 0.4–0.8° of elongation per step, ~3 min of syzygy instant
(measured 8 ulp between the two methods), ~1 h of greatest eclipse (87 ulp)
and 0.22° of σ on a 9.4°-wide umbra; a limit-grazing type is then the
INSTANT's — the Moon's latitude moves 190°/d there — and the gate re-reads it
at the other method's instant (11 of 101 edge events). The finders inherit the
same jitter: the edge's eclipse instants, the registry's genesis eclipse among
them, are reproducible to it and not beyond. The formula's walk carries the
grain: the floor and the acceptance in ulp of elongation, the rate stencils
widened to 64 ulp (a 1-min stencil is one ulp there), a bisection fallback
where the walk cannot settle, and the closed form's division guarded (both
rates read zero inside the jitter once: NaN went into the series, which asked
the one-source sampler for a NaN year).

**Three unit and seed traps on the way.** (1) The walk's slope MEASURED over
one degree of mean elongation read 68 °/d for 397 at the edge — one degree is
four ulp there; the slope is the analytic mean rate of date, 360/P_syn per UT
day (the SI month over the solar day of date: 91 °/d at the genesis). (2) The
walk's LEASH, half a month in UT days, was written as the SI month TIMES the
solar day of date (0.1 UT day) instead of divided by it (1.97): every edge
syzygy whose periodic correction exceeded 9° (0.09 UT d of the 8° it reaches)
was refused — §1.36's axis-unit class once more, and the gate's first deep
window, "14 months" in SI days, was 3.2 months of UT at the edge and fell
between seasons (no eclipse, rightly: the Moon 24° from the ecliptic at every
one of its syzygies); the deep windows are one eclipse season of date in UT
days. (3) The mean-count convergence test used an absolute 1e-6° on a count of
5e14° (0.06° per ulp): the tolerance is 16 ulp of the count — the seed only,
the true solve runs on the wrapped series longitudes. And a `null` from one
refused syzygy ended the "next eclipse" search (the syzygy before the domain's
edge at the genesis landing): a refused syzygy is skipped, the next is still
the next.

**The record vs the shipped list.** Step 0's record quoted, at 2.46 Ga and
4.0 Ga, the node pair with the SMALLEST shift (214/227.5, 229/237) where the
shipped list's SHORTEST pairs are 103/109.5 and 43/44.5 (the tools chain and
the model agree exactly); the gate pins the shortest and requires the record's
pair in the list. **The amplitude gate.** The mean-syzygy correction regressed
on sin M′ over 180 syzygies reads the longitude table's coefficient at that
phase of D with the m-family's scales of date — 5.054° at J2000, 5.132 at
400 Ma, 5.350 at 2.46 Ga (the table 5.054 / 5.132 / 5.350; the J2000
amplitudes 5.054 everywhere, 6 % off at 2.46 Ga): the series' amplitudes of
date, discriminated. At the edge the M′ advance per syzygy is 0.9° (the
anomalistic and synodic months nearly coincide), so 180 consecutive syzygies
span 160° of M′ and the regressor is near-singular (−317° for 6.2°): the
sampling stride keeps ≥ 10° of M′ per sample; and the plane rotation's
longitude share (11.8° of tilt) is not in the table prediction, so the edge
row is a 5 % band (measured ∓3.6 % at the two syzygy phases). **The
statistics** on the mean elements (the share of syzygies inside the limits for
a node distance uniform over the syzygies, the eclipse year from the node's
regression) read 2.3 lunar and 2.3 solar eclipses per year and 2.11 seasons
today — and 402 per year at the genesis where the Moon at 6 R⊕ sits inside a
9.4°-wide umbra: flagged approximate inside the Laplace-plane regime, where
the node regresses about the Laplace plane and the seasons follow the
equinoxes.

**The gate** `tools/verify/eclipse-formula.js` (the ninth gate; ~15 s): the
era windows and the four deep positions against the finders (the instants to
1 s in the era, to 1 + 3 ulp / 2 + 25 ulp at depth, 1 + 12 / 2 + 100 ulp at
the edge with the least distance to the elongation the Moon moves during the
syzygy's tolerance — 0.60° there; a hand 0.3° read 0.22° on one clock and
0.33° after the ΔT anchor's move (§1.53) —, the types at the other instant
there), today's recurrences
exactly and the step-0 epochs pinned, the amplitude rows with the J2000
amplitudes required to FAIL at 2.46 Ga and the edge, the regime tags and the
statistics; fail-proven with `ESSRT_ECLIPSE_FORMULA_PLANT=1` (the finder
instants shifted 3 s) and `=2` (the J2000 amplitudes). The browser's Moon
panel reads the tier model's formula (`_eclipseFormulaRows`, re-solved only
when the scene passes a found eclipse); the epoch gate reads its rows against
the Node formula at the four deep positions, bit-identical.

**The close-out (the plan's three leftovers).** (1) The plan's gate (1) in its
own wording: the lunar canon campaign (`lunar-canon-recall.js`) now runs the
FORMULA over the full canon span beside the finder — `eclipsesInRange` on the
UT axis, 12,079 events in 34 s — and matches it to the canon by the same rule
and to the finder event for event: the same recall (99.93 %, tight 99.48 %,
type 99.54 %), 12,079 of 12,079 matched, the type agreement 100 %, the |UT
difference| a median 0.001 s and a maximum 0.94 s (the formula's instant is
the greatest eclipse from the series' rates, the finder's a bracketed
minimum) — recorded under the artifact's `formula` block, a conscious
`--write --rebaseline` for the new keys with no recorded value moving. (2) The
API serves the formula on `/v1/moon` (`eclipseFormula` per epoch row: the
next lunar and solar eclipse after the instant, the recurrences, the
statistics, the regime; the `/earth` obliquity rider's pattern) and the MCP
tool `essrt_moon` with it; `test:api` reads the next lunar eclipse at 2000
against the finder's event (within 2 s, the same type), today's three node
pairs, and the Devonian row's `reproducible` tag with finite statistics;
`test:mcp` the regime and the Saros as the third node pair. (3) The lunar
eccentricity's band (§2 item 3 of the plan: e_M is a registry constant at
every epoch) is on the next-eclipse rows' hovers — ±2e·P_syn/2π hours OF DATE
as a phase on the instant, ±e on the shadow's radius at the Moon. **A layout
trap found by the owner's first screenshot of the rows:** the Planet Info
grid sizes its value column `auto` (to the widest value visible in the tab)
beside a `minmax(0,1fr)` label column, and the recurrence rows' ~75-character
values are wider than the panel — so the value column took the whole width
and the label column of EVERY row in the tab collapsed to two letters (one
subgrid), the Moon Cycles section included; the long strings also fed the
global column measurement at init. A prose-length value is a `wide` row: the
label on its own line, the value wrapped beneath, spanning every column and
kept out of the column measurement. No model number moved; the surface-rows
golden re-recorded for the eight rows' text.

### 1.47 A backdrop has a frame and a provenance — measure it against the catalogue it shares the sky with (plan 28 §A)

**The finding.** The Milky Way dome (`public/milkyway.jpg`, 27 KB, no
provenance record) was added to the scene with no rotation — the plan's
guess was "its band is wherever the texture's equator fell". Measured
through a probe hook (`__test__.skyDomeProbe`: the dome's and the star
field's world quaternions, the texture's orientation flags) and a headless
decode of the texture (an OffscreenCanvas in the page; the repository has no
JPEG decoder in Node), fitting the band's great circle by a brightness-
weighted PCA of the bright pixels' directions through three's sphere mapping
and the bulge by the brightness maximum along the band, against the Galactic
centre and pole placed through the star field's J2000 frame: the asset is
NOT an all-sky panorama. It carries the Galactic-centre half of the band
only, on a projection whose pole lies inside the band (the band reaches
both image edges), and the anticentre half of the Milky Way is absent. As
placed, its bulge sits 2.7° from the Galactic centre, its band plane 14° off
on average and ~30° near the ecliptic poles (5,171 band samples at grey 18;
the fit stable from 549 to 5,171 samples, broken only when the sample
count collapses at grey 40 — a fit is trusted at the sample count it has).
Rotating it could not fix it: the plan's "the texture's equator = the
Galactic plane" presumes a Galactic-frame map, and half the sky was missing.

**The fix.** The dome is ESO's 360° Milky Way panorama (eso0932a, ESO/S.
Brunier, CC BY 4.0 — an equirectangular all-sky image in Galactic
coordinates, the plane along the equator, the centre at the centre column),
measured by the same probe through the same mapping before it was adopted:
the band plane 0.66° from the image equator, the bulge's brightness maximum
at u = 0.508 (the bulge's dust asymmetry — the published frame is used), and
the Magellanic Clouds at the MIRRORED longitudes: the image is authored as
seen from inside, which three's inside-sphere mapping mirrors, so the
texture's horizontal repeat is −1. A photograph carries stars too, and at
deep time every catalogue sprite would move away from a frozen photographed
twin — so the dome is a DERIVED star-suppressed copy
(`tools/pipeline/build-sky-dome.js`: at the source's own 6000 × 3000, every
pixel clipped to its local background — a 9 × 9 median at half resolution,
an 18-px window wider than the brightest stars' halos, plus 4 % of the
range, by a per-pixel minimum — then σ 0.6 px, WebP q88: 0.38 MB; a resolved
star is a peak far above its background and is flattened to it, the
unresolved grain and the dust lanes sit within the margin and stay; the
recipe, the source's sha256 and the licence in
`public/textures/sky/manifest.json`, a STATIC manifest the surface-tiers
gate accepts without a tier table; the change stated in PROVENANCE.md,
NOTICE and the About folder as CC BY 4.0 requires), the only resolved stars
in the scene the catalogue's. **Three looks measured on the way** (the
owner's "it doesn't look correct and nice yet", by screenshots through a
brightness hook — the render loop idles while paused, so a screenshot after
a hook call shows the LAST frame until a ±1 wheel nudge wakes one): a
median alone (9 × 9, a disk-7 opening, σ 1.5–4) removed the grain with the
stars and left a foggy, blotchy dome; a full-resolution 9 × 9 median as the
clip level followed Sirius's halo and left its core; at 4096 × 2048 the
default view magnified the texture 1.6× and the grain read as noise, a σ 1
blur turned it into smudge — the source's resolution with the slightest
softening reads as the Milky Way. The dome's brightness is the material's
colour (`SKY_DOME_BRIGHTNESS`, 0.05 — a LINEAR multiplier, so 0.45 read as
only ~30 % dimmer on screen; chosen by the owner from a strip at 0.05 / 0.1
/ 0.18 / 0.28 / 0.45: the faintest), a rendering choice, not the asset's. The frame has ONE home
(`@essrt/physics` `sky/galactic-frame`: the IAU 1958 pole and zero of
longitude at J2000, the Hipparcos Vol. 1 §1.5.3 values; the published pole
and centre close to 3e-8, the triad re-orthogonalised), and the dome's
quaternion is the stars container's world quaternion times the texture→
Galactic basis — the texture's centre column on the Galactic centre, its
top on the north Galactic pole — so the dome and the catalogues share one
frame by construction. Re-measured in place: the band plane 0.65° from the
Galactic plane, the texture's Magellanic Clouds within 4° of where the true
Clouds fall in the SAME fitted frame (both axes and the mirror right).

**The gate** (`perihelion-at-sun`'s dome rows): the dome's local +X and +Y
through its world quaternion against the Galactic centre and pole through
the catalogue frame, chords < 1e-9 (read 3e-16); the texture's repeat −1,
flipY kept, the mesh unscaled; fail-proven under `ESSRT_PERI_SUN_PLANT=1`
(the dome's quaternion turned 0.01 rad about its pole). The surface-tiers
gate checks the derived file's hash and the source's licence record. The
handedness check (the Clouds) is this section's recorded measurement, not a
gate: it needs the texture's pixels.

### 1.48 A sky is a catalogue with a clock — the stars move, the shapes dissolve, and the referee's model is named (plan 28 §B/C)

**The build.** The 310-star Yale extract (J2000 RA/Dec strings, a colour
temperature, no distances, no motions) and the 100,000 RANDOM background
points (a new sky on every page load, no catalogue behind it) are replaced by
ONE catalogue (`public/input/stars.json` v2, columnar; written by
`tools/pipeline/import-star-catalogue.js`): Hipparcos-2 (van Leeuwen 2007,
ESA — hosted by ESA's Gaia archive as `public.hipparcos_newreduction`, the
Strasbourg CDS host being unreachable from the build machine; the CfA VizieR
mirror serves the rest) to V ≤ 8.0 — 41,394 stars: 8,870 to V 6.5, the
naked-eye tier that carries the names and the lines (the plan said 8,874
from Hipparcos's own V), the fainter 32,524 the background (real stars at
real places; Hipparcos is complete to V ≈ 7.3 and partial beyond, said so) —
with the original catalogue's V, B−V, HD and spectral type, radial
velocities from Gaia DR3 (27,453, the error ≤ 5 km/s) and the Pulkovo
compilation (7,402 more; 818 of the 919 stars brighter than V 4.5 have one —
the plan's "every star" was 89 %), the HR numbers and Bayer/Flamsteed
designations from the Yale BSC by HD (8,982; 3,009 with a designation), the
IAU names by HIP (367 of the WGSN's 451: the rest are exoplanet hosts or
fainter than V 8). Positions are the sources' numbers at the catalogue epoch
J1991.25, NOT propagated: the scene propagates. The distance is the parallax
where σ/π ≤ 0.2 (31,428) and, where the parallax is poor or non-positive
(9,966, flagged), the MODE of the posterior under Bailer-Jones's (2015,
PASP 127, 994) exponentially decreasing space density prior with the star's
OWN parallax and error (L = 1.35 kpc, Astraatmadja & Bailer-Jones 2016) —
the first build's main-sequence photometric distance from V and B−V put every
distant giant 10–50 pc from the Sun (6,332 flagged stars within 50 pc, 242
inside 1 pc: an orange clump around the Sun the 3-D view showed at once);
under the prior 4 remain within 50 pc, the median flagged star is at 600 pc
and the nearest star in the catalogue is α Centauri B at 1.255 pc (the gate
pins both). Every source is pinned by a CANONICAL sha256 (the data rows, sorted,
comment and date lines dropped: a TAP result's row order and a VizieR file's
header date are not the data) and fetched to the gitignored
`data/.cache/stars/`. The constellation strokes are re-keyed to HIP ids
(`constellations.json` v2: every one of the 1,077 vertices of the former
RA/Dec list matched to a naked-eye star within 1°, brightest first — none
unmatched; the former list kept under `_legacy` for re-keying), so a stroke
is drawn through its stars' directions OF DATE.

**The motion** (ONE home `src/sky-of-date.js`): r(t) = r₀ + v·(t − t₀) with
r₀ = d·p̂ and v = d·(μα* ê_α + μδ ê_δ) + v_r p̂ (mas/yr → rad/yr, km/s →
1.0227e-6 pc/yr), the direction r/|r| on the star sphere, V(t) = V₀ +
5 log₁₀(|r|/|r₀|) in the sprite size; the colour from B−V through Ballesteros
(2012); pure in the ENGINE year (TT, Julian from J2000 — `_engineYearTT`),
recomputed when that year moves a whole year (the sky moves ≤ 10″/yr; 41k
stars × a 3-vector is sub-millisecond); the containers' local frame is the
catalogues' (x = cos δ sin α, y = sin δ, z = cos δ cos α), aligned once to
J2000 through R (§2's star-field rows). Regime 1 is |t − t₀| ≤ 1 Myr — set
by meaning (the Galactic curvature of a relative path, ~(t/170 Myr)², is
invisible there), not numerics; beyond it the layer fades out over 0.2 Myr
and the Model validity hover says what is and is not drawn (§F): regimes 2
and 3 are plan 28 §D/E, not built. **Recognisability** is the RMS change of a
constellation's PAIRWISE separations (a rotation-invariant description of the
figure, so no best-fit rotation is needed — the plan's "after the best-fit
rotation" by another route), its lines fading from RMS 1° to 5° (its stars'
names too, until the follow-up (vii) below: a star keeps its name while it
is drawn); the strokes are grouped by the majority constellation of their
stars (81 groups). Measured: at −48 kyr the Big Dipper reads 4.6° (opacity
0.11), Orion 2.4° (0.66), Leo 2.2°, Cassiopeia 3.3°, Scorpius 1.7°; at
−198 kyr every shape is gone (7–16°); at −998 kyr the regime is still linear
(the shapes 20–45°), at −1.15 Myr the layer is fading (0.24), at −10 Myr off.

**The referee and what it measured** (`scripts/star_motion_reference.py`
--write → `data/star-motion-reference.json`, a RECORD with the catalogue's
sha256 as its input — CI's Python runner has no astropy, so the record is
generated by hand and the browser gate reads it): astropy's
`SkyCoord.apply_space_motion` (ERFA pmsafe) on the same catalogue values for
Sirius, Arcturus, α Centauri A, 61 Cygni A and Groombridge 1830 at ±10 kyr
and ±100 kyr (the plan's Barnard's star is V 9.5, outside the catalogue; the
two fastest naked-eye stars stand in). A UTC year far from today has no
leap-second table — ERFA's taiutc refuses it — so both epochs are TDB. The
scene agrees to 0.00″ at 10 kyr and 0.4″ at 100 kyr for Sirius, 0.3″ / 4″
for α Cen, 0.0″ / 4.9″ for Arcturus — inside the plan's 1″ / 10″ — but 2″ /
59″ for Groombridge 1830 and 1″ / 17″ for 61 Cyg. The gap is NOT the
catalogue's rounding: isolated with astropy itself, it is zero for a star
without proper motion, unchanged by the radial velocity, and ten times larger
at ten times the distance for the same angular motion — the rigorous model's
light-time geometry on the TRANSVERSE path. Two candidate corrections (the
observed-span-minus-Δd/c light-time step, the Doppler factor on the
velocities, in both signs and combinations) all ENLARGED the gap (to 96″ in
the plan's own form), so the gap was pinned per star as a regression value
(61 Cyg 2″ / 20″, Groombridge 3″ / 65″) and the term named open. It is
RESOLVED in the follow-up block at the end of this section (the referee's
model decomposed with its own library: two terms of the same size and
opposite sign, each alone enlarging the gap). A referee whose own model you
have not read is a number, not a check: name the model on both sides before
setting a tolerance.

**The gates.** `tools/verify/star-catalogue.js` (the tenth gate, 1 s): the v2
columns, the epoch, every row finite, no HIP twice, the recorded counts ≡
the rows, the pinned sizes, every stroke HIP in the catalogue (a stroke
through a missing star would drop a vertex unseen), Sirius and Arcturus by
value, the referee record generated on THIS catalogue (its sha256 — a
catalogue change without a regenerated referee fails naming the command),
the sources' canonical hashes against the cache where present; since §D the
orbit model — the closed form against the exact integrator at its measured
floor, the integrator's step convergence, Gliese 710's closest approach ≡
the pinned value inside the published bracket — and the arriving stars'
manifest and binary (the sha256, the size, every value finite, the
distances within 1.5 kpc, the visible-today count recomputed from the rows,
the colour relations' rms, the cuts ≡ the orbit home, the cached source's
canonical hash); since §F2 the zodiac band — Roman's table (357 boxes, 88
constellations, its source's canonical hash), the J2000 ecliptic's thirteen
crossings with Ophiuchus's 18.60°, and the referee record: the solver on
the recorded ecliptic-of-date frames ≡ the recorded crossings bit for bit,
astropy's name ≡ the solver's at all 2,520 samples, astropy's own boundary
within 25″ of every crossing entering the same constellation (its
geocentric frame's aberration); fail-proven with
`ESSRT_STAR_CATALOGUE_PLANT=1` (one HIP duplicated). The browser gate
`test/browser/sky-of-date.test.mjs` (in `test:snapshot`): the referee per
star, purity (a direction the same in any order of asking; a landing
re-read bit-for-bit), the fades at −48 kyr and −198 kyr by band, the regime
at −998 kyr / −1.15 Myr / −10 Myr with the dome untouched, the counts ≡ the
catalogue's `_meta`, the 3-D field (Sirius 2.637 pc / M +1.45 in scene
units, the sky pass's scene and far camera, the catalogue on the Sun, the
Sun point's M_V, the 2,000-pc cap, α Cen B the nearest star); fail-proven
with `ESSRT_SKY_PLANT=1` (the scene's reading shifted 2″). The catalogue gate
pins the nearest star (1.2–1.3 pc) and at most ten prior-distance stars
within 50 pc — the photometric clump's signature. **Two harness traps:** the landing hook takes the Year
of date's STRING form (`'-48000 d172'`), a number lands nowhere and the smoke
read the same year five times; and `python3 -I` (isolated mode, the rule for
untrusted downloads) does not see the user's astropy — a script of ours runs
without it.

**§E, from the owner's three observations on the first build.** (1) "At the
genesis I see no stars" — the layer faded to nothing beyond ±1 Myr. Keeping
today's catalogue there would show a sky that never existed (by 100 Myr the
bright stars of today are elsewhere or unborn), so the fade's TARGET changed,
not the fade: the catalogue hands over, across 1.0–1.2 Myr, to plan 28 §E's
statistically equivalent sky — every catalogue star keeps its magnitude and
its Galactic latitude and takes a seeded longitude (mulberry32 on the 100-Myr
cell, counted from J2000: cell −1 at −10 Myr, −45 at the genesis), the same
brightnesses and the same spread about the band, no shape and no name; the
hover calls it an illustration. (2) "Zooming out, the live version kept a
layer of stars that is gone now" — the former 100,000 random points sat on a
10⁶-unit sphere, ten times the dome's radius, so they survived the camera's
exit from the dome by accident of their radius. The sky is now what it is, a
backdrop at infinity: the dome, the tiers, the lines and the names in one
group that follows the camera's POSITION every frame (its rotation stays the
J2000 alignment the star-field rows pin — the containers' inherited
translation from the Earth axis frame's matrixWorld is zeroed), drawn first
(renderOrder −100 … −94) with no depth writes, so the planets and orbits are
always in front and the sky stays at every zoom. (3) "The Milky Way stays the
same across the whole history" — not beyond regime 1: the Galactic frame
co-rotates with the Sun's orbit, so against the stars and the equinox the
band turns once per 216 Myr (McMillan 2017: R₀ 8.21 kpc, v₀ 233.1 km/s —
ONE home `sky/galactic-frame`, `SUN_GALACTIC_ORBIT`, `galacticTurnRadAtYear`),
clockwise seen from the north Galactic pole, 20.4 turns at the genesis, the
phase fixed by today's direction (the one free choice, named); its brightness
stays (the Sun stays near 8 kpc and within 100 pc of the plane). The
statistical sky is a child of the dome, so it turns with the band. The dome
gate rows undo the turn before reading the alignment. **The handover is per
star, and an opacity enters the light once** (the owner, on the second
look: "at 1.1 Myr the sky is more or less empty"). Two causes. The sprite
shader multiplied both the colour and the alpha by the tier's opacity under
additive blending, so a star's drawn light went as opacity² — at the
midpoint of the cross-fade every star drew a quarter of its light and the
faint tier sank into black; the opacity now enters the alpha only (linear).
And a tier-wide cross-fade still halves every star at the midpoint. So the
handover is PER STAR: each star carries a seeded phase in the window
(mulberry32, kept clear of the ends by the smoothstep's width 0.05) and is
in the catalogue while the regime fade exceeds its phase, its statistical
twin — the same phase on the same star index — appearing as it leaves; at
every instant nearly every star is at full light and the sky never thins
(the gate: at −1.1 Myr, fade 0.50, the catalogue share 0.502; a star's two
alphas sum to 1; the Sun's phase −1, it never hands over). **A TDZ at module
init:** the alignment block handed the dome's pose to the sky module 90 lines
before the module's `const` — "Cannot access 'jO' before initialization" in
the bundle, every browser row dead; the pose goes in at the module's creation.

**The 3-D field, from the owner's second look** ("in the live version we
could zoom out and see the constellations from the outside; and a visitor
could zoom out forever and still reach no other star"). The stars no longer
sit on a sphere: every catalogue star is drawn at its measured distance
(`UNITS_PER_PC` = 206,264.806 × 100 on the scene's 1 AU = 100 — Sirius
5.4 × 10⁷ units from the Sun), the catalogue centred on the Sun each frame, a
sprite's size the star's APPARENT magnitude at the camera (M + 5 log₁₀
d_cam/10 pc, in the shader), so approaching Sirius brightens it and the
neighbourhood is the 3-D cloud it is, the constellations seen from outside
at 10 pc. The main camera's far plane (10⁷ units, 0.05 pc) cannot reach a
star, so the sky is drawn in its OWN pass (`renderFrame`: a sky scene with a
camera of near 10 / far 10¹³ on the main camera's pose, the depth cleared
before the solar system, the name labels projected by the sky camera); the
dome alone stays a backdrop at infinity. Three things the pass exposed. A
`scene.background` COLOUR forces a clear inside three's main pass
(WebGLBackground sets forceClear) — the sky pass vanished without an error;
the renderer's clear colour carries the background now. Once the main
scene's Sun is past its far plane the Sun must be a star too: one point at
the catalogue's origin with M_V 4.81 and B−V 0.65 (Willmer 2018, ApJS 236,
47), V 1.8 from Proxima. And the photometric fallback above. The zoom-out is
capped at the catalogue's reach (2,000 pc — ONE constant for the three sites
that had `Infinity`). Gate rows: Sirius 2.637 pc / M +1.45 in scene units,
the sky pass's scene, camera and Sun offset, the Sun point, the cap, α Cen B
the nearest star.

**§D — the stars' Galactic orbits and the stars that arrive** (the owner:
"can't we make the stars move 20 million years instead of 1? Are there no
sources for a longer time?"). The sources exist: Gaia DR3's 33.8 million
radial velocities. The limit was the model, and finding it took four
referees. (1) Beyond 1 Myr a straight line is not a star's path: the tidal
field and the vertical restoring force curve the relative path of two
neighbours by a per cent of its length at 5 Myr, 15 % at 20 Myr, 40 % at
50 Myr. (2) Hill's linearised epicycle about the LSR (Binney & Tremaine
§3.2.3) read WORSE than the straight line at 1.3 Myr against the exact
integration of its own potential — 0.57 pc for a star 19 pc away where the
line was 0.035 — because the Sun's own 640-pc radial excursion (7 % of R₀)
puts second-order terms of the guiding centre into the relative drift (a
first attempt had also made the frame left-handed, with z toward the north
pole; the Galaxy rotates counterclockwise about the SOUTH pole in a
right-handed triad with x outward and y along the rotation). (3) The
epicycle about each body's own guiding centre in polar coordinates, the
azimuth integrated exactly on the harmonic radius (a closed form with a
branch-corrected arctangent) and the radius carried to second order (the
mean-radius shift ~A²/R₀, 62 pc for the Sun, and its 2κ harmonic; the
initial conditions re-solved by fixed point) reads ≤ 1 % at 50 Myr for
amplitudes ≤ 3 % of R₀, a few per cent at 10–14 %, and puts Gliese 710's
closest approach at 1.295 Myr / 0.055 pc for the published 1.29 / 0.064
(Bailer-Jones et al. 2018; de la Fuente Marcos 2022) — the straight line
0.051. (4) But its floor is THIRD order in the amplitude: Sirius (amplitude
10 % of R₀) 9.7″ from the exact orbit at 100 kyr where the line is 1.3″,
and for the high-velocity stars a naked-eye catalogue holds the series
breaks outright — Arcturus (33 % of R₀) 118° off at 10 kyr, Groombridge
1830 (320 km/s) diverges to NaN. So the scene's evaluator is the
POTENTIAL'S EXACT INTEGRATOR: RK4 in the inertial Galactocentric frame on
the one potential (the power law v_c ∝ R^β with β = −0.162 from the Oort
constants, Ω₀ from McMillan 2017's pair — the dome's — Bovy 2017's B, the
harmonic vertical term on McKee et al. 2015's ρ₀, the Sun's velocity
Schönrich et al. 2010, its height Bennett & Bovy 2019), on a DETERMINISTIC
schedule so a position is pure in the year: nodes every 5 Myr from the
catalogue epoch cached in the worker, each reached by whole 1-Myr steps, a
year reached from its node by equal steps (the named tier: 12 ms per
update; the arriving tier on 2-Myr steps and 10-Myr nodes: 125 ms; a
landing that builds new nodes settles in 1.5–2.5 s). The closed form stays
the potential's analytic check, gated against the integrator at its
measured floor (1.13 % at 2.9 % amplitude, 11.1 % at 12.8 %, over
±50 Myr — pinned as a regression, never as accuracy), and the amplitude is
a diagnostic. The era referee holds at the tidal level (Sirius 1.3″ at
100 kyr, Arcturus 7.2″, all inside the astropy tolerances).

**The stars that arrive** (`tools/pipeline/import-gaia-neighbours.js`,
`public/input/stars-gaia.bin` + `.json`): a relative speed of 20 km/s
carries a star 400 pc in 20 Myr, so the bright sky of that epoch is made of
stars that today sit hundreds of parsecs away, fainter than Hipparcos's
V 8. The superset is every Gaia DR3 star within 1.5 kpc with a radial
velocity brighter than M_G 2 (the stars a naked-eye sky is made of at any
epoch; the fainter background thins with the distance in time, said so):
1,154,102 rows — the anonymous asynchronous job is capped at 60 s and the
synchronous stream is CUT at ~60 s on a row boundary, at a multiple of
8,192 rows, which a last-line check cannot see: 64 chunks on
`random_index`, each verified against the archive's own COUNT for its
range. V and B−V come from G and BP−RP through cubics fitted at run time on
the 21,090 Hipparcos-matched rows (rms 0.014 / 0.038 mag); every star is
integrated over ±50 Myr at 0.5-Myr samples against the Sun's own orbit;
213,979 are kept that ever reach V 8.05 — 119,024 of the bright superset and
94,955 of the faint one (the follow-up below; 119,410 bright before the
inertial velocities and the colour relations refitted on both supersets'
27,203 matched rows: a few hundred marginal stars flipped; a first build selected by the
closed form with a 15 % amplitude cut and lost 411,311 of the superset — a
third, the fast stars that arrive from farthest); 8,925 of them are within
V 8 today (Hipparcos is incomplete past 7.3 — the faint superset supplies
the rest), 53,283 ever naked-eye; 6.8 MB of Float32 columns, loaded after
the catalogue. In the scene they brighten
in past the shader's V 8 cut and the leaving stars fade; a star outliving
its main-sequence lifetime fades (τ = 10 Gyr (L/L☉)^−0.714, a band: every
star mid-life, births not predicted); the catalogue regime ends at ±50 Myr
and the per-star handover to the statistical sky runs 50–60 Myr; an
integration is CLAMPED there — a genesis landing had integrated 880 nodes
of 41,000 stars, a minute of stale positions that every later gate row
read. By 20 Myr a star's velocity error of 1 km/s is 20 pc, degrees of
direction for a nearby star: the sky is statistically right, not a star
chart (the hover says so). The sky reports loaded only once the worker is
ready and the first positions are in (a landing read before that saw the
epoch's sky and kept it as the purity row's reference). **The dev build is
another bundler mode — test it too.** The owner's first look (`npm run
dev`) showed no stars at all while every gate on the production build was
green: Parcel's dev build (no scope hoisting) split the worker's physics
modules into a shared bundle the worker never loaded ("Cannot find module"
at its first line), the worker died, the sky's load never resolved and
every sprite sat at the origin where its geometry had been zero-filled.
Three fixes: the sprites are built at the EPOCH's positions (a dead worker
shows the J2000 sky, never an empty one); a worker that errors or stays
silent for 20 s hands the orbits to the main thread and says so in the
console; and `@parcel/bundler-default` carries `disableSharedBundles`, so
the worker's bundle stands alone in both builds (the worker is a classic
one; measured on a `--no-scope-hoist` build served to the harness through
`ESSRT_DIST_DIR`). **A sky curve is drawn on the sphere** (the owner: the
artistic layout "is no longer showing the proper constellation"): the
curved layout's Catmull-Rom spline ran through the stars' 3-D positions,
fine while they sat on one sphere and a whip across the sky once a stroke's
stars sat tenfold apart in distance — the spline overshot in depth. The
spline now runs through the stars' DIRECTIONS and each sample is put at the
log-interpolated distance between its two stars, so the curve passes through
the stars in 3-D and projects as a smooth arc from the Sun; the gate reads
Orion's and the Big Dipper's six curves within 1.1° of their strokes'
great-circle polylines, ending on their stars (`constellationLineProbe`).
**A sprite is sized in DEVICE pixels** (the owner: "sometimes the stars
seem brighter than other times, it doesn't appear stable"): the render
loop's adaptive pixel ratio drops 2 → 1 below 30 fps and restores it above
40, and a constant `gl_PointSize` then covers twice the screen — the whole
sky brightened and dimmed with the frame rate (the sky pass made the
switch more frequent). The sprites' base size now follows
`renderer.getPixelRatio()` every frame — and the look it holds is the one
the owner accepted, which was the ratio-2 one (a first normalisation pinned
the ratio-1 size: "too bright all the time"): the device size is the setting
× ratio / 2; the gate reads it, and `?dpr=` pins the ratio for an A/B look.

**§E's vertical knob, built** (the owner picked it up): the Sun oscillates
about the Galactic plane in the one-home potential — z = z☉ cos νt +
(W☉/ν) sin νt, amplitude 102 pc, period 85 Myr — and the band's midplane
seen from height z lies at −atan(z/D) for light at an effective distance D,
a uniform latitude shift, which on an equirectangular dome is the texture's
vertical offset: 0.79° south today (z☉ 20.8 pc north), 3.5° at −60 Myr
(z 91 pc). D = 1.5 kpc is an illustration parameter (the optical band is the
disc's light within one to two kiloparsecs, dust closing the view beyond);
the Magellanic Clouds shift with the texture all the same — said so. ONE
home `sunHeightPcAtYear` / `milkyWayLatitudeShiftDegAtYear` in
`sky/galactic-orbits`; the gate reads z, the shift and the offset at J2000
and −60 Myr.

**§F2 — the zodiac band on the ecliptic of date.** The IAU boundaries are
COORDINATE LINES of the B1875 equatorial frame (Delporte 1930), and Roman
(1987, PASP 99, 695; VizieR VI/42) reduced them to 357 boxes read in order
— the same table astropy's `get_constellation` reads. The band was thirteen
boundary LONGITUDES read on the J2000 ecliptic and shifted by the precession
of the equinox, exact only while the ecliptic of date lay on the J2000
ecliptic; it is now solved per engine year on the scene's own ecliptic of
date (R4: the placed Earth frame's equinox and pole, taken through the star
containers' J2000 alignment into equatorial J2000) by ONE home
`sky/ecliptic-constellations`: every point of the ecliptic of date precessed
to B1875 (the IAU 1976 angles — 0.4″ from astropy's over 125 years, under
the boundaries' rounding) and looked up in Roman's table, the crossings
bisected to 1e-6°, pure in the year (1 ms). The tilted ecliptic of date
grazes corners the J2000 one misses: fifteen crossings at −10 kyr (Cetus
between the two halves of Pisces), sixteen at +10 kyr (Cetus, Orion between
Taurus and Gemini), seventeen at −100 kyr and −1 Myr. The band rides the
Earth frame of date like the signs ring; the Planet Orbit Analysis export's
band and its "vernal equinox … in" row read the same crossings (longitude 0
of the list); inside the catalogue regime only, nothing beyond. **The
referee's frame, named before its tolerance:** the record
(`data/zodiac-boundary-reference.json`, written headlessly from the built
scene by `tools/pipeline/record-zodiac-boundaries.mjs` and completed by
`scripts/zodiac_boundary_reference.py`) gives astropy the J2000 directions
of every degree of the ecliptic of date at seven epochs (J2000, ±3000,
±10 kyr, −100 kyr, −1 Myr): 2,520 of 2,520 names agree, but astropy's own
boundaries, bisected along the same ecliptic, sit 6–21″ from the solver's in
a sinusoid of longitude with a 20.5″ amplitude — the ANNUAL ABERRATION:
`get_constellation` transforms its input to `PrecessedGeocentric(B1875)` at
obstime J2000.0, a geocentric frame, and a coordinate line has no aberration.
A first check with `separation()` read 0.00″ between that frame and
`FK5(B1875)` because separation TRANSFORMS the other coordinate into the
first's frame before measuring; comparing the two frames' RA and Dec
directly read ±20.5″. So the gate pins astropy's boundary within 25″ of
every crossing (the measured worst 20.9″) and the entered constellation
identical, never the plan's 1e-3° against this referee; the J2000 ecliptic's
thirteen crossings and Ophiuchus's 18.60° (18.9 days of the Sun's path) are
pinned by value.

**The follow-ups of plan 28 (the owner: "pick up the open items").**
(i) **The light-time term, resolved — a referee's two terms can cancel, so
decompose its model with its own library before adding a term.** ERFA's
`starpm` (astropy's `apply_space_motion`), re-run step by step with pyerfa
on the five referee stars, is two operations: `starpv` converts the
catalogue's OBSERVED rates — the proper motion is the apparent angular rate,
the radial velocity the Doppler one — to the inertial space velocity by
Stumpff's (1985, A&A 144, 232) relativistic factors, ~v_r/c (0.16 km/s for
Groombridge 1830); then the straight line on that velocity is placed at the
EMISSION instant, dt + tl₁ − tl₂ (the light times before and after). Each
term is ~1e-4 of the motion with the opposite first-order sign: Groombridge
1830 at 100 kyr, the velocity term 96″, the light-time term 43″, the net
52″ — which is why either one alone had enlarged the gap, and the explicit
re-implementation reproduces astropy to 0.0000″ at every star-epoch. So the
one home `sky/galactic-orbits` now reads the catalogue rates as observed
rates (`inertialVelocityFactors`, the same fixed point as `starpv`; the Node
gate holds it to pyerfa's velocity at 1e-6 km/s, measured 2e-8) and the scene
draws the GEOMETRIC place — where a star IS at the instant, the place a
camera flying to it needs — while the referee record carries both places and
the light-time term between them: the scene within 1″ / 10″ of the geometric
place for EVERY star (measured 0.03″ / 2.9″, the residual the tidal
curvature of the Galactic orbit), and the apparent place the recorded term
away (2.3″ Sirius, 43″ Groombridge at 100 kyr). (ii) **Births.** The
lifetime band drew a star while |t| < τ and nothing after: at +40 Myr the
sky had lost every star brighter than M_V −3.5 — Rigel, Deneb, Spica, the
first-magnitude blue stars — with no successor, though a steady population
replaces them. Now a star's statistical twin carries the star's own τ and a
GENERATION ⌊|t|/τ⌋: once the star is dead the twin is drawn at full handover
in every regime, born in a seeded place at the star's Galactic latitude and
distance (one hash draw per cell, star and generation — order-independent),
fading in over the first tenth of its life and out over the last, the place
reseeded per generation; 3,192 of the catalogue's 41,394 stars (620
naked-eye, the brightest of the sky) live under the 60-Myr regime, 1,780 are
dead by +30 Myr (the gate counts them from the catalogue's own V and
distance), Rigel (τ 4.4 Myr) is in its sixth generation there at another
place than its generation-0 twin, Sirius (1.1 Gyr) in its own; the hover
says so, an illustration. (iii) **The node prefetch** (the worker's idle
time): after every answer the worker builds, one node per `setTimeout`
tick so a `year` message interleaves, the nodes within ±2 of the current one
in the direction of travel first, up to the regime's clamp (the init carries
the limit — a genesis landing had integrated 880 nodes once); nodes farther
than 6 from the current one are dropped, the epoch's never, so the memory is
bounded (13 nodes per tier: 26 MB named, 74 MB arriving) and a dropped node
rebuilds from its neighbour by the same steps — a prefetched node IS the
landing's node bit for bit (the gate: Sirius's drawn position after a
prefetched landing ≡ the main thread's own integration from the epoch,
1.8e-8). A landing one node ahead reports `hit`; a jump across the regime
reports a miss and builds its chain. (iv) **A lazy sampler keyed by tier is
keyed by DIRECTION too** — found by the prefetch rows' landing sequence
(−70 Myr, +7 Myr, −47 Myr): the browser kept ONE deep-tier sampler under
`'deep'` while tracking the walked range per direction, so the future landing
REPLACED the past-built sampler with one on [0, +7 Myr], the next past landing
short of −70 Myr saw its range "already walked", read the future sampler and
threw "outside the built range" — the landing handler died (reproducible by
hand: a deep past jump, a deep future jump, a nearer past jump). The package
twin rebuilds its sampler per call and never had it. One sampler per
direction now; the gate lands the sequence. (v) **The faint background's
completeness** — the superset of arriving stars was Gaia's M_G < 2 within
1.5 kpc (1.15 million rows); the stars fainter than M_G 2 that reach V 8 come
from within 160 pc (M_G 2) to 40 pc (M_G 5), and their counts within 1.5 kpc
are 1.30 / 4.47 / 5.10 / 2.68 million per magnitude from M_G 2 to 6 — a
plain extension is a day of the archive's 60-s streams. The straight line's
closest approach and its time are computable in ADQL from the six-dimensional
row, so the faint superset is pre-filtered SERVER-SIDE to the stars whose
line passes within 2 r(M) inside ±30 Myr (r the V-8 distance with a 1-mag
colour margin) — complete to the ±20 Myr where the line is within ~15 % of
the orbit, the importer's integration still deciding; the fetch is a repo
script now (`tools/pipeline/fetch-gaia-neighbours.js`, the first fetch had
lived in a session scratchpad), each chunk verified against the archive's
COUNT, the faint cache hashed beside the bright one. 809,928 rows pass the
pre-filter (a fortieth of the 11 million); the archive served them at five
minutes per 17,000-row chunk that night (the owner paused the fetch at 11
verified chunks) and the owner's registered account fetched them as one
asynchronous job the next day (below). The importer reads both supersets:
213,979 stars kept, 94,955 of them faint, 8,925 within V 8 today for the
Hipparcos-only 7,203 — the faint background COMPLETE to ~±20 Myr, said in
the hover through the manifest's `sourceFaint`. Two archive traps: the
anonymous queue refuses with 429 for hours at a time ("50 jobs"), so the
fetch waits and retries; and the planner evaluates `LOG10(parallax)` on
negative-parallax rows BEFORE the parallax cut ("cannot take logarithm of a
negative number" on a `random_index` chunk while the whole-table COUNT had
run), so a magnitude cut is written as a parallax bound and r(M) as
10 · 10^((19 − G)/5)/plx — no logarithm in the clause. A cut stream ends
with 8,192·k + 1 rows (8,193 and 16,385 in the logs), not a multiple of
8,192: a completeness rule written from memory as "a multiple" accepted
every cut chunk of a run — 562,783 rows for the archive's 809,928 — so any
stream of at least a grain is verified against the range's COUNT and the
whole set against the archive's total before the file is written; a query
cost a minute whatever its size that morning (the archive's latency, not the
scan), so four chunks run in flight — and by late morning the archive
aborted nearly every query, so the owner's registered account takes the
whole superset as ONE asynchronous job instead (`--async --user`: the job
submitted, its phase polled, its result checked against a COUNT job; the
password asked for in the terminal without echo, never in the repo or a
transcript; the protocol proven on the anonymous COUNT job, 34 s). And one harness
trap: `npm run check` run BESIDE `npm run test:browser` reported
`scene-year-lengths.js FAIL (exit 1)` with no message — the suite runner's
300-s timeout on a gate that takes 185 s alone, met under the browser
tier's CPU load; the gate passed standalone (54 checks). The two tiers run
one after the other. (vi) **A renderer with a one-shot flag and a clearing
step cannot be called twice per frame** (the owner: "the labels when we zoom
into earth are no longer available"): the label layer's custom render
returns unless `needsLabelUpdate` is set, clears the flag, WIPES the layer
and places one scene's labels — and the realism pass had the frame call it
twice, the sky scene under the sky camera first, the main scene second. The
first call consumed the flag, the second returned at once: every main-scene
label — the wobble centre, the perihelion of Earth, the planet names, the
inclination labels — vanished from 391a6268 on while the star names stayed,
and no row counted the main scene's labels. One pass over both
(scene, camera) pairs now (`renderPasses`: one flag check, one clear, each
scene traversed under its own camera); the gate reads the layer after a
frame — a star name and the main scene's labels, the wobble centre and the
perihelion among them, together. (vii) **A name belongs to the star, a
shape to the chance alignment** (the owner, at +2 Myr: "only the
constellations are not needed at that timescale, but the star names should
be there"): the names had faded with their constellation's recognisability,
so beyond ~200 kyr only the stars outside any figure kept theirs. A label's
opacity is now the star's own drawn alpha — its handover share, its V-8
visibility of date, its lifetime (the shader's law in JS) — so a star keeps
its name for as long as it is drawn and loses it with the catalogue; the
gate reads at least 300 of the 367 names showing at +2 Myr with Orion's
lines gone (measured 335; 103 at +30 Myr, the fast stars gone and the
short-lived replaced), none at −70 Myr. A first row read 103 and failed
because it was placed after the +30 Myr landing — a gate row reads the
state of the landing it names. (viii) **The supernova illustration** (the
owner, on the two named stars the band ends by +2 Myr, Almaaz and Polis:
"did we then end them with a supernova?" — and "a menu item like the
eclipses, jump to prev / next, made clear it will not be on this date
exactly"). The band's end for a star of ≳ 8 M☉ is a core-collapse
supernova, not a fade: ONE home `sky/supernova` carries the candidate rule
(M_V ≤ −2.5 — 8 M☉ on L ∝ M^3.5 is M_V −3.1, the band's grain a magnitude;
3,819 of the catalogue's stars, 70 of them named), the band's instants (the
star itself at +τ, generation 0; its successors at +(g+1)τ; the earlier
generations' deaths at −gτ — the steady state: 15,974 events within
±60 Myr, Rigel's 13 + 13) and the flash: the mean type II-P peak M_V −16.9
(Richardson et al. 2014, AJ 147, 118), a two-week rise linear in flux, a
hundred-day plateau, the ⁵⁶Co tail at 0.98 mag per 100 d — V −9.5 at
Rigel's 300 pc, −5.1 at Almaaz's 2.3 kpc, within V 8 for ~1,880 d at
300 pc. The sky draws the flashes of the day on their own tier (a point per
alive event, its absolute magnitude the flash's, so the shader's apparent
magnitude and V-8 cut do the rest; the sprite-size law continued to 2.0 of
the base on a base three times the stars' — the owner's "a few magnitudes
above the brightest star"; updated on every call, since a flash lives
weeks and the sprites' step is a year). The folder beside the eclipses
jumps to the previous or next flash: the event's engine year to a UT
Julian Day by the bridge's Newton inverse (`_jdUTOfEngineYear`, a unit
slope, 1e-6 d), the landing through the eclipse jump's own path, the camera
to the far side of its target from the flash (the sky is a backdrop at
infinity) — and says on every surface that the instant is the band's, not
a date: the band knows a star's brightness, not its age (Betelgeuse gets
11 Myr on it; the real star may explode within 100,000 years). Gates: the
Node rows (the rule, Rigel's instants, the light curve's shape, the
magnitudes), the browser rows (the first event after J2000 the shortest-
lived candidate's own end — HIP 89341 at +1.16 Myr — and the one before it
that star's earlier generation; a jump landing on the peak to a day with
the flash alive at its peak magnitude and the camera's gaze ≥ 0.99 on it;
two jumps back an earlier generation at a seeded place; null beyond the
regime). A third button, **Nearest** (the owner: "when will the closest to
earth supernova be?"), lands on the flash nearest to Earth at its peak among
the stars' OWN ends on their integrated orbits (a seeded successor's place
is statistics): HIP 111022, 505 pc today, 79 pc at +26.7 Myr, V −12.4 —
the full Moon's brightness; the named ones Alnitak (+15.3 Myr, 249 pc),
Aladfar (+36.2, 226), Sadalsuud (+51.3, 264). Said with it: 27 Myr of
orbit turns a 1 km/s velocity error into 27 pc, and the band dates no real
star (Spica at 77 pc and Betelgeuse at 170 pc could go much sooner).

**Also measured:** the 400,000 arriving stars (Gaia DR3 within 1.5 kpc that ever reach V 8 within ±50 Myr, their epicycle amplitudes ≤ 15 % of R₀) ride the closed form while the named catalogue is integrated; Hill's epicycle about the LSR was worse than the straight line at 1.3 Myr (the Sun's own 640-pc excursion), Sirius's epicycle floor is 9.7″ at 100 kyr and Arcturus breaks it outright (118° at 10 kyr); 3,192 catalogue stars live under 60 Myr; a genesis landing once integrated 880 nodes of 41,000 stars; the IAU boundary names all agree with astropy while the boundary sits up to 21″ off (20.5″ of annual aberration in the referee's geocentric frame), pinned at 25″; ERFA's two space-motion terms are 96″ and 43″ for Groombridge 1830 at 100 kyr, the net 52″.

### 1.49 The Moon's axial tilt of date is a Cassini state, not a composition — and a frozen figure cannot hold the early Moon

**Plan 31 B's first build (the measurement first: `tools/explore/plan31b-cassini-state-measure.cjs`, 2026-11-18).** The scene composed the Moon's J2000 Cassini state at every age — the measured 1.5424° to the ecliptic plus the 5.15° inclination, 6.70° to the orbit normal — a stated limitation since plan 31 A. The Cassini state is the equilibrium of three rates the regime already carries of date: Ward's (1975) triaxial relation α sin 2(θ − i) + (3/4) n γ sin(θ − i)(1 − cos(θ − i)) + 2 Ω̇ sin θ = 0 with α = (3/2) n (C − A)/C, θ the spin axis's angle from the Laplace pole, i the free inclination to the Laplace plane, Ω̇ the node's regression rate, n the mean motion — Peale 1969's physics as the IAU 2023 symposium paper on synchronous satellites reproduces it (its eq. 2). On the shipped regime it reproduces today's Moon to 0.03° (θ −1.57°, ε −6.73°; the figure's rounding and the free inclination's 0.01°). **The measurement that decides the figure:** with today's moment differences ((C − A)/C 6.3e-4, Yoder 1995; (B − A)/C 2.28e-4, Williams et al. 2014) FROZEN at every age — Ward's own assumption — the low-obliquity state 1 does not exist inside ~7 R⊕: the J₂ regime's 3-yr node regression is too fast for today's figure to follow. So the early figure must be HYDROSTATIC, the moment differences ∝ the tidal and rotational distortion ∝ n² ∝ a⁻³ inside the radius where today's figure was hydrostatic (15 R⊕ Peale 1969, 21 R⊕ Williams et al. 2001), today's values beyond; a_h moves only the first hundred million years (ε 0.3–1°). On that reading the Moon is in state 1 from the edge, ε rises to 2° at 12 R⊕, 5° at 27, 13° at 32 and 27° at 33.45 R⊕ (4,152 Ma; 33.76 / 4,122 on κ = 1/4), where state 1 merges with its unstable partner and vanishes — **Ward's 34 R⊕ reproduced on the cited history** (Ćuk et al. 2021: 27 hydrostatic, 34 with a fossil figure) — and the Moon falls to state 2 at ε ≈ −51°, decaying with the recession: 45° at 4.0 Ga, 24° at 40 R⊕, 13° at 45, 9.3° at 2.46 Ga, 8.2° at 1.4 Ga, 6.7° today. The band's four readings (κ = 1/2 or 1/4, a_h 15 or 21 R⊕) lie within 2° of each other at 2.46 Ga and their transitions within 0.3 R⊕. **The build:** ONE home `moon/cassini-state` (the equation's roots by a sign scan and bisection, the four states named, the occupied state 1 before the transition and 2 after, the transition memoised by bisection on the age, the shipped value anchored on the measured J2000 composition by the ratio 0.996 — exact at J2000), built by the browser on the chain's readers and by the Node gates on tools/lib's; the scene re-poses the Moon mesh's axis every frame from it (memoised on a 100-yr grain: the state solve is ~1 ms), the Planet Info row "Axial tilt (of date)" reads it with the band, the state, the transition and the standing in its hover — DERIVED on the regime and a cited figure, a labelled band, never a dated event; the transition is Ward's non-equilibrium episode (a damped oscillation), drawn as the equilibrium jump and said so. **Gates:** the regime gate (`test:laplace-regime`): the anchor exact, the equation's own J2000 state within 0.05°, the frozen figure holding no state 1 at the edge, state 1 at the edge under 1.5°, the transition at 33–34.5 R⊕ in 4,100–4,200 Ma with the last state-1 obliquity 20–30° and state 2 there 40–60°, state 2 at 2.46 Ga 8.5–10.5° and at 1.4 Ga 7.5–9°, the band within 2°, purity in the age; the epoch gate: the drawn axis ≡ the Node twin's state at the 2024 eclipse, −400 Myr, 2.46 Ga and the edge (1e-9°), state 1 at the edge, state 2 in the era with the measured composition. The surface golden re-recorded for the Moon's row (of date, no longer a constant). **The Obliquity Moon tab** (the owner: "a new tab … like Earth Obliquity") in the Earth–Moon Genesis Analysis panel: the obliquity to the orbit normal as the solid curve on the shipped reading, the tilt to the Laplace pole dashed, the band's four readings as the ribbon (240 samples, one Cassini solve per reading, ~1.5 s for the full range), the subtitle reading the history forward from the genesis with the standing; the tools-panels gate clicks every tab of the panel (eight render a curve, no page error) and reads the Moon tab's data through `moonObliquityAtAge` (state 1 under 1.5° at the edge, 15–25° at 4,180 Ma, above 40° in state 2 at 4,100 Ma with the band spanning both states, 8.5–10.5° at 2.46 Ga, 6.70° today). The owner, on the chart's corner at 4.13 Ga ("it goes to 50.6° and then all of a sudden goes down — why?"): the corner is the transition — state 1 stretched to 27° as the figure's hold weakens against the node's drag, then no equilibrium left on that side, the hand-over to state 2 at 51° and its relaxation; the equilibrium curves draw it as a jump where the real Moon fell into a free oscillation that internal friction damped over an interval the model does not derive — so the chart shades the window between the band's earliest and latest transition (4,122–4,152 Ma) and labels it Ward's non-equilibrium episode, drawn as the equilibrium jump; the gate reads the shaded window. **Not built (riders):** the API endpoint and a registry key for the tilt of date (a model slice edit — the next cascade). Part B's own measurement beside it (the early recession's time) is in the plan's status block: the cited history's first sample sits at 6.18 R⊕ with its band's lower edge at the Roche zone, the constant-dissipation law read off its first 1 / 3 / 10 samples spreads 16-fold, the Roche crossing 2e4–3e5 yr, the input's early dissipation 2–5× today's.

**Parts B + C — the Moon's origin as ONE tour chapter on a scenario clock (the owner's decisions of 2026-11-18: the 3-sample window ships, 1 and 10 the band; tour-only, the navigable domain stays the cited history; the particle sequence as the medium; the alternatives named on the card, not drawn).** What a browser can honestly show is not a hydrodynamic run (an SPH run is a supercomputer's; a toy N-body in the page would be the §1.39 class of plausible fake) but a KEYFRAMED SEQUENCE whose times and extents are the published runs' — Theia's approach and the contact-and-shear hours (Canup 2004: a Mars-class impactor, ~45°, near the escape velocity), the debris in orbit within a day (Canup 2004), the disk of ~2 lunar masses inside ~5 R⊕ (Ida, Canup & Stewart 1997), the accretion outside the Roche zone within a month to a year (Kokubo, Ida & Makino 2000), then the early recession — with the particle POSITIONS inside each phase a seeded sketch, said so on every card ("illustrated after Canup 2004 …"). ONE home `src/moon-origin-chapter.js` carries the phase table (scenario seconds from the contact, screen seconds per phase), the scenario clock's label ("1 h 20 min before contact", "day 9", "month 4", "year 111,749"), the objects (Theia and the accreting Moon as meshes on the magma-ocean map, 3,000 debris sprites on the sky's glow texture, in units of the Earth's DRAWN radius in the Moon's orbit plane of date on the Earth's world position) and the card's body. The chapter is the tour's FIRST station, on the SAME landing as the genesis: the simulator's instant stays on the edge and the Date/Time fields never move (the gate reads the UT axis before, inside and after the chapter); the scene's Moon, its orbit line and its trace are hidden while the chapter draws its own and restored on leaving; the hold is the chapter's own end (`originChapterTick` at the render loop's end advances it and rewrites the card's body, through the label flag so the idling loop draws the next frame without a forced scene update; the tour's Pause holds it); a skip to a phase's end poses it at u = 1, where the next tick hands the tour over — so a reader holds the tour paused over the skip (the first snapshot run found the test's own "next" landing on station 2). The only derived content is the hand-off, ONE home `@essrt/physics` `moon/early-recession` (`createEarlyRecession`: the law da/dt = K a^(−11/2) with K read off the history's last m samples INSIDE the domain — the reader of date stops 15 kyr short of the first sample —, `yearsFromRoche`, `distanceReAtYears` (the inverse, closing on itself to 1e-9), `handover` (the domain's edge distance 6.22 R⊕ after ~1.1e5 yr on the 3-sample window, the band 1.9e4–3.0e5) and `stateAt` by the constant-L chain — the SAME operations as the chain's published LOD (layer0's `lodSecondsCore`: the orbit's angular momentum as the Moon's mass × √(GM a) × the eccentricity factor, the moment of inertia of date read at the edge age): at the first station a 5.1-h day, a 10.4-h month, the Moon 8.2° across, locked within ~6 yr (Peale 1977, t ∝ a⁶) — the first station being 3.8 R⊕, where the cited accretion runs assemble the Moon (1.2–1.4 Roche radii of 2.9; the owner's decision of 2026-11-19 — a first build sat at 3.0, the Roche limit itself, contradicting the chapter's own citation; the time to the first sample moved 3 %); a first form with the reduced mass read 5.485 h at the hand-over where the next station's card reads the chain's 5.510, so the regime gate holds the hand-over day ≡ the chain's LOD at the edge to 1e-9); the browser builds it on the chain's readers, the Node gates on tools/lib's. **The owner's first run ("it is causing a lot of performance") measured headless:** the chapter's JavaScript is ~1 ms per frame (the 3,000-particle loop) and the card's layout 1–2 ms; the load was GPU fill — a `PointsMaterial.size` is in SCENE units and ignores the group's scale, so the first build's 0.06 was 14 Earth radii per sprite (the Earth's drawn radius is 0.0043 units), ~360 px on a 720-px canvas, 3,000 of them additive: ~4·10⁸ blended pixels per frame (the disk phase at 2.8 fps in software GL against 3.6 for the other phases and 3.4 for ordinary Play at the same epoch). The size is 0.2 R now (5–8 px at the 14-R framing), the chapter wakes the idle loop by its own condition (the label flag also ran the CSS2D pass over both scenes every frame), and the card rebuilds at 10 Hz. **A size in scene units beside a geometry in a scaled group is the §1.46 class — a unit the transform does not carry.** The cited accretion distance (1.2–1.4 Roche radii, 3.5–4 R⊕) against the first build's station at the fluid Roche limit (3 R⊕) was the owner's choice: 3.8 R⊕ ships. **The second review (the owner: "analyze once again … what could we improve?"), by headless screenshots of every phase:** the staging cut the action off — the camera stood on the Sun's side with the Earth centred, the card lower left and the panel right, and the impact geometry sent the plume down and to the right (half off the bottom edge, behind the panel) and the hand-over Moon under the panel's corner; Theia started 12 R out and was in frame for 2.6 of the approach's 8 s; the disk blended from the plume's one-sided cloud for 62 % of its phase (an off-centre ring); the recession's log-time from year 1 left the Moon at 3.00 R for 12 of 20 s (3.3 R at year 1,000) with a "month 20" clock at its start; the hand-over time was quoted to the year with a 16-fold band. Fixed: **the stage is a yaw** — the focus follow keeps the Earth at the screen's centre every frame (a target offset is overwritten before the draw), so the chapter's one free parameter is its yaw about the orbit normal, chosen at the landing so the plume's and the Moon's azimuth projects straight up (Theia then falls in from the bottom, the receding Moon ends at the top: its azimuth is a function of the phase's progress ending on that side, never a per-frame increment); the camera 16 R out (the visible half-height 4.3 R); **Theia's approach is the exact parabola** of a body falling in from rest at infinity (v_imp ≈ v_esc is the canonical impact's premise, which is why Theia shares the Earth's orbit — a companion from L4/L5, Belbruno & Gott 2005, or the same feeding zone, Mastrobuono-Battisti et al. 2015; its origin named open on the card), the 45° contact fixing the pericentre q = r_c sin² 45° inside the Earth, the time by Barker's equation — checked by hand: 9.48 km/s at the contact point for v_esc 9.49, the angle 45.0°, 3.8 R out at 40 min before contact (the approach starts there now); each phase's blend settles in its first third; the recession runs from year 100 (the accretion's "~10² yr to finish"); the Moon mesh keeps one face to the Earth; the hand-over rows round to two figures; the card says the Earth's own spin is not shown. A heliocentric prelude (Theia at L4 drifting out) would draw one hypothesis with a free drift time — offered, not built. **The plan-34 cascade (2026-11-19, v27.18): the riders of the plans 31 and 33 close-outs, no model value moves.** (i) The Sun's mean-longitude table is its OWN slice (`model/sun-mean-longitude.js`, assembled before the eclipse tier) and the lunar cumulative bank hashes the model's slices MINUS the three whose outputs it never reads — the eclipse tier, the cardinal instants and the published surface (`tools/lib/artifact-inputs.js` `modelSourceFilesExcluding`, the exclusion named in the bank, a named slice refused if it does not exist); the bank's chain counts ride the chain, its carriers the published precession (published-periods.js stays an input), its channel the eccentricity channel, its Sun section the new slice — so an edit to the finders, the formula, the besselian or the surface no longer re-runs the 2-hour bank for identical values (plan 33's build had paid that for the formula's own file). The referee is the bank's plain run on the narrowed set. (ii) The eclipse formula's hardcoded values are named in ONE place: the solver's tuning block (`SOLVER`: the stencil, the floors, the iteration caps, the residual limit — every value the certified one), the recurrence defaults exported (`RECURRENCE_DEFAULTS`; the API's note interpolates them), the registry's synodic month as the mean rate's fallback through the formula's constants, `SECONDS_PER_DAY` through its one home, the engine year of a TT instant through the deep calendar's exact inverse (`jdTTToYear`, the linear Julian form where it answers null) — the eclipse-formula gate and the fixtures bit-exact. (iii) The Moon's axial tilt of date is PUBLISHED: `moon.axialTiltAtYear` and `axialTiltTransition` on the model surface (the lunar slice builds the Cassini state on the chain's readers — the fourth twin beside the browser's, the Node gates' and now the registry's), the API's `/moon` rows (`axialTiltOfDate`: the signed obliquity to the orbit normal, the tilt to the Laplace pole, the occupied state, the band; gated at 2000 — state 2 at the measured composition —, at the Devonian and at the navigable edge — state 1 within 1.5°), and eleven registry keys (`lunarObliquityAtHadeanDeg` 0.98°, `lunarCassiniTransitionRE` 33.45, `…TransitionMa` 4,152 with the band's 4,123–4,152, the obliquity before and after the transition 27.4° / 51.5°, at 2.46 Ga 9.31°, at 1.4 Ga 8.22°, the J2000 anchor 6.6997°); (iv) the eclipse formula's statistics at J2000 as registry keys (the eclipse year 346.62 d, 2.107 seasons per year, 2.32 lunar / 2.31 solar eclipses per year on the mean elements, the Saros as the node family's named pair 223/242); (v) the origin chapter's hand-off as registry keys (the first station 3.8 R⊕, the 5.10-h day, the 10.4-h month, the Moon 8.2° across, the time to the first sample ~110,000 yr with its 19,000–290,000 band). The version label, written before the cascade with the typecheck, re-stamps both banks through the constants embed (rule 14: the known 2.5 h of the 4.5). **A trap met on the way:** the composer's slice ORDER has two hand-written twins — the parity test's frame-freedom probe and the sweep's `model-internals.mjs` compose the slices themselves — and the new slice broke both (`late.sunMeanLongitudeDegAt is not a function`): the parity gate caught the first before the cascade, the sweep failed at its 49th minute on the second, after both banks had re-recorded (the cascade resumes from the stale set; nothing re-ran twice). A slice added to the composer is added to both lists; the one-home fix (the order exported from model.js and consumed by the twins) is an open housekeeping item. **The "Incl. Moon" tab** (the owner, 2026-11-19: "should we also add the ecliptic inclination values?") draws plan 31 A's inclination family as a history beside the obliquity tab rather than on it: the free inclination to the Laplace plane (solid; the κ = ¼ twin in the subtitle: 9.1° for 16.3° at the genesis), the Laplace plane's tilt as DRAWN (dashed — the series' anchor × the chain's shape, 8″ today, 11.5° at the genesis) and the inclination to the ecliptic as the band it swings over each node cycle (|i_L − θ| to i_L + θ: 5.155–5.160° today, 4.8–27.7° at the genesis — the Planet Info rows' range at one date); the tools-panels gate reads the tab's data through `moonInclinationAtAge` at today, 2.46 Ga and the edge. The chapter's last phase runs the recession on the law in log-time to the hand-over, where the next station (the genesis) shows the scene's own Moon at the history's first sample. **Gates:** `test:laplace-regime` (the hand-over 6.1–6.3 R⊕ in 5e4–2e5 yr with the band ordered, the state at 3 R⊕, the inverse closing); the snapshot golden (the chapter station's rows keyed apart from the genesis's — the two share an age —, the chapter active and drawing Theia and the debris at the start with the scene's Moon hidden and the UT date unmoved, the recession's end at the hand-over distance with the hand-off rows on the card, the next station with the chapter stopped and the scene's Moon back); the epoch gate (the browser's hand-off ≡ the Node twin to 1e-9). The chapter's phase table is a sketch's, so its hash is not a gate: a changed keyframe is a changed illustration, not a changed claim. **A harness trap met on this build's check chain:** `scene-year-lengths.js FAIL (exit 1)` with no message, alone this time (the tiers ran one after the other) — the gate passed standalone (54 checks) in 290 s on an idle box where it had measured 185 s two days earlier, with the Node scene path unchanged since the pushed commit (the Cassini commits add one module and one export; the CI run at that commit was green); the suite runner's 300-s `execFileSync` cap was a hang guard sitting 3 % above the gate's measured duration, so it is 600 s now, said so in the runner. The drift's cause is unmeasured and OPEN: time the gate per epoch before the next deep-table change (the four deep rows carry 185 of the 290 s by the plan-18 split).

**Also measured:** the scene had composed the J2000 state (1.54° + 5.15°) at every age; Ward's relation on the regime's node rate, free inclination and mean motion of date reads under 1° to the orbit in the first ~100 Myr, 27° at 33.5 R⊕ (4.15 Ga, Ward's 34 reproduced), a fall to ~50° in state 2, and 6.7° only inside the last ~2.5 Gyr; the anchor is the measured J2000 composition (ratio 0.996).

### 1.50 A documented band is re-read at its source before it is explained — and a distance anchor is checked against its own day by conservation

**Plan 34's first measurement (2026-11-19; `tools/explore/plan34-dissipation-history-measure.cjs`, print-only).** The plan set out to find a second cited ocean-dissipation history because the paleo-anchors gate documented a 7–9 % "Pangaea interval" in which Wu et al. 2024's Moon-distance rows at 300 / 400 / 500 Ma sat 4–5 R⊕ inside the cited history, with a physical story attached (doc 99: a supercontinent-era resonance the globally averaged ocean model smooths over; doc 112 §9 confirmed it as "an interval with edges"). The first instrument — Wu's own three interval recession rates integrated backward from today — reached only 2–3 R⊕ of approach by 300–500 Ma, 2.3–2.9× short of what the rows implied; and the rows put Wu's Moon CLOSER at 300–500 Ma than the paper's one stated distance, 56.73 R⊕ at 650 Ma, which a receding Moon cannot do. Fetched and read at the source (PMC11482302, Fig. 2A at 600 dpi): Wu's geological-record curve reads ≈ 58.6 ± 0.3 R⊕ at 300 Ma, 57.7 ± 0.3 at 400, 57.5 ± 0.4 at 500 — the rows had carried 53–55 / 52–53 / 53–54 since the Phase 19 dossier (2026-08-14), a transcription error of ~5 R⊕ — and the model's 58.63 / 57.81 / 57.60 sit inside every band. The rows' companion LOD rows (22.5–23.0 h at 300, 21.5–22 at 400, 20.9–21.5 at 500) had been right throughout, and by angular-momentum conservation a 21.7-h day at 400 Ma IS a Moon near 57.8 R⊕: the two rows of one anchor contradicted each other for three months while the gate asserted the contradiction as a band and three docs and a website row explained it. **Rules:** a documented deviation is re-read at its SOURCE before any physics is written for it (the gate's "an unexplained improvement fails too" protects the model from tuning, not the dossier from a typo — so the correction is of the referee's numbers, with the model's predictions unmoved, and said so); a pair of rows that one conservation law ties together is checked against each other when entered; a figure-read value carries its reading precision in its `method`. What the record actually carries: Wu's 7 cm/yr century at 300–200 Ma (their intervals 540–325 / 300–200 / 150–0 Ma — doc 99 had 325–200 and 200–0), a ~0.3 R⊕ timing difference against the cited history over 250–325 Ma, two thirds of the composed clock's 2–4 % shortfall against Wu's precession constants at 300 and 500 Ma. **The other two measurements:** the sensitivity of every published quantity to the history (per R⊕ closer beyond 250 Ma: the day −48 min, the year +15.4 solar days, the composed clock +7.8 %, the obliquity beat −3.1 kyr; nothing inside 200 Ma); and the La2004 precession-rate drift of doc 112 §8 (0.0203″/yr over 10 Myr) is NOT the history's recent slope — the cited history's 3.84 cm/yr against the LLR 3.82 La2004 holds constant gives 0.0007″/yr — a quarter of it is the cited obliquity's cosine factor and the rest sits in how the spin enters the composed law (ω/ω₀ on the hydrostatic J₂ ∝ ω²) against La2004's conventions: a precession-law question, moved out of plan 34. The chain's reader refuses a history that is not monotone into the past, so a sensitivity probe is a one-sided step, never a bump.

**The second home (2026-11-20).** The Earth–Moon Genesis Analysis panel overlays Wu's rows from its own table, `WU_ANCHORS` in `src/script.js`, written from the same dossier in Phase 19: the gate's correction left it drawing 54.0 / 52.5 / 53.5 R⊕ under a "±2σ" legend, with three footnotes explaining the retired 4–5 R⊕ "overshoot", and the owner read it off the Moon-distance chart the next day, after the correction had been pushed, documented and reported as closed. §1.18's rule — grep for the LITERAL when a structural set changes — would have found it in a second; the correction had grepped for the rows' ids and the docs' prose. The panel's copy is now a gated twin: `test:literals` parses the table and pins each value to its anchor row's midpoint and each sigma to the row's ±2σ half-width (fail-proven on the stale table itself — six rows — and by `ESSRT_LITERALS_PLANT=2`); a referee's rows, like a model's constants, have ONE home and every twin is pinned to it.

### 1.51 The sidereal angle is the mean Sun's — the last polynomial in deep time, and a UT convention named

**The entry.** §1.34 left the Earth rotation angle's T² term as the open B entry: THE ONE GMST (`eclipse/besselian.cjs computeGmstDeg` — the location tier, the API's observer tier, the audits, the drawn Earth's spin) was the IAU 1982 polynomial T₀ + rate·d + 1.39656″·T² on a J2000-frozen rate: 0.97° at −3000 inside the audit's calibration, 270° mod 360 at −1 Myr, and a rate per solar day that assumes today's days per year (the Devonian has 7.8 % more). The entry's candidate twin was ζ_A + z_A, the accumulated precession in right ascension on the model's own frames, to ship only if it reproduced the IAU quadratic inside the audit's window.

**Measured 2026-11-20 (the instruments in the session scratchpad; the gate carries the readings).** (a) **The model's frames are right at second order.** The equatorial precession matrix built from the one-source frames of date (the spin walk's pole ŝ, the N-body ecliptic n̂, the equinox ĝ ∝ ŝ × n̂ — `earth/frame-of-date`) reads ζ_A + z_A to 2″ of the IAU 1976 polynomial over −135…2026 and 36″ at −3000 — but the GMST polynomial carries NO T³ while ζ_A + z_A carries 0.036″·T³ (352″ at −135): ζ + z is not the sidereal-time quantity beyond T². The quantity is Guinot's non-rotating origin — carried along the moving equator by the minimal rotation that takes the pole on (an axis in the equator), its angle to the equinox read along the equator of date. Transported on the model's frames at 0.5-yr steps it reproduces the IAU 2006 GMST − ERA polynomial (Capitaine 2003 eq. 42) to 0.03–0.12″ over the audit window, 0.3″ at −1000, 8″ at −3000, 51″ at −5000, nothing fitted: the model's ψ̈, χ̈ and ε̇ are the IAU's. The ζ + z difference is the CIO locator s; the origin drifts ~30° per precession cycle (the holonomy 2π(1 − cos ε) = 29.7°, measured 31.9° over one non-closed cycle). (b) **The two forms differ by a UT convention, not physics.** The IAU's UT1 is linear in the Earth rotation angle, so UT1 noon parts from mean-solar noon by 0.3″·T² (0.02 s/cy²: 8 s at −135, 58 s at −3000), and the fictitious mean Sun takes the UT1 argument while the real mean Sun stands where the TT instant puts it — L̇·ΔT apart (33 s at −135, 3.4 min at −3000). The model's UT axis counts SOLAR DAYS OF DATE (§1.36), which is the statement "the mean Sun is on the Greenwich meridian at UT noon" at every age; the only sidereal angle consistent with it is Newcomb's definition on the model's own mean Sun: **GMST = T₀ + 360°·d + [L(t) − L₀]**, L the Sun's tropical mean-longitude table of date (its own slice, banked) at the engine year of the UT instant, T₀ the IAU J2000 sidereal time, the one measured anchor (T₀ − (L₀ − κ_aberration) = 0.53″, a convention residual; nothing typed). Its rate per solar day is 360°·(1 + 1/Y(t)) — the published sidereal day of date (`lengths.siderealDaySeconds` = LOD·Y/(Y + 1)) by the same law: the drawn spin, the umbra's longitude and the published day are one quantity, bounded to the genesis edge (the rate 4600–5900″/cy of precession in RA to −400 Myr, the Sun's tropical rate 360.77°/yr → 447.7 at the edge; the polynomial's 1.1e7″/cy at −1 Myr). No new bank, no polynomial, no fitted term. (c) **The era moves by the convention gap, said so.** Against the retired polynomial the shipped angle is exact at J2000, 0.01 s at the 2024 eclipse, 25 s of time (0.10° of longitude) at −135 and 2.4 min at −3000, and the gap DECOMPOSES to 0.6″: L̇·(ΔT − ΔT₀) plus the model's L against the polynomial's rate and T² (−8 s at −135: 0.3″·T² and 0.5″/cy). The ΔT record cannot resolve it (Stephenson's own σ at −700 is ten minutes); the eclipse audit's 300-km verdicts are two orders above it; the governed ΔT fit does not read the GMST. The audit's re-baseline: every verdict count reproduced, the Babylon −135 row 120 → 113 km and one minute of ΔUT; the lunar alignment's rows likewise within the gap.

**Shipped.** `computeGmstDeg(jdUT, K, sunMeanLongitudeDegAtJD, sunMeanLongitudeJ2000Deg)` with 360°·d reduced to the day's fraction before the multiply (the UT JD's own grain at depth, not 360× it); the API gate's own copy of the polynomial retired for the model's; the polynomial's rate and T² stay in astro-reference as the gate's referee inputs, read by nothing in the model (deleting a JSON key costs a cascade; a key that is a gate's input is a home, not a "kept for" exception — §1.18). Gate `tools/verify/gmst-of-date.js`: the non-rotating origin on the model's frames vs IAU 2006 (≤ 1″ at six audit-window rows, ≤ 15″ at −3000); the shipped angle ≡ T₀ at J2000, ≤ 1″ at the 2024 and 1999 eclipses, its gap to the 1982 polynomial ≤ 60 s over the audit window and ≤ 4 min at −3000 with the decomposition closing to 5″; the rate ≡ 360°·LOD_real/siderealDaySeconds of date at 2000, −3000, −98 kyr, −1 Myr (1e-5°/day) and over 10,000-day spans at −400 Myr, −2 Gyr and the edge (the J2000-frozen rate 56°, 126°, 57° off there). Three plants. **Found by the gate's own build — twice.** `time.jdUTToYear` returned the position-COUNT year, 0.055 % from the TT year (§1.38) — a UT JD solved on it for a deep engine year sat 2.4 Myr off at the edge and read a 176° "rate error"; and the eclipse formula's `engineYearOf` had taken the deep calendar's `jdTTToYear` as "the engine year of a TT instant" since the v27.18 cascade — the of-date amplitudes, regime tags and shadow radii read 25 kyr off at 400 Ma and 2.6 Myr off at the genesis while the finders read the TT year (the deep rows of `eclipse-formula.js` passed on quantities that vary slowly over the offset). The formula's engine year is the TT Julian year by definition now (the dependency removed); the surface's four position accessors are named for their axis (`positionYearToJDUT`, `jdUTToPositionYear`, `positionYearToJDTT`, `jdTTToPositionYear`; the old names deprecated aliases) and `time.engineYearFromJDUT` publishes the besselian's axis so no caller derives it again. A name without its axis is read as the instant's year. **The rule:** a sidereal angle is the hour angle of the clock's own mean Sun — name which argument the mean Sun takes (the TT instant on a solar-day axis, the UT1 argument on the IAU's), and gate the frame against a referee that measures the same geometric quantity (the non-rotating origin, not ζ + z).

### 1.52 Two lists over one curve drift apart — a figure's markers are the ONE list, keyed, and a finder's edge margin is published beside it

**The entry (found in the paper review; holisticuniverse TODO).** The simulator's forward figure (`15_LR04_Forward.png`, the Earth Climate Analysis panel's future tab) draws its glacial and interglacial markers from the curve it draws — the canonical formula's post-MPT regime carried 250 kyr past 2000 AD on a 0.5-kyr grid, a local extremum over ±32 samples (16 kyr) with ≥ 0.3 ‰ of prominence against its neighbourhood's ends, then the thresholds glacial ≥ 4.5 ‰ and interglacial ≤ 3.7 ‰ — and the one-manifest pass regenerated the figure. The prose describing it was a SECOND list, computed by hand on another selection rule (normalised C(t) over five extrema, "mild" and "local max" rows included): the website's five-row table and three of its dates in the section heading, the image's `alt` text, a comparison-table cell and two paragraphs; the paper's §9.1 item 3 carried three of them.

**Measured.** The figure's first glacial sits at 62 kyr against the table's ~58,500 yr; the table's two superlatives (~164,000 and ~196,500 yr) have no marker within 16 kyr of them. The figure's own labels collided: "Interglacial 119 kyr" and "Interglacial 145 kyr" are 26 kyr = 47 px apart under a ~100-px label drawn at `text-anchor="middle"` on its own x, one of them unreadable in the shipped PNG — load-bearing once both surfaces said "read the dates off the figure". And the finder's rule has an edge margin: an extremum needs its whole ±16-kyr neighbourhood inside the forward half, so the last 16 kyr of the window carry no marker, and the curve's own warmest point of the window — 237 kyr out at 1.71 ‰, the deepest trough the figure draws — is unmarked, where the warmest MARKED interglacial is 119 kyr at 3.05 ‰: both surfaces' "a warmest interglacial inside that window" named a point the figure's rule does not mark.

**Shipped.** ONE home `packages/physics/src/climate/forward-extrema.cjs`: the formula evaluator (the browser's `cfmEvalRaw` body, the coefficients passed in), the extrema finder and the rule as `CLIMATE_FORWARD_MARKER_RULE`; `computeClimateForwardExtrema(coeffs)` returns both sorted lists on the renderers' own grid loop with the grid, the margin and the curve's two extremes. Both chart renderers in `src/script.js` draw that list (the browser evaluates the formula through the package, no twin left) and their labels take a row stagger (a label takes the first row whose last label ends before it starts); the registry publishes the list as the `climateForward*` keys (the rule's constants, the counts, the two lists, the next / strongest / warmest marked, the unmarked window minimum — 20 keys, model-values 25.24.0), and the website's and the paper's prose cite the keys. The five-row table does not come back: two lists over one curve on two rules is how they drifted. Gate `test:climate-forward` (`test/climate-forward-extrema.test.mjs`): every marker in the forward half, on the grid, outside the margin, at its threshold, a local extremum of the formula over the half width; the window minimum inside the margin and unmarked; the registry's lists ≡ the module's. The `alt` text and a heading still cannot be keyed — the standing blind spot; they carry no dates now.

**Also measured:** the forward figure's dates were quoted from a hand list on another selection rule (62 vs 58.5 kyr; two superlatives with no marker within 16 kyr), its labels collided at 47 px under a 100-px label, and the finder's ±16-kyr margin leaves the window's deepest trough (237 kyr, 1.71 ‰) unmarked.

**The figure's forward markers move to the forecast (plan 69 piece E, 2026-12-19).** With the threshold forecast on the figure (plan 70) its regime switches are the forward markers, read off the fit record's transitions (ONE home); the formula's forward extrema stay the registry's `climateForward*` list, computed by the same module and gated as before, published as the extrapolation's numbers and no longer drawn — two models' events on one curve read as one list (the owner's "how should we read them"). The formula ahead of today is drawn thin: fixed-amplitude lines beating constructively outside their window reached 1.8 ‰ at +239 kyr and 6.0 ‰ at +180 kyr where the record never left 3.1–5.2 ‰ (§1.30's class). The forecast is drawn AS THE CHANNEL USES IT — the model's ice relative to its J2000 state laid on the channel's present level — so the curve ahead of today is the load the day and J₂ run on; the hindcast stays absolute and ends 0.3 ‰ heavier at today, the model's J2000 residual (its deglaciation lags the record by 2–3 kyr), named in the note rather than hidden. The "L1 alone" layer is listed only where a regime ships L2 terms: with the L2 slot empty it coincided with the Total, a legend entry for a line nobody could see.

### 1.53 A fit reads the EMBED and stamps the JSON — and an age has ONE anchor

**The entry (holisticuniverse TODO B: "the governed ΔT fit does not reproduce its own optimum bit for bit", found at the stamp migration).** `DT_CORRECTIONS_DISABLED=1 node tools/fit/dt-corrections-fit.js --joint --write` on byte-identical declared inputs (`check:artifacts` PASS before the run) returned every shipped coefficient moved at the 1e-8 level (Bond cos 165.19226213 → 165.19226066 s, deltaTStart 56.07703447 → 56.07703502 s) — far above the one-thread BLAS floor of §1.32. The suspects named at the time — a stopping rule, a seed, a start that depends on the shipped values — were none of it.

**Measured.** Three passes in the current tree, the constants regenerated from the fit's own output between the second and the third: bit-identical — the fitter is a fixed point and does not read its own output. The tree checked out at the fit's own close commit (3d 2e144832), its stamp verifying on its own files, gives the NEW value, not the committed one; the residual's ingredients (the kinematic LOD, h5Correction(2000), the raw ΔT at fourteen years, the Stephenson segments) are identical between that tree and HEAD. Swapping ONE undeclared file to its parent-commit version — `packages/physics/src/constants/coefficients.js`, the climate coefficients' generated embed — reproduces the PREVIOUS close (762da26b) bit for bit; swapping the declared JSON alone changes nothing. The chain reads `F.CLIMATE_FORMULA_COEFFS.regimes` (the GIA α channel) from the embed, the artifact stamps the JSON, and no committed embed reproduces the 2e144832 value: that close ran on an intermediate state of the climate coefficients inside the plan-31 slice-1 cascade, stamped as the committed JSON. On the way, the fitter's `(2000 − y)/1e6` for the record's civil year y was read against the chain's conventions. The chain's age is Myr BEFORE J2000 = year 2000.0: Layer 0's `epochYear` ("2000, NOT startmodelYear"), the raw integral's zero, the GIA channel's year (`alphaAt(2000 − tMa·1e6)`), the cycles' year (`yearY = 2000 − tMa·1e6`) and the fitter's pairing all agree. But the scene-anchored readers (`h5Correction`, `frameworkDeltaT`, `ageFromSceneYear`) and the UT↔TT bridge made their ages from `ageAnchorYear`/`startModelYear` = the scene epoch 2000.5 — in every twin, the chain's header calling it a twins' convention — so every runtime ΔT read stood half a year deep against the fitted stack: the bridge's ΔT at a civil instant was the fitted model shifted by half a year — 9.3 s at −1000, 7.8 s at −500, 5.2 s at AD 0, 2.4 s at 1000, 0.78 s at 1500, 0.17 s at 1900, 0.22 s at J2000 itself — invisible to the eclipse audit's 300-km verdicts and to every gate that read the clock against itself. The bridge's past side also read the raw integral's age off the civil decimal year (§1.37 J3, 12.5 days). The first fix went the wrong way — the chain's two conversions moved to 2000.5 and the fitter paired on 2000.5 — and the registry's J2000 LOD closure gate caught it at once: Layer 0's kinematic day at year 2000 read 86399.99999824 for 86400 (the GIA factor half a year late against its J2000 normalisation), 1.8 µs against the gate's 1e-8; the anchor, not the chain's conversions, was the error.

**Shipped (v27.20).** (1) The fitter REFUSES to `--write` when the constants generator's check mode fails (the embed ≠ its JSON; a diagnostic run warns) — fail-proven: the new fitter in the close commit's tree with the parent's embed refuses, with the committed embed it runs silently. (2) ONE anchor, J2000: the chain's `ageAnchorYear` defaults to 2000 and the Node twin and the model slice pass 2000 (the browser takes the default; the chain-cycles integrator's tick axis keeps the scene epoch, deliberately — a period axis, not an age); the bridge's `tMaOfJdTT` is `(J2000_JD − jdTT)/365.25/1e6` on both sides of the epoch (J3's past side closed) and its corrections' age `(2000 − civil year)/1e6`; the fitter pairs the civil year's Jan 1.0 (the calendar of date, `time/calendar`, plus the record's own ΔT to reach TT) with the raw integral on that axis and with the civil year for the cycles, through the two-age API (`meanDeltaTSecondsAtAges`, exported from `tools/lib/deep-time.js`); `calendar.cjs` and `units.cjs` join the declared inputs. (3) The chain and deep-modes embeds hash the artifact minus its `inputs` stamp (CHAIN_ARTIFACT_HASH had moved f5e1ccdd → ebcbfc2e on a stamp-only re-run, 4dea5e65). (4) The cascade planner does not plan a MANUAL node by propagation (a fit's re-close is a decision, re-checked after the run), and the governed graph's REAL loops — since the series declares the model its verdict runs on: constants ↔ series through the embeds, climate coefficients → series' verdict → engine lines → climate coefficients — are broken deterministically at the remaining node with the fewest unresolved producers (a node stale on its own inputs first), reported in the plan, every planned node re-read after the run and the run repeated if a back edge moved content; the loops are weak fixed points (one pass, measured: the climate coefficients and the fit pair came back fresh). The refit, the J3 term only: deltaTStart 56.077 → 56.072 s, Bond 368.79 → 368.76 s, the resonator's first kick 621.39 → 621.85 s, the fit window's RMS 21.41 → 21.43 s, the Espenak RMS 12.453 → 12.454 s, the USNO anchor and the J2000 closure unchanged; the runtime's ΔT moves by the half year it was shifted, toward the record — the canon's ancient-era medians by ~0.1 min, the Babylon −135 gap 113 → 111 km, the modern centerlines by 0.1″.

### 1.54 A number on a page is not a source — a test's numbers are recorded by the instrument that measures them

**The entry (plan 38 §7.1, the third editorial review).** The website's Timekeeping page stated the ΔT stack's out-of-sample test with numbers: "Predicting −720 to 0 CE from post-CE data alone, the full set scores 85 s RMS against 94–307 s for any reduced set and a 223 s no-correction baseline." The third review asked for the numbers in the paper too, and they were written there from the website's sentence. Looking for the artifact behind them found none in `data/`, `tools/` or the fitting package, and none in the private repository's documents; the plan-40 pass later found the numbers' origin — doc 105 §4's hand-recorded table (the full set 85.4 s against 223.3 s, the reduced sets 94–307 s), a run of an earlier model state written into the doc by hand and never re-run, which the website had copied. A doc's table is a page too; the record replaced both (doc 105 §4 now carries the ladder's value tags).

**Measured.** The fitter already carries the instrument — `DT_FIT_WINDOW` trains the joint solve on a sub-window and scores the solution on the complement, printing the held-out RMS of the fitted stack beside the trend anchor alone and no correction; `DT_FLAGS` and `DT_RESONATOR_COMPONENTS` reduce the design matrix. Run on the current model (v27.20), trained on 0..2017 step 10 and scored on −720..−10 (72 samples), with the shipped swing kicks: the full four-harmonic set 148.8 s, the trend anchor alone 113.7 s, no correction 131.1 s; the four leave-one-out triples 592.5 (without Bond), 34.5 (without Hallstatt), 112.0 (without Jose5), 151.5 s (without Jose4); the nested cascade 209.7 / 94.3 / 151.5 s. Three of the seven reduced rows — six distinct sets: `without_jose4` and the nested `bond_hallstatt_jose5` are one configuration under two names — predict the withheld era better than the full set; the set without Hallstatt beats both baselines by a factor of three. Without the swing columns every configuration is worse (the full set 377.3 s). On the fitter's own full window the leave-one-out Espenak RMS reads 56.6 / 12.7 / 16.3 / 29.9 s against the shipped 12.5 s, so "removing any harmonic degrades the in-sample closure" is true of Bond, Jose4 and Jose5 and barely of Hallstatt. None of the typed numbers reproduce; the claim they carried — that the full set is the out-of-sample optimum — is false on the current model.

**Shipped.** The ladder is a generator, `tools/verify/dt-stack-withheld-era.js --write` → `data/dt-stack-withheld-era.json` (the fitter is NOT edited — it is a token-hashed input of the governed fit; its stdout is parsed by fixed labels), stamped on the same physics the governed fit declares so it goes stale exactly when the fit does; a plain run is the reproduction check. The registry reads it (`dtStackWithheldEra*`, `dtStackFullWindow*`, model-values 25.31.0 — the 25.30.0 on npm was published in the seconds between the version bump and the export's rewrite and carries the 25.29.0 content under the new label; a published version is never reused); the Timekeeping page and the paper's §LOD, §Jose4 and §independence sentences read the keys and say what they measure: the shipped configuration is the in-sample optimum on the full record and does not pass its own withheld-era test, which is carried as an open item. The rule: a number on a surface is a claim; a test's numbers live in the artifact its instrument writes, or not at all.

**The second case (plan 42, the 405-kyr mass exponent).** The REBOUND generator carried `const ENGINE = { beat_exponent: 1.153, sigma: 0.002, … source: 'doc 109 §14' }` and the registry key `p405MassExponentEngine` read it from there — the engine's own measurement, typed from a page, the run that made it a frozen explore script whose output had gone into doc 109 by hand; the real system's 1.263 was in the same state. Beside it the μ(2.48 Ga) = 1.00 ± 0.07 bound was typed on seven lines of the paper, three website pages, CLAUDE.md and docs 99 and 111, with its derivation an ARCHIVED script (the Kuruman count-bracket inversion). Plan 42's generator `tools/verify/w5-mass-exponents.js --write` runs W5's protocol for both systems and records the exponents, the first-order prediction and the bound from its cited inputs (`data/w5-mass-exponents.json`; the typed constant deleted, the REBOUND leg reads the record); the registry reads the record. Where the pages said ±0.07 the record reads ±0.069, and where they typed the two sharper slopes as ±0.061 / ±0.055 it reads 0.060 / 0.054 — small, and exactly the class a typed number cannot show moving.

---

**Also measured:** on the current model the fitter's own cross-validation hook reads 148.8 s for the full set against 113.7 s for the trend anchor alone and 131.1 s with no correction, with three of the six distinct reduced sets better than the full one (34.5 s without Hallstatt) — against the 85 s / 94–307 s / 223 s the website had quoted from a hand-recorded table of an earlier model state. The third case (plan 54 §2.2, 2026-12-07): doc 104's swing ablation — "no swing 21.79 / 69.58 · kicks only 11.89 / 21.04 · tone only 23.91 / 43.75 s" — was typed from an earlier GIA-channel state; the ladder's full-window rows read 29.82 / 110.45, 12.45 / 21.43 and 28.78 / 132.18 s today, every typed value wrong. And a sharper form of the same trap: the plan that commissioned those rows wrote "the tone fits at amplitude 0, so all three ≡ kicks only" off the stage-1 artifact's `amp_s: 0` — a SHIPPING DECISION recorded in an artifact (the shipped fit runs without the tone column), not a measurement of what the column fits. Fitted jointly the tone takes 167.9 s (its cap 186.1), kick 1 goes to its cap, and the composite selection — the best Espenak-era RMS subject to a full-window RMS under 40 s — trades 3.8 s of the record for 0.06 s of the modern era (12.39 / 25.21 against 12.45 / 21.43 s). A decision a record carries is not a fit result; the instrument is asked before the doc is written on it, and a doc written on markers caught it where a typed sentence would have shipped it. The fourth case (a reader, the same day): the registry's resonator keys read the stage-1 record's SELECTED VARIANT — kicks −800 / 1600, RMS 53 s, peak 648 s, the superseded first stage of the two-stage fit — so the website and the paper printed "excited around 800 BC" and a 648-s peak where the shipped set kicks at −1600 (621.85 s) and peaks at 411.5 s in −763 through the package's own evaluator, and said "actively terminated" by a second kick that fits to 1.02 s and moves ΔT by under 0.5 s (the decline is the Q = 1.8 damping; doc 104 had said so all along). The registry now reads the shipped block, asserted ≡ the embed, and computes the peak through `deltat/cycles.cjs`; the surfaces say one kick, a peak, and damping. Three rules in one case: a registry key reads the SHIPPED stage of a multi-stage fit; a surface asserts no work a component does not do (the tone and the second kick, the same week); and a record field a later stage never refreshes is stale by construction — the stage-1 record's `deep_time_checks_s` (−245.8 s at 900 where the evaluator reads −50.0 anchored / −133.3 raw) are the archived stage-1 writer's, and the joint writer drops them at its next re-close.

### 1.55 A key that is right for a ratio and wrong as an absolute line is recorded, never quoted — and the record says why

**The case (the REBOUND leg of the 405-kyr exponent, 2026-11-28).** The second-integrator record (`data/w5-rebound-cross-check.json`, doc 109 §14) carries ten registry keys; five appear on no surface, and one of them is load-bearing by its absence. The REBOUND run's own g₂ − g₅ beat period at λ = 1 reads 421.6 kyr, not 405: that run is Newtonian point masses (no GR, no Earth–Moon quadrupole, no asteroids — W5's own scope), and GR plus the lunar quadrupole add ~0.1 ″/yr to Earth's apsidal rate, which the Venus–Earth mode g₂ inherits (7.332 against the banked series' 7.439 over the same window) while Jupiter's g₅ agrees to 1e-3 ″/yr. For the comparison with W5 — itself Newton-only — that scope is like for like, and the two agree (1.160 against 1.153 ± 0.002); but the agreement is Newtonian-to-Newtonian: both missing terms scale as M⁴ under solar mass loss (the record's own 1 + 3f rule), so the REAL system's exponent is steeper (first-order prediction 1.258; the engine measures 1.262 ± 0.002, a generator's record since plan 42; the REBOUND full-physics central-difference leg read 1.211, and the real-system exponent became two-source only once both integrators were read through ONE extractor, 1.258 against 1.262 — §1.56; doc 109 §14), and the owner's question "there cannot be two periods" is what surfaced it. As an ABSOLUTE line beside "the 405-kyr cycle" the same number would mislead. So it is keyed, recorded with its scope in the artifact's `physics_scope`, said in doc 109 §14, and quoted nowhere — and the reason is written where a later reader will look before calling the gap an oversight (the commit, the artifact, the doc). The other four unused keys (the g₂ exponent, the step, the span, the agreement flag) exist so the artifact's claims can be checked from the registry, not to be read on a page.

**The rule.** When a record produces numbers of two kinds — a ratio the comparison is about, and absolutes whose scope differs from the surface's — key both, quote only the kind the surface can carry, and state the other's scope and the decision not to quote it in the record itself. A reviewer who checks the five unused keys must find the reason, not a hole. Companion rule from the same review, for the paper's build: a layout change is accepted by measuring it against the previous PDF, not by its rationale — the `adjustbox` conversion of 27 tables moved exactly one (Table 23, blown up to 12.46 pt by `\resizebox`, a quarter over body text), the other 26 were inert, which is why nothing else moved; the rationale alone could not have said so.

---

**Also measured:** the REBOUND leg of the 405-kyr exponent keys its own beat period, 421.6 kyr (Newtonian point masses: no GR, no lunar quadrupole, no asteroids), where the banked series reads 407.3 over the same window and the surfaces say 405.6; the two Newtonian exponents agree, 1.160 vs 1.153, while the real system's is steeper (1.262 ± 0.002 against a pre-registered 1.258); five of the leg's ten keys appear on no surface; the `adjustbox` conversion moved one table of 27 in the PDF.

### 1.56 A pre-registered agreement rule that fails is a finding, recorded as such — and diagnosed from the outside in

**The case (plan 42, 2026-11-29).** The real system's 405-kyr mass exponent (the engine with the 1PN term and the Earth–Moon quadrupole on: 1.262 ± 0.002, `data/w5-mass-exponents.json`) was to become two-source through the REBOUND leg's full-physics variant — REBOUNDx's `gr_potential` and a J2-form Earth–Moon quadrupole on the Earth–Moon particle, each self-tested on a two-body orbit against the analytic rate (0.9991 / 1.0001) — under a rule written before the run: |Δ| ≤ 0.01 against the engine's own full-physics record, the Newtonian leg's tolerance; agreement licenses falsification leg 3 on the real slope, a disagreement is a finding and leg 3 stays on the first-order slope. REBOUND read 1.211 — Δ −0.051 — while the Newtonian leg still agreed (1.160 against 1.153) and the λ = 1 full-physics lines agreed with the banked series to 0.0006 ″/yr. The rule was applied as written: the real system's exponent is one-source, leg 3 keeps the first-order slope, and the bound every surface quotes went onto a key (1.00 ± 0.069 from the record's Kuruman count-bracket inversion; the pages had typed ±0.07 and, for the two sharper slopes, 0.061 / 0.055 where the record reads 0.060 / 0.054).

**Diagnosed from the outside in, before any integrator was blamed.** The disagreement sits in how the added g₂ shift scales with the solar mass (REBOUND λ^2.75, the engine λ^4.4, first order λ⁴), so each layer was tested on its own: (i) each REBOUNDx force under the same adiabatic image on a two-body orbit scales as λ^4.003 and λ^4.001 — the forces' mass dependence is not it; (ii) the engine's own dumps read with REBOUND's Hann-windowed extractor instead of NAFF give g₂ 1.044 for the real system (NAFF 1.046) — the extractor is not it. The same swap moved g₅ by 0.010 and the beat by 0.017: the beat's READING is extractor-dependent at the size of the Newtonian legs' agreement (Δ 0.007), which the record now says — a tolerance of 0.01 on an exponent whose two extractors differ by 0.017 was never as tight as it read. (iii) The engine's own twin then showed the cause's class: read on 4-Myr windows, the real system's g₂ wanders 0.018 ″/yr from one window to the next with no mass change (the Newtonian 0.0005 — with GR on, g₁ sits inside two Hann lobe widths of g₂), 0.24 of exponent at δ = 1 %; W5's twin removes it, REBOUND's central difference over three separate constant-mass runs cannot, so R1 asked of that instrument a resolution it did not have — and the Newtonian leg's agreement stands only because its line is forty times quieter. The second integrator needs the ramp-and-twin protocol itself; until then the surfaces quote the Newtonian exponent as the two-source benchmark it is and say the real system's is steeper and one-source.

**The outcome (plans 43 and 44).** The second integrator ran the ramp-and-twin protocol itself (plan 43) and stopped on its own control rule: the Newtonian ramp leg, read by REBOUND's Hann extractor, sat 0.018 from the central-difference leg at a tolerance of 0.01 (1.1426 against 1.1605), the generator refused to write, and the run was recorded as a finding. The like-for-like reading taken afterwards — the engine's cached dumps read with the same Hann extractor — showed the two integrators agreeing to 0.007 on every exponent of both systems; what separated the readings on record was the READING METHOD (the engine's NAFF on Venus's and Jupiter's modes against the Hann projection of Earth's z, 0.017 apart on the real system's beat), which the two protocols expose differently (the central difference over one window cancels the window bias, the ramp removes its first order by the twin) — R2′ had compared two protocols at a tolerance below the measured extractor spread, this section's own class one plan later. Plan 44 held the extractor fixed: REBOUND's runs dumped in the engine's format and read by the engine's own NAFF beside the Hann extractor, the engine's dumps read by the Hann extractor beside their NAFF record, the rule REBOUND·NAFF against engine·NAFF within 0.012 (the measured 0.007 offset plus the two NAFF δ-spreads), the Hann cell required to reproduce plan 43's refused run within 0.002 as the implementation check. Both passed: the Hann cells reproduce 1.1426 / 1.2382 to four places, the Newtonian control agrees at −0.006 and the real system at −0.004 (1.258 ± 0.001 against 1.262 ± 0.002); the 2 × 2 table integrator × extractor is the record (doc 109 §14), the real system's exponent is two-source, and leg 3 moved to the real slope (μ(2.48 Ga) = 1.00 ± 0.054).

**The rule.** A rule written before a run is applied as written when the run fails it — the failure is the result, not a reason to widen the tolerance or to prefer the integrator that agrees with the prediction. Diagnose by isolating layers from the outside in (the forces alone, the reading alone, then the integration), and record what each layer excludes. And measure the instrument's RESOLUTION on the quantity before writing its tolerance: the twin's window-to-window wander was that resolution, available from the engine's own dumps before the REBOUND run, and it was forty times larger for the system the rule was about than for the one the tolerance had been calibrated on. Then compare like with like: a cross-integrator rule reads both integrators' output through ONE extractor — the record's own instrument, never a re-implementation — and an implementation check compares the same quantity on the same instrument; a reading method is a layer of its own, isolated before the integrator is blamed.

**The same rule at the genesis edge (2026-12-30, the Δa cascade).** The browser tier's "genesis eclipse
browser/registry" row asked one finder in two runtimes for the FIRST solar eclipse after the navigable edge and
pinned the instant to 150 s and γ to 5e-4. It had passed because the first candidate was robust (γ 0.52); after the
month chain's change (§1.69) the first candidate sat near the type rule's partial limit and the two finders split by
one conjunction — Chromium's 37.74 d after the edge, Node's 41.58. Measured at the SAME instant on the two Moons
before any twin defect was hunted: β 11.36° (Chromium) against 11.72° (Node), the partial limit 11.39° between
them; the distance 2.6 km apart, γ 0.005. The resolution is the double's: the lunar arguments at 4.4 Ga are cycle
COUNTS near 2e12 whose ULP is 0.16° of phase, so a last-bit difference in a within-segment sum (Math.pow, sin, cos
differ between the two V8s on 5–15 % of arguments) moves any argument by a few tenths of a degree — the grain the
row's tolerance has to be written in, and "the same first event" is not a quantity that grain can judge. The row
now compares the two Moons at the browser's instant when the finders split: a conjunction of Node's Moon within 2°,
the latitudes within 0.5°, Node's margin to the limit inside 0.5° (the candidate marginal in both), the umbra
within 1 km; the strict pins stay where the finders agree. The registry's genesis keys stay Node's and say
"reproducible, not converged"; the simulator's genesis button shows its own runtime's event.

### 1.57 A resolution rule is set on the axis it is read on — a difference of two lines inherits their resolution scaled by the line-to-beat ratio, and a polynomial through p + 1 points is an interpolation, not a fit

**The case (plan 45, 2026-11-30).** The 405-kyr mass exponent's departure from first order rests on an order argument (first order in the planetary masses ∝ M¹ under solar mass loss, second order ∝ M⁰, the added rates ∝ M⁴) that the ramp protocol measures as one response coefficient and never tests. Plan 45 built the second experiment: every planetary GM × ε at fixed GM☉, ε ∈ {0.5, 0.75, 1, 1.25}, one 4 Myr/ε window per cell, both systems, the engine's NAFF (`tools/verify/w6-mass-order-scan.js` → `data/w6-mass-order-scan.json`, 2.8 h wall; the ε = 1 cells bit-identical to the ramp record's twin W0); the quadratic fit of every line in ε separates the three parts and predicts the solar-mass exponent as (4a₀ + a₁)/(a₀ + a₁ + a₂). Plan 42's lesson was applied first: R0 defined the instrument's resolution as the spread between the quadratic's prediction and the exact cubic's on the beat, at most 0.010 per system, read before any comparison. It read 0.023 (Newtonian) and 0.015 (real system), and the plan stopped with the scan recorded. Both beat predictions sit inside their own spread of the ramp record (1.159 against 1.153, 1.244 against 1.262) — and R1 and R2 are still not decided: a spread the rule rejected does not become a tolerance after the data, and no surface sentence rests on the predictions (doc 109 §14 carries them as a record on keys).

**Diagnosed from the outside in.** (i) The lines are resolved: g₅'s prediction 0.8837 ± 0.0038 reads the ramp's 0.8827 in both systems, the Newtonian g₂'s 0.9989 ± 0.0075 the ramp's 0.9960; the quadratic's residual on the four points is 0.0007 ″/yr RMS on a 3.07 ″/yr beat, the NAFF floor. (ii) The beat is a DIFFERENCE: its coefficients are g₂'s minus g₅'s over a denominator of 3.07 ″/yr against the lines' 7.33 and 4.26, so each line's spread enters the beat's scaled by 2.4 and 1.4 — 0.0075 × 2.4 + 0.0038 × 1.4 ≈ 0.023, the number read. A rule of 0.010 on the beat was a rule of about 0.004 on g₂, and it had never been set there. (iii) The cubic through four points has no residual — it is an interpolation — so "quadratic vs cubic" measures the fourth parameter's leverage on the extrapolation to the order weights, not a truncation against noise; it is the honest conservative spread for four points, and the reason more points are the remedy rather than a different estimator. (iv) What does not depend on R0 stood: the Newtonian intercepts vanish (R3, the beat's a₀ 0.009 ″/yr of 3.07); the real system's g₂ intercept minus the Newtonian one is +0.1073 ″/yr against the first-order g₂ shift's +0.1087 (R4, ratio 0.987) — the ε → 0 limit of the real system's line IS the added rates, the M⁴ assignment measured on a second axis; and g₅'s second-order share reads 11.75 % by the planet-mass axis where W5 read the same line's mass-independent share at 11.7 % by the solar-mass axis, the same number on two axes at the line level. The one line outside its own spread of the record is the real system's g₂ (1.0381 ± 0.0041 against 1.0455): the cross terms the plan pre-registered as the candidate, recorded, not measured.

**The outcome (plan 46).** The scan ran at the resolution the rule asked for: seven ε points from 0.5 to 1.25 (the four plan-45 cells reused under a sidecar-validated cache — the worker's source, the engine inputs' token fingerprints and the cell's protocol beside every dump, the pre-C0 cells adopted once through the record's own stamp; three new cells per system, 2.2 h wall), the cubic the prediction (four parameters on seven points) and the quartic its resolution, R0 set on the LINES and propagated to the beat by the line-to-beat ratios, the beat's own spread read beside it. R0 failed again, and differently per system. The Newtonian read 0.013 against 0.010 (g₂'s cubic-vs-quartic spread 0.0050 × 2.38 + g₅'s 0.0008 × 1.38 — the propagated bound, the direct spread 0.011 under it as the rule foresaw) and its beat intercept failed R3 at 1.3 % of the line. The real system read 0.58: its g₂ line scatters 0.0038 ″/yr RMS about the cubic across the seven cells where the Newtonian scatters 0.00017 — the same 40× that the plan-42 follow-up measured as the real system's g₂ WANDER between 4-Myr windows (0.018 ″/yr), here read on the planet-mass axis, which the ramp's constant-mass twin removes and the scan has no twin for — and a quartic on seven points turns that scatter into 0.25 of exponent on the line. So the instrument's floor is not the NAFF noise the plan named but the lines' wander between windows, and the remedy the rule names stands: a longer window per cell, not more points. Both beat predictions again sit inside their own tolerance of the ramp record (1.178 at 0.028 of 1.153; 1.271 at 1.16 of 1.262) and R1/R2 are again not decided. What the seven points record: g₅ on the cubic and the quartic agree to 0.0008 and both sit 0.003 BELOW the ramp's 0.8827, four times their spread — the polynomial spread is a lower bound on a line's resolution, or the order mapping carries a 0.3 % term; g₅'s second-order share 10.74 % on the cubic (11.75 on the quadratic) for W5's 11.7; R4 met at ratio 1.134; R6 undecidable — assignments A and B agree to 1e-6 because the cross terms cancel in the weighted sum, both inside the 0.25, so plan 45's real-g₂ gap was the four-point resolution, not the cross terms. And an instrument defect on the lines no rule reads: plan 45's follower took the NAFF term nearest ε × f(1), a first-order guess, and for g₆ — whose second order is 3.6 % at ε 0.5 — picked a harmonic at ε ≤ 0.75 in both plans (also Uranus at 1.25, the real system's Mercury at ε ≤ 0.625), unseen because nothing read those lines; the follower is the largest-amplitude term of every cell now (the ε = 1 definition), each point recording whether the linear guess agreed, and g₂, g₅ and the beat are bit-identical under it — a repair of the instrument after the data that moves no rule quantity, stated as such. The cache's payoff: the repaired record re-fit in 0.17 s from fourteen sidecar-validated cells.

**The post-hoc reading (after plan 46's close — the g₅ gap).** The 0.003 between g₅'s order-structure exponent and the ramp's was the ESTIMATOR, not the mapping: in Σ s_k a_k / Σ a_k the intercept carries weight 4 against the line's ~0.9, so the −0.0075 ″/yr the free fit put into the Newtonian g₅'s a₀ (0.2 % of the line, inside R3's 1 %) moved the exponent by −0.007, and the beat's fitted 0.040 ″/yr moved it by 0.052. A Newtonian line has no planet-mass-independent rate — its a₀ IS zero — and fitting it anyway let NAFF-level noise ride the heaviest weight. With a₀ fixed at its physical value (0 for the Newtonian lines, the record's first-order added-rate shift for the real system's g₂, g₅ and beat) and re-fit from the cached cells in 0.2 s (`post_hoc_exploration` in the record, re-derived by the plain run), the Newtonian order argument reads the ramp on every quantity: g₂ 0.9961 ± 0.0007 (ramp 0.9960), g₅ 0.8830 ± 0.0003 (0.8827), the beat 1.1528 ± 0.0021 (1.1531) — and the real system does not: g₂ 1.0351 ± 0.0020 (1.0455), the beat 1.2382 ± 0.0051 (1.2621), 0.024 below at a spread of 0.005, so with the added rates at M⁴ the real system's order structure is NOT the simple sum (the cross terms' scaling, or the first-order shift under-reading the intercept — R4 read the fitted one at 1.134 × the shift). It is a reading made after the data on the same cells and decides nothing: R0–R2 stand, no surface and no key moves on it. A pre-registered test of the constrained estimator needs FRESH cells (a second seed, the same protocol), the present cells the exploration set.

**The outcome (plan 47 — the constrained estimator pre-registered on fresh cells).** The estimator went into the rules before the run: the cubic with the intercept FIXED at its physical value (zero for a Newtonian line, the ramp record's first-order added-rate shift for the real system's g₂, g₅ and beat), the quartic with the same intercept its resolution, R0 and R1/R2 of plan 46 on it; the fresh cells were the SECOND 4 Myr/ε window of the same fourteen trajectories (`--window 2`: the worker integrates the windows before it without sampling; its own sidecars and record, 6.3 h), the window-1 cells the exploration set, read by no rule. Read in order: R0 passed for the Newtonian system (σ_fit 0.0019) and R1 passed — the beat 1.1554 against the ramp's 1.1531 ± 0.0015, +0.0024 at a tolerance of 0.0053 — so the Newtonian 405-kyr exponent is derived on two ROUTES that share no instrument; g₂ reads 0.9973 ± 0.0006 (ramp 0.9960), g₅ 0.8830 ± 0.0002 (0.8827): plan 46's g₅ gap was the free intercept, as the post-hoc reading said. R0 FAILED for the real system (σ_fit 0.0170: the real g₂'s constrained spread 0.0070 × 2.33), so R2 is not decided (1.2491 against 1.2621, −0.013 inside a tolerance the failed R0 widened — not a pass) and leg 3 stays the ramp's measurement. R7 measured the floor on the instrument itself: the constrained beat moved +0.0027 (Newtonian) and +0.0109 (real) between the two windows, g₂ +0.0011 / +0.0051, g₅ under 1e-4 in both — the real g₂'s wander of plan 42 read as exponent, which only a twin on the planet-mass axis removes. Two findings about the FREE estimator rode along: R4 failed on the fresh cells — the free intercept difference read +0.424 ″/yr against the first-order shift's +0.109 (ratio 3.9; window 1 had read 1.13), so a quantity that moves 0.12 → 0.42 ″/yr between two windows of the same trajectories is not a measurement at that window length (the reason the constrained estimator fixes it); and R6's three estimators of the real system's miss read A 1.249, B 1.436 (the measured intercept — the free fit's wander) and C 1.262 (the cross terms at M⁴ on the constrained fits) against a tolerance of 0.036, with the pre-stated readings foreseeing ONE estimator inside, not two — recorded, reading nothing; C's third-decimal agreement at a resolution of 0.017 is a number, not a result. The surfaces moved by R5 only: one sentence on the Newtonian benchmark's second route (the paper's §ancient-sun, the website's expanding-resonance) and g₅'s typed "~12 %" to its keyed value (11.41 % on the constrained cubic); g₆'s "~10 %" stays typed (8.17 % at 0.3 points of spread on one window). One cost, foreseen late: editing the worker (the window skip) invalidated every window-1 sidecar by C0's own `worker_source` hash although the edit is a no-op for window 1 — the cells were re-integrated rather than C0 weakened, and the new dumps were shown byte-identical to the old apart from the one new field, the NAFF files and the record bit for bit: the no-op claim tested, 3 h of the 9.

**The rule.** A resolution rule is written on the axis it will be read on and propagated from the quantities it is built from: a difference of lines inherits each line's resolution times the line-to-difference ratio, and a beat near cancellation amplifies it. A polynomial with as many parameters as points is an interpolation; a fit's resolution needs a residual — and a polynomial spread is a LOWER bound on a line's resolution, not the resolution (g₅: four times its spread from the ramp, until the intercept the physics fixes was fixed). A parameter the physics fixes is not a parameter: fit it and its noise rides its weight — here the heaviest weight in the estimator. A line is followed by what defines it — its amplitude — never by a linear guess of where it will be; the guess is a check, recorded. The floor of an instrument that compares separate integrations is the lines' wander between windows, which only a twin removes; set a rule's tolerance on a measurement of that floor, not on the polynomial's degree. And a pre-registered stop is applied as written even when the predictions sit inside their own spread of the record: "inside the spread" at a spread the rule rejected is not a pass — twice. A post-hoc reading becomes a result only by a pre-registered run on FRESH cells — here the second window of the same trajectories, which samples the very wander named as the floor; a floor is MEASURED on the instrument itself (two windows, the same estimator) before any rule is set on it; and a fitted quantity that moves between two windows of the same trajectories by more than its claimed meaning (the real system's free intercept, 0.12 → 0.42 ″/yr) is not a measurement at that window length — fix it at the physics or lengthen the window, never read it.

---

### 1.58 A rendered value is a string, and a render rule's inverse has ONE home — a gate that parses the registry's strings reads the rule's output, not the number

**The case (2026-11-30/12-01).** The 25.42.0 registry rule (`resolveAll → typographicSign`, §1.57's neighbour: a rendered value never begins with an ASCII hyphen as a sign) moved 239 strings to the U+2212 minus — and the browser epoch gate (`test/browser/epoch-consistency.test.mjs`) read `genesisFirstSolarEclipseJD` back with `Number()`, which is NaN on "−2470620549611.11572". CI's `browser` job failed on 36cf15a9 and again on 1c72e073 while the `check` job, which does not run the browser tier, was green both times; the deploy was skipped twice and the live simulator stayed at 41c3d826 for twelve hours, during which the TODO and the session ledger said "pushed and deployed" — written from the push, not from the run. Five numeric reads of rendered strings existed, all in that gate; one key among the six it reads is negative; a frozen research one-off in `tools/explore` carried its own two parsers (one of them already mapping the minus).

**The rule.** A rendered registry value is a STRING for display; any reader that wants the number uses the render rule's inverse, which lives beside the rule in the one home (`registryNumber` next to `typographicSign` in `tools/docs/model-values.mjs`), never a local `Number()` — grep every consumer of the generated JSON when a render rule moves. A render-rule change is tested by the tier that reads the rendered strings, the browser tier, before the push; CI's `check` job is not that tier. And "deployed" is read off the CI run (`gh run list`), never off the push.

### 1.59 A channel's SIGN is read against a published computation of the same observable, never against the prose that names its mechanism — and an anchor at one instant does not fix a cycle's amplitude

**The case (plans 48 and 49, 2026-12-01).** The fifth editorial review found the paper's GIA mechanism paragraphs (P:457, P:474), its LOD figure caption (P:1433) and the website (W/timekeeping:258) saying the α(t) channel makes the day LONGER at the glacial maxima — the solid-Earth response to a load, mantle flowing equatorward, α rising with ice — while the printed equation α = α_J2000 − γ_V[V_τ − V_τ(2000)] with γ_V = +1.69 × 10⁻⁷ ‰⁻¹ and the shipped code (`l1-orbital.cjs`: `alphaAt = alphaJ2000 − k·(vAt − vJ2000)`, k > 0) make α FALL with the relaxed ice proxy. Measured on `createModel()` (`tools/explore/gia-sign-referee.cjs`): the day 11.8–14.6 ms shorter at the LGM than today, 23.3 ms longer at the Eemian — LOD troughs at the glacials, the reverse of the caption, whose figure cannot show the ±23-ms oscillation at its 8-s trend scale. The owner chose to measure before any text moved. The referee: Farhat, Laskar & Boué 2022 (JGR Solid Earth 127, e2021JB023323), the one published full-GIA computation of δH/H ≈ δJ₂/J₂ through the ice ages (SELEN4 on ICE-6G scaled to the Miller 2020 ice splice, the Lau 2016 viscosity, the viscosity choice constrained by the observed pre-1995 J̇₂ — the SAME anchor the channel pins to): "glaciation involves a net transfer of mass into the poles, reducing the flattening … the viscoelastic response attempts to compensate … but the overall perturbation nonetheless remains negative"; glacial peaks average −0.11 % (−0.17 % at 2σ), the last interglacial +0.1 %. The channel's second observable, J₂(t)/J₂₀ (`j2RatioAt`, `lunisolar.ellipticityRatioOfDateAtYear`), read at the same stages: −0.0083 % at the LGM, +0.0165 % at the last interglacial. **R0: the shipped SIGN is the physical one** — the prose, the caption and the website had described the solid-Earth compensation alone (smaller and of the opposite sign) and called it the channel; the channel is the NET load response and the day is shorter at the glacial maxima. **R1: the amplitude is 13× below the referee at the LGM and 6× at the last interglacial** (peak-to-peak 0.032 % of J₂ — the keyed 49-ms LOD swing — against ~0.2 %, i.e. ~250–300 ms). **R3, the finding behind R1:** both are anchored on the same observed J̇₂ ≈ −3 × 10⁻¹¹ yr⁻¹; the referee reaches its amplitude through a viscoelastic relaxation whose present rate is the post-deglacial transient (Yoder et al. 1983's mechanism), the channel reaches the same J̇₂ as the slope of a lagged orbital proxy that is RISING at J2000 (the forcing heading toward the next glacial, +6.5 × 10⁻⁵ ‰/yr), so its gain is set by that slope and the cycle's amplitude follows — a single-lag proxy with one sign cannot carry both the loading response and the post-unloading relaxation. The 49-ms swing is a convention of the channel's form, not a measurement of the cycle.

**The rule.** A channel's sign is tested against a published computation of the SAME observable (here the geopotential's J₂, which the channel carries as its second observable), never read off the prose that names its mechanism — the prose was wrong on all three surfaces while the equation and the code were right. An anchor at one instant (the observed J̇₂) fixes a gain, not a cycle's amplitude: two models tied to the same anchor differ 13× over the cycle because the anchor's physics is a transient of the relaxation in one and a proxy's slope in the other; the amplitude is decided by the response FORM, and a form with one lag and one sign under-reads any cycle whose anchor is a relaxation. And a figure whose scale hides the quantity its caption describes is a caption about the model, checked against the model's numbers.

**The row (2026-12-13).** The comparison is a Framework Verification category, "GIA channel (J₂ of date)", the last of Earth clock: the model's J₂(t)/J₂₀ − 1 in ‰ on the four standard windows against the observed J̇₂ as the J2000 anchor line (the channel's gain is derived from it — agreement there is by construction and the Reading says so) and against Farhat 2022's STAGE values with their bands and its conclusion's three bounds over the past 3 Myr (the mean [−0.31, −0.55] ‰, the maximal reduction [−0.7, −1.3] ‰, the upper limit +0.7 ‰ — a first transcription had conflated the last two into one envelope, caught by the owner's eye on the ±1 Myr export where the +1.0 ‰ interglacial point sat above the box, and corrected at the SOURCE, §1.50) — the first referee of POINTS the panel carries (`referencePoints` / `referenceBands` on the category, drawn by ONE helper on the screen chart and the paper export, entering the y range, with a stage table under the J2000 table reading the published value, the model's at the same year and their ratio). The stage values have ONE home, `@essrt/reference` `GIA_FARHAT_2022`. The tools-panels gate reads the row on the 250-kyr window: two points, three bounds, the ratios 10–16 at the LGM and 4–8 at the Eemian, both of the same sign. The row's ±1 Myr window showed a second finding at once (the owner: "why is the amplitude higher in the coming years?"): the channel's future runs at three to five times its fitted amplitude (sd 0.17–0.27 ‰ over the next 800 kyr against 0.05–0.07 ‰ over the last Myr) — the post-MPT regime's ten lines between 95 and 135 kyr, 2 kyr apart with 2.4–25-Myr beats, partly cancel inside their 1-Myr fit window and add up outside it, and the first regime's window weight has no young-side edge, so the cluster is extrapolated into the future where no proxy exists: §1.30's class; the remedy is today's ice held constant from a margin past every era surface, as the code already does beyond the oldest window, riding the next ΔT re-close (the channel's file is a declared input of the governed fit pair). The amplitude's one physically closed alternative was measured first (`tools/explore/gia-load-response.cjs`, 2026-12-14): a one-mode load response on the cited degree-2 load Love numbers (k₂^{L,e} −0.24, k₂^{L,f} −0.98) convolved with the model's own ice proxy, its relaxation time SOLVED on the observed J̇₂ — and the anchor pins that time to ~1 kyr at every geometry and Love-number variant (the form's J̇₂ today peaks at seven times the observed near 13 kyr), a mantle that compensates the load almost at once: the glacial cycle keeps ~2 % of the rigid response (peak-to-peak 0.056 % of J₂, a 79-ms day against the referee's ~0.2 %), the 3-Myr mean comes out positive. **A one-mode Earth pinned to today's J̇₂ cannot carry a full-GIA cycle**: the referee's amplitude is a relaxation SPECTRUM, and a second mode is two parameters on one anchor — fixing them on the referee would be fitting the referee. The amplitude waits on a published mode spectrum for a cited viscosity profile, entered as an input (the owner's TODO, section C).

**The channel from load physics (plan 69, 2026-12-14).** The lagged-proxy channel had four defects the row made visible (plan 69 §0): its driver a fitted line set, its gain a slope at one instant, its anchor the observed J̇₂ (GIA and modern melt conflated), its budget a pair of compensating shares (tidal +2.12 against the literature's +2.40 ± 0.01, GIA −0.35 against −0.70 … −0.80, the sums agreeing). The replacement (ONE home `climate/gia-channel.cjs`; gate `test:gia-channel`, `packages/physics/test/gia-channel.test.mjs`) is the solid Earth's degree-2 response to the ice LOAD in metres of sea-level equivalent — the sea-level stack 0–800 ka joined C¹ over two of its grains onto its 4.2-ka value and held there to J2000 (Lambeck et al. 2014: ≤ 1 m since; the stack ran into the plateau at 1.9 m/kyr and stopped dead, a 1.1 ms/cy step in the day's GIA rate — a load slope cannot jump), LR04 mapped onto it by its own least-squares line to the record's end at 5.32 Ma, the cited inventory fully compensated beyond, and ahead of J2000 the fitted ice response under the drawn CO₂ scenario (plan 68's driver, its form in ONE home `climate/ice-response.cjs` evaluated by the fitter and the channel alike, the CO₂ forcing through a critically damped relaxation because a scenario steps and ice cannot; R² 0.850 where the lead form read 0.827) — on the cited load Love numbers with two relaxation modes, the fast one 1 kyr, the slow one's share and time SOLVED at construction on two published quantities: the glacial-peak amplitude (Farhat 2022, −0.11 %) and the GIA-ONLY present rate (the viscous modes' rate with the load on its plateau — the referees' definition; plan 69 A's instrument had read the rate on the stack's Holocene tail, an elastic melt of +4.2 × 10⁻¹¹ /yr the referees exclude, and solved the transient twice too strong against it: f 0.45, τ₂ 9.0 kyr there; 0.40 and 12.2 kyr here). α follows by the degree-2 identity Δα = (2/3)ΔJ₂; the anchor on Cox & Chao's observed J̇₂, the factor 2.0 and the fitted τ retire (doc 109 §23.7). Measured on the shipped inputs: the 3-Myr mean −0.053 % inside Farhat's [−0.031, −0.055] % with Lourens 2001's sign; the GIA share −0.79 ms/cy inside the literature's −0.50 … −1.10 beside the models' −0.80 ± 0.10; the pre-industrial budget lunar 2.12 + solar 0.43 (the cited 17 % share of the braking torque, carried over the record domain by the chain's angular-momentum hook — the torque switched off C¹ beyond it, the momentum kept) + GIA −0.79 = 1.77 ms/cy against the eclipse era's +1.78 ± 0.03; the day swing over the last 800 kyr 331 ms against the retired channel's 49; the last interglacial +0.035 % against the referee's +0.10 % — the RECORDED FINDING (0.35×, outside ×2), pinned by the gate to its band so a move is noticed. The forecast attaches to the plateau over its own grain (a 1-kyr forecast says nothing about the first century: the registry's 2000.5 rows read the record's rates), the band edges' scenarios bracket the drawn one (the next 300 kyr's day swing 143 / 184 / 518 ms, natural / 1000 Gt C / 5000 Gt C), and every read is a table built once at construction, pure in the year. The plant: `ESSRT_GIA_PLANT=1` flips the fluid Love number's sign — the solve has no physical root and twelve rows fail.

**The Eemian finding diagnosed before the v29 publish (2026-12-19).** The channel's physics re-derived on its own inputs: the rigid coupling c ≡ ρ_w·A/M·(⟨P₂⟩ice − ⟨P₂⟩ocean)/J₂ to every digit (ρ_w = 1000 is the metre-of-sea-level convention, 362 Gt per mm, not a defect); the elastic (1 + k_e = 0.76) and fluid (1 + k_f = 0.02) limits; the mode recursion exact to 5·10⁻¹³ against the analytic ramp; the solve reproducing both inputs; the identity −0.788 ms/cy; the J₂ minimum in phase with the load's maximum (24.3 vs 24.0 ka); the deep baseline 0.49 ‰ below today ≡ τ₂ × today's rate; the response correlating with the ice at 0.79 and LEADING it by 4.5 kyr — the high-pass signature of partial relaxation during a slow build-up, not a bug. The two Love numbers re-read at the source (Farhat 2022, arXiv 2103.14682: k₂ elastic ≈ −0.24, fluid ≈ −0.98 — the paper's own, lower than PREM's −0.31 elsewhere). Rebuilt under PREM's −0.31, under ρ_w 1028, under ⟨P₂⟩ice at either band edge and under τ₁ from 0.5 to 2 kyr, the solve absorbs each: the J2000 budget stays −0.79, the Eemian stays 0.31–0.45 ‰ against the referee's +1.0 (τ₁ ≥ 4 kyr has no physical root). A THREE-mode response (τ₁ 1 kyr, τ₂ and τ₃ scanned 3–400 kyr, the shares solved linearly on the GIA-only rate and the Eemian maximum) reaches the Eemian only by losing the other two referees: the glacial peak at most −0.89 ‰ for the cited −1.10, the 3-Myr mean −0.28 ‰ outside Farhat's [−0.31, −0.55], the 21-ka stage −0.34. On THIS load (the sea-level stack, whose termination II is spread over 135 → 123 ka) no relaxation spectrum holds the Eemian and the LGM together — the finding is on the load's side or the referee's definition of its stage, not on the response's mode count. Left as the recorded finding; the ⟨P₂⟩ice derivation from a sheet split (an estimate from the LGM sheets gives 0.68, inside the band) stays the open rider.

**Piece F — the geometry derived, the solar tide cited, and the budget's compensation measured from the outside (2026-12-19).** (F1) ⟨P₂⟩ice had been 0.70 inside a band table (no open regional LGM split, flagged). Derived from ICE-6G_C (VM5a)'s own 1° grids (`tools/explore/gia-ice-geometry.py`: the mass-weighted mean of P₂(sin φ) over the ice above present, 19 epochs of the LGM window, the files pinned by sha256 and NOT redistributed; the server's chain completed from Sectigo's intermediate, never `-k`): **0.648**, spread 0.641–0.661, the Laurentide's 0.57 at 76 m of sea-level equivalent against Antarctica's 0.90 at 14 m; ⟨P₂⟩ocean −0.032 from the present land fraction (−0.056 on the LGM mask). G 0.736 → 0.680; f and τ₂ re-solve on the two referees; the ΔT re-close on the geometry alone read deltaTStart 59.264 s, χ²_red 0.78 (0.85 before — the Holocene tail's shape, explained). (F2) The literature's tidal-friction +2.40 ± 0.01 ms/cy (Kiani Shahvandi 2024 after Williams & Boggs 2016) is attributed to the Moon in words and never names the solar tide; Daher et al. 2021's Table 6 (the present dω_E/dt per constituent, read from the open full text by `tools/explore/tidal-lod-budget.cjs`) sums to the same 2.404 on the model's sidereal rate, so it is lunar + solar. The solar constituents: S2 + P1 12.0 %, with the Sun's part r/(1 + r) = 0.315 of the lunisolar K1 and K2 (one bulge at one frequency with one lag — each body's torque linear in its own forcing; Doodson's amplitudes 0.317) 14.5 %: **0.348 ms/cy** against the shipped share 0.17's 0.435 (the top of a "0.5–0.6 TW of 3.7 TW" order of magnitude). The solar tide is now its OWN cited input — the constituents' deceleration in ″/cy², the K partition derived in the chain from the model's tide-raising ratio, the torque I_E(J2000) × |dω/dt|; the share a derived registry value (0.141). The lunar chain's 2.123 against Daher's lunar constituents 2.055: for M2 the 2.4 % is the spin-TILT term (Cω dε/dt, the tidal obliquity increase) the scalar conservation omits — recorded, the chain untouched (a plan of its own; it lowers the budget further). **The finding:** with every share a literature value the J2000 budget is lunar 2.123 + solar 0.349 + GIA −0.787 = **1.684 ms/cy** against the eclipse era's +1.78 ± 0.03 (Stephenson 2016) / +1.72 (Kiani Shahvandi 2024) and IERS's +1.75; the shipped 1.77 had closed by the compensation plan 69 §0 named. The GIA share is not a J2000 number over the record: the Holocene tail runs −1.09 at 700 BC → −0.79 today (mean −0.92), so the model's net rises 1.38 → 1.68 across the window — Stephenson's own spline shows the same rising shape (≈ 1.6 over 700 BC–600 AD, 1.9 over 600–1400, 1.75 over 1400–2000). The ΔT re-close with the physical torque: deltaTStart 55.889 s, Espenak 12.372 s, full-window 607.4 s, χ²_red **4.596** (the fitter's eligibility guard χ² ≤ 2 unmet by every row — its silent fallback to the minimum-χ² row is itself the §1.31 class, a print to add); antiquity 3σ low in the record's σ (−1580 s at 700 BC), the medieval era inside; the eclipse audit's lunar mean 20.8 → 23.3 min (NASA 20.0), beating NASA 114 → 104 of 267, solar 10.8 → 11.3 min; the canon's tight recall 83.4 → 66.1 %, the century residuals −28 min uniform over 800–400 BC (the signature of one missing secular term). The gap is 0.09–0.15 ms/cy across the medieval era and equals ONE standard deviation of the GIA-only present rate the slow mode is solved on (−4.5 ± 0.56 × 10⁻¹¹/yr, PNAS's satellite-minus-melt measure): at its 1σ-low edge (−3.9 × 10⁻¹¹/yr) the eclipse era closes — the same deduction PNAS (−0.70) and Stephenson (−0.52) make from the other side, and the literature's own tension (2.40 − 0.80 against 1.72). Rule 16 forbids moving the input to the value that passes the test; the owner's decision (2026-12-19): ship the physical torque, keep the independent GIA value, and publish the eclipse-era test as what it reads — the record selects the GIA-only rate at the input's 1σ edge. The gate pins the finding (R-tide (i) in [+0.03, +0.10]; R-budget passes at its ±0.10 edge, 1.684 vs 1.78). (F3) The dead key `j2ToAlphaFactor` left `astro-reference.json`; the frozen explore script carries its own literal.

**The follow-up — the record's verdict, the referee's vintage and the ONE eclipse-constrained input (2026-12-20).** Piece F shipped the literature-valued budget with its 0.1 ms/cy shortfall read as "one σ of the GIA input". Re-read against the record itself the shortfall is a rejection: the GIA share is not a J2000 number over the eclipse window (the Holocene tail −1.09 at 700 BC → −0.79 today, the window mean −0.92), the model's window-mean net 1.56 against the record's 1.72, and the ΔT fit against the referee's own σ reads χ²_red 28 with every millennial cap saturated — the record resolves the eclipse-era secular rate to ±0.04 ms/cy, twice as sharp as the satellite-minus-melt GIA measure (±0.10). The referee's vintage: the fitter had fitted the 2016 spline weighted by the 2004 σ table; the same authors' Addendum 2020 (Morrison, Stephenson, Hohenkerk & Zawilski 2021, read as the IERS long-term series tabulates it — `scripts/import_addendum2020_deltaT.py`, the source pinned) revises the medieval ΔT up by 100–180 s and tightens σ 2–3× (170 s at 700 BC, 15 s over 1000–1600); against it the compensating share 0.17 fits at χ²_red 1.45 and the physical budget at 28.3 — the newer record discriminates decisively. The no-cheating test applied to every option: the compensating share (a number known to be 20 % high, kept for its effect) fails it; a GIA input set to the value that passes fails it; the pure forward model passes it but ships a clock 1500 s off at 700 BC while a better-determined value of its one uncertain input exists. **The approach shipped:** the GIA-only present rate as the POSTERIOR of two measurements of the same quantity — the independent measure as a Gaussian prior (−4.5 ± 0.57 × 10⁻¹¹/yr) and the eclipse record's PROFILE LIKELIHOOD over the ΔT fit (the ΔT fitter re-run at every candidate rate with `--gia-only-rate`, the chain's solve input overridden for that run through `ESSRT_GIA_ONLY_RATE_OVERRIDE` in `tools/lib/deep-time.js`; the stack re-fitted at each point so the caps hold and no millennial term carries the secular shortfall) — `packages/fitting/src/gia-rate-posterior.cjs`, the artifact `data/gia-rate-posterior.json` embedded as `FITTED.GIA_RATE_POSTERIOR`, the chain REFUSING without it. Measured: the floor of χ²_red(r) from −3.6 to −3.9, the wall at −4.1 where the caps bind, the parabola minimum −3.750 with curvature 3.24 per (10⁻¹¹/yr)², N_eff 31 referee rows above the model floor → the likelihood −3.75 ± 0.10, the prior 1.32 σ away, the **posterior −3.77 ± 0.10 × 10⁻¹¹/yr** (a GIA share of −0.66 ms/cy — PNAS's eclipse-deduced −0.70 ± 0.10 reproduced from load physics); the ΔT fit there deltaTStart 58.022 s, Espenak 11.272 s, full-window 45.59 s, χ²_red 0.4132 (the guard met); the BLIND reading at the prior's mean χ²_red 28.25, recorded and pinned by the gate. The budget: lunar 2.123 + solar 0.349 + GIA −0.659 = **1.812 ms/cy** against the eclipse era's 1.78 ± 0.03 (R-budget inside its 0.10). The operation is the one PNAS and Stephenson perform from the other side ("deduce the GIA contribution from the eclipse budget"); rule 16 rewritten to what it protects — the timings, the ΔT shape and the millennial structure stay tests, no tidal or millennial term is fitted to them, and the one informed scalar is declared on every surface. The loop cut at the source (§1.32): the posterior declares the sources, never the embed or the ΔT coefficients; the ΔT fit declares the posterior; re-running the scan reproduces the shipped value (the fixed point). Also: the ΔT fitter now PRINTS when its eligibility guard is met by no row (it had taken the minimum-χ² row silently — the §1.31 class). The 2004 σ table left the inputs.

**Plan 71 A — the lunar braking's LAW, measured on the tide models' own computation (2026-12-20; `tools/explore/lunar-braking-vertical-am.cjs`, print-only; the rules written first in plan 71 §3).** The chain's lunar term is scalar angular-momentum conservation on the LLR recession, C dω/dt = −d|L_orb|/dt. Daher et al. 2021's Table 6 (the pinned Europe PMC full text, every number parsed, none typed) gives the spin deceleration per tidal constituent beside the same constituent's da/dt, de/dt, di/dt and dε/dt, so a law can be tested row by row. VERTICAL angular momentum — Daher's eq. 55, L_z = C ω cos ε + M_M a² n √(1−e²) cos i, the ecliptic-pole component the precession torques leave untouched — reproduces the lunar and lunisolar rows on the chain's own C, ω, a, e, ε̄ and i: K1 −93.8 against the table's −93.7 ″/cy² with ZERO recession (its braking is the obliquity change's counterpart alone), K2 −0.5 %, M2 +2.8 %, N2 +3.1 %, every small row inside 0.2 ″/cy²; the solar rows S2 and P1 do NOT close under it (+13 against −147 and −11.4), as they must not — the Sun's tide carries momentum out of the Earth–Moon system (the chain's solar transfer). The scalar law reproduces M2 and N2 (+2.6, +2.9 %) and nothing else: O1 at +106 % (the tilt channel put into the spin), K1 at zero — it is the M2-only approximation. ONE FINDING against the pre-registered rule: O1 reads +5.9 % against the 5 % bound — a 2–3 % offset common to every large row (M2, N2, O1: a constant between the chain's C, ω, L_orb and Daher's Table 4 parameters, not a law) plus 3 % of O1's own; recorded, the bound not widened. The deep day under the L_z law on the chain's cited histories (Farhat's ε̄(t), the Laplace-regime free inclination as the orbit's tilt) differs from the chain's by at most 0.051 h over the 25 day-length anchor ages (−0.020 h at 380 Ma, −0.051 at 2.45 Ga), a quarter of the smallest band — the deep history is inside every band under either law. At J2000 the lunar braking is three numbers, each named: the scalar law on the LLR recession 2.123 ms/cy; the L_z law on the cited histories 2.149 (it needs ε̄'s J2000 slope, 9.49 μas/yr, a MODEL rate); Daher's lunar rows plus the lunar part of K1/K2 on the chain's partition 2.061 (a tide model's computation per constituent — the observable the solar term cites since piece F2; the F2 instrument's 2.055 carried the sidereal rate in its ms/cy conversion, 0.3 % low). Adopting the cited rows would have lowered the budget by 0.062 ms/cy and moved the posterior to ≈ −3.43 × 10⁻¹¹/yr — but the rows are a tide model's computation, and the lunar braking is DERIVED, never anchored to them: the follow-up measurement found the common 2–3 % offset to be three refinements of the law itself (the reduced mass, the Sun-perturbed mean motion, the spin-dependent moment), with which the vertical law reproduces every lunar and lunisolar row to < 0.8 %. Plan 71 B shipped that law (§1.68): the lunar row 2.082 ms/cy, lunar + solar 2.419 against the table's 2.410.

### 1.60 A drawn object has the unit of its OWN scene, a scene centred on a body has that body at its origin, and a cap is computed on the field the camera actually has

**The case (plan 50, 2026-12-02).** The owner: "what I am missing is the spiral form of our Milky Way when we zoom out." The dome is the sky as seen from the SUN (a backdrop at infinity that follows the camera) and the catalogue reaches ~2 kpc of a 30-kpc disk, so zooming out past the neighbourhood showed an empty ball inside a band — the Galaxy could never appear as an object. The Galaxy from outside is a face-on map GENERATED from cited fits (`tools/pipeline/build-galaxy-disk.js`: Reid et al. 2019's log-spiral arm fits, Bland-Hawthorn & Gerhard 2016's bulge, bar and disk scale length; a static manifest with the parameters' canonical hash, `check:surface-tiers`), drawn at R₀ along the dome's own triad (ONE home `sky/galactic-frame`), turned about the Sun by the SAME angle the dome and the statistical sky turn, cross-faded with the dome by the camera's distance from the Sun (1 → 4 kpc), an ILLUSTRATION said so in the sky notice and the credits. Three measured traps on the way. **(1) The unit.** Drawn in the sky scene (1 pc = 2.06 × 10⁷ units: the map 6 × 10¹¹ units wide, 1.7 × 10¹¹ from the Sun, the camera 1.2 × 10¹² away) the renderer's texture interpolation broke on the coordinates — one quad put the map's centre at a corner, a 32 × 32 subdivision a per-cell checkerboard across the disk, both measured with a labelled checkerboard map (a red dot at its centre) swapped in by a hook. The Galaxy has its OWN scene in parsecs (coordinates never past 10⁵) and its own camera, the main camera's pose relative to the Sun in parsecs; the frame draws three passes while it is visible (the dome on its own layer, the Galaxy, the catalogue over it) and the one pass it always drew while it is not. **(2) The origin.** The frame loop copied the Sun's scene position onto the Galaxy root as it does for the catalogue container — 101 scene units (the Sun's barycentric offset) read as 101 pc: the centre 1.2 % too near and 4.7′ from the dome's bulge. The twins-of-one-frame row read centre·bulge 0.999999043 where the previous build read 1.000000000; the chain decomposed (the root ≡ the container to 10⁻¹⁶, the pivot identity, the disk's local position ≡ the triad, the root's world matrix carrying a translation) named the line. **(3) The field.** The plan's 50-kpc cap and a first 120 kpc were both computed on a 15° field; the camera's field is a FIXED 60° HORIZONTAL (`DESIRED_HFOV`, the vertical following the aspect: 40.7° at 1400 × 900) — measured on the probe's corner coordinates, 60 kpc puts the 30-kpc map at 43 % of the width. The look is rendering choices set by screenshots, recorded as constants: three nested bulge shells at 0.04 (0.14 saturated the centre to a white egg), an additive disk body whose surface alpha carries half the density's exponent (the face-on exponent left the outer disk invisible edge-on) times the ellipsoid's chord (a uniform surface showed its silhouette as a hard circle), the map at 0.9. **(4) The catalogue's light from outside** (the owner, on the first build: "the place where earth is, is unrealistically lightened"): a star sprite's size follows its magnitude from the camera on a FLOOR of 0.07 of the base (`sky-of-date.js`'s size law — right from inside, where it keeps faint stars visible), so beyond magnitude ~6 a star's light no longer falls with distance; from the cap the 41,000 catalogue stars within 2 kpc stacked into a 40-px ball of additive dots at full light, brighter than the Galactic centre, where the neighbourhood is at most 1e-4 of the disk's light. The sprites' light now follows the inverse square of the camera's distance from the Sun beyond the fade's inner edge (`setDistanceDim`: ONE uniform on every star material, the supernova flashes exempt — a flash at 60 kpc is a 2nd-magnitude star), on a floor that keeps the cloud as the Sun's marker (`STAR_CLOUD_DIM_FLOOR`, the owner's choice by screenshots through the `starCloudDimFloor` hook: at 0.01 the cloud is gone at pixel ratio 1, at 0.03 a dot, at 0.1 a dot with a faint cloud, at 0.3 a small cloud). **(5) The arms past their data** (the owner, on the dimmed build: "the stars close by are not in the spiral" and "I see some spirals overlapping"): the generator continued each arm 160° past Reid 2019's azimuth range on its OWN fitted outer pitch — Sgr–Car at 17.1° swept backward to 16 kpc across Local, Perseus and Outer; the 3-kpc arm at −4.2° and Norma's inner part at −1° drew as rings — so the inner map read as concentric rings with crossings; and the Local arm the Sun sits in (its centre 0.32 kpc beyond the Sun, the Sun inside its 1σ) carried the same dust lane as every arm, 0.8 widths inward, which fell 0.07 kpc from the Sun and darkened exactly the Sun's place, so the catalogue's cloud sat in a dark gap between Sgr–Car (1.3 kpc inside) and Perseus (1.9 kpc outside). The fits are drawn verbatim inside their ranges; beyond them every arm continues on ONE common pitch of 12° from its range edge (log spirals of one pitch never cross, so the continuations nest), the 3-kpc arm (3° of data) is not continued, the Local spur 20° and without a dust lane, the arms end at 3 kpc (the bar region) — the cited `parameters` block unmoved, its hash unchanged, the choices in the manifest's `rendering` (`armExtrapolationPitchDeg`, `armInnerCutKpc`, `armOverrides`). On that build the owner: "the spiral where our Sun is part of is more dense in some places than others" — the amplitude along an arm was a STEP, 1 inside the data range and 0.6 from the first sample beyond it, so the survey's coverage boundary drew as a seam on every arm, on the Local arm 8° behind the Sun (1.2 kpc) and 34° ahead; the amplitude is continuous now (a smooth 15° ramp past the edge, `armEdgeRampDeg`, a smooth taper), the preview from a scratchpad copy of the generator shown before the repo edit. **(6) The dome's fade** (the owner: "too fast — it should start earlier and take longer"): one 1 → 4 kpc smoothstep in the DISTANCE drove both the map's fade-in and the dome's fade-out, and the zoom is multiplicative (each dolly step scales the distance), so the band was gone within two steps; the dome has its own fade in LOG distance (`DOME_FADE_START_PC` 300 pc → `DOME_FADE_END_PC` 10 kpc: 73 % at 1 kpc, 44 % at 2, 17 % at 4), the map keeps 1 → 4 kpc (a plane through the Sun seen from inside 1 kpc is an edge-on line doubling the band); the gate row reads the dome against the formula at five distances and monotone between.

**The rule.** A drawn object carries the unit of its OWN scene: an object 10⁵× the scale of the scene it sits in — or 10¹²-unit coordinates in any scene — gets its own scene and camera (the sky scene is itself that for the solar system, §1.48), and the texture mapping is tested with a labelled checkerboard, never by eye. A scene centred on a body has that body at its ORIGIN; a position copied from another scene is a number in the wrong unit (§1.36's class) and the gate is the two twins' dot product read to 1e-9 at several ages — a 1e-6 shortfall is a finding, decomposed link by link. A cap is computed on the field the camera actually has, naming which axis is fixed. And a pixel-sized sprite with a size floor carries constant light, so a view from OUTSIDE the thing the sprites draw multiplies their light by the inverse square from the edge of the regime they were sized for — the marker left at the floor is a rendering choice, said so. And a fit is drawn as fitted INSIDE its range and continued beyond it by ONE rule that cannot contradict itself — a family of curves each extrapolated on its own parameter crosses where no data constrain it, and the crossings read as structure; the extrapolation is a rendering choice beside the cited block, never inside it.

### 1.61 A backdrop's fade takes only what belongs to the backdrop — what sits at a distance is placed at it, and a cross-fade between two drawings needs BOTH their brightness scales

**The case (plan 51, 2026-12-02).** The owner, on plan 50's build: "ideally ONLY the Milky Way itself on the picture is faded; all surrounding other galaxies should be visible — now when I zoom out it becomes completely dark around apart from our spiral galaxy." The dome is the whole sky as seen from the Sun, and the whole of it faded; what it holds besides the band is exactly three other galaxies (the two Magellanic Clouds, Andromeda) plus the airglow and cirrus that belong to the Milky Way. Keeping the three ON the dome would be wrong in a different way — a backdrop at infinity follows the camera, and from the 60-kpc cap the camera has moved further than the Clouds are distant (50 and 62 kpc) while a dome copy would still sit where it appears from the Sun. So each is a flat plane in the parsec-unit Galaxy scene at d · (l, b) through the frame's own triad (`build-local-galaxies.js`: the cutouts from the dome's own ESO panorama by the dome's own star-removal recipe, the cited distances and the licence record in a STATIC manifest the scene reads at start-up — the ONE home of the numbers), facing the Sun with Galactic north up, of the side cutDeg × d so it subtends exactly its copy on the dome, under the pivot so it turns as the dome does, and its opacity IS the dome's fade: each galaxy's light is constant through the fade (the copy × (1 − t) + the plane × t). Measured on the way: **(1) the panorama's longitude runs to the LEFT** (x = (½ − l/360°) · 6000: the LMC's pixel centre read 4377, 2022 for the formula's 4325, 2048, M31's 1040, 1887 for 980, 1860 — the authored-from-inside convention the dome's manifest already records as `textureRepeatX −1`; the opposite convention put both on empty sky, tested on crops before the generator was written); **(2) a background subtraction at the 25th percentile left the removed foreground stars' grain as a grey disc** on each isolated cutout (the grain the band keeps as texture is noise on a cutout against black) — the median, plus a blur per object (M31 is a 108-px box of the panorama upsampled five times); **(3) a plane drawn at the DOME's brightness scale is invisible beside the Galaxy map** — the dome is a 0.05 backdrop by the owner's choice, the map is drawn bright, so the LMC was a smudge the first screenshots could barely find; the plane's colour scale is the dome's while the dome shows and the map's once the map is in (`LOCAL_GALAXY_BRIGHTNESS`, lerped by the map's own fade-in), so the hand-over from the dome's copy stays seamless and the object then stands beside the disk as the disk is drawn; **(4) the Galaxy pass runs from the dome's fade start** (300 pc), not the map's (1 kpc), since the planes must be there while their copies on the dome fade — the "hidden inside 1 kpc" row reads the map's opacity, not the pass's visibility. Gate: three sky-of-date rows (each plane's direction and up against the SAME (l, b) carried through the dome's frame — the dome's local X = the centre, Y = the pole, Z = X × Y = −(l = 90°) —, the distance and the side against the manifest; the opacity ≡ the dome's fade and the colour ≡ the lerp at 200 pc / 2.5 kpc / 10 kpc; the twins at −100 Myr and −1 Gyr); the plant shifts the LMC's plane 2 mrad.

**The rule.** A backdrop's fade takes only what belongs to the backdrop; what the backdrop shows at a measurable distance is placed AT that distance in the scene that has the unit for it, and the hand-over is per object (its opacity the backdrop's fade, its light constant through it). A cross-fade between two drawings carries BOTH their brightness scales — a backdrop's scale is a choice made for the inside view and does not survive beside an object drawn for the outside one. And a photograph's frame convention (which way longitude runs) is measured on objects in it before anything is cut from it.

**The follow-up (plan 52 Part A, 2026-12-03): a photograph's object is cut at its MEASURED place, the plane placed at the cited one.** The owner on plan 51's build: "I only see 2 clouds." The shipped Andromeda plane held no Andromeda: the panorama is a mosaic and away from the plane its objects sit 2–4° from the ideal equirectangular mapping, not by one global shift (measured on the bulge, the Clouds, M31, M33, ω Cen and 47 Tuc: the bulge 0.7° in l, ω Cen +0.8°, the Clouds −2.5°, M31 −3.1°, with 1–3° in b — the dome's own manifest had recorded the bulge at u = 0.508 and used the published frame), so the formula-centred 6° box put M31 outside its half-width and the cutout carried the removed stars' grain; the 16° and 9° boxes had absorbed the Clouds' offsets off-centre. The generator now measures each object's centroid in the panorama (the search window star-removed and blurred to the object's scale, the light-weighted centroid above half the peak's excess over the sky; a refusal if nothing stands above the sky or the offset passes 5°), cuts the box there, places the plane at the CITED (l, b) and records the offset (`panoramaCentre`): the dome's copy hands over to the plane the recorded offset away, the photograph's accuracy, not the catalogue's. Triangulum, the fourth naked-eye galaxy, was measured and is NOT cut: 3 of 255 above the sky's median at one blur only, with noise peaks of 2.2 beside it — below the photograph's floor. Andromeda carries a gain of 3 (a rendering choice in the manifest) applied as the map comes in, 1 while the dome shows, so its light stays constant through the dome's fade. The gate row reads every object's recorded offset (1–5°) and the scene's gain against the manifest's; a cutout's content is checked by eye on the tiled autolevelled cutouts before the gate is trusted.

### 1.62 A map of measured positions is drawn where the photograph cannot show it — and said so

**The case (plan 52 Part B, 2026-12-03).** The owner, on plan 51's build: "I only see 2 clouds. Is that intended? Why are there not more objects shown?" A photograph taken from the Sun holds three galaxies besides our own, and the planes draw what the photograph holds; but the halo IS populated — ~70 dwarf galaxies within ~400 kpc and ~200 globular clusters within ~150 kpc, measured one by one and invisible to the eye (their surface brightness thousands of times below what the panorama records). From outside the Galaxy they are where a map should put them. `tools/pipeline/import-galactic-companions.js` reads the Local Volume Database (Pace 2025, release v1.1.3, CC0; three files pinned by sha256 to the gitignored cache, a changed file refuses) into ONE input, `public/input/galactic-companions.json` — 68 dwarfs and 205 clusters at their RA/Dec, (l, b) through the frame's own triad, d = 10^(μ/5 + 1), r_h = d·tan(r_h′), M_V = m_V − μ, nothing else derived; 14 rows skipped (not confirmed real, or no distance modulus) and counted. The scene draws them as ONE `THREE.Points` in the parsec-unit Galaxy scene at d·(l, b) through the same triad, a soft disc whose projected diameter is 2 r_h in parsecs on a 4-px floor and a 96-px cap (the disrupted Sagittarius dwarf's 2.6-kpc r_h would wash the disk), the dwarfs pale blue, the clusters pale yellow, additive, their opacity the MAP's fade — inside the neighbourhood the dome shows the real sky, where they are invisible — and the Clouds, in the catalogue too, drawn ONCE (as plan 51's planes, skipped by key). Said so in the sky notice: a map of measured positions, not a photograph. Gates: `galactic-companions.js` (the source record and its three hashes against the cache where present, the counts, every row's ranges, every (l, b) recomputed by the CLASSICAL IAU rotation as a second route to the triad's — within 0.04″ —, the distance and r_h from μ and r_h′, three literature anchors by value; the plant shifts one longitude 0.01°) and three sky-of-date rows (the count ≡ the file's minus the two Clouds; Sagittarius, Fornax, ω Centauri and Draco along their (l, b) through the dome's frame to 1e-9 at the era, −100 Myr and −1 Gyr, at their cited distances to the float32 grain; the opacity 0 / 0.5 × full / full at 500 pc / 2.5 kpc / 10 kpc; the plant shifts Sagittarius 2 mrad). A literature anchor on a disrupted dwarf takes the dwarf's size as its tolerance: the database's Sagittarius centre sits 0.19° from McConnachie's.

**The rule.** Where a photograph cannot show what is measured, a catalogue layer draws it at its measured place — keyed, pinned, gated, and labelled as a map; an object in both the photograph and the catalogue is drawn once; a literature anchor's tolerance is the object's own size.

### 1.63 A scale on a frame scales everything mapped THROUGH that frame — a size is not a distance, and a skip rule names what it skips

**The case (2026-12-06).** The owner, on the Visualization pane's "Planets Size Boost": "The sun gets boost as well. The Moon gets — besides a size boost — a distance boost as well." Measured on the built bundle by driving the slider through its own Tweakpane text input (no hook set the boost): the Earth–Moon distance of the PLACED meshes went 0.0026987 → 0.6746724 AU at the slider's end — ×250 exactly, the slider's full factor — and back on release; the Moon's Planet Info distance row read the boosted value too (it is derived from the placed meshes). Two causes. (1) `updatePlanetSizes` skips `isNotPhysicalObject` and invisible bodies and scales every other `rotationAxis`; the Sun's literal carries no flag, so the Sun — labelled out by the slider's own name — grew with the planets, its 0.465-unit radius × 250 past 1 AU, over Mercury's and Venus's orbits. (2) The boost lives on each body's `rotationAxis.scale` (the camera-framing reader at two sites depends on that), harmless for a planet whose mesh sits at its rotationAxis origin — only the sphere grows. The Moon is placed differently: the override builds its geocentric vector in `earth.rotationAxis` local coordinates and maps it to world through `earth.rotationAxis.matrixWorld`, which carries the Earth's boost scale — so the Earth–Moon DISTANCE was multiplied by the Earth's size factor, while the Moon's own sphere took its own. Direction was preserved (a uniform scale about the Earth's centre), so the RA/Dec read through the same frame stayed exact and no epoch gate saw it. Fix: the Sun skipped by identity in the loop (not by the helper flag, which other readers interpret); the Moon's vector divided by the Earth frame's OWN scale value before the matrix, so the frame's rotation and translation carry and its scale does not. A first form divided by the matrix's decomposed world scale (`getWorldScale`), which reads 1 ± one ulp from a rotation's column lengths: the placed Moon moved at the double's grain and twelve umbra goldens drifted by 1e-15 to 2e-14 relative (§1.45's class — an exact 1 is the frame's set value, never a decomposition). Gate: `test/browser/size-boost.test.mjs` (§2; the plant expects the pre-fix values).

**The rule.** A scale set on a frame for ONE purpose (a drawn size) is applied to every vector mapped through that frame — translate a distance through a frame's rotation and translation only, or divide its SET scale out (a decomposed scale is 1 ± ulp and moves every ulp-exact golden); a skip rule in a loop over mixed bodies names every body the surface's label excludes, by identity, never by a flag another reader owns; and a readout derived from placed meshes inherits every visual-only transform on them.

### 1.64 A record field a registry parses is an interface, and a generator's stamp carries every flag that selects what it writes

**The case (plan 53 phase 4, 2026-12-06/07 — the rider cascade: 14 h, a 6-h by-hand window, a 4.5-h second pass).** Two findings on one cascade, both of the "a record is read by more than its writer" class. (1) `data/w6-mass-order-scan-window2.json` stamps its generator as `node tools/verify/w6-mass-order-scan.js --write` — the `--window 2` that selects the record is absent — so the cascade ran window 1 twice and left window 2 stale ("STILL STALE after this pass"); window 2 ran by hand with the flag (6 h, verdicts byte-identical). The fix (the stamp's generator string carries `--window N`) is deferred to the next w6 change: the script hashes itself, so the fix alone re-stales both records (~10 h). (2) The ΔT fitter's joint writer gained a `target_amp_source` written from the joint stage (TODO A rider 3); its first form dropped the "free amp N s" text the registry's `dtStack*FreeAmplitudeSeconds` keys PARSE — `values:package:write` threw after the 14-h pass. The string now carries the joint verdict AND "(the legacy cascade stage's free amp N s)", the legacy number parsed from the pre-cascade record (restored from HEAD for the re-close; coefficients bit-identical). And a string is CONTENT under the `sha256-json` rule: the amended record re-staled its five declarers AND both banks (they declare the fit record), 4.5 h more for a sentence no number in. Also measured on the way: a rename that moves tokens in `earth/mass-chain.cjs` invalidates the order scan's sidecar cache (every cell re-integrated, 3.7 h + 6 h); the real-system ramp integrations take 204 min against the Newtonian 147; eleven nodes were skipped FRESH at their turn by the content rule, which saved the second order-scan window, the Horizons comparison and the whole Python climate chain in pass 1.

**The rule.** A field of a record that another module parses (a registry key, a renderer, a gate) is an interface: change its text only together with its parser, and test the parser before the cascade (`values:package:write` is a 2-s check); a generator's stamp carries every flag that selects WHAT it writes, so the cascade can re-run the command it records; and before a record string is edited for wording, price it — a string is content for every declarer. Gated since plan 62 F: the order scan stamps `--window N` into its generator string (both records re-stamped from their caches in a second each — the sidecars of plan 62 B made the fix free), and `regen-cascade` flags a record whose `protocol.window_index` its generator string does not select in the dry run and REFUSES to start it under `--run`.

### 1.65 A parallel-ray shadow is a cylinder — a drawn eclipse rides the cone the model computes

**The case (the owner, 2026-12-12).** At the 2026-08-28 lunar eclipse (JD 2461280.68) the scene
drew the Moon wholly inside the Earth's shadow; the NASA canon gives a partial eclipse of umbral
magnitude 0.930 and the model's own finder 0.927 (the Moon's centre 0.4626° from the axis at
390,410 km). The physics agreed with the record; the picture did not. The Moon received Three.js's
shadow map, and the scene's Sun is a `DirectionalLight`: parallel rays, so the Earth cast a cylinder
of its own radius onto the Moon. At the Moon's distance the two shadows differ by a third:

| shadow | radius at 390,410 km | the Moon's limb (3,152 km off axis + 1,737 km) | implied magnitude |
|---|---|---|---|
| the umbral cone (Danjon's 1/85 enlargement, the finders' rule) | 4,718 km | 171 km outside | 0.95 |
| the directional light's cylinder (the shadow map) | 6,371 km | 1,482 km inside | 1.43 — drawn as total |

Every lunar eclipse above umbral magnitude ~0.5 drew as total, and the penumbra (8,312 km at that
distance) did not exist. The solar umbra on the Earth had been given its analytic cap in plan 27
for the same reason (its comment names "the parallel-ray approximation that Three.js renders");
the Moon's darkening never was.

**The rule.** A drawn eclipse rides the cone the model computes, from ONE home
(`eclipse/formula.cjs` `lunarShadowGeometry`): the Moon no longer receives the shadow map; a shell
on the Moon paints the darkening per fragment from the fragment's distance to the Sun → Earth axis
against the umbra and penumbra radii at the Moon's distance, graded across the penumbra, only when
the Moon is behind the Earth on the axis. The geometry is read in physical units — the Planets Size
Boost scales the drawn Moon through the frame (§1.63), so a fragment is mapped back to the
physical sphere first and a boosted Moon shows the same covered fraction. Gate
`lunar-eclipse-shade` (§2): at the finder's own instant the shell's implied magnitude ≡ the
finder's within 0.03, the drawn umbra radius ≡ the formula's within 2 %, and a new Moon is never
shaded; plant `ESSRT_LUNAR_SHADE_PLANT=1` puts the cylinder back (magnitude 1.4, red).

### 1.66 A reference curve carries its own model — a residual against a smoothed record is judged in the record's σ, never in the curve's

**The case (plan 69 D, 2026-12-14/15).** The GIA channel rebuilt on the load physics (§1.59) re-closed the ΔT joint fit at an Espenak RMS of 20.08 s against the shipped 12.45 and a full-window RMS of 158 s against 21 — the pre-registered R-era rule read as a failure, and a nine-point scan of the fast mode and the Holocene plateau bottomed at 14.0 / 68 s. The owner doubted ("the ΔT start is higher than the live version"). Read at the source: the fit's target is Stephenson, Morrison & Hohenkerk 2016's cubic spline, whose long-term shape is a PARABOLA (a constant acceleration, 32.5 s/cy² from 1825) with knots at −720, +400, +1000, +1500 whose spacing, the authors write, drives the apparent 1500-yr period; the fit sampled it yearly from −720 to 2017 at UNIFORM weight, and selected its J2000 day basis by an ancient-window guard written in seconds (full RMS ≤ 40). A physical GIA term decays over the era (the slow mode's e^(−t/12 kyr): −0.99 → −0.79 ms/cy from −3 ka to J2000), a cubic in ΔT of ~15 min at −700 BC that no parabola can carry — so 2,400 ancient samples of a curve that cannot hold the signal outvoted 40 telescopic ones that can, the guard fell back to the minimum of the wrong metric, and deltaTStart and the USNO target moved to absorb a compromise the record never asked for. The record's own precision (Morrison & Stephenson 2004 Table 1): 430 s at −500, 260 at 0, 55 at 1000, 20 at 1500, 5 at 1700, 1 at 1800. The raw instruments agreed: the six timed Babylonian eclipses read RMS 32 min on the shipped channel and 32–33 on the load-physics one (mean −1 → +5…+9 min inside ±30…45-min bands); the eclipse audit's era residuals moved 2 %; Mitrovica et al. 2015 integrate time-dependent GIA models (VM1 and the stiff Mitrovica–Forte profile) through the same eclipse era and fit it with both.

**The rule.** A smoothed reference curve embeds the model its authors fitted (here a constant acceleration); a residual against it is judged in the RECORD's standard error by epoch, never in the curve's smoothness, and a selection guard is written in σ units. The joint fit now weights every sample by 1/σ(year)² from the record's own standard errors (first Morrison & Stephenson 2004's table; since plan 69 F2's follow-up the referee's own σ column — the Addendum 2020 record `public/input/morrison-2021-addendum-deltaT.json`, 170 s at 700 BC, 15 s over 1000–1600 — the model's telescopic-era residual class of 10 s in quadrature, the shipped stack's own floor), the weights normalised so the hard closure row keeps its dominance, the guard the reduced χ² ≤ 2, the record carrying `optimum.full_window_rms_s`, `chi2_reduced` and the weighting. Measured on the SAME weighting: the shipped channel Espenak 11.63 s, χ²_red 0.39 (it over-fits the spline's smooth shape); the load-physics channel 11.39 s, χ²_red 0.92, deltaTStart 59.2 against 56.8 (the uniform fit's 79.3 was the compromise), the USNO target .0016 against .0015 — the telescopic canon slightly better, the ancient window inside its own σ. R-era holds. The raw eclipse instruments (the timed corpus, the campaigns) remain the era's judges; the stack's spline residual is reported in σ and never decides alone.

### 1.67 A regressor that is the climate state has no forward — a forecast is built from the physics that makes the pattern, and its hindcast is scored on the same event definition as the record

**The case (plan 70, 2026-12-16).** The GIA channel ran on the records behind J2000 and on a fitted linear ice response ahead (plan 68 C): V = a + b_e·e + b_ε·ε + b_p·e·sin ϖ at a lag + c·R[ln(CO₂/280)], R² 0.85 on 0–800 ka. The owner read the ±1 Myr panel: "the pattern before our present is different than after". The fit record said why — the orbital lines alone score 0.35 in window and 0.34 / 0.18 out of sample; the 0.85 is the MEASURED CO₂'s, a record of the climate state with the 100-kyr cycles in it; the same coefficients with CO₂ held at 280 ppm score −2.5. Ahead of J2000 the CO₂ is a scenario relaxing smoothly, so the forward was the orbital linear part, 0.98 ‰ peak to peak against the record's 1.76 ‰, no sawtooth, and it grew ice from +10 kyr while the inception rule shipped in the same artifact (Talento, Willeit & Ganopolski 2024) put the next inception at +169 kyr under the drawn scenario. **A linear response to insolation cannot produce the asymmetric 100-kyr cycles; a regressor that is the state carries the past's skill and none of the future's.**

**The replacement, and what its build measured.** Paillard's (1998) three-regime threshold model — the smallest cited model that makes the sawtooth from the forcing — on the model's own summer-maximum insolation at 65° N of date (ONE home `climate/ice-threshold-model.cjs`; the fit `data/ice-threshold-fit.json`; the gate `test:gia-channel`'s plan-70 rows). (i) The source's own five parameters are shipped: a scan over its stated robust ranges put the R² maximum at the EDGE of four of the five ranges for +0.07 — the greedy result a fitter never ships, and a parameter the source fixes is not a parameter (§1.57); what the record fits is the metre line, the window's normalisation and the J2000 state. (ii) The cited CO₂ rule couples through its SLOPE above the reference CO₂ only: applied below it, the threshold rose above the termination level while the record's CO₂ still lagged a termination in progress and the regimes flickered at 754 ka (the oldest termination lost, R² 0.63 → 0.54); measured after the fix, the term is irrelevant behind J2000 (EPICA never above 285 ppm) and acts only in the scenarios. (iii) The source's start (1 Myr BP in g, v = 0.75) is tuned to HIS forcing's phase: on the model's own it misplaced the first two transitions, while every start from 1100 to 5000 ka in any regime gave one hindcast — the warm-up starts at 2 Myr BP. (iv) The event definition on both sides (§1.41): the regime switch starts a termination, the record's rise-rate peak is its middle, 3–12 kyr later; both sides read as the MID-RISE instant, seven of eight terminations sit inside ±6 kyr and T8 at +9 — the same model on La2004's insolation switches at the same ages and the two forcings' extrema at 680–760 ka agree within 1 kyr, so the miss is the ice model's own, recorded as a finding, not widened. (v) Two cited thresholds 11 W m⁻² apart (the switch level 476, the 15-m inception level 465) pick DIFFERENT insolation minima in the low-eccentricity future — gaps of 44–357 kyr, a cycle, not a growth time: the pre-registered "0–20 kyr" rule failed and was recorded; the model's own switch years agree with the cited model runs that used the same class of threshold — natural +50 kyr (cited 50), 1000 Gt C +125 (cited 130). (vi) The records are read C¹ (a shape-preserving cubic between their 1-kyr nodes): a linear read put a square wave into the day's rate through the elastic response, 1.96 ms/cy in 100 yr at a node; the J2000 budget is untouched because the plateau is flat under any interpolant — the first form, a 1-kyr window on the rate reader, would have loosened the gate's exact identity between the budget's instantaneous rate and the reader's, a tolerance widened to pass, and was dropped before building.

**The cost, measured when the owner stopped the first cascade ("each and every time running over 6 hours is not something we need to take lightly").** Two findings. The ΔT re-close on the new channel moved its recorded primaries (deltaTStart 59.263 → 59.266 s, the ancient-window RMS 205 → 209 s: the C¹ read changes the load between the stack's nodes through the deglaciation, which the slow mode still remembers in the eclipse era), so the build as started was two passes — the re-close now precedes the cascade when the fit's inputs are already settled (the lesson of §1.32 holds when the cascade itself changes them). And the regenerated N-body series differed from main in ONE block, the hybrid walk's verdict (30 diagnostic rows at ten digits that run on α of date), while the modes were identical — yet the content change re-ran REBOUND (2.1 h), the orbital histories and the climate chain; every GIA or ΔT change had been paying REBOUND for a diagnostic. **A diagnostic that runs on the model lives BESIDE the artifact it judges, never inside it**: the walk is the series generator's second output, `data/nbody-secular-walk.json` (the obliquity hybrid reads it), the series declares the dump-side inputs only, and REBOUND and the series leave every GIA/ΔT pass (≈ 2.2 h of 6.2). The riders the TODO had queued for the next re-close rode the same pass (the LOD and EoC names, the ΔT twin folded onto the chain's function bit-exactly, the stage-1 record's stale checks).

**The melt the form has no room for (plan 70 §7 6b, 2026-12-18).** Paillard's form carries the glacial cycle and no anthropogenic melt — CO₂ enters its inception threshold only — so after the switch the forecast's first millennia showed only the tidal and GIA terms where the linear form had drawn its CO₂ regressor's melt. The melt is a CITED quantity on its own: Van Breedam, Goelzer & Huybrechts 2020's committed land-ice loss after 10,000 years per cumulative emission (Tables 1 and A3: 8.8 m at 191 Gt C — Greenland nearly gone for every scenario — to 34.4 m at 5,618 Gt C, the steric part excluded as not ice), its time course on their and Winkelmann et al. 2015's stated timings with NO typed shape number: every component's course passes through its cited value at the source's horizon, Antarctica's one time constant is SOLVED so the course at Winkelmann's 500 Gt C realises their 1.15 m in its first millennium (0.43 kyr; 67 %), Greenland's logistic takes the cited "4000 to 8000 years" as its rate's half-maximum window (centre 6 kyr, width 1.13), and the abstract's "below 0.05 m per century after 10 000 years" is a gated consequence (0.019). The review before the second cascade found the first shape (an e-fold of 1 kyr, a logistic 3 kyr wide, both typed) realising only 81 % of the cited 10-kyr value at 10 kyr, the level ramp over a course whose rate was maximal at t = 0 overshooting (the day's GIA share −0.79 → −0.10 → −0.59 ms/cy inside the first kyr — the ramp's shape, not physics), the melt's geometry a constant mean where Antarctica melts first and Greenland later (each sheet now enters by its own P₂), and the forecast's volume read by chords between its 1-kyr nodes (the teeth class of §1.67's own rule: the rate change per century at the nodes 2× the mid-segments'; read C¹ now). ONE home `climate/committed-melt.cjs`; the channel subtracts it from the forecast's ice, weighted by the model's distance from the full-glacial state (1 at J2000, 0 at the full glacial and for good after the first one ahead: a glacial rebuilds the sheets). The authors' series are "available upon author request", so the course is shaped, not copied — said so in the input. The attachment row's instant moved from +500 to +100 yr: the melt starts from rest and the J2000 rates stay the record's within the first century; the first millennium's swing of the day's GIA share (−0.79 → −0.32 at +500 yr) is now Antarctica's committed collapse and the fast mode's rebound after it.

**The rule.** A forward is built from the physics that makes the pattern behind today, never from a regression whose skill is a regressor that is the state; its hindcast is scored on the record with ONE event definition on both sides and its own forcing checked against the referee ephemeris before a miss is attributed; the source's parameters ship unless the record can tell them apart; a cited rule couples where it was built to extrapolate; what the form has no room for enters as its own cited term, never as a regressor; a windowed referee (the Bills & Ray line of the eclipse era) is drawn inside its window; a diagnostic that runs on the model lives beside the artifact it judges; and a hand fit whose inputs are already settled is re-closed BEFORE the cascade, so one pass pays for everything.

### 1.68 A conservation law conserves a COMPONENT, and a scalar form is the dominant constituent's approximation — the day's law is tested row by row on the tide models' own computation

**The case (plan 71, 2026-12-20).** The deep day had been scalar angular-momentum conservation on the Kepler orbit, C ω + M_M √(GM a) √(1−e²) = L_EM — the LLR recession takes the orbit's share, the spin loses the rest. Plan 69 F2 had recorded the chain's lunar braking +2.12 ms/cy against the tide models' lunar constituents' 2.06 (Daher, Arbic, Williams et al. 2021, Table 6) and named the gap "the spin-tilt term". Measured on that table (plan 71 A, `tools/explore/lunar-braking-vertical-am.cjs`): the gap is not a term, it is the LAW. The quantity the Earth–Moon tides conserve is the component of the system's angular momentum along the ecliptic pole — the Sun's precession torques on the Earth's bulge and on the lunar orbit are perpendicular to it, the Sun's TIDE carries it out of the system (Daher's eq. 55, Tian & Wisdom 2020). Closing each constituent's dω/dt on its own da/dt, de/dt, di/dt and dε/dt: K1 brakes the spin by 94 ″/cy² with ZERO recession (its braking is the counterpart of its obliquity change alone), O1 at half what the scalar law says, M2 and N2 the two laws agree on to first order. The closure's common 2–3 % offset on every large row was three refinements Daher's own equations carry: the orbital angular momentum with the REDUCED MASS (1.2 %), the Sun-perturbed relation between the semi-major axis and the mean motion (their S_A = 1 + 2n′²/n², 1.1 %), the moment of inertia's dependence on the spin rate (their S_W = 1 + q(2k_2f/3 + s_f), q the rotational flattening parameter, 0.5 %; eqs. 16–17 after Dahlen 1976 and Williams et al. 2001). With the three, every lunar and lunisolar row closes to < 0.8 % (K1 +0.1 %, M2 −0.4 %, O1 −0.1 %, N2 −0.8 %); the solar rows do not close, as they must not.

**The rule.** The day of date is the vertical angular-momentum law (ONE home `earth/day-length-law.cjs`, plan 71 B): L_z = C(α, ω) ω cos ε̄(t) + L_orb(a) cos θ_L cos i_L, conserved up to the solar tide's vertical transfer T_z = Σ_solar [S_W C ω̇ cos ε̄ − C ω sin ε̄ ε̇] on the cited constituents' dω/dt and dε/dt rows; L_orb(a) = L_orb,0 √(a/a₀) [(1 + βa₀³)/(1 + βa³)]^{1/6} (the closed integral of dL/da = L/(2aS_A), L_orb,0 on μ and the chain's own J2000 sidereal month); C(α, ω) = α M_E R_E² [1 + s q(ω)]/[1 + s q(ω₀)] (the inputs k_2f, s_f in `gia-load-physics.json` beside the day-length budget's other cited inputs — not in `astro-reference.json`, whose whole content the planets' N-body campaign declares: the first dry run priced that misplacement at 2.6 h of identical cells); the spin rate the ONE real root of the depressed cubic κω³ + ω = N/(A cos ε̄), written in the hyperbolic form (Cardano's two cube roots cancel to 10⁻⁹ of themselves here) — no iteration inside the rate (§1.42); ω the sidereal rotation rate, LOD = 2π/(ω − n′). The day's exact time derivative by PARTIALS is the dLOD/dt decomposition: the lunar row the recession's, the obliquity's and the orbit tilt's parts (the Earth–Moon system's own braking), the solar row the transfer's, the GIA row α's — the parts sum to the total exactly; the GIA row responds to a moment change by (ω/(ω − n′))·(1 + κω²)/(1 + 3κω²) = 0.9978 of the bare identity, and the GIA gate's identity row carries that factor. The orbit tilt ⟨cos⟩ = cos θ_L cos i_L is the ecliptic-pole component of a normal precessing about the Laplace pole (`earth/laplace-plane`). **The loop and its cut.** The regime's hydrostatic J₂ needs the day, the day needs the regime's tilt, and the month chain's solar Δa term reads the day while the regime reads the month chain's solar forms: the loop is cut by ITERATION, each iterate a table — the SEED regime on the former scalar day (kept in the law module as `scalarSeedLodSecondsAtAge`, the month chain's Δa term on it too), a first law on its tilt, the SHIPPED regime on that law's day and moment, the shipped law on the shipped regime's tilt; the tilt enters the day at 6·10⁻⁴ at the genesis edge and the day enters the tilt at 2 % per 2 %, so a third regime rebuilt on the shipped day agrees with the shipped one to 4·10⁻⁷° and the day re-evaluated on it to 8·10⁻⁶ s (the seed → shipped step 7.6·10⁻³° at the edge). The epoch layer (layer0) and the origin chapter's hand-off (`moon/early-recession`) read the law through injection — no second formula anywhere (`layer0` throws without it); the lock distance is the law's (L_orb ⟨cos⟩ = L_z on today's geometry: 547,798 km where the scalar seed's read 555,623).

**Measured on the build (2026-12-20).** At J2000 the lunar row reads 2.082 ms/cy (the scalar law's 2.123; the tide models' lunar constituents 2.061), the solar transfer 0.337 (the bare dω/dt rows' 0.349 — the difference the solar tilt rows), lunar + solar 2.419 against the table's 2.410 and the literature's 2.40 ± 0.01: plan 69's recorded +0.07 excess dissolved into a PASS rule (R71-6, 0.03). The GIA row −0.658 (−0.659 bare). The deep day LENGTHENS — the spin-dependent moment outweighs the projection: +0.008 h at 65 Ma, +0.039 at 380, +0.061 at 650, +0.104 h at 2.46 Ga, +0.18 h at the genesis edge (8.28 h where 8.10 had read) — inside every paleo band (the smallest 0.2 h). The J2000 day on α₀ is the SI day to the double's grain. Three pins re-based with their reasons, none widened: the regime's lunar term at 2.46 Ga moves 5.2·10⁻³ where 2.8·10⁻³ had read (the spin momentum carries the spin-dependent moment; 0.5 % → 1 %); the origin chapter's first-station day 5.10 → 5.32 h (C(ω) 5 % larger at a 5-h spin; the band moved); the pre-registered R71-3 had named N2 among the rows the scalar law reproduces, on the instrument's Kepler/M_M closure WITH de/dt — the chain's scalar law held the eccentricity constant and misses N2 by half (a third of N2's braking is its eccentricity channel): the rule reads the chain's law and names N2 a miss. **Gate `test:lunar-braking`** (fail-proven: `ESSRT_LUNAR_BRAKING_PLANT=1` drops the reduced mass from the closure and R71-1 fails on K1 at +1.08 %): R71-1 each lunar and lunisolar row within 1 % (|dω/dt| ≥ 10 ″/cy²) or 0.1 ″/cy²; R71-2 the solar rows do not close; R71-3 the scalar law's class; R71-4 the deep day inside the smallest band at every day-length anchor age; R71-6 lunar + solar within 0.03 ms/cy of the table total; R71-7 the J2000 anchor, the partials' sum, the iteration's fixed point, the lock between a₀ and 2a₀; and the lunar row inside the lunar constituents' sum, the solar row the cited transfer recomputed.

### 1.69 A ratio multiplied onto a day counts THAT day — a quantity composed from two measures of one day rides ONE day

**The case (plans 75 §10 I and 76 A/B/D/E, 2026-12-25/26).** The mean sidereal day is the solar day of date times Y/(Y + 1), Y the tropical year in solar days — the exact identity T·d/(T + d) only when Y is counted in the SAME day d it multiplies. Four homes carried the composition and three counted a different day: the package's `siderealDaySeconds` multiplied LOD_real by a Y in Layer-2 MEAN days (2 ms shorter at J2000) — 4.6 µs off the Predictions panel at 2000, 16 µs at −25000; the registry tool `tools/docs/model-values.mjs` composed its two J2000 day keys itself on the KINEMATIC day count (found when the first `values:package:write` after the package fix moved no value); the Solar Day panel's two chart lines counted Y in SI days of 86,400 s — +4.6 µs at J2000, −2.3 ms at −25 kyr, −0.33 s at −5 Myr, −19.8 s at −400 Myr; only the Predictions panel's rows were self-consistent. Each disagreement sat below the panels' displayed precision in the era and grew with the day's departure from 86,400 s.

**The rule.** A composition of two measures of one quantity names the base both ride, and the ratio is formed on that base: `model/one-source-movement.js` `tropicalYearLodRealDays` = T_trop/LOD_real (plan 76 B2), the stellar day's Y the same function. Every surface that shows the composed quantity READS the one function — the Predictions rows, the panel's lines, the registry's `siderealDayJ2000Physical` / `stellarDayJ2000Physical` (the registry copy was a docs-tool twin, §1.58's reader class) — and the twins probe's `dayRows` pair measures the panel against the publish at eight instants. The published J2000 values moved at the µs (86,164.092228 → 86,164.092224 s; 86,164.100604 → 86,164.100599 s), the model label with them (v33.0).

**The same class in the Moon's solar shift (2026-12-30, found while the API gained the Moon's month chain of
date).** The shift of the Moon's orbit by the Sun, Δa = a·μ·m (doc 24), takes m = n_S/n_M, the Sun's mean motion
over the Moon's — a ratio of two periods. Two homes computed it as (the J2000 sidereal month in SI DAYS) /
(the sidereal year of date in seconds / the day of date): a J2000 day COUNT multiplied onto the day of date, and
the J2000 month frozen inside the small parameter (§1.45's class — plan 33 had moved the m-family's amplitudes to
the m of date and left the shift behind). Exact at J2000, where the day is 86,400 s and the month is its own
anchor; at the Devonian m read 0.0678 where the chain's own m of date (`moon/solar-perturbation-scales`) is
0.0702 — Δa 3.5 % low (303.6 against 314.5 km), the sidereal month 97 s short; at 2.46 Ga 8.8 %, 18 km, 152 s.
The two homes also parted from EACH OTHER by the day each multiplied: the month chain the day-length law's SEED
(plan 71 B's loop cut), the published slice `model/moon-epoch.js` the law's day — 142 s apart at 380 Ma, 5 s of
month — so the simulator's Moon rows and the eclipse tier (the chain) disagreed with the API's `siderealMonthDays`
and the website calculator (the slice). The rule applied: Δa = a·μ·T_M(a + Δa)/Y with both periods in SI
seconds, a six-step fixed point in `month-chain.cjs` (no day enters, so the seed/law split is gone by
construction), the slice a READ of the chain's month over the mean day of date, the gate
`solar-perturbation-scales.test.mjs` pinning Δa ≡ a·μ·T_M/Y to the subtraction's grain (1e-11; Δa/a is 4e-4 at the
edge) at five ages, the J2000 shift ≡ the mass chain's, and the former day-mixed form planted and rejected.

**Measured after the build (2026-12-30, the cascade).** The deep rows moved as predicted (the sidereal month
+98 s at 400 Ma, +152 s at 2.46 Ga; the Kepler-effective distance +10.9 and +18.0 km). The historical era moved
too, and not through the value: the month of date's SLOPE changed by 0.05 % of the recession slope (7.5e-14/yr
relative — the day's rate, 2e-8 per century, had been riding inside Δa's rate), and the lunar arguments integrate
the month of date, so the eclipse instants shift ∝ t²: ≈ 5″ of mean longitude, 6–10 s at −700..−400, 0.3 min at
−2000 — the effective Δṅ against the canon 0.21 → 0.22 ″/cy², the canon geometry's rms 0.8805 → 0.8797 min, the
dense-target χ² 34.1 → 33.6, the tight recall 91.87 → 92.13 % (the recall itself unchanged). Every pre-registered
eclipse-audit rule REPRODUCED; the shipped ΔT is identical at every historical year, so the GIA posterior, the
embed and the ΔT fit came back value-identical (stamps only). Two campaign records refused on the shift and were
re-baselined on this cause (`lunar-alignment`, `lunar-canon-recall`); the deep obliquity records moved at 4e-9
(the hybrid verdict) and 5e-4° (the secular walk's deep band — the lunar torque's month of date).

### 1.70 A gate's finding is a failure or it is nothing — a warning inside a green chain is unread, and a gate that judges history fails on a history it cannot read

**The case (plan 77 A, 2026-12-27).** `check:package-bumps` (plan 74 H) judges commit history: the last commit that set a published package's version line must cover the last commit that touched its shipped source. Plan 76 E's commit edited a COMMENT in `packages/physics/src/model/planet-elements-of-date.js` after @essrt/physics 34.0.0's version line — source for npm, since the tarball carries the file. The gate had said so while the edit was uncommitted, as a WARNING ("uncommitted shipped-source edits with the version line unchanged") inside a chain that printed 40/40 green — and a warning in a green chain is unread; the next chain, one commit later, failed on the stale version. CI passed BOTH pushes: the runner's `actions/checkout` is depth 1, and in a shallow clone every file is an addition of the one grafted commit, so `git log -S` for the version line and `git log` for the source return the same commit and every package reads covered. Proven with `git clone --depth 1` of the deployed commit: the committed gate ✓ in the clone where the full history reads ✗.

**The rule.** A gate's finding is a failure (exit 1) or it is not a finding: the dirty-source-without-bump state fails (committing it is the stale version one commit later; a bump pending in the working tree stays a warning, judged at its commit). A gate that reads history REFUSES a history it cannot read (`git rev-parse --is-shallow-repository` → exit 1) rather than passing on it — §1.37's "a gate's check must exercise what it names" — and the CI job that runs the chain checks out the full history (`fetch-depth: 0`). The version moved 34.0.0 → 34.0.1 (a PATCH for a comment-only source move; the model label unmoved). The plant `ESSRT_BUMP_PLANT=1` stays the fail-proof of the stale-version branch; it is bypassed while that package's bump is pending, by the rule above.

### 1.71 A record's diagnostic digits are not an input, and a loop's grain is set on its consumer's sensitivity — the forward-forcing loop measured: a smooth contraction, no switch, two banks re-run on a sixth decimal

**The case (plan 78's cascade; measured 2026-12-28 read-only, the unseated walk 0 … +1 Myr with the forecast embed swapped in by a loader hook, 1.7 s a run).** The cascade carries one loop: the model's own forward forcing (`data/model-orbital-histories-forward.json` → the embed `climate/forecast-artifact.cjs`) drives the threshold ice ahead of J2000 (plan 70), the ice the day through the GIA channel, the day the spin bank's forward rows, the bank the exported histories, the histories the forcing. Plan 78's ring change took three rounds on it (plan 70's four), each round the spin bank and, when its content moved, the 3.5-h lunar bank. The written diagnosis — plan 70's 1-kyr regime switches making the gain discontinuous — was wrong: the physics change moved smx65 by at most 3.5e-3 W/m² and moved NO switch node (hindcast 59, forward 25, identical; the fit's `shipped` block identical). The gain is a smooth CONTRACTION of ~1e-3 per round: swapping the pre-change forecast into the final physics moves the forward rows by ε ≤ 1.1e-7°, ϖ 2.8e-6°, e·sin ϖ 1.8e-9, the insolations 3.6e-6 W/m² (zero at J2000, growing to +1 Myr), which flipped 10 / 42 / 11 / 42 of 1,011 rows at the former six-decimal grains (ε 1e-6, ϖ 1e-5, e·sin ϖ 1e-8, insolations 1e-5) and re-stamped the embed; the next round's thousandth read as zero. The loop is physical and stays: the drawn CO₂ scenario alone (natural against 1000 GtC, the inception 50 against 125 kyr ahead) moves the forward ε by 5e-3° and smx65 by 0.27 W/m², the size of the forcing's own precision against La2004 (0–100 kyr: e 2.4e-5, ε 5.4e-3°, ϖ 0.44°, e·sin ϖ 1.7e-4, the insolations 0.17 W/m² RMS; over 1 Myr 0.035°, 4.3°, 1.7e-3, 1.8 W/m²). The threshold model's switches are robust by four orders: a uniform forcing offset is invisible (the normalisation absorbs it), per-node noise moves no switch below 1e-3 W/m² rms and forward nodes from 1e-2 (the smallest forward margin 0.017 W/m² at +810 kyr; the hindcast's forcing switches ≥ 0.4). Two declarations carried the real cost: the spin bank, the lunar bank, the lunar alignment and the eclipse audit declared `data/ice-threshold-fit.json` by CONTENT — whose `scores` (R² at six decimals, moving under 1e-4 W/m² of forcing noise), `rules.rule3`, `diagnostic.scanTop` and `forward` tables differ between the vintages while the `shipped` block they run on, embedded in `constants/coefficients.js` and declared there too, is identical — and the forecast embed copied e, ε and e·sin ϖ beside smx65, three columns nothing reads since plan 70 (the linear response's design row), 3,000 leaves at 1e-6 … 1e-9 declared by tokens.

**The rule.** A tier declares the VALUES it runs on — the embed that carries them — never the record beside them (plan 62 B's rule reaches the fit records: a diagnostic digit is not an input). An embed carries only what is READ. A recorded grain is set on the axis it is read on (§1.57): ten times below the referee's precision over the window the consumer uses, and below the consumer's own sensitivity where that is finer (the forcing at 1e-2 W/m², the switch margin 0.017); a loop's per-round movement is MEASURED on a swapped vintage, never taken from the linear jitter of a retired form, and the exporter prints the expected number of rows the next round flips (rows × δ/(2·grain)) instead of a nearest-boundary distance, which among 6,400 rows is always within a row-count-th of the grain. The build: the exporter's grains e 6, ε 4, ϖ 2, e·sin ϖ 5, the insolations 2 (`RECORDED_DIGITS`, `LOOP_DELTA` the measured round-2 movement), the embed copying t and smx65 only, the four generators declaring the fit through `coefficients.js` alone, the fitter's `PRECISION.score` 6 → 4. A physics change still costs round 2 (its one propagation); round 3's chance fell from certain to the embed's expected smx65 flips, ≈ 0.18 for a change of plan 78's size.

**Measured after the build (2026-12-29).** The cascade settled in ONE round: the exporter's second pass was bit-identical to its first and the dry run read 0 stale. The recorded grain moved the shipped threshold block at its fourth decimal (forcingMean 493.546 → 493.5459 W/m², the J2000 state v 0.160648 → 0.160663) and the day ahead of J2000 by ≤ 1.1 µs (1.3e-11 relative at +1 Myr); the past is untouched to the bit — the GIA channel's `solved` and `budget` blocks and every `…AtAge(tMa ≥ 0)` read identical, while half a year ahead the moment-of-inertia factor already differs at 3.6e-12, where the forecast's first grain joins. The era moved at 1–3 ULP on two rows (the Moon at −308 and −135) through ONE read that straddles J2000: the lunar obliquity carrier's normalisation C = 2T²/ε̇ takes ε̇ as the 1950–2050 central difference (`moon/arguments.cjs`), so a forward-side ULP enters every carrier value at 1e-12 — the lunar bank's backward obliquity prefixes all moved at ≤ 1.4e-12 while its chain prefixes behind J2000 did not. The fixtures, the browser goldens and the short CSV window (1e-9° of solar longitude after 2000) are re-recorded on this cause; the lunar alignment's canon geometry (0.25 ms) and one canon-recall era median (0.01 min) re-baselined on it.

## 2. The browser tier's gates and their origins

`npm run test:browser` runs the `src/script.js` golden masters in headless
Chromium — the only tier that guards Phase 8, which dissolves that file —
plus the epoch-consistency gate (pure f(Y) evaluators ≡ the epoch-anchor
chain at ±1/±5 Myr; the golden master cannot catch that class — and, since
the Predictions panel grew its "Model (LOD days)" rows, the panel's solar-day
count of date ≡ the engine's `meanYearInDaysAtAge` at the same epochs: the
unit pin, SI days ≠ LOD days, born from the owner reading 365.23 "days" at
195 Ma where the day of date gives 382; and since §1.33 the navigable-domain
rows: the Node twin's JD ↔ position round trip at the domain's edges, the
browser's position at −700 Myr ≡ the twin's, and the scene Moon's distance at
−400/−700 Myr ≡ the series' — born from the owner's lunar-eclipse view at
−2 Gyr, where the scene sat 817 kyr off its instant and the Moon 14 % too
close, with no row reading either; and since §1.34 the Earth-spin rows: the
scene's spin after a jump, read through the frame probe, ≡ the tier's GMST at
the same UT JD at the 2024 eclipse and at −700 Myr — born from the owner's
solar-eclipse view at −2 Gyr, the umbra ring 95° of longitude from the Moon's
shadow; and since §1.36 the one-deep-clock rows at −1 Myr, −400 Myr, −2 Gyr
and the navigable edge: the scene's year of date ≡ the model's year of the UT
count, the TT instant of the position ≡ the UT JD plus the model's bridge, the
Moon's ring ≡ the cited distance at the labelled age (each read after a
rendered frame — the ring is the render loop's), and the browser's navigable
range ≡ the twin's — born from the Earth–Moon genesis search landing on the
3.08-Ga system; and since §1.40 the one-clock label rows: the displayed Date
and Time, and the displayed Year of date, typed back through the pane's
inputs land on the same UT instant at both former seams ± 20 d and at the
four deep positions, one-day walks across each former seam advance the
parsed instant one solar day per step and the Year of date's day with it,
the orbit year's day 1 is the midnight of the year's first day, the Year of
date equals the calendar year in the era, the Step buttons cross each former
seam by whole years and return, and the Engine-age row at the past edge
reads the registry's TT age — born from the owner's globe turning 106° on a
one-year typed step at −1000, and from the first build's Step buttons
sticking there and turning the globe 79° per 100-yr step beyond; and since
§1.46 the eclipse-formula rows: the Moon panel's next lunar and solar eclipse,
its shortest node recurrence and its seasons per year at the four deep
positions ≡ the Node model's formula at the same UT instant — one formula,
two runtimes: the instant bit-identical inside the certified window and within
4 ulp of the UT Julian Day beyond (the two V8s' transcendental Math differs at
the last bit, the runtime fingerprint `tools/explore/runtime-math-fingerprint.mjs`:
sinh 386 of 4,000; the day-length law's hyperbolic spin solve moved the −2 Gyr
solar syzygy 2 ulp between the runtimes where the scalar form had agreed by
luck, plan 71 B); and since §1.49 the Moon's axial-tilt rows: the
drawn lunar axis (the mesh's signed rotation) ≡ the Node twin's Cassini
state at the scene's 100-yr grain at the 2024 eclipse, −400 Myr and
−700 Myr to 1e-9°, state 2 with the measured composition in the era — born
from the Moon's axis composing the J2000 state at every age; and the origin
chapter's hand-off (the early recession scenario's hand-over distance, time
and band, the day and the month at 3 R⊕) ≡ the Node twin to 1e-9 — one home,
two runtimes), plus
`test:perf` — the deep-time performance gate (RATIO thresholds, deep vs
in-table cost, runner-speed independent; born from four ungated ratio
regressions, one owner-bisected at 28×; since §1.35 the deep-edge spin read —
the first one-source ε at −4.4 Gyr on a fresh page, absolute ≤ 5 s, born from
the scene's tier span overshooting the bank's deepest checkpoint (63 s at
−2.9 Gyr where the seated read is 0.06 s); plus two travel-speed rows the
steady-state rows cannot see — the orbit-ring resample against the per-JD
route and the Play-start delay on a fresh page — Play → the first frame that
advances the scene (it first watched the day-granular date string, which at
one week per second and a 100-ms headless frame could only change after the
second active frame: 3–5× by construction against the 5× limit) — both bisected from the
owner's "waiting time before Play / stutter at 1000 yr/s"; plus the
paused-idle row — a paused, untouched page must leave the render loop's
idle check in place (Tweakpane's readonly rows re-emit `change` on every
poll tick and the pane-wide handler woke every frame: a full update + a
GPU frame at the display rate, forever; the pre-guard build reads 1.0
against the 0.05 limit); plus the monitor-polling row — the pane's ~319
readonly rows are LOOP-DRIVEN (tickers disposed after setupGUI, the
visible rows re-read on the 5-Hz DOM tick), so a paused page emits ~0 pane
change events where the polling build emitted ~4,800 in 3 s (limit 5), and
a visible monitor must still change while playing; fail-proven via
`ESSRT_PERF_TIGHTEN=0.01` and on the pre-fix builds; plus, since plan 24,
the one ABSOLUTE row — the first one-source ε at −400 Myr on a fresh page
with the spin-axis checkpoint bank landed must take ≤ 2 s, where the walk
from J2000 at the converged step takes ~200 s: a ratio row would let a
missing bank hide behind a slow near read, §1.29. The row was first written
on the FULL scene jump and read 220 s with the bank seated — which is how the
lunar cumulative tables' whole-span walk was found; since plan 25's seat the
full jump is gated again, ≤ 15 s, behind a row that asserts EVERY bank seat
took in the browser — the scene's seven tables and the package model's eight,
both directions — because a silently refused seat is a full-span walk that
would only show as a slow number).

The `test:snapshot` chain also carries:

- **`chart-export`** — the Tools panels' paper-SVG → PNG rasterizer behind
  every Export button (exact pixel size, independent decode, byte floor;
  fail-proven via `ESSRT_CHART_EXPORT_PLANT=1`) and the export STANDARD on
  all seventeen forms (title + legend row above, the plot, one credit strip
  below, no caption text — doc 57; fail-proven via `=2`), and since plan 66 C
  EVERY form rasterised once through the same path (Image → canvas parses the
  SVG as XML): the Sunrise, Sunset, Moonrise, and Moonset picture's font stack
  carried a double quote inside a double-quoted attribute — the DOM's lenient
  parser and the standard let it through, the user's Export said "the SVG
  failed to decode" — a gate that names "every form" must decode every form.
  The seventeenth form is the GIA row's 250-kyr export (§1.59), the referee
  of points: its first build marked each point with a VALUELESS attribute
  (`data-vfp-ref-point`), which HTML tolerates and XML refuses — the screen
  drew it, the Export failed to decode, the screenshot said so. The twelve
  Framework Images pass the same standard with their records loaded, and a
  numbers row per figure re-reads each printed value from the model surface,
  formats it as the figure does and requires that string on the page
  (fail-proven via `=3`: one unit in the last decimal of the Days and years
  figure's sidereal day turns its row red). Born with the panel: a figure
  prints what the model computes, so a model move that does not reach a
  figure is a stale reader, not a stale picture.
- **`surface-rows`** (plan 30 §3 (1), §1.38) — the SURFACE golden: every
  Planet Info row of every body (768) and 22 live fields of the Predictions
  panel at seven epochs (today, −3000, −400 Myr, −2.46 Ga, −4.4 Ga, the
  genesis edge, +990 Myr), pinned as the visitor reads them — the rendered
  `value | unit` string per epoch and each row's CLASS: whether it moves with
  the epoch (614 do), whether it is ever "—" (29: the planets' spin rows beyond
  ±10 Myr, the anomalistic and climatic-precession rows beyond ±2 Myr), whether
  its hover still says "(at J2000)" on a moving row (0). Born from plan 30's
  dump, which found the measured year family shown beyond its window, mixed day
  units in one table, pane rows a landing behind, a finder a year long and 42
  hovers calling a moving value "(at J2000)" — none visible to a gate that reads
  the model. A class that changes fails by name; `--write` re-records for a
  change the commit explains.
- **`tools-panels`** — every Tools button opens its panel with no page
  error, three clicks within a frame leave ONE panel, and it closes again
  (born from a ReferenceError on open and the double-build race;
  fail-proven via `ESSRT_TOOLS_PLANT=1`). Since plan 20 the gate also
  renders EVERY Framework Verification category once (born from the
  Anomalistic Year category's only reference curve calling a function
  deleted at plan 18 — a ReferenceError on open that the default-open
  category hid for weeks; the row fails on that build). Since plan 22 the
  category set includes the two exhibit categories "Perihelion / Eccentricity
  — osculating vs mean" on their own windows (1990–2030 … 1000–2500), whose
  reference curve is the fetch-loaded table `data/earth-osculating-wobble.json`
  (the generator `earth-osculating-wobble.js`: the model's own nine-body
  integration with the 1PN term and the lunar quadrupole, 1000–2500, 20-day
  grid; its `--write` REFUSES if the window mean of osculating − mean leaves
  3″ / 5e-7 — the series IS the mean element, measured +0.39″ / 1.8e-7 over
  the whole span, −0.44″ / 1.0e-7 over 1800–2200); the golden pins the table
  at 1200 / 1950 / 2000 / 2024 and its null outside the span (`oscWobble.*`),
  waited for after the main pass so the wait cannot move the timing of any
  other row. The hover snaps by 1, 5 or 10 years with the window's span
  (≤ 60, ≤ 200, beyond) — the standard windows keep their 10-yr step. The
  GIA channel row (§1.59) is read on its 250-kyr window: Farhat 2022's two
  stage points and its three 3-Myr bounds drawn, the stage table's ratios
  10–16 at the LGM and 4–8 at the Eemian, both of the same sign.
- **`reports-export`** — the three Reports exporters ("Days, Years &
  Precession", the RA test, "Solstices & Equinoxes") run headlessly against
  a stubbed SheetJS: each completes without a page error and yields its
  sheets, and the RA test's cells are all finite at a sub-year step (born
  from two crashes no gate could see: the year-analysis export read a name
  deleted at plan 09 after the whole cardinal scan had run, and the RA
  test's perihelion-rate stencil ran on FLOORED years, so neighbours in one
  calendar year divided by zero and every rate cell read Infinity;
  fail-proven via `ESSRT_REPORTS_PLANT=1`).
- **`lunar-eclipse-shade`** (§1.65) — the Moon's drawn darkening in the Earth's
  shadow at the Node finder's own 2026-08-28 instant: the Moon behind the Earth
  on the axis, the drawn umbra radius the cone's (the one-home formula, within
  2 %), the implied umbral magnitude the finder's within 0.03, the 2026-08-12
  new Moon unshaded, no page error (born from the owner's look: a 0.93
  partial eclipse drawn as total by the shadow map's parallel-ray cylinder;
  fail-proven via `ESSRT_LUNAR_SHADE_PLANT=1`, the cylinder put back).
- **`rise-set-panel`** (plan 66 C) — the Tools › Analysis "Rise & set at a
  place" panel shows what the observer tier answers: with the clock jumped to
  2026-06-21 12:00 UT, every field the panel formats (UT, local mean time,
  civil) is read back through the hook beside the JD it came from and compared
  with the Node package's `riseSetAtDay` on the same seated inputs at the same
  local mean day and place — Greenwich (λ = 0: local mean time ≡ UT), Babylon
  with a typed offset of 3 h (local mean time = UT + 2:57:44, civil = UT + 3 h),
  Tromsø (the Sun always-up, the table says so), the −382 Dec 23 day at Babylon
  (the Moon sets before the Sun rises, doc 102's record), a day at −9000 (the
  era refusal, not a table), the map picker (the Pacific-centred
  `public/Earth.jpg` drawn recentred on Greenwich: a click at the fractions
  (0.75, 0.25) is 45° N, 90° E, the marker at 75 % / 25 %, the centre 0°, 0°;
  a click on Amsterdam's pixel is named after the gazetteer's nearest city —
  the Node haversine on the same rows agrees — and takes its zone; a click in
  the South Pacific is a place of its own with the whole hour nearest λ/15
  proposed), the city search ("amsterd" finds Amsterdam, NL first, zone
  Europe/Amsterdam; the civil clock then reads the zone's offset of date — +2 h
  on the June day, +1 h in December, the place's own mean time on the −382 day
  — and the clock selector switches the one shown column between the local
  clock, local mean time and UT, every string consistent with its JD), the
  night chart around both 2026 solstices at Greenwich (33 rows,
  every sunset and next-morning sunrise ≡ the Node tier's, the night their
  difference, the longest and the shortest night marked on the row the Node
  values make so, no mark at the window's edges), the DOM's text carrying the
  state's strings, no page error. Measured: the browser's seated tier model and
  the Node seated model agree to 0.00 s on every instant (the same bisection on
  the same banked tables); the row's tolerance is 2 s. Born from the owner's
  look at the first build (a dropdown of twelve sites nobody lives at, its
  options white on white; a three-row label centred so "Sun" sat beside
  "transit"; the wish for the night-length picture): the dropdown became the
  map, the label moved to the top of its rows, the chart was added; and at the
  second (a picked point gave no feedback on WHERE it is; the map was centred
  on 180°; two time columns with no word on which is right; a modal overlay
  that locked the date): the gazetteer (GeoNames cities15000, CC BY 4.0 —
  `tools/pipeline/import-cities.js`) names the place and gives its zone, the
  map is drawn recentred on Greenwich, the table shows ONE clock column by a
  selector, and the panel is docked at the left with no overlay; and at the
  third (the chart's day labels at a negative year wrapped — the month-day was
  sliced off the year string, whose sign is a character; and the −382 Dec 23
  day's Moon showed a bare dash for its transit): the labels are built from
  the calendar fields, and a transit-less day — the full Moon's meridian
  passage straddles local midnight, Dec 22 23:42 and Dec 24 00:44 there —
  names the previous and the next passage from the neighbouring days' solves,
  the gate holding both to the Node tier. Fail-proven
  via `ESSRT_RISE_SET_PANEL_PLANT=1` (the Node tier read one minute later).
- **`dev-build-smoke`** (plan 59's audit, finding D; §1.48) — the bundle
  built the way the dev server bundles it (`--no-scope-hoist --no-optimize`,
  the HMR runtime the one difference) served through the harness: the page
  comes up without a page or console error, the orbit worker is present and
  has answered, the sky settled (born from the §1.48 incident: the dev build
  split the worker's physics into a shared bundle the worker never loaded,
  the worker died at its first line and every production gate stayed green;
  the fix had no test for a month). The build's reference copies have ONE
  home, `tools/copy-refdata.mjs`, for the three dist folders. Fail-proven
  via `ESSRT_DEV_SMOKE_PLANT=1`, which deletes the built worker bundle.
- **`controls-sweep`** (plan 60; plan 59's audit, finding A) — every live
  pane control, driven through its own row input as the owner drives it:
  perturbed (a checkbox toggled, a number ×1.1, a select advanced) and
  restored, with four invariants after each step — no page error, the Sun's
  rotationAxis scale 1, the placed Earth–Moon distance ≡ the model's at the
  frame (1e-9), the pane still holding its controls — then every button
  clicked once, the scene back at J2000. Born from the Size Boost defect's
  CLASS (§1.63): a control that scales a frame or freezes a radius breaks
  the picture while every displayed value stays right, and only the one
  control the owner moved was gated; 38 live controls and 15 buttons
  counted on introduction (16 `addButton` calls in the source, one not
  rendered on the default page), the counts rows themselves (fewer fails by
  name).
  Text inputs that are not numbers (the clock labels) are listed as
  skipped — their gate is epoch-consistency's one-clock rows. Fail-proven
  via `ESSRT_SWEEP_PLANT=1` (the Sun's read scale ×250 on the first
  perturbation).
- **`perihelion-at-sun`** — the Show/Hide grid: the chain planets'
  "Perihelion at Sun" marker sits at a(1−e) in the orbit plane at the
  chain's ϖ, the Moon's "Apsidal/Nodal Precession" markers (the perigee at
  F − M′, the nodes at L′ − F) and the "Sun barycenter" marker (≡ the Sun
  panel's Sun-SSB sum) are placed as stated, and every group's chip list is
  exact — no device-wheel chips (born from the "Real Perihelion" wheel ~90°
  off the chain and three chips that showed nothing; fail-proven via
  `ESSRT_PERI_SUN_PLANT=1`). The gate also reads the Earth locator: with the
  Sun in focus the yellow ring sits at the Earth's position, faces the camera
  and keeps its outer radius at 3 % of the view height; with the Earth in
  focus it is hidden (the ring began as the scaffold's halo around the
  focused Sun, sized in AU — a large ring beside the Sun when zoomed in, the
  owner's 2026-12-12 screenshot). Since plan 20 the gate also carries the
  deep-epoch and jumped-state rows, each measured before its fix: at
  −100 Ma the Moon stack's geometry follows a(t) — the apsidal arm a(t)·e
  and the drawn ring's radius a(t) (createPlanet froze both at build and
  moveModel read the frozen value, so the epoch updater's write reached
  nothing: at −400 Ma the arm read 0.014107 against 0.013520 and the ring
  0.25695 against 0.24627 while the placed Moon sat at 0.24854); the trace
  path's perihelion-marker radius is the rendered marker's a·e of date (it
  read the container's build offset — Jupiter 24.02 against 30.02 units at
  −400 Ma, 24.02 against 25.37 even at J2000, Mercury 6.60 against 7.96);
  the Moon's distance row reads the placed mesh on the first frame after a
  jump (the pre-override position was 440 km off); and a synchronous jump
  with the Tracing button on leaves the scene posed at the jump — the old
  `forceSceneUpdate` traced AFTER `moveModel`, so every synchronous reader
  saw the trace's last sample (the Sun's RA 8.6° off, the ring's perigee
  190° off after a year-1000 → J2000 jump). The same plant breaks the two
  geometry rows; the jump row's limit becomes unreachable under it. The
  perihelion-date rows ride the certified Sun (the Meeus Ch. 25 polynomial
  they solved before was a 1000–2500 AD form fed a UT day, arbitrary at deep
  time): at J2000, year 1000 and the deep epoch the Sun's longitude at the
  solved instant is ϖ + 180° to a microdegree — or to eight ulps of the
  Julian day in solar motion where that is coarser (−100 Ma: |JD| ~3.7e10 d,
  ulp ~8e-6 d ≈ 1e-5° of longitude, the solve's floating-point floor) — and
  the plant shifts the target.
- **The star and constellation containers** (J2000 RA/Dec catalogs, aligned
  ONCE at module init) sit on the J2000 equatorial frame through R (born
  from the owner's "the Sun is at 160° against the constellations where it
  was at 90°" after plan 11 step 4: the axis's rest pose became 0 and the
  engine places it only at the first update, after the alignment — 23.44°
  of tilt and 68.23° of equinox offset missing from the sky, invisible to
  goldens that record observables; fail-proven on that build).
- **The Milky Way dome** sits in the Galactic frame through the catalogue
  frame: its texture's centre column on the Galactic centre and its top on
  the north Galactic pole (chords < 1e-9 through the stars container's
  world quaternion and the ONE home `sky/galactic-frame`), the texture
  mirrored for the inside view (repeat.x −1), the mesh unscaled — born from
  §1.47's measurement of the former asset (half a band on a pole-in-band
  projection, its bulge 2.7° and its plane 14–30° from the sky, no
  provenance); fail-proven under `ESSRT_PERI_SUN_PLANT=1` (the dome turned
  0.01 rad about its pole).
- **`sky-of-date`** — the catalogue sky of plan 28 §B/C (§1.48): five
  high-motion stars at ±10 kyr and ±100 kyr against ERFA's space motion on
  the same catalogue values — within the plan's 1″ / 10″ of the GEOMETRIC
  place for every star (measured 0.03″ / 2.9″) and the recorded light-time
  term from astropy's apparent place (43″ for Groombridge 1830 at 100 kyr);
  the node prefetch (a landing one node on hits its cached node, a jump
  across the regime misses, the prefetched node ≡ the main thread's own
  integration at 1.8e-8); a deep landing after one in the other direction
  lands (−70 → +7 → −47 Myr: the deep sampler per direction); the births
  (nobody replaced at J2000, 1,780 stars at +30 Myr counted from the
  catalogue, Rigel's twin in generation 6 at another place, Sirius in
  generation 0, pure in the year); the label layer after one frame holding
  BOTH scenes' labels — a star name and the main scene's, the wobble centre
  and the perihelion of Earth among them (two render calls per frame had the
  first consume the one-shot flag: every planet label gone from the realism
  pass on — born from "the labels when we zoom into earth are no longer
  available"); the names kept while the stars are drawn (at least 300 of
  the 367 at +2 Myr with Orion's lines gone — born from "the star names
  should be there"); the supernova illustration (3,819 candidates, the
  first event after J2000 HIP 89341's own end at +1.16 Myr and the last
  before it its earlier generation; a jump landing on the peak to a day,
  the flash alive at its peak magnitude, the camera's gaze ≥ 0.99; two
  jumps back a seeded earlier generation; null beyond the regime — born
  from "did we then end them with a supernova?"); a star's direction the same in any order of asking
  and a landing re-read bit-for-bit; the Big Dipper nearly gone and Orion
  still readable at −48 kyr, every shape gone at −198 kyr; the regime linear
  at −998 kyr, fading at −1.15 Myr, off at −10 Myr with the dome untouched;
  the loaded counts ≡ the catalogue's `_meta` — born from the owner's "at
  the genesis we see the same Leo as today"; and since §E: the regime
  handover at −1.15 Myr and statistical at −10 Myr, the statistical tier on
  with the names off, the seed cell −1 at −10 and −30 Myr (the same places
  bit-for-bit), −2 at −130 Myr (other places), −45 at the genesis, the dome's
  turn at −130 Myr ≡ the package's `galacticTurnRadAtYear` to 1e-12 (20.4
  turns at the genesis), the backdrop group on the camera (offset 0), the
  dome without depth writes drawn first — born from the owner's three
  observations on the first build; and since the 3-D field: Sirius 2.637 pc
  from the Sun in scene units with M +1.45, the catalogue in the sky pass's
  scene centred on the Sun (offset 0) under a camera of near 10 / far 10¹³,
  the Sun point's M_V 4.81, the 2,000-pc zoom cap, α Cen B the nearest star
  at 1.255 pc (the photometric clump's absence) — born from the owner's
  second look; and the per-star handover: at −1.1 Myr (fade 0.50) the
  catalogue share 0.48–0.52 and a star's two alphas summing to 1 — born
  from "at 1.1 Myr the sky is more or less empty"; and since §D: the regimes
  'orbits' to ±50 Myr, 'handover' at −55 Myr, 'statistical' at −70 Myr, the
  orbit worker answering (settled, Sirius 2.64 pc today and 329 pc at
  +20 Myr), the arriving stars loaded with the manifest's count (213,979 with
  the faint superset; 8,925 within V 8 today, 23,888 at +20 Myr) — born from "can't we make the
  stars move 20 million years?"; the artistic layout a sky curve (Orion's and
  the Big Dipper's curves within 6° of their strokes' great-circle polylines,
  ending on their stars — born from "no longer the proper constellation");
  the sprites' base size ≡ the setting × the pixel ratio / 2; the zodiac
  band of date (thirteen crossings at J2000 ≡ the referee record, Ophiuchus
  247.645° → Sagittarius 266.244°, the band's three children drawn; fifteen
  at −10 kyr with Cetus; nothing at −60 Myr) and the band's bob (z 20.8 pc
  → 0.79° south today, 91 pc → 3.5° at −60 Myr, the dome texture's offset);
  fail-proven under `ESSRT_SKY_PLANT=1` (the scene's reading shifted 2″);
  and since plan 50 (§1.60) the Galaxy from outside: hidden inside 1 kpc of
  the Sun (fade 0, the dome at its 0.05), half-way at 2.5 kpc, alone from
  4 kpc (the dome dark, the map at 0.9), the camera clamped at the 60-kpc
  cap; the disk's centre direction ≡ the dome's bulge and its normal ≡ the
  dome's pole (chords < 1e-9), the centre R₀ = 8,210 pc from the Sun, the
  Galaxy scene's origin on the Sun (0 pc — born from the 101-pc copy), the
  catalogue still centred on the Sun at the cap; at −100 Myr and −1 Gyr the
  twins still coincide and the pivot's turn ≡ the dome's (2.903672 and
  2.382446 rad, galacticTurnRadAtYear at the engine year); back inside
  1 kpc the Galaxy hidden and the sky camera's two layers restored (mask 3);
  the catalogue's light factor 1 at 500 pc, the inverse square beyond 1 kpc
  (0.16 at 2.5 kpc, 1/16 at 4 kpc) down to the floor at the cap (born from
  "unrealistically lightened") — the plant shifts the centre 1.4 mrad; the
  dome on its OWN log-distance fade (born from "the fade is too fast"): at
  its brightness at 200 pc, 17 % at 4 kpc by the formula, gone at 10 kpc,
  monotone between, while the map keeps 1 → 4 kpc; and since plan 51
  (§1.61) the nearest galaxies: each plane's direction from the Sun and its
  up ≡ the same (l, b) and Galactic north through the dome's own frame
  (chords < 1e-9), facing the Sun, at the manifest's distance with the
  cutout's side; the opacity ≡ the dome's fade (0 / 0.6547 / 1 at 200 pc /
  2.5 kpc / 10 kpc) and the colour the dome's 0.05 lerped to the map-in
  brightness times the manifest's gain; the twins at −100 Myr and −1 Gyr —
  the plant shifts the LMC's plane 2 mrad; since plan 52 Part A each
  cutout's recorded offset from the ideal mapping (1–5°: the box centred on
  the object's measured place — plan 51's formula-centred box missed
  Andromeda) and the scene's gain ≡ the manifest's; and since plan 52
  Part B (§1.62) the companions: every catalogue object but the two Clouds a
  marker, four named ones along their (l, b) through the dome's frame
  (chords < 1e-9) at their cited distances, the opacity ≡ the map's fade
  (0 / 0.5 × full / full at 500 pc / 2.5 kpc / 10 kpc), the twins at
  −100 Myr and −1 Gyr — the plant shifts Sagittarius 2 mrad.
- **The focused chain planet's orbit-plane grid** passes through the
  rendered Sun with its normal along the chain's orbit normal of date (born
  from the owner's "the tilt of Mercury's path floats above the Sun": the
  grid hung on the scaffold's inert PerihelionFromEarth →
  RealPerihelionAtSun wheels, whose annual wheel lost the engine-placed
  Sun's wheel zero a quarter turn in the plan 07/09 arc — 1.36 AU from the
  Sun and 19.8° off the normal on the pre-fix build; it is a scene child
  placed from the engine every frame now, and the RealPerihelionAtSun /
  FixedPerihelionAtSun layers are DELETED in both twins — the planet
  containers hang on the barycenter beside their Perihelion-at-Earth marker
  layer).
- **The Planet Info eye** ("Hide helper objects") governs the focused
  planet's helper visuals too — its elements-of-date label and its
  orbit-plane grid, not only Earth's two markers (born from the owner:
  "zooming into a planet shows extra information; for Earth the eye hides
  it, for the planets it should too" — the toggle had covered Earth's
  markers only since plan 07 R6 deleted the planets' wobble centres;
  fail-proven on the pre-fix build).
- **A chip click WAKES the paused render loop** (the class the monitor
  guard exposed: a UI path that changes scene state without setting
  `positionChanged` — now every user interaction wakes the loop for one
  frame; the pre-fix build reads 0 active frames after the click).
- **The wobble-centre gate** also pins the Tracing "Wobble" fill (a trace
  needs its parameters set in `updateAllTracesForEpoch`, the ONE place; a
  missing object traces nothing).
- **`size-boost`** (§1.63) — the Visualization pane's "Planets Size Boost",
  driven through its own pane input at 0, 1 and back: every planet's
  rotationAxis scale 1 + t·249 (Mercury, the Earth, the Moon's own sphere),
  the Sun's 1 at every t, the PLACED Moon's distance from the Earth ≡ the
  model's distance of date to 1e-9 and the Planet Info distance the same
  (born from the owner's report "the Sun gets boost as well; the Moon gets a
  distance boost": the Sun ×250 and the Earth–Moon distance ×250 on the
  pre-fix build, measured; fail-proven via `ESSRT_BOOST_PLANT=1`, which
  expects the pre-fix values).
- **`cross-engine`** (`test/cross-engine.test.mjs`, the Node test that closes
  the chain) — the recorded BROWSER fixture values ≡ the NODE engine's live
  outputs for every shared cardinal-point probe: the solstice JDs within a
  measured few ULP in the era, the year lengths bit-exact (born as a
  scratchpad one-off that caught nothing three times by luck, promoted to a
  gate ahead of the Phase 7 extraction whose identity it is; it needs a fresh
  browser fixture, so `test:snapshot` runs first).

`npm run test:transparency` is the Phase 6 acceptance gate — **green
(84/84, round-trip bit-exact) since Phase B** and required in CI; red there
is a regression of the Phase 6 exit criterion, not a tracked state.

The model gates' origins: `values:package` carries PLAUSIBILITY rows — a
published value against the reference it is published beside — born from
model-values 16.0.0 shipping `periLongModel2000AD` 167° off through a
private copy of the perihelion convention that missed the R10 re-origin,
while every page's hand-typed "+0.010°" delta column still read agreement
(the deltas are registry keys now, `periLongDelta*AD`; fail-proven via
`ESSRT_VALUES_PLANT=1`). `test:py-smoke` — every `.py` parses, the bridge
`tools/lib/python/constants_scripts.py` imports, and every `scripts/*.py`
imports as a module — was born from the bridge sitting UNIMPORTABLE for
months on a KeyError that no gate ran into (plan 07 §9f/§9k; stage C needs
numpy/scipy and reports SKIP on CI's runner; fail-proven via
`ESSRT_PY_SMOKE_PLANT=1`). `test:vocabulary` is the retired-vocabulary
RATCHET — plan 06 §7 D3 terms may only leave presentation surfaces, never
re-enter; `--report` prints the sweep worklist, `--root DIR` adds the
website's EN pages. Since plan 16 it ratchets a second surface, the code's
comments and label strings (the Node tools, the packages, the tests —
keyed `code:<path>`; the terms are the retired constructions: H-divisor
labels, the era device and its combs, deletion narratives, plan-step
prefixes; `src/script.js` included since plan 16 tier 6, `tools/explore`
excluded by name), born from
the census that found ~1,900 such mentions after the docs sweeps — the
API's derivations table still shipped `latticeDivisor` and "RETIRED"
formulas, the registry two frozen values of retired laws. Fail-proven via
`ESSRT_VOCAB_PLANT=2` (one phantom code hit). `test:fixtures` carries the `tools/lib` golden masters
+ the plan-06 baseline — the clock-carrying quantities on the ±26-kyr
wander window and the deep-time anchors, bit-exact across the
lunisolar-clock restatement. The fifth model gate, `scene-year-lengths.js`,
samples the Node scene twin at −4000 and +10,000 — and, since the A-section
review, at ±100 kyr and ±1 Myr — with the solar-measurements exporter's own
event definitions and pins the measured sidereal, tropical and anomalistic
years of date to the one-family laws within 30 ms in the era and 50 ms on the
deep rows (the four-cardinal estimator's ~0.04-s floor at e = 0.05; the deep
rows are the ones that saw the certified Sun's third clock, §1.31 — +0.18 s
at −1 Myr where the era rows read a millisecond; fail-proven via
`ESSRT_SCENE_YEARS_PLANT=1`).

**The plant variables, one per fail-proven gate** (the list CLAUDE.md
points to; each gate's header states its own plant in full):

| variable | gate | what it plants |
|---|---|---|
| `ESSRT_CHART_EXPORT_PLANT=1/2/3` | `test/browser/chart-export.test.mjs` | the PNG width by one pixel / a caption line / one printed figure number |
| `ESSRT_ANCIENT_PLANT=1` | `tools/verify/ancient-eclipse-adjudication.js` | the whole ΔT band assembled 3σ heavier in the GIA-only present rate — a control with recorded totality (Babylon −135) reads EXCLUDED across the band and the run exits 1 (plan 80 A) |
| `ESSRT_LOD_STALL_PLANT=1` | `tools/verify/lod-stall-shapes.js` | every compilation row set onto the model's day — χ²_model ≡ 0 and no tier may read PREFERS THE FLAT (a first plant of +1 h moved nothing: the verdicts were already at the flat extreme, doc 111 §1.70) (plan 81) |
| `ESSRT_MU_BRACKET_PLANT=1` | `packages/physics/test/mu-count-bracket.test.mjs` | the Kuruman bracket's older horizon with half its 2σ — the identity with the W5 record's σ fails at every slope (plan 80 B) |
| `ESSRT_SHADOW_CONE_PLANT=1` | `packages/physics/test/shadow-cone.test.mjs` | the Moon's radius +1 % in the gate's own reading of the cone — the Besselian tier's fundamental-plane radii no longer satisfy the module's geometry-free identity (penumbra − R☾)/(umbra + R☾) ≡ (R☉ + R☾)/(R☉ − R☾) on the decade's eclipses; and the Sun's radius +1 % in the horizons binding — its mean-geometry crossing parts from the record's by 100 Myr (plan 82) |
| `ESSRT_CORE_SPECTRUM_PLANT=1` | `scripts/hongshuizhuang_core_spectrum.py` | the core's depth axis stretched by 10 % — every shared line's absolute frequency must move by the stretch and every pair ratio must stay within 2 %, or the instrument is not rate-free as it claims; the run exits 1 either way (plan 84; needs the owner's copy of the source file) |
| `ESSRT_K_RECORD_PLANT=1` | `tools/verify/precambrian-k-record.js` | every measured (method-A) row of Zhou 2024's Table S3 set onto the model's precession constant — every A residual must read 0 and the A count inside 3σ must be the whole set; the run exits 1 either way (plan 85) |
| `ESSRT_ECLIPSE_HORIZONS_PLANT=1` | `tools/verify/eclipse-horizons.js` | the Moon's radius +1 % — the cone lengthens and every horizon (the mean eclipse's crossing, the last total, the first annular) must move later than the record by more than the grain; the run exits 1 either way (plan 82) |
| `ESSRT_MU_BRACKETS_PLANT=1` | `tools/verify/mu-count-brackets.js` | every section's cycle count + 1 — the Kuruman row's identity with the W5 block fails and a control reads off 1 (plan 80 B) |
| `ESSRT_BOOST_PLANT=1` | `test/browser/size-boost.test.mjs` | the pre-fix behaviour expected — the Sun's scale 250 and the Earth–Moon distance ×250 at the slider's end (§1.63) |
| `ESSRT_CLIMATE_FORWARD_PLANT=1` | `test/climate-forward-extrema.test.mjs` | the glacial threshold 4.5 → 4.0 ‰ — the registry's published lists part from the module's (§1.52) |
| `ESSRT_COMPANIONS_PLANT=1` | `tools/verify/galactic-companions.js` | one companion's longitude shifted 0.01° before the classical-rotation recompute (§1.62) |
| `ESSRT_CSV_SMOKE_PLANT=1` | `test/csv-window-smoke.test.mjs` | one expected window-CSV row (the full run and the chain's `check:csv-smoke:short` window alike) |
| `ESSRT_DT_SLOPE_PLANT=1` | `tools/verify/deltat-slope-basis.js` | +0.43 ms/day on the implied ΔT slope (the historical two-bases split) |
| `ESSRT_GIA_PLANT=1` | `packages/physics/test/gia-channel.test.mjs` | the fluid load Love number's sign flipped (+0.98, a load the Earth does not compensate) — the solve has no physical root, the rate, amplitude and budget rows fail (§1.59) |
| `ESSRT_INSOLATION_PLANT=1` | `packages/physics/test/insolation-of-date.test.mjs` | P + 1 on the mass–luminosity exponent — the rows pinning the solar flux factor to the CITED total μ^6.75 (Minton & Malhotra 2007 eq. 5) fail at every age |
| `ESSRT_GMST_PLANT=1/2/3` | `tools/verify/gmst-of-date.js` | 5″ on the transported non-rotating origin (the IAU 2006 referee row) / 4,500″ on the shipped GMST (the anchor and the convention bound) / the measured rate × (1 + 1e-4) (the sidereal-day rows) (§1.51) |
| `ESSRT_LAPLACE_PLANT=1` | `packages/physics/test/laplace-plane-regime.test.mjs` | an equatorial regime factor (0.5) planted at 1.4 Ga, where the Moon is at 53 R⊕ — the referee row fails (§1.42) |
| `ESSRT_LITERALS_PLANT=1/2/3` | `tools/constants/check-literals.mjs` | a retired-input file re-entering / 1 R⊕ on the Genesis panel's 400 Ma Wu Moon row (the panel twin, §1.50) / a day on the first curated lunar eclipse's embedded jd (the panel's twin of `lunar-eclipses-historical.json`) |
| `ESSRT_OBLIQ_REALIZED_PLANT=1` | `tools/verify/obliquity-hybrid.js` | the predicted realized obliquity period × 1.005 |
| `ESSRT_OBSERVER_PLANT=1` | `packages/physics/test/observer.test.mjs` | the observer tier handed a model whose GMST is 1° off (four minutes of clock) while the reference reads the true model — the moved Moon-altitude function's identity row and the transit rows fail (plan 66 A) |
| `ESSRT_PERI_SUN_PLANT=1` | `test/browser/perihelion-at-sun.test.mjs` | the expected marker distance shifted by 1 % |
| `ESSRT_RISE_SET_PANEL_PLANT=1` | `test/browser/rise-set-panel.test.mjs` | the panel's instants compared with the Node tier read one minute later — every instant row fails (plan 66 C) |
| `ESSRT_RISE_SET_PLANT=1` | `tools/verify/rise-set.js` | the observer tier handed a model whose GMST is 0.25° off (one minute of clock) against the astropy referee record — every rise, set and transit fails its tolerance (plan 66 B) |
| `ESSRT_WANDER_PLANT=1` | `tools/fixtures/record-wander-window-baseline.mjs` (the wander-window baseline, 1,042 values) | one fixture value by 1 ULP |
| `ESSRT_PY_SMOKE_PLANT=1` | `tools/check-python-smoke.mjs` | one fake stage-C failure |
| `ESSRT_REPORTS_PLANT=1` | `test/browser/reports-export.test.mjs` | one Infinity cell recorded in every exported sheet |
| `ESSRT_SCENE_YEARS_PLANT=1` | `tools/verify/scene-year-lengths.js` | the compared sidereal law shifted by 0.1 s (the tolerance is 30 ms) |
| `ESSRT_TOOLS_PLANT=1` | `test/browser/tools-panels.test.mjs` | one expected panel id renamed |
| `ESSRT_SURFACE_PLANT=1` | `test/browser/surface-rows.test.mjs` | one row's class (moves) flipped in the measured set |
| `ESSRT_SURFACE_TIERS_PLANT=1` | `tools/verify/surface-tiers.js` (`check:surface-tiers`) | a one-byte hash mismatch planted on the first raster of the first tier table |
| `ESSRT_VALUES_PLANT=1` | `tools/docs/export-model-values-package.mjs` | the 16.0.0 offset (167.048°) re-injected on the first plausibility row |
| `ESSRT_VOCAB_PLANT=1/2` | `tools/check-vocabulary.mjs` | one phantom docs hit (`=1`) / one phantom code hit (`=2`) |
| `ESSRT_WOBBLE_PLANT=1` | `test/browser/wobble-center.test.mjs` | the tolerances tightened 10,000× |
| `ESSRT_CROSS_PLANT=1` | `test/cross-engine.test.mjs` | the first planet-chain comparison forced to twice its tolerance |
| `ESSRT_CARDINAL_PLANT=1` | `packages/physics/test/cardinal-solver.test.mjs` | the solve's measured grain 1000× coarser — the on-grain rows fail (19 of 36) |
| `ESSRT_EPOCH_PLANT=1` | `test/browser/epoch-consistency.test.mjs` | the first evaluator-vs-anchor difference +1 d |
| `ESSRT_PACKAGE_PLANT=1` | `test/package-install.test.mjs` | the workspace coefficients hash compared as a wrong literal — the installed copy then fails the identity check |
| `ESSRT_PERF_TIGHTEN=0.01` | `test/browser/perf-regression.test.mjs` | every limit × 0.01 — the ratio and time rows go red on the build they pass at 1.0 |
| `ESSRT_TRANSPARENCY_PLANT=1` | `test/browser/transparency.test.mjs` | one probe's foreign-epoch value +1e-9 d — one violation where the invariant requires none |
| `ESSRT_SWEEP_PLANT=1` | `test/browser/controls-sweep.test.mjs` | the Sun's read scale ×250 on the first perturbation — the invariant row goes red |
| `ESSRT_DEV_SMOKE_PLANT=1` | `test/browser/dev-build-smoke.test.mjs` | the built worker bundle deleted before the page opens — the worker errors, the sky falls back to the main thread with a console error, both rows red |
| `ESSRT_LUNAR_SHADE_PLANT=1` | `test/browser/lunar-eclipse-shade.test.mjs` | the scene's `lunarShadeUseCylinder` switch on — the shade drawn with the shadow map's 6,371-km cylinder, implied magnitude 1.4 against the finder's 0.93; the radius and magnitude rows red |
| `ESSRT_BUMP_PLANT=1` | `tools/check-package-bumps.mjs` (`check:package-bumps`) | one published package's shipped source pretended newer than its version-line commit — the stale-version failure; the gate also fails on uncommitted shipped-source edits beside an unchanged version line and refuses a shallow repository (plan 77 A: a comment edit had passed as an unread warning and a depth-1 CI checkout read every version as covered) |
| `ESSRT_ADAPTER_PARITY_PLANT=1` | `test/adapter-parity.test.mjs` (`test:adapter-parity`) | the adapter's `meanLodSecondsAtAge(100)` perturbed by one part in 10¹² — one of 1,068 leaves apart between the Node adapter's deliberate second instances (the counterfactual chain, the unseated walk, the deep calendar, the plane scales) and the model's published ones (plan 77 A) |
| `ESSRT_AUDIT_PLANT=1` | `tools/check-audit.mjs` (`check:audit`, a CI step: the shipped dependency set against `tools/audit-allowlist.json`) | one phantom high advisory on a shipped package — not on the allowlist, so the row fails |

(`test:perf` is tightened with `ESSRT_PERF_TIGHTEN=0.01`, above; the
`tools/lib` golden masters fail on any 1-ULP change without a plant.)

---

## 3. The falsification criterion — the long form

The model stands falsifiable on three named, pre-registered legs.

**(1) The deep-time scaling split.** The axial precession must follow the
COMPOSED lunisolar rate
ψ̇(t) = [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M(t))³] × cos ε̄(t)/cos ε̄(0) (spin
from the recession history, the lunar torque growing on the Moon's distance —
the bracket scales the precession CONSTANT; the cosine of the cited mean
obliquity ε̄(t), the same history's second column (plan 12 §8 option (a)),
makes it the RATE — the chain held cos ε̄ at J2000 before, 2.5 % of rate at
2.46 Ga, and the Mesoproterozoic discrepancy halved when it moved; since plan 12
option A the distance history a_M(t) is a CITED INPUT — Farhat et al. 2022's
published solution, `data/astrogeo22-earth-moon.json`, read as a shape on
the observed J2000 distance with the LLR rate as its J2000 slope — so the
leg tests the model's physics on it and nothing in the chain is fitted to
the rocks; the quartic's α₃/α₄, the rock-fitted regime knots, the solar
channels and the Roche-crossing "self-validation" are DELETED; ONE home
`@essrt/physics/earth/precession-composed`; its J2000 anchor p₀ is the
model's ONE J2000 precession reading — since plan 09 the IAU 2006 general
precession p_A = 50.28796195 ″/yr, an INPUT (astro-reference
`generalPrecessionJ2000_arcsecPerYr`, T_p = 25,771.575 yr); before plan 09
it was the retired year combs' beat at 2000, 25,771.395 yr (plan 06 S5),
7 ppm faster — a precession-anchor reading, closed by the p_A input; the
sidereal year itself is right: the model's geometric Sun against DE441 in the
fixed J2000 frame (no precession theory on the reference side,
`tools/explore/sun-inertial-vs-de441.cjs`) shows no sidereal slope over
±9 kyr, ±50 ms per 500-yr bin with no sign, rms 3.46″ (plan 21 §0.3; the two
referees that disagree on the equinox, Vondrák and Horizons of date, both carry
a precession theory). **T_p(t) is the published deep-time clock**
(the retired unit H(t) scaled with it but was not 13 of them — H₀/T_p =
13.011, H₀ fitted on the perihelion-of-date beat, so H/13 = 25,793.6 was the
fit anchor's reading, 0.086 % slow, never a period; the unit function
`hAtAge` left the physics at plan 09 step 7b; plan 06 D6/Phase 3/S5).
**The obliquity band must follow the beat 2π/(ψ̇ᵢₙ(t) − |s₃|)** — ψ̇ᵢₙ the
spin axis's INERTIAL rate, the composed rate × the hybrid's self-anchor
factor (model v22.0: 50.385 ″/yr at J2000 in the shipped series-driven
configuration, where the general precession p₀ reads 50.288 — the +0.097 is
IAU's planetary precession ψ_A − p_A; the beat 41,098 yr the instantaneous
limit; a record sees the WINDOW MEAN of ψ̇ᵢₙ with its of-date factors —
40,927 over the LR04 record, the climate formula's p+s₃ line on the orbital
forcing alone 40,924, La2004's own series 40,900 on the same window; the
general rate read 41,224) — s₃ at its dynamical value under the measured
solar-mass history — degenerate today with the pure precession-scaling
reading "obliquity period ∝ T_p", roughly a factor two apart at 2.46 Ga;
registry keys `obliqBeat*Kyr` / `obliqPrecScaled*Kyr`, doc 109
§18.

**Two named counters** (plan 06 D8) — the second DELETED at plan 09 step
7a: the FROZEN era clock (the combs and the ∫dt/H phase table) rode its own
fitted convention `eraClockHAtAge` = H₀·LOD/LOD₀ (pure spin scaling, the
pre-Phase-3 "H/13 identity", shipped with the coefficients as a device
constant — as a precession claim retired: it read ~35 % low against Lantink
2022 at 2.46 Ga); plan 09 deleted the combs family by family (steps 2–6)
and then the counter itself (`createPhaseMachinery`, `cyclesBetweenYears`,
`eraClockHAtAge`, the cardinal record evaluator, the CSV `Cycle` column);
the unit itself (`hAtAge`, the API's `epoch.h`, the `hAt*` registry keys)
left at step 7b, and its INPUTS (`holisticyearLength`, `stepYears`, the
device's rounded tropical-year input `inputmeanlengthsolaryearindays`, the
planets' `ascendingNodeCyclesIn8H`) with every remaining H reader and
registry key at step 7c — the K-device scaffold's wheels then rode the
recorded `kDeviceWheelPeriodYears` pose block (keyed by wheel index;
numerically the retired unit's 335,317/N, a pose, not a law) until plan 11
step 4 deleted the wheels and the block, the deep-eccentricity E-factor and
the browser's sidereal day read the Julian and the DERIVED year, and the
literals gate fails if any input returns.

The long-eccentricity band stays at its modern class (scaled only by the
measured solar-mass history); every newly dated Precambrian
cyclostratigraphic section tests these halves (the precession side is GATED
at 1.4 and 2.46 Ga — paleo-anchors rows `xiamaling-prec-1400` /
`lantink-prec-2460`, which the structural clock fails; the deep obliquity
PERIOD is the pre-registered, not-yet-discriminated prediction), and a
section violating any half falsifies the corresponding tier. The cut is
pre-registered at 3σ of the section's published uncertainty (plan 39
phase 5): the paleo gate reads every `precArcsecPerYr` row's σ from its
method string ("±X ″/yr", a stated "2σ" halved, an unstated convention read
as 1σ — the stricter reading) and fails the row beyond 3σ, whatever its
expectation class, so a documented band can carry a deviation only inside
the cut (the Zhou 2024 rows sit at 1.2–3.0σ, Chuanlinggou at the cut under
the day-length law, §1.68). Fail-proven: `ESSRT_LEG1_PLANT=1` scales the
composed rate by 0.95 and the three Zhou rows read 3.5–5.3σ, Xiamaling 3.05σ.

**(2) Historical-era exactness** — the fail-proven gate suite: eclipses
(`eclipse-audit`), the LOD/ΔT stack, cardinal points, the 45-anchor paleo
bands (`paleo-anchors`, where an unexplained *improvement* fails too —
every row a test on the cited history; the documented bands name their
cause, the Mesoproterozoic 2.1–3.0σ gap to Zhou 2024's precession constants
being the stated open discrepancy).

**(3) Two-expansions μ-consistency** — the rock-measured long-eccentricity
period must track 405.6 kyr / μ^<!--v:p405MassExponentRealSystem-->1.262<!--/v--> (the engine-measured beat response of
the REAL system — the 1PN term and the Earth–Moon quadrupole on — a
generator's record since plan 42 and two-source since plan 44, the second
integrator agreeing at −0.004 on the record's own extractor, §1.56; the
Newtonian system's <!--v:p405MassExponentEngine-->1.153<!--/v--> is the benchmark, 1/μ the first-order case) under
the measured solar mass history (currently μ(2.48 Ga) = <!--v:muAt2480RealSystem-->1.00<!--/v--> ± <!--v:muAt2480RealSystemSigma-->0.054<!--/v--> from the
record's Kuruman count-bracket inversion on the real system's slope; ± <!--v:muAt2480FirstOrderSigma-->0.069<!--/v-->
on the first-order slope, the conservative band).

The former Config-#7 criterion (checks 46–50 of the deleted `verify-laws`,
the mirror-unique configuration in `data/balance-presets.json`) is retired
with its record (doc 109 §23).

## Related documents

- [99-expanding-solar-system-resonance-theory.md](99-expanding-solar-system-resonance-theory.md) — the theory, the braid law, the deep-time predictions
- [109-model-nbody-engine.md](109-model-nbody-engine.md) — the re-evaluation record; §18 the obliquity hybrid; §23 the planet-channel and era-device retirements
- [110-calculation-map.md](110-calculation-map.md) — every published quantity traced to its formula, code and live value
- [40-architecture.md](40-architecture.md) — the two-engine architecture and the gate chain
