#!/usr/bin/env node
/**
 * import-galactic-companions — the Galaxy's companions at their measured places (plan 52; hu
 * docs/plans/52 IP-the-galaxys-companions.md; doc 111 §1.62): every Milky Way dwarf galaxy and
 * globular cluster of the Local Volume Database, as ONE catalogue the scene draws from outside.
 *
 * WHY. The owner on plan 51's build: "I only see 2 clouds — why are there not more objects shown?"
 * A photograph taken from the Sun holds three galaxies besides our own, and plan 51 draws what the
 * photograph holds; but the halo IS populated — ~70 dwarf galaxies within ~300 kpc and ~160 globular
 * clusters within ~120 kpc, invisible to the eye (their surface brightness is thousands of times too
 * low) and measured all the same. From outside the Galaxy they are where a map should put them.
 *
 * SOURCE (cited, licensed, PINNED): the Local Volume Database — Pace, A. B. 2025, OJAp 8, 142
 * (https://doi.org/10.33232/001c.144146; https://github.com/apace7/local_volume_database), release
 * v1.1.3 (2026-12-02), CC0 1.0: data/dwarf_mw.csv (the Milky Way's satellites and the LMC's),
 * data/gc_harris.csv (the Harris 2010 clusters with the database's current distances and
 * references), data/gc_mw_new.csv (the clusters found since). Each row carries RA/Dec (J2000), the
 * half-light radius (arcmin), the distance modulus with its reference, the apparent V magnitude.
 * The files are fetched to the gitignored data/.cache/galaxies/ and checked against the sha256
 * recorded below — a changed file REFUSES (re-pin deliberately with the new tag).
 *
 * WHAT IS DERIVED here (and nothing else): (l, b) from RA/Dec through the frame's own triad (ONE
 * home @essrt/physics sky/galactic-frame — every Galactic direction in the scene goes through it);
 * d = 10^(μ/5 + 1) pc from the distance modulus; r_h = d · tan(r_h′) in pc; M_V = m_V − μ. Rows
 * without a distance modulus or not confirmed real are skipped and counted in _meta.
 *
 * OUTPUT: public/input/galactic-companions.json — _meta (the source, the tag, each file's url, sha256
 * and bytes, the licence, the citation, the counts, the skipped rows) and objects[] sorted by key:
 * { key, name, kind: 'dwarf' | 'globular', host, lDeg, bDeg, distanceKpc, rhalfPc, mV, MV,
 *   refDistance, refStructure }. The constants generator reads explicit files, so this input enters
 * no hash and no cascade (the bright-star catalogue is the precedent). Gate: tools/verify/
 * galactic-companions.js (the hashes, the ranges, three hand-converted directions).
 *
 * Usage: node tools/pipeline/import-galactic-companions.js --write [--fetch]
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { galacticTriadEquatorialJ2000 } = require('@essrt/physics');

const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2);
if (!argv.includes('--write')) {
  console.error('Usage: node tools/pipeline/import-galactic-companions.js --write [--fetch]');
  process.exit(1);
}

const SOURCE = {
  name: 'Local Volume Database',
  citation: 'Pace, A. B. 2025, The Open Journal of Astrophysics 8, 142 — "The Local Volume Database: a library of the observed properties of nearby dwarf galaxies and star clusters"',
  doi: 'https://doi.org/10.33232/001c.144146',
  repository: 'https://github.com/apace7/local_volume_database',
  tag: 'v1.1.3',
  licence: 'CC0 1.0',
  licenceUrl: 'https://github.com/apace7/local_volume_database/blob/main/LICENSE',
};
const RAW = `https://raw.githubusercontent.com/apace7/local_volume_database/${SOURCE.tag}/data/`;
/** The pinned files: name → { kind, sha256 } (the hashes of the v1.1.3 files, recorded 2026-12-02). */
const FILES = {
  'dwarf_mw.csv': { kind: 'dwarf', sha256: 'e1869e62549bd52d2cb19972c1102d046f6655f1b6a838aa6005ecc9d157a2e0' },
  'gc_harris.csv': { kind: 'globular', sha256: '93388bcbf3ad87b36a5fa2d07d0294eed0916b83a0ed15e2414569be790d4ab3' },
  'gc_mw_new.csv': { kind: 'globular', sha256: '28a2ef0f1e3277a6851206617d387dbca759b6b9179d3110e47fd8a5b476cc2f' },
};
const CACHE_DIR = path.join(ROOT, 'data', '.cache', 'galaxies');
const OUT = path.join(ROOT, 'public', 'input', 'galactic-companions.json');

const deg = Math.PI / 180;
const sha256 = (/** @type {Buffer} */ b) => crypto.createHash('sha256').update(b).digest('hex');
const rel = (/** @type {string} */ p) => path.relative(ROOT, p).split(path.sep).join('/');

