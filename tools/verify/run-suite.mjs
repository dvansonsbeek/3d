/**
 * The `tools/verify` suite runner (plan §5d).
 *
 * `tools/verify` holds GATES and GENERATORS only — every script here either
 * fails or writes (the narratives and the ascending-node derivations, which
 * print and never fail, live in tools/explore/). A gate
 * has a failing exit path and runs in the suite; a generator rewrites a
 * tracked data/*.json under --write and MUST NOT run as a test (a plain
 * inventory run once silently rewrote 424 lines of a tracked preset file) —
 * `npm run regen:cascade` lists the stale generators in regeneration order.
 * The suite FAILS on a script that is in the directory but not in the
 * MANIFEST, so a new script must declare which it is.
 *
 *   node tools/verify/run-suite.mjs            gates only (fast, CI-safe)
 *   node tools/verify/run-suite.mjs --all      + the slow ones
 *   node tools/verify/run-suite.mjs --list     classification, run nothing
 */
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const V = (n) => join(ROOT, 'tools/verify', n);

/**
 * class:
 *   gate      — has a failing exit path; a real check
 *   generator — writes tracked artifacts; MUST NOT run in a suite
 * (liftable / narrative scripts no longer live here — tools/explore/)
 * The one non-.js file in this directory, w5-rebound-cross-check.py, is the Python
 * half the generator w5-rebound-cross-check.js spawns (REBOUND's WHFast) — not a
 * script of its own; the enumeration below lists .js only, by design.
 */
