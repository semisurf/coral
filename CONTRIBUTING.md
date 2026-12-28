# Contributing to Coral

Thanks for helping. Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before you start.

## Setup

Requirements: Node.js 22.12 or later (except 23 and 25) and pnpm 10.

```bash
git clone https://github.com/semisurf/coral.git
cd coral
pnpm install
cp .env.example .env.local
pnpm dev
```

## Workflow

1. Open an issue for larger changes so we can agree on the approach first.
2. Create a branch from `main`, for example `feat/resource-gathering`.
3. Make small, focused changes.
4. Run `pnpm lint`, `pnpm typecheck` and `pnpm test` before you push.
5. Open a pull request that explains what changed and why.

## Commit Messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
feat(world): add seeded terrain generation
fix(agents): reject actions with missing resources
docs: update architecture overview
chore: update dependencies
```

## Code Standards

- Strict TypeScript.
- kebab-case for files and directories, PascalCase for components and types, camelCase for functions and variables.
- Validate external data with Zod.
- Keep simulation logic independent of Phaser and React.
- Validate every human and agent action before it changes the world.
- Test critical simulation and gameplay rules.
- Avoid unnecessary dependencies and abstractions.
- Never commit credentials or sensitive configuration.

More detail is in [docs/development.md](docs/development.md) and [docs/architecture.md](docs/architecture.md).

## Assets

Use original or appropriately licensed assets only. Add every third-party asset to [docs/asset-credits.md](docs/asset-credits.md) with its author, source and licence.

## AI-Assisted Contributions

AI tools are welcome. Follow [AGENTS.md](AGENTS.md), review all generated code yourself, and make sure you understand what you submit.

## Security

Do not report vulnerabilities in public issues. See [SECURITY.md](SECURITY.md).

## Licence

By contributing, you agree that your contributions are licensed under the [MIT licence](LICENSE).
