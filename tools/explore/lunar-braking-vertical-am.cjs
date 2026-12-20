#!/usr/bin/env node
/**
 * Plan 71 piece A — the lunar braking's LAW, measured on the tide models' own per-constituent computation.
 * Print-only; frozen research one-off (holisticuniverse plan 71 §3's rules R71-1 … R71-5, written before this ran;
 * the owner's "Agreed, write plan 71 and build piece A now", 2026-12-20).
 *
 * THE QUESTION. The chain brakes the Earth's spin by SCALAR angular-momentum conservation, C dω/dt = −d|L_orb|/dt on
 * the LLR recession (+2.123 ms/cy at J2000). Daher et al. 2021's Table 6 — the present secular rates per tidal
 * constituent: da/dt, de/dt, di/dt, dε/dt and dω_E/dt — sums its lunar constituents to +2.055. Is the 3 % a missing
 * term, or the wrong law? The candidate law is VERTICAL angular-momentum conservation (Daher eq. 55):
 *     L_z = C ω cos ε + M_M a² n √(1−e²) cos i  (the ecliptic-pole component; the precession torques leave it alone,
 *     the Earth–Moon tides conserve it, the Sun's tide carries it out of the system)
 * whose time derivative gives each constituent's dω/dt from the same constituent's da/dt, de/dt, di/dt, dε/dt:
 *     C ω̇ cos ε = C ω sin ε ε̇ − L̇_orb cos i + L_orb sin i (di/dt),   L̇_orb = L_orb [ȧ/(2a) − e ė/(1−e²)].
 *
 * THE SOURCE (data/.cache/sources/, gitignored, pinned by sha256 — a mismatch is refused): Daher, Arbic, Williams,
 * Ansong, Boggs, Müller, Schindelegger, Austermann, Cornuelle, Crawford, Green, Mitrovica & Skiba 2021, JGR Planets
 * 126, e2021JE006875 (open; the full text as Europe PMC serves it, PMC9285098), Table 6. EVERY table number is read
 * from the saved text, never typed; every model number is the chain's own (tools/lib/deep-time.js).
 *
 * THE RULES (plan 71 §3): R71-1 the L_z law reproduces each lunar/lunisolar row (5 % for |dω/dt| ≥ 10 ″/cy², 0.5 ″/cy²
 * absolute below); R71-2 the solar rows S2, P1 do NOT close under it; R71-3 the scalar law reproduces M2, N2 within
 * 5 % and misses O1 by > 40 % and K1 entirely; R71-4 the L_z law's deep day is inside the smallest paleo band (0.2 h)
 * of the chain's at every day-length anchor age; R71-5 the three J2000 numbers and the posterior's predicted move,
 * recorded. A rule outside its bound is a FINDING, printed as such — never a widened tolerance.
 *
 *   node tools/explore/lunar-braking-vertical-am.cjs
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..', '..');
const chain = require(path.join(ROOT, 'tools', 'lib', 'deep-time.js'));

const SOURCE = path.join(ROOT, 'data', '.cache', 'sources', 'daher-2021-pmc9285098.xml');
const PINNED_SHA256 = 'ea91912eed09e2843c548f69d6cbb80c741e33cee3cb06278cade58110fc46fd';
const TABLE_ID = 'jgre21740-tbl-0006';
const SOLAR = new Set(['S2', 'P1']), LUNISOLAR = new Set(['K1', 'K2']);
const SEC_PER_YR = 365.25 * 86400, SEC_PER_CY = 100 * SEC_PER_YR;
const ARCSEC = Math.PI / 648000, MUAS = ARCSEC / 1e6, DEG = Math.PI / 180;

// ── the source, pinned ──────────────────────────────────────────────────────────────────────────────────────────
if (!fs.existsSync(SOURCE)) { console.error(`REFUSED: ${SOURCE} is absent (the saved full text; see the header)`); process.exit(1); }
const xml = fs.readFileSync(SOURCE, 'utf8');
const sha = crypto.createHash('sha256').update(xml).digest('hex');
if (sha !== PINNED_SHA256) { console.error(`REFUSED: source sha256 ${sha.slice(0, 16)}… ≠ pinned ${PINNED_SHA256.slice(0, 16)}…`); process.exit(1); }
const strip = (/** @type {string} */ s) => s.replace(/<[^>]+>/g, '').replace(/&#x2212;|&minus;|−|‐/g, '-').replace(/\s+/g, ' ').trim();
const start = xml.indexOf(`<table-wrap id="${TABLE_ID}"`);
if (start < 0) { console.error(`REFUSED: ${TABLE_ID} not in the saved full text`); process.exit(1); }
const block = xml.slice(start, xml.indexOf('</table-wrap>', start));
const caption = strip((block.match(/<caption>([\s\S]*?)<\/caption>/) || ['', ''])[1]);
/** @type {{name:string, cls:string, da:number, de:number, di:number, deps:number, dw:number}[]} */
const rows = [];
for (const tr of block.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
  const cells = [...tr[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => strip(c[1]));
  if (cells.length !== 6 || !/^-?[\d.]+$/.test(cells[5])) continue;              // the 14 Earth-tide rows carry six numeric cells
  const short = (cells[0].match(/\(([A-Z]\d) nodal\)/) || [null, cells[0]])[1];   // 'Ω (K1 nodal)' → K1 nodal row
  const nodal = /nodal/.test(cells[0]);
  const name = nodal ? `${short} nodal` : cells[0];
  const cls = nodal ? 'lunar' : SOLAR.has(short) ? 'solar' : LUNISOLAR.has(short) ? 'lunisolar' : 'lunar';
  const n = (/** @type {string} */ s) => Number(s.replace(/\s/g, ''));
  rows.push({ name, cls, da: n(cells[1]), de: n(cells[2]), di: n(cells[3]), deps: n(cells[4]), dw: n(cells[5]) });
}
if (rows.length !== 14) { console.error(`REFUSED: expected 14 Earth-tide rows, parsed ${rows.length}`); process.exit(1); }
console.log(`Daher et al. 2021 (PMC9285098) ${TABLE_ID}: ${caption.slice(0, 150)}…\n  ${rows.length} Earth-tide rows parsed; columns da/dt mm/yr · de/dt 10⁻¹²/yr · di/dt μas/yr · dε/dt μas/yr · dω_E/dt ″/cy²`);

// ── the model's own J2000 state (the chain) ────────────────────────────────────────────────────────────────────
const P = chain.EPOCH_PARAMS;
const C0 = chain.iEarthAtAge(0);                                   // α₀ M_E R_E², kg m²
const lod0 = chain.meanLodSecondsAtAge(0), w0 = 2 * Math.PI / lod0;
const a0 = chain.meanMoonDistanceMetresAtAge(0);
const eF = P.moonEccentricityFactor, e0 = Math.sqrt(1 - eF * eF);  // the chain's √(1−e²) and the e it carries
const Lorb = (/** @type {number} */ a) => P.moonMassKg * Math.sqrt(P.gmEarthMoonM3S2 * a) * eF;
const eps = (/** @type {number} */ tMa) => chain.meanObliquityCitedDegAtAge(tMa) * DEG;
const inc = (/** @type {number} */ tMa) => chain.meanLunarFreeInclinationDegAtAge(tMa) * DEG;
const L0 = Lorb(a0), eps0 = eps(0), inc0 = inc(0);
console.log(`\nThe chain at J2000: C ${C0.toExponential(4)} kg m², ω ${w0.toExponential(6)} rad/s (LOD ${lod0.toFixed(4)} s), a ${(a0 / 1e3).toFixed(1)} km, e ${e0.toFixed(4)}, L_orb ${L0.toExponential(4)}, ε̄ ${(eps0 / DEG).toFixed(3)}°, i ${(inc0 / DEG).toFixed(3)}°`);
console.log(`  L_EM (scalar) ${(C0 * w0 + L0).toExponential(5)}   L_z (vertical) ${(C0 * w0 * Math.cos(eps0) + L0 * Math.cos(inc0)).toExponential(5)}`);

const toArcsecCy2 = (/** @type {number} */ radPerS2) => radPerS2 * SEC_PER_CY * SEC_PER_CY / ARCSEC;
const msPerCy = (/** @type {number} */ arcsecCy2) => -86400e3 * ((arcsecCy2 * ARCSEC / (SEC_PER_CY * SEC_PER_CY)) / w0) * SEC_PER_CY;
/** the two laws on one row's orbital and tilt rates; ″/cy² */
function lawsOnRow(r) {
  const daS = r.da * 1e-3 / SEC_PER_YR, deS = r.de * 1e-12 / SEC_PER_YR, diS = r.di * MUAS / SEC_PER_YR, depsS = r.deps * MUAS / SEC_PER_YR;
  const dLorb = L0 * (daS / (2 * a0) - e0 * deS / (1 - e0 * e0));
  const vertical = (C0 * w0 * Math.sin(eps0) * depsS - dLorb * Math.cos(inc0) + L0 * Math.sin(inc0) * diS) / (C0 * Math.cos(eps0));
  const scalar = -dLorb / C0;
  return { vertical: toArcsecCy2(vertical), scalar: toArcsecCy2(scalar) };
}

// ── R71-1, R71-2, R71-3 ────────────────────────────────────────────────────────────────────────────────────────
let fail = 0;
const verdict = (ok, label, detail) => { if (!ok) fail++; console.log(`  ${ok ? 'PASS   ' : 'FINDING'} ${label}  ${detail}`); };
console.log('\nconstituent      class      Daher dω/dt   L_z law   (Δ%)      scalar law   (Δ%)');
const sums = { lunar: [0, 0, 0], lunisolar: [0, 0, 0], solar: [0, 0, 0] };
const byName = {};
for (const r of rows) {
  const { vertical, scalar } = lawsOnRow(r);
  byName[r.name] = { ...r, vertical, scalar };
  const pct = (x) => (r.dw === 0 ? '   —  ' : ((x / r.dw - 1) * 100).toFixed(1).padStart(6) + '%');
  console.log(`${r.name.padEnd(16)} ${r.cls.padEnd(10)} ${r.dw.toFixed(2).padStart(10)} ${vertical.toFixed(2).padStart(10)} ${pct(vertical)} ${scalar.toFixed(2).padStart(13)} ${pct(scalar)}`);
  sums[r.cls][0] += r.dw; sums[r.cls][1] += vertical; sums[r.cls][2] += scalar;
}
console.log('\nR71-1 — the L_z law reproduces each lunar and lunisolar row (5 % at |dω/dt| ≥ 10 ″/cy², 0.5 ″/cy² absolute below):');
for (const r of rows.filter((x) => x.cls !== 'solar')) {
  const v = byName[r.name].vertical;
  const ok = Math.abs(r.dw) >= 10 ? Math.abs(v / r.dw - 1) <= 0.05 : Math.abs(v - r.dw) <= 0.5;
  verdict(ok, r.name.padEnd(10), Math.abs(r.dw) >= 10 ? `${((v / r.dw - 1) * 100).toFixed(2)} %` : `${(v - r.dw).toFixed(3)} ″/cy² absolute`);
}
console.log('\nR71-2 — the solar rows do NOT close under L_z (the Sun\'s tide carries momentum out of the Earth–Moon system):');
for (const n of ['S2', 'P1']) {
  const r = byName[n];
  const closes = Math.sign(r.vertical) === Math.sign(r.dw) && Math.abs(r.vertical / r.dw - 1) <= 0.5;
  verdict(!closes, n.padEnd(10), `L_z ${r.vertical.toFixed(2)} vs the table's ${r.dw.toFixed(2)} ″/cy² — ${closes ? 'closes (wrong)' : 'does not close, as it must not'}`);
}
console.log('\nR71-3 — the scalar law is the M2-only approximation (M2, N2 within 5 %; O1 > 40 % off; K1 predicted zero):');
for (const n of ['M2', 'N2']) verdict(Math.abs(byName[n].scalar / byName[n].dw - 1) <= 0.05, n.padEnd(10), `${((byName[n].scalar / byName[n].dw - 1) * 100).toFixed(2)} %`);
verdict(Math.abs(byName.O1.scalar / byName.O1.dw - 1) > 0.4, 'O1'.padEnd(10), `${((byName.O1.scalar / byName.O1.dw - 1) * 100).toFixed(1)} % (the scalar law puts the tilt channel into the spin)`);
verdict(byName.K1.scalar === 0 && byName.K1.dw !== 0, 'K1'.padEnd(10), `scalar ${byName.K1.scalar.toFixed(2)} vs the table's ${byName.K1.dw.toFixed(2)} ″/cy² (no recession: the braking is the obliquity change's counterpart)`);

// ── the sums and the K partition (the chain's, derived) ───────────────────────────────────────────────────────
const kSolar = chain.solarTorque?.kSolarFraction ?? chain.solarTideKSolarFraction ?? null;   // the chain's derived r/(1 + r)
const kLunar = kSolar === null ? null : 1 - kSolar;
console.log('\nΣ by class (″/cy² → ms/cy):');
for (const cls of ['lunar', 'lunisolar', 'solar']) {
  const [d, v, s] = sums[cls];
  console.log(`  ${cls.padEnd(10)} Daher ${d.toFixed(1).padStart(8)} = ${msPerCy(d).toFixed(3)} | L_z ${v.toFixed(1).padStart(8)} = ${msPerCy(v).toFixed(3)} | scalar ${s.toFixed(1).padStart(8)} = ${msPerCy(s).toFixed(3)}`);
}

// ── R71-4 — the deep day under both laws on the chain's cited histories ───────────────────────────────────────
const anchors = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'paleo-validation-anchors.json'), 'utf8'));
const list = Array.isArray(anchors) ? anchors : (anchors.anchors || Object.values(anchors).find(Array.isArray));
const ages = [...new Set(list.filter((x) => x.quantity === 'lodHr' || x.quantity === 'daysPerYear').map((x) => x.ageMa))].filter((t) => t > 0).sort((x, y) => x - y);
const smallestBandH = 0.2;                                                     // Lantink 2022's Joffre ±0.2 h, the tightest day-length anchor
const Lem0 = C0 * w0 + L0, Lz0 = C0 * w0 * Math.cos(eps0) + L0 * Math.cos(inc0);
console.log(`\nR71-4 — the L_z law's deep day against the chain's at the ${ages.length} day-length anchor ages (bound ${smallestBandH} h, the smallest band):`);
console.log('   age Ma   chain h    L_z law h     Δ h      a/R_E   ε̄°     i°');
let worst = 0;
for (const t of ages) {
  const chainLod = chain.meanLodSecondsAtAge(t);
  if (chainLod === null) continue;
  const Ct = chain.iEarthAtAge(t), at = chain.meanMoonDistanceMetresAtAge(t);
  const lz = 2 * Math.PI * Ct * Math.cos(eps(t)) / (Lz0 - Lorb(at) * Math.cos(inc(t)));
  const dH = (lz - chainLod) / 3600;
  worst = Math.max(worst, Math.abs(dH));
  console.log(`${t.toString().padStart(8)}  ${(chainLod / 3600).toFixed(3).padStart(8)}  ${(lz / 3600).toFixed(3).padStart(10)}  ${dH.toFixed(3).padStart(8)}   ${(at / P.earthRadiusM).toFixed(2).padStart(6)}  ${(eps(t) / DEG).toFixed(2)}  ${(inc(t) / DEG).toFixed(2)}`);
}
verdict(worst < smallestBandH, 'deep day', `worst |Δ| ${worst.toFixed(3)} h over the anchor ages (bound ${smallestBandH} h; the scalar law's L_EM and the L_z law's L_z both anchored on the chain's J2000)`);

