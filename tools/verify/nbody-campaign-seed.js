#!/usr/bin/env node
'use strict';
/**
 * The N-body campaign's SEED record — the values the 405-kyr campaign reads, in ONE stamped file.
 *
 *   node tools/verify/nbody-campaign-seed.js --write   (re)write data/nbody-campaign-seed.json (seconds)
 *   node tools/verify/nbody-campaign-seed.js           reproduction check: the values recomputed from their homes
 *                                                      must equal the record bit for bit (exit 1 on divergence)
 *
 * WHY THIS EXISTS (plan 62 item B). The campaign — w5-mass-exponents, w5-rebound-cross-check, w6-mass-order-scan
 * and its window 2, 12.2 h of the cascade's 18 — reads a dozen VALUES from tools/explore/j2000-state.mjs and
 * tools/lib/constants.js: GM☉, the planets' GM, the J2000 state vectors, the lunar quadrupole's factors, the Moon's
 * distance, the speed of light. Its records declared the two source files WHOLE (and public/input/astro-reference.json
 * behind them), so a rename anywhere in constants.js re-ran the campaign for identical physics — plan 53 measured
 * 3.7 h for one such rename. The campaign now declares THIS record: a rename or a comment upstream re-stales the
 * seed (seconds), the seed regenerates identical content, and the campaign is skipped at its turn; a value change
 * moves the seed's content and the campaign runs. The values are still READ from their homes at run time — this
 * file is the declaration, not a second home.
 *
 * The seed node declares its own homes: j2000-state.mjs, constants.js and astro-reference.json.
 */

const fs = require('fs');
const path = require('path');
const { ROOT, buildInputsBlock } = require('../lib/artifact-inputs');
const TL = require('../lib/constants');

const REL = 'data/nbody-campaign-seed.json';
const OUT = path.join(ROOT, REL);
const SELF = 'tools/verify/nbody-campaign-seed.js';
const SEED_HOME = 'tools/explore/j2000-state.mjs';
const INPUT_FILES = [SELF, SEED_HOME, 'tools/lib/constants.js', 'public/input/astro-reference.json',
  'packages/physics/src/earth/mass-chain.cjs', 'packages/physics/src/math/angles.cjs'];   // constants.js binds both directly (plan 74 C; §1.16)
const WRITE = process.argv.includes('--write');

/** Every value the campaign's three generators read from the seed module and the constants, at full precision. */
async function values() {
  const s = await import(path.join(ROOT, SEED_HOME));
  return {
    units: 'km, km/s, GM in km^3/s^2; heliocentric ecliptic J2000 (Horizons), the Earth–Moon barycentre as one body',
    au_km: s.AU_KM,
    gm_sun: s.GM_SUN,
    gm_earth_moon_system: s.GM_EM,
    gm_moon: s.GM_MOON,
    gm_earth_alone: s.GM_EARTH_ALONE,
    names: s.NAMES,
    gm: Object.fromEntries(s.NAMES.map((k) => [k, s.gmOf(k)])),
    hz: s.HZ,
    asteroids: s.ASTEROIDS,
    hz_earth399: s.HZ_EARTH399,
    hz_moon301: s.HZ_MOON301,
    lunar_quad_effective_factor: s.LUNAR_QUAD_EFFECTIVE_FACTOR,
    mass_ratio_earth_moon: TL.MASS_RATIO_EARTH_MOON,
    moon_distance_km: TL.moonDistance,
    speed_of_light_km_s: TL.speedOfLight,
  };
}

async function main() {
  const seed = await values();
  if (WRITE) {
    const record = {
      _description: 'The values the 405-kyr N-body campaign reads (w5-mass-exponents, w5-rebound-cross-check, w6-mass-order-scan), recorded from their homes by tools/verify/nbody-campaign-seed.js --write so the campaign\'s records declare the VALUES and not the source files whole (plan 62 B). Not a second home: the generators still read j2000-state.mjs and constants.js at run time.',
      seed,
      inputs: buildInputsBlock(`node ${SELF} --write`, INPUT_FILES),
    };
    fs.writeFileSync(OUT, JSON.stringify(record, null, 2) + '\n');
    console.log(`wrote ${REL} (${Object.keys(seed).length} fields)`);
    return;
  }
  if (!fs.existsSync(OUT)) { console.error(`${REL} is absent — run with --write`); process.exit(1); }
  const record = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const same = JSON.stringify(record.seed) === JSON.stringify(seed);
  if (!same) {
    const diff = Object.keys(seed).filter((k) => JSON.stringify(seed[k]) !== JSON.stringify(record.seed[k]));
    console.error(`FAIL — ${REL} diverges from its homes in: ${diff.join(', ')} — re-run with --write (the campaign's records then re-run on the new values)`);
    process.exit(1);
  }
  console.log(`PASS — ${REL} ≡ its homes (${Object.keys(seed).length} fields, bit for bit).`);
}

main().catch((e) => { console.error(e); process.exit(1); });
