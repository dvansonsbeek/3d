#!/usr/bin/env node
/**
 * build-local-galaxies — the three galaxies the naked eye sees besides our own (the two Magellanic
 * Clouds, Andromeda), cut from the dome's own panorama and placed at their measured distances (plan 51;
 * hu docs/plans/51 IP-the-nearest-galaxies-from-outside.md; doc 111 §1.61; plan 52 Part A: the measured
 * cut centres and the gain). Triangulum (M33, the fourth naked-eye galaxy, V 5.7 over a degree) was
 * MEASURED and is NOT cut: in the panorama it stands 3 of 255 above the sky's median at one blur only
 * (σ 4 px in a 10° window: the peak at 832, 2052, 3.0° from the formula's place as M31 is), with noise
 * peaks of 2.2 beside it and nothing at σ 6 — below the photograph's floor, so no cutout would carry it.
 *
 * WHY. The Milky Way dome (plan 28 §A) is the sky as seen from the Sun, a backdrop at infinity that
 * follows the camera; plan 50 fades it out as the camera leaves the neighbourhood and draws the Galaxy
 * from outside. The owner: "only the Milky Way itself should fade — the surrounding galaxies should stay
 * visible." The panorama holds exactly three: the Large and Small Magellanic Clouds and Andromeda. Kept
 * ON the dome they would be wrong from outside (from the 60-kpc cap the camera has moved further than
 * the Clouds are distant, yet a dome copy would still sit where it appears from the Sun), so each is a
 * flat sprite in the Galaxy's parsec-unit scene at its cited distance, facing the Sun, cross-faded with
 * its copy on the dome by the dome's own fade.
 *
 * SOURCE (cited, licensed): ESO's 360° Milky Way panorama eso0932a, credit ESO/S. Brunier, CC BY 4.0 —
 * the dome's source (build-sky-dome.js: the same URL, the same recorded sha256, the same cache). An
 * equirectangular all-sky image in GALACTIC coordinates, 6000 × 3000 (0.06°/px): longitude increasing
 * to the LEFT, x = (½ − l/360°) · 6000 (the image is authored as seen from inside), latitude up,
 * y = (90° − b)/180° · 3000 — the convention measured on the three objects before this script was
 * written. THE PANORAMA IS A MOSAIC: away from the plane its objects sit 2–3.5° from where the ideal
 * mapping puts them, and not by one global shift (measured on the bulge, the Clouds, M31, M33, ω Cen and
 * 47 Tuc: the bulge 0.7° in l, ω Cen +0.8°, the Clouds −2.5°, M31 −3.1°, with 1–3° in b) — so
 * plan 51's formula-centred 6° box MISSED Andromeda (it sat outside the box's half-width, and the shipped
 * "Andromeda" plane was the removed stars' grain; the owner: "I only see 2 clouds"). Each box is now
 * centred on the object's MEASURED centroid in the panorama (measureCentre: the search window
 * star-removed, blurred, the light-weighted centroid above half the peak's excess over the sky; a
 * refusal if nothing stands above the sky or the offset passes OFFSET_LIMIT_DEG), the plane is placed
 * at the CITED (l, b), and the offset is recorded per object — the panorama's own accuracy, which the
 * cross-fade shows as the dome's copy handing over to the plane a few degrees away.
 *
 * DERIVATION (a CHANGE to the licensed work, stated here, in the manifest and in PROVENANCE.md as
 * CC BY 4.0 requires): for each object a box of its cutout's angular size (in x divided by cos b, the
 * equirectangular stretch) about its measured centre plus a margin for the recipe's window; the dome's star-removal recipe
 * verbatim (every pixel clipped to its local background: a 9 × 9 median at half resolution plus 4 % of
 * the range, a σ 0.6 px blur); the margin shaved; the box resampled to a square (which removes the
 * cos b stretch; the equirectangular distortion across a ≤ 16° field is ≤ 1 %); the sky background —
 * the 25th percentile of each channel over the cutout — subtracted, so the sprite carries the galaxy's
 * own light only (it is drawn additively: black adds nothing); a radial feather (1 inside 0.55 of the
 * half-side, a smoothstep to 0 at 0.95) in the alpha. WebP with alpha, quality 90.
 *
 * THE CITED NUMBERS (entered ONCE, here, recorded in the manifest with their sources): the centres'
 * Galactic coordinates (J2000, NED/SIMBAD), the distances — LMC 49.59 ± 0.09 (stat) ± 0.54 (sys) kpc,
 * Pietrzyński et al. 2019, Nature 567, 200 (eclipsing binaries); SMC 62.44 ± 0.47 ± 0.81 kpc, Graczyk
 * et al. 2020, ApJ 904, 13; M31 761 ± 11 kpc, Li et al. 2021, ApJ 920, 84 (Cepheids) — and the D25
 * extents (RC3, de Vaucouleurs et al. 1991, via NED) the cutout sizes are chosen around. The scene
 * places each plane at d · (l, b) through the frame's own triad (ONE home @essrt/physics
 * sky/galactic-frame) with a side of cutDeg · d, so from the Sun it subtends exactly its cutout. Each
 * object's `gain` is a RENDERING choice (set by screenshots, recorded here): Andromeda is a few per
 * cent of the panorama's range and invisible beside the bright Galaxy map at the dome's scale; the
 * scene applies the gain only as the map comes in (1 while the dome shows, so each galaxy's light
 * stays constant through the dome's fade).
 *
 * OUTPUT: public/textures/galaxies/derived/{lmc,smc,m31}.webp and public/textures/galaxies/manifest.json
 * (a STATIC manifest, gated by tools/verify/surface-tiers.js: the files' hashes, the source's licence
 * record, the objects' numbers).
 *
 * Usage: node tools/pipeline/build-local-galaxies.js --write [--fetch]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2);
if (!argv.includes('--write')) {
  console.error('Usage: node tools/pipeline/build-local-galaxies.js --write [--fetch]');
  process.exit(1);
}

// The dome's source, verbatim (build-sky-dome.js): the same file, the same cache, the same recorded hash.
const SRC_URL = 'https://www.eso.org/public/archives/images/large/eso0932a.jpg';
const SRC_PAGE = 'https://www.eso.org/public/images/eso0932a/';
const SRC_SHA256 = '60400c92c54b7c1bd12299c69e83b16e5b6256e7dabacc478c021758ecd28179';
const CACHE_DIR = path.join(ROOT, 'data', '.cache', 'sky');
const SRC_FILE = path.join(CACHE_DIR, 'eso0932a-large.jpg');
const SRC_W = 6000, SRC_H = 3000;
const OUT_DIR = path.join(ROOT, 'public', 'textures', 'galaxies');
const MANIFEST = path.join(OUT_DIR, 'manifest.json');
const SIZE = 512;        // px per side of each cutout
const MARGIN_PX = 24;    // around the box for the recipe's 18-px window, shaved after
/** The dome's star-removal recipe, verbatim (build-sky-dome.js RECIPE without its WebP arguments). */
const STAR_REMOVAL = ['(', '+clone', '-resize', '50%', '-statistic', 'Median', '9x9', '-resize', '200%', '-evaluate', 'Add', '4%', ')', '-compose', 'Darken', '-composite', '-gaussian-blur', '0x0.6'];
const BACKGROUND_PERCENTILE = 0.5;   // the median: the sky's noise floor goes to black, the galaxy's light stays (0.25 left the grain of the removed foreground stars as a grey disc)
const FEATHER = { flatToFraction: 0.55, zeroAtFraction: 0.95 };
const SEARCH_DEG_MIN = 10;           // the centroid search window is at least this wide (the panorama's objects sit up to ~3.5° from the formula's place)
const OFFSET_LIMIT_DEG = 5;          // a measured centre further than this from the formula's is something else: refuse
const PEAK_EXCESS_MIN = 3;           // the blurred peak must stand this much (of 255) above the window's median, else nothing was found: refuse

