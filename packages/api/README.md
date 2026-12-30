# @essrt/api — the ESSRT model API and MCP server

One handler over the assembled ESSRT model (`@essrt/physics` `createModel()`), two
transports: HTTP (`node:http`) and MCP (JSON-RPC 2.0 over stdio). Nothing is computed
here — every value is a read of the model's published surfaces, so an API answer, an
MCP tool result, the simulator's panel and the website's calculator agree by construction.
Zero runtime dependencies. The package is private and build-only until the hosting
decision: run it locally from a checkout of the
[public repository](https://github.com/dvansonsbeek/3d).

<!-- generated:api-readme-identity -->
`@essrt/api` 0.12.0 (the OpenAPI contract's `info.version`) over model **v34.1** — constants eebad9971bf1862d…, coefficients f958c725d0b22916…, citation `doi:10.21203/rs.3.rs-8758810/v5`. The routes below are the 17 of `openapi.json`; the API gate (`npm run test:api`) holds the handler to them in both directions, and the MCP gate (`npm run test:mcp`) holds the 14 tools to the routes.
<!-- /generated:api-readme-identity -->

## Running it

```bash
npm ci                                   # once, at the repository root
node packages/api/src/server.js [port]   # HTTP on http://localhost:8787 by default
node packages/api/src/mcp-server.js      # MCP over stdio
```

The repository ships `.mcp.json` registering the stdio server as `essrt-model` for
Claude Code; any MCP client takes the same command. Both transports delegate every
query to the same `handle()` in `src/app.js`.

## The contract

`openapi.json` (OpenAPI 3.1) is the one home of every route, parameter and served field.
Every data payload is described by a named schema under `components.schemas`, and the
API gate holds the handler to it in both directions: a field the handler serves without a
schema line fails, and a schema line no request serves fails. The tables below are
rendered from that file by `tools/docs/render-package-readmes.mjs` and checked by
`npm run docs:tables`, so they cannot drift from the contract.

**Every response is a provenance envelope** — `meta` (the API version, the model
version, the constants and coefficients hashes, the timescale, the echoed input, the
citation DOI) and `data`. The same model version and the same request give a
byte-identical body, verifiable by the strong `ETag`. A pinned `/v1/versions/{id}` is
cache-immutable.

**Time axes.** `year` is the model year on the SI axis (decimal, J2000 = 2000.0);
`jd` is JD(TT). Two routes work on UT, and say so in `meta.timescale`: the eclipse
search (its window and instants are JD on the UT axis, with TT alongside) and the
rise/set tier (a civil date's local mean day). The validity span is ±500 Myr about
J2000; an epoch outside it is refused with an RFC 9457 `problem+json` body, never
extrapolated. Inside it, a quantity a published surface does not resolve at the epoch is
served as `null` — the anomalistic and apsidal family beyond ±2 Myr, the hybrid obliquity
beyond ±10 Myr, a dLOD/dt channel the chain cannot read — never a fallback.

**Errors** are RFC 9457 problems: `type` (a URI under
`https://holisticuniverse.com/api/problems/`), `title`, `status`, `detail`, and the
members the case needs (an unknown section, body, curve or quantity lists the known ones).

## Routes

<!-- generated:api-readme-routes -->
| Route | Serves | Parameters | Data schema |
|---|---|---|---|
| `GET /v1/versions` | List model releases (changelog, hashes, citation, validity spans) | — | [VersionsData](#versionsdata) |
| `GET /v1/versions/{id}` | One model release, immutable (cacheable forever) | id | [VersionRecord](#versionrecord) |
| `GET /v1/epoch` | Deep-time epoch quantities at year(s) or JD(s), by section: the solar day's two bases, α, ΔT, the sidereal and tropical years in seconds and in both day units, the sidereal and stellar days with the Solar Day's layers and the dLOD/dt budget, the Moon's distance, the axial precession period of date and the lunisolar clock's other periods with the AU of date — every field documented in the EpochRecord schema | year, jd, years, jds, start, stop, step, sections?, format? | [EpochData](#epochdata) |
| `GET /v1/cardinal-points` | Solstice and equinox instants at epoch(s): the crossing JD, the Sun's RA at the crossing and the per-point year length | year, jd, years, jds, start, stop, step, types? | [CardinalPointsData](#cardinalpointsdata) |
| `GET /v1/cardinal-structure` | One-source cardinal structure at epoch(s): per-point year length, equation-of-centre crossing offset, the e(t)-proportional spread and the anomalistic year (SI seconds) — every epoch; absolute dates deliberately absent (see /v1/cardinal-points) | year, jd, years, jds, start, stop, step, types? | [CardinalStructureData](#cardinalstructuredata) |
| `GET /v1/earth` | Earth at epoch(s): the hybrid obliquity with its band (inside ±10 Myr), the cited mean obliquity of date, the drawn-scene tilt with its band, eccentricity, inclination, perihelion longitude and ascending node | year, jd, years, jds, start, stop, step | [EarthData](#earthdata) |
| `GET /v1/moon` | The Moon at epoch(s): the distance, the five months of date, the perigee and node periods against the fixed stars with their beat, the free inclination to the Laplace plane, the Cassini-state tilt of date, and the eclipse formula of date — the next lunar and solar eclipse after the epoch, the recurrences of date and the eclipse statistics on the mean elements, tagged by regime (certified inside the canon's span −1999…+3000, reproducible beyond) | year, jd, years, jds, start, stop, step | [MoonData](#moondata) |
| `GET /v1/bodies` | List the bodies (the seven planets of the model's N-body chain) with the accuracy statement | — | [BodiesData](#bodiesdata) |
| `GET /v1/bodies/{body}` | One body: its structural record and its elements of date from the N-body chain (perihelion longitude, invariable-plane node and inclination, eccentricity), with the frames block and the accuracy statement | body, year, jd | [BodyData](#bodydata) |
| `GET /v1/values` | The rendered model-values registry: the key list and the coefficients identity | — | [ValuesData](#valuesdata) |
| `GET /v1/values/{key}` | One rendered registry value | key | [ValueData](#valuedata) |
| `GET /v1/derivations/{quantity}` | The structural derivation of a published period: its formula in words, the J2000 period, the document and the registry key that carry it (the of-date values are on /v1/epoch) | quantity | [DerivationData](#derivationdata) |
| `GET /v1/climate` | The L1 orbital-forcing component of the climate formula (permil) at epoch(s) — the engine's own physical line set | year, jd, years, jds, start, stop, step | [ClimateData](#climatedata) |
| `GET /v1/cross-validation/{curve}` | The model against a published reference curve at epoch(s) — Berger 1978, La2004 or Stephenson 2016; the model is the source, the curve the comparison | curve, year, jd, years, jds, start, stop, step | [CrossValidationData](#crossvalidationdata) |
| `GET /v1/eclipses/{kind}` | Geocentric eclipse search over a window (max 500 years): type, greatest-eclipse JD (UT, with TT alongside), magnitudes or diameter ratio, beta, Moon distance. lat+lon add an observer: lunar events gain geometric horizon visibility at maximum eclipse, solar events gain local circumstances (observer windows max 20 years). Ground tracks are a documented non-goal. | kind, startYear?, stopYear?, startJd?, stopJd?, lat?, lon?, visibleOnly? | [EclipsesData](#eclipsesdata) |
| `GET /v1/observer/rise-set` | Sunrise, sunset, moonrise, moonset and the two upper transits at a place on a civil date's LOCAL MEAN day (midnight − λ/360 in UT): the observer tier of @essrt/physics (geometric altitude on the model's apparent places of date, the standard Meeus thresholds, the Moon's on its parallax of date), held to seconds against astropy. Each instant as JD(UT), UT and local mean time (UT + λ/15 — no civil zone, no daylight saving); state normal / no-rise / no-set / always-up / always-down. Era −8000..12000. | lat?, lon?, date?, body? | [RiseSetData](#risesetdata) |
| `POST /v1/counterfactual` | Inject overridden constants and read the resulting solar system at a year — the output carries the counterfactual's OWN constants hash; validation targets are refused | JSON body | [CounterfactualData](#counterfactualdata) |
<!-- /generated:api-readme-routes -->

`/v1/epoch` takes `sections` to select what it serves; every `EpochRecord` field names
its section in brackets. `format=csv` renders a time series with one column per field.

## Served fields

Each route's `data` is one of these schemas; nested objects are linked. A type written
`number | null` is refused as `null` where the field's description says so.

<!-- generated:api-readme-fields -->
#### VersionsData

| Field | Type | Meaning |
|---|---|---|
| `versions` | [VersionRecord](#versionrecord)[] |  |
| `current` | string | the live model version |

#### VersionRecord

one model release

| Field | Type | Meaning |
|---|---|---|
| `modelVersion` | string | the shipped model identity (vMAJOR.MINOR) |
| `status` | string: `current` |  |
| `constantsHash` | string | content hash of the injected constants |
| `coefficientsHash` | string | content hash of the shipped fitted coefficients |
| `citation` | string | doi:… of the preprint |
| `validitySpan` | [ValiditySpan](#validityspan) |  |

#### ValiditySpan

| Field | Type | Meaning |
|---|---|---|
| `minYear` | number | first served model year |
| `maxYear` | number | last served model year |
| `note` | string | what the span rests on and which quantities are served inside a narrower domain |

#### EpochData

| Field | Type | Meaning |
|---|---|---|
| `epochs` | [EpochRecord](#epochrecord)[] |  |

#### EpochRecord

one epoch's quantities. Each field belongs to a section, named in brackets; the `sections` query parameter selects sections, `year` and `jd` are always present. A field a published surface refuses at the epoch is null — never a fallback.

| Field | Type | Meaning |
|---|---|---|
| `year` | number | the model year (decimal, SI axis) |
| `jd` | number | JD(TT) of the epoch |
| `lodRealSeconds` | number | [lod] LOD_real, the observable solar day of date in SI seconds — the kinematic day + the ecliptic term + the calibrated ΔT cycle stack (the simulator's Solar Day row; 86,400.0017 at J2000) |
| `lodMeanSeconds` | number \| null | [lod] the Layer-2 mean day of date in SI seconds — the tidal + GIA base the deep-time law gives, the day the paleo anchors and the ΔT integrand ride (the SI day at J2000) |
| `alpha` | number | [alpha] the Earth's moment-of-inertia factor α(t) of date (the GIA channel; IERS 2010 at J2000) |
| `deltaTSeconds` | number | [deltaT] ΔT = TT − UT of date in seconds, absolute (the joint fit's anchor + the integrated day) |
| `siderealYearSeconds` | number | [siderealYearSeconds] the sidereal year of date in SI seconds — the mass-loss law and the banked planetary λ̇ ratio |
| `tropicalYearSeconds` | number | [tropicalYearSeconds] the mean tropical year of date in SI seconds — the one-family value inside ±2 Myr of J2000, the tidal-chain mean beyond |
| `tropicalYearSiDays` | number | [yearLengthDays] the tropical year of date counted in SI days of 86,400 s (the IAU convention; 365.2422 at J2000) |
| `tropicalYearLodDays` | number | [yearLengthDays] the tropical year of date counted in solar days OF DATE on LOD_real — the count the rock record keeps (365.24 today, ~402 at 380 Ma); exactly tropicalYearSeconds / lodRealSeconds |
| `siderealYearSiDays` | number | [yearLengthDays] the sidereal year of date in SI days |
| `siderealYearLodDays` | number | [yearLengthDays] the sidereal year of date in solar days of date; exactly siderealYearSeconds / lodRealSeconds |
| `anomalisticYearSiDays` | number \| null | [yearLengthDays] the anomalistic year of date in SI days (the one-family apsidal line); null beyond ±2 Myr, where the apsidal line is not resolved |
| `anomalisticYearLodDays` | number \| null | [yearLengthDays] the anomalistic year of date in solar days of date; null beyond ±2 Myr |
| `siderealDaySeconds` | number | [dayLengths] the sidereal day of date in SI seconds — the tropical year in solar days of date and one equinox turn per T_p(t), on LOD_real (86,164.09 at J2000) |
| `stellarDaySeconds` | number | [dayLengths] the stellar day of date in SI seconds — one rotation against the stars, 8.4 ms longer than the sidereal day at J2000 |
| `solarDayTidalBaselineSeconds` | number \| null | [dayLengths] the Solar Day's tidal baseline in SI seconds — the tidal law with α at its 3-Myr climate mean, plus the ecliptic missing-motion term (the climate-detrended day the full model oscillates about) |
| `solarDayTidalGiaSeconds` | number \| null | [dayLengths] the Solar Day's tidal + GIA layer in SI seconds — lodMeanSeconds (α of date) plus the ecliptic term |
| `solarDayAllCyclesSeconds` | number | [dayLengths] the Solar Day with the ΔT stack's four flagged millennial lines, without the core-mantle swing, in SI seconds; lodRealSeconds adds the swing |
| `dLodDtTidalMsPerCentury` | number \| null | [dayLengths] dLOD/dt from the Earth–Moon system's own braking on the cited histories (the recession, the mean obliquity's rate and the orbit tilt's), ms per century; +2.08 at J2000 |
| `dLodDtSolarMsPerCentury` | number \| null | [dayLengths] dLOD/dt from the Sun's tide's transfer of vertical angular momentum out of the Earth–Moon system, ms per century |
| `dLodDtGiaMsPerCentury` | number \| null | [dayLengths] dLOD/dt from α(t)'s rate (the GIA channel), ms per century; negative in the Holocene |
| `dLodDtStackMsPerCentury` | number \| null | [dayLengths] dLOD/dt from the ΔT stack's four flagged lines (a 50-yr central difference; the shortest harmonic 716 yr), ms per century |
| `dLodDtResonatorMsPerCentury` | number \| null | [dayLengths] dLOD/dt from the core-mantle swing (its analytic rate), ms per century |
| `dLodDtNetTidalGiaMsPerCentury` | number \| null | [dayLengths] tidal + solar + gia — the secular net (the IERS +1.75 ms/cy class at J2000) |
| `dLodDtNetAllCyclesMsPerCentury` | number \| null | [dayLengths] the secular net + the stack |
| `dLodDtNetRealMsPerCentury` | number \| null | [dayLengths] the secular net + the stack + the swing — the observable's rate |
| `moonDistanceKm` | number | [moonDistanceKm] the Moon's mean distance of date in km — the cited Earth–Moon history (Farhat et al. 2022, AstroGeo22) |
| `axialPrecessionYears` | number | [axialPrecessionYears] T_p(t), the axial precession period of date in years — the one-family beat inside ±2 Myr of J2000 (25,771.6 at J2000), the composed lunisolar period beyond (21,282 at 380 Ma) |
| `apsidalPeriodYears` | number \| null | [precessionPeriods] T_aps(t), the apsidal period of date in Julian years — the perihelion against the stars, the one movement's own apsidal rate (111,581 at J2000); null beyond ±2 Myr |
| `apsidalPerPrecession` | number \| null | [precessionPeriods] T_aps / T_p (4.33 at J2000); null beyond ±2 Myr |
| `perihelionPeriodYears` | number \| null | [precessionPeriods] T_peri(t) = 1/(1/T_p + 1/T_aps), the perihelion-of-date period in Julian years — the equinox precession plus the perihelion's own motion (20,936 at J2000); null beyond ±2 Myr |
| `perihelionPerPrecession` | number \| null | [precessionPeriods] T_peri / T_p (0.812 at J2000); null beyond ±2 Myr |
| `obliquityBeatYears` | number | [precessionPeriods] the obliquity beat 2π/(ψ̇ᵢₙ(t) − \|s₃\|) at the instant, years — the shipped deep-time obliquity period (41,098 at J2000; a dated record sees the beat of the pole rate's mean over its window) |
| `nodalPeriodYears` | number | [precessionPeriods] the nodal period 1,296,000/\|s₃\| of Earth's orbit, years (68,751) — an orbital quantity, fixed at every epoch |
| `astronomicalUnitKm` | number | [precessionPeriods] the astronomical unit of date in km — Earth's semi-major axis on the solar-mass law (the IAU 2012 AU at J2000, smaller in the past) |

#### CardinalPointsData

| Field | Type | Meaning |
|---|---|---|
| `years` | [CardinalPointsRow](#cardinalpointsrow)[] |  |

#### CardinalPointsRow

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `points` | object (fields below) | keyed by type; only the requested types are present |
| `points.SS` | [CardinalPoint](#cardinalpoint) |  |
| `points.WS` | [CardinalPoint](#cardinalpoint) |  |
| `points.VE` | [CardinalPoint](#cardinalpoint) |  |
| `points.AE` | [CardinalPoint](#cardinalpoint) |  |

#### CardinalPoint

| Field | Type | Meaning |
|---|---|---|
| `jd` | number | the crossing instant, model JD on the UT axis — the apparent Sun of the one certified Sun |
| `raDeg` | number | the Sun's right ascension at the crossing, degrees (0/90/180/270 by construction) |
| `yearLengthDays` | number | the interval to the next crossing of the same type, SI days |

#### CardinalStructureData

| Field | Type | Meaning |
|---|---|---|
| `years` | [CardinalStructureRow](#cardinalstructurerow)[] |  |

#### CardinalStructureRow

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `meanTropicalYearSeconds` | number | the mean tropical year of date the four points spread about, SI seconds |
| `anomalisticYearSeconds` | number | the anomalistic year of date from the engine's ϖ(t), SI seconds |
| `points` | object (fields below) | keyed by type; only the requested types are present |
| `points.SS` | [CardinalStructurePoint](#cardinalstructurepoint) |  |
| `points.WS` | [CardinalStructurePoint](#cardinalstructurepoint) |  |
| `points.VE` | [CardinalStructurePoint](#cardinalstructurepoint) |  |
| `points.AE` | [CardinalStructurePoint](#cardinalstructurepoint) |  |

#### CardinalStructurePoint

| Field | Type | Meaning |
|---|---|---|
| `yearLengthSeconds` | number | the per-point year length of date, SI seconds — the mean tropical year plus the equation-of-centre layer on the movement's own e(t)/ϖ(t) |
| `eocOffsetSeconds` | number | the crossing's equation-of-centre offset from the mean Sun, seconds |
| `spreadSeconds` | number | the point's share of the e(t)-proportional spread about the mean tropical year, seconds |

#### EarthData

| Field | Type | Meaning |
|---|---|---|
| `years` | [EarthRecord](#earthrecord)[] |  |

#### EarthRecord

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `obliquityDeg` | number \| null | the hybrid obliquity of date — one torque law integrated on the N-body orbit plane, no fitted constant; served inside the banked series' span (±10 Myr) only, null beyond |
| `obliquityBand` | [ObliquityBand](#obliquityband) \| null | the hybrid's beat band at the year; null beyond ±10 Myr |
| `meanObliquityCitedDeg` | number | the cited mean obliquity of date ε̄(t), degrees — Farhat et al. 2022's column, a Myr-scale mean; NaN beyond 4,429 Ma |
| `sceneObliquityDeg` | number | the one tilt the simulator draws — the hybrid inside its domain, beyond it the cited mean carrying the hybrid's wobble about its beat mean, handed over C¹; a rendering rule, not a claim |
| `sceneObliquityBand` | [SceneObliquityBand](#sceneobliquityband) |  |
| `eccentricity` | number | Earth's orbital eccentricity of date — the banked N-body secular series |
| `inclinationDeg` | number | Earth's orbital inclination to the model's invariable plane, degrees |
| `perihelionLongitudeDeg` | number | the ecliptic longitude of perihelion of date, degrees |
| `ascendingNodeDeg` | number | the ascending node on the invariable plane, degrees |

#### ObliquityBand

the hybrid obliquity sampled over one beat period centred on the year — the quantity the model predicts at depth

| Field | Type | Meaning |
|---|---|---|
| `minDeg` | number |  |
| `maxDeg` | number |  |
| `periodYears` | number | the beat period at the year |

#### SceneObliquityBand

the drawn tilt's band: the centre is the cited mean of date, min/max the hybrid's swing about it, hybridMeanDeg the hybrid's own beat mean

| Field | Type | Meaning |
|---|---|---|
| `centreDeg` | number |  |
| `minDeg` | number |  |
| `maxDeg` | number |  |
| `hybridMeanDeg` | number |  |

#### MoonData

| Field | Type | Meaning |
|---|---|---|
| `years` | [MoonRecord](#moonrecord)[] |  |
| `note` | string |  |

#### MoonRecord

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `distanceKm` | number | the Moon's mean distance of date, km — the cited Earth–Moon history (Farhat et al. 2022) |
| `distanceCorrectedKm` | number \| null | the Kepler-effective distance of date, km — the cited distance plus the solar tidal shift Δa of date; null beyond the history |
| `siderealMonthDays` | number | the sidereal month of date in solar days of date (the model's published moon.siderealMonthDaysAtYear: the Δa-corrected Kepler month over the mean day) |
| `siderealMonthSeconds` | number \| null | the sidereal month of date in SI seconds — the month chain's Kepler month on the Δa-corrected distance of date; null beyond the history |
| `synodicMonthSeconds` | number \| null | the synodic month of date, SI seconds — the sidereal month beating against the sidereal year of date (29.5306 d at J2000) |
| `tropicalMonthSeconds` | number \| null | the tropical month of date, SI seconds — the sidereal month less the equinox's motion over one month, one turn per T_p(t) |
| `anomalisticMonthSeconds` | number \| null | the anomalistic month of date (perigee to perigee), SI seconds — the sidereal month beating against the perigee's period |
| `draconicMonthSeconds` | number \| null | the draconic (nodal) month of date, SI seconds — the sidereal month beating against the node's regression |
| `perigeePrecessionSeconds` | number \| null | the perigee's period of date against the fixed stars, SI seconds — the Laplace regime's oblateness term of date plus the solar term (3,232.6 d at J2000); the equinox-of-date period is 1/(1/T + 1/T_p) |
| `nodeRegressionSeconds` | number \| null | the node's regression period of date against the fixed stars, SI seconds (6,793.5 d at J2000; the eclipse statistics' nodeRegressionDays is the same period in days); the equinox-of-date period is 1/(1/T − 1/T_p) |
| `apsidalMeetsNodalSeconds` | number \| null | the beat of the anomalistic and draconic months — perigee and ascending node realign, SI seconds (2,190 d at J2000) |
| `freeInclinationDeg` | number \| null | the Moon's free inclination to its Laplace plane of date, degrees (5.157° at J2000, 16° at the history's edge; the eclipse statistics' inclinationDeg is the orbit's inclination to the ecliptic of date) |
| `axialTiltOfDate` | [MoonAxialTilt](#moonaxialtilt) \| null | null beyond the cited history |
| `eclipseFormula` | [EclipseFormula](#eclipseformula) \| null |  |

#### MoonAxialTilt

the Moon's Cassini state of date — a labelled band, never a dated event

| Field | Type | Meaning |
|---|---|---|
| `obliquityToOrbitDeg` | number | the spin axis's tilt to the orbit normal, degrees, signed: negative in today's state 2, positive in state 1 early |
| `obliquityToLaplacePoleDeg` | number | the tilt to the Laplace pole, degrees |
| `state` | number | the occupied Cassini state (1 or 2) |
| `moonDistanceRE` | number | the Moon's distance of date in Earth radii |
| `band` | object (fields below) | the figure's two readings × the inclination's two exponents |
| `band.minDeg` | number |  |
| `band.maxDeg` | number |  |

#### EclipseFormula

| Field | Type | Meaning |
|---|---|---|
| `regime` | string: `certified`, `reproducible` | certified inside the NASA Five Millennium Canon span, where the formula is gated to minutes against dated records; reproducible beyond, where the Moon's phase is the model's and the statistics are the prediction |
| `certifiedWindowYears` | object (fields below) |  |
| `certifiedWindowYears.min` | number |  |
| `certifiedWindowYears.max` | number |  |
| `nextLunar` | [EclipseOfDate](#eclipseofdate) \| null |  |
| `nextSolar` | [EclipseOfDate](#eclipseofdate) \| null |  |
| `recurrences` | object (fields below) |  |
| `recurrences.node` | [Recurrence](#recurrence)[] |  |
| `recurrences.anomaly` | [Recurrence](#recurrence)[] |  |
| `recurrences.year` | [Recurrence](#recurrence)[] |  |
| `statistics` | [EclipseStatistics](#eclipsestatistics) |  |

#### EclipseOfDate

the first eclipse after the epoch's instant by the eclipse formula of date (the finders' condition in closed form on the model's arguments of date)

| Field | Type | Meaning |
|---|---|---|
| `k` | number | the lunation number |
| `jdUT` | number | greatest eclipse, JD on the UT axis |
| `jdTT` | number | the same instant on TT (the model's ΔT) |
| `deltaTSeconds` | number |  |
| `jdSyzygyUT` | number | the opposition / conjunction, JD(UT) |
| `type` | string | the eclipse class |
| `gamma` | number | the shadow axis's least distance from Earth's centre in Earth radii, signed for lunar |
| `betaDeg` | number | the Moon's ecliptic latitude at syzygy, degrees |
| `nodeDistanceDeg` | number | the Moon's distance from the node, degrees |
| `moonDistanceKm` | number |  |
| `sunDistanceKm` | number |  |
| `regime` | string: `certified`, `reproducible` |  |
| `magnitudeUmbral` | number | lunar only |
| `magnitudePenumbral` | number | lunar only |
| `moonSunRatio` | number | solar only — the apparent Moon/Sun diameter ratio |

#### Recurrence

a primitive (months, cycles) pair of date whose argument shift per cycle is within the tolerance

| Field | Type | Meaning |
|---|---|---|
| `synodicMonths` | number |  |
| `cycles` | number | the argument's cycles over the span (draconic, anomalistic or Sun-longitude) |
| `shiftDegPerCycle` | number |  |
| `spanDays` | number | the span in SI days |
| `spanSolarDays` | number | the span in solar days of date |
| `spanYears` | number |  |
| `name` | string \| null | today's name where the pair is today's (tritos, Saros, inex, Metonic); null otherwise |

#### EclipseStatistics

the eclipses per year by class on the MEAN elements of date — a band, never a count of dated events

| Field | Type | Meaning |
|---|---|---|
| `eclipseYearDays` | number |  |
| `nodeRegressionDays` | number | the node's regression period of date, days |
| `seasonsPerYear` | number |  |
| `synodicMonthsPerYear` | number |  |
| `inclinationDeg` | number | the Moon's orbital inclination of date |
| `laplaceTiltDeg` | number | the Laplace plane's tilt from the ecliptic of date |
| `approximate` | boolean | true inside the Laplace-plane regime, where the ecliptic-plane statistics are approximate |
| `lunar` | object (fields below) |  |
| `lunar.limitDeg` | [EclipseLimits](#eclipselimits) |  |
| `lunar.sinFLimit` | [EclipseLimits](#eclipselimits) |  |
| `lunar.perYear` | object (fields below) |  |
| `lunar.perYear.any` | number |  |
| `lunar.perYear.umbral` | number |  |
| `lunar.perYear.total` | number |  |
| `solar` | object (fields below) |  |
| `solar.limitDeg` | [EclipseLimits](#eclipselimits) |  |
| `solar.sinFLimit` | [EclipseLimits](#eclipselimits) |  |
| `solar.perYear` | object (fields below) |  |
| `solar.perYear.any` | number |  |
| `solar.perYear.central` | number |  |

#### EclipseLimits

| Field | Type | Meaning |
|---|---|---|
| `penumbral` | number |  |
| `partial` | number |  |
| `total` | number |  |
| `central` | number |  |

#### BodiesData

| Field | Type | Meaning |
|---|---|---|
| `bodies` | string[] | the seven planets of the N-body chain |
| `accuracy` | [PlanetAccuracy](#planetaccuracy) |  |

#### PlanetAccuracy

| Field | Type | Meaning |
|---|---|---|
| `statement` | string |  |
| `residualDegRange` | number[] | [min, max] position residual against JPL Horizons, degrees |
| `reference` | string |  |

#### BodyData

| Field | Type | Meaning |
|---|---|---|
| `body` | string |  |
| `record` | [BodyRecord](#bodyrecord) |  |
| `at` | [BodyElements](#bodyelements)[] | the elements at the requested epoch(s); J2000 when none is given |
| `accuracy` | [PlanetAccuracy](#planetaccuracy) |  |
| `frames` | [BodyFrames](#bodyframes) |  |

#### BodyRecord

the body's structural inputs and the derived J2000 values (see frames.record)

| Field | Type | Meaning |
|---|---|---|
| `name` | string |  |
| `orbitalPeriodInputDays` | number |  |
| `longitudePerihelion` | number | IAU J2000 longitude of perihelion, degrees |
| `ascendingNodeInvPlane` | number | Souami & Souchay 2012 node on the invariable plane, degrees |
| `invPlaneInclinationJ2000` | number | degrees |
| `orbitalEccentricityJ2000` | number | DE440 |
| `axialTiltJ2000` | number | degrees |
| `obliquityMean` | number | the derived J2000 obliquity, degrees |
| `perihelionEclipticYears` | number | 1,296,000/g — the apsidal period from the chain, prograde positive |
| `ascendingNodePeriod` | number | 1,296,000/s — the nodal period from the chain, regression negative |

#### BodyElements

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `perihelionLongitudeDeg` | number | ecliptic longitude of perihelion of date, J2000 ecliptic and equinox |
| `ascendingNodeInvPlaneDeg` | number | ascending node on the invariable plane, from the plane's node on the ICRF equator |
| `invPlaneInclinationDeg` | number |  |
| `eccentricity` | number | the modulus of the chain's secular eccentricity vector |

#### BodyFrames

the elements' source and frames, one sentence per field

| Field | Type | Meaning |
|---|---|---|
| `source` | string |  |
| `perihelionLongitudeDeg` | string |  |
| `ascendingNodeInvPlaneDeg` | string |  |
| `invPlaneInclinationDeg` | string |  |
| `eccentricity` | string |  |
| `epoch` | string |  |
| `record` | string |  |

#### ValuesData

| Field | Type | Meaning |
|---|---|---|
| `keyCount` | number |  |
| `coefficients` | string | the coefficients hash the registry was rendered on |
| `keys` | string[] | every registry key, sorted |

#### ValueData

| Field | Type | Meaning |
|---|---|---|
| `key` | string |  |
| `value` | string | the rendered value — a string with its display precision and typographic sign |

#### DerivationData

| Field | Type | Meaning |
|---|---|---|
| `quantity` | string |  |
| `formula` | string | the quantity's structural derivation in words |
| `periodYears` | number | the J2000 period, years (the of-date values are on /v1/epoch) |
| `doc` | string | the repository document that carries the derivation |
| `registryKey` | string | the @essrt/model-values key the rendered value is published under |
| `status` | string: `current` | every served quantity is current — an unpublished quantity is a 404, never a record |

#### ClimateData

| Field | Type | Meaning |
|---|---|---|
| `years` | [ClimateRow](#climaterow)[] |  |
| `note` | string |  |

#### ClimateRow

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `l1OrbitalPermil` | number | the L1 orbital-forcing component of the climate formula, permil |

#### CrossValidationData

| Field | Type | Meaning |
|---|---|---|
| `curve` | string |  |
| `unit` | string |  |
| `years` | [CrossValidationRow](#crossvalidationrow)[] |  |
| `note` | string |  |

#### CrossValidationRow

| Field | Type | Meaning |
|---|---|---|
| `year` | number |  |
| `model` | number | the model's value |
| `published` | number \| null | the reference curve's value; null where the curve is not defined |
| `delta` | number \| null | model − published |

#### EclipsesData

| Field | Type | Meaning |
|---|---|---|
| `kind` | string: `solar`, `lunar` |  |
| `jdStart` | number | the window, JD(UT) |
| `jdEnd` | number |  |
| `count` | number | events returned |
| `visibleCount` | number | with an observer: the visible events before any visibleOnly filter |
| `events` | [EclipseEvent](#eclipseevent)[] |  |
| `note` | string |  |

#### EclipseEvent

a geocentric eclipse at greatest eclipse. Solar events carry moonAppR_topo, sunAppR and moonSunRatio; lunar events jdOpposition, leastDistanceDeg and the two magnitudes. With an observer, lunar events gain moonAltitudeDeg and visible, solar events local and visible.

| Field | Type | Meaning |
|---|---|---|
| `jd` | number | greatest eclipse (minimum gamma for solar, opposition for lunar), JD on the UT axis |
| `jdTT` | number | the same instant on TT |
| `deltaTSeconds` | number |  |
| `type` | string | the eclipse class |
| `beta` | number | the Moon's ecliptic latitude at syzygy, degrees |
| `moonDistance_km` | number |  |
| `jdOpposition` | number | lunar: the opposition instant, JD(UT) |
| `leastDistanceDeg` | number | lunar: the Moon's least distance from the shadow axis, degrees |
| `magnitudeUmbral` | number | lunar |
| `magnitudePenumbral` | number | lunar |
| `moonAppR_topo` | number | solar: the Moon's apparent radius, topocentric, degrees |
| `sunAppR` | number | solar: the Sun's apparent radius, degrees |
| `moonSunRatio` | number | solar: the apparent diameter ratio |
| `moonAltitudeDeg` | number | lunar with an observer: the geometric Moon altitude at maximum eclipse (no refraction, no topocentric parallax) |
| `local` | [LocalCircumstances](#localcircumstances) |  |
| `visible` | boolean | with an observer: lunar — the Moon above the geometric horizon at maximum; solar — local.kind is not none |

#### LocalCircumstances

solar local circumstances at the observer (the location tier)

| Field | Type | Meaning |
|---|---|---|
| `kind` | string: `none`, `partial`, `annular`, `total` |  |
| `magnitude` | number | Besselian magnitude, > 1 inside totality |
| `maxJd` | number | local maximum, JD(UT) |
| `contacts` | object (fields below) | contact instants, JD(UT): C1/C4 penumbral, C2/C3 central; null where a contact does not occur |
| `contacts.c1` | number \| null |  |
| `contacts.c2` | number \| null |  |
| `contacts.c3` | number \| null |  |
| `contacts.c4` | number \| null |  |
| `centralDurationSeconds` | number \| null |  |

#### RiseSetData

| Field | Type | Meaning |
|---|---|---|
| `date` | string |  |
| `latDeg` | number |  |
| `lonDeg` | number |  |
| `localMeanDayStartJdUT` | number | the civil date's local mean midnight, JD(UT) = midnight − λ/360 |
| `localMeanOffsetHours` | number | λ/15 |
| `bodies` | object (fields below) |  |
| `bodies.sun` | [RiseSetBody](#risesetbody) |  |
| `bodies.moon` | [RiseSetBody](#risesetbody) |  |
| `note` | string |  |

#### RiseSetBody

| Field | Type | Meaning |
|---|---|---|
| `state` | string: `normal`, `no-rise`, `no-set`, `always-up`, `always-down` |  |
| `rise` | [RiseSetInstant](#risesetinstant) \| null |  |
| `set` | [RiseSetInstant](#risesetinstant) \| null |  |
| `transit` | [RiseSetInstant](#risesetinstant) \| null | the upper meridian passage; null on the Moon's transit-less day |
| `transitAltitudeDeg` | number |  |
| `thresholdDeg` | number | the rise/set altitude threshold applied (Meeus ch. 15: the Sun −0°50′, the Moon 0.7275 π − 34′ on its parallax of date) |
| `rises` | number[] | every rise inside the local mean day, JD(UT) |
| `sets` | number[] |  |

#### RiseSetInstant

| Field | Type | Meaning |
|---|---|---|
| `jdUT` | number |  |
| `ut` | string | hh:mm:ss UT |
| `localMeanTime` | string | hh:mm:ss, UT + λ/15 — no civil zone, no daylight saving |

#### CounterfactualData

| Field | Type | Meaning |
|---|---|---|
| `overrides` | map of number | the injected constants, echoed |
| `year` | number |  |
| `periodsYears` | object (fields below) | the physical periods of date under the altered constants |
| `periodsYears.axialPrecession` | number |  |
| `periodsYears.apsidal` | number \| null |  |
| `periodsYears.perihelionOfDate` | number \| null |  |
| `epoch` | object (fields below) |  |
| `epoch.lodRealSeconds` | number |  |
| `epoch.lodMeanSeconds` | number \| null |  |
| `epoch.deltaTSeconds` | number |  |
| `earth` | object (fields below) |  |
| `earth.obliquityDeg` | number \| null |  |
| `earth.meanObliquityCitedDeg` | number |  |
| `earth.eccentricity` | number |  |
| `earth.inclinationDeg` | number |  |
<!-- /generated:api-readme-fields -->

## MCP tools

Every tool maps its arguments onto the same request the HTTP transport takes and returns
the envelope JSON verbatim, so an agent gets the same provenance contract as an HTTP
consumer; an error surfaces the problem body with `isError: true`.

<!-- generated:api-readme-mcp -->
| Tool | Routes | Description |
|---|---|---|
| `essrt_versions` | `/v1/versions`, `/v1/versions/{id}` | List ESSRT model releases: model version, constants/coefficients hashes, citation DOI, validity span. |
| `essrt_epoch` | `/v1/epoch` | Deep-time epoch quantities at year(s)/JD(s): length of day (lodRealSeconds — the observable solar day of date — and lodMeanSeconds, the tidal + GIA base), alpha, deltaT, sidereal- and tropical-year seconds, the three years counted in days in BOTH day units (…SiDays = SI days of 86,400 s, the IAU convention; …LodDays = solar days OF DATE on LOD_real, the count the rock record keeps — 365.24 today, ~402 at 380 Ma), the sidereal and stellar days of date with the Solar Day's layers (tidal baseline, tidal + GIA, + all cycles; LOD_real adds the core-mantle swing) and the dLOD/dt budget by channel in ms per century, Moon distance, the axial precession period of date T_p, the lunisolar clock's other periods (the apsidal T_aps and the perihelion-of-date T_peri with their ratios to T_p, the obliquity beat, the nodal period) and the astronomical unit of date. Valid ±500 Myr; refused outside, never extrapolated. |
| `essrt_cardinal_points` | `/v1/cardinal-points` | Solstice/equinox JD, right ascension and per-point year length at epoch(s). Types: SS, WS, VE, AE. |
| `essrt_cardinal_structure` | `/v1/cardinal-structure` | One-source cardinal STRUCTURE at epoch(s): per-point year length, equation-of-center crossing offset, the e(t)-proportional spread around the mean tropical year, and the ANOMALISTIC year from the engine ϖ(t) (all SI seconds), from the movement's own e(t)/ϖ(t) with the λ̇ (perturbation+GR) correction — the SERIES tier inside ±10 Myr when the server carries the governed series artifact (this deployment does; the mode tail serves beyond, and everywhere for package-only consumers). Absolute event dates are deliberately absent (per-renderer mean chain); essrt_cardinal_points is the certified cardinal tier for those. Types: SS, WS, VE, AE. |
| `essrt_earth` | `/v1/earth` | Earth elements at epoch(s): obliquity (the hybrid integration on the banked N-body series — null beyond the series' ±10 Myr, where the model has no obliquity of its own; never extrapolated), the cited mean obliquity of date (Farhat et al. 2022, to 4,429 Ma), the drawn-scene obliquity and its band (sceneObliquityDeg / sceneObliquityBand — the ONE tilt the simulator draws: the hybrid inside ±10 Myr, beyond it the cited mean carrying the hybrid's wobble about its beat mean; a rendering rule, not a claim), eccentricity, inclination, perihelion longitude, ascending node. |
| `essrt_moon` | `/v1/moon` | The Moon at epoch(s): distance, the five months of date (sidereal, synodic, tropical, anomalistic, draconic), the perigee and node periods against the fixed stars with their beat, the free inclination to the Laplace plane (the chain's SI seconds and degrees; null beyond the cited history), the Cassini-state tilt of date, and the eclipse formula of date (eclipseFormula — the finders' condition in closed form on the model's arguments of date): the next lunar and solar eclipse after the epoch (UT and TT instants, type, gamma in Earth radii), the recurrences of date (the node / anomaly / season month-count pairs; today's tritos, Saros, inex and Metonic where the pair is today's) and the eclipse statistics on the mean elements (eclipses per year by class, seasons per year — a band, never dated events), tagged by regime: certified inside the canon's span (−1999…+3000), reproducible beyond. |
| `essrt_rise_set` | `/v1/observer/rise-set` | Sunrise, sunset, moonrise, moonset and the two upper transits at a place on a civil date — the LOCAL MEAN day (midnight − λ/360 in UT), each instant as JD(UT), UT and local mean time (UT + λ/15; no civil zone, no daylight saving); the states normal / no-rise / no-set / always-up / always-down. The observer tier of @essrt/physics, held to seconds against astropy (tools/verify/rise-set.js). Era −8000..12000. |
| `essrt_bodies` | `/v1/bodies`, `/v1/bodies/{body}` | List the bodies (the seven planets of the model's N-body chain), or one body's structural record + elements at epoch(s) from that chain. Every payload carries the accuracy statement. |
| `essrt_values` | `/v1/values`, `/v1/values/{key}` | The rendered model-values registry: key list, or one rendered value by key. |
| `essrt_derivations` | `/v1/derivations/{quantity}` | Structural derivation for a quantity: formula, period, doc pointer, registry key. |
| `essrt_climate` | `/v1/climate` | L1 orbital-forcing component (permil) at epoch(s) — the climate formula’s orbital layer, the engine’s own physical line set (docs/92). |
| `essrt_cross_validation` | `/v1/cross-validation/{curve}` | Model vs a published reference curve at epoch(s). Curves: obliquity-berger1978, eccentricity-berger1978, obliquity-la2004, eccentricity-la2004, deltat-stephenson2016. |
| `essrt_eclipses` | `/v1/eclipses/{kind}` | Geocentric eclipse search over a window (max 500 years): type, greatest-eclipse JD (UT axis, jdTT alongside), magnitudes, Moon distance. kind: solar or lunar. Window: startYear+stopYear or startJd+stopJd. Observer lat+lon (degrees, lon east-positive): lunar events gain geometric horizon visibility at maximum (moonAltitudeDeg, visible); solar events gain LOCAL CIRCUMSTANCES (the 20.3g location tier — local.kind none/partial/annular/total, Besselian magnitude, contact JDs, central duration; observer windows max 20 years; measured 6.3″ mean shadow-plane against NASA path-table centerlines). visibleOnly filters either kind. |
| `essrt_counterfactual` | `/v1/counterfactual` | Inject overridden constants (dotted paths, max 20) and evaluate the resulting solar system at a year. Outputs carry the counterfactual's OWN constants hash; validation targets are refused. |
<!-- /generated:api-readme-mcp -->

## Verification

`npm run test:api` — determinism (same request twice, byte-identical, same ETag),
the envelope contract per field, the OpenAPI conformance (routes ≡ paths, payloads ≡
schemas, the epoch sections ≡ the schema's section tags, the path-parameter enums ≡ the
handler's lists, `info.version` ≡ the package version), the RFC 9457 error bodies, the
semantic anchors (J2000 and Devonian values, the observer tier against documented
eclipses, the umbra ground track against the NASA centerlines). `npm run test:mcp` — the
handshake, route/tool coverage in both directions, the §7 queries end to end. Both run
inside `npm run check`. Every gate has been shown to fail on a planted violation.

## Provenance

Every value derives from the model parameters and fitted coefficients of
`@essrt/physics`; the fitting pipeline, verification gates, dataset manifest and
documentation live in the [public repository](https://github.com/dvansonsbeek/3d).
Preprint: <https://doi.org/10.21203/rs.3.rs-8758810/v5>.

## Licence

AGPL-3.0-or-later. Commercial licensing: dennis@sonsbeek.com.
