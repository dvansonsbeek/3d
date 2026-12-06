# Expanding Solar System Resonance Theory (ESSRT) — simulator

Model and 3D simulator implementing the Expanding Solar System Resonance
Theory (ESSRT) — the planets' motion, Earth's precession and timekeeping,
eclipses and the climate record in one chain, from the historical record to
geological time. The model is analytic and parametric,
certified across ±500 Myr (every gate, the API); the simulator navigates from
the Earth–Moon genesis (the cited history's end, 4.43 Ga) to +1 Gyr, where
beyond ±500 Myr the deep quantities are reproducible, not converged, and the
obliquity is a band. [Preprint](https://doi.org/10.21203/rs.3.rs-8758810/v4) ·
[Live demo](https://3d.holisticuniverse.com)

**Scale:** `src/script.js` ~37,000 lines (the console-test folder, 13,000 lines, retired in plan 18 — its checks are gates; plan 20 took ~2,600 lines of dead code out) · `tools/` ~185 tracked scripts
across 12 directories (plus the untracked local archives) · ~40 Python files · 31 docs (the retired docs and the record sections cut from the live ones are archived out of the tree to `docs/archive/retired/`, gitignored — git history carries their diffs) · one web UI (the simulator; the Data Explorer dashboard is retired).
**`npm run check` is the enforced gate chain — the ONE list in package.json;
CI runs it plus a headless-browser job and auto-deploys the simulator to
GitHub Pages on green main.** Golden masters live in `packages/fixtures/`.
`tools/verify/` holds gates and generators only (`npm run test:verify:list`
for the classification and counts).

**The measurements behind every rule below live in [doc 111](docs/111-measured-traps-and-gate-origins.md)**
(traps §1, the browser tier's gates §2, the falsification criterion's long
form §3) and [doc 109 §23](docs/109-model-nbody-engine.md)
(the planet-channel and era-device retirements). This file carries the rules;
doc 111 carries the numbers — they are a matched pair: move a rule and its
measurement together.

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
constants embed comes before the records (doc 111 §1.19). A JavaScript source
in an `inputs` stamp is fingerprinted by its TOKENS (`tools/lib/artifact-inputs.js`
on acorn; gate `test:artifact-inputs`): a comment or whitespace edit moves no
stamp, any literal does; a stamped JSON artifact is fingerprinted by its
CONTENT minus its own stamp and the record-only timing keys (`sha256-json:` —
a stamp of a stamp re-staled every downstream node on identical content, and
the cascade now skips a transitively planned node whose record still verifies
at its turn); a byte-hash stamp written before either form stays valid and
migrates at the artifact's next write (doc 111 §1.36).

---

## Traps worth not re-learning

Each line names the rule; doc 111 §1.n carries the measurement.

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
  moves; the 160 MB full-period file is retired. The local CSV went 6.3 s
  stale at −3997 unseen while the full compare stayed out of the chain, so
  `check:csv-smoke:short` (one window around 2000, 1980..2020, ~10 s — the
  exporter seeds at J2000 and chains outward, so only a window containing
  2000 is cheap; the compare is bit-exact at 86 µs, where any Sun, frame or
  clock change in the era shows) sits in `npm run check` and fails by name;
  it SKIPs where the gitignored CSV is absent. (§1.6)
- **Coefficients, runtime evaluation form AND numerics are a MATCHED PAIR** —
  never ship one without the other (~1162-minute-class error). (§1.7)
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
  freshness gate passes. (§1.16)
- **A fit-window edge phase-locked to the lattice masquerades as physics** —
  check the edge/interior split before believing a phase-binned feature. (§1.17)
- **A structural list has ONE home** — grep for the literal list; a registry key
  carrying a "kept for X" exception IS the stale value. (§1.18)
- **The records run on the EMBEDDED coefficients, not the JSON** — after ANY
  fitter write: `constants:generate` FIRST, then the records. (§1.19)
- **A comb on H-divisors cannot carry a secular drift** — a timeline is the
  integral of the published rate of date, never a comb; `13/H`, `H/13`,
  `N·(H/H₀)²` in a physics formula stand in for 1/T_p(t); a tolerance wide
  enough to pass a known gap cannot see it closing. (§1.20)
- **A number a doc cannot reproduce from an artifact gets written BY the
  script** (`npm run docs:tables`). (§1.21)
- **Two precession rates, two uses — name which one a line carries** (p₀ for
  the tropical year and the climatic-precession lines, ψ̇ᵢₙ for the obliquity
  family); a RECORD sees the pole rate's WINDOW MEAN, not the J2000 instant;
  derive line rates from the shipped configuration. (§1.22)
- **Run a fitter at its own fit commit before blaming the engine** — a fit's
  commit carries the fitter, its seed and its bounds. (§1.23)
- **A generator stopped between its two writes leaves a VALID-LOOKING artifact**
  the freshness gate cannot see — diff the artifact's KEYS against HEAD before a
  cascade. (§1.24)
- **"Placed by the engine every frame" does not cover what was aligned ONCE at
  init** — grep the top-level `matrixWorld` readers before deleting a pose; and
  a WORLD rotation set against an ancestor's pose is valid only until that
  ancestor moves — pose ancestors first, in ONE pass (a 10-Hz updater moving a
  parent of an engine-placed child read 1.3e-8 on Saturn's pole). (§1.25)
- **A precession CONSTANT is not a precession RATE** — the composed law scales
  the constant α(t); the rate is α(t)·cos ε̄(t) on the cited mean obliquity of
  date; and at a series seam the pole continues through n̂, never through its
  mean plane. (§1.26)
- **A mean series is anchored on its OWN mean, never on an osculating snapshot**
  — the snapshot's wobble phase comes back out as a "measured constant"; and a
  moving average of a rotating, curving vector is taken in the co-rotating
  frame as a local quadratic — a Cartesian boxcar is biased at every node
  (2.2e-6 + 1.1e-6 in e, −24″ in ϖ at 1 kyr). The swap gate is the external
  referee's sd on the whole span. (§1.27)
- **A frame term is attributed to the frame and carried by ONE function on
  every of-date longitude alike** — frozen inside a channel exponent it rides
  the wrong carrier, and a difference of two of-date longitudes is physical
  only when both carry the same frame term (M′ and F inherited L′'s pFix:
  2.5° at 10 kyr, 39° at −1 Myr, unseen by the ±3-kyr gates). (§1.28)
- **An integration step is chosen against the shortest period IN THE DOMAIN,
  not at the anchor** — the spin walk's fixed 250 yr was converged over ±1 Myr
  and 318″ wrong at 100 Ma, ε collapsed at 4 Ga (T_p 25,772 → 598 yr); the
  schedule has ONE home and is gated against a finer walk at the deep ages.
  A walk pure in its state can be BANKED (its stored state + the rule
  reproduces the next state bit-for-bit); a walk with an accumulator cannot —
  banking it ships two models. A seat helps a POINT read, never a cumulative
  integral; to bank a cumulative table give it a SEGMENTED association in
  both paths (prefix + within-segment sum), so bank and no-bank are
  bit-identical by construction — never a tolerance between them. (§1.29)
- **A fitted line cluster is never extrapolated beyond its window** — the GIA
  channel's post-MPT set scored R² −26 on the older LR04 windows and oscillated
  at ±7e-4 at random phase for the whole deep past; window each regime (C¹
  joins), carry no orbital term where no proxy exists, and reference a deep
  baseline to TODAY's state, never to a window mean (the Antarctic-only era
  read as more ice than today). The deep obliquity VALUE is 450″ per 1e-6 of
  the precession constant at 100 Ma — a band, never a value. (§1.30)
- **A clock has ONE age axis** — the certified Sun's ΔT read its age off a
  linear 365.2422-d year count while the Moon, the frame and the scene bridge
  read the calendar year: 2.14e-5 of the span apart, 1.2 s of TT at −3000 and
  1.9 days at −1 Myr, a Sun on its own clock that every deep gate on that axis
  called exact. Name the axis of every bridge; gate a tier's clock against
  ANOTHER tier's events, never its own (`scene-year-lengths` deep rows). The
  browser's eclipse tier kept a civil-label ΔT of its own until plan 27 step F
  — the Earth-focused light read the Sun's longitude through it: the Moon
  beside a focused Earth lit from a random direction at deep time (168° at
  −10 Myr), exact in the era. And the lunar series read the cited distance
  history at the SI-linear age, 95 kyr past the engine age at the genesis —
  across the history's end inside the navigable domain, where the getter's
  fallback hid the refusal behind a constant (the eclipse tier's Moon at
  366,681 km, the rendered one at 37,834; the umbra ring 49° off). (§1.31)
- **An artifact that reads the coefficients it feeds is a LOOP** — the T1
  pole rate read the climate coefficients through α(t) in the torque rate's
  LOD and fed the lines those coefficients are fitted on: three recorded
  values on identical declared inputs, each a different embed, gain 0.013 per
  pass and a by-hand ΔT re-close per pass. A whole-file hash never settles, so
  the loop is cut at the SOURCE: record the quantity at its physical
  precision (1e-9 ″/yr against a window edge worth 8e-6), and pin ONE BLAS
  thread in a fitting script (1 vs 16 threads: 1e-14 on identical inputs). (§1.32)
- **A scene has ONE navigable domain** — the position tables (±500 Myr), the
  lunar bank (±600 Myr) and the spin bank (−4,425/+1,000 Myr) had three edges:
  beyond the first the JD round trip did not close (817 kyr at −2 Gyr — a jump
  "to an eclipse" showed a random phase), beyond the second a jump integrated ε
  for 8 min. ONE home `time/navigable-domain`, every deep table built or
  banked to it. Also found there: a line–sphere root taken without its sign
  (a solar umbra on the sunlit face at every lunar eclipse) and a(t)/a₀
  applied twice to the rendered Moon (14 % at −2 Gyr). Attribute a
  screenshot's feature by headless reproduction, never by eye. (§1.33)
- **A drawn body and its certified ground point share ONE rotation angle** —
  the scene spun the Earth by turns per tropical year of date plus a fitted
  phase anchor, the tier mapped the umbra with its GMST (linear in UT + the
  IAU T²): 0.008° apart in the era, 95° at −2 Gyr (the ring 95° from the
  shadow). The spin IS the tier's `gmstDegAtJD`; the gate reads it at an
  epoch the calibration never saw. The T² term is a polynomial in deep time —
  its bounded twin (the model's accumulated precession in RA) is an open B
  entry. A "NASA-convention" point projected radially from the axis's closest
  approach is a different point from where the axis pierces (93° at γ 0.34). (§1.34)
- **The scene's deep labels are UT-axis labels, not ages** — the position
  table counts the UT day count in SI-day years while every physics read runs
  on TT = UT + ΔT, and deep ΔT is geological (341 Myr at the −2 Gyr label: the
  rendered Moon is the 1.66-Ga one; 1.34 Gyr at the edge, which shows 3.08 Ga;
  the genesis is outside the domain) — the solar-day-of-date integrand is the
  open design decision. **A seated walk is only as cheap as the farthest point
  asked for** — a tier's 1.25 × 1.25 growth passed the bank's deepest
  checkpoint and walked unseated (63 s at −2.9 Gyr, 0.06 s at −2.8); gate the
  DEEP end of every seat. A finder's step is the month OF DATE where the month
  is not the era's (0.9 d at the genesis). (§1.35)
- **The UT clock counts SOLAR days, and a bridge is solved on the instant it
  lands on** — the deep ΔT integrand divided by 86,400 (SI days per year) where
  the UT clock counts yearS/LOD solar days: 7 % low at 400 Ma, 73 % at the
  genesis; the bridge took ΔT at the UT count's label, 341 Myr from the TT age
  at −2 Gyr. ONE position table (`phase/deep-calendar`, SI days per tropical
  year of date, the shipped α — the α-reference pin moves the J2000 day 3.7 ms), the
  UT Julian Day its TT instant minus the FULL ΔT, the inverse a Newton solve
  (slope 86,400/LOD; the fixed point diverges beyond ~1 Gyr). A quantity with
  two fitted axes names both: `meanDeltaTSecondsAtAges(tMaRaw, tMaCorrections)`
  — the raw integral at the TT age, the era cycles at the civil year. A table
  of MEAN solar days per year is not the civil UT axis (24 s in 24 yr). A
  sampler asked for an age OUTSIDE the domain answers at the edge, never by
  walking there — unclamped, the spin walk ran unseated beyond the bank's
  deepest checkpoint (3.4–15 s per read, a 22-min post-landing stall from one
  windowed display row); the perihelion calendar's year-by-year walk
  (13 ms/Myr) is retired. A gate converts the axis it samples with the SAME
  bridge the tier under test reads — `scene-year-lengths` kept a civil-label
  ΔT of its own: 8.8 days and −2.9 s per year at ±1 Myr, invisible at the era
  rows. **A year COUNT is not an age** — the position's tropical-year count
  parts from the civil TT year by 0.055 % (2.4 Myr at the genesis, where the
  Moon's history moves 20 %: the ring 27 % from the placed Moon); every label
  that feeds a physics read is the ENGINE's year, the navigable domain is the
  engine's, the position table carries its own margin, and the scene lands on
  the edge from every entry. The domain's past edge is the cited history's
  last sample minus the integrators' margin (15 kyr: two 5-kyr walk nodes, a
  ±2.5-yr rate difference, the 0.5-yr epoch offset); the walk's 1-yr floor
  COLLAPSED ε there (23.16° → 0.0001° over the last 4 Myr: RK4 damps the
  perpendicular component ~θ⁶/72 per step at 9 steps per cycle; the
  100-step integer tier still lost 30″ over the last 5 Myr) — 300 steps
  per cycle wherever T_p < 1,000 yr, on binary fractions to 1/32 yr, the
  fallback the smallest step; a convergence test starts from a state the
  integrator has not
  already destroyed (the first test, from a collapsed state, read 0.0000″
  at every step); a convergence row reads ε as the CONE ANGLE against the
  orbit normal of date, never against the J2000 pole (which mixes in the
  phase), and at the genesis gates the mean rate — the phase after 25,000
  cycles moves 1.4° per 0.17″ of ε and is not certifiable; a sub-year step
  needs a denser seat — where the walk steps ≤ 2 yr the bank records every
  5-kyr grid node (one 250-kyr segment at 1/32 yr is 8 M steps, a ±10-Myr
  panel scan 320 M), plus the edge itself, and the seat is the nearest
  recorded state by binary search, not a spacing multiple. A bank's limit is
  measured from J2000, never from its own fine edge (one segment past the
  domain: a 2.9-h walk ending in a null), and a segment keeps the cells
  before its first undefined one — a sticky "side undefined" flag is a
  visit-order dependence. An integral called per read is re-integrated per
  read: the channel-rate integral walked 4.4 Gyr of Simpson on EVERY Moon
  read at the edge (11.5 s per repeat landing with both banks seated) — a
  cumulative integral rides a segmented table, the era form verbatim inside
  its window, and a perf row measures the REPEAT landing. (§1.36)
- **An integrand's year is its AXIS's year, an integrand's age is the age of
  the INSTANT, and a calendar label is not an age** — three more axes inside
  the one deep clock, each invisible to every gate that read the clock against
  itself: the raw ΔT integrand counted solar days per TROPICAL year on an age
  axis of JULIAN years (0.53 s at −1000, 8.3 % of the UT day at the genesis:
  5.98 h for 5.51); the position table read its integrand at the COUNT as if
  it were the age (364.94 SI days per count year at the edge where the
  tropical year is 328.74); the bridge read the raw integral's age off the
  civil year, which is GREGORIAN ahead of today (20 kyr of age at +990 Myr).
  Gate a clock's DERIVATIVES against the chain (`deep-clock-axes.js`: the UT
  day ≡ LOD, the count year ≡ the tropical year of date), and take a
  difference of Julian Days over a span with room — 10¹⁰ days carry 10⁻⁵ d of
  granularity, a one-year span read as a fourth finding. **A tolerance per
  cell adds up**: an accepted residual of a few units in the last place per
  cell is systematic — 0.9 days over 443,000 cells; accept an exact fixed
  point at depth. **A gate's check must exercise what it names**: the bank's
  seat-and-resume loop seeded the new section with enough prefixes that
  nothing resumed — try a generator's write path on a SHORT span before its
  2-hour run. (§1.37)
- **A measured family is shown only inside its window** — the Predictions
  panel read the one-source years at every age where the package publishes
  them inside ±2 Myr only: 384.6 SI days and −19.6 yr of precession at the
  genesis for the law's 328.2 and 8.92, beside a Planet Info column that
  carried the law. The scene's year evaluator carries the package's window rule
  in ONE place; a windowed row outside its window reads "—" with the window in
  its hover, never a number; the gate reads the panel's live fields against
  the Node model at the same engine year — which is the TT Julian year of the
  instant, never the position-count year the UT bridge returns (25 kyr apart
  at 400 Ma, 2.6 Myr at the genesis). A time step captured as a fraction of
  the position's year COUNT shrinks with the tropical year of date — "1 hour"
  was 53.9 min at the genesis; a step is converted to the epoch's position
  units at use, so every option is the SI duration its label names. (§1.38)
- **A cumulative integral has TWO axes — the time it counts over and the age
  it reads its integrand at** — the lunar arguments counted months in SI-year
  ticks (right) and read the month history at the tick count as if it were
  Julian years (94.7 kyr too old at the genesis, past the cited history): the
  counts went null within 80 kyr of the edge and the arguments fell back to
  the J2000 polynomial — a Moon at 39,700 km orbiting in 27 SI days, found by
  the owner timing one round against the month row plan 30 had just made
  honest. A fallback that keeps a surface plausible hides a refusal better
  than a dash; gate the RATE of a rendered body against its period of date at
  the domain's edges. (§1.39)
- **A label is written on ONE clock in ONE format, and a year unit is a unit
  OF DATE** — the Date/Time fields handed over from the UT day to the TT
  instant's civil date at ±3,000 yr, silently, mid-year, by two predicates: a
  one-year typed step at −1000 turned the globe 106° (ΔT 7.08 h × 15°/h), 140°
  at +5000. A UT label had failed at depth before only because the civil
  calendar attaches 365.25 of TODAY's days to a year — a civil year on the deep
  day count is a day count in disguise (6.76 "Gyr" at the 4.43-Ga edge, 53 %
  over the age) — so the Date stays the civil calendar on UT everywhere, said
  to count days far back, and a second field counts the year OF DATE (the
  orbit from the calendar year 2000: the TT age to 6e-5 at 400 Ma, 5.9e-4 at
  the edge) with the solar day of date in it; the age in uniform time is its
  own read-only row and the registry's triple (4.429 Gyr TT, 4.432 G orbits,
  2.471 T solar days). A first build put the orbit count INTO the Date field
  beyond the seam as a second format — less clear to the owner, and its
  whole-year Step added years of POSITION (36,524.22 solar days per 100: the
  0.22 day turned the globe 79° per step where the civil step keeps the time
  of day). Every label is read off ONE instant rounded to the second, or to
  the double's grain where that is coarser (a 24:00:00 carried a day early
  through the field round trip; a typed day 172 read back as 171 at
  −2.46 Gyr); a test hook and a preset jump take the handler's guard (every
  hook-typed measurement carried a second ΔT; the genesis button re-landed
  126 s off its own label); a step rewrites its strings itself (two clicks in
  one frame stepped the same Date twice); the per-year solves run in the
  ORBIT year where a calendar year holds 0.9 orbits. (§1.40)
