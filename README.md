# Coral

**One world. Humans and agents.**

Coral is an open-source, AI-native, self-managing open-world strategy game where humans and autonomous agents coexist, build civilisations, manage economies, establish alliances and shape a continuously evolving world.

> **Status:** early development. The structure, stack and roadmap describe the planned architecture, not finished features.

## Features

- Open-world exploration and procedural world generation
- Real-time strategy, settlement and civilisation building
- Autonomous AI agents that follow the same rules as human players
- Human-agent collaboration and delegation
- Dynamic economies, trading, combat and diplomacy
- World persistence and self-hosted environments

## Tech Stack

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Zustand, Zod, Phaser, bitECS, Turborepo and pnpm. See [docs/architecture.md](docs/architecture.md) for the full list.

## Getting Started

Requirements: Node.js 22.12 or later (except 23 and 25) and pnpm 10.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

| Command          | Description                  |
| ---------------- | ---------------------------- |
| `pnpm dev`       | Start the development server |
| `pnpm build`     | Build all apps               |
| `pnpm lint`      | Run ESLint                   |
| `pnpm typecheck` | Run the TypeScript checks    |
| `pnpm test`      | Run the unit tests           |

## Project Structure

```text
apps/web/    Next.js app and the game (apps/web/game)
docs/        Design and architecture documents
```

## Documentation

- [Architecture](docs/architecture.md)
- [Game design](docs/game-design.md)
- [World design](docs/world-design.md)
- [Agent design](docs/agent-design.md)
- [Development](docs/development.md)
- [Asset credits](docs/asset-credits.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first. Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## Built With

Developed with Rider and [Junie](https://junie.jetbrains.com/). Project guidelines for agents are in [AGENTS.md](AGENTS.md) and [.junie/guidelines.md](.junie/guidelines.md).

## Licence

[MIT](LICENSE). Third-party assets and dependencies remain subject to their own licences.
