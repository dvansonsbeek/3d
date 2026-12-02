#!/usr/bin/env node
/**
 * build-galaxy-disk — the Galaxy seen from OUTSIDE: a face-on map of the Milky Way's disk, bulge,
 * bar and spiral arms drawn from CITED fits (plan 50; hu docs/plans/50 IP-the-galaxy-from-outside.md).
 *
 * WHY. The Milky Way dome (plan 28 §A, build-sky-dome.js) is the sky as seen from the Sun — a
 * backdrop at infinity that follows the camera — and the catalogue reaches ~2 kpc of a 30-kpc
 * disk, so zooming out could never show the Galaxy as an object. This map is the dome's partner:
 * the scene draws it as a flat disk in the Galactic plane, the Sun at R₀ on it, and fades the dome
 * out as the camera leaves the neighbourhood. An ILLUSTRATION, said so wherever it is on screen.
 *
 * WHAT IS DRAWN, and from where (every number entered ONCE, here, with its source line):
 *   - the spiral arms: the log-periodic spirals of Reid et al. 2019 (ApJ 885, 131,
 *     doi:10.3847/1538-4357/ab4a11), Table 2 "Spiral Arm Characteristics" — for each arm the
 *     kink azimuth β_kink, the kink radius R_kink, the pitch angles ψ< (β ≤ β_kink) and ψ> (β > β_kink),
 *     the Gaussian 1σ width at R_kink and the azimuth range of the parallax data; the model
 *     ln(R/R_kink) = −(β − β_kink) tan ψ with β the Galactocentric azimuth, 0 toward the Sun and
 *     increasing in the direction of Galactic rotation, which is clockwise seen from the north
 *     Galactic pole (the paper's §3 and Fig. 1); the models assume R₀ = 8.15 kpc (the table's note);
 *   - the bulge and the bar: Bland-Hawthorn & Gerhard 2016 (ARA&A 54, 529,
 *     doi:10.1146/annurev-astro-081915-023441) — the box/peanut bulge's angle φ_bp = 27 ± 2°, its
 *     face-on axis ratio (b/a)_bp = 0.5 ± 0.05 and the radius of maximum X, x_X = 1.5 ± 0.2 kpc (§4.2.1);
 *     the long bar's angle φ_lb = 28°–33° and half-length R_lb = 5.0 ± 0.2 kpc (§4.3);
 *   - the disk: the thin disk's exponential scale length R_t = 2.6 ± 0.5 kpc (§5.1.3 of the same review).
 * The Sun's place and the frame the scene draws the map in come from the frame's own cited pair
 * (McMillan 2017's R₀ = 8.21 kpc, ONE home @essrt/physics sky/galactic-frame); the arm fits' 8.15 kpc
 * is 0.7 % away, below anything a schematic map can claim, and is recorded in the manifest.
 *
 * WHAT IS A RENDERING CHOICE (recorded in the manifest's `rendering`, not a measurement): the arms'
 * contrast against the disk, the continuation of each arm past its data range (on ONE common pitch
 * angle from the range's edge, so the extrapolated arms nest and never cross — each arm continued on
 * its own fitted pitch drew Sgr–Car across three outer arms and the 3-kpc and Norma arms as rings;
 * the two short segments, the 3-kpc arm and the Local spur the Sun sits in, are not continued around
 * the Galaxy), the dust lane drawn along each arm's inner edge (none on the Local arm: its lane would
 * fall 0.07 kpc from the Sun and darken the Sun's own place), the inner cut at the bar region, the
 * bar's and bulge's brightness, the colours, the alpha.
 *
 * OUTPUT: public/textures/galaxy/derived/galaxy-face-on.webp (2048 × 2048, 30 kpc per side, the
 * Galactic centre at the centre, +Y toward the Sun, +X toward the direction of rotation at the Sun —
 * the image seen from the north Galactic pole) and public/textures/galaxy/manifest.json (a STATIC
 * manifest: the file's hash and bytes, the sources as citations with their parameters and a sha256 of
 * the parameter block, so the gate tools/verify/surface-tiers.js sees a hand edit of either side).
 *
 * Usage: node tools/pipeline/build-galaxy-disk.js --write
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2);
if (!argv.includes('--write')) {
  console.error('Usage: node tools/pipeline/build-galaxy-disk.js --write');
  process.exit(1);
}

const OUT_DIR = path.join(ROOT, 'public', 'textures', 'galaxy');
const OUT_FILE = path.join(OUT_DIR, 'derived', 'galaxy-face-on.webp');
const MANIFEST = path.join(OUT_DIR, 'manifest.json');
const SIZE = 2048;            // px per side
const HALF_KPC = 15;          // the map spans ±15 kpc about the Galactic centre: 30 kpc per side, 14.6 pc per px

/** The cited parameters — VERBATIM from the sources named above (the uncertainties kept as records). */
const PARAMETERS = {
  arms: {
    source: 'Reid et al. 2019, ApJ 885, 131, Table 2 (Spiral Arm Characteristics); the models assume R0 = 8.15 kpc',
    model: 'ln(R/R_kink) = −(β − β_kink) tan ψ; ψ = ψ< for β ≤ β_kink, ψ> for β > β_kink; β in degrees, 0 toward the Sun, increasing in the direction of Galactic rotation (clockwise from the north Galactic pole); R in kpc',
    rows: [
      // name,        β range (deg),  β_kink, R_kink ± ,      ψ< ± ,          ψ> ± ,          width ± (kpc)
      { arm: '3-kpc(N)', betaRangeDeg: [15, 18], betaKinkDeg: 15, rKinkKpc: 3.52, rKinkErr: 0.26, pitchInDeg: -4.2, pitchInErr: 3.8, pitchOutDeg: -4.2, pitchOutErr: 3.8, widthKpc: 0.18, widthErr: 0.05 },
      { arm: 'Norma', betaRangeDeg: [5, 54], betaKinkDeg: 18, betaKinkErr: 4, rKinkKpc: 4.46, rKinkErr: 0.19, pitchInDeg: -1.0, pitchInErr: 3.3, pitchOutDeg: 19.5, pitchOutErr: 5.1, widthKpc: 0.14, widthErr: 0.10 },
      { arm: 'Sct-Cen', betaRangeDeg: [0, 104], betaKinkDeg: 23, rKinkKpc: 4.91, rKinkErr: 0.09, pitchInDeg: 14.1, pitchInErr: 1.7, pitchOutDeg: 12.1, pitchOutErr: 2.4, widthKpc: 0.23, widthErr: 0.05 },
      { arm: 'Sgr-Car', betaRangeDeg: [2, 97], betaKinkDeg: 24, betaKinkErr: 2, rKinkKpc: 6.04, rKinkErr: 0.09, pitchInDeg: 17.1, pitchInErr: 1.6, pitchOutDeg: 1.0, pitchOutErr: 2.1, widthKpc: 0.27, widthErr: 0.04 },
      { arm: 'Local', betaRangeDeg: [-8, 34], betaKinkDeg: 9, rKinkKpc: 8.26, rKinkErr: 0.05, pitchInDeg: 11.4, pitchInErr: 1.9, pitchOutDeg: 11.4, pitchOutErr: 1.9, widthKpc: 0.31, widthErr: 0.05 },
      { arm: 'Perseus', betaRangeDeg: [-23, 115], betaKinkDeg: 40, rKinkKpc: 8.87, rKinkErr: 0.13, pitchInDeg: 10.3, pitchInErr: 1.4, pitchOutDeg: 8.7, pitchOutErr: 2.7, widthKpc: 0.35, widthErr: 0.06 },
      { arm: 'Outer', betaRangeDeg: [-16, 71], betaKinkDeg: 18, rKinkKpc: 12.24, rKinkErr: 0.36, pitchInDeg: 3.0, pitchInErr: 4.4, pitchOutDeg: 9.4, pitchOutErr: 4.0, widthKpc: 0.65, widthErr: 0.16 },
    ],
    r0KpcAssumed: 8.15,
  },
  bulgeAndBar: {
    source: 'Bland-Hawthorn & Gerhard 2016, ARA&A 54, 529 — §4.2.1 (the box/peanut bulge) and §4.3 (the long bar)',
    bulgeAngleDeg: 27, bulgeAngleErr: 2,          // φ_bp: the b/p bulge's bar angle, its near end at positive Galactic longitude
    bulgeAxisRatio: 0.5, bulgeAxisRatioErr: 0.05, // (b/a)_bp, the axis ratio seen from the top
    bulgeXRadiusKpc: 1.5, bulgeXRadiusErr: 0.2,   // x_X, the radius of maximum X
    barAngleDegRange: [28, 33],                   // φ_lb, the long bar's angle
    barHalfLengthKpc: 5.0, barHalfLengthErr: 0.2, // R_lb
    sunDistanceKpc: 8.2, sunDistanceErr: 0.1,     // the review's R0 (§3.2.4), a record beside the frame's 8.21
  },
  disk: {
    source: 'Bland-Hawthorn & Gerhard 2016, ARA&A 54, 529, §5.1.3',
    scaleLengthKpc: 2.6, scaleLengthErr: 0.5,     // R_t, the thin disk's radial scale length
    scaleHeightPc: 300, scaleHeightErr: 50,       // z_t, the thin disk's vertical scale height (a record: the map is face-on)
  },
};

