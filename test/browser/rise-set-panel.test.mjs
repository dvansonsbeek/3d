/**
 * RISE-SET-PANEL GATE (plan 66 C) — the Tools › Analysis "Sunrise, Sunset, Moonrise, and Moonset" panel shows what the
 * observer tier answers: every field the panel formats is read back through the hook beside the JD it
 * came from and compared with the Node package's riseSetAtDay on the same seated model inputs, at the
 * same local mean day and place; the gazetteer's answers are recomputed from the catalogue in Node.
 *
 * Rows, with the scene's clock jumped to 2026-06-21 12:00 UT through the hook:
 *   1. Greenwich (51.4778° N, 0°) as a point of its own (typed offset 0): both bodies answered; the Sun's
 *      state normal; every instant within TOL_S of the Node tier's; every UT / local-mean / civil string
 *      ≡ HH:MM:SS of its JD; local mean time ≡ UT at λ = 0;
 *   2. Babylon (44.42° E) with the typed offset 3 h: local mean time = UT + 2:57:44 on every instant,
 *      the civil column = UT + 3 h; the local mean day holds the scene's instant;
 *   3. Tromsø on the same day: the Sun always-up (no rise, no set, a transit); the table says so;
 *   4. the −382 Dec 23 day at Babylon (the clock jumped there): the Moon sets before the Sun rises,
 *      as doc 102's eclipse record requires; a day at −9000 reads the era refusal, not a table;
 *   5. the map picker, drawn centred on Greenwich: a click at the fractions (0.75, 0.25) is 45° N,
 *      90° E, the marker at 75 % / 25 %; the centre is 0°, 0°; a click on Amsterdam's pixel is named
 *      after the nearest city of the catalogue (the Node haversine on the same rows agrees) and takes its
 *      zone; a click in the open ocean is a place of its own with the whole hour nearest λ/15 proposed;
 *   6. the city search: "amsterd" finds Amsterdam, NL first (the largest), with zone Europe/Amsterdam;
 *      choosing it sets the place; the civil clock then reads the zone's offset of date — +2 h on the
 *      June day, +1 h on a December day (daylight saving from the browser's own zone database), the
 *      place's own mean time on the −382 day (before standard time); the clock selector switches the
 *      shown column between the local clock, local mean time and UT, the strings consistent;
 *   7. the night chart at Greenwich around both 2026 solstices: 33 rows, every sunset and next-morning
 *      sunrise within TOL_S of the Node tier's, the night their difference, the longest (December) and the
 *      shortest (June) night marked on the row the Node values make so, no mark at the window's edges,
 *      the chart's text carrying the selected day's sunset;
 *   8. the panel's table text carries the rows the state carries; it closes; no page error.
 *
 * FAIL-PROVEN: ESSRT_RISE_SET_PANEL_PLANT=1 compares the panel against the Node tier one minute later —
 * every instant row goes red.
 *
 *   node test/browser/rise-set-panel.test.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openSimulator } from './harness.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const P = require('@essrt/physics');
const PLANT = process.env.ESSRT_RISE_SET_PANEL_PLANT === '1';
const PLANT_SHIFT_DAYS = PLANT ? 60 / 86400 : 0;
/** the browser's model is seated on the banks, the Node one here too — the two instruments bisect to 0.1 s each */
const TOL_S = 2;

const rd = (f) => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
const model = P.createModel(undefined, {
  secularSeriesArtifact: rd('data/nbody-secular-series.json'),
  spinCheckpointsArtifact: rd('data/spin-axis-checkpoints.json'),
  lunarCheckpointsArtifact: rd('data/lunar-cumulative-checkpoints.json'),
});
const CITIES = rd('public/input/cities.json');
const hms = (h) => { const s = ((Math.round(h * 3600) % 86400) + 86400) % 86400; return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
/** the nearest catalogue city by the Node's own haversine (the IAU mean radius) */
function nearestCity(lat, lon) {
  const R = model.constants.physicalConstants.earthMeanRadiusKm, d2r = Math.PI / 180;
  let best = null, bestD = Infinity;
  for (const r of CITIES.cities) {
    const d = Math.acos(Math.min(1, Math.sin(lat * d2r) * Math.sin(r[2] * d2r) + Math.cos(lat * d2r) * Math.cos(r[2] * d2r) * Math.cos((r[3] - lon) * d2r))) * R;
    if (d < bestD) { bestD = d; best = r; }
  }
  return best && { name: best[0], cc: best[1], zone: CITIES.zones[best[5]], distanceKm: bestD };
}

let fail = 0;
const check = (label, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!ok) fail++; };