/** The objects — the cited numbers, VERBATIM, with their sources. */
const OBJECTS = [
  {
    key: 'lmc', name: 'Large Magellanic Cloud',
    lDeg: 280.4652, bDeg: -32.8884, coordinatesSource: 'NED / SIMBAD, J2000 (the optical centre)',
    distanceKpc: 49.59, distanceErrKpc: 0.55, distanceSource: 'Pietrzyński et al. 2019, Nature 567, 200 — 49.59 ± 0.09 (stat) ± 0.54 (sys) kpc, eclipsing binaries; https://doi.org/10.1038/s41586-019-0999-4',
    d25MajorDeg: 10.75, d25MinorDeg: 9.17, sizeSource: 'RC3 (de Vaucouleurs et al. 1991) D25 via NED',
    cutDeg: 16, blurSigmaPx: 1.5,   // the blur after the resample (px of the 512 cutout): the removed foreground stars' grain, which the band keeps as texture, is noise on an isolated cutout
    centroidBlurPx: 10, gain: 1,    // the centroid search's blur (px of the panorama: of the object's size) and the scene's brightness gain once the map is in
  },
  {
    key: 'smc', name: 'Small Magellanic Cloud',
    lDeg: 302.8084, bDeg: -44.3277, coordinatesSource: 'NED / SIMBAD, J2000 (the optical centre)',
    distanceKpc: 62.44, distanceErrKpc: 0.94, distanceSource: 'Graczyk et al. 2020, ApJ 904, 13 — 62.44 ± 0.47 (stat) ± 0.81 (sys) kpc, eclipsing binaries; https://doi.org/10.3847/1538-4357/abbb2b',
    d25MajorDeg: 5.33, d25MinorDeg: 3.41, sizeSource: 'RC3 (de Vaucouleurs et al. 1991) D25 via NED',
    cutDeg: 9, blurSigmaPx: 1.5,
    centroidBlurPx: 8, gain: 1,
  },
  {
    key: 'm31', name: 'Andromeda Galaxy (M31)',
    lDeg: 121.1744, bDeg: -21.5733, coordinatesSource: 'NED / SIMBAD, J2000 (the nucleus)',
    distanceKpc: 761, distanceErrKpc: 11, distanceSource: 'Li et al. 2021, ApJ 920, 84 — 761 ± 11 kpc, Cepheids; https://doi.org/10.3847/1538-4357/ac1597',
    d25MajorDeg: 3.18, d25MinorDeg: 1.03, sizeSource: 'RC3 (de Vaucouleurs et al. 1991) D25 via NED',
    cutDeg: 6, blurSigmaPx: 4,   // a 108-px box of the panorama upsampled ~5×: M31 is a 1° smudge barely above the panorama's noise
    centroidBlurPx: 4, gain: 3,
  },
];

