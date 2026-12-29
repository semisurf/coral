# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project aims to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Design for three worlds (Nature, Future, Space) and three civilisation types (Humans, Aliens, Robots).
- Repository structure for the Next.js app in `apps/web` and the game modules in `apps/web/game`.
- Documentation in `docs/`: architecture, game design, world design, agent design, development and asset credits.
- Project files: README, LICENSE (MIT), SECURITY, CODE_OF_CONDUCT, CONTRIBUTING, ROADMAP, AGENTS and CLAUDE.
- Junie guidelines in `.junie/guidelines.md`.
- Turborepo and pnpm workspace configuration.
- Isometric Nature island on the World page, with raised terrain, trees and rocks.
- Pan, zoom, pause and speed controls.
- Layouts for phones, tablets and desktop, with pinch to zoom on touch screens.
- Home page with an introduction, a guide to playing and answers to common questions.
- Trees, berry bushes and rocks that come back some time after they run out.
- A futuristic eastern island with metal and energy, where three robots act on their own.
- A city island where humans and robots live together as a hybrid civilisation, with roads, buildings, a charger and a port.
- A market in the city, where settlers swap metal and energy for food, wood or stone.
- A port on each island, the only place to build, board, park or land a boat.
- A charger for robots, who also build a futuristic home and boat of their own.
- Optional accounts with Supabase: sign up, email confirmation, sign in, sign out and password reset.
- A unique user ID and world ID for every account, shown in the account menu.
- "Remember me", which keeps people signed in for a month. Without it, they are signed out after a day without a visit.
- Saved worlds, which continue after a reload: in the account of signed-in players on any device, or else in the browser. A world made before signing in moves to an account that has none yet.
- "Start again", which replaces the world with a new one.
- Hunger for settlers, who eat from the bag and are too weak to work without food.
- A limit of three houses and one boat for each civilisation.
- A farm that grows food, and a workshop that makes settlers gather faster.
- A woman and a dog who start with the first settler, a dog house to build, and a robot dog on the eastern island. Saved worlds get the newcomers too.
- Two men, two women and four robots in the city.
- A look of its own for every settler, citizen and robot.
- Auto play, a switch that lets your settlers gather, build and sail on their own. It is off in a new world.
- Four seasons of five minutes each, with their own effects, artwork and weather, shown beside the speed controls.
- Day and night, with changing light, glowing windows and a sun or moon beside the season. Settlers, city people and dogs go home to sleep, and robots work on.
- New settlers, who move into finished houses in return for food.
- Build menu with a house, farm and workshop for land and a boat for sailing on water.
- Gathering of wood, stone and food from trees, rocks and bushes.
- A Human settler who walks to a chosen tile, around water, cliffs and objects.
- Tile selection with a hover highlight.
- Info button for details of the selection, and an inventory of gathered items.
- Shared interface components in `apps/web/components/common`.
- Original terrain, nature and marker artwork in `apps/web/public/assets`.
- Fixed-timestep simulation engine with seeded random numbers.
