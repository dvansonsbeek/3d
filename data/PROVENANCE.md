# Data provenance and redistribution rights

Every third-party dataset under `data/`, with its source, licence and whether
this repository may redistribute it. Datasets we may **use** but not
**redistribute** are gitignored and carry a download step below.

The distinction that matters: *access* and *redistribution* are different
rights. A dataset can be freely downloadable and still not licensed for us to
ship a copy inside an AGPL-3.0 repository.

Model physics depends on **none** of these. They are research inputs and
cross-validation references. Removing any of them does not affect
`public/input/`, the fitting pipeline, or the simulator.

---

## Tracked — redistribution permitted

### NOAA / World Data Center for Paleoclimatology

US federal open-data policy; freely redistributable with citation. Each file
retains its original NOAA header giving the full citation.

| file | study |
|---|---|
| `bond2001-raw.txt` | Bond et al. (2001) — North Atlantic ice-rafted debris |
| `chalk-2017-boron-co2.txt` | Chalk et al. (2017) — boron-isotope CO₂ |
| `cheng2016-speleothem.txt` | Cheng et al. (2016) — China 640 kyr speleothem δ¹⁸O |
| `dyez-2018-boron-co2.txt` | Dyez et al. (2018) — boron-isotope CO₂ |
| `epica-co2-bereiter2015.txt` | Bereiter et al. (2015) — revised 800 kyr Antarctic CO₂ |
| `epica-domec-temperature-jouzel2007.txt` | Jouzel et al. (2007) — EPICA Dome C 800 kyr deuterium and temperature (NOAA `edc3deuttemp2007.txt`) |
| `vostok-deuterium-temperature-petit1999.txt` | Petit et al. (1999) — Vostok 420 kyr deuterium and temperature (NOAA `deutnat.txt`) |
| `vostok-co2-petit1999.txt` | Petit et al. (1999) — Vostok 420 kyr CO₂ (NOAA `co2nat.txt`) |
| `gisp2-alley2000-raw.txt` | Alley (2000) — GISP2 temperature |
| `martinez-boti-2015-boron-co2.txt` | Martínez-Botí et al. (2015) — boron-isotope CO₂ |
| `moberg2005-raw.txt` | Moberg et al. (2005) — 2000-yr NH temperature |
| `spratt-lisiecki-2016-sea-level.txt` | Spratt & Lisiecki (2016) — sea-level stack |
| `steinhilber-2012-solar.txt` | Steinhilber et al. (2012) — 9.4 kyr solar activity |

### Explicitly licensed

