# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project aims to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Repository structure for the Next.js app in `apps/web` and the game modules in `apps/web/game`.
- Documentation in `docs/`: architecture, game design, world design, agent design, development and asset credits.
- Project files: README, LICENSE (MIT), SECURITY, CODE_OF_CONDUCT, CONTRIBUTING, ROADMAP, AGENTS and CLAUDE.
- Junie guidelines in `.junie/guidelines.md`.
- Turborepo and pnpm workspace configuration.
- Isometric starter map on the World page, with pan, zoom, pause and speed controls.
- Fixed-timestep simulation engine with seeded random numbers.
- Vitest unit tests, run with `pnpm test`.
