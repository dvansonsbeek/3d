#!/usr/bin/env node
/**
 * check-package-bumps — a published package's source may not be newer than its version.
 *
 * WHY THIS EXISTS
 *   npm versions are immutable and a publish reads origin, so the version number is the ONLY
 *   thing that tells a consumer which source it holds. Plan 74 B–G changed packages/physics/src
 *   (an added helper, a comment, a module's new import, an embedded artifact's DATA) while only
 *   @essrt/model-values shipped: npm's 33.0.0 stopped being this repository's physics at 33.0.0,
 *   `pnpm update` could not close the gap (nothing newer to fetch), and the website rendered
 *   values computed by code it did not have. The gitHead rule (a registry change is pushed before
 *   its publish is asked for) has this complement: a package whose source moved needs its bump
 *   before the next publish.
 *
 * WHAT IT CATCHES
 *   For every PUBLISHED package: the last commit that changed the package's `"version"` line must
 *   be the same as, or a descendant of, the last commit that touched the package's shipped
 *   source. Uncommitted shipped-source edits beside an unchanged version line FAIL too — a comment
 *   is source for npm, and committing that state makes the stale version one commit later. A bump
 *   pending in the working tree is a warning (judged at its commit). A shallow repository is
 *   refused: with one grafted commit every version reads covered, so the gate would be blind.
 *
 *   node tools/check-package-bumps.mjs            check (exit 1 on a stale version, a dirty source
 *                                                   without its bump, or a shallow repository)
 *   ESSRT_BUMP_PLANT=1 node tools/check-package-bumps.mjs   the fail-proof: one package's source
 *                                                   pretended newer than its version (bypassed while
 *                                                   that package's bump is pending, by the rule above)
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');

/** The packages that ship to npm and the paths their tarballs carry (package.json `files`). */
const PUBLISHED = [
  { name: '@essrt/physics', dir: 'packages/physics', shipped: ['packages/physics/src', 'packages/physics/types', 'packages/physics/README.md'] },
  { name: '@essrt/model-values', dir: 'packages/model-values', shipped: ['packages/model-values/src', 'packages/model-values/README.md'] },
];

/** @param {string[]} args @returns {string} */
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

const failures = [];
const warnings = [];
// The gate reads commit history: in a SHALLOW clone every file is an addition of the one grafted commit,
// so the version line's commit and the source's commit coincide and every package reads covered — the
// gate is blind, not green. The runner's default checkout is depth 1 (ci.yml sets fetch-depth 0 for
// the chain's job since plan 77 A); a shallow repository is refused, never passed.
if (git('rev-parse', '--is-shallow-repository') === 'true') {
  console.error('✗ check-package-bumps: a shallow repository has no history to judge — fetch the full history (fetch-depth: 0)');
  process.exit(1);
}
for (const pkg of PUBLISHED) {
  const pkgJson = join(pkg.dir, 'package.json');
  const version = JSON.parse(readFileSync(join(ROOT, pkgJson), 'utf8')).version;
  // a bump pending in the working tree: the commit that carries it will be judged then — a warning now
  let headVersion = null;
  try { headVersion = JSON.parse(git('show', `HEAD:${pkgJson}`)).version; } catch { headVersion = null; }
  if (headVersion !== null && headVersion !== version) { warnings.push(`${pkg.name}: bump ${headVersion} → ${version} pending in the working tree — commit it with the source it covers`); continue; }
  // the last commit whose diff added this exact version line
  const versionCommit = git('log', '-1', '--format=%H', '-S', `"version": "${version}"`, '--', pkgJson);
  const sourceCommit = git('log', '-1', '--format=%H', '--', ...pkg.shipped);
  if (!versionCommit) { failures.push(`${pkg.name}: no commit sets version ${version} in ${pkgJson} — the line was edited by hand`); continue; }
  const planted = process.env.ESSRT_BUMP_PLANT === '1' && pkg === PUBLISHED[0];
  let versionCoversSource = true;
  if (sourceCommit && sourceCommit !== versionCommit) {
    try { git('merge-base', '--is-ancestor', sourceCommit, versionCommit); } catch { versionCoversSource = false; }
  }
  if (planted) versionCoversSource = false;
  if (!versionCoversSource) {
    failures.push(
      `${pkg.name} ${version}: the shipped source moved AFTER the version was set\n` +
      `    version line: ${versionCommit.slice(0, 8)}   source: ${(planted ? 'PLANTED' : sourceCommit).slice(0, 8)}\n` +
      '    bump the version (and the model label if a published value moved) before the next publish — npm\'s copy of this version is already a different source',
    );
  }
  // Uncommitted shipped-source edits beside an unchanged version line FAIL: committing that state is
  // exactly the stale version this gate exists to catch, one commit later (plan 76 E's comment edit in
  // planet-elements-of-date.js passed a 40/40 chain as a warning and failed the next chain as a stale
  // 34.0.0 — a warning inside a green chain is unread; plan 77 A).
  const dirty = git('status', '--porcelain', '--', ...pkg.shipped);
  const versionDirty = git('status', '--porcelain', '--', pkgJson);
  if (dirty && !versionDirty) failures.push(`${pkg.name} ${version}: uncommitted shipped-source edits with the version line unchanged — bump in the same commit (npm's copy of ${version} would be a different source)`);
}

const label = 'check-package-bumps (a published package\'s version covers its source)';
for (const w of warnings) console.warn(`  ⚠ ${w}`);
if (failures.length) {
  console.error(`\n✗ ${label} — ${failures.length} stale version(s)\n`);
  for (const f of failures) console.error(`  ${f}\n`);
  process.exit(1);
}
console.log(`✓ ${label}: ${PUBLISHED.map((p) => p.name).join(', ')} — each version's commit covers its shipped source`);
