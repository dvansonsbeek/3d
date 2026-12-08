---
name: units-and-frames
description: Use when a quantity crosses a boundary — between SI days and LOD days, between a J2000 constant and a quantity of date, snapshot and integrated phase, or between the ecliptic, equatorial, ICRF and of-date frames. Also when naming a new variable that carries a unit, an epoch or a frame. Covers the conversion errors that produced a 643,653-second discrepancy between two engines computing the same thing.
---

# Units and frames — where two correct calculations disagree

Every item here is a *measured* bug from this project. The pattern they share:
both sides were internally correct and used the same symbol for different things.

## 1. A J2000 constant and a quantity of date are never interchangeable

The single most expensive naming failure here. Two engines stored a precession
quantity under the same field name: one held the period in years, the other an
integer that indexed it. Both were "the precession" to their authors.

    cost: 643,653 s

Rule: say which, in the name. `axialPrecessionYears` is the J2000 constant
(25,771.6 yr, the IAU 2006 p_A); `publishedAxialPrecessionYearsAtYear(year)` is
the period OF DATE (25,448 yr at +5000, 21,244 yr in the Devonian). A function
taking one must never accept the other, and no conversion may be implicit. The
naming rule (CLAUDE.md): `…AtYear(year)` on the engine year, `…AtAge(tMa)` on the
age in Myr before J2000; a name without either is a J2000 constant. Doc 113 is
the map of every quantity of date and the law that moves it.

## 2. SI days are not LOD days — and there are three of them

**`86400 s` is a definition of the SI day, not a measurement of Earth's
rotation.** Three distinct quantities get called "the day":

| | at J2000 | what it is |
|---|---|---|
| SI day | `86400` exactly | the definition; the unit seconds are counted in; the IAU year lengths are stated in it |
| the kinematic day OF DATE | `86400` at J2000 by anchor, `86399.76` at −10,000 | the Layer-0 tidal mean, 2π·I(t)/(L_EM − L_Moon) on the cited Earth–Moon history — the day the ΔT integrand and every year-in-days of date divide by |
| **`LOD_real`**, the physical mean solar day | the registry's `lodRealPhysical` (≈ 86,400.0012) | the kinematic day + the ecliptic missing-motion term + the ΔT stack's cycle sum + the Core-mantle swing — what the USNO anchor measures |

The kinematic day of date is `model.epoch.lodSecondsAtYear(year)`; the physical
day `model.epoch.lodRealSecondsAtYear(year)`; the J2000 anchors are the registry's
keys, never a number remembered from a document (doc 110 chain 3 derives them).

### Do not confuse the kinematic day with the physical day

`LOD_real` is longer by about a millisecond at J2000. That gap is not error — it
is the physics the stack carries. "The derived day is 86,400 exactly" names the
kinematic anchor, not the observable.

### Consequences

Any "year length in days" is meaningless until you say which day:

| quantity | divide the year in seconds by |
|---|---|
| SI days | `86400` exactly |
| days of date | `lodSecondsAtYear(year)` — the kinematic day of date |

A year length that changes when deep-time mode is toggled is usually this, not a
physics error. The surface's `lengths.*YearDays` are days OF DATE; the published
one-family year lengths are SI seconds.

### The stale-constant trap, demonstrated

An earlier version of this skill quoted the kinematic day to eleven digits —
taken from memory, which had taken it from a superseded fit artefact. It was
1.42e-6 s wrong and had propagated into a reference document as well. Three
independent code paths agreed on the correct value the whole time.

Constants that live in prose go stale silently. See the
`provenance-reproducibility` skill: numbers in documents are generated, never
typed — and the same holds for a skill.

## 3. Snapshot phase vs integrated phase

For a cycle whose period depends on epoch, there are two different quantities:

```
snapshot     phase = (t − 2000) / T(2000)      wrong across a span
integrated   phase = ∫ dτ / T(τ)               correct
```

The precession period is not fixed: 25,772 yr at J2000, 25,448 at +5000, 26,460
at −10,000. Using the snapshot form across deep time is the rate-vs-point-value
error in disguise — see the `numerical-methods` skill, which is the general case.

The tell is the same: something multiplied by an elapsed span.

## 4. Frames — name it or lose it

Four frames are live in this model and they are not interchangeable:

| frame | when it applies |
|---|---|
| **Ecliptic** | orbital elements, the precession rates (the general precession p is in longitude) |
| **Equatorial** | declination, RA, obliquity-referred offsets |
| **ICRF** | the fixed inertial reference; per-planet perihelion phase angles |
| **Of-date** | rotating equinox; what Meeus Ch. 47 uses |

A measured instance: **a precession rate is ecliptic, but the offset it was
compared against was equatorial.** The conversion is `m = p·cos ε`, not identity.
Two correct numbers, one wrong comparison.

Another: ELP's mean longitude `W1` is referred to the *inertial* mean ecliptic of
date. Adding accumulated general precession `p_A` gives the *rotating* equinox of
date. `evalMoon(t)` and `evalMoon(t, {inertial:true})` differ by exactly that,
and picking the wrong one produces a plausible, wrong residual.

## 5. Detrending changes what the residual means

Removing a trend before fitting redefines the target. A 2590 s error came from
comparing a detrended residual against a non-detrended reference. If one side of
a comparison has been detrended, the other must be, with the same trend.

## 6. Naming rules that prevent all of the above

From `CLAUDE.md`, each traceable to a bug on this page:

| rule | |
|---|---|
| **N1** | Unit always in the name — `…Seconds`, `…Days`, `…Degrees`, `…Radians` |
| **N2** | A J2000 constant and a quantity of date are never interchangeable; the name says which |
| **N3** | Epoch parameter is always `year`, always first |
| **N5** | Frame in the name where ambiguous — `Geocentric`, `Ecliptic`, `ICRF`, `OfDate` |
| **N6** | `…AtYear(year)` or `…AtAge(tMa)` when epoch-dependent; a name without either is a J2000 constant |

N6 is the one people skip. A name without it is a *claim* that the quantity does
not move with epoch. If that claim is false, every caller inherits the error.

## Checklist

Before comparing two quantities, or accepting that they disagree:

- Same unit? SI days or days of date — which?
- A J2000 constant or a quantity of date — and at which epoch?
- Snapshot or integrated — does the span cross a drift?
- Same frame? If one is ecliptic and one equatorial, where is the `cos ε`?
- Both detrended, or neither?
