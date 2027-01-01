# Expanding Solar System Resonance Theory (ESSRT) — simulator

Model and 3D simulator implementing the Expanding Solar System Resonance
Theory (ESSRT) — the planets' motion, Earth's precession and timekeeping,
eclipses and the climate record in one chain, from the historical record to
geological time. The model is analytic and parametric, certified across
±500 Myr (every gate, the API); the simulator navigates from the Earth–Moon
genesis (the cited history's end, 4.43 Ga) to +1 Gyr, where beyond ±500 Myr
the deep quantities are reproducible, not converged, and the obliquity is a
band. [Preprint](https://doi.org/10.21203/rs.3.rs-8758810/v5) ·
[Live demo](https://3d.holisticuniverse.com)

**`npm run check` is the enforced gate chain** — the ONE list `check:steps` in
`package.json`, run in parallel by `tools/run-check.mjs` (serially:
`npm run check:steps`); CI runs it plus a headless-browser job, deploys the
browser job's TESTED build to GitHub Pages on green main and reads the live
site back against it; `check:audit` (the shipped dependency set, network) is a
CI step beside the chain. Golden masters live in `packages/fixtures/`;
`tools/verify/` holds gates and generators only (`npm run test:verify:list`).

**This file carries what the repository cannot tell you; the numbers live in
[doc 111](docs/111-measured-traps-and-gate-origins.md)** — §1 opens with the
measured rules, one line each, and §1.n carries each rule's measurement, case
and the gate it became; §2 the browser tier's gates and their plants; §3 the
falsification criterion's long form. [Doc 109 §23](docs/109-model-nbody-engine.md)
records the planet-channel and era-device retirements. A rule and its
measurement move together.

---

## Hard rules

**Editing.** Repository files change through the Edit and Write tools only — a
PreToolUse hook denies shell edits (`sed -i`, heredocs, `cat >`, inline `node -e`
writes), because an Edit is checkpointed for `/rewind` and reviewable in
`git diff` and a shell edit is neither. Say what changed and why.
`src/script.js` asks first (a permission rule): it is the monolith the browser
goldens guard, and a wrong edit there is expensive to see. Reading, analysis
and regenerating an artifact through its authoritative tool are exempt.

**Two repositories, one owner.** This repository is public (AGPL-3.0); the
website repository `holisticuniverse` is private and its commits and pushes run
on the owner's word — a hook asks before any write to its history. 3d is committed locally on a green chain and
pushed on the owner's word (`git push` asks). A package is published only AFTER
its push is confirmed on origin, and the publish is verified by `gitHead` AND
the tarball's content — four publishes went out from a checkout behind the
push. The `release-closeout` skill carries the whole procedure.

**Worktrees.** Structural work spanning many files or commits — a migration
phase, a refactor that might need abandoning wholesale — runs in a git worktree
(`EnterWorktree`); abandoning is a `remove`, never a checkout over a dirty tree.
A worktree branches from `origin/main`, so uncommitted work does not come with
it — commit first; it holds tracked files only, so the gitignored window CSV,
the ±10-Myr N-body dump and `docs/archive/` are absent inside one (symlink the
dump from main before a cascade, remove the symlink before `check:data`). The
fast-forward is `ExitWorktree keep`, then `git merge --ff-only <branch>` in main.

**No polynomial corrections.** The motion model carries no fitted correction:
the movements are the composed precession clock and the N-body series. Any
future correction stays a BOUNDED harmonic basis on a named physical period.
No T/T²/T³ — they compound at deep time and destroy the bounded-basis property;
a fitted linear slope fixes its fit window and was 41 min wrong at −400 Ma.

**Rate vs point value.** A quantity valid AT A POINT is not valid ACROSS A SPAN:
for a drifting rate, `rectangle = 2 × integral` exactly. Four bugs of this one
class in a single week. The tell is a formula multiplying something by an
elapsed span — check whether the multiplicand is constant (the
`numerical-methods` skill).

**Naming.**

| rule | why |
|---|---|
| Unit always in the name — `…Seconds`, `…Days`, `…Degrees`, `…Radians` | SI days ≠ LOD days |
| `divisor` and `period` are never interchangeable | two engines disagreed: 643,653 s error |
| Epoch parameter is always `year`, always first | argument/scene-state mismatch |
| One verb: `compute*` for derived quantities, `get*` for lookups | — |
| Frame in the name where ambiguous: `Geocentric`, `Ecliptic`, `ICRF`, `OfDate` | Moon frame-convention bugs |
| Epoch-dependent quantities say so: `…AtYear(year)` (the engine year) or `…AtAge(tMa)` (Myr before J2000 = 2000.0, `tMa` the one spelling); a name without either is a J2000 constant | the kinematic/deep-time axis |
| Files `kebab-case`, one exported concept per file | consistent in `tools/` |

**Fitters write the SHIPPED term set, never the greedy search result** — the
greedy pass is a diagnostic. The trap was present in all three fitters and
would silently churn a structural claim for a rounding-level gain. A fitter
reads the EMBED and stamps the JSON, and refuses to write on a stale embed.

**One home.** A formula, a structural list or a constant lives in ONE module
and every twin reads it (`@essrt/physics` `time/calendar`, `math/angles`,
`earth/mass-chain`, `constants/units`, `deltat/deep-time-chain`; `tools/lib/`
re-sources its export names). When a structural set changes, grep for the
LITERAL, not for imports.

**Generate the constants LAST and run the cascade ONCE.** After any input,
fitter or generator change, `npm run regen:cascade` prices the stale set (each
node's measured runtime is in its record; the dry run prints the serial total —
the price of an edit is read, never remembered) and `-- --run` regenerates it in
order with the constants module in its place; never stop a running generator.
After ANY fitter write the constants embed comes before the records. The run
order is recited from the fitters' headers at the moment of running, never from
a note. Fingerprints: a JavaScript source in an `inputs` stamp is hashed by its
TOKENS (a comment edit moves nothing, any literal does); a JSON input by its
CONTENT minus its stamp, its underscore-prefixed keys and the record-only keys;
the version label and the DOI live in their own undeclared module
`constants/version.js`, so a label moves without the physics. A manual node
(a fit) is never planned by propagation — a re-close is a decision.

---

## Before a change, read the rules it touches

Doc 111 §1's one-line rules are the house's measured traps. By what the change
touches:

- an integrand, a cumulative table, a step schedule or an age axis → §1.29,
  §1.31, §1.35–§1.39 and the `numerical-methods` skill;
- a unit, a frame, a clock, a day count or a label → §1.28, §1.34, §1.40,
  §1.51, §1.69 and the `units-and-frames` skill;
- a fit, a coefficient, a tolerance or a referee → §1.1–§1.3, §1.7, §1.23,
  §1.32, §1.45, §1.53, §1.56, §1.57, §1.66 and the `fitting-pipeline` and
  `scientific-validation` skills;
- a record, an artifact, a declaration or a stamp → §1.16, §1.19, §1.24,
  §1.36, §1.64, §1.67, §1.71 and the `provenance-reproducibility` skill;
- a published number or the prose around it → §1.21, §1.54, §1.55, §1.58: a
  number on a surface is RECORDED by the instrument that measures it, and a
  verb or a ratio word about registry numbers is a claim (the website's
  `check:claims` judges both);
- a browser-vs-Node comparison on a deep chain → §1.56: the two runtimes'
  arithmetic differs at the last bit, so a deep cycle count is judged at the
  same INSTANT in the count's grain, never as "the same first event".

Every gate was shown to FAIL on a planted violation; a gate's finding is a
failure or it is nothing (§1.70). Campaign generators REFUSE on divergence —
`--write --rebaseline` is the conscious re-measurement, its cause named in the
commit; a fixture or golden is re-recorded only on ONE named cause, said in the
commit. Never run a generator as a test.

---

## Verification

`npm run check` is the chain (43 members, about two minutes on the 16-core dev
box; each has been shown to fail on a planted violation, the plants per gate in
doc 111 §2). `npm run test:browser` (build, the goldens, `epoch-consistency`,
`test:perf`, `test:transparency`, the `test:snapshot` chain, `dev-build-smoke`;
about three minutes) is the only tier that guards the scene — never beside the
chain. `/gates` runs the model gates. Pick the local gate by what changed:

| changed | local gate |
|---|---|
| `tools/docs/`, `docs/*.md`, the generated table blocks | `npm run check:docs` |
| `tools/lib/`, `packages/physics/` | the full `npm run check` |
| `src/*.js`, `src/style.css`, `test/browser/` | the full `npm run check`, then `npm run test:browser` |
| ANY `public/input/*.json` VALUE, `packages/fitting/`, `tools/constants/` | `npm run regen:cascade -- --run` (the `--` is required), then the full `npm run check` |

A Stop hook runs the fast checks on a dirty tree when a turn ends (lint and
typecheck for code, the vocabulary and freshness gates for docs); it retries on
a failure and yields after three — the chain, the browser tier and the cascade
stay deliberate runs.

**The falsification criterion** (doc 111 §3), three pre-registered legs: (1) the
deep-time scaling split — the axial precession follows the COMPOSED lunisolar
rate on the CITED Earth–Moon history, gated at 1.4 and 2.46 Ga, the deep
obliquity PERIOD the not-yet-discriminated prediction, the cut at 3σ of a
section's published uncertainty; (2) historical-era exactness — the fail-proven
gate suite, where an unexplained improvement fails too and ONE declared scalar
(the GIA-only present J̇₂, a posterior) is informed by the ΔT record while the
eclipse timings stay the tests; (3) two-expansions μ-consistency — the
rock-measured long-eccentricity period tracks 405.6 kyr / μ^1.262 under the
measured solar-mass history.

---

## Skills

`.claude/skills/` holds two sets, both loaded on description match:

- **6 project skills**, each built from measured bugs here: `numerical-methods`,
  `units-and-frames`, `scientific-validation`, `fitting-pipeline`,
  `provenance-reproducibility`, `improvement-evidence`; plus
  `release-closeout`, the push-publish-repin procedure with its checks.
- **25 from `l-gevity-skills`** (MIT, release v5.9.0, pinned by per-file hashes
  in `l-gevity-skills.lock.json`; resynced with upstream's own installer, the
  agent-team adapters left out) — generic architecture judgement, the
  A.L.C.H.E.M.Y. gates; `/alchemy` runs a full pass. Where the two sets
  overlap, the generic one owns the method and the project one carries the
  evidence.

## Key paths

| path | what |
|---|---|
| `src/script.js` | the browser scene + UI over the ONE package model it builds per artifact landing (`_tierModelB()`); the chain, the lunar theory, the one-source movement, the year lengths and the deep calendar are READS of the package's published instances — the browser's own are the geometry, the UI, the fetch lifecycle and the charts. The source map and test hooks: hu's `/simulation-dev-reference` |
| `tools/lib/` | the Node ADAPTER layer: nothing of date is computed here; two bindings are DELIBERATE second instances of a package factory (`deep-time.js`'s counterfactual chain, `deep-orbital-history.js`'s unseated walk the banks are generated on), pinned ≡ the model by `test:adapter-parity`; a record declaring a module here declares it by TOKENS |
| `tools/fit/`, `packages/fitting/` | the fitting pipeline (shims and implementations); `tools/fit/README.md` is its run order |
| `tools/verify/` | gates and generators — every script fails or writes |
| `packages/physics`, `packages/model-values`, `packages/api` | the published @essrt packages and the API/MCP server; `model.js` is a COMPOSER running the slices of `packages/physics/src/model/` in order on one context; the generators hash the composer and every slice (`modelSourceFiles()`), the lunar bank minus the eclipse tier |
| `data/deltaT-4flag-fit.json`, `data/core-mantle-resonator-stage1.json`, `public/input/climate-formula-coefficients.json`, `data/ice-response-fit.json`, `data/gia-rate-posterior.json` | the shipped fitted artifacts, each its fitter's, GOVERNED: stamped, `check:artifacts` fails when their physics moves, a re-close is a by-hand decision; `deltaTStart` ships INSIDE the fit artifact |
| `data/astrogeo22-earth-moon.json` | the CITED Earth–Moon history (Farhat et al. 2022), the model's one deep-time input |
| `public/textures/`, `public/input/stars*`, the sky and galaxy manifests | derived and cited visual inputs, each with a STATIC manifest and licence record under `check:surface-tiers`; `data/PROVENANCE.md` is the rights ledger |
| `docs/` | the numbered docs (`00-readme` the index; `111` the traps, `113` every function of date, generated) |

The simulator at 3d.holisticuniverse.com deploys from every green main push:
the browser job's tested `dist` IS the Pages artifact, and the deploy job
compares the live site with it by hash. "Deployed" is read off `gh run list`,
never off the push. Current state and plans live in the private
`holisticuniverse` repository under `docs/plans/`.

## Licence

AGPL-3.0 (see `LICENSE`). Derivative works must stay open and attributed; if you
run a modified version as a network service you must publish your source. A
commercial licence is available — dennis@sonsbeek.com