const deg = Math.PI / 180;
const sha256 = (/** @type {Buffer} */ b) => crypto.createHash('sha256').update(b).digest('hex');
const rel = (/** @type {string} */ p) => path.relative(ROOT, p).split(path.sep).join('/');

async function fetchSource() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  if (argv.includes('--fetch') || !fs.existsSync(SRC_FILE)) {
    console.log(`fetching ${SRC_URL} …`);
    const res = await fetch(SRC_URL, { headers: { 'User-Agent': 'essrt-import/1.0' } });
    if (!res.ok) throw new Error(`fetch ${SRC_URL}: HTTP ${res.status}`);
    fs.writeFileSync(SRC_FILE, Buffer.from(await res.arrayBuffer()));
  }
  const h = sha256(fs.readFileSync(SRC_FILE));
  if (h !== SRC_SHA256) throw new Error(`${rel(SRC_FILE)}: sha256 ${h} ≠ the recorded ${SRC_SHA256} — the source changed; refusing`);
}

/** The formula's pixel centre for a Galactic direction (the ideal equirectangular mapping). */
function formulaCentre(lDeg, bDeg) {
  return { x: (((0.5 - lDeg / 360) % 1) + 1) % 1 * SRC_W, y: (90 - bDeg) / 180 * SRC_H };
}