/** The rendering choices — an illustration's, recorded as such. */
const RENDERING = {
  armContrast: 2.5,            // an arm's ridge amplitude relative to the disk's density at the same radius
  armExtrapolationDeg: 100,    // each arm continued this far past its data range on its outer pitch angle at armExtrapolationAmplitude —
  armExtrapolationAmplitude: 0.6, //   the far side of the Galaxy has no parallax data; Reid 2019's own Fig. 10 continues the arms "with small adjustments"
  armTaperDeg: 60,             // and then fades smoothly to zero over this much more azimuth
  armEdgeRampDeg: 15,          // the arm's amplitude ramps smoothly from 1 to armExtrapolationAmplitude over this much azimuth past its data range (a step at the range edge drew the survey's coverage boundary as a seam)
  armExtrapolationPitchDeg: 12,   // beyond its data range every arm continues on this ONE pitch angle from the range's edge — log spirals of one pitch never cross
  armInnerCutKpc: 3.0,            // the arms end here (the bar region; the innermost data at 3.5 kpc), fading in over armInnerFadeKpc
  armInnerFadeKpc: 0.5,
  armOverrides: {                 // per-arm rendering choices, keyed by Reid 2019's arm name
    '3-kpc(N)': { extrapolationDeg: 0 },                // 3° of data at the bar's end: not continued
    'Local': { extrapolationDeg: 20, dustLane: false }, // a spur (42° of data): continued 20°; no dust lane (it would darken the Sun's place)
  },
  dustLaneDepth: 0.3,          // the darkening along each arm's inner (centre-facing) edge, as a fraction of the local brightness
  dustLaneOffsetWidths: 0.8,   // the dust lane's centre, in arm widths inward of the arm's centre
  dustLaneWidthWidths: 0.6,    // the dust lane's 1σ, in arm widths
  bulgeAmplitude: 6.0,         // the bulge's peak relative to the disk's central density
  barAmplitude: 0.5,           // the long bar's amplitude relative to the disk's density along its axis (it follows the disk's exponential)
  barMinorSigmaKpc: 0.6,       // the long bar's 1σ across its axis
  barAngleDeg: 30.5,           // the midpoint of the review's 28°–33°
  armWidthGrowth: 0.5,         // the arms' 1σ grows with radius as (R/R_kink)^this — Reid 2019 gives the width AT R_kink
  diskSoftEdgeKpc: 13.5,       // beyond this radius the disk fades over 1.5 kpc to the map's edge
  brightnessGamma: 0.8,        // density → brightness: a power law on a LOG stretch of the density (the bulge's peak at 1, the solar circle near 0.3)
  dustInsideKpc: 2.5,          // no dust lane drawn inside this radius (the bar region; the 3-kpc arm's lane would darken the bar's near end)
  colours: { bulge: [1.0, 0.88, 0.70], arm: [0.72, 0.84, 1.0], disk: [0.95, 0.93, 0.90], dust: [0.35, 0.22, 0.15] },
  alphaFloor: 0.0,
};

