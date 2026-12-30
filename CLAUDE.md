# Expanding Solar System Resonance Theory (ESSRT) — simulator

Model and 3D simulator implementing the Expanding Solar System Resonance
Theory (ESSRT) — the planets' motion, Earth's precession and timekeeping,
eclipses and the climate record in one chain, from the historical record to
geological time. The model is analytic and parametric,
certified across ±500 Myr (every gate, the API); the simulator navigates from
the Earth–Moon genesis (the cited history's end, 4.43 Ga) to +1 Gyr, where
beyond ±500 Myr the deep quantities are reproducible, not converged, and the
obliquity is a band. [Preprint](https://doi.org/10.21203/rs.3.rs-8758810/v5) ·
[Live demo](https://3d.holisticuniverse.com)

**Scale:** `src/script.js` ~38,900 lines (the console-test folder, 13,000 lines, retired in plan 18 — its checks are gates; plan 20 took ~2,600 lines of dead code out) · `tools/` ~260 tracked files
across 15 directories (plus the untracked local archives) · ~43 Python files · 32 docs (the retired docs and the record sections cut from the live ones are archived out of the tree to `docs/archive/retired/`, gitignored — git history carries their diffs) · one web UI (the simulator; the Data Explorer dashboard is retired).
**`npm run check` is the enforced gate chain — the ONE list in package.json
(`check:steps`; `check` runs that list's members IN PARALLEL through
`tools/run-check.mjs`, each member's output whole and in order, the first
failure stopping new starts; `npm run check:steps` is the same list serially);
CI runs it plus a headless-browser job, deploys the browser job's TESTED build
to GitHub Pages on green main and reads the live site back against it;
`check:audit` (the shipped dependency set, network) is a CI step beside the
chain.** Golden masters live in `packages/fixtures/`.
`tools/verify/` holds gates and generators only (`npm run test:verify:list`
for the classification and counts).

**The measurements behind every rule below live in [doc 111](docs/111-measured-traps-and-gate-origins.md)**
(traps §1, the browser tier's gates §2, the falsification criterion's long
form §3) and [doc 109 §23](docs/109-model-nbody-engine.md)
(the planet-channel and era-device retirements). This file carries the rules;
doc 111 carries the numbers — they are a matched pair: move a rule and its
measurement together. **A trap bullet below is at most six lines**: the rule in
bold, the mechanism in a sentence or two, the (§1.n) pointer; every number,
instrument and case goes to doc 111 §1.n first. This file is loaded at the
start of every session — its size is paid every time.

---

## HARD RULES

**Editing.** Propose every repo-file change before applying it (file, old → new),
then use Edit/Write. Never python/sed/cat on repo files. `src/script.js` needs
explicit confirmation. Reading, analysis, and regenerating artifacts via the
authoritative tool are exempt.

**Worktrees.** Structural work spanning many files or commits — a migration
phase, a refactor that might need abandoning wholesale — runs in a git worktree
(`EnterWorktree`), not the main tree. Abandoning is then a `remove`, never a
`git checkout` over a dirty tree. Two gotchas: a worktree branches from
`origin/main`, so **uncommitted work does not come with it** — commit first; and
it contains tracked files only, so the gitignored window CSV, the ±10-Myr dump
and `docs/archive/` are **absent** inside one (symlink the dump from main
before a cascade).

**No polynomial corrections.** The motion model carries no fitted correction
since plan 09 (the frozen era device — its unit, counters and combs — is
deleted; the movements are the composed precession clock and the N-body
series). Any future correction stays a BOUNDED harmonic basis on a named
physical period. No T/T²/T³ — they compound at deep time and destroy the
bounded-basis property. A fitted linear slope fixes the fit window and is 41 min wrong at
−400 Ma.

**Rate vs point value.** A quantity valid AT A POINT is not valid ACROSS A SPAN.
For a drifting rate, `rectangle = 2 × integral` exactly. Four bugs of this one
class in a single week. The tell: a formula multiplying something by an elapsed
span — check whether the multiplicand is constant. See the `numerical-methods`
skill in `.claude/skills/`.

**Naming.**

| rule | why |
|---|---|
| Unit always in the name — `…Seconds`, `…Days`, `…Degrees`, `…Radians` | SI days ≠ LOD days |
| `divisor` and `period` are never interchangeable | two engines disagreed: 643,653 s error |
| Epoch parameter is always `year`, always first | argument/scene-state mismatch |
| One verb: `compute*` for derived quantities, `get*` for lookups | — |
| Frame in the name where ambiguous: `Geocentric`, `Ecliptic`, `ICRF`, `OfDate` | Moon frame-convention bugs |
| Epoch-dependent quantities say so: `…AtYear(year)` (decimal year, the engine year) or `…AtAge(tMa)` (age in Myr before J2000, `tMa` the one spelling); a name without either is a J2000 constant (`…J2000…`) | the kinematic/deep-time axis — the practice the code settled on (`…AtAge` 111, `…AtYear` 40, `…AtEpoch` 4 names) |
| Files `kebab-case`, one exported concept per file | already consistent in `tools/` |

**Fitters write the SHIPPED term set, never the greedy search result.** The
greedy pass is a diagnostic. This trap was present in **all three** fitters and
would silently churn a structural claim for a rounding-level gain.

**One home.** A formula, a structural list or a constant lives in ONE module
and every twin reads it (plan 13 B1–B3: `@essrt/physics` `time/calendar`,
`math/angles`, `earth/mass-chain`, `constants/units`, `deltat/deep-time-chain`;
`tools/lib/constants.js` keeps its export NAMES and re-sources them). When a
structural set changes, grep for the **literal**, not for imports (doc 111 §1.18).

**Generate the constants LAST and run the cascade ONCE.** After any input,
fitter or generator change: `npm run regen:cascade` (`--run`) regenerates every
stale artifact in order with the constants module in its place; never stop a
running generator to save a pass (doc 111 §1.24); after ANY fitter write the
constants embed comes before the records (doc 111 §1.19). **The dry run is
PRICED**: each node's measured runtime is in its record (`inputs.runtime_sec`,
written by the runner), the plan prints the serial total and the costliest
three — the price of an edit is read, never remembered (plan 62 C). A
JavaScript source in an `inputs` stamp is fingerprinted by its TOKENS
(`tools/lib/artifact-inputs.js` on acorn; gate `test:artifact-inputs`): a
comment or whitespace edit moves no stamp, any literal does; ANY JSON input is
fingerprinted by its CONTENT minus its stamp, minus every underscore-prefixed
key (documentation — no generator reads one) and minus the record-only keys
(the two timing keys, the N-body records' `runCommand` / `dumpFile`)
(`sha256-content:` — a stamp of a stamp re-staled every downstream node on
identical content, a one-word description edit re-staled 30 nodes, 16.7 h, and
the cascade skips a transitively planned node whose record still verifies at
its turn); a stamp written in an earlier convention stays valid and migrates
at the artifact's next write or at once by `regen:cascade -- --restamp`
(doc 111 §1.36). The 405-kyr campaign declares the VALUES it reads through
`data/nbody-campaign-seed.json`, never `tools/lib/constants.js` or
`astro-reference.json` whole (plan 62 B: a rename there cost 3.7 h of
identical cells). The Python twin asks the Node module for every fingerprint.
The version label and the preprint DOI are generated into their OWN module,
`constants/version.js`, which no record declares — a label moves without the
physics, and inside the token-fingerprinted `generated.js` a DOI vintage
priced at both banks (doc 111 §1.36).

---

## Traps worth not re-learning

Each bullet names the rule; doc 111 §1.n carries the measurement, the case and
the gate it became.

- **`Verify at J2000: 0.0000″` is a TAUTOLOGY**, not validation — it re-evaluates
  at the anchor it derived from. Real gate: shipped coefficients against rows
  the fit never saw, decomposed as `RMS² = bias² + scatter²`. (§1.1)
- **Errors can CANCEL.** If a fix makes an unrelated gate go red, suspect a
  second compensating error before suspecting the new code. (§1.2)
- **Stability and a small formal SE are not evidence of correctness.** (§1.3)
- **A term can be negligible against the signal and dominant against the residual.**
- **Declination is blind to a longitude error at the solstices** and maximally
  sensitive at the equinoxes — fastest way to classify a discrepancy. (§1.4)
- **Agreement at the anchor with divergence away from it = stale coefficients**,
  not a formula bug.
- **Capture a baseline before touching shared machinery.** (§1.5)
- **The solar-measurements check is the WINDOW CSV** — `npm run fit:6a2` +
  `npm run check:csv-smoke`, regenerated whenever the engine's frame of date
  moves; the full-period file is retired. `check:csv-smoke:short` (one window
  containing 2000 — the exporter seeds at J2000, so only that window is cheap;
  bit-exact) sits in `npm run check` against its FIXTURE
  (`packages/fixtures/regression/solar-window-1980-2020.csv`), so it runs on
  the runner too; the full range stays local against the gitignored CSV. (§1.6)
- **Coefficients, runtime evaluation form AND numerics are a MATCHED PAIR** —
  never ship one without the other. (§1.7)
- **The braid law's counter-rotating sign is physics, not convention.** (§1.8)
- **A purity freeze needs its pure twin** — a J2000 const without its
  epoch-aware f(Y) replacement silently freezes deep time; the
  epoch-consistency gate pins it. (§1.9)
- **A cache that changes resolution is mutable state** — values pure in `year`;
  `test:sampler-purity`. (§1.10)
- **A displayed rate must name its window** — surfaces quoting one physical
  rate ride ONE family; a mean motion fitted over a window shorter than a
  resonant inequality absorbs its phase slope. (§1.11)
- **Orbital quantities ride the μ-tier, spin quantities the H-tier** — the deep-
  time stretch of ANY heliocentric period is the ONE solar-mass law composed
  with the body's constant-GM N-body drift. (§1.12)
- **The secular law is not the rate of date** — the spin integration multiplies
  the composed ψ̇(t) by the eccentricity-of-date torque factor and J₂(t)/J₂₀,
  both 1 at J2000; `equinox-vs-vondrak.js` refuses to write if one is dropped. (§1.13)
- **The scene is the reference — and it needs its own instrument** — sample the
  scene twin with the exporter's own event definitions and read cumulative
  angles against TT; gate `scene-year-lengths.js`. (§1.14)
- **A term's amplitude is a function of the elements, not a constant** — derive
  over the window the rows are used in; test window independence on the
  COMPOSED function; a term with Σk ≠ ±1 stays a constant row with its window
  named. (§1.15)
- **A campaign recording hashes what it RUNS ON, or it goes stale unseen** —
  after a model change run the campaign generators plain even when the
  freshness gate passes; a declaration names the MODULES a tier runs on,
  never a shim that re-exports them nor only the chain that imports them
  (the lunar bank runs on `moon/month-chain` and had not named it). (§1.16)
- **A fit-window edge phase-locked to the lattice masquerades as physics** —
  check the edge/interior split before believing a phase-binned feature. (§1.17)
- **A structural list has ONE home** — grep for the literal list; a registry key
  carrying a "kept for X" exception IS the stale value. (§1.18)
- **The records run on the EMBEDDED coefficients, not the JSON** — after ANY
  fitter write: `constants:generate` FIRST, then the records. (§1.19)
- **A comb on H-divisors cannot carry a secular drift** — a timeline is the
  integral of the published rate of date, never a comb; a tolerance wide
  enough to pass a known gap cannot see it closing. (§1.20)
- **A number a doc cannot reproduce from an artifact gets written BY the
  script** (`npm run docs:tables`). (§1.21)
- **Two precession rates, two uses — name which one a line carries** (p₀ for
  the tropical year and the climatic-precession lines, ψ̇ᵢₙ for the obliquity
  family); a RECORD sees the pole rate's WINDOW MEAN, not the J2000 instant. (§1.22)
- **Run a fitter at its own fit commit before blaming the engine** — a fit's
  commit carries the fitter, its seed and its bounds. (§1.23)
- **A generator stopped between its two writes leaves a VALID-LOOKING artifact**
  the freshness gate cannot see — diff the artifact's KEYS against HEAD before a
  cascade. (§1.24)
- **"Placed by the engine every frame" does not cover what was aligned ONCE at
  init** — grep the top-level `matrixWorld` readers before deleting a pose; a
  WORLD rotation set against an ancestor's pose is valid only until that
  ancestor moves — pose ancestors first, in ONE pass. (§1.25)
- **A precession CONSTANT is not a precession RATE** — the composed law scales
  the constant α(t); the rate is α(t)·cos ε̄(t) on the cited mean obliquity of
  date; at a series seam the pole continues through n̂, never through its
  mean plane. (§1.26)
- **A mean series is anchored on its OWN mean, never on an osculating snapshot**,
  and a moving average of a rotating, curving vector is taken in the
  co-rotating frame as a local quadratic — a Cartesian boxcar is biased at
  every node. The swap gate is the external referee's sd on the whole span. (§1.27)
- **A frame term is attributed to the frame and carried by ONE function on
  every of-date longitude alike** — frozen inside a channel exponent it rides
  the wrong carrier, and a difference of two of-date longitudes is physical
  only when both carry the same frame term. (§1.28)
- **An integration step is chosen against the shortest period IN THE DOMAIN,
  not at the anchor** — the schedule has ONE home and is gated against a finer
  walk at the deep ages. A walk pure in its state can be BANKED; a walk with an
  accumulator cannot. A cumulative table is banked by a SEGMENTED association
  in both paths (prefix + within-segment sum), bit-identical by construction,
  never a tolerance between bank and no-bank. (§1.29)
- **A fitted line cluster is never extrapolated beyond its window** — window
  each regime (C¹ joins), carry no orbital term where no proxy exists, and
  reference a deep baseline to TODAY's state, never to a window mean. The deep
  obliquity VALUE is a band, never a value. (§1.30)
- **A clock has ONE age axis** — name the axis of every bridge; gate a tier's
  clock against ANOTHER tier's events, never its own (`scene-year-lengths`
  deep rows). A getter's fallback that keeps a surface plausible hides a
  refusal across the cited history's end. (§1.31)
- **An artifact that reads the coefficients it feeds is a LOOP** — a whole-file
  hash never settles; cut it at the SOURCE: record the quantity at its
  physical precision and pin ONE BLAS thread in a fitting script; a HAND fit
  inside the loop records its PRIMARIES so and is re-closed AFTER the
  cascade settles. (§1.32)
- **A scene has ONE navigable domain** — ONE home `time/navigable-domain`,
  every deep table built or banked to it. Attribute a screenshot's feature by
  headless reproduction, never by eye. (§1.33)
- **A drawn body and its certified ground point share ONE rotation angle** —
  the spin IS the tier's `gmstDegAtJD`; the gate reads it at an epoch the
  calibration never saw. A point projected radially from the axis's closest
  approach is a different point from where the axis pierces. (§1.34)
- **The scene's deep labels are UT-axis labels, not ages** — every physics read
  runs on TT = UT + ΔT, and deep ΔT is geological. **A seated walk is only as
  cheap as the farthest point asked for** — gate the DEEP end of every seat. A
  finder's step is the month OF DATE. (§1.35)
- **The UT clock counts SOLAR days, and a bridge is solved on the instant it
  lands on** — ONE position table (`phase/deep-calendar`), the UT Julian Day
  its TT instant minus the FULL ΔT, the inverse a Newton solve; a sampler asked
  outside the domain answers at the edge. **A year COUNT is not an age** — every
  label that feeds a physics read is the ENGINE's year; a convergence row reads
  ε as the CONE ANGLE from a state the integrator has not destroyed. (§1.36)
- **An integrand's year is its AXIS's year, an integrand's age is the age of
  the INSTANT, and a calendar label is not an age** — gate a clock's
  DERIVATIVES against the chain (`deep-clock-axes.js`); take a difference of
  Julian Days over a span with room; **a tolerance per cell adds up** — accept
  an exact fixed point at depth; **a gate's check must exercise what it names**
  — try a generator's write path on a SHORT span before its long run. (§1.37)
- **A measured family is shown only inside its window** — the scene's year
  evaluator carries the package's window rule in ONE place; a windowed row
  outside its window reads "—" with the window in its hover; the panel gate
  reads the live fields against the Node model at the same ENGINE year. A time
  step is converted to the epoch's position units at use, so every option is
  the SI duration its label names. (§1.38)
- **A cumulative integral has TWO axes — the time it counts over and the age
  it reads its integrand at**; a fallback that keeps a surface plausible hides
  a refusal better than a dash; gate the RATE of a rendered body against its
  period of date at the domain's edges. (§1.39)
- **A label is written on ONE clock in ONE format, and a year unit is a unit
  OF DATE** — the Date stays the civil calendar on UT everywhere; a second
  field counts the year OF DATE; the age in uniform time is its own read-only
  row. Every label is read off ONE instant rounded to the second; a test hook
  and a preset jump take the handler's guard; a step rewrites its strings
  itself; the per-year solves run in the ORBIT year. (§1.40)
- **A residual's SPECTRUM is a gate the tolerances cannot replace** (doc 112)
  — take a referee's known oscillation out before interpolating; name the
  event DEFINITION on both sides before reading a residual; read a smooth
  function of a sampled argument as its high harmonic; a secular completion is
  ONE series on named physics, never a polynomial; a regressor shared with the
  sampling is fitted jointly. (§1.41)
- **A ring near the equator does not precess the spin about the ecliptic
  pole** — inside the Laplace radius the lunar term carries the regime factor
  R(t) (ONE home `earth/laplace-plane`), the edge clock is the COUPLED
  spin–orbit precession; the third law holds EXACTLY inside the coupled solve,
  on the PHYSICAL angular momenta (a "convention gap" is a residual with its
  cause unnamed — decompose it); a solve inside a rate is paid by every
  integrator that reads it — the slow geometry rides a FIXED grid, the direct
  solve is the gate's instrument. (§1.42)
- **A fitted constant that IS a plane's tilt rides the plane** — Meeus's
  "flattening" latitude term is the Laplace plane's J2000 tilt; the series
  evaluates in the Moon's mean plane and composes into the ecliptic by the
  exact rotation (ONE home `moon/plane-of-date.cjs`); remove the anchor's
  first order before rotating; derive a quoted rate from the shipped
  function. (§1.43)
- **A scene draws ONE tilt** — the Moon's drawn plane rides the series' plane
  (ONE home `moon/plane-of-date`), the Earth's drawn axis follows the API's
  rule beyond the hybrid's ±10 Myr (ONE home `earth/scene-obliquity`); a year
  axis is tested where its quantities are not flat, and the gate reads the
  drawn geometry's two points, never one; a deep read at a NEW age is a seat
  and a walk, its beat band a lazy node table, never a per-frame instrument. (§1.44)
- **A fitted series carries its small parameters at the epoch it was fitted** —
  a term's lowest power of each small parameter follows from its ARGUMENT and
  is TESTED on the fitted amplitudes (ONE home `moon/solar-perturbation-scales`).
  An era change at the double's grain fails every ulp-exact gate: re-base with
  the reason, never widen. (§1.45)
- **The clock's grain is the eclipse instant's, and a leash is in the axis's
  unit** — the eclipse formula of date (`eclipse/formula.cjs`) agrees with the
  finders to the UT Julian Day's ulp at depth; the edge's eclipses are
  reproducible to the bridge's grain, never beyond; a slope is the analytic
  rate of date; a refused syzygy is skipped, never the end of a search. **A
  prose-length Planet Info value is a `wide` row.** (§1.46)
- **A backdrop has a frame and a provenance — measure it against the
  catalogue it shares the sky with** — the dome is a DERIVED star-suppressed
  copy of ESO's panorama (`build-sky-dome.js`), rotated through the SAME frame
  the catalogues sit on (ONE home `sky/galactic-frame`), mirrored for the
  inside view; the handedness check is the Magellanic Clouds. (§1.47)
- **A sky is a catalogue with a clock, and a referee's model is named before
  its tolerance** — ONE catalogue moved in the ENGINE year (`src/sky-of-date.js`),
  a backdrop at infinity in its own pass; the named stars are INTEGRATED on
  their Galactic orbits (ONE home `sky/galactic-orbits`), every integration
  CLAMPED at the handover; the IAU boundaries are B1875 lines on the ecliptic
  OF DATE; test the dev build too — it is another bundler mode. (§1.48)
- **The Moon's axial tilt of date is a Cassini state, not a composition — and
  a frozen figure cannot hold the early Moon** (ONE home `moon/cassini-state`;
  the early figure hydrostatic). **The Moon's origin is a tour chapter on its
  own scenario clock, never a computation** (ONE home
  `src/moon-origin-chapter.js`; the hand-off ONE home `moon/early-recession`);
  a stage is reviewed by headless screenshots of every phase. (§1.49)
- **A documented band is re-read at its SOURCE before it is explained** — a
  referee's transcription error is corrected with the predictions unmoved and
  said so; check conservation-tied rows against each other when entering
  them; a referee's rows have ONE home too (`test:literals` pins the panel
  twin). (§1.50)
- **The sidereal angle is the hour angle of the clock's own mean Sun** —
  Newcomb's definition on the model's own Sun table, the rate the published
  sidereal day of date, the frame referee Guinot's non-rotating origin; gate
  `gmst-of-date.js`. **A year accessor carries its axis in its name**:
  `time.engineYearFromJDUT` is the instant's year on the finders' axis,
  `sceneYearFromJDUT` the drawn frame's (UT + deltaTStart + the curve, 58.484 s
  later), `jdUTToPositionYear` the position's. (§1.51)
