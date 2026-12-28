# Coral

**One world. Humans and agents.**

Coral is envisioned as a standalone, open-source, AI-native strategy game where humans and autonomous agents coexist, build civilisations, manage economies, form alliances, and shape an evolving world.

## Project Status — Read First

Coral is in its initial development phase. The requirements, architecture, repository layout, and technologies in this document describe proposed direction and future work; they are not evidence that these features, dependencies, or systems are implemented or working. The current repository contains an incomplete scaffold, and no runnable game functionality has been verified. Check the actual code and configuration before describing implementation status or selecting a design that depends on an assumed capability.

The initial direction is a browser-based, local-first simulation. Continuous world evolution while players are offline would require a persistent server-side simulation and is future work.

## Vision and Overview

Create a living digital world where humans and artificial intelligence coexist, collaborate, compete, and build civilisations without requiring continuous human intervention. The proposed experience combines open-world exploration, real-time strategy, settlement building, autonomous agents, and civilisation simulation. Humans may manage settlements directly, delegate responsibilities, or observe civilisations that evolve independently.

## Project Specification (Proposed)

| Attribute | Proposed direction |
| --- | --- |
| Type | Standalone open-source game |
| Genre | Open-world real-time strategy |
| Subgenre | Autonomous civilisation simulation |
| Platform | Web |
| Perspective | 2.5D isometric |
| Architecture | Modular monolith |
| Intelligence | Multi-agent system |
| Player model | Human-agent hybrid |
| Source licence | MIT (proposed; verify the repository licence before making claims) |

## Core Features (Planned)

- Open-world exploration and procedural environments
- Real-time strategy, settlement building, and civilisation development
- Autonomous agents and human-agent collaboration
- Resource management, dynamic economies, and trading
- Territory expansion, combat, and defence
- Diplomacy, alliances, and autonomous governance
- World persistence and, in later releases, self-hosted environments and external agent integration

## Functional Requirements (Proposed)

### World Simulation

- Generate terrain and environments; model biomes, resources, territories, and world events.
- Advance simulation with a consistent clock and maintain recoverable world state.
- Manage entity lifecycles and support reproducible simulation where practical.
- Treat persistent server-side simulation as future work, not a current capability.

### Human Players and Civilisations

- Let players explore, establish settlements, construct and upgrade buildings, gather resources, and manage populations and units.
- Support human-controlled, agent-controlled, and hybrid civilisations, with economic development and territory ownership.
- Provide trading, diplomacy, delegation to agents, and ways to observe agent activity.
- Allow expansion, defence, and military development through defined gameplay mechanics.

### Autonomous Agents

- Give agents independent goals, world perception, decision-making, and multi-step planning.
- Support resource management, construction, adaptation, communication, and human-agent collaboration.
- Make behaviours configurable and intelligence model-independent; external model providers remain optional.
- Validate every proposed action against world rules and permissions. Agents must not directly mutate authoritative world state.
- Make decisions observable, and ensure agent failures cannot compromise world integrity.

### Economy, Construction, Conflict, and Diplomacy

- Model resource gathering, production, consumption, storage, distribution, and trade.
- Require appropriate resources, territory, and time for construction and upgrades.
- Define unit recruitment, movement, combat resolution, defence, and territorial conflict.
- Define civilisation relationships, alliances, negotiations, agreements, and conflict resolution.

## World and Agent Rules (Design Requirements)

- Humans and agents follow the same gameplay constraints; every entity has a unique identity, location, and state.
- Validate all actions before execution. Agents access only permitted information and act through validated interfaces.
- Resources are finite or regenerate according to environmental conditions; ownership changes only through defined mechanics.
- Civilisations may cooperate, compete, trade, or conflict. World events may affect resources, populations, and settlements.
- Keep simulation logic independent from rendering, and preserve consistent, recoverable world state.

## Proposed Technology Stack (Not Yet Verified as Installed)

These are candidates for the intended architecture, not existing project dependencies. Confirm the current manifests and implementation before relying on any item; introduce technologies only when they serve an implemented feature.

