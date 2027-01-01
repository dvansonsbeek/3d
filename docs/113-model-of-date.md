---
docVersion: 1.0
modelVersion: v35.0
coefficients: sha256:f958c725d0b22916
status: current
---

# The model of date: every time-dependent quantity, the law that moves it, and the order of the reads

The constants reference (doc 20) lists what the model takes in; the calculation map (doc 110) traces each published quantity to its formula and value. This document is the third view: **what moves with time, by which law, reading what.** Its subject is the set of functions whose name carries an epoch — `…AtYear(year)` on the engine year, `…AtAge(tMa)` on the age in millions of years before J2000, `…AtJD(jd)` on a Julian Day — the naming rule that separates a quantity of date from a J2000 constant. Every table below is written by `tools/docs/render-model-of-date.mjs` from the package's own source: the function, its home, the axis it reads, the of-date functions its body reads (the edges of the derivation graph), the law in the code's own words (its doc line), and the window it declares. Nothing in a table is typed; `npm run docs:tables` fails when the code and this page part.

How to read a row. `meanAuAtAge(tMa)` in the deep-time chain reads `massLossScaledLinearAtAge`: the astronomical unit of date is the J2000 value scaled by the solar-mass law on the age — so the AU depends on the age, the age on the engine year through the time axis, and nothing else. `lodSecondsAtAge` reads `moiFactorAtAge` and `moonDistanceMetresAtAge ⇐ distanceMetresAtAge`: the day of date is the Earth's moment of inertia and the Moon's distance from the cited history, the second name injected through the chain's wiring (the `⇐` names the function that fills it). A row marked "→ age (bridged)" is a year-function that converts its year to an age through the one converter before reading an age-function; a crossing without the converter would be flagged in the time-axis chapter. The last column is the function's live value at fixed epochs on its axis — the engine years 2000, −10,000 and −1,000,000; the ages 0, 100, 400 and 2,460 Ma; the Julian Days of J2000 and of −1000 CE — evaluated through `createModel()` and the deep-time chain by name; a function the model does not expose by name, or one that needs more than its epoch, says so instead. The walk-throughs of §12 render eight headline quantities as the graph's own path from the root function to the leaves, with those values at every step.

The document's order is the model's: the time axis first, because every other function reads one of its axes; then the chain modules in the order the composed model consumes them; then the composer's slices in their composition order, with the seven forward bindings that are the only exceptions to that order; last the measures the map is built on, including the count of functions still without a doc line — a ratchet to be driven to zero in the code, never hidden here.

## 1. The time axis

Every read runs on one of three axes, and a label is not an age (doc 111 §1.36–1.37). The **engine year** is the decimal year the scene and the API navigate; the **TT instant** is its Julian Day on Terrestrial Time; **UT** is TT minus ΔT, the clock that counts solar days, bridged by a Newton solve on the instant it lands on; the **age** is millions of years before J2000 = 2000.0, the one anchor of every deep read (doc 111 §1.53). The calendar is the civil calendar on UT everywhere. The converters below are the only places an axis changes; a function that reads another axis goes through them, and the renderer marks each such bridge.

