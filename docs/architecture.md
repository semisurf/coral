# Architecture

## Architecture Principles

- **Open-source:** Transparent and community-driven development.
- **Standalone:** Independently deployable without mandatory external platforms.
- **Self-hostable:** Support local and private deployments.
- **Agent-first:** Autonomous agents are first-class participants.
- **Human-inclusive:** Humans and agents share the same world.
- **Simulation-first:** World rules remain independent of rendering.
- **Local-first:** Support local gameplay and persistence.
- **Persistent:** Support continuously evolving server-hosted worlds.
- **Model-agnostic:** Support rule-based, local and cloud-based intelligence.
- **Modular:** Maintain independent and replaceable systems.
- **Extensible:** Support custom agents, worlds and mechanics.
- **Deterministic:** Maintain reproducible simulation where practical.

## Non-Functional Requirements

| Requirement     | Description                                     |
| --------------- | ----------------------------------------------- |
| Performance     | Responsive rendering and efficient simulation   |
| Scalability     | Support increasing entities and agents          |
| Modularity      | Independently maintainable systems              |
| Extensibility   | Support custom worlds, agents and mechanics     |
| Security        | Validated actions and protected credentials     |
| Reliability     | Consistent and recoverable world state          |
| Accessibility   | Accessible interfaces and configurable controls |
| Portability     | Independently deployable application            |
| Self-Hosting    | No mandatory proprietary infrastructure         |
| Observability   | Inspect world events and agent decisions        |
| Testability     | Independently testable simulation logic         |
| Cost Efficiency | Minimise unnecessary AI inference               |

## Technology Stack

### Frontend

| Technology   | Purpose                  |
| ------------ | ------------------------ |
| Next.js      | Application framework    |
| React        | User interface           |
| TypeScript   | Type-safe development    |
| Tailwind CSS | Styling                  |
| shadcn/ui    | UI components            |
| Zustand      | Client state management  |
| Zod          | Schema validation        |
| Motion       | Interface animations     |
| Lucide       | Icons                    |

### Game Engine

| Technology     | Purpose                        |
| -------------- | ------------------------------ |
| Phaser.js      | Game engine                    |
| WebGL          | Hardware-accelerated rendering |
| bitECS         | Entity Component System        |
| Tiled          | Map and terrain design         |
| Simplex Noise  | Procedural world generation    |
| A*             | Entity pathfinding             |
| Arcade Physics | Collision detection            |

### World Simulation

| Technology                | Purpose                           |
| ------------------------- | --------------------------------- |
| TypeScript                | Simulation engine                 |
| Fixed Timestep            | Consistent simulation progression |
| Event-Driven Architecture | World events and interactions     |
| Spatial Indexing          | Efficient entity queries          |
| Seeded Generation         | Reproducible world generation     |
| Web Workers               | Background client computation     |

### Autonomous Intelligence

| Technology      | Purpose                             |
| --------------- | ----------------------------------- |
| Utility AI      | Autonomous decision-making          |
| GOAP            | Goal-oriented action planning       |
| Behaviour Trees | Routine agent behaviours            |
| AI SDK          | Optional language model integration |
| Ollama          | Optional local model inference      |

### Persistence

| Technology | Purpose                 |
| ---------- | ----------------------- |
| IndexedDB  | Local world persistence |
| Dexie.js   | IndexedDB management    |

### Development

| Technology     | Purpose                  |
| -------------- | ------------------------ |
| Turborepo      | Workspace management     |
| pnpm           | Package management       |
| WebStorm       | Development environment  |
| Junie          | AI-assisted development  |
| ESLint         | Code quality             |
| Prettier       | Code formatting          |
| Vitest         | Unit testing             |
| Playwright     | End-to-end testing       |
| GitHub Actions | Continuous integration   |

## Future Technology Stack

| Technology     | Purpose                           |
| -------------- | --------------------------------- |
| Node.js        | Persistent simulation runtime     |
| Colyseus       | Authoritative multiplayer server  |
| PostgreSQL     | Persistent world storage          |
| Drizzle ORM    | Database operations               |
| pgvector       | Semantic agent memory             |
| Redis          | Distributed state and caching     |
| BullMQ         | Background job processing         |
| FastAPI        | Dedicated AI services             |
| LangGraph      | Advanced agent orchestration      |
| LiteLLM        | Model gateway                     |
| MCP            | External agent integration        |
| Better Auth    | Authentication                    |
| Docker Compose | Self-hosting                      |
| OpenTelemetry  | System observability              |

## Repository Structure

This is the planned layout. Folders are created when a feature needs them, so some do not exist yet.

```text
coral/
├── .github/
│   ├── workflows/
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── .idea/
├── .junie/
│   └── guidelines.md
├── apps/
│   └── web/
│       ├── app/
│       │   ├── page.tsx
│       │   ├── layout.tsx
│       │   ├── globals.css
│       │   ├── world/
│       │   ├── agents/
│       │   ├── civilisations/
│       │   ├── settings/
│       │   └── api/
│       ├── components/
│       │   ├── ui/
│       │   ├── common/
│       │   ├── layouts/
│       │   └── pages/
│       ├── game/
│       │   ├── core/
│       │   ├── config/
│       │   ├── scenes/
│       │   ├── rendering/
│       │   ├── camera/
│       │   ├── input/
│       │   ├── entities/
│       │   ├── components/
│       │   ├── systems/
│       │   ├── world/
│       │   │   ├── terrain/
│       │   │   ├── generation/
│       │   │   ├── environment/
│       │   │   ├── navigation/
│       │   │   ├── simulation/
│       │   │   └── state/
│       │   ├── mechanics/
│       │   │   ├── building/
│       │   │   ├── resources/
│       │   │   ├── economy/
│       │   │   ├── trading/
│       │   │   ├── combat/
│       │   │   ├── diplomacy/
│       │   │   ├── governance/
│       │   │   └── progression/
│       │   ├── agents/
│       │   │   ├── core/
│       │   │   ├── actions/
│       │   │   ├── behaviours/
│       │   │   ├── goals/
│       │   │   ├── planning/
│       │   │   ├── memory/
│       │   │   ├── perception/
│       │   │   ├── communication/
│       │   │   └── decision/
│       │   ├── players/
│       │   ├── civilisations/
│       │   ├── actions/
│       │   ├── events/
│       │   ├── persistence/
│       │   ├── workers/
│       │   └── types/
│       ├── hooks/
│       ├── stores/
│       ├── lib/
│       ├── types/
│       ├── public/
│       │   └── assets/
│       ├── tests/
│       ├── components.json
│       ├── next.config.ts
│       ├── tsconfig.json
│       └── package.json
├── docs/
├── .env.example
├── .gitignore
├── .editorconfig
├── .prettierrc
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── turbo.json
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── CHANGELOG.md
└── LICENSE
```