- **A residual's SPECTRUM is a gate the tolerances cannot replace** — plan 32
  read every residual series against its external record through one harness
  (doc 112, `data/residual-spectrum-sweep.json`): no line without external
  physics stands anywhere, and three stood INSIDE the instruments. A referee
  sampled every 10 days and interpolated with a cubic across its own 29.5-d
  barycentre wobble gave every cardinal series a 0.5-min line at 2.715 yr (the
  Moon's elongation aliased by the yearly sampling) — the gate's, not the
  Sun's: take the known oscillation out before interpolating (the crossing
  finder has ONE home, `tools/lib/horizons-crossing.js`, since the follow-up —
  the gate's cardinal sd 1.01 → 0.90 min). The lunar canon
  residual's 7-min line at 3.617 yr was the twelfth harmonic of F under
  full-moon sampling — a residual LINEAR in the node distance, i.e. an EVENT
  DEFINITION (the finder's opposition against the canon's greatest eclipse;
  83 % of the variance): name the convention on both sides before reading a
  residual, and read a smooth function of a sampled argument as that argument's
  high harmonic. Fixing it exposed a second cancellation: the shadow carried
  Chauvenet's ×1.02 where the canon uses Danjon's 1/85 — hidden by the 0.5 %
  the opposition's |β| overstates the least distance (99.49 % type agreement
  either way; the canon's rule ships: tight recall 82 → 98 %, the 1600–2200
  dynamical residual 9.8 → 0.9 min). The Sun's Σk ≠ 0 planetary arguments drift 0.51° per century
  outside their fit window and its barycentre term lacks the D ± M′ sidebands
  (0.43″, 0.18″) — §1.15 measured (the sidebands were the lunar equation's
  own: derived since on the model's Moon, ≤ 0.04″; the drift read per
  COMPOSED family is family-specific, 0.18–0.58°/cy per unit Σk — not a
  frame rate, not the carriers — and stays recorded). UNDER the definition term one line stood
  with physics the instruments do not supply: a 5-min full-moon-cycle pair a
  probe had missed because its grid stopped short of the line, and the one-term
  node regression had half-absorbed (sin 2F correlates with sin M′ under
  eclipse sampling: slope −25.9 for the geometry's −29.6; the five-term fit
  reads −29.4); its sin M′ part was the offset's own remaining form and left
  with the instant, its cos M′ part (1.7 min over the span, 5.7 min at −1500)
  is a phase of M′: the model's lunar perigee and node match the
  Meeus/ELP polynomials in T² and carry 0.13 / 0.20 of their T³ tails, the
  model's M′ 0.54° ahead at −1500 (Meeus Ch. 49 as the third instrument, by
  era) — doc 66's "predicted-ë-vs-secular-ë" drift measured: ϖ and Ω ride
  the e channel's own ë (a seventh of the secular-theory ë), L′ alone carries
  the secular completion. One series, named physics — L′'s completion
  extended to ϖ and Ω (`apsidalNodalSecularCompletion`: one carrier scaled
  by K_W/K_PL and K_N/K_PL, the bundle's "not consumed" Taylor check having
  predicted the drift at 97 %; M′ within 0.04° of the polynomial over
  ±3 kyr since), never a polynomial; a doc's hand-written drift row
  was stale by 3×. Harness rules: time-order a series before
  its lag-one correlation; trigonometry once per frequency, not per surrogate;
  ρ ≈ 1 at a dense cadence means "n cycles seen", never a significance; a bare
  `createModel()` has no banked series; a null names its grid's extent; a
  regressor shared with the sampling is fitted jointly and read against the
  prediction. (§1.41)
