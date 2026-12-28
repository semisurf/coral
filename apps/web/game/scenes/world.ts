import * as Phaser from "phaser";
import { CameraController } from "../camera/camera-controller";
import type { TerrainMap } from "../config/starter-map";
import type { Engine } from "../core/engine";
import { createKeyboardInput } from "../input/keyboard-input";
import { bindPointerInput } from "../input/pointer-input";
import { clampToMap, mapCenter } from "../rendering/isometric";
import { renderObjects } from "../rendering/object-renderer";
import { renderTerrain } from "../rendering/terrain-renderer";

/** Connects the engine to rendering, camera and input. */
export class WorldScene extends Phaser.Scene {
  private cameraController?: CameraController;
  private updateKeyboard?: (deltaMs: number) => void;

  constructor(
    private readonly engine: Engine,
    private readonly map: TerrainMap,
  ) {
    super("world");
  }

  create(): void {
    renderTerrain(this, this.map);
    renderObjects(this, this.map);

    const camera = new CameraController(
      this.cameras.main,
      mapCenter(this.map),
      (point) => clampToMap(point, this.map),
    );
    this.cameraController = camera;
    bindPointerInput(this.input, camera);
    if (this.input.keyboard) {
      this.updateKeyboard = createKeyboardInput(this.input.keyboard, camera);
    }

    this.scale.on(Phaser.Scale.Events.RESIZE, camera.apply);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, camera.apply);
    });

    this.engine.start();
  }

  /** Does nothing until the scene has been created. */
  zoomBy(factor: number): void {
    this.cameraController?.zoomBy(factor);
  }

  update(_time: number, deltaMs: number): void {
    this.updateKeyboard?.(deltaMs);
    // Phaser smooths deltaMs, which would make the simulation clock drift.
    this.engine.advance(Math.max(0, this.game.loop.rawDelta));
  }
}
