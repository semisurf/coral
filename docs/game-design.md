# Game Design

**Coral: One world. Humans and agents.**

Coral is an open-source, AI-native, self-managing open-world strategy game where humans and autonomous agents coexist, build civilisations, manage economies, establish alliances and shape a continuously evolving world.

## Overview

Coral combines open-world exploration, real-time strategy, base building, autonomous agents and civilisation simulation within a shared digital environment.

Humans and AI agents participate under the same world rules. Players can directly manage their settlements, delegate responsibilities to autonomous agents or observe independently evolving civilisations.

## Vision

Create a living digital world where humans and artificial intelligence coexist, collaborate, compete and build civilisations without requiring continuous human intervention.

## Core Features

- Open-world exploration
- Procedural world generation
- Real-time strategy
- Settlement and civilisation building
- Autonomous AI agents
- Human-agent collaboration
- Resource management
- Dynamic economies and trading
- Territory expansion
- Combat and defence
- Diplomacy and alliances
- Autonomous governance
- World persistence
- External agent integration
- Self-hosted environments

## Project Specification

| Attribute    | Description                        |
| ------------ | ---------------------------------- |
| Project      | Coral                              |
| Type         | Standalone open-source game        |
| Genre        | Open-World Real-Time Strategy      |
| Subgenre     | Autonomous Civilisation Simulation |
| Platform     | Web                                |
| Perspective  | 2.5D Isometric                     |
| Architecture | Modular Monolith                   |
| Intelligence | Multi-Agent System                 |
| Player Model | Human-Agent Hybrid                 |
| Licence      | MIT (proposed)                     |

## Human Players

- Explore the open world.
- Establish and manage settlements.
- Construct and upgrade buildings.
- Gather and manage resources.
- Recruit and command units.
- Trade with other civilisations.
- Establish diplomatic relationships.
- Expand and defend territories.
- Delegate responsibilities to autonomous agents.
- Observe and manage agent activities.

## Worlds

Coral has three worlds: Nature, Future and Space. See [World design](world-design.md#worlds).

## Civilisations

### Types

- **Humans:** Biological societies focused on survival, creativity, cultural development, cooperation and technological advancement.
- **Aliens:** Extraterrestrial societies with unique biological characteristics, abilities, cultures, technologies and evolutionary paths.
- **Robots:** Machine-based societies focused on artificial intelligence, automation, self-replication, industrial development and technological evolution.
- **Hybrids:** Humans and robots living as one society, with shared supplies. The city island is the first.

A civilisation's type is separate from who controls it. A human player or an autonomous agent can lead any type.

### Capabilities

- Human-controlled civilisations.
- Agent-controlled civilisations.
- Hybrid human-agent civilisations.
- Settlement management.
- Population management.
- Resource production and consumption.
- Economic development.
- Territory ownership.
- Diplomacy and governance.
- Military development.
- Autonomous progression.

## Economy

- Resource gathering.
- Resource production.
- Resource consumption.
- Storage management.
- Trading and marketplaces.
- Resource distribution.
- Supply and demand.
- Economic progression.

## Construction

- Building placement.
- Construction requirements.
- Resource-based construction.
- Building upgrades.
- Settlement expansion.
- Infrastructure development.
- Defensive structures.

## Combat

- Unit recruitment.
- Unit movement.
- Combat resolution.
- Defensive mechanics.
- Territorial conflicts.
- Strategic army management.

## Diplomacy

- Civilisation relationships.
- Alliance formation.
- Negotiation.
- Trading agreements.
- Territorial agreements.
- Conflict resolution.

## Development Roadmap

### Phase 1: Foundation

- [x] Repository bootstrap
- [x] Application shell
- [ ] Development tooling
- [x] Phaser integration
- [x] Game rendering
- [x] Camera and input controls

### Phase 2: World

- [ ] Procedural terrain generation
- [ ] World simulation engine
- [ ] Entity Component System
- [ ] Resource generation
- [x] Navigation and pathfinding
- [ ] World state management

### Phase 3: Gameplay

- [ ] Human player controls
- [x] Resource gathering
- [x] Building construction
- [ ] Settlement management
- [ ] Civilisation management
- [ ] Territory expansion

### Phase 4: Autonomous Intelligence

- [ ] Agent architecture
- [ ] Agent perception
- [ ] Agent memory
- [ ] Agent goals
- [ ] Autonomous decision-making
- [ ] Action planning
- [ ] Human-agent delegation
- [ ] Agent communication

### Phase 5: Civilisation Simulation

- [ ] Dynamic economy
- [x] Trading
- [ ] Combat
- [ ] Diplomacy
- [ ] Alliances
- [ ] Governance
- [ ] Environmental events

### Phase 6: Persistence

- [x] Local world persistence
- [x] World snapshots
- [x] Save and restore
- [ ] Simulation recovery
- [ ] Persistent server-side simulation

### Phase 7: Platform

- [ ] Multiplayer worlds
- [ ] External agent integration
- [ ] Agent SDK
- [ ] Custom worlds
- [ ] Self-hosting
- [ ] Modding support
- [ ] Open-source ecosystem