- **Two lists over one curve drift apart — a figure's markers are the ONE
  list, keyed, and a finder's edge margin is published beside it** (ONE home
  `climate/forward-extrema`, gate `test:climate-forward`). (§1.52)
- **A fit reads the EMBED and stamps the JSON** — the fitter refuses to write
  unless `constants:generate` reports the embed ≡ its JSON. **An age has ONE
  anchor**: Myr before J2000 = 2000.0 everywhere, fitter ≡ runtime by
  construction; a manual node is never planned by propagation. (§1.53)
- **A number on a page is not a source — a test's numbers are RECORDED by the
  instrument that measures them** (`dt-stack-withheld-era.js`); before quoting
  a website number anywhere, find the artifact that made it; where there is
  none, make one. (§1.54)
- **A key that is right for a RATIO and wrong as an ABSOLUTE line is recorded,
  never quoted — and the record says why** (the artifact's `physics_scope`,
  doc 109 §14). A layout change is accepted by MEASURING it against the
  previous PDF. (§1.55)
- **A pre-registered agreement rule that fails is a FINDING, recorded as such,
  and diagnosed from the outside in** — measure an instrument's resolution on
  the quantity BEFORE writing its tolerance; a cross-integrator rule reads both
  through ONE extractor; an implementation check compares the same quantity on
  the same instrument; a cross-runtime gate on a deep cycle COUNT judges the same
  INSTANT in the count's grain, never "the same first event". The real system's
  405-kyr exponent is two-source (`w5-mass-exponents.js`, `w5-rebound-cross-check.js`). (§1.56)