/** Where the panorama actually puts the object: a search window about the formula's centre, star-removed and blurred
 *  to the object's scale, the brightest pixel found and the light-weighted centroid taken over the pixels above half
 *  the peak's excess over the window's median. REFUSES if nothing stands above the sky or the centre sits further than
 *  OFFSET_LIMIT_DEG from the formula's (the window locked on something else). */
function measureCentre(o) {
  const pxPerDeg = SRC_W / 360, f = formulaCentre(o.lDeg, o.bDeg);
  const searchDeg = Math.max(SEARCH_DEG_MIN, o.cutDeg);
  const w = Math.round(searchDeg / Math.cos(o.bDeg * deg) * pxPerDeg), h = Math.round(searchDeg * pxPerDeg);
  const x0 = Math.round(f.x - w / 2), y0 = Math.round(f.y - h / 2);
  const raw = execFileSync('convert', [SRC_FILE, '-crop', `${w}x${h}+${x0}+${y0}`, '+repage', ...STAR_REMOVAL, '-gaussian-blur', `0x${o.centroidBlurPx}`, '-colorspace', 'Gray', '-depth', '8', 'gray:-'], { maxBuffer: 64 * 1024 * 1024 });
  if (raw.length !== w * h) throw new Error(`${o.key}: ${raw.length} bytes of grey for the ${w}×${h} search window`);
  const sorted = Array.from(raw).sort((a, b) => a - b), median = sorted[sorted.length >> 1];
  let peak = -1;
  for (let k = 0; k < raw.length; k++) if (raw[k] > peak) peak = raw[k];
  if (peak - median < PEAK_EXCESS_MIN) throw new Error(`${o.key}: the blurred peak stands ${peak - median} above the window's median ${median} (< ${PEAK_EXCESS_MIN}) — nothing found in the ${searchDeg}° window; refusing`);
  const thr = median + 0.5 * (peak - median);
  let sx = 0, sy = 0, s = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = raw[j * w + i] - thr; if (v > 0) { sx += v * i; sy += v * j; s += v; } }
  const xc = x0 + sx / s + 0.5, yc = y0 + sy / s + 0.5;
  const offsetLDeg = -(xc - f.x) / pxPerDeg, offsetBDeg = -(yc - f.y) / pxPerDeg;   // the panorama's object minus the formula's place, in l and b
  const onSkyDeg = Math.hypot(offsetLDeg * Math.cos(o.bDeg * deg), offsetBDeg);
  if (onSkyDeg > OFFSET_LIMIT_DEG) throw new Error(`${o.key}: the measured centre sits ${onSkyDeg.toFixed(2)}° from the formula's (> ${OFFSET_LIMIT_DEG}°) — the search window locked on something else; refusing`);
  return { xc, yc, formula: f, offsetLDeg, offsetBDeg, onSkyDeg, peakExcess: peak - median, searchDeg };
}

/** The panorama's pixel box for an object: the cutout's angular size, in x divided by cos b, about its MEASURED centre. */
function cutBox(o, centre) {
  const pxPerDeg = SRC_W / 360;
  const w = o.cutDeg / Math.cos(o.bDeg * deg) * pxPerDeg, h = o.cutDeg * pxPerDeg;
  return { xc: centre.xc, yc: centre.yc, x: Math.round(centre.xc - w / 2), y: Math.round(centre.yc - h / 2), w: Math.round(w), h: Math.round(h) };
}

