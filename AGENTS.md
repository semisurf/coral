# AGENTS.md

Instructions for AI coding agents working on Coral. Humans should read [CONTRIBUTING.md](CONTRIBUTING.md).

## Project

Coral is an open-source, AI-native, open-world strategy game for the web. Humans and autonomous agents share one world and follow the same rules. The project is in early development, and `apps/web/game/` holds only the systems built so far.

Read `README.md` and `docs/architecture.md` before you make structural changes. More Junie-specific guidance is in `.junie/guidelines.md`.

## Commands

| Task                | Command          |
| ------------------- | ---------------- |
| Install             | `pnpm install`   |
| Dev server          | `pnpm dev`       |
| Build               | `pnpm build`     |
| Lint                | `pnpm lint`      |
| Type check          | `pnpm typecheck` |
| Unit tests          | `pnpm test`      |

Run lint, typecheck and tests before you finish a task.

## Structure

- `apps/web/app/`: Next.js routes.
- `apps/web/components/`: React UI.
- `apps/web/game/`: game code (engine, world, mechanics, agents). Keep it free of React.
- `docs/`: design and architecture documents.

## Rules

- Keep the implementation in `apps/web`. Add shared packages only when a second consumer needs them.
- Keep simulation logic independent of Phaser and React.
- Keep one authoritative world state. Agents never modify it directly. They act through validated action interfaces.
- Validate every human and agent action, and validate external data with Zod.
- Routine agent behaviour must not require language model calls. External AI providers stay optional.
- Use strict TypeScript. Use kebab-case for files and directories, PascalCase for components and types, camelCase for functions and variables.
- Make small, targeted changes. Do not add dependencies, abstractions or features that were not asked for.
- Create directories when a feature needs them. Do not add empty placeholder files or folders.
- Do not rename or move files without a technical reason.
- Add tests for simulation and gameplay rules you change.

## Security

- Never commit secrets. Use `.env.local` (ignored) and keep `.env.example` current.
- Do not log tokens or credentials.
- Do not rely on `NEXT_PUBLIC_` variables for secrets.

## Do Not

- Bump major versions of core dependencies without discussion.
- Add mandatory paid services or proprietary infrastructure.
- Add third-party assets without a licence entry in `docs/asset-credits.md`.
- Edit `pnpm-lock.yaml` by hand.
