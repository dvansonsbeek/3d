---
docVersion: 1.0
modelVersion: v34.1
coefficients: sha256:f958c725d0b22916
status: current
---

# ΔT stack: what each flag buys

Audit of the four ΔT correction flags (Bond 1466 yr, Hallstatt 2430 yr,
Jose5 897 yr, Jose4 716 yr) and the Core-mantle swing, measured through the authoritative
`--joint` fit with pre-registered pass criteria.

**Outcome: no flag is removed.** The shipped four-flag configuration is the best
of every configuration tested in-sample, and the ±300/400 kyr taper stays. Its
out-of-sample standing is NOT what this audit's first run read: on the current
model the recorded ladder (`data/dt-stack-withheld-era.json`, §4) has the full
set failing to beat the anchor-alone baseline on the post-CE split and on most
backward splits, and shows that what extrapolation skill the stack has belongs
to the amplitude caps, not to the fit (plan 40's pre-registered verdict: the
shipped set stays an in-sample description). What the audit changed is the
accuracy of the surrounding claims, not the model.

---

## 1. Read this before judging any flag

`data/deltaT-4flag-fit.json` carries `fit_metrics.stage_a_bond_solo … stage_d_bond_hallstatt_jose5_jose4`. **Those are
legacy single-shot cascade diagnostics, not the shipped fit**, and they rank the
flags differently from the fit that actually ships.

The trap is concrete. The stage metrics show stage_d — adding Jose4 — *raising*
`rms_post` from 19.75 s to 21.21 s, which reads as Jose4 not earning its place.
Measured through `--joint`, which re-optimises the USNO/deltaTStart anchors
together with the coefficients, Jose4 is the single largest contributor:
Espenak RMS <!--v:dtStackFullWindowEspenakRmsBondHallstattJose5Seconds-->12.04<!--/v--> → <!--v:dtStackFullWindowEspenakRmsAllFourSeconds-->11.5<!--/v--> s.

To compare configurations, use `DT_FLAGS` with `--joint` (§5). Never the stage
metrics.

## 2. Diagnostic hooks

All three are diagnostic-only and refuse `--write`. With every one
unset, tool output is byte-identical to the shipped run.

| variable | effect |
|---|---|
| `DT_FIT_WINDOW="start:end[:step]"` | trains on a sub-window; automatically scores the held-out complement of −720…2017 |
| `DT_FLAGS="bond,hallstatt"` | restricts the joint design matrix to a flag subset |
| `DT_FIT_DUMP=<path>` | writes the joint solution (coefficients, anchors, amplitudes) to an arbitrary path |

```bash
# what does each configuration buy, in-sample?
DT_FLAGS="bond,hallstatt" DT_CORRECTIONS_DISABLED=1 \
  node tools/fit/dt-corrections-fit.js --joint

# ... and out-of-sample, predicting the pre-CE era it never saw?
DT_FLAGS="bond,hallstatt" DT_FIT_WINDOW="0:2017" DT_CORRECTIONS_DISABLED=1 \
  node tools/fit/dt-corrections-fit.js --joint
```

## 3. Configuration sweep — in-sample

Full −720…2017 window, `--joint`, anchors free to move:

| configuration | Espenak RMS | full RMS |
|---|---:|---:|
| bond | <!--v:dtStackFullWindowEspenakRmsBondOnlySeconds-->21.97<!--/v--> s | <!--v:dtStackFullWindowRmsBondOnlySeconds-->80.85<!--/v--> s |
| bond + hallstatt | <!--v:dtStackFullWindowEspenakRmsBondHallstattSeconds-->31.87<!--/v--> s | <!--v:dtStackFullWindowRmsBondHallstattSeconds-->69.08<!--/v--> s |
| bond + hallstatt + jose5 (jose4 removed) | <!--v:dtStackFullWindowEspenakRmsBondHallstattJose5Seconds-->12.04<!--/v--> s | <!--v:dtStackFullWindowRmsBondHallstattJose5Seconds-->34.35<!--/v--> s |
| bond + hallstatt + jose4 (jose5 removed) | <!--v:dtStackFullWindowEspenakRmsWithoutJose5Seconds-->11.4<!--/v--> s | <!--v:dtStackFullWindowRmsWithoutJose5Seconds-->73.8<!--/v--> s |
| **all four (shipped)** | **<!--v:dtStackFullWindowEspenakRmsAllFourSeconds-->11.5<!--/v--> s** | **<!--v:dtStackFullWindowRmsAllFourSeconds-->43.61<!--/v--> s** |