- **A ring near the equator does not precess the spin about the ecliptic
  pole** — the composed law's lunar term carried the Moon's torque at full
  strength on the ecliptic at every epoch; inside the Laplace radius (8.4 R⊕
  today, 15 R⊕ at the cited history's end on the hydrostatic J₂ ∝ ω²) the
  lunar orbit precesses about the equator and the term shuts off: the edge
  clock is the COUPLED spin–orbit precession, ~2,000 yr, not the law's 9 and
  not the solar-only 17,600 (the Moon's orbit still transmits the Sun's torque
  on it); the lunar term carries R(t) (ONE home `earth/laplace-plane`), 1 at
  J2000, > 1 % only inside 3.6 Ga. The third law must hold EXACTLY inside the
  coupled solve (a 2.4 % convention gap between the p_A-anchored lunar term
  and the direct J₂ coefficient moved the clock 9 %, since the internal pair
  is 180× the solar torque there) — the regime is a normalised SHAPE, the
  anchor stays p_A. The free inclination to the Laplace plane is DERIVED on
  the cited distance (sin i_L ∝ a^{−1/2}, the κ = 1/4 twin the band; 9–16° at
  the edge), the inclination problem named open; the node and perigee of date
  carry the oblateness term (3.2 / 1.7 yr at the edge). Farhat's own precession
  column is the ecliptic form — a cross-check, never this regime's referee.
  A solve inside a rate is paid by every integrator that reads the rate
  (the deep calendar 19 s, the genesis landing 10.8 s for 3.1): the slow
  geometry rides a FIXED 20-kyr grid built on demand under the α-reference
  pin (rule R2 — the GIA wobble reaches R at 2e-7), the fast solar
  modulation stays live, the direct solve is the gate's instrument. The
  lunar LATITUDE of date is §1.43; the drawn plane and the scene's deep
  obliquity are A2's browser part. (§1.42)
- **A fitted constant that IS a plane's tilt rides the plane** — Meeus's
  "flattening" latitude term (−2235 µ° sin L′, 8.05″) is the Laplace
  plane's J2000 tilt (the coupled solve reads 8.30″ and its e·θ sideband
  126.6 µ° for Meeus's 127, nothing fitted); the series evaluates in the
  Moon's mean plane and composes into the ecliptic by the exact rotation
  by 2235 µ° × θ(t)/θ(0) (ONE home `moon/plane-of-date.cjs`; 11.8° at the
  edge), every F-odd amplitude ∝ sin i_L(t), the 2F families ∝ tan²(i_L/2).
  The era moves by the sidebands Meeus truncated (0.107″ rms) — confirmed
  against Horizons (the β scatter drops by exactly that quadrature) —
  while re-applying the rotation's longitude share DOUBLE-COUNTS the first
  order the fitted longitude already holds (λ 2.809 → 2.824″): remove the
  anchor's first order before rotating. The finder was certified WITHOUT
  the tilt; it is re-certified on the composition. Derive a quoted rate
  from the shipped function (a by-hand 2.5e-7 °/yr was 2.6e-10). (§1.43)
- **A scene draws ONE tilt** — the Moon's drawn orbit plane rides the
  series' plane (the stack's base is the Laplace plane of date, the
  container's tilt the free inclination of date; ONE home
  `moon/plane-of-date` owns the anchor), and the Earth's drawn axis follows
  the API's rule beyond the hybrid's ±10 Myr (ONE home
  `earth/scene-obliquity`): the hybrid carries no tidal evolution of its
  mean (23.2–23.4° at every age) where the cited mean reads 11.9° at the
  edge, so the drawn tilt there is the CITED mean carrying the hybrid's
  wobble about its beat mean, handed over C¹ across the 10 Myr past the
  domain's edge (0.15° apart at the seam). The eclipse tier's ground mapping
  reads the same rule (the certified ground point sits where the drawn axis
  puts it); the lunar arguments' carrier, the stellar day's projection and
  the perihelion RA rows keep the HYBRID (the carrier read the scene ε for
  one build: the −400 Myr Moon moved 0.76 % of its distance). The besselian
  read its of-date quantities at the SI-linear LABEL year and the umbra cap
  rebuilt its Sun with ε at a Julian count on the UT day count — 1.3 and
  2.3 Gyr from the genesis instant; flat quantities hid both, the cited
  obliquity put the cap's footprint 54° from the tier's point beside the
  Moon's real shadow (the owner's screenshot): a year axis is tested where
  its quantities are not flat, and the gate reads the drawn geometry's two
  points, never one of them. A deep read at a NEW age is a seat on the
  nearest bank checkpoint and a walk (20–30 ms per region), not a lookup:
  the rule's beat band rides a lazy 1-Myr node table in the one home, never
  a per-frame instrument (30 ms per new year; the Obliquity Earth tab's 480
  points 14–23 s). Three twins read each rule; the epoch gate reads
  the drawn ε, the ring's two normals and the cap's two points against the
  Node model at −400 Myr, the edge and the genesis eclipse. (§1.44)
- **A fitted series carries its small parameters at the epoch it was fitted** —
  Meeus's lunar tables are Hill–Brown theory summed at J2000; the series rode
  e_E of date (the E factor) and sin i_L of date (§1.43) while the m = n_S/n_M
  family — the evection ∝ m·e_M, the variation ∝ m², the annual equation
  ∝ m·e_E, the parallactic ∝ m·a/a′, every solar sideband — sat at J2000
  (×0.0331 at the edge): 8.8 min of syzygy instant at 400 Ma, 26.5 at
  2.46 Ga, 3.6 at the edge, 0.13° of latitude there. A term's lowest power of
  each small parameter follows from its ARGUMENT (the characteristic:
  m^(|k_D| − |k_M′|), ≥ m¹ for any solar term) and the assignment is TESTED
  on the fitted amplitudes themselves (divided by their small parameters the
  six named inequalities read Brown's coefficients; a wrong power reads 13×
  off); shipped as the leading order in ONE home
  `moon/solar-perturbation-scales` on the chain's own J2000-normalised
  ratios, injected by the three twins, its higher-order limit stated (≤ 7 %
  of a term at 2.46 Ga). An era change at the double's grain (1e-6″ of RA,
  10 µs of a cardinal instant) is invisible to every tolerance gate and
  fails every ulp-exact one — the CSV, the fixtures, the campaigns: re-base
  with the reason, never widen. (§1.45)
- **The clock's grain is the eclipse instant's, and a leash is in the axis's
  unit** — the eclipse formula of date (`eclipse/formula.cjs`, the finders'
  condition in closed form; the finders classify with its geometry, moved
  verbatim: every fixture stood) agrees with the finders to 0.3 s in the era
  and to the UT Julian Day's ulp at depth (3 s at 400 Ma, 17 s at −2 Gyr); at
  the genesis edge the bridge's residual f = TT − ΔT/86400 − UT, three
  1e12-day numbers, cannot be evaluated below ~1e-3 d, so the TT of a UT
  instant jitters non-monotonically by a few ulps: 0.4° of lunar longitude,
  ~3 min of syzygy, ~1 h of greatest eclipse, a limit-grazing type the
  INSTANT's — the edge's eclipses (the registry's genesis one included) are
  reproducible to that, never beyond; a walk there carries the grain (floor,
  acceptance and stencils in ulp, a bisection fallback, the division guarded).
  A slope measured over one degree of elongation read 68 for 397 (one degree
  is four ulp) — the slope is the analytic rate of date, 360/P_syn per UT day;
  a half-month leash written as the SI month TIMES the solar day of date
  (0.1 UT d for 1.97) refused every syzygy whose correction passed 9°, and a
  deep window of "14 months" in SI days was 3 months of UT — §1.36's class; a
  refused syzygy is skipped, never the end of a search. A record quoting the
  pair with the smallest shift is not the shortest pair — pin both. The
  formula run over the full canon span reproduces the finder's recall and
  matches it on every event (median 0.001 s); the API serves it on `/moon`.
  **A prose-length Planet Info value is a `wide` row** — the grid's `auto`
  value column beside a `minmax(0,1fr)` label column let one 75-character
  value collapse EVERY label in the tab to two letters. (§1.46)
- **A backdrop has a frame and a provenance — measure it against the
  catalogue it shares the sky with** — the Milky Way dome was half a band on
  a pole-in-band projection with no provenance, added with no rotation (its
  bulge 2.7°, its plane 14–30° from the sky); the dome is now a DERIVED
  star-suppressed copy of ESO's Galactic-frame panorama (`build-sky-dome.js`,
  the recipe and licence in its static manifest), rotated through the SAME
  frame the catalogues sit on (ONE home `sky/galactic-frame`), the texture
  mirrored for the inside view — a photographed star would stay put while
  its catalogue sprite moves; a fit is trusted at the sample count it has;
  the handedness check is the Magellanic Clouds in one fitted frame. (§1.47)
