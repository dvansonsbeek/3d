---
docVersion: 1.0
modelVersion: v27.21
coefficients: sha256:2f3adeea10c60a99
status: current
---

# The model's own N-body: engine, frequencies, and the retirement record

This record collects what the model established about the perihelion and
node rates once it integrated the solar system with **its own instruments**
— a 9-body Newtonian integrator seeded from the observed J2000 state,
later a Wisdom–Holman engine, and a frequency analysis — instead of quoting
secular theory. It grew out of the Mercury-anomaly work in doc 13 §1.5
(the projection identity, the transit test and the candidate slot stay
there); an archived first-order Laplace–Lagrange derivation asked the
question this doc answers (a self-consistent secular solution from the
model's own dynamics). Every comparison below
is labelled by what it is: **theory-vs-theory** (our integration against
another integration or against secular theory — agreement shows the
calculation is consistent, nothing more) or **theory-vs-observation**
(transits, ranging-constrained positions, the measured J2000 values). An
ephemeris is not an observation.

> **Status.** The lattice this record tests, and the fitted unit H
> its "8H/N" notation divides, are retired: the integer laws at plan 07 R6,
> the unit with its counters, combs and the H/3 eccentricity law at plan 09.
> The notation below is the record's own. What ships is the N-body chain and
> series and the composed precession clock T_p(t); §22 is the record table
> of the comb-era research deleted at plan 09 step 7e.

Instruments (all `tools/explore/`): `perihelion-observation-audit.mjs`,
`nbody-wh.mjs`, `nbody-long-window-test.mjs`, `naff-frequencies.mjs`,
`derived-earth-orbit-vector.mjs`, `lattice-beat-null-test.mjs`; the bound
campaign (archived): `nbody-forces.mjs` (the force plugins), `ebound-experiment.mjs`,
`ebound-shapes-run.mjs`, `pibound-experiment.mjs`, `pibound-strata-run.mjs`,
`zbound-experiment.mjs`, `zbound-l-projection.mjs`. Their headers carry the
measured numbers; this doc carries the reading.

## 1. Three quantities that get conflated

(A) an eigenfrequency or first-order secular *mean* — a ≥ 10⁵-yr average of
one mode; (B) the instantaneous secular rate at this epoch — what an N-body
integration gives now; (C) a short-window trend through an osculating
element (WebGeoCalc, 1800–2100). Saturn is the worked example: first-order
Laplace–Lagrange gives +1,867 ″/cy (A); the window trend is −1,600 (C); the
standard mean elements for 1800–2050 already read −1,508 (B). The theory
does not "assume prograde"; the first-order *approximation* does, and nobody
predicts with it.

Neptune is the extreme C-type case: on a near-circular orbit the osculating
perihelion direction swings through the full circle on a decades-long cycle,
and the chain follows WebGeoCalc's osculating ϖ through that swing to a
fraction of a degree (the Perihelion of Planets Verification panel shows both
series). The Planet Info panel and the website's planet figure print that
osculating value by design; JPL's J2000 *mean* element for Neptune is the
orbit-averaged quantity and sits several degrees away from it — a different
quantity, not a disagreement.

Earth is the case where the chain and the series part by physics, not by
type (plan 21, measured on the model's own 1PN runs). The chain's Earth row
is a point-mass window rate — 1154.4 ″/cy in the J2000 ecliptic — and the
one-source series' ϖ̇ is 1160.9 ″/cy: the series' ±10-Myr run carries the
calibrated lunar quadrupole on the Sun–EMB interaction, which advances the
Earth–Moon barycentre's perihelion by the missing 6.5 ″/cy (≈ ¾·n·q̃·(a_M/a)²),
and the literature's mean element reads 1161.2 (Simon 1994 / Meeus 31.B, with
the same curvature +10.7 ″/cy per kyr and ė −4.204e-5/cy against the series'
+10.6 and −4.203e-5). WebGeoCalc's 1800–2100 fit to the osculating element,
1156.95, is a C-type window value and sits between the two. The chain's Earth
row is the planets' path and feeds no Sun or Earth surface; every published
Earth ϖ and e, and the eclipse Sun, read the series (doc 110 chain 1.1).

Even C is not one number: the same DE series
(`public/input/wgc-perihelion-data.json`, its `windowRates` fields) fits
−1,599 over the full 300-yr window (15 cycles of the 19.9-yr Jupiter–Saturn
oscillation — the wiggle averages out, and the value agrees with the
mean-element B) but −3,337 / −3,669 / −3,094 over its three century-scale
sub-windows (1800–1900, 1900–2026, 2026–2100 — only 4–6 wiggle cycles each,
so the fit is dominated by the wiggle's edge phase). The site's reference
value ~−3,400 (`saturnObservedRateArcsecCy`) is the rounded representative
of that century-window family; the −1,600 used in §2 is the 300-yr fit.
Same data, different spans — a C-type number must state its window.

## 2. Observation-first audit — what is measured, what is integrated

`perihelion-observation-audit.mjs` puts B beside C for every planet using
the model's own 9-body Newtonian integrator (DE440 mass ratios, no
relativistic term), seeded from the J2000 state vectors of the JPL
ephemeris (Horizons). Two numerical traps were measured on the way and are
recorded in the script: seeding from Standish's *mean* elements loses the
phase of the 883-yr great-inequality term and mis-states Saturn by 1,300
″/cy; and RK4 at dt 0.5 d produces +85 ″/cy of purely numerical apsidal
drift for Mercury (0.05 d → 0.01 ″/cy).

What the C column is must be said exactly: the WebGeoCalc series is **not
an observation** — it is the JPL planetary ephemeris (NAIF kernel set 1, a
DE4xx integration *with* relativity, fitted to optical astrometry 1800–1970
and to ranging since; 2026–2100 is prediction) rendered as osculating
elements. So N-body − DE compares two integrations; for the outer planets
that is integrator against integrator and agreement is expected, and the
data content lies where the two differ in physics — Mercury — whose
raw-data statement is the transit record (doc 13 §1.5).

Result, same window, same estimator (N-body − DE, ″/cy): 1800–2100 —
Mercury **−43.0**, Earth −6.3, Mars −1.4, Jupiter −32, Saturn +23 (−1,577
vs −1,600, retrograde in both), Uranus +0.3; 1900–2026 — Mercury **−43.0**,
Earth −12.2, Mars −0.8, Jupiter −225, Saturn −153 (−3,822 vs −3,669),
Uranus +107; Venus and Neptune have ill-conditioned ϖ (e < 0.01). The outer
planets' window "rates" swing by thousands of ″/cy between the two windows
in *both* series (great inequality, 59-yr conjunction cycle): there is no
single rate for them on spans this short, and neither −1,600 nor −3,669 is
a Saturn observation. Mercury is −43.0 in both windows.

With the first post-Newtonian term switched on (`gr=1`) the Mercury
residual becomes −0.0 and no other row moves beyond the window scatter
(Mars −0.1, Venus +0.4, Earth −2.5): the single omitted term closes the
single open row.

**Masses cannot carry the 43** (the `scale=` and `elem=node` options). A
single perturber raised by the amount that gives Mercury +43 breaks Earth
and Mars (Venus ×1.155 → Earth +48; Jupiter ×1.28 → Mars +354). A joint
least-squares mass set exists that fits every perihelion row (Venus +18 %,
Earth −9 %, Mars −64 %, Jupiter +1 %, Saturn +2 %) but breaks the node
column by 10–65 ″/cy where the baseline masses reproduce every node rate to
0.1. The perihelia and the nodes are set by the same masses through
different geometry, and only Mercury's perihelion is off. Whatever supplies
the 43 must act on the apsidal line without touching the node, and
preferentially at Mercury — the constraint written into the candidate slot
of doc 13 §1.5.

## 3. The engine

`nbody-wh.mjs` is a Wisdom–Holman integrator in democratic-heliocentric
coordinates (exact universal-variable Kepler drifts, planet–planet kicks,
optional 1PN Sun–planet term, energy and angular-momentum diagnostics). It
is exact for the two-body problem at any step, reproduces the RK4 dt 0.05 d
reference to the digit at 1–2-day steps, holds |ΔE/E| at 10⁻⁹ and
|ΔL|/L at 10⁻¹⁴ over 1 Myr, and is twenty times faster (1 Myr in 13
minutes). A plain 4th-order Yoshida composition in Cartesian coordinates was
tried first and is a recorded negative result: worse than RK4 at equal cost
(−74 ″/cy at 0.25 d). The engine's physics content — the Sun and eight
planets as point masses with the Earth–Moon system as one body; not the
Moon separately, not the Sun's J₂, not asteroids, not Earth's spin — is
stated in the module header so that a run's scope is not overstated. Two
optional ingredients extend it, each recorded in the dump's `physics`
block: `lunar=1`, the Moon's quadrupole on the Sun–EMB interaction at a
coefficient calibrated against a real-Moon run, and `asteroids=1`, Ceres,
Vesta and Pallas as force-only bodies. The shipped ±10-Myr run carries
both (§17 measures what they change); the 1-Myr era-local run carries
neither.
Beyond ~5 Myr a single trajectory is one realisation of a chaotic system:
frequencies and amplitudes are robust, phases are not.

## 4–13. The lattice experiments — archived

Sections 4 and 6–13 (the lattice tested at its own quantity type, the beat correspondences with a null, the derived Earth orbit vector, the divisor restatement, the force-plugin sandbox, the founding observation, the three bound universes, the 13:3 permanence question) were the audit's record of the retired integer-law reading. They are archived out of the tree (`docs/archive/retired/`; git history carries them). What survives of them as physics is in §§14–21; the retirements themselves are §23.

---

## 5. The frequencies

`naff-frequencies.mjs` (Laskar's NAFF on z = e·e^{iϖ} and ζ = sin(i/2)·e^{iΩ},
with a least-squares amplitude refit and a merge of frequencies closer than
the resolution) returns the secular frequencies of the solar system from the
model's own Newtonian system: Jupiter g₅ = 4.2562 ″/yr (La2004 4.2575),
Saturn g₆ = 28.2453 (28.2450), Mars g₄ = 17.903 (17.916), s₆ = −26.3477
(−26.3479), s₇ = −3.000 (−2.9925) — La2004 as tabulated in Laskar et al.
2011 Table 6. With the 1PN term on, Mercury's g₁ moves
from 5.103 to 5.576 ″/yr (La2004 5.59): the omitted term raises Mercury's
long-term apsidal frequency by 0.473 ″/yr = 47 ″/cy — the 43 of the present
epoch seen at the quantity-A level. Theory-vs-theory throughout; the value
of this section is that the model's engine is now shown to be the standard
secular system, so anything it says next about the lattice is said by the
same engine.

## 14. The mass-scaling of the secular modes — measured beyond first order (W5)

The two-expansions programme's scaling law — every Newtonian secular
frequency ∝ M☉ under adiabatic solar mass loss, hence the 405-kyr g₂−g₅
metronome period ∝ 1/M☉ — is exact **at first order** (it is the
Laplace–Lagrange result; `tools/explore/solar-mass-scaling.mjs` measures
exponent 1.000 on every L-L slot *by construction*, and the same
first-order matrix puts the beat period at 347 kyr against the true
405.6 — a 17 % miss that is entirely g₅'s missing second-order content).
W5 measured the response of the **real** system: time-varying GM☉ in the
WH engine (`nbody-wh.mjs` `gmSunOfT`, slow-ramp approximation, constant
path bit-identical), a 1 % mass step between two 4-Myr constant-mass
windows, NAFF per window, and a constant-mass twin whose window-to-window
ratio removes the system's natural frequency wander
(`tools/explore/w5-gm-ramp.mjs`; full tables in its RESULT header).

Measured, controlled (twin-referenced), reproduced at δ = 1 % and 0.5 %:

- **Adiabat exact in flight**: windowed-mean a·M invariant to 1e-9
  (inner planets) across the ramp; e untouched.
- **The planets' own modes scale**: g₁ +125/+65 ppm, g₂ +38/+21,
  g₄ +91/+43 off the exact-∝M prediction — first-order law confirmed
  dynamically at the 1e-4 level.
- **The giant modes under-scale**: g₅ (read identically through Earth,
  Jupiter and Uranus) has a mass-independent share s = 11.7 %; g₆
  s = 10.1 % — O((m/M)²) secular content, Great-Inequality-amplified,
  scaling as M⁰ (n·(m/M)² → λ²·λ⁻²), matching the Brouwer–van Woerkom
  second-order magnitude for g₅ (~13 %) and the L-L-vs-true gap above.
- **The 405-kyr ruler**: the g₂−g₅ beat responds as
  **M^(1.153 ± 0.002)** (exponents 1.154 and 1.152 at the two step
  sizes), i.e. P₄₀₅ ∝ M^−1.153 at the J2000 configuration — ~15 % more
  mass-sensitive than the first-order 1/M statement. Spalding 2018's
  published 1/M relation is the first-order case, quoted at a precision
  (~1 significant figure) that cannot resolve the correction.

**The analytic bracket** (engine-independent inputs: Laskar 2004's true
g's; the first-order L-L values cross-checkable against the published
Brouwer–van Woerkom linear theory): the total second-order content of g₅
is the L-L gap, 1 − 3.685/4.2575 = 13.4 %. If ALL of it were
mass-independent the beat exponent would be
1 + 0.134·g₅/(g₂−g₅) − 0.005·g₂/(g₂−g₅) ≈ **1.167** — the upper bound.
The measured 1.153 says 87 % of the gap is the M⁰ part; the remaining
13 % of the gap carries mass-dependence. That the gap and the share are
NOT the same thing in general is proven by g₆: its L-L gap is ~22 %
(linear g₆ ≈ 22.0 vs true 28.25 — the famously large GI correction)
while its measured M⁰ share is 10.1 %. So the analytic route brackets
(1.000 < exponent ≤ 1.167) and the dynamical measurement places the
value inside the bracket; it cannot replace the measurement.

**The record is a generator's (plan 42).** The engine's measurement is
`tools/verify/w5-mass-exponents.js --write` → `data/w5-mass-exponents.json`: W5's protocol on the WH engine for
the NEWTONIAN system and the REAL one (the 1PN term and the Earth–Moon
quadrupole on, both reading the ramped GM☉), at δ = 1 % and 0.5 % each — eight
8.5-Myr integrations in parallel (~3.4 h), NAFF per window, the controlled
ratio; the plain run re-derives every exponent from the recorded frequencies
(0.06 s). It reads **<!--v:p405MassExponentEngine-->1.153<!--/v--> ±
<!--v:p405MassExponentEngineSigma-->0.002<!--/v-->** for the Newtonian
system (W5's 1.153 ± 0.002 reproduced; g₂
<!--v:gTwoMassExponentEngineNewtonian-->0.9960<!--/v-->, g₅
<!--v:gFiveMassExponentEngineNewtonian-->0.8827<!--/v-->) and
**<!--v:p405MassExponentRealSystem-->1.262<!--/v--> ±
<!--v:p405MassExponentRealSystemSigma-->0.002<!--/v-->** for the real one
(the δ = 1 % run reproduces the explore run's 1.2630 bit for bit; g₂
<!--v:gTwoMassExponentRealSystem-->1.0455<!--/v-->, g₅
<!--v:gFiveMassExponentRealSystem-->0.8830<!--/v-->). The registry reads the
record (`p405MassExponentEngine`, `p405MassExponentRealSystem`, the g lines,
the first-order prediction, the μ bounds below); nothing in this section is
typed any more except the history.

**The Newtonian leg's second integrator** (`tools/verify/w5-rebound-cross-check.js`
→ `data/w5-rebound-cross-check.json`, the registry's `p405MassExponentRebound`):
the campaign's J2000 seed at λ = 0.99 / 1 / 1.01 M☉ — the adiabatic image
of the state, positions ÷ λ and velocities × λ, so a·M, e, i and every
phase are preserved (W5 verified the adiabat in flight; here it is
imposed) — integrated by REBOUND WHFast (corrector 11, dt 4 d, 4 Myr each),
Earth's g₂ and g₅ read by an independent Hann-windowed projection (not the
campaign's NAFF), the beat's exponent by central difference: **1.160**,
against this engine's 1.153 ± 0.002 — inside the ±0.01 the generator
records and inside the analytic bracket; g₅'s mass-independent share
12.4 % (W5 11.7 %), g₂'s exponent 0.995. The absolute lines differ by
SCOPE, as they must: over the same 0–4 Myr window the banked series (GR,
the Earth–Moon quadrupole, the three asteroids) reads g₂ 7.439 ″/yr where
the Newtonian point-mass run reads 7.332, while g₅ agrees to 2e-4 — GR
and the lunar quadrupole each add a few hundredths of ″/yr to Earth's own
apsidal rate, which the Venus–Earth mode inherits and Jupiter's g₅ does
not; W5 measured the exponent Newton-only too, so the ratio comparison is
like for like. Two lessons from the build: a bare golden-section maximiser
on a windowed projection walks to the search window's edge when the window
is shorter than the line spacing (the 0.3-Myr smoke run put both lines at
exactly +0.40 ″/yr) — grid first, then refine, and refuse an edge; and the
extractor was proved on a synthetic signal with La2004's lines before the
integrator was blamed for anything. The μ(2.48 Ga) bound was quoted through
the first-order slope until plan 44 (the three slopes' bounds are keyed
below); the from-scratch second-order derivation stays unwritten. One number in that
artifact is recorded and quoted nowhere BY DESIGN: the REBOUND run's own
beat period at λ = 1, 421.6 kyr (`p405ReboundPeriodKyr`). It is a Newtonian
point-mass value — no GR, no lunar quadrupole, no asteroids — right for the
mass-scaling RATIO the leg measures and wrong as a value of the 405-kyr
cycle (the banked series reads 407.3 kyr over the same window, the 20-Myr
mode table 405.6); beside "the 405-kyr cycle" it would mislead, so it stays
in the record with its scope stated here, and the gap on the surfaces is
not an oversight (doc 111 §1.55).

**The scope difference, derived** (`tools/explore/w5-g2-shift-attribution.py`,
print-only; its RESULT header carries the numbers). At first order a small
apsidal rate δⱼ added to planet j's own perihelion motion — a diagonal
term of the Laplace–Lagrange matrix — shifts eigenfrequency g_k by the
mode's weighted sum Δg_k = Σⱼ wⱼₖ δⱼ, with wⱼₖ = Λⱼ Aⱼₖ² / Σᵢ Λᵢ Aᵢₖ², Λⱼ =
mⱼ √aⱼ the matrix's symmetrising weight and Aⱼₖ planet j's amplitude of
mode k in its eccentricity vector (this engine's 20-Myr mode table). The
rates the Newtonian run lacks are GR's per-planet advance (Mercury 0.430,
Venus 0.086, Earth 0.038, Mars 0.014 ″/yr) and the lunar quadrupole on
Earth's heliocentric orbit (0.067 ″/yr with the engine's effective factor
0.8537). Nothing of REBOUND enters the prediction:

| line | its mode weights (from the mode table) | predicted shift | measured, engine − REBOUND, same window |
|---|---|---|---|
| g₂ | Venus 0.51 · Earth 0.44 · Mercury 0.04 | +0.109 ″/yr | +0.107 ″/yr |
| g₅ | Jupiter 0.78 · Saturn 0.17 · Uranus 0.05 | +0.0006 ″/yr | −0.001 ″/yr |

So 421.6 kyr is 407.3 kyr with GR and the Moon's quadrupole taken out of
the Venus–Earth mode and nothing else (1,296,000 / (3.182 − 0.109) =
421.8 kyr), and the step from 407.3 to the published 405.6 is the WINDOW,
not physics: the same series reads 407.3 over 0–4 Myr and 405.6 over
±10 Myr, g₂ wandering 0.014 ″/yr between the two — the published period is
a long-window value, and a measured family is shown only inside its window
(doc 111 §1.38).

**The added rates are NOT mass-independent.** Under adiabatic solar
mass loss a ∝ 1/M, so n ∝ M², and both terms scale as M⁴: GR's advance as
(GM)^{3/2} a^{−5/2}, the lunar quadrupole's as n (a_M/a)² with a_M fixed.
That is this record's own rule — plan 04's table: a mode with a 1PN share f
scales as M^{1+3f}, g₂ measured 1.035 with GR alone against 1.000 without.
So the Newtonian exponent W5 and REBOUND agree on (1.153 / 1.160) is the
exponent of the NEWTONIAN system; the two agree with each other, not with
nature, and the REAL system's exponent is steeper. Pre-registered
prediction, composed at first order from the mode table and W5's Newtonian
exponents (`w5-g2-shift-attribution.py`, written before the run): the
g₂ − g₅ beat responds as M^1.258 (the Newtonian composition 1.161), g₂ as
M^1.044 (plan 04's GR-only 1.035), g₅ unchanged at M^0.883; a result outside
±0.02 on the beat is a finding about the composition. The first measurement
was `tools/explore/w5-gm-ramp-full-physics.mjs` (~4 h: W5's exact
protocol with gr: true and the lunar quadrupole on, both reading the ramped
GM☉ in flight — the frozen W5 script superseded, not edited, by the explore
folder's rule): beat 1.2630, g₂ 1.0458, g₅ 0.8829. The generator reproduces
it bit for bit at δ = 1 % and records the full set:

| mode (planet it leads on) | f(W0) ″/yr | exponent, real system (generator, δ = 1 %) | Newtonian (generator) | first-order prediction |
|---|---|---|---|---|
| g₂ (Venus) | 7.437873 | 1.0458 (0.5 %: 1.0452) | 0.9962 (REBOUND 0.9953; GR-only 1.035, plan 04) | 1.040 on the measured Newtonian g₂ (1.044 on W5's typed 1.000) |
| g₅ (Jupiter) | 4.257586 | 0.8829 (0.5 %: 0.8832) | 0.8825 | 0.883 |
| g₂ − g₅ beat | 3.180287 (407.51 kyr) | **1.2630 (0.5 %: 1.2612; mean 1.262 ± 0.002)** | 1.1538 / 1.1523 (mean 1.153 ± 0.002; REBOUND 1.160) | **1.249** (the frozen instrument's **1.258**) |
| g₁ (Mercury) | 5.607650 | 1.1571 | 0.988 | — |
| g₃ (Mars) | 17.558190 | 1.0909 | 0.991 (g₄-led) | — |
| g₆ (Saturn) | 28.245121 | 0.8990 | 0.899 | — |
| g₈ (Neptune) | 0.674346 | 0.9459 | 0.946 | — |

**Two first-order predictions, one composition.** The frozen instrument
composed on W5's TYPED Newtonian exponents (g₂ 1.000, g₅ 0.883) and read
1.258; the generator composes the same Λ-weighted sum on the exponents it
measures in the same run (g₂ 0.996) and reads
<!--v:p405MassExponentRealSystemPredictedFirstOrder-->1.249<!--/v--> — the
0.004 of Newtonian g₂ is 0.009 of beat. The measured
<!--v:p405MassExponentRealSystem-->1.262<!--/v--> sits
<!--v:p405MassExponentRealSystemMinusPredicted-->+0.013<!--/v--> above the
generator's prediction and 0.004 above the frozen one, inside the ±0.02
either way: the composition accounts for the difference between the
Newtonian exponent and the real system's to second order, where the
remainder lives (the g₂ shift's own response reads M^4.4 against the
first-order M⁴; the predicted shift
<!--v:gTwoShiftPredictedFirstOrderArcsecPerYr-->+0.1087<!--/v--> ″/yr, the
measured <!--v:gTwoShiftMeasuredArcsecPerYr-->+0.1066<!--/v-->).

**The real system's second integrator — plan 42 rule R1 FAILED, a finding.**
The REBOUND leg gained a full-physics variant (REBOUNDx 4.4.1 on REBOUND
4.5.1: `gr_potential`, its own 1PN potential of the central mass, and
`gravitational_harmonics` with J2 on the Earth–Moon particle such that
J2·R² = q̃ a_M² f / 2 — the orbit-averaged Earth–Moon quadrupole in J2 form,
axis the ecliptic normal; each force self-tested on a two-body orbit against
the analytic rate before the runs, ratios
<!--v:reboundxGrSelfTestRatio-->0.9991<!--/v--> and
<!--v:reboundxLunarQuadrupoleSelfTestRatio-->1.0001<!--/v-->, refused beyond
1 %). The rule, written before the run: the REBOUND real-system beat exponent
against the engine's, |Δ| ≤ 0.01 as the Newtonian leg; agreement makes the
real-system exponent two-source and licenses leg 3 on it, a disagreement is
a finding about one integrator's added terms and leg 3 stays on the
first-order slope. Measured: at λ = 1 the full-physics lines agree with the
engine's banked series to 0.0006 ″/yr (g₂ 7.4379 against 7.4386, the beat
period 407.4 against 407.3 kyr — the added forces are right at the anchor),
but across λ = 1 ∓ 1 % REBOUND read **1.211** for the beat (g₂ 1.0203,
g₅ 0.8774), −0.051 from the engine's 1.262 (the central-difference
full-physics leg, retired by plan 43; the registry keys of that name read the
ramp-and-twin NAFF cell below): the g₂ shift the added terms carry grows as λ^2.75 in
REBOUND and as λ^4.4 in the engine, where first order says λ⁴. Two
diagnoses done, from the outside in: (i) on a two-body orbit under the same
adiabatic image REBOUNDx's two forces scale as λ^4.003 and λ^4.001 — the
forces' mass dependence is not it; (ii) the engine's own dumps read with
REBOUND's Hann extractor instead of NAFF give g₂ 1.044 for the real system
(NAFF 1.046) — the extractor is not it (though the same swap moves g₅ by
0.01 and the beat by 0.017, so the beat's reading is extractor-dependent at
the size of the Newtonian legs' agreement, now recorded); (iii) the engine's own
full-physics TWIN shows what the REBOUND protocol lacks: read on 4-Myr
windows, the real system's g₂ line wanders 0.018 ″/yr from one window to
the next with no mass change at all (the Newtonian g₂ 0.0005 — with GR on,
g₁ sits 1.4 ″/yr from g₂, inside two Hann lobe widths), which is 0.24 of
exponent at δ = 1 %. W5's protocol removes that wander by the twin;
REBOUND's central difference over three separate constant-mass runs cannot,
so its real-system reading carries an uncertainty of order 0.1 and R1, as
written, asked a resolution the instrument did not have — the Newtonian
leg's agreement stands because the Newtonian line is forty times quieter.
The real system's exponent stayed ONE-source until the second integrator
ran the ramp-and-twin protocol itself (plans 43 and 44, next). (A
`safe_mode = 1` re-run was started on the integration hypothesis and
stopped: more than ten times slower, and no longer the candidate.)

**The second integrator on the record's own instrument — plans 43 and 44,
R1″ AGREES for both systems.** Plan 43 ran W5's ramp-and-twin protocol inside
REBOUND (the Sun's mass ramped in flight between two 4-Myr windows, a
constant-mass twin through the identical per-step loop, δ = 1 % and 0.5 %,
six 8.5-Myr runs in parallel) and stopped on its own control rule: the
Newtonian ramp leg, read by the Hann extractor, sat 0.018 from the
central-difference leg at a tolerance of 0.01, and the generator refused
to write. The reading taken afterwards named the gap: on ONE extractor the
two integrators agree to 0.007 on every exponent of both systems, and the
four readings on record were separated by the READING METHOD — the engine's
NAFF (Venus's and Jupiter's leading modes after Gram–Schmidt and an
unwindowed refit) against the REBOUND leg's Hann projection of Earth's z —
which the two protocols expose differently (the central difference over one
window cancels the window bias, the ramp over two windows removes its first
order by the twin). So plan 44 held the extractor fixed: REBOUND's six runs
are dumped in the engine's format for all eight planets and read by the
engine's own NAFF (`tools/explore/naff-frequencies.mjs`, the record's
instrument) beside the Hann extractor, the engine's cached dumps are read by
the Hann extractor beside their NAFF record (`w5-mass-exponents.js --reread`,
the existing leaves bit-identical), and the rule compares like with like —
REBOUND·NAFF against engine·NAFF within
<!--v:p405MassExponentReboundNaffAgreementTolerance-->0.012<!--/v--> on the
beat (the measured 0.007 cross-integrator offset plus the two NAFF
δ-spreads), both systems, with the Hann cell required to reproduce plan 43's
refused run within 0.002 (the generator refuses otherwise; reproduced:
<!--v:p405MassExponentReboundHannReproducesPlan43-->yes<!--/v-->, 1.1426 and
1.2382 to four places). The record is the 2 × 2 table integrator × extractor,
each cell a twin-controlled beat exponent:

| ramp-and-twin beat exponent | engine | REBOUND | REBOUND − engine |
|---|---|---|---|
| Newtonian · NAFF (the rule's cell) | <!--v:p405MassExponentEngine-->1.153<!--/v--> ± <!--v:p405MassExponentEngineSigma-->0.002<!--/v--> | <!--v:p405MassExponentReboundRampNewtonian-->1.147<!--/v--> | <!--v:p405MassExponentReboundRampNewtonianMinusEngine-->−0.006<!--/v--> — agrees (<!--v:p405MassExponentReboundRampNewtonianAgrees-->yes<!--/v-->) |
| Newtonian · Hann | <!--v:p405MassExponentEngineHann-->1.149<!--/v--> | <!--v:p405MassExponentReboundRampNewtonianHann-->1.143<!--/v--> | <!--v:p405MassExponentReboundRampNewtonianHannMinusEngineHann-->−0.007<!--/v--> |
| real system · NAFF (the rule's cell) | <!--v:p405MassExponentRealSystem-->1.262<!--/v--> ± <!--v:p405MassExponentRealSystemSigma-->0.002<!--/v--> | **<!--v:p405MassExponentRealSystemRebound-->1.258<!--/v--> ± <!--v:p405MassExponentRealSystemReboundSigma-->0.001<!--/v-->** | <!--v:p405MassExponentRealSystemReboundMinusEngine-->−0.004<!--/v--> — agrees (<!--v:p405MassExponentRealSystemReboundAgrees-->yes<!--/v-->) |
| real system · Hann | <!--v:p405MassExponentRealSystemEngineHann-->1.245<!--/v--> | <!--v:p405MassExponentRealSystemReboundHann-->1.238<!--/v--> | <!--v:p405MassExponentRealSystemReboundHannMinusEngineHann-->−0.007<!--/v--> |
| NAFF − Hann, Newtonian | <!--v:p405MassExponentExtractorSpreadEngineNewtonian-->+0.004<!--/v--> | <!--v:p405MassExponentExtractorSpreadReboundNewtonian-->+0.005<!--/v--> | |
| NAFF − Hann, real system | <!--v:p405MassExponentExtractorSpreadEngineRealSystem-->+0.017<!--/v--> | <!--v:p405MassExponentExtractorSpreadReboundRealSystem-->+0.020<!--/v--> | |

The cross-integrator offset is one number, −0.004 to −0.007, in every cell
of both systems; the extractor spread is the real system's larger one
(0.017–0.020 against the Newtonian 0.004–0.005), and it is what the
central-difference leg's 0.051 gap and plan 43's refusal were made of. The
real system's g₂ exponent reads
<!--v:gTwoMassExponentRealSystemRebound-->1.0399<!--/v--> in REBOUND
(<!--v:gTwoMassExponentRealSystemReboundMinusEngine-->−0.0056<!--/v--> from
the engine's), the twin's own g₂ wander
<!--v:p405MassExponentRealSystemReboundTwinWanderGTwoArcsecPerYr-->+0.0177<!--/v--> ″/yr
(the engine's +0.018), the real-minus-Newtonian step
<!--v:p405MassExponentRealMinusNewtonianRebound-->+0.110<!--/v--> against the
engine's <!--v:p405MassExponentRealMinusNewtonian-->+0.109<!--/v-->, and the
beat period at M₀ by NAFF
<!--v:p405ReboundPeriodRealSystemKyr-->407.6<!--/v--> kyr (the banked series
407.3 over the same window). The Newtonian ramp leg sits −0.013 (NAFF) /
−0.018 (Hann) from the central-difference leg's 1.160 — the artifact's
`newtonian_ramp.central_difference` block, recorded, no rule: the two
protocols expose the window bias differently, and the central-difference leg
stays on the surfaces as the first independent reading in W5's own scope.
The real system's exponent is TWO-source (`p405MassExponentRealSystemRebound`
reads the NAFF cell; the Hann cells and the spreads have their own keys), and
leg 3 moves to the real system's slope.

**The bound, keyed.** The Kuruman count-bracket inversion (Lantink et al.
2024: the Klein Naute Shale 2484.6 ± 0.34 Ma and the 212-m shale
2476.9 ± 1.0 Ma, 2σ, bracketing the authors' 19 long-eccentricity cycles —
<!--v:muAt2480CountBracketDurationMyr-->7.7<!--/v--> ±
<!--v:muAt2480CountBracketDurationSigmaMyr-->0.53<!--/v--> Myr, P_le
<!--v:muAt2480CountBracketPeriodKyr-->405.3<!--/v--> kyr) is in the same
generator, from its cited inputs: μ = (P₄₀₅/P_le)^{1/x}, σ_μ = μ (σ_P/P_le)/x.
At the first-order slope **μ(2.48 Ga) =
<!--v:muAt2480FirstOrder-->1.00<!--/v--> ±
<!--v:muAt2480FirstOrderSigma-->0.069<!--/v-->** — the conservative band,
quoted beside the bound on every surface (the pages had typed ±0.07 before
it was keyed); at the Newtonian slope
± <!--v:muAt2480NewtonianSigma-->0.060<!--/v-->, at the real system's
± <!--v:muAt2480RealSystemSigma-->0.054<!--/v--> (the pages had typed 0.061
and 0.055). The window each band closes at 2σ is keyed too: a Sun heavier
than today by more than
<!--v:muAt2480RealSystemExcludedAbovePct-->11<!--/v--> % at 2.48 Ga is
excluded on the real system's slope,
<!--v:muAt2480FirstOrderExcludedAbovePct-->14<!--/v--> % on the first-order
one (the surfaces had typed the first-order 14 % beside the real-system
band until plan 44's follow-up). The chaos margin is keyed with it: the
beat's measured 0.4 % Gyr drift (Lantink et al. 2022's internal ratios)
folded into the real-system band in quadrature reads
± <!--v:muAt2480RealSystemSigmaWithMeasuredBeatDrift-->0.054<!--/v-->, the
literature's per-cent-class drift
± <!--v:muAt2480RealSystemSigmaWithPercentBeatDrift-->0.055<!--/v--> — the
tightening from the first-order band put the paper's "without moving it at
quoted precision" one unit in the last place from the per-cent case, so the
clause names the measured drift and the wider band beside it. Leg 3 reads "405.6 kyr / μ^<!--v:p405MassExponentRealSystem-->1.262<!--/v-->"
on the real system's slope since plan 44 — two-source on the record's own
instrument — and quotes **μ(2.48 Ga) = <!--v:muAt2480RealSystem-->1.00<!--/v--> ±
<!--v:muAt2480RealSystemSigma-->0.054<!--/v-->**, the first-order and the
Newtonian bands kept beside it as the conservative and the benchmark readings.

**The exponent from its order structure — plans 45 and 46, both stopped on
the resolution rule.** The departure from first order rests on an ORDER
argument the ramp measures as one response coefficient and never tests:
under the adiabat a ∝ 1/M and n ∝ M², a secular term of first order in the
planetary masses scales as M¹, one of second order as M⁰, one of third as
M⁻¹, and the two rates the Newtonian system lacks (the 1PN advance, the
Earth–Moon quadrupole) carry no planetary mass and scale as M⁴. A second
experiment that never ramps the Sun measures that structure
(`tools/verify/w6-mass-order-scan.js` → `data/w6-mass-order-scan.json`):
every planetary GM × ε at fixed GM☉, one window of 4 Myr/ε per cell (the
same number of secular cycles in every cell), both systems, the engine's
NAFF, the ε = 1 cell run and bit-identical to the ramp record's twin W0, each
planet's line the largest-amplitude term of every cell. Plan 45 ran four ε
points with the quadratic fit as the prediction and the exact cubic as its
resolution and stopped on R0 (the beat's spread 0.023 / 0.015 against
<!--v:p405MassExponentOrderStructureResolutionMax-->0.010<!--/v-->): a
difference of two lines inherits each line's spread scaled by the
line-to-beat ratio (2.4 and 1.4 — a rule of 0.010 on the beat was a rule of
0.004 on g₂, never set there), and a cubic through four points is an
interpolation with no residual. Plan 46 ran the instrument at the
resolution the rule needs — seven ε points from 0.5 to 1.25, the four
plan-45 cells reused under a sidecar-validated cache, the CUBIC f(ε) = Σ a_k
ε^k the prediction (four parameters on seven points) and the quartic its
resolution, the predicted exponent Σ s_k a_k / Σ a_k with s = (4, 1, 0, −1),
R0 set on the LINES and propagated to the beat: σ_fit the larger of the
beat's own cubic-vs-quartic spread and (f₂/f_b)σ₂ + (f₅/f_b)σ₅, at most
0.010 per system, read FIRST; R1/R2 the beat predictions against the ramp
record within its σ + 2σ_fit; R3 the Newtonian intercepts at most 1 % of
their lines; R4 the real system's g₂ intercept minus the Newtonian one
against the first-order g₂ shift within 20 %; R6 the cross terms recorded
under two assignments with the reading written first. **R0 fails again for
both systems** (σ_fit
<!--v:p405MassExponentOrderStructureResolutionNewtonian-->0.013<!--/v-->
Newtonian,
<!--v:p405MassExponentOrderStructureResolutionRealSystem-->0.579<!--/v-->
real; met: <!--v:p405MassExponentOrderStructureResolutionMet-->no<!--/v-->),
so by the rule the plan stopped with the scan recorded: the beat predictions
are a record beside the ramp's, not a second route, R1 and R2 are not
decided (met: <!--v:p405MassExponentOrderStructureNewtonianAgrees-->no<!--/v--> /
<!--v:p405MassExponentOrderStructureRealSystemAgrees-->no<!--/v-->), and no
surface sentence rests on them (doc 111 §1.57). The lines on the cubic, ± the
line's cubic-vs-quartic spread (a lower bound on its resolution):

| from the order structure, no ramp | Newtonian | ramp record | real system | ramp record |
|---|---|---|---|---|
| g₂ exponent | <!--v:gTwoMassExponentOrderStructureNewtonian-->1.0046<!--/v--> ± <!--v:gTwoMassExponentOrderStructureNewtonianResolution-->0.0050<!--/v--> | <!--v:gTwoMassExponentEngineNewtonian-->0.9960<!--/v--> | <!--v:gTwoMassExponentOrderStructureRealSystem-->1.0472<!--/v--> ± <!--v:gTwoMassExponentOrderStructureRealSystemResolution-->0.2470<!--/v--> | <!--v:gTwoMassExponentRealSystem-->1.0455<!--/v--> |
| g₅ exponent | <!--v:gFiveMassExponentOrderStructureNewtonian-->0.8796<!--/v--> ± <!--v:gFiveMassExponentOrderStructureNewtonianResolution-->0.0008<!--/v--> | <!--v:gFiveMassExponentEngineNewtonian-->0.8827<!--/v--> | <!--v:gFiveMassExponentOrderStructureRealSystem-->0.8800<!--/v--> ± <!--v:gFiveMassExponentOrderStructureRealSystemResolution-->0.0010<!--/v--> | <!--v:gFiveMassExponentRealSystem-->0.8830<!--/v--> |
| g₆ exponent | <!--v:gSixMassExponentOrderStructureNewtonian-->0.9031<!--/v--> ± <!--v:gSixMassExponentOrderStructureNewtonianResolution-->0.0285<!--/v--> | — | <!--v:gSixMassExponentOrderStructureRealSystem-->0.9031<!--/v--> ± <!--v:gSixMassExponentOrderStructureRealSystemResolution-->0.0283<!--/v--> | — |
| beat g₂ − g₅ | <!--v:p405MassExponentOrderStructureNewtonian-->1.178<!--/v--> (σ_fit <!--v:p405MassExponentOrderStructureResolutionNewtonian-->0.013<!--/v-->) | <!--v:p405MassExponentEngine-->1.153<!--/v--> ± <!--v:p405MassExponentEngineSigma-->0.002<!--/v--> | <!--v:p405MassExponentOrderStructureRealSystem-->1.271<!--/v--> (σ_fit <!--v:p405MassExponentOrderStructureResolutionRealSystem-->0.579<!--/v-->) | <!--v:p405MassExponentRealSystem-->1.262<!--/v--> ± <!--v:p405MassExponentRealSystemSigma-->0.002<!--/v--> |
| beat, prediction − ramp | <!--v:p405MassExponentOrderStructureNewtonianMinusMeasured-->+0.025<!--/v--> (not decided) | | <!--v:p405MassExponentOrderStructureRealSystemMinusMeasured-->+0.009<!--/v--> (not decided) | |

Where the floor is: the real system's g₂ scatters 0.0038 ″/yr RMS about its
cubic across the seven cells where the Newtonian scatters 0.00017 — the
between-window wander of the real system's g₂ (0.018 ″/yr between 4-Myr
windows, measured in the plan-42 follow-up, 40× the Newtonian) read on the
planet-mass axis, which the ramp's constant-mass twin removes and the scan
has no twin for; the quartic amplifies that scatter to 0.25 of exponent on
the line and 0.58 on the beat. The Newtonian misses R0 by the same mechanism
at its own scale (g₂'s spread 0.0050 × 2.38 + g₅'s 0.0008 × 1.38 = 0.013),
and its beat intercept fails R3 at 1.3 % of the line (a₀ 0.040 ″/yr of
3.07, g₂'s and g₅'s inside their 1 %). What the scan records at its own
resolution: g₅'s second-order (M⁰) share reads
<!--v:gFiveSecondOrderMassSharePct-->10.74<!--/v--> % on the cubic (11.75 on
the quadratic) by the planet-mass axis where W5 read the same line's
mass-independent share at 11.7 % by the solar-mass axis — the same number on
two axes to about a point, at the line level — and g₂'s
<!--v:gTwoSecondOrderMassSharePct-->1.94<!--/v--> %; g₆'s share is not
resolved (<!--v:gSixSecondOrderMassSharePct-->−2.55<!--/v--> % on the
cubic, +3.17 on the quadratic, the line's spread 2.8 points of share); the
cubic and the quartic agree on g₅ to 0.0008 and both sit 0.003 below the
ramp's g₅ exponent, so the polynomial spread is not the whole resolution of
a line or the order mapping carries a 0.3 % term — recorded, not quoted. The
real system's g₂ intercept minus the Newtonian one is
<!--v:gTwoAddedRateInterceptArcsecPerYr-->+0.1232<!--/v--> ″/yr against the
first-order g₂ shift's
<!--v:gTwoShiftPredictedFirstOrderArcsecPerYr-->+0.1087<!--/v--> (ratio
<!--v:gTwoAddedRateInterceptRatioToFirstOrderShift-->1.134<!--/v-->, R4
met: <!--v:gTwoAddedRateInterceptAgrees-->yes<!--/v-->): the ε → 0 limit of
the real system's line IS the added rates, the M⁴ assignment's basis measured
on a second axis. R6, the cross terms: the real system's g₂ exponent
predicted with every added-rate order at M⁴ (assignment B) reads
<!--v:gTwoMassExponentOrderStructureRealSystemAssignmentB-->1.0472<!--/v-->
against assignment A's
<!--v:gTwoMassExponentOrderStructureRealSystem-->1.0472<!--/v--> — the two
agree to 1e-6 because the cross terms (a₁
<!--v:gTwoCrossTermFirstOrderArcsecPerYr-->−0.0709<!--/v--> ″/yr, a₂
+0.054, a₃ −0.001) cancel in the weighted sum — and both sit inside a
resolution of 0.25: the pre-registered reading for this case is
"undecidable at this resolution". The plan-45 gap on the real g₂ (−0.0074 at
± 0.0041) was the four-point resolution, not the cross terms. The remedy
named by the rule is a LONGER window per cell against the wander floor, not
more points — a new plan; the instrument's cache (a sidecar per cell: the
worker's source, the engine inputs' fingerprints, the cell's protocol)
re-fits in 0.2 s once the cells exist. A reading made AFTER the close, on the
same cells, is recorded beside the rules in the artifact's
`post_hoc_exploration` block and decides nothing: with the intercept fixed at
its physical value (zero for a Newtonian line, which has no planet-mass-
independent rate; the first-order added-rate shift for the real system's
lines) instead of fitted — the free a₀ carries weight 4 against the line's
0.9 in the exponent, so NAFF-level noise on it was the g₅ gap — the Newtonian
order argument reads the ramp on g₂, g₅ and the beat to 0.0003 at spreads
under 0.003, and the real system reads 0.024 below the ramp on the beat at a
spread of 0.005 (doc 111 §1.57 carries the numbers). A pre-registered test of
that estimator needs fresh cells.

**The constrained estimator on fresh cells — plan 47: the Newtonian exponent
is two-ROUTE, the real system's is not.** Plan 47 wrote the estimator into the
rules before any run — the cubic in ε with the intercept FIXED at its physical
value, zero for a Newtonian line and the ramp record's first-order added-rate
shift for the real system's g₂, g₅ and beat, the quartic with the same
intercept its resolution, R0 and R1/R2 as in plan 46 on that estimator — and
ran it on FRESH cells: the SECOND 4 Myr/ε window of the same fourteen
trajectories (`--window 2`, the windows before it integrated without
sampling; 6.3 h; its own sidecars and record,
`data/w6-mass-order-scan-window2.json`), which samples exactly the
between-window wander plans 42 and 46 named as the floor; the window-1 cells
are the exploration set and are read by no rule. Read in order: **R0 passes
for the Newtonian system** (σ_fit
<!--v:p405MassExponentOrderStructureConstrainedNewtonianResolution-->0.002<!--/v-->;
met: <!--v:p405MassExponentOrderStructureConstrainedResolutionMetNewtonian-->yes<!--/v-->)
and **R1 passes**: the order structure predicts
<!--v:p405MassExponentOrderStructureConstrainedNewtonian-->1.155<!--/v-->
against the ramp's <!--v:p405MassExponentEngine-->1.153<!--/v--> ±
<!--v:p405MassExponentEngineSigma-->0.002<!--/v-->
(<!--v:p405MassExponentOrderStructureConstrainedNewtonianMinusMeasured-->+0.002<!--/v-->
at a tolerance of
<!--v:p405MassExponentOrderStructureConstrainedNewtonianTolerance-->0.005<!--/v-->;
met: <!--v:p405MassExponentOrderStructureConstrainedNewtonianAgrees-->yes<!--/v-->),
so the Newtonian system's 405-kyr mass exponent is derived on two routes that
share no instrument — the GM☉ ramp and the planet-mass scan at fixed GM☉. **R0
fails for the real system** (σ_fit
<!--v:p405MassExponentOrderStructureConstrainedRealSystemResolution-->0.017<!--/v-->;
met: <!--v:p405MassExponentOrderStructureConstrainedResolutionMetRealSystem-->no<!--/v-->),
so R2 is not decided
(<!--v:p405MassExponentOrderStructureConstrainedRealSystem-->1.249<!--/v-->
against 1.262,
<!--v:p405MassExponentOrderStructureConstrainedRealSystemMinusMeasured-->−0.013<!--/v-->
— inside a tolerance the failed R0 widened, which is not a pass) and leg 3
stays the ramp's two-source measurement. The lines with the intercept fixed,
± the spread to the quartic:

| constrained, fresh cells | Newtonian | ramp record | real system | ramp record |
|---|---|---|---|---|
| g₂ exponent | <!--v:gTwoMassExponentOrderStructureConstrainedNewtonian-->0.9973<!--/v--> ± <!--v:gTwoMassExponentOrderStructureConstrainedNewtonianResolution-->0.0006<!--/v--> | <!--v:gTwoMassExponentEngineNewtonian-->0.9960<!--/v--> | <!--v:gTwoMassExponentOrderStructureConstrainedRealSystem-->1.0402<!--/v--> ± <!--v:gTwoMassExponentOrderStructureConstrainedRealSystemResolution-->0.0070<!--/v--> | <!--v:gTwoMassExponentRealSystem-->1.0455<!--/v--> |
| g₅ exponent | <!--v:gFiveMassExponentOrderStructureConstrainedNewtonian-->0.8830<!--/v--> ± <!--v:gFiveMassExponentOrderStructureConstrainedNewtonianResolution-->0.0002<!--/v--> | <!--v:gFiveMassExponentEngineNewtonian-->0.8827<!--/v--> | <!--v:gFiveMassExponentOrderStructureConstrainedRealSystem-->0.8834<!--/v--> ± <!--v:gFiveMassExponentOrderStructureConstrainedRealSystemResolution-->0.0002<!--/v--> | <!--v:gFiveMassExponentRealSystem-->0.8830<!--/v--> |
| g₆ exponent | <!--v:gSixMassExponentOrderStructureConstrainedNewtonian-->0.9531<!--/v--> ± <!--v:gSixMassExponentOrderStructureConstrainedNewtonianResolution-->0.0026<!--/v--> | — | (no recorded first-order shift to fix the intercept at) | — |
| beat g₂ − g₅ | <!--v:p405MassExponentOrderStructureConstrainedNewtonian-->1.155<!--/v--> (σ_fit <!--v:p405MassExponentOrderStructureConstrainedNewtonianResolution-->0.002<!--/v-->) | <!--v:p405MassExponentEngine-->1.153<!--/v--> ± <!--v:p405MassExponentEngineSigma-->0.002<!--/v--> | <!--v:p405MassExponentOrderStructureConstrainedRealSystem-->1.249<!--/v--> (σ_fit <!--v:p405MassExponentOrderStructureConstrainedRealSystemResolution-->0.017<!--/v-->) | <!--v:p405MassExponentRealSystem-->1.262<!--/v--> ± <!--v:p405MassExponentRealSystemSigma-->0.002<!--/v--> |
| beat, prediction − ramp | <!--v:p405MassExponentOrderStructureConstrainedNewtonianMinusMeasured-->+0.002<!--/v--> (R1 met) | | <!--v:p405MassExponentOrderStructureConstrainedRealSystemMinusMeasured-->−0.013<!--/v--> (not decided) | |
| the same estimator on the window-1 cells (exploration) | <!--v:p405MassExponentOrderStructureConstrainedNewtonianExploration-->1.153<!--/v--> | | <!--v:p405MassExponentOrderStructureConstrainedRealSystemExploration-->1.238<!--/v--> | |

The floor, measured on the instrument itself (R7, a record): the constrained
beat moved
<!--v:p405MassExponentOrderStructureWanderNewtonian-->+0.003<!--/v--> between
the two windows for the Newtonian system and
<!--v:p405MassExponentOrderStructureWanderRealSystem-->+0.011<!--/v--> for the
real one, carried by g₂
(<!--v:gTwoMassExponentOrderStructureWanderNewtonian-->+0.0011<!--/v--> /
<!--v:gTwoMassExponentOrderStructureWanderRealSystem-->+0.0051<!--/v-->) while
g₅ does not wander
(<!--v:gFiveMassExponentOrderStructureWanderMax-->< 0.0001<!--/v-->) — the
real g₂'s between-window wander of plan 42 read as exponent, four times the
Newtonian, which only a twin on the planet-mass axis would remove (a plan of
its own). g₅'s second-order share on the constrained cubic reads
<!--v:gFiveSecondOrderMassShareConstrainedPct-->11.41<!--/v--> % (W5's
mass-independent share by the solar-mass axis 11.7; the free fit's 10.74 was
the intercept's noise) and g₆'s
<!--v:gSixSecondOrderMassShareConstrainedPct-->8.17<!--/v--> % at a spread of
0.3 points — a single window, so the paper's typed "~10 %" stays typed. Two
rules on the free fit went the other way on fresh cells and are the finding
about THAT estimator: R4 failed — the free intercept of the real system's g₂
minus the Newtonian one read
<!--v:gTwoAddedRateInterceptWindowTwoArcsecPerYr-->+0.4244<!--/v--> ″/yr
against the first-order shift's +0.1087 (ratio
<!--v:gTwoAddedRateInterceptWindowTwoRatioToFirstOrderShift-->3.906<!--/v-->;
window 1 had read 1.134), so a quantity that moves 0.12 → 0.42 ″/yr between
two windows of the same trajectories is not a measurement at this window
length, which is the reason the constrained estimator fixes it at the
first-order shift. R6, the real system's miss under three estimators with
the reading written first: A (the first-order shift) and C (every
full − Newtonian order of the constrained fits weighted M⁴,
<!--v:p405MassExponentOrderStructureRealSystemEstimatorC-->1.262<!--/v-->)
sit inside the tolerance
<!--v:p405MassExponentOrderStructureRealSystemMissTolerance-->0.036<!--/v-->,
B (the measured free intercept,
<!--v:p405MassExponentOrderStructureRealSystemEstimatorB-->1.436<!--/v-->)
far outside; the tolerance is the failed R0's and the pre-stated readings
foresaw one estimator inside, not two, so the block is recorded and reads
nothing — C's agreement with the ramp to the third decimal at a resolution of
0.017 is a number, not a result. What plan 47 settles: the Newtonian
benchmark's exponent is two-route; the real system's departure from it rests
on the ramp alone, at its two-source precision; the order scan's floor for the
real system is its g₂'s wander between windows, now measured on the scan
itself.

## 15. The mass counterfactual — the causal chain closed, measured (K6)

The two-engine restatement's central claim is causal: the planets the
simulator renders hang off the governed artifact, the artifact hangs off
the N-body engine, and the engine hangs off the constants — so changing
one planet's mass must propagate to every other planet's element drifts.
DE440 is a fit and La2010 is someone else's integration; neither can
answer "what if Jupiter were 1 % heavier". K6 measured this model's
answer (`tools/explore/k6-mass-counterfactual.mjs`, ~2 s, re-runnable;
the probe imports the one-home integrator and seed and carries an
independent window-rate readout — no pipeline file involved):

```
GM_Jupiter × 1.01 — two fresh 1800–2100 window runs (WH o2, dt 2 d, 1PN):

planet    banked gr   baseline    Δ(closure)   counterfactual   RESPONSE Δϖ̇
mercury      572.0      572.0        0.00          573.6  +   1.536 ″/cy
venus         22.7       22.7       -0.07           29.2  +   6.526
earth       1154.4     1154.4        0.00         1161.5  +   7.048
mars        1597.8     1597.8       -0.01         1610.4  +  12.647
jupiter      488.5      488.3       -0.20          492.8  +   4.429
saturn     -1576.6    -1576.0        0.63        -1588.2   -12.151
uranus       806.6      806.7        0.11          806.8  +   0.080
neptune     9101.7     9103.5        1.79         9214.0  + 110.510
```

Three readings, each labelled:

- **The closure (theory ≡ its own artifact).** The baseline reproduces
  the banked window rates (worst Neptune 1.79 ″/cy on a 9,100 ″/cy rate
  — 0.02 % relative, the near-stationary-apse readout class). The
  scene's elements are exactly what a fresh integration of the constants
  gives; no hidden layer intervenes.
- **The response (theory-vs-theory, and it lands on L-L's doorstep).**
  Mercury answers +1.536 ″/cy against the first-order Laplace–Lagrange
  expectation of ≈ +1.54 (1 % of Jupiter's ≈ 153.6 ″/cy share — an
  external reference label, never an input). Saturn responds NEGATIVE
  (a heavier Jupiter deepens its retrograde window — the GI pair);
  Uranus barely moves (it rides Jupiter's own g₅, which shifts with
  its carrier); Neptune's +110 is the near-stationary-apse
  hypersensitivity, not a large physical precession change.
- **The gate.** `test:counterfactual` now carries a planet-chain
  injection tier (perturbed artifact ⇒ changed elements; untouched
  planets bit-identical; reproducible; fail-proven on a no-op) — the
  plumbing half is enforced on every `npm run check`, the physics half
  is this section's measured record.

Measured the same day, same class (`tools/explore/k5c-invplane-probe.mjs`
and the inline comparison recorded in plan 02): Earth's inclination to
the invariable plane from the model's own 1-Myr WH run agrees with
La2010 to **RMS 0.003° / max 0.011° over −500 kyr → 0** (theory-vs-theory
— two independent integrations from nothing but the J2000 seed and DE440
masses). The runtime chart's visible gap against La2010 is the 8-mode
ζ-skeleton compression of our own engine (0.204° RMS, chain-vs-engine ≈
chain-vs-La2010 to the fourth decimal), not a physics difference.

## 16. The rendered planets vs JPL — the published comparison (K7)

With the K5 legacy-chain excision the seven rendered planets ARE the
engine-D element chain — zero observation-fitted terms — so the
scene-vs-JPL measurement is the chain's published accuracy. Per the K2
doctrine it is model content either way it falls: agreement and
divergence are both reported, and nothing is tuned to the comparison.

The instrument is `tools/verify/measure-rms-by-epoch.js` (joint RA+Dec
RMS, of-date frame, the verify-pipeline Step-10 metric, ~108k JPL
Horizons cache samples); `--write` banks the century-bucket summary as
the governed artifact `data/chain-vs-jpl-rms.json` (inputs-stamped —
the freshness gate re-hashes the cache, the scene, the evaluator and
the embedded artifact on every check). The registry keys
`<planet>ChainVsJplRms2000sArcsec` / `…EarliestArcsec` /
`…EarliestWindow` and `moonVsJplRms2000sArcsec` read the artifact — the
website binds to those keys. **Read the live values from the artifact
or the keys, never from this paragraph.**

The shape of the record at banking time: reference-century (2000–2099)
RMS ≈ 20–41″ across the seven planets (Mercury ≈ 26″, the giants
≈ 19–25″), degrading gently toward the cache edges (the earliest full
centuries sit at ≈ 16–100″; Venus is the widest, the giants barely
move) — the raw dynamics extrapolate instead of unravelling, which was
the K4 observational verdict's inner-planet finding now made a standing,
gate-guarded exhibit. The Moon row (engine-K lunar series) sits at ≈ 4″
in the reference century.

## 17. The deep-time metronome from the engine's own gravity (Stage B, T5c)

The pre-registered P6 run (Wisdom–Holman order 2, dt 2 d, 1PN, ±10 Myr
from the JPL J2000 seed, DE440 masses — zero observation-fitted terms)
was executed and its NAFF mode table extracted at 18 terms. The
registered T5c criterion asked whether the engine's OWN dynamics carry the deep
e-spectrum the rock record shows: the ~405-kyr long-eccentricity
metronome as the STRONGEST line, with the ~124 and ~95-kyr companions
present. **It does** — the strongest beat of the derived Earth z lands
inside the registered 395–415 window with both companions present and
correctly ranked (confirmed by an independent spectral cross-check).

The instrument is `tools/verify/deep-secular-modes.js` (generator
class): `--write` re-extracts from the ±10-Myr dump (the 3.4-h run
command is in its header) and banks the mode tables plus the verdict as
the governed artifact `data/nbody-deep-secular-modes.json`. The registry
keys `earthDeepBeatPeriodKyr`, `earthDeepBeatLa2004PeriodKyr`,
`earthDeepBeatRockKyr`, `earthDeepBeatCompanion124Kyr` /
`…95Kyr`, `earthDeepG5ArcsecPerYr` / `earthDeepG2ArcsecPerYr`,
`deepRunSpanYears` and `deepRunConservationMaxDE` read the artifact.
**Read the live values from the artifact or the keys, never from this
paragraph.**

**The slope anchor (after the Moon precession panels).** The 18-term
table reproduces the attractor, but nothing constrained its local
derivative at J2000: measured, its ė read −5.00e-5/cy against the run's
own −4.24e-5 (and the observed −4.20e-5), a 19 % slope error that the
lunar chain multiplied straight into the perigee and node curvature
(−44″/cy² against Meeus's −37″/cy²). Against the ±10-Myr series the table
compresses, the error is a linear vector drift of ~2.3e-4 per kyr out to
±20 kyr — an unresolved ultra-long mode — then spectrum-class either way.
The anchored evaluator (`moon/deep-ecc-channel.cjs`) therefore carries a
second bounded term of the same class as its constant remainder: the
run's own J2000 z-rate (script-written into the embed by `generate.mjs`
from the banked series, the one home) minus the table's, through the
arguments' cos² taper (`SECULAR_COMPLETION_TAPER_YEARS`) — linear inside the canon, a constant vector
offset beyond. Measured: ė −4.236e-5/cy, the perigee curvature −37.4″/cy²,
the deep-time modulation moved by 5e-5 at 1 Ma; the era chain and the
Eccentricity panel are untouched (they never read this channel).

Anatomy of the beat against La2004 and the rock value — MEASURED. The
engine's g5 matches La2004 to 0.0001 ″/yr, so the beat is decided by g2.
On the point-mass ingredient list (the Earth–Moon pair merged into its
barycenter, no asteroids) the 20-Myr run read g2 = 7.4230 ″/yr, 0.029 ″/yr
(0.39 %) below La2004's 7.452, and the beat 409.4 kyr. The shipped
table's run carries the calibrated lunar quadrupole on the Sun–EMB
interaction and Ceres, Vesta and Pallas as force-only bodies (the dump's
`physics` block, copied into the artifact's meta; the lab's own
measurement puts the asteroids at null for Earth, so the shift is the
Moon's): g2 reads <!--v:earthDeepG2ArcsecPerYr-->7.4524<!--/v--> ″/yr —
on La2004 to its published digits (La2010a gives 7.453; the literature's
own 100-Myr wander of g2 is 0.019 ″/yr) — and the beat
<!--v:earthDeepBeatPeriodKyr-->405.6<!--/v--> kyr against La2004's
<!--v:earthDeepBeatLa2004PeriodKyr-->405.7<!--/v--> and the rock value
<!--v:earthDeepBeatRockKyr-->405.6<!--/v-->. No gap remains to attribute.
g3 and g4 moved the same way (17.3560 → 17.3689 and 17.9055 → 17.9170
″/yr), g5 not at all. Measured with
`tools/explore/naff-frequencies.mjs` on the two 20-Myr dumps (the shipped
one and its pre-lunar twin, both untracked). A short window cannot make
this measurement: on the point-mass run the 1-Myr estimate of g2 reads
7.3956 against the 20-Myr 7.4230.

The same pair in the time domain (`tools/explore/ecc-dump-vs-la2004.mjs`,
theory against theory, zero lag): the shipped run's Earth e(t) tracks
La2004 at 2.4·10⁻⁵ rms over the last 500 kyr, 2.9·10⁻⁵ over 1–2 Myr and
6.9·10⁻⁵ over 5–10 Myr; the point-mass run departs to 6.8·10⁻⁴, 2.3·10⁻³
and 1.0·10⁻² on the same windows. The shipped dump records each 20,000-d
sample as the RUNNING MEAN of the osculating vectors over its interval
(`mean=1`): point-sampling the same run at 54.76 yr aliased ~10⁻⁴ of
Jupiter/Venus short-period content into the secular band (Earth's secular
e read 0.5·10⁻⁵ rms below DE441 through the series' 1-kyr boxcar, the
Sun's 5″ annual line at −3500), which the 19-sample boxcar could not
remove — measured by `tools/explore/evector-vs-de441.cjs` on the DE441 EMB
vectors `fetch-emb-vectors-de441.mjs` fetches; `evector-ingredient-isolation.mjs`
and the fresh point-mass run `evector-fresh-run.mjs` cleared the lunar
proxy and the asteroids as causes and named the sampling; the means bring
it to 0.1·10⁻⁵ and 8″, and the La2004 figures
above from 3.0/3.4/7.1·10⁻⁵ to the values quoted. The published series (the 500-yr
resampling of the shipped run) reads <!--v:earthEccSeriesVsLa2010aRms-->2.4e-5<!--/v--> against La2010a over the
last 500 kyr (registry key `earthEccSeriesVsLa2010aRms`; the inclination to the invariable plane <!--v:earthInclSeriesVsLa2010aRmsDeg-->0.0006<!--/v-->° rms on the same rows) — the figure `tools/explore/deep-ecc-history.mjs` draws. A
`createModel()` built WITHOUT the series artifact is a different
evaluator (the 18-term mode table everywhere) and reads 3.6·10⁻³ on the
same comparison: every published surface passes the artifact.

The reference values are La2004's main secular frequencies as tabulated
beside La2010a in Laskar et al. (2011, A&A 532, A89, Table 6) — theory
labels, never inputs.
Two standing readings: the falsification criterion keeps
using the ROCK metronome, never the engine's reproduction of it; and
per the registered two-tier decision the 1-Myr era-local table remains
the in-window evaluator — this deep table owns deep time.

**The entire lunar chain rides this table's e** (E-factor, perigee/node
modulation and the integrated cycle counts, the argument Δe² and of-date
rates — `moon/deep-ecc-channel.cjs`, one factory across all three
runtimes), and Earth's e of date is the N-body series on every path: all
45 paleo anchors in bands, cross-engine 157/157 bit-exact (the adoption's
record is §23.6).

## 18. The obliquity hybrid — the spin family meets the chain (Stage C)

The two engines produce Earth's obliquity history jointly, from one
averaged precession equation and zero fitted constants: the spin axis
integrated under ds/dt = α (ŝ·n̂)(ŝ×n̂), with the orbit normal n̂(t)
from ENGINE D (the deep ζ-modes of `data/nbody-deep-secular-modes.json`,
anchored at the JPL J2000 seed) and a single ENGINE-K anchor,
α = p₀/cos ε₀, p₀ the J2000 precession rate (the IAU 2006 input p_A).
Nothing else enters.

Three results, banked as the governed artifact
`data/obliquity-hybrid-verdict.json` by `tools/verify/obliquity-hybrid.js`
(generator class; it runs the one-home lab
`tools/explore/stage-c-obliquity-hybrid.mjs`). The registry keys
`epsHybridRateJ2000ArcsecCy` / `epsHybridIauRateArcsecCy`,
`epsHybridAlphaArcsecPerYr`, `epsHybridBeatKyr`,
`epsHybridEraRms13KyrArcsec` / `epsModeTableRms13KyrArcsec` and
`epsHybridDeepRms1MyrArcsec` / `epsHybridDeepCorr1Myr` read the
artifact. **Read the live values from the artifact or the keys, never
from this paragraph.**

First, **an input becomes an output**: the scene machinery *solves* its
tilt amplitude against the IAU obliquity rate; the hybrid *derives*
that rate from the engine's own node modes plus the p₀ anchor, to a
quarter-percent. Second, **the obliquity period is derived, not asserted**:
the dominant obliquity beat emerges as |ψ̇| − |s₃| ≈ 41 kyr, produced
natively by the dynamics. Third,
**the fidelity ladder** (vs La2004, a theory reference): the era
ζ-slice beats the same integration on the bare model's 18-mode ζ table
(the series-less configuration) in the 13-kyr
insolation window, and the full deep ζ-table holds a flat ~0.1° error
profile with correlation ≈ 0.99 across the entire megayear, where the
mode-table ε decorrelates beyond ~50 kyr. The
two-tier structure (era slice vs deep table) is the same measured
era-local/deep-global tension the eccentricity story showed, resolved
the same way. Fourth, **the realized period is gated**: the
shipped model's own ε(t) over the LR04 record, fitted with the full line
set p + sᵢ and one free p, reads
<!--v:obliqCycleRealizedFitLr04Years-->~40,916<!--/v--> yr against the
one-home prediction from the window mean of the pole rate with its
of-date factors, <!--v:obliqCycleRealizedLr04Years-->~40,925<!--/v--> yr
(`createModel().lunisolar.obliquityPeriodRealizedYears`; the generator
REFUSES beyond 0.1 %, fail-proven), with La2004's series on the same fit
at <!--v:obliqCycleLa2004FitLr04Years-->~40,900<!--/v--> yr — the J2000
beat <!--v:obliqBeatJ2000Kyr-->41.1<!--/v--> kyr is the instantaneous
limit a dated record never sees whole. Also derived en route, from shared constants alone: the
solar fraction of the precession torque, f_S ≈ 0.316 (the literature
value). The convention catch worth recording: the J2000 celestial pole
sits at ecliptic longitude +90°; the −90° choice produces a perfect
ANTI-correlation — the instant tell.

The hybrid IS the shipped ε of date — this section is its evidence
record, and the verdict generator is its gate.

**The deep-time statement — the sharpened falsification leg 1
(owner-adopted; plan 06 D6 fixed WHICH ψ̇(t)).** At deep time the
hybrid's two sides scale on the two measured tiers: the spin precession
ψ̇(t) is the COMPOSED lunisolar rate — [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)
(a₀/a_M(t))³·R(t)] × cos ε̄(t)/cos ε̄(0), the spin from the recession
history carrying both torques, the lunar torque growing with the Moon's
approach, R(t) the Laplace-plane regime factor of the lunar term (1 at
J2000, > 1 % from it only inside 3.6 Ga; ONE home `earth/laplace-plane`),
the cited mean obliquity's cosine making the constant's scaling the RATE
(engine K's chain, ONE home `@essrt/physics/earth/precession-composed`;
the hybrid precesses on exactly this evaluator) — while s₃ is a
DYNAMICAL-tier frequency, scaled only by the measured solar-mass
history (μ(2.48 Ga) = <!--v:muAt2480RealSystem-->1.00<!--/v--> ±
<!--v:muAt2480RealSystemSigma-->0.054<!--/v--> on the real system's slope,
± <!--v:muAt2480FirstOrderSigma-->0.069<!--/v--> on the first-order slope —
effectively fixed). The obliquity
band therefore follows the BEAT, **2π/(ψ̇(t) − |s₃|)**. The composed
period T_p(t) is the model's one deep-time clock, and the rock reads it
directly: the composed rate matches the
Precambrian precession constants
(<!--v:anchorXiamalingPrec1400Pred-->86.42<!--/v--> vs Meyers &
Malinverno 2018's 85.79 ± 2.72 ″/yr at 1.4 Ga,
<!--v:anchorLantinkPrec2460Pred-->109.01<!--/v--> vs Lantink et al.
2022's 108.6 ± 8.5 ″/yr at 2.46 Ga — both paleo-anchors gate rows). The
registry keys `obliqBeat*Kyr` (the
beat) / `obliqPrecScaled*Kyr` (the pure precession-scaling
reading "obliquity period ∝ T_p" — the J2000 beat held proportional to
T_p(t)) carry the fork at J2000, 1.4
and 2.46 Ga: today the readings are degenerate (ψ̇ ≫ s₃), while at 2.46 Ga the beat reads
<!--v:obliqBeat2460MaKyr-->14.3<!--/v--> kyr against
<!--v:obliqPrecScaled2460MaKyr-->19.0<!--/v--> for period ∝ T_p — a level
cyclostratigraphy can discriminate. The existing 1.4/2.46-Ga
confirmations are precession-rate/LOD anchors; the deep-time obliquity
PERIOD itself is undiscriminated, so this is a pre-registered prediction
awaiting a precisely dated Precambrian obliquity band, stated before any
such measurement is compared. **Read the live fork values from the keys,
never this paragraph.**

**The integration step and the checkpoint bank (plan 24).**
The torque period sets the step: T_p(t) shortens from 25,772 yr at J2000 to
12,000 yr at 2.5 Ga and 600 yr at 4.4 Ga, so a step that resolves the J2000
precession a hundred times per cycle resolves it twice per cycle at genesis
— RK4 is outside its asymptotic regime there (the fixed step's record is
§23.6 and doc 111 §1.29). The step rides a schedule in ONE
place (`deep-orbital-history.cjs`, read by the generator and every
runtime): 5 yr inside ±50 kyr, beyond it the largest divisor of 1,000 among
50/25/20/10/5/4/2/1 yr that keeps at least 100 steps per torque period at
the 1,000-yr cell's near edge — 50 yr to ~3.5 Ga, finer only where T_p
shrinks below 5 kyr — so the walk lands exactly on the samplers' 1,000- and
5,000-yr grids and on the bank's 250-kyr spacing. That walk from J2000 to
genesis is 88 million steps (~15 min in Node), which is why it ships with
its bank: `data/spin-axis-checkpoints.json` (generator
`tools/verify/spin-axis-bank.js --write`) holds the continuous walk's exact
unit vector every 250 kyr over the navigable domain (`time/navigable-domain`:
the cited Moon history's last sample minus the integrators' margin, 4,428.985
Myr, and +1,000 Myr; the edge itself is recorded off-grid so a landing there
seats exactly). The walk is pure
in (ŝ, t) — a node is computed from the state alone, nothing accumulates —
so a runtime seated on the nearest checkpoint on its near side walks at most
one spacing (~5,000 steps, ~50 ms) for a POINT read of ε, the equinox or e —
and yields nodes bit-identical to the full walk's; `test:sampler-purity`'s bank row pins that identity on both
Node twins at −3, −137 and −498 Myr, the generator's own gates pin
seat-and-resume bit-exactness on the record and the schedule against a
10-yr walk over the last 2 Myr before 100 Ma, 500 Ma and 2.46 Ga (REFUSE
beyond 1″ / 60″). The bank is a seat, never a value: absent, every twin
walks from J2000 at the same schedule and reads the same numbers. An age
beyond the cited history's last sample (4,429 Ma) is held AT the edge with
one console note.

**The lunar cumulative bank (plan 25) — the other half of the
deep jump.** The spin seat buys a point read; the lunar arguments integrate
from J2000: the five chain counts (the draconic, tropical, anomalistic and
sidereal months, Jupiter — `chain-cycles/index.cjs`) and the two bounded Lp
carriers (planetary e², obliquity — `moon/arguments.cjs`) are cumulative
tables of 1-kyr cells beyond the dense ±250-kyr tier, each cell reading ε(t)
and e(t), so a deep lunar read still forced the whole walk (measured with
the spin bank: 0.21 s per Myr in Node, 84 s at −400 Myr). Their coarse tiers
are now 250-kyr SEGMENTS with separate segment prefixes P[k] — a value is the
two-term sum P[k] + the within-segment sum — and
`data/lunar-cumulative-checkpoints.json` (`tools/verify/lunar-cumulative-bank.js
--write`, ~25 min) stores every table's P[k] in both directions over the
navigable domain (−4,428.985 / +1,000 Myr, `time/navigable-domain` — the spin
bank's two edges), computed by the tables' own recursion on the shipped
context. A runtime seated on it sums one segment at most and reads the SAME
doubles in the SAME order as without it: a seat, never a value — the
generator REFUSES unless every 20th prefix resumes bit-exactly and the deep
lunar longitude reads bit-identically with and without the bank at 3, 37 and
137 Ma; `test:sampler-purity`'s lunar rows pin it on the package model in
both visit orders. Within one runtime, that is: the seat's sanity check (the
bank's first prefix against the table's own dense-edge value) is a relative
one (1e-7), because Chromium's and Node's Math differ at the last bit — a
bit-exact check refused every seat in the browser and the tables walked the
whole span (215 s at −400 Myr with both banks "landed"); the chain counts
agree across the runtimes to the last bit, the obliquity carrier (an
integrand of nearly equal obliquities) to 2.4e-9. The perf gate asserts that
every seat took. Seated, the browser's deep lunar tables carry Node's
last-bit arithmetic, as its deep spin walk already does. Plan 26 added the
Sun's mean-longitude table to the same bank (`sun.meanLongitude`: 100-yr
cells, 2,500 per segment — it was 10 of the 12 s of a seated deep jump, the
tidal-chain year evaluated through the GIA sinusoids at 4 million cells),
and found the browser's eclipse finders holding the Sun deps of the model
instance alive at their creation: a bank landing rebuilt the tier model but
not the finders, so the first frame after a deep jump walked 400 Myr through
the eclipse Sun's eccentricity (102 s); every landing now rebuilds them too. The one-time price: the former single running sum differed
from the segmented association at the rounding level beyond ±250 kyr — 1–2 ULP
of the cycle count, 0.001″ of lunar longitude at −300 kyr, 0.016″ at −3 Myr;
nothing inside the dense tier moved. Measured after: the lunar longitude at
−400 Myr in Node 84 s → 2.9 s, of which ~1.9 s is the dense ±250-kyr grid
every deep read has always paid once. The deep lunar PHASE keeps its physical
class — a 1e-11 relative quantity, reproducible, not converged beyond
~10 Myr; the bank makes it fast and bit-identical, not more meaningful.

**What the deep obliquity's value means after the step is converged.** The
bank was generated twice in the same cascade — once on the pre-refit GIA
channel, once on the climate lines re-derived on the converged walk (the
obliquity-band periods moved 0.6–1.2 ppm; J₂(t)/J₂₀ then differs by 1.5e-9
at −1 Myr, 1.4e-6 at −100 Myr, 7.9e-6 at −500 Myr between the two sets).
Same code, same step: the two walks differ by Δε 0.07″ at 5 Ma, 0.18″ at
25 Ma, 135″ at 100 Ma, 401″ at 500 Ma, 1.8° at 2.46 Ga, and in equinox phase
by 0.8° at 100 Ma and 127° at 2.46 Ga. The step convergence is a statement
about integrating a GIVEN α(t); the obliquity VALUE at deep time is sensitive
to α(t) at the 1e-6 class (a 5e-7 mean rate difference over 100 Myr is 1.4° of
phase and 135″ of ε), and the GIA channel beyond the Quaternary — the lagged
L1 sinusoids evaluated at an effectively arbitrary phase — carries exactly
that class of unconstrained input. So the converged walk removed a numerical
error (318″ at 100 Ma, the collapse at 4 Ga) and left a physical-input
sensitivity of the same size at 100 Ma: the deep ε and equinox are
reproducible, bit-exact and gated, and are read as the model's integration on
its inputs, not as an arcsecond-class prediction beyond ~10 Myr (where the
sensitivity stays below 1″). Measured directly (plan 26 §2M.5, a constant
offset of the J₂ factor beyond 3 Ma walked to −500 Myr): the deep obliquity
VALUE is linearly sensitive at 450″ per 10⁻⁶ of the precession constant at
100 Ma and 2,000″ at 500 Ma (0.5″ at 10 Ma per 10⁻⁷), the equinox 2.3° per
10⁻⁶ at 100 Ma — not chaos, a resonance: 10⁻⁶ of the rate is 1.4° of
precession phase per 100 Myr, and the obliquity is the beat of that phase
with the orbital nodes. The ice-free baseline alone is known to the 10⁻⁴
class, so beyond ~20 Myr the obliquity VALUE is undetermined by degrees
whatever the channel's form; the BAND — its amplitude and period, the
falsification leg's statement — is the claim. The API serves
`obliquityBand` beside `obliquityDeg` inside the hybrid's ±10-Myr domain, the
scene's "Obliquity cycle" row says it, `createModel().earth.obliquityBandAt`
is the one home.

**The ice-age channel as physics (plan 26).** The GIA channel —
α(t) of the LOD/spin chain and J₂(t)/J₂₀ of the spin walk, one redistribution
in two observables — is an
ICE-VOLUME history V(t) in its own currency: the three LR04 regimes
(post-MPT, iNHG–MPT 1,000–2,700 kyr, pre-iNHG 2,700–5,320 kyr — each with
its own fitted amplitudes: the orbital ice response grows toward the
present, eccentricity-band 0.66 → 0.70 → 1.56 ‰ as the planet cooled) each
applied INSIDE its own fit window with C¹ joins of ±50 kyr, the 405-kyr
line left out of the ice proxy (the sea-level stack and LR04 agree on one
ratio, ~67 m/‰, across the precession, obliquity and eccentricity bands —
the orbital δ¹⁸O IS ice volume — and on 24 m/‰ for the 405-kyr band, which
is therefore not), and beyond the record no orbital term (no proxy, no
claim) but a BASELINE from the cited ice inventory (`astro-reference
giaIceInventory`): Greenland's 7.4 m of sea-level equivalent absent before
the Northern-Hemisphere glaciation (2.58–2.90 Ma), all 65 m absent before the
Antarctic one (the Eocene–Oligocene transition, 33.5–34.0 Ma), converted to
the channel's currency by the LGM-to-present swing of the fitted response
(120 m). The deep state is TODAY's ice minus what was absent. Result:
J₂/J₂₀ − 1 = +2.0·10⁻⁵ in the Antarctic-only
era and +1.74·10⁻⁴ before 34 Ma (plan 26 §2M.4's +1.7·10⁻⁴ estimate, between
the rigid-Earth +4·10⁻³ and the deep-compensation +7·10⁻⁵ bounds; the same
fraction of α's glacial swing, 2.8·10⁻⁷ of α — the deep LOD effect is
negligible); the normalisation is the observed J2000 rates over the fitted
slope, no J₂→α factor. The deep walk does not depend on the climate fit's
phase (the fitted-line-set channel it replaced is recorded in §23.6).

## 19. The solar-system spin landscape on the engine's own node lines (C-4)

**What is and is not claimed.** The individual mechanisms below are
established literature — Saturn's s8 resonance capture (Ward &
Hamilton 2004, AJ 128, 2501), Jupiter's approach to the s7 resonance
(Saillenfest, Lari & Courtot 2020, A&A 640, A11), Mars's chaotic
obliquity and the Moon's stabilization of Earth (Laskar & Robutel
1993; Laskar, Joutel & Robutel 1993), Mercury's Cassini lock (Margot
et al. 2007, Science 316, 710). What is the model's own content is
that **the entire landscape hangs on OUR OWN s-lines** — the nodal
eigenfrequencies of the same zero-fitted-constant N-body chain, seeded
once at J2000, that already carries the 405-kyr metronome (§17) and
the obliquity band (§18). One engine, one seed: the deep-time climate
pacemakers AND the solar system's spin-stability map are the same
frequency table read twice.

The instruments are the two Stage-C-4 labs
(`tools/explore/stage-c4-cassini-landscape.mjs`,
`…-cassini-response.mjs`); the observed spin constants are CITATION
targets in the astro-reference `planetSpinObserved` block (sources in
its `_description` — never model inputs), and the registry keys
`deepNodeS8ArcsecPerYr` / `deepNodeS7ArcsecPerYr` /
`deepNodeS1ArcsecPerYr` beside `marsSpinPrecObsArcsecPerYr`,
`jupiterSpinPrecObsArcsecPerYr` and
`saturnSpinPrecLongTermArcsecPerYr` carry the comparison pairs. **Read
the live values from the keys, never from this paragraph.**

The landscape, measured: Mercury and the Moon are Cassini-LOCKED (the
Moon closed by this model's own v4 Euler campaign — two observational
anchors). Mars's observed spin rate sits INSIDE the engine's dense
inner s-multiplet — the chaotic-obliquity regime as a property of our
mode spread; the response lab integrating Mars's spin on OUR plane
history reproduces the Laskar-class ±6° band. Jupiter's rate sits
adjacent to OUR s7; Saturn's long-term rate sits on OUR s8 to ~4% —
and the response lab shows the Ward–Hamilton structure on our modes:
started at the observed 26.73° the high-obliquity state HOLDS, started
low it is never entered with a static rate (capture needs migration).
Earth's spin precession sits 1.9× ABOVE the engine's highest s-line —
no spin-node resonance is reachable — and the control experiment
(α reduced to its solar third, the Moon removed) drops Earth into the
band and doubles the obliquity envelope: the Moon-stabilization
result, restated as a property of the engine's own frequency table.
A documented limit: the quasi-periodic mode tables show enlarged
response near resonances, never true chaotic diffusion — the full
Laskar–Robutel wandering is a statement about the class, not
reproduced pointwise.

### 19a. Phase 7 — the derived spin channel (plan 06)

The landscape above judged CITED spin constants against the engine's
lines. Plan 06 Phase 7 closes the circle: each planet's precession
constant is now DERIVED from its own torques, the way the Earth channel
composes its rate from the solar and lunar torques. ONE home:
`packages/physics/src/planets/spin-channel.cjs`, read through
`createModel().planets.spin(k)`.

**The construction.** α = (3/2)(n²/ω)(1 − e²)^(−3/2)·(J₂ + q)/(λ + l) with
q = ½Σ(m_i/M)(a_i/R)² and l = Σ(m_i/M)(a_i/R)²(n_i/ω) (Ward & Hamilton
2004, eqs. 1–3) — J₂ at its source's reference radius, λ = C/MR², the
signed IAU rotation rate, the regular satellites' GM and mean orbits
(`astro-reference.json` `planetSpinPhysical`, every value cited in its
`_description`); n, a and e from the chain's J2000 anchor elements
(n² a³ = GM☉(1 + μ)). The spin then rides dŝ/dt = α(ŝ·n̂)(ŝ×n̂) on the
planet's OWN deep ζ plane history, from the IAU J2000 pole in the
angular-momentum sense — so the J2000 obliquity to the orbit is a derived
angle, the first check of every row. Values are pure in `year`
(append-only trajectories from J2000, 25-yr RK4 steps, ±10 Myr domain).

**What the numbers mean.** The moment of inertia carries the epistemic
class: `spin-inferred` (Mars, Venus, Mercury — the source inferred C/MR²
from the measured precession rate, so the channel's rate is a CLOSURE of
that inference through the model's own orbit), `gravity-constrained`
(Jupiter, Saturn — interior models fitted to the measured J₂–J₆, so the
rate is a prediction), `interior-model` (Uranus, Neptune — no measurement
to close against). Read the live values from the registry keys
`<planet>SpinAlphaDerivedArcsecPerYr`, `<planet>SpinPrecDerivedArcsecPerYr`,
`<planet>AxialPrecessionPeriodDerivedYr`, `<planet>ObliquityJ2000DerivedDeg`,
`<planet>ObliquityBand{Min,Max}Deg`, and the verdict keys
`marsSpinPrecClosurePct`, `venusSpinPrecClosurePct`, `saturnSpinPrecVsS8Pct`,
`jupiterSpinAlphaVsSaillenfestLowPct`, `mercurySpinFreeToNodeRatio` —
**never from prose**. The gate `test:spin-channel` (fail-proven on a 1 % J₂
plant) pins: every derived J2000 obliquity on the IAU tilt to 0.02° (Neptune
against its mean-pole value — the channel starts from the mean pole, the
688-yr Triton nutation is not in it); the Mars closure to 0.3 % and the
Venus closure inside Margot 2021's 1σ; Saturn's derived pole rate on the
engine's own s8 within 15 % at the gravity-constrained C/MR² (inside the
Ward–Hamilton libration band it lands within 7 % — the lock is what fixed
their inference of Saturn's moment, and the channel reproduces that
reasoning on our own line); Mercury's free α at ~150× its node rate (the
Cassini lock as a statement of the model's own numbers; the shipped axial
row stays the chain's node rate); visit-order purity.

**A band, not a cycle.** The channel publishes each planet's obliquity
envelope over ±1 Myr rather than an "obliquity cycle": on the
quasi-periodic ζ tables Mars reads the Laskar–Robutel class as an envelope
(≈13–35°), Jupiter, Saturn, Uranus and Neptune stay within a few degrees.
The planets' rendered obliquity of date and the panel value ride
`computePlanetObliquity` = the channel in both scene twins; the K
eccentricity law's cycle period is the chain's own g-mode beat
(`computeSecularShape`) and its obliquity input the derived J2000 obliquity
— both constants of the artifacts. No obliquity cycle is claimed;
`<planet>AxialPeriod` reads the channel (Mercury: the chain's node period)
and `<planet>EccCycle` the g-mode beat (the device rows' record is §23.6).

## 20. The invariable-plane node origin — derived, not fitted (K5c closure)

Two longitude origins live on the engine's own invariable plane. The K5c
evaluator outputs node longitudes in the **s-frame** (origin = the equinox
projected into the banked plane — the NAFF extraction convention). The
external references measure from a different point on the same plane:
**the invariable plane's ascending node on the ICRF equator**. The gap
read as a per-planet "offset" of 1.7–10.2° against Souami & Souchay
(2012) and a measured ≈3.4° constant against La2010 — both convention
class, and the standing rule said: never subtract the measured constant
(a fitted alignment); derive the origin and apply the exact conversion.

The derivation (`packages/physics/src/planets/inv-plane-frame.cjs`):
from nothing but the banked plane orientation and the J2000 mean
obliquity, the equator-node direction and its s-frame longitude follow
exactly — zero fitted constants. Verification, all measured:

- the derived node's RA reproduces S&S's published 3°51′9.4″ to 0.4 mdeg;
- converting the eight J2000 s-frame nodes collapses the apparent offsets
  to the element-class residual (chain elements-of-date vs S&S *mean*
  elements), max |ΔΩ|·sin(i_inv) = 0.038° — inside the same ≤0.05°
  pole-class band the K5c i_inv probe already gates (a node offset is a
  pole offset divided by sin i_inv, which is why Jupiter's small i_inv
  showed the largest raw ΔΩ);
- the legacy Appendix-C "calibrated" nodes independently agree with the
  converted values (mostly ≤1°) — the old calibration was unknowingly
  compensating for exactly this origin difference;
- La2010's node origin is the SAME axis: the converted chain node lands
  on La2010's J2000 value to 0.0001°, and the former −3.42° constant
  offset over −500 kyr → 0 becomes a +0.04° mean over 251 rows — gone,
  derived not fitted. The remaining 4.3° rms is the ζ-skeleton node
  wander (zero-mean element class).

Published surfaces (simulator panels, the report export, the VFP node
chart, the website ELEMENTS tab) now speak the S&S/La2010 convention via
this conversion; the s-frame stays the internal machinery convention.
The registry carries the derived origin (`invPlaneNodeOriginSFrameDeg`)
and the converted J2000 nodes (`<planet>ChainAscNodeInvSSJ2000Deg`)
alongside the s-frame keys; the per-planet `<planet>OmegaDelta` keys now
read chain-converted minus S&S. **Read the live values from the keys,
never from this paragraph.** The instrument is
`tools/explore/k5c-invplane-probe.mjs` (a frozen research script, not a
gate of the check chain) — both its node checks are fail-proven (a silent frame swap trips the pole-class gate; a
pole-sign bug trips the origin-RA gate).

## 21. The planets' mean motions of date — and the model measuring its own resonances (C1/C2)

The panel period rows for the seven chain planets ride a per-planet λ̇
channel banked from the ±10 Myr run — the Earth D6 sidereal-year
recipe mirrored verbatim (wrap-counted mean-longitude rate, 2-kyr
boxcar, banked as a ratio ≡ 1 at the J2000 node;
`bodies.<planet>.lamDotRel` in `data/nbody-secular-series.json`). The
displayed composition is three named tiers, each ≡ 1 at J2000:

    n_p(y) = λ̇₀ · lamDotRel_p(y) / massLossRatio(y)

λ̇₀ is the run's secular J2000 rate; `lamDotRel` the planet's own
constant-GM drift (clamped beyond the span — never extrapolated);
`massLossRatio` the ONE Driver-2 solar-mass law shared by every
heliocentric orbit — planet-independence of the μ-response is exact at
the two-body level, and the browser probe reproduces the adiabatic
μ⁻² response to the physical mass-loss rate numerically (1−1.9e-7 at
±1 Myr).

Two window findings came out of the construction, both measured:

- **A fitted window rate is not a secular rate.** The chain's 300-yr
  `windowElementRates` fit absorbs the local phase slope of any
  inequality longer than the window into its mean-motion term. Like
  for like (unwrapped-longitude mean over the same 1800–2100 window)
  the dump and the chain agree at ≤0.2 ppm for Mercury/Venus/Mars and
  2.8 ppm for Jupiter; Saturn splits 37 ppm (the great inequality at
  ~⅓ cycle per window) and Neptune −497 ppm (the U–N near-2:1 at ~7%
  of a cycle per window). The split is banked per planet
  (`verdict.planetLamDot.rows[].vsChainWinNPpm`), and the panel
  periods anchor on the channel — Neptune's displayed period moved
  164.71 → 164.79 yr, into the JPL class. A wrap-sanity gate guards
  the construction; the split itself is a measurement, not an error.
- **The beats are banked as predictions and measured as oscillations.**
  From the banked J2000 rates: the Jupiter–Saturn great inequality
  360/(5n_S−2n_J) and the Uranus–Neptune near-2:1 360/(n_U−2n_N) —
  read the live values from `verdict.planetLamDot`
  (`greatInequalityYr`, `uranusNeptuneBeatYr`), never from prose. The
  instrument `tools/explore/planet-lamdot-instruments.mjs` then
  measures the oscillations actually present in the raw per-planet λ̇
  (±50 kyr slice, autocorrelation): the GI dominant period reads the
  ~910–940 yr class on both Jupiter and Saturn (literature ~880–900),
  with Saturn's amplitude ~7× Jupiter's (the mass asymmetry), and the
  U–N oscillation reads the ~4,050 yr class on Neptune at
  autocorrelation 0.99 — the same oscillation whose 100-yr-aliased
  osculating scatter is visible around the secular curves on the
  Formula-Verification eccentricity panel, now with the model's own
  measured name and period. The instrument also reports a per-planet
  Kepler-III closure n²a³ (max drift 2e-6 Mercury … 4e-3 Uranus over
  ±10 Myr at 2-kyr smoothing): at constant GM the residual **is** the
  real inequality energy exchange between planets, sitting beside the
  run's banked global conservation (dE ~1e-8).

The era leg stays validated where a reference exists: Earth's channel
reproduces the Chapront sidereal-year slope to ~0.1 s over ±12 kyr
(the generator's banked refuse-gate). For the other planets no
published deep-time λ̇ series exists — the banked channels are the
reference the model itself provides, with the JPL-era cross-checks
(window splits above) as the external anchor.

## 22. Comb-era research scripts and their records, deleted at plan 09 step 7e

The frozen era unit left the model at plan 09 steps 7a–7c. The research scripts below indexed their periods by integer divisors of that unit; re-expressing them on physical periods would have re-asked their questions, and none of them fed a shipped value or a gate. They were deleted at step 7e with their result files and the registry keys that read them (`tierA*`, `tierB*`, `tierC*`, `tierR3*`, `l1N24*`); git history carries every file. This table records each script's headline numbers so that the documents citing them keep their claims. Numbers are quoted from the result files as they stood at deletion.

| Deleted script(s) | What it measured | Headline result as recorded | Cited by |
|---|---|---|---|
| `milankovitch_8h_variance_budget.py` (Tier A) + its result file | The 25- and 33-integer comb on LR04 and CENOGRID, with the 405-kyr, 4.36-Myr and 9-Myr candidates added one at a time | Full LR04 R² 0.2321 (25 lines) → 0.2417 (33) → 0.2474 (+405 kyr); post-MPT 0.8803 (33), 0.9024 with the three L2 candidates; pre-MPT 0.7359; CENOGRID with linear detrend ≈ 0.001 on both proxies; the 4.36-Myr line's full-LR04 ΔR² +0.0746 was residual-trend absorption at 1.25 cycles | doc 92 §§2–4 |
| `milankovitch_8h_variance_budget_tier_b.py` (Round 1) + result file | CENOGRID detrend comparison (B4), 405-kyr harmonics (B1), joint δ¹⁸O/δ¹³C ratio classification (C8), Laskar eigenmode-beat enumeration (B2) | B4: piecewise detrend at six transitions lifts CENOGRID δ¹⁸O R² 0.027 → 0.066 (2.4×), poly-10 lifts δ¹³C to 0.137 (1.5×). B1: the 202-kyr and 135-kyr harmonics carbon-amplified at ratios 3.27 and 13.81. C8: the highest ratio sat on a comb line (~122 kyr, 12.98), not on the off-comb 405 kyr (1.16) — the L1/L2 class is per line. B2: 104 beats, 23 off the comb, 0 promoted | doc 92 §3.4, §8 |
| `milankovitch_8h_variance_budget_tier_b_r2.py` (Round 2) + result file | Six Heaviside steps on CENOGRID (B5), cross-record phase coherence (C2), EPICA CO₂ pipeline (C10), forward prediction across the MPT (C5), proxy-aware separation (D1) | B5: δ¹⁸O R² 0.027 → 0.676 (25×), δ¹³C 0.089 → 0.426 (4.8×), step signs matching PETM/EOT/Mi-1/MMCT/iNHG/MPT. C2: only the 405-kyr line is phase-coherent across proxies (Δφ 8.2° same-proxy, 32.1° cross-proxy); every other line lags ~half a cycle in δ¹³C. C10: the strongest CO₂/LR04 amplification sits in the obliquity band (~41 kyr, ratio 18.67). C5: pre-MPT-trained formula predicts post-MPT at R² −0.87, the reverse diverges — descriptive within a regime, not predictive across | doc 92 §8, §6.2 |
| `milankovitch_8h_variance_budget_tier_b_r3.py` (Round 3) + result file | Sliding-window amplitudes (R3-1), linear-response test (R3-2), three-regime split with steps (R3-3), 4.36-Myr stability (R3-4) | R3-1: 11 LR04 windows all R² 0.69–0.88, amplitudes varying 4–6.5× with regime-dependent sign. R3-2: all L2↔L1 driver correlations |r| < 0.4. R3-3: forward prediction −0.395 / −2.023 / −0.987 unchanged by step covariates. R3-4: the 4.36-Myr line's amplitude CV 42 % (δ¹⁸O) / 50 % (δ¹³C), phase circular std 97.9° ≈ uniform — not a stable single eigenmode; not deployed | doc 92 §3.2, §8 |
| `milankovitch_8h_all_integer_mtm.py` + result file | All-integer MTM F-test scan across the comb | Admitted the six precession-band sidebands (comb indices 96, 107, 110, 134, 152, 185) as MTM-significant | doc 92 §2 |
| `milankovitch_8h_cheng_chronology_validation.py` + result file | The 100-kyr-band peak on the U-Th-dated Cheng 2016 speleothem vs orbitally-tuned LR04 | Same FFT bin (k = 6) on both — the chronology-bias contribution is bounded small | doc 92 §5.1 |
| `milankovitch_8h_cenogrid_spectral.py`, `milankovitch_8h_cenogrid_windowed.py`, `cenogrid_mtm_ftest.py` + result files | The CENOGRID MTM peaks and windowed spectra read against the comb | The deep-time spectral evidence behind the comb-era reading of doc 106; the live deep-time claims ride the solar-mass scaling of the physical lines (§18, doc 99) | doc 106 |
| `milankovitch_l1_n24_attribution.py` + `l1-n24-attribution-results.json` | Whether the comb-era pre-iNHG e(t) gain was one missing comb line (~112 kyr) | A free-phase pair at that period gave the same CV ΔR² (+0.0144), explained the model feature at R² 0.998, phase 8.5° from the model's; added to the comb: pre-iNHG ΔR² +0.0196, rank 5 of 33 — on the shipped model the gain does not exist | doc 94 §10 |
| `t1_beat_model_vs_comb.py` + `t1-beat-model-vs-comb.json` | Pre-registered T1: the physical beat model against the comb on the same data, preprocessing, regimes, solver and line count | ΔR² (beat model − comb): post-MPT −0.068, pre-iNHG +0.052, full LR04 +0.168; 17 comb lines had an engine counterpart within 3 % (indices 20, 21, 22, 24, 25, 28, 30, 48, 50, 65, 66, 68, 96, 110, 113, 120, 141); the comb's short-window edge was carried by its lines without an Earth-forcing counterpart — the labels were retired on this measurement | doc 92 §2 |
| `t5_dt_stack_lattice_null.py` + `t5-dt-stack-lattice-null.json` | Pre-registered T5: the ΔT-stack's "integer division of the unit" and "shared prime factor" arguments against a random-comb null | Any period in 500–5000 yr lies within 0.045 % of a comb member; 6.3 % of integers in the band share a factor with the unit; the shipped four periods fit at R² 0.9985 against random combs' mean 0.9848 (p95 0.9988), p = 0.356 — both arguments at chance level | doc 102 |
| `l1_vs_laskar_eigenmodes.py`, `l1_vs_laskar_50myr.py`, `l1_vs_laskar_published_50myr.py`, `l1_invariant_test.py`, `equilibrium_libration_test.py`, `solar_8H_lattice_test.py`, `eight_h_history.py`, `paleo_l1_renumbering.py` | The comb against Laskar's eigenmode beats over −50 Myr, the invariant-manifold and libration hypotheses (the Test C registry keys `testCInvariant*` / `testCLibrationPValue`), the solar-activity records, the paleo renumbering of the comb on the unit's history; their result files (`l1-vs-laskar-*.json`, `l1-invariant-test.json`, `l1-libration-test.json`, `solar-8H-lattice-test.json`, `eight-h-history.json`, `paleo-l1-renumbering.json`, `cenogrid-mtm-ftest.json`) and the orphaned `deltaT-1830-residual-fit.json`, `moon-months-audit.json` and `planet_eccentricity_cache.json` went with them | No live document quotes their numbers; the paleo lines ride the composed clock (doc 99) | scripts README |
| `lod_residual_lattice_fit.py`, `lod_residual_lattice_cv.py`, `lod_residual_shipped_stack_cv.py`, `lod_residual_1851_refit.py`, `lod_residual_divisor_scan_jse.py`, `lod_residual_quad_fit.py`, `lod_residual_bond_plus_hallstatt.py`, `lod_residual_triple_bond_hallstatt_jose5.py`, `export_bond_cycle_residual_fit.py` + `deltaT-*-fit.json`, `deltaT-divisor-scan-jse.json` | Harmonic fits of the Stephenson ΔT residual on comb divisors, their cross-validation and joint variants | Divisor scan: a broad plateau at indices 1817–1863 (R² 0.974–0.975) with 1830 (1465.87 yr, 0.009 % from Bond's 1466) selected on the gcd filter of the time; the Bond-cycle residual fit R² 0.974, RMS 57 s, but trained on −720…1500 it predicted 1500…2016 at R² −1.8 — the shipped stack is the cascaded fit of `dt-corrections-fit.js`, not these | docs 102, 105 |
| `lattice_harmonic_scan.py` + `lattice-scan-*.json` | Universal cross-archive scan: gcd-compliant divisors against Steinhilber Φ, Stephenson ΔT, Cheng δ¹⁸O, EPICA CO₂ and LR04 | Ranked index 1830 (1466 yr) first in the shipped-set scan; supplied doc 105's per-flag archive-support table and the Jose4 selection (0.083 % from 4×Jose, coherent in Steinhilber + EPICA); the Eddy and Emp862 rollbacks stay in the fit tool's CONFIG notes | docs 102, 105, fit README |
| `hallstatt_steinhilber_amplitude.py`, `hallstatt_cheng_speleothem.py`, `hallstatt_epica_co2.py` + `hallstatt-*-fit.json` | The Hallstatt cycle (2430 yr) in the Steinhilber solar-modulation, Cheng 640-kyr and EPICA 800-kyr records | Steinhilber: the 2430-yr tone alone r² 0.112, amplitude 48.5 MV; the Cheng null and the EPICA CO₂ test in the "Companion millennial harmonics" row below | doc 102 |
| `jupiter92_isolated_refit.py` + `jupiter92-isolated-refit.json` | The Jose-5 (898 yr) phase-isolation refit against the ΔT residual | Isolated amplitude 53.1 s, local r² 0.990, scaled 35 s — it cannibalised Bond signal rather than adding variance; not shipped | doc 102 |
| `devonian_cross_check.py`, `paleo_lod_comparison.py` | The deep-time chain at the Devonian (380 Ma) read through the unit; the LOD history against mainstream reconstructions | Their J2000-vs-IAU and 380-Ma values are superseded by the API's epoch tools and the paleo-anchor gate (45 rows, doc 99) | doc 99 |
| `tools/lib/python/planet_beats.py`, `tools/fit/python/planet_eccentricity_jpl.py` | The six comb periods per planet and their pairwise beats; the base eccentricities of the retired balance construction | Both inputs retired with the planet channel (plan 07) and the comb (plan 09) | tools READMEs |
| `tools/explore/`: `audit-moon-months.js`, `moon-cycles.js`, `derive-a1a2a3.js`, `regime-aware-recession-study.js`, `fq7s-h3-law-candidate.mjs`, `fq7s-laplace-lagrange-e.mjs`, `fq7s-jpl-preview.mjs`, `fq7s-annual-channel.mjs`, `diagonal-ll-rates.mjs`, `j2000-lattice-snapshot-null.mjs`, `sun-annual-correction.js` | Lunar counts per unit, the lunar-argument derivation on the comb, the recession study on the unit's history, the H/3 eccentricity-law candidates (retired at step 6), the J2000 snapshot null (archived), the Sun's annual correction on comb terms | The annual-correction instrument read a raw residual ~198″ RMS and ~7″ with its 3-term fit (archived) | doc 109 (the other citing doc archived) |

Scripts that stayed were stripped of the unit instead: `dense-targets-residual-structure.mjs` (its comb periodogram section), `perihelion-excess-candidates.mjs` (its comb-slot candidate), `d2-joint-preview.mjs` / `n3-carrier-swap-preview.mjs` / `fq7s-sun-registry-metric.mjs` (the rounded mean-year input → the derived mean tropical year), `v4-frame-audit.js` (the device precession → the published J2000 precession period), `fit-regime-recession.js` (its unit rows; the script itself was deleted at plan 12 option A), `nbody-long-window-test.mjs` and `naff-frequencies.mjs` (their nearest-divisor columns — a hashed-recipe edit, so the N-body pair was re-stamped), and the Python `milankovitch_climate_formula.py` (the legacy comb list and labels), `climate_formula_mwp_check.py`, `milankovitch_insolation_laskar_check.py`, `constants_scripts.py`.

The document chapters that quoted these scripts' numbers at length were cut to this record in the documentation review (plan 53 phase 3): doc 102's millennial-stack chapter (the comb-era companion-cycle selection, its proxy tests, the caps and the candidates that did not ship) and doc 92's comb-era result blocks. Each document keeps one pointer where the chapter stood; the headline numbers, as the documents quoted them, are below. The identification of the stack's periods has since been tested and falsified as a planetary dictionary (doc 105, "The periods are fixed in years"; plan 41) — the rows record what was measured at the time, not a live claim.

| Cut section (source document) | What it recorded | Headline result as recorded | Cited by |
|---|---|---|---|
| "Millennial-scale Bond harmonic" (doc 102) | The comb-era selection of the first stack period: a scan of the comb's sub-Milankovitch members (~500–5,000 yr) against the Stephenson ΔT residual, and the single-line significance test | A broad plateau at ~1,400–1,500 yr with R² 0.974–0.975 across its members (the training window's Fourier resolution ~370 yr); the member nearest Bond's canonical 1,470 yr was selected (1,466 yr), its planetary readings — 74 Jupiter–Saturn synodic periods 1,469.1 yr, 124 Jupiter orbits 1,470.6, 50 Saturn orbits 1,472.9 — coincidences at that resolution (T5). Bond alone halved the medieval bump (−1,067 → −543 s at year 990) and left the aggregate mean \|residual\| neutral (its trough near −480 added to the positive BCE residuals), which motivated the companions. In-sample R² 0.975, CE→BCE R²_test 0.97; random single lines in the band mean 0.68, 95th percentile 0.957 (log-uniform periods; the older uniform-integer control 0.48), p = 0.009 — the one finding that stands: a single ~1.5-kyr line is in the Earth-rotation record | docs 102, 105 |
| "Companion millennial harmonics" (doc 102) | The three companions' comb-era selection, their paleoclimate-proxy tests and the amplitude caps | Hallstatt 2,429.83 yr: Steinhilber ¹⁰Be peak 2,293 yr R² 0.077 (the shipped period 0.058), EPICA CO₂ peak 2,404 yr 0.043 (0.037), Cheng speleothem null (< 0.001); free amplitude 100.73 s capped to 80 s. Jose5 897.47 yr: the strongest remaining signal after Bond (amplitude ~70 s, ΔR² 0.0026 at 894–897 yr); once shipped, the residual's top peak migrated to 1,090 yr; free 86.44 s capped to 50 s. Jose4 715.53 yr (0.083 % from 4 × Jose): the cross-archive scan's top candidate in the 600–800 yr band — Steinhilber 41.7 MV against a permutation-95 threshold of 24.1, EPICA 11.4 ppm against 2.5, Stephenson 72.6 s against 393 (resolution-limited), Cheng 0.043 ‰ against 0.049 (null), a ~54° solar→CO₂ phase offset; free 47.1 s, shipped at the 50-s slot; in L-5b the global RMS 1,625 → 1,629 s while the medieval peak moved −638 s at 990 → −580 s at 1000. The caps scaled amplitudes above the physical prior down at fixed phase; the stage RMS metrics do not rank the stages (the doc-105 trap) | docs 102, 105 |
| "The stack's boundary" (doc 102) | Three further candidates with cross-archive evidence measured not to fit the Stephenson window | Eddy 999 yr (coherent in Steinhilber + EPICA): the 5-cycle joint fit collinear (Bond 375 → 646 s), the BCE window regressed 70–86 s per century for a late-medieval gain. Emp862 862 yr (three archives, the strongest evidence of any candidate): the 6-cycle fit rank-deficient (amplitudes 20–700×; the Eddy–Emp862 beat ~6,255 yr unresolvable). Jupiter92 1,090 yr (residual peak-hunting, not the scan): cannibalised Bond's signal (Bond's own ΔR² halved), no L-5b metric improved. The rule they established: cross-archive coherence is necessary, not sufficient — a shipped cycle must be well-conditioned against the window and add independent variance | docs 102, 105, fit README |
| "The residual drift — superseded by the joint world" (doc 102) | The four pre-joint-world drift diagnostics (period scan, J2000 LOD anchor, secular-rate mismatch, polynomial + dual-harmonic split) | Archived; in the joint world the anchor drift read 6.7 μs/day and the rate-equivalent 0.010 ms/cy (doc 104 §8) | doc 104 |
| Tier A2 / A4 blocks (doc 92 §3) | The 405-kyr and 9-Myr pairs added on top of the comb baseline, joint OLS | 405 kyr: ΔR² +0.006 full LR04, +0.0035 CENOGRID δ¹⁸O, +0.0077 δ¹³C (ratio 2.2 — the carbon-amplification read); on the comb the line sat between members at 383 and 447 kyr. 9 Myr: +0.0147 full LR04 (condition number 9.3, trend absorption at 0.59 cycles), +0.0187 δ¹⁸O, +0.0780 δ¹³C (ratio 4.2); beyond the engine's L1 band, not deployed | doc 92 §3 |
| Tier A5 blocks (doc 92 §4) | The regime split on the comb, and the comb on CENOGRID with linear detrend | 25-line comb R² 0.7241 pre-MPT / 0.8652 post-MPT; 33-line 0.7359 / 0.8803 (0.9024 with the three L2 candidates, condition warnings at the short window); joint-OLS post-MPT 0.8975 against the comb-era sequential-ridge 0.868 — two questions (attribution vs deployable prediction), not one drift; CENOGRID with linear detrend only R² ≈ 0.001 on both proxies, the orbital lines invisible under the Cenozoic secular cooling | doc 92 §§4, 9 |
| The comb line list and the 32-line-stage split (doc 92 §9) | How the 33 comb members were chosen and which stage the L1/L2/L3 split was quoted at | 33 of 200 possible members: the canonical 25 (Berger eigenmode beats and the Mars/Jupiter direct cycles), six MTM-significant precession-band sidebands (Round 1 A1) and one Berger-quintet-completion sideband near 19 kyr (k + g₃; amp/median 2.03× in LR04, 3.60× in the Cheng monsoon record, closing Wigley 1976's combination tone). The per-regime L1/L2/L3 split was quoted at the 32-line stage; admitting the ~112-kyr line lifted the totals by ~+0.02 in pre-iNHG. The shipped split is the artifact's own (doc 92 §9.3) | doc 92 §9 |

## 23. The planet-channel and era-device retirements — the record (moved from CLAUDE.md at plan 13 B5)

**The integer-law retirement, COMPLETED (plan 07 R6).** The structural claims —
exact eccentricity balance, the Saturn e-prediction, Config #7 mirror
uniqueness, the node integers — were re-evaluated with the engine's own
dynamical inputs (this document is the evidence record) and retired; the nine
instruments that computed them are now DELETED with the ψ/K laws they read
(`verify-laws`, `balance-search`, `config1-proof`, `configuration-analysis`,
`dual-balance-optimizer`, `eccentricity-balance`, `epoch-independence`,
`inclination-verification`, `inclination-optimization`, plus
`tools/explore/balance-with-dynamical-nodes.mjs`). What survives as a
documented observation: under the retired
integer weights the 8-planet eccentricity balance holds to ~98 % with the
engine's long-term mean eccentricities (99.8636 % was the tuned-inputs figure
— and note that figure had quietly stopped reproducing: the live construction
read 99.8717 % at retirement, because upstream inputs moved after the last
search run and nothing re-recorded the preset, since no gate and no published
surface read it). `data/balance-presets.json` stays as the frozen search
record this section cites; it is no longer regenerable.

**Plan 07 R5/R9 (model v18.0, physics MAJOR 14): the ψ inclination law and the
geometric-elements device are DELETED** — the ψ/K law module,
`orientation.cjs`, `asc-node-integrator.cjs`, the browser's
`calculateDynamicAscendingNodeFromTilts` / `computePlanetInvPlaneInclinationDynamic`
/ `computeInclinationEarth`, the Node mirrors in `orbital-engine.js`, and
Earth's H/3 inclination cosine and −H/5 node in the package. A planet's
inclination and node of date are the chain's elements; Earth's are the
ONE-SOURCE engine normal against the banked invariable plane
(`model.earth.inclinationDeg/ascendingNodeDeg` ≡ the browser's
`inclInvPlaneModel`/`ascNodeInvPlaneModel`, pinned by the API gate; the
device read 1.24° vs 1.91° at −100 kyr). The integrator's seven browser
writes had been overwritten by the chain every frame since K5b — its
display reach was zero; its only gated reach was 28 golden probes. The
K device CONSTANTS (`earthtiltMean`, `earthInvPlaneInclinationAmplitude`,
`earthRAAngle`, the wheel periods and the wheels' J2000 phase
`kDeviceWheelPhaseAtJ2000Cycles`) were the scene's J2000 pose, not a law —
DELETED at plan 11 step 4 with the three precession wheels: the scene's world
frame is the J2000 ecliptic (`@essrt/physics` `computeSceneWorldFrameJ2000`,
world Y the J2000 ecliptic pole, the equinox along world +X at view azimuth
90° — the browser's own pose, measured 90.0066° with 0.026° of tilt on the
pre-plan-11 bundle, both dropped; step 4 first shipped 158.2265°, the NODE
twin's pose — 180° − the retired inclination anchor 21.7735° — and turned the
browser's world 68.2265° about the pole against its skydome texture while
every gate stayed green, because every gated quantity is frame-invariant;
corrected at physics 22.0.1, the gate now pins the convention against the
frame's columns), and every frame of date is
engine-placed through it; observables are R-invariant, only the view is R
(`earthInvPlaneInclinationMean`, the device's mean inclination, left at plan 11
step 2 — its one reach was the invariable-plane disc's init pose). The two
laws' recorded constants left the registry at plan 16 (it publishes live
quantities only); for the record they were ψ = 3.3070 × 10⁻³ (d_E × amp_E × √m_E
from Earth) and K = 3.4143 × 10⁻⁶ (e_amp_E × √m_E / (sin(tilt_E) × √d_E)).

**Plan 07 R10 (model v21.0, physics MAJOR 17, model-values MAJOR 16): the
combs' phase origin is J2000.** The fitted origin t₀
(`perihelionalignmentYear` − `temperatureGraphMostLikely` × H/16 = −302,635,
the "balanced year") was rotated out of every (sin, cos) pair EXACTLY — no
refit, `tools/fit/reorigin-combs-j2000.mjs` (deleted with the last comb at
plan 09 step 7a), c0 = (2000 − t₀)/H = 0.908498525276082 anchor units,
bit-identical on every package surface over ±300 kyr — and its two inputs
left the JSON (literals gate ratchet). The RA day offset's cosine literals
became the fitted family `RA_DAY_OFFSET_MS` (deleted at plan 09 step 5b: it
was the equation of time's window term of the Framework-Verification
instrument, not a motion). Trap measured on the way: the K-device wheels
were posed on t₀ too; moving them to J2000 tilted the whole scaffold 1.25°
(R left the identity) and the NASA-convention umbra diagnostic — which
rotates the aberration about WORLD Y as the ecliptic pole — moved 0.45″
while every observable stayed bit-close (the engine places the Earth frame,
the Sun and the Moon stack over the scaffold). The pose is a recorded
constant, so it stays as c0; the diagnostic now rotates the aberration about
the ecliptic pole OF DATE built in the rotation-axis frame (the NASA rows
moved ≤0.19″ at the ancient events — the ~47″/cy tilt of the ecliptic the
world-Y form ignored), and any new world-axis reader in `src/script.js`
must do the same. `cyclesBetweenYears(2000, Y, N)` was the integrated form
from J2000 (the R3 call-shape rule's `driftRefYear` the model start, not
2000); since plan 09 step 5c the K-device wheels no longer ride it (the
counter itself is deleted at step 7a) — they turn uniformly at their
recorded J2000 rates from the recorded J2000 phase (the engine frame is
placed over them, R4).

**Plan 07 R1/R8 (model v19.0, physics MAJOR 15, model-values MAJOR 14): the
retired laws' INPUTS left `model-parameters.json`** —
`perihelionEclipticFraction`, the per-planet divisor key,
`inclinationCycleAnchor`, `antiPhase` (planets and additional bodies); plan
09 step 6 added Earth's `earthInclinationCycleAnchor` (the H/3 eccentricity
law's 21.77°, astro-reference) — the scene pose it also set is the recorded
`kDeviceInclinationPhaseJ2000Deg`; the literals gate FAILS if any returns
(fail-proven via `ESSRT_LITERALS_PLANT=1`). `perihelionEclipticYears` is
the chain's inertial apsidal period 1,296,000/g in every runtime (Mercury
232,437 yr; the lattice read 243,867), with no deep-time H-scaling — g
scales with the solar mass only, and `recomputePlanetCyclesForEpoch` is a
no-op kept for call order. Saturn's anti-phase sign in the scene scaffolding
is the scene convention `key === 'saturn'`, not a JSON flag.

**Plan 07, the `windowAffine` bound (model v20.0, physics MAJOR 16): the
chain's era affine is BOUNDED at its fit window.** The K4.5 periodic layer's
`windowAffine` (off + slope·dt on λ̄/a/k/h/q/p, the k45e era solve over
±2,500 yr) was the chain's one unbounded term; the evaluator now holds the
slope's argument at ±`meta.periodicTermsSpanYr` (carried onto every chain by
`buildPlanetChainsFromArtifactData`; a span-less affine is refused).
Bit-identical inside the window; beyond it the multi-mode skeleton carries
the chain alone. Measured: unclamped, the slope alone moved Saturn's λ̄ 430°
and Neptune's a 1,342 ppm by ±100 kyr; the series handover boundaries read
Jupiter 1344/854, Saturn 442/604, Neptune 432/432 kyr (were 138/86, 222/88,
134/358 — the affine's extrapolation, not the skeleton's). The series
verdict now hashes the evaluator and the chain artifact its handover rows
run on; 21 registry keys (the planets' `InclMean`/`InclAmp`/`InclMin`/`InclMax`
over ±10 Myr, the Uranus/Neptune fluctuation rows) moved with it — Saturn's
half-range 0.274 → 0.126° was the affine's drift.

**The planet chains moved to engine-D elements (the P5 flip, 9aa91a6), and
the legacy geometric planet path was EXCISED (K5, c0399f6): the chain is the
ONLY planet path** — the simulator renders the seven planets, their orbit
rings, traces, perihelion markers, panels and the invariable-plane machinery
(heights, mass gauge, Sun-SSB) from the model's own N-body chain
(`@essrt/physics/planets/keplerian-chain` + the governed artifact). The
fitted correction stack (parallax / gravitation / elongation — keys,
evaluators, fitters ex-Steps 2/5a-5b) is deleted; git history carries its
record. The Law-4/Law-5 constants (`K = 3.4143e-6`; base eccentricities from
the balance construction) survive only in the legacy scene scaffolding
(the no-chain bodies Pluto/Halley/Eros, which are not rendered). Earth, the Moon and the Sun stay on the engine-K hierarchy —
the two-engine interface; the historical gate suite is calibrated on it.

The former Config-#7 falsification criterion (checks 46–50 of the deleted
`verify-laws`, the mirror-unique configuration in `data/balance-presets.json`)
is retired with this record; the three live legs are doc 111 §3.

### 23.1 The obliquity comb and the scene's tilt geometry — the record (moved from doc 110 §4.1–4.2 at plan 16)

The 16-harmonic solstice-obliquity comb on divisors of H (ε̄ +
Σₖ [s_k·sin φ_k + c_k·cos φ_k]; `SOLSTICE_OBLIQUITY_MEAN_FITTED` /
`SOLSTICE_OBLIQUITY_HARMONICS`, Ledger 3) was the frozen era device's
obliquity — a comb fitted to the scene's own solstice Sun declination,
RMSE 0.005″ to the wheel geometry and 1.27° off La2004 at −20 kyr.
Plan 09 routed every reader to the hybrid and deleted the record: the
browser's `computeObliquityEarth` and `OBLIQUITY_MEAN`, the Node engine's
`computeObliquityEarth`, the package's `obliquityCombDeg` and the eclipse
tier's `obliquityDegAt` (the besselian read the comb), the Python mirror's
`calc_obliquity`, and the two JSON keys. The stellar day's RA projection
now takes the IAU J2000 obliquity input (the comb's fitted mean sat 0.014°
lower — 2e-11 of the day). Git history carries the comb.

The scene's J2000 pose composed two wheels: `earthObliquityPrecession`, a
retrograde wheel at the recorded period P₈ = 41,914.625 yr tilted by **A** =
`earthInvPlaneInclinationAmplitude`, and `earthPerihelionPrecession1`, tilted
by **−earthRAAngle** = −(2A − A²/ε̄), with the periods the recorded pose block
`earth.kDeviceWheelPeriodYears` and the phase `kDeviceWheelPhaseAtJ2000Cycles`.
Plan 11 step 4 deleted the wheels, the tilts and the block. The Sun's
declination at the June solstice is the scene's ε; the deleted comb
reproduced that declination to 0.005″, which is why its 8 and 16 lines were
the wheels' own fundamentals and the other fourteen the wheel composition's
overtones. The in-browser "Verify Earth Parameters" test
(`verifyEarthParameters`, deleted at plan 11 step 2 with the scene constants
it tuned) searched the A that best matches the IAU tropical-year references —
a calibration of this geometry against IAU, performed once, not a runtime
loop. H-role: formerly **L** — the 8 and 16 wheels were the structural claim
in its purest form, "obliquity cycle = H/8"; they are a recorded pose.

### 23.2 The frozen era clock's counter — the record (moved from doc 110 §5.1 at plan 16)

The frozen era clock's counter was deleted with the last comb that read it
(the cardinal record, 23.3). What it was:

| item | definition | H-role | code (last revision, git history) |
|---|---|---|---|
| the ∫dt/H_era table | cumulative ∫1/H_era over 10-kyr cells, TRAPEZOID rule, LINEAR interpolation, ±500 Myr, H_era = H₀·LOD/LOD₀ under the constant-moment-of-inertia α (the climate-modulated α integrates into a linear phase drift — measured ~18 s of cardinal JD); table zero at the cell nearest `startmodelYear` 2000.5; drift reference `startModelYearWithCorrection` = 2000.5 + correctionDays/mSY = 2000.4977 (two constants half a day apart). The grid survives as the deep calendar's and the pos table's (`phase/deep-calendar.cjs`). | **P** (H_era stands for ω(t)) + **U** | `phase/index.cjs` `createPhaseMachinery` |
| cyclesBetween(A, B, N) | N × (∫_A^B dt/H_era − j2000Drift), j2000Drift = ∫_A^{ref} dt/H_era − (ref − A)/H_J2000; the anchor identified by CALL SHAPE (R3): (anchor, movingYear, N) or (J2000, anchor, N) — the correction depends on the FIXED endpoint only, so the integrated count equalled the snapshot count at J2000 and kept its shape at depth | **U** (the count) | `phase/index.cjs`; the engines' `cyclesBetweenYears`, `model.js` `epoch.cyclesBetween` |
| the out-of-domain fallback | N·(B − A)/H_J2000 (the snapshot count) when the table was undefined (past the tidal-lock asymptote) | **U** | `model.js` |
| **the balanced year** | `perihelionalignmentYear` 1246.03125 − `temperatureGraphMostLikely` 14.5 × H/16 = **−302,635** — the phase origin of EVERY comb until plan 07 R10: the obliquity 16 lines, the year-length 26, the cardinal 92 sinusoids + 8 equation-of-centre orders + 26 joint sidebands, the RA-day-offset 2, the inclination line, the H/3 eccentricity line | **L** (an origin expressed as 14.5 perihelion-of-date cycles before the 1246 alignment — half-integer, so the θ₁₆ phase at 1246 is π) | `script.js` `BALANCED_YEAR_J2000_FIXED` |

Plan 07 R10 had moved the phase origin to J2000: the former origin (the
"balanced year", −302,635) was part of the matched pair — every fitted
coefficient was produced against it — and it was moved by rotating every
(sin, cos) pair exactly (`tools/fit/reorigin-combs-j2000.mjs`, measured
bit-identical on every surface over ±300 kyr, deleted at step 7a with the
last comb), not by refitting. Plan 09 then deleted the combs family by
family (steps 2–6) and the counter itself at step 7a: `createPhaseMachinery`,
the engines' `cyclesBetweenYears` / `integralInverseHFromYears` /
`phaseAdvanceSnapshot`, `epoch.cyclesBetween`, the era clock's
`eraClockHAtAge` and its year twins, and the exporter's `Cycle` column. The
movement counts nothing in anchor units: the wheels turn uniformly at
recorded J2000 rates (step 5c), the Moon rides its chain, the calendar
integrates the tropical year of date (step 5d).

### 23.3 The frozen era clock — the §10 derived form (RETIRED from the runtime at plan 06 R1, DELETED with its coefficients at plan 09 step 7a; moved from doc 110 §5.2 at plan 16; code columns name the last revision, git history)

    JD_X(Y)  = anchor_X + ΣT_trop(Y) + δ_X(Y) − δ_X(2000)
    ΣT_trop  = lincoef·(Y − 2000) + drift(Y) + Ih(Y)
    drift(Y) = ∫₂₀₀₀^Y [a(t) − mSY] dt,  a(t) = T_sid,tidal(t)/86400 · (1 − 13/H(t))
    Ih(Y)    = ∫₂₀₀₀^Y (tropical comb) dt in closed form, H(c) = h0 + h1·c INSIDE the integral
    δ_X(Y)   = Σ [s, c]·[sin, cos](2π·div·c)                      23 sinusoids per point
             + Σₙ e(t)ⁿ·[s, c]·[sin, cos](n·2π·16·c)              n = 1, 2 — the braid
             + Σ [s, c]·[sin, cos](order·λ_X − 2π·div·c)          26 joint sidebands, shared
    T_X(Y)   = the exact term-by-term derivative of JD_X (drift part in the real-LOD convention)

| step | what | inputs | H-role | code |
|---|---|---|---|---|
| anchor_X | the shipped J2000 event JD — "adjusted" = data-anchored at the K scene's measured 2000 event nearest the IAU instant (commit 6eb144df); matches USNO to the minute | `CARDINAL_POINT_ANCHORS_ADJUSTED` | — | `cardinal/index.cjs` 198–203 |
| drift | composite Simpson on 2000-yr NODE SPACING (≥ 64 nodes) + the Euler–Maclaurin endpoint term; a(t) is the tidal-tier sidereal year with the kinematic 13/H(t) precession factor | `deep-time.cjs` T_sid(t), H(t) | **P** (H(t)) + **U/L** (the 13) | 108–127; `model.js` 459–464 |
| Ih | the tropical comb integrated with the fit's own linear H(c) = h0 + h1·c; minus the Euler–Maclaurin half-sample | `TROPICAL_YEAR_HARMONICS` (deleted at plan 09 — the record render passed an empty comb, Ih ≡ 0), h0, h1 | **C + P** | 129–161 |
| sinusoids | δ_X on 2π·div·c, c = cycles since the balanced year (integrated) | `CARDINAL_POINT_HARMONICS` | **C** | 205–208 |
| equation-of-centre orders | e(t)ⁿ·[sin, cos](n·θ₁₆), e(t) the published series in the record's render (the fit rode the H/3 line, deleted at plan 09 step 6), θ₁₆ = 2π·16·c — the perihelion-OF-DATE phase the equation of centre is seen through; {order, sin, cos}, NOT sinusoids (read as H/16 + H/32 harmonics they are wrong by the whole ~1.78 d braid) | `CARDINAL_POINT_ECC_TERMS`, e(t) | **L** (the H/16 count for T_peri(t), which wanders) | 209–217 |
| joint sidebands | phase order·λ_X − 2π·div·c, λ_X = 0/90/180/270° for SS/AE/WS/VE; COUNTER-rotating — the load-bearing minus sign (the co-rotating sense captures nothing, measured) | `CARDINAL_POINT_JOINT_TERMS` | **C** | 218–227 |
| self-correction | δ_X(2000) subtracted so JD_X(2000) ≡ anchor_X exactly | — | — | 173–196, 228 |
| T_X(Y) | the derivative: lincoef + [mSY_realLOD(t) − mSY] + comb − ½ comb′ + Σ k·(dc/dY)·[…] with dc/dY = 1/H(t); the equation-of-centre derivative rides de/dt of the one law | `meanHAtAgeMa`, `meanYearRealLodDays`, `eccentricityRateAt` | **P** | 238–298 |
| tropical year | mean of the four T_X (Σδ_X ≡ 0 cancels the braid) | — | — | 314–321 |
| RA of the point | base − earthRAAngle/sin ε̄ + (A/sin ε̄)·(−sin 2π·3·c + sin 2π·8·c) — zero fitted constants; describes where the SCENE puts the point | A, ε̄ | **L** (the 3 and 8 wheels) | 300–312 |

What the coefficients were fitted to: the K scene's own measured events
(Step 6a export — 335,318 events per type over the full H window, the
scene's Sun-declination extremum/zero-crossing instrument `solsticeForYear`),
interior RMSE 0.23–0.37 min after the 8 %/side edge trim, tropical-year class
0.002 s. A refit against the one-source movement was MEASURED as a
cross-family fit (interior RMS 8.8–16 min, equinox anchors ±2 h off IAU) and
rejected. FROZEN-CLOCK COUPLING: the coefficients were a certified artifact of
the parameter set they shipped with.

### 23.4 The eclipse Sun's osculating-mean offset — the record (RETIRED at plan 21)

From plan 06 layer B to plan 21 the eclipse Sun's elements were the one-source
series plus a measured constant pair, `EARTH_OSCULATING_MEAN_OFFSET`
(Δϖ +70.076″, Δe +5.81e-6: the 1890–2110 mean of osculating − chain for the
EMB on a nine-body Newtonian RK4 run from the Horizons seed, written by
`tools/verify/earth-osculating-offset.js` to `data/earth-osculating-mean-offset.json`,
validated on the JPL Sun sample as all-phase sd 3.23″ → 1.59″). The published
Earth surface served the bare series, 0.0195° below the eclipse Sun — "two
readings of one series". Measured at plan 21, the constant was two things the
series carried wrongly, neither a planetary movement: (1) the series' J2000
JOIN rotated the whole 1-kyr-boxcar history onto the dump's t = 0 OSCULATING
sample (the chain's Earth anchor), a point inside the 263″ 11.9-yr Jupiter
term of ϖ; (2) the Cartesian boxcar of a vector rotating at 1161 ″/cy while
shrinking at ė = −4.2e-5/cy is biased at every node — |z| low by e·(ϖ̇W)²/24
(2.2e-6) and by ë·W²/24 (1.1e-6), the direction by ė·ϖ̇·W²/(12e) (−24″) — so
the shipped series was Simon 1994's mean element in rate, curvature and ė and
not in its constant term. The in-between band of the e-vector (12 yr … 2 kyr,
2.1e-6 rms after a linear detrend over ±3 kyr) sits on no named carrier — the
great inequality 2λ_J − 5λ_S carries 0.37e-6, the Earth–Mars–Jupiter and
Venus–Earth inequalities 0.10e-6 and 0.21e-6, together 1 % of its power and
each ≤ 0.1″ on the Sun's longitude (plan 22) — recorded, not modelled. The new
series matches the osculating window mean to 0.9″ / 1.4e-7; the Sun's elements
moved by Δϖ −1.8″ and Δe +1.1e-7 in 1970–2049, 0.04″ of longitude, and that
small shift, correlated with the existing residual, is the modern window's
sd change against Horizons (0.777 → 0.794″ — plan 21 had read it as the band's
J2000 value, wrong in magnitude) while the ±3-kyr all-phase sd and the
cardinal instants improve (2.2575 → 2.2554″, 1.0076 → 1.0057 min). Since
plan 21 the series' z filter is the centre value of a local
quadratic fitted in the window's co-rotating frame, the anchor is the series'
own J2000 node (`bodies.earth.zAnchorJ2000`, carried by the deep-modes embed),
and the published Earth ϖ and e, the eclipse Sun, the cardinal braid and the
lunar arguments' Sun perigee are one function (`model/earth-scalars.js`). The
generator, its artifact, the constant, its type and the registry keys
`sunMeanOffsetPomArcsec` / `sunMeanOffsetE` are deleted. The ζ series keeps the
Cartesian boxcar and its J2000 offset onto the chain's inclination/node (it
passes through zero near J2000, the regime where the Cartesian mean is right;
the deep rotation bias is 0.0005° of inclination, below the hybrid's gates) — a
measured follow-up, not this record.

### 23.5 The lunar arguments' frame term — one equinox for L′, ϖ and Ω (plan 23)

Until plan 23 the perigee and node of date carried the equinox's acceleration
frozen inside the Meeus-effective channel exponents (s_ϖ 2.407 / s_Ω 1.018:
the values that reproduce Meeus's of-date T² exactly, each T² embedding the
general precession's 1.111″/cy² Lieske term), while the mean longitude carried
the model's own precession of date (`pFix`) with the obliquity carrier
normalized to Lieske's total — the "ϖ/Ω deliberately do NOT carry pFix" rule
and its corollary "M′/F inherit L′'s pFix oscillation uncancelled at deep
time (display-class)". Measured 2026-10-27: that inheritance is 2.47° at
10 kyr, 4.6–5.0° at ±20 kyr, 38.8° at −1 Myr (0.22° of lunar latitude at
10 kyr), and ϖ/Ω carried a 3 % share of the eccentricity channel's own
excursion as a spurious frame wobble (tens of degrees at 25 kyr); doc 66's
"pFix T² 0.658″/cy², 60 % of Lieske" was stale against the code (1.069,
96 %). Since plan 23 the channel runs the PHYSICAL pair (2.4798 / 0.8660,
derived in `moon/ecc-sensitivities.cjs` from the effective pair by the T²
identity; the three-body laboratory's pure-gravity values 2.486 / 0.880 —
doc 66 §1), the month chain and the arguments read it from the chain, and
ONE frame term rides L′, ϖ and Ω alike: pFix plus the Lieske-minus-pFix
remainder on the obliquity carrier (`frameRemainder`), so every argument's
T² stays Meeus-exact and M′ and F are frame-free at every epoch (the
`create-model-parity` counterfactual gates it). The snapshot branch carries
the Meeus polynomial's frame p₀T + T2_frame·T² for ϖ and Ω. The window
moved by M′ −6″ / F −9″ around 0 AD and +76″ / +57″ at −3000 (8″ of lunar
longitude, 16 s of eclipse time), nothing on L′, D or M; the three
refuse-on-divergence generators re-baselined with these deltas; the goldens
re-recorded. Model v27.1 (MINOR: the published lunar arguments beyond the
window move by degrees; no J2000 value moves). The literal twin of the pair
in `moon/arguments.cjs` (a CJS module beside the ESM home) left with the
one-home module; `MOON_ECC_SENSITIVITY_PERIGEE/NODE` are exported from it.

Follow-up in the same version, from the owner's reading of the Node Regression
panel (notches at every multiple of 2,000 years from J2000): the arguments'
three bounded carriers — the planetary e² channel, the obliquity carrier and
the secular-ë completion — were, inside ±250 kyr, ONE Simpson sum from J2000
to T whose node count stepped with the span (every 2 kyr for the obliquity and
the completion, every 8 kyr for the planetary carrier), so the accumulated
discretisation error jumped at those spans: measured 0.3–6″ on the obliquity
carrier (6.4″ at −200 kyr), 10–15″ on the planetary carrier (11″ at −6000, 15″
at −22,000). On L′'s rate (17 million ″/yr) that was invisible; once the frame
remainder rode Ω and ϖ, whose rates are 250 times smaller, each jump was a
0.5-d notch on the node and perigee periods (the panel differences the
argument over one year). All three carriers now ride one cumulative table per
direction — 100-yr cells to ±250 kyr grown in 10-kyr chunks, the former 1-kyr
tier beyond — continuous in value and in rate; the 378 notches of the
−250 kyr … +100 kyr span became none; the six that remained at the chart's
left edge were the chain-cycle counts' own 1-kyr tier beyond ±250 kyr (a
±0.3-d sawtooth per cell from its linear read, landing on the small
difference of two large counts that the of-date node is), whose read is now
a 3-point Simpson over the partial cell as well (`chain-cycles/index.cjs`;
the dense 10-yr grid's byte-identical linear read stays). L′, and
with it D, M′ and F alike, moved ≤ 1.2″ inside ±3 kyr, 6″ at −5000, 12″ at
−25 kyr and −100 kyr, 42″ at −1 Myr — the removed kinks; ϖ and Ω by the same
through the remainder. The lunar records re-baselined on the tiny window
deltas; doc 66's "the certified numbers" for the in-era Simpson is gone with it.

### 23.6 Retirements recorded from §17, §18, §19a and §21

**The lunar chain's e (§17).** After the T5d-(d) gate the owner adopted
decision (ii): the entire lunar chain rode the deep table's e while the
Sun/clock machinery (the eclipse Sun's equation of centre, the besselian Sun
distance, the cardinal braid) stayed on the H/3 line — a certification split,
not a physics one (the two agreed within 4.2e-5 across the historical era);
plan 09 closed the split by deleting the H/3 law. The 13:3-permanence
question had closed on the rate's own statistics (E26,
`tools/explore/pomega-rate-distribution.mjs`): on the model's ±500-kyr
Wisdom–Holman run the inertial perihelion rate's mode is ≈ 8 ″/yr with H/3 at
the 75th percentile, and the time spent within ±5 % of H/3 is 5.7 % against a
4.7 % uniform null — not the mode, barely above chance, every doorway tried.
Acceptance, measured and
rebaselined: all 45 paleo anchors in bands; the ancient-eclipse dense-target
χ² improved (full stack 44.7 → 32.9, Phase-C 5.4 → 4.7, ablation ordering
preserved) — explained, not tuned: the series' e is La2004-corroborated
in-era, 3× closer than the H/3 line; audit-26 3/12/5/0/6 (the one mover −430
Athens/Thucydides crossing the geographic boundary at 1043 km); Babylon −135
inside its 16-min UT window (12 min); the ΔT-band comparison bit-identical;
cross-engine 157/157 bit-exact.

**The spin-only deep-time clock and the obliquity keys (§18).** The model's
earlier deep-time reading, the spin-only clock 13·1,296,000/(H₀·LOD/LOD₀) —
the frozen era clock's phase convention until that clock was deleted at
plan 09 step 7a — failed both Precambrian precession rows (24 % and 35 %
low); its degeneracy with the beat at J2000 (ψ̇ ≫ s₃) is why the device's
eighth-of-unit label always fit. The keys `obliqPrecScaled*Kyr` were named
`obliqH8Scaled*Kyr` until plan 16, and plan 06 S5 retired their former
T_p·13/8 form. When the hybrid was first banked its anchor p₀ was the
retired unit's thirteenth (the IAU 2006 p_A since plan 09); the fitted ε law
and the scene's amplitude-solve left with it, and the comb-era 16-harmonic
fitted obliquity law the era ζ-slice first beat by an order of magnitude was
deleted at plan 09 (§23.1).

**The fixed spin-walk step (§18, plan 24).** The walk's RK4 step was a fixed
250 yr from the hybrid's first banking — converged inside the ±1-Myr window
the verdict scores, never measured beyond it. Against a 50-yr walk of the
same law the obliquity parted by 0.8″ at 5 Ma, 6″ at 25 Ma, 318″ at 100 Ma,
0.12° at 500 Ma, 2° at 2.46 Ga, and at 4 Ga the axis had collapsed onto the
orbit normal (ε 0.07°); the equinox phase by 1° at 25 Ma and 9° at 100 Ma —
the step, not the physics (the 50-yr walk converged to 0.10″ in ε and 10″ in
phase at 100 Ma against a 10-yr walk; the step-halving ratios read
3,000–30,000, far above the fourth order's 16, because the dominant error
was the collapse). Before the bank an age beyond the cited history's last
sample was refused per frame and left the scene at whichever epoch it had
last reached. Doc 111 §1.29 carries the measurement.

**The GIA channel on one fitted line set (§18, plan 26).** The channel read
ONE fitted L1 line set, the post-MPT regime's (0–1,000 kyr of LR04),
extrapolated to every epoch; measured (plan 26 §2M.1), outside its window
that set was a degenerate solution — the closely spaced lines
(29.0/29.6/29.8 kyr; 94.9–105 kyr) fit the window by cancellation and
de-phased beyond it (R² −26 on the older LR04 windows, amplitude 3× the
record), so the channel oscillated at ±7·10⁻⁴ at random phase for the whole
deep past (the doc's "bounded ±5·10⁻⁴" was the in-window figure) and a
Quaternary ice fit decided the Precambrian pole. The windowed form's first
draft referenced the Quaternary window mean and read the Antarctic-only era
as more ice than today; the ice-volume form moved the historical era by
3·10⁻⁹ of the factor (the 405-kyr line) and the Quaternary by ≤ 1.7·10⁻⁶.

**The planets' device rows (§19a).** The rows `axialPrecessionFraction` and
`obliquityCycleFraction` (integer fractions of the retired unit), the
two-component device obliquity law, the `*ObliquityCycle` aliases, the
wobble-beat of the fractions, the snapshot "mean obliquity" and the registry
keys `<planet>ObliqCycle` were retired with the spin channel's second commit
(plan 06 Phase 7); the meshes had stood at the static J2000 tilt before it.

**The H·mSY scaling (§21).** The retired device scaled the planets' mean
motions by H·mSY, mixing the recession driver (an Earth-spin quantity) into
an orbital one; the driver-separation rule replaced it.

### 23.3 The lagged-proxy GIA channel — the record (plan 69)

The GIA channel ran, from plan 06 D7 to plan 69, on the climate formula's fitted L1 line sets as its ice proxy: α(t) = α₀ − k·[V_τ(t) − V_τ(2000)] with V_τ the three LR04 regimes' line sums lagged by a relaxation time τ (each line Ĉ′ = Ĉ·iωτ/(1 + iωτ)), the gain k derived at construction so that dα/dt at J2000 equalled the observed satellite J̇₂ (Cox & Chao 2002, −2.7 × 10⁻¹¹ /yr) divided by an effective J₂→α factor 2.0 (Peltier's ICE-6G coupling), τ = 6 kyr measured once against the historical ΔT record through the joint fitter and banked in `data/deep-time-fitted.json`; the J₂ of date scaled the same proxy on the observed rate directly. Four defects, each measured (plan 69 §0; doc 111 §1.59): the gain device fixed a slope at one instant, not a cycle's amplitude (49 ms of day against the referees' ~300); the anchor conflated the glacial-isostatic rate with the modern melt; the factor 2.0 stood in for the solar tide the budget lacked, the shares compensating (tidal +2.12 and GIA −0.35 summing to the observed +1.77 where the literature reads +2.40 and −0.70 … −0.80); and the proxy's slope at J2000 was ill-defined on any driver but the line sets. The channel is the solid Earth's two-mode response to the ice load since plan 69 (`climate/gia-channel.cjs`): the Cox & Chao rate is a registry citation (`coxChaoDJ2Dt`), the factor and the fitted τ are gone with the file, and the T7 instruments that measured α on the retired construction (`tools/explore/t7-alpha-proxy-tables.py`, `tools/explore/t7-alpha-proxy-dt-fit.cjs`, the `alpha_consequence` block of `scripts/t7_fixed_phase_l1.py`) left with it.

## Related documents

- [13-perihelion-precession.md](13-perihelion-precession.md) — §1.8: the projection identity, the transit test, the candidate slot
- Doc 108 — the first-order Laplace–Lagrange derivation this doc supersedes with the model's own engine (archived)
- the 8H/N period table the restatement applies to is archived
- [99-expanding-solar-system-resonance-theory.md](99-expanding-solar-system-resonance-theory.md) — ESSRT
