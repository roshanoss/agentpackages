# Contributing

## Adding a package

```bash
npm run new -- <name> --desc "One line on what it does"
```

If you cannot write that one line, the package is not ready to exist. The
scaffolder requires it, and it checks npm for name collisions — including
punctuation variants, which npm rejects and a plain registry lookup misses.

Use `--scoped` for anything still taking shape. `@agentpackages/<name>` is
permanently yours, so nothing is at stake; the unscoped name can be taken later
when the package does something real.

## Constraints

- **Zero runtime dependencies.** Non-negotiable. It is why these install
  instantly and have nothing to audit. Adding one needs a strong argument.
- **Node 18+**, ESM, no build step. What is in the repo is what ships.
- **Tests are `node:test`.** No framework.
- **Handwritten `.d.ts`.** Types without a compiler.

## Releasing

```bash
npm run release -- <package-dir> <version>
```

It prints the commands. CI publishes on the tag, after checking the tag matches
the manifest version. Nothing is published from a laptop.