- **A sky is a catalogue with a clock, and a referee's model is named before
  its tolerance** — the 310 fixed sprites and the 100,000 random points are
  ONE catalogue (Hipparcos-2 to V 8, Gaia DR3 / Pulkovo radial velocities,
  the BSC designations, the IAU names; every source pinned by a CANONICAL
  hash — rows sorted, header dates dropped), moved as r₀ + v·Δt in the
  ENGINE year (ONE home `src/sky-of-date.js`), the shapes' recognisability
  the RMS change of their PAIRWISE separations (rotation-invariant: no
  best-fit rotation needed); the astropy referee's rigorous space motion
  differs from the straight line by a light-time geometry on the transverse
  path (0.4″ at 100 kyr for Sirius, 59″ for Groombridge 1830 — zero without
  proper motion, unchanged by the radial velocity, ×10 at ×10 the distance),
  every simple correction ENLARGED the gap, so it is pinned per star and
  named open, never absorbed. A landing hook takes the Year of date's
  STRING; a number lands nowhere. **Beyond ±1 Myr the catalogue hands over
  to a statistically equivalent sky, never to black and never to today's
  stars frozen** (each star keeps its magnitude and Galactic latitude, takes
  a seeded longitude per 100-Myr cell — an illustration, said so); **the sky
  is a backdrop at infinity** (one group on the camera's position, drawn
  first without depth writes — the former random points survived a zoom-out
  only by their 10⁶-unit radius); **the Milky Way turns with the Sun's
  Galactic orbit** (216 Myr on McMillan 2017, ONE home `sky/galactic-frame`,
  the phase today's direction — the one free choice, named). A pose handed
  to a module 90 lines before its `const` is a TDZ that kills every browser
  row. **The stars sit at their MEASURED distances, in their own render
  pass** (a sky scene with a 10¹³-unit camera on the main camera's pose —
  a `scene.background` colour FORCES a clear and wipes a pass drawn before
  it; the Sun is a star too once the main camera's far plane is passed; the
  zoom-out stops at the catalogue's reach); **a distance fallback is a
  prior on the measurement, never a photometric guess** — the main-sequence
  placement put every distant giant within 50 pc, an orange clump the 3-D
  view showed at once; the EDSD posterior mode keeps them far. **An
  opacity enters an additive sprite's light ONCE, and a handover is per
  star** — colour × alpha both scaled drew a quarter of the light at the
  cross-fade's midpoint, and a tier-wide cross-fade halves every star
  there ("empty at 1.1 Myr"); each star hands over at its own seeded moment,
  its twin appearing as it leaves, so the sky never thins. **A star's path
  beyond 1 Myr is its Galactic orbit, and a perturbation series is gated
  against the potential's exact integrator** (plan 28 §D, ONE home
  `sky/galactic-orbits`): Hill's epicycle about the LSR was WORSE than the
  straight line at 1.3 Myr (the Sun's own 640-pc excursion), the epicycle
  about each body's own guiding centre needed the azimuth exact and the
  radius to second order, and its floor is still third order in amplitude
  (Sirius 9.7″ at 100 kyr) while it breaks outright for the high-velocity
  stars a naked-eye catalogue holds (Arcturus 118° at 10 kyr) — so the
  named catalogue is INTEGRATED (RK4 on cached 5-Myr nodes, pure in the
  year), the 400,000 arriving stars (Gaia DR3 within 1.5 kpc that ever reach
  V 8, their amplitudes ≤ 15 % of R₀) ride the closed form, Gliese 710's
  published encounter is the physical referee, and an integration is CLAMPED
  at the handover's end (a genesis landing integrated 880 nodes of 41,000
  stars — a minute of stale positions every later row read). An archive's
  synchronous stream is cut at 60 s on a row boundary: verify a chunk
  against the archive's own COUNT, never by its last line. **The dev build
  is another bundler mode — test it too**: Parcel's dev build split the
  worker's modules into a shared bundle the worker never loaded, the worker
  died and every zero-filled sprite sat at the origin (the owner saw no
  stars while every gate on the production build was green) — sprites
  start at the epoch's positions, a silent worker hands over to the main
  thread, `disableSharedBundles` keeps the worker's bundle whole. **The
  IAU boundaries are B1875 COORDINATE LINES, solved on the ecliptic OF
  DATE** (ONE home `sky/ecliptic-constellations`, Roman 1987's table an
  input): thirteen longitudes shifted by the precession of the equinox
  were exact only on the J2000 ecliptic; the tilted ecliptic of date
  grazes Cetus by ±10 kyr and Orion by +10 kyr. **A referee's frame is
  named before its tolerance, and `separation()` cannot see a frame term**
  — astropy's `get_constellation` goes through a geocentric frame and
  carries 20.5″ of annual aberration (every NAME agrees; the boundary sits
  up to 21″ off, pinned at 25″); the first check transformed the other
  frame first and read 0.00″ — compare the two frames' coordinates
  directly. **A referee's two terms can cancel — decompose its model with
  its own library before adding a term**: ERFA's space motion is the
  inertial velocity (the catalogue's observed rates through Stumpff's
  factors, ~v_r/c) placed at the emission instant; the two terms are the
  same size with opposite signs (96″ and 43″ for Groombridge 1830 at
  100 kyr, the net 52″), so either alone enlarged the gap; the one home
  carries the factors, the scene draws the GEOMETRIC place and is held to
  1″ / 10″ of it for every star, the light-time term recorded beside.
  **A dead star's twin is the next generation** (born in a seeded place at
  its latitude; 3,192 catalogue stars live under 60 Myr). **A prefetched
  node is the landing's node bit for bit**, the cache bounded by eviction
  that rebuilds from the neighbour. **A lazy sampler keyed by tier is keyed
  by DIRECTION too** — one `'deep'` key let a future landing replace the
  past sampler and the next past landing threw. **A renderer with a one-shot
  flag and a clearing step is called ONCE per frame, over every scene** — a
  second label call per frame found the flag consumed: every planet label
  gone, the star names kept. **A name belongs to the star, a shape to the
  chance alignment** — the names stay while the stars are drawn. **The
  band's end for a star of ≳ 8 M☉ is a supernova flash, an ILLUSTRATION on
  the band's instant** (ONE home `sky/supernova`: the II-P peak at the
  star's distance; the folder's jump lands on the peak and faces it; never
  a date — the band knows brightness, not age). (§1.48)
