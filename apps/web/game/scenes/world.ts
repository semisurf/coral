import * as Phaser from "phaser";
import { moveUnit } from "../actions/move-unit";
import { CameraController } from "../camera/camera-controller";
import type { Engine } from "../core/engine";
import { createKeyboardInput } from "../input/keyboard-input";
import { bindPointerInput } from "../input/pointer-input";
import type { Selection } from "../input/selection";
import { clampToMap, mapCenter } from "../rendering/isometric";
import {
  renderObjects,
  type RenderedObject,
} from "../rendering/object-renderer";
import { renderTerrain } from "../rendering/terrain-renderer";
import { TileMarker } from "../rendering/tile-marker";
import { pickTile } from "../rendering/tile-picker";
import { placeUnit, UnitRenderer } from "../rendering/unit-renderer";
import type { TilePosition, WorldPoint } from "../types/position";
import type { WorldState } from "../world/state/world-state";

interface Markers {
  readonly hover: TileMarker;
  readonly selected: TileMarker;
  readonly target: TileMarker;
}

/** Connects the simulation to rendering, camera and input. */
export class WorldScene extends Phaser.Scene {
  private cameraController?: CameraController;
  private updateKeyboard?: (deltaMs: number) => void;
  private unitRenderer?: UnitRenderer;
  private markers?: Markers;
  private objects: readonly RenderedObject[] = [];
  private isMouseOver = false;
  private lastHoverView = "";

  constructor(
    private readonly engine: Engine,
    private readonly world: WorldState,
    private readonly selection: Selection,
  ) {
    super("world");
  }

  create(): void {
    const { map } = this.world;
    renderTerrain(this, map);
    this.objects = renderObjects(this, map);
    this.unitRenderer = new UnitRenderer(this, map);
    this.markers = {
      hover: new TileMarker(this, "tile-hover", map),
      selected: new TileMarker(this, "tile-selected", map),
      target: new TileMarker(this, "move-target", map),
    };

    const camera = new CameraController(
      this.cameras.main,
      mapCenter(map),
      (point) => clampToMap(point, map),
    );
    this.cameraController = camera;
    bindPointerInput(this.input, camera, (x, y) => this.handleClick(x, y));
    if (this.input.keyboard) {
      this.updateKeyboard = createKeyboardInput(this.input.keyboard, camera);
      this.input.keyboard.on("keydown-ESC", this.selection.clear);
    }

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
    this.unitRenderer?.update(this.world.getUnits(), this.engine.tickProgress);
    this.updateHover();
    this.updateSelection();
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
    this.markers?.hover.showOnTile(
      this.isMouseOver ? this.tileAt(this.toWorld(x, y)) : undefined,
    );
  }

  private updateSelection(): void {
    if (!this.markers) return;
    const { selected: marker, target } = this.markers;
    const selected = this.selection.getSnapshot();
    const unit =
      selected?.kind === "unit"
        ? this.world.getUnit(selected.unitId)
        : undefined;

    target.showOnTile(unit?.path.at(-1));
    if (unit) {
      const { ground, depth } = placeUnit(
        unit,
        this.world.map,
        this.engine.tickProgress,
      );
      marker.showAt(ground, depth);
    } else {
      marker.showOnTile(selected?.kind === "tile" ? selected.tile : undefined);
    }
  }

  /** Selects a unit or tile, or sends the selected unit to a tile. */
  private handleClick(screenX: number, screenY: number): void {
    const point = this.toWorld(screenX, screenY);
    const unitId = this.unitRenderer?.unitAt(point);
    if (unitId) return this.selection.select({ kind: "unit", unitId });

    const tile = this.tileAt(point);
    if (!tile) return this.selection.clear();

    const selected = this.selection.getSnapshot();
    if (selected?.kind !== "unit") {
      return this.selection.select({ kind: "tile", tile });
    }
    const result = moveUnit(this.world, selected.unitId, tile);
    this.selection.select({
      kind: "unit",
      unitId: selected.unitId,
      orderError: result.ok ? undefined : result.error,
    });
  }

  private toWorld(screenX: number, screenY: number): WorldPoint {
    return this.cameras.main.getWorldPoint(screenX, screenY);
  }

  private tileAt(point: WorldPoint): TilePosition | undefined {
    return pickTile(point, this.world.map, this.objects, this.textures);
  }
}