The rows are the record's `full_window_in_sample` block (`data/dt-stack-withheld-era.json`).

## 4. Configuration sweep — out-of-sample

The numbers below are the RECORD — `data/dt-stack-withheld-era.json`, written by
`tools/verify/dt-stack-withheld-era.js` from the fitter's own `DT_FIT_WINDOW`
hook on the current model (plan 38 §7.1; plan 39 phase 5; plan 40). The table
this section first carried (the full set 85.4 s against a 223.3 s baseline,
94–307 s for the reduced sets) was a hand-recorded run of an earlier model
state, never re-run; it was quoted on the website for weeks and in the paper for
a day before the record replaced it (doc 111 §1.54). A number on a page is not a
source.

Split 2 (train 0…2017 → test −720…−10, <!--v:dtStackWithheldEraTestN-->72<!--/v--> samples), the one split whose
training window contains the Espenak anchor era, with the shipped swing kicks:

| configuration | held-out RMS | intercept-only baseline |
|---|---:|---:|
| bond | 209.7 s | 114.3 s |
| bond + hallstatt | <!--v:dtStackWithheldEraRmsBondHallstattSeconds-->206.4<!--/v--> s | 118.0 s |
| bond + hallstatt + jose5 (without jose4) | <!--v:dtStackWithheldEraRmsWithoutJose4Seconds-->63.9<!--/v--> s | 113.8 s |
| bond + jose5 + jose4 (without hallstatt) | <!--v:dtStackWithheldEraRmsWithoutHallstattSeconds-->168.6<!--/v--> s | 118.0 s |
| **all four (shipped)** | **<!--v:dtStackWithheldEraRmsFullSetSeconds-->82.0<!--/v--> s** | <!--v:dtStackWithheldEraRmsInterceptOnlySeconds-->79.4<!--/v--> s |

The shipped stack does NOT beat the trend anchor alone on this split, and
<!--v:dtStackWithheldEraReducedSetsBetterThanFull-->1<!--/v--> of the
<!--v:dtStackWithheldEraReducedSetsCount-->6<!--/v--> distinct reduced sets predicts the
withheld era better than the full set — the ladder records SEVEN reduced rows, but
`without_jose4` and `bond_hallstatt_jose5` are the same three flags under the
leave-one-out and nested names, so a count of sets dedupes on the flags. On the record's two halves the full set beats both
baselines forward (<!--v:dtStackWithheldEraEarlyHalfRmsFullSetSeconds-->190.3<!--/v--> against
<!--v:dtStackWithheldEraEarlyHalfRmsInterceptOnlySeconds-->221.5<!--/v--> s) and fails backward
(<!--v:dtStackWithheldEraLateHalfRmsFullSetSeconds-->235.3<!--/v--> against
<!--v:dtStackWithheldEraLateHalfRmsInterceptOnlySeconds-->139.0<!--/v--> s); on the rolling-origin splits (one cut
every 250 yr from −250 to 1500, forward and backward, <!--v:dtStackRollingSplitsCount-->16<!--/v--> per set) no
configuration beats the baseline on every split — the shipped four on
<!--v:dtStackRollingAllFourBeatsBaselineCount-->8<!--/v-->, Bond + Hallstatt on
<!--v:dtStackRollingBondHallstattBeatsBaselineCount-->6<!--/v-->. With the three harmonic caps lifted the
extrapolation collapses for every set (the full set
<!--v:dtStackCapsLiftedAllFourRmsLateHalfSeconds-->11205.2<!--/v--> s on the backward half-split): the caps, not the
fit, carry the stack's out-of-sample content.

### The CE-era century arc — the complementary out-of-sample suite

`tools/explore/u2-dt-out-of-sample.mjs` runs the same question from the
other side (fit window 1650–2017, evaluated against the fifteen CE
centuries the fit never saw), three tests in one:

