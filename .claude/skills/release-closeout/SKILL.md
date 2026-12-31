---
name: release-closeout
description: Use when a 3d change is ready to leave the machine — a commit on a green chain that the owner will push, a package bump, a publish, the website's repin, macros, PDF, stamps and figures, the TODO's head. The one procedure, each step with the check that proves it; built from four publishes that went out stale (32.4.1, 32.10.0, 32.11.0, 35.1.0) and the lessons of the 2026-12 releases.
---

# Release close-out

The order matters because every step reads the one before it: the embed before the records, the push before the publish, the repin before the export. Each step names its check; a step without its check is not done.

## 1. Before the commit (3d)

1. **The version pair.** A structural change (a law's form, a structural list, a J2000 value) is a MAJOR of `public/input/model-version.json`; a refit a MINOR. Its `_v<N>Note` names what moved and why, every number from a record. `packages/physics` and `packages/model-values` carry `essrt.modelVersion` ≡ the label — `tools/verify/version-pinning.js` fails otherwise.
2. **The package bumps**, by what changed: a factory's required inputs or a removed export is a physics MAJOR; a removed registry key is a model-values MAJOR; moved values a MINOR; a comment-only source move still needs a PATCH (`check:package-bumps` fails a dirty shipped source without its bump — a warning in a green chain is unread, §1.70).
3. **Bump and write in ONE command**: edit the model-values version, then `npm run values:package:write` (the package stamps the model version it carries — written before the bump it reads the old label), then `npm run constants:generate` (the version module), then the READMEs (`node tools/docs/render-package-readmes.mjs --write`) and the docs writers the dry run recites (`docs:values:write`, `docs:tables:write`, `docs:calcmap:write`, `docs:doc99:write`, `docs:doc92:write`, `render-doc112-tables.mjs --write`, `render-doc103-tables.mjs --write`, `stamp-frontmatter.mjs --write`), then `docs:doc113:write` and `node tools/types/emit-physics-types.mjs --write` when the model's surface moved.
4. **The gates**: `npm run regen:cascade` reads 0 stale; `npm run check` 41/41; `npm run test:browser` when `src/`, `test/browser/` or any artifact the goldens read moved — never beside the chain. A re-recorded fixture or golden names its ONE cause in the commit.
5. **Commit** on the green chain (message via a file, `git commit -F`; the trailer the session names). Do not push: `git push` asks, and the owner's word is the gate.

## 2. The push and the publish (the owner)

6. The owner pushes. "Deployed" is read off `gh run list --workflow check` (filter by WORKFLOW — a Dependabot run carries the same sha); `gh run watch` exits on a queued transition, so poll `gh run view --json status` until `completed`. The deploy job compares the live site with the tested build by hash.
7. **Publish ONLY after the push is confirmed on origin** (`git rev-parse origin/main` ≡ the commit). The stale-publish class: a publish cut from a checkout behind the push carries the previous content under the new version, and npm versions are immutable.
8. **Verify every publish twice**: `npm view <pkg>@<v> gitHead` ≡ the pushed commit, AND `npm pack <pkg>@<v>` into scratch with `diff -rq` of the tarball's `src`/`types` against the repository (the physics package's `src/reference` is outside its `files` field by design). A gitHead check alone missed one stale publish.

## 3. The website (hu — edits only; the owner commits)

9. **Repin** with the package manager's own command (`pnpm add @essrt/physics@^<v> @essrt/model-values@^<v>`; `pnpm update` cannot cross a major), then prove the installed copy ≡ 3d (`diff -rq node_modules/@essrt/physics/src packages/physics/src`, the registry JSON byte-identical).
10. **Macros**: `npx tsx docs/paper/generate-tex-values.ts`; count the moved and removed macros in `git diff --stat docs/paper/model-values.tex`; a removed macro must have no reader (`grep -rn '\\Mv<Name>' docs/paper/*.tex` outside the macro file).
11. **Stamps**: from 3d, `HOLISTIC_ROOT=<hu> node tools/docs/stamp-frontmatter.mjs --write --holistic`; confirm with `grep -rhn "^modelVersion\|^coefficients" src/content/en | sort | uniq -c` — one value each over the 34 pages.
12. **The PDF**: hu's `build-papers` command — the `find … -delete` of the eps conversions, two `pdflatex` passes, `check-column-fill.py`; accept 0 errors, 0 overfull, 0 undefined, the page count and underfull count against the previous build; copy to `public/img/Expanding_Solar_System_Resonance_Theory.pdf` (never the frozen `… - v5.pdf`).
13. **Figures**: repin THEN export — from 3d, `ESSRT_SITE_DIR=<hu> npm run figures:export -- manifest=<hu>/docs/figures.json`; then hu `pnpm run check:figures` (every entry stamped against the installed identity).
14. **hu gates**: `check:content`, `check:claims` (direction words and ratio words about registry numbers are claims it judges), `check:frozen`, `check:figures`; `npx tsc --noEmit`.
15. **The TODO's Repo-state bullet**: the pushed head first, labelled PUSHED until its run is green and DEPLOYED with the run number after; "Before it" the previous head; the publishes, the repin and the hu work in its clause; then `pnpm run check:plans` (a state word within ~48 characters of ANY 8-hex hash is attributed to that hash — keep "deployed/pushed" out of a neighbouring clause).
16. Report: the one commit pushed, what moved and why, what the owner publishes, what hu holds uncommitted.

## The checks that are not optional

- A number quoted anywhere comes from the instrument that made it (§1.54); none is typed.
- A worktree is removed only after its merge is pushed and green; a `remove`, never a checkout over a dirty tree.
- The cascade's dry run is read before `-- --run`, and its price is read, never remembered.
