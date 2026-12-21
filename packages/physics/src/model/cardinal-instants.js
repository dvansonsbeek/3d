/**
 * Cardinal instants — the apparent Sun (completed, aberrated, nutated) and the Newton crossings.
 *
 * One slice of `assembleModel` (../model.js): receives the context the earlier slices built, returns the bindings the later ones read.
 */

/** @param {import('./published-periods.js').Ctx} ctx @returns the bindings the later slices read */
export function assembleCardinalInstants(ctx) {
  const {
    C, F, currentAUDistance, eclipseFinders, j2000JD, jdTTFromUT, julianCenturyDays, moonArgs, sunEccentricityAt,
    sunPlanetaryCompletionDeg, yearLengthsM,
  } = ctx;
  /** The completed certified Sun (finder Sun − the derived planetary
   *  completion) at a UT model-JD — the same longitude the scene renders
   *  inside the overlay window; MEAN GEOMETRIC, mean equinox of date.
   *  @param {number} jdUT @returns {number} */
  const sunLonCompletedDegAtJdUT = (jdUT) => eclipseFinders.sunLonDegAt(jdUT)
    - sunPlanetaryCompletionDeg((jdTTFromUT(jdUT) - j2000JD) / julianCenturyDays);
  /** The APPARENT Sun the cardinal instants are defined on (an equinox is
   *  the apparent Sun crossing the equator — the USNO/Meeus instants are
   *  apparent): the completed geometric Sun minus the aberration constant,
   *  plus the nutation in longitude. Both derived, zero new constants —
   *  κ = 2π·a/(c·T_sid·√(1−e²)) from the AU, c, the one-family sidereal year
   *  and the Sun's e (20.50″ at J2000); Δψ from the four IAU 1980 leading
   *  terms on the model's OWN lunar node, mean Sun and mean Moon (the
   *  framework arguments), the same family the registry's JPL Sun
   *  instrument bridges with. @param {number} jdUT @returns {number} */
  /** The Sun's derived aberration constant of date, arcsec — κ = 2π·a/(c·T_sid·√(1−e²))
   *  from the AU, c, the one-family sidereal year and the Sun's e (20.50″ at
   *  J2000); ONE home for the cardinal instants and the eclipse location tier.
   *  @param {number} year @returns {number} */
  const sunAberrationArcsecAt = (year) => {
    const e = sunEccentricityAt(year);
    return (2 * Math.PI * currentAUDistance
      / (C.physicalConstants.speedOfLight * yearLengthsM.siderealYearSecondsAtYear(year) * Math.sqrt(1 - e * e)))
      * (648000 / Math.PI);
  };
  /** @param {number} jdUT @returns {number} */
  const sunApparentLonDegAtJdUT = (jdUT) => {
    const jdTT = jdTTFromUT(jdUT);
    const year = 2000 + (jdTT - j2000JD) / 365.25;
    const kappaArcsec = sunAberrationArcsecAt(year);
    const a = moonArgs.argsAt(jdTT);
    const d2r = Math.PI / 180;
    const Om = (a.Lp - a.F) * d2r, Ls = (a.Lp - a.D) * d2r, Lm = a.Lp * d2r;
    const NU = C.physicalConstants.nutationLeadingTermsArcsec;
    const dPsiArcsec = NU.psiOmega * Math.sin(Om) + NU.psi2Ls * Math.sin(2 * Ls)
      + NU.psi2Lm * Math.sin(2 * Lm) + NU.psi2Omega * Math.sin(2 * Om);
    return sunLonCompletedDegAtJdUT(jdUT) + (dPsiArcsec - kappaArcsec) / 3600;
  };
  /** @param {string} type @returns {number} */
  const cardinalTargetDeg = (type) => {
    const t = { VE: 0, SS: 90, AE: 180, WS: 270 }[type];
    if (t === undefined) throw new RangeError(`cardinal type must be VE|SS|AE|WS, got ${type}`);
    return t;
  };
  const CARDINAL_SI_YEAR_D = 365.2422;
  /** The crossing NEAREST a seed instant — the unique root within ±½ tropical
   *  year of the seed (the wrapped longitude difference is the Newton residual).
   *  The seed is a JD because the caller's year may live on a
   *  different axis than the model year — the simulator's cardinal panel
   *  labels its year with the displayed CALENDAR date (the Julian calendar
   *  before 1582, 365.25-d years) while `year` below is the model year (the SI
   *  axis, 365.2422-d count from J2000); the two part by 0.0078 d/yr, 114 yr at
   *  −5.34 Myr, where the panel showed the events of −5341772 for a date in
   *  −5341886 (owner). Seeding at the calendar year's midpoint returns that
   *  year's own events at every epoch. (The solver family below: the grain
   *  instrument, the detail solve the gate reads, the plain solve every caller reads.) */
  const wrapDeg = /** @param {number} x */ (x) => ((((x) + 540) % 360 + 360) % 360) - 180;
  /** One ulp of a double. @param {number} x @returns {number} */
  const ulpOf = (x) => 2 ** (Math.floor(Math.log2(Math.abs(x))) - 52);
  /** The apparent-Sun longitude function's GRAIN at a JD — what the double-precision function can
   *  resolve there, MEASURED on the function itself (never assumed): over the doubling steps k·ulp(JD),
   *  k = 1 … 64, the largest deviation of the function's change from the linear ramp rate·k·ulp (the
   *  staircase's step and the last-bit jitter alike; the difference wrapped — a scan may cross 360°),
   *  floored at one ulp's worth of angle (the function cannot resolve below one ulp of its argument);
   *  and the plateau — the first k at which the value changes at all — in days. 1 ulp of 0.04 ms and
   *  ~1 µas at J2000, 4 ulp at −4000, 1 ulp of 0.6–5 ms and 27–215 µas at −100 kyr … −1 Myr (doc 111 §2,
   *  the cardinal-solver gate).
   *  @param {number} jdUT @param {number} f0 the function's value at jdUT
   *  @param {number} rateDegPerDay the function's local slope (the secant's seed slope; the mean rate as the fallback)
   *  @returns {{ widthDays: number, stepDeg: number }} */
  const sunLonGrainAtJdUT = (jdUT, f0, rateDegPerDay) => {
    const u = ulpOf(jdUT);
    const perUlpDeg = u * rateDegPerDay;
    let maxDev = 0, firstChangeK = 0;
    for (let k = 1; k <= 64; k *= 2) {
      const d = wrapDeg(sunApparentLonDegAtJdUT(jdUT + k * u) - f0);
      if (d !== 0 && firstChangeK === 0) firstChangeK = k;
      const dev = Math.abs(d - k * perUlpDeg);
      if (dev > maxDev) maxDev = dev;
    }
    return { widthDays: (firstChangeK || 64) * u, stepDeg: Math.max(maxDev, perUlpDeg) };
  };
  /** The crossing nearest a seed, WITH the solve's own record — the instrument the cardinal-solver
   *  gate reads (iterations, the measured grain, the residual at the landing). `grainScale` widens the
   *  measured grain the criterion is set on (the gate's plant: a claimed coarser grain must fail the
   *  residual row); the production path never passes it.
   *  @param {number} jdSeedUT @param {string} type @param {{ grainScale?: number }} [opts]
   *  @returns {{ jdUT: number, iterations: number, grainWidthDays: number, grainStepDeg: number, residualDeg: number }} */
  const cardinalCrossingDetailNearJdUT = (jdSeedUT, type, opts) => {
    const target = cardinalTargetDeg(type);
    const scale = (opts && Number.isFinite(opts.grainScale) && /** @type {number} */ (opts.grainScale) > 0) ? /** @type {number} */ (opts.grainScale) : 1;
    // A secant iteration on the Sun's rate per UT day OF DATE — the slope read from the last two
    // iterates, seeded by two evaluations one UT day apart. A UT day is a solar day of date: the
    // J2000 mean rate (360°/365.2422 per day) the former fixed-slope Newton stepped by is 3.7×
    // too large at the genesis, where its 20 steps stopped unconverged (0.16–0.23° of residual, a
    // day of instant; plan 27 step C, doc 111 §1.31), and even the slope at the seed leaves 1e-3°
    // there (the rate moves through the year). The mean rate stays the fallback where a slope
    // cannot be read.
    // THE CRITERION IS SET ON THE FUNCTION'S GRAIN (plan 71's rider; doc 111 §1.57's class — a
    // criterion finer than the axis it is read on): the former fixed 1e-10° (0.36 µas) sat below
    // one ulp of the function everywhere (1.7 µas in the era), so the iteration met it only by
    // luck and otherwise ran its 40 steps and landed where the last-bit roundings sent it —
    // 560 ULP apart between two runtimes at the −4000 winter solstice. Now the solve stops when
    // the residual is within one angular step of the grain, or when the next secant step is
    // smaller than the plateau the function cannot resolve inside; the landing is then one
    // plateau's worth of path dependence, named by the cross-engine row's tolerance.
    const MEAN_RATE = 360 / CARDINAL_SI_YEAR_D;
    let jdA = jdSeedUT, dA = wrapDeg(sunApparentLonDegAtJdUT(jdA) - target);
    let jdB = jdSeedUT + 1, dB = wrapDeg(sunApparentLonDegAtJdUT(jdB) - target);
    const seedSlope = dB - dA;   // per day (the two seeds one UT day apart)
    const grain = sunLonGrainAtJdUT(jdA, dA + target, (Number.isFinite(seedSlope) && seedSlope > 0.01) ? seedSlope : MEAN_RATE);
    const residualTolDeg = scale * grain.stepDeg;
    const stepTolDays = scale * grain.widthDays;
    let iterations = 0;
    for (; iterations < 40; iterations++) {
      if (Math.abs(dB) <= residualTolDeg) break;
      const slope = (jdB !== jdA) ? (dB - dA) / (jdB - jdA) : NaN;
      const rate = (Number.isFinite(slope) && slope > 0.01) ? slope : MEAN_RATE;
      const jdN = jdB - dB / rate;
      if (Math.abs(jdN - jdB) <= stepTolDays) break;
      jdA = jdB; dA = dB;
      jdB = jdN; dB = wrapDeg(sunApparentLonDegAtJdUT(jdB) - target);
    }
    return { jdUT: jdB - F.DT_ANCHOR.deltaTStartSeconds / 86400, iterations, grainWidthDays: grain.widthDays, grainStepDeg: grain.stepDeg, residualDeg: dB };
  };
  /** @param {number} jdSeedUT @param {string} type @returns {number} */
  const cardinalCrossingNearJdUT = (jdSeedUT, type) => cardinalCrossingDetailNearJdUT(jdSeedUT, type).jdUT;
  /** The TRUE-UT JD at which the APPARENT Sun's longitude of date equals
   *  the cardinal target in the given year — Newton on the crossing (the
   *  Sun's rate 360°/tropical year; a handful of steps from the tropical-year
   *  seed). The Newton root lives on the FINDER axis (the curve-only ΔT the
   *  eclipse finders certify), and the returned instant is that root minus the
   *  deltaTStart bridge — true UT = TT − (deltaTStart + curve), the same
   *  bridge the besselian and the registry instruments apply. Before this the
   *  published instants were 54.55 s (0.9 min) late. Against Horizons over
   *  ±3000 yr the remaining offset is the Sun's (measured).
   *  `year` is the MODEL year (the SI axis) — see cardinalCrossingNearJdUT.
   *  @param {number} year @param {string} type @returns {number} */
  const cardinalCrossingJdUT = (year, type) => {
    const target = cardinalTargetDeg(type);
    // seed: Jan 1.5 of the year (J2000 = 2000 Jan 1.5) + the mean date of the
    // March equinox (day 79.3) + the quarter-turns to the target
    const seed = j2000JD + (year - 2000) * CARDINAL_SI_YEAR_D + 79.3 + (target / 360) * CARDINAL_SI_YEAR_D;
    return cardinalCrossingNearJdUT(seed, type);
  };

  return { cardinalCrossingDetailNearJdUT, cardinalCrossingJdUT, cardinalCrossingNearJdUT, cardinalTargetDeg, sunAberrationArcsecAt, sunApparentLonDegAtJdUT, sunLonGrainAtJdUT };
}
/** @typedef {import('./published-periods.js').Ctx & ReturnType<typeof assembleCardinalInstants>} Ctx */
