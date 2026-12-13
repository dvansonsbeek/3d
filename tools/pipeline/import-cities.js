#!/usr/bin/env node
/**
 * import-cities — the gazetteer behind "Rise & set at a place" (plan 66 C, the owner's second look):
 * every populated place of 15,000 people or more in GeoNames' `cities15000` dump, as ONE compact
 * catalogue the panel searches by name, names the nearest city of a map click with, and reads the
 * IANA time zone from (the browser's own zone database then gives the civil clock of date,
 * daylight saving included).
 *
 * WHY. The owner on the first build: a place picked on the map gives the user no feedback on WHERE
 * it is — "Amsterdam, NL" is wanted, not "52.3740°N, 4.8897°E" — and the civil column needs a
 * clock that is right for the place, not a typed guess. The simulator loads nothing from outside
 * at run time (the self-contained simulator), so the gazetteer ships with it.
 *
 * SOURCE. GeoNames (https://www.geonames.org), the `cities15000.zip` dump — CC BY 4.0
 * (https://creativecommons.org/licenses/by/4.0/; attribution "GeoNames" on the panel and in
 * data/PROVENANCE.md). The dump is refreshed daily at the source; this importer PINS the sha256
 * of the fetched file, so a plain run reproduces the catalogue from the cache and a changed
 * source fails naming the pin — re-pin deliberately (`--fetch`, then the new hash here).
 *
 * WHAT IS TAKEN. name (UTF-8), country code, latitude and longitude to 1e-3° (110 m — the map's
 * pixel is 50 km), population, and the IANA zone as an index into the zone list; the rows sorted
 * by population, descending, so a name search's first hit is the largest place of that name.
 * Everything else in the dump (alternate names, admin codes, elevation) is left out.
 *
 * Usage: node tools/pipeline/import-cities.js --write [--fetch]
 *   writes public/input/cities.json; the zip is cached in the gitignored data/.cache/cities/
 *   (fetched when absent or on --fetch); `unzip` reads it (the dump is zip-only at the source).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const argv = process.argv.slice(2);
if (!argv.includes('--write')) {
  console.error('Usage: node tools/pipeline/import-cities.js --write [--fetch]');
  process.exit(1);
}

const SOURCE = {
  name: 'GeoNames',
  url: 'https://download.geonames.org/export/dump/cities15000.zip',
  file: 'cities15000.zip',
  member: 'cities15000.txt',
  licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  attribution: 'GeoNames (https://www.geonames.org), cities15000 dump, CC BY 4.0',
  /** the pin: the sha256 of the dump as fetched 2026-12-13 — a changed source fails here; re-pin deliberately */
  sha256: 'de2aeaeac5524509a16f7027684829a6e9dae9bc04087703a1bd33f29571e99d',
  fetched: '2026-12-13',
};
const MIN_POPULATION = 15000;   // the dump's own cut
const CACHE_DIR = path.join(ROOT, 'data', '.cache', 'cities');
const OUT = path.join(ROOT, 'public', 'input', 'cities.json');

const sha256 = (/** @type {Buffer} */ b) => crypto.createHash('sha256').update(b).digest('hex');
const rel = (/** @type {string} */ p) => path.relative(ROOT, p).split(path.sep).join('/');

async function fetchZip() {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, SOURCE.file);
  if (argv.includes('--fetch') || !fs.existsSync(file)) {
    console.log(`fetching ${SOURCE.url} …`);
    const res = await fetch(SOURCE.url, { headers: { 'User-Agent': 'essrt-import/1.0' } });
    if (!res.ok) throw new Error(`fetch ${SOURCE.url}: HTTP ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const buf = fs.readFileSync(file);
  const h = sha256(buf);
  if (h !== SOURCE.sha256) throw new Error(`${rel(file)}: sha256 ${h} ≠ the recorded ${SOURCE.sha256} — the source changed; re-pin deliberately`);
  return { file, bytes: buf.length, sha256: h };
}

async function main() {
  const zip = await fetchZip();
  const text = execFileSync('unzip', ['-p', zip.file, SOURCE.member], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  // the dump's columns (readme.txt): geonameid, name, asciiname, alternatenames, latitude, longitude,
  // feature class, feature code, country code, cc2, admin1, admin2, admin3, admin4, population,
  // elevation, dem, timezone, modification date
  /** @type {string[]} */ const zones = [];
  /** @type {Map<string, number>} */ const zoneIndex = new Map();
  /** @type {Array<[string, string, number, number, number, number]>} */ const cities = [];
  let skipped = 0, lines = 0;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    lines++;
    const c = line.split('\t');
    const name = c[1], cc = c[8], lat = Number(c[4]), lon = Number(c[5]), pop = Number(c[14]), tz = c[17];
    if (!name || !cc || !Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(pop) || !tz) { skipped++; continue; }
    if (pop < MIN_POPULATION) { skipped++; continue; }
    let zi = zoneIndex.get(tz);
    if (zi === undefined) { zi = zones.length; zones.push(tz); zoneIndex.set(tz, zi); }
    cities.push([name, cc, Math.round(lat * 1e3) / 1e3, Math.round(lon * 1e3) / 1e3, pop, zi]);
  }
  cities.sort((a, b) => b[4] - a[4] || a[0].localeCompare(b[0]));
  const out = {
    _meta: {
      _description: 'The gazetteer of "Rise & set at a place" (plan 66 C) — GENERATED by tools/pipeline/import-cities.js --write from GeoNames\' cities15000 dump (CC BY 4.0): every populated place of 15,000 people or more — name, country code, latitude and longitude to 1e-3°, population, IANA time zone (an index into `zones`) — sorted by population, descending. The panel searches it by name, names the nearest city of a map click with it, and takes the zone for the civil clock of date.',
      generated_by: 'node tools/pipeline/import-cities.js --write',
      source: { ...SOURCE, bytes: zip.bytes, cache: rel(zip.file) },
      minPopulation: MIN_POPULATION,
      counts: { cities: cities.length, zones: zones.length, linesRead: lines, skipped },
    },
    columns: ['name', 'cc', 'latDeg', 'lonDeg', 'population', 'zone'],
    zones,
    cities,
  };
  const json = JSON.stringify(out);
  fs.writeFileSync(OUT, json + '\n');
  console.log(`wrote ${rel(OUT)}: ${cities.length} cities, ${zones.length} zones, ${(json.length / 1e6).toFixed(2)} MB (${skipped} rows skipped of ${lines})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
