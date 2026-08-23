#!/usr/bin/env node
/**
 * Scaffold a package in this monorepo.
 *
 *   npm run new -- openagentmemory --desc "Durable memory for AI agents"
 *   npm run new -- memory --scoped   ->  @agentpackages/memory
 *
 * Deliberately refuses to create a package with no purpose: an unscoped npm
 * name held with no functional content can be reclaimed by anyone who will
 * actually ship, so a placeholder buys nothing and costs a reputation.
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const flags = {};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) {
    const key = argv[i].slice(2);
    const next = argv[i + 1];
    flags[key] = next && !next.startsWith('--') ? (i++, next) : true;
  } else positional.push(argv[i]);
}

const bare = positional[0];
const desc = flags.desc;

if (!bare || !desc) {
  console.error(`
Usage: npm run new -- <name> --desc "What it does" [--scoped]

  --desc     required. If you cannot say what the package does in one line,
             it is not ready to exist yet.
  --scoped   publish as @agentpackages/<name> instead of an unscoped name.
             Use this while the idea is still forming: the scope is yours
             permanently, so nothing is at risk.
`);
  process.exit(1);
}

if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(bare)) {
  console.error(`"${bare}" must be lowercase-with-hyphens.`);
  process.exit(1);
}

const name = flags.scoped ? `@agentpackages/${bare}` : bare;
const dir = join(root, 'packages', bare);

try {
  await access(dir);
  console.error(`packages/${bare}/ already exists.`);
  process.exit(1);
} catch {
  /* free */
}

// Warn early rather than at publish time.
if (!flags.scoped) {
  const res = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}`);
  if (res.status !== 404) {
    console.error(`"${name}" is already published on npm. Pick another name or use --scoped.`);
    process.exit(1);
  }
  const hyphenated = bare.replace(/([a-z])(agent|skills?|tools?|mcp|kit|hub|memory|context)/g, '$1-$2');
  if (hyphenated !== bare) {
    const alt = await fetch(`https://registry.npmjs.org/${hyphenated}`);
    if (alt.status !== 404) {
      console.error(
        `"${name}" will be REJECTED by npm: it differs from the existing "${hyphenated}"\n` +
        `only by punctuation. Pick another name or use --scoped.`,
      );
      process.exit(1);
    }
  }
}

await mkdir(join(dir, 'src'), { recursive: true });
await mkdir(join(dir, 'test'), { recursive: true });

await writeFile(join(dir, 'package.json'), JSON.stringify({
  name,
  version: '0.0.0',
  description: desc,
  keywords: ['ai-agent', 'agents', 'llm'],
  homepage: `https://github.com/roshaninfordham/agentpackages/tree/main/packages/${bare}#readme`,
  bugs: 'https://github.com/roshaninfordham/agentpackages/issues',
  repository: {
    type: 'git',
    url: 'git+https://github.com/roshaninfordham/agentpackages.git',
    directory: `packages/${bare}`,
  },
  license: 'MIT',
  author: 'Roshan Sharma',
  type: 'module',
  engines: { node: '>=18' },
  main: 'src/index.js',
  types: 'src/index.d.ts',
  exports: { '.': { types: './src/index.d.ts', import: './src/index.js' } },
  files: ['src', 'README.md', 'LICENSE'],
  publishConfig: { access: 'public' },
  scripts: { test: 'node --test test/*.test.js', check: 'npm test' },
}, null, 2) + '\n');

await writeFile(join(dir, 'src/index.js'), `// ${desc}\nexport const version = '0.0.0';\n`);
await writeFile(join(dir, 'src/index.d.ts'), `export const version: string;\n`);
await writeFile(join(dir, 'test/index.test.js'),
  `import { test } from 'node:test';\nimport assert from 'node:assert/strict';\nimport { version } from '../src/index.js';\n\ntest('exports a version', () => {\n  assert.equal(typeof version, 'string');\n});\n`);
await writeFile(join(dir, 'README.md'),
  `# ${name}\n\n${desc}\n\n\`\`\`bash\nnpm install ${name}\n\`\`\`\n\n## Status\n\nEarly. Not published yet.\n\n---\n\nMIT © Roshan Sharma\n`);

console.log(`
Created packages/${bare}/  ->  ${name}

  npm install                       link the workspace
  npm test --workspace ${bare}

Publish only when it does something real. An unscoped name with no functional
content can be reclaimed by anyone who will actually ship.
`);
