#!/usr/bin/env node
/**
 * Print the release command for one workspace package. Publishing is done by
 * CI on a git tag, so a release is a tag and nothing else.
 *
 *   npm run release -- openagentmemory 0.1.0
 */
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [pkg, version] = process.argv.slice(2);

if (!pkg || !version) {
  console.error('Usage: npm run release -- <package-dir> <version>');
  process.exit(1);
}

const manifest = JSON.parse(
  await readFile(join(root, 'packages', pkg, 'package.json'), 'utf8'),
);

console.log(`
${manifest.name} ${manifest.version} -> ${version}

  npm version ${version} --workspace ${pkg} --no-git-tag-version
  git commit -am "Release ${manifest.name} ${version}"
  git tag ${pkg}@${version}
  git push && git push --tags

CI publishes on the tag. Nothing is published from a laptop.
`);