const MANIFEST = [
  // (The retired balance suite and the planet predict device's two gates are
  // the record, doc 109 §23. The model's falsifiability rests on the
  // three-falsifier criterion (CLAUDE.md §Verification), which never
  // depended on them.)

  { n: 'nbody-campaign-seed.js', class: 'generator',
    writes: 'data/nbody-campaign-seed.json (tracked; --write only, seconds — the values the 405-kyr campaign reads: GM☉, the planets\' GM, the J2000 state vectors, the lunar factors, the Moon\'s distance, the speed of light — recorded from their homes so the campaign\'s records declare the VALUES and not tools/lib/constants.js and astro-reference.json whole, plan 62 B; plain run = reproduction check against the homes, exit 1 on divergence)' },
  { n: 'cassini-results.js', class: 'generator',
    writes: 'data/cassini-moontilt-results.json (tracked; --write only — runs both Cassini labs live)' },
  { n: 'lod-climate-correlation.js', class: 'generator',
    writes: 'data/lod-climate-correlation-summary.json (tracked; --write only)' },
  { n: 'dt-stack-withheld-era.js', class: 'generator',
    writes: 'data/dt-stack-withheld-era.json (tracked; --write only — the ΔT stack\'s withheld-era ladder: the joint fitter trained on the post-CE residual alone (0..2017) and scored on −720..−10 for the full set, the four leave-one-out triples and the nested cascade, with and without the swing kicks, beside the intercept-only and no-correction baselines, plus the same ladder\'s in-sample closure on the full window; plain run = reproduction check, exit 1 on divergence)' },
  { n: 'derived-moon-lab.js', class: 'generator', slow: true,
    writes: 'data/derived-moon-lab.json (tracked; --write only, ~95 s — the derived Moon\'s laboratory readings: the four live amplitude laboratories under tools/explore (the longitude, latitude and distance families against Meeus, the node-cycle swing, the J₂ flattening term and the planetary A2 family, the L′ T² budget\'s closure) and the Laplace tilt\'s candidate re-solve against the ELP and JPL referees, parsed by fixed labels so the derived-Moon page reads a record instead of typing a reading; plain run = reproduction check, exit 1 on divergence)' },
  { n: 'w5-mass-exponents.js', class: 'generator', slow: true,
    writes: 'data/w5-mass-exponents.json (tracked; --write only — the 405-kyr period\'s solar-mass exponents measured by the ENGINE itself, plan 42: W5\'s protocol (two 4-Myr constant-mass windows around a 0.5-Myr in-flight ramp of GM☉, a constant-mass twin, NAFF per window) for the NEWTONIAN system and the REAL system (1PN + the Earth–Moon quadrupole), at δ = 1 % and 0.5 % each — eight 8.5-Myr integrations as parallel workers; plus the first-order prediction of the real system\'s exponents from the mode table and the Kuruman count-bracket μ(2.48 Ga) at each slope; plain run = the record\'s consistency against its inputs, exit 1 on divergence; --smoke runs 2 % of the span without writing)' },
  { n: 'w5-rebound-cross-check.js', class: 'generator', slow: true,
    writes: 'data/w5-rebound-cross-check.json (tracked; --write only — the 405-kyr period\'s solar-mass exponent in a SECOND integrator, REBOUND WHFast, for TWO systems, by TWO protocols and read TWO ways: the Newtonian system (W5\'s scope) by central difference over the campaign\'s J2000 seed at λ = 0.99 / 1 / 1.01 M☉ (the adiabatic image, 4 Myr each, Earth\'s g₂ and g₅ by a Hann-windowed projection), and — plan 43 — W5\'s OWN ramp-and-twin protocol run inside REBOUND (the Sun\'s mass ramped in flight between two 4-Myr windows, a constant-mass twin through the identical per-step loop, δ = 1 % and 0.5 %, six 8.5-Myr runs in parallel) for the Newtonian AND the REAL system (REBOUNDx\'s gr_potential + the Earth–Moon quadrupole as J2 on Earth, each self-tested on a two-body orbit first), each run dumped in the engine\'s format for all eight planets and read — plan 44 — by the ENGINE\'s own NAFF through the engine generator\'s exported analysis (the record\'s instrument; rule R1″: within 0.012 of the engine\'s NAFF record on the beat, both systems, recorded) and by the Hann extractor (R2″: reproduces plan 43\'s run within 0.002, REFUSES otherwise); the 2 × 2 table integrator × extractor with the engine record\'s own Hann cell; plain run = reproduction check, exit 1 on divergence; --smoke runs the whole path on short spans without writing)' },
  { n: 'w6-mass-order-scan.js', class: 'generator', slow: true,
    writes: 'data/w6-mass-order-scan.json (tracked; --write only — the 405-kyr mass exponent from its ORDER STRUCTURE, plans 45 and 46: every planetary GM × ε at fixed GM☉ (seven ε from 0.5 to 1.25, one 4 Myr/ε window each, both systems, the engine\'s NAFF), the fits f(ε) = Σ a_k ε^k of every leading line and of the g₂ − g₅ beat (the cubic the prediction, the quartic its resolution), the predicted solar-mass exponent Σ s_k a_k / Σ a_k (s = 4, 1, 0, −1, −2: the planet-mass-independent rates scale as M⁴, first order as M¹, second as M⁰) against the ramp record, the resolution read on the LINES and propagated to the beat, the pre-registered rules R0–R4 and the cross-term record R6 — a second ROUTE to the measured exponent; the cells the sidecar-validated cache lacks run as parallel workers (the plan-45 cells adopted once through the record\'s stamp; a sidecar validates on the inputs it recorded and rewrites itself to the current declaration on reuse); plain run = every fit re-derived from the recorded lines, exit 1 on divergence; --smoke runs 2 % of the spans without writing and prints the real cache\'s plan; `--window 2` (plan 47) integrates the SECOND 4 Myr/ε window of the same trajectories as fresh cells into data/w6-mass-order-scan-window2.json with the rules on the CONSTRAINED estimator — the intercept fixed at its physical value — written before the run, R6 the real system\'s miss under three estimators and R7 the between-window wander recorded)' },
  { n: 'solar-audit-corpus-overlap.js', class: 'generator',
    writes: 'data/solar-audit-corpus-overlap.json (tracked; --write only — the 26-event solar audit tallied by year against Stephenson 2016\'s solar tables S03/S06/S08: which audit events sit inside the ΔT stack\'s calibration corpus (7: the six Cairo records of 977–1004 and Babylon −135) and which do not (19); plain run = reproduction check, exit 1 on divergence; plan 39 blind spot 3)' },
  { n: 'eclipse-audit.js', class: 'generator', slow: true,
    writes: 'data/eclipse-audit-summary.json (tracked; --write only, REFUSES on divergence — --rebaseline is the conscious re-measurement path)' },
  { n: 'lod-stall-shapes.js', class: 'generator',
    writes: 'data/lod-stall-shapes.json (tracked; --write only — the mid-Proterozoic day-length stall as a shape test on Mitchell & Kirscher 2023\'s own 22-row compilation (public/input/mk2023-lod-compilation.json): over their change-point interval 2.0–1.2 Ga the model\'s day of date (no free parameter) against the best flat line (one) in three pre-registered tiers, Δχ² and a verdict per tier, each tier\'s power to tell the shapes apart and its level offset, the dominant row, the chain\'s L_EM at the interval\'s ends; --write REFUSES when a recorded verdict moves (--rebaseline names the cause); plain run = reproduction check; plant ESSRT_LOD_STALL_PLANT=1 = every row onto the model, χ²_model ≡ 0 and no FLAT verdict; plan 81)' },
  { n: 'eclipse-horizons.js', class: 'generator',
    writes: 'data/eclipse-horizons.json (tracked; --write only — the eclipse horizons of date off the chain\'s quantities of date through the shadow cone\'s one home (eclipse/shadow-cone.cjs): the age where the mean eclipse turned from total to annular (the Moon at its mean distance, the Sun at the AU of date), the last age at which any total eclipse is possible (the lunar series\' own extreme perigee as a ratio to the mean, against the Sun at its farthest on the eccentricity attractor\'s maximum), the first age at which any annular eclipse was possible (the series\' extreme apogee against the Sun at its nearest), each bracketed at 1 Myr and bisected to 0.01 Myr; five sensitivities of the last total (the Sun\'s radius +1 %, a circular Earth orbit, today\'s eccentricity held, the mean-element perigee, the textbook\'s pair) recorded, never applied; --write REFUSES when a recorded horizon moves beyond the grain (--rebaseline names the cause); plain run = reproduction check; plant ESSRT_ECLIPSE_HORIZONS_PLANT=1 = the Moon\'s radius +1 %, every horizon must move later; plan 82)' },
  { n: 'hongshuizhuang-core-prediction.js', class: 'generator',
    writes: 'data/hongshuizhuang-core-prediction.json (tracked; --write only — the PREDICTION for the Hongshuizhuang core written before its spectrum was read (plan 84 A1): the model\'s precession and obliquity lines of date at 1450 Ma on the climate-lines home as cycles per long-eccentricity cycle, Cheng et al. 2020\'s abstract bands as the referee\'s ratios, the verdict windows; --write REFUSES when a recorded prediction moves (--rebaseline = a new pre-registration, its cause named); plain run = reproduction check. The READ is scripts/hongshuizhuang_core_spectrum.py on the owner\'s gitignored copy of the raw proxies, its record data/hongshuizhuang-core-spectrum.json)' },
  { n: 'precambrian-k-record.js', class: 'generator',
    writes: 'data/precambrian-k-record.json (tracked; --write only — the record on the precession-constant axis (plan 85 item 1): every section of Zhou et al. 2024\'s Table S3 (public/input/zhou2024-table-s3.json, transcribed with its method letter and the cell the source published) against the model\'s composed precession constant of date, the deviation in per cent and in the row\'s 1σ, inside or outside the pre-registered 3σ cut; per method the counts; A rows are leg-1 tests (the anchors gate the ones held and the ones this record adds), B/C/D rows documented bands that enter no gate; --write REFUSES when a recorded count moves (--rebaseline names the cause); plain run = reproduction check; plant ESSRT_K_RECORD_PLANT=1 = every A row onto the model, every A residual 0)' },
  { n: 'mu-count-brackets.js', class: 'generator',
    writes: 'data/mu-count-brackets.json (tracked; --write only — the rock-based solar mass history: every dated section with an integer count of long-eccentricity cycles between two radiometric horizons (public/input/mu-count-brackets.json, cited) inverted to μ at the three slopes through ONE home (sun/mu-count-bracket.cjs), the Kuruman row pinned bit-exactly to the W5 record\'s block, the Phanerozoic controls required to read 1 within 2σ, the line μ − 1 = κ·t through μ(0) = 1 beside the model\'s law and the massive-young-Sun shape; --write REFUSES when a recorded reading moves (--rebaseline names the cause); plain run = reproduction check; plant ESSRT_MU_BRACKETS_PLANT=1 = every count + 1, the identity fails; plan 80 B)' },
  { n: 'ancient-eclipse-adjudication.js', class: 'generator',
    writes: 'data/ancient-eclipse-adjudication.json (tracked; --write only — the disputed solar eclipses BEFORE the ΔT record at their proposers\' own dates and sites, graded SUPPORTED / EXCLUDED / UNDECIDED on three whole models (the chain at −1σ, the shipped and +1σ of the GIA-only present rate\'s posterior) with Stephenson 2016\'s ΔT read beside as the posterior quantile it corresponds to; the controls are canon totals with a known site and may not read EXCLUDED; --write REFUSES when a recorded grade moves (--rebaseline names the cause); plain run = reproduction check; plant ESSRT_ANCIENT_PLANT=1 = the band 3σ heavier, a control must read EXCLUDED; plan 80 A)' },
  { n: 'nbody-secular.js', class: 'generator', slow: true,
    writes: 'data/nbody-secular-frequencies.json (tracked; --write only — one 1-Myr WH frame=both run + NAFF). Engine-D g/s frequencies (A), 1800–2100 window rates (B), the derived 1PN supplement + the P8b Mercury closure assertion (Batch D of the restatement)' },
  { n: 'obliquity-hybrid.js', class: 'generator', slow: true,
    writes: 'data/obliquity-hybrid-verdict.json (tracked; --write only — runs the one-home Stage-C lab: the derived deps/dt(J2000) beside the IAU target, the two-tier eps-vs-La2004 window tables, the J2000 obliquity beat). A plain run only prints the banked verdict' },
  { n: 'deep-secular-modes.js', class: 'generator', slow: true,
    writes: 'data/nbody-deep-secular-modes.json (tracked; --write only — needs the untracked ±10-Myr dump, produced by a separate 3.4-h run named in the header; then decimate + NAFF 18 terms). The two-tier deep-time Earth-z law + the T5c metronome verdict (engine-switch Stage B); NO consumer reads it until its T5d-revised gate passes. A plain run only prints the banked verdict' },
  { n: 'secular-series.js', class: 'generator', slow: true,
    writes: 'data/nbody-secular-series.json (tracked; --write only — needs the same untracked ±10-Myr dump as deep-secular-modes). The Stage-C ONE-SOURCE histories: ALL EIGHT planets\' ζ AND z series (Earth 500-yr/1-kyr boxcar — it drives the obliquity-hybrid integration; planets 1000-yr/4-kyr boxcar — deep-time element display), with the banked quality verdict: hybrid ε vs IAU-2006/La2004, α(H(t)) era-regression + deep-deep band + the leg-1 fork rows, series e/ϖ vs the era-certified chain, and the MEASURED per-planet chain-handover boundaries (the D5 ring-blowup fix). A plain run only prints the banked verdict' },
  { n: 'w2-mass-bound.js', class: 'generator',
    writes: 'data/w2-mass-bound.json (tracked; --write only, instant — the ratio-method solar-mass bound at 2.46 Ga on the model\'s own g₂ − g₅ beat and the cited Joffre/Kuruman and rhythmite inputs, plan 73 D; plain run = reproduction check)' },
  { n: 'cardinal-year-drift.js', class: 'generator',
    writes: 'data/cardinal-year-drift.json (tracked; --write only, seconds — the four cardinal points\' tropical-year drift rates at J2000 over 1900–2100, s/century, plan 73 F; plain run = reproduction check)' },
  { n: 'analemma-envelope.js', class: 'generator',
    writes: 'data/analemma-envelope.json (tracked; --write only, seconds — the equation of time\'s extremes at the analemma figure\'s four epochs, plan 73 E; plain run = reproduction check)' },
  { n: 'sun-vs-horizons.js', class: 'generator', slow: true,
    writes: 'data/sun-vs-horizons-summary.json (tracked; --write only — the model\'s apparent Sun and cardinal instants against the ±3000-yr Horizons TT cache; plain run = reproduction check)' },
  { n: 'equinox-vs-vondrak.js', class: 'generator', slow: true,
    writes: 'data/equinox-vs-vondrak.json (tracked; --write only — the precession of date against its two theory referees: the equinox vs Vondrák 2011 over ±3000 yr beside the secular law alone, the obliquity vs La2004 over the last Myr; --write REFUSES if a precession-of-date term is missing; plain run = reproduction check)' },
  { n: 'spin-axis-bank.js', class: 'generator', slow: true,
    writes: 'data/spin-axis-checkpoints.json (tracked; --write only — the spin-axis walk\'s exact state every 250 kyr over the cited history and +1 Gyr at the converged step schedule, with three REFUSE gates: seat-and-resume bit-exact, the schedule vs a 10-yr step at 100 Ma / 500 Ma / 2.46 Ga, the J2000 anchor; plain run = ±5 Myr re-walked and compared bit-exactly)' },
  { n: 'lunar-cumulative-bank.js', class: 'generator', slow: true,
    writes: 'data/lunar-cumulative-checkpoints.json (tracked; --write only — the five chain-count tables\', the two Lp carriers\' and the Sun\'s mean-longitude table\'s coarse segment prefixes every 250 kyr over the navigable domain (−4,425 / +1,000 Myr, time/navigable-domain), computed by the tables\' own recursion; REFUSE gates: seat-and-resume bit-exact per 20th prefix, the deep lunar longitude bit-identical with and without the bank at 3/37/137 Ma; plain run = ±5 Myr re-derived and compared bit-exactly)' },
  { n: 'obliquity-beat-table.js', class: 'generator', slow: true,
    writes: 'data/obliquity-beat-table.json (tracked; --write only — the hybrid spin integration\'s beat band, the mean/min/max of its ε over one obliquity beat (the API\'s 41-sample instrument), at every 1-Myr node of the engine axis over the navigable domain; plan 31 A2, doc 111 §1.44: the drawn-scene obliquity rule, the eclipse tier\'s ground mapping and the Obliquity Earth tab read a node as a RECORD — a deep read at a new age is a seat on the nearest bank checkpoint and a walk, 20–30 ms per region. REFUSES unless a second fresh model reproduces a spread of 20 nodes bit-exactly and a model loaded with the table reads the same drawn obliquity and band as one without at 38 years; without --write it CHECKS the spread against the file and FAILS on any difference)' },
  { n: 'earth-osculating-wobble.js', class: 'generator',
    writes: 'data/earth-osculating-wobble.json (tracked; --write only — the EMB\'s osculating e and ϖ from the Horizons seed integrated as a nine-body system with the 1PN term and the lunar quadrupole, every 20 days over 1000–2500, beside the series\' mean; plain run = reproduction check). The Framework Verification exhibit "Perihelion — osculating vs mean" (plan 22 step 2); --write REFUSES if the window mean of (osculating − mean) exceeds 3″ / 5e-7' },
  { n: 'lunar-canon-recall.js', class: 'generator', slow: true,
    writes: 'data/lunar-canon-recall.json (tracked; same convention as lunar-alignment: plain run = reproduction check, --write refuses on divergence, --rebaseline adopts). The lunar finder\'s COMPLETENESS over the whole NASA Five Millennium Canon −1999…+3000 on the UT axis (±3 h, same type; tight ≤15-min rate; signed median ΔT divergence per 500-yr era)' },
  { n: 'lunar-alignment.js', class: 'generator', slow: true,
    writes: 'data/lunar-alignment-summary.json (tracked; same convention as eclipse-audit: plain run = reproduction check, --write refuses on divergence, --rebaseline adopts). Sections: canon TT-axis geometry 1600-2200 · documented visibility via the api observer tier · the -746 Babylonian lunar anchor · Stephenson-2016 raw-timing deltaT bands vs framework + spline' },

  { n: 'artifact-freshness.js', class: 'gate',
    note: 'the campaign-artifact freshness gate — also runs as its own chain step (npm run check:artifacts); re-hashes every generated artifact\'s recorded inputs' },
  { n: 'version-pinning.js', class: 'gate',
    note: 'Phase 13: @essrt/physics semver + the essrt.modelVersion pairing vs model-version.json — a refit can never ship without a version bump recording it' },
  { n: 'data-provenance.js', class: 'gate',
    note: 'Phase 12: every tracked file under data/ must be manifest-covered (PROVENANCE.md row, directory, or self-describing/ledgered generated JSON); no dangling rows; ledger scripts exist' },
  { n: 'surface-tiers.js', class: 'gate',
    note: 'plan 27 steps E and F: every surface tier table (public/textures/<body>/manifest.json — the Earth\'s written by tools/pipeline/build-earth-tiers.js, the Moon\'s, Mercury\'s and Saturn\'s by build-body-tiers.js) against the repository — every map exists with its recorded sha256 and size, the tiers are contiguous from the future edge past the navigable genesis edge, every tier names its kind (cited | illustration) and source, no tracked raster is orphaned; fail-proven via ESSRT_SURFACE_TIERS_PLANT=1' },
  { n: 'scene-year-lengths.js', class: 'gate',
    note: 'the scene is the reference (owner, 2026-09-30): the Node scene twin sampled with the solar-measurements exporter\'s own event definitions at −4000 and +10,000 (±100 yr) — RA, ε, e, the apsidal line, the published cardinal instants, and the sidereal/tropical/anomalistic years of date against the one-family laws to 30 ms (the planetary completion removed per event). Fail-proven via ESSRT_SCENE_YEARS_PLANT=1; the pre-restatement laws fail it (57 ms / 26 ms / 1.1 s at −4000)' },
  { n: 'deltat-slope-basis.js', class: 'gate',
    note: 'ONE day basis: the pane\'s LOD_real − 86,400 equals the slope the shipped ΔT integrates (dΔT/dt ÷ 365.25) to 2 µs/day and the physics-base twin to 0.1 µs/day at every 25-yr sample of 1700–2100 — the 0.43 ms/day two-bases split of the retired state, closed and re-measured gone; fail-proven via ESSRT_DT_SLOPE_PLANT=1' },
  { n: 'resonator-invariants.js', class: 'gate',
    note: 'the Core-mantle swing\'s OFF/ON invariants of the shipped world (the resonator switched off by DT_RESONATOR_DISABLED=1, the adapter re-required): ΔT(J2000) = 0 in both worlds, the pure LOD at J2000 identical, the deep ΔT and Layer-3 LOD bit-identical off vs on at ±1/±10/±200 Myr — the swing is a bounded episode on the era; replaces tools/fit/validate-resonator.js and its ungoverned record (2026-12-30); fail-proven with ESSRT_RESONATOR_PLANT=1' },
  { n: 'star-catalogue.js', class: 'gate',
    note: 'plan 28 §B — the sky of date\'s inputs: stars.json v2 (Hipparcos-2 to V 8, the recorded counts ≡ the rows, the pinned sizes 41,394 / 8,870 / 367 names, no HIP twice, Sirius and Arcturus by value), constellations.json v2 (every stroke HIP in the catalogue, 204 strokes / 1,077 vertices), the astropy referee record generated on THIS catalogue (its sha256), and the sources\' canonical hashes against the cache where present; fail-proven via ESSRT_STAR_CATALOGUE_PLANT=1' },
  { n: 'galactic-companions.js', class: 'gate',
    note: 'plan 52 — the Galaxy\'s companions input public/input/galactic-companions.json (the Local Volume Database v1.1.3, CC0, by tools/pipeline/import-galactic-companions.js): the source record and its three pinned sha256 against the cache where present, the counts, every row\'s ranges, every (l, b) recomputed by the classical IAU rotation as a second route to the triad\'s, the distance and r_h from μ and r_h′, three literature anchors by value; fail-proven via ESSRT_COMPANIONS_PLANT=1' },
  { n: 'eclipse-formula.js', class: 'gate',
    note: 'plan 33 — the eclipse formula of date (packages/physics/src/eclipse/formula.cjs) against its referees: the finders in 25 one-year windows over the canon\'s span (the same events, types and least distances; the instants to 1 s) and at the four deep positions (to the Julian Day\'s grain), today\'s recurrences exactly and the step-0 epochs pinned, the mean-syzygy correction\'s sin M′ coefficient of date against the longitude table on the m-family\'s scales (the J2000 amplitudes fail at 2.46 Ga and the edge), the regime tags and the statistics of date; fail-proven via ESSRT_ECLIPSE_FORMULA_PLANT=1 (the finder instants shifted 3 s) and =2 (the J2000 amplitudes)' },
  { n: 'gmst-of-date.js', class: 'gate',
    writes: 'data/gmst-of-date.json (tracked; --write only — the three readings\' measured rows, plan 73 C; the plain gate run also reproduces the record at its printed grain and fails on divergence)',
    note: 'doc 111 §1.51 — THE ONE GMST is Newcomb\'s definition on the model\'s own mean Sun (eclipse/besselian.cjs computeGmstDeg): the non-rotating origin transported on the model\'s frames of date ≡ the IAU 2006 GMST − ERA polynomial (≤ 1″ over −135…2026, ≤ 15″ at −3000, nothing fitted); the shipped angle ≡ T₀ at J2000 and within its stated convention gap of the retired IAU 1982 polynomial (the mean Sun at the TT instant — the UT axis counts solar days — plus 0.3″·T²: ≤ 60 s over the audit window, ≤ 4 min at −3000); its rate ≡ 360°·LOD_real/siderealDaySeconds of date to the navigable edge' },
  { n: 'rise-set.js', class: 'gate',
    note: 'plan 66 B — the observer tier (packages/physics/src/observer/) against its external referee data/rise-set-reference.json (astropy\'s topocentric altitude with the standard thresholds, scripts/rise_set_reference.py --write): 288 site-days of 2026 at twelve places, every state equal, every rise/set/transit within the tolerance measured first (20 s below 60°, 90 s at Tromsø\'s shallow horizon, the transit 10 s); the record must name the current script' },
  { n: 'deep-clock-axes.js', class: 'gate',
    note: 'plan 27 §8 J — the deep clock against ANOTHER tier (doc 111 §1.31): at ten positions from +990 Myr to the genesis edge the UT day (the bridge\'s dTT/dUT) ≡ the chain\'s LOD_real and the SI days per count year ≡ the tropical year of date, to the measured residual by depth (2e-7 to 1 Ga, 5e-5 at the edge; the year 5e-8, 2e-6 at the edge). Three axis findings closed and gated: the raw ΔT integrand\'s tropical year on a Julian-year axis (8.3 % of the UT day at the genesis), the position table\'s integrand read at the count as if it were the age (11 % of the year there), the raw integral\'s age read off the Gregorian civil year ahead of today (1.5e-5 at +990 Myr). Fail-proven via ESSRT_DEEP_CLOCK_PLANT=1 (the year unit back) and =2 (the count year stretched 1e-6)' },
  { n: 'paleo-anchors.js', class: 'gate',
    note: 'Phase 19 + plan 12 option A: 45 deep-time anchors — 40 chronology rows plus the five Precambrian precession rows (Wells 1963 · Winter 2020 · Pannella 1972 · Williams 2000 · Mitchell-Kirscher 2023 · Wu 2024 · Patterson · the mid-Precambrian set: Lantink 2022 + Weeli Wolli + Moodies + Zhou 2024 paired a+LOD+precession + Xiamaling + Nanfen) recomputed LIVE from the engine on the CITED distance history (Farhat 2022) vs data/paleo-validation-anchors.json — every row a test, nothing fitted to it; documented deviations (Williams 620 Ma, the Wu Pangea interval, three Wells rows, the Zhou precession rows) are BANDS with their cause named — an unexplained improvement fails too (the verify-laws precedent)' },

  { n: 'measure-rms-by-epoch.js', class: 'generator', slow: true,
    writes: 'data/chain-vs-jpl-rms.json (tracked; --write only — the published scene-vs-JPL comparison by century bucket, the K6/K7 model-content exhibit; a plain run prints without writing)' },
];