| file | source | licence |
|---|---|---|
| `westerhold2020-cenogrid.tab` | Westerhold et al. (2020), CENOGRID, PANGAEA | **CC-BY-4.0**, stated in the file header |
| `cenco2pip-100kyr-bayesian.csv` | CenCO2PIP Consortium (2023), *Science* 382:eadi5177. Data product `SPATIAL-Lab/CenoCO2` v1.2, Bowen, Zenodo record 10471529 | **CC-BY-4.0** |
| `delavega-2020-boron-co2.xlsx` | de la Vega et al. (2020), *Scientific Reports* 10, doi:10.1038/s41598-020-67154-8 | **CC-BY-4.0** — *Scientific Reports* is fully open access |
| `lr04-stack.txt` | Lisiecki & Raymo (2005) | freely distributed, citation requested (stated in file) |
| `kiani-shahvandi2024-lod-residual.txt` | Kiani Shahvandi et al. (2024) — LOD residual | citation requested |
| `rspa20160404supp2/` (15 tables + ReadMe) | Supplementary material to Stephenson, Morrison & Hohenkerk (2016), *Proc. R. Soc. A* **472**:20160404, doi:10.1098/rspa.2016.0404. The tables are an extract of the IOTA Lunar Occultation Archive VI/132B (Herald & Gault, 2010–2012) held by CDS Strasbourg — see `ReadMe-extract.txt`. | **CC BY 4.0** — the article is open access, so the supplementary material is redistributable with attribution. The underlying CDS/VizieR catalogue is separately open for scientific use. |
| `vsop87a-truncated.json` | VSOP87 version A planetary theory, Bretagnon & Francou (1988), *A&A* **202**, 309 — CDS catalogue VI/81 (`https://cdsarc.cds.unistra.fr/ftp/VI/81/`), truncated under a recorded budget by `tools/pipeline/import-vsop87.js` (raw-file sha256s + truncation parameters in the artifact's `meta`; the K8 standard-model reference overlay, comparison-only). This file is the SINGLE home — the `@essrt/reference` evaluator (private workspace package, one-way boundary) requires it directly; no embedded copy. |
| `astrogeo22-earth-moon.json` | AstroGeo22, "a 4.429 Ga Lunar ephemeris" — the published solution of Farhat, Auclair-Desrotour, Boué & Laskar (2022), *A&A* **665**, L1, doi:10.1051/0004-6361/202243445, distributed by the AstroGeo project (`https://astrogeo.eu/?page_id=553`; the raw file and README at `www.astrogeo.eu/wp-content/uploads/2022/11/`), imported VERBATIM by `tools/pipeline/import-astrogeo22.js` (the artifact records the source files' sha256 and the README). The model's CITED Earth–Moon history: the distance (plan 12 option A) — read as the ratio a(t)/a(0) on the model's own J2000 anchor — and, since plan 12 §8 option (a), the solution's mean obliquity ε̄(t), read as the shape cos ε̄(t)/cos ε̄(0) on the precession rate of date; the LOD and precession columns stay cross-checks | **no licence stated** on the distributor's page; published research data, redistributed with citation (contact@astrogeo.eu is the address the page gives) |
| `elp-mpp02-truncated.json` | ELP/MPP02 lunar theory (Chapront & Francou 2003), truncated from the in-repo series `data/lunar-series/elp-mpp02/` (rights: see the Lunar series section) by `tools/pipeline/import-elp-mpp02.js` — truncation MEASURED against the full port (residuals in `meta`), with the theory's argument polynomials and frame-reduction polynomials baked as numbers. The K8 overlay's Moon ghost; same single-home/one-way pattern as the VSOP87 row. | CDS-distributed theory series, freely redistributable for scientific use with attribution (standard VizieR terms; the theory paper is the citation) |

### Public domain

| file | note |
|---|---|
| `jpl-sun-ecliptic-longitude-tt.json` | JPL Horizons (NASA/JPL, DE441): the Sun's apparent geocentric ecliptic longitude and latitude on a 10-day grid, −3000..+3000, **TT** (TIME_TYPE=TT on every request; the model's observation-class Sun reference over the era, plan 06 I1). Fetched by `tools/explore/fetch-jpl-sun-longitude-tt.mjs`. A US government work, public domain; Horizons asks for acknowledgement of JPL's Solar System Dynamics group. |
| `tycho-mars-raw.csv` | Tycho Brahe's Mars observations, 1582–1600. The observations are long out of copyright; the `Volume`/`Page` columns record the printed edition transcribed from. |

### Generated here, not third-party

Listed so their absence from the sections above is not read as an omission.

| file | produced by |
|---|---|
| `01-holistic-year-objects-data.xlsx` | The Step 3 browser export (simulator → SheetJS workbook; `tools/fit/README.md` pipeline) — the Earth-fit workbook read by `fit_perihelion_harmonics.py` / `verify_perihelion_erd.py`. Gitignored at 319 MB; regenerate via the browser export before running Phase-2 pipeline steps. **STALE for the planet columns since K5** (plan 06 R3 item 1 check): the export on disk is dated 2026-08-28, before the planets flipped to engine D (P5, 2026-09-06) and the legacy geometric path was excised (K5, 2026-09-08) — it describes the retired planet path. The planet predict device that was trained on those columns (`PREDICT_COEFFS_*`, `planet-prediction-fit-stats.json`) was retired at plan 06 R8; the Earth columns remain the Step-4 inputs. Re-export from the current simulator before any Earth refit. |
| `insolation-features.csv` | `scripts/extract_insolation_features.js` |
| `insolation-features-deep.csv` | `scripts/extract_insolation_features_deep.js` — the Stage C-2 deep-source feature set (hybrid ε + deep z/ζ + the physical of-date climatic precession), published BESIDE the law CSV, never over it |
| `insolation-stability-deep-results.json` | `INSOL_FEATURES_CSV=data/insolation-features-deep.csv INSOL_STABILITY_OUT=data/insolation-stability-deep-results.json python3 scripts/milankovitch_insolation_stability.py` — the deep-source stability/null verdict (Stage C-2) |
| `02-solar-measurements-window.csv` | `npm run fit:6a2` (`tools/fit/export-solar-measurements.js` over −4000…+4000) — gitignored, ~25 min to rebuild; the bit-exact smoke gate compares against it |
| `02-solar-measurements.csv` | the same exporter over the full period — gitignored, RETIRED as a kept file (on demand only, ~2 h 24 m) |
| `nbody_cache_10myr.npz` | A REBOUND N-body integration of Sun + 8 planets, retained because **it has no working generator in this repo** and therefore could not otherwise be reproduced: WHFast symplectic integrator, dt = 5 days (< 1/20 of Mercury's period), 10 Myr forward, osculating elements written every 1,000 yr (10,001 samples: `times` + `ecc_/inc_/sma_` per planet). Read by `scripts/l1_vs_laskar_eigenmodes.py` and `scripts/l1_vs_laskar_50myr.py`. The setup above is the provenance — an independent REBOUND run with these parameters reproduces equivalent data. |
| `nbody_cache_50myr_backward.npz` | `scripts/nbody_50myr_backward.py` (requires `rebound`) — **not committed and not present**; regenerate before running `scripts/l1_vs_laskar_50myr.py`, which needs both caches |
| `paleo-validation-anchors.json` | Hand-assembled for the Phase-19 validation dossier: published paleo-rotation and Earth–Moon measurements (Wells 1963 via Arbab 2001, de Winter 2020, Pannella 1972, Williams 2000, Mitchell–Kirscher 2023, Wu et al. 2024, Patterson 1956, Farhat 2022, Zhou 2024, Nanfen 2023, Meyers & Malinverno 2018, Lantink 2022 — the last two also as precession-constant rows, falsification leg 1) transcribed with full citation from the docs/99 validation tables. Observed values are published scientific measurements — facts, reproduced with citation; model predictions are NOT stored, they are recomputed live by the consumer, `tools/verify/paleo-anchors.js` (gate class). |
| `rise-set-reference.json` | `python3 scripts/rise_set_reference.py --write` (plan 66 B) — the observer tier's external referee: astropy's topocentric geometric altitude of the Sun and the Moon (ERFA's built-in bodies, no refraction) with the standard rise/set thresholds at twelve places — the lunar list's ten documented sites read from `public/input/lunar-eclipses-historical.json` (their one home) plus Tromsø and Quito — through the local mean day of the 15th of every month of 2026, the Moon's semidiameter on the lunar diameter read from `public/input/astro-reference.json`; self-describing (its `inputs` block names the script's and both files' fingerprints in `tools/lib/artifact-inputs.js`'s convention — a JSON by its content minus the documentation keys); read by the gate `tools/verify/rise-set.js`, which also holds the referee's thresholds to the package's constants |
| `*.json` results under `data/` | the analysis scripts that name them; each records its generating script in a `meta` block |

### Lunar series — `data/lunar-series/` (55 files, 11 MB)

| part | source | redistribution |
|---|---|---|
| `elp2000-82b/ELP1..ELP36` | IMCCE public archive. Chapront-Touzé, M. & Chapront, J. (1983) *A&A* **124**, 50; revised (1988) *A&A* **190**, 342. | No stated terms, same position as LA2004 below. Transcription verified against the primary files — see the folder README. |
| `elp-mpp02/` series + `driver/ElpMpp02.{cpp,h}` | Chapront, J. & Francou, G. (2003) *A&A* **404**, 735, obtained via `ytliu0/ElpMpp02` | **GPL-3.0 — redistribution is explicitly granted.** |

The GPL half is worth stating plainly, because "third-party licensed" reads as a
risk and here it is the opposite: **the GPL exists to grant redistribution.** The
conditions are that notices are preserved and the combined work is compatibly
licensed — both hold (`NOTICE`; AGPL-3.0 combines under GPLv3 §13). This is the
inverse of SILSO, whose non-commercial term *withholds* a right we would need to
pass on.

Per-file provenance and the verification method are in
`data/lunar-series/README.md`.

### Earth surface rasters — `public/textures/earth/` (plan 27 step E)

The simulator's Earth day maps by age. Rendered assets under `public/`, not
datasets: the `check:data` gate does not scan them; their own gate
`tools/verify/earth-tiers.js` (`npm run check:earth-tiers`) checks every raster
against the sha256 the generator recorded in `manifest.json`, which is also the
ONE tier table the scene reads.

| rasters | source | licence |
|---|---|---|
| 89 maps, `paleoatlas/scotese-NNNMa.webp` (21 ka and 4–750 Ma at the atlas's own steps) | Scotese, C.R. (2016), *PALEOMAP PaleoAtlas for GPlates and the PaleoData Plotter Program*, PALEOMAP Project — the painted paleogeographic rasters (3600 × 1800 JPEG) in `Scotese_PaleoAtlas_v3.zip` of the Zenodo record of Scotese & Wright (2018), doi:10.5281/zenodo.5460860; the zip's sha256 is recorded in the manifest. Prepared by `tools/pipeline/build-earth-tiers.js` (`npm run import:paleoatlas`; the zip is fetched to the gitignored `data/.cache/paleoatlas/`): the file-name label painted over; **the present-day coastlines and political boundaries the originals draw in black ink over every reconstruction removed and filled from their surroundings** (`tools/pipeline/lib/remove-drawn-lines.js`: thin features at most 0.45 of their local background's luminance, in connected pieces of at least 24 px at the source resolution — 1–3 % of a map —, and the fainter US state grid as long thin pieces at most 0.65 of the background; a few fragments over the darkest sea and some short island outlines stay in; the generator refuses a map whose line share is outside 0.5–4 %) — a CHANGE to the licensed work, stated here and in the manifest as CC BY 4.0 requires; rolled by 180° to the scene's Pacific-centred seam, Lanczos-resized to 2048 × 1024, WebP quality 85. The set's present-day map is not used. | **CC BY 4.0** — `License.txt` in the zip |
| 7 maps, `generated/*.webp` (the Hadean magma ocean, the steam atmosphere, the rain-out, the early ocean world, the Archean cratons, the Proterozoic, Snowball Earth) | Generated by the same script from seeded 3-D value noise on the sphere — procedural illustration, no third-party content, labelled "illustration; continents not modelled" on every surface | generated here, licensed with the repository (AGPL-3.0) |
| 50 maps, `generated/future-plates-NNN.webp` (the continents every 5 Myr from +5 to +250 Myr, the atlas's own step — plan 27 step H3) | DERIVED by the same script from `public/Earth.jpg`: today's continents (hand-drawn plate polygons) rotated by their present-day Euler poles and rates — NNR-MORVEL56 (DeMets, Gordon & Argus 2010, Geophys. J. Int. 181, 1–80; rounded values in the script) — carried 100 Myr and held, then Scotese's Pangaea Proxima scenario (the PALEOMAP Project's future maps; Davies, Green & Duarte 2018 for the alternatives): Australia docked on Southeast Asia at +45 Myr, Africa on Europe at +50, the Atlantic closing from +100 at 3 cm/yr until the Americas meet Africa and Europe at +250; the script prints the velocities at known places, the equatorial Atlantic's width and the land fraction per step; a reading of one scenario, said so in the labels | **CC BY 4.0** (derivatives of the Solar System Scope map, attributed); the plate motions a published dataset, cited |
| 2 maps, `generated/future-*.webp` (the end of the land biosphere, the moist greenhouse — plan 27 step H1) | DERIVED by the same script from the +250-Myr continents above: the vegetation desaturated to an ochre desert (the mask and its thresholds are in the script); that under a seeded vapour deck with the seas darkened; the spans a reading of Caldeira & Kasting 1992, Franck 2006, Leconte 2013, Wolf & Toon 2015, said so in the labels | **CC BY 4.0** (derivatives of the Solar System Scope map, attributed) |
| the present-day map `public/Earth.jpg` and the night, normal, specular and cloud maps | Solar System Scope textures (`https://www.solarsystemscope.com/textures/`) | **CC BY 4.0** |

The former LGM map (`EarthLGM.png`, found on a website and modified; no
recorded source) is removed; the atlas's 21-ka map takes its place.

### The Moon's, Mercury's and Saturn's tiers — `public/textures/{moon,mercury,saturn}/` (plan 27 step F)

The same form as the Earth's: one `manifest.json` per body written by
`tools/pipeline/build-body-tiers.js` (`npm run build:body-tiers`), checked by
the same gate (`npm run check:surface-tiers`). The boundaries are the
illustration's, chosen inside the published ranges the manifests cite
(Elkins-Tanton et al. 2011 and Hiesinger et al. 2011 for the Moon, Marchi et
al. 2013 for Mercury, Kempf et al. 2023 / Iess et al. 2019 / Hyodo et al. 2024
for the rings' age band); the model does not model surfaces.

| rasters | source | licence |
|---|---|---|
| 2 maps, `mars/derived/*.webp` (the Hesperian sea below the Deuteronilus shoreline, the Noachian ocean below the Arabia shoreline — plan 27's Mars item) | DERIVED by the script from `public/Mars.jpg` and the MOLA MEGDR 4 pixel/degree topography (`megt90n000cb.img`, NASA PDS Geosciences Node — public domain; fetched into `data/.cache/mola/`, gitignored, sha256-pinned in the script and the manifest; Smith et al. 2001): a depth-shaded sea filled below each contour, the polar caps kept; the shorelines are Carr & Head 2003's levels, a CONTESTED reading said so in the labels (Di Achille & Hynek 2010 for the deltas) | **CC BY 4.0** (derivatives of the Solar System Scope map, attributed); the topography public domain |
| 1 map, `mars/generated/mars-crust.webp` (the pre-Noachian crust) | Generated by the script from seeded 3-D value noise on the sphere — procedural illustration, no third-party content, labelled "illustration" | none needed — generated here |
| 6 maps, `moon/derived/*.webp` (the Moon before Tycho, before Aristarchus and before Copernicus and Kepler — its young ray systems suppressed; the highland crust before the mare flooding; the maria at one third and two thirds of their present darkness) | DERIVED by the script from `public/Moon.jpg` — each ray system the positive band-pass inside a weight around its crater (plan 27 step G2; the ages from Stöffler & Ryder 2001), and from the no-rays map the maria raised toward the highlands' albedo under a blurred low-albedo mask (the measured thresholds are in the script); labelled "illustration" | **CC BY 4.0** (derivatives of the Solar System Scope map, attributed) |
| 2 maps, `moon/generated/moon-magma.webp`, `mercury/generated/mercury-crust.webp` (the lunar magma ocean, Mercury's early crust) | Generated by the script from seeded 3-D value noise on the sphere — procedural illustration, no third-party content, labelled "illustration" | none needed — generated here |
| the present-day maps `public/Moon.jpg`, `public/Mercury.jpg`, `public/Saturn.jpg` and the ring map `public/saturn-rings.png` (hashed by the manifests; the Saturn table only toggles the rings) | Solar System Scope textures (`https://www.solarsystemscope.com/textures/`) | **CC BY 4.0** |

### The Milky Way dome — `public/textures/sky/` (plan 28 §A)

A STATIC manifest (`manifest.json`, no tier table: one map at every epoch) written by
`tools/pipeline/build-sky-dome.js` (`npm run build:sky-dome`), checked by the same gate
(`npm run check:surface-tiers`): the file's hash and the source's licence record.

| file | source and what was done | licence |
|---|---|---|
| 1 map, `derived/milkyway-diffuse.webp` (6000 × 3000) | DERIVED from ESO's 360° Milky Way panorama, eso0932a (ESO/S. Brunier; `https://www.eso.org/public/images/eso0932a/`; the `large` JPEG, 6000 × 3000, sha256 recorded in the manifest; fetched to the gitignored `data/.cache/sky/`) — an equirectangular all-sky image in Galactic coordinates, the Galactic plane along the equator and the Galactic centre at the centre column. **The resolved stars removed** (every pixel clipped to its local background: a 9 × 9 median at half resolution plus 4 % of the range, by a per-pixel minimum; then a Gaussian of σ 0.6 px; WebP quality 88; the recipe is recorded verbatim in the manifest) so that the only resolved stars in the scene are the catalogue's, which move with their proper motions; the unresolved grain and the dust lanes stay — a CHANGE to the licensed work, stated here and in the manifest as CC BY 4.0 requires. The credit line is in the simulator's About › Licence & Credits folder and in NOTICE. | **CC BY 4.0** — `https://www.eso.org/public/copyright/` |

### The Galaxy from outside — `public/textures/galaxy/` (plan 50)

A STATIC manifest (`manifest.json`) written by `tools/pipeline/build-galaxy-disk.js`
(`npm run build:galaxy-disk`), checked by the same gate (`npm run check:surface-tiers`): the
file's hash, and — this map has NO image source — the sha256 of the manifest's own parameter
block, recomputed by the gate, so the cited numbers and their hash cannot be edited apart.

| file | source and what was done | licence |
|---|---|---|
| 1 map, `derived/galaxy-face-on.webp` (2048 × 2048, 30 kpc per side) | GENERATED here: a face-on density map of the Milky Way drawn from published fits, no image copied — the spiral arms are the log-periodic spirals of Reid et al. 2019 (ApJ 885, 131, `https://doi.org/10.3847/1538-4357/ab4a11`, Table 2: for each arm the kink azimuth and radius, the two pitch angles, the width at the kink and the azimuth range of the parallax data; continued past the data at reduced amplitude and faded, as the manifest records); the bulge (angle 27 ± 2°, axis ratio 0.5 ± 0.05, X radius 1.5 ± 0.2 kpc), the long bar (28°–33°, half-length 5.0 ± 0.2 kpc) and the thin disk's scale length (2.6 ± 0.5 kpc) from Bland-Hawthorn & Gerhard 2016 (ARA&A 54, 529, `https://doi.org/10.1146/annurev-astro-081915-023441`, §4.2.1, §4.3, §5.1.3); the Sun's place on it from McMillan 2017's R₀ (the frame's own pair, `@essrt/physics` `sky/galactic-frame`). The contrasts, the dust lanes, the colours and the alpha are rendering choices recorded in the manifest. An ILLUSTRATION, said so in the simulator wherever it is drawn. | the parameters are published measurements, quoted with their sources; the drawing is this repository's own — **AGPL-3.0-or-later** with the repository |

### The nearest galaxies from outside — `public/textures/galaxies/` (plan 51)

A STATIC manifest (`manifest.json`) written by `tools/pipeline/build-local-galaxies.js`
(`npm run build:local-galaxies`), checked by the same gate (`npm run check:surface-tiers`): the
files' hashes and the source's licence record; the objects' cited positions, distances and
extents recorded with their sources.

| file | source and what was done | licence |
|---|---|---|
| 3 cutouts, `derived/{lmc,smc,m31}.webp` (512 × 512 each: the Large and Small Magellanic Clouds, Andromeda) | DERIVED from the dome's own source, ESO's 360° Milky Way panorama eso0932a (ESO/S. Brunier; the same `large` JPEG, the same recorded sha256, the same gitignored cache): for each galaxy a box of its cutout's angular size (16°, 9°, 6°; in x divided by cos b — the panorama is equirectangular in Galactic coordinates, longitude increasing to the left, measured on the three objects) about the object's MEASURED centroid in the panorama (the mosaic sits 2–4° from the ideal mapping away from the plane; the offset is recorded per object in the manifest — plan 52 Part A, after the formula-centred box had missed Andromeda), the dome's star-removal recipe verbatim, the box resampled to a square, a Gaussian blur, the sky background (each channel's median) subtracted, a radial feather in the alpha — a CHANGE to the licensed work, stated here and in the manifest as CC BY 4.0 requires. Triangulum was measured (3 of 255 above the sky) and is not cut. The scene places each as a flat plane at its cited distance along its cited direction (LMC 49.59 kpc, Pietrzyński et al. 2019, Nature 567, 200; SMC 62.44 kpc, Graczyk et al. 2020, ApJ 904, 13; M31 761 kpc, Li et al. 2021, ApJ 920, 84) facing the Sun, cross-faded with its copy on the dome, Andromeda with a rendering gain of 3 recorded in the manifest. An ILLUSTRATION: a photograph placed at a distance, said so in the simulator. The credit line is in the About › Licence & Credits folder and in NOTICE. | **CC BY 4.0** — `https://www.eso.org/public/copyright/` |

### The Galaxy's companions — `public/input/galactic-companions.json` (plan 52)

GENERATED by `tools/pipeline/import-galactic-companions.js` (`npm run import:galactic-companions`);
its `_meta` block carries the source, the release tag, each file's url, sha256 and size, the
licence, the citation, the counts and the skipped rows; the sources are fetched to the gitignored
`data/.cache/galaxies/`; the gate `tools/verify/galactic-companions.js` checks the record, the
hashes where the cache is present, the counts, the ranges, every (l, b) by a second route and
three literature anchors.

| source | what is taken | licence |
|---|---|---|
| the Local Volume Database, release v1.1.3 — Pace, A. B. 2025, OJAp 8, 142, `https://doi.org/10.33232/001c.144146`, `https://github.com/apace7/local_volume_database`: `data/dwarf_mw.csv`, `data/gc_harris.csv`, `data/gc_mw_new.csv` | every confirmed Milky Way dwarf galaxy (the LMC's satellites included) and globular cluster with a distance modulus — 68 and 205: RA/Dec (J2000), the half-light radius, the distance modulus with its reference, the apparent V magnitude. DERIVED here and nothing else: (l, b) through the frame's own triad (`@essrt/physics` `sky/galactic-frame`), d = 10^(μ/5 + 1), r_h = d·tan(r_h′), M_V = m_V − μ. Drawn by the simulator from outside the Galaxy as soft markers sized by r_h at their measured directions and distances — a map of measured positions, not a photograph, said so in the sky notice; the Clouds are drawn once, as the panorama's cutouts. | **CC0 1.0** — `https://github.com/apace7/local_volume_database/blob/main/LICENSE` |

### The ancient-eclipse candidates — `public/input/ancient-eclipse-candidates.json` (plan 80 A)

Hand-assembled: the disputed solar eclipses before the ΔT record, each at the date, site and claim its
PROPOSER published, and the control records with recorded totality at a known site inside the record,
transcribed with full citation in each row (`proposer`, `citation`). Published dates, coordinates and
readings are facts, reproduced with citation; the model's readings are NOT stored here — they are the
record `data/ancient-eclipse-adjudication.json` of `tools/verify/ancient-eclipse-adjudication.js`
(generator class), which declares this file as an input. A row is never a date searched for by the
model, and a legendary eclipse without a dated text or layer is out (plan 80 R80-3, R80-4).

| source | what is taken | licence |
|---|---|---|
| the proposers' publications named in each row (Sawyer & Stephenson 1970; de Jong & van Soldt 1989; Huber 2001; Pankenier; Baikouzis & Magnasco 2008, PNAS 105, 8823; Stephenson 1997, *Historical Eclipses and Earth's Rotation*; Stephenson, Morrison & Hohenkerk 2016) | the proposed Julian date, the site's name and coordinates, the kind the proposer asserts | scientific facts reproduced with citation; no third-party text or table is copied |

### The dated count-bracket sections — `public/input/mu-count-brackets.json` (plan 80 B)

Hand-assembled: every published stratigraphic section with an integer count of long-eccentricity
(405-kyr) cycles bracketed by two radiometric horizons, each row the source's own horizon ages with
their stated 2σ, the authors' count and its stated ambiguity, transcribed with full citation
(`citation`). Published ages and counts are facts, reproduced with citation; the inversion to the
Sun's mass is the model's and its readings are NOT stored here — they are the record
`data/mu-count-brackets.json` of `tools/verify/mu-count-brackets.js` (generator class), which
declares this file as an input.

| source | what is taken | licence |
|---|---|---|
| the sources named in each row (Lantink et al. 2024, SAJG 127, 325, and the sections the literature pass of plan 80 B confirmed) | the two horizons' ages and 2σ, the cycle count and its ambiguity | scientific facts reproduced with citation; no third-party table is copied |

### Zhou et al. 2024's Table S3 — `public/input/zhou2024-table-s3.json` (plan 85)

Transcribed from the Supplementary Materials of Zhou, Wu, Hinnov, Fang, Zhang, Yang & Shi 2024 (Science
Advances 10, eadn7674, doi:10.1126/sciadv.adn7674, CC BY-NC 4.0; figshare doi:10.6084/m9.figshare.24910674):
Table S3's 26 rows — the compiled cyclostratigraphic sections with their precession constant, Earth–Moon
distance, day length and obliquity through the AstroGeo calculator, each row's method letter (A measured, B/C/D
back-converted or thin), the cell the source published (the table's bold) and the source — as facts with the
citation; the PDF stays out of the repository. The model's readings are NOT stored here — they are the record
`data/precambrian-k-record.json` of `tools/verify/precambrian-k-record.js` (generator class), which declares this
file; the method-A rows not already held enter `data/paleo-validation-anchors.json` as leg-1 tests (source
`zhou2024tableS3`).

### The Hongshuizhuang core's raw proxies — the owner's copy, out of the repository (plan 84)

Cheng, D. et al. (2020), data for "An astronomically calibrated stratigraphy of the Mesoproterozoic Hongshuizhuang
Formation, North China", Mendeley Data v1, doi:10.17632/dtvn4nwfxy.1 — CC BY-NC 3.0. The XRF element counts against
depth of the YuanJi-2 core (1,584 samples, 456–580 m). A right to USE, not to redistribute under this repository's
licence: the file sits gitignored under `data/Data for An astronomically calibrated stratigraphy/`, and what the
repository holds is the DERIVED reading — `data/hongshuizhuang-core-spectrum.json`, written by
`scripts/hongshuizhuang_core_spectrum.py` from the file named by its byte hash: the shared spectral lines of the
obliquity–precession band and their ratios, with the citation. The prediction it is judged against
(`data/hongshuizhuang-core-prediction.json`) was committed before the first read. Zhou et al. 2024's main text (the
owner's copy, CC BY-NC 4.0) sits beside it, also gitignored; its open text is cited on the compilation input.

### The Precambrian day-length compilation — `public/input/mk2023-lod-compilation.json` (plan 81)

Transcribed from Mitchell & Kirscher 2023's Extended Data Table 1 (Nature Geoscience 16, 567–569,
doi:10.1038/s41561-023-01202-6, CC-BY 4.0): the 22 constraints with age, unit, day length, the uncertainty
as printed (null where none), the method class and the reference as printed; the referee's own change
points, stall value and resampling default in `_meta`. The model's readings are NOT stored here — they
are the record `data/lod-stall-shapes.json` of `tools/verify/lod-stall-shapes.js` (generator class),
which declares this file as an input. Plan 83 (2027-01-01) added `_reduction` notes on the Mesoproterozoic
rows — what each source measured, how it became a day and the σ convention, read from the open texts
(Zhou et al. 2024 and Meyers & Malinverno 2018 open; Cheng et al. 2020 and Liu et al. 2022 closed, their
abstracts only) — and a `_readNote` in `_meta` with the compilation's own rule; the rows' numbers are the
referee's as printed, and the underscore-prefixed keys sit outside the record's fingerprint.

| source | what is taken | licence |
|---|---|---|
| Mitchell, R. N. & Kirscher, U. (2023), Nature Geoscience 16, 567–569, Extended Data Table 1 | the 22 rows' ages, day lengths, uncertainties, method classes and references, and the text's change points and resonance band | **CC BY 4.0** (the article's licence) — a table of published measurements reproduced with attribution |

### The bright-star catalogue — `public/input/stars.json`, `public/input/constellations.json` (plan 28 §B)

Both GENERATED by `tools/pipeline/import-star-catalogue.js` (`npm run import:stars`); their
`_meta` blocks carry the sources, their CANONICAL sha256 (the data rows sorted, comment and
date lines dropped — a TAP result's row order and a VizieR file's header date are not the
data), the cuts and the counts; the sources are fetched to the gitignored `data/.cache/stars/`;
the gate `tools/verify/star-catalogue.js` checks the files, the counts and the referee record
`data/star-motion-reference.json` (self-describing: its `inputs` block names the catalogue's
sha256; written by `scripts/star_motion_reference.py --write`).

| source | what is taken | licence |
|---|---|---|
| Hipparcos, the New Reduction (van Leeuwen 2007, A&A 474, 653) joined with the Hipparcos Catalogue (ESA 1997, SP-1200), as hosted by ESA's Gaia archive (`public.hipparcos_newreduction`, `public.hipparcos`; the ADQL query is recorded in the manifest) | the astrometry at J1991.25 (ICRS position, parallax, proper motions and their errors), Hp, V, B−V, HD, spectral type — to V ≤ 8.0 (41,394 stars; 8,870 to V 6.5) | ESA — free use with citation |
| Gaia DR3 (Gaia Collaboration 2023, A&A 674, A1; Katz et al. 2023) — `gaiadr3.gaia_source` through `gaiadr3.hipparcos2_best_neighbour` | radial velocities with their errors (used where the error ≤ 5 km/s: 27,453 stars) | **CC BY-SA 3.0 IGO** (ESA/Gaia/DPAC) — attribution in NOTICE and the About folder |
| Gaia DR3 (the same release) — `gaiadr3.gaia_source` within 1.5 kpc with a radial velocity, joined to `gaiadr3.hipparcos2_best_neighbour`: the BRIGHT superset (brighter than M_G 2; the 64-chunk query recorded in `public/input/stars-gaia.json`) and the FAINT one (M_G 2–5, pre-filtered server-side by the straight line's closest approach; 809,928 rows, recorded under `sourceFaint`; the faint background complete to about ±20 Myr), both fetched by `tools/pipeline/fetch-gaia-neighbours.js` — anonymously in chunks on `random_index` each verified against the archive's COUNT, or as one asynchronous job under a registered archive account (the faint set), its rows ≡ the COUNT (plan 28 §D and its follow-up: the stars that ARRIVE) | the six-dimensional astrometry at J2016.0 (position, parallax, proper motions, radial velocity), G and BP−RP, for the stars that ever reach V 8 within ±50 Myr on their Galactic orbits — `public/input/stars-gaia.bin` + `.json`, written by `tools/pipeline/import-gaia-neighbours.js` (the supersets cached at `data/.cache/stars/gaia-neighbours.csv` and `gaia-neighbours-faint.csv`, gitignored, pinned by canonical sha256) | **CC BY-SA 3.0 IGO** (ESA/Gaia/DPAC) — attribution in NOTICE and the About folder |
| Pulkovo compilation of radial velocities (Gontcharov 2006, Astron. Lett. 32, 759; VizieR III/252, via the CfA mirror) | radial velocities where Gaia has none (7,402 stars) | VizieR — free use with citation |
| Roman 1987, "Identification of a constellation from a position" (PASP 99, 695) — VizieR VI/42 `data`, via the CfA mirror: the 357 B1875 boxes of the IAU boundaries (Delporte 1930), the lookup astropy's get_constellation runs | `public/input/constellation-boundaries.json`, written by `tools/pipeline/import-constellation-boundaries.js` (the source cached at `data/.cache/stars/roman1987-vi42.tsv`, gitignored, pinned by canonical sha256) — the zodiac band of date (plan 28 §F2) | VizieR — free use with citation |
| `zodiac-boundary-reference.json` — the zodiac band of date's referee record: per epoch the scene's ecliptic of date (its pole and equinox, equatorial J2000), the one home's crossings, samples and straddle points, and astropy's `get_constellation` answers (plan 28 §F2) | GENERATED by `tools/pipeline/record-zodiac-boundaries.mjs --write` (the built scene, headless) and `scripts/zodiac_boundary_reference.py --write` (astropy); read by `tools/verify/star-catalogue.js` | the model's own + astropy's (BSD) answers |
| `star-encounter-reference.json` — Gliese 710's Gaia DR3 row (source_id 4270814637616488064; the query recorded in the file) and its published closest approach to the Sun (Bailer-Jones et al. 2018, A&A 616, A37: 1.281 Myr / 0.0676 pc on DR2; de la Fuente Marcos & de la Fuente Marcos 2022 on EDR3: 1.29 / 0.0636), the orbit model's own value pinned beside them (plan 28 §D) | the physical referee of the stars' Galactic orbits — hand-written, no generator | the Gaia row CC BY-SA 3.0 IGO (ESA/Gaia/DPAC); the published values cited |
| The Bright Star Catalogue, 5th revised ed. (Hoffleit & Warren 1991; VizieR V/50, via the CfA mirror) | the HR numbers and the Bayer/Flamsteed designations, matched by HD (8,982 stars) | public domain |
| IAU Catalog of Star Names (the WGSN; the maintainer's copy at `https://www.pas.rochester.edu/~emamajek/WGSN/IAU-CSN.txt`, the official list at `https://www.iau.org/public/themes/naming_stars/`) | the proper names, matched by HIP (367 of 451) | **CC BY 4.0** (IAU) |
| the former `constellations.json` stroke list (the Yale/Stellarium-derived J2000 vertices, kept under `_legacy`) | re-keyed to HIP ids: every vertex matched to the nearest naked-eye catalogue star within 1° | as before (Yale BSC, public domain) |

### The gazetteer — `public/input/cities.json` (plan 66 C)

GENERATED by `tools/pipeline/import-cities.js` (`npm run import:cities`); its `_meta` block carries
the source, the dump's url, sha256 and size (PINNED — the dump is refreshed daily at the source; a
changed file fails the pin, re-pin deliberately with `--fetch`), the licence, the population cut and
the counts; the zip is fetched to the gitignored `data/.cache/cities/`. The "Rise & set at a place"
panel searches it by name, names a map click after its nearest city, and takes the city's IANA zone
for the civil clock of date; the browser gate `test/browser/rise-set-panel.test.mjs` recomputes the
nearest city from the same rows. Attribution on the panel: "Cities: GeoNames (CC BY 4.0)".

| source | what is taken | licence |
|---|---|---|
| GeoNames (`https://www.geonames.org`), the `cities15000.zip` dump (`https://download.geonames.org/export/dump/cities15000.zip`, fetched 2026-12-13) | every populated place of 15,000 people or more: name, country code, latitude and longitude to 1e-3°, population, IANA time zone (34,233 places, 322 zones); alternate names, admin codes and elevation left out | CC BY 4.0 (`https://creativecommons.org/licenses/by/4.0/`) — redistribution with attribution permitted |

### The planet test dates — `public/input/planet-test-dates.json` (plan 63 D)

TRANSCRIBED, not generated: 1,255 rows of event dates (Julian Day) with a reference
position, read by the Reports panel's planet position report (`generatePlanetReport` in
`src/script.js`, loaded on the first report) and exported with tier metadata to
`data/reference-data.json` by `tools/pipeline/export-reference-data.js`. The file's
`_fields` block names every field, its `_sources` block every catalogue. What is taken
from each source is a FACT — an event's date and the body's position at it — and no text,
table layout or commentary is reproduced; the compilation and the tier/weight annotation
are this repository's own.

| source | what is taken | basis |
|---|---|---|
| NASA GSFC transit catalogs (Mercury, Venus; `https://eclipse.gsfc.nasa.gov/transit/catalog/`) | the transit dates and the declination at each | US government work, public domain |
| `https://stjerneskinn.com/mars-at-opposition.htm` (Jean Meeus's tables), `https://www.nakedeyeplanets.com/mars-oppositions.htm` | the Mars opposition dates and declinations | no stated licence; computed event dates and positions (facts), transcribed |
| Tycho Brahe, *Opera Omnia* vols. 10 & 13 (Dreyer ed.), the Mars declinations 1582–1600 as digitized by Wayne Pafko (2000) | 580 observed declinations | the observations are public domain; the digitization is used as a transcription of them |
| `https://astropixels.com/ephemeris/planets/` (JPL DE405), `https://www.astropro.com/features/tables/geo/ju-sa/ju000sa.html`, Wikipedia *Great conjunction* | the Jupiter–Saturn conjunction dates and the ecliptic longitude at each | no stated licence (astropixels, astropro) / CC BY-SA 4.0 (Wikipedia); computed event dates and positions (facts), transcribed |
| Wikipedia *List of mutual planetary eclipses*, `https://www.projectpluto.com/mut_pln.htm`, `https://www.bogan.ca/astro/occultations/occltlst.htm` | the mutual occultation dates and the companion body | CC BY-SA 4.0 (Wikipedia) / no stated licence (projectpluto, bogan); computed event dates (facts), transcribed |
| JPL Horizons (`https://ssd.jpl.nasa.gov/horizons/`) | the degree-valued `ra` fields, added through `data/reference-data.json` (`tools/pipeline/enrich-with-jpl.js`, `add-jpl-reference-points.js`) | US government work, public domain |

---

## Tracked — no explicit licence, retained on a documented basis

One dataset, and the source attaches no terms to it at all. Retained because the
practical basis is strong — but the absence of a written grant is recorded here
rather than glossed over.

| file | source | basis for retention |
|---|---|---|
| `la2004-earth-51myr-back.asc` | Laskar et al. (2004), IMCCE. Nominal solution, −51 Myr to 0; columns match `INSOLN.LA2004.BTL.ASC` (time in kyr from J2000, eccentricity, obliquity in rad, longitude of perihelion in rad) | The IMCCE README for the LA2004 files states **no terms of use, licence or citation requirement** of any kind. IMCCE publishes them for open download and they are universally redistributed in the paleoclimate literature. Astronomical solution data is factual output rather than creative expression. |

**"No stated licence" is not the same as "public domain",** and writing down which
one is being relied on is the point of this section. If it ever needs to be
unambiguous — a journal requirement, or commercial use — a short written
confirmation from IMCCE would settle it.

The ELP-2000/82B files under `lunar-series/` sit in the same position and are
noted there rather than duplicated here.

---

## Not tracked — use permitted, redistribution not

Present locally, gitignored, **not** shipped. Both are freely downloadable; what
we lack is the right to ship a copy.

### SILSO sunspot numbers — CC BY-NC 4.0

    data/silso-monthly-sunspot.csv

WDC-SILSO, Royal Observatory of Belgium, Brussels.
International Sunspot Number (SN) Version 2, DOI 10.24414/qnza-ac80 (CC-BY-NC).

The **NC** term is the problem. This repository is AGPL-3.0, which grants every
downstream user the right to use the software commercially. We cannot pass on a
right to the bundled data that we do not hold, so shipping a CC BY-NC dataset
inside an AGPL repository is contradictory even where our own use is
non-commercial.

Download: <https://www.sidc.be/SILSO/datafiles> — monthly mean total sunspot
number, CSV. Save to the path above.

Formerly used by the comb-era solar lattice test (its script and derived
result were deleted at plan 09 step 7e); the download path stays for any
future reader.

### Snyder (2016) source data — © Springer Nature

    data/Snyder 2016-Paleoceanography-Full Data Set.xlsx
    data/Snyder_Data_Figures/                              (11 files, 20.6 MB)

Snyder, C. W. (2016), *Evolution of global temperature over the past two million
years*, Nature **538**, 226–228, doi:10.1038/nature19798.

The article is subscription-access, so the supplementary source data is not
released under an open licence. Availability from the author's website is not a
grant of redistribution rights.

Download: <http://carolynsnyder.com/publications.php>. Preserve the filenames
above.

Used by `scripts/climate_ecs_boron.py`, `climate_ecs_cross_proxy.py`,
`climate_ecs_full_forcing.py`, `climate_ecs_monte_carlo.py`,
`climate_ecs_per_regime.py`, `climate_ecs_snyder.py`, `climate_ecs_tight.py`.

---

## Removed as unused

`rahmstorf-2015-amoc-index.txt` (AMOC index, Rahmstorf et al. 2015) was
downloaded but never referenced by any script or document. Removed from the
repository rather than resolved: there is no reason to hold rights to a file
nothing uses. It remains on local disk.

## Maintenance

Adding a dataset to `data/` means adding a row here first. If the redistribution
right is unclear, gitignore it and write the download step — that costs a
reviewer one command and costs us nothing.
