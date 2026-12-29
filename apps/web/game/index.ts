import * as Phaser from "phaser";
import { createCivilisationAgent } from "./agents/civilisation-agent";
import { createPhaserConfig } from "./config/phaser";
import { SIMULATION_CONFIG } from "./config/simulation";
import { STARTER_MAP } from "./config/starter-map";
import { STARTING_UNITS } from "./config/units";
import { Engine } from "./core/engine";
import { Selection } from "./input/selection";
import { createSave, type SavedWorld, type WorldSave } from "./save/world-save";
import { BootScene } from "./scenes/boot";
import { PreloadScene } from "./scenes/preload";
import { WeatherScene } from "./scenes/weather";
import { WorldScene } from "./scenes/world";
import { createBuildingSystem } from "./systems/building-system";
import { createChargingSystem } from "./systems/charging-system";
import { createFarmingSystem } from "./systems/farming-system";
import { createGatheringSystem } from "./systems/gathering-system";
import { createHungerSystem } from "./systems/hunger-system";
import { createMovementSystem } from "./systems/movement-system";
import { createRegrowthSystem } from "./systems/regrowth-system";
import { createSettlementSystem } from "./systems/settlement-system";
import { createSleepSystem } from "./systems/sleep-system";
import { createWorld } from "./world/state/create-world";
import { WorldState } from "./world/state/world-state";

export interface GameHandle {
  readonly engine: Engine;
  readonly world: WorldState;
  readonly selection: Selection;
  /** Multiplies the zoom, keeping the middle of the view in place. */
  zoomBy(factor: number): void;
  /** The world as it is now, to continue later. */
  createSave(): WorldSave;
  destroy(): void;
}

/**
 * Starts the game inside an element, in a saved world or a new one. Browser
 * only: load it dynamically.
 */
export function createGame(
  parent: HTMLElement,
  saved?: SavedWorld,
): GameHandle {
  const world = new WorldState(
    saved?.snapshot ?? createWorld(STARTER_MAP, STARTING_UNITS),
  );
  const engine = new Engine({
    ...SIMULATION_CONFIG,
    // Another seed than at the start, so chance does not repeat itself.
    ...(saved && {
      seed: `${SIMULATION_CONFIG.seed}-${saved.tick}`,
      tick: saved.tick,
    }),
    systems: [
      createSleepSystem(world),
      createCivilisationAgent(world),
      createMovementSystem(world),
      createGatheringSystem(world),
      createFarmingSystem(world),
      createBuildingSystem(world),
      createSettlementSystem(world),
      createRegrowthSystem(world),
      createChargingSystem(world),
      createHungerSystem(world),
    ],
  });
  const selection = new Selection();
  const worldScene = new WorldScene(engine, world, selection);
  const game = new Phaser.Game(
    createPhaserConfig(parent, [
      new BootScene(),
      new PreloadScene(),
      worldScene,
      new WeatherScene(engine),
    ]),
  );

  return {
    engine,
    world,
    selection,
    zoomBy: (factor) => worldScene.zoomBy(factor),
    createSave: () =>
      createSave(world.getSnapshot(), engine.getSnapshot().tick),
    destroy() {
      engine.stop();
      game.destroy(true);
    },
  };
}
