/**
 * The deep day's law — ONE home (holisticuniverse plan 71 B; 3d doc 111 §1.68).
 *
 * WHAT IT IS. The Earth–Moon tides move angular momentum between the Earth's
 * spin and the Moon's orbit; the Sun's precession torques on the Earth's bulge
 * and on the lunar orbit are perpendicular to the ecliptic pole, so they leave
 * the ECLIPTIC-POLE COMPONENT of the system's angular momentum untouched; the
 * Sun's TIDE carries that component out of the system (the chain's solar
 * transfer). The conserved quantity is therefore the vertical angular momentum
 * (Daher, Arbic, Williams et al. 2021, eq. 55; Tian & Wisdom 2020):
 *
 *   L_z(t) = C(α, ω) ω cos ε̄(t) + L_orb(a) ⟨cos⟩(t)  =  L_z,0 − T_z · τ_eff(t)
 *
 * with ε̄ the cited mean obliquity (Farhat et al. 2022's second column),
 * ⟨cos⟩ = cos θ_L cos i_L the ecliptic-pole component of an orbit normal
 * precessing about the Laplace pole (earth/laplace-plane: θ_L the Laplace
 * plane's tilt from the ecliptic, i_L the free inclination), and three
 * refinements Daher's own equations carry, each physics, each measured on
 * their Table 6 (3d doc 111 §1.59, §1.68 — without them the closure is 2–3 %
 * off on every large row; with them every lunar and lunisolar row reproduces
 * to < 0.7 %):
 *   · the orbital angular momentum with the REDUCED MASS, L_orb,0 = μ a₀² n₀ √(1−e²),
 *     μ = M_M M_E/(M_E + M_M), n₀ the chain's own J2000 sidereal mean motion;
 *   · the Sun-perturbed relation between the semi-major axis and the mean
 *     motion: dL/da = L/(2a S_A), S_A = 1 + 2n′²/n² = 1 + βa³ (their eq. 21/31),
 *     integrated in closed form, L_orb(a) = L_orb,0 √(a/a₀) [(1 + βa₀³)/(1 + βa³)]^{1/6};
 *   · the moment of inertia's dependence on the spin rate (their eqs. 16–17
 *     after Dahlen 1976 and Williams et al. 2001): C(α, ω) = α M_E R² ·
 *     [1 + s q(ω)]/[1 + s q(ω₀)], s = 2k_2f/3 + s_f, q = ω²R³/GM_E the
 *     rotational flattening parameter — α the GIA channel's moment factor of
 *     date (α₀ M R² the J2000 moment by definition).
 * The spin rate then solves a depressed cubic, κ ω³ + ω = N/(A cos ε̄) with
 * N = L_z − L_orb ⟨cos⟩, A = α M R²/(1 + s q₀), κ = s R³/GM_E — ONE real root,
 * written in the hyperbolic form ω = 2/√(3κ) · sinh(asinh(3√3 y √κ / 2)/3),
 * which has no cancellation (Cardano's two cube roots differ by 10⁻⁹ of
 * themselves here); no iteration inside the rate (doc 111 §1.42). The spin
 * rate is the SIDEREAL rotation rate; the day is 2π/(ω − n′).
 *
 * The chain's former law — scalar conservation on the Kepler orbit, C ω +
 * M_M √(GM a) √(1−e²) = L_EM — is kept as the SEED the Laplace regime's
 * hydrostatic J₂ rides (the regime's table would otherwise read the law that
 * reads the regime; θ_L enters the day at 6·10⁻⁴ at the genesis edge and the
 * gate pins the fixed point); it is the M2-only approximation, right at J2000
 * to 0.1 % by a cancellation (the cos i/cos ε projection against the obliquity
 * rate's term), 0.05 h off at 2.45 Ga, and it misses the diurnal tides' braking
 * by half (test:lunar-braking).
 *
 * Pure factory: every history and constant is injected; no artifact reads.
 */
'use strict';

const D2R = Math.PI / 180;
const SEC_PER_JULIAN_YR = 365.25 * 86400;
const SEC_PER_CY = 100 * SEC_PER_JULIAN_YR;
const ARCSEC = Math.PI / 648000;
const MUAS = ARCSEC / 1e6;

