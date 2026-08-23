# agentpackages

Monorepo for the **openagent\*** family — small, focused packages for building and
running AI agents. One repo, shared tooling, independent releases.

Published under [`agentpackages`](https://www.npmjs.com/~agentpackages) on npm.

## Packages

| package | what it does | status |
|---|---|---|
| _(none yet)_ | | |

The flagship skill library lives in its own repo:
**[agentskills](https://github.com/roshaninfordham/agentskills)** →
[`openagentskills`](https://www.npmjs.com/package/openagentskills)

## How this works

```bash
npm install                                   # links every workspace
npm run new -- <name> --desc "What it does"   # scaffold a package
npm test --workspace <name>
npm run check                                 # every package
```

Releases are tag-driven. Nothing is published from a laptop:

```bash
npm run release -- <name> <version>   # prints the exact commands
git tag <name>@<version> && git push --tags
```

CI verifies the tag matches the manifest, runs that package's checks, and
publishes with npm provenance.

## Naming

Two rules, both learned the expensive way.

**A 404 from the npm registry does not mean a name is available.** npm rejects
any new name that differs from an existing package only by punctuation or case.
`agentskills` was rejected because `agent-skills` exists. `npm run new` checks
punctuation variants before creating anything.

**Do not register placeholder packages.** npm's terms let a name with no
functional content be reclaimed and handed to someone who will actually ship, so
squatting costs effort and loses the name anyway. While an idea is still forming,
use `--scoped`: `@agentpackages/*` is permanently reserved by owning the account,
at no cost. Take the unscoped name when the package does something real.

## Contributing

Issues and pull requests welcome. Zero runtime dependencies is a hard constraint
across every package here — it is why these install instantly and have no supply
chain to audit.

---

MIT © Roshan Sharma