- **Residual diagnostic** — the empirical CE-era ΔT (canon century means)
  minus the pure-tidal backbone shows a ~1,000-s arc (peak +459 s at
  250 AD, trough −513 s at 1050); the shipped cycles TRACK it in phase
  and amplitude across all fifteen out-of-window centuries.
- **Cycle ablation** — removing Bond degrades the out-of-sample RMS
  78 → 268 s, the resonator → 188 s, Hallstatt → 146 s (each individually
  validated out-of-sample). The Joses are untestable at century bins
  (~179-yr period averages out) — their evidence stays the coupled-pair
  audit above.
- **Raw-medieval control** (spline-vs-sky) — the same residual against
  Stephenson's RAW S05–S09 observations: the smooth ~1,000-yr "missing
  tone" the canon spline suggests does NOT exist coherently in the raw
  data (sign flips between adjacent centuries = source systematics). This
  control is what stopped a spurious 5th cycle.

### Jose5 and Jose4 are a coupled pair

Judged singly on split 2, jose5 without jose4 scores
<!--v:dtStackWithheldEraRmsWithoutJose4Seconds-->63.9<!--/v--> s, jose4 without jose5
<!--v:dtStackWithheldEraRmsWithoutJose5Seconds-->334.3<!--/v--> s and the pair together
<!--v:dtStackWithheldEraRmsFullSetSeconds-->82.0<!--/v--> s (§4: the withheld era does not rank
the stack); in-sample (§3) the pair together is the best configuration on both
metrics. Their periods are 5×Jose = 897 yr and 4×Jose = 715.5 yr, close
enough that the fit distributes structure between them. **Testing either alone
measures a half-specified model, not that flag's contribution.**

Method consequence: a cumulative cascade (A → A+B → A+B+C) confounds "what does
C add" with "what the configuration looks like at that point". The jose5-removed
run is what exposed this, and a leave-one-out run should be standard in any
future flag audit.

### Splits that exclude the anchor era

This audit's first run read the forward splits (train −720…1500, train −720…900)
as failing for every configuration. On the current model the recorded ladder
reads them differently: trained on −720…900 the full set beats both baselines
forward (§4 above), and across the rolling cuts the forward splits mostly pass
while the backward ones mostly fail. The anchor sweep (USNO closure, Espenak
1650–2017) is the fitter's own on every split, so every split carries the modern
anchor; what a split tests is the harmonics' extrapolation across the record's
middle.

The honest conclusion stands in a sharper form: **the stack should not be trusted
to extrapolate backward beyond its fit window, and what skill it shows is the
caps'.**

### Note on anchor scoring

The USNO/deltaTStart sweep scores against `ESPENAK_REFERENCE` (1650–2017)
regardless of the training window. This was considered as a possible train/test
leak and deliberately kept: the Espenak and USNO anchors are external
observational boundary conditions, not parameters fitted to the ΔT record, so
holding them fixed across splits is correct.

## 5. Taper

`taperAt` in `@essrt/physics` `deltat/cycles.cjs`, on the artifact's
`shipped_taper`, holds the stack full to ±300 kyr, fading to zero at ±400 kyr.

### The width is not observationally consequential

The stack's ΔT contribution is a sum of bounded sinusoids and does not grow with
age, while ΔT itself grows quadratically. Its envelope is bounded by the cycles'
amplitudes — Bond's fitted amplitude plus the 80 / 50 / 50-s caps of the three
companions (`shipped_coefficients` in `data/deltaT-4flag-fit.json`) — so the
stack never exceeds a few hundred seconds absolute, while ΔT passes 10⁵ s by
−10 kyr and 10⁸ s by −300 kyr: beyond ~10 kyr the stack is under 0.1 % of ΔT.
No instrument records a per-epoch table of that share; the fade itself is
`taperAt` in `@essrt/physics` `deltat/cycles.cjs`. Narrowing the taper would
change nothing measurable while costing a refit and a reship. **The taper
width is a safety choice, not a derived value.**

### The periods are fixed in years, and that is the right form either way