<!-- generated:doc113-time-axis -->
**`phase/deep-calendar.cjs`** — `createDeepCalendar`
**`time/calendar.cjs`** — `GREGORIAN_START` (The first Gregorian calendar day, as a calendar date.) · `GREGORIAN_START_JD` (The first Gregorian calendar day, as a JD (00:00 UT).) · `calendarToJD` (Calendar date → Julian Day (Meeus 7.1). The calendar is decided by the date itself: Julian before 1582-10-15, Gregorian from it on.) · `jdToCalendar` (Julian Day → calendar date (Meeus ch. 7 inverse).) · `jdToDecimalYear` (Julian Day → decimal year: the year plus the elapsed fraction of that calendar year (Julian or Gregorian leap rule as the date's calendar has it).) · `dayFractionToHMS` (The day fraction as hours, minutes and whole seconds (floored, as the browser's date strings always did).) · `julianCalendarToJD` (Proleptic JULIAN calendar date → Julian Day, no reform: the convention the NASA eclipse canons and the Babylonian/Greek record tables use for every pre-1582 dat) · `jdToJulianCalendar` (Julian Day → proleptic JULIAN calendar date, no reform (the inverse of `julianCalendarToJD`; the NASA-convention diagnostics' printer).)
**`time/navigable-domain.cjs`** — `NAVIGABLE_PAST_YEARS` (THE NAVIGABLE DOMAIN — ONE home (doc 111 §1.33, §1.36).) · `NAVIGABLE_FUTURE_YEARS` · `DEEP_TIER_GRID_YEARS` (The grid of the one-source sampler's deep tier, years.) · `deepTierWalkSpanYears` (The one-source sampler's deep tier (its 5-kyr grid): how far a read at `tYears` (years from 2000, negative = past) has the spin walk built, in years from 2000 ()

| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `jdAtYear(year)` | `phase/deep-calendar.cjs:304` | year | — | the Julian Day of a year of date | null outside its span | *not exposed by name* |
| `yearAtJD(jd)` | `phase/deep-calendar.cjs:322` | JD | — | the year of date — the exact inverse of jdAtYear | null outside its span | *not exposed by name* |

The bridges: 21 year- or JD-functions read an age-function through the one converter (`yearToTMa` / `tMaToYear`, the age in Myr before J2000 = 2000.0 — §1.53); each is marked "→ age (bridged)" in its tier's table. Crossings WITHOUT the converter: 0.
<!-- /generated:doc113-time-axis -->

## 2. The deep-time chain — the solar-mass law and the Earth–Moon history

Two cited histories drive everything deep. The **solar-mass history** (the Sun's mass loss, a linear fraction per year at the shipped rate) scales every heliocentric distance and period: the AU of date is the J2000 AU on that law, the planets' semi-major axes ride it with their N-body drift (doc 111 §1.12), and the 405-kyr eccentricity family follows 405.6 kyr / μ^1.262 — the falsification criterion's third leg. The **Earth–Moon history** is Farhat, Laskar & Boué 2022's distance and the cited mean obliquity (doc 99, plan 12): the Moon's distance of date is that table interpolated, its slope the tidal term of the LOD rate, and the day of date is the Earth's angular momentum budget on it, LOD = 2π·I(t) / (L_EM(t) − L_Moon(t)). The year lengths of date and the mass chain's of-date reads sit in the same tier because they read these two histories and nothing deeper.

<!-- generated:doc113-tier-deep -->
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `tropicalYearSiDaysAtYear(year)` | `earth/year-day-counts.cjs:48` | year | `tropicalYearSecondsAtYear ⇐ publishedTropicalYearSecondsAtYear` | The tropical year of date in SI days of exactly 86,400 s — the published year in seconds over the SI day (the IAU convention; not the day of date). | — | *not exposed by name* |
| `tropicalYearLodRealDaysAtYear(year)` | `earth/year-day-counts.cjs:50` | year | `lodRealSecondsAtYear`, `tropicalYearSecondsAtYear ⇐ publishedTropicalYearSecondsAtYear` | The tropical year of date in solar days OF DATE — the published year in seconds over LOD_real, the count the rock record keeps (365.24 today, ~402 at 380 Ma). | — | *not exposed by name* |
| `siderealYearSiDaysAtYear(year)` | `earth/year-day-counts.cjs:52` | year | `siderealYearSecondsAtYear` | The sidereal year of date in SI days of exactly 86,400 s — the published λ̇-channel year in seconds over the SI day. | — | *not exposed by name* |
| `siderealYearLodRealDaysAtYear(year)` | `earth/year-day-counts.cjs:54` | year | `lodRealSecondsAtYear`, `siderealYearSecondsAtYear` | The sidereal year of date in solar days OF DATE — the published λ̇-channel year in seconds over LOD_real. | — | *not exposed by name* |
| `anomalisticYearSiDaysAtYear(year)` | `earth/year-day-counts.cjs:56` | year | — | The anomalistic year of date in SI days of exactly 86,400 s — the one-family perihelion-to-perihelion year over the SI day; NaN beyond the one-family window. | — | *not exposed by name* |
| `anomalisticYearLodRealDaysAtYear(year)` | `earth/year-day-counts.cjs:58` | year | `lodRealSecondsAtYear` | The anomalistic year of date in solar days OF DATE — the same year over LOD_real; NaN beyond the one-family window. | — | *not exposed by name* |
| `anomalisticYearSecondsAtYear(year)` | `earth/year-day-counts.cjs:74` | year | — | The one-family anomalistic year of date in SI s under the cardinal structure's key (the API's `anomalisticYearSeconds` row) — windowed by the factory. | — | 31,558,432.6 · 31,558,391.04 · 31,558,297.24 |
| `planetaryRelAtYear(year)` | `earth/sidereal-year-channel.cjs:75` | year | — | The planetary λ̇ ratio to J2000 (1 outside the banked span). | — | 1 · 1 · 1.0000001 |
| `meanObliquityDegAtAge(tMa)` | `earth/mean-obliquity-history.cjs:77` | age | — | the cited mean obliquity, degrees | null outside its span | 23.2545 · 22.997325 · 22.217694 · 19.730431 |
| `siderealYearSecondsAtYear(year)` | `earth/sidereal-year-channel.cjs:77` | year | — | The sidereal year of date, SI seconds. @param {number} year | — | 31,558,149.76 · 31,558,148.66 · 31,558,139.18 |
| `cosRatioAtAge(tMa)` | `earth/mean-obliquity-history.cjs:87` | age | `meanObliquityDegAtAge` | cos ε̄(t)/cos ε̄(0) — the factor the precession RATE of date carries on the precession constant. | — | 1 · 1.0019188 · 1.0076121 · 1.0245234 |
| `ratioAtAge(tMa)` | `deltat/moon-distance-history.cjs:90` | age | — | the ratio a(t)/a₀ | null outside its span | 1 · 0.99012218 · 0.95836883 · 0.83555285 |
| `ratioSlopePerMaAtAge(tMa)` | `deltat/moon-distance-history.cjs:99` | age | — | d(ratio)/dt, per Ma | null outside its span | -38200.002 · -34357.291 · -8241.7872 · -18784.5 (via `slopeMetresPerMaAtAge`) |
| `distanceMetresAtAge(tMa)` | `deltat/moon-distance-history.cjs:109` | age | `ratioAtAge` | The Moon's distance of date, metres: today's distance × the cited ratio a(t)/a₀ (AstroGeo22, Farhat et al. | — | 384,399,070 · 380,602,044.45 · 368,396,088.65 · 321,185,738.3 |
| `lodSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:111` | age | — | Layer 1/2 mean LOD — THE DAY OF DATE of the one-home law: the vertical angular momentum L_z = C(α, ω) ω cos ε̄ + L_orb(a) ⟨cos⟩ conserved up to the solar tide's | — | 86400 · 84356.45 · 78387.56 · 61006.363 |
| `slopeMetresPerMaAtAge(tMa)` | `deltat/moon-distance-history.cjs:111` | age | `ratioSlopePerMaAtAge` | Its slope, metres per Myr — the tidal term of the LOD-rate decomposition. | — | -38200.002 · -34357.291 · -8241.7872 · -18784.5 |
| `lodHoursAtAge(t_Ma)` | `deltat/deep-time.cjs:122` | age | `lodSecondsAtAge` | The same mean day of date in hours. @param {number} t_Ma @returns {number\|null} | — | 24 · 23.432347 · 21.774322 · 16.946212 |
| `axialPrecessionYearsAtYear(y)` | `earth/year-lengths.cjs:129` | year | — | Axial precession period of date (equinox regression beat), JULIAN years. | — | 25771.576 · 26458.487 · 25856.154 |
| `perihelionPrecessionYearsAtYear(y)` | `earth/year-lengths.cjs:131` | year | — | Perihelion (apsidal-vs-equinox) precession period of date, JULIAN years. | — | 20936.048 · 21989.951 · 22891.683 |
| `inclinationPrecessionYearsAtYear(y)` | `earth/year-lengths.cjs:133` | year | — | Apsidal precession period of date vs the fixed stars, JULIAN years (hypersensitive: ±1 s ↔ ≈400 yr; the identifier keeps the historical "inclination" name). | — | 111581.38 · 130203.91 · 199661.53 |
| `lunisolarPrecessionRateArcsecPerYrAtAge(t_Ma)` | `deltat/deep-time.cjs:150` | age | `composedRateArcsecPerYrAtAge` | THE PRECESSION RATE OF DATE ψ̇(t), ″/yr — the constant's scaling p₀·[ω/ω₀]·[f_S + (1 − f_S)(a₀/a_M)³] × cos ε̄(t)/cos ε̄(0), ε̄ the cited mean obliquity (its fa | — | 50.287962 · 52.664556 · 61.00766 · 108.21496 |
| `lunisolarPrecessionPeriodYearsAtAge(t_Ma)` | `deltat/deep-time.cjs:158` | age | `composedPeriodYearsAtAge` | The mean lunisolar precession period T_p(t), years — 1,296,000/ψ̇(t) on the rate of date; 25,771.6 at J2000 (the model's one J2000 precession reading, S5). | — | 25771.575 · 24608.581 · 21243.234 · 11976.163 |
| `lunisolarTorqueRateArcsecPerYrAtAge(t_Ma)` | `deltat/deep-time.cjs:166` | age | `torqueRateArcsecPerYrAtAge` | THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — the spin and torque scaling alone, α(t)·cos ε̄₀. | — | 50.287962 · 52.563698 · 60.546775 · 105.62468 |
| `lunisolarTorquePeriodYearsAtAge(t_Ma)` | `deltat/deep-time.cjs:170` | age | `torquePeriodYearsAtAge` | 1,296,000/the torque rate, years. @param {number} t_Ma @returns {number\|null} | — | 25771.575 · 24655.799 · 21404.939 · 12269.86 |
| `precessionObliquityFactorAtAge(t_Ma)` | `deltat/deep-time.cjs:175` | age | `obliquityFactorAtAge` | cos ε̄(t)/cos ε̄(0) — the rate's obliquity factor (1 at J2000; 1 when no history is injected). | — | 1 · 1.0019188 · 1.0076121 · 1.0245234 |
| `siderealYearSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:183` | age | — | Sidereal year seconds (Kepler under linear mass loss, dT/T = −2 dM/M) — THE one home of the sidereal year of date; the epoch layer (layer0) reads it by injectio | — | 31,558,149.76 · 31,557,562.84 · 31,555,802.08 · 31,543,712.9 |
| `tropicalYearSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:204` | age | `lodSecondsAtAge` | Tropical year of date, seconds — the sidereal year less the equinox's own motion over one year: one turn per the composed lunisolar precession period T_p(t), 1/ | — | 31,556,925.26 · 31,556,280.51 · 31,554,316.78 · 31,541,080.41 |
| `tropicalYearDaysAtAge(t_Ma)` | `deltat/deep-time.cjs:218` | age | `tropicalYearSecondsAtAge` | The tropical year of date in SI days (86,400 s), null where the year is. | — | 365.24219 · 365.23473 · 365.212 · 365.0588 |
| `earthMoiFactorAtAge(tMa)` | `deltat/deep-time-chain.js:224` | age | — | Exact-argument memo (pure dedupe, not a grid); the pin bypasses it. | — | 0.3306947 · 0.33069437 · 0.33069437 · 0.33069437 |
| `yearInDaysAtAge(t_Ma)` | `deltat/deep-time.cjs:224` | age | `solarDaySecondsAtAge`, `tropicalYearSecondsAtAge` | tropical seconds / LOD(t) | null outside its span | 365.24218 · 374.08259 · 402.54239 · 517.01294 |
| `earthMoiFactorRateAtAge(tMa)` | `deltat/deep-time-chain.js:235` | age | — | dα/dyear of date (0 under the pin) — the LOD rate decomposition's GIA row, analytic on the channel's table. | — | -2.3623e-11 · 0 · 0 · 0 |
| `j2RatioAtYear(year)` | `deltat/deep-time-chain.js:237` | year | — | J₂(t)/J₂₀ of the GIA channel at a calendar year — PURE in year. | — | 1 · 1.0001657 · 0.99946398 |
| `iEarthAtAge(tMa)` | `deltat/deep-time-chain.js:239` | age | `earthMoiFactorAtAge` | The Earth's moment of inertia of date, kg·m²: I(t) = α(t)·M_E·R_E² on the ice/GIA factor of date — what the LOD budget divides the angular momentum by. | — | 80,343,051,296,000,000,000,000,000,000,000,000,000 · 80,342,970,555,000,000,000,000,000,000,000,000,000 · 80,342,970,555,000,000,000,000,000,000,000,000,000 · 80,342,970,555,000,000,000,000,000,000,000,000,000 |
| `solarDaySecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:240` | age | `eclipticLodCorrectionSecondsAtAge`, `lodSecondsAtAge` | The mean SOLAR day of date, seconds: the kinematic mean LOD plus the ecliptic missing-motion term below — the day the UT clock counts. | null outside its span | 86400.003 · 84356.453 · 78387.563 · 61006.365 |
| `eclipticLodCorrectionSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:259` | age | `lodSecondsAtAge`, `tropicalYearDaysAtAge` | The solar day's "ecliptic missing motion" correction, seconds: the mean solar day is counted against the Sun on the ECLIPTIC, whose plane turns on the invariabl | null outside its span | 0.0034407458 · 0.0033594332 · 0.0031219209 · 0.0024307041 |
| `deltaTRawIntegrandAtAge(tau)` | `deltat/deep-time.cjs:285` | age | `lodSecondsAtAge` | The raw ΔT integrand at an age: seconds of ΔT per Myr of TT. | — | *not exposed by name* |
| `lEmRateKgm2SPerYrAtAge(tMa)` | `deltat/deep-time-chain.js:322` | age | — | its rate in FORWARD time, kg m²/s per year (negative: the system loses spin to the orbit). | — | -236,143,834,470,000,000,000,000 · 0 · 0 · 0 |
| `lZTransferKgm2SAtAge(tMa)` | `deltat/deep-time-chain.js:326` | age | — | the vertical momentum's transfer so far relative to J2000, kg m²/s: positive into the past (not yet lost), negative ahead. | — | 0 · 1,131,095,335,300,000,000,000,000,000,000 · 1,131,095,335,300,000,000,000,000,000,000 · 1,131,095,335,300,000,000,000,000,000,000 |
| `lZTransferRateKgm2SPerYrAtAge(tMa)` | `deltat/deep-time-chain.js:328` | age | — | its FORWARD rate, kg m²/s per year (negative). | — | -210,632,278,450,000,000,000,000 · 0 · 0 · 0 |
| `deltaTRawSecondsAtAge(t_Ma)` | `deltat/deep-time.cjs:332` | age | — | RAW ΔT integral relative to J2000 (0 at t = 0 by convention) — the cumulative table above plus the partial cell, WITHOUT the cycle corrections. | — | 0 · 39,865,467,635,000 · 622,722,270,750,000 · 18,995,473,824,000,000 |
| `lodSecondsWithCorrectionsAtAge(t_Ma)` | `deltat/deep-time.cjs:359` | age | `lodSecondsAtAge` | Layer 3/4 LOD: tidal mean + the gated cycle δLOD sum. | null outside its span | 86399.998 · 84356.45 · 78387.56 · 61006.363 |
| `alphaOfDate(t)` | `earth/deep-orbital-history.cjs:360` | of date | — | The precession constant of date α(t) the hybrid's integrator reads: the secular law × the solar-torque factor of e(t) × the ellipticity factor J₂(t)/J₂₀ — the t | — | *not exposed by name* |
| `dLodDtDecompositionAtAge(t_Ma)` | `deltat/deep-time.cjs:379` | age | `lodSecondsAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge`, `spinRatePartialsAtAge` | dLOD/dt driver decomposition, ms/century per channel. | null outside its span | {tidal, solar, gia, stack, …} · {tidal, solar, gia, stack, …} · {tidal, solar, gia, stack, …} · {tidal, solar, gia, stack, …} |
| `lunarRegimeFactorAtAge(tMa)` | `deltat/deep-time-chain.js:453` | age | `regimeFactorAtAge` | the Laplace-plane regime factor on the lunar term (built below, after the month chain | — | *not exposed by name* |
| `meanLodSecondsAtAge(tMa)` | `deltat/deep-time-chain.js:480` | age | `lodSecondsAtAge` | The chain's name for the Layer-1/2 mean day of date (deepLod.lodSecondsAtAge — the day-length law's day: the vertical angular momentum conserved up to the solar | — | 86400 · 84356.45 · 78387.56 · 61006.363 |
| `meanSiderealYearSecondsAtAge(tMa)` | `deltat/deep-time-chain.js:482` | age | `siderealYearSecondsAtAge` | The chain's name for the sidereal year of date (deepLod.siderealYearSecondsAtAge): the J2000 year on the solar-mass law. | — | 31,558,149.76 · 31,557,562.84 · 31,555,802.08 · 31,543,712.9 |
| `meanLunisolarPrecessionPeriodYearsAtAge(tMa)` | `deltat/deep-time-chain.js:484` | age | `lunisolarPrecessionPeriodYearsAtAge` | The chain's name for the mean lunisolar precession period of date T_p(t) = 1,296,000/ψ̇(t) (deepLod.lunisolarPrecessionPeriodYearsAtAge), null beyond the histor | — | 25771.575 · 24608.581 · 21243.234 · 11976.163 |
| `meanDeltaTSecondsAtAge(tMa)` | `deltat/deep-time-chain.js:564` | age | — | ΔT in SI seconds at age tMa, RELATIVE TO J2000 (0 at tMa = 0); the raw Simpson integral plus the post-integration terms the flags switch, added one by one in th | — | 0 · 39,865,467,635,000 · 622,722,270,750,000 · 18,995,473,824,000,000 |
| `meanAuAtAge(tMa)` | `deltat/deep-time-chain.js:605` | age | `massLossScaledLinearAtAge` | The astronomical unit of date, km: the J2000 AU on the solar-mass law — Driver 2, a(t) = a₀·(1 − f·t) with f the cited mass-loss fraction per year (a ∝ 1/μ to f | — | 149,597,870.7 · 149,596,479.56 · 149,592,306.13 · 149,563,648.63 |
| `meanPlanetSemiMajorAxisAtAge(planetName, tMa)` | `deltat/deep-time-chain.js:608` | age | `massLossScaledLinearAtAge`, `meanAuAtAge` | A planet's semi-major axis of date, km: its banked J2000 a/AU ratio times the AU on the same solar-mass law; Earth's is the AU of date; null for a planet withou | null outside its span | *needs (planetName, tMa)* |
| `meanSiderealDayAtAge(tMa)` | `deltat/deep-time-chain.js:617` | age | `meanLodSecondsAtAge`, `meanLunisolarPrecessionPeriodYearsAtAge`, `meanSiderealYearSecondsAtAge` | The sidereal day of date, seconds: the sidereal year over its turns per year + 1 + 1/T_p — the stellar day with the equinox's regression projected in; null wher | null outside its span | 86164.091 · 84131.549 · 78193.311 · 60888.593 |
| `meanStellarDayAtAge(tMa)` | `deltat/deep-time-chain.js:629` | age | `meanLodSecondsAtAge`, `meanLunisolarPrecessionPeriodYearsAtAge`, `meanSiderealDayAtAge`, `meanSiderealYearSecondsAtAge`, `precessionObliquityFactorAtAge`, `projOfDate (injected, unwired)` | The mean stellar day of date, seconds: the sidereal day plus the equinox's regression PROJECTED onto the equator (cos ε₀, `stellarDayRaProjection`) — ONE form. | null outside its span | 86164.099 · 84131.557 · 78193.32 · 60888.602 |
| `meanPlanetOrbitalPeriodAtAge(tMa, periodJ2000Seconds)` | `deltat/deep-time-chain.js:715` | age | `driver2PeriodSecondsAtAge` | A planet's orbital period of date: its J2000 period on the solar-mass law, T(t) = T₀·(1 − f·t)² — Kepler's third law under the Sun's mass of date. | — | *needs (tMa, periodJ2000Seconds)* |
| `meanEarthPlanetSynodicPeriodAtAge(tMa, periodJ2000Seconds)` | `deltat/deep-time-chain.js:717` | age | `driver2PeriodSecondsAtAge`, `meanSiderealYearSecondsAtAge` | The Earth–planet synodic period of date: the planet's Driver-2 period and the sidereal year of date composed as 1/\|1/T_planet − 1/T_Earth\|. | — | *needs (tMa, periodJ2000Seconds)* |

Aliases (one name standing for another, no computation): `tropicalYearSecondsAtYear` = `model.epoch.tropicalYearSecondsAtYear` (`earth/year-day-counts.cjs:71`) · `siderealYearSecondsAtYear` = `model.epoch.siderealYearSecondsAtYear` (`earth/year-day-counts.cjs:72`) · `lodRealSecondsAtYear` = `model.epoch.lodRealSecondsAtYear` (`earth/year-day-counts.cjs:75`)

54 functions in 8 modules: `deltat/deep-time-chain.js`, `deltat/deep-time.cjs`, `deltat/moon-distance-history.cjs`, `earth/deep-orbital-history.cjs`, `earth/mean-obliquity-history.cjs`, `earth/sidereal-year-channel.cjs`, `earth/year-day-counts.cjs`, `earth/year-lengths.cjs`.
<!-- /generated:doc113-tier-deep -->

## 3. The precession clock, the Laplace regime and the frame of date

The axial precession is the composed lunisolar rate ψ̇(t) = [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M(t))³·R(t)] × cos ε̄(t)/cos ε̄(0) on the cited history (CLAUDE.md, the falsification criterion's first leg): p₀ the IAU 2006 p_A, the bracket the precession constant's scaling, the cosine what makes it the rate (doc 111 §1.26), R(t) the Laplace-plane regime factor — the coupled spin–orbit precession inside the Laplace radius, 1 at J2000 (doc 111 §1.42). The frame of date is the ecliptic and equinox the clock produces; the obliquity's drawn value beyond the hybrid's ±10 Myr follows the API's rule (doc 111 §1.44).

<!-- generated:doc113-tier-precession -->
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `computeEarthFrameOfDate(sample)` | `earth/frame-of-date.cjs:88` | of date | — | The Earth frame of date from a one-source sample, unit vectors in the J2000 ecliptic frame: `n` the ecliptic pole of date, `g` the equinox of date, `s` the spin | — | *not exposed by name* |
| `lunarTorqueFactorAtAge(tMa)` | `earth/precession-composed.cjs:114` | age | `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The lunar torque's distance factor (a₀/a_M(t))³ on the cited Earth–Moon distance — the Moon's share of the precession constant grows as the Moon was closer; nul | — | 1 · 1.0302287 · 1.1360618 · 1.7142661 |
| `torqueTermAtAge(tMa)` | `earth/precession-composed.cjs:125` | age | `lunarTorqueFactorAtAge` | The torque term f_S + (1 − f_S)·(a₀/a_M)³·R — the bracket of the composed precession rate (deltat/deep-time.cjs; layer0 spells the SAME operations, the layer0 g | null outside its span | 1 · 1.0205315 · 1.0923464 · 1.4830738 (via `precessionTorqueTermAtAge`) |
| `obliquityFactorAtAge(tMa)` | `earth/precession-composed.cjs:135` | age | — | The obliquity factor of the composed RATE, cos ε̄(t)/cos ε̄(0) on the cited mean obliquity history — 1 when no history is injected (the constant alone). | — | 1 · 1.0019188 · 1.0076121 · 1.0245234 (via `precessionObliquityFactorAtAge`) |
| `torqueRateArcsecPerYrAtAge(tMa)` | `earth/precession-composed.cjs:140` | age | `lodSecondsAtAge`, `torqueTermAtAge` | THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] = α(t)·cos ε̄₀. | null outside its span | 50.287962 · 52.563698 · 60.546775 · 105.62468 (via `lunisolarTorqueRateArcsecPerYrAtAge`) |
| `torquePeriodYearsAtAge(tMa)` | `earth/precession-composed.cjs:147` | age | `torqueRateArcsecPerYrAtAge` | The torque period of date, years: 1,296,000 / the torque rate — the constant's scaling alone, before the obliquity factor makes it the rate. | — | 25771.575 · 24655.799 · 21404.939 · 12269.86 (via `lunisolarTorquePeriodYearsAtAge`) |
| `composedRateArcsecPerYrAtAge(tMa)` | `earth/precession-composed.cjs:155` | age | `obliquityFactorAtAge`, `torqueRateArcsecPerYrAtAge` | THE PRECESSION RATE OF DATE ψ̇(t), ″/yr — the constant × cos ε̄(t)/cos ε̄(0): the published rate (T_p(t) = 1,296,000/ψ̇, the obliquity beat, the tropical year o | null outside its span | 50.287962 · 52.664556 · 61.00766 · 108.21496 (via `lunisolarPrecessionRateArcsecPerYrAtAge`) |
| `composedPeriodYearsAtAge(tMa)` | `earth/precession-composed.cjs:162` | age | `composedRateArcsecPerYrAtAge` | THE PRECESSION PERIOD OF DATE T_p(t), years: 1,296,000 / ψ̇(t) on the composed rate. | — | 25771.575 · 24608.581 · 21243.234 · 11976.163 (via `lunisolarPrecessionPeriodYearsAtAge`) |
| `composedRateRatioAtAge(tMa)` | `earth/precession-composed.cjs:171` | age | `composedRateArcsecPerYrAtAge` | ψ̇(t)/ψ̇₀ — the factor a consumer scales ITS OWN certified J2000 anchor by (since S5 p₀ and the hybrids' anchor are the same derived value, 25,771.4 yr; the rat | — | *not exposed by name* |
| `composedRateArcsecPerYrAtYear(year)` | `earth/precession-composed.cjs:179` | year → age (bridged) | `composedRateArcsecPerYrAtAge` | The composed rate on the engine year, through the one converter (the age of the year). | — | *not exposed by name* |
| `composedPeriodYearsAtYear(year)` | `earth/precession-composed.cjs:181` | year → age (bridged) | `composedPeriodYearsAtAge` | The composed period on the engine year, through the one converter. | — | *not exposed by name* |
| `spinRatioAtAge(tMa)` | `earth/laplace-plane.cjs:232` | age | `lodSecondsAtAge` | ω(t)/ω₀ on the conservation LOD. @param {number} tMa @returns {number\|null} | — | 1 · 1.024697 · 1.1042261 · 1.4249853 |
| `earthJ2AtAge(tMa)` | `earth/laplace-plane.cjs:237` | age | `spinRatioAtAge` | The hydrostatic oblateness of date J₂(t) = J₂₀ (ω/ω₀)². | — | 0.0010826267 · 0.0011367624 · 0.0013200632 · 0.0021983635 |
| `laplaceRadiusMetresAtAge(tMa)` | `earth/laplace-plane.cjs:242` | age | `spinRatioAtAge` | r_L(t), metres — r_L⁵ = J₂(t) R² a_p³ (M_E/M_S)(1 − e²)^{3/2}. | — | 53,606,524.12 · 54,132,220.5 · 55,775,163.28 · 61,764,908.52 |
| `freeInclinationDegAtAge(tMa, …)` | `earth/laplace-plane.cjs:248` | age | `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The free inclination to the Laplace plane, degrees: sin i_L = sin i₀ (a/a₀)^{−κ}; ≡ i₀ at J2000. | null outside its span | *needs (tMa, …)* |
| `freeInclinationBandDegAtAge(tMa)` | `earth/laplace-plane.cjs:256` | age | `freeInclinationDegAtAge` | The band's other edge (κ = 1/4). @param {number} tMa @returns {number\|null} | — | 5.1573 · 5.1701498 · 5.2125696 · 5.3949103 |
| `coupledStateAtAge(tMa)` | `earth/laplace-plane.cjs:265` | age | `freeInclinationDegAtAge`, `iEarthAtAge`, `lodSecondsAtAge`, `lunarNodeSolarPeriodSecondsAtAge ⇐ nodePrecessionSolarSecondsAtAge`, `lunarPerigeeSolarPeriodSecondsAtAge ⇐ perigeePrecessionSolarSecondsAtAge`, `meanObliquityDegAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | THE DIRECT SOLVE — the coupled uniformly precessing state at an age; null out of the histories' domain. | null outside its span | {omegaRadPerYr, thetaDeg, phiDeg, epsDeg, …} · {omegaRadPerYr, thetaDeg, phiDeg, epsDeg, …} · {omegaRadPerYr, thetaDeg, phiDeg, epsDeg, …} · {omegaRadPerYr, thetaDeg, phiDeg, epsDeg, …} |
| `solarRingCoefficientAtAge(tMa)` | `earth/laplace-plane.cjs:348` | age | `lunarNodeSolarPeriodSecondsAtAge ⇐ nodePrecessionSolarSecondsAtAge` | The solar coefficient of the ring, live: the month chain's solar node form (modulation and all), 1/cos i₀. | — | *not exposed by name* |
| `solarPerigeeRateAtAge(tMa)` | `earth/laplace-plane.cjs:353` | age | `lunarPerigeeSolarPeriodSecondsAtAge ⇐ perigeePrecessionSolarSecondsAtAge` | The perigee's solar term, live. @param {number} tMa @returns {number\|null} rad/yr | — | 0.70999392 · 0.70200176 · 0.66664645 · 0.54491629 (via `perigeeRateRadPerYrAtAge`) |
| `regimeFactorAtAge(tMa)` | `earth/laplace-plane.cjs:433` | age | — | R(t) — the lunar term's regime factor, ≡ 1 at J2000. | — | 1 · 0.99981265 · 0.99914624 · 0.99554443 |
| `regimeFactorDirectAtAge(tMa)` | `earth/laplace-plane.cjs:438` | age | `coupledStateAtAge` | R(t) by the direct solve alone (the gate's table-vs-solve row). | — | 1 · 0.99981365 · 0.99914724 · 0.99554543 |
| `laplaceTiltFromEclipticDegAtAge(tMa)` | `earth/laplace-plane.cjs:443` | age | — | The Laplace plane's tilt from the ECLIPTIC, degrees (the lunar orbit's mean plane of date). | — | 0.0022915703 · 0.0025036006 · 0.0033329778 · 0.0099753618 |
| `laplaceTiltFromEquatorDegAtAge(tMa)` | `earth/laplace-plane.cjs:448` | age | `laplaceTiltFromEclipticDegAtAge`, `meanObliquityDegAtAge` | The Laplace plane's tilt from the EQUATOR, degrees: ε̄ − θ. | — | 23.252208 · 22.994821 · 22.214361 · 19.720456 |
| `testParticleTiltFromEquatorDegAtAge(tMa)` | `earth/laplace-plane.cjs:453` | age | `laplaceRadiusMetresAtAge`, `meanObliquityDegAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The test-particle closed form on the same inputs (the gate's limit row). | — | 23.252308 · 22.994927 · 22.214503 · 19.720859 |
| `rigidLockRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:458` | age | `coupledStateAtAge` | The rigid-lock bound Ω = (α_S L_s + β_S L_M) cos ε̄/(L_s + L_M), rad/yr (valid where a ≪ r_L; the gate's limit row). | null outside its span | 0.25856235 · 0.25425797 · 0.23928142 · 0.18504042 |
| `nodeEigenRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:465` | age | `coupledStateAtAge` | The node's eigen-rate about the Laplace pole by the direct solve, rad/yr. | — | 0.33921657 · 0.3346256 · 0.3183663 · 0.25968786 |
| `nodeRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:471` | age | `freeInclinationDegAtAge`, `solarRingCoefficientAtAge` | The orbit's node rate of date, rad/yr: the table's eigen-ratio × the LIVE solar coefficient × cos i_L. | — | 586,956,115.93 · 595,033,167.88 · 625,507,406.25 · 767,325,208.28 (via `nodePeriodSecondsAtAge`) |
| `nodePeriodSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:480` | age | `nodeRateRadPerYrAtAge` | The lunar node's precession period of date, seconds — the J2000 period × the rate ratio (exact at the anchor). | null outside its span | 586,956,115.93 · 595,033,167.88 · 625,507,406.25 · 767,325,208.28 |
| `perigeeRateRadPerYrAtAge(tMa)` | `earth/laplace-plane.cjs:488` | age | `solarPerigeeRateAtAge` | The perigee's in-plane rate of date, rad/yr: the table's J₂ part + the LIVE solar term. | — | 0.70999392 · 0.70200176 · 0.66664645 · 0.54491629 |
| `perigeePeriodSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:496` | age | `perigeeRateRadPerYrAtAge` | The lunar perigee's precession period of date, seconds (exact at the anchor). | null outside its span | 279,296,877.43 · 282,476,619.67 · 297,457,648.24 · 363,907,423.83 |
| `nodePeriodDirectSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:504` | age | `coupledStateAtAge`, `nodeRateRadPerYrAtAge` | The node and perigee periods by the direct solve alone (the gate's table-vs-solve rows). | null outside its span | 586,956,115.93 · 595,033,167.76 · 625,507,406.08 · 767,325,207.57 |
| `perigeePeriodDirectSecondsAtAge(tMa)` | `earth/laplace-plane.cjs:511` | age | `coupledStateAtAge`, `perigeeRateRadPerYrAtAge` | The Moon's perigee precession period of date, seconds, from the DIRECT coupled spin–orbit solve: the J2000 apsidal period scaled by the ratio of the solved rate | null outside its span | 279,296,877.43 · 282,476,619.61 · 297,457,648.16 · 363,907,423.5 |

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
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `distanceKmAtAge(tMa)` | `moon/month-chain.cjs:93` | age | `distanceMetresAtAge` | The Moon's distance of date in km — the cited history (fns.distanceMetresAtAge) / 1000, null beyond its span. | — | 384399.07 · 380602.04 · 368396.09 · 321185.74 |
| `composeEclipticOfDate(lonDeg, latDeg, tiltAnchorDeg, tiltShape)` | `moon/plane-of-date.cjs:103` | of date | — | Compose the series' Laplace-frame longitude and latitude into the ecliptic of date by the exact rotation through the Moon's mean-plane tilt of date (ONE home; t | — | *needs (lonDeg, latDeg, tiltAnchorDeg, tiltShape)* |
| `solarDeltaAKmAtAge(tMa, aApparentKm)` | `moon/month-chain.cjs:110` | age | `meanSiderealYearSecondsAtAge` | Solar Δa correction (km) for the Moon's apparent semi-major axis (doc 24): Δa = a · μ · m(t), the Moon's mass fraction times the solar small parameter OF DATE m | null outside its span | *needs (tMa, aApparentKm)* |
| `rawAtAge(tMa, …)` | `moon/cassini-state.cjs:121` | age | `freeInclinationBandDegAtAge`, `freeInclinationDegAtAge`, `lunarNodePeriodSecondsAtAge ⇐ meanLunarNodePrecessionAtAge`, `moonDistanceMetresAtAge ⇐ distanceMetresAtAge` | The equation's four states at an age under a reading; null out of the histories. | null outside its span | *needs (tMa, …)* |
| `distanceCorrectedKmAtAge(tMa)` | `moon/month-chain.cjs:124` | age | `distanceKmAtAge`, `solarDeltaAKmAtAge` | Kepler-effective distance in km (a_apparent + solar Δa). | null outside its span | 384748.44 · 380942.85 · 368710.22 · 321408.73 |
| `siderealMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:133` | age | `distanceCorrectedKmAtAge` | Sidereal month in seconds (Kepler on the corrected a). | null outside its span | 2,360,591.56 · 2,325,654.99 · 2,214,538.9 · 1,802,362.08 |
| `synodicMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:141` | age | `meanSiderealYearSecondsAtAge`, `siderealMonthSecondsAtAge` | Synodic month in seconds (Moon–Sun alignment beat). | null outside its span | 2,551,442.88 · 2,510,681.27 · 2,381,681.76 · 1,911,587.41 |
| `tropicalMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:151` | age | `meanSiderealYearSecondsAtAge`, `precessionPeriodYearsAtAge ⇐ meanLunisolarPrecessionPeriodYearsAtAge`, `siderealMonthSecondsAtAge` | Tropical month in seconds (equinox-referenced): the sidereal month less the equinox's own motion over one month — one turn per the precession period of date T_p | null outside its span | 2,360,584.71 · 2,325,648.03 · 2,214,531.59 · 1,802,353.48 |
| `perigeePrecessionSolarSecondsAtAge(tMa)` | `moon/month-chain.cjs:166` | age | `meanSiderealYearSecondsAtAge`, `siderealMonthSecondsAtAge` | The SOLAR perigee precession period in seconds — Brouwer–Clemence m² scaling × e_E-channel modulation (the factored law: period = invariant mean / rate modulati | null outside its span | 279,296,877.43 · 282,479,136.57 · 297,471,200.7 · 364,039,567.28 |
| `stateAtAge(tMa, …)` | `moon/cassini-state.cjs:171` | age | `rawAtAge` | The Moon's Cassini state of date under a reading: the occupied state (1 before the transition, 2 after), θ (signed from the Laplace pole), the obliquity to the | null outside its span | *needs (tMa, …)* |
| `nodePrecessionSolarSecondsAtAge(tMa)` | `moon/month-chain.cjs:179` | age | `meanSiderealYearSecondsAtAge`, `siderealMonthSecondsAtAge` | The SOLAR node precession period in seconds (the same form). | null outside its span | 586,956,115.93 · 595,014,533.35 · 625,425,894.37 · 766,997,146.67 |
| `bandAtAge(tMa)` | `moon/cassini-state.cjs:193` | age | `stateAtAge` | The band at an age: the shipped reading and the three others (κ = 1/4; a_h = 21 R⊕; both), with their min and max of \|ε\|, and the frozen reading's state for the | — | {shipped, readings, minObliquityToOrbitDeg, maxObliquityToOrbitDeg} · {shipped, readings, minObliquityToOrbitDeg, maxObliquityToOrbitDeg} · {shipped, readings, minObliquityToOrbitDeg, maxObliquityToOrbitDeg} · {shipped, readings, minObliquityToOrbitDeg, maxObliquityToOrbitDeg} |
| `perigeePrecessionSecondsAtAge(tMa)` | `moon/month-chain.cjs:193` | age | `perigeePeriodSecondsAtAge`, `perigeePrecessionSolarSecondsAtAge` | The PUBLISHED perigee precession period of date: the Laplace regime's (the oblateness term of date plus the solar term) when injected, else the solar form. | — | 279,296,877.43 · 282,476,644.07 · 297,457,789.42 · 363,909,417.18 |
| `nodePrecessionSecondsAtAge(tMa)` | `moon/month-chain.cjs:198` | age | `nodePeriodSecondsAtAge`, `nodePrecessionSolarSecondsAtAge` | The PUBLISHED node precession period of date (same rule). | — | 586,956,115.93 · 595,033,219.8 · 625,507,706.84 · 767,329,524.97 |
| `anomalisticMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:205` | age | `perigeePrecessionSecondsAtAge`, `siderealMonthSecondsAtAge` | Anomalistic month in seconds (perigee-to-perigee). | null outside its span | 2,380,713.13 · 2,344,961.27 · 2,231,149.55 · 1,811,333.21 |
| `nodalMonthSecondsAtAge(tMa)` | `moon/month-chain.cjs:214` | age | `nodePrecessionSecondsAtAge`, `siderealMonthSecondsAtAge` | Nodal (draconic) month in seconds. | null outside its span | 2,351,135.87 · 2,316,600.69 · 2,206,726.24 · 1,798,138.47 |
| `apsidalMeetsNodalSecondsAtAge(tMa)` | `moon/month-chain.cjs:223` | age | `anomalisticMonthSecondsAtAge`, `nodalMonthSecondsAtAge` | Beat of the anomalistic and nodal months. | null outside its span | 189,246,111.27 · 191,545,410.44 · 201,591,652.66 · 246,843,023 |
| `lunarLevelingSecondsAtAge(tMa)` | `moon/month-chain.cjs:232` | age | `nodePrecessionSecondsAtAge`, `perigeePrecessionSecondsAtAge` | Beat of the nodal and apsidal precessions. | null outside its span | 532,846,051.24 · 537,768,199.7 · 567,176,304.16 · 692,177,793.88 |

18 functions in 3 modules: `moon/cassini-state.cjs`, `moon/month-chain.cjs`, `moon/plane-of-date.cjs`.
<!-- /generated:doc113-tier-moon -->

## 6. The planets of date

The planets ride the N-body Keplerian chain: one cited J2000 state and the DE440 masses, their elements of date the banked secular series (doc 109), their semi-major axes and periods the solar-mass law composed with the body's constant-GM drift (doc 111 §1.12). The spin channel reads the same elements for the planets' rotation of date.

<!-- generated:doc113-tier-planets -->
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `massLossScaledLinearAtAge(tMa, valueJ2000, massLossFracPerYear)` | `planets/orbit-chain.cjs:26` | age | — | The solar-mass law on any heliocentric length: value(t) = value₀·(1 − f·t), f the cited mass-loss fraction per year and t the age in years — Driver 2's first-or | — | *needs (tMa, valueJ2000, massLossFracPerYear)* |
| `driver2PeriodSecondsAtAge(tMa, periodJ2000Seconds, massLossFracPerYear)` | `planets/orbit-chain.cjs:37` | age | — | A heliocentric period on the same law: T(t) = T₀·(1 − f·t)² — Kepler's third law under the Sun's mass of date (T² ∝ a³/μ with a ∝ 1/μ gives T ∝ 1/μ²). | — | *needs (tMa, periodJ2000Seconds, massLossFracPerYear)* |
| `computePlanetElementsAtYear(year, planetChain, allChains)` | `planets/keplerian-chain.cjs:168` | year | — | Elements-of-date for one planet. | clamped to the domain | *needs (year, planetChain, allChains)* |
| `obliquityDegAtYear(year)` | `planets/spin-channel.cjs:326` | year | — | obliquity to the planet's own orbit of date, degrees (angular-momentum sense: Venus ≈ 177°, Uranus ≈ 98°); null beyond ±10 Myr @param {number} year | null outside its span | *not exposed by name* |
| `spinPrecessionRateArcsecPerYrAtYear(year)` | `planets/spin-channel.cjs:339` | year | `obliquityDegAtYear` | the pole's precession rate about the orbit normal of date, ″/yr — the spin equation's own rate, ψ̇ = −α cos ε(t), exact at the instant (the orbit plane's own pr | null outside its span | *not exposed by name* |
| `orbitNormalEclipticJ2000AtYear(year)` | `planets/spin-channel.cjs:361` | year | — | the planet's orbit normal of date n̂(t), a unit vector in the J2000 ecliptic (the ζ table at the chain's anchor) @param {number} year | — | *not exposed by name* |
| `spinAxisEclipticJ2000AtYear(year)` | `planets/spin-channel.cjs:371` | year | — | the spin axis of date ŝ(t), a unit vector in the J2000 ecliptic in the angular-momentum sense (Venus and Uranus point south of their orbits): the integrated pol | null outside its span | *not exposed by name* |

7 functions in 3 modules: `planets/keplerian-chain.cjs`, `planets/orbit-chain.cjs`, `planets/spin-channel.cjs`.
<!-- /generated:doc113-tier-planets -->

## 7. The eclipses of date

The eclipse formula of date agrees with the finders to the UT Julian Day's ulp at depth; its instant is the clock's grain, every leash in the axis's unit (doc 111 §1.46).

<!-- generated:doc113-tier-eclipse -->
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `umbraAtSubLunarPointAtAge(tMa, g, …)` | `eclipse/eclipse-horizons.cjs:30` | age | `auKmAtAge ⇐ meanAuAtAge`, `moonDistanceKmAtAge ⇐ meanMoonDistanceAtAge / meanMoonDistanceCorrectedAtAge` | The umbra's signed radius at the sub-lunar point at an age for a geometry (null beyond the chain's domain). | null outside its span | *needs (tMa, g, …)* |
| `sunMeanLongitudeDegAtJD(jdUT)` | `eclipse/besselian.cjs:143` | JD | — | the mean Sun's tropical longitude at the UT JD — read at the ENGINE year of the instant (deps.yearFromJD) | — | *not exposed by name* |
| `recurrencesOfDate(P, opts)` | `eclipse/formula.cjs:229` | of date | — | The recurrences of date — for every month count n ≤ maxN the nearest count k of the second period (the node: half-integer allowed — a cycle closing at the oppos | — | *needs (P, opts)* |

3 functions in 3 modules: `eclipse/besselian.cjs`, `eclipse/eclipse-horizons.cjs`, `eclipse/formula.cjs`.
<!-- /generated:doc113-tier-eclipse -->

## 8. The sky of date

The named stars are integrated on their Galactic orbits (Reid et al. 2019's frame), every integration clamped at the handover to the statistical sky (doc 111 §1.48).

<!-- generated:doc113-tier-sky -->
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `galacticTurnRadAtYear(year)` | `sky/galactic-frame.cjs:88` | year | — | The turn of the Galactic frame against the inertial sky since J2000, in radians about the north Galactic pole (negative: clockwise seen from the pole), at an en | — | *not exposed by name* |
| `galactocentricPositionAtYear(e, year)` | `sky/galactic-orbits.cjs:230` | year | — | A body's inertial Galactocentric position (pc) at an engine year — t counted from ITS OWN epoch. | — | *needs (e, year)* |
| `heliocentricGalacticAtYear(star, sun, year)` | `sky/galactic-orbits.cjs:238` | year | `galactocentricPositionAtYear` | The heliocentric Galactic vector (pc) of a star at an engine year, in the inertial frame of today's Galactic axes (X toward the centre, Y l = 90°, Z north): the | — | *needs (star, sun, year)* |
| `integratedStateAtYear(state0, epochYear, year, …)` | `sky/galactic-orbits.cjs:328` | year | — | A single body's integrated inertial position at a year from its epoch state, on the deterministic schedule (the nodes rebuilt from the epoch each call — the gat | — | *needs (state0, epochYear, year, …)* |
| `sunHeightPcAtYear(year)` | `sky/galactic-orbits.cjs:342` | year | — | The Sun's height above the Galactic plane at an engine year (pc, north positive): the harmonic vertical motion of the model's potential from the J2000 state — z | — | *not exposed by name* |
| `milkyWayLatitudeShiftDegAtYear(year)` | `sky/galactic-orbits.cjs:358` | year | `sunHeightPcAtYear` | The Milky Way band's apparent Galactic-latitude shift of date, degrees: −atan(z☉(t) / 1,500 pc) — the Sun's height above the plane against the optical band's li | — | *not exposed by name* |

6 functions in 2 modules: `sky/galactic-frame.cjs`, `sky/galactic-orbits.cjs`.
<!-- /generated:doc113-tier-sky -->

## 9. The observer of date — the Sun and the Moon at a place

The observer tier (plan 66) turns the model's apparent places of date into what a place sees: the Sun's and the Moon's equatorial place on the scene's one tilt at the engine year of the instant, the hour angle from the one GMST (doc 111 §1.51), the geometric altitude, the Moon's horizontal parallax on the lunar theory's distance of date, and from these the rise, set and transit on a UT day with Meeus's standard thresholds. The tier answers inside −8000…12000 and refuses outside it: the hour angle rides the accumulated length-of-day drift (doc 111 §1.36).

<!-- generated:doc113-tier-observer -->
| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `equatorialOfDate(model, jdUT, lonDeg, betaDeg)` | `observer/altitude.cjs:56` | of date → age (bridged) | — | Ecliptic of date → equatorial of date on the scene's one tilt at the instant's engine year. | — | *needs (model, jdUT, lonDeg, betaDeg)* |
| `moonEquatorialOfDate(model, jdUT)` | `observer/altitude.cjs:71` | of date | `betaDegAtJD`, `equatorialOfDate`, `lonDegAtJD` | The Moon's equatorial place of date (right ascension, declination; radians) from the truncated lunar theory's longitude and latitude at JD(UT), on the scene's o | — | *needs (model, jdUT)* |
| `sunEquatorialOfDate(model, jdUT)` | `observer/altitude.cjs:82` | of date | `equatorialOfDate`, `sunApparentLonDegAtJD` | The Sun's equatorial place of date (right ascension, declination; radians) from the apparent longitude at JD(UT), latitude 0, on the scene's one tilt. | — | *needs (model, jdUT)* |

3 functions in 1 module: `observer/altitude.cjs`.
<!-- /generated:doc113-tier-observer -->

## 10. The composed model — the slices in composition order

`createModel()` runs these slices in dependency order on one shared context (plan 15); a quantity is found by its slice's file name. Each sub-table lists the slice's own of-date functions; a slice with none exposes J2000 constants or reads the earlier slices. The delta-t slice's `meanDeltaTSecondsAtAge` is the chain's ONE ΔT function (the raw integral and the five fitted terms, always on) under the cardinal Newton solve's exact-argument memo; the published `deltaTSecondsAtYear` is this value plus the anchor.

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

| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `obliquityBeatYearsAtYear(year)` | `model/one-source-movement.js:178` | year → age (bridged) | `lunisolarPrecessionRateArcsecPerYrAtAge` | THE OBLIQUITY BEAT OF DATE, years — 2π/(ψ̇ᵢₙ(t) − \|s₃\|): the spin axis's INERTIAL rate of date (the self-anchored lunisolar rate the hybrid integrates ŝ on) aga | — | 41098.537 · 41098.165 · 41065.26 |

### `moon-epoch`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `delta-t`

| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `meanDeltaTSecondsAtAge(tMa)` | `model/delta-t.js:17` | age | — | ΔT of date relative to J2000, seconds — the chain's ONE function `meanDeltaTSecondsAtAge` (the raw integral of the LOD history plus the five fitted terms, alway | — | 0 · 39,865,467,635,000 · 622,722,270,750,000 · 18,995,473,824,000,000 |

### `planet-records`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `planet-spin-channel`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `planet-elements-of-date`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `inv-plane-elements`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `time-axis`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `lunar-theory`

| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `mcApsidalOfDate(a, b)` | `model/lunar-theory.js:97` | of date | — | The Moon's apsidal cycles between two instants — tropical minus anomalistic months of date (the perigee's turns, as the series' argument on the chain's own peri | — | *needs (a, b)* |
| `mcNodalOfDate(a, b)` | `model/lunar-theory.js:102` | of date | — | The Moon's nodal cycles between two instants — draconic minus tropical months of date (the node's regression, as the series' argument). | — | *needs (a, b)* |
| `frameworkDeltaTSecondsAtJD(jd)` | `model/lunar-theory.js:217` | JD → age (bridged) | `meanDeltaTSecondsAtAge` | ΔT of date on a UT Julian Day, seconds: the anchor plus the chain's ΔT with its TWO ages named — the raw integral on the TT age, the fitted era corrections on t | — | -0.00086857648 · 25208.416 (via `deltaTSecondsAtJD`) |

### `sun-mean-longitude` — fills a forward binding

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `sun-and-eclipses`

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `published-periods` — fills a forward binding

| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `publishedAxialPrecessionYearsAtYear(year)` | `model/published-periods.js:18` | year → age (bridged) | `axialPrecessionYearsAtYear`, `lunisolarPrecessionPeriodYearsAtAge` | The published axial precession period of date, years: the deep-time chain's T_p(t) on the engine year through the one converter; the certified J2000 period wher | — | 25771.576 · 26458.487 · 25856.154 (via `axialPrecessionYearsAtYear`) |
| `publishedTropicalYearSecondsAtYear(year)` | `model/published-periods.js:24` | year → age (bridged) | `tropicalYearSecondsAtAge`, `tropicalYearSecondsAtYear ⇐ publishedTropicalYearSecondsAtYear` | The published tropical year of date, seconds: the deep-time chain's tropical year on the engine year through the one converter — the one-family year lengths' tr | — | 31,556,925.26 · 31,556,955.94 · 31,556,918.68 (via `tropicalYearSecondsAtYear`) |
| `publishedSiderealYearSecondsAtYear(year)` | `model/published-periods.js:31` | year → age (bridged) | `siderealYearSecondsAtAge`, `siderealYearSecondsAtYear` | The published sidereal year of date, SI seconds — the one-family λ̇ channel inside the window, the mass-loss law beyond (plan 09: the `lengths` surface's days r | — | *not exposed by name* |

### `cardinal-instants` — fills a forward binding

*No of-date function of its own (its quantities are J2000 constants or read the earlier slices).*

### `surface`

| function | home | axis | reads | the law, in the code's words | window | live values at the axis's epochs |
|---|---|---|---|---|---|---|
| `lodSecondsAtYear(year)` | `model/surface.js:108` | year → age (bridged) | `lodSecondsAtAge` | The Layer-2 mean day of date — the tidal + GIA base the deep-time law | — | 86400 · 86399.741 · 86375.541 |
| `lodRealSecondsAtYear(year)` | `model/surface.js:112` | year | — | LOD_real of date — the Layer-4 observable (the simulator's Solar Day, | — | 86400.002 · 86399.743 · 86375.544 |
| `alphaAtYear(year)` | `model/surface.js:114` | year → age (bridged) | `earthMoiFactorAtAge` | The Earth's moment-of-inertia factor α(t) of date (the ice/GIA history), on the engine year through the one converter. | — | 0.3306947 · 0.33069482 · 0.33069431 |
| `moonDistanceKmAtYear(year)` | `model/surface.js:116` | year | — | The Moon's mean distance of date, km — the cited Earth–Moon history (AstroGeo22) on the engine year; NaN beyond its span. | — | 384399.07 · 384398.61 · 384360.58 |
| `meanPeriodYearsAtYear(year)` | `model/surface.js:153` | year → age (bridged) | `lunisolarPrecessionPeriodYearsAtAge` | The mean lunisolar precession period T_p(t), years — 1,296,000/the precession RATE of date (25,771.6 at J2000): THE published deep-time clock. | — | 25771.575 · 25771.429 · 25758.511 |
| `meanRateArcsecPerYrAtYear(year)` | `model/surface.js:155` | year → age (bridged) | `lunisolarPrecessionRateArcsecPerYrAtAge` | THE PRECESSION RATE OF DATE ψ̇(t) = [ω/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] × cos ε̄(t)/cos ε̄(0), ″/yr — the constant's scaling on the spin and the lunar torque t | — | 50.287962 · 50.288247 · 50.313466 |
| `torqueRateArcsecPerYrAtYear(year)` | `model/surface.js:157` | year → age (bridged) | `lunisolarTorqueRateArcsecPerYrAtAge` | THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — the spin and torque scaling alone (the hybrid obliquity integration's integrand: its ow | — | 50.287962 · 50.288235 · 50.31247 |
| `torquePeriodYearsAtYear(year)` | `model/surface.js:159` | year → age (bridged) | `lunisolarTorquePeriodYearsAtAge` | 1,296,000/the torque rate, years. @param {number} year @returns {number} | — | 25771.575 · 25771.435 · 25759.022 |
| `precessionObliquityFactorAtYear(year)` | `model/surface.js:161` | year → age (bridged) | `precessionObliquityFactorAtAge` | cos ε̄(t)/cos ε̄(0) — the rate of date's obliquity factor on the constant (1 at J2000; 1.0075 at the Devonian, 1.0245 at 2.46 Ga). | — | 1 · 1.0000002 · 1.0000198 |
| `meanObliquityCitedDegAtYear(year)` | `model/surface.js:163` | year → age (bridged) | `meanObliquityCitedDegAtAge ⇐ meanObliquityDegAtAge` | THE CITED MEAN OBLIQUITY OF DATE ε̄(t), degrees — Farhat et al. | — | 23.2545 · 23.254468 · 23.251859 |
| `solarTorqueFactorOfDateAtYear(year)` | `model/surface.js:169` | year | — | THE PRECESSION OF DATE — the solar-torque factor 1 + f_S·([(1 − e²)/(1 − e₀²)]^(−3/2) − 1) at the eccentricity of date (1 at J2000; +3.2·10⁻⁴ on the million-yea | — | 1 · 1.0000506 · 1.0003818 |
| `ellipticityRatioOfDateAtYear(year)` | `model/surface.js:171` | year | — | THE PRECESSION OF DATE — J₂(t)/J₂₀, the oblateness of date from the GIA channel (ψ̇ ∝ J₂; 1 at J2000, bounded ±5·10⁻⁴; dJ₂/dt at J2000 = the observed satellite | — | 1 · 1.0001657 · 0.99946398 |
| `lunarTorqueFactorAtYear(year)` | `model/surface.js:173` | year → age (bridged) | `lunarTorqueFactorAtAge` | (a₀/a_M(t))³ — the lunar torque's growth on the recession history. | — | 1 · 1.0000036 · 1.0003004 |
| `torqueTermAtYear(year)` | `model/surface.js:175` | year → age (bridged) | `precessionTorqueTermAtAge ⇐ torqueTermAtAge` | f_S + (1 − f_S)(a₀/a_M)³ — the torque term of the composed precession rate. | — | 1 · 1.0000024 · 1.0002041 |
| `spinAxisInertialRateArcsecPerYrAtYear(year)` | `model/surface.js:187` | year → age (bridged) | `lunisolarPrecessionRateArcsecPerYrAtAge` | THE SPIN AXIS'S INERTIAL PRECESSION RATE OF DATE, ″/yr — the composed rate scaled by the hybrid's self-anchor factor (the inertial-to-general ratio at J2000, th | — | 50.384552 · 50.384838 · 50.410105 |
| `apsidalPeriodYearsAtYear(year)` | `model/surface.js:210` | year | `inclinationPrecessionYearsAtYear` | The apsidal (perihelion vs the stars) period of date, JULIAN years — the ONE movement's own apsidal rate (the scene's perihelion; anom/(anom − sid) of the one f | — | 111581.38 · 130203.91 · 199661.53 |
| `apsidalPerPrecessionAtYear(year)` | `model/surface.js:212` | year | `inclinationPrecessionYearsAtYear`, `publishedAxialPrecessionYearsAtYear` | T_aps(t) / T_p(t) — the apsidal period in of-date precession periods (4.33 at J2000, a reading; 0.84 … 9.9 across ±26 kyr, measured); null beyond the published | null outside its span | 4.3296294 · 4.9210641 · 7.7220117 |
| `periOfDatePeriodYearsAtYear(year)` | `model/surface.js:217` | year | `inclinationPrecessionYearsAtYear`, `publishedAxialPrecessionYearsAtYear` | T_peri(t) = 1/(1/T_p + 1/T_aps) — the perihelion-of-date period (equinox precession + inertial perihelion motion, frame arithmetic at every epoch), JULIAN years | null outside its span | 20936.048 · 21989.951 · 22891.683 |
| `periOfDatePerPrecessionAtYear(year)` | `model/surface.js:223` | year | `inclinationPrecessionYearsAtYear`, `publishedAxialPrecessionYearsAtYear` | T_peri(t) / T_p(t) (0.812 at J2000 — the J2000 reading); null beyond the published window. | null outside its span | 0.81236969 · 0.83111144 · 0.88534755 |
| `distanceKmAtYear(year)` | `model/surface.js:347` | year | — | The same distance of date under the Moon's own key — the cited history on the engine year; NaN beyond its span. | — | 384399.07 · 384398.61 · 384360.58 |
| `distanceCorrectedKmAtYear(year)` | `model/surface.js:351` | year → age (bridged) | `meanMoonDistanceCorrectedAtAge ⇐ distanceCorrectedKmAtAge` | The Kepler-effective distance of date, km — the cited distance plus the solar tidal shift Δa of date (moon/month-chain distanceCorrectedKmAtAge; massChain.moonD | — | 384748.44 · 384747.98 · 384709.87 |
| `axialTiltAtYear(year)` | `model/surface.js:359` | year → age (bridged) | `bandAtAge`, `stateAtAge` | PLAN 31 B — the Moon's axial tilt OF DATE: the Cassini state on the regime of date (ONE home | null outside its span | {obliquityToOrbitDeg, obliquityToLaplacePoleDeg, state, moonDistanceRE, …} · {obliquityToOrbitDeg, obliquityToLaplacePoleDeg, state, moonDistanceRE, …} · {obliquityToOrbitDeg, obliquityToLaplacePoleDeg, state, moonDistanceRE, …} |
| `lonDegAtJD(jd)` | `model/surface.js:406` | JD | — | The apparent-position chain (truncated Meeus Ch. 47 series on | — | 223.31871 · 43.82075 |
| `betaDegAtJD(jd)` | `model/surface.js:408` | JD | — | The Moon's geocentric ecliptic latitude of date, degrees — the same truncated series' latitude terms, JD(UT). | — | 5.1715837 · -4.1189916 |
| `distanceKmAtJD(jd)` | `model/surface.js:410` | JD | — | The Moon's geocentric distance of date, km — the series' distance terms, JD(UT). | — | 402444.8 · 367747.97 |
| `sunLonDegAtJD(jd)` | `model/surface.js:420` | JD | — | The Sun's geometric ecliptic longitude of date, degrees — the eclipse tier's certified Sun chain, JD(UT). | — | 280.38218 · 281.4096 |
| `sunLonCompletedDegAtJD(jd)` | `model/surface.js:432` | JD | — | The COMPLETED tier Sun (K8b follow-up, owner-approved injection): | — | 280.37807 · 281.41273 |
| `sunApparentLonDegAtJD(jdUT)` | `model/surface.js:436` | JD | — | The APPARENT Sun (completed geometric − the derived aberration constant + the leading nutation terms on the model's own arguments) — the quantity Horizons' obse | — | 280.36848 · 281.40628 |
| `umbraGroundAtJD(jd)` | `model/surface.js:465` | JD | — | 20.3g location tier (see eclipse/besselian.cjs): | — | null · null |
| `gmstDegAtJD(jdUT)` | `model/surface.js:467` | JD | — | THE ONE GMST — mean sidereal time at Greenwich, degrees, at a UT JD (eclipse/besselian.cjs computeGmstDeg; the observer tier's hour angle). | — | 280.46062 · 99.858737 |
| `shadowRadiiAtJD(jdUT)` | `model/surface.js:471` | JD | — | The shadow cone's radii on the fundamental plane at JD(UT): the Besselian l₁/l₂ in km (the umbra signed, <0 total), γ and the Moon's geocentric distance — the s | — | {penumbraKm, umbraKm, gamma, moonDistanceKm} · {penumbraKm, umbraKm, gamma, moonDistanceKm} |

Aliases (one name standing for another, no computation): `siderealYearSecondsAtYear` = `yearLengthsM.siderealYearSecondsAtYear` (`model/surface.js:119`)
<!-- /generated:doc113-model-slices -->

## 11. The forward bindings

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

## 12. The measures this map is built on

<!-- generated:doc113-measures -->
| measure | value |
|---|---|
| of-date function definitions (distinct names) | 173 (170) |
| by axis | of date 11 · age 97 · year 53 · JD 12 |
| by form | function 84 · const 35 · property 53 · const (conditional) 1 |
| aliases | 5 |
| edges (an of-date body reading an of-date name) | 184 |
| names read from a deps parameter, resolved through their wiring | 14 |
| names read and wired nowhere | 2 — `projOfDate`, `orbitTiltCosAtAge` |
| one name defined in two files | 3 — `meanDeltaTSecondsAtAge` (deltat/deep-time-chain.js, model/delta-t.js); `lodSecondsAtAge` (deltat/deep-time.cjs, earth/day-length-law.cjs); `stateAtAge` (earth/day-length-law.cjs, moon/cassini-state.cjs) |
| year/JD-functions reading an age-function | 20 (bridged 20, unbridged 0) |
| functions without a doc line (the ratchet — driven to zero in the code, never hidden here) | 0 of 173 |
| functions declaring a window | 48 |
| functions the composed model or the deep-time chain exposes by name (evaluated at the fixed epochs) | 112 of 173 |
| the epochs | engine years 2000 · −10,000 · −1,000,000; ages 0 · 100 · 400 · 2,460 Ma; JD 2451545.0 (J2000) · 1356182.5 (−1000 CE) |
| modules with of-date functions and no tier | 3 — `climate/ice-response.cjs`, `earth/day-length-law.cjs`, `sun/insolation-of-date.cjs` |
| parse failures | 0 |
<!-- /generated:doc113-measures -->

## 13. The walk-throughs

Eight headline quantities, each rendered as the derivation graph's own path: the root function, then every of-date function it reads, down to the leaves (a J2000 input or a function that reads no other epoch-dependent one). Each step carries its home, the law in the code's words, its window and its live values at the fixed epochs. An injected read continues through the function that fills it. These are the "how is this determined" answers; the tables above are the whole graph they are cut from.

<!-- generated:doc113-walkthroughs -->
### The astronomical unit of date

the J2000 AU scaled by the solar-mass law on the age — Driver 2. Root `meanAuAtAge`; values at the ages 0 · 100 · 400 · 2,460 Ma, an age-function's values at the ages.

- `meanAuAtAge(tMa)` — `deltat/deep-time-chain.js:605` · age · The astronomical unit of date, km: the J2000 AU on the solar-mass law — Driver 2, a(t) = a₀·(1 − f·t) with f the cited mass-loss fraction per year (a ∝ 1/μ to f · **149,597,870.7 · 149,596,479.56 · 149,592,306.13 · 149,563,648.63**
  - `massLossScaledLinearAtAge(tMa, valueJ2000, massLossFracPerYear)` — `planets/orbit-chain.cjs:26` · age · The solar-mass law on any heliocentric length: value(t) = value₀·(1 − f·t), f the cited mass-loss fraction per year and t the age in years — Driver 2's first-or · ***needs (tMa, valueJ2000, massLossFracPerYear)***

### The Moon's distance of date

the cited Earth–Moon history (Farhat et al. 2022, AstroGeo22) interpolated on the age — the surface's moonDistanceKmAtYear reads it through the one converter. Root `distanceMetresAtAge`; values at the ages 0 · 100 · 400 · 2,460 Ma, an age-function's values at the ages.

- `distanceMetresAtAge(tMa)` — `deltat/moon-distance-history.cjs:109` · age · The Moon's distance of date, metres: today's distance × the cited ratio a(t)/a₀ (AstroGeo22, Farhat et al. · **384,399,070 · 380,602,044.45 · 368,396,088.65 · 321,185,738.3**
  - `ratioAtAge(tMa)` — `deltat/moon-distance-history.cjs:90` · age · the ratio a(t)/a₀ · null outside its span · **1 · 0.99012218 · 0.95836883 · 0.83555285**

### The day of date (LOD)

the Earth's angular-momentum budget on the Moon's distance and the moment of inertia (the J2000 identities and the day lengths: doc 110 chain 3). Root `lodSecondsAtYear`; values at the engine years 2000 · −10,000 · −1,000,000, an age-function's values at the ages.

- `lodSecondsAtYear(year)` — `model/surface.js:108` · year → age · The Layer-2 mean day of date — the tidal + GIA base the deep-time law · **86400 · 86399.741 · 86375.541**
  - `lodSecondsAtAge(t_Ma)` — `deltat/deep-time.cjs:111` · age · Layer 1/2 mean LOD — THE DAY OF DATE of the one-home law: the vertical angular momentum L_z = C(α, ω) ω cos ε̄ + L_orb(a) ⟨cos⟩ conserved up to the solar tide's · **86400 · 84356.45 · 78387.56 · 61006.363** · (also defined in `earth/day-length-law.cjs:185`)

### The tropical year of date

the sidereal year on the solar-mass law less the equinox's advance (the year lengths of date as one family: doc 110 chain 3). Root `publishedTropicalYearSecondsAtYear`; values at the engine years 2000 · −10,000 · −1,000,000, an age-function's values at the ages.

- `publishedTropicalYearSecondsAtYear(year)` — `model/published-periods.js:24` · year → age · The published tropical year of date, seconds: the deep-time chain's tropical year on the engine year through the one converter — the one-family year lengths' tr · **31,556,925.26 · 31,556,955.94 · 31,556,918.68 (via `tropicalYearSecondsAtYear`)**
  - `tropicalYearSecondsAtAge(t_Ma)` — `deltat/deep-time.cjs:204` · age · Tropical year of date, seconds — the sidereal year less the equinox's own motion over one year: one turn per the composed lunisolar precession period T_p(t), 1/ · **31,556,925.26 · 31,556,280.51 · 31,554,316.78 · 31,541,080.41**
    - `lodSecondsAtAge(t_Ma)` — `deltat/deep-time.cjs:111` · age · Layer 1/2 mean LOD — THE DAY OF DATE of the one-home law: the vertical angular momentum L_z = C(α, ω) ω cos ε̄ + L_orb(a) ⟨cos⟩ conserved up to the solar tide's · **86400 · 84356.45 · 78387.56 · 61006.363** · (also defined in `earth/day-length-law.cjs:185`)
  - `tropicalYearSecondsAtYear` — injected, filled by `publishedTropicalYearSecondsAtYear`
    - `publishedTropicalYearSecondsAtYear(year)` — `model/published-periods.js:24` · year → age · The published tropical year of date, seconds: the deep-time chain's tropical year on the engine year through the one converter — the one-family year lengths' tr · **31,556,925.26 · 31,556,955.94 · 31,556,918.68 (via `tropicalYearSecondsAtYear`)** · (seen above)

### The precession period of date

the composed lunisolar clock on the cited history — the falsification criterion's first leg (the Earth clock's formula and live values: doc 110 chain 2). Root `publishedAxialPrecessionYearsAtYear`; values at the engine years 2000 · −10,000 · −1,000,000, an age-function's values at the ages.

- `publishedAxialPrecessionYearsAtYear(year)` — `model/published-periods.js:18` · year → age · The published axial precession period of date, years: the deep-time chain's T_p(t) on the engine year through the one converter; the certified J2000 period wher · **25771.576 · 26458.487 · 25856.154 (via `axialPrecessionYearsAtYear`)**
  - `axialPrecessionYearsAtYear(y)` — `earth/year-lengths.cjs:129` · year · Axial precession period of date (equinox regression beat), JULIAN years. · **25771.576 · 26458.487 · 25856.154**
  - `lunisolarPrecessionPeriodYearsAtAge(t_Ma)` — `deltat/deep-time.cjs:158` · age · The mean lunisolar precession period T_p(t), years — 1,296,000/ψ̇(t) on the rate of date; 25,771.6 at J2000 (the model's one J2000 precession reading, S5). · **25771.575 · 24608.581 · 21243.234 · 11976.163**
    - `composedPeriodYearsAtAge(tMa)` — `earth/precession-composed.cjs:162` · age · THE PRECESSION PERIOD OF DATE T_p(t), years: 1,296,000 / ψ̇(t) on the composed rate. · **25771.575 · 24608.581 · 21243.234 · 11976.163 (via `lunisolarPrecessionPeriodYearsAtAge`)**
      - `composedRateArcsecPerYrAtAge(tMa)` — `earth/precession-composed.cjs:155` · age · THE PRECESSION RATE OF DATE ψ̇(t), ″/yr — the constant × cos ε̄(t)/cos ε̄(0): the published rate (T_p(t) = 1,296,000/ψ̇, the obliquity beat, the tropical year o · null outside its span · **50.287962 · 52.664556 · 61.00766 · 108.21496 (via `lunisolarPrecessionRateArcsecPerYrAtAge`)**
        - `obliquityFactorAtAge(tMa)` — `earth/precession-composed.cjs:135` · age · The obliquity factor of the composed RATE, cos ε̄(t)/cos ε̄(0) on the cited mean obliquity history — 1 when no history is injected (the constant alone). · **1 · 1.0019188 · 1.0076121 · 1.0245234 (via `precessionObliquityFactorAtAge`)**
        - `torqueRateArcsecPerYrAtAge(tMa)` — `earth/precession-composed.cjs:140` · age · THE PRECESSION CONSTANT OF DATE as a rate on the J2000 obliquity, ″/yr — [ω(t)/ω₀]·p₀·[f_S + (1 − f_S)(a₀/a_M)³] = α(t)·cos ε̄₀. · null outside its span · **50.287962 · 52.563698 · 60.546775 · 105.62468 (via `lunisolarTorqueRateArcsecPerYrAtAge`)**
          - `lodSecondsAtAge(t_Ma)` — `deltat/deep-time.cjs:111` · age · Layer 1/2 mean LOD — THE DAY OF DATE of the one-home law: the vertical angular momentum L_z = C(α, ω) ω cos ε̄ + L_orb(a) ⟨cos⟩ conserved up to the solar tide's · **86400 · 84356.45 · 78387.56 · 61006.363** · (also defined in `earth/day-length-law.cjs:185`)
          - `torqueTermAtAge(tMa)` — `earth/precession-composed.cjs:125` · age · The torque term f_S + (1 − f_S)·(a₀/a_M)³·R — the bracket of the composed precession rate (deltat/deep-time.cjs; layer0 spells the SAME operations, the layer0 g · null outside its span · **1 · 1.0205315 · 1.0923464 · 1.4830738 (via `precessionTorqueTermAtAge`)**
            - `lunarTorqueFactorAtAge(tMa)` — `earth/precession-composed.cjs:114` · age · The lunar torque's distance factor (a₀/a_M(t))³ on the cited Earth–Moon distance — the Moon's share of the precession constant grows as the Moon was closer; nul · **1 · 1.0302287 · 1.1360618 · 1.7142661**
              - `moonDistanceMetresAtAge` — injected, filled by `distanceMetresAtAge`
                - `distanceMetresAtAge(tMa)` — `deltat/moon-distance-history.cjs:109` · age · The Moon's distance of date, metres: today's distance × the cited ratio a(t)/a₀ (AstroGeo22, Farhat et al. · **384,399,070 · 380,602,044.45 · 368,396,088.65 · 321,185,738.3**
                  - `ratioAtAge(tMa)` — `deltat/moon-distance-history.cjs:90` · age · the ratio a(t)/a₀ · null outside its span · **1 · 0.99012218 · 0.95836883 · 0.83555285**

### The mean obliquity of date

the cited mean obliquity history, the cosine factor of the precession rate (the obliquity's readers and the hybrid: doc 110 chain 4). Root `meanObliquityCitedDegAtYear`; values at the engine years 2000 · −10,000 · −1,000,000, an age-function's values at the ages.

- `meanObliquityCitedDegAtYear(year)` — `model/surface.js:163` · year → age · THE CITED MEAN OBLIQUITY OF DATE ε̄(t), degrees — Farhat et al. · **23.2545 · 23.254468 · 23.251859**
  - `meanObliquityCitedDegAtAge` — injected, filled by `meanObliquityDegAtAge`
    - `meanObliquityDegAtAge(tMa)` — `earth/mean-obliquity-history.cjs:77` · age · the cited mean obliquity, degrees · null outside its span · **23.2545 · 22.997325 · 22.217694 · 19.730431**

### ΔT of date

TT − UT: the integral of the day's excess, the stack and the swing on top (the clock and the cardinal points: doc 110 chain 5; the swing: doc 104). Root `frameworkDeltaTSecondsAtJD`; values at the JD 2451545.0 (J2000) · 1356182.5 (−1000 CE), an age-function's values at the ages.

- `frameworkDeltaTSecondsAtJD(jd)` — `model/lunar-theory.js:217` · JD → age · ΔT of date on a UT Julian Day, seconds: the anchor plus the chain's ΔT with its TWO ages named — the raw integral on the TT age, the fitted era corrections on t · **-0.00086857648 · 25208.416 (via `deltaTSecondsAtJD`)**
  - `meanDeltaTSecondsAtAge(tMa)` — `deltat/deep-time-chain.js:564` · age · ΔT in SI seconds at age tMa, RELATIVE TO J2000 (0 at tMa = 0); the raw Simpson integral plus the post-integration terms the flags switch, added one by one in th · **0 · 39,865,467,635,000 · 622,722,270,750,000 · 18,995,473,824,000,000** · (also defined in `model/delta-t.js:17`)

### The Sun's mean longitude at an eclipse instant

the eclipse tier's Sun of date on the TT instant (the certified chain: doc 20 § Sun Longitude; the eclipse formula of date: doc 111 §1.46). Root `sunMeanLongitudeDegAtJD`; values at the JD 2451545.0 (J2000) · 1356182.5 (−1000 CE), an age-function's values at the ages.

- `sunMeanLongitudeDegAtJD(jdUT)` — `eclipse/besselian.cjs:143` · JD · the mean Sun's tropical longitude at the UT JD — read at the ENGINE year of the instant (deps.yearFromJD) · ***not exposed by name***
<!-- /generated:doc113-walkthroughs -->