/** Compare one panel state with the Node tier at the state's own day and place. */
function compareWithNode(label, s) {
  if (!s || s.refused) { check(`${label}: the panel answered`, false, JSON.stringify(s).slice(0, 200)); return; }
  let worst = 0, n = 0, stringBad = 0;
  for (const body of ['sun', 'moon']) {
    const node = P.riseSetAtDay(model, s.jdUTStart, s.latDeg, s.lonDeg, body);
    const panel = s.bodies[body];
    if (!panel) { check(`${label}: ${body} answered`, false); continue; }
    check(`${label}: ${body} state ${panel.state} ≡ the Node tier's ${node.state}`, panel.state === node.state);
    for (const ev of ['rise', 'set', 'transit']) {
      const a = panel[ev], b = node[ev];
      if (a === null && b === null) continue;
      if (a === null || b === null) { check(`${label}: ${body} ${ev} present on both sides`, false, `panel ${a && a.jdUT}, node ${b}`); continue; }
      const ds = Math.abs(a.jdUT - (b + PLANT_SHIFT_DAYS)) * 86400;
      worst = Math.max(worst, ds); n++;
      if (a.ut !== hms(P.utHours(a.jdUT)) || a.localMeanTime !== hms(P.localMeanTimeHours(a.jdUT, s.lonDeg))) stringBad++;
    }
  }
  check(`${label}: ${n} instants within ${TOL_S} s of the Node tier`, n > 0 && worst <= TOL_S, `worst ${worst.toFixed(2)} s`);
  check(`${label}: every UT and local-mean string is HH:MM:SS of its JD (λ/15 = ${(s.lonDeg / 15).toFixed(4)} h)`, stringBad === 0, `${stringBad} bad`);
}