const deg = Math.PI / 180;
const sha256 = (/** @type {Buffer|string} */ b) => crypto.createHash('sha256').update(b).digest('hex');
const rel = (/** @type {string} */ p) => path.relative(ROOT, p).split(path.sep).join('/');
/** A canonical JSON (keys sorted) so the parameter block's hash does not depend on key order. */
const canonical = (/** @type {any} */ v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map((kk) => [kk, x[kk]])) : x);

/** Galactocentric (R, β) → the map's (X, Y) in kpc: +Y toward the Sun, β clockwise from +Y seen from the north pole → +X at β = 90°. */
const toXY = (R, betaDeg) => [R * Math.sin(betaDeg * deg), R * Math.cos(betaDeg * deg)];
/** kpc → pixel (the map's +Y up, so the row index runs with −Y). */
const px = (kpc) => (kpc + HALF_KPC) / (2 * HALF_KPC) * SIZE;
const py = (kpc) => (HALF_KPC - kpc) / (2 * HALF_KPC) * SIZE;
const pcPerPx = 2 * HALF_KPC * 1000 / SIZE;

/** The fitted log-periodic spiral with the kink (Reid 2019's model, valid inside the data range). */
function armRadiusFitted(row, betaDeg) {
  const psi = betaDeg <= row.betaKinkDeg ? row.pitchInDeg : row.pitchOutDeg;
  return row.rKinkKpc * Math.exp(-(betaDeg - row.betaKinkDeg) * deg * Math.tan(psi * deg));
}
/** The arm's centre radius at azimuth β (deg): the fit inside the data range, the common extrapolation pitch from the range's edge beyond it. */
function armRadius(row, betaDeg) {
  const [b0, b1] = row.betaRangeDeg, t = Math.tan(RENDERING.armExtrapolationPitchDeg * deg);
  if (betaDeg < b0) return armRadiusFitted(row, b0) * Math.exp(-(betaDeg - b0) * deg * t);
  if (betaDeg > b1) return armRadiusFitted(row, b1) * Math.exp(-(betaDeg - b1) * deg * t);
  return armRadiusFitted(row, betaDeg);
}

