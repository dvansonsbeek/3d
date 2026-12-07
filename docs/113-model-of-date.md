---
docVersion: 1.0
modelVersion: v27.21
coefficients: sha256:2f3adeea10c60a99
status: current
---

# The model of date: every time-dependent quantity, the law that moves it, and the order of the reads

The constants reference (doc 20) lists what the model takes in; the calculation map (doc 110) traces each published quantity to its formula and value. This document is the third view: **what moves with time, by which law, reading what.** Its subject is the set of functions whose name carries an epoch — `…AtYear(year)` on the engine year, `…AtAge(tMa)` on the age in millions of years before J2000, `…AtJD(jd)` on a Julian Day — the naming rule that separates a quantity of date from a J2000 constant. Every table below is written by `tools/docs/render-model-of-date.mjs` from the package's own source: the function, its home, the axis it reads, the of-date functions its body reads (the edges of the derivation graph), the law in the code's own words (its doc line), and the window it declares. Nothing in a table is typed; `npm run docs:tables` fails when the code and this page part.

How to read a row. `meanAuAtAge(tMa)` in the deep-time chain reads `massLossScaledLinearAtAge`: the astronomical unit of date is the J2000 value scaled by the solar-mass law on the age — so the AU depends on the age, the age on the engine year through the time axis, and nothing else. `lodSecondsAtAge` reads `moiFactorAtAge` and `moonDistanceMetresAtAge ⇐ distanceMetresAtAge`: the day of date is the Earth's moment of inertia and the Moon's distance from the cited history, the second name injected through the chain's wiring (the `⇐` names the function that fills it). A row marked "→ age (bridged)" is a year-function that converts its year to an age through the one converter before reading an age-function; a crossing without the converter would be flagged in the time-axis chapter.

The document's order is the model's: the time axis first, because every other function reads one of its axes; then the chain modules in the order the composed model consumes them; then the composer's slices in their composition order, with the seven forward bindings that are the only exceptions to that order; last the measures the map is built on, including the count of functions still without a doc line — a ratchet to be driven to zero in the code, never hidden here.

## 1. The time axis

Every read runs on one of three axes, and a label is not an age (doc 111 §1.36–1.37). The **engine year** is the decimal year the scene and the API navigate; the **TT instant** is its Julian Day on Terrestrial Time; **UT** is TT minus ΔT, the clock that counts solar days, bridged by a Newton solve on the instant it lands on; the **age** is millions of years before J2000 = 2000.0, the one anchor of every deep read (doc 111 §1.53). The calendar is the civil calendar on UT everywhere. The converters below are the only places an axis changes; a function that reads another axis goes through them, and the renderer marks each such bridge.

