# Development

## Project Status

Coral is in its initial development phase.

The repository structure, technology stack, requirements and roadmap describe the proposed architecture rather than completed functionality.

The initial implementation focuses on a browser-based, local-first simulation. Continuous world evolution while players are offline will require a persistent server-side simulation.

## Development Rules

### Architecture

- Keep initial implementation within `apps/web`.
- Extract shared packages only when additional consumers require them.
- Maintain a single authoritative world state.
- Separate rendering, simulation, intelligence and application UI.
- Keep simulation logic independent of Phaser and React.
- Validate all human and agent actions.
- Avoid premature microservices.
- Avoid unnecessary dependencies and abstractions.
- Make external services optional.
- Create directories incrementally as features are implemented.

### Code Standards

- Enable strict TypeScript.
- Use kebab-case for files and directories.
- Use PascalCase for components and types.
- Use camelCase for functions and variables.
- Use Zod for external data validation.
- Maintain consistent formatting and linting.
- Prefer explicit and maintainable implementations.
- Avoid duplicate business logic.
- Test critical simulation and gameplay rules.
- Document public interfaces.
- Never commit credentials or sensitive configuration.

### Open-Source Standards

- Maintain an open-source licence.
- Provide clear installation instructions.
- Document architectural decisions.
- Maintain contribution guidelines.
- Use original or appropriately licensed assets.
- Attribute third-party resources.
- Provide security reporting instructions.
- Avoid mandatory paid services.
- Maintain transparent development practices.

## Resources

### Application Development

- [Next.js](https://nextjs.org/docs)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Zustand](https://zustand.docs.pmnd.rs/)
- [Zod](https://zod.dev/)
- [Motion](https://motion.dev/)
- [Lucide](https://lucide.dev/)

### Game Development

- [Phaser](https://docs.phaser.io/)
- [bitECS](https://github.com/NateTheGreatt/bitECS)
- [Tiled](https://doc.mapeditor.org/)
- [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)
- [Red Blob Games](https://www.redblobgames.com/)
- [Game Programming Patterns](https://gameprogrammingpatterns.com/)

### Autonomous Agents

- [AI SDK](https://ai-sdk.dev/docs)
- [Ollama](https://docs.ollama.com/)
- [LangGraph](https://docs.langchain.com/)
- [LiteLLM](https://docs.litellm.ai/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Generative Agents](https://arxiv.org/abs/2304.03442)
- [Voyager](https://voyager.minedojo.org/)

### Persistence and Multiplayer

- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Dexie.js](https://dexie.org/)
- [Colyseus](https://docs.colyseus.io/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Drizzle ORM](https://orm.drizzle.team/)
- [Redis](https://redis.io/docs/latest/)

### Development Tools

- [WebStorm](https://www.jetbrains.com/webstorm/)
- [Junie](https://junie.jetbrains.com/)
- [Turborepo](https://turbo.build/)
- [pnpm](https://pnpm.io/)
- [Vitest](https://vitest.dev/)
- [Playwright](https://playwright.dev/)
- [Docker](https://docs.docker.com/)

## Contributing

Contributions are welcome. Contribution guidelines, development conventions and architectural documentation will be maintained within the repository.

## Security

Security vulnerabilities should be reported through the process documented in `SECURITY.md` once established.

## Licence

The proposed source code licence is MIT. Third-party assets and dependencies remain subject to their respective licences.