- **A resolution rule is set on the axis it is read on, and a polynomial
  through p + 1 points is an interpolation** — a difference of two lines
  inherits their resolution times the line-to-beat ratio; a line is followed
  by its AMPLITUDE; **a parameter the physics fixes is not a parameter**; a
  quantity not stable between two windows is not a measurement at that window
  length; "inside the spread" at a rejected spread is not a pass. (§1.57)
- **A rendered registry value is a STRING, and a render rule's inverse has ONE
  home** — readers use `registryNumber` beside `typographicSign`
  (`tools/docs/model-values.mjs`); a render-rule change runs
  `npm run test:browser` before the push; "deployed" is read off
  `gh run list`, never off the push. (§1.58)
- **A channel's SIGN is read against a published computation of the same
  observable, never off the prose that names its mechanism — and an anchor at
  one instant does not fix a cycle's amplitude** — the GIA channel is the solid
  Earth's two-mode response to the ice LOAD (ONE home `climate/gia-channel`,
  the records behind J2000, the fitted ice response ahead), its slow mode
  SOLVED on the cited amplitude AND the GIA-only present rate, the solar tide
  the tide models' own cited deceleration (its share DERIVED, never an input);
  the GIA-only rate is the POSTERIOR of the satellite-minus-melt measure and
  the eclipse record's profile likelihood (`gia-rate-posterior.js`) — the ONE
  eclipse-constrained input, declared, the blind reading recorded; never a
  share and never a knob; gate `test:gia-channel`. (§1.59)
