---
docVersion: 1.0
modelVersion: v27.20
coefficients: sha256:ca72029de8f1229d
status: current
---

# The calculation map: every published quantity, traced to its formula, its code and its live value

**Purpose.** The model became hard for its own author to check. This document
is the audit's instrument: for each published quantity — chain by chain —
the inputs, the formula, the engine that owns it, its type, the code that
computes it (file:line) and its **live value**, written by
`tools/docs/render-calculation-map.mjs` from the same evaluators the model
runs (so a number here can never be stale; `npm run docs:tables` fails if
it is). The acceptance test is external: a chain counts as understood when
the owner reproduces its values in a spreadsheet from this page alone.

Types: **A** long-term frequency/mean · **B** present-epoch
rate · **C** window trend · **L** local law valid over a stated span.

---

## Chain 1 — Earth's eccentricity into the lunar chain

The Moon's own orbital eccentricity is an input constant
(`moonOrbitalEccentricityBase` = 0.054900489, astro-reference; it enters
only the Layer-0 angular-momentum factor √(1 − e²) and the panel's ellipse
geometry). What the *derived* Moon actually consumes is **Earth's**
eccentricity e_E(t): the Sun's mean perturbation on the lunar node and
perigee scales as (1 − e_E²)^(−3/2), and Meeus's E-factor multiplies every
series term that carries the solar anomaly M.

### 1.1 The three evaluators of e_E — one physical quantity, three homes

| evaluator | formula | anchor | engine · type | consumers | code |
| --- | --- | --- | --- | --- | --- |
| **deep-mode channel** | z(t) = Σₖ (reₖ + i·imₖ)·e^{iωₖt} + R, e = \ | z\ | ; R = z_J2000 − Σₖ(reₖ + i·imₖ) so e(J2000) is exact by construction; 18 modes (ω, re, im) from the ±10-Myr NAFF table | D · A (beyond ~5 Myr the table is spectrum-class: the attractor, not a pointwise ephemeris) | — | **the entire lunar chain** (this chain) | `packages/physics/src/moon/deep-ecc-channel.cjs` `createDeepEccChannel` |
| **banked series** | e = \ | z(t)\ | sampled from the same N-body run (`data/nbody-secular-series.json`, 500-yr nodes inside ±10 Myr, the de-rotated 1-kyr boxcar of the e-vector; the mode table beyond) — the MEAN element of date, anchored at J2000 on its own node: ϖ <!--v:earthMeanPerihelionJ2000Deg-->102.9369<!--/v-->°, e <!--v:earthMeanEccentricityJ2000-->0.0167083<!--/v--> (Simon 1994: 102.9373°, 0.0167086) | D · A | — | the published Earth ϖ and e (the API, the Earth panel), the eclipse Sun's equation of centre, the Besselian Sun distance, the cardinal braid, the lunar arguments' Sun perigee — ONE function (`model/earth-scalars.js`); the scene's readouts, the Eccentricity Path exhibit, the FV charts | `src/script.js` `_sceneEccTargetAt`, `tools/lib/deep-orbital-history.js`, `tools/verify/secular-series.js` (`zAnchorJ2000`) |

The series and the mode table agree in-era and sit ~1×10⁻³ apart
by 27 kyr (the table pins the unresolved short-period content only at
J2000). The chain's Earth anchor is the osculating J2000 snapshot (the
Horizons seed, 102.9179°, 0.0167024 — the planets' path); the published
Earth values are the series' mean element — the reason the first row below
shows two e's at 2000.

### 1.2 The steps the lunar chain applies to e_E(t)

