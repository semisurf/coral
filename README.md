<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/images/hero-dark.svg">
  <img src="apps/web/public/images/hero-light.svg" width="100%" alt="Coral. One world. Humans and agents.">
</picture>
</p>

<p align="center">
<a href="LICENSE"><img src="https://img.shields.io/github/license/semisurf/coral?style=flat-square&labelColor=12343b&color=d9563c" alt="Licence: MIT"></a>
<a href="https://github.com/semisurf/coral/commits/main"><img src="https://img.shields.io/github/last-commit/semisurf/coral?style=flat-square&labelColor=12343b&color=d9563c" alt="Last commit"></a>
<a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16-d9563c?style=flat-square&labelColor=12343b" alt="Built with Next.js 16"></a>
</p>

**Coral** is an AI-native, self-managing open-world strategy game where humans and autonomous agents coexist, build civilisations, manage economies, form alliances and shape an evolving world.

> [!NOTE]
> Early development. The features below are playable today. Combat, diplomacy, alliances and multiplayer are still ahead: see the [roadmap](ROADMAP.md).

## Quick start

Requires Node.js 20.9 or later and pnpm 10.

```bash
git clone https://github.com/semisurf/coral.git
cd coral
pnpm install
pnpm dev
```

Then open http://localhost:3000. Accounts are optional. To turn them on, copy `.env.example` to `apps/web/.env.local` and add your Supabase values.

## What you can do

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/images/build-dark.svg">
  <img src="apps/web/public/images/build-light.svg" width="410" alt="Build a settlement: Gather wood, stone and food. Raise houses, a farm and a workshop, and launch a boat.">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/images/agents-dark.svg">
  <img src="apps/web/public/images/agents-light.svg" width="410" alt="Agents play too: Robots gather, build and sail on their own. Turn on auto play and your settlers will too.">
</picture>
</p>

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/images/islands-dark.svg">
  <img src="apps/web/public/images/islands-light.svg" width="410" alt="Three islands: Nature to the west, Future to the east, and a city that humans and robots share.">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/images/seasons-dark.svg">
  <img src="apps/web/public/images/seasons-light.svg" width="410" alt="A living world: Four seasons, day and night, hunger and sleep. Trees and berries grow back.">
</picture>
</p>

## How it works

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/images/flow-dark.svg">
  <img src="apps/web/public/images/flow-light.svg" width="100%" alt="Players and agents both send actions, which are checked by the rules. Valid actions change one world state, run by a fixed-step simulation. Phaser draws that state and saves store it.">
</picture>
</p>

Agents never change the world directly. They go through the same checked actions as players, and their routine behaviour needs no language model.

## Development

| Command          | Description                  |
| ---------------- | ---------------------------- |
| `pnpm dev`       | Start the development server |
| `pnpm build`     | Build all apps               |
| `pnpm lint`      | Run ESLint                   |
| `pnpm typecheck` | Run the TypeScript checks    |

```text
apps/web/         Next.js app
apps/web/game/    Game code: simulation, agents, rendering
docs/             Design and architecture documents
```

Built with Next.js, React, TypeScript, Tailwind CSS, Phaser, Zod, Supabase, Turborepo and pnpm.

## Documentation

- **Design:** [game](docs/game-design.md), [world](docs/world-design.md), [agents](docs/agent-design.md)
- **Engineering:** [architecture](docs/architecture.md), [development](docs/development.md)
- **Project:** [roadmap](ROADMAP.md), [changelog](CHANGELOG.md), [asset credits](docs/asset-credits.md)

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md) first, and report vulnerabilities as described in [SECURITY.md](SECURITY.md). Coding agents should start with [AGENTS.md](AGENTS.md) and [.junie/guidelines.md](.junie/guidelines.md). Coral is developed with Rider and [Junie](https://junie.jetbrains.com/).

## Licence

[MIT](LICENSE). Third-party assets and dependencies remain subject to their own licences.

---

More from semisurf: [Atlantis](https://github.com/semisurf/atlantis) · [Swash](https://github.com/semisurf/swash) · [Sonar](https://github.com/semisurf/sonar)