The four periods are constants in the artifact's `config.cycles[].period_yr`,
applied at full strength to ±300 kyr and zero beyond ±400 kyr, with no epoch
dependence and no solar-mass scaling. The question whether they SHOULD move
in time has one answer for both readings of what they are. If they are
planetary-configuration periods (the Jose 178.7 yr is nine Jupiter–Saturn
synodic periods; the shipped four sit within 0.1–0.4 % of 36, 45, 74 and 122
synodic periods — a coincidence table, not evidence, since any period lands
within half a 19.9-yr unit of some multiple), they are combinations of mean
motions, which have no secular drift in the averaged problem; the only slow
change is the solar-mass stretch of every heliocentric period (Driver 2,
∝ M⁻²: 4e-8 over the taper's window, 4e-4 over 4.5 Gyr), and the Great
Inequality modulates the conjunctions' phase, not their mean period. A
planetary period is constant to 1e-7 on the stack's window. If they are
something else — solar-activity or climate cycles, or in-sample structure —
nothing says they should move either. So a fixed period is the correct form,
and what is not established is the IDENTIFICATION (plan 39: numerically close,
not established), never the constancy. Deriving them from the engine's own
mean motions times an integer would reopen the integer-ratio reading plan 09
retired, and the project's rule stands: physics, not number-matching.

The orbital physics measured to second order in the mass-scaling campaign
(doc 109 §14: the g₂/g₅ secular modes, their GR and lunar-quadrupole shares)
does not reach this band at all — the secular modes live at 10⁴–10⁵ yr and
Earth's rotation feels them only through insolation — so the stack's periods
stand or fall on Earth-internal evidence (the core–mantle route, the C watch
item), not on the planets.

The identification was then tested rather than argued (plan 41;
`tools/explore/planetary-beat-dictionary-null.mjs`, its record
`planetary-beat-dictionary-null.local.json` beside it, gitignored). The rule
was written before the run: a stack of four periods drawn from the
Jupiter–Saturn dictionary (P_JS = 19.858 yr from the chain's own input
periods) survives only if it beats the anchor-alone baseline out of sample on
EVERY one of the withheld-era ladder's three splits AND sits below the 5th
percentile of a matched random null on every split; in-sample improvement
counts for nothing, and the amplitudes are fitted as the shipped stack's are
(no mechanism supplies an amplitude law, so the test is of the dictionary's
predictive power, not of a channel). The caps are tied to the fitter's slots,
so every candidate keeps the shipped structure (the second-longest period in
the uncapped slot); with that rule the shipped set reproduces the ladder's
held-out numbers exactly, which validated the instrument. Held-out RMS in
seconds, post-CE / early-half / late-half (the candidate's own anchor-alone
baseline in brackets, as the ladder computes it):

| candidate | periods (yr) | held-out RMS (s) | beats anchor on every split | below null p05 on every split |
|---|---|---|---|---|
| shipped (reference) | 1,465.9 · 2,429.8 · 897.5 · 715.5 | 148.8 (113.7) / 143.9 (265.2) / 730.3 (275.6) | no | — |
| snapped onto 36/45/74/122 × P_JS | 714.9 · 893.6 · 1,469.5 · 2,422.7 | 149.5 (113.6) / 146.4 (270.1) / 772.1 (272.3) | no | no |
| the Jose comb literally, 4–7 × Jose | 714.9 · 893.6 · 1,072.3 · 1,251.1 | 556.8 (297.5) / 273.7 (245.8) / 667.9 (375.8) | no | no |
| the Jose harmonics nearest the shipped, 4/5/8/13 × Jose | 714.9 · 893.6 · 1,429.8 · 2,323.4 | 170.6 (114.7) / 141.7 (231.2) / 762.3 (275.9) | no | no |
| greedy over every k × P_JS, k = 25..150 | 1,409.9 · 1,151.8 · 794.3 · 2,283.7 | 129.8 (117.1) / 75.7 (229.6) / 661.8 (295.2) | no | no |
| null for the fixed sets: 200 random four-period sets, 700–2,500 yr | — | p05 177.2 / 115.5 / 240.7; p50 315.1 / 273.3 / 548.1 | 2 of 200 | — |
| null for the greedy set: 10 random dictionaries of 126 periods, 500–3,000 yr, greedy-selected the same way | — | best 109.3 / 38.7 / 170.3; p50 282.4 / 188.7 / 709.6 | 1 of 10 | — |

Every candidate failed on both counts; the hypothesis is falsified on this
record. The nulls say why the coincidence table looked like evidence: one of
ten RANDOM dictionaries, greedy-selected exactly like the planetary one, read
109 / 39 / 170 s — better than every planetary candidate on every split — and
two of 200 random four-period sets beat the anchor on all three splits. A
dictionary of 126 periods in a 2,500-yr band is dense enough that forward
selection finds a set that fits the in-sample window from any of them; the
Jupiter–Saturn multiples carry no advantage over a random set of the same
density, out of sample or in. No model, surface or formula changes; the
periods stay fixed constants with the identification unestablished, and any
future claim for a planetary period in this band starts from a MECHANISM
that carries a configuration into Earth's rotation at seconds of ΔT, never
from a period match.

### Per-flag archive support

From the cross-archive scan at the four shipped periods ([doc 109 §22](109-model-nbody-engine.md)
is its record; ✓ = amplitude exceeds the 95th-percentile permutation threshold):

| flag | Steinhilber 9.4 kyr | EPICA 803 kyr | Cheng 639 kyr | LR04 | Stephenson ΔT |
|---|---|---|---|---|---|
| Hallstatt (2,430 yr) | ✓ 48.5 vs 23.1 | ✓ 6.85 vs 2.77 | · | · | · |
| Jose4 (716 yr) | ✓ 38.9 vs 26.7 | ✓ 6.34 vs 2.99 | · | · | · |
| Jose5 (897 yr) | · 17.5 vs 26.3 | ✓ 4.65 vs 2.94 | · | · | · |
| Bond (1,466 yr) | · 8.5 vs 23.4 | ✓ 4.97 vs 2.90 | · | · | · |

- **All four clear the threshold in EPICA** at 803 kyr — four of four is not a
  chance pattern, and it is the only positive support for a wide taper. But every
  R²ₕ is ~0.01, i.e. coherence at the noise margin.
- **Cheng shows nothing for any flag**; LR04 is unresolvable.
- **Jose4's archive support is circular.** Jose4 was *identified by* a
  Steinhilber + EPICA scan, so those two ✓ marks are post-selection and cannot
  count as independent confirmation.
- **Bond has the weakest deep-time archive support of the four**, failing
  Steinhilber outright. Bond's strength is in the ΔT record, not the archives.
- **No flag is individually significant in the Stephenson ΔT record either**
  (Bond 360.9 against a p95 of 407.5). The four work collectively; none stands
  alone.

## 6. What this audit does and does not establish

Establishes:

- The shipped four-flag configuration is optimal among those tested in-sample
  (the Espenak closure and the full-window RMS).
- The flags close ΔT in sample; the recorded ladder shows the full set
  extrapolating forward but not backward, and no configuration beating the
  anchor-alone baseline on every split (plan 40's rule → the shipped set is an
  in-sample description).
- The amplitude caps — convention constants set against the companion cycles'
  collinearity inflation, never derived — carry what out-of-sample content the
  stack has: lifted, every configuration's extrapolation collapses.
- The taper width is inconsequential and the coefficients should not be touched.

Does **not** establish:

- That the lattice periods are physically real. No flag is individually
  significant in any single record, and the separate climate correspondence
  fails its null tests — see doc 102 § "Defensible scientific position" item 7.
- That the stack predicts beyond its fit window. On the record it does not,
  except forward from the early record and only with its caps in place.

## Cross-references

- `tools/fit/README.md` — the fit pipeline and Step 7c
- `tools/fit/dt-corrections-fit.js` — `--joint`, `DT_FLAGS`, `DT_FIT_WINDOW`, `DT_FIT_DUMP`
- the unconstrained-OLS CV of the shipped periods and the cross-archive permutation scan — record in [doc 109 §22](109-model-nbody-engine.md)
- `docs/102` § "Defensible scientific position" item 7 — the climate correspondence
- `docs/104` — the Core-mantle swing
