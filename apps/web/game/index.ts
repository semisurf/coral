import * as Phaser from "phaser";
import { createPhaserConfig } from "./config/phaser";
import { SIMULATION_CONFIG } from "./config/simulation";
import { STARTER_MAP } from "./config/starter-map";
import { Engine } from "./core/engine";
import { TileSelection } from "./input/selection";
import { BootScene } from "./scenes/boot";
import { PreloadScene } from "./scenes/preload";
import { WorldScene } from "./scenes/world";

export interface GameHandle {
  readonly engine: Engine;
  readonly selection: TileSelection;
  /** Multiplies the zoom, keeping the middle of the view in place. */
  zoomBy(factor: number): void;
  destroy(): void;
}

/** Starts the game inside an element. Browser only: load it dynamically. */
export function createGame(parent: HTMLElement): GameHandle {
  const engine = new Engine(SIMULATION_CONFIG);
  const selection = new TileSelection();
  const worldScene = new WorldScene(engine, STARTER_MAP, selection);
  const game = new Phaser.Game(
    createPhaserConfig(parent, [
      new BootScene(),
      new PreloadScene(),
      worldScene,
    ]),
  );

  return {
    engine,
    selection,
    zoomBy: (factor) => worldScene.zoomBy(factor),
    destroy() {
      engine.stop();
      game.destroy(true);
    },
  };
}