- **The Moon's axial tilt of date is a Cassini state, not a composition —
  and a frozen figure cannot hold the early Moon** — the scene composed the
  J2000 state (1.54° + 5.15°) at every age; Ward's relation on the regime's
  node rate, free inclination and mean motion of date (ONE home
  `moon/cassini-state`) reads under 1° to the orbit in the first ~100 Myr,
  27° at 33.5 R⊕ (4.15 Ga, Ward's 34 reproduced), a fall to ~50° in state 2,
  6.7° only inside the last ~2.5 Gyr; today's figure frozen at every age
  holds no low state inside 7 R⊕, so the early figure is hydrostatic (∝ a⁻³
  inside 15 R⊕) — test a cited relation at the edge before adopting its
  literature assumption. Anchored on the measured J2000 composition
  (ratio 0.996), a labelled band, never a dated event. **The Moon's origin
  is a tour chapter on its own scenario clock, never a computation** — a
  keyframed sequence whose times and extents are the cited runs' (Canup
  2004; Ida, Canup & Stewart 1997; Kokubo, Ida & Makino 2000), the particle
  positions a seeded sketch said so on the card, ONE home
  `src/moon-origin-chapter.js`; the simulator's instant stays on the
  genesis edge (the UT axis is gated unmoved), the scene's Moon hidden
  while the chapter draws its own; the only derived content is the
  hand-off, ONE home `moon/early-recession` (the input's own law read off
  its first segment inside the domain: the Roche zone to the first sample
  in ~1e5 yr, a 16-fold band; a 5.1-h day at the first station, 3.8 R⊕ —
  the CITED accretion distance, 1.2–1.4 Roche radii, never the Roche limit
  itself — by the chain's OWN LOD form, the hand-over day ≡ the chain's at
  the edge), browser ≡ Node to
  1e-9. A skip to a phase's end hands the tour over on the next tick — a
  reader holds the tour paused. **A point size is in scene units and
  ignores the group's scale** — 0.06 was 14 Earth radii per sprite, 3,000
  of them additive (the owner's "a lot of performance"); size in R, wake
  the idle loop by the chapter's own condition, not the label flag. **A
  stage is reviewed by headless screenshots of every phase** — the focus
  follow re-centres the Earth every frame, so the chapter's one staging
  parameter is its yaw about the orbit normal; Theia's approach is the
  exact parabola of infall from rest (v_imp ≈ v_esc is why Theia shares
  the Earth's orbit), checked by hand at the contact point. (§1.49)
- **A documented band is re-read at its SOURCE before it is explained** —
  the paleo gate's 7–9 % "Pangaea interval" was a ~5 R⊕ transcription error
  in three Wu 2024 Moon-distance rows (entered 2026-08-14), explained in
  three docs and on the website for three months while the rows' own LOD
  companions, tied to them by angular-momentum conservation, had been
  right all along; against the paper's published curve the model sits
  inside every band. The leg-2 rule protects the model from tuning, not
  the dossier from a typo: correct the referee's numbers, keep the
  predictions unmoved, say so; check conservation-tied rows against each
  other when entering them; a figure-read value names its reading
  precision. A referee's rows have ONE home too: the Genesis panel's own
  copy drew the error for a day after the gate's rows were corrected (grep
  for the literal, §1.18) — the panel twin is pinned by `test:literals`. (§1.50)
- **The sidereal angle is the hour angle of the clock's own mean Sun** — the
  tier's GMST was the IAU 1982 polynomial (T₀ + rate·d + 1.39656″·T² on a
  J2000-frozen rate: 270° mod 360 at −1 Myr, the last polynomial in deep
  time); it is Newcomb's definition on the model's own Sun table now,
  T₀ + 360°·d + [L(t) − L₀] at the engine year of the UT instant, because the
  UT axis counts solar days of date (the mean Sun on the meridian at UT
  noon at every age), its rate the published sidereal day of date. The
  frame referee is Guinot's NON-ROTATING ORIGIN transported on the model's
  frames of date (0.1″ of the IAU 2006 polynomial over the audit window,
  nothing fitted) — never ζ_A + z_A, whose T³ is the CIO locator. The era
  moves by a named CONVENTION gap (the mean Sun at the TT instant vs the
  IAU's UT1 argument, L̇·ΔT, plus 0.3″·T²: 25 s at −135, 2.4 min at −3000),
  below the ΔT record's resolution; gate `gmst-of-date.js`. **A year accessor
  carries its axis in its name**: the surface's `jdUTToYear` was the
  position-COUNT year, and the eclipse formula had read it as the engine
  year (25 kyr off at 400 Ma) — `time.engineYearFromJDUT` is the instant's
  year, `jdUTToPositionYear` the position's. (§1.51)
- **Two lists over one curve drift apart — a figure's markers are the ONE
  list, keyed, and a finder's edge margin is published beside it** — the
  forward figure's dates were quoted from a hand list on another selection
  rule (62 vs 58.5 kyr; two superlatives with no marker within 16 kyr), its
  labels collided at 47 px under a 100-px label, and the finder's ±16-kyr
  margin leaves the window's deepest trough (237 kyr, 1.71 ‰) unmarked while
  the prose called a marked one "the warmest"; ONE home
  `climate/forward-extrema`, the `climateForward*` keys, the labels on a row
  stagger, gate `test:climate-forward`. (§1.52)
- **A fit reads the EMBED and stamps the JSON** — the ΔT fit's residual runs
  through the chain, which reads the climate coefficients from the generated
  embed; a close on an intermediate embed verified on every declared input and
  did not reproduce from its own commit (the fitter is a fixed point: three
  passes bit-identical; swapping ONE undeclared file reproduces the previous
  close bit for bit). The fitter refuses to write unless `constants:generate`
  reports the embed ≡ its JSON. **And an age has ONE anchor**: the chain's
  age is Myr before J2000 = 2000.0 (Layer 0, the raw integral, the cycles'
  year, the fitter), but the scene-anchored readers and the UT↔TT bridge made
  theirs from the scene epoch 2000.5 in every twin, "a twins' convention" —
  every runtime ΔT read stood half a year deep against the fitted stack
  (9.3 s at −1000, 0.22 s at J2000), invisible to every gate that read the
  clock against itself and to the 300-km eclipse verdicts; the first fix,
  moving the chain's conversions to 2000.5, broke the J2000 LOD closure by
  1.8 µs — the registry's gate caught it. Anchor J2000 everywhere now, the J3
  past side closed, fitter ≡ runtime by construction; a manual node is never
  planned by propagation, and the planner breaks the graph's real loops
  deterministically, re-reading every node after the run. (§1.53)
- **A number on a page is not a source — a test's numbers are RECORDED by the
  instrument that measures them** — the website quoted the ΔT stack's
  withheld-era test (85 s against 94–307 s, 223 s with no correction) for
  weeks, the paper for a day, and the only source was doc 105's hand-recorded
  table of an earlier model state, never re-run (no artifact or script
  produced the numbers); run on the current model the fitter's own
  cross-validation hook reads 148.8 s for the full set against 113.7 s for the
  trend anchor alone and 131.1 s with no correction, with three of seven
  reduced sets better than the full one (34.5 s without Hallstatt). The
  ladder is a generator (`dt-stack-withheld-era.js`), the surfaces read its
  keys, and the stack's out-of-sample standing is stated as the open item it
  is. Before quoting a website number anywhere, find the artifact that made
  it; where there is none, make one. (§1.54)
- **A key that is right for a RATIO and wrong as an ABSOLUTE line is recorded,
  never quoted — and the record says why** — the REBOUND leg of the 405-kyr
  exponent keys its own beat period, 421.6 kyr (Newtonian point masses: no
  GR, no lunar quadrupole, no asteroids — W5's own Newtonian scope: the two
  Newtonian exponents agree, 1.160 vs 1.153, while the REAL system's is
  steeper — 1.262 ± 0.002 measured against a pre-registered 1.258, both missing
  terms scaling as M⁴, the 1 + 3f rule, doc 109 §14),
  where the banked series reads 407.3 over the same window and the surfaces
  say 405.6; five of its ten keys appear on
  no surface, and the reason stands in the artifact's `physics_scope`, doc 109
  §14 and the commit, so the gap is never read as an oversight. A layout
  change is accepted by MEASURING it against the previous PDF, not by its
  rationale (the `adjustbox` conversion moved one table of 27). (§1.55)
- **A pre-registered agreement rule that fails is a FINDING, recorded as such,
  and diagnosed from the outside in** — plan 42 made the 405-kyr exponents a
  generator's record (`w5-mass-exponents.js`: the engine's 1.153 had reached
  the registry as a typed constant, §1.54) and gave the real system's
  exponent a second integrator under a rule written first (|Δ| ≤ 0.01 → leg 3
  moves to the real slope). REBOUNDx reads 1.211 against the engine's 1.262,
  with the λ = 1 lines agreeing to 0.0006 ″/yr: the added forces scale as
  λ^4.00 on a two-body orbit and the engine's dumps read with REBOUND's
  extractor keep 1.044 for g₂, so neither the forces nor the reading; the
  engine's own twin shows the real system's g₂ wandering 0.018 ″/yr between
  4-Myr windows with no mass change (40× the Newtonian) — 0.24 of exponent,
  which W5's twin removes and REBOUND's central difference over separate
  runs cannot: R1 asked a resolution that instrument did not have, and the
  second integrator needs the ramp-and-twin protocol itself (measure an
  instrument's resolution on the quantity BEFORE writing its tolerance).
  The bound became a key (1.00 ± 0.069) where every surface had typed ±0.07.
  Plan 43 ran the ramp and the twin inside REBOUND and STOPPED on its own
  control rule (the Hann-read Newtonian ramp 0.018 from the central
  difference at 0.01): on ONE extractor the integrators agree to 0.007 on
  every exponent of both systems — the READING METHOD separated the records
  (NAFF − Hann 0.017 on the real beat), exposed differently by the two
  protocols. Plan 44 held the extractor fixed — REBOUND's runs dumped in the
  engine's format and read by the engine's own NAFF, the engine's dumps read
  by the Hann extractor, the 2 × 2 table integrator × extractor the record,
  the rule NAFF vs NAFF at 0.012 (0.007 + the two δ-spreads), the Hann cell
  reproducing the refused run within 0.002 or no write — and both systems
  AGREE (−0.006 / −0.004): the real system's exponent is TWO-source
  (1.258 ± 0.001 against 1.262 ± 0.002), leg 3 rides the real slope. A
  cross-integrator rule reads both through ONE extractor; an implementation
  check compares the same quantity on the same instrument. (§1.56)
- **A resolution rule is set on the axis it is read on, and a polynomial
  through p + 1 points is an interpolation** — plan 45's order scan (every
  planetary mass × ε at fixed GM☉; the quadratic fit per line in ε predicts
  the solar-mass exponent with no ramp, `w6-mass-order-scan.js`) STOPPED on
  its own R0: the beat's quadratic-vs-cubic spread read 0.023 / 0.015
  against 0.010 while three of the four lines were resolved (g₅ 0.8837 ±
  0.0038 against the ramp's 0.8827; the real system's g₂ outside its own
  spread, 1.0381 ± 0.0041 against 1.0455 — the pre-registered cross-term
  candidate) — a difference of two lines inherits each line's
  resolution times the line-to-beat ratio (2.4 and 1.4), and the cubic
  through four points has no residual to measure. The beat predictions
  (1.159 / 1.244 against the ramp's 1.153 / 1.262) are a record beside the
  ramp's, not a second route, R1/R2 undecided; what stood at its own
  resolution: the Newtonian intercepts vanish, the real system's g₂
  intercept IS the first-order added-rate shift (ratio 0.987), g₅'s
  second-order share 11.75 % by the planet-mass axis for W5's 11.7 % by the
  solar-mass axis. Plan 46 ran the scan at the resolution the rule asked
  for — seven ε points (the plan-45 cells reused under a SIDECAR-validated
  cache: the worker's source, the engine inputs' fingerprints, the cell's
  protocol; the pre-cache cells adopted once through the record's stamp),
  the cubic the prediction, the quartic its resolution, R0 on the LINES
  propagated to the beat — and R0 failed again, differently per system:
  the Newtonian at 0.013 (g₂'s spread × 2.38 + g₅'s × 1.38; its beat
  intercept failed R3 at 1.3 %), the real system at 0.58 because its g₂
  scatters 0.0038 ″/yr about the cubic across the cells (the Newtonian
  0.00017) — the real g₂'s WANDER between 4-Myr windows (0.018 ″/yr, 40×
  the Newtonian, the plan-42 follow-up), which only the ramp's twin
  removes — so the instrument's floor is the lines' wander, not the NAFF
  noise, and the remedy is a longer window per cell, not more points. A
  polynomial spread is a LOWER bound on a line's resolution (g₅'s cubic
  and quartic agree to 0.0008 and sit 0.003 below the ramp); a line is
  followed by its AMPLITUDE, never by a linear guess of its frequency
  (plan 45's follower picked a harmonic for g₆ at ε ≤ 0.75, whose second
  order is 3.6 % there — unseen because nothing read that line; the
  repaired follower moves no rule quantity, bit for bit); R6's two
  cross-term assignments agree to 1e-6 and sit inside the 0.25, so plan
  45's real-g₂ gap was the four-point resolution. And **a parameter the
  physics fixes is not a parameter**: the free intercept carries weight 4
  against the line's 0.9 in the exponent, so −0.0075 ″/yr of noise in
  the Newtonian g₅'s a₀ (0.2 % of the line) WAS the 0.003 gap; with a₀
  fixed at zero the Newtonian order argument reads the ramp on g₂, g₅ and
  the beat to 0.0003, the real system 0.024 below it — a POST-HOC reading
  on the same cells, recorded in the artifact, deciding nothing until
  pre-registered on fresh cells. Plan 47 pre-registered it and ran it on
  FRESH cells — the SECOND 4 Myr/ε window of the same trajectories
  (`--window 2`, its own record): R0 and R1 PASS for the Newtonian system
  (1.155 ± 0.002 against the ramp's 1.153; the wander between windows
  0.003), so the Newtonian benchmark's exponent is two-ROUTE; R0 fails for
  the real system (0.017: the real g₂'s wander, 0.005 of exponent between
  two windows, measured on the scan itself), so R2 is undecided and leg 3
  stays the ramp's two-source measurement. The free intercept of the real
  system moved 0.12 → 0.42 ″/yr between the two windows (R4 failed on the
  fresh cells): a quantity that is not stable between two windows of the
  same trajectories is not a measurement at that window length — fix it at
  the physics or lengthen the window. "Inside the spread" at a spread the
  rule rejected is not a pass — three times now (the real system's R2).
  (§1.57)
- **A rendered registry value is a STRING, and a render rule's inverse has ONE
  home** — the 25.42.0 sign rule moved 239 strings to the U+2212 minus and the
  browser epoch gate's `Number()` on the genesis eclipse JD read NaN: two red
  `browser` CI jobs beside a green `check` job (which does not run that tier),
  the deploy skipped twice, the site stale for twelve hours while the ledger
  said "deployed" — written from the push, not the run. Readers use
  `registryNumber` beside `typographicSign` in `tools/docs/model-values.mjs`;
  a render-rule change runs `npm run test:browser` before the push; "deployed"
  is read off `gh run list`. (§1.58)
- **A channel's SIGN is read against a published computation of the same
  observable, never off the prose that names its mechanism — and an anchor at
  one instant does not fix a cycle's amplitude** — the paper's GIA paragraphs,
  its LOD figure caption and the website said the day is LONGER at the glacial
  maxima (α rising with ice, the solid-Earth compensation) while the printed
  equation and the shipped channel make it SHORTER (the net load response;
  11.8–14.6 ms at the LGM, +23.3 ms at the Eemian on `createModel()`); the
  referee, Farhat, Laskar & Boué 2022's full-GIA δJ₂/J₂ (glacial peaks
  −0.11 %, the last interglacial +0.1 %), carries the shipped SIGN and 13× the
  shipped AMPLITUDE (0.032 % of J₂ peak-to-peak, the keyed 49-ms swing, against
  ~0.2 %) — both tied to the same observed J̇₂, which is a relaxation transient
  in the referee and a lagged proxy's slope in the channel. The three text
  sites move to the shipped sign (plan 48 phases 1–2); the amplitude is an
  open item (TODO B), the channel's form the question, never its gain
  (`tools/explore/gia-sign-referee.cjs`, hu plan 49). (§1.59)