/** One cutout: crop + the recipe + shave + resample → raw RGB; then the background subtraction and the feather in Node. */
function buildOne(o) {
  const centre = measureCentre(o);
  const box = cutBox(o, centre);
  const crop = `${box.w + 2 * MARGIN_PX}x${box.h + 2 * MARGIN_PX}+${box.x - MARGIN_PX}+${box.y - MARGIN_PX}`;
  const raw = execFileSync('convert', [SRC_FILE, '-crop', crop, '+repage', ...STAR_REMOVAL, '-shave', `${MARGIN_PX}x${MARGIN_PX}`, '-resize', `${SIZE}x${SIZE}!`, '-gaussian-blur', `0x${o.blurSigmaPx}`, '-depth', '8', 'rgb:-'], { maxBuffer: 64 * 1024 * 1024 });
  if (raw.length !== SIZE * SIZE * 3) throw new Error(`${o.key}: ${raw.length} bytes of RGB for ${SIZE}×${SIZE}`);
  // the background per channel: the 25th percentile over the cutout
  const bg = [0, 1, 2].map((c) => { const v = new Uint8Array(SIZE * SIZE); for (let k = 0; k < SIZE * SIZE; k++) v[k] = raw[3 * k + c]; v.sort(); return v[Math.floor(BACKGROUND_PERCENTILE * (SIZE * SIZE - 1))]; });
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  const half = SIZE / 2, f0 = FEATHER.flatToFraction, f1 = FEATHER.zeroAtFraction;
  for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const k = j * SIZE + i;
    const r = Math.hypot(i + 0.5 - half, j + 0.5 - half) / half;
    const t = Math.min(1, Math.max(0, (r - f0) / (f1 - f0))), feather = 1 - t * t * (3 - 2 * t);
    for (let c = 0; c < 3; c++) rgba[4 * k + c] = Math.max(0, raw[3 * k + c] - bg[c]);
    rgba[4 * k + 3] = Math.round(255 * feather);
  }
  const out = path.join(OUT_DIR, 'derived', `${o.key}.webp`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const pam = out.replace(/\.webp$/, '.pam');
  fs.writeFileSync(pam, Buffer.concat([Buffer.from(`P7\nWIDTH ${SIZE}\nHEIGHT ${SIZE}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`, 'ascii'), rgba]));
  execFileSync('convert', [pam, '-define', 'webp:method=6', '-define', 'webp:alpha-quality=100', '-quality', '90', out]);
  fs.unlinkSync(pam);
  const buf = fs.readFileSync(out);
  return { out, box, centre, background: bg, sha256: sha256(buf), bytes: buf.length };
}

