import * as Phaser from "phaser";
import { CameraController } from "../camera/camera-controller";
import type { TerrainMap } from "../config/starter-map";
import type { Engine } from "../core/engine";
import { createKeyboardInput } from "../input/keyboard-input";
import { bindPointerInput } from "../input/pointer-input";
import type { TileSelection } from "../input/selection";
import { clampToMap, mapCenter } from "../rendering/isometric";
import {
  renderObjects,
  type RenderedObject,
} from "../rendering/object-renderer";
import { renderTerrain } from "../rendering/terrain-renderer";
import { TileMarker } from "../rendering/tile-marker";
import { pickTile } from "../rendering/tile-picker";
import type { TilePosition } from "../types/position";

/** Connects the engine to rendering, camera and input. */
export class WorldScene extends Phaser.Scene {
  private cameraController?: CameraController;
  private updateKeyboard?: (deltaMs: number) => void;
  private hoverMarker?: TileMarker;
  private objects: readonly RenderedObject[] = [];
  private isMouseOver = false;
  private lastHoverView = "";

  constructor(
    private readonly engine: Engine,
    private readonly map: TerrainMap,
    private readonly selection: TileSelection,
  ) {
    super("world");
  }

  create(): void {
    renderTerrain(this, this.map);
    this.objects = renderObjects(this, this.map);

    const camera = new CameraController(
      this.cameras.main,
      mapCenter(this.map),
      (point) => clampToMap(point, this.map),
    );
    this.cameraController = camera;
    bindPointerInput(this.input, camera, (x, y) => this.selectAt(x, y));
    if (this.input.keyboard) {
      this.updateKeyboard = createKeyboardInput(this.input.keyboard, camera);
      this.input.keyboard.on("keydown-ESC", this.selection.clear);
    }

    this.hoverMarker = new TileMarker(this, "tile-hover", this.map);
    this.input.on(
      Phaser.Input.Events.POINTER_MOVE,
      (pointer: Phaser.Input.Pointer) => {
        // A finger does not hover, so touch never shows the marker.
        this.isMouseOver = !pointer.wasTouch;
      },
    );
    this.input.on(Phaser.Input.Events.GAME_OUT, () => {
      this.isMouseOver = false;
    });

    const selectedMarker = new TileMarker(this, "tile-selected", this.map);
    const unsubscribe = this.selection.subscribe(() =>
      selectedMarker.show(this.selection.getSnapshot()),
    );

    this.scale.on(Phaser.Scale.Events.RESIZE, camera.apply);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, camera.apply);
      unsubscribe();
    });

    this.engine.start();
  }

  /** Does nothing until the scene has been created. */
  zoomBy(factor: number): void {
    this.cameraController?.zoomBy(factor);
  }

  update(_time: number, deltaMs: number): void {
    this.updateKeyboard?.(deltaMs);
    this.updateHover();
    // Phaser smooths deltaMs, which would make the simulation clock drift.
    this.engine.advance(Math.max(0, this.game.loop.rawDelta));
  }

  /** Runs every frame, because the map can move under a still pointer. */
  private updateHover(): void {
    const { x, y } = this.input.activePointer;
    const { scrollX, scrollY, zoom } = this.cameras.main;
    const view = this.isMouseOver
      ? [x, y, scrollX, scrollY, zoom].join()
      : "none";
    if (view === this.lastHoverView) return;
    this.lastHoverView = view;
    this.hoverMarker?.show(this.isMouseOver ? this.tileAt(x, y) : null);
  }

  private selectAt(screenX: number, screenY: number): void {
    const position = this.tileAt(screenX, screenY);
    this.selection.select(
      position
        ? { ...position, ...this.map.tiles[position.row][position.column] }
        : null,
    );
  }

  private tileAt(screenX: number, screenY: number): TilePosition | undefined {
    const point = this.cameras.main.getWorldPoint(screenX, screenY);
    return pickTile(point, this.map, this.objects, this.textures);
  }
}