- **A drawn object has the unit of its OWN scene, a scene centred on a body
  has that body at its origin, and a cap is computed on the field the camera
  has** — the Galaxy from outside (plan 50: a face-on map GENERATED from
  Reid 2019's arm fits and Bland-Hawthorn & Gerhard 2016's bulge, bar and
  disk, `build-galaxy-disk.js`, an illustration drawn at R₀ along the dome's
  triad and turned by the dome's own angle) broke the renderer's texture
  interpolation at 10¹² sky-scene units (one quad: the centre at a corner;
  32 × 32: a per-cell checkerboard — measured with a labelled checkerboard
  map) and lives in its OWN parsec-unit scene with its own camera, three
  passes while visible, one as before while not; the frame loop's copy of
  the Sun's scene position onto its root read 101 units as 101 pc (the
  centre 4.7′ off the dome's bulge: the twins' dot product 0.999999043,
  decomposed link by link); the cap's 15° field was the 60° fixed
  HORIZONTAL one's vertical on a square window — 60 kpc, measured on the
  probe's corners; and a pixel-sized sprite with a size floor carries
  CONSTANT light, so from outside the 41,000 catalogue stars stacked into
  a ball brighter than the Galactic centre — their light follows the
  inverse square beyond 1 kpc (`setDistanceDim`, the flashes exempt) on a
  marker floor; and a family of fits each extrapolated on its OWN pitch
  crossed where no data constrain it (Sgr–Car swept across three arms, the
  3-kpc and Norma arms drew as rings; the Local arm's dust lane darkened
  the Sun's own place) — a fit is drawn as fitted inside its range and
  continued by ONE common rule beyond it, the choice in `rendering`, the
  cited block unmoved. The look is constants set by screenshots. (§1.60)
- **A backdrop's fade takes only what belongs to the backdrop, and a
  cross-fade between two drawings needs BOTH their brightness scales** — the
  owner on plan 50: "only the Milky Way itself should fade; the surrounding
  galaxies should stay." The dome holds exactly three (the Magellanic Clouds,
  Andromeda); kept on the dome they would sit where they appear from the Sun
  after the camera has passed their distance. Plan 51: each a flat plane in
  the parsec-unit Galaxy scene at d·(l, b) through the frame's triad, cut
  from the dome's own panorama by its own recipe (`build-local-galaxies.js`,
  the cited distances in a STATIC manifest the scene reads — ONE home),
  facing the Sun, its opacity the DOME's fade (its light constant through
  it), its colour scale the dome's while the dome shows and the map's once
  the map is in (`LOCAL_GALAXY_BRIGHTNESS`: at the dome's 0.05 the LMC was a
  smudge beside the bright map); the panorama's longitude runs to the LEFT
  (measured on the three before the cut); the 25th-percentile background
  left the removed stars' grain as a grey disc — the median. **A
  photograph's object is cut at its MEASURED place, the plane placed at the
  cited one** (plan 52 Part A): the panorama is a mosaic whose objects sit
  2–4° from the ideal mapping away from the plane, not by one shift (the
  bulge 0.7°, the Clouds −2.5°, M31 −3.1° in l), so the formula-centred 6°
  box MISSED Andromeda ("I only see 2 clouds") — the generator measures each
  centroid, refuses on nothing found or > 5°, records the offset; Triangulum
  measured 3 of 255 above the sky and is not cut; Andromeda's gain 3 comes
  in with the map. (§1.61)
- **A map of measured positions is drawn where the photograph cannot show
  it — and said so** — the owner on plan 51: "why are there not more objects
  shown?" The halo is populated (68 dwarf galaxies, 205 globular clusters)
  and invisible to the eye. Plan 52 Part B: the Local Volume Database (Pace
  2025, v1.1.3, CC0; three files sha256-pinned) as ONE input
  (`import-galactic-companions.js` → `public/input/galactic-companions.json`:
  (l, b) through the triad, d from μ, r_h from r_h′, nothing else), drawn as
  ONE `THREE.Points` in the parsec-unit scene at d·(l, b), sized 2 r_h on a
  4-px floor and a 96-px cap, the opacity the MAP's fade, the Clouds (in
  both) drawn ONCE as the planes; gate `galactic-companions.js` recomputes
  every (l, b) by the CLASSICAL IAU rotation (0.04″ from the triad's) and
  reads three literature anchors — a disrupted dwarf's tolerance is its own
  size (Sagittarius 0.19° between two centres). (§1.62)
- **A scale on a frame scales everything mapped THROUGH that frame — a size
  is not a distance, and a skip rule names what it skips** — the "Planets
  Size Boost" lives on each body's `rotationAxis.scale` (the camera framing
  reads it there); the Moon override mapped its geocentric vector to world
  through `earth.rotationAxis.matrixWorld`, so the Earth–Moon DISTANCE took
  the Earth's factor (×250 at the slider's end, the Planet Info distance row
  with it; direction preserved, so no epoch gate saw it), and the Sun, with
  no `isNotPhysicalObject` flag, grew past 1 AU. The Moon's vector is
  divided by the frame's world scale before the matrix, the Sun skipped by
  identity; gate `size-boost` drives the slider through its own pane input
  (`ESSRT_BOOST_PLANT=1` expects the pre-fix values). (§1.63)

---

## Verification

`npm run check` is the enforced chain — lint, typecheck, `check:boundaries`
(the §2h licensing invariant), purity, `test:calendar` (the one-home
calendar/angle helpers against the legacy bodies), the layer gates
(`test:layer0`, `test:cited-history`, `test:laplace-regime` — the
Laplace-plane regime's anchor, era, limits, referees and edge rows —,
`test:solar-scales` — the lunar inequalities' m-family of date: the
characteristic's classical orders, Brown's coefficients on the fitted
amplitudes, the ratios at J2000 / 3 kyr / the edge —, `test:layer1`), `test:constants` (the
embed ≡ its sources), `test:counterfactual` (a changed input gives a changed,
reproducible result with its own hash), `test:planet-model` and `test:model`
(the planet model and `createModel()` ≡ the shipped Node derivation,
bit-exact), `test:sampler-purity` (values pure in `year`, visit-order
independent), `test:spin-channel`, `test:api` and `test:mcp` (the published
API and MCP server end to end), `test:fixtures` (the `tools/lib`
golden masters + the plan-06 baseline), `test:literals` (script.js literals vs
the JSON source of truth; the retired-input ratchet), `test:vocabulary` (the
retired-vocabulary RATCHET — the docs and READMEs, and since plan 16 the
code's comments and label strings; counts may only fall), `test:docs-fresh`, `check:artifacts` (generated
artifacts vs their recorded input hashes — fails naming the exact regeneration
command), `check:data` (every tracked dataset manifest-covered in
PROVENANCE.md), `check:surface-tiers` (every surface tier table — the Earth's,
the Moon's, Mercury's, Saturn's — ≡ its rasters' recorded hashes, contiguous
over the navigable domain, no orphan raster; the sky dome's STATIC manifest
≡ its derived file's hash and its source's licence record), `docs:values` / `docs:tables` (the script-written numbers in
docs), `values:package` (the published @essrt/model-values ≡ the live
registry, plus PLAUSIBILITY rows), `test:verify` (the model gates),
`test:py-physics` (no Python defines model physics outside the ledger),
`test:py-smoke`, `test:pipeline`. Every gate has been shown to **fail on a
planted violation**, not merely to pass on clean code — the fixture gates on a
1-ULP change (~1.6e-16 relative); the plant variables are listed per gate in
doc 111 §2. Lint covers `packages/`, `test/` and — since plan 20, with the
recommended correctness set (`no-undef` found two ReferenceErrors on live UI
paths no gate saw, `no-unused-vars` 274 dead symbols) — `src/script.js`;
typecheck covers `packages/` and `test/`; `tools/` is pre-migration and joins
when `tools/lib` collapses to adapters.