<!-- generated:doc113-time-axis -->
**`phase/deep-calendar.cjs`** — `createDeepCalendar`
**`time/calendar.cjs`** — `GREGORIAN_START` (The first Gregorian calendar day, as a calendar date.) · `GREGORIAN_START_JD` (The first Gregorian calendar day, as a JD (00:00 UT).) · `calendarToJD` (Calendar date → Julian Day (Meeus 7.1). The calendar is decided by the date itself: Julian before 1582-10-15, Gregorian from it on.) · `jdToCalendar` (Julian Day → calendar date (Meeus ch. 7 inverse).) · `jdToDecimalYear` (Julian Day → decimal year: the year plus the elapsed fraction of that calendar year (Julian or Gregorian leap rule as the date's calendar has it).) · `dayFractionToHMS` (The day fraction as hours, minutes and whole seconds (floored, as the browser's date strings always did).) · `julianCalendarToJD` (Proleptic JULIAN calendar date → Julian Day, no reform: the convention the NASA eclipse canons and the Babylonian/Greek record tables use for every pre-1582 dat) · `jdToJulianCalendar` (Julian Day → proleptic JULIAN calendar date, no reform (the inverse of `julianCalendarToJD`; the NASA-convention diagnostics' printer).)
**`time/navigable-domain.cjs`** — `NAVIGABLE_PAST_YEARS` (THE NAVIGABLE DOMAIN — ONE home (doc 111 §1.33, §1.36).) · `NAVIGABLE_FUTURE_YEARS` · `DEEP_TIER_GRID_YEARS` (The grid of the one-source sampler's deep tier, years.) · `deepTierWalkSpanYears` (The one-source sampler's deep tier (its 5-kyr grid): how far a read at `tYears` (years from 2000, negative = past) has the spin walk built, in years from 2000 ()

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `jdAtYear(year)` | `phase/deep-calendar.cjs:304` | year | — | *— no doc line —* | null outside its span |
| `yearAtJD(jd)` | `phase/deep-calendar.cjs:322` | JD | — | *— no doc line —* | null outside its span |

The bridges: 19 year- or JD-functions read an age-function through the one converter (`yearToTMa` / `tMaToYear`, the age in Myr before J2000 = 2000.0 — §1.53); each is marked "→ age (bridged)" in its tier's table. Crossings WITHOUT the converter: 0.
<!-- /generated:doc113-time-axis -->

## 2. The deep-time chain — the solar-mass law and the Earth–Moon history

Two cited histories drive everything deep. The **solar-mass history** (the Sun's mass loss, a linear fraction per year at the shipped rate) scales every heliocentric distance and period: the AU of date is the J2000 AU on that law, the planets' semi-major axes ride it with their N-body drift (doc 111 §1.12), and the 405-kyr eccentricity family follows 405.6 kyr / μ^1.262 — the falsification criterion's third leg. The **Earth–Moon history** is Farhat, Laskar & Boué 2022's distance and the cited mean obliquity (doc 99, plan 12): the Moon's distance of date is that table interpolated, its slope the tidal term of the LOD rate, and the day of date is the Earth's angular momentum budget on it, LOD = 2π·I(t) / (L_EM(t) − L_Moon(t)). The year lengths of date and the mass chain's of-date reads sit in the same tier because they read these two histories and nothing deeper.

<!-- generated:doc113-tier-deep -->
| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `planetaryRelAtYear(year)` | `earth/sidereal-year-channel.cjs:75` | year | — | The planetary λ̇ ratio to J2000 (1 outside the banked span). | — |
| `meanObliquityDegAtAge(tMa)` | `earth/mean-obliquity-history.cjs:77` | age | — | *— no doc line —* | null outside its span |
| `siderealYearSecondsAtYear(year)` | `earth/sidereal-year-channel.cjs:77` | year | — | The sidereal year of date, SI seconds. @param {number} year | — |
| `cosRatioAtAge(tMa)` | `earth/mean-obliquity-history.cjs:87` | age | `meanObliquityDegAtAge` | cos ε̄(t)/cos ε̄(0) — the factor the precession RATE of date carries on the precession constant. | — |
| `ratioAtAge(tMa)` | `deltat/moon-distance-history.cjs:90` | age | — | *— no doc line —* | null outside its span |
| `lodSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:97` | age | `moiFactorAtAge ⇐ earthMoiFactorAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | Layer 1/2 mean LOD: LOD = 2π·I(t) / (L_EM(t) − L_moon(t)). | null outside its span |
| `ratioSlopePerMaAtAge(tMa)` | `deltat/moon-distance-history.cjs:99` | age | — | *— no doc line —* | null outside its span |
| `distanceMetresAtAge(tMa)` | `deltat/moon-distance-history.cjs:108` | age | `ratioAtAge` | *— no doc line —* | — |
| `slopeMetresPerMaAtAge(tMa)` | `deltat/moon-distance-history.cjs:109` | age | `ratioSlopePerMaAtAge` | *— no doc line —* | — |
| `lodHoursAtAge(t_Ma)` | `deltat/deep-time.cjs:115` | age | `lodSecondsAtAge` | *— no doc line —* | — |
| `axialPrecessionYearsAtYear(y)` | `earth/year-lengths.cjs:129` | year | — | Axial precession period of date (equinox regression beat), JULIAN years. | — |
| `perihelionPrecessionYearsAtYear(y)` | `earth/year-lengths.cjs:131` | year | — | Perihelion (apsidal-vs-equinox) precession period of date, JULIAN years. | — |
| `inclinationPrecessionYearsAtYear(y)` | `earth/year-lengths.cjs:133` | year | — | Apsidal precession period of date vs the fixed stars, JULIAN years (hypersensitive: ±1 s ↔ ≈400 yr; the identifier keeps the historical "inclination" name). | — |
| `lunisolarPrecessionRateArcsecPerYrAtAge(t_Ma)` | `deltat/deep-time.cjs:143` | age | `composedRateArcsecPerYrAtAge` | THE PRECESSION RATE OF DATE ψ̇(t), ″/yr — the constant's scaling p₀·[ω/ω₀]·[f_S + (1 − f_S)(a₀/a_M)³] × cos ε̄(t)/cos ε̄(0), ε̄ the cited mean obliquity (its fa | — |
| `lunisolarPrecessionPeriodYearsAtAge(t_Ma)` | `deltat/deep-time.cjs:151` | age | `composedPeriodYearsAtAge` | The mean lunisolar precession period T_p(t), years — 1,296,000/ψ̇(t) on the rate of date; 25,771.6 at J2000 (the model's one J2000 precession reading, S5). | — |
| `lunisolarTorqueRateArcsecPerYrAtAge(t_Ma)` | `deltat/deep-time.cjs:159` | age | `torqueRateArcsecPerYrAtAge` | THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — the spin and torque scaling alone, α(t)·cos ε̄₀. | — |
| `lunisolarTorquePeriodYearsAtAge(t_Ma)` | `deltat/deep-time.cjs:163` | age | `torquePeriodYearsAtAge` | 1,296,000/the torque rate, years. @param {number} t_Ma @returns {number\|null} | — |
| `precessionObliquityFactorAtAge(t_Ma)` | `deltat/deep-time.cjs:168` | age | `obliquityFactorAtAge` | cos ε̄(t)/cos ε̄(0) — the rate's obliquity factor (1 at J2000; 1 when no history is injected). | — |
| `siderealYearSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:174` | age | — | Sidereal year seconds (Kepler under linear mass loss, dT/T = −2 dM/M). | — |
| `earthMoiFactorAtAge(tMa)` | `deltat/deep-time-chain.js:182` | age | — | Exact-argument memo (pure dedupe, not a grid); the pin bypasses it. | — |
| `j2RatioAtYear(year)` | `deltat/deep-time-chain.js:193` | year | — | J₂(t)/J₂₀ of the GIA channel at a calendar year — PURE in year. | — |
| `tropicalYearSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:193` | age | `lodSecondsAtAge` | Tropical year of date, seconds — the sidereal year less the equinox's own motion over one year: one turn per the composed lunisolar precession period T_p(t), 1/ | — |
| `tropicalYearDaysAtAge(t_Ma)` | `deltat/deep-time.cjs:207` | age | `tropicalYearSecondsAtAge` | *— no doc line —* | — |
| `yearInDaysAtAge(t_Ma)` | `deltat/deep-time.cjs:213` | age | `solarDaySecondsAtAge`, `tropicalYearSecondsAtAge` | *— no doc line —* | null outside its span |
| `iEarthAtAge(tMa)` | `deltat/deep-time-chain.js:219` | age | `earthMoiFactorAtAge` | *— no doc line —* | — |
| `solarDaySecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:229` | age | `eclipticLodCorrectionSecondsAtAge`, `lodSecondsAtAge` | The mean SOLAR day of date, seconds: the kinematic mean LOD plus the ecliptic missing-motion term below — the day the UT clock counts. | null outside its span |
| `eclipticLodCorrectionSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:248` | age | `lodSecondsAtAge`, `tropicalYearDaysAtAge` | The solar day's "ecliptic missing motion" correction, seconds: the mean solar day is counted against the Sun on the ECLIPTIC, whose plane turns on the invariabl | null outside its span |
| `deltaTRawIntegrandAtAge(tau)` | `deltat/deep-time.cjs:274` | age | `lodSecondsAtAge` | The raw ΔT integrand at an age: seconds of ΔT per Myr of TT. | — |
| `lunarRegimeFactorAtAge(tMa)` | `deltat/deep-time-chain.js:301` | age | `regimeFactorAtAge` | the Laplace-plane regime factor on the lunar term (built below, after the month chain | — |
| `lunarRegimeFactorAtAge(tMa)` | `deltat/deep-time-chain.js:312` | age | `regimeFactorAtAge` | *— no doc line —* | — |
| `deltaTRawSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:321` | age | — | RAW ΔT integral relative to J2000 (0 at t = 0 by convention) — the cumulative table above plus the partial cell, WITHOUT the cycle corrections. | — |
| `meanLodSecondsAtAge(tMa)` | `deltat/deep-time-chain.js:330` | age | `lodSecondsAtAge` | *— no doc line —* | — |
| `meanSiderealYearSecondsAtAge(tMa)` | `deltat/deep-time-chain.js:332` | age | `siderealYearSecondsAtAge` | *— no doc line —* | — |
| `meanLunisolarPrecessionPeriodYearsAtAge(tMa)` | `deltat/deep-time-chain.js:334` | age | `lunisolarPrecessionPeriodYearsAtAge` | *— no doc line —* | — |
| `lodSecondsWithCorrectionsAtAge(t_Ma)` | `deltat/deep-time.cjs:348` | age | `lodSecondsAtAge` | Layer 3/4 LOD: tidal mean + the gated cycle δLOD sum. | null outside its span |
| `alphaOfDate(t)` | `earth/deep-orbital-history.cjs:359` | of date | — | *— no doc line —* | — |
| `dLodDtDecompositionAtAge(t_Ma)` | `deltat/deep-time.cjs:366` | age | `lodSecondsAtAge`, `moiFactorAtAge ⇐ earthMoiFactorAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge`, `moonDistanceSlopeMetresPerMaAtAge ⇐ slopeMetresPerMaAtAge` | dLOD/dt driver decomposition, ms/century per channel. | null outside its span |
| `meanDeltaTSecondsAtAge(tMa)` | `deltat/deep-time-chain.js:404` | age | — | ΔT in SI seconds at age tMa, RELATIVE TO J2000 (0 at tMa = 0); the raw Simpson integral plus the post-integration terms the flags switch, added one by one in th | — |
| `meanAuAtAge(tMa)` | `deltat/deep-time-chain.js:445` | age | `massLossScaledLinearAtAge` | *— no doc line —* | — |
| `meanPlanetSemiMajorAxisAtAge(planetName, tMa)` | `deltat/deep-time-chain.js:448` | age | `massLossScaledLinearAtAge`, `meanAuAtAge` | *— no doc line —* | null outside its span |
| `meanSiderealDayAtAge(tMa)` | `deltat/deep-time-chain.js:457` | age | `meanLodSecondsAtAge`, `meanLunisolarPrecessionPeriodYearsAtAge`, `meanSiderealYearSecondsAtAge` | *— no doc line —* | null outside its span |
| `meanStellarDayAtAge(tMa)` | `deltat/deep-time-chain.js:465` | age | `meanLodSecondsAtAge`, `meanSiderealYearSecondsAtAge` | The browser's form: no projection of the precession offset. | null outside its span |
| `meanStellarDayProjectedAtAge(tMa)` | `deltat/deep-time-chain.js:472` | age | `meanLodSecondsAtAge`, `meanLunisolarPrecessionPeriodYearsAtAge`, `meanSiderealDayAtAge`, `meanSiderealYearSecondsAtAge` | The Node twin's form: the precession offset projected onto the equator. | null outside its span |
| `meanPlanetOrbitalPeriodAtAge(tMa, periodJ2000Seconds)` | `deltat/deep-time-chain.js:552` | age | `driver2PeriodSecondsAtAge` | *— no doc line —* | — |
| `meanEarthPlanetSynodicPeriodAtAge(tMa, periodJ2000Seconds)` | `deltat/deep-time-chain.js:554` | age | `driver2PeriodSecondsAtAge`, `meanSiderealYearSecondsAtAge` | *— no doc line —* | — |

45 functions in 7 modules: `deltat/deep-time-chain.js`, `deltat/deep-time.cjs`, `deltat/moon-distance-history.cjs`, `earth/deep-orbital-history.cjs`, `earth/mean-obliquity-history.cjs`, `earth/sidereal-year-channel.cjs`, `earth/year-lengths.cjs`.
<!-- /generated:doc113-tier-deep -->

## 3. The precession clock, the Laplace regime and the frame of date

The axial precession is the composed lunisolar rate ψ̇(t) = [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M(t))³·R(t)] × cos ε̄(t)/cos ε̄(0) on the cited history (CLAUDE.md, the falsification criterion's first leg): p₀ the IAU 2006 p_A, the bracket the precession constant's scaling, the cosine what makes it the rate (doc 111 §1.26), R(t) the Laplace-plane regime factor — the coupled spin–orbit precession inside the Laplace radius, 1 at J2000 (doc 111 §1.42). The frame of date is the ecliptic and equinox the clock produces; the obliquity's drawn value beyond the hybrid's ±10 Myr follows the API's rule (doc 111 §1.44).

<!-- generated:doc113-tier-precession -->
| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `computeEarthFrameOfDate(sample)` | `earth/frame-of-date.cjs:88` | of date | — | The Earth frame of date from a one-source sample, unit vectors in the J2000 ecliptic frame: `n` the ecliptic pole of date, `g` the equinox of date, `s` the spin | — |
| `lunarTorqueFactorAtAge(tMa)` | `earth/precession-composed.cjs:114` | age | `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | *— no doc line —* | — |
| `torqueTermAtAge(tMa)` | `earth/precession-composed.cjs:125` | age | `lunarTorqueFactorAtAge` | The torque term f_S + (1 − f_S)·(a₀/a_M)³·R — the bracket of the composed precession rate (deltat/deep-time.cjs; layer0 spells the SAME operations, the layer0 g | null outside its span |
| `obliquityFactorAtAge(tMa)` | `earth/precession-composed.cjs:135` | age | — | *— no doc line —* | — |
| `torqueRateArcsecPerYrAtAge(tMa)` | `earth/precession-composed.cjs:140` | age | `lodSecondsAtAge`, `torqueTermAtAge` | THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] = α(t)·cos ε̄₀. | null outside its span |
| `torquePeriodYearsAtAge(tMa)` | `earth/precession-composed.cjs:147` | age | `torqueRateArcsecPerYrAtAge` | *— no doc line —* | — |
| `composedRateArcsecPerYrAtAge(tMa)` | `earth/precession-composed.cjs:155` | age | `obliquityFactorAtAge`, `torqueRateArcsecPerYrAtAge` | THE PRECESSION RATE OF DATE ψ̇(t), ″/yr — the constant × cos ε̄(t)/cos ε̄(0): the published rate (T_p(t) = 1,296,000/ψ̇, the obliquity beat, the tropical year o | null outside its span |
| `composedPeriodYearsAtAge(tMa)` | `earth/precession-composed.cjs:162` | age | `composedRateArcsecPerYrAtAge` | *— no doc line —* | — |
| `composedRateRatioAtAge(tMa)` | `earth/precession-composed.cjs:171` | age | `composedRateArcsecPerYrAtAge` | ψ̇(t)/ψ̇₀ — the factor a consumer scales ITS OWN certified J2000 anchor by (since S5 p₀ and the hybrids' anchor are the same derived value, 25,771.4 yr; the rat | — |
| `composedRateArcsecPerYrAtYear(year)` | `earth/precession-composed.cjs:178` | year → age (bridged) | `composedRateArcsecPerYrAtAge` | *— no doc line —* | — |
| `composedPeriodYearsAtYear(year)` | `earth/precession-composed.cjs:179` | year → age (bridged) | `composedPeriodYearsAtAge` | *— no doc line —* | — |
| `spinRatioAtAge(tMa)` | `earth/laplace-plane.cjs:207` | age | `lodSecondsAtAge` | ω(t)/ω₀ on the conservation LOD. @param {number} tMa @returns {number\|null} | — |
| `earthJ2AtAge(tMa)` | `earth/laplace-plane.cjs:212` | age | `spinRatioAtAge` | The hydrostatic oblateness of date J₂(t) = J₂₀ (ω/ω₀)². | — |
| `laplaceRadiusMetresAtAge(tMa)` | `earth/laplace-plane.cjs:217` | age | `spinRatioAtAge` | r_L(t), metres — r_L⁵ = J₂(t) R² a_p³ (M_E/M_S)(1 − e²)^{3/2}. | — |
| `freeInclinationDegAtAge(tMa, …)` | `earth/laplace-plane.cjs:223` | age | `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The free inclination to the Laplace plane, degrees: sin i_L = sin i₀ (a/a₀)^{−κ}; ≡ i₀ at J2000. | null outside its span |
| `freeInclinationBandDegAtAge(tMa)` | `earth/laplace-plane.cjs:231` | age | `freeInclinationDegAtAge` | The band's other edge (κ = 1/4). @param {number} tMa @returns {number\|null} | — |
| `coupledStateAtAge(tMa)` | `earth/laplace-plane.cjs:240` | age | `freeInclinationDegAtAge`, `iEarthAtAge`, `lodSecondsAtAge`, `lunarNodeSolarPeriodSecondsAtAge ⇐ nodePrecessionSolarSecondsAtAge`, `lunarPerigeeSolarPeriodSecondsAtAge ⇐ perigeePrecessionSolarSecondsAtAge`, `meanObliquityDegAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | THE DIRECT SOLVE — the coupled uniformly precessing state at an age; null out of the histories' domain. | null outside its span |
| `solarRingCoefficientAtAge(tMa)` | `earth/laplace-plane.cjs:322` | age | `lunarNodeSolarPeriodSecondsAtAge ⇐ nodePrecessionSolarSecondsAtAge` | The solar coefficient of the ring, live: the month chain's solar node form (modulation and all), 1/cos i₀. | — |
| `solarPerigeeRateAtAge(tMa)` | `earth/laplace-plane.cjs:327` | age | `lunarPerigeeSolarPeriodSecondsAtAge ⇐ perigeePrecessionSolarSecondsAtAge` | The perigee's solar term, live. @param {number} tMa @returns {number\|null} rad/yr | — |
| `regimeFactorAtAge(tMa)` | `earth/laplace-plane.cjs:407` | age | — | R(t) — the lunar term's regime factor, ≡ 1 at J2000. | — |
| `regimeFactorDirectAtAge(tMa)` | `earth/laplace-plane.cjs:412` | age | `coupledStateAtAge` | R(t) by the direct solve alone (the gate's table-vs-solve row). | — |
| `laplaceTiltFromEclipticDegAtAge(tMa)` | `earth/laplace-plane.cjs:417` | age | — | The Laplace plane's tilt from the ECLIPTIC, degrees (the lunar orbit's mean plane of date). | — |
| `laplaceTiltFromEquatorDegAtAge(tMa)` | `earth/laplace-plane.cjs:422` | age | `laplaceTiltFromEclipticDegAtAge`, `meanObliquityDegAtAge` | The Laplace plane's tilt from the EQUATOR, degrees: ε̄ − θ. | — |
| `testParticleTiltFromEquatorDegAtAge(tMa)` | `earth/laplace-plane.cjs:427` | age | `laplaceRadiusMetresAtAge`, `meanObliquityDegAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The test-particle closed form on the same inputs (the gate's limit row). | — |
| `rigidLockRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:432` | age | `coupledStateAtAge` | The rigid-lock bound Ω = (α_S L_s + β_S L_M) cos ε̄/(L_s + L_M), rad/yr (valid where a ≪ r_L; the gate's limit row). | null outside its span |
| `nodeEigenRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:439` | age | `coupledStateAtAge` | The node's eigen-rate about the Laplace pole by the direct solve, rad/yr. | — |
| `nodeRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:445` | age | `freeInclinationDegAtAge`, `solarRingCoefficientAtAge` | The orbit's node rate of date, rad/yr: the table's eigen-ratio × the LIVE solar coefficient × cos i_L. | — |
| `nodePeriodSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:454` | age | `nodeRateRadPerYrAtAge` | The lunar node's precession period of date, seconds — the J2000 period × the rate ratio (exact at the anchor). | null outside its span |
| `perigeeRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:462` | age | `solarPerigeeRateAtAge` | The perigee's in-plane rate of date, rad/yr: the table's J₂ part + the LIVE solar term. | — |
| `perigeePeriodSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:470` | age | `perigeeRateRadPerYrAtAge` | The lunar perigee's precession period of date, seconds (exact at the anchor). | null outside its span |
| `nodePeriodDirectSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:478` | age | `coupledStateAtAge`, `nodeRateRadPerYrAtAge` | The node and perigee periods by the direct solve alone (the gate's table-vs-solve rows). | null outside its span |
| `perigeePeriodDirectSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:485` | age | `coupledStateAtAge`, `perigeeRateRadPerYrAtAge` | *— no doc line —* | null outside its span |

32 functions in 3 modules: `earth/frame-of-date.cjs`, `earth/laplace-plane.cjs`, `earth/precession-composed.cjs`.
<!-- /generated:doc113-tier-precession -->

## 4. ΔT of date — the stack, the swing and the GIA channel

ΔT = TT − UT is the integral of the day's excess over 86,400 s: the kinematic trend from the deep-time chain, the GIA channel as the lagged response to the ice history (its sign measured, doc 111 §1.59), the four millennial harmonics fitted jointly on the Stephenson 2016 residual, and the Core-mantle swing — one impulse kick through the core eigenmode's damped response (doc 104). The eclipses are the test of this clock, never its fit.

<!-- generated:doc113-tier-deltat -->
*No of-date function in this tier's modules (`deltat/cycles.cjs`, `deltat/gia-channel.cjs`, `deltat/stack.cjs`).*
<!-- /generated:doc113-tier-deltat -->

## 5. The Moon of date

The lunar months of date are the month chain on the Earth–Moon history and the solar-mass law (the sidereal month from the distance, the synodic from the year of date); the mean plane of date is the Laplace plane the Moon's node precesses about (doc 111 §1.43); the axial tilt of date is the Cassini state — the equilibrium of Peale 1969's and Ward 1975's relation on the regime's rates, hydrostatic in the early figure (doc 111 §1.49); the solar-perturbation scales carry Meeus's series' small parameters at the epoch they were fitted, re-scaled by their arguments (doc 111 §1.45).

<!-- generated:doc113-tier-moon -->
| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `distanceKmAtAge(tMa)` | `moon/month-chain.cjs:95` | age | `distanceMetresAtAge` | *— no doc line —* | — |
| `composeEclipticOfDate(lonDeg, latDeg, tiltAnchorDeg, tiltShape)` | `moon/plane-of-date.cjs:101` | of date | — | *— no doc line —* | — |
| `solarDeltaAKmAtAge(tMa, aApparentKm)` | `moon/month-chain.cjs:103` | age | `meanLodSecondsAtAge`, `meanSiderealYearSecondsAtAge` | Solar Δa correction (km) for the Moon's apparent semi-major axis (doc 24). | null outside its span |
| `distanceCorrectedKmAtAge(tMa)` | `moon/month-chain.cjs:113` | age | `distanceKmAtAge`, `solarDeltaAKmAtAge` | Kepler-effective distance in km (a_apparent + solar Δa). | null outside its span |
| `rawAtAge(tMa, …)` | `moon/cassini-state.cjs:121` | age | `freeInclinationBandDegAtAge`, `freeInclinationDegAtAge`, `lunarNodePeriodSecondsAtAge ⇐ meanLunarNodePrecessionAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The equation's four states at an age under a reading; null out of the histories. | null outside its span |
| `siderealMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:122` | age | `distanceCorrectedKmAtAge` | Sidereal month in seconds (Kepler on the corrected a). | null outside its span |
| `synodicMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:130` | age | `meanSiderealYearSecondsAtAge`, `siderealMonthSecondsAtAge` | Synodic month in seconds (Moon–Sun alignment beat). | null outside its span |
| `tropicalMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:140` | age | `meanSiderealYearSecondsAtAge`, `precessionPeriodYearsAtAge ⇐ meanLunisolarPrecessionPeriodYearsAtAge`, `siderealMonthSecondsAtAge` | Tropical month in seconds (equinox-referenced): the sidereal month less the equinox's own motion over one month — one turn per the precession period of date T_p | null outside its span |
| `perigeePrecessionSolarSecondsAtAge(tMa)` | `moon/month-chain.cjs:155` | age | `meanSiderealYearSecondsAtAge`, `siderealMonthSecondsAtAge` | The SOLAR perigee precession period in seconds — Brouwer–Clemence m² scaling × e_E-channel modulation (the factored law: period = invariant mean / rate modulati | null outside its span |
| `nodePrecessionSolarSecondsAtAge(tMa)` | `moon/month-chain.cjs:168` | age | `meanSiderealYearSecondsAtAge`, `siderealMonthSecondsAtAge` | The SOLAR node precession period in seconds (the same form). | null outside its span |
| `stateAtAge(tMa, …)` | `moon/cassini-state.cjs:171` | age | `rawAtAge` | The Moon's Cassini state of date under a reading: the occupied state (1 before the transition, 2 after), θ (signed from the Laplace pole), the obliquity to the | null outside its span |
| `perigeePrecessionSecondsAtAge(tMa)` | `moon/month-chain.cjs:182` | age | `perigeePeriodSecondsAtAge`, `perigeePrecessionSolarSecondsAtAge` | The PUBLISHED perigee precession period of date: the Laplace regime's (the oblateness term of date plus the solar term) when injected, else the solar form. | — |
| `nodePrecessionSecondsAtAge(tMa)` | `moon/month-chain.cjs:187` | age | `nodePeriodSecondsAtAge`, `nodePrecessionSolarSecondsAtAge` | The PUBLISHED node precession period of date (same rule). | — |
| `bandAtAge(tMa)` | `moon/cassini-state.cjs:193` | age | `stateAtAge` | The band at an age: the shipped reading and the three others (κ = 1/4; a_h = 21 R⊕; both), with their min and max of \|ε\|, and the frozen reading's state for the | — |
| `anomalisticMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:194` | age | `perigeePrecessionSecondsAtAge`, `siderealMonthSecondsAtAge` | Anomalistic month in seconds (perigee-to-perigee). | null outside its span |
| `nodalMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:203` | age | `nodePrecessionSecondsAtAge`, `siderealMonthSecondsAtAge` | Nodal (draconic) month in seconds. | null outside its span |
| `apsidalMeetsNodalSecondsAtAge(tMa)` | `moon/month-chain.cjs:212` | age | `anomalisticMonthSecondsAtAge`, `nodalMonthSecondsAtAge` | Beat of the anomalistic and nodal months. | null outside its span |
| `lunarLevelingSecondsAtAge(tMa)` | `moon/month-chain.cjs:221` | age | `nodePrecessionSecondsAtAge`, `perigeePrecessionSecondsAtAge` | Beat of the nodal and apsidal precessions. | null outside its span |

18 functions in 3 modules: `moon/cassini-state.cjs`, `moon/month-chain.cjs`, `moon/plane-of-date.cjs`.
<!-- /generated:doc113-tier-moon -->

## 6. The planets of date

The planets ride the N-body Keplerian chain: one cited J2000 state and the DE440 masses, their elements of date the banked secular series (doc 109), their semi-major axes and periods the solar-mass law composed with the body's constant-GM drift (doc 111 §1.12). The spin channel reads the same elements for the planets' rotation of date.

<!-- generated:doc113-tier-planets -->
| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `massLossScaledLinearAtAge(tMa, valueJ2000, massLossFracPerYear)` | `planets/orbit-chain.cjs:24` | age | — | *— no doc line —* | — |
| `driver2PeriodSecondsAtAge(tMa, periodJ2000Seconds, massLossFracPerYear)` | `planets/orbit-chain.cjs:33` | age | — | *— no doc line —* | — |
| `computePlanetElementsAtYear(year, planetChain, allChains)` | `planets/keplerian-chain.cjs:168` | year | — | Elements-of-date for one planet. | clamped to the domain |
| `obliquityDegAtYear(year)` | `planets/spin-channel.cjs:326` | year | — | obliquity to the planet's own orbit of date, degrees (angular-momentum sense: Venus ≈ 177°, Uranus ≈ 98°); null beyond ±10 Myr @param {number} year | null outside its span |
| `spinPrecessionRateArcsecPerYrAtYear(year)` | `planets/spin-channel.cjs:339` | year | `obliquityDegAtYear` | the pole's precession rate about the orbit normal of date, ″/yr — the spin equation's own rate, ψ̇ = −α cos ε(t), exact at the instant (the orbit plane's own pr | null outside its span |
| `orbitNormalEclipticJ2000AtYear(year)` | `planets/spin-channel.cjs:361` | year | — | the planet's orbit normal of date n̂(t), a unit vector in the J2000 ecliptic (the ζ table at the chain's anchor) @param {number} year | — |
| `spinAxisEclipticJ2000AtYear(year)` | `planets/spin-channel.cjs:371` | year | — | the spin axis of date ŝ(t), a unit vector in the J2000 ecliptic in the angular-momentum sense (Venus and Uranus point south of their orbits): the integrated pol | null outside its span |

7 functions in 3 modules: `planets/keplerian-chain.cjs`, `planets/orbit-chain.cjs`, `planets/spin-channel.cjs`.
<!-- /generated:doc113-tier-planets -->

## 7. The eclipses of date

The eclipse formula of date agrees with the finders to the UT Julian Day's ulp at depth; its instant is the clock's grain, every leash in the axis's unit (doc 111 §1.46).

<!-- generated:doc113-tier-eclipse -->
| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `sunMeanLongitudeDegAtJD(jdUT)` | `eclipse/besselian.cjs:142` | JD | — | the mean Sun's tropical longitude at the UT JD — read at the ENGINE year of the instant (deps.yearFromJD) | — |
| `recurrencesOfDate(P, opts)` | `eclipse/formula.cjs:229` | of date | — | The recurrences of date — for every month count n ≤ maxN the nearest count k of the second period (the node: half-integer allowed — a cycle closing at the oppos | — |

2 functions in 2 modules: `eclipse/besselian.cjs`, `eclipse/formula.cjs`.
<!-- /generated:doc113-tier-eclipse -->

## 8. The sky of date

The named stars are integrated on their Galactic orbits (Reid et al. 2019's frame), every integration clamped at the handover to the statistical sky (doc 111 §1.48).

<!-- generated:doc113-tier-sky -->
| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `galacticTurnRadAtYear(year)` | `sky/galactic-frame.cjs:88` | year | — | The turn of the Galactic frame against the inertial sky since J2000, in radians about the north Galactic pole (negative: clockwise seen from the pole), at an en | — |
| `galactocentricPositionAtYear(e, year)` | `sky/galactic-orbits.cjs:230` | year | — | A body's inertial Galactocentric position (pc) at an engine year — t counted from ITS OWN epoch. | — |
| `heliocentricGalacticAtYear(star, sun, year)` | `sky/galactic-orbits.cjs:238` | year | `galactocentricPositionAtYear` | The heliocentric Galactic vector (pc) of a star at an engine year, in the inertial frame of today's Galactic axes (X toward the centre, Y l = 90°, Z north): the | — |
| `integratedStateAtYear(state0, epochYear, year, …)` | `sky/galactic-orbits.cjs:328` | year | — | A single body's integrated inertial position at a year from its epoch state, on the deterministic schedule (the nodes rebuilt from the epoch each call — the gat | — |
| `sunHeightPcAtYear(year)` | `sky/galactic-orbits.cjs:342` | year | — | The Sun's height above the Galactic plane at an engine year (pc, north positive): the harmonic vertical motion of the model's potential from the J2000 state — z | — |
| `milkyWayLatitudeShiftDegAtYear(year)` | `sky/galactic-orbits.cjs:358` | year | `sunHeightPcAtYear` | *— no doc line —* | — |

6 functions in 2 modules: `sky/galactic-frame.cjs`, `sky/galactic-orbits.cjs`.
<!-- /generated:doc113-tier-sky -->

## 9. The composed model — the slices in composition order

`createModel()` runs these slices in dependency order on one shared context (plan 15); a quantity is found by its slice's file name. Each sub-table lists the slice's own of-date functions; a slice with none exposes J2000 constants or reads the earlier slices.

<!-- generated:doc113-model-slices -->
### `derived-constants`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `deep-time-chain`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `earth-scalars`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `year-day-lengths` — fills a forward binding

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `one-source-movement` — fills a forward binding

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `obliquityBeatYearsAtYear(year)` | `model/one-source-movement.js:178` | year → age (bridged) | `lunisolarPrecessionRateArcsecPerYrAtAge` | THE OBLIQUITY BEAT OF DATE, years — 2π/(ψ̇ᵢₙ(t) − \|s₃\|): the spin axis's INERTIAL rate of date (the self-anchored lunisolar rate the hybrid integrates ŝ on) aga | — |

### `moon-epoch`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `delta-t`

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `meanDeltaTSecondsAtAge(tMa)` | `model/delta-t.js:18` | age | `deltaTRawSecondsAtAge` | *— no doc line —* | — |

### `planet-records`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `planet-spin-channel`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `planet-elements-of-date`

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `assemblePlanetElementsOfDate(ctx)` | `model/planet-elements-of-date.js:13` | of date | `computePlanetElementsAtYear` | *— no doc line —* | — |

### `inv-plane-elements`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `time-axis`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `lunar-theory`

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `mcApsidalOfDate(a, b)` | `model/lunar-theory.js:98` | of date | — | *— no doc line —* | — |
| `mcNodalOfDate(a, b)` | `model/lunar-theory.js:103` | of date | — | *— no doc line —* | — |
| `frameworkDeltaTSecondsAtJD(jd)` | `model/lunar-theory.js:220` | JD → age (bridged) | `meanDeltaTSecondsAtAge` | *— no doc line —* | — |

### `sun-mean-longitude` — fills a forward binding

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `sun-and-eclipses`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `published-periods` — fills a forward binding

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `publishedAxialPrecessionYearsAtYear(year)` | `model/published-periods.js:18` | year → age (bridged) | `axialPrecessionYearsAtYear`, `lunisolarPrecessionPeriodYearsAtAge` | *— no doc line —* | — |
| `publishedTropicalYearSecondsAtYear(year)` | `model/published-periods.js:24` | year → age (bridged) | `tropicalYearSecondsAtAge`, `tropicalYearSecondsAtYear ⇐ publishedTropicalYearSecondsAtYear` | *— no doc line —* | — |
| `publishedSiderealYearSecondsAtYear(year)` | `model/published-periods.js:31` | year → age (bridged) | `siderealYearSecondsAtAge`, `siderealYearSecondsAtYear` | The published sidereal year of date, SI seconds — the one-family λ̇ channel inside the window, the mass-loss law beyond (plan 09: the `lengths` surface's days r | — |

### `cardinal-instants` — fills a forward binding

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `surface`

| function | home | axis | reads | the law, in the code's words | window |
|---|---|---|---|---|---|
| `lodSecondsAtYear(year)` | `model/surface.js:97` | year → age (bridged) | `lodSecondsAtAge` | The Layer-2 mean day of date — the tidal + GIA base the deep-time law | — |
| `lodRealSecondsAtYear(year)` | `model/surface.js:101` | year | — | LOD_real of date — the Layer-4 observable (the simulator's Solar Day, | — |
| `alphaAtYear(year)` | `model/surface.js:102` | year → age (bridged) | `earthMoiFactorAtAge` | *— no doc line —* | — |
| `moonDistanceKmAtYear(year)` | `model/surface.js:103` | year | — | *— no doc line —* | — |
| `siderealYearSecondsAtYear(year)` | `model/surface.js:106` | year | — | D6: OF-DATE — mass-loss law / the banked planetary λ̇ ratio | — |
| `meanPeriodYearsAtYear(year)` | `model/surface.js:134` | year → age (bridged) | `lunisolarPrecessionPeriodYearsAtAge` | The mean lunisolar precession period T_p(t), years — 1,296,000/the precession RATE of date (25,771.6 at J2000): THE published deep-time clock. | — |
| `meanRateArcsecPerYrAtYear(year)` | `model/surface.js:136` | year → age (bridged) | `lunisolarPrecessionRateArcsecPerYrAtAge` | THE PRECESSION RATE OF DATE ψ̇(t) = [ω/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] × cos ε̄(t)/cos ε̄(0), ″/yr — the constant's scaling on the spin and the lunar torque t | — |
| `torqueRateArcsecPerYrAtYear(year)` | `model/surface.js:138` | year → age (bridged) | `lunisolarTorqueRateArcsecPerYrAtAge` | THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — the spin and torque scaling alone (the hybrid obliquity integration's integrand: its ow | — |
| `torquePeriodYearsAtYear(year)` | `model/surface.js:140` | year → age (bridged) | `lunisolarTorquePeriodYearsAtAge` | 1,296,000/the torque rate, years. @param {number} year @returns {number} | — |
| `precessionObliquityFactorAtYear(year)` | `model/surface.js:142` | year → age (bridged) | `precessionObliquityFactorAtAge` | cos ε̄(t)/cos ε̄(0) — the rate of date's obliquity factor on the constant (1 at J2000; 1.0075 at the Devonian, 1.0245 at 2.46 Ga). | — |
| `meanObliquityCitedDegAtYear(year)` | `model/surface.js:144` | year → age (bridged) | `meanObliquityCitedDegAtAge ⇐ meanObliquityDegAtAge` | THE CITED MEAN OBLIQUITY OF DATE ε̄(t), degrees — Farhat et al. | — |
| `solarTorqueFactorOfDateAtYear(year)` | `model/surface.js:150` | year | — | THE PRECESSION OF DATE — the solar-torque factor 1 + f_S·([(1 − e²)/(1 − e₀²)]^(−3/2) − 1) at the eccentricity of date (1 at J2000; +3.2·10⁻⁴ on the million-yea | — |
| `ellipticityRatioOfDateAtYear(year)` | `model/surface.js:152` | year | — | THE PRECESSION OF DATE — J₂(t)/J₂₀, the oblateness of date from the GIA channel (ψ̇ ∝ J₂; 1 at J2000, bounded ±5·10⁻⁴; dJ₂/dt at J2000 = the observed satellite | — |
| `lunarTorqueFactorAtYear(year)` | `model/surface.js:154` | year → age (bridged) | `lunarTorqueFactorAtAge` | (a₀/a_M(t))³ — the lunar torque's growth on the recession history. | — |
| `torqueTermAtYear(year)` | `model/surface.js:156` | year → age (bridged) | `precessionTorqueTermAtAge ⇐ torqueTermAtAge` | f_S + (1 − f_S)(a₀/a_M)³ — the torque term of the composed precession rate. | — |
| `spinAxisInertialRateArcsecPerYrAtYear(year)` | `model/surface.js:168` | year → age (bridged) | `lunisolarPrecessionRateArcsecPerYrAtAge` | THE SPIN AXIS'S INERTIAL PRECESSION RATE OF DATE, ″/yr — the composed rate scaled by the hybrid's self-anchor factor (the inertial-to-general ratio at J2000, th | — |
| `apsidalPeriodYearsAtYear(year)` | `model/surface.js:191` | year | `inclinationPrecessionYearsAtYear` | The apsidal (perihelion vs the stars) period of date, JULIAN years — the ONE movement's own apsidal rate (the scene's perihelion; anom/(anom − sid) of the one f | — |
| `apsidalPerPrecessionAtYear(year)` | `model/surface.js:193` | year | `inclinationPrecessionYearsAtYear`, `publishedAxialPrecessionYearsAtYear` | T_aps(t) / T_p(t) — the apsidal period in of-date precession periods (4.33 at J2000, a reading; 0.84 … 9.9 across ±26 kyr, measured); null beyond the published | null outside its span |
| `periOfDatePeriodYearsAtYear(year)` | `model/surface.js:198` | year | `inclinationPrecessionYearsAtYear`, `publishedAxialPrecessionYearsAtYear` | T_peri(t) = 1/(1/T_p + 1/T_aps) — the perihelion-of-date period (equinox precession + inertial perihelion motion, frame arithmetic at every epoch), JULIAN years | null outside its span |
| `periOfDatePerPrecessionAtYear(year)` | `model/surface.js:204` | year | `inclinationPrecessionYearsAtYear`, `publishedAxialPrecessionYearsAtYear` | T_peri(t) / T_p(t) (0.812 at J2000 — the J2000 reading); null beyond the published window. | null outside its span |
| `distanceKmAtYear(year)` | `model/surface.js:314` | year | — | *— no doc line —* | — |
| `axialTiltAtYear(year)` | `model/surface.js:322` | year → age (bridged) | `bandAtAge`, `stateAtAge` | PLAN 31 B — the Moon's axial tilt OF DATE: the Cassini state on the regime of date (ONE home | null outside its span |
| `lonDegAtJD(jd)` | `model/surface.js:346` | JD | — | The apparent-position chain (truncated Meeus Ch. 47 series on | — |
| `betaDegAtJD(jd)` | `model/surface.js:347` | JD | — | *— no doc line —* | — |
| `distanceKmAtJD(jd)` | `model/surface.js:348` | JD | — | *— no doc line —* | — |
| `sunLonDegAtJD(jd)` | `model/surface.js:357` | JD | — | *— no doc line —* | — |
| `sunLonCompletedDegAtJD(jd)` | `model/surface.js:369` | JD | — | The COMPLETED tier Sun (K8b follow-up, owner-approved injection): | — |
| `sunApparentLonDegAtJD(jdUT)` | `model/surface.js:373` | JD | — | The APPARENT Sun (completed geometric − the derived aberration constant + the leading nutation terms on the model's own arguments) — the quantity Horizons' obse | — |
| `umbraGroundAtJD(jd)` | `model/surface.js:402` | JD | — | 20.3g location tier (see eclipse/besselian.cjs): | — |
| `gmstDegAtJD(jdUT)` | `model/surface.js:404` | JD | — | THE ONE GMST — mean sidereal time at Greenwich, degrees, at a UT JD (eclipse/besselian.cjs computeGmstDeg; the observer tier's hour angle). | — |
| `shadowRadiiAtJD(jdUT)` | `model/surface.js:408` | JD | — | The shadow cone's radii on the fundamental plane at JD(UT): the Besselian l₁/l₂ in km (the umbra signed, <0 total), γ and the Moon's geocentric distance — the s | — |
<!-- /generated:doc113-model-slices -->

## 10. The forward bindings

<!-- generated:doc113-bindings -->
| binding | owner | read by |
|---|---|---|
| `certifiedAxialPrecessionJ2000Years` | `year-day-lengths` | deep-time-chain |
| `yearLengthsM` | `one-source-movement` | year-day-lengths |
| `sunMeanLongitudeDegAt` | `sun-and-eclipses` | lunar-theory (the arguments' Sun) |
| `publishedAxialPrecessionYearsAtYear` | `published-periods` | lunar-theory (the dynamical rate of date) |
| `publishedSiderealYearSecondsAtYear` | `published-periods` | year-day-lengths |
| `sunAberrationArcsecAt` | `cardinal-instants` | sun-and-eclipses (the besselian's apparent Sun) |

6 forward bindings: what an early slice reads at call time from a later one; the composer fills each as its owner returns, so the slice order above is the dependency order and these are its only exceptions.
<!-- /generated:doc113-bindings -->

## 11. The measures this map is built on

<!-- generated:doc113-measures -->
| measure | value |
|---|---|
| of-date function definitions (distinct names) | 152 (149) |
| by axis | age 87 · year 46 · of date 7 · JD 12 |
| by form | const 33 · property 44 · function 74 · const (conditional) 1 |
| aliases | 1 |
| edges (an of-date body reading an of-date name) | 154 |
| names read from a deps parameter, resolved through their wiring | 10 |
| names read and wired nowhere | 0 |
| one name defined in two files | 2 — `meanDeltaTSecondsAtAge` (deltat/deep-time-chain.js, model/delta-t.js); `siderealYearSecondsAtYear` (earth/sidereal-year-channel.cjs, model/surface.js) |
| year/JD-functions reading an age-function | 19 (bridged 19, unbridged 0) |
| functions without a doc line (the ratchet — driven to zero in the code, never hidden here) | 46 of 152 |
| functions declaring a window | 46 |
| modules with of-date functions and no tier | 0 |
| parse failures | 0 |
<!-- /generated:doc113-measures -->
