#!/usr/bin/env node
/**
 * Run an npm script across every workspace package.
 *
 * npm's own `--workspaces` flag fails outright when there are none, which would
 * break CI on an empty monorepo and on any branch that removes the last package.
 * An empty repo has nothing to check, and that is a pass, not an error.
 */
import { readdir, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const script = process.argv[2];
if (!script) {
  console.error('Usage: node scripts/workspaces.js <npm-script>');
  process.exit(1);
}

const entries = await readdir(join(root, 'packages'), { withFileTypes: true }).catch(() => []);
const packages = [];
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  try {
    await access(join(root, 'packages', entry.name, 'package.json'));
    packages.push(entry.name);
  } catch {
    /* not a package */
  }
}

if (!packages.length) {
  console.log(`No packages yet — nothing to ${script}.`);
  process.exit(0);
}

let failed = 0;
for (const pkg of packages) {
  console.log(`\n--- ${pkg}: npm run ${script} ---`);
  const result = spawnSync('npm', ['run', script, '--workspace', pkg, '--if-present'], {
    cwd: root,
    stdio: 'inherit',
  });
  if (result.status !== 0) failed++;
}

if (failed) {
  console.error(`\n${failed} of ${packages.length} package(s) failed.`);
  process.exit(1);
}
console.log(`\nAll ${packages.length} package(s) passed.`);