const sim = await openSimulator();
try {
  await sim.page.waitForFunction(() => window.__test__ && window.__test__.riseSetPanel && window.__test__.enterJulianDay, null, { timeout: 60000 });
  const JD_2026_06_21_NOON = P.calendarToJD(2026, 6, 21, 0.5);
  const JD_2026_12_21_NOON = P.calendarToJD(2026, 12, 21, 0.5);
  // −382 Dec 23 05:02 UT, the canon's instant as UT — read from the lunar list (its one home), never typed here
  const JD_382 = rd('public/input/lunar-eclipses-historical.json').entries.find((e) => e.site && e.site.name === 'Athens' && /382/.test(e.label)).jd;
  const run = (jd, lat, lon, off) => sim.page.evaluate(async ({ jd, lat, lon, off }) => {
    const T = window.__test__;
    T.enterJulianDay(jd);
    T.riseSetPanel.open();
    T.riseSetPanel.setClock('civil');
    T.riseSetPanel.set(lat, lon, off);
    await new Promise((r) => setTimeout(r, 400));
    return { state: T.riseSetPanel.state(), text: T.riseSetPanel.tableText(), visible: !!document.querySelector('#riseSetPanel.visible') };
  }, { jd, lat, lon, off });

  // 1. Greenwich
  const gw = await run(JD_2026_06_21_NOON, 51.4778, 0, 0);
  check('the panel opens and is visible', gw.visible);
  check('Greenwich: the local mean day holds the scene instant', gw.state && gw.state.jdUTStart <= gw.state.jdUT && gw.state.jdUT < gw.state.jdUTStart + 1 && gw.state.localDate === '2026-06-21', gw.state && `${gw.state.localDate} / ${gw.state.sceneDate}`);
  compareWithNode('Greenwich 2026-06-21', gw.state);
  check('Greenwich: local mean time ≡ UT at λ = 0, and the typed-offset clock (0 h) too', gw.state && gw.state.bodies.sun.rise && gw.state.bodies.sun.rise.ut === gw.state.bodies.sun.rise.localMeanTime && gw.state.bodies.sun.rise.clock === gw.state.bodies.sun.rise.ut);

  // 2. Babylon with a typed offset of 3 h
  const bab = await run(JD_2026_06_21_NOON, 32.5364, 44.4209, 3);
  compareWithNode('Babylon 2026-06-21 (typed offset 3 h)', bab.state);
  if (bab.state && bab.state.bodies.sun.rise) {
    const r = bab.state.bodies.sun.rise;
    check(`Babylon: local mean time = UT + 2:57:44 and the local clock = UT + 3 h (${r.ut} → ${r.localMeanTime} / ${r.clock})`,
      r.localMeanTime === hms(P.utHours(r.jdUT) + 44.4209 / 15) && r.clock === hms(P.utHours(r.jdUT) + 3) && bab.state.civilOffsetHours === 3);
  }

  // 3. Tromsø: the Sun always up
  const tr = await run(JD_2026_06_21_NOON, 69.6492, 18.9553, 1);
  const trs = tr.state && tr.state.bodies.sun;
  check('Tromsø 2026-06-21: the Sun is always up (no rise, no set, a transit) and the table says so', !!trs && trs.state === 'always-up' && trs.rise === null && trs.set === null && trs.transit !== null && /always above the horizon/.test(tr.text || ''), trs && trs.state);
  compareWithNode('Tromsø 2026-06-21', tr.state);

  // 4. the −382 Dec 23 day at Babylon; a day at −9000 refused
  const ancient = await run(JD_382, 32.5364, 44.4209, 3);
  const am = ancient.state && ancient.state.bodies.moon, as = ancient.state && ancient.state.bodies.sun;
  check(`Babylon −382 Dec 23: the Moon sets (${am && am.set && am.set.ut} UT) before the Sun rises (${as && as.rise && as.rise.ut} UT) — doc 102's record`,
    !!am && !!as && am.set !== null && as.rise !== null && am.set.jdUT < as.rise.jdUT && ancient.state.localDate === '−0382-12-23', ancient.state && ancient.state.localDate);
  compareWithNode('Babylon −382 Dec 23', ancient.state);
  {
    // the full Moon of the eclipse morning crosses the meridian near local midnight: the local day of Dec 23 holds
    // no transit; the panel names the previous (Dec 22) and the next (Dec 24) from the neighbouring days' own solves
    const nb = am && am.transitNeighbours;
    const prevNode = P.riseSetAtDay(model, ancient.state.jdUTStart - 1, 32.5364, 44.4209, 'moon').transit;
    const nextNode = P.riseSetAtDay(model, ancient.state.jdUTStart + 1, 32.5364, 44.4209, 'moon').transit;
    check(`Babylon −382 Dec 23: the Moon has no transit on this day; the panel names the previous (${nb && nb.prev && nb.prev.date + ' ' + nb.prev.clock}) and the next (${nb && nb.next && nb.next.date + ' ' + nb.next.clock}) ≡ the Node tier's neighbouring days'`,
      !!am && am.transit === null && !!nb && !!nb.prev && !!nb.next && Math.abs(nb.prev.jdUT - prevNode) * 86400 <= TOL_S && Math.abs(nb.next.jdUT - nextNode) * 86400 <= TOL_S
      && nb.prev.date === '12-22' && nb.next.date === '12-24' && /none on this day/.test(ancient.text || '') && /straddles local midnight/.test(ancient.text || ''));
    // the chart's day labels carry no sign at a negative year (the first label is the day 16 days back, "MM-DD")
    await sim.page.waitForFunction(() => window.__test__.riseSetPanel.chart().complete, null, { timeout: 30000 });
    const ctext = await sim.page.evaluate(() => window.__test__.riseSetPanel.chartText());
    check('Babylon −382: the chart\'s day labels read "12-07" … "01-08", never "-12-07" (the year\'s sign is not sliced in)', /12-07/.test(ctext || '') && !/[-−]12-07/.test(ctext || '') && /01-08/.test(ctext || ''), (ctext || '').slice(0, 40));
  }
  const deep = await run(P.calendarToJD(-9000, 6, 1, 0.5), 32.5364, 44.4209, 3);
  check('a day at −9000 reads the era refusal, not a table', !!deep.state && typeof deep.state.refused === 'string' && /-8000\.\.12000/.test(deep.state.refused) && /8000/.test(deep.text || ''), deep.state && String(deep.state.refused).slice(0, 80));

  // 5. the map picker (the catalogue must be here for the nearest-city rows)
  await sim.page.waitForFunction(() => window.__test__.riseSetPanel.citiesLoaded(), null, { timeout: 60000 });
  const AMS = CITIES.cities.find((r) => r[0] === 'Amsterdam' && r[1] === 'NL');
  const pick = await sim.page.evaluate(({ amsLat, amsLon }) => {
    const T = window.__test__;
    T.enterJulianDay(2461213.0);
    const a = T.riseSetPanel.clickMap(0.75, 0.25);
    const m = T.riseSetPanel.markerPercent();
    const b = T.riseSetPanel.clickMap(0.5, 0.5);
    const ams = T.riseSetPanel.clickMap((amsLon + 180) / 360, (90 - amsLat) / 180);
    const amsText = T.riseSetPanel.placeText();
    const ocean = T.riseSetPanel.clickMap((180 - 140) / 360, (90 + 40) / 180);   // 40° S, 140° W: the South Pacific
    const oceanText = T.riseSetPanel.placeText();
    return { a, m, b, ams, amsText, ocean, oceanText };
  }, { amsLat: AMS[2], amsLon: AMS[3] });
  check('a map click at (0.75, 0.25) is 45° N, 90° E (the map centred on Greenwich); the marker at 75 % / 25 %; the centre is 0°, 0°',
    pick.a.latDeg === 45 && pick.a.lonDeg === 90 && pick.m && /^75(\.0+)?%$/.test(pick.m.left) && /^25(\.0+)?%$/.test(pick.m.top) && pick.b.latDeg === 0 && pick.b.lonDeg === 0, JSON.stringify([pick.a, pick.m, pick.b]));
  const nearAms = nearestCity(pick.ams.latDeg, pick.ams.lonDeg);
  check(`a click on Amsterdam's pixel is named after the catalogue's nearest city (${pick.ams.name}, ${pick.ams.cc}, ${pick.ams.nearestKm && pick.ams.nearestKm.toFixed(1)} km; Node: ${nearAms && nearAms.name}) with its zone ${pick.ams.zone}, and the place line says so`,
    !!nearAms && pick.ams.name === nearAms.name && pick.ams.cc === nearAms.cc && pick.ams.zone === nearAms.zone && Math.abs(pick.ams.nearestKm - nearAms.distanceKm) < 0.5 && /Amsterdam, NL/.test(pick.amsText || '') && /Europe\/Amsterdam/.test(pick.amsText || ''));
  const nearOcean = nearestCity(pick.ocean.latDeg, pick.ocean.lonDeg);
  check(`a click in the South Pacific is a place of its own (no city within 100 km — the nearest ${nearOcean && nearOcean.distanceKm.toFixed(0)} km away), the proposed offset the whole hour nearest λ/15 (−9 h)`,
    pick.ocean.name === null && pick.ocean.zone === null && nearOcean && nearOcean.distanceKm > 100 && pick.ocean.typedOffsetHours === Math.round(-140 / 15) && /no city of 15,000/.test(pick.oceanText || ''), JSON.stringify(pick.ocean));

  // 6. the city search and the zone's clock of date
  const city = await sim.page.evaluate(async () => {
    const T = window.__test__;
    const hits = T.riseSetPanel.search('amsterd');
    T.enterJulianDay(2461213.0);                       // 2026-06-21 12:00 UT
    const chosen = T.riseSetPanel.city('amsterd');
    await new Promise((r) => setTimeout(r, 300));
    const june = T.riseSetPanel.state();
    T.enterJulianDay(2461396.0);                       // 2026-12-21 12:00 UT
    await new Promise((r) => setTimeout(r, 300));
    const dec = T.riseSetPanel.state();
    T.enterJulianDay(1581888.7102);                    // −382 Dec 23
    await new Promise((r) => setTimeout(r, 300));
    const ancient = T.riseSetPanel.state();
    T.enterJulianDay(2461213.0);
    T.riseSetPanel.setClock('lmt'); await new Promise((r) => setTimeout(r, 200));
    const lmt = T.riseSetPanel.state(); const lmtHead = T.riseSetPanel.tableText();
    T.riseSetPanel.setClock('ut'); await new Promise((r) => setTimeout(r, 200));
    const ut = T.riseSetPanel.state(); const utHead = T.riseSetPanel.tableText();
    T.riseSetPanel.setClock('civil'); await new Promise((r) => setTimeout(r, 200));
    const civ = T.riseSetPanel.state(); const civHead = T.riseSetPanel.tableText();
    return { hits: hits.map((h) => `${h.name}, ${h.cc}`), chosen, june, dec, ancient, lmt, lmtHead, ut, utHead, civ, civHead };
  });
  check(`the search "amsterd" finds Amsterdam, NL first (${city.hits.slice(0, 3).join(' · ')}), zone Europe/Amsterdam`, city.hits[0] === 'Amsterdam, NL' && city.chosen && city.chosen.zone === 'Europe/Amsterdam' && city.chosen.latDeg === AMS[2] && city.chosen.lonDeg === AMS[3]);
  check(`choosing it: the civil clock reads the zone's offset of date — +2 h in June, +1 h in December (${city.june && city.june.civilOffsetHours} / ${city.dec && city.dec.civilOffsetHours}), the place's mean time on the −382 day (${city.ancient && city.ancient.civilOffsetHours && city.ancient.civilOffsetHours.toFixed(4)} h = λ/15)`,
    city.june && city.june.place.name === 'Amsterdam' && city.june.civilOffsetHours === 2 && city.dec.civilOffsetHours === 1 && city.ancient && Math.abs(city.ancient.civilOffsetHours - AMS[3] / 15) < 1e-9);
  // each clock defines its own day (its midnight to midnight), so each state re-solves the sunrise on its own
  // grid: the three instants agree to a second, and each string is its OWN instant on its clock
  const r6 = city.civ && city.civ.bodies.sun.rise, r6l = city.lmt && city.lmt.bodies.sun.rise, r6u = city.ut && city.ut.bodies.sun.rise;
  check('the clock selector: the shown column is the local clock / local mean time / UT in turn, each string its own instant on that clock, the three instants within a second',
    !!r6 && !!r6l && !!r6u && city.civ.clock === 'civil' && r6.clock === hms(P.utHours(r6.jdUT) + 2) && /Local clock/.test(city.civHead || '')
    && city.lmt.clock === 'lmt' && r6l.clock === hms(P.localMeanTimeHours(r6l.jdUT, AMS[3])) && /Local mean time/.test(city.lmtHead || '')
    && city.ut.clock === 'ut' && r6u.clock === hms(P.utHours(r6u.jdUT)) && /UT/.test(city.utHead || '')
    && Math.abs(r6.jdUT - r6l.jdUT) * 86400 <= 1 && Math.abs(r6.jdUT - r6u.jdUT) * 86400 <= 1,
    `${r6 && r6.clock} / ${r6l && r6l.clock} / ${r6u && r6u.clock}`);

  // 7. the night chart at Greenwich around both solstices
  const chartAt = async (jd, label) => {
    const r = await run(jd, 51.4778, 0, 0);
    await sim.page.waitForFunction(() => window.__test__.riseSetPanel.chart().complete, null, { timeout: 30000 });
    const c = await sim.page.evaluate(() => ({ chart: window.__test__.riseSetPanel.chart(), text: window.__test__.riseSetPanel.chartText() }));
    const rows = c.chart.rows;
    let worst = 0, bad = 0, bestNight = -1, bestVal = -1, shortest = -1, shortVal = 9;
    for (let k = 0; k < rows.length; k++) {
      const row = rows[k];
      const d = P.riseSetAtDay(model, row.jdUTStart, 51.4778, 0, 'sun'), n = P.riseSetAtDay(model, row.jdUTStart + 1, 51.4778, 0, 'sun');
      if (d.set === null || n.rise === null || row.set === null || row.nextRise === null) { bad++; continue; }
      worst = Math.max(worst, Math.abs(row.set - (d.set + PLANT_SHIFT_DAYS)) * 86400, Math.abs(row.nextRise - (n.rise + PLANT_SHIFT_DAYS)) * 86400);
      if (Math.abs(row.nightDays - (row.nextRise - row.set)) > 1e-12) bad++;
      const night = n.rise - d.set;
      if (night > bestVal) { bestVal = night; bestNight = k; }
      if (night < shortVal) { shortVal = night; shortest = k; }
    }
    check(`${label}: ${rows.length} chart rows (the window ±16 days), every sunset and next-morning sunrise within ${TOL_S} s of the Node tier, the night their difference`, rows.length === 33 && bad === 0 && worst <= TOL_S, `worst ${worst.toFixed(2)} s, ${bad} bad`);
    check(`${label}: no mark at the window's edges`, rows.length === 33 && rows[0].marks.length === 0 && rows[32].marks.length === 0, `${rows[0].marks} / ${rows[32].marks}`);
    check(`${label}: the chart text carries the selected day's sunset string`, !!r.state && !!r.state.bodies.sun.set && (c.text || '').includes(r.state.bodies.sun.set.clock));
    return { rows, bestNight, shortest };
  };
  const dec = await chartAt(JD_2026_12_21_NOON, 'Greenwich 2026-12-21');
  check('Greenwich December: the longest night marked (red family) on the row the Node values make longest, which is the selected day',
    dec.bestNight >= 0 && dec.rows[dec.bestNight].marks.includes('longest-night') && dec.rows[dec.bestNight].offset === 0, `row ${dec.bestNight} marks ${dec.rows[dec.bestNight] && dec.rows[dec.bestNight].marks}`);
  check('Greenwich December: earliest sunset and latest sunrise marked, apart (the equation of time parts them around the solstice)',
    dec.rows.some((r) => r.marks.includes('earliest-sunset')) && dec.rows.some((r) => r.marks.includes('latest-sunrise'))
    && dec.rows.findIndex((r) => r.marks.includes('earliest-sunset')) < dec.rows.findIndex((r) => r.marks.includes('latest-sunrise')));
  const jun = await chartAt(JD_2026_06_21_NOON, 'Greenwich 2026-06-21');
  check('Greenwich June: the shortest night marked (blue family) on the row the Node values make shortest', jun.shortest >= 0 && jun.rows[jun.shortest].marks.includes('shortest-night'), `row ${jun.shortest} marks ${jun.rows[jun.shortest] && jun.rows[jun.shortest].marks}`);

  // 8. the DOM carries the state's rows (back at Greenwich); the panel closes
  const again = await run(JD_2026_06_21_NOON, 51.4778, 0, 0);
  const sunRise = again.state && again.state.bodies.sun.rise;
  check('the table text carries the Sun\'s rise and set strings the state carries', !!sunRise && (again.text || '').includes(sunRise.clock) && (again.text || '').includes(again.state.bodies.sun.set.clock) && /Sun/.test(again.text) && /Moon/.test(again.text));
  await sim.page.evaluate(() => window.__test__.riseSetPanel.close());
  const closed = await sim.page.evaluate(() => !!document.querySelector('#riseSetPanel.visible'));
  check('the panel closes', closed === false);
  check('page came up without errors', sim.errors.length === 0, sim.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('suite ran to completion', false, String((e && e.stack) || e));
} finally {
  await sim.dispose();
}
if (PLANT) console.log('(planted: the Node tier read one minute later)');
console.log(fail ? `RISE-SET-PANEL: ${fail} FAIL` : 'RISE-SET-PANEL: ALL PASS');
process.exit(fail ? 1 : 0);