function build() {
  const N = SIZE;
  const density = new Float32Array(N * N);   // the disk + bulge + bar + arms
  const armWeight = new Float32Array(N * N); // the arms' own share (for colour)
  const dust = new Float32Array(N * N);      // the dust lanes' darkening

  // 1. the exponential disk with its soft edge
  const Rt = PARAMETERS.disk.scaleLengthKpc;
  for (let j = 0; j < N; j++) {
    const Y = HALF_KPC - (j + 0.5) / N * 2 * HALF_KPC;
    for (let i = 0; i < N; i++) {
      const X = (i + 0.5) / N * 2 * HALF_KPC - HALF_KPC;
      const R = Math.hypot(X, Y);
      const edge = R <= RENDERING.diskSoftEdgeKpc ? 1 : Math.max(0, 1 - (R - RENDERING.diskSoftEdgeKpc) / 1.5);
      density[j * N + i] = Math.exp(-R / Rt) * edge;
    }
  }

  // 2. the bulge (a Gaussian ellipse at φ_bp, axis ratio (b/a)_bp, 1σ = x_X along the major axis) and the long bar
  //    (a flat-topped ridge of half-length R_lb at φ_lb, a Gaussian across it). Their near end lies at positive
  //    Galactic longitude: the major axis from the centre toward the Sun's side (+Y) turned by φ toward +X.
  const B = PARAMETERS.bulgeAndBar;
  const ellipse = (phiDeg, sigMajor, sigMinor, amp, halfLength) => {
    const ux = Math.sin(phiDeg * deg), uy = Math.cos(phiDeg * deg);   // the major axis (near end toward +X, +Y)
    for (let j = 0; j < N; j++) {
      const Y = HALF_KPC - (j + 0.5) / N * 2 * HALF_KPC;
      for (let i = 0; i < N; i++) {
        const X = (i + 0.5) / N * 2 * HALF_KPC - HALF_KPC;
        const u = X * ux + Y * uy, v = -X * uy + Y * ux;
        let along;
        if (halfLength) { const a = Math.abs(u); along = (a <= halfLength ? 1 : Math.exp(-((a - halfLength) ** 2) / (2 * 0.5 * 0.5))) * Math.exp(-a / Rt); }
        else along = Math.exp(-(u * u) / (2 * sigMajor * sigMajor));
        const across = Math.exp(-(v * v) / (2 * sigMinor * sigMinor));
        density[j * N + i] += amp * along * across;
      }
    }
  };
  ellipse(B.bulgeAngleDeg, B.bulgeXRadiusKpc, B.bulgeXRadiusKpc * B.bulgeAxisRatio, RENDERING.bulgeAmplitude, 0);
  ellipse(RENDERING.barAngleDeg, 0, RENDERING.barMinorSigmaKpc, RENDERING.barAmplitude, B.barHalfLengthKpc);

  // 3. the arms: each sampled every 0.25° of azimuth over its data range plus the taper, a Gaussian ridge splatted
  //    at every sample (1σ = the width at R_kink grown with radius), the dust lane a darkening ridge offset inward.
  const splat = (/** @type {Float32Array} */ buf, xk, yk, sigmaKpc, amp) => {
    const sPx = sigmaKpc * 1000 / pcPerPx, r = Math.ceil(3 * sPx);
    const cx = px(xk), cy = py(yk);
    const i0 = Math.max(0, Math.floor(cx - r)), i1 = Math.min(N - 1, Math.ceil(cx + r));
    const j0 = Math.max(0, Math.floor(cy - r)), j1 = Math.min(N - 1, Math.ceil(cy + r));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = i + 0.5 - cx, dy = j + 0.5 - cy, g = Math.exp(-(dx * dx + dy * dy) / (2 * sPx * sPx));
      const k = j * N + i; if (g * amp > buf[k]) buf[k] = g * amp;   // a ridge: the max over samples, not a sum (a sum would scale with the sampling)
    }
  };
  for (const row of PARAMETERS.arms.rows) {
    const over = RENDERING.armOverrides[row.arm] ?? {};
    const [b0, b1] = row.betaRangeDeg, ext = over.extrapolationDeg ?? RENDERING.armExtrapolationDeg, taper = RENDERING.armTaperDeg, extAmp = RENDERING.armExtrapolationAmplitude;
    // the amplitude along the arm, CONTINUOUS: 1 inside the data range, a smooth ramp to extAmp over armEdgeRampDeg
    // past the edge, then a smooth fade to zero over the taper beyond the extrapolation
    const smooth = (/** @type {number} */ x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
    const ampAt = (/** @type {number} */ beta) => {
      const past = beta < b0 ? b0 - beta : beta > b1 ? beta - b1 : 0;
      if (past === 0) return 1;
      const level = 1 - (1 - extAmp) * smooth(past / RENDERING.armEdgeRampDeg);
      return past <= ext ? level : level * (1 - smooth((past - ext) / taper));
    };
    for (let beta = b0 - ext - taper; beta <= b1 + ext + taper; beta += 0.25) {
      const R = armRadius(row, beta);
      if (R > HALF_KPC * 1.5 || R < RENDERING.armInnerCutKpc) continue;
      const fade = ampAt(beta) * Math.min(1, (R - RENDERING.armInnerCutKpc) / RENDERING.armInnerFadeKpc);
      if (fade <= 0) continue;
      const [X, Y] = toXY(R, beta);
      const sigma = row.widthKpc * Math.pow(R / row.rKinkKpc, RENDERING.armWidthGrowth);
      const local = Math.exp(-R / Rt);
      splat(armWeight, X, Y, sigma, RENDERING.armContrast * local * fade);
      // the dust lane: inward (toward the centre) of the arm's centre by a fraction of its width
      if (over.dustLane === false) continue;
      const s = RENDERING.dustLaneOffsetWidths * sigma, Rd = R - s;
      if (Rd < RENDERING.dustInsideKpc) continue;
      const [Xd, Yd] = toXY(Rd, beta);
      splat(dust, Xd, Yd, RENDERING.dustLaneWidthWidths * sigma, RENDERING.dustLaneDepth * fade);
    }
  }

  // 4. compose: density + arms, the dust as a multiplicative darkening, then brightness and colour
  const rgba = Buffer.alloc(N * N * 4);
  // the stretch: a LOG of the density relative to the disk's density at the solar circle (R₀ of the frame's
  // pair, 8.21 kpc), normalised to the map's peak (the bulge's centre), then a power law — the bulge-to-solar-circle
  // density range (~190:1) cannot be shown linearly; the solar circle lands near 0.35, the bulge's centre at 1
  const ref = Math.exp(-8.21 / Rt);
  let peak = 0;
  for (let k = 0; k < N * N; k++) { const d = (density[k] + armWeight[k]) * (1 - dust[k]); if (d > peak) peak = d; }
  const logPeak = Math.log1p(peak / ref);
  const C = RENDERING.colours;
  for (let k = 0; k < N * N; k++) {
    const d = (density[k] + armWeight[k]) * (1 - dust[k]);
    const b = Math.pow(Math.min(1, Math.log1p(d / ref) / logPeak), RENDERING.brightnessGamma);
    // colour: the bulge/bar warm where density[k] exceeds the disk, the arms blue where armWeight dominates, dust brown
    const total = density[k] + armWeight[k] + 1e-9;
    const wArm = armWeight[k] / total, wDust = Math.min(1, dust[k]);
    const j = Math.floor(k / N), i = k % N;
    const X = (i + 0.5) / N * 2 * HALF_KPC - HALF_KPC, Y = HALF_KPC - (j + 0.5) / N * 2 * HALF_KPC;
    const wBulge = Math.exp(-Math.hypot(X, Y) / 2.5);
    const base = [0, 1, 2].map((c) => C.disk[c] * (1 - wBulge) + C.bulge[c] * wBulge);
    const col = [0, 1, 2].map((c) => (base[c] * (1 - wArm) + C.arm[c] * wArm) * (1 - wDust) + C.dust[c] * wDust);
    rgba[4 * k] = Math.round(255 * Math.min(1, col[0] * b));
    rgba[4 * k + 1] = Math.round(255 * Math.min(1, col[1] * b));
    rgba[4 * k + 2] = Math.round(255 * Math.min(1, col[2] * b));
    // the alpha carries the disk's soft edge explicitly: the log stretch lifts the faint corners of the square
    // map above zero, which drew the map's square outline in the scene (measured on the first build)
    const Rk = Math.hypot(X, Y), edgeA = Rk <= RENDERING.diskSoftEdgeKpc ? 1 : Math.max(0, 1 - (Rk - RENDERING.diskSoftEdgeKpc) / 1.5);
    rgba[4 * k + 3] = Math.round(255 * Math.max(RENDERING.alphaFloor, Math.min(1, b * edgeA)));
  }
  return rgba;
}