- **A drawn object has the unit of its OWN scene, a scene centred on a body
  has that body at its origin, and a cap is computed on the field the camera
  has** — the Galaxy from outside (`build-galaxy-disk.js`, an illustration)
  lives in its OWN parsec-unit scene; a pixel-sized sprite with a size floor
  carries CONSTANT light (`setDistanceDim`); a family of fits is drawn as
  fitted inside its range and continued by ONE common rule beyond it. (§1.60)
- **A backdrop's fade takes only what belongs to the backdrop, and a
  cross-fade between two drawings needs BOTH their brightness scales** — the
  nearest galaxies are planes at their cited distances riding the DOME's fade
  (`build-local-galaxies.js`, a STATIC manifest); **a photograph's object is
  cut at its MEASURED place, the plane placed at the cited one** — the
  generator measures each centroid and refuses on nothing found. (§1.61)
- **A map of measured positions is drawn where the photograph cannot show
  it — and said so** — the Galaxy's companions (`import-galactic-companions.js`
  → `public/input/galactic-companions.json`, ONE `THREE.Points`); gate
  `galactic-companions.js` recomputes every (l, b) by the CLASSICAL IAU
  rotation; a disrupted dwarf's anchor tolerance is its own size. (§1.62)
- **A scale on a frame scales everything mapped THROUGH that frame — a size
  is not a distance, and a skip rule names what it skips** — the Planets Size
  Boost lives on `rotationAxis.scale`; the Moon's geocentric vector is divided
  by the Earth frame's SET scale (a decomposed world scale is 1 ± ulp and moves
  every golden) before the matrix; the Sun is skipped by identity; gate
  `size-boost` drives the slider through its own pane input. (§1.63)
