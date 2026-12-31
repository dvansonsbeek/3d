---
docVersion: 1.0
modelVersion: v35.0
coefficients: sha256:f958c725d0b22916
status: current
---

# -135 Babylonian solar eclipse — case study

**Status**: the model places -135 Apr 15 Babylon at **BestGap <!--v:babylon135BestGapKm-->113<!--/v--> km at ΔUT <!--v:babylon135BestDeltaUT-->−0h50<!--/v-->** within the ±4h scan window; verdict **off-peak** — inside the regional class and consistent with the diary's totality report at the identification-cascade level. The ΔT-free matcher places the traditional date as the unique survivor with required-ΔT inside Stephenson's published totality window, and the local-circumstance instrument reads magnitude **0.988** at the site on the traditional date. The model's own predicted UT (<!--v:babylon135FrameworkUT-->06:07<!--/v-->) sits within 9 min of the documented UT (<!--v:babylon135DocumentedUT-->06:14<!--/v-->) — not a ΔT-signal event.

Values are generated (`tools/verify/eclipse-audit.js --write`) through the umbra tier: the package besselian is the single umbra implementation — the same `@essrt/physics` chain the api centerline gate certifies. Its basis: the framework-native certified Sun (a mean longitude that integrates the one-source tropical year of date in SI/TT; Kepler's equation of centre on the banked N-body series' e(t) and ϖ(t) — the same eccentricity of date the Moon's E-factor reads; zero fitted sun constants end to end — [doc 99 §the framework-native Sun](99-expanding-solar-system-resonance-theory.md#the-framework-native-sun-e4e5--the-certified-apparent-solar-longitude)), the derived 70-term planetary completion on framework-native carriers, the full-series Moon with the derived Delaunay + planetary tails and the doc-66 §1 secular completions in the arguments, the elliptical Sun distance, the exact axis∩ellipsoid ground mapping, and the WGS84 geodetic output convention. Against JPL over the modern window 1970–2049 this Sun reads <!--v:frameworkSunVsJplRms-->1.03<!--/v-->″ RMS (the Meeus Ch. 25 basis on the same completion: <!--v:meeusCh25SunVsJplRms-->1.02<!--/v-->″) and it sits <!--v:sunVsHorizonsMeanArcsec-->0.56<!--/v-->″ from Horizons on average over ±3000 yr; the Meeus polynomial remains only as the finders' un-injected default.

The residual decomposes into quantifiable physics contributors (the linear-rate Sun's along-track drift at antiquity, ΔT- and GMST-convention gaps vs Stephenson/IAU) plus the piercing-point-vs-radial-projection greatest-eclipse convention difference. The Meeus Ch. 47 Moon polynomial is exonerated (all modern lunar theories converge within 0.001° at year -135), and α(t) tuning across the full Peltier ICE-6G literature uncertainty range shifts the umbra by only ~3.3 km per 100 s of ΔT change — the α(t) constants are not load-bearing here.

---

## Diary attribution (background)

The Babylonian astronomical diary recording the 15 April 136 BCE (= -135 astronomical) eclipse is regarded as one of the most secure attributions in the historical eclipse corpus:

- **Two independent tablets**: BM 45745 (astronomical diary) + LBAT 1285 (goal-year text)
- **Four-planet astronomical fingerprint**: Venus, Mercury, Jupiter, Mars in specific configurations at the eclipse moment; only 15 April 136 BCE satisfies all four
- **Double-dated calendar locks**: Arsacid Era 175 = Seleucid Era 239, intercalary Addaru day 29
- **Stephenson & Steele 2006** (*JHA*) re-examined and re-confirmed
- **No scholarly alternative proposed** in ADART or Stephenson 2016

The model agrees with the attribution at the off-peak class.

---

## Model prediction at -135 Apr 15

The certified eclipse chain computes the Sun via the framework-native assembly above. The scene's Sun is placed at the SAME certified longitude by the engine every frame (`_applyEngineEarthFrame` — [doc 41](41-scene-graph-hierarchy.md) Part 7), with no fitted longitude harmonics in the display path. Moon position comes from the model's full derived lunar series (Meeus Ch. 47 base + the derived Delaunay extension terms; λ <!--v:moonSeriesLonVsJplRms-->2.84<!--/v-->″ / β <!--v:moonSeriesLatVsJplRms-->0.35<!--/v-->″ vs JPL). Earth ΔT comes from the tidal integrator with the load-physics α(t) GIA channel (`meanDeltaTSecondsAtAge`).

Audit-26 result for -135 Apr 15 (documented UT 06:14):

| Quantity | Value |
|---|---:|
| Model's own eclipse UT (MdlUT) | <!--v:babylon135FrameworkUT-->06:07<!--/v--> |
| Documented UT | <!--v:babylon135DocumentedUT-->06:14<!--/v--> |
| BestΔUT (offset giving minimum umbra↔site distance) | <!--v:babylon135BestDeltaUT-->−0h50<!--/v--> |
| **BestGap (umbra↔site at BestΔUT)** | **<!--v:babylon135BestGapKm-->113<!--/v--> km** |
| Verdict | **off-peak** |

---

## The Sun's secular acceleration at antiquity

Meeus's T² term (+0.0003032 °/T² in L₀) captures the Sun's real secular acceleration (planetary perturbations + tidal effects on Earth's mean motion); a linear mean-longitude rate calibrated near J2000 — no T² polynomial term — drifts against a T²-accelerated polynomial away from the window:

| Epoch | T (Jcy from J2000) | Meeus T² contribution | Linear rate | Δ |
|---|---:|---:|---:|---:|
| J2000 | 0 | 0° | 0° | 0° |
| Year 2100 | 1 | +0.0003° | 0° (calibrated) | ~0° |
| Year -135 | -21.35 | +0.138° | 0° | ~−0.3° |
| Year ±7000 | ∓70 | +1.49° | 0° | ~−1.5° |

The **certified eclipse chain carries this drift natively** — its mean longitude integrates the one-source tropical year of date, which supplies the secular shape without a fitted polynomial — and the scene's Sun is that certified longitude, placed by `_applyEngineEarthFrame` (above); in the scan-window metric any residual λ-drift acts along-track and is largely dial-degenerate with ΔT (absorbed by BestΔUT); the ΔT-free matcher measures the pair jointly and lands inside Stephenson's window.

The design position: sampling the model Sun against Meeus Ch. 25 across -800 to +3000 AD shows the residual is dominated by Meeus reference degradation past ±2000 yr — reference-limited, not fit-limited. Fitting harmonics to the T² shape would regress modern residuals (a single sinusoid cannot approximate T²), so no fitted term stands in for the drift: the derived tropical year of date carries the physical part.

---

## Moon polynomial exoneration

Testing at JD_UT = 1671853.76 + ΔT/86400 (TT-corrected input, of-date output frame):

| Theory | Terms | Moon β at year -135 |
|---|---:|---:|
| Meeus Ch. 47 | 60 | 0.7057° |
| ELP-2000/82B truncated | 3,402 | 0.7057° |
| ELP-2000/82B full untruncated | 37,863 | 0.7058° |
| MPP02-DE (fit to JPL DE405/406) | 35,901 | 0.7066° |
| MPP02-LLR (fit to Lunar Laser Ranging) | 35,901 | 0.7066° |

Maximum spread across all five theories: **0.001°**. All modern lunar theories converge at year -135. NASA's γ = 0.7119 is geometrically consistent with β = 0.706° via γ ≈ β × d_M / R_E ≈ 0.702, the 0.01 residual within of-date-vs-J2000 frame difference over 21 centuries. **The Moon polynomial is not a source of the -135 residual.**

### The Meeus-Moon internal Sun coupling, measured

Meeus Ch. 47's Delaunay arguments (`D`, `M`) internally reference Meeus's own Sun. Injecting the model Sun into those arguments and measuring the Moon-position shift:

| Epoch | Sun drift | Moon shift from Sun injection | km at Babylon geometry |
|---|---:|---:|---:|
| 2024 Apr 8 | +1.0" | −0.1" | 0.0 |
| 1133 Aug 2 | −137" | −6.8" | 0.2 |
| −135 Apr 15 | **−1111"** | **+40"** | **1.2** |
| −556 May 19 | −1629" | −74" | 2.3 |
| −762 Jun 15 | −1918" | +23" | 0.7 |

The Moon shift is 20–500× smaller than the Sun drift it stems from (the D-dependent terms enter as `sin(k·D + …)` with bounded derivatives and largely cancelling phases). The framework-native fundamental arguments are the shipped default ([doc 66 §1](66-derived-moon.md)), so no structural asymmetry remains; the numerical effect of the coupling is ≤ ~39 km at −135 — not a closable component.

---

## ΔT calibration

The model's ΔT integrates LOD deviation from the J2000 anchor — the LLR-anchored Farhat 2022 tidal channel, the load-physics α(t) GIA channel, the ΔT cycle stack and the Core-mantle swing ([doc 104](104-millennial-rotation-swing.md)) — with **no eclipse-fitted parameters**. At -135 the model's ΔT sits between the references (NASA Five Millennium Canon ~11,969 s; Stephenson 2016 ~12,230 s), and the ΔT-free required-ΔT lands inside the tablet's published totality window [<!--v:lunarDtBoundsBabylon135LowSeconds-->11,220<!--/v-->, <!--v:lunarDtBoundsBabylon135HighSeconds-->12,140<!--/v-->] s (`u2-dt-free-matcher.mjs`).

**α(t) sensitivity**: ~3.3 km of umbra shift per 100 s of ΔT change, so the shipped α(t) inputs (α = <!--v:alphaJ2000-->0.3306947<!--/v--> from IERS; the GIA-only present J̇₂ the channel's slow mode is solved on) are not load-bearing here: the published GIA-only band moves the umbra by tens of km.

## Before the record — the disputed eclipses graded on the model's ΔT

The ΔT record the chain is tested against begins at −720; before it the model's ΔT is a prediction nobody fitted to an eclipse, and the disputed Bronze-Age identifications are read on it at their proposers' own dates, sites and claims (`public/input/ancient-eclipse-candidates.json`; the record `data/ancient-eclipse-adjudication.json` of `tools/verify/ancient-eclipse-adjudication.js`, holisticuniverse plan 80 A). The instrument is three whole models — the chain assembled with the one declared eclipse-informed scalar, the GIA-only present J̇₂, at −1σ, the shipped value and +1σ of its posterior — each reading the site through its own finder and Besselian; Stephenson 2016's extended ΔT is read beside as the posterior quantile the chain matches it at. A claim that holds at all three is SUPPORTED, at none EXCLUDED, otherwise UNDECIDED. Two canon totals inside the record are the controls, graded by the same rule: the band is a total path's width at their sites (Babylon −135 reads total at −1σ and the shipped and partial at +1σ; Qufu −708 partial at −1σ and the shipped, magnitude <!--v:ancientEclipseControlQufuM708ShippedMagnitude-->0.999<!--/v-->, and total at +1σ), so a control's expected grade is UNDECIDED and a candidate's SUPPORTED or EXCLUDED is a statement the band cannot make by accident. The plant (3σ on the band) reads Babylon EXCLUDED and fails.

Of <!--v:ancientEclipseCandidatesCount-->7<!--/v--> candidates, <!--v:ancientEclipseCandidatesSupported-->1<!--/v--> is supported, <!--v:ancientEclipseCandidatesExcluded-->5<!--/v--> excluded, <!--v:ancientEclipseCandidatesUndecided-->1<!--/v--> undecided. Both readings of the Ugarit tablet KTU 1.78 as a total eclipse are excluded at Ras Shamra: 3 May 1375 BC (Sawyer & Stephenson 1970) reads <!--v:ancientEclipseUgarit1375ShippedKind-->partial<!--/v--> at magnitude <!--v:ancientEclipseUgarit1375ShippedMagnitude-->0.975<!--/v--> on the shipped model and <!--v:ancientEclipseUgarit1375StephensonKind-->partial<!--/v--> at Stephenson's ΔT (<!--v:ancientEclipseUgarit1375StephensonSigmaUnits-->+1.92<!--/v--> σ); 5 March 1223 BC (de Jong & van Soldt 1989) reads <!--v:ancientEclipseUgarit1223ShippedKind-->partial<!--/v--> at <!--v:ancientEclipseUgarit1223ShippedMagnitude-->0.933<!--/v--> and <!--v:ancientEclipseUgarit1223StephensonKind-->partial<!--/v--> at Stephenson's — on either ΔT the tablet's "the Sun went down" was not a total eclipse at Ugarit, which is what Pardee & Swerdlow 1993 argued on the text alone. Of Muršili II's solar omen, Huber 2001's own favourite, 8 January 1340 BC, is the one supported candidate: <!--v:ancientEclipseMursili1340ShippedKind-->total<!--/v--> at Ḫattuša at <!--v:ancientEclipseMursili1340ShippedMagnitude-->1.012<!--/v--> across the whole band; the date the Hittite chronologies adopted, 24 June 1312 BC, reads <!--v:ancientEclipseMursili1312ShippedKind-->partial<!--/v--> at <!--v:ancientEclipseMursili1312ShippedMagnitude-->0.989<!--/v--> on every model including Stephenson's, and Schoch's annular of 1335 BC is excluded. The Anyang oracle bone's "three flames ate the Sun" dated 5 June 1302 BC by Pang, Yau & Chou 1998 reads <!--v:ancientEclipseAnyang1302ShippedKind-->partial<!--/v--> at <!--v:ancientEclipseAnyang1302ShippedMagnitude-->0.834<!--/v--> at Xiaotun — the model agrees with Xu, Yau & Stephenson's reading that a total eclipse at Yin could not be that date. The Odyssey eclipse of 16 April 1178 BC (Baikouzis & Magnasco 2008) is undecided: <!--v:ancientEclipseOdyssey1178ShippedKind-->partial<!--/v--> at <!--v:ancientEclipseOdyssey1178ShippedMagnitude-->0.987<!--/v--> on the shipped model, total at +1σ and at Stephenson's ΔT (<!--v:ancientEclipseOdyssey1178StephensonSigmaUnits-->+1.30<!--/v--> σ) — Ithaca sits at the path's edge, inside the band. Every Muršili row is read at Ḫattuša, which the text does not fix (Huber: before the campaign, in Ḫattuša, or in Azzi); a reading at a site in Azzi would be a different experiment. The model's ΔT sits below Stephenson's extrapolated parabola at every candidate by <!--v:ancientEclipseUgarit1375StephensonSigmaUnits-->+1.92<!--/v--> σ at most, so the two disagree on no grade here except the Odyssey's.

---

## GMST (Earth-rotation frame)

The model's GMST is Newcomb's definition on the model's own mean Sun (doc 111 §1.51, `eclipse/besselian.cjs computeGmstDeg`): T₀ + 360°·d + [L(t) − L₀], the Sun's tropical mean longitude of date read at the TT instant — the UT axis counts solar days of date, so the mean Sun is on the Greenwich meridian at UT noon. Against the IAU 1982 polynomial (Meeus eq. 12.4, a function of the UT1 argument) it parts at −135 by 25 s of time (0.10°): the mean Sun's motion during ΔT − ΔT₀ (33 s) less the 0.3″·T² convention term (8 s) — a rotation-frame convention difference separate from ΔT, bounded by the `gmst-of-date` gate and one order below the record's own resolution.

---

## Convention: piercing point vs radial projection

Two geometric definitions of "greatest eclipse point" diverge by thousands of km for near-grazing eclipses (NASA γ = 0.7119 here):

- **Piercing point** (the model's convention): where the umbra axis intersects Earth's oblate surface at the given UT.
- **Radial projection of closest approach** (NASA's convention): the surface point closest to the shadow axis — typically high-latitude for grazing geometry.

At NASA-UT the two land ~5,000 km apart for this event. The spread is definitional, not physics — NASA's own "greatest" is at (47°N, 59°E), ~2,100 km from Babylon; even the authoritative reference does not place greatest at Babylon.

---

## Component decomposition — the BestGap residual

| Component | State at −135 | Assessment |
|---|---|---|
| Scene umbra frame | The scene rides the certified of-date series for both bodies; the scene ground track matches the scaffold-free Besselian tier to ~20 km at the −135 instant | Closed by construction |
| Deep-branch lunar argument secular | The deep branch sits +8.9″ from the certified skeleton at this instant ([doc 66 §1](66-derived-moon.md)) | Closed |
| Linear-rate Sun drift at antiquity | Along-track/dial component — absorbed by BestΔUT within the scan (degenerate with the ΔT dial); the ΔT-free matcher measures the pair jointly and lands inside Stephenson's window | Design position |
| ΔT (model vs NASA/Stephenson) | Model sits between the references; ~3.3 km per 100 s | Exonerated |
| Moon arguments (D/M coupling) | ≤ 0.0061° / ~39 km | Exonerated |
| Greatest-eclipse convention | Definitional spread between catalog conventions | Not physics |

What remains in the BestGap is the composite of the along-track dial degeneracy, the certified series' own instant residual class vs DE441 (a series-accuracy topic), and scan-grid sampling. The theory-difference drift against ELP-class reductions is Δṅ ≈ <!--v:lunarTheoryDriftDeltaNdot-->0.22<!--/v--> ″/cy² ([doc 102](102-gia-alpha-lunar-validation.md)).

---

## Empirical context — audit-26 aggregate

Under the current shipped stack, the 26-event audit summary:

<!-- generated:doc103-audit26-verdicts -->
| Verdict | Count | Meaning |
|---|---:|---|
| ✓ confirmed | 1 | UT and geography match within 300 km at the model's own UT |
| ↻ off-peak observer | 15 | Site on the path; the observer was not at greatest moment |
| ↶ regional match | 5 | Umbra in the same region as the site (300–1000 km) |
| ◇ ΔT-signal | 0 | The model disagrees with the documented UT |
| ⚠ geographic offset | 5 | Umbra centerline > 1000 km from the site at every scanned moment (an umbra-distance gate, not visibility — the penumbra can still cover the site) |
| total | 26 | the audit's events |
<!-- /generated:doc103-audit26-verdicts -->

The per-event verdicts, gaps and ΔUT offsets, written from the same artifact
(`tools/docs/render-doc103-tables.mjs`; `npm run docs:tables` checks the two
blocks, `npm run docs:doc103:write` re-renders them):

<!-- generated:doc103-audit26-events -->
| Event | Site | Verdict | Best gap (km) | ΔUT at best gap |
|:---|:---|:---|---:|:---|
| 2026 Aug 12 Total | Burgos–central path | ↻ off-peak observer | 26 | +0h42 |
| 2024 Apr 8 Total | Dallas–central path | ↻ off-peak observer | 47 | +0h25 |
| 2017 Aug 21 Total | Carbondale, IL | ✓ confirmed | 11 | -0h04 |
| 1999 Aug 11 Total | Constanța, Romania | ↻ off-peak observer | 64 | +0h09 |
| 1973 Jun 30 Total | Niger (Agadez) | ↻ off-peak observer | 124 | +0h07 |
| 1919 May 29 Total | Príncipe (Eddington) | ↻ off-peak observer | 28 | +1h07 |
| 1715 May 3 Total | London (Halley) | ↻ off-peak observer | 85 | -0h32 |
| 1654 Aug 12 Total | London (European total) | ↶ regional match | 641 | -1h02 |
| 1239 Jun 3 Total | Tuscany (Cerchiari) | ↻ off-peak observer | 12 | +0h20 |
| 1185 May 1 Total | Russia (Igor’s Tale) | ↶ regional match | 894 | +1h11 |
| 1133 Aug 2 Total | England (Henry I) | ↶ regional match | 334 | -0h30 |
| 1004 Jan 24 Hybrid | Cairo record (Ibn Yunus) | ↻ off-peak observer | 81 | +1h39 |
| 993 Aug 20 Total | Cairo record (Ibn Yunus) | ↻ off-peak observer | 249 | -1h15 |
| 985 Jul 20 Total | Cairo record (Said) | ⚠ geographic offset | 3,246 | +1h40 |
| 979 May 28 Annular | Cairo record (Said) | ⚠ geographic offset | 2,492 | +1h18 |
| 978 Jun 8 Annular | Cairo record (Said) | ⚠ geographic offset | 1,751 | +1h27 |
| 977 Dec 13 Total | Cairo record (Ibn Yunus) | ⚠ geographic offset | 1,530 | -1h17 |
| 71 Mar 20 Hybrid | Aegean (Plutarch) | ↻ off-peak observer | 87 | +0h07 |
| -135 Apr 15 Total | Babylon | ↻ off-peak observer | 114 | -0h51 |
| -309 Aug 15 Total | Babylon (Antigonus) | ↶ regional match | 810 | -0h48 |
| -430 Aug 3 Annular | Athens (Thucydides) | ↶ regional match | 815 | +1h03 |
| -556 May 19 Total | Babylon (Nabonidus) | ↻ off-peak observer | 163 | +1h48 |
| -584 May 28 Total | Anatolia (Thales/Halys) | ↻ off-peak observer | 223 | +1h31 |
| -647 Apr 6 Total | Babylon (early diary) | ⚠ geographic offset | 1,585 | +0h10 |
| -708 Jul 17 Total | Lu State (Chinese) | ↻ off-peak observer | 117 | +1h09 |
| -762 Jun 15 Total | Nineveh (Bur-Sagale) | ↻ off-peak observer | 156 | -0h19 |
<!-- /generated:doc103-audit26-events -->

Reading the table: the modern eclipses (1900+) all sit within ~130 km best gap; the mid-CE records (1004–1715) are off-peak or regional; the first-hand ancient corpus (Lu, Plutarch, Nabonidus, Nineveh, Babylon, Thales) is the confirmed / off-peak class; the regional rows are Antigonus and Athens; the geographic rows are the early −647 diary partial and the four Cairo rows (977/978/979/985 — [doc 107](107-ancient-record-review.md) adjudicates 978/979/985 as second-hand or misdated; 977 is the first-hand Ibn Yunus record).

At this high-γ presentation the model computes deep-totality-boundary circumstances at the site — consistent with the diary's language (Venus, Mercury and "Normal Stars" visible).

---

## The two audits (`eclipse-audit`'s babylon135 and audit26 sections)

1. **The −135 Babylonian case study** — the umbra's best gap and best ΔUT within the ±4h scan and the model's own UT against the documented UT at -135-04-15 (`data/eclipse-audit-summary.json` babylon135: `bestGapKm`, `bestDeltaUT`, `frameworkUT`, `documentedUT`).
2. **The 26-preset solar eclipse audit** — full audit with ±4h scan per event; verdict summary + per-event best gap (`data/eclipse-audit-summary.json` audit26, regenerated by `tools/verify/eclipse-audit.js --write`).

---

## Cross-references

- [Doc 102 — GIA α(t) lunar validation](102-gia-alpha-lunar-validation.md) — the α(t) formulation, the ΔT cycle stack, lunar and solar validation infrastructure
- [Doc 107 — Ancient-record review](107-ancient-record-review.md) — the identification adjudication of the audit's ancient rows
- [Doc 66 — Moon Meeus corrections](66-derived-moon.md) — the lunar series, the framework-native arguments, polynomial accuracy across lunar theories at antiquity
- [Doc 104 — Millennial rotation swing](104-millennial-rotation-swing.md) — the Core-mantle ΔT channel
- Diary attribution: Stephenson & Steele 2006 *JHA*; Sachs & Hunger *ADART* Vol. III; Huber & De Meis 2004, *Babylonian Eclipse Observations from 750 BC to 1 BC*

## External references on the -135 Apr 15 eclipse

- **EclipseWise (Espenak)** ([path map](https://eclipsewise.com/solar/SEprime/-0199--0100/SE-0135Apr15Tprime.html)) — independent verification of the greatest-eclipse coordinates at (46.8°N, 58.9°E); greatest in central Kazakhstan, with the Mesopotamian crossing dependent on the ΔT applied.
- **IMCCE — "L'éclipse de Babylone"** ([link](https://promenade.imcce.fr/en/pages4/468.html)) — the "two pictures" narrative: without Earth-rotation slowdown the totality band passes through Morocco, not Babylon; IMCCE explicitly acknowledges the polynomial-precision limit at deep historical past ("limits of the current celestial mechanics… irregularities in the rotation of our planet impossible to determine in advance").
- **Russian geology repository — historical-eclipse compilation** ([link](https://repository.geologyscience.ru/server/api/core/bitstreams/6dd0f726-52e0-4e06-a7c4-28fb9cfa2aa6/content)) — independent third source for path-geometry / ΔT-sensitivity framing.

These sources establish the context every reconstruction shares: the eclipse's geographic placement at Babylon depends critically on Sun precision, the ΔT model, and the greatest-eclipse convention. Within that context the model's prediction — BestGap <!--v:babylon135BestGapKm-->113<!--/v--> km within the scan window, UT within 9 minutes, deep-totality-boundary local circumstances at the site — places the traditional identification on solid footing.