const args = process.argv.slice(2);
const list = args.includes('--list');
const all = args.includes('--all');

const counts = MANIFEST.reduce((a, m) => ({ ...a, [m.class]: (a[m.class] ?? 0) + 1 }), {});

// Completeness: every .js in this directory must be classified — an
// unclassified script silently escapes the suite (measured: four scripts
// accumulated outside the manifest before this check existed).
{
  const { readdirSync } = await import('node:fs');
  const here = fileURLToPath(new URL('.', import.meta.url));
  const onDisk = readdirSync(here).filter((f) => f.endsWith('.js'));
  const known = new Set(MANIFEST.map((m) => m.n));
  const unclassified = onDisk.filter((f) => !known.has(f));
  if (unclassified.length) {
    console.error(`FAIL — unclassified script(s) in tools/verify: ${unclassified.join(', ')}`);
    console.error('Add each to the MANIFEST in run-suite.mjs with a class (gate or generator) — a print-only script belongs in tools/explore/.');
    process.exit(1);
  }
}

console.log(`tools/verify — ${MANIFEST.length} scripts`);
console.log('='.repeat(78));
console.log(`  ${Object.entries(counts).map(([c, n]) => `${c} ${n}`).join(' · ')}`);
console.log(`  ${MANIFEST.length - counts.gate} of ${MANIFEST.length} are generators: they write tracked artifacts and never run as tests.`);

