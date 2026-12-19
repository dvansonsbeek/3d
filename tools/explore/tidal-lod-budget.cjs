#!/usr/bin/env node
/**
 * Plan 69 piece F2 — the TIDAL half of the J2000 day-length budget against its literature, read at the source.
 * Print-only; frozen research one-off (holisticuniverse plan 69 §3 R-tide, written before this ran; §4 F; the owner's
 * "Yes, go — fetch Daher and build the F2 instrument", 2026-12-19).
 *
 * THE QUESTION. The model's budget carries the lunar tide at +2.12 ms/cy (the LLR recession through angular-momentum
 * conservation) and the solar tide at +0.43 (the cited dissipation-budget share of today's braking torque, 17 %), total
 * +2.55; the literature's tidal-friction trend is +2.40 ± 0.01 ms/cy (Kiani Shahvandi et al. 2024 after Williams & Boggs
 * 2016). Is that number lunar alone or lunar + solar, and which of the model's shares is off?
 *
 * THE SOURCES (data/.cache/sources/, gitignored, pinned by sha256 — a mismatch is refused):
 *   · Kiani Shahvandi, Adhikari, Dumberry, Mishra & Soja 2024, PNAS 121, e2406930121 (the owner's PDFs, article + SI).
 *     p. 1: "tidal friction by the moon has slowed down the Earth's rotation … presently its effect on LOD variations can be
 *     well approximated by a secular trend of +2.40± 0.01 ms/cy (18)" — ref. 18 Williams & Boggs 2016; "Estimates for the
 *     GIA-induced rate of LOD change … range from approximately −0.50 ms/cy (19) to −1.10 ms/cy (20)"; "The long-term LOD
 *     change over the past three millennia suggested by eclipse observations is +1.72± 0.03 ms/cy (5)"; "we can deduce the
 *     GIA contribution to be −0.70± 0.10 ms/cy"; the abstract's own GIA −0.80 ± 0.10. The word "solar" does not occur in
 *     the article or its SI (checked on the extracted text): the total is attributed to the Moon in words only.
 *   · Daher, Arbic, Williams, Ansong, Boggs, Müller, Schindelegger, Austermann, Cornuelle, Crawford, Green, Mitrovica &
 *     Skiba 2021, JGR Planets 126, e2021JE006875 (open; the full text as Europe PMC serves it, PMC9285098) — Table 6,
 *     "Present-Day Secular Rates of Change of Earth Rotation Rate ω_E … due to Tides on Earth", dω_E/dt in ″/century² per
 *     constituent (14 constituents), and Table 5's dissipation per constituent. THIS is the split's source: the purely
 *     solar constituents (S2, P1) are the solar floor; K1 and K2 are lunisolar ("the Cartesian factors of the solar and
 *     lunar components are added together", §5.1) — their solar part on the equilibrium partition r/(1 + r), r the
 *     solar/lunar tide-raising ratio (M_S/M_M)(a_M/a_S)³ read from the model's own home (√ of solar-tide-paleo's equal-lag
 *     ratio), is the ceiling. The torque a body exerts on a shared bulge is linear in that body's forcing, so the linear
 *     partition is the right one for the angular momentum taken from the spin.
 *
 * THE CONVERSION. ms/cy = −86 400 000 · (dω/dt) / ω with ω the model's sidereal rotation rate (″/cy) — every table number
 * is read from the saved full text, never typed. The model side is the chain's own decomposition at J2000
 * (tools/lib/deep-time.js dLodDtDecompositionAtAge) and the chain's share convention (deep-time-chain.js: the solar torque
 * is the lunar torque × share / (1 − share), the share being the SOLAR FRACTION OF THE TOTAL braking torque).
 *
 *   node tools/explore/tidal-lod-budget.cjs
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..', '..');
const { DEFAULT_CONSTANTS: K } = require('@essrt/physics');
const chain = require(path.join(ROOT, 'tools', 'lib', 'deep-time.js'));
const { SOLAR_TIDE_SHARES } = require(path.join(ROOT, 'tools', 'lib', 'solar-tide-paleo.js'));

const SOURCES = path.join(ROOT, 'data', '.cache', 'sources');
const PINNED = {
  'daher-2021-pmc9285098.xml': 'ea91912eed09e2843c548f69d6cbb80c741e33cee3cb06278cade58110fc46fd',
  'shahvandi-et-al-2024-the-increasingly-dominant-role-of-climate-change-on-length-of-day-variations.pdf': '1eb8a8136240fb3c192e0e9d6478aaba86901a80ffeb3dd876740cfc06efae2c',
  'pnas.2406930121.sapp.pdf': '10b230a7c9bcdae24934d3daf651e96231e619aa0100f959a9ef780b5db484a1',
};
// the PNAS statements, quoted above with their page; the PDFs are pinned, the numbers are their text's
const PNAS = { tidalTotal: [2.40, 0.01], giaBand: [-1.10, -0.50], giaOwn: [-0.80, 0.10], giaEclipse: [-0.70, 0.10], eclipseSecular: [1.72, 0.03] };
const SOLAR_ONLY = new Set(['S2', 'P1']);
const LUNISOLAR = new Set(['K1', 'K2']);

function pinned(name) {
  const p = path.join(SOURCES, name);
  if (!fs.existsSync(p)) { console.error(`REFUSED: ${p} is absent (the owner's source copy; see the header)`); process.exit(1); }
  const bytes = fs.readFileSync(p);
  const sha = crypto.createHash('sha256').update(bytes).digest('hex');
  if (sha !== PINNED[name]) { console.error(`REFUSED: ${name} sha256 ${sha.slice(0, 16)}… ≠ pinned ${PINNED[name].slice(0, 16)}…`); process.exit(1); }
  return bytes;
}
const strip = (/** @type {string} */ s) => s.replace(/<[^>]+>/g, '').replace(/&#x2212;|&minus;|−|‐/g, (m) => (m === '‐' ? '-' : '-')).replace(/\s+/g, ' ').trim();
const num = (/** @type {string} */ s) => Number(strip(s).replace(/\s/g, ''));

/** Table rows of a <table-wrap id=…> as arrays of cell texts. @param {string} xml @param {string} id */
function tableRows(xml, id) {
  const start = xml.indexOf(`<table-wrap id="${id}"`);
  if (start < 0) { console.error(`REFUSED: ${id} not in the saved full text`); process.exit(1); }
  const end = xml.indexOf('</table-wrap>', start);
  const block = xml.slice(start, end);
  const caption = strip((block.match(/<caption>([\s\S]*?)<\/caption>/) || ['', ''])[1]);
  const rows = [];
  for (const tr of block.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...tr[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => strip(c[1]));
    if (cells.length) rows.push(cells);
  }
  return { caption, rows };
}

// ── the sources ──
for (const name of Object.keys(PINNED)) pinned(name);
const xml = pinned('daher-2021-pmc9285098.xml').toString('utf8');
const t6 = tableRows(xml, 'jgre21740-tbl-0006'), t5 = tableRows(xml, 'jgre21740-tbl-0005');
console.log('Daher et al. 2021 (PMC9285098) Table 6:', t6.caption.slice(0, 140) + '…');
// the constituent rows: name | da/dt | de/dt | di/dt | dε/dt | dω/dt — the Earth-tide rows carry six cells
const rows6 = t6.rows.filter((r) => r.length === 6 && /^[A-Z]|^Ω|^L\+F/.test(r[0]) && Number.isFinite(num(r[5])));
const rows5 = t5.rows.filter((r) => r.length === 4 && Number.isFinite(num(r[3])));
const key = (/** @type {string} */ name) => name.replace(/\s+/g, ' ').replace(/^Ω \((K[12]) nodal\)$/, '$1 nodal').replace(/^L\+F \(([A-Z0-9]+) nodal\)$/, '$1 nodal');
const dOmega = Object.fromEntries(rows6.map((r) => [key(r[0]), num(r[5])]));    // ″/cy², negative = slowing
const daDt = Object.fromEntries(rows6.map((r) => [key(r[0]), num(r[1])]));      // mm/yr
const dissipationW = Object.fromEntries(rows5.map((r) => [key(r[0]), num(r[3])]));
if (rows6.length !== 14) { console.error(`REFUSED: expected 14 Earth-tide constituents in Table 6, parsed ${rows6.length}`); process.exit(1); }

// ── the conversion ──
const omegaArcsecPerCy = K.physicalConstants.gmstMeanSiderealRateDegPerDay * 3600 * 36525;   // the sidereal rate, ″/cy
const msPerCy = (/** @type {number} */ dOmegaArcsecPerCy2) => -86400e3 * dOmegaArcsecPerCy2 / omegaArcsecPerCy;
const r = Math.sqrt(SOLAR_TIDE_SHARES.equalLags);                                               // (M_S/M_M)(a_M/a_S)³
const kSolarFraction = r / (1 + r);

let total = 0, solarFloor = 0, lunisolar = 0, lunarPure = 0, sumDaDt = 0, dissTotal = 0, dissSolarFloor = 0, dissK = 0;
console.log(`\n${'constituent'.padEnd(12)} ${'dω/dt ″/cy²'.padStart(12)} ${'ms/cy'.padStart(8)} ${'da/dt mm/yr'.padStart(12)} ${'dissipation W'.padStart(14)}  class`);
for (const [name, dw] of Object.entries(dOmega)) {
  const cls = SOLAR_ONLY.has(name) ? 'solar' : LUNISOLAR.has(name) ? 'lunisolar' : 'lunar';
  total += dw; sumDaDt += daDt[name] || 0; dissTotal += dissipationW[name] || 0;
  if (cls === 'solar') { solarFloor += dw; dissSolarFloor += dissipationW[name] || 0; }
  else if (cls === 'lunisolar') { lunisolar += dw; dissK += dissipationW[name] || 0; }
  else lunarPure += dw;
  console.log(`${name.padEnd(12)} ${dw.toFixed(2).padStart(12)} ${msPerCy(dw).toFixed(3).padStart(8)} ${String(daDt[name] ?? '').padStart(12)} ${(dissipationW[name] ?? 0).toExponential(2).padStart(14)}  ${cls}`);
}
const solarCeil = solarFloor + kSolarFraction * lunisolar;
const lunarCeil = total - solarFloor, lunarFloor = total - solarCeil;
console.log(`\nω = ${omegaArcsecPerCy.toExponential(4)} ″/cy (the model's sidereal rate); r = (M_S/M_M)(a_M/a_S)³ = ${r.toFixed(4)} → the solar part of K1, K2 = r/(1+r) = ${kSolarFraction.toFixed(4)}`);
console.log(`Table 6 total      ${total.toFixed(1)} ″/cy² = ${msPerCy(total).toFixed(3)} ms/cy   (PNAS/W&B total ${PNAS.tidalTotal[0]} ± ${PNAS.tidalTotal[1]}: ${msPerCy(total) - PNAS.tidalTotal[0] >= -PNAS.tidalTotal[1] && msPerCy(total) - PNAS.tidalTotal[0] <= PNAS.tidalTotal[1] ? 'the same number — the 2.40 is lunar + solar' : 'differs by ' + (msPerCy(total) - PNAS.tidalTotal[0]).toFixed(3)})`);
console.log(`  solar  floor (S2 + P1)            ${msPerCy(solarFloor).toFixed(3)} ms/cy = ${(solarFloor / total * 100).toFixed(1)} % of the total`);
console.log(`  solar  ceiling (+ K1, K2 partition) ${msPerCy(solarCeil).toFixed(3)} ms/cy = ${(solarCeil / total * 100).toFixed(1)} %`);
console.log(`  lunar  ${msPerCy(lunarFloor).toFixed(3)} … ${msPerCy(lunarCeil).toFixed(3)} ms/cy;  Σ da/dt (Earth tides) ${sumDaDt.toFixed(2)} mm/yr;  dissipation ${(dissTotal / 1e12).toFixed(2)} TW, solar floor ${(dissSolarFloor / dissTotal * 100).toFixed(1)} %, with the K partition ${((dissSolarFloor + kSolarFraction * dissK) / dissTotal * 100).toFixed(1)} %`);

// ── the model ──
const d = chain.dLodDtDecompositionAtAge(-5e-7);
const share = K.giaLoadPhysics.solarTide.shareOfBrakingTorque;
const modelTotal = d.tidal + d.solar;
const h = 1e-3;   // Ma
const daDtModel = (chain.meanMoonDistanceCorrectedAtAge(-h) - chain.meanMoonDistanceCorrectedAtAge(h)) / (2 * h) * 1e3 / 1e6 * 1e3;   // age positive = past; km/Ma → mm/yr, forward time
console.log(`\nThe model at J2000 (the chain's decomposition): lunar ${d.tidal.toFixed(3)} + solar ${d.solar.toFixed(3)} = ${modelTotal.toFixed(3)} ms/cy; GIA ${d.gia.toFixed(3)}; net ${d.net_L2.toFixed(3)}`);
console.log(`  the solar input: share of the total braking torque ${share} (solar/lunar ${(share / (1 - share)).toFixed(3)}); the chain's da/dt ${daDtModel.toFixed(2)} mm/yr`);
console.log(`  the lunar share rescaled to Table 6's Σ da/dt: ${(d.tidal * sumDaDt / daDtModel).toFixed(3)} ms/cy`);

// ── R-tide ──
const dTot = modelTotal - PNAS.tidalTotal[0];
const r1 = Math.abs(dTot) <= PNAS.tidalTotal[1];
const r2 = d.tidal >= msPerCy(lunarFloor) - PNAS.tidalTotal[1] && d.tidal <= msPerCy(lunarCeil) + PNAS.tidalTotal[1];
console.log(`\nR-tide (plan 69 §3):`);
console.log(`  (i)  lunar + solar ${modelTotal.toFixed(3)} vs ${PNAS.tidalTotal[0]} ± ${PNAS.tidalTotal[1]}: ${r1 ? 'PASS' : `FAIL — ${dTot >= 0 ? '+' : ''}${dTot.toFixed(3)} ms/cy (${(dTot / PNAS.tidalTotal[0] * 100).toFixed(1)} %)`}`);
console.log(`  (ii) lunar ${d.tidal.toFixed(3)} vs the lunar constituents' ${msPerCy(lunarFloor).toFixed(3)} … ${msPerCy(lunarCeil).toFixed(3)}: ${r2 ? 'PASS' : 'FAIL — a finding on the chain'}`);
console.log(`  (iii) the solar input ${share} → the table's constituent share ${(solarFloor / total).toFixed(3)} … ${(solarCeil / total).toFixed(3)} of the total (solar ${msPerCy(solarFloor).toFixed(2)} … ${msPerCy(solarCeil).toFixed(2)} ms/cy against the model's ${d.solar.toFixed(2)})`);
const newSolarMid = (solarFloor + solarCeil) / 2 / total;
const solarAtMid = d.tidal * newSolarMid / (1 - newSolarMid);
console.log(`  the budget on the table's mid share ${newSolarMid.toFixed(3)}: lunar ${d.tidal.toFixed(2)} + solar ${solarAtMid.toFixed(2)} + GIA ${d.gia.toFixed(2)} = ${(d.tidal + solarAtMid + d.gia).toFixed(2)} ms/cy vs the eclipse secular ${PNAS.eclipseSecular[0]} ± ${PNAS.eclipseSecular[1]} (R-budget ±0.10); the GIA share against the PNAS band [${PNAS.giaBand[0]}, ${PNAS.giaBand[1]}]`);