async function main() {
  await fetchSource();
  const files = {}, objects = [];
  for (const o of OBJECTS) {
    const r = buildOne(o);
    files[rel(r.out)] = { sha256: r.sha256, bytes: r.bytes, width: SIZE, height: SIZE, source: 'eso0932a', kind: 'derived', object: o.key };
    objects.push({
      ...o, file: rel(r.out),
      cutBoxPx: { x: r.box.x, y: r.box.y, w: r.box.w, h: r.box.h, centre: [Number(r.box.xc.toFixed(1)), Number(r.box.yc.toFixed(1))] },
      panoramaCentre: { measuredPx: [Number(r.centre.xc.toFixed(1)), Number(r.centre.yc.toFixed(1))], formulaPx: [Number(r.centre.formula.x.toFixed(1)), Number(r.centre.formula.y.toFixed(1))], offsetLDeg: Number(r.centre.offsetLDeg.toFixed(2)), offsetBDeg: Number(r.centre.offsetBDeg.toFixed(2)), offsetOnSkyDeg: Number(r.centre.onSkyDeg.toFixed(2)), peakExcess: r.centre.peakExcess, searchDeg: r.centre.searchDeg },
      backgroundSubtracted: r.background, planeSidePc: Number((o.cutDeg * deg * o.distanceKpc * 1000).toFixed(1)),
    });
    console.log(`${o.key}: centre measured ${r.centre.xc.toFixed(0)},${r.centre.yc.toFixed(0)} (formula ${r.centre.formula.x.toFixed(0)},${r.centre.formula.y.toFixed(0)}: ${r.centre.onSkyDeg.toFixed(2)}° off, peak +${r.centre.peakExcess}); box ${r.box.w}×${r.box.h} at ${r.box.x},${r.box.y}; background ${r.background.join('/')}; ${(r.bytes / 1024).toFixed(0)} kB`);
  }
  const manifest = {
    _description: 'The nearest galaxies from outside — GENERATED by tools/pipeline/build-local-galaxies.js --write (plan 51; plan 52 Part A). A STATIC manifest: the Large and Small Magellanic Clouds and Andromeda cut from the dome\'s own ESO panorama (Triangulum measured and left out: 3 of 255 above the sky, below the photograph\'s floor) (each box centred on the object\'s MEASURED place in the panorama, which sits up to ~3.5° from the ideal mapping — panoramaCentre; the stars removed by the dome\'s recipe, the sky background subtracted, a radial feather), each drawn by the scene as a flat plane in the Galaxy\'s parsec-unit scene at its CITED distance along its CITED Galactic direction, facing the Sun, of the side cutDeg × distance (so from the Sun it subtends its cutout), cross-faded with its copy on the dome by the dome\'s own fade, its `gain` applied as the Galaxy map comes in. An ILLUSTRATION: a photograph placed at a distance. The gate tools/verify/surface-tiers.js checks the files against `files` and the source\'s licence record.',
    generated_by: 'tools/pipeline/build-local-galaxies.js --write',
    body: 'galaxies',
    static: true,
    frame: {
      panorama: 'equirectangular, Galactic (IAU 1958, J2000), 6000 × 3000 (0.06°/px): longitude increasing to the LEFT, x = (½ − l/360°) · 6000 (authored as seen from inside), latitude up, y = (90° − b)/180° · 3000 — the convention measured on the objects; the panorama is a mosaic and away from the plane its objects sit 2–4° from this ideal mapping, not by one global shift (the bulge 0.7° in l, ω Cen +0.8°, the Clouds −2.5°, M31 −3.1°, with 1–3° in b), so each box is centred on the object\'s MEASURED centroid (panoramaCentre) while the plane is placed at the cited (l, b): the dome\'s copy hands over to the plane the recorded offset away',
      planes: 'each plane faces the Sun with Galactic north up and increasing longitude to the left; its side is cutDeg × distance; it sits under the Galaxy pivot and turns with the Sun\'s orbit as the dome does; its gain (a rendering choice) is applied as the Galaxy map comes in, 1 while the dome shows',
    },
    recipe: {
      tool: 'ImageMagick convert + this script',
      starRemoval: STAR_REMOVAL, marginPx: MARGIN_PX, size: [SIZE, SIZE],
      backgroundPercentile: BACKGROUND_PERCENTILE, feather: FEATHER,
      centring: { searchDegMin: SEARCH_DEG_MIN, offsetLimitDeg: OFFSET_LIMIT_DEG, peakExcessMin: PEAK_EXCESS_MIN, what: 'a search window about the formula\'s centre, star-removed and blurred by the object\'s centroidBlurPx, the light-weighted centroid of the pixels above half the peak\'s excess over the window\'s median; a refusal if the peak stands less than peakExcessMin above the median or the centre is more than offsetLimitDeg from the formula\'s' },
      what: 'the box cropped about the measured centre with a margin, the dome\'s star-removal recipe verbatim, the margin shaved, the box resampled to a square (removing the cos b stretch), a Gaussian blur of the object\'s blurSigmaPx, the per-channel median subtracted as the sky background, a radial feather in the alpha',
    },
    objects,
    sources: {
      eso0932a: {
        title: 'The Milky Way panorama (360-degree panoramic image of the whole celestial sphere)',
        credit: 'ESO/S. Brunier', page: SRC_PAGE, url: SRC_URL, sha256: SRC_SHA256, bytes: fs.statSync(SRC_FILE).size, width: SRC_W, height: SRC_H,
        licence: 'CC BY 4.0', licenceUrl: 'https://www.eso.org/public/copyright/',
        changes: 'three regions cut out, the stars removed, the sky background subtracted, a radial feather applied, resampled — derivatives, stated as CC BY 4.0 requires',
      },
    },
    files,
  };
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
  console.log(`wrote ${Object.keys(files).length} cutouts and ${rel(MANIFEST)}`);
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