| Area | Proposed technologies | Intended role |
| --- | --- | --- |
| Web application | Next.js, React, TypeScript | Browser shell and user interface |
| UI | Tailwind CSS, shadcn/ui, Zustand, Zod, Motion, Lucide | Styling, components, client state, validation, animation, and icons |
| Game | Phaser, WebGL, bitECS, Tiled, Simplex noise, A*, Arcade Physics | Rendering, entities, maps, generation, navigation, and collision |
| Simulation | TypeScript, fixed timestep, event-driven design, spatial indexing, seeded generation, Web Workers | Deterministic and efficient world updates |
| Agent behaviour | Utility AI, GOAP, behaviour trees; optional AI SDK or Ollama | Local/rule-based decisions and optional model integration |
| Local persistence | IndexedDB and Dexie.js | Browser-local world storage |
| Development and validation | pnpm, Turborepo, ESLint, Prettier, Vitest, Playwright, GitHub Actions | Workspace management, quality checks, tests, and CI |
| Development environment | WebStorm and Junie | IDE and AI-assisted development |

Potential future server-side technologies (such as Node.js, Colyseus, PostgreSQL, Redis, and optional AI services) are not part of the initial local-first implementation unless a later requirement justifies them.

## Proposed Repository Layout

This is a target organization, not a statement that these files or directories currently exist. Keep the initial implementation in `apps/web` and add directories incrementally as real features need them; do not generate the entire tree as empty scaffolding.

```text
coral/
├── .github/                 # Proposed workflows and contribution templates
├── .idea/                   # Shared IDE project settings, when appropriate
├── .junie/guidelines.md     # Junie project guidance
├── apps/web/
│   ├── app/                 # Proposed routes and application shell
│   ├── components/          # Reusable UI
│   ├── game/
│   │   ├── core/            # Simulation contracts and game configuration
│   │   ├── scenes/          # Phaser scenes and rendering
│   │   ├── world/           # Terrain, generation, navigation, simulation, state
│   │   ├── mechanics/       # Resources, economy, construction, combat, diplomacy
│   │   ├── agents/          # Actions, goals, planning, memory, perception
│   │   ├── entities/        # Game entities and systems
│   │   └── persistence/     # Local save and restore
│   ├── public/assets/       # Original or appropriately licensed assets
│   └── tests/               # Focused game and application tests
├── docs/                    # Generic architecture and development notes
└── workspace configuration # Add only when the chosen tools are configured
```

## Architecture Principles

- **Standalone and open-source:** Keep Coral independently understandable and deployable; do not make a proprietary service mandatory.
- **Agent-first and human-inclusive:** Treat agents as first-class participants while humans and agents share world rules and constraints.
- **Simulation-first:** Keep authoritative world rules independent from Phaser rendering and React UI.
- **Local-first:** Prefer a playable local experience and browser persistence initially. A continuously running server world is future work.
- **Model-agnostic:** Keep deterministic/rule-based gameplay usable without a language model; make external providers optional.
- **Modular and extensible:** Separate concerns where useful, but avoid premature packages, microservices, abstractions, and dependencies.
- **Deterministic where practical:** Use explicit simulation steps and seeded inputs where they improve reproducibility and testing.

## Proposed Non-Functional Requirements

These are design goals, not verified qualities of the current application.

| Goal | Direction |
| --- | --- |
| Performance and scalability | Keep rendering and simulation efficient as worlds grow; measure before optimizing. |
| Modularity and extensibility | Allow worlds, agents, and mechanics to evolve without coupling simulation to presentation. |
| Security and reliability | Validate actions and protect credentials; maintain consistent, recoverable world state. |
| Accessibility and portability | Provide accessible interfaces and configurable controls in supported browsers. |
| Self-hosting and cost efficiency | Avoid mandatory paid infrastructure and unnecessary model inference. |
| Observability and testability | Make world events and agent decisions inspectable; keep core rules independently testable. |

## Development Rules

### File and Scope Permissions

- **Do not create any new file or directory unless the user explicitly gives permission.** If a task appears to require one, stop and ask for permission before creating it. This includes scaffolding, generated configuration, tests, documentation, assets, and build outputs when they would add files to the repository.
- Do not move, rename, or delete existing files unless the user explicitly requests that change.
- When permission is granted, create only the specifically authorized paths and keep the change focused. Otherwise, work within existing files or explain the blocker.
- Do not create the entire proposed repository tree in advance. Add only user-authorized structure that an implemented feature needs.

