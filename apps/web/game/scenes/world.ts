import * as Phaser from "phaser";
import { continueBuilding } from "../actions/continue-building";
import { gatherResource } from "../actions/gather-resource";
import { moveUnit } from "../actions/move-unit";
import { canPlaceBuilding, placeBuilding } from "../actions/place-building";
import { visitMarket } from "../actions/visit-market";
import type { ActionResult } from "../actions/action-result";
import { CameraController } from "../camera/camera-controller";
import { isFinished } from "../config/buildings";
import { getLight } from "../config/day-cycle";
import { getSeason, type Season } from "../config/seasons";
import { isAsleep, PLAYER_CIVILISATION, takesOrders } from "../config/units";
import type { Engine } from "../core/engine";
import { createKeyboardInput } from "../input/keyboard-input";
import { bindPointerInput } from "../input/pointer-input";
import type { Selection } from "../input/selection";
import { Daylight } from "../rendering/daylight";
import { clampToMap, tileToWorld } from "../rendering/isometric";
import { ObjectRenderer } from "../rendering/object-renderer";
import { PlacementPreview } from "../rendering/placement-preview";
import { SleepMarks } from "../rendering/sleep-marks";
import { renderTerrain } from "../rendering/terrain-renderer";
import { TileMarker } from "../rendering/tile-marker";
import { pickTile } from "../rendering/tile-picker";
import { UnitBars } from "../rendering/unit-bars";
import { placeUnit, UnitRenderer } from "../rendering/unit-renderer";
import type { TilePosition, WorldPoint } from "../types/position";
import type { WorldState } from "../world/state/world-state";

/** Extra pixels around a unit that still count as clicking it. */
const UNIT_CLICK_MARGIN = 4;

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
  private unitBars?: UnitBars;
  private sleepMarks?: SleepMarks;
  private daylight?: Daylight;
  private markers?: Markers;
  private showSeasonOnTerrain?: (season: Season) => void;
  private objectRenderer?: ObjectRenderer;
  private preview?: PlacementPreview;
  private hoveredTile?: TilePosition;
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
    const { map } = this.world.getSnapshot();
    this.showSeasonOnTerrain = renderTerrain(this, map);
    this.objectRenderer = new ObjectRenderer(this);
    this.preview = new PlacementPreview(this);
    this.unitRenderer = new UnitRenderer(this, map);
    this.unitBars = new UnitBars(this);
    this.sleepMarks = new SleepMarks(this);
    this.daylight = new Daylight(this, map);
    this.markers = {
      hover: new TileMarker(this, "tile-hover", map),
      selected: new TileMarker(this, "tile-selected", map),
      target: new TileMarker(this, "move-target", map),
    };

    const camera = new CameraController(
      this.cameras.main,
      tileToWorld(this.findPlayerTile()),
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

    this.scene.launch("weather");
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
    const state = this.world.getSnapshot();
    this.unitRenderer?.update(state, this.engine.tickProgress);
    this.unitBars?.update(state, this.engine.tickProgress);
    const { tick } = this.engine.getSnapshot();
    const now = tick + this.engine.tickProgress;
    this.sleepMarks?.update(state, now);
    const light = getLight(now);
    this.daylight?.update(light);
    // The object under the pointer may have changed, so look again.
    const season = getSeason(tick);
    this.showSeasonOnTerrain?.(season);
    if (this.objectRenderer?.update(state.map, season)) {
      this.lastHoverView = "";
    }
    this.objectRenderer?.setLamps(light.lamps);
    this.updateHover();
    this.updateSelection();
    this.updatePreview();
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
    this.hoveredTile = this.isMouseOver
      ? this.tileAt(this.toWorld(x, y))
      : undefined;
    this.markers?.hover.showOnTile(this.hoveredTile);
  }

  /** Runs every frame, because the world can change under a still pointer. */
  private updatePreview(): void {
    const selected = this.selection.getSnapshot();
    const tile = this.hoveredTile;
    if (selected?.kind !== "placement" || !tile) return this.preview?.hide();
    const { unitId, building } = selected;
    this.preview?.show(
      building,
      tile,
      this.world.getSnapshot().map.tiles[tile.row][tile.column].height,
      canPlaceBuilding(this.world, unitId, building, tile),
    );
  }

  private updateSelection(): void {
    if (!this.markers) return;
    const { selected: marker, target } = this.markers;
    const selected = this.selection.getSnapshot();
    const unit =
      selected && selected.kind !== "tile"
        ? this.world.getUnit(selected.unitId)
        : undefined;

    target.showOnTile(
      unit && !isAsleep(unit)
        ? (unit.task?.tile ?? unit.path.at(-1))
        : undefined,
    );
    if (unit) {
      const { ground, depth } = placeUnit(
        unit,
        this.world.getSnapshot().map,
        this.engine.tickProgress,
      );
      marker.showAt(ground, depth);
    } else {
      marker.showOnTile(selected?.kind === "tile" ? selected.tile : undefined);
    }
  }

  /** Selects a unit or tile, gives an order or places a building. */
  private handleClick(screenX: number, screenY: number): void {
    const point = this.toWorld(screenX, screenY);
    const selected = this.selection.getSnapshot();
    if (selected?.kind === "placement") {
      const site = this.tileAt(point);
      if (!site) return;
      const { unitId, building } = selected;
      const result = placeBuilding(this.world, unitId, building, site);
      return this.selection.select(
        result.ok
          ? { kind: "unit", unitId }
          : { ...selected, orderError: result.error },
      );
    }

    // Units are small, so be generous, but not when that could block an order.
    const orderedUnitId =
      selected?.kind === "unit" && this.canOrder(selected.unitId)
        ? selected.unitId
        : undefined;
    const margin = orderedUnitId ? 0 : UNIT_CLICK_MARGIN;
    const unitId = this.unitRenderer?.unitAt(point, margin);
    if (unitId) return this.selection.select({ kind: "unit", unitId });

    const tile = this.tileAt(point);
    if (!tile) return this.selection.clear();

    if (!orderedUnitId) {
      return this.selection.select({ kind: "tile", tile });
    }
    const result = this.giveOrder(orderedUnitId, tile);
    this.selection.select({
      kind: "unit",
      unitId: orderedUnitId,
      orderError: result.ok ? undefined : result.error,
    });
  }

  private canOrder(unitId: string): boolean {
    const unit = this.world.getUnit(unitId);
    return unit !== undefined && takesOrders(unit);
  }

  /** The view starts at the player's first unit. */
  private findPlayerTile(): TilePosition {
    const unit = this.world
      .getSnapshot()
      .units.find(({ civilisation }) => civilisation === PLAYER_CIVILISATION);
    return unit?.tile ?? { column: 0, row: 0 };
  }

  /** The order depends on what is on the tile. */
  private giveOrder(unitId: string, tile: TilePosition): ActionResult {
    const { object, building, structure } =
      this.world.getSnapshot().map.tiles[tile.row][tile.column];
    if (object) return gatherResource(this.world, unitId, tile);
    if (structure === "market") return visitMarket(this.world, unitId, tile);
    if (building && !isFinished(building)) {
      return continueBuilding(this.world, unitId, tile);
    }
    return moveUnit(this.world, unitId, tile);
  }

  private toWorld(screenX: number, screenY: number): WorldPoint {
    return this.cameras.main.getWorldPoint(screenX, screenY);
  }

  private tileAt(point: WorldPoint): TilePosition | undefined {
    return pickTile(
      point,
      this.world.getSnapshot().map,
      this.objectRenderer?.objects ?? [],
      this.textures,
    );
  }
}