/**
 * The moment of inertia's spin dependence (Daher et al. 2021 eqs. 16–17): the
 * factor on C(0), its derivative factor S_W = d(Cω)/dω / C = (1 + 3sq)/(1 + sq).
 * @param {{ omegaRadPerS: number, earthRadiusM: number, gmEarthAloneM3S2: number, fluidLoveNumberK2f: number, sphericalDistortionSf: number }} p
 * @returns {{ s: number, q: number, sq: number, sW: number }}
 */
function spinMomentFactors({ omegaRadPerS, earthRadiusM, gmEarthAloneM3S2, fluidLoveNumberK2f, sphericalDistortionSf }) {
  const s = (2 * fluidLoveNumberK2f) / 3 + sphericalDistortionSf;
  const q = (omegaRadPerS * omegaRadPerS * earthRadiusM * earthRadiusM * earthRadiusM) / gmEarthAloneM3S2;
  const sq = s * q;
  return { s, q, sq, sW: (1 + 3 * sq) / (1 + sq) };
}

/**
 * @typedef {Object} DayLengthLawConstants
 * @property {number} earthMassKg
 * @property {number} earthRadiusM - the equatorial radius (the J₂ figure's)
 * @property {number} moonMassKg
 * @property {number} gmEarthMoonM3S2
 * @property {number} gmEarthAloneM3S2
 * @property {number} moonEccentricityFactor - √(1−e²) of the lunar orbit
 * @property {number} lodJ2000Seconds - the SI day, ω₀'s basis
 * @property {number} moonDistanceJ2000M
 * @property {number} moonSiderealMonthJ2000Seconds - the observed J2000 sidereal month, n₀'s basis
 * @property {number} siderealYearJ2000Seconds - n′'s basis
 * @property {number} meanObliquityJ2000Deg - ε̄₀, the cited history's first sample
 * @property {number} alphaJ2000 - the J2000 moment factor C₀/(M R²)
 * @property {number} fluidLoveNumberK2f - k_2f (Daher 2021 Table 4: 0.93)
 * @property {number} sphericalDistortionSf - s_f (Daher 2021 Table 4: 0.09)
 * @property {number} totalAngularMomentumKgM2S - the SEED's constant: the scalar L_EM on the Kepler orbit
 * @property {number} scalarLockDistanceM - the SEED's lock distance (layer0 derive-params)
 * @property {number} historyEdgeMa - the cited histories' last age (the genesis edge)
 */

/**
 * @typedef {Object} DayLengthLawFns
 * @property {(tMa: number) => number|null} moonDistanceMetresAtAge - the cited distance history, null beyond its span
 * @property {(tMa: number) => number|null} [moonDistanceSlopeMetresPerMaAtAge] - its analytic slope (metres per Ma, the sign of da/dt_Ma); absent → a central difference
 * @property {(tMa: number) => number} alphaAtAge - the GIA channel's moment factor of date
 * @property {(tMa: number) => number} [alphaRateAtAge] - dα/dyear of date (analytic); absent → a central difference
 * @property {(tMa: number) => number|null} meanObliquityDegAtAge - the cited mean obliquity ε̄(t)
 * @property {(tMa: number) => number|null} orbitTiltCosAtAge - ⟨cos⟩ = cos θ_L cos i_L of date (a lazy read of the regime)
 * @property {(tMa: number) => number} [lZTransferKgm2SAtAge] - the solar tide's z-transfer so far, L_z(t) − L_z,0 (negative into the future's loss, the past's gain); absent → 0 (conservation)
 * @property {(tMa: number) => number} [lZTransferRateKgm2SPerYrAtAge] - its FORWARD rate per year; absent → 0
 * @property {number} [lZTransferDeepPastKgm2S] - the transfer held beyond the record domain (the genesis edge's constant); absent → 0
 * @property {(tMa: number) => number} [lEmAtAgeKgm2S] - the SEED's momentum of date (the scalar transfer); absent → the constant
 */

/**
 * @param {{ constants: DayLengthLawConstants, fns: DayLengthLawFns }} deps
 */