- **A record field a registry parses is an interface, and a generator's stamp
  carries every flag that selects what it writes** — change a parsed record
  string only with its parser and test the parser BEFORE the cascade
  (`values:package:write`, 2 s); a stamp without its `--window 2` left a node
  stale through a 14-h pass; a string is CONTENT for every declarer (a wording
  change re-ran both banks, 4.5 h). (§1.64)
- **A parallel-ray shadow is a CYLINDER — a drawn eclipse rides the cone the
  model computes** — the directional light's shadow map drew a 0.93 partial
  lunar eclipse as total (6,371 km against the umbra's 4,718 km at the Moon);
  the Moon's shade reads ONE home `eclipse/formula` `lunarShadowGeometry` in
  physical units, only behind the Earth on the axis; gate `lunar-eclipse-shade`. (§1.65)
- **A reference curve carries its own model — a residual against a smoothed
  record is judged in the record's σ, never in the curve's — and a referee is
  read at its newest vintage** — the fit's referee is the Addendum 2020 record
  with its OWN σ column (ONE home `morrison-2021-addendum-deltaT.json`, 2–3×
  tighter than the 2004 table; the 2016 spline stays a published curve for the
  L-5b diagnostics); a selection guard is written in σ units; the raw eclipse
  instruments judge the era. (§1.66)
- **A regressor that is the climate state has no forward** — the ice ahead of
  J2000 is Paillard's threshold model (ONE home `climate/ice-threshold-model`,
  the source's parameters); the records and the forecast's volume are read C¹;
  a cited course's shape numbers are SOLVED from the source's sentences, never
  typed (`climate/committed-melt`); **a diagnostic that runs on the model lives
  BESIDE the artifact it judges** (`nbody-secular-walk.json`); a settled hand fit is re-closed BEFORE the cascade. (§1.67)
- **A conservation law conserves a COMPONENT, and a scalar form is the dominant
  constituent's approximation** — the deep day rides the Earth–Moon system's
  VERTICAL angular momentum (ONE home `earth/day-length-law`: the reduced mass,
  the Sun-perturbed mean motion, the spin-dependent moment; the former scalar
  form the Laplace regime's SEED, the loop cut by iteration), tested ROW BY ROW
  on the tide models' per-constituent table; gate `test:lunar-braking`. (§1.68)
- **A ratio multiplied onto a day counts THAT day** — the sidereal day
  Y·d/(Y + 1) is the identity T/(Y + 1) only when Y = T/d on the SAME d; the
  composition rode a different day in three of its four homes (the package's
  mean-day Y, the registry tool's kinematic count, the panel's SI-day lines);
  ONE home `model/one-source-movement` `tropicalYearLodRealDays`, every surface
  a READ, the probe's `dayRows` pair the instrument. The Moon's solar shift is
  a·μ·T_M/Y with BOTH periods in seconds (`moon/month-chain`): the J2000 month's
  day count on the day of date read the Devonian month 97 s short. (§1.69)
- **A gate's finding is a failure or it is nothing** — a warning inside a green
  chain is unread (a comment edit in a shipped slice passed 40/40 as a ⚠ and
  failed the next chain as a stale version); a gate that judges history
  REFUSES a history it cannot read (a depth-1 checkout read every version as
  covered — CI blind on two pushes); `check:package-bumps`, ci.yml
  `fetch-depth: 0`. (§1.70)
- **A record's DIAGNOSTIC digits are not an input, and a loop's grain is set on
  its consumer's sensitivity** — a tier declares the embed that carries the
  values it runs on, never the fit record beside it (two banks re-ran on an R²'s
  sixth decimal); an embed carries only what is READ; a loop's round movement is
  MEASURED on a swapped vintage and the exporter prints the rows the next round
  flips (`t7-export-orbital-histories.mjs`). (§1.71)

---

## Verification

`npm run check` is the enforced chain — lint, typecheck, `check:boundaries`
(the §2h licensing invariant), `check:package-bumps` (a published package's
version-line commit covers its shipped source; a dirty source without its bump
fails, a shallow repository is refused — §1.70), purity, `test:calendar` (the one-home
calendar/angle helpers against the legacy bodies), the layer gates
(`test:layer0`, `test:cited-history`, `test:laplace-regime` — the
Laplace-plane regime's anchor, era, limits, referees and edge rows —,
`test:lunar-braking` — the day-length law's closure on the tide models'
per-constituent table, the scalar form's class, the deep day inside every
band, the day–tilt iteration's fixed point —,
`test:solar-scales` — the lunar inequalities' m-family of date —,
`test:gia-channel` — the GIA channel from load physics: the solve, the
amplitude, rate and budget rules, the forecast ≡ the fit, the joins —, `test:layer1`,
`test:observer` — the rise/set tier: the Meeus thresholds, the polar and
skipped-event states, the era refusal, the moved Moon-altitude function ≡
its former API body —, `test:cardinal-solver` — the cardinal secant
converges on its function's measured grain at nine epochs, never exhausted,
path-independent across seeds —),
`test:constants` (the embed ≡ its sources), `test:counterfactual` (a changed
input gives a changed, reproducible result with its own hash),
`test:planet-model` and `test:model` (the planet model and `createModel()` ≡
the shipped Node derivation, bit-exact), `test:adapter-parity` (the Node
adapter's two deliberate second instances — the counterfactual chain and the
unseated walk — ≡ the model's published instances, 1,068 leaves EXACT, plan 77),
`test:sampler-purity` (values pure in
`year`, visit-order independent), `test:spin-channel`, `test:api` and
`test:mcp` (the published API and MCP server end to end), `test:fixtures` (the
`tools/lib` golden masters + the plan-06 baseline), `test:literals` (script.js
literals vs the JSON source of truth; the retired-input ratchet; the panel
twins of the paleo anchors and of the curated lunar eclipses),
`test:artifact-inputs`, `test:climate-forward`, `test:vocabulary` (the
retired-vocabulary RATCHET — the docs and READMEs, and since plan 16 the code's
comments and label strings; counts may only fall), `test:py-physics` (no
Python defines model physics outside the ledger), `test:py-smoke`,
`test:docs-fresh`, `check:artifacts` (generated artifacts vs their recorded
input hashes — fails naming the exact regeneration command),
`check:csv-smoke:short`, `check:data` (every tracked dataset manifest-covered
in PROVENANCE.md), `check:surface-tiers` (every surface tier table ≡ its
rasters' recorded hashes, contiguous over the navigable domain; the sky dome's,
the Galaxy's and the local galaxies' STATIC manifests ≡ their derived files'
hashes and their sources' licence records), `docs:values` / `docs:tables` (the
script-written numbers in docs), `values:package` (the published
@essrt/model-values ≡ the live registry, plus PLAUSIBILITY rows), `test:verify`
(the model gates), `test:pipeline`. Every gate has been shown to **fail on a
planted violation**, not merely to pass on clean code — the fixture gates on a
1-ULP change (~1.6e-16 relative); the plant variables are listed per gate in
doc 111 §2. Lint covers `packages/`, `test/`, `tools/lib/` (the Node adapter
layer, plan 74: the §4 general rules and the K2/K8 reference wall) and —
since plan 20, with the recommended correctness set — `src/script.js`;
typecheck covers `packages/` and `test/` (strict) and `tools/lib/` (its own
project `jsconfig.tools-lib.json`, strict with untyped parameters allowed);
the rest of `tools/` and `scripts/` is the frozen research record and the
generators, outside both.

**Scoped tiers** (measured 2026-12-11 on the 16-core dev box: the chain's 35
members 636 s serially, 106 s through `run-check.mjs` with the verify suite's
own twelve gates in parallel too (`run-suite.mjs`) and the scene-sampled
`scene-year-lengths` running its six epochs in six child processes (74 s alone,
the slowest epoch's time; 101 s under the chain's load; `--serial` is the old
235-s walk) — the floor is now `test:fixtures` 106 s beside
`test:sampler-purity` 101 s; the browser tier ~3 min). Pick by what the change
touches; CI runs `npm run check` itself on every push:

| changed | local gate | ~time |
|---|---|---|
| `tools/docs/`, `docs/*.md`, markers, the generated table blocks of docs 92/110 (`docs:tables`; doc 110 = the calculation map, values script-written) | `npm run check:docs` | ~40 s |
| `tools/lib/`, `packages/physics/` | the full `npm run check` (the former `check:engine` tier, once it carried every gate that reads the package — `test:model`, the calendar, API, MCP and Python gates it had omitted — cost as much as the chain and was dropped in plan 18) | ~4 min |
| `src/*.js` (the simulator, `sky-of-date.js`, the origin chapter), `src/style.css`, `test/browser/` | the full `npm run check` (lint, `test:literals` and `test:vocabulary` read `src/script.js`; it is an input to NO stamped artifact — the regen dry run reads 0 stale after a script.js edit), then `npm run test:browser` — the only tier that guards the scene; never beside the chain | ~4 min + ~3 min |
| ANY `public/input/*.json` VALUE (an underscore-prefixed description is free since plan 62 A — the dry run says which), `packages/fitting/`, `tools/constants/` | `npm run regen:cascade -- --run` (the `--` is required: without it npm keeps the flag and the script prints a DRY RUN), then full `npm run check` | ~4 min + the cascade |

`npm run test:browser` runs the `src/script.js` golden masters in headless
Chromium — the only tier that guards Phase 8 — plus the epoch-consistency
gate, `test:perf` (ratio thresholds, travel-speed, paused-idle and
monitor-polling rows) and the `test:snapshot` chain: the goldens,
`epoch-consistency`, `wobble-center` (the solstice marker and its trace),
`lunar-eclipse-shade` (the Moon's darkening in the Earth's shadow rides the
umbral cone, §1.65), `rise-set-panel` (the Sunrise, Sunset, Moonrise, and
Moonset panel's every field ≡ the Node observer tier at the same local mean day
and place, plan 66 C),
`size-boost` (§1.63), `controls-sweep` (every live pane control perturbed
and restored, every button clicked, the Sun unscaled and the Moon's placed
distance ≡ the model's after each), `chart-export`, `tools-panels` (every Tools panel and
every Framework Verification category), `reports-export` (the three Reports
exporters headless on a stubbed SheetJS), `perihelion-at-sun` (the markers,
the star-field init alignment, the orbit-plane grid, the Planet Info eye, the
chip-click wake), `surface-rows` (every Planet Info row of every body and the
Predictions panel's live fields at seven epochs to the genesis edge — value,
unit and class), `sky-of-date` (the catalogue sky's referee, purity, fades,
regime and counts, §1.48; the Galaxy from outside, its neighbours and its
companions, §1.60–§1.62), the Node `cross-engine` test and `dev-build-smoke`
(the bundle as the dev server bundles it — no scope hoisting, no minification —
comes up with its orbit worker alive, §1.48; the build's reference copies
have ONE home, `tools/copy-refdata.mjs`). What each row
guards and the owner report it was born from: doc 111 §2. Beside the gates,
the browser job renders the SCREENSHOT SET (`npm run shots:set`,
`test/browser/screenshot-set.mjs`: three views × seven epochs to the genesis
edge, placed through the camera and clock hooks the gates use) into the run
artifact `screenshots-<sha>` — not a gate, the owner's eye is the only oracle
for visual plausibility (plan 59 C).
`npm run test:transparency` is the Phase 6 acceptance gate (green 84/84 since
Phase B, required in CI).

`/gates` runs the standalone model checks. **Never run a generator as a
test** — every script in `tools/verify/` either FAILS or WRITES (`npm run
test:verify:list`: 22 generators, 13 gates, each with its header's one-line
contract; `npm run regen:cascade` lists the stale generators in regeneration
order WITH their measured price — the only home of a generator's cost is its
record, plan 62 C). The generators: the campaign's seed record
(`nbody-campaign-seed.js`, the values the 405-kyr campaign declares), the N-body trio (`nbody-secular.js`,
`deep-secular-modes.js`, `secular-series.js`), `obliquity-hybrid.js` (REFUSES
if the realized obliquity period parts from the window-mean prediction),
`measure-rms-by-epoch.js` and `equinox-vs-vondrak.js` (write under `--write`;
the latter REFUSES if a precession-of-date factor is missing), the five
campaign generators (cassini-results / lod-climate-correlation / eclipse-audit
/ lunar-alignment / lunar-canon-recall — the latter three REFUSE on
divergence; `--write --rebaseline` is the conscious re-measurement path), the
ΔT stack's withheld-era ladder (`dt-stack-withheld-era.js`, §1.54) and the
solar audit's corpus overlap (`solar-audit-corpus-overlap.js`), the 405-kyr
period's solar-mass exponents in the engine (`w5-mass-exponents.js --write`;
`--reread` rebuilds the record from its cache), in a SECOND integrator
(`w5-rebound-cross-check.js`, REBOUND, read by both extractors — the 2 × 2 table, §1.56) and from the ORDER
STRUCTURE (`w6-mass-order-scan.js --write`, `--window 2` the fresh cells,
§1.57; the record and the rules in doc 109 §14), the Horizons comparison
(`sun-vs-horizons.js` — the Sun tier's swap gate), the osculating-orbit
exhibit (`earth-osculating-wobble.js`), the spin-axis checkpoint bank
(`spin-axis-bank.js --write` — REFUSES if a checkpoint does not
resume bit-exactly or the step schedule parts from a finer walk), the lunar
cumulative bank (`lunar-cumulative-bank.js --write` — REFUSES if a
segment prefix does not resume bit-exactly) and the obliquity beat table
(`obliquity-beat-table.js --write`, §1.44). A plain run of any
generator is its reproduction check, exit 1 on divergence. The gates, each
named by what it reads: `rise-set.js` (the observer tier's rise, set and
transit against the astropy referee record `data/rise-set-reference.json`,
plan 66 B), `galactic-companions.js` (§1.62), `gmst-of-date.js`
(§1.51), `star-catalogue.js` (§1.48), `eclipse-formula.js` (§1.46),
`deep-clock-axes.js` (§1.37), `scene-year-lengths.js` (§1.14, §1.31), the
paleo anchors and the rest per `test:verify:list`.

**The planet-channel and era-device retirements** (plans 07, 09, 11: the
integer laws, the ψ/K device, the combs, the K-device pose, the
`windowAffine` bound, the chain as the ONLY planet path) are recorded in
doc 109 §23. Earth, the Moon and the Sun stay on the engine-K hierarchy — the
two-engine interface; the historical gate suite is calibrated on it.

**The falsification criterion.** Three named, pre-registered legs (long form,
derivation history and the retired fourth leg: doc 111 §3):

1. **The deep-time scaling split** — the axial precession follows the COMPOSED
   lunisolar rate ψ̇(t) = [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M(t))³·R(t)] ×
   cos ε̄(t)/cos ε̄(0) on the CITED Earth–Moon history (Farhat et al. 2022: the
   distance, plan 12 option A, and the mean obliquity ε̄(t), plan 12 §8 (a);
   R(t) the Laplace-plane regime factor of plan 31 A — the coupled spin–orbit
   precession inside the Laplace radius, 1 at J2000, > 1 % only inside 3.6 Ga,
   ONE home `earth/laplace-plane` —
   the bracket is the precession CONSTANT's scaling, which the hybrid obliquity
   integration takes; the cosine makes it the RATE; ONE home
   `@essrt/physics/earth/precession-composed`; p₀ the IAU 2006 p_A,
   T_p(t) the published deep-time clock); the obliquity band follows the beat
   2π/(ψ̇ᵢₙ(t) − |s₃|) with ψ̇ᵢₙ the spin axis's INERTIAL rate (a record sees
   its WINDOW MEAN); the long-eccentricity band stays at its modern class,
   scaled only by the measured solar-mass history. Gated at 1.4 and 2.46 Ga
   (`paleo-anchors` rows `xiamaling-prec-1400` / `lantink-prec-2460`); the
   deep obliquity PERIOD is the pre-registered, not-yet-discriminated
   prediction. A Precambrian section violating either half falsifies its tier;
   the cut is pre-registered at 3σ of the section's published uncertainty
   (every `precArcsecPerYr` row, σ read from the row's method string, the Zhou
   rows at 1.2–3.0σ carried as bands inside it; `ESSRT_LEG1_PLANT=1` the
   fail-proof).
2. **Historical-era exactness** — the fail-proven gate suite: eclipses, the
   LOD/ΔT stack, cardinal points, the 45-anchor paleo bands (an unexplained
   *improvement* fails too; the Mesoproterozoic 2.1–3.0σ gap to Zhou 2024's
   precession constants, Chuanlinggou at the cut, is the stated open discrepancy). ONE scalar of the
   budget is informed by the ΔT record and declared — the GIA-only present
   J̇₂, the posterior of its independent measure and the record (§1.59); the
   eclipse timings, the ΔT shape and the millennial structure stay the tests,
   and no tidal or millennial term is ever fitted to them.
3. **Two-expansions μ-consistency** — the rock-measured long-eccentricity
   period tracks 405.6 kyr / μ^1.262 (the REAL system's measured exponent —
   the 1PN term and the Earth–Moon quadrupole on — two-source since plan 44,
   the second integrator agreeing at −0.004 on the record's own extractor;
   the Newtonian system's 1.153 is the benchmark, §1.56) under the measured
   solar-mass history (μ(2.48 Ga) = 1.00 ± 0.054 on the real system's slope,
   ± 0.069 on the first-order slope, the record's Kuruman count-bracket
   inversion).

## Skills

`.claude/skills/` holds two sets, both loaded automatically:

- **6 project skills** — the domain rules L-GEVITY excludes, each built from
  measured bugs here: `numerical-methods`, `units-and-frames`,
  `scientific-validation`, `fitting-pipeline`, `provenance-reproducibility`,
  `improvement-evidence`. (`/gates` is a command, not a skill.)
- **19 from `l-gevity-skills`** (MIT, pinned in `l-gevity-skills.lock.json`) —
  generic architecture judgement, the A.L.C.H.E.M.Y. gates M→A→L→C→E→H→Y.
  Invoke a full pass with `/alchemy`; the `alchemy` skill owns the dispatch
  protocol, so it is not restated here.

Skills activate on description match — you never name them. Where the two sets
overlap, the generic one owns the method and the project one carries the
evidence: `continuous-improvement` is the protocol, `improvement-evidence` is
what actually made corrections stick here.

## Key paths

| path | what |
|---|---|
| `src/script.js` | the browser scene + UI (monolith) over the ONE package model it builds per artifact landing (`_tierModelB()`, plan 75: the chain, the lunar theory, the one-source movement, the year lengths, the deep calendar and the Earth's inv-plane pair are READS of its published instances; the browser's own are the geometry, the UI, the fetch lifecycle, the early-recession scenario, the charts' no-handover variant); `src/sky-of-date.js`, `src/sky-orbits-worker.js`, `src/moon-origin-chapter.js`, `src/framework-images.js` beside it. The source map, the test hooks, the render loop and the GUI: hu's `/simulation-dev-reference` |
| `tools/lib/` | the Node ADAPTER layer (plan 74) — `model.js` the ONE shipped model instance (built as the API builds it); `constants.js`, `deep-time.js`, `orbital-engine.js` bind the package's surfaces (export names fixed); `keplerian-chain.js` and `deep-orbital-history.js` Node bindings of the package factories; `scene-graph.js` the scene twin (its own placement geometry, every quantity of date a read; the browser goldens and `cross-engine` its gate); `elp-*`, `horizons-*`, the Laskar table reference data. Nothing of date is computed here; two bindings are DELIBERATE second instances of a factory the model runs too — `deep-time.js`'s chain the COUNTERFACTUAL chain (the fitting pipeline's env gates folded in) and `deep-orbital-history.js`'s movement the UNSEATED walk the bank generators run on (the model is seated on their output) — both ≡ the model with no gate set, pinned by `test:adapter-parity` (plan 77); lint- and typecheck-covered; a record declaring a module here declares it by TOKENS — a style edit is a cascade edit, priced first |
| `tools/fit/` | CLI shims for the fitting pipeline — implementations live in `packages/fitting/src` |
| `tools/verify/` | the gates and the artifact generators — every script fails or writes (`npm run test:verify:list` for the counts; `npm run regen:cascade` for the stale set in order) |
| `packages/physics`, `packages/model-values`, `packages/api` | the published npm packages (@essrt scope) and the API/MCP server — the website and world consume these; refits reach them via `values:package:write` + republish. One-home helpers (plan 13 B1–B3): `time/calendar`, `math/angles`, `earth/mass-chain`, `constants/units`, `deltat/deep-time-chain`. `packages/physics/src/model.js` is a COMPOSER: `createModel()`'s assembly runs the named slices of `packages/physics/src/model/` in dependency order on one shared context (plan 15 — a quantity is found by its slice's filename: `one-source-movement`, `lunar-theory`, `sun-mean-longitude`, `sun-and-eclipses`, `surface`, …; the seven forward bindings are the typed `late` set in `model/context.js`). The generators that run on the model hash the composer AND every slice (`modelSourceFiles()` in `tools/lib/artifact-inputs.js`) — except the lunar cumulative bank, which hashes the slices MINUS the eclipse tier, the cardinal instants and the surface (`modelSourceFilesExcluding`), so an eclipse edit no longer costs the 2-hour bank |
| `tools/explore/` | frozen research one-offs (and the print-only scripts that left `tools/verify/`) — findings live in `docs/`; a script stays only while something names it (its README states the rule) |
| `tools/docs/export-figures.mjs` | every script-drawn figure of the website and the paper, from ONE manifest (the website repo's `docs/figures.json`) — the simulator's own Export buttons driven headlessly on the built bundle; a figure that is not script-generated goes stale unseen. `ESSRT_SITE_DIR=<the website repo> npm run figures:export -- manifest=<its docs/figures.json>` builds and exports in one; the order is repin THEN export (the stamps are compared with the installed package by the website's `check:figures`); without `ESSRT_SITE_DIR` or `out=` it refuses. The runbook: the website repo's CLAUDE.md "Commands" |
| `data/deltaT-4flag-fit.json`, `data/core-mantle-resonator-stage1.json`, `public/input/climate-formula-coefficients.json`, `data/ice-response-fit.json`, `data/gia-rate-posterior.json` | the shipped fitted artifacts, each its fitter's (the fourth the GIA channel's forecast driver, plan 68 C; the fifth the GIA-only rate's posterior — `tools/fit/gia-rate-posterior.js`, the ΔT fit profiled over the rate against the Addendum 2020 record `public/input/morrison-2021-addendum-deltaT.json` with the satellite-minus-melt prior, the blind reading recorded) — embedded by `generate.mjs`. The ΔT pair is GOVERNED: the joint `--write` stamps an `inputs` block, `check:artifacts` fails when the physics it was fitted on moves, and `regen:cascade` lists the stale fit as a by-hand step — a re-close is a decision, never an automatic regeneration. The anchor `deltaTStart` ships INSIDE the fit artifact (`FIT.DT_ANCHOR`) |
| `data/astrogeo22-earth-moon.json` | the CITED Earth–Moon distance history (Farhat et al. 2022, AstroGeo22; `npm run import:astrogeo22`) — embedded as `deltat/moon-distance-artifact.cjs`, read by `deltat/moon-distance-history.cjs` (plan 12 option A) |
| `public/textures/earth/` and `public/textures/<body>/` | the Earth's day maps by age (Scotese's PaleoAtlas v3, CC BY 4.0, `npm run import:paleoatlas`; the Pleistocene ice blended by the model's OWN ice history; the derived future tiers) and the Moon's, Mercury's, Mars's and Saturn's surface tiers (`npm run build:body-tiers`) — ONE `manifest.json` per body read by the scene's `updateEra` / `makeSurfaceTiers` and the About folder, gated by `check:surface-tiers` |
| `public/textures/sky/`, `public/textures/galaxy/`, `public/textures/galaxies/`, `public/input/galactic-companions.json` | the Milky Way dome (ESO/S. Brunier's panorama, stars removed, `npm run build:sky-dome`, the Galactic frame through ONE home `sky/galactic-frame`), the Galaxy from outside (a GENERATED face-on map from cited fits, `npm run build:galaxy-disk`, an illustration drawn in the scene's own parsec-unit scene, the zoom-out capped at `CAMERA_MAX_DISTANCE_UNITS`), the nearest galaxies cut from the panorama at their MEASURED place and placed at their cited distances (`npm run build:local-galaxies`), and the Local Volume Database companions (Pace 2025, CC0; `npm run import:galactic-companions`) — each with a STATIC manifest and licence record under `check:surface-tiers`, gated by the browser `sky-of-date` rows and `galactic-companions.js` (§1.47, §1.60–§1.62) |
| `public/input/stars.json`, `public/input/constellations.json`, `public/input/stars-gaia.bin` + `.json`, `packages/physics/src/sky/galactic-orbits.cjs` | the sky of date (plan 28 §B/C/D): the bright-star catalogue (Hipparcos-2 to V 8 with Gaia DR3 / Pulkovo radial velocities, `npm run import:stars`), the arriving stars (Gaia DR3 within 1.5 kpc, `npm run import:gaia`), the HIP-keyed constellation strokes, the stars' Galactic orbits (ONE home) — gates `star-catalogue.js` (the referee record `data/star-motion-reference.json`) and the browser `sky-of-date` rows (§1.48) |
| `docs/` | the numbered docs (`00-readme` is the index); `40-architecture`, `99-essrt`, `110-calculation-map`, `111-measured-traps-and-gate-origins`, `113-model-of-date` (every `…AtYear`/`…AtAge` function, its edges, windows and live values — generated by `render-model-of-date.mjs`) are cross-referenced |

The simulator at 3d.holisticuniverse.com auto-deploys from every green main
push (ci.yml: the browser job's tested `dist` IS the Pages artifact — two builds
of one commit differ across machines — and the deploy job compares the live
`index.html` and bundle with it by hash before the run is green) — nothing is
hand-uploaded anywhere; a rollback is a re-run of the previous green run's
deploy job. Runs on main queue; PR runs cancel their predecessor.

## Working notes

Current state, active plans and work-in-progress live in the private
`holisticuniverse` repo under `docs/plans/` — not in this repo.

## Licence

AGPL-3.0 (see `LICENSE`). Derivative works must stay open and attributed; if you
run a modified version as a network service you must publish your source. A
commercial licence is available — dennis@sonsbeek.com
