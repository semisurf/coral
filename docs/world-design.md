# World Design

## Worlds

- **Nature:** A natural world featuring forests, mountains, rivers and oceans, focused on survival, exploration, agriculture and settlement building.
- **Future:** A futuristic world featuring advanced cities, robotics, automation, industrial infrastructure and technological evolution.
- **Space:** An interplanetary world featuring planets, moons, asteroids and space stations, focused on exploration, colonisation and extraterrestrial resources.

The first playable map holds a Nature island, a Future island to the east, and a city island to the north that humans and robots share. They share one world. Each island has one port, and boats can only be built, boarded, parked and landed there. The city has a market that swaps metal and energy for food, wood or stone at fixed rates. Each civilisation can have up to three houses and one boat. Humans can also build a farm, which grows food, a workshop, which makes gathering faster, and a house for their dog. The player controls the settlers of the Nature island, or switches on auto play to let them decide for themselves.

## Seasons

Each season lasts five minutes at normal speed, and a new world starts in spring. The season follows from the simulation clock and affects every civilisation alike.

| Season | Effect                                                             |
| ------ | ------------------------------------------------------------------ |
| Spring | Trees and bushes come back twice as fast                           |
| Summer | Everyone gathers faster                                            |
| Autumn | Farms give double food                                             |
| Winter | Farms rest, bushes do not come back and settlers get hungry faster |

Frozen water, droughts and longer summer days are part of the full design below, but are not in the game yet.

- **Spring:** Blooming vegetation, rainfall, increased resource regeneration and agricultural growth.
- **Summer:** Higher temperatures, longer daylight, increased productivity and potential droughts.
- **Autumn:** Changing foliage, crop harvesting, falling temperatures and resource stockpiling.
- **Winter:** Snowfall, frozen water, reduced agricultural production and increased survival demands.

## Day and Night

A day lasts two and a half minutes at normal speed, of which the last 50 seconds are night. It follows from the simulation clock, so each season has two days.

- At night settlers, city people and dogs walk home and sleep beside it until sunrise. Without a home they can reach, they sleep where they are. Robots work on.
- Settlers finish the piece they are gathering first. Without auto play, the player's orders come before sleep, and an order wakes a sleeper.
- Settlers get hungry half as fast while they sleep.

## World Simulation Requirements

- Procedurally generated terrain and environments.
- Dynamic resources, territories and biomes.
- Independent simulation clock.
- Consistent world state.
- Environmental changes and world events.
- Entity lifecycle management.
- World saving and restoration.
- Reproducible simulation where practical.
- Persistent server-side simulation in future releases.

## World Rules

- Humans and autonomous agents follow the same gameplay constraints.
- Every entity has a unique identity, location and state.
- All world actions must be validated before execution.
- Resources are finite or regenerate according to environmental conditions.
- Construction requires sufficient resources, territory and time.
- Civilisations may cooperate, compete, trade or engage in conflict.
- Territory ownership changes through defined gameplay mechanics.
- Agents cannot directly modify internal world state.
- Agents may only access permitted world information.
- World events may influence resources, populations and settlements.
- Simulation logic must remain independent of rendering.
- World state must be recoverable and consistent.

## World Simulation Technology

| Technology                | Purpose                            |
| ------------------------- | ---------------------------------- |
| TypeScript                | Simulation engine                  |
| Fixed Timestep            | Consistent simulation progression  |
| Event-Driven Architecture | World events and interactions      |
| Spatial Indexing          | Efficient entity queries           |
| Seeded Generation         | Reproducible world generation      |
| Web Workers               | Background client computation      |
| Simplex Noise             | Procedural world generation        |
| A*                        | Entity pathfinding                 |
| Tiled                     | Map and terrain design             |

## Code Layout

World code lives in `apps/web/game/world/`:

- `terrain/`
- `generation/`
- `environment/`
- `navigation/`
- `simulation/`
- `state/`