**Scoped tiers** (measured step by step, plan 18 step 0: the full chain
4.4 min, of which `test:fixtures` 2.0 min — 1.8 of it the plan-06 baseline's
four deep-time rows — and `test:verify` ~3.3 min — 185 s of it the
scene-sampled `scene-year-lengths` gate since its four deep rows (the rows
that found the certified Sun's third clock, §1.31); the browser tier 2.5 min with no
single hotspot). Pick by what the change touches; CI runs `npm run check`
itself on every push:

| changed | local gate | ~time |
|---|---|---|
| `tools/docs/`, `docs/*.md`, markers, the generated table blocks of docs 92/110 (`docs:tables`; doc 110 = the calculation map, values script-written) | `npm run check:docs` | ~40 s |
| `tools/lib/`, `packages/physics/` | the full `npm run check` (the former `check:engine` tier, once it carried every gate that reads the package — `test:model`, the calendar, API, MCP and Python gates it had omitted — cost as much as the chain and was dropped in plan 18) | ~4.4 min |
| `src/*.js` (the simulator, `sky-of-date.js`, the origin chapter), `src/style.css`, `test/browser/` | the full `npm run check` (lint, `test:literals` and `test:vocabulary` read `src/script.js`; it is an input to NO stamped artifact — the regen dry run reads 0 stale after a script.js edit), then `npm run test:browser` — the only tier that guards the scene; never beside the chain | ~4.4 min + ~3 min |
| ANY `public/input/*.json` (even a label — the constants hash embeds them wholesale and the N-body node re-stamps, ~30 min), `packages/fitting/`, `tools/constants/` | `npm run regen:cascade -- --run` (the `--` is required: without it npm keeps the flag and the script prints a DRY RUN), then full `npm run check` | ~4.4 min + the cascade |

`npm run test:browser` runs the `src/script.js` golden masters in headless
Chromium — the only tier that guards Phase 8 — plus the epoch-consistency
gate, `test:perf` (ratio thresholds, travel-speed, paused-idle and
monitor-polling rows) and the `test:snapshot` chain (`chart-export`,
`tools-panels` — every Tools panel and every Framework Verification
category —, `reports-export` — the three Reports exporters headless on a
stubbed SheetJS —, `perihelion-at-sun`, the star-field init alignment, the
orbit-plane grid at the Sun, the Planet Info eye, the chip-click wake, the
wobble-centre trace, `size-boost` — the Planets Size Boost driven through its
own pane input: the Sun never boosted, the placed Moon's distance ≡ the
model's at every slider value, §1.63 —, and `surface-rows` — every Planet Info row of every body
and the Predictions panel's live fields at seven epochs to the genesis edge,
value, unit and class, plan 30's dump kept as a gate — and `sky-of-date`,
the catalogue sky's referee, purity, fades, regime and counts, §1.48, and since plan 50 the Galaxy from outside's rows — the two frame twins, the fade, the cap, the turn at −100 Myr and −1 Gyr, §1.60). What each row guards and the owner report it was born
from: doc 111 §2. `npm run test:transparency` is the Phase 6 acceptance gate
(green 84/84 since Phase B, required in CI).

`/gates` runs the standalone model checks. **Never run a generator as a
test** — every script in `tools/verify/` either FAILS or WRITES: the N-body
trio (`nbody-secular.js`, `deep-secular-modes.js`, `secular-series.js`),
`obliquity-hybrid.js` (REFUSES if the realized obliquity period parts from the
window-mean prediction), `measure-rms-by-epoch.js` and `equinox-vs-vondrak.js`
(write under `--write`; the latter REFUSES if a precession-of-date factor is
missing), the five campaign generators (cassini-results /
lod-climate-correlation / eclipse-audit / lunar-alignment /
lunar-canon-recall — the latter three REFUSE on divergence; `--write
--rebaseline` is the conscious re-measurement path), the ΔT stack's
withheld-era ladder (`dt-stack-withheld-era.js` — the joint fitter's own
cross-validation hook run over a ladder of configurations on three training
splits — the post-CE record and each half — and RECORDED, ~35 s;
plain run = reproduction check, exit 1 on divergence; §1.54), the solar
audit's corpus overlap (`solar-audit-corpus-overlap.js` — the 26 audit events
tallied by year against Stephenson 2016's solar tables, 7 inside the stack's
calibration corpus; plain run = reproduction check), the 405-kyr period's
solar-mass exponents measured by the engine itself (`w5-mass-exponents.js
--write`, ~3.4 h: W5's protocol — the in-flight GM☉ ramp between two 4-Myr
windows, the constant-mass twin, NAFF — for the Newtonian AND the real
system at δ = 1 % and 0.5 %, eight parallel integrations; the first-order
prediction from the mode table and the Kuruman count-bracket μ(2.48 Ga) at
each slope; plain run = consistency check, 0.06 s; §1.54) and the same
exponents in a SECOND integrator (`w5-rebound-cross-check.js` — REBOUND
WHFast on the campaign's J2000 seed: the Newtonian central difference at
λ = 1 ∓ 1 % and, for both systems, W5's own ramp-and-twin protocol run
inside REBOUND (plan 43; REBOUNDx's 1PN and J2-form lunar quadrupole for
the real system), every run dumped in the engine's format and read TWO
ways — by the engine's own NAFF through the engine generator's exported
analysis (the rule: R1″, within 0.012 of the engine's record on the beat,
recorded) and by the leg's Hann extractor (R2″ REFUSES unless it reproduces
plan 43's run); with the engine record's own Hann cell (`w5-mass-exponents.js
--reread` adds it from the cache, no run) the record is the 2 × 2 table
integrator × extractor; ~2.3 h; `--smoke` short spans; plain run =
reproduction check; §1.56), the same exponent from its ORDER STRUCTURE
(`w6-mass-order-scan.js --write`: every planetary mass × ε at fixed GM☉,
seven ε from 0.5 to 1.25, one 4 Myr/ε window per cell, both systems, the
cells the sidecar-validated cache lacks as parallel workers — 2.2 h for
three new cells per system, 0.2 s for a re-fit on cached cells —, the
engine's NAFF, each line the largest-amplitude term of every cell; the
cubic fit per line separates the M⁴ / M¹ / M⁰ / M⁻¹ parts and predicts the
solar-mass exponent with no ramp, the quartic its resolution, R0 on the
lines propagated to the beat; STOPPED on R0 twice (plan 45 at four points,
0.023 / 0.015; plan 46 at seven, 0.013 / 0.58 — the real g₂'s wander
between windows, which only a twin removes) — so the beat predictions are a
record beside the ramp's, not a second route, while the per-line exponents
with their spreads, the order shares, the real system's added-rate
intercept (R4) and the cross-term record (R6) stand; `--window 2 --write`
the plan-47 fresh cells — the SECOND 4 Myr/ε window of the same trajectories,
the windows before it integrated without sampling, its own sidecars and
record `data/w6-mass-order-scan-window2.json`, the rules on the CONSTRAINED
estimator (the intercept fixed at its physical value), R6's three estimators
and R7's between-window wander recorded; 6.3 h, and a worker edit
re-integrates window 1 too by C0's own rule (3 h) —; `--smoke` short spans
and the real cache's plan; plain run = reproduction check; §1.57), the Horizons
comparison (`sun-vs-horizons.js` — the Sun tier's swap gate) and the
panel's osculating-orbit exhibit table (`earth-osculating-wobble.js` —
REFUSES if the lab's mean parts from the series') and the spin-axis
checkpoint bank (`spin-axis-bank.js --write`, ~25 min — REFUSES if a
checkpoint does not resume bit-exactly or the step schedule parts from a
10-yr walk at 100 Ma / 500 Ma / 2.46 Ga) and the lunar cumulative bank
(`lunar-cumulative-bank.js --write`, ~2.1 h since it spans the navigable
domain, its recorded `generatedAtWalkSeconds` — REFUSES if a segment prefix
does not resume bit-exactly or the deep lunar longitude parts between the
seated and the unseeded tables). and the obliquity beat table
(`obliquity-beat-table.js --write`, ~4 min — the hybrid's beat band at every
1-Myr node as a RECORD of the 41-sample instrument; REFUSES unless a fresh
model reproduces a spread of nodes bit-exactly and a model loaded with the
table reads the same drawn obliquity as one without; its check mode re-reads
the spread, §1.44). `npm run regen:cascade`
lists the stale generators in regeneration order; `npm run
test:verify:list` the full classification (21 generators, 12 gates — the
newest gate, `galactic-companions.js`, reads the Galaxy's companions input
against its source record, the classical rotation and three literature
anchors, §1.62; `gmst-of-date.js` reads the sidereal angle of date against its
three referees: the non-rotating origin on the model's frames vs IAU 2006, the
shipped angle vs the retired 1982 polynomial within its stated convention gap,
the rate vs the published sidereal day of date to the edge, §1.51;
`star-catalogue.js` reads the sky of date's inputs and the astropy
referee record against the catalogue, §1.48; `eclipse-formula.js` reads the
eclipse formula of date against the finders, today's recurrences and the
amplitudes of date, §1.46; `deep-clock-axes.js` reads the deep clock against
the chain, §1.37).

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
   rows at 0.9–2.7σ carried as bands inside it; `ESSRT_LEG1_PLANT=1` the
   fail-proof).
