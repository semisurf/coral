import * as Phaser from "phaser";
import { createCivilisationAgent } from "./agents/civilisation-agent";
import { createPhaserConfig } from "./config/phaser";
import { SIMULATION_CONFIG } from "./config/simulation";
import { STARTER_MAP } from "./config/starter-map";
import { STARTING_UNITS } from "./config/units";
import { Engine } from "./core/engine";
import { Selection } from "./input/selection";
import { BootScene } from "./scenes/boot";
import { PreloadScene } from "./scenes/preload";
import { WorldScene } from "./scenes/world";
import { createBuildingSystem } from "./systems/building-system";
import { createChargingSystem } from "./systems/charging-system";
import { createGatheringSystem } from "./systems/gathering-system";
import { createHungerSystem } from "./systems/hunger-system";
import { createMovementSystem } from "./systems/movement-system";
import { createRegrowthSystem } from "./systems/regrowth-system";
import { createSettlementSystem } from "./systems/settlement-system";
import { WorldState } from "./world/state/world-state";

export interface GameHandle {
  readonly engine: Engine;
  readonly world: WorldState;
  readonly selection: Selection;
  /** Multiplies the zoom, keeping the middle of the view in place. */
  zoomBy(factor: number): void;
  destroy(): void;
}

/** Starts the game inside an element. Browser only: load it dynamically. */
export function createGame(parent: HTMLElement): GameHandle {
  const world = new WorldState(STARTER_MAP, STARTING_UNITS);
  const engine = new Engine({
    ...SIMULATION_CONFIG,
    systems: [
      createCivilisationAgent(world),
      createMovementSystem(world),
      createGatheringSystem(world),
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
    ]),
  );

  return {
    engine,
    world,
    selection,
    zoomBy: (factor) => worldScene.zoomBy(factor),
    destroy() {
      engine.stop();
      game.destroy(true);
    },
  };
}