function main() {
  const rgba = build();
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  const pam = path.join(path.dirname(OUT_FILE), 'galaxy-face-on.pam');
  const header = Buffer.from(`P7\nWIDTH ${SIZE}\nHEIGHT ${SIZE}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`, 'ascii');
  fs.writeFileSync(pam, Buffer.concat([header, rgba]));
  execFileSync('convert', [pam, '-define', 'webp:method=6', '-define', 'webp:alpha-quality=100', '-quality', '90', OUT_FILE], { stdio: 'inherit' });
  fs.unlinkSync(pam);
  const bytes = fs.statSync(OUT_FILE).size;
  const parametersSha = sha256(canonical(PARAMETERS));
  const manifest = {
    _description: 'The Galaxy from outside — GENERATED by tools/pipeline/build-galaxy-disk.js --write (plan 50). A STATIC manifest: one face-on map of the Milky Way\'s disk, bulge, bar and spiral arms, drawn from the cited fits listed under sources (no image source: the drawing is this repository\'s), 30 kpc per side with the Galactic centre at the centre, +Y toward the Sun and +X toward the direction of Galactic rotation at the Sun (the view from the north Galactic pole). The scene draws it as a flat disk in the Galactic plane, the Sun at the frame\'s own R₀ on it, turning with the Sun\'s Galactic orbit as the dome does, and fades the dome out as the camera leaves the neighbourhood. An ILLUSTRATION: the arms\' pattern is frozen to the Sun\'s orbit, the contrasts and colours are rendering choices. The gate tools/verify/surface-tiers.js checks the file against `files` and the sources\' parameter hash.',
    generated_by: 'tools/pipeline/build-galaxy-disk.js --write',
    body: 'galaxy',
    static: true,
    frame: {
      coordinates: 'Galactocentric, face-on from the north Galactic pole: the centre at the image centre, +Y (up) toward the Sun, +X (right) toward the direction of Galactic rotation at the Sun (rotation clockwise in this view); β = 0 toward the Sun, increasing clockwise (Reid et al. 2019 §3)',
      kpcPerSide: 2 * HALF_KPC, pcPerPixel: pcPerPx, size: [SIZE, SIZE],
      sunPlacedAtKpc: 'the scene places the Sun at the frame\'s R₀ (McMillan 2017, 8.21 kpc — ONE home @essrt/physics sky/galactic-frame); the arm fits assume 8.15 kpc and the review adopts 8.2 ± 0.1: 0.7 % apart, below the map\'s claim',
    },
    parameters: PARAMETERS,
    rendering: RENDERING,
    files: { [rel(OUT_FILE)]: { sha256: sha256(fs.readFileSync(OUT_FILE)), bytes, width: SIZE, height: SIZE, source: 'galaxy-model', kind: 'generated' } },
    sources: {
      'galaxy-model': {
        kind: 'citation',
        credit: 'Spiral arms: Reid, M. J. et al. 2019, ApJ 885, 131, Table 2. Bulge, bar and disk scale length: Bland-Hawthorn, J. & Gerhard, O. 2016, ARA&A 54, 529, §4.2.1, §4.3, §5.1.3. The Sun\'s place: McMillan 2017, MNRAS 465, 76.',
        url: 'https://doi.org/10.3847/1538-4357/ab4a11 ; https://doi.org/10.1146/annurev-astro-081915-023441',
        licence: 'The parameters are published measurements, quoted; the drawing is this repository\'s own (AGPL-3.0-or-later). No image source.',
        sha256: parametersSha,
        sha256Of: 'the canonical JSON (keys sorted) of this manifest\'s `parameters` block — the gate recomputes it, so a hand edit of the parameters or of this hash alone fails',
      },
    },
  };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
  console.log(`wrote ${rel(OUT_FILE)} (${SIZE}×${SIZE}, ${(bytes / 1024).toFixed(0)} kB) and ${rel(MANIFEST)}; parameters sha256 ${parametersSha.slice(0, 12)}…`);
}

main();