2. **Historical-era exactness** — the fail-proven gate suite: eclipses, the
   LOD/ΔT stack, cardinal points, the 45-anchor paleo bands (an unexplained
   *improvement* fails too; the Mesoproterozoic 1.8–2.6σ gap to Zhou 2024's
   precession constants is the stated open discrepancy).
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
| `src/script.js` | browser scene + UI + formulas (monolith) |
| `tools/lib/` | Node engine — `scene-graph`, `orbital-engine`, `deep-time` (a thin consumer of the package's `deltat/deep-time-chain` since plan 13 B2), `constants` (export names fixed; re-sourced from the package's one-home helpers) |
| `tools/fit/` | CLI shims for the fitting pipeline — implementations live in `packages/fitting/src` |
| `tools/verify/` | the gates and the artifact generators — every script fails or writes (`npm run test:verify:list` for the counts; `npm run regen:cascade` for the stale set in order) |
| `packages/physics`, `packages/model-values` | the published npm packages (@essrt scope) — the website and world consume these; refits reach them via `values:package:write` + republish. One-home helpers (plan 13 B1–B3): `time/calendar`, `math/angles`, `earth/mass-chain`, `constants/units`, `deltat/deep-time-chain`. `src/model.js` is a COMPOSER: `createModel()`'s assembly runs the named slices of `src/model/` in dependency order on one shared context (plan 15 — a quantity is found by its slice's filename: `one-source-movement`, `lunar-theory`, `sun-mean-longitude` (the Sun's banked mean-longitude table, its own slice since the plan-34 cascade), `sun-and-eclipses`, `surface`, …; the seven forward bindings are the typed `late` set in `model/context.js`). The generators that run on the model hash the composer AND every slice (`modelSourceFiles()` in `tools/lib/artifact-inputs.js`) — except the lunar cumulative bank, which hashes the slices MINUS the eclipse tier, the cardinal instants and the surface (`modelSourceFilesExcluding`; its plain run is the referee), so an eclipse edit no longer costs the 2-hour bank |
| `tools/explore/` | frozen research one-offs (and the print-only scripts that left `tools/verify/`) — findings live in `docs/`; a script stays only while something names it (its README states the rule) |
| `tools/docs/export-figures.mjs` | every script-drawn figure of the website and the paper, from ONE manifest (the website repo's `docs/figures.json`: which panel, window, reference curves and sub-controls draw each file) — the simulator's own Export buttons driven headlessly in one browser session on the built bundle, so a file is what the button downloads; a figure that is not script-generated goes stale unseen (the ΔT anchor 54 → 56 s and the solar day's J2000 value 1.78 → 1.20 ms sat in hand exports for two months) |
| `data/deltaT-4flag-fit.json`, `data/core-mantle-resonator-stage1.json`, `public/input/climate-formula-coefficients.json`, `data/deep-time-fitted.json` | the shipped fitted artifacts, each its fitter's (the last holds the GIA τ only since plan 12) — embedded by `generate.mjs`. The ΔT pair is GOVERNED (plan 12 §1b close-out): the joint `--write` stamps an `inputs` block, `check:artifacts` fails when the physics it was fitted on moves, and `regen:cascade` lists the stale fit as a by-hand step — a re-close is a decision, never an automatic regeneration. The anchor `deltaTStart` ships INSIDE the fit artifact (`FIT.DT_ANCHOR`), never in astro-reference — a re-close no longer re-stamps the N-body node |
| `data/astrogeo22-earth-moon.json` | the CITED Earth–Moon distance history (Farhat et al. 2022, AstroGeo22; `npm run import:astrogeo22`) — embedded as `deltat/moon-distance-artifact.cjs`, read by `deltat/moon-distance-history.cjs` (plan 12 option A) |
| `public/textures/earth/` | the Earth's day maps by age (plan 27 steps E, G, H): Scotese's PaleoAtlas v3 (CC BY 4.0; 21 ka–750 Ma at its own steps; `npm run import:paleoatlas` fetches, prepares and hashes), generated illustration beyond, the Pleistocene ice blended by the model's OWN ice history (the climate formula's L1 layer, a labelled forecast to +150 kyr), and the derived future tiers (the continents moved by their measured plate motions, NNR-MORVEL56, then Scotese's Pangaea Proxima scenario to +250 Myr; the biosphere's end and the moist greenhouse on that supercontinent) — ONE table `manifest.json` (each tier's `fadeMyr`, `skyTint`, the one `present: true`) read by the scene's `updateEra` and the About folder's "Earth map" row, gated by `check:surface-tiers` (`tools/pipeline/build-earth-tiers.js`). The Moon's, Mercury's, Mars's and Saturn's tables (step F: the lunar magma ocean, the maria-free crust derived from the present-day map and two mare-flooding steps, the young ray systems suppressed before their impacts; Mercury's early crust; Mars's Noachian and Hesperian seas below the MOLA shoreline contours, a contested reading; Saturn's rings hidden before 400 Ma and gone after ~+200 Myr — cited bands) live beside it under `public/textures/<body>/`, written by `npm run build:body-tiers` (`tools/pipeline/build-body-tiers.js`), read by the scene's `makeSurfaceTiers` and the About folder's "Moon & planet maps" row, the same gate |
| `public/textures/sky/` | the Milky Way dome (plan 28 §A): ESO/S. Brunier's 360° panorama (CC BY 4.0, Galactic coordinates) with the stars removed by `npm run build:sky-dome` (`tools/pipeline/build-sky-dome.js`; the source fetched to the gitignored `data/.cache/sky/`, sha256-pinned) so the only stars in the scene are the catalogue's; a STATIC `manifest.json` (the recipe, the source, the licence), the same gate; drawn in the Galactic frame through the catalogues' J2000 frame (ONE home `@essrt/physics` `sky/galactic-frame`), the texture mirrored for the inside view |
| `public/textures/galaxy/` | the Galaxy from outside (plan 50): a face-on map of the disk, bulge, bar and spiral arms GENERATED by `npm run build:galaxy-disk` (`tools/pipeline/build-galaxy-disk.js`) from cited fits — Reid et al. 2019's log-spiral arms, Bland-Hawthorn & Gerhard 2016's box/peanut bulge, long bar and thin-disk scale length — an ILLUSTRATION (said so in the sky notice and the credits); a STATIC `manifest.json` (the parameters with their sources, hashed canonically; `sources['galaxy-model'].kind = 'citation'`), the same gate. Drawn in the scene's own parsec-unit Galaxy scene at R₀ along the dome's triad, turned by the dome's angle, cross-faded with the dome between 1 and 4 kpc from the Sun, the zoom-out capped at 60 kpc (ONE home `CAMERA_MAX_DISTANCE_UNITS`); gated by the browser `sky-of-date` Galaxy rows (§1.60) |
| `public/textures/galaxies/` | the nearest galaxies from outside (plan 51; plan 52 Part A): the Magellanic Clouds and Andromeda CUT from the dome's own ESO panorama by `npm run build:local-galaxies` (`tools/pipeline/build-local-galaxies.js`: each box centred on the object's MEASURED centroid in the panorama — the mosaic sits 2–4° from the ideal mapping away from the plane, recorded per object as `panoramaCentre`, a refusal on nothing found or > 5° —, the dome's star-removal recipe, the sky's median subtracted, a radial feather; the panorama's longitude runs to the LEFT, x = (½ − l/360)·6000; Triangulum measured below the photograph's floor and not cut), a STATIC manifest with the cited positions, distances, extents and each plane's rendering `gain`, and the source's licence record, the same gate. Drawn as flat planes in the parsec-unit Galaxy scene at the CITED d·(l, b) through the frame's triad, FACING THE SUN (north up, longitude to the left: right from the Sun, an oblique photograph from elsewhere), the side cutDeg × d so each subtends its copy on the dome, additive at the dome's brightness with the DOME's fade as the opacity — each galaxy's light constant through the fade, the gain coming in with the map; under the pivot, turning as the dome does. Gated by the browser `sky-of-date` local-galaxy rows (the twins through the dome's frame, the fade, the gain, the recorded offsets, the deep turn) |
| `public/input/galactic-companions.json`, `tools/pipeline/import-galactic-companions.js` | the Galaxy's companions (plan 52 Part B): every Milky Way dwarf galaxy and globular cluster of the Local Volume Database (Pace 2025, OJAp 8, 142; release v1.1.3, CC0 1.0; `npm run import:galactic-companions`, the three CSVs fetched to the gitignored `data/.cache/galaxies/` and sha256-pinned) as ONE input — 68 dwarfs and 205 clusters with RA/Dec, (l, b) through `sky/galactic-frame`'s triad, d = 10^(μ/5 + 1), r_h = d·tan(r_h′), M_V, the references; the constants generator reads explicit files, so it enters no hash and no cascade (the star catalogue's precedent). The scene draws them as ONE `THREE.Points` under the Galaxy pivot at d·(l, b), a soft disc of 2 r_h on a pixel floor and cap, dwarfs blue, clusters yellow, the opacity the MAP's fade; the Clouds drawn once, as plan 51's planes. Gates: `tools/verify/galactic-companions.js` (the record, the hashes where the cache is present, the counts, the ranges, the classical rotation as a second route, three literature anchors) and the browser `sky-of-date` companion rows |
| `public/input/stars.json`, `public/input/constellations.json`, `public/input/stars-gaia.bin` + `.json`, `src/sky-of-date.js`, `src/sky-orbits-worker.js`, `src/sky-orbit-positions.js`, `packages/physics/src/sky/galactic-orbits.cjs` | the sky of date (plan 28 §B/C/D): the stars' Galactic orbits (ONE home `sky/galactic-orbits`: the cited local potential, its exact RK4 integrator — the scene's evaluator, in the worker on cached 5-Myr nodes — and the closed-form epicycle as its gated check), the stars that arrive (Gaia DR3 within 1.5 kpc that ever reach V 8 within ±50 Myr, `npm run import:gaia`, the superset cached and count-verified), the bright-star catalogue v2 (Hipparcos-2 to V 8 at epoch J1991.25 with Gaia DR3 / Pulkovo radial velocities, the BSC designations and the IAU names — `npm run import:stars`, `tools/pipeline/import-star-catalogue.js`, the sources fetched to the gitignored `data/.cache/stars/` and pinned by canonical hash) and the HIP-keyed constellation strokes; the module moves every star as r₀ + v·Δt in the engine year, fades the lines by the shapes' RMS change (a star keeps its name while it is drawn), draws the band's end of a ≳ 8 M☉ star as a supernova flash (ONE home `sky/supernova`; the Supernova Illustration folder jumps to them), and hands the catalogue over to the statistical sky beyond ±50 Myr. Gates: `star-catalogue.js` (the inputs, the referee record `data/star-motion-reference.json` on this catalogue) and the browser `sky-of-date` rows |
| `docs/` | the numbered docs (`00-readme` is the index); `40-architecture`, `99-essrt`, `110-calculation-map`, `111-measured-traps-and-gate-origins` are cross-referenced |

The simulator at 3d.holisticuniverse.com auto-deploys from every green main
push (the Pages job in ci.yml) — nothing is hand-uploaded anywhere.

## Working notes

Current state, active plans and work-in-progress live in the private
`holisticuniverse` repo under `docs/plans/` — not in this repo.

## Licence

AGPL-3.0 (see `LICENSE`). Derivative works must stay open and attributed; if you
run a modified version as a network service you must publish your source. A
commercial licence is available — dennis@sonsbeek.com