async function fetchFile(name) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `lvdb-${SOURCE.tag}-${name}`);
  if (argv.includes('--fetch') || !fs.existsSync(file)) {
    const url = RAW + name;
    console.log(`fetching ${url} …`);
    const res = await fetch(url, { headers: { 'User-Agent': 'essrt-import/1.0' } });
    if (!res.ok) throw new Error(`fetch ${url}: HTTP ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const buf = fs.readFileSync(file);
  const h = sha256(buf);
  if (h !== FILES[name].sha256) throw new Error(`${rel(file)}: sha256 ${h} ≠ the recorded ${FILES[name].sha256} — the source changed; re-pin deliberately`);
  return { file, buf, bytes: buf.length, sha256: h };
}

/** A small CSV reader (RFC 4180 quotes; the pinned files carry none, checked at the pin). */
function parseCsv(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = []; let cur = '', q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { cells.push(cur); cur = ''; }
      else cur += c;
    }
    cells.push(cur);
    rows.push(cells);
  }
  const header = rows.shift();
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

/** RA/Dec (deg, J2000) → Galactic (l, b) in degrees through the frame's own triad. */
const G = galacticTriadEquatorialJ2000();
function galactic(raDeg, decDeg) {
  const ca = Math.cos(raDeg * deg), sa = Math.sin(raDeg * deg), cd = Math.cos(decDeg * deg), sd = Math.sin(decDeg * deg);
  const v = [cd * ca, cd * sa, sd];
  const dot = (/** @type {number[]} */ a) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2];
  const x = dot(G.x), y = dot(G.y), z = dot(G.z);
  let l = Math.atan2(y, x) / deg; if (l < 0) l += 360;
  return { lDeg: l, bDeg: Math.asin(Math.max(-1, Math.min(1, z))) / deg };
}

async function main() {
  const objects = [], skipped = [], files = {};
  for (const [name, spec] of Object.entries(FILES)) {
    const f = await fetchFile(name);
    files[name] = { url: RAW + name, sha256: f.sha256, bytes: f.bytes, kind: spec.kind };
    for (const r of parseCsv(f.buf.toString('utf8'))) {
      const mu = Number(r.distance_modulus);
      if (r.confirmed_real !== '1') { skipped.push({ key: r.key, file: name, why: 'not confirmed real' }); continue; }
      if (!Number.isFinite(mu) || r.distance_modulus === '') { skipped.push({ key: r.key, file: name, why: 'no distance modulus' }); continue; }
      const ra = Number(r.ra), dec = Number(r.dec);
      if (!Number.isFinite(ra) || !Number.isFinite(dec)) { skipped.push({ key: r.key, file: name, why: 'no position' }); continue; }
      const { lDeg, bDeg } = galactic(ra, dec);
      const dPc = Math.pow(10, mu / 5 + 1);
      const rh = Number(r.rhalf), mV = Number(r.apparent_magnitude_v);
      objects.push({
        key: r.key, name: r.name, kind: spec.kind, host: r.host || 'mw',
        raDeg: ra, decDeg: dec,
        lDeg: Number(lDeg.toFixed(5)), bDeg: Number(bDeg.toFixed(5)),
        distanceModulus: mu, distanceKpc: Number((dPc / 1000).toFixed(4)),
        rhalfArcmin: Number.isFinite(rh) && r.rhalf !== '' ? rh : null,
        rhalfPc: Number.isFinite(rh) && r.rhalf !== '' ? Number((dPc * Math.tan(rh / 60 * deg)).toFixed(2)) : null,
        mV: Number.isFinite(mV) && r.apparent_magnitude_v !== '' ? mV : null,
        MV: Number.isFinite(mV) && r.apparent_magnitude_v !== '' ? Number((mV - mu).toFixed(2)) : null,
        refDistance: r.ref_distance || null, refStructure: r.ref_structure || null, refMV: r.ref_m_v || null,
      });
    }
  }
  objects.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const counts = { dwarf: objects.filter((o) => o.kind === 'dwarf').length, globular: objects.filter((o) => o.kind === 'globular').length, total: objects.length, skipped: skipped.length };
  const out = {
    _meta: {
      description: 'The Galaxy\'s companions — every Milky Way dwarf galaxy and globular cluster of the Local Volume Database at its measured position and distance, as ONE catalogue the simulator draws from outside the Galaxy (plan 52): soft markers sized by the half-light radius, from the Galaxy map\'s fade-in on, said to be invisible to the eye. Derived here: (l, b) from RA/Dec through @essrt/physics sky/galactic-frame, d = 10^(μ/5 + 1) pc, r_h = d·tan(r_h′), M_V = m_V − μ; nothing else.',
      generated_by: 'tools/pipeline/import-galactic-companions.js --write',
      source: { ...SOURCE, files },
      units: { lDeg: 'Galactic longitude, degrees (IAU 1958 frame through the J2000 triad)', bDeg: 'Galactic latitude, degrees', distanceKpc: 'kpc from the Sun', rhalfPc: 'the projected half-light radius, pc', mV: 'apparent V magnitude', MV: 'absolute V magnitude' },
      counts, skipped,
    },
    objects,
  };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`wrote ${rel(OUT)}: ${counts.dwarf} dwarf galaxies + ${counts.globular} globular clusters (${counts.skipped} skipped)`);
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