if (list) {
  for (const cls of Object.keys(counts)) {
    console.log(`\n  ${cls.toUpperCase()}`);
    for (const m of MANIFEST.filter((x) => x.class === cls)) {
      console.log(`    ${m.n.padEnd(38)}${m.slow ? ' SLOW' : ''}${m.writes ? `  WRITES ${m.writes}` : ''}`);
      if (m.note) console.log(`      ${m.note}`);
      if (m.knownFailure) console.log(`      known failure: ${m.knownFailure}`);
    }
  }
  process.exit(0);
}

const toRun = MANIFEST.filter((m) => m.class === 'gate' && (all || !m.slow));
const { availableParallelism } = await import('node:os');
const { execFile } = await import('node:child_process');
const limit = Math.max(1, Math.min(availableParallelism(), Number(process.env.ESSRT_CHECK_JOBS) || Infinity));
console.log(`\n  running ${toRun.length} gate(s)${all ? ' (--all)' : ''}, up to ${limit} at once; generator excluded by design\n`);

// The gates are independent processes (each reads the tree, none writes it), so they run together — plan 62's
// follow-up: with the chain in parallel this suite alone was its floor (329 of 333 s, the serial sum of its gates).
// Each gate's output is captured and reported in the manifest's order once it and every gate before it finished.
// The 600-s cap is a hang guard, not a budget: scene-year-lengths.js alone measured 185 s (2026-11-16) and 290 s
// (2026-11-18, idle 16-core box, the Node scene path unchanged between) — a 300-s cap turned a passing gate into
// a message-less FAIL (doc 111 §1.49); the cause of the drift is unmeasured and named open there.
const runGate = (m) => new Promise((resolve) => {
  const t0 = Date.now();
  execFile(process.execPath, [V(m.n)], { encoding: 'utf8', timeout: 600_000, maxBuffer: 64 * 1024 * 1024 }, (e, stdout, stderr) => {
    resolve({ out: e ? `${e.stdout ?? stdout ?? ''}${e.stderr ?? stderr ?? ''}` : stdout, rc: e ? (e.status ?? e.code ?? 1) : 0, seconds: (Date.now() - t0) / 1000 });
  });
});
const results = new Array(toRun.length);
await new Promise((resolve) => {
  let next = 0, running = 0;
  const launch = () => {
    while (running < limit && next < toRun.length) {
      const i = next++;
      running++;
      runGate(toRun[i]).then((r) => { results[i] = r; running--; if (next >= toRun.length && running === 0) resolve(undefined); else launch(); });
    }
  };
  launch();
});