### Architecture and Implementation

- Keep the initial implementation within `apps/web`; extract shared packages only when another real consumer requires them.
- Maintain one authoritative world state. Human and agent actions must pass through validated interfaces and gameplay rules.
- Separate application UI, rendering, simulation, and agent decision-making; do not let agents mutate internal world state directly.
- Avoid premature microservices and unnecessary dependencies. Make external AI and infrastructure optional.
- Check existing code, manifests, and conventions before relying on any proposed framework or library. Do not claim a capability is implemented unless verified in the repository.
- Create a persistent server, multiplayer service, or external agent API only when an explicit requirement justifies it.

### Code and Quality Standards

- Follow established repository conventions first. Where none exist, prefer strict TypeScript, kebab-case file and directory names, PascalCase components and types, and camelCase functions and variables.
- Keep implementations explicit and maintainable; avoid duplicate business rules and abstractions without a current use case.
- Validate data at external boundaries. Use a schema library such as Zod only if it is configured or its addition is authorized.
- Test deterministic simulation and gameplay rules, including invalid actions and relevant edge cases. Use only test tooling that is actually configured or explicitly approved.
- Keep formatting and linting consistent with the project configuration. Never commit credentials or secrets.
- Document public interfaces and non-obvious architectural decisions in existing, authorized documentation locations.

### Open-Source and Asset Guidance

- Verify the actual root licence before describing the code as MIT-licensed; the MIT choice in the project specification is proposed.
- Use original or appropriately licensed art, audio, fonts, code, and other assets. Check licence compatibility and retain required attribution before inclusion.
- Prefer generic Coral-specific presentation; do not copy third-party game names, artwork, sounds, or branding.
- Keep installation and contribution guidance accurate to the working repository. Do not describe empty or planned documents as established policies.
- Avoid mandatory paid services and disclose optional external service requirements where relevant.

## Development Roadmap (Future Work)

All phases below are proposals. Do not treat a roadmap item as implemented unless verified in the codebase.

1. **Foundation:** Bootstrap the authorized application shell and tooling; integrate Phaser; establish rendering, camera, and input.
2. **World:** Add procedural terrain, simulation/state management, entities, resources, navigation, and pathfinding.
3. **Gameplay:** Add player controls, resource gathering, construction, settlement management, and territorial expansion.
4. **Autonomous intelligence:** Add agent perception, memory, goals, decisions, planning, delegation, and communication through validated actions.
5. **Civilisation simulation:** Develop the economy, trading, combat, diplomacy, alliances, governance, and environmental events.
6. **Persistence:** Add local save/restore and recovery; consider persistent server-side simulation only as a separately justified future feature.
7. **Platform:** Consider multiplayer, external agent integration, custom worlds, self-hosting, and modding after core gameplay is established.

## Technical References

Use official documentation where possible and check current versions and compatibility before adopting a technology.

- Web: [Next.js](https://nextjs.org/docs), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/docs/)
- Game: [Phaser](https://docs.phaser.io/), [bitECS](https://github.com/NateTheGreatt/bitECS), [Tiled](https://doc.mapeditor.org/), [Red Blob Games](https://www.redblobgames.com/)
- Agents: [AI SDK](https://ai-sdk.dev/docs), [Ollama](https://docs.ollama.com/), [Model Context Protocol](https://modelcontextprotocol.io/)
- Browser persistence: [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), [Dexie](https://dexie.org/)
- Development and tests: [pnpm](https://pnpm.io/), [Turborepo](https://turbo.build/), [Vitest](https://vitest.dev/), [Playwright](https://playwright.dev/), [WebStorm](https://www.jetbrains.com/webstorm/), [Junie](https://junie.jetbrains.com/)
- Original asset tools and libraries: [Blender](https://www.blender.org/), [Aseprite](https://www.aseprite.org/), [Kenney](https://kenney.nl/assets), [OpenGameArt](https://opengameart.org/), [Poly Haven](https://polyhaven.com/), [Audacity](https://www.audacityteam.org/)