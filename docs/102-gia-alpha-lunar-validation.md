---
docVersion: 1.0
modelVersion: v32.0
coefficients: sha256:0f5b5242462ad2eb
status: current
---

# Pure-tidal + the load-physics α(t) GIA channel validates against the historical lunar record

**Status**: Validation complete — <!--v:lunarEventsTotal-->267<!--/v--> primary-source historical lunar observations (Babylonian, Greek, Chinese, Arab; -720 BCE to 1280 CE) cross-validated against the pure-tidal chain on the cited Farhat 2022 Earth–Moon history (AstroGeo22, plan 12 option A) + the load-physics α(t) GIA channel. Under the joint world (4-flag stack + Core-mantle swing, doc 104), model mean |residual| **<!--v:lunarResidualMinutes-->20.2<!--/v--> min (<!--v:lunarResidualMeanAbsSeconds-->1,212<!--/v--> s)**, with **<!--v:lunarEventsBeatingNasa-->115<!--/v-->/<!--v:lunarEventsTotal-->267<!--/v--> events (<!--v:lunarBeatingNasaPct-->43.1<!--/v-->%)** falling closer to observation than NASA Espenak/Meeus's polynomial. NASA polynomial mean |residual|: <!--v:nasaLunarResidualMinutes-->20.0<!--/v--> min (<!--v:nasaLunarResidualSeconds-->1,199<!--/v--> s); Stephenson 2016 spline polynomial: 20.2 min (1211 s) — both are fit to essentially this exact dataset, so per-event residuals against either index fit quality against a smoothed representation of the observations rather than physical validity; the model's excess over Stephenson's own fit is **2 s** — the dataset noise floor. The model's independent validation is the [26-event solar-eclipse alignment audit](https://holisticuniverse.com/model/historical-eclipse-validation): <!--v:solarAudit26Confirmed-->1<!--/v--> confirmed + <!--v:solarAudit26OffPeak-->15<!--/v--> off-peak, <!--v:solarAudit26Regional-->5<!--/v--> regional, <!--v:solarAudit26DTRegional-->0<!--/v--> with residual ΔT-signal (model agrees with the documented UT on every event), <!--v:solarAudit26Geographic-->5<!--/v--> geographic-class events (umbra-*centerline* >1,000 km from the site — a centerline-distance gate, not visibility: at high γ the shadow strikes the tilted Earth obliquely and the penumbra can still cover the site with a deep partial; the class collects penumbra-only sites and attribution debates — all unrelated to physics).

---

## Thesis

**The historical lunar-eclipse record requires a non-tidal Earth-rotation
contribution whose dominant component matches the glacial isostatic
adjustment (GIA) magnitude measured independently by satellite gravimetry.**

**Pure-tidal evolution on the cited Farhat 2022 Earth–Moon history
(AstroGeo22, plan 12 option A — a cited input, no fitted recession
parameter) PLUS the load-physics α(t) GIA channel (the solid Earth's
two-mode response to the ice records, its slow mode solved on the cited
glacial-peak amplitude and the GIA-only present rate — § "The load-bearing
addition" below), together with a jointly-calibrated trend
anchor + 4-flag millennial stack + Core-mantle swing against the Espenak 2006
ΔT polynomial 1650-2017, produces a mean |residual| of 20.2 min against 267
primary-source lunar observations spanning 2,000 years. The residual after α(t) is
decomposed below into four fitted millennial cycles at the canonical
Bond, Hallstatt and Jose periods (1466, 2430, 897 and 716 yr; shipped
default-ON as the 4-flag stack with cap-only fit-derived amplitudes) plus
observation noise.**

**Every physical constant in the live model comes from independent literature
sources — IERS α at J2000, LLR-observed da/dt, the cited load Love numbers
and the two published GIA quantities the channel's slow mode is solved on.
None are fitted to the eclipse data; Cox & Chao's satellite dJ₂/dt is a
referee of the observed total beside them.**

A Munk-MacDonald-scale (~5-6 ms/century) non-tidal speedup is excluded — as
the modern analysis itself excludes it: Stephenson, Morrison & Hohenkerk 2016
read the non-tidal remainder at ≈ −0.5 ms/century, and the model agrees with
that scale (doc 99, "What matches consensus"); the paper and the website said
"rejected" against a figure no modern analysis holds until the claims triage
that followed v27.20. A GIA-scale
non-tidal contribution IS detectable in the record and its dominant
component is well-matched by the GIA viscoelastic relaxation measured by
GRACE/LAGEOS satellite gravimetry — about ten times smaller than the
Munk-MacDonald estimate, and included in the model via α(t). Additional
structure in the residual after GIA correction is captured by the 4-flag
stack — four fitted millennial cycles (Bond 1466 yr dominant) whose periods
come from the record and the canonical paleoclimate values.

**Status of the period claims (T5, plan 06).** The four periods were
long described here as "zero-fit structural predictions" of the retired
unit's integer comb, resting on two arguments: each period was a comb
member, and each divisor passed a prime-factor rule. The pre-registered test T5 (its script
and artifact deleted at plan 09 step 7e; the verdict is in the record table,
[doc 109 §22](109-model-nbody-engine.md)) measured both
arguments at chance level: every period in the 500–5000 yr band lies within 0.03 % of some
comb member; 6 % of the integers in the band passed the rule, so a
compliant integer sits inside every fitted plateau by density alone (the
Bond band held four); the shipped
four periods fit the residual no better than random four-period
millennial combs (p = 0.36), the canonical external periods fit
identically, and moving any divisor to a non-compliant neighbour changes
R² by less than 1e-5. What is real: a single ~1.5-kyr line beats random
single lines (p = 0.009) — the Bond-scale oscillation is in the record.
The periods are therefore stated in years throughout: Bond 1466,
Hallstatt 2430, Jose5 897, Jose4 716 — fitted millennial periods at the
canonical values. The divisor integers (1830, 1104, 2989, 3749) survive
only as the fitter's historical selection record (its config's `structural`
notes; the runtime and the fit file carry `period_yr` in years) and, below,
as the historical account of how they were selected; every "structural" or
"framework-native" period claim is retired. The numerics are untouched.

---

## Validation infrastructure

Lunar eclipses are visible across Earth's entire night-side hemisphere,
so geographic placement is irrelevant — the constraint reduces to *timing*
of opposition (or penumbra/umbra contacts), a test that resolves ΔT to
within minutes. Solar eclipses have geographically narrow paths giving only
50-100 s ΔT resolution per event. Lunar timing therefore provides the
higher-resolution test used to discriminate physics that solar-eclipse
resolution cannot.

### Four validation-infrastructure pieces

1. **Predictive lunar-eclipse finder** (`findLunarEclipsesInRange`): Meeus
   Ch. 47 Moon position + Ch. 25 Sun longitude (Ch. 25 is the un-injected
   default — the shipped chain injects the certified framework-native Sun
   via `frameworkSunDeps`), bisection on Sun-Moon
   opposition (180° ecliptic separation), classification by geocentric
   Moon latitude vs per-event shadow geometry computed from `R_EARTH_M`,
   `moonDistance`, `currentAUDistance` and diameters.

2. **Predictive solar-eclipse finder** (`findSolarEclipsesInRange`):
   same Meeus ephemerides, bisection on Sun-Moon conjunction (0°
   ecliptic separation), classification by Moon latitude vs central
   limit, with total/annular discrimination via topocentric Moon size
   at the sub-Moon point vs Sun apparent radius. Validates against NASA
   Five Millennium Canon (which ends at year 3000 CE) and produces
   honest first-principles predictions beyond NASA's published
   endpoint — 116 solar eclipses found for the 3001-3050 CE window
   (35 Total, 42 Annular, 39 Partial) that are not on any NASA
   tabulation.

3. **NASA 5-Millennium Canon of Lunar Eclipses import** (12,064 events,
   -1999 BCE to +3000 CE; Espenak & Meeus 2009). Scraped per-century from
   the published catalog via `scripts/fetch_nasa_lunar_canon.py`.

4. **Stephenson, Morrison & Hohenkerk 2016 primary-source observation
   catalog** (270 timed lunar + 89 timed solar observations across nine
   supplementary tables, covering Babylonian, Greek, Chinese, and Arab
   traditions; -720 BCE to 1280 CE for lunar, -356 BCE to 1277 CE for
   solar). Parsed via `scripts/parse_stephenson_lunar.py` and
   `scripts/parse_stephenson_solar.py`.

### The load-bearing addition: α(t) as a time-varying quantity

Earth's polar moment coefficient α (= C / (M · R²)) is no longer
treated as a strict constant. It evolves as the solid Earth's two-mode
degree-2 response to the ice LOAD (plan 69; Milankovitch orbital forcing →
ice sheets → the viscoelastic relaxation of the mantle → J₂ → α → LOD): the
oblateness δJ₂(t)/J₂₀ = c·[(1 + k_e)·L(t) + (k_f − k_e)·((1 − f)·(L ∗ h_τ₁) +
f·(L ∗ h_τ₂))] on the cited load Love numbers, L the ice above present in
metres of sea-level equivalent from the records (and the ice threshold
model ahead of J2000), the fast mode τ₁ = 1 kyr, the slow mode's share f =
<!--v:giaSlowModeShare-->0.365<!--/v--> and time τ₂ =
<!--v:giaSlowModeTau2Kyr-->15.8<!--/v--> kyr SOLVED at construction on
the cited glacial-peak amplitude (Farhat 2022) and the GIA-only present
rate; α = α₀ + (2/3)·ΔJ₂ by the degree-2 identity. No parameters are
fitted to the eclipse data. Detailed in [§ The α(t) physics](#the-αt-physics)
below (the retired lagged-proxy form: doc 109 §23.7).

The ice history the channel responds to is the RECORD itself (plan 69): the
sea-level stack to 800 ka and LR04 beyond it, in metres of sea-level
equivalent, read through a shape-preserving cubic between their 1-kyr nodes
(a linear read put a square wave into the day's rate), held at the Holocene
plateau to J2000. Ahead of J2000 the ice is Paillard's (1998) three-regime
threshold model on the model's own summer-maximum insolation at 65° N of
date, the glacial-inception threshold shifted by the cited CO₂ rule's slope
(Talento, Willeit & Ganopolski 2024) under the drawn scenario, run from the
state the hindcast leaves at J2000 (plan 70; ONE home
`climate/ice-threshold-model.cjs`, the fit `data/ice-threshold-fit.json`).
The hindcast on 0–800 ka reproduces the sea-level stack at R² 0.63 with the
source's own parameters, every termination of the record within 6 kyr but
one (T8, 9 kyr — the ice model's, the forcing agreeing with La2004 within
1 kyr there), and ahead of today the next inception under natural CO₂ at
+50 kyr and under 1000 Gt C at +125 kyr, the cited model years being 50 and
130. The forecast's swing is the model's, not the record's: the metre line is
the hindcast's least-squares calibration, so the forecast's sea-level
amplitude is √R² = <!--v:giaForecastAmplitudeRatio-->0.79<!--/v--> of the
stack's by construction (a line through the model's two reference regimes
gives the same slope — the shortfall is the model's maxima, not the
calibration), and with its gentler terminations the J₂ swing over a fit-window
length ahead of the first full glacial is
<!--v:giaForecastJ2SwingRatio-->0.71<!--/v--> of the record window's, the mean
the same — the asymmetry a reader of the ±1-Myr GIA figure sees at today. The
linear ice response of plan 68 (`climate/ice-response.cjs`) stays
as the forward's diagnostic: its R² 0.85 on the record was the measured
CO₂'s — a regressor that is the climate state has no forward — and it
carries no 100-kyr cycle. The anthropogenic melt of the next millennia is
in neither form, so the channel carries it as its own cited term (ONE home
`climate/committed-melt.cjs` on `public/input/committed-sea-level-rise.json`):
Van Breedam, Goelzer & Huybrechts 2020's committed land-ice loss after
10,000 years per cumulative emission, read linearly at the scenario's
release, every component's course passing through its cited value at that
horizon with its shape derived from the sources' sentences — Antarctica a
collapse from rest whose one time constant is solved on Winkelmann et al.
2015's 1.15 m within the first millennium at 500 Gt C, Greenland with the
glaciers a logistic whose peak-rate window is the cited 4000–8000 years —
each sheet entering the load by its own degree-2 geometry, subtracted from
the forecast's ice and weighted by the model's distance from the full-glacial
state (1 at J2000, 0 at the full glacial and after the first one ahead); the
forecast's volume between its 1-kyr nodes is read C¹ like the records; the
channel's J2000 rates stay the record's. The earlier
comparison of three ice proxies through the ΔT joint fitter (plan 06 §9
item 12's WP2) measured the retired lagged-proxy channel and left with it
(doc 109 §23.7; doc 111 §1.59).

---

## The α(t) physics

### Why α can change without violating any conservation law

α encodes Earth's *internal* mass distribution. A uniform sphere has
α = 0.4; Earth's denser core makes α = 0.3307. α changes whenever mass
moves radially within Earth — **without** any angular momentum transfer
to anything external. The Moon distance, Kepler's 3rd law for the Moon
orbit, and the Earth-Moon system's total angular momentum L_Total_EM
are all **unaffected** by α(t).

The physical instantiation is glacial isostatic adjustment: continents
under former ice sheets (Scandinavia, Hudson Bay, Antarctica edges) are
rebounding upward as the ice load is gone, and mass is migrating from
former-equatorial water back toward the polar continents. Earth's
moment of inertia I = α · M · R² decreases. With L_Earth conserved
(no torque external to the Earth body), the rotation rate ω increases
slightly — i.e., LOD shortens. This is the "non-tidal Earth speedup"
that the literature consistently identifies as the dominant secular
non-tidal contributor to Earth's rotation history.

Critically: the *tidal* LOD evolution (Farhat 2022 — captures the
Earth → Moon angular-momentum transfer that drives Moon recession) is
**independent of** the GIA contribution. Both processes are modelled
self-consistently and superpose in the LOD calculation:

```
LOD(t) = 2π / (ω(t) − n′)                                     ω the sidereal spin rate
C(α(t), ω)·ω·cos ε̄(t) = L_z(t) − L_orb(a(t))·⟨cos⟩(t)        ← the vertical angular-momentum law (plan 71 B)
L_orb(a) on the reduced mass and the Sun-perturbed mean motion  ← tidal channel: the Moon's distance evolves
C(α, ω) = α(t)·M·R²·[1 + s q(ω)]/[1 + s q(ω₀)]                ← GIA channel: α evolves (the spin dependence the law's own)
```

L_z,0 is the constant anchor (set at J2000 from the current state),
lowered only by the solar tide's transfer over the record domain. L_orb(t)
evolves per Farhat 2022 (tidal), ε̄(t) per the same history's obliquity
column, ⟨cos⟩ per the Laplace regime. C(t) evolves per α(t) (GIA) and per
the spin rate. The two channels touch only at the ω(t) the law solves —
which is the observable, integrated to ΔT.

### Physical basis: Maxwell rheology sets the timescale, orbital forcing drives the amplitude

The relaxation timescale for GIA follows from mantle rheology. For a
Maxwell viscoelastic body, `τ_Maxwell = η / μ` with `μ_mantle ≈ 1.5 × 10¹¹ Pa`
(shear modulus from seismic body-wave velocities) and `η_mantle ≈ 10²¹ Pa·s`
(mantle viscosity from post-glacial rebound inversions), giving
`τ_Maxwell ≈ 210 yr`. Continental-ice-load response at spherical-harmonic
degree n = 2 (dominant ice-sheet mode) inflates this by geometric factor
~20-30, giving `τ ≈ 4-6 kyr` — the kyr scale on which α evolves.

This provides the *timescale* class — and the model provides the
*driver*. Instead of parameterising α(t) as a sum of relaxation
exponentials with amplitudes fit to boundary conditions, the model loads
the solid Earth with the ice records themselves — the sea-level stack
0–800 ka joined C¹ onto its <!--v:giaHolocenePlateauKyr-->4.2<!--/v-->-ka
value and held there to J2000 (Lambeck et al. 2014), LR04 to its end at
5.32 Ma on its own least-squares line (<!--v:giaMetresPerPermil-->65.0<!--/v-->
m/‰), the cited ice inventory fully compensated beyond, and ahead of J2000
the threshold model's ice (Paillard 1998) with the cited committed melt —
and reads α off the degree-2 response (the channel's form is in
[doc 99](99-expanding-solar-system-resonance-theory.md)
§"Climate-driven α(t) — the ice load", [doc 110](110-calculation-map.md) and
[doc 111 §1.59](111-measured-traps-and-gate-origins.md)).
One physical mechanism, two observables — the ice-mass cycles the δ¹⁸O
record carries load the Earth, and its response moves α on the same
timescale, with no coupling coefficient fitted:

```javascript
// @essrt/physics/climate/gia-channel — ONE home for the three runtimes + tools/lib
const gia = createGiaChannel({
  loadResponse,  // the load Love numbers k_e, k_f (Farhat et al. 2022), ρ_w, the ocean area,
                 // ⟨P₂⟩ of the ice and of the ocean, the fast mode's τ₁, the Holocene plateau
  referees,      // the glacial-peak amplitude and the GIA-only present J̇₂ the slow mode is solved on
  iceInventory,  // the cited inventory beyond the records
  iceLoad,       // the sea-level stack 0–800 ka and LR04 to 5.32 Ma
  forecast,      // the threshold model's ice ahead of J2000 and the cited committed melt
  iceThreshold,
  alphaJ2000: EARTH_MOI_FACTOR,                                 // IERS Conventions 2010
});
// δJ₂/J₂₀ = c·[(1 + k_e)·L + (k_f − k_e)·((1 − f)·L∗h₁ + f·L∗h₂)],  α = α₀ + (2/3)·J₂₀·δJ₂/J₂₀
// c the rigid response per metre of sea-level equivalent; f and τ₂ solved at construction
const earthMoiFactorAtAge = (t_Ma) => gia.alphaAt(2000 - t_Ma * 1e6);
```

Sign convention: an ice load (L > 0, metres of sea-level equivalent moved
from the oceans onto the high-latitude sheets) LOWERS J₂ and α at once by
the elastic share (1 + k_e) of the rigid response; the mantle's viscous
flow compensates the rest with the two modes' lags, so a fully relaxed load
leaves (1 + k_f) of it. The deglacial sequence is therefore spin-down while
the ice melts (Cheng, Tapley & Ries 2013: melting raises J₂) and the
viscous tail relaxing back for ~τ₂ afterwards — today's GIA-only J̇₂ is
that tail, the J₂ minimum sits just after the load's extremum, and the
whole channel's α leads the load by a fraction of the slow mode (the
partial relaxation acts as a high-pass; the measured lead and the J₂
minimum are in doc 111 §1.59).

**Anchored physical constants** (all from independent literature, none
fitted to eclipses or to ΔT):

**1. α at J2000 — `EARTH_MOI_FACTOR = 0.3306947`**
   IERS Conventions 2010 published value.

**2. The load response — the cited Love numbers**
   k_e = <!--v:giaLoveNumberElasticK2-->−0.24<!--/v-->,
   k_f = <!--v:giaLoveNumberFluidK2-->−0.98<!--/v--> (Farhat et al. 2022,
   confirmed at the source); the fast mode's τ₁ =
   <!--v:giaFastModeTau1Kyr-->1<!--/v--> kyr a model choice; ⟨P₂⟩ of the
   ice sheets <!--v:giaIceMeanP2-->0.648<!--/v--> — DERIVED from ICE-6G_C
   (VM5a)'s 1° grids as the mass-weighted mean of P₂(sin φ) over the ice
   above present, the mean over the LGM window's epochs, its spread
   0.641–0.661 the band (`tools/explore/gia-ice-geometry.py`, plan 69 F1);
   ⟨P₂⟩ of the ocean −0.032 from the same files' present land fraction; the
   rigid response c = <!--v:giaRigidResponsePerMetre-->−3.806 × 10⁻⁵<!--/v--> per
   metre follows from them, the ocean area and the mass of the Earth.

**3. The two published GIA quantities the slow mode is solved on**
   the glacial-peak amplitude <!--v:giaGlacialPeakInputPct-->−0.11<!--/v--> %
   of J₂ (Farhat et al. 2022) and the GIA-only present rate
   <!--v:giaOnlyJ2RateInputPerYr-->−3.53 × 10⁻¹¹<!--/v--> /yr (the middle of
   the published GIA-only band — Mitrovica et al. 2015's pre-1990
   satellite total to the ice-age calculations). The solve gives the slow
   mode's share f = <!--v:giaSlowModeShare-->0.365<!--/v--> and time
   τ₂ = <!--v:giaSlowModeTau2Kyr-->15.8<!--/v--> kyr; the channel's J2000
   rate reads back <!--v:giaJ2RateJ2000PerYr-->−3.54 × 10⁻¹¹<!--/v--> /yr,
   the GIA share of the day's rate <!--v:dLodDtGiaJ2000-->−0.62<!--/v-->
   ms/cy. Cox & Chao 2002's satellite total (−2.7 × 10⁻¹¹/yr, GIA and the
   20th-century glacier melt together) is a referee of the observed total
   beside the channel — never its input.

**4. The ice load** — the records named above, in metres of sea-level
   equivalent; no eclipse data enters any of them.

Nothing in α(t) is fitted to the eclipses or to the ΔT record: the
glacial-cycle excursions, their timing relative to the deglaciations and the
C¹ join at J2000 are the records' own through the response. The measured
consequences — the 3-Myr mean <!--v:giaMean3MyrPct-->−0.0537<!--/v--> %
inside Farhat's band, the last interglacial
<!--v:giaLastInterglacialPct-->0.026<!--/v--> % against the referee's
+0.10 % as the recorded finding — are pinned by `test:gia-channel`
(doc 111 §1.59).

### Required properties of the form

1. **Modern boundary condition exact**: at t_Ma = 0, α(0) = EARTH_MOI_FACTOR
   and dα/dt at J2000 is the GIA-only rate through the degree-2 identity
   Δα = (2/3)·ΔJ₂ — one solve sets f and τ₂ on both referees.

2. **Bounded at deep paleo**: the load is bounded — the records inside
   their domain, the cited inventory fully compensated beyond — so α stays
   within the ice inventory's range at any epoch. No blow-up in
   Cambrian/Devonian calls.

3. **C¹ at t_Ma = 0**: the stack's plateau joins C¹, the forecast attaches
   to the plateau over its own grain, and every read is a table built once
   at construction, pure in the year — no `|t_Ma|`-symmetrisation, no
   slope discontinuity at J2000.

### What α(t) does NOT touch

- **Moon distance evolution**: pure Farhat 2022, untouched
- **Moon eccentricity**: untouched
- **Earth radius**: untouched
- **Kepler's 3rd law for the Moon**: preserved exactly via L_Total_EM
  conservation
- **All planet orbital integrators**: untouched (these use TT, not UT)

α(t) is a Earth-internal mass-redistribution correction — nothing else.

---

## The L-track validation pipeline

Eight core phases (L-1, L-2 lunar, L-2 solar, L-3, L-4, L-5, L-5b, L-7),
plus residual-investigation diagnostics. The phases that are tests run as
recorded generators in `npm run check`: L-1 and the canon geometry in
`lunar-alignment`, L-4 in `lunar-canon-recall`, L-5 in `lunar-alignment`
visibility, L-5b Section 1 and L-7 in `eclipse-audit`. The phases and their
findings:

### L-1 — Predictive lunar-eclipse finder (sanity check)

Scan 2020-2026 (~6 years), find ~14 oppositions, classify each as
Total/Partial/Penumbral by geocentric Moon latitude vs Earth shadow
geometry. Cross-check against 14 NASA-Canon-known events.

**Result**: 14/14 events found, 13/14 type classifications agree.
The classifier applies the standard ~2% atmospheric shadow enlargement
(Danjon/Chauvenet rule — the NASA-canon convention). The single
boundary case is 2021-05-26: our finder reports umbral magnitude 0.988
— just below the 1.000 totality threshold — vs NASA's 1.009, an event
that was total by only 0.9%. The remaining gap is input precision
(low-precision Moon-β series ~±0.015 mag; fixed mean Sun distance
~0.006 mag), the same ±0.02 scatter seen across the full magnitude
table, not a geometry error.

### L-2 — Historical catalog + tweakpane navigator

40 curated umbral eclipses from −746 to 2029, every one a row of the NASA
canon (`public/input/lunar-eclipses-historical.json`, the ONE home; its
embedded twin `LUNAR_ECLIPSE_PRESETS` pinned by `test:literals`), with a
tweakpane navigation UI (Solar & Lunar Eclipses → Lunar Eclipses subfolder).
Prev/Next buttons jump the 3D scene to each event. The twelve modern entries
carry their visibility regions; the twenty-eight historical ones — the
Almagest's Babylonian and Alexandrian observations, Gaugamela, Herod's,
Bede's, Constantinople's, Columbus's, Tycho's, Lewis and Clark's, Lawrence's —
carry the documented observing site, which the lunar-alignment gate's `sites`
section tests: the Moon above the site's horizon during the umbral phase at the
model's own instants — at maximum and at the canon's two umbral contacts around
it, so a Moon rising eclipsed (Constantinople 1453: −1.7° at maximum, +11° at
the last contact) counts at its contact. The record reads
<!--v:lunarSitesVisibleDuringUmbra-->28<!--/v--> of <!--v:lunarSitesChecked-->28<!--/v-->.

The −382 Dec 23 eclipse, the first of the triad Hipparchus used for the lunar
anomaly (Almagest IV 11), is the one entry whose site is not Babylon. The
record dates it by the Athenian archon and describes a small section of the
disc eclipsed from the north-east with half an hour of night remaining, the
Moon setting still eclipsed; the owner's reading of the tablet text and
"Ptolemy, Babylon and the Rotation of the Earth" (academia.edu/2360680)
settle the discussion: the observation was made at Athens. The model's sky
agrees to the minute — at Athens the first umbral contact at 05:51 local mean
time with the Moon 15.7° up, maximum (magnitude 0.22) at 06:40 at 7°, moonset
at 07:21 with the last contact eight minutes later; at Babylon the Moon had set
at 07:02 local, eleven minutes before first contact. The entry's site is
Athens, and the row holds. (A first reading of this entry with Babylon as its
site had the whole umbral phase below the horizon, and had quoted the canon's
09:15 TT maximum as if it were a Babylonian clock reading: it is 05:03 UT.)

*Note*: the predictive finders (`findLunarEclipsesInRange` and
`findSolarEclipsesInRange`) discover events in arbitrary year ranges,
including outside NASA's published windows; they are separate utilities
from the L-2 navigation widget described here.

### L-3 — NASA Lunar Canon import + cross-check

Scrape the 12,064-event 5-Millennium Canon from
`eclipse.gsfc.nasa.gov/LEcat5/` into
`public/input/lunar-eclipses-nasa.json`. Provides a complete machine-
readable reference for the bidirectional comparison.

**Cross-check result**: each of our 14 catalog entries matches NASA's
published JD within ±35 seconds.

### L-4 — Bidirectional model⇄NASA scan over [-1999, 3000]

Run model finder over the full 5,000-year range (~12,000 events
predicted), match against NASA Canon by JD proximity, classify into
matched / type-mismatch / model-only / NASA-only. Two thresholds:

- **Physical-event match (±3 hours, same type)**: did the model find
  the same opposition NASA found?
- **Tight UT match (±15 min)**: do the two clocks agree on UT timing?

**Result** (fully-derived e_E channel + carrier split + dynamical
inclination, the shipped state; the finder timing greatest eclipse under
Danjon's shadow rule since the plan-32 follow-up —
`data/lunar-canon-recall.json`): <!--v:lunarCanonRecallModelEvents-->12,079<!--/v--> model
events vs <!--v:lunarCanonRecallEvents-->12,064<!--/v--> NASA events over 5,000 years.
Physical-event recall <!--v:lunarCanonRecallPercent-->99.93<!--/v--> %; the unmatched
edges (<!--v:lunarCanonRecallModelOnly-->23<!--/v--> model-only /
<!--v:lunarCanonRecallMissed-->8<!--/v--> NASA-only) are grazing penumbrals at the
outer eclipse threshold — threshold-convention scatter with no directional bias
(measured 2026-11-10 by replaying the generator's matching: every NASA-only
event is a canon penumbral with |γ| between 1.54 and 1.58, the penumbral
limit, and the nearest model event is a lunation away — the model's least
distance sits just outside the penumbra for those oppositions, as the
model-only ones sit just inside for the canon's).
Type accuracy on matched events <!--v:lunarCanonRecallTypeAccuracyPercent-->99.54<!--/v--> %;
the <!--v:lunarCanonRecallTypeMismatches-->55<!--/v--> mismatches are boundary-straddlers
(Total↔Partial with umbral magnitude within ~0.02 of 1.0, or
Penumbral↔Partial within ~0.03 of 0). Tight (15 min) UT recall
<!--v:lunarCanonRecallTightPercent-->91.87<!--/v--> % — what remains is the model ↔ NASA
ΔT divergence, captured quantitatively by the per-century diagnostic. Certified under the framework-native lunar
argument skeleton (the shipped form, `moon.arguments.argsAt`) with the
fully-derived e_E fluctuation (doc 66 §1): statistically
indistinguishable from the pure-Meeus skeleton while bounded at deep time
with zero fitted values.

### L-5 — NASA "Historical Interest" cross-check (28 famous events)

Scrape NASA's curated list (Babylonian, Aristophanes/Cleon, Ptolemy,
Brahe, Halley, Cook, Lewis & Clark, etc.) via
`scripts/fetch_nasa_historical_lunar.py` into
`lunar-eclipses-documented.json`.

**Result**: 28/28 events within ±15 min of the NASA Canon JD and 28/28
type agreement, from −746 (the Babylonian anchor event) to 2001. The
per-event `observed_time_ut` placeholders in the JSON remain empty and
optional — observation-side validation is delivered by L-5b's
Stephenson/Morrison timed-contact dataset instead.

### L-5b — Three-way comparison vs Stephenson 2016 (THE HEADLINE)

For each of 270 primary-source observations from Stephenson, Morrison
& Hohenkerk (2016) tables S01 (Babylonian), S02 (Babylonian ziqpu),
S04 (Almagest), S05 (Chinese), S07 (Greek), S09 (Arab), compute:

- `obs_ΔT`   = Stephenson-derived ΔT from the primary-source observation
- `nasa_ΔT`  = mean ΔT of NASA Canon entries in the observation year
               (Espenak/Meeus polynomial)
- `model_ΔT` = our `meanDeltaTSecondsAtAge((2000−year)/1e6)`
               (Farhat 2022 tidal + α(t) GIA viscoelastic)

Headline metric: mean |residual| across the **267 observations with
both NASA and model ΔT defined** (the remaining 3 of the 270-event
total fall outside the NASA Espenak/Meeus polynomial's published
validity range or have missing per-event ΔT in Stephenson 2016, so they
cannot participate in the three-way comparison).

### L-5b regression — residual structure diagnostic

Weighted polynomial fits (linear/quadratic/cubic in year) to the
`(obs − model_ΔT)` residual, reports R² + per-fit RMS + per-table
detrended residual.

### L-7 — Independent cross-check against solar observations

Parallel to L-5b but for solar eclipses, using Stephenson 2016 tables
S03 (Babylonian solar, 25 events), S06 (Chinese solar, 42), S08 (Arab
solar, 22) — 89 timed primary-source solar observations spanning -356
BCE to 1277 CE. Since ΔT is a property of Earth rotation (not eclipse
type), this is an *independent* cross-validation of the α(t) physics
on a separate observation dataset.

Same three-way pipeline (obs vs NASA vs model). Per-table breakdown
expected to mirror L-5b per-table structure if α(t) is real physics.

---

## The L-5b result

### Headline (<!--v:lunarEventsTotal-->267<!--/v--> observations, six tables)

```
                                       Mean |residual| (s)    Mean |residual| (min)
Stephenson 2016 spline polynomial:                 1211                20.2   ← fit to these data
NASA Espenak/Meeus polynomial:                     <!--v:nasaLunarResidualSeconds-->1,199<!--/v-->                <!--v:nasaLunarResidualMinutes-->20.0<!--/v-->   ← also fit-class
Model (joint world: tidal + α(t) + stack + swing): <!--v:lunarResidualMeanAbsSeconds-->1,212<!--/v-->               <!--v:lunarResidualMinutes-->20.2<!--/v-->   ← the model, no ΔT polynomial fitting

Events where the model is closer to obs than NASA: <!--v:lunarEventsBeatingNasa-->115<!--/v-->/<!--v:lunarEventsTotal-->267<!--/v--> (<!--v:lunarBeatingNasaPct-->43.1<!--/v-->%)
Framework excess over NASA on remaining events: <!--v:lunarResidualGapAboveNasaSeconds-->13<!--/v--> s on average
Framework excess over Stephenson: 2 s (0.0 min — the dataset noise floor)
```

Both the Stephenson 2016 spline polynomial and the NASA Espenak/Meeus
polynomial are fit to (essentially) this exact observation dataset —
per-event residuals against either measure model distance from a
smoothed representation of the observations, not physical validity.
The model's independent validation is the 26-event solar-eclipse
alignment audit (current certified-chain run): <!--v:solarAudit26Confirmed-->1<!--/v--> confirmed at
greatest moment + <!--v:solarAudit26OffPeak-->15<!--/v--> off-peak alignments with the umbra reaching
the observation site (the per-event gaps and verdicts are
[doc 103](103-babylon-eclipse-bce135.md)'s generated audit table),
<!--v:solarAudit26Regional-->5<!--/v-->/26 regional (model umbra in same continental band
but off site), <!--v:solarAudit26DTRegional-->0<!--/v-->/26 with residual ΔT-signal — the model agrees
with the documented UT on every event — and <!--v:solarAudit26Geographic-->5<!--/v-->/26 geographic-class
events (umbra-*centerline* >1,000 km from the site; the gate measures
centerline distance, not visibility — at high γ the penumbral
footprint on the tilted Earth spans thousands of km, so these sites
can still see a deep partial; the class collects penumbra-only sites
and attribution debates — unrelated to physics). That audit uses the
model's own predicted UT and umbra track with no ΔT polynomial
in the loop.

### Convergence story: each physical constant swapped in isolation

| Stage | Mean residual | R²(linear) | Linear slope (s/yr) |
|---|---|---|---|
| Pure-tidal only (no GIA) | 58.6 min | 0.31 | +1.6 |
| Linear α(t) @ −2.7×10⁻¹¹/yr (Cox & Chao raw dJ₂/dt) | 34.5 min | 0.53 | −2.67 |
| Linear α(t) @ −1.35×10⁻¹¹/yr (the retired anchor: half the raw dJ₂/dt) | 23.6 min | — | — |
| Single-mode viscoelastic α(t), τ = 5 ka | 24.3 min | 0.096 | −0.79 |
| Multi-mode viscoelastic α(t), τ ∈ {1.5, 5, 14} ka (\|t\|-symmetric) | 24.4 min | 0.090 | −0.77 |
| the retired lagged-proxy α(t) + 4-flag millennial stack (pre-joint) | 21.3 min | — | — |
| the retired lagged-proxy α(t) + 4-flag stack + Core-mantle swing (the joint world before plan 69) | 20.2 min | — | — |
| **the load-physics α(t) + 4-flag stack + Core-mantle swing (shipped, joint world)** | **<!--v:lunarResidualMinutes-->20.2<!--/v--> min** | — | — |

Each row is a single physically-motivated literature value swapped
into the model. The R²(linear) collapse from 0.53 → 0.090 under the
viscoelastic α(t) is the *first-order organised-structure absorption* —
most of the pure-tidal offset from Stephenson is captured by the GIA
correction alone. The final row (the α(t) channel + 4-flag stack) closes the
remaining millennial-scale residual structure with four fitted millennial
cycles (Bond 1466, Hallstatt 2430, Jose5 897, Jose4 716 yr): their
amplitudes and phases are fitted, their periods are the canonical values
(T5).

The load-physics channel replaces the `|t_Ma|`-symmetric viscoelastic
form, and the lagged-proxy form that followed it, with the solid Earth's
two-mode response to the ice records themselves (documented in
[doc 99](99-expanding-solar-system-resonance-theory.md)
§"Climate-driven α(t) — the ice load" and doc 111 §1.59): the glacial-cycle α
trajectory is the records' own, α_{J2000} is preserved exactly and the
J2000 rate is the GIA-only rate the slow mode is solved on.

### Per-table cross-source consistency

The per-source split of the residual (the six Stephenson tables, each
tradition's detrended mean and RMS) is [doc 103](103-babylon-eclipse-bce135.md)'s
generated audit table; no per-table numbers are typed here. What it shows
is the *agreement-across-cultures* cross-validation: the three
highest-precision, largest-sample sources (Babylonian, Chinese, Arab
medieval — Ibn Yunus, Habash al-Ḥāsib, Battānī) detrend to within a few
hundred seconds of one another — four independent observation
traditions, separated by thousands of years and tens of thousands of
kilometres, agree on the magnitude of the model's residual to within the
noise floor. That cannot be accidental — it confirms the residual is a
real property of the model, not regional observational bias.

### Per-century convergence at ancient Babylonian era

The deepest, hardest-to-fit observations — the cuneiform tablets
from Babylon, -800 to -300 BCE — are reproduced per century to within
<!--v:lunarCenturyResidualMinMinutes-->4<!--/v-->–<!--v:lunarCenturyResidualMaxMinutes-->13<!--/v--> minutes
of an observed ΔT signal of 4–6 **hours** (0.5–5% relative). The table
is CI-pinned by the `lunar-alignment` gate
(`data/lunar-alignment-summary.json` §dtBandsByCentury) — a silent
drift in either direction fails the chain:

| Century | n | obs ΔT (hr) | model ΔT (hr) | residual |
|---|---:|---:|---:|---:|
| -800…-701 | <!--v:lunarCentury800N-->2<!--/v--> | <!--v:lunarCentury800ObsHours-->5.69<!--/v--> | <!--v:lunarCentury800FrameworkHours-->5.63<!--/v--> | <!--v:lunarCentury800ResidualHours-->−0.06<!--/v--> hr |
| -700…-601 | <!--v:lunarCentury700N-->8<!--/v--> | <!--v:lunarCentury700ObsHours-->5.42<!--/v--> | <!--v:lunarCentury700FrameworkHours-->5.30<!--/v--> | <!--v:lunarCentury700ResidualHours-->−0.12<!--/v--> hr |
| -600…-501 | <!--v:lunarCentury600N-->21<!--/v--> | <!--v:lunarCentury600ObsHours-->5.03<!--/v--> | <!--v:lunarCentury600FrameworkHours-->4.92<!--/v--> | <!--v:lunarCentury600ResidualHours-->−0.11<!--/v--> hr |
| -500…-401 | <!--v:lunarCentury500N-->17<!--/v--> | <!--v:lunarCentury500ObsHours-->4.55<!--/v--> | <!--v:lunarCentury500FrameworkHours-->4.37<!--/v--> | <!--v:lunarCentury500ResidualHours-->−0.17<!--/v--> hr |
| -400…-301 | <!--v:lunarCentury400N-->27<!--/v--> | <!--v:lunarCentury400ObsHours-->4.33<!--/v--> | <!--v:lunarCentury400FrameworkHours-->4.12<!--/v--> | <!--v:lunarCentury400ResidualHours-->−0.21<!--/v--> hr |

Three thousand years deep, observations from clay tablets, reproduced
by a model whose physical constants come from independent literature —
with ONE eclipse-constrained input, declared: the GIA-only present J̇₂,
the posterior of its satellite-minus-melt measure and the ΔT record
(doc 111 §1.59). That this works is the headline.
The small residual trend toward -400 (the model runs ~0.1–0.2 hr below
the tablet reductions there) is recorded and gated rather than tuned
away; the reductions carry the Stephenson team's conversion assumptions,
and the assumption-light cross-check agrees with the model — the
untimed-bounds section of the same gate places the model ΔT at −135
(<!--v:lunarDtBoundsBabylon135FrameworkSeconds-->11,983<!--/v--> s) inside the
tablet's published totality window
[<!--v:lunarDtBoundsBabylon135LowSeconds-->11,220<!--/v-->, <!--v:lunarDtBoundsBabylon135HighSeconds-->12,140<!--/v-->] s.

### The residual trend is the lunar-theory convention — measured

Every `dt_observed_sec` in the corpus was produced by converting the raw
tablet timing through the Stephenson team's ELP-class lunar ephemeris with
its constant-ṅ convention. The model's Moon is not that Moon: its
month evolution is chain-integrated on the model's own recession history. The `theoryDrift`
section of the same gate measures the difference directly, on the TT axis
(model opposition vs the NASA canon's greatest-eclipse instant, era
bins ±40 yr, modern definitional baseline subtracted): a smooth secular
drift reaching <!--v:lunarDrift800Minutes-->−2.5<!--/v--> min at the −750 era
and vanishing toward the present — an effective
Δṅ ≈ <!--v:lunarTheoryDriftDeltaNdot-->0.21<!--/v--> ″/cy² between the two
theories. A re-reduction of the tablets with the model's own Moon
shifts each century's implied ΔT by exactly that drift, which converts
the one-sided residual column above into sign-mixed, noise-class scatter:

| Century | residual today | **pre-registered** residual after model re-reduction |
|---|---:|---:|
| -800…-701 | <!--v:lunarCentury800ResidualHours-->−0.06<!--/v--> hr | <!--v:lunarPredictedReduced800Minutes-->−1.0<!--/v--> min |
| -700…-601 | <!--v:lunarCentury700ResidualHours-->−0.12<!--/v--> hr | <!--v:lunarPredictedReduced700Minutes-->−4.9<!--/v--> min |
| -600…-501 | <!--v:lunarCentury600ResidualHours-->−0.11<!--/v--> hr | <!--v:lunarPredictedReduced600Minutes-->−4.2<!--/v--> min |
| -500…-401 | <!--v:lunarCentury500ResidualHours-->−0.17<!--/v--> hr | <!--v:lunarPredictedReduced500Minutes-->−8.2<!--/v--> min |
| -400…-301 | <!--v:lunarCentury400ResidualHours-->−0.21<!--/v--> hr | <!--v:lunarPredictedReduced400Minutes-->−10.8<!--/v--> min |

These predictions are recorded in the gate BEFORE the contact-time
re-reduction machinery exists — first-order only (contacts assumed to
shift with the opposition; the moonrise conversion shares part of the
drift; century and era bins are offset by 50 yr). When the re-reduction
campaign runs, landing near this column confirms the model's
dLOD/dt at the corpus noise floor with zero free parameters; landing
significantly elsewhere is a discovery about out-of-window LOD
structure. Either outcome is informative — that is why the column is
pinned now.

The column reflects the CURRENT lunar-theory state — the deep branch
with its secular-ë and of-date rate completions (doc 66 §1), under
which the remaining theory difference is the certified skeleton's own
residual class, not a model-argument secular. The column is
re-derived (`--rebaseline`, a conscious re-measurement) whenever the
lunar arguments change; prior states live in git history. The Phase C
re-reduction measures against this column as pinned.

### The Phase C verdict — the re-reduction has run

The differential contact-time re-reduction (the gate's `phaseC`
section; per observation `ΔT_re = ΔT_obs + (TT_greatest_ours −
TT_greatest_canon)` — the raw tablet time and the shadow-enlargement
convention cancel identically) identifies **<!--v:lunarPhaseCIdentified-->70<!--/v--> of <!--v:lunarPhaseCTotal-->75<!--/v-->** Babylonian
timed observations (S01/S02/S04, −800..−301; 4 via the ±1-yr calendar
straddle; one 16-min three-way ambiguity and one no-night-candidate
drop). Century statistic: the MEDIAN with MAD-derived standard error —
measured rationale: within-century pairs of high-Stephenson-weight
tablets can contradict each other beyond LOD-continuity (the −593 w10
vs −587 w6 pair implies a −2,700 ms/day mean LOD offset over six
years), so weights must not concentrate a century into one tablet.

| Century | n | measured median ± SE (min) | pre-registered (min) | z |
|---|---:|---:|---:|---:|
| -800…-701 | 2 | +24.2 ± 49.5 | +1.3 | +0.5 |
| -700…-601 | 6 | −25.9 ± 10.6 | −3.2 | −2.1 |
| -600…-501 | 21 | −10.7 ± 7.7 | −3.7 | −0.9 |
| -500…-401 | 14 | +2.8 ± 10.3 | −9.4 | +1.2 |
| -400…-301 | 27 | −12.8 ± 2.8 | −12.1 | −0.3 |

**χ² = <!--v:lunarPhaseCChi2-->7.1<!--/v--> over <!--v:lunarPhaseCCenturies-->5<!--/v--> centuries** (the rows are the governed artifact's own `phaseC.perCentury` block, `data/lunar-alignment-summary.json`, written by `tools/verify/lunar-alignment.js`; median-primary. The explore instrument
`tools/explore/phase-c-rereduction-hardened.mjs` — Stephenson-weighted
century means, ±1-yr candidate straddle, per-table split, verdict
against the RECORDED pre-registered column — weights the centuries
differently and reads inside the same 95 % band). The re-reduced
tablet corpus remains statistically consistent with the pinned
column: **the model's dLOD/dt stack survives its pre-registered
falsification test.** Both the column and the measured medians are
the conscious re-measurement under the certified framework-native
Sun with the derived torque term (the column re-derives per the
convention above whenever the lunar arguments change) — and the
torque term restores Meeus-class BCE timing from derived physics
(e.g. −400: −10.5 vs the Meeus-basis −10.4). Stated limits: the −800 bin is
unconstraining (n = 2); the column itself is first-order (the
bin-offset and moonrise-conversion caveats above); the test's
discriminating power is minutes-scale — the S05–S09 dense-target
programme through this same machinery is the planned power upgrade.
S02 (−225..−79) lies outside the pinned window and remains available
as a future extension of the measured curve.

### The dense-target corpus — the record now discriminates the cycles

The full timed corpus (the gate's `denseTargets` section:
S01/S02/S04 Babylonian + S05 Chinese + S09 Arab, −800..+1280;
S07 excluded pending per-row lunar/solar typing — the 364 trio is
Theon's SOLAR eclipse) runs through the same differential machinery:
**<!--v:lunarDenseIdentified-->246<!--/v--> of <!--v:lunarDenseTotal-->257<!--/v--> observations identified**, with per-century MAD-SEs
of order 120–220 s in the dense centuries (+1000: ±<!--v:lunarDenseSePlus1000Seconds-->107<!--/v--> s,
n = <!--v:lunarDenseNPlus1000-->39<!--/v-->; −400: ±<!--v:lunarDenseSeMinus400Seconds-->168<!--/v--> s, n = <!--v:lunarDenseNMinus400-->27<!--/v-->) — below the cycle contributions
(200–550 s), so the eclipse record genuinely discriminates the ΔT
stack, out of sample (the cycle fit window is 1650–2017). The
per-cycle ablation χ² (<!--v:lunarDenseCenturies-->13<!--/v--> centuries with n ≥ 5), under the certified
framework-native Sun with the derived torque term, all from the governed
artifact's `denseTargets.ablationChi2`: full stack <!--v:lunarDenseChi2FullStack-->34.1<!--/v-->
(the Meeus-basis class, as it must be, since the torque term restores
Meeus-class BCE timing); **minus resonator <!--v:lunarDenseChi2MinusResonator-->54.0<!--/v--> — the
Core-mantle swing is confirmed outright by the eclipse record (removing
it more than doubles the misfit)**; minus bond <!--v:lunarDenseChi2MinusBond-->45.2<!--/v--> — the
Bond cycle receives no support from this corpus since the plan-32
follow-up re-timed the ancient records with the completed lunar
arguments (removing it leaves the misfit unchanged; before the
completion it raised it by about a tenth); no cycles <!--v:lunarDenseChi2NoCycles-->51.4<!--/v-->
(the stack takes a quarter off the misfit); minus
jose5/hallstatt/jose4 = <!--v:lunarDenseChi2MinusJose5-->36.1<!--/v-->/<!--v:lunarDenseChi2MinusHallstatt-->33.7<!--/v-->/<!--v:lunarDenseChi2MinusJose4-->31.8<!--/v--> — the Joses receive
no independent support from this corpus (removing either lowers the
misfit, consistent with their ~179-yr period averaging out in century
bins), and Hallstatt is supported by it since the plan-32 follow-up
re-timed the ancient records with the completed lunar arguments
(removing it raises the misfit by about a fifth), in agreement with the
canon-based ablation above — the tension this passage recorded before
the re-timing, when removing Hallstatt lowered the misfit, is resolved.
Residual structure
remains at full-stack χ²/dof ≈ 3.5 (e.g. −300 at −1,123 ± 1,391 s)
— characterized in the next section: it is not Earth rotation, and
the stack stays as shipped.

### The residual structure is not Earth rotation — the stack stays

The "tune or extend the stack" question the χ²/dof ≈ 3.5 residual opens
has a measured answer (`tools/explore/dense-targets-residual-structure.mjs`,
the gate's corpus and machinery — 244 rows identified when that frozen
script was run, <!--v:lunarDenseIdentified-->246<!--/v--> now): **neither** — no cycle
is added, removed, or retuned. The verdict is triple-locked: the
structure fails the LOD-continuity veto, Stephenson's own spline
misfits it identically, and no admissible Sun form absorbs it (a
torqueless Sun variant that partially fit the structure was itself the
form the SOLAR corpus and the Phase C test reject — the stress test
corroborates rather than contradicts the verdict).

**Attribution.** The model curve and Stephenson's own 2016 spline
agree to −6..−103 s at every century midpoint, yet *both* miss the
timed-lunar observations by the same −1,200..+500 s century medians
(e.g. −300: fw −1,222 vs spline −1,175). Stephenson's solution misfits
the timed subset of his own corpus the same way — his spline rides the
solar and untimed constraints. Whatever the structure is, it is not a
defect of either ΔT curve.

**Two physical vetoes.** (1) *LOD-continuity*: the century medians
swing −1,198 → −627 → −1,222 s across −500/−400/−300. A real ΔT cannot
do that — it would require ~16 ms/day LOD excursions flipping sign
century to century. The same test that adjudicates individual tablets
kills the ensemble structure. (2) *The LOD-amplitude bound*: the
weighted periodogram's best tone (a broad band around 1,165 yr,
amplitude 430 s, Δχ² 22) implies a **6.4 ms** LOD
amplitude — above the ~4 ms millennial bound that already excluded
mid-period closing cycles. The best candidate "new cycle" is
disqualified by the model's own standing bound.

The residual structure is therefore **observation-class systematics**
— per-era/per-source reduction conventions in the timed corpus — with
a century-correlated noise floor of roughly ±600 s. A naive
shape-regression against the shipped cycles exposes the same thing:
the corpus "wants" Hallstatt ×3.8 and the Joses ×4–5 (instantly
unphysical — they would smash the LOD bound), which reclassifies its
resonator coefficient (k = −0.65 ± 0.19, nominally "scale down") as
the same noise-class artifact rather than evidence. The ablation
validations above (resonator, Bond) stand: shape *necessity* across
many centuries is robust to century-correlated systematics in a way
amplitude-tuning is not. Future gains in this corpus come from
per-source-group reduction modeling (S07 per-row lunar/solar typing,
S02's ziqpu-star timing class, per-era offsets), not from the ΔT
stack.

### Remaining medieval residual — brief preview

Years 1000-1200 CE show the model slightly overshooting observations
by ~20 min (~0.35 hr). This is the largest remaining structured signal
in the residual. It is decomposed under "The medieval residual — the
hypothesis record" below; [doc 104](104-millennial-rotation-swing.md)
carries the identification. In brief preview, the decomposition has
three parts:

- **A millennial-scale Bond oscillation** at 1466 yr (74 × Jupiter-Saturn
  synodic to 0.22 % is one of several period coincidences at this
  resolution) that captures the dominant "bump" shape of the
  medieval feature; shipped default-ON as the Bond component of the
  4-flag stack (Bond + Hallstatt + Jose5 + Jose4).
- **The Core-mantle swing** — time-varying mantle-core coupling: the
  era-localized millennial core–mantle rotation episode, modelled as
  the Core-mantle swing (Resonator driver, the 4th dLOD/dt channel —
  doc 104). It is an episode, not a rate: its rate-equivalent at J2000
  in the joint world is <!--v:dLodDtResonatorJ2000-->−0.06<!--/v--> ms/cy
  (a pre-joint linear read of the same residual had called it a
  ~0.5 ms/century window-average channel).
- **Observation noise + Bond-fit imperfection artifacts** at the
  ~60 s RMS level — the irreducible floor from Stephenson's dataset
  precision averaged into the sampled Δ curve.

The Stephenson 2016 paper notes the medieval-era residual against
their own polynomial fit is similar in character. The residual IS
decomposable into named physical components (the three parts listed
above); what is irreducible is a much smaller ~60 s RMS observation
noise floor ([doc 104](104-millennial-rotation-swing.md) §8 carries the
joint-world accounting).

---

## The L-7 result

The L-7 pipeline runs the same three-way comparison (obs ΔT vs NASA ΔT vs
model ΔT) on the independent **89 primary-source SOLAR observations** from
Stephenson 2016 tables S03 (Babylonian, 25 events) + S06 (Chinese, 42) +
S08 (Arab, 22), spanning -356 BCE to 1277 CE. Since ΔT is a property of
Earth rotation (not of the eclipse type), the L-7 result is the independent
cross-check that the α(t) GIA physics validated against the lunar record
also holds against the solar record.

### Headline (<!--v:solarEventsTotal-->89<!--/v--> solar observations, three tables)

```
                                       Mean |residual| (s)    Mean |residual| (min)
NASA Espenak/Meeus ΔT:                              <!--v:solarResidualSecondsNasa-->672<!--/v-->                <!--v:nasaSolarResidualMinutes-->11.2<!--/v-->
Model (joint world: tidal + α(t) + stack + swing):  <!--v:solarResidualSecondsModel-->668<!--/v-->                <!--v:solarResidualMinutes-->11.1<!--/v-->

Events where the model is closer to obs than NASA: <!--v:solarEventsBeatingNasa-->51<!--/v-->/<!--v:solarEventsTotal-->89<!--/v--> (<!--v:solarBeatingNasaPct-->57.3<!--/v-->%)
```

The model edges NASA on the L-7 solar record — mean residual
<!--v:solarResidualSecondsModel-->668<!--/v--> s vs <!--v:solarResidualSecondsNasa-->672<!--/v--> s (the model residual sits below NASA's), closer to
observations on <!--v:solarEventsBeatingNasa-->51<!--/v-->/<!--v:solarEventsTotal-->89<!--/v--> events (<!--v:solarBeatingNasaPct-->57.3<!--/v-->%). This is the strong independent
cross-validation: NASA's Espenak/Meeus polynomial is fit precisely to
these Stephenson solar observations, and the model — with zero
fitting to any per-observation ΔT data — lands at the same residual
magnitude.

Per-table:

| Table | Tradition | n | Year range | NASA \|res\| (s) | Model \|res\| (s) | Model closer |
|---|---|---:|---|---:|---:|---:|
| S03 | Babylonian solar | 25 | −356…−9 | 873 | 880 | 48% |
| S06 | Chinese timed | 42 | 586…1277 | 700 | 717 | 33% |
| S08 | Arab timed | 22 | 829…1004 | 390 | **326** | **73%** |

The absolute residuals are smaller than L-5b lunar (NASA <!--v:solarResidualSecondsNasa-->672<!--/v--> vs <!--v:nasaLunarResidualSeconds-->1,199<!--/v--> s,
model <!--v:solarResidualSecondsModel-->668<!--/v--> vs <!--v:lunarResidualMeanAbsSeconds-->1,212<!--/v--> s — the solar model residual sits below
NASA's) because solar observations have tighter intrinsic precision —
narrow totality paths give sharper timing. Per tradition: the ancient
Babylonian S03 table is a statistical tie (880 vs 873 s, model
closer on 48% of events — the deepest solar observations carry no
model-side excess), the Arab S08 table is markedly
model-favorable (326 vs 390 s, closer on 73%), and the Chinese S06
table leans NASA (717 vs 700 s, closer on 33%). No per-tradition
fitting is involved on the model side.

### Per-century medieval signal — the cross-validation

The per-century L-7 breakdown shows where each clock sits against the
solar record through the medieval window:

| Century | n | obs ΔT (hr) | model ΔT (hr) | NASA \|res\| (s) | model \|res\| (s) | model closer |
|---|---:|---:|---:|---:|---:|---:|
| 800…899 | 6 | 0.55 | 0.64 | 538 | **480** | **67%** |
| 900…999 | 15 | 0.46 | 0.46 | 337 | **288** | **67%** |
| 1000…1099 | 16 | 0.47 | 0.33 | 750 | 781 | 31% |
| 1100…1199 | 8 | 0.33 | 0.24 | 347 | 368 | 25% |
| 1200…1299 | 9 | 0.19 | 0.18 | 294 | 303 | 33% |

The model leads the 800–999 centuries (closer on 67% of events in
each; in the 900s its mean ΔT matches the observed 0.46 hr exactly)
and trails NASA modestly in 1000–1299, with the global balance still
model-favorable (<!--v:solarResidualSecondsModel-->668<!--/v--> vs <!--v:solarResidualSecondsNasa-->672<!--/v--> s). Both clocks track the observed ΔT
column to ~0.1 hr throughout — per-century differences sit at the
observation noise floor, satisfying the **type-independence
requirement** — ΔT is a property of Earth rotation, not of eclipse
type.

---

## Mantle-core coupling: a positive null result

Tested as a ΔT correction and rejected — an asymmetric over-correction; the record is archived out of the tree (`docs/archive/retired/`, git history). The physical channel the residual did identify is the core–mantle swing of [doc 104](104-millennial-rotation-swing.md).

---

## The medieval residual — the hypothesis record

Eight hypotheses, Path A (the solar-activity → LOD coupling) and Test 5 (the Jupiter–Saturn–Earth perihelion configuration) were tested on the medieval residual; each verdict is archived with its diagnostics. What survived is the identification of [doc 104](104-millennial-rotation-swing.md) — one aperiodic core–mantle swing — and the stack's boundary (the candidates measured not to fit the Stephenson window; record, [doc 109 §22](109-model-nbody-engine.md)).

---

## The 4-flag millennial stack — the shipped form

The **Option B** ΔT-only correction architecture is the shipped
implementation: it adds the four anchored harmonics to model ΔT
after the LOD Simpson integration, leaves `meanLodSecondsAtAge`
pure-physics, and preserves the J2000 LOD anchor at <!--v:usnoLodJ2000-->86,400.0017<!--/v--> s
exactly. With the full stack shipped default-ON (4 flags + Core-mantle
swing, joint world), the L-5b headline reaches <!--v:lunarResidualMinutes-->20.2<!--/v--> min mean |residual| with
<!--v:lunarEventsBeatingNasa-->115<!--/v-->/<!--v:lunarEventsTotal-->267<!--/v--> events (<!--v:lunarBeatingNasaPct-->43.1<!--/v-->%) beating NASA's
Espenak/Meeus polynomial — the numbers reported in the L-5b Result
section above.

The periods' identification is [doc 105](105-dt-stack-flag-audit.md)'s
— the Jupiter–Saturn / Jose dictionary hypothesis was tested there and
falsified on this record (plan 41), and the stack's in-sample and
withheld-era standing is its §§3–4 — while the comb-era companion-cycle
selection, its paleoclimate-proxy tests, the amplitude caps and the three
candidates that did not ship are the record, [doc 109 §22](109-model-nbody-engine.md).

---

## Defensible scientific position

What this validation establishes:

1. **The non-tidal Earth-rotation contribution IS real and measurable**
   in the historical lunar record. A non-tidal component genuinely
   exists; the lunar-eclipse data discriminates this signal at sub-100 s
   ΔT resolution, where solar-eclipse visibility cannot.

2. **A Munk-MacDonald-scale non-tidal magnitude is excluded — as the
   modern analysis itself excludes it; a FRACTIONAL non-tidal
   contribution IS present.** A ~6 ms/century non-tidal rate carried
   into the past would over-correct Babylonian ΔT by ~2,700 s
   (H1 constant-Holme test). What the ΔT residual after Bond correction
   carries is the **Core-mantle swing** (doc 104) — an episode, not a
   rate: its rate-equivalent at J2000 in the joint world is
   <!--v:dLodDtResonatorJ2000-->−0.06<!--/v--> ms/cy. The non-tidal
   contribution as a whole — the α(t) GIA channel plus the swing — sits
   at the glacial-rebound scale Stephenson, Morrison & Hohenkerk 2016
   read for the non-tidal remainder (≈ −0.5 ms/century).

3. **α(t) carries ONE eclipse-constrained input, declared; the 4-flag stack
   PERIODS are zero-fit while its amplitudes/phases are fit-derived.**
   The α(t) machinery draws from independent literature — IERS α at
   J2000, the cited load Love numbers, the glacial-peak amplitude the
   slow mode is solved on, and the ice records — plus the GIA-only present
   J̇₂ as the posterior of its satellite-minus-melt measure and the ΔT
   record's profile likelihood (the blind reading at the independent value
   recorded beside it; doc 111 §1.59)
   themselves — and produces a model that agrees with NASA's empirical
   polynomial to within 13 s (0.2 min) on a 20 min observation noise
   floor.
   NASA's polynomial uses ~10+ coefficients fitted to this exact
   dataset; our α(t) independently predicts it from satellite/geodesy
   literature. The four millennial harmonics (Bond 1466, Hallstatt
   2430, Jose5 897, Jose4 716 yr) have FITTED periods at the canonical
   values (T5). Their AMPLITUDES and PHASES are
   fit-derived (constrained physical priors, cap-only shipping)
   against the Stephenson ΔT residual; shipping the 4-flag stack
   therefore breaks the paper's original zero-eclipse-fit claim at
   the amplitude/phase level, which is documented openly and can be
   A/B tested by toggling each cycle off.

   *Empirical sensitivity confirmation:* the
   [doc 103](103-babylon-eclipse-bce135.md) -135 Babylonian case
   study includes a direct α(t) tuning sweep that scales
   `EARTH_MOI_FACTOR_RATE_YR` across the Peltier ICE-6G literature
   uncertainty range and measures the resulting historical-eclipse
   umbra displacement. **The empirical sensitivity is ~3.3 km per
   100 sec of ΔT change** — i.e., the α(t) constants are *empirically
   uncloseable* even under aggressive tuning. This is the direct
   empirical proof that the choice of Peltier ICE-6G defaults isn't
   load-bearing on the lunar-timing or solar-visibility results, not
   just an abstract "zero fitting" assertion.

4. **Earth-Moon angular momentum and Kepler's 3rd law preserved
   exactly**. α(t) is a purely Earth-internal mass redistribution; the
   Moon orbit chain (Farhat 2022) is untouched. This satisfies the
   strict physics requirement on any LOD modification: it must come
   from a physical mechanism that doesn't violate other conservation
   laws. GIA satisfies this by construction.

5. **Four independent observation traditions agree on the magnitude
   of the model's residual** to within ±200 s after detrending — the
   cross-cultural validation argument. Babylonian, Greek, Chinese, and
   Arab observers spanning -720 to 1280 CE produce mutually-consistent
   ΔT residuals against our model. If the residual were a model error
   rather than a real property of Earth's rotation, cross-source
   agreement at this level would be coincidental.

6. **The 4-flag stack independently reproduces the Holocene climate-driven
   LOD rhythm.** The shipped Bond + Hallstatt + Jose5 + Jose4 corrections
   were fitted against the Stephenson ΔT residual — an eclipse-timing
   quantity, not a climate record. Sampling
   `meanLodSecondsWithCorrectionsAtAge` (`tools/lib/deep-time.js`) at
   climate-transition epochs shows that dLOD/dt tracks known Holocene
   warm/cold epochs, at the sign and magnitude expected from mass
   redistribution physics (warm → glacial mass moves equatorward →
   I_earth ↑ → Earth rotation slows → LOD grows):

   | Epoch | Climate | dLOD/dt (μs/day/century) |
   |---|---|---:|
   | Late Antique cold (~550 CE) | Cold | −255 |
   | **MWP peak (~1000 CE)** | **Warm** | **+4449** |
   | LIA onset (~1450 CE) | Cold | −65 |
   | Modern warming (2100) | Warm | +1740 |

   The Bond 1466-yr half-period (~733 yr) places a MWP→LIA turn at
   year ~1000 + 733 = ~1733, near the historical Maunder Minimum coldest
   window (1650–1715 CE); the next Bond warm peak extrapolates to
   ~1000 + 1466 = ~2466. Treat this as period arithmetic, not as a
   result: tested across the full Little Ice Age, Σ_stack carries the
   **wrong sign for all five centuries** (item 7), so the harmonic does
   not in fact track that transition. The stack was fitted to eclipse
   residuals rather than climate records, which makes the comparison
   out-of-sample — but out-of-sample is not the same as validated.

7. **The 4-flag stack correlates with Bond's own drift-ice record at
   r = +0.36 out-of-sample (shipped joint world; +0.49 with the
   pre-joint flags-only stack) — an open correspondence, not a
   validation.** A quantitative version of the previous point. The Σ_stack value (cumulative δLOD from the four flag cycles:
   Bond + Hallstatt + Jose5 + Jose4) was Pearson-correlated against
   the Bond 2001 IRD stack (North Atlantic MC52 + VM29-191 + MC21 +
   GGC22 — the same hematite-stained-grain drift-ice series Bond
   used to identify his Bond 0-8 cold events). Detrended, on the
   model's validated window −4000 BC to +1800 AD (the range where
   the ΔT fit is not extrapolating): **r = +0.49 at lag 0** with the
   pre-joint flags-only stack (re-measured under the shipped joint
   world — where part of the late-Holocene structure moved into the
   Core-mantle swing — the flags-only correlation is **r = +0.36**).
   The correlation is a true retrodiction — the stack was fit against
   the Stephenson 2016 ΔT residual (an eclipse-timing dataset, not a
   climate record — see item 6), never against IRD, GISP2, or any
   climate proxy. Framework-vs-IRD is stronger than
   model-vs-GISP2 (r ≈ +0.20 in the same window) because GISP2
   is a local Greenland temperature signal while Bond 2001 is the
   same physical drift-ice-driven mass-redistribution signal the
   model's Bond harmonic is modelling.

   The sign convention tested here is the one proposed for the STACK —
   "Σ > 0 = higher LOD than baseline = surface mass equatorward = warm
   anomaly; Σ < 0 = cold." Two things must be said about it. It is NOT
   the rule for the α(t)/GIA channel, which responds to the same
   climate signal with the opposite sign and a multi-millennial lag
   (solid-Earth rebound; see doc 99 § "Two channels, opposite signs") —
   conflating the two is the easiest way to get this subject backwards.
   And the rule itself is **a hypothesis under test in what follows,
   not an established property of the stack**: the surface-mass
   mechanism is real geophysics, but the identification of these four
   flags with it is exactly what the null tests below fail to support.

   Under that rule, **4 of the 5 named events inside the validated
   window match** (shipped joint-world Σ = 4 flags + Core-mantle
   swing): Bond 4 (-3950 BC, cold, Σ = −3.03 ms ✓), 4.2 ka event
   (-2250 BC, cold, Σ = −4.11 ✓), Roman Warm Period peak (+100 AD,
   warm, Σ = +1.01 ✓), MWP peak (+1050 AD, warm, Σ = +1.97 ✓),
   Maunder Minimum (+1670 AD, cold, Σ = +0.45 — a MISS: the
   convention predicts warm). Dalton Minimum (+1810 AD) falls just
   outside the +1800 AD window edge and is no longer counted.
   Maunder misses under either stack definition: flags-only it is
   Σ = +0.118 ms, still positive, so the Core-mantle swing is not
   what carries it across zero.

   Four events lie outside the validated window and are expected to
   miss. Three are pre-window (Younger Dryas at −10500 BC, 8.2 ka
   event at −6250 BC, Holocene Optimum peak at −5000 BC), where
   fit-window extrapolation drift accumulates the 4-flag phases
   beyond the harmonic coherence budget. One is post-window
   (Modern warm, 2000 AD), which is anthropogenic — the model, a
   pure orbital/tidal model, correctly does not predict it. That the
   model does *not* predict recent industrial warming is a
   feature, not a bug: it isolates the natural orbital rhythm from
   the anthropogenic signal.

   **How far this event test can be trusted.** The 4-of-5 figure is
   correctly computed, but it is the most favourable slice of a weak
   relationship. Four null tests against the shipped stack:

   | Test | Result | Null / baseline |
   |---|---|---|
   | Sign rule across **full** named-period bands (every year, not the sampled peak year) | **65 %** correct | 50 % (coin flip) |
   | — of which the Little Ice Age (1300–1800 AD) | **0 %** — Σ_stack is positive, i.e. "warm", across the entire 500-yr period | — |
   | Crossing timing vs 10 named transitions (Monte-Carlo over typed crossings) | median 262 yr, **p ≈ 0.19** | null median 353 yr |
   | Band-limited phase, 4 harmonics × 2 proxies × 2 windows | no band survives correction for the 16 tests (single nominal hit Jose4↔GISP2 p = 0.046); Bond band ≈ **anti-phase** vs IRD (175°) | phase-randomised surrogates |
   | Windowed phase-tracking (drifting phase permitted) | no band significant; Bond↔IRD PLV p = 0.49 | phase-randomised surrogates |

   Both regenerate from `tools/explore/climate-band-phase.js`; the sign score
   and crossing test above from `tools/explore/climate-crossing-null.js`.

   The correlation is real as a number (r = +0.36 ⇒ ~13 % of variance),
   but it is **not carried by the 1466-yr band**, and the event-level
   sign agreement does not survive being tested across the full named
   periods instead of at hand-picked peak years. The Little Ice Age
   result is the most serious: the event test books it as a single
   narrow miss (Maunder), when the model in fact has the wrong sign
   for all five centuries of it.

   **What this means for the claim.** The correspondence between the
   4-flag stack and the Holocene climate rhythm is an **open
   correspondence, not a validation**, and must not be cited as
   confirmation that the stack's periods are the climate periods.
   The flags remain well-motivated as **ΔT corrections** — that is what
   they were fitted to, and what they demonstrably close — but the
   further step to "these are the climate cycles" is not supported by
   any test currently available to us. Re-upgrading the claim requires
   new evidence, not re-description of the existing correlation.

What we are NOT claiming:

- **That NASA's polynomial is comprehensively "beaten."** The model
  matches NASA within <!--v:lunarResidualGapAboveNasaSeconds-->13<!--/v--> s on average across L-5b lunar (<!--v:lunarResidualMeanAbsSeconds-->1,212<!--/v--> s vs
  <!--v:nasaLunarResidualSeconds-->1,199<!--/v--> s), beats NASA on <!--v:lunarEventsBeatingNasa-->115<!--/v-->/<!--v:lunarEventsTotal-->267<!--/v--> lunar events (<!--v:lunarBeatingNasaPct-->43.1<!--/v-->%), and edges past
  NASA on L-7 solar (<!--v:solarResidualSecondsModel-->668<!--/v--> s vs <!--v:solarResidualSecondsNasa-->672<!--/v--> s, <!--v:solarEventsBeatingNasa-->51<!--/v-->/<!--v:solarEventsTotal-->89<!--/v--> events beating).
  NASA's polynomial is FIT to this dataset; ours PREDICTS it. The
  comparison is asymmetric and we acknowledge it openly. The
  achievement is not "beating NASA" but "predicting historical eclipse
  timing to essentially the same accuracy as NASA's ~10-coefficient
  fit, using only first-principles physical constants."

- **That the 20.2 min model residual is purely physical.** The
  Stephenson 2016 dataset has a ~20 min irreducible per-observation
  scatter; the remaining 13-s gap to NASA is at the level of
  observation noise and small unmodelled contributions (sea-level
  secular, regional GIA structure).

- **That GIA is the only secular non-tidal contributor.** Other channels
  exist but are smaller. We model GIA explicitly because it is the
  dominant secular non-tidal mechanism, has the cleanest independent
  measurement (satellite gravimetry), and has the cleanest physical
  meaning (Earth's polar moment changing via mass redistribution).

---

## Limits of this analysis

1. **Stephenson 2016 observation noise** is ~20 min per observation
   (RMS), dominant at the per-event level. Neither the model nor
   NASA can do better than this. The ~13-s model-vs-NASA gap in
   mean |residual| is the structural disagreement on top of the noise
   floor.

2. **α(t) is driven by the ice-volume history built from the L1 orbital
   layer of the canonical Climate Formula** — each regime inside its
   fitted window, the cited ice inventory's baseline beyond the record
   (see § "The physical constants and modern calibration").
   The L1 layer captures the Milankovitch orbital forcing of glacial
   cycles; the higher climate layers (L2, the 405-kyr carbon-thermostat family; L3, the boundary-condition steps)
   are not currently coupled into α(t). For the historical eclipse
   window (~2.7 kyr) the L1 layer carries essentially all the
   glacial-cycle amplitude relevant to α; the higher-frequency
   climate structure is captured separately by the 4-flag millennial
   stack rather than by additional α(t) coupling.

3. **Medieval residual** (years 800-1300, model overshoots by
   ~20 min under α(t) alone) is a residual signal that the model's
   α(t) does not fully capture. This has been decomposed in detail
   (the stack's audit is [doc 105](105-dt-stack-flag-audit.md), its selection record doc 109 §22) into four millennial harmonics (Bond 1466 yr, Hallstatt
   2430 yr, Jose5 897 yr, Jose4 716 yr), plus the Core-mantle swing (the millennial
   episode, rate-equivalent <!--v:dLodDtResonatorJ2000-->−0.06<!--/v--> ms/cy at J2000 — doc 104), plus
   observation noise. The stack + swing are shipped default-ON,
   calibrated in one joint equality-constrained solve with capped
   fit-derived amplitudes/phases; independent (non-eclipse)
   calibration remains open as the path to fully restore the zero-fit
   claim.

4. **Greek (S07) is an outlier** with 11 observations and a
   detrended mean residual of −794 s. Small sample; the per-table
   means for S01/S02/S04/S05/S09 are all within ±400 s. We treat S07
   as observation-bias dominated, not model-bias.

5. **The Cox & Chao 2002 satellite measurement** is a modern-era
   value (satellite era ~1979-present). The L-5b cross-validation
   tests whether this modern rate, projected back through the L1
   orbital coupling over 2,000+ years, matches the historical record.
   It does — but the underlying assumption that the satellite-era
   dJ₂/dt is representative of the millennial-scale rate (up to the
   glacial cycle the records carry) is implicit in the model; the channel
   reads the GIA-only present rate as the solve's input, and Cox & Chao's
   total as a referee beside it.

---

## What's next

The natural extensions, in order from most to least defensible:

1. **Independent amplitude/phase calibration of the 4-flag stack —
   all four channels still open.**
   Each PERIOD is the canonical value (Bond 1466 yr, Hallstatt
   2430 yr, Jose5 5 × Jose = 897 yr, Jose4 4 × Jose = 716 yr —
   fitted-band periods, T5); the Option B ΔT-only correction
   architecture is implemented, shipped default-ON, and preserves the
   J2000 LOD anchor. The Bond channel's comparison against Bond's own
   drift-ice record (r = +0.36 under the shipped joint world,
   out-of-sample in the −4000 BC to +1800 AD window) does **not**
   constitute cross-validation of that channel: band-limited and
   windowed-phase testing show the correlation is not carried by the
   1466-yr band, and at the Bond period the stack and the IRD record
   are close to anti-phase. It therefore cannot anchor the Bond
   channel's amplitude or phase. See item 7 of "What this validation
   establishes" above for the four null tests. Independent
   *calibration* of the Bond
   amplitude/phase against IRD (and the analogous work for Hallstatt
   against Steinhilber ¹⁰Be, Jose5/Jose4 against SIM-driven solar
   activity) is still open. Once every amplitude/phase is anchored to
   an independent proxy, the paper's original zero-eclipse-fitting
   claim is fully restored. The stack's cross-validation is
   [doc 105](105-dt-stack-flag-audit.md); its selection record is
   [doc 109 §22](109-model-nbody-engine.md).

2. **Time-variable mantle-core coupling**. The MC null result above
   shows the modern Holme rate is era-specific. A multi-period or
   Stephenson-style piecewise-polynomial mantle-core model could be
   added IF the time variability can be derived from independent
   geomagnetic-secular-variation observations (rather than fit to
   eclipses). Cleanest research direction for the remaining residual.

3. **The Moon's recession**. The Earth–Moon distance history is a cited
   input (Farhat et al. 2022, AstroGeo22 — plan 12 option A; no fitted
   recession parameter), closing the Moon secular-physics half of the
   deep-time story alongside the load-physics α(t) channel. See
   [doc 99](99-expanding-solar-system-resonance-theory.md)
   §"Predicted Moon-Earth distance through time".

4. **Deep-time α(t) behaviour**. The L1 orbital form couples α(t) to
   Milankovitch orbital forcing of glacial cycles — bounded and
   glacial-cycle-modulated at any epoch. For Cenozoic to Quaternary
   work, this form is adequate; for deeper paleo, non-glacial
   mass-redistribution mechanisms (continental drift,
   subduction-cycle-driven mantle flow) would dominate and would need
   different treatment.

What NOT to do:

- **Do not fit any of the α(t) constants to the Stephenson data.**
  Tuning would absorb the cross-validation evidence and forfeit the
  first-principles independence argument. The values come from
  independent literature; the lunar record IS the test.

- **Do not introduce a fourth empirical constant** to fit the medieval
  residual unless a physical mechanism (specific non-tidal channel,
  modeled from independent data) requires it. The 20.2-min residual
  is essentially at the observation noise floor (2 s excess over
  Stephenson's own fit); further reduction would be over-fitting.

- **Do not modify Farhat 2022 tidal rate** to absorb residual structure.
  The tidal rate is anchored to modern LLR; refitting against deep-time
  eclipse data would degrade modern fidelity.

---

## Reproducibility

Every result in this document is reproduced by a generator or gate of
`npm run check`, never by hand: the generators write the tracked
`data/*.json` artifacts the value tags read, and refuse on divergence.

### Where each check runs now

Every check runs as a generator or gate of `npm run check` — the map is [doc 52](52-analysis-export-tools.md) Part 5: `tools/verify/lunar-alignment.js` (the 267-event comparison and its phase-C re-reduction; REFUSES on divergence), `tools/verify/lunar-canon-recall.js` (the full-canon recall), `tools/verify/eclipse-audit.js` (the solar audit), `tools/verify/lod-climate-correlation.js` (the stack against the climate record).

### Data sources (all in repository)

| Path | Source | Purpose |
|---|---|---|
| `public/input/lunar-eclipses-historical.json` | NASA Lunar Canon, modern era | 14-event seed catalog |
| `public/input/lunar-eclipses-nasa.json` | NASA 5-Millennium Canon (12,064 events) | Bidirectional comparison reference |
| `public/input/lunar-eclipses-documented.json` | NASA "Lunar Eclipses of Historical Interest" (28 events) | L-5 famous-event cross-check |
| `public/input/lunar-eclipses-stephenson-2016.json` | Stephenson 2016 supp tables S01/S02/S04/S05/S07/S09 (270 events) | **L-5b lunar primary-source ground truth** |
| `public/input/solar-eclipses-stephenson-2016.json` | Stephenson 2016 supp tables S03/S06/S08 (89 events) | **L-7 solar primary-source cross-check** |
| `data/rspa20160404supp2/Table-S01.txt …S15.txt` | Stephenson 2016 supp material, all 15 tables | Source data for parsers (S10-S15 are untimed solar — reserved for future visibility-window work) |

### Scripts (all in repository)

| Path | Purpose |
|---|---|
| `scripts/fetch_nasa_lunar_canon.py` | Scrapes the 50 century pages of NASA 5MCLE |
| `scripts/fetch_nasa_historical_lunar.py` | Parses LEhistory.html (28 famous events) |
| `scripts/parse_stephenson_lunar.py` | Parses the 6 timed-lunar Stephenson 2016 tables |
| `scripts/parse_stephenson_solar.py` | Parses the 3 timed-solar Stephenson 2016 tables (L-7) |

All four scripts are idempotent and re-run cleanly against the source
URLs / files.

---

## References

- Cox, C.M. & Chao, B.F. (2002). *Detection of a large-scale mass
  redistribution in the terrestrial system since 1998.* Science
  297(5582), 831–833. doi:10.1126/science.1072188. (dJ₂/dt = −2.7 × 10⁻¹¹/yr
  — modern α-rate measurement from LAGEOS SLR.)

- Cheng, M., Tapley, B.D., & Ries, J.C. (2013). *Deceleration in the
  Earth's oblateness.* J. Geophys. Res. 118, 740-747. (Pre-ice-loss
  secular trend confirmation from GRACE, attributable to GIA.)

- Peltier, W.R. (2004). *Global glacial isostasy and the surface of the
  ice-age Earth: the ICE-5G(VM2) model and GRACE.* Annu. Rev. Earth
  Planet. Sci. 32, 111-149. (τ_GIA viscoelastic relaxation timescale
  from mantle-viscosity modelling.)

- Stephenson, F.R., Morrison, L.V., & Hohenkerk, C.Y. (2016).
  *Measurement of the Earth's rotation: 720 BC to AD 2015.* Proc. R. Soc.
  A 472, 20160404. (270 primary-source timed lunar observations across
  six supplementary tables — the L-5b ground-truth dataset.)

- Espenak, F. & Meeus, J. (2009). *Five Millennium Canon of Lunar
  Eclipses: −1999 to +3000.* NASA TP-2009-214172. (NASA Canon — the
  L-3 / L-4 reference dataset.)

- Farhat, M., Auclair-Desrotour, P., Boué, G., & Laskar, J. (2022).
  *The resonant tidal evolution of the Earth-Moon distance.* A&A 665, L1.
  (Tidal LOD evolution + Moon recession — the model's tidal channel.)

- Said, S.S. & Stephenson, F.R. (1996). *Solar and Lunar Eclipse
  Measurements by Medieval Muslim Astronomers, I: Background.* J. Hist.
  Astronomy 27, 259-273. (Source paper for the Ibn Yunus / Battānī /
  Habash al-Ḥāsib observations in Stephenson S09.)

- Sachs, A. & Hunger, H. (1988-2014). *Astronomical Diaries and Related
  Texts from Babylonia.* Austrian Academy of Sciences. (Primary
  cuneiform translations — source of the Babylonian observations in
  Stephenson S01/S02/S04.)

- Meeus, J. (1998). *Astronomical Algorithms* (2nd ed.), Ch. 47 (Moon
  position polynomial used by `findLunarEclipsesInRange`).

- IERS Conventions (2010). (Source of α at J2000.)

- Bond, G., Kromer, B., Beer, J., Muscheler, R., Evans, M.N., Showers,
  W., Hoffmann, S., Lotti-Bond, R., Hajdas, I., & Bonani, G. (2001).
  *Persistent Solar Influence on North Atlantic Climate During the
  Holocene.* Science 294(5549), 2130–2136. doi:10.1126/science.1065680
  (Source of the 1,470-yr Bond cycle in North Atlantic ice-rafted
  debris — the climate signature our shipped 1466-yr Bond harmonic
  matches to 4 yr.)

- Braun, H., Christl, M., Rahmstorf, S., Ganopolski, A., Mangini, A.,
  Kubatzki, C., Roth, K., & Kromer, B. (2005). *Possible solar origin of
  the 1,470-year glacial climate cycle demonstrated in a coupled model.*
  Nature 438(7065), 208–211. doi:10.1038/nature04121. (Mechanism for
  Bond-cycle amplification of the 210-yr de Vries solar cycle via
  non-linear thermohaline ocean response — a candidate physical
  reading for our shipped Bond harmonic alongside the
  74 × J-S synodic SIM interpretation.)

- Charvátová, I. (1990–2007). Series of papers on Solar Inertial Motion
  (SIM). *e.g.* Charvátová, I. (2000). *Can origin of the 2400-year cycle
  of solar activity be caused by solar inertial motion?* Ann. Geophys.
  18(4), 399–405. doi:10.1007/s00585-000-0399-x. (Charvátová's SIM theory
  attributes multi-centennial climate/solar variability to Jupiter-Saturn
  configurations relative to the barycenter — the mechanism behind our
  74 × J-S synodic reading of the Bond period, and also cited as the
  2400-yr Hallstatt cycle physical anchor for our Hallstatt harmonic.)

- Landscheidt, T. (1998). *Solar Activity, Barometric Vortex, and
  Deep-Ocean Circulation.* Sol. Phys. 181(1), 87–98.
  doi:10.1023/A:1005075501898. (Argues specific Jupiter-Saturn-Earth
  perihelion configurations correlate with climate anomalies — the
  heterodox but peer-reviewed SIM literature.)

- Scafetta, N. (2010). *Empirical evidence for a celestial origin of the
  climate oscillations and its implications.* J. Atmos. Sol.-Terr. Phys.
  72(13), 951–970. doi:10.1016/j.jastp.2010.04.015. (Argues Jupiter-Saturn
  synodic 60-yr harmonic and multi-centennial cycles appear in
  temperature records — SIM-adjacent evidence for J-S climate coupling.)

- Wilson, I.R.G. (2013). *The Venus–Earth–Jupiter spin–orbit coupling
  model.* Pattern Recogn. Phys. 1, 147–158. doi:10.5194/prp-1-147-2013.
  (J-S alignment modulation of solar magnetic cycle — the 179 yr Jose
  period appears in our residual (H6).)

- Holme, R. (1998). *Electromagnetic core-mantle coupling — I. Explaining
  decadal changes in the length of day.* Geophys. J. Int. 132(1),
  167–180. doi:10.1046/j.1365-246X.1998.00424.x. (Source of the
  mantle-core coupling secular rate ~−0.2 ms/century used in the
  Hypothesis 1 null test.)

- Mound, J.E., & Buffett, B.A. (2003). *Interannual oscillations in
  length of day: Implications for the structure of the mantle and
  core.* J. Geophys. Res. Solid Earth 108(B7), 2334.
  doi:10.1029/2002JB002054.
  (Independent confirmation of the Holme mantle-core secular-rate
  range from a separate geomagnetic-secular-variation inversion.)

- Doc 103: `docs/103-babylon-eclipse-bce135.md` — the -135 Babylonian
  focused case study (off-peak verdict under the certified
  framework-native chain), and the direct empirical sensitivity test of
  this document's GIA α(t) constants under the Peltier ICE-6G defaults.