let failed = 0;
for (const [i, m] of toRun.entries()) {
  const { out, rc, seconds } = results[i];
  const took = `  (${seconds.toFixed(0)} s)`;

  if (m.expect) {
    // Golden master on the CHECK COUNT, not the exit code: verify-laws exits 1
    // because of a single documented failure. 44/45 is the correct state; both
    // 43/45 (new breakage) and 45/45 (something changed) deserve attention.
    const mm = out.match(/Checks passed:\s*(\d+)\s*\/\s*(\d+)/);
    if (!mm) {
      console.log(`  ${m.n.padEnd(30)} FAIL — could not parse the check count${took}`);
      failed += 1;
      continue;
    }
    const [passed, total] = [Number(mm[1]), Number(mm[2])];
    const ok = passed === m.expect.passed && total === m.expect.total;
    console.log(`  ${m.n.padEnd(30)} ${ok ? 'PASS' : 'FAIL'}  ${passed}/${total} (expected ${m.expect.passed}/${m.expect.total})${took}`);
    if (!ok) {
      failed += 1;
      console.log(`    ${passed < m.expect.passed ? 'REGRESSION — a check that used to pass now fails.' : 'IMPROVED or the suite changed — verify, then update the manifest.'}`);
    } else if (m.knownFailure) {
      console.log(`    known failure carried: ${m.knownFailure}`);
    }
    continue;
  }

  console.log(`  ${m.n.padEnd(30)} ${rc === 0 ? 'PASS' : `FAIL (exit ${rc})`}${took}`);
  if (rc !== 0) { failed += 1; console.log(out.trim().split('\n').slice(-12).map((l) => `      ${l}`).join('\n')); }
}

console.log(`\n${'='.repeat(78)}`);
if (failed) {
  console.log(`FAIL — ${failed} gate(s) failed.`);
  process.exit(1);
}
console.log('PASS — all gates green.');
console.log(`Backlog: ${counts.liftable} liftable script(s) still cannot fail. See --list.`);