function createDayLengthLaw({ constants: K, fns }) {
  const M = K.earthMassKg, R = K.earthRadiusM, mM = K.moonMassKg, GM = K.gmEarthMoonM3S2, GM_E = K.gmEarthAloneM3S2;
  const eF = K.moonEccentricityFactor;
  const a0 = K.moonDistanceJ2000M;
  const w0Solar = (2 * Math.PI) / K.lodJ2000Seconds;
  const nSun = (2 * Math.PI) / K.siderealYearJ2000Seconds;
  const wSid0 = w0Solar + nSun;                                   // the J2000 sidereal rotation rate
  const mu = (mM * M) / (M + mM);                                  // the reduced mass
  const n0 = (2 * Math.PI) / K.moonSiderealMonthJ2000Seconds;     // the observed J2000 sidereal mean motion
  const L0 = mu * a0 * a0 * n0 * eF;                               // L_orb,0
  const beta = (2 * nSun * nSun) / GM;                             // S_A(a) = 1 + βa³
  const sA0 = 1 + beta * a0 * a0 * a0;
  const f0 = spinMomentFactors({ omegaRadPerS: wSid0, earthRadiusM: R, gmEarthAloneM3S2: GM_E, fluidLoveNumberK2f: K.fluidLoveNumberK2f, sphericalDistortionSf: K.sphericalDistortionSf });
  const s = f0.s, sq0 = f0.sq;
  const kappa = (s * R * R * R) / GM_E;                            // C ω = A (ω + κ ω³)
  const MR2 = M * R * R;
  const C0 = K.alphaJ2000 * MR2;
  const eps0 = K.meanObliquityJ2000Deg * D2R;
  const cosEps0 = Math.cos(eps0), sinEps0 = Math.sin(eps0);

  /** A(α) = α M R²/(1 + s q₀), the moment's spin-free part. @param {number} alpha */
  const aOf = (alpha) => (alpha * MR2) / (1 + sq0);
  /** L_orb(a), kg m²/s — the reduced-mass orbit on the Sun-perturbed mean motion. @param {number} a metres */
  function orbitalAngularMomentumKgm2S(a) {
    return L0 * Math.sqrt(a / a0) * Math.pow(sA0 / (1 + beta * a * a * a), 1 / 6);
  }
  /** dL_orb/da = L/(2 a S_A(a)). @param {number} a metres */
  function orbitalAngularMomentumSlopePerMetre(a) {
    return orbitalAngularMomentumKgm2S(a) / (2 * a * (1 + beta * a * a * a));
  }
  /** The one real root of κω³ + ω = y, the hyperbolic form. @param {number} y */
  function spinRateFromY(y) {
    const x = 1.5 * Math.sqrt(3) * y * Math.sqrt(kappa);
    return (2 / Math.sqrt(3 * kappa)) * Math.sinh(Math.asinh(x) / 3);
  }
  /** C(α, ω), kg m². @param {number} alpha @param {number} omegaSidRadPerS */
  function momentOfInertiaKgm2(alpha, omegaSidRadPerS) {
    return aOf(alpha) * (1 + kappa * omegaSidRadPerS * omegaSidRadPerS);
  }

  // ── the J2000 anchor, lazily (⟨cos⟩₀ is the regime's, which rides the seed) ──
  /** @type {{ g0: number, lZ0: number } | null} */
  let anchor = null;
  function j2000() {
    if (anchor === null) {
      const g0 = fns.orbitTiltCosAtAge(0);
      if (g0 === null || !(g0 > 0)) throw new Error('day-length-law: the orbit tilt ⟨cos⟩ at J2000 is unavailable — the Laplace regime must be assembled before the first day is read');
      anchor = { g0, lZ0: C0 * wSid0 * cosEps0 + L0 * g0 };
    }
    return anchor;
  }

  /**
   * The day from a state: the distance, the vertical momentum, the obliquity, the orbit tilt and α.
   * @param {{ aMetres: number, lZKgm2S: number, cosEps: number, orbitTiltCos: number, alpha: number }} st
   * @returns {number|null} seconds; null past the lock (the denominator ≤ 0)
   */
  function lodSecondsFromState({ aMetres, lZKgm2S, cosEps, orbitTiltCos, alpha }) {
    const N = lZKgm2S - orbitalAngularMomentumKgm2S(aMetres) * orbitTiltCos;
    if (!(N > 0)) return null;
    const wSid = spinRateFromY(N / (aOf(alpha) * cosEps));
    const wSolar = wSid - nSun;
    return wSolar > 0 ? (2 * Math.PI) / wSolar : null;
  }
  /** The state of date, or null out of the histories. @param {number} tMa @param {number} [alpha] */
  function stateAtAge(tMa, alpha) {
    const a = fns.moonDistanceMetresAtAge(tMa);
    if (a === null || !(a > 0)) return null;
    const eps = fns.meanObliquityDegAtAge(tMa);
    const g = fns.orbitTiltCosAtAge(tMa);
    if (eps === null || g === null) return null;
    const { lZ0 } = j2000();
    const lZ = lZ0 + (fns.lZTransferKgm2SAtAge ? fns.lZTransferKgm2SAtAge(tMa) : 0);
    return { aMetres: a, lZKgm2S: lZ, epsRad: eps * D2R, cosEps: Math.cos(eps * D2R), orbitTiltCos: g, alpha: alpha === undefined ? fns.alphaAtAge(tMa) : alpha };
  }
  /** THE DAY OF DATE, seconds; null beyond the cited histories or past the lock. @param {number} tMa */
  function lodSecondsAtAge(tMa) {
    const st = stateAtAge(tMa);
    return st === null ? null : lodSecondsFromState(st);
  }
  /** The same day with an EXPLICIT α (the browser's "α at climate mean" curve). @param {number} tMa @param {number} alpha */
  function lodSecondsAtAgeWithAlpha(tMa, alpha) {
    const st = stateAtAge(tMa, alpha);
    return st === null ? null : lodSecondsFromState(st);
  }
  /** The sidereal spin rate of date, rad/s. @param {number} tMa */
  function spinRateRadPerSAtAge(tMa) {
    const lod = lodSecondsAtAge(tMa);
    return lod === null ? null : (2 * Math.PI) / lod + nSun;
  }
  /** C(α(t), ω(t)) on the shipped day, kg m². @param {number} tMa */
  function momentOfInertiaAtAgeKgm2(tMa) {
    const w = spinRateRadPerSAtAge(tMa);
    return w === null ? null : momentOfInertiaKgm2(fns.alphaAtAge(tMa), w);
  }

  // ── the SEED: the former scalar law, the same operations (the Laplace regime's J₂ rides it) ──
  const lEmAt = fns.lEmAtAgeKgm2S ?? (() => K.totalAngularMomentumKgM2S);
  /** The SEED day of date: the former scalar law on the Kepler orbit's constant L_EM — the Laplace regime's J₂ input, not a published day — seconds; null beyond the history or past its own lock. @param {number} tMa @returns {number|null} */
  function scalarSeedLodSecondsAtAge(tMa) {
    const a = fns.moonDistanceMetresAtAge(tMa);
    if (a === null || a <= 0 || a >= K.scalarLockDistanceM) return null;
    return (2 * Math.PI * (fns.alphaAtAge(tMa) * M * R * R)) / (lEmAt(tMa) - mM * Math.sqrt(GM * a) * eF);
  }
  /** C(α(t), ω_seed(t)): the moment the regime's spin momentum carries (on the seed, so no cycle). @param {number} tMa */
  function momentOfInertiaOnSeedAtAgeKgm2(tMa) {
    const lod = scalarSeedLodSecondsAtAge(tMa);
    return lod === null ? fns.alphaAtAge(tMa) * MR2 : momentOfInertiaKgm2(fns.alphaAtAge(tMa), (2 * Math.PI) / lod + nSun);
  }

  // ── beyond the genesis edge: the constant-L_z chain the origin chapter hands over from ──
  /** @param {number} aMetres @returns {number|null} */
  function lodSecondsBeyondEdgeAtDistance(aMetres) {
    const edge = K.historyEdgeMa;
    const eps = fns.meanObliquityDegAtAge(edge), g = fns.orbitTiltCosAtAge(edge);
    if (eps === null || g === null) return null;
    const { lZ0 } = j2000();
    return lodSecondsFromState({ aMetres, lZKgm2S: lZ0 + (fns.lZTransferDeepPastKgm2S ?? 0), cosEps: Math.cos(eps * D2R), orbitTiltCos: g, alpha: fns.alphaAtAge(edge) });
  }

  // ── the lock: where L_orb(a) ⟨cos⟩₀ reaches L_z,0 on today's geometry (bisection, once) ──
  /** @type {number|null} */
  let lock = null;
  function lockDistanceMetres() {
    if (lock === null) {
      const { g0, lZ0 } = j2000();
      let lo = a0, hi = a0 * 4;
      for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (orbitalAngularMomentumKgm2S(mid) * g0 < lZ0) lo = mid; else hi = mid; }
      lock = 0.5 * (lo + hi);
    }
    return lock;
  }

  // ── the per-constituent closure at J2000 (the gate's and the registry's instrument) ──
  /**
   * dω/dt (″/cy², negative = the spin slows) that the vertical law assigns to a tidal constituent from its orbital
   * and tilt rates — the test of the law against a tide model's own computation of the same observable.
   * @param {{ daMmPerYr: number, dePer1e12PerYr: number, diMuasPerYr: number, depsMuasPerYr: number }} r
   */
  function closureSpinDecelerationArcsecPerCy2(r) {
    const i0 = Math.acos(j2000().g0);                                   // the J2000 orbit tilt (θ_L ≈ 0: the free inclination)
    const daS = (r.daMmPerYr * 1e-3) / SEC_PER_JULIAN_YR, deS = (r.dePer1e12PerYr * 1e-12) / SEC_PER_JULIAN_YR;
    const diS = (r.diMuasPerYr * MUAS) / SEC_PER_JULIAN_YR, depsS = (r.depsMuasPerYr * MUAS) / SEC_PER_JULIAN_YR;
    const e0 = Math.sqrt(1 - eF * eF);
    const dL = orbitalAngularMomentumSlopePerMetre(a0) * daS - (L0 * e0 * deS) / (1 - e0 * e0);
    const domega = (C0 * wSid0 * sinEps0 * depsS - dL * Math.cos(i0) + L0 * Math.sin(i0) * diS) / (C0 * cosEps0 * f0.sW);
    return (domega * SEC_PER_CY * SEC_PER_CY) / ARCSEC;
  }
  /** ms/cy of day-length change for a spin deceleration in ″/cy² on the J2000 day. @param {number} arcsecPerCy2 */
  const lodRateMsPerCyFromArcsecPerCy2 = (arcsecPerCy2) => -86400e3 * (((arcsecPerCy2 * ARCSEC) / (SEC_PER_CY * SEC_PER_CY)) / w0Solar) * SEC_PER_CY;

  // ── the exact time derivative, by partials (the dLOD/dt decomposition's rows) ──
  const H_MA = 1e-3;
  /** a central difference in forward time, per second. @param {(t: number) => number|null} f @param {number} tMa */
  function forwardSlopePerSecond(f, tMa) {
    const fp = f(tMa - H_MA), fm = f(tMa + H_MA);
    if (fp === null || fm === null) return null;
    return (fp - fm) / (2 * H_MA * 1e6 * SEC_PER_JULIAN_YR);
  }
  /**
   * dω/dt of the sidereal spin rate (rad/s², forward time) split by the input that moves: the recession, the
   * obliquity, the orbit tilt, the solar transfer and α. The parts sum to the total exactly (the law is linear in the
   * slopes). Null out of the histories.
   * @param {number} tMa
   * @returns {{ lodSeconds: number, omegaSidRadPerS: number, recession: number, obliquity: number, orbitTilt: number, transfer: number, alpha: number, total: number } | null}
   */
  function spinRatePartialsAtAge(tMa) {
    const st = stateAtAge(tMa);
    if (st === null) return null;
    const lod = lodSecondsFromState(st);
    if (lod === null) return null;
    const { aMetres: a, lZKgm2S: lZ, cosEps, orbitTiltCos: g, alpha, epsRad } = st;
    const L = orbitalAngularMomentumKgm2S(a), dLda = orbitalAngularMomentumSlopePerMetre(a);
    const A = aOf(alpha), D = A * cosEps, N = lZ - L * g, y = N / D;
    const wSid = (2 * Math.PI) / lod + nSun;
    const Fp = 1 / (1 + 3 * kappa * wSid * wSid);
    // the input slopes, forward time, per second
    let slopePerMa = fns.moonDistanceSlopeMetresPerMaAtAge ? fns.moonDistanceSlopeMetresPerMaAtAge(tMa) : null;
    if (slopePerMa === null || slopePerMa === undefined) {
      const ap = fns.moonDistanceMetresAtAge(tMa + H_MA), am = fns.moonDistanceMetresAtAge(tMa - H_MA);
      if (ap === null || am === null) return null;
      slopePerMa = (ap - am) / (2 * H_MA);
    }
    const aDot = -slopePerMa / 1e6 / SEC_PER_JULIAN_YR;
    const epsDot = forwardSlopePerSecond((t) => { const v = fns.meanObliquityDegAtAge(t); return v === null ? null : v * D2R; }, tMa);
    const gDot = forwardSlopePerSecond(fns.orbitTiltCosAtAge, tMa);
    if (epsDot === null || gDot === null) return null;
    const lZDot = fns.lZTransferRateKgm2SPerYrAtAge ? fns.lZTransferRateKgm2SPerYrAtAge(tMa) / SEC_PER_JULIAN_YR : 0;
    const alphaDot = (fns.alphaRateAtAge ? fns.alphaRateAtAge(tMa) : (fns.alphaAtAge(tMa - 1e-4) - fns.alphaAtAge(tMa + 1e-4)) / (2e-4 * 1e6)) / SEC_PER_JULIAN_YR;
    const recession = (Fp * (-dLda * aDot * g)) / D;
    const orbitTilt = (Fp * (-L * gDot)) / D;
    const transfer = (Fp * lZDot) / D;
    const alphaPart = (Fp * (-y * aOf(alphaDot) * cosEps)) / D;
    const obliquity = (Fp * (y * A * Math.sin(epsRad) * epsDot)) / D;
    return { lodSeconds: lod, omegaSidRadPerS: wSid, recession, obliquity, orbitTilt, transfer, alpha: alphaPart, total: recession + obliquity + orbitTilt + transfer + alphaPart };
  }

  return Object.freeze({
    // the constants the law derives
    reducedMassKg: mu, orbitalAngularMomentumJ2000Kgm2S: L0, sunPerturbationBetaPerM3: beta, sunPerturbationSA0: sA0,
    spinMomentS: s, spinMomentSq0: sq0, spinMomentSW0: f0.sW, kappaS2: kappa, siderealSpinRateJ2000RadPerS: wSid0,
    /** L_z,0 and ⟨cos⟩₀ — lazy (the regime's J2000 tilt). @returns {{ g0: number, lZ0: number }} */
    j2000,
    lockDistanceMetres,
    // the law
    orbitalAngularMomentumKgm2S, orbitalAngularMomentumSlopePerMetre, momentOfInertiaKgm2, spinRateFromY,
    lodSecondsFromState, stateAtAge, lodSecondsAtAge, lodSecondsAtAgeWithAlpha, spinRateRadPerSAtAge, momentOfInertiaAtAgeKgm2,
    lodSecondsBeyondEdgeAtDistance,
    // the seed (the former scalar law) and the moment the regime carries on it
    scalarSeedLodSecondsAtAge, momentOfInertiaOnSeedAtAgeKgm2,
    // the instruments
    closureSpinDecelerationArcsecPerCy2, lodRateMsPerCyFromArcsecPerCy2, spinRatePartialsAtAge,
  });
}

/** @typedef {ReturnType<typeof createDayLengthLaw>} DayLengthLaw */

module.exports = { createDayLengthLaw, spinMomentFactors };