// ── R71-5 — the three J2000 numbers and the posterior's predicted move ─────────────────────────────────────────
const h = 1e-3;                                                               // Myr, the cited histories' J2000 slopes
const slope = (f) => (f(0) - f(h)) / (h * 1e6 * SEC_PER_YR);                  // forward time, per second
const dLorbChain = slope((t) => Lorb(chain.meanMoonDistanceMetresAtAge(t)));
const depsChain = slope(eps), dincChain = slope(inc);
const scalarChain = toArcsecCy2(-dLorbChain / C0);
const lzChain = toArcsecCy2((C0 * w0 * Math.sin(eps0) * depsChain - dLorbChain * Math.cos(inc0) + L0 * Math.sin(inc0) * dincChain) / (C0 * Math.cos(eps0)));
const daherLunar = sums.lunar[0] + (kLunar ?? NaN) * sums.lunisolar[0];
const decomp = chain.dLodDtDecompositionAtAge(0);
console.log('\nR71-5 — the J2000 lunar braking, three numbers, each named:');
console.log(`  the chain's scalar law on the LLR recession (${(-(chain.meanMoonDistanceMetresAtAge(h) - chain.meanMoonDistanceMetresAtAge(0)) / (h * 1e6) * 1e3).toFixed(2)} mm/yr):  ${msPerCy(scalarChain).toFixed(3)} ms/cy  (the decomposition's tidal ${decomp.tidal.toFixed(3)})`);
console.log(`  the L_z law on the cited histories (dε̄/dt ${(depsChain * SEC_PER_YR / MUAS).toFixed(2)} μas/yr — a MODEL rate, Farhat's; di/dt ${(dincChain * SEC_PER_YR / MUAS).toFixed(3)} μas/yr):  ${msPerCy(lzChain).toFixed(3)} ms/cy`);
console.log(`  Daher's lunar rows + the lunar part of K1/K2 (1 − ${kSolar === null ? 'n/a' : kSolar.toFixed(4)}, the chain's partition):  ${kLunar === null ? 'n/a' : msPerCy(daherLunar).toFixed(3)} ms/cy  (a tide model's computation per constituent — the observable the solar term cites)`);
const post = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'gia-rate-posterior.json'), 'utf8'));
if (kLunar !== null && decomp.gia !== null) {
  const shiftMsPerCy = decomp.tidal - msPerCy(daherLunar);                    // the budget lowered by this much
  const giaPerRate = decomp.gia / post.shipped.giaOnlyJ2RateJ2000PerYr;        // ms/cy per (1/yr), the GIA share's slope (linear at J2000)
  const likeMean = post.likelihood.meanPerYr + shiftMsPerCy / giaPerRate;    // the record needs that much less GIA braking
  const wl = 1 / post.likelihood.sigmaPerYr ** 2, wp = 1 / post.prior.sigmaPerYr ** 2;
  const postMean = (likeMean * wl + post.prior.meanPerYr * wp) / (wl + wp), postSigma = Math.sqrt(1 / (wl + wp));
  console.log(`  the budget would fall by ${shiftMsPerCy.toFixed(3)} ms/cy → the record's likelihood ${(post.likelihood.meanPerYr * 1e11).toFixed(3)} → ${(likeMean * 1e11).toFixed(3)} × 10⁻¹¹/yr, the posterior ${(post.shipped.giaOnlyJ2RateJ2000PerYr * 1e11).toFixed(2)} → ${(postMean * 1e11).toFixed(2)} ± ${(postSigma * 1e11).toFixed(2)}, the prior pull ${((post.likelihood.meanPerYr - post.prior.meanPerYr) / post.prior.sigmaPerYr).toFixed(2)} → ${((postMean - post.prior.meanPerYr) / post.prior.sigmaPerYr).toFixed(2)} σ (predicted; piece B measures it)`);
}
console.log(`\n${fail === 0 ? 'ALL RULES PASS' : `${fail} FINDING(S)`} — plan 71 §3; recorded in 3d doc 111 §1.59 and plan 71 §10.`);
process.exit(fail === 0 ? 0 : 1);
