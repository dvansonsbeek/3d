---
docVersion: 1.0
modelVersion: v27.21
coefficients: sha256:2f3adeea10c60a99
status: current
---

# The Δa Mass Derivation

The model derives its gravitational parameters from Kepler's third law plus
one physically-motivated correction, `Δa`. This document is that chain in
three parts, one thread: the Earth–Moon case (Part I — how `GM_Earth` and
`GM_Moon` come out of the Moon's orbit to ~4 ppm), its generalization to
every moon-bearing planet (Part II — one closed-form formula, checked
against the DE440 ratios of the moon-bearing planets), and the exact Sun-side mirror (Part III —
the symmetric Δa identity that connects the elaborate and simple two-body
period formulas, and its reading as one-third of each planet's pull on the
Sun).

**Related documents:**
- [20 — Constants Reference](20-constants-reference.md) — canonical mass / GM values
- [21 — Orbital Formulas Reference §A.6.1](21-orbital-formulas-reference.md) — central GM/Mass table
- Code: ONE home — [`packages/physics/src/earth/mass-chain.cjs`](../packages/physics/src/earth/mass-chain.cjs) (the Moon Kepler → GM_EM → the Earth/Moon split → the Sun; plan 13 B3); `src/script.js` and `tools/lib/constants.js` read it

> *Scope: the derivations use J2000-anchored inputs (Moon distance, sidereal
> month, sidereal year, LOD) to reproduce the modern-era JPL DE440 reference
> GMs. The same Δa machinery applies at any epoch when the inputs are taken
> from the corresponding epoch-dependent helpers; see
> [Doc 99 — ESSRT](99-expanding-solar-system-resonance-theory.md) for the
> deep-time Moon-distance evolution (the cited Farhat 2022 history, plan 12 option A) and
> [Doc 20 § "ESSRT epoch dependence"](20-constants-reference.md#essrt-epoch-dependence--most-tabulated-values-are-j2000-anchored)
> for the J2000-constant → helper map.*

---

# Part I — Earth–Moon: the Δa correction

## The Problem

For a clean two-body system orbiting their common barycenter, Kepler's third law gives the combined gravitational parameter exactly:

```
G(M₁ + M₂) = 4π² · a³ / T²
```

Apply this to the Moon orbiting Earth, with `a = 384,399.07 km` and `T = 27.32166156 days`:

```
G(M_Earth + M_Moon)_raw = 4π² · 384,399.07³ / (27.32166156 × 86400)²
                        = 402,406.51 km³/s²
```

The **JPL DE440 reference value** is `403,503.24 km³/s²`. The naive Kepler result is **0.27% too low** — a gap of 1,097 km³/s².

This gap is **not** explained by the M+m correction (which is already split out via the Earth/Moon mass ratio). It is caused by the **Sun's tidal perturbation** on the Moon's orbit. The Earth-Moon-Sun system is the classical 3-body problem (no closed-form solution since Poincaré 1890), so the simple Kepler formula needs a correction to match observations.

## The Δa Correction

The fix is a physically-motivated shift to the Moon's semi-major axis **before** the Kepler computation:

```
Δa = a_M  ·  μ  ·  m
```

Each factor is a natural quantity of the Earth-Moon-Sun system:

| Factor | Physical meaning | Value |
|---|---|---|
| `a_M` | Moon's geometric distance from Earth | <!--v:moonOrbitalRadius-->384,399.07<!--/v--> km |
| `a_M · μ` | **Earth's wobble around the Earth-Moon barycenter** | ≈ 4,670 km |
| `m` | **Orbital phase ratio**: the fraction of Earth's heliocentric orbit completed during one lunar orbit | ≈ 7.5% |

The product is the **Earth-Moon barycentric wobble × orbital phase fraction during one lunar orbit**.

### What this formula is, honestly

The actual leading-order solar perturbation in **Hill-Brown lunar theory** scales as `m²` — i.e., `ΔGM / GM ≈ α₂ · m²` for some rational coefficient `α₂` from the perturbation expansion. To match the 0.27% gap, this implies `α₂ ≈ ½`.

The model's formula uses `Δa/a = μ · m`, which gives `ΔGM / GM = 3·μ·m`. **For these to agree**:

```
3 · μ · m  ≈  ½ · m²
       μ  ≈  m / 6
```

In our solar system, `μ = M_M/(M_E+M_M) = 0.01215` and `m = T_M/T_S = 0.0748`, so `μ/m = 0.162 ≈ 1/6.16` — which holds the relation `μ ≈ m/6` to within ~3%. This is what makes the two forms numerically equivalent.

So `Δa = a_M · μ · m` is **a clean re-parameterization of the Hill-Brown `½·m²` correction** using two physically meaningful inputs (mass ratio × period ratio) instead of `m²` and a rational coefficient. It is not a new physical law — it is a useful shorthand that exploits a numerical relation specific to the Earth-Moon-Sun system. If `μ/m` were significantly different (e.g., a hypothetical Moon with twice the current Moon-mass), the formula would not give the right correction; the underlying `α₂·m²` form from lunar theory would be needed.

The model uses this re-parameterization because:

- All three factors (`a_M`, `μ`, `m`) are observed quantities the model already tracks
- The agreement with JPL DE440 (~4 ppm) is well within the precision floor of any Kepler-from-Moon-orbit derivation
- Avoiding the explicit `α₂·m²` form sidesteps the question of which Hill-Brown coefficient applies for our specific observable

## The Full Computation Chain

From observational inputs to final values, in 8 steps.

### Inputs (model runtime values)

The Δa chain consumes three hardcoded observational constants and three model-derived values. Both layers are shown — the derived values are what the chain actually uses, so the chain stays self-consistent with the rest of the model's time geometry.

**Hardcoded (observational):**

```
a_M       = moonDistance              = 384,399.07 km     // IAU mean lunar distance
T_M_iau   = moonSiderealMonthInput    = 27.32166156 days  // IAU sidereal month
ratio     = MASS_RATIO_EARTH_MOON     = 81.30056816      // M_Earth / M_Moon (DE440 SPICE kernel)
```

**Time inputs (IAU, used by the chain — `packages/physics/src/model/derived-constants.js`):**

```
T_M       = moonSiderealMonth         = 27.32166156 days  // the IAU sidereal month input itself
T_S       = yearLengthRef.siderealYear = 365.256363004 days // the IAU sidereal year input
LOD       = yearLengthRef.solarDay    = 86,400 s          // the SI day ω₀
```

The chain runs on the inputs themselves.

### Computation

```
1.  m   =  T_M / T_S                                     (lunar small parameter, Hill 1878)
2.  μ   =  1 / (ratio + 1)  =  M_Moon / (M_E + M_M)      (Moon mass fraction)
3.  Δa  =  a_M · μ · m                                    (solar-tidal shift)
4.  moonDistanceCorrected  =  a_M + Δa
5.  T (in seconds)  =  T_M · LOD
6.  GM(M_E + M_M)  =  4π² · moonDistanceCorrected³ / T²
7.  GM_Earth  =  GM(M_E + M_M)  ·  ratio / (ratio + 1)
8.  GM_Moon   =  GM(M_E + M_M)  /  (ratio + 1)
```

The values, written by the registry (`npm run docs:values`; the chain is
`createModel().massChain`, so an input change moves every row at once):

| step | quantity | value |
|:--|:--|--:|
| inputs | T_M (IAU sidereal month) · T_S (IAU sidereal year) · LOD (the SI day) · ratio | <!--v:moonKeplerSiderealMonthDays-->27.321662<!--/v--> d · <!--v:meanSiderealYearDaysFull-->365.256363004<!--/v--> d · <!--v:moonKeplerDayLengthSeconds-->86,400<!--/v--> s · <!--v:massRatioEarthMoon-->81.30056816<!--/v--> |
| 1 | m | <!--v:moonKeplerLunarSmallParameter-->0.07480133<!--/v--> |
| 2 | μ | <!--v:moonKeplerMassFraction-->0.01215058<!--/v--> |
| 3 | Δa | <!--v:moonKeplerSolarTidalShiftKm-->349.37<!--/v--> km |
| 4 | moonDistanceCorrected | <!--v:moonKeplerCorrectedDistanceKm-->384,748.44<!--/v--> km |
| 5 | T | <!--v:moonKeplerMonthSeconds-->2,360,591.56<!--/v--> s |
| 6 | GM(M_E + M_M) | <!--v:gmEarthMoonSystemModelKm3S2-->403,504.75<!--/v--> km³/s² |
| 7 | GM_Earth = GM(M_E + M_M) · <!--v:moonKeplerEarthMassFraction-->0.987849<!--/v--> | <!--v:gmEarthModelKm3S2-->398,601.93<!--/v--> km³/s² |
| 8 | GM_Moon | <!--v:gmMoonModelKm3S2-->4,902.82<!--/v--> km³/s² |

### Equivalent multiplicative form

The `Δa` shift is mathematically equivalent to a multiplicative factor on `GM`. To leading order:

```
ΔGM / GM ≈ 3 · Δa / a_M  =  3 · μ · m  =  0.002727
```

The exact factor (using the cube `(1 + Δa/a_M)³` rather than the linear approximation) is **1.002729**, vs the target factor **1.002725** for an exact JPL match. The model's factor is therefore ~4 ppm above the exact target, which combines with the mass-ratio split to produce the ~3.7 ppm residual in `GM_Earth` quoted below. The residual comes from higher-order Brown's lunar theory terms not captured by the leading-order `μ·m` formula.

## Precision vs Reference Values

The chain above is the model's own: `createModel().massChain` publishes every
step, and the registry carries them as keys — Δa
<!--v:moonKeplerSolarTidalShiftKm-->349.37<!--/v--> km, the corrected
distance <!--v:moonKeplerCorrectedDistanceKm-->384,748.44<!--/v--> km,
G(M_E + M_M) <!--v:gmEarthMoonSystemModelKm3S2-->403,504.75<!--/v--> km³/s²,
m = <!--v:moonKeplerLunarSmallParameter-->0.07480133<!--/v-->,
μ = <!--v:moonKeplerMassFraction-->0.01215058<!--/v-->. The code block above
states the formulas; every number sits in a value tag, and the table below
is live.

| Quantity | Model | JPL DE440 reference (Park et al. 2021) | Residual |
|---|---|---|---|
| GM_Earth | **<!--v:gmEarthModelKm3S2-->398,601.93<!--/v--> km³/s²** | <!--v:gmEarthDE440Km3S2-->398,600.44<!--/v--> km³/s² | **<!--v:gmEarthResidualPpm-->3.7<!--/v--> ppm** |
| GM_Moon | **<!--v:gmMoonModelKm3S2-->4,902.82<!--/v--> km³/s²** | <!--v:gmMoonDE440Km3S2-->4,902.80<!--/v--> km³/s² | **<!--v:gmMoonResidualPpm-->3.7<!--/v--> ppm** |
| GM_Sun (downstream, after subtracting GM_Earth) | **<!--v:gmSunModelKm3S2-->132,712,430,446<!--/v--> km³/s²** | <!--v:gmSunDE440Km3S2-->132,712,440,041<!--/v--> km³/s² | **<!--v:gmSunResidualPpm-->−0.07<!--/v--> ppm** |
| M_Earth (= GM_Earth / G with G = 6.6743×10⁻²⁰ km³/(kg·s²)) | **<!--v:earthMassModelKg-->5.972191 × 10²⁴<!--/v--> kg** | spread of published values: 5.972168–5.972370 × 10²⁴ | within published spread |

The G uncertainty (~22 ppm) sets a hard floor on how precisely M_Earth can be expressed in kg — different reference sources disagree by up to 30 ppm because they use slightly different G values to convert their fitted GM_Earth.

## External Corroboration of the 384,748 km Value

The corrected Moon distance produced by `Δa` — `moonDistanceCorrected ≈ 384,748 km` — is not a fitted target. **It is an established physics-textbook value**: University of Nevada Las Vegas astrophysics reference pages list it directly as a constant (*"Moon mean orbital radius R_Mo = 384,748 km"* — [moon facts](https://www.physics.unlv.edu/~jeffery/astro/moon/moon_facts.html)), and university physics textbooks pair `T = 27.321661 days` with `r = 384,748 km` in Kepler's-law problems.

Wikipedia's [Lunar Distance](https://en.wikipedia.org/wiki/Lunar_distance) article catalogs four distinct mean-distance definitions — LLR/Brown's harmonic-mean parallax (384,399 km), time-averaged center-to-center (385,000.6 km), mean osculating ellipse (383,397 km) — none of which is 384,748 km. That value is the **Kepler-effective semi-major axis**: what Kepler's third law *requires* in order to recover the JPL DE440 combined parameter from the IAU sidereal month:

```
a_Kepler  =  ( GM_EM · T² / (4π²) )^(1/3)  =  384,748 km
```

This is the value [Wikipedia's Lunar Theory](https://en.wikipedia.org/wiki/Lunar_theory) article alludes to when noting that *"following a line of thought put forth by Horrocks and Hill, one can detach one of the most pronounced perturbations of the Sun and amalgamate its effect with the motion of the Kepler ellipse"* — but published references state the value rather than derive it. The `Δa = a_M · μ · m` formula provides the closed-form bridge:

```
geometric a_M  (LLR / Brown's parallax)        =  384,399 km
+  Δa  =  a_M · μ · m                          =     349 km
=  Kepler-effective semi-major axis            =  384,748 km
```

The formula uses no fitted coefficient, and its inputs are the same orbital quantities that drive the rest of the model.

## Residual: Why ~3.7 ppm Remains

The Δa correction reduces the 0.27% raw-Kepler gap to a ~3.7 ppm residual. That residual reflects **higher-order Brown's lunar theory terms** (`m⁴` and beyond) that no clean closed-form correction can capture.

This is a fundamental limit of the 3-body problem:
- Poincaré (1890) proved analytically there is no closed-form solution
- Brown's lunar theory uses thousands of terms to reach JPL's precision
- Any model that derives `GM_Earth` from the Moon's orbit via Kepler + a single correction term has a precision floor in the few-ppm range

JPL DE440 sidesteps this entirely by **fitting** `GM_Earth` from artificial-satellite tracking (~10⁻⁹ precision), not from the Moon's orbit. The model's derivation matches the precision floor of the Kepler-from-Moon-orbit method.

---

# Part II — The Universal Mass-from-Moon Formula

The Earth-Moon Δa is the leading term of a single closed-form formula that approximates DE440 mass ratios for **every moon-bearing planet** — from Earth out to Pluto. For any planet **P** observed via one of its moons **M**:

```
GM_P_system  =  ( 4π² · a_M³ / T_M² )  ·  ( 1  +  3·μ·m  −  1.5·J2·(R_P/a_M)² · (1 − 1.5·sin²i) )
                └────────┬────────┘     └──────┬─────┘   └────────────────┬──────────────────┘
                  bare Kepler          solar Δa term         planet-oblateness J2 term
                                       (additive)              (subtractive)
```

where:

| Symbol | Meaning |
|---|---|
| `a_M`, `T_M` | Moon's semi-major axis and orbital period (sidereal) |
| `μ = M_M / (M_P + M_M)` | Moon's mass fraction in the planet-moon system |
| `m = T_M / T_P_around_Sun` | Moon's orbital period as fraction of planet's heliocentric year |
| `J2` | Planet's second zonal gravity coefficient (oblateness, from gravity-field maps) |
| `R_P` | Planet's equatorial radius |
| `i` | Moon's inclination relative to planet's equator |
| `ratio = M_P / M_M` | Planet/moon mass ratio (e.g., from laser ranging or moon-pair perturbations) |

**Term 1 (bare Kepler)** is the two-body skeleton — exact for an isolated pair. **Term 2 (solar Δa)** is Part I's correction seen as a universal pattern: `a·μ` is the planet's wobble around the planet-moon barycenter, `m` the phase-fraction of its heliocentric year per lunar month, and `ΔGM/GM ≈ +3·μ·m` (bare Kepler under-estimates GM). **Term 3 (J2 oblateness)** corrects for the planet's non-spherical potential: bare Kepler **over-estimates** GM for an oblate planet's moon, and the `(1 − 1.5·sin²i)` factor handles non-equatorial orbits (it can flip sign for polar/retrograde moons).

### From System to Planet-Alone

The bare formula's output `GM_P_system` covers **planet + all moons**. To recover the planet-alone value:

```
GM_P_alone  =  GM_P_system · ratio / (ratio + 1)         (single-moon systems)
GM_P_alone  =  GM_P_system − ΣGM_moons                   (multi-moon systems)
```

**This distinction matters**: published "Sun/Planet" mass ratios are inconsistent across sources — DE440's `BODY1`–`BODY9` are planet-**system** ratios (planet + moons), while `BODY199`/`BODY299`/etc. are planet-**alone**:

| Planet | Moons' share of system mass | DE440 Sun/System | DE440 Sun/Planet-Alone | Multiplier `Sun/alone ÷ Sun/system` |
|---|---|---|---|---|
| Earth | **1.2151%** | 328,900.56 | **332,946.05** | 1.012301 |
| Mars | 0.0000% | 3,098,703.59 | 3,098,703.75 | 1.000000 |
| Jupiter | 0.0207% | 1,047.349 | **1,047.566** | 1.000207 |
| Saturn | 0.0247% | 3,497.902 | **3,498.7667** | 1.000247 |
| Uranus | 0.0104% | <!--v:uranusMassRatioDE440-->22,902.944<!--/v--> | **22,905.343** | 1.000105 |
| Neptune | 0.0208% | 19,412.237 | **19,416.275** | 1.000208 |
| Pluto | **10.8546%** | <!--v:plutoMassRatioDE440-->136,045,556<!--/v--> | **152,610,777** | **1.121676** |

Two systems stand out as binary-like: Earth (1.2% moon share) and especially Pluto (10.9% — Charon takes a tenth of the system's mass). For these the system / planet-alone distinction shifts the ratio by **percent-level**, far larger than any data precision.

**Note on sign conventions**: the formula's `+3·μ·m` and `−1.5·J2·(R/a)²` corrections act on **GM**. The corresponding mass-ratio `Sun/P` (= GM_SUN / GM_P) moves in the **opposite** direction.

## The Check Against DE440

The check was the formula applied to every major moon of each moon-bearing
planet — Mars, Jupiter, Saturn, Uranus, Neptune and Pluto beside the Earth —
and read against the DE440 Sun/system ratios the model's inputs carry
(Mars <!--v:marsMassRatioDE440-->3,098,703.59<!--/v-->,
Saturn <!--v:saturnMassRatioDE440-->3,497.9018<!--/v-->,
Uranus <!--v:uranusMassRatioDE440-->22,902.944<!--/v-->,
Neptune <!--v:neptuneMassRatioDE440-->19,412.237<!--/v-->,
Pluto <!--v:plutoMassRatioDE440-->136,045,556<!--/v-->) and, after the
planet/moon split (the Earth's ÷ <!--v:massRatioEarthMoon-->81.30056816<!--/v-->;
Pluto's from DE440 `BODY999`/(`BODY9`−`BODY999`)), against the planet-alone
ratios: once the solar and J2 terms are applied, every moon of a planet
converges on one ratio to within its data-precision floor — the J2 term
carries Saturn's inner moons onto Titan's ratio, the solar term carries the
Earth's. A large outer moon (small J2 correction, precise elements) is each
planet's best reading; averaging across all moons would bias toward the
noisier inner moons. No script, test or package produces the per-moon
figures, so they are not quoted here (CLAUDE.md §1.54); the former tables
stand in git history.

## Why Earth-Moon Has Δa = 349 km but Outer Planets Don't

Both correction terms exist for every system; the only question is which dominates. The solar Δa term scales as `μ·m`, and `m = T_moon / T_planet` shrinks dramatically for outer planets, while the J2 term grows for a moon close to an oblate planet.

**The pattern**: Earth is unique in having a sizable `m` (<!--v:moonKeplerLunarSmallParameter-->0.07480133<!--/v-->) because it is the innermost moon-bearing planet, so the solar term dominates; for Mars's, Jupiter's and Saturn's inner moons the J2 term dominates. Pluto-Charon is the **mirror image**: tiny `m` but huge `μ` (Charon is a tenth of the system's mass — a true binary), so the solar term dominates again. Earth and Pluto sit at **opposite ends of the same curve**, not as special cases.

## Data-Convention Caveat

The universal formula assumes published `(a, T)` are **observational averages** (mean elements). For sources that publish **osculating** (Kepler-effective) elements at a specific epoch, the J2 correction is already absorbed into `a`, and bare Kepler returns GM_true directly — JPL Horizons publishes osculating elements for major moons, which is why some Galilean residuals are unusually small with bare Kepler alone. When in doubt, applying the J2 correction to mean elements over-corrects; not applying it to osculating elements under-corrects. The per-planet spreads the check read reflect this ambiguity plus genuine observational precision floors.

**Mercury and Venus** have no moons → no `(a_M, T_M)` to plug into Kepler. Their mass ratios (`MASS_RATIO_SUN_MERCURY_SYSTEM = 6,023,657.94`, `MASS_RATIO_SUN_VENUS_SYSTEM = 408,523.72`) come exclusively from **spacecraft trajectory perturbations** (Mariner 10, MESSENGER, Venera, Magellan). This is a fundamental observational limit — no closed-form orbital derivation exists for planets without natural satellites.

## Origins and Prior Work

Every physical ingredient is classical: Kepler's third law (Kepler 1619, Newton 1687), the Hill-Brown m² solar perturbation (Hill 1878, Brown 1896–1908, coefficient α₂ ≈ ½ tabulated), the `(1 − 1.5·J2·(R/a)²)` oblateness correction (Clairaut/Laplace, modernized by Brouwer 1959, Kozai 1959), the mass-from-moon Kepler technique (how JPL determines outer-planet system masses for DE440 — Park et al. 2021), and the Sun/System vs Sun/Planet-alone distinction (documented in the DE440 SPICE kernel `gm_de440.tpc`).

What may be original here, honestly bounded:

1. **The re-parameterization `Δa = a·μ·m`** — the Hill-Brown leading solar correction re-expressed through two intrinsic observables (barycentric wobble × phase-fraction), numerically equivalent to `½·m²` because `μ ≈ m/6` in our solar system. Not found in standard celestial-mechanics texts; not a new physical law.
2. **The closed-form derivation of the textbook 384,748 km value** — published references state it; the `Δa = 349 km` bridge from the geometric LLR value appears to be original.
3. **The unified formula checked across the moon systems of every moon-bearing planet** in the DE440 frame — each term is classical; the synthesis and the check are not in textbook or review form we have found.

This is calibration/derivation work — it produces the mass inputs the rest of the model consumes. It is **not** a new law of physics and not part of the model's cycle-structure claims.

---

# Part III — The Universal Sun-side Δa

The Moon-side `Δa = +349 km` has an exact Sun-side counterpart. Kepler's 3rd law on Earth's heliocentric orbit returns the **combined** parameter `GM_Sun_plus_Earth = 4π²·AU³/T_sidereal_year²`; the model recovers `GM_Sun` by subtracting `GM_Earth_alone`. That GM-subtraction is mathematically equivalent to plugging a slightly-shrunk "Kepler-effective AU" into the bare formula:

```
Δa_Sun-side  =  AU × M_Earth/(3·M_Sun)  ≈  149.77 km
a_eff_Sun    =  AU − Δa_Sun-side        ≈  149,597,720.93 km
```

So the two derivations are **symmetric but opposite in sign**:

| Body | Geometric a | Kepler-effective a | Δa | Direction |
|---|---|---|---|---|
| **Moon** (deriving GM_Earth+Moon **system**) | <!--v:moonOrbitalRadius-->384,399.07<!--/v--> km | 384,748.44 km | **+349.37 km** | ADD a moon's contribution |
| **Earth/Sun** (deriving GM_Sun **alone**) | 149,597,870.70 km (1 AU) | 149,597,720.93 km | **−149.77 km** | SUBTRACT Earth's contribution |

In the code, the Sun-side correction is done at the GM level (subtraction), not at the AU level — the km-equivalent is the conceptual reading. The generalization to every planet is exact:

## The Symmetric Δa Identity

For any planet **b** orbiting the Sun:

```
Δa_b  =  a_b  ·  ( 1  −  ( (μ_S + μ_E − μ_b) / (μ_S + μ_E) )^(1/3) )
```

with `μ_S = GM_Sun_alone`, `μ_E = GM_Earth_alone` (the AU-anchor body), `μ_b` the planet's own GM. Plugged into the elaborate two-body period formula, the `(a−Δa)³` numerator exactly cancels the `(μ_S + μ_E − μ_b)` denominator:

```
(a_b − Δa_b)³ =  a_b³ · (μ_S + μ_E − μ_b) / (μ_S + μ_E)

T_b  =  2π · √( (a_b − Δa_b)³ / (μ_S + μ_E − μ_b) )
     =  2π · √( a_b³ / (μ_S + μ_E) )                ← algebraically identical
```

This is an **algebraic identity**, not an approximation — exact to machine precision. The body's own `μ_b` drops out entirely because it appears in both the numerator (via Δa) and the denominator, and they cancel in lockstep.

For Earth specifically, setting `μ_b = μ_E` makes the numerator `μ_S`, recovering **exactly** the asymmetric Part-I form at 149.77 km — the symmetric and asymmetric formulas coincide for the anchor body. They diverge only where `μ_b ≠ μ_E`: sub-kilometer for Mercury–Mars, but ~235 km for Jupiter — which is why only the symmetric form closes the elaborate-form residual to zero for the gas giants. The **simple** `T = 2π·√(a³/(μ_S+μ_E))` form (used in the model) has no residual either way, because it never computes Δa at all.

## The Per-Planet Δa

Each planet's Sun-side Δa follows from the identity above on the model's own
GM_Sun (<!--v:gmSunModelKm3S2-->132,712,430,446<!--/v--> km³/s²) and the
planet's DE440 mass ratio — to leading order `a_b × μ_b/(3·μ_S)`, the
planet's distance times one-third of its own mass ratio, so Jupiter's is the
largest by being both far and heavy and Earth's is the 149.77 km of the
table above. No script or artifact records the per-planet values, so they
are not quoted here (CLAUDE.md §1.54); the former table stands in git
history.

## Physical Interpretation: Δa = 1/3 × Sun's Barycentric Pull

The Sun's offset from the Solar System Barycenter (SSB) due to a single planet is, by definition of the barycenter, `Δr = a_b·M_b/M_S`, while the leading-order Δa is `a_b·M_b/(3·M_S)`. So **each planet's Δa equals exactly one-third of its contribution to the Sun's barycentric displacement** — the factor 3 is algebraic (differentiating `a³` yields `3·a²`, which propagates to the linear Δa form). The ratio is 3.00 for every planet.

Summing the per-planet barycentric pulls gives the **maximum Sun-SSB excursion** when all planets align:

```
3 · Σ Δa  =  Σ (a_b · M_b / M_Sun)
```

which the chain's J2000 semi-major axes and the DE440 system masses (Earth: the Earth–Moon system) put at <!--v:sunSsbMaxExcursionKm-->1,510,000<!--/v--> km ≈ <!--v:sunSsbMaxExcursionSolarRadii-->2.17<!--/v--> R☉.

This is a well-known quantity in **solar inertial motion (SIM) studies** — Jose (1965, *Astron. J.* 70:193), Charvátová & Střeštík (1991, *Climatic Change* 19:91-101). The Sun's actual position relative to the SSB sweeps from ~0 (planets scattered) to ~2 R☉ (alignment) on a Jupiter-Saturn-dominated cycle of roughly 178.7 years (the "Jose cycle").

## In-Model Visualization: the Sun-SSB Trajectory Chart

The simulator shows this live: click the **Sun** in the planet selector → **CYCLES** tab → §"Sun-SSB Barycentric Motion". Live readouts (Sun-SSB offset in km and R☉, ecliptic direction, "inside Sun?" flag, dominant planet and its share) plus a 2D SVG chart of the SSB trajectory over ±25 years centered on the current simulated date, color-coded by height above/below the invariable plane (RdBu palette, range ±~16,000 km against the ~1.5M km in-plane motion).

The computation is a **center-of-mass sum, not a gravity simulation**: for each of the eight planets, the Keplerian chain's heliocentric position of date (ecliptic J2000) is projected into the engine's own invariable-plane frame and weighted by its system mass fraction:

```
(x, y, z)_SSB  =  Σ_b  (M_b_SYSTEM / M_Sun) · r⃗_b_chain
```

with `M_b_SYSTEM` the planet+moons DE440 masses and the chart axes fixed to the theoretical maximum excursion above — the chart computes the same Σ a_b · M_b / M_Sun bound for its scale, <!--v:sunSsbMaxExcursionSolarRadii-->2.17<!--/v--> R☉ in-plane, so it never re-zooms as the window slides. The current-position marker passes inside the Sun's body roughly every 20 years during Jupiter-Saturn cancellation events (e.g., around 1990, 2002, 2017, 2030). Source of truth: `computeSunSSBOffset(year)` and `buildSunSSBChart(currentYear)` in [src/script.js](../src/script.js) — the planet vectors come from the model's own N-body element chain (`@essrt/physics/planets/keplerian-chain`), the same path that renders the planets.

## Practical Use

For period computation, the **simple form is strictly preferable**:

```
T_b  =  2π · √( a_b³ / (μ_S + μ_E) )
```

No Δa, no body-specific term, same denominator for every planet, exact to machine precision. Implementation: [src/script.js §E2 / OrbitalFormulas.keplerPeriod](../src/script.js) uses the simple form with the GM of date, `GM_SUN_PLUS_EARTH · AU_J2000_KM / currentAUDistance`, as the denominator, divides by the day length and multiplies by the solar/sidereal year ratio (solar days of date); the Δa machinery is documented here as the conceptual lens (it explains the 149.77 / 349 km mirror and makes the body-mass dependence visible).

In spreadsheet notation, with `Q` = planet a (m), `G11` = GM_Sun_alone, `G15` = GM_Earth_alone, `G` = planet GM (m³/s²), `A28` = day length (s), `B29` = `meanSolarYear/meanSiderealYear`:

```excel
Δa:        M = Q * ( 1 - ( (G11 + G15 - G) / (G11 + G15) )^(1/3) )
elaborate: T = ( 2*PI() * SQRT( (Q - M)^3 / (G11 + G15 - G) ) / A28 ) * B29
simple:    T = ( 2*PI() * SQRT( Q^3 / (G11 + G15) ) / A28 ) * B29
```

Both `T` forms produce the same value for every planet (the JPL orbital-period inputs): Mercury <!--v:mercuryOrbitalPeriodInputDays-->87.9683<!--/v--> d, Venus <!--v:venusOrbitalPeriodInputDays-->224.695<!--/v--> d, Earth 365.24 d, Mars <!--v:marsOrbitalPeriodInputDays-->686.93<!--/v--> d, Jupiter <!--v:jupiterOrbitalPeriodInputDays-->4330.53<!--/v--> d, Saturn <!--v:saturnOrbitalPeriodInputDays-->10747<!--/v--> d, Uranus <!--v:uranusOrbitalPeriodInputDays-->30586<!--/v--> d, Neptune <!--v:neptuneOrbitalPeriodInputDays-->59800<!--/v--> d.

---

## Summary

**Headline:** the model derives `GM_Earth` and `GM_Moon` to ~4 ppm and `GM_Sun` to 0.07 ppm against JPL DE440, from Kepler's law plus the `Δa = a_M·μ·m` correction — no fitted coefficient. The residuals sit at the precision floor of Kepler-from-Moon-orbit derivations (Hill-Brown m⁴-and-beyond terms), inside the ~22 ppm G-uncertainty that bounds any mass-in-kg statement.

- **Part I**: `Δa = a_M·μ·m` re-parameterizes Hill-Brown's leading `½·m²` solar correction through the barycentric wobble × phase-fraction, deriving the textbook Kepler-effective Moon distance 384,748 km in closed form.
- **Part II**: the same term, plus the classical J2 oblateness correction, gives one universal mass-from-moon formula that reproduces the DE440 planet-system ratios from each planet's moons (the per-moon figures are unrecorded and not quoted); for Saturn the J2 term is what brings the inner moons onto the outer ones' ratio. Earth (large `m`) and Pluto (large `μ`) sit at opposite ends of the same curve.
- **Part III**: the symmetric Sun-side `Δa_b = a_b·(1 − ((μ_S+μ_E−μ_b)/(μ_S+μ_E))^(1/3))` makes the elaborate two-body period formula algebraically identical to the simple `T = 2π·√(a³/(μ_S+μ_E))` — exact, not approximate — and each planet's Δa equals exactly 1/3 of its pull on the Sun; the summed pulls (~2.17 R☉) are the Sun-SSB excursion the simulator charts live from the chain's own positions.

## See Also

- [`packages/physics/src/earth/mass-chain.cjs`](../packages/physics/src/earth/mass-chain.cjs) — the ONE implementation of the Δa chain (`src/script.js` and `tools/lib/constants.js` read it); `computeSunSSBOffset` / `buildSunSSBChart` in `src/script.js` — the Sun-SSB chart
- [20 — Constants Reference](20-constants-reference.md) — the DE440 mass-ratio inputs
- [21 — Orbital Formulas Reference §A.6.1](21-orbital-formulas-reference.md) — central GM/Mass reference table
- [99 — Expanding Solar System Resonance Theory (ESSRT)](99-expanding-solar-system-resonance-theory.md) — deep-time Moon distance evolution (the cited Farhat 2022 AstroGeo22 history → `meanMoonDistanceMetresAtAge`); the Δa machinery extends to any epoch given epoch-consistent inputs
- JPL DE440 SPICE kernel: [gm_de440.tpc](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/gm_de440.tpc) — authoritative system GMs