| step | quantity | formula | inputs | code |
|---|---|---|---|---|
| 1 | g(e), g₀ | g = (1 − e²)^(−3/2); g₀ = g(e₀) | e₀ from the deep channel | `deep-ecc-channel.cjs` `g0` |
| 2 | rate modulation | (g(e(t))/g₀)^s on the PHYSICAL sensitivities s_ϖ = <!--v:moonEccSensitivityPerigeePhysical-->2.480<!--/v--> (perigee), s_Ω = <!--v:moonEccSensitivityNodePhysical-->0.866<!--/v--> (node), derived from the Meeus-effective pair <!--v:moonEccSensitivityPerigeeEffective-->2.407<!--/v--> / <!--v:moonEccSensitivityNodeEffective-->1.018<!--/v--> by removing the frame's T² (<!--v:moonEccSensitivityFrameT2ArcsecPerCy2-->1.11113<!--/v-->″/cy², Lieske); the frame rides the arguments' pFix on L′, ϖ and Ω alike (plan 23) | step 1 | `deep-ecc-channel.cjs` `modulation`; the derivation `moon/ecc-sensitivities.cjs`, wired in `deltat/deep-time-chain.js` |
| 3 | phase-aware channel integral | I(T, s) = ∫₀ᵀ [(g(e(t′))/g₀)^s − 1] dt′, T in Julian centuries; composite Simpson, step ≤ ~4 kyr | step 2 | `deep-ecc-channel.cjs` `channelIntegral` |
| 4 | perigee and node of date | ϖ(T) = (LP0 − MP0) + ϖ̇_ICRF·(T + I(T, s_ϖ)) + [p₀·T + T2F·T²] + the secular completion; Ω(T) = (LP0 − F0) + Ω̇_ICRF·(T + I(T, s_Ω)) + [p₀·T + T2F·T²] + the secular completion — the PHYSICAL pair s_ϖ / s_Ω on the ICRF (star-referenced) rates ϖ̇_ICRF, Ω̇_ICRF (Meeus's of-date rates ϖ̇₀ = LPR − MPR, Ω̇₀ = LPR − FR less the precession p), the frame term in brackets carried SEPARATELY and ridden by L′, ϖ and Ω alike (pFix in the deep branch; Meeus Ch. 47 J2000 anchors; the rate SPEEDS UP and SLOWS DOWN with the e_E phase — replaces Meeus's frozen T²/T³) | step 3 | `arguments.cjs` `fwArgs` (era branch); `fwArgsDeepPartsAt` (the deep branch: the of-date cycle counts + pFix + the rate completions) |
| 5 | Meeus E-factor, bounded | E(t) = e(t)/e₀ (≡ 1 at J2000); replaces 1 − 0.002516T − 0.0000074T²; every series term carrying M is multiplied by E, terms with 2M by E² | step 1 | `model/lunar-theory.js` `fwEFactor`; `series.cjs` `sumTable` |
| 6 | the L′ planetary carrier (Δe²) | K_PL · ∫₀ᵀ (e(t′)² − e₀²) dt′ with K_PL derived from the ELP W1 T² budget (table 1.3) | e₀ (the channel's anchor constant, not eccAt(0)) | `arguments.cjs` `makeDeepCarrier`, `kPlValue`, `planetaryIntegrand` |
| 7 | deep-time lunar periods | the PUBLISHED perigee and node periods of date are the Laplace-plane regime's (`earth/laplace-plane`: the oblateness term of date plus the solar term) when the regime is injected; the solar fallback shown here otherwise: perigee period(t) = P₀ · (T_yr(t)/T_yr₀)² · (M_sid₀/M_sid(t)) / (g/g₀)^s_ϖ; node likewise with s_Ω; M_sid(t) from Kepler on the receded distance; T_yr(t) from the mass-loss tier | step 2 + the tidal chain | `month-chain.cjs` `perigeePrecessionSecondsAtAge` / `nodePrecessionSecondsAtAge` (`perigeePrecessionSolarSecondsAtAge` / `nodePrecessionSolarSecondsAtAge` the fallback) |
| 7′ | the precession of date in this chain | the tropical month removes one equinox turn per T_p(t): `tropicalMonthSecondsAtAge` = M_sid·(1 − M_sid/(T_p·T_yr)); the of-date perigee and node are the count compositions N_trop − N_anom and N_drac − N_trop | `lunisolarPrecessionPeriodYearsAtAge` | `month-chain.cjs` |

### 1.3 Live values — the spreadsheet check

Rows are evaluated by the script from the deep channel exactly as steps 1–5
compose them (T = (year − 2000)/100; the of-date angles wrapped to 0–360°).

<!-- generated:calcmap-e-chain-values -->
| year | T (cy) | e — deep modes | e — the published series | E = e/e₀ | (g/g₀)^s_ϖ | (g/g₀)^s_Ω | I(T, s_ϖ) (cy) | I(T, s_Ω) (cy) | perigee ϖ of date (°) | node Ω of date (°) |
|---|---|---|---|---|---|---|---|---|---|---|
| 2000 | 0.00 | 0.0167083 | 0.0167083 | 1.000000 | 1.0000000 | 1.0000000 | 0.0000e+0 | 0.0000e+0 | 83.3531 | 125.0444 |
| 1246 | -7.54 | 0.0170221 | 0.0170182 | 1.018779 | 1.0000394 | 1.0000138 | -1.4848e-4 | -5.1851e-5 | 2.3854 | 308.5323 |
| -584 | -25.84 | 0.0177574 | 0.0177074 | 1.062788 | 1.0001345 | 1.0000470 | -1.7412e-3 | -6.0802e-4 | 52.9533 | 64.3021 |
| -2584 | -45.84 | 0.0185144 | 0.0183532 | 1.108093 | 1.0002367 | 1.0000827 | -5.4583e-3 | -1.9060e-3 | 17.5538 | 229.5383 |
| -10000 | -120.00 | 0.0206999 | 0.0196417 | 1.238894 | 1.0005558 | 1.0001940 | -3.5683e-2 | -1.2459e-2 | 176.5094 | 45.4970 |

Anchors the rows above use: e₀ (the series' J2000 mean element, the deep channel's anchor — plan 21) = 0.0167083470 · e(J2000) IAU (astro-reference) = 0.01671022 · g₀ = (1 − e₀²)^(−3/2) = 1.0004188995 · ϖ̇₀ = LPR − MPR = 4069.0137287 °/cy · Ω̇₀ = LPR − FR = -1934.1362891 °/cy · s_ϖ = 2.4798205387150416, s_Ω = 0.8659665572519352.
<!-- /generated:calcmap-e-chain-values -->

The Δe² carrier's coefficient (step 6), derived — not a constant:

<!-- generated:calcmap-kpl -->
| term | value | where it comes from |
|---|---|---|
| T2_LP (Meeus L′ T² coefficient) | -0.0015786 °/cy² | Meeus Ch. 47 polynomial, literal |
| T2_LP_TIDAL = (−25.86″/cy²)/2 | -3.591667e-3 °/cy² | LLR tidal n̈/2 |
| t2obl = (J₂ figure + Lieske ṗ_A T²)/3600 | 3.621194e-4 °/cy² | astro-reference elpW1T2Decomposition: 0.1925 + 1.11113 ″/cy² |
| Δ(e²) per century at J2000 = e(+50 yr)² − e(−50 yr)² | -1.404186e-6 | the deep channel (the doc-66 value −2332 °/cy per e² was derived on the retired single-line eccentricity law's slope, doc 109 §23) |
| **K_PL = 2·(T2_LP − T2_LP_TIDAL − t2obl)/Δ(e²)** | **-2351.46 °/cy per e²** | arguments.cjs kPlValue() — the same budget numerator, the live channel's slope |
<!-- /generated:calcmap-kpl -->

The deep-time lunar periods (step 7), from the Node engine's month chain
(`tools/lib/deep-time.js` → `packages/physics/src/moon/month-chain.cjs`):

<!-- generated:calcmap-lunar-periods -->
| age (Ma) | sidereal month (d) | perigee period (yr) | node period (yr) | T_p (yr) | (g/g₀)^s_ϖ | (g/g₀)^s_Ω |
|---|---|---|---|---|---|---|
| 0 | 27.321662 | 8.85038 | 18.59952 | 25771.6 | 1.0000000 | 1.0000000 |
| 0.002584 | 27.321651 | 8.84920 | 18.59865 | 25771.5 | 1.0001345 | 1.0000470 |
| 0.01 | 27.321621 | 8.84611 | 18.59640 | 25771.5 | 1.0004844 | 1.0001691 |
| 0.1 | 27.321253 | 8.81378 | 18.57280 | 25770.4 | 1.0041684 | 1.0014536 |
| 1 | 27.317557 | 8.81236 | 18.57339 | 25759.4 | 1.0044653 | 1.0015571 |
| 10 | 27.280626 | 8.77647 | 18.56330 | 25650.5 | 1.0099344 | 1.0034580 |
| 380 | 25.646057 | 9.43006 | 19.81683 | 21244.0 | 0.9996627 | 0.9998822 |
| 650 | 24.440793 | 9.89243 | 20.79299 | 18449.0 | 0.9997839 | 0.9999245 |
<!-- /generated:calcmap-lunar-periods -->

## Chain 2 — the lunisolar precession: the Earth clock

This is the chain plan 06 turns on. The luni-solar precession of Earth's
spin axis is what the retired unit was a proxy for. The model computes
it in **three places** that must be read together: the *mean* tidal-tier
clock (2.1, where T_p(t) is composed from the day length and the Moon's
distance), the *of-date*
precession period (2.2, a beat of the year lengths, driven by the hybrid's
own equinox motion), and the *torque composition* (2.3, the physical rate:
Earth's spin × the solar + lunar torques on the recession history).

### 2.1 The mean tidal clock — LOD(t) → ω(t) → T_p(t)

| step | quantity | formula | inputs | code |
| --- | --- | --- | --- | --- |
| 1 | Moon distance a_M(t) | a₀ · r(t), r the CITED history's ratio a(t)/a(0) (Farhat et al. 2022, AstroGeo22, 0–4,429 Ma at 1 Myr) on a monotone cubic Hermite with the J2000 end-slope = the LLR α₁; forward of J2000 the LLR rate held; null beyond 4,429 Ma (plan 12 option A — no fitted term) | the AstroGeo22 table; α₁; a₀ = 384,399.07 km | `deltat/moon-distance-history.cjs` |
| 2 | Earth's moment-of-inertia factor α(t) | α_J2000 − k·[V(t) − V(2000)] — the GIA channel: the polar moment's LAGGED response to the ICE-VOLUME history V(t) = the three LR04 regimes' L1 line sets each inside its own fit window (C¹ joins; the 405-kyr line out — not ice), lagged by τ, plus the cited inventory's baseline beyond the record (Greenland absent before 2.58–2.90 Ma, all ice before 33.5–34.0 Ma; `astro-reference giaIceInventory`, converted by the 120-m LGM swing); k derived at construction from the observed dJ₂/dt, no stored scale (`climate/l1-orbital` `createAlphaGiaChannel`, plan 26); α_J2000 = 0.330695 | the L1 climate formula's three LR04 regimes + the ice inventory | `deltat/deep-time-chain.js` `alphaGia` (the model reads it through `model/deep-time-chain.js`; twin `tools/lib/deep-time.js`) |
| 3 | day length LOD(t) | 2π·I(t) / (L_EM(t) − L_M(t)), I = α·M_E·R_E², L_M = m_M·√(GM_EM·a_M)·√(1 − e_M²) — angular-momentum conservation in the Earth–Moon system; L_EM constant (the solar channels that once made it time-dependent beyond the era were deleted at plan 12 option A) | steps 1–2; L_EM from Layer 0 (chain 1's √(1 − e_M²) factor) | `deltat/deep-time.cjs` `lodSecondsAtAge`; L_EM `layer0/derive-params.js` `deriveEpochParams` (`totalAngularMomentumKgM2S`) |
| 4 | spin rate ω(t) | 2π / LOD(t) | step 3 | (implicit) |
| 5 | the spin factor ω(t)/ω₀ = LOD₀/LOD(t) | **LOD_J2000/LOD(t)** | LOD_J2000 = ω₀ = 86,400 s (the SI day) | `earth/precession-composed` `torqueRateArcsecPerYrAtAge` (`lodJ2000Seconds / lod`) |
| 6 | **T_p(t), the composed lunisolar precession period** | **1,296,000″ / ψ̇(t)**, ψ̇(t) = [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M(t))³·R(t)] × cos ε̄(t)/cos ε̄(0), R(t) the Laplace-plane regime factor (1 at J2000, `earth/laplace-plane`), ε̄(t) the cited mean obliquity, p₀ = 1,296,000/T_p(J2000) | step 5; a_M(t) (step 1); f_S = <!--v:earthPrecSolarShareJ2000Pct-->31.6<!--/v--> % from the shared constants (`derive-params`); T_p(J2000) = 25,771.575 yr = 1,296,000/p_A, the IAU 2006 general precession input | `deltat/deep-time.cjs` `lunisolarPrecessionPeriodYearsAtAge` (one formula home: `earth/precession-composed`) |
| 7 | tropical year of age | 1/T_trop = 1/T_sid(t) + ψ̇(t)/(1,296,000″ · 365.25 d) — the sidereal year less one equinox turn per the composed precession period T_p(t). At J2000 it is the derived mean tropical year of 2.1 step 4c to 5 ns. The deep JD↔year calendar integrates this over the day of date | step 6's ψ̇(t) (ω/ω₀, f_S, a₀/a_M, R, cos ε̄); T_sid(t) = T₀(1 − Δm)² (Driver 2) | `deltat/deep-time.cjs` `tropicalYearSecondsFromLod`; layer-0 twin `tropicalYearSecondsCore` (bit-identical, the layer0 gate) |

The composed rate is anchored on the IAU 2006 p_A, an input.

### 2.2 The of-date precession period — the one-family beat

The model exposes ONE of-date precession evaluator. It is the beat of the sidereal and tropical years of date
— T_p = T_sid·T_trop/(T_sid − T_trop), a duration — quoted in JULIAN years
(÷ 365.25 d), the unit the frame's precession rate is expressed in, so
360°/rate and the beat are the same number; the dimensionless
T_sid/(T_sid − T_trop) counts TROPICAL years and sits 2.1×10⁻⁵ (0.55 yr)
above it.

| route | sidereal year of date | tropical year of date | code |
| --- | --- | --- | --- |
| **(B) the one-family route** — `model.yearLengths.axialPrecessionYearsAtYear` ("THE ONE HOME for the of-date year lengths") | the D6 λ̇ channel: massLossLaw(y)/lamDotRel(y), the engine's own banked mean-longitude drift (each node the least-squares quadratic slope of the run's unwrapped L over ±5 kyr) | 1/T_trop = 1/T_sid + p(y)/(360°·365.25 d) with p(y) the year-over-year retrograde advance of the hybrid's equinox in its GENERAL-PRECESSION longitude — the broken angle through the node of the ecliptic of date on the J2000 ecliptic (the p_A of the literature; the projected longitude atan2(g_y, g_x) parts from it with the square of the ecliptic's tilt: 0.05 s of year at ±4 kyr, ~1 s beyond 100 kyr, 5.9″ of Sun at −3000) — the lunisolar α-integration of ŝ against the engine's n̂(t), self-anchored so the realized J2000 rate equals 360/T_p,J2000 per Julian year exactly; the beat T_sid·T_trop/((T_sid − T_trop)·365.25 d) is quoted in Julian years, the unit of that rate | `earth/year-lengths.cjs`; `earth/sidereal-year-channel.cjs`; `earth/deep-orbital-history.cjs` (`generalPrecessionLonDeg`) |
| the hybrid's own α(t) — the precession constant of date | — | — | `model/one-source-movement.js` (the `oneSourceM` wiring); `deep-orbital-history.cjs` (`alphaAtGeneral`); `climate/l1-orbital.cjs` (`j2RatioAt`) |

At J2000 route (B) reads 25,771.575 yr = <!--v:generalPrecessionIau2006ArcsecPerYr-->50.2880<!--/v--> ″/yr — the IAU 2006 value
exactly (P03's <!--v:generalPrecessionIau2006ArcsecPerCy-->5,028.796195<!--/v-->″/cy, the input `generalPrecessionJ2000_arcsecPerYr`). This is the
model's ONE J2000 precession reading: the composed clock's anchor p₀, the
hybrid's self-anchor target and every published face (`lunisolar`, the
registry, the panels) read it. Away from J2000 the
published route follows the hybrid.

### 2.3 The torque composition — the physical rate

ψ̇(t) = [ω(t)/ω₀] · p₀ · ( f_S + (1 − f_S)·(a₀/a_M(t))³·R(t) ) × cos ε̄(t)/cos ε̄(0),  μ = 1

— the spin-and-tides side supplies ω(t) and a_M(t) (the recession
history), the orbital side the solar term; R(t) is the Laplace-plane
regime factor (`earth/laplace-plane`, 1 at J2000), the cosine ratio on
the cited mean obliquity ε̄(t) makes the precession CONSTANT a RATE;
f_S is the solar share of the J2000 torque. The
composition's ONE home is the physics package
(`earth/precession-composed`); the
registry (`tools/docs/model-values.mjs`) and the instrument
`tools/explore/w3-precession-crosscoupling.mjs` read it.

**The precession of date.** The composition above is the SECULAR law: the
deep-time clock T_p(t) rides it. The spin integration (route B,
the published movement) multiplies it by two factors of date, both exactly
1 at J2000 — ONE home, `earth/deep-orbital-history.cjs`:

```
F_sun(t)   = 1 + f_S · ( [ (1 − e(t)²) / (1 − e₀²) ]^(−3/2) − 1 )      the solar torque at the eccentricity of date
J₂(t)/J₂₀  = 1 − k_J · [ L1′(t) − L1′(2000) ] / J₂₀                     ψ̇ ∝ the dynamical ellipticity (C − A)/C
```

F_sun is the solar-share row below evaluated of date — the same
(1 − e²)^(−3/2), with e(t) the one-source eccentricity the integration
already carries. J₂(t)/J₂₀ is the GIA channel's second observable
(`climate/l1-orbital.cjs` `j2RatioAt`): the ice-age mass redistribution the
length-of-day side carries as α(t), read in its own observable, on the same
ice-volume history (plan 26: the windowed LR04 regimes inside the record,
the inventory's baseline beyond — +2.0·10⁻⁵ in the Antarctic-only era,
+1.74·10⁻⁴ before the Antarctic glaciation) — k_J is
fixed by the OBSERVED dJ₂/dt (input `j2RateJ2000PerYr`, Cox & Chao 2002:
<!--v:j2RateJ2000Per1e11Yr-->−2.7<!--/v--> ×10⁻¹¹ /yr), so the J₂→α conversion of the length-of-day side never
enters. Measured (`tools/verify/equinox-vs-vondrak.js`, theory against
theory): the equinox of date sits within <!--v:equinoxVsVondrakMaxAbsArcsec-->7.9<!--/v-->″ of Vondrák et al. (2011)
over ±3000 yr (<!--v:equinoxVsVondrakMaxAbsInnerArcsec-->0.6<!--/v-->″ inside −500…+2500) where the secular law alone reads
<!--v:equinoxSecularOnlyMaxAbsArcsec-->28.1<!--/v-->″;
the obliquity holds <!--v:obliqVsLa2004RmsLastMyrArcsec-->15.0<!--/v-->″ rms against La2004 over the last million years
where the secular law alone reads <!--v:obliqSecularOnlyVsLa2004RmsLastMyrArcsec-->80.4<!--/v-->″ (La2004 integrates the same
eccentricity-dependent torque). Over the last Myr F_sun averages
+<!--v:precOfDateSolarTorqueMeanLastMyrPct-->0.032<!--/v--> % (the mean e² sits above today's — <!--v:precOfDateEquinoxShiftAtM1MyrDeg-->4.2<!--/v-->° of equinox at −1 Myr) and
J₂(t)/J₂₀ stays within ±<!--v:precOfDateEllipticityAmpLastMyrPct-->0.02<!--/v--> % with no secular part.

<!-- generated:calcmap-torque-split -->
| term | value | formula / source |
|---|---|---|
| solar torque factor | 3.965677e-14 km³/s²/km³ | GM☉/AU³ · (1 − e_E²)^(−3/2), e_E = 0.01671022 (IAU J2000) |
| lunar torque factor | 8.565827e-14 | GM_M/a_M³ · (1 − e_M²)^(−3/2) · (1 − 1.5 sin² i_M), a_M = 384399.07 km, e_M = 0.054900489, i_M = 5.1573° |
| **f_S, the solar share** | **31.65 %** | sol/(sol + lun) — literature ≈ 31.6 % |
| p₀, the composition's J2000 anchor | 50.2880 ″/yr | the IAU 2006 general precession in longitude p_A (astro-reference `generalPrecessionJ2000_arcsecPerYr`, T_p(J2000) = 25,771.575 yr) — the model's ONE J2000 reading since plan 09 |
| α = p₀ / cos ε₀ | 54.811 ″/yr | the hybrid's precession constant (ε₀ = 23.439279444444445°); literature ≈ 54.9 |
<!-- /generated:calcmap-torque-split -->

### 2.4 Live values — the spreadsheet check

The mean tidal clock and the composition, by age:

<!-- generated:calcmap-tidal-clock -->
| age (Ma) | a_M (km) | LOD (h) | ω/ω₀ = LOD₀/LOD | α (I/MR²) | (a₀/a)³ | R(t) (the Laplace-plane regime) | cos ε̄(t)/cos ε̄₀ (the cited mean obliquity) | **T_p = 1,296,000/ψ̇ (yr)** | ψ̇ (″/yr) |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 384399 | 24.000 | 1.00000 | 0.330695 | 1.0000 | 1.000000 | 1.00000 | **25771.6** | 50.29 |
| 0.01 | 384399 | 24.000 | 1.00000 | 0.330695 | 1.0000 | 1.000000 | 1.00000 | **25771.5** | 50.29 |
| 0.1 | 384395 | 23.999 | 1.00002 | 0.330695 | 1.0000 | 1.000000 | 1.00000 | **25770.4** | 50.29 |
| 1 | 384361 | 23.994 | 1.00025 | 0.330695 | 1.0003 | 0.999999 | 1.00002 | **25759.4** | 50.31 |
| 10 | 384015 | 23.941 | 1.00247 | 0.330695 | 1.0030 | 0.999987 | 1.00020 | **25650.5** | 50.53 |
| 100 | 380602 | 23.427 | 1.02448 | 0.330695 | 1.0302 | 0.999869 | 1.00192 | **24601.6** | 52.68 |
| 380 | 368549 | 21.759 | 1.10301 | 0.330695 | 1.1347 | 0.999430 | 1.00755 | **21244.0** | 61.01 |
| 650 | 356928 | 20.340 | 1.17994 | 0.330695 | 1.2491 | 0.998969 | 1.01238 | **18449.0** | 70.25 |
| 1400 | 339940 | 18.537 | 1.29470 | 0.330695 | 1.4459 | 0.998214 | 1.01861 | **14997.2** | 86.42 |
| 2460 | 321186 | 16.845 | 1.42477 | 0.330695 | 1.7143 | 0.997237 | 1.02452 | **11889.1** | 109.01 |

T_p(t) is the composed lunisolar precession period on the model’s ONE J2000 reading — 1,296,000/ψ̇ with p₀ = 1,296,000/T_p(J2000) = 50.2880 ″/yr, T_p(J2000) = 1,296,000/p_A on the IAU 2006 general precession input — `@essrt/physics/earth/precession-composed` built inside `deltat/deep-time.cjs`, one home: the hybrid precesses on it, the paleo-anchors gate checks the ψ̇ column; since plan 31 A its lunar term carries the Laplace-plane regime factor R(t) (`earth/laplace-plane`: the coupled spin–orbit precession inside the Laplace radius — 1 at J2000, more than 1 % only inside ~3.6 Ga). External readings for the ψ̇ column: IAU J2000 50.288 ″/yr (measured); Wu et al. 2024 at 650 Ma 67.64 ″/yr; Meyers & Malinverno 2018 at 1400 Ma 85.79 ± 2.72 ″/yr; Lantink et al. 2022 at 2460 Ma 108.6 ± 8.5 ″/yr (all three cyclostratigraphic inferences through an assumed astronomical model — theory-vs-inference, doc 99; the last two are gate rows `xiamaling-prec-1400` / `lantink-prec-2460`).
<!-- /generated:calcmap-tidal-clock -->

The of-date precession, by year (the hybrid's ε alongside, from the
one-source movement):

<!-- generated:calcmap-ofdate-precession -->
| year | **T_p (B) one-family (yr) — PUBLISHED** (`epoch.axialPrecessionYearsAtYear`, API/MCP) | p (B) (″/yr) | T_p composed (yr) — the deep-time clock, same J2000 anchor (the IAU p_A) | ε, hybrid (°) |
|---|---|---|---|---|
| -10000 | **26459.78** | 48.9800 | 25771.4 | 24.15890 |
| -2584 | **26253.47** | 49.3649 | 25771.5 | 23.98229 |
| -584 | **26058.52** | 49.7342 | 25771.5 | 23.76559 |
| 0 | **25995.70** | 49.8544 | 25771.6 | 23.69481 |
| 1246 | **25857.09** | 50.1216 | 25771.6 | 23.53705 |
| 2000 | **25771.58** | 50.2880 | 25771.6 | 23.43928 |
| 5000 | **25447.75** | 50.9279 | 25771.6 | 23.06397 |
| 10000 | **25110.54** | 51.6118 | 25771.7 | 22.65350 |
<!-- /generated:calcmap-ofdate-precession -->

## Chain 3 — the year lengths and the day

The J2000 year lengths are the IAU inputs on the SI day, and
the year lengths of date are the one-family route (chain 2.2 B) over the
kinematic day of date, the tidal chain's mean length of day.

### 3.1 The J2000 identities (model/derived-constants.js)

<!-- generated:calcmap-j2000-identities -->
| quantity | value | formula |
|---|---|---|
| **meanSolarYearDays** | 365.242190469 | DERIVED in one home: 1/T = 1/T_sid + p_A/(1,296,000″·365.25 d) — the beat of `yearLengthRef.siderealYear` and the IAU 2006 p_A per Julian year (`computeMeanTropicalYearJ2000Days`); the calendar's year axis (the former inputs are the record, doc 109 §23) |
| sidereal year (days, IAU) | 365.256363004 | `yearLengthRef.siderealYear` (astro-reference) |
| **LOD_mean** (the kinematic day ω₀, s) | 86400 | `yearLengthRef.solarDay` — the SI day |
| anomalistic year (days) | 365.259636543 | the one-family law of date at 2000 — the series' own apsidal rate 11.609 ″/yr on the sidereal year (the Simon 1994 mean element 365.259636 is a citation, 87 ms longer) |
| **p₀, the J2000 precession anchor** | 50.28796195 ″/yr (T_p = 25771.575 yr) | `earthOrbital.generalPrecessionJ2000_arcsecPerYr` — IAU 2006 p_A |
<!-- /generated:calcmap-j2000-identities -->

### 3.2 The year lengths of date — one family

| family | sidereal | tropical | anomalistic | code |
| --- | --- | --- | --- | --- |
| **(B) the one-family route** (`model.yearLengths`) — THE SCENE'S FAMILY: the rendered Sun integrates its tropical year and turns with its frame and apsidal line, and the scene-sampled gate (`tools/verify/scene-year-lengths.js`) pins the measured sidereal, tropical and anomalistic years to it within 30 ms | D6 λ̇ channel | 1/T_trop = 1/T_sid + p/(360°·365.25 d), p the hybrid's general-precession rate (broken angle, per Julian year) | 1/T_anom = 1/T_trop − ϖ̇_eq/(360°·365.25 d), ϖ̇_eq the movement's own year-over-year apsidal advance against the equinox (the scene's perihelion) | `earth/year-lengths.cjs` |
| the same years in DAYS of the epoch (`model.lengths.siderealYearDays` / `tropicalYearDays` / `anomalisticYearDays`; the browser's `*YearDaysOfDate`) | (B) ÷ the kinematic day of date | (B) ÷ the kinematic day of date | (B) ÷ the kinematic day of date (null beyond the one-family window) | `model/year-day-lengths.js` `dayLengthSeconds` |


<!-- generated:calcmap-year-lengths-of-date -->
| year | sid, days of the epoch (`lengths.siderealYearDays`) | **sid one-family (SI d) — published** | trop, days of the epoch (`lengths.tropicalYearDays`) | **trop one-family (SI d) — published** | anom, days of the epoch (`lengths.anomalisticYearDays`) | **anom one-family (SI d) — published** |
|---|---|---|---|---|---|---|
| -10000 | 365.257354 | 365.256350 | 365.243550 | 365.242546 | 365.260159 | 365.259156 |
| -2584 | 365.256698 | 365.256358 | 365.242785 | 365.242445 | 365.259818 | 365.259478 |
| -584 | 365.256551 | 365.256360 | 365.242534 | 365.242343 | 365.259740 | 365.259549 |
| 0 | 365.256508 | 365.256361 | 365.242458 | 365.242310 | 365.259720 | 365.259573 |
| 1246 | 365.256418 | 365.256362 | 365.242293 | 365.242236 | 365.259666 | 365.259610 |
| 2000 | 365.256363 | 365.256363 | 365.242190 | 365.242190 | 365.259637 | 365.259637 |
| 5000 | 365.256134 | 365.256366 | 365.241781 | 365.242014 | 365.259499 | 365.259731 |
| 10000 | 365.255706 | 365.256371 | 365.241160 | 365.241826 | 365.259297 | 365.259963 |
<!-- /generated:calcmap-year-lengths-of-date -->

### 3.3 The day lengths

| quantity | formula | code |
| --- | --- | --- |
| LOD kinematic of date | the tidal mean 2πI(t)/(L_EM − L_M) (chain 2.1 step 3) — exactly ω₀ = 86,400 s at J2000 | `model/year-day-lengths.js` `dayLengthSeconds`; `deltat/deep-time.cjs` `lodSecondsAtAge` |
| sidereal day | solar-year-seconds / (tropical-year-days + 1) | `model/one-source-movement.js` `siderealDaySeconds` |
| stellar day | sidereal day + the RA-projection term (solar-year/(days+1)/T_p(t)/(days+1))·cos ε — one extra rotation per precession turn, T_p(t) the composed lunisolar period | `model/one-source-movement.js` `stellarDaySeconds` |
| LOD with cycle corrections | tidal mean + the ΔT-stack cycle sum (Bond, Hallstatt, Jose5, Jose4 — fitted periods stated in years, amplitudes fitted) | `deltat/deep-time.cjs` `lodSecondsWithCorrectionsAtAge`; `deltat/cycles.cjs` |

<!-- generated:calcmap-day-lengths -->
| year | LOD kinematic of date = the Layer-0 tidal mean (s) | sidereal day (s) | stellar day (s) |
|---|---|---|---|
| -10000 | 86399.76257 | 86163.8568 | 86163.8651 |
| -2584 | 86399.91956 | 86164.0136 | 86164.0219 |
| -584 | 86399.95491 | 86164.0455 | 86164.0539 |
| 0 | 86399.96506 | 86164.0620 | 86164.0704 |
| 1246 | 86399.98674 | 86164.0853 | 86164.0936 |
| 2000 | 86400.00000 | 86164.0917 | 86164.1001 |
| 5000 | 86400.05509 | 86164.1432 | 86164.1516 |
| 10000 | 86400.15741 | 86164.2546 | 86164.2630 |
<!-- /generated:calcmap-day-lengths -->

## Chain 4 — the obliquity

One evaluator computes ε(t): the **hybrid** integrates one torque law on
the dynamical orbit plane of the N-body chain (zero fitted constants). The
engine places the Earth frame from the hybrid every frame.

### 4.1 The obliquity's readers — one surface

The published obliquity of date is the hybrid (4.3) on every path. In the
browser the geometry callers — the eclipse sub-solar point, the conjunction
tier, the shadow machinery's RA/Dec conversions, the apparent Moon's RA/Dec,
the RA-projection panel and the cardinal panel's solstice-obliquity row —
read `_sceneEpsTargetDeg`, which is the hybrid at every epoch (the series
loader rebuilds the one-source history and drops the ε samplers, so the
deep mode table serves only until the series lands). In the package the
one surface is `model.earth.obliquityDeg` (the API's earth route and
cross-validation curves, the registry's obliquity keys, the lunar
arguments' obliquity-rate term and the eclipse tier). The stellar day's RA
projection (chain 3.3) reads the hybrid's ε of date — `model/one-source-movement.js`
`raProjection`, the cosine of `oneSourceM.epsAt(year)` — not the J2000 input.

### 4.2 The scene's Earth frame — engine-placed

The scene's world frame is the J2000 ecliptic (`@essrt/physics`
`computeSceneWorldFrameJ2000`) and the engine PLACES the Earth frame every
update (`_applyEngineEarthFrame`, relative to the J2000 world frame
`computeSceneWorldFrameJ2000`): the axis is the hybrid's ŝ(t) on the ecliptic of
date; the perihelion pair hangs on Earth's pivot and is world-placed every
frame. The Sun's declination at the June solstice is the scene's ε.

### 4.3 The hybrid — one torque law on the dynamical orbit plane

| step | formula | code |
| --- | --- | --- |
| orbit normal n̂(t) | from Earth's ζ = sin(i/2)·e^{iΩ} modes (`nbody-deep-secular-modes.json`; era tier 8 terms, deep tier 16), JPL-seed anchored | `deep-orbital-history.cjs` `orbitNormal` |
| spin-axis law | dŝ/dt = α(t)·(ŝ·n̂)·(ŝ×n̂), RK4, unit-renormalised each step | `deriv`, `rk4` |
| the step | 5 yr inside ±50 kyr; beyond, the largest of 50, 25, 20, 10, 5, 4, 2, 1, 0.5, 0.25, 0.125, 0.0625, 0.03125 yr (`STEP_CANDIDATES`) giving 300 steps per precession period where T_p < 1,000 yr and 100 otherwise (`stepsPerCycle`), T_p read at the 1,000-yr cell's near edge; the fallback the smallest step; gated against a finer walk at the deep ages (doc 111 §1.29, §1.36) | `hStepAt`, `walkFrom` |
| the checkpoint bank | the continuous walk's exact ŝ every 250 kyr, every 5 kyr where the step ≤ 2 yr, plus the edge, −4,425 … +1,000 Myr; a runtime seats on the nearest recorded state on its near side and walks from it — nodes bit-identical to the full walk's (`test:sampler-purity` bank row) | `data/spin-axis-checkpoints.json` ← `tools/verify/spin-axis-bank.js --write`; `recordStates`, `build`'s `cover` |
| α(t) | ψ̇(t)/cos ε₀ × K_LUNI, ψ̇(t) = 2π/T_p(t) from the injected axial-precession evaluator — the composed lunisolar period `lunisolarPrecessionPeriodYearsAtAge` (chain 2.1 step 6; constant α when no evaluator is injected) | `alphaAtGeneral` (`alphaOfDate` / `alphaSecular`), `alphaAt` |
| K_LUNI | the self-anchor: a ±0.5-yr probe of the integrated equinox rate at J2000 is corrected onto the target 360°/T_p(J2000); a ratio ≈ 1 with no new constant | `K_LUNI` |
| ŝ(0) | built FROM n̂(0): tilt ε₀ (IAU 23.4392794°) about the equinox direction projected into the orbit plane — ε(J2000) ≡ ε₀ by construction, frame-invariant | `S0A` |
| ε(t) | acos(ŝ·n̂) | `sampleAt`; `tools/lib/deep-orbital-history.js` `epsDeg` |
| surfaces | banked series inside ±10 Myr, α(t)-coupled integration on the ζ tail beyond (α on the composed ψ̇(t), plan 06 D6); the scene's `_epsHybridSeriesAt`; the Node one-source movement (`createOneSourceMovement`) | `script.js` `_epsHybridSeriesAt`; `tools/lib/deep-orbital-history.js` `epsDeg` |

Inputs: ε₀ and T_p(J2000) only. There is ONE α reading,
<!--v:lunisolarTorqueConstantJ2000ArcsecPerYr-->54.811<!--/v--> ″/yr = the J2000 rate p₀ / cos ε₀ (p₀ = p_A; the registry's
`lunisolarTorqueConstantJ2000ArcsecPerYr`, the verdict artifact and the
hybrid's own K_LUNI target agree).

### 4.4 The obliquity beat — falsification leg 1

The pre-registered form is the beat **2π/(ψ̇(t) − |s₃|)** with s₃ the
dominant Earth ζ mode (the orbital side, dynamical under the measured solar
mass) and ψ̇(t) the spin precession. The registry keys `obliqBeat*Kyr` evaluate ψ̇(t) = 1,296,000/T_p(t)
with T_p(t) the composed lunisolar period on the J2000 anchor
(25,771.6 yr, the IAU 2006 p_A input; `lunisolarPrecessionPeriodYearsAtAge`, one home) — the
evaluator the hybrid's injection scales on, the tidal-clock table of 2.1
tabulates and the paleo-anchors gate rows `xiamaling-prec-1400` /
`lantink-prec-2460` read. The deep chain's tidal-mean year pair beats at
T_p(t) counted in sidereal years, + 1 (the 4.5 block asserts the identity
per row). The alternative
`obliqPrecScaled*Kyr` is the "obliquity period ∝ T_p" reading —
the J2000 beat held proportional to T_p(t), identical to the beat today —
carried for the discrimination.

### 4.5 Live values — the spreadsheet check

Obliquity by the three routes, ±50 kyr (La2004 on its 1-kyr grid; the
hybrid and the K law at the exact years):

<!-- generated:calcmap-obliquity-values -->
| year | ε hybrid (°) | ε La2004 (°) | hybrid − La2004 (″) |
|---|---|---|---|
| -48000 | 24.41106 | 24.41134 | -1 |
| -28000 | 22.23036 | 22.22990 | 2 |
| -20000 | 22.80514 | 22.80525 | -0 |
| -10000 | 24.15890 | 24.15921 | -1 |
| -2584 | 23.98229 | — | — |
| -584 | 23.76559 | — | — |
| 0 | 23.69481 | 23.69494 | -0 |
| 1246 | 23.53705 | — | — |
| 2000 | 23.43928 | 23.43929 | -0 |
| 5000 | 23.06397 | 23.06390 | 0 |
| 10000 | 22.65350 | 22.65342 | 0 |
| 20000 | 23.06276 | 23.06303 | -1 |
| 30000 | 23.90871 | 23.90927 | -2 |
| 50000 | 22.60696 | 22.60721 | -1 |

dε/dt at J2000 (″/cy): hybrid series -46.79 (the published ε) · IAU 2006 -46.84 · banked verdict integrations: era-tier ζ -48.00, full-tier ζ -38.91 (data/obliquity-hybrid-verdict.json).
α at J2000 (″/yr): p₀/cos ε₀ = 54.811 with p₀ = the IAU 2006 general precession p_A (the form the registry and the shipped hybrid use) · 54.811 in the verdict artifact (ψ̇ = the of-date beat 50.288 ″/yr) — the two J2000 precession readings of chain 2, finding 2.
Banked window rms vs La2004 (″), hybrid on the series / the same hybrid on the 18-mode table: ±13 kyr 50 / 530 · ±50 kyr 427 / 389 · ±130 kyr 488 / 381 · ±270 kyr 490 / 452 (era-tier ζ). La2004 is a THEORY reference, not an observation.
<!-- /generated:calcmap-obliquity-values -->

The beat at the deep anchors, both ψ̇ readings:

<!-- generated:calcmap-obliquity-beat -->
| age (Ma) | **T_p(t) = 1,296,000/ψ̇, the composed period (yr)** | the deep chain’s year beat T_sid/(T_sid − T_trop) — T_p counted in sidereal years, + 1 | ψ̇ (″/yr) | beat 2π/(ψ̇ − \|s₃\|) (kyr) — the SHIPPED `obliqBeat*Kyr` form | beat(J2000)·T_p(t)/T_p(J2000) (kyr) — "obliquity period ∝ T_p", `obliqPrecScaled*Kyr` |
|---|---|---|---|---|---|
| 0 | **25771.575** | 25772.126 | 50.288 | 41.22 | 41.22 |
| 380 | **21243.985** | 21246.116 | 61.006 | 30.74 | 33.98 |
| 650 | **18449.021** | 18451.930 | 70.248 | 25.22 | 29.51 |
| 1400 | **14997.219** | 15001.863 | 86.416 | 19.18 | 23.99 |
| 2460 | **11889.146** | 11895.380 | 109.007 | 14.38 | 19.02 |

s₃ = the dominant Earth ζ mode of data/nbody-deep-secular-modes.json = -18.8506 ″/yr (amplitude 0.00832); beat = 1,296,000/(ψ̇ᵢₙ − |s₃|) yr at an instant, ψ̇ᵢₙ the spin axis’s inertial rate; a RECORD sees the window mean of the pole rate with its of-date factors (createModel().lunisolar.spinAxisInertialRateMeanArcsecPerYr / obliquityPeriodRealizedYears — the obliquity lines ride the LR04-window mean, v23.0). ψ̇(t) is the composed lunisolar rate on the model’s one J2000 reading (T_p(J2000) = 25771.6 yr, 1,296,000/p_A on the IAU 2006 input). The third column is the deep chain’s tidal-mean year pair: its tropical year removes one equinox turn per T_p(t), so the pair’s beat is T_p(t) counted in sidereal years, + 1 (asserted per row). Registry keys `obliqBeatJ2000Kyr`/`obliqBeat1400MaKyr`/`obliqBeat2460MaKyr` are the fifth column; `obliqPrecScaled*Kyr` is the sixth, the pure precession-scaling alternative "obliquity period ∝ T_p" — the J2000 beat held proportional to T_p(t), identical to the beat today and the discriminated alternative at depth (D8 iii).
<!-- /generated:calcmap-obliquity-beat -->

## Chain 5 — the cardinal points and the clock

The four events of the year — March equinox (VE), June solstice (SS),
September equinox (AE), December solstice (WS) — and the record of the
phase counter every comb read (deleted, 5.1). **Plan 06 R1:** the absolute event instants
are the APPARENT crossings of the one certified Sun (`createModel().cardinal`
— Newton on λ_apparent = 0/90/180/270, aberration and the leading nutation
terms derived; the Sun's mean longitude integrates the one-source tropical
year, chain 1.1). The former device, the **frozen era clock**
(`createCardinalModel`, the §10 derived form in §5.2 below — DELETED with
its coefficients at plan 09 step 7a; §5.2 and §5.5 are its record), returned
event JDs from fitted coefficients frozen at the last spin-and-tides-side fit
(the fitters are retired, git 16d7c87f). THE
OBSERVATION-CLASS VERDICT (plan 06 I1, `tools/verify/sun-vs-horizons.js`
against JPL Horizons' own crossings over ±3000 yr, TT): the shipped instants
sit <!--v:cardinalVsHorizonsMeanMin-->−1.02<!--/v--> min from Horizons on average (sd <!--v:cardinalVsHorizonsSdMin-->0.90<!--/v--> min), within
a minute in 1000–3000 (<!--v:cardinalVsHorizonsMeanP1000Min-->−0.82<!--/v--> / <!--v:cardinalVsHorizonsMeanP2000Min-->0.38<!--/v--> min) and about two minutes early in
the ancient era (<!--v:cardinalVsHorizonsMeanM1000Min-->−1.82<!--/v--> min at −1000..0, <!--v:cardinalVsHorizonsMeanM2000Min-->−1.49<!--/v--> min at −2000..−1000) — the
size of the difference between two equinoxes of date: the model's (within
<!--v:equinoxVsVondrakMaxAbsArcsec-->7.9<!--/v-->″ of Vondrák et al. 2011 over the span, §2.3) and Horizons' own of-date
frame (IAU76/80, a long-term model beyond ±200 yr from 2000). The
retired device sat hours from the same reference (4.5 h at 0 AD, 6.5 d at
−10000). The **one-source cardinal structure** (`createCardinalStructure`)
returns the equation-of-centre layer — per-point year lengths, crossing
offsets, the e(t)-spread, the anomalistic year — from the N-body movement's
own e(t) and ϖ(t) with zero fitted constants; it deliberately carries no
absolute dates. The scene's panel rows are a third path (5.4).

### 5.1–5.2 The frozen era clock and its counter — the record

The cardinal instants ride the certified Sun (5.3–5.5); the fitted cardinal
clock that preceded them — its phase counter, its §10 derived form and the
coefficients' coupling to the parameter set they shipped with — is the record
of [doc 109 §23.2–23.3](109-model-nbody-engine.md).


### 5.3 The one-source cardinal structure — zero fitted constants

| step | formula | inputs | code |
|---|---|---|---|
| crossing offset Δt_X | −(T_mean/360°)·EoC(M_X), M_X ≈ λ_X − (ϖ(t) + 180°) − EoC(M_X) (one fixed-point pass; the +180° is the Sun's geocentric perigee — the missing half-turn once swapped VE↔AE, SS↔WS in TYPE) | e(t), ϖ(t) from the one-source sampler; T_mean(t) in SI seconds (a days-of-date year hides ~2,400 s of LOD-vs-SI bias at −300 kyr) | `cardinal/one-source-structure.cjs` `eocOffsetSeconds` |
| year length T_X | T_mean(y + ½) + Δt_X(y + 1) − Δt_X(y) — the exact DIFFERENCE form, never rate × span | step 1 | `yearLengthSeconds` |
| D6 correction | T_X × the planetary λ̇ ratio (≡ 1 at J2000) — year LENGTHS only; offsets and spreads stay raw | the λ̇ channel | `year-lengths.cjs` `createYearLengths` (the λ̇ channel's `correctedYearSeconds`) |
| anomalistic year | T_mean(y + ½)·360/(360 − Δϖ_yr), Δϖ_yr the year-over-year advance of ϖ relative to the equinox (climatic precession) — no equation of centre at perihelion by definition | ϖ(t) | `anomalisticYearSeconds` |
| spread | T_X − T_mean, ∝ e(t): ±48 s at e = 0.0167, ±138 s at e = 0.050, phased by perihelion's passage of each cardinal point | — | 140–150 |

Validated against the banked CSV: bias ~1 s / rms ~101 s on the year
lengths (the residual is the ecliptic-plane planetary-precession term the
closed form does not carry).

### 5.4 The scene's panel — one source

| condition | dates and RA | year length | code |
|---|---|---|---|
| every epoch (plan 06 R4c) | the ONE home `createModel().cardinal.jdNearUT`, seeded at the displayed calendar year's midpoint; RA from `cardinal.raDeg` | the interval to the next crossing, `jdNearUT(seed + one tropical year) − jd` | `script.js` (the cardinal panel's `cpM.jdNearUT`); `computeSolsticeJD` / `computeSolsticeYearLength` delegate to `cardinal.jd` / `cardinal.yearLengthDays` |
| the former fit instrument | `solsticeForYear` — the Step 6a scene measurement the retired coefficients were fitted to; kept as an instrument | — | `script.js` `solsticeForYear` |

Before R4c the panel re-solved the events on the rendered scene, seeded by
the frozen device's JD and bridged to its adjusted anchors; the device and
both anchor sets are deleted (plan 09 step 7a).

### 5.5 Live values — the spreadsheet check

The retired device's last-render constants and its June-solstice decomposition — the static tables that stood here — are archived out of the tree; the device and its coefficients were deleted at plan 09 step 7a and the record is [doc 109 §23.2–23.3](109-model-nbody-engine.md). The shipped `cardinal.jd` is the apparent crossing of the one Sun.


The four events and the year lengths (live, generated):

<!-- generated:calcmap-cardinal-events -->
| year | VE | SS | AE | WS | SS→SS interval (d) | `yearLengthDays(SS)` (d, the crossing interval — the same quantity since R1) | mean of four (d) | one-family mean tropical year (s) | e |
|---|---|---|---|---|---|---|---|---|---|
| -10000 | -10000 03-19 12:23 | -10000 06-16 06:27 | -10000 09-13 14:45 | -10000 12-16 11:59 | 365.244463 | 365.244463 | 365.243550 | 31556957.03 | 0.01964 |
| -2584 | -2584 03-21 18:03 | -2584 06-23 22:08 | -2584 09-22 04:19 | -2584 12-19 16:16 | 365.243971 | 365.243971 | 365.242785 | 31556947.70 | 0.01835 |
| -584 | -584 03-21 04:51 | -584 06-23 08:32 | -584 09-23 08:01 | -584 12-20 20:20 | 365.241888 | 365.241888 | 365.242534 | 31556938.72 | 0.01771 |
| 0 | 0 03-20 15:54 | 0 06-22 15:02 | 0 09-23 01:49 | 0 12-20 18:26 | 365.243681 | 365.243681 | 365.242458 | 31556935.80 | 0.01750 |
| 1246 | 1246 03-20 13:54 | 1246 06-21 20:44 | 1246 09-23 03:40 | 1246 12-21 11:33 | 365.240505 | 365.240505 | 365.242293 | 31556929.30 | 0.01702 |
| 2000 | 2000 03-20 07:35 | 2000 06-21 01:48 | 2000 09-22 17:28 | 2000 12-21 13:37 | 365.242708 | 365.242708 | 365.242190 | 31556925.25 | 0.01671 |
| 5000 | 5000 03-20 08:45 | 5000 06-18 19:07 | 5000 09-20 11:54 | 5000 12-21 15:35 | 365.247245 | 365.247245 | 365.241781 | 31556909.69 | 0.01534 |
| 10000 | 10000 03-16 15:10 | 10000 06-13 23:44 | 10000 09-12 15:24 | 10000 12-14 22:21 | 365.239352 | 365.239352 | 365.241160 | 31556893.07 | 0.01262 |

Dates on the proleptic Gregorian calendar from the TRUE-UT JD of the APPARENT crossing of the one Sun (the finder-axis root minus the deltaTStart bridge); the `year` argument is the calendar year of the event. The single-year intervals carry nutation and the short-period terms (they match Meeus ch. 27's successive instants to seconds); the mean tropical year is the one-family column.
<!-- /generated:calcmap-cardinal-events -->

The e(t)-spread by both devices, the anomalistic year, the RA:

<!-- generated:calcmap-cardinal-spread -->
| year | crossing intervals: T_X − mean (s) VE · SS · AE · WS | one-source structure: T_X − mean (s) VE · SS · AE · WS | structure anomalistic year (s) | RA of VE (°) — the target by construction since R1 | e |
|---|---|---|---|---|---|
| -10000 | 393.8 · 78.9 · -350.7 · 28.1 | 7.8 · 55.1 · -6.2 · -56.7 | 31558391.04 | 0.0000 | 0.01964 |
| -2584 | 351.0 · 102.4 · 390.1 · -68.8 | -48.1 · -25.2 · 47.2 · 26.1 | 31558418.93 | 0.0000 | 0.01835 |
| 0 | 39.6 · 105.6 · 28.3 · 171.8 | -15.0 · -50.5 · 16.0 · 49.4 | 31558427.08 | 0.0000 | 0.01750 |
| 2000 | 401.8 · 44.7 · -736.9 · -276.3 | 16.0 · -48.6 · -14.9 · 47.6 | 31558432.60 | 0.0000 | 0.01671 |
| 5000 | 224.6 · 472.1 · -185.6 · -135.2 | 44.2 · -15.0 · -45.0 · 15.8 | 31558440.80 | 0.0000 | 0.01534 |
| 10000 | 215.8 · -156.2 · -729.6 · -342.3 | 12.7 · 37.7 · -12.2 · -38.2 | 31558460.80 | 0.0000 | 0.01262 |

The shipped RA is the target longitude by construction (the one-source movement); the retired device's RA formula and its constants are the record, doc 109 §23.
<!-- /generated:calcmap-cardinal-spread -->

## Chain 6 — the planets' spin channel

The Earth channel (chain 2.3) composes ψ̇ from the solar and lunar torques
on the recession history. Chain 6 is the same question for the seven
planets: the precession constant from each planet's OWN quadrupole and spin
with its regular satellites, on the model's OWN orbit and orbit-plane
history. Engine: the orbital dynamics engine's chain and ζ tables + the
cited spin inputs.

### 6.1 The formula and its inputs

| step | formula | inputs | code |
|---|---|---|---|
| precession constant | α = (3/2)(n²/ω)(1 − e²)^(−3/2)·(J₂ + q)/(λ + l) | J₂ at its reference radius, λ = C/MR², ω from the signed IAU rotation rate (`astro-reference.json` `planetSpinPhysical`); n = 2π√((1 + μ)/a³) and e from the chain's J2000 anchor elements | `packages/physics/src/planets/spin-channel.cjs` `computePlanetPrecessionConstant` |
| satellite terms | q = ½Σ(m_i/M)(a_i/R)², l = Σ(m_i/M)(a_i/R)²(n_i/ω) | satellite GM and mean orbits (JPL SSD), M = the DE440 system GM minus the satellites; a_i at the same reference radius as J₂ | same |
| the spin | dŝ/dt = α(ŝ·n̂)(ŝ×n̂), ŝ(J2000) = the IAU pole × sign(ω) | the planet's deep ζ table anchored at the chain's J2000 plane; the IAU J2000 pole (ecliptic J2000 via ε₀) | `createPlanetSpinChannel` (RK4; the step clamp(T₀/300, 100 yr, 2000 yr), T₀ the planet's J2000 precession period; ±10 Myr) |
| obliquity, rate, period | ε(t) = acos(ŝ·n̂); ψ̇ = −α cos ε(t); T = 2π/\|ψ̇\| | — | `obliquityDegAtYear`, `spinPrecessionRateArcsecPerYrAtYear`, `axialPrecessionPeriodYearsJ2000` |

Type: α and the J2000 rate are **B** (present-epoch); the band is a **C**
window statement over ±1 Myr. The moment of inertia's class travels with
the row: spin-inferred (a closure), gravity-constrained (a prediction),
interior-model (unmeasured).

### 6.2 Live values — the spreadsheet check

<!-- generated:calcmap-planet-spin -->
| planet | λ = C/MR² (class) | q | l | α ″/yr | ε₀ derived ° | ψ̇₀ ″/yr | T₀ yr | band ±1 Myr ° |
|---|---|---|---|---|---|---|---|---|
| mercury | 0.346 (spin-inferred) | 0.00e+0 | 0.00e+0 | 834.6774 | 0.034 | Cassini-locked (node rate) | — | — |
| venus | 0.337 (spin-inferred) | 0.00e+0 | 0.00e+0 | 44.6713 | 177.362 | 44.6240 | 29,043 | 177.23–178.52 |
| mars | 0.3644 (spin-inferred) | 1.17e-7 | 4.93e-7 | 8.3985 | 25.192 | -7.5997 | 170,532 | 13.12–34.56 |
| jupiter | 0.26393 (gravity-constrained) | 3.03e-2 | 2.63e-3 | 2.6497 | 3.120 | -2.6457 | 489,843 | 2.59–3.93 |
| saturn | 0.2181 (gravity-constrained) | 5.43e-2 | 2.82e-3 | 0.8625 | 26.731 | -0.7703 | 1,682,466 | 26.39–28.53 |
| uranus | 0.225 (interior-model) | 1.61e-2 | 2.44e-3 | 0.0466 | 97.770 | 0.0063 | 205,646,752 | 95.82–98.04 |
| neptune | 0.23 (interior-model) | 2.07e-2 | -4.68e-3 | 0.0139 | 27.848 | -0.0123 | 105,623,757 | 26.47–28.02 |
<!-- /generated:calcmap-planet-spin -->

### 6.3 Findings from this chain (to act on)

1. **Rate against rate.** A precession constant α is not a pole rate; the
   observable is ψ̇ = −α cos ε. A first comparison of α with Saturn's
   long-term pole rate read "+34 %" where rate-vs-rate reads +11 % at the
   gravity-constrained C/MR² and within 7 % inside the Ward–Hamilton band.
2. **The pole is the evaluated IAU expression, not its constant term.** The
   2015 Mars model writes the pole as a precession-cone centre plus a 1.59°
   circle; its constant terms alone put the obliquity at 23.9° against the
   IAU 25.19°. Neptune's constants are the mean pole (the channel's start),
   0.5° from the instantaneous tilt through the Triton nutation.
3. **Closures are not tests.** Where C/MR² was inferred from the measured
   precession (Mars, Venus, Mercury), reproducing the rate verifies the
   formula and the model's own a, e, n — not the moment. The predictions
   are Jupiter and Saturn.
