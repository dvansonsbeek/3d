# `tools/explore` — frozen research one-offs

**Status: FROZEN.** Single-purpose investigation scripts kept as the
provenance behind findings that are written up in `docs/` (plan 13 A5 added
the six print-only scripts that used to sit in `tools/verify/`, which now
holds gates and generators only). They are not
production code, not a library, and not maintained. A script stays here
while something names it — a live doc, shipped code citing it as a
derivation's record, a governed artifact's generator or inputs block, or a
script that is itself kept. Everything else moves to the untracked
`archive/` subdirectory (gitignored; git history is the record).

## What that means concretely

- **Nothing imports them.** Measured, not assumed: there are zero
  `require()` / `import` edges from anywhere else in the repo into this
  directory (the generators in `tools/verify/` spawn a few of these as
  labs by path). A few dozen of the scripts require each other; those
  edges stay inside the folder.
- **Exempt from lint, typecheck and CI** by policy (§2e). `eslint.config.mjs`
  ignores every `tools/` entry but `tools/lib/` (the adapter layer, lint- and
  typecheck-covered since plan 74), and the CI chain (`npm run check`) runs no
  script here — the three generators in `tools/verify/` that spawn one by path
  are the only live callers.
- **Read-only against the model.** They consume `tools/lib` and the JSON
  under `public/input/`; they do not define constants and must not be
  edited to. The Python equivalent of that rule is machine-enforced —
  see `tools/check-python-physics.mjs` (§2f).
- **Findings live in `docs/`, not here.** If a result matters, it is written
  up and its numbers land in a tracked `data/*.json`. A script here is the
  working, not the record.

## If you are tempted to change one

Don't fix it — supersede it. These files record what was actually run to
produce a published claim, so editing one silently rewrites history that a
doc already cites. Write the new version in the folder appropriate to its
purpose (`tools/fit`, `packages/`, or `scripts/` for analysis) and let this
one stand.

## If it is ever moved

Build a path-resolvability gate first. Most of the files reach the engine
through `require('../lib/…')`, so a relocation that changes the walk can
resolve a path to the WRONG existing target instead of failing — and
because the directory is exempt from every gate, nothing would report it.
