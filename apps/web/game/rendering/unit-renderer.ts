import type * as Phaser from "phaser";
import { asleepKey, ASSET_SCALE, buildingKey, unitKey } from "../config/assets";
import { TICKS_PER_RESOURCE } from "../config/resources";
import type { TerrainMap } from "../config/starter-map";
import { isAsleep, TICKS_PER_TILE } from "../config/units";
import type { WorldPoint } from "../types/position";
import type { Unit } from "../types/unit";
import { isWater } from "../world/navigation/find-path";
import type { WorldSnapshot } from "../world/state/world-state";
import {
  BUILDING_FOOT_OFFSET,
  FOOT_OFFSET,
  tileDepth,
  tileSurface,
} from "./isometric";

const BOB_HEIGHT = 1.5;

export interface UnitPlacement {
  readonly ground: WorldPoint;
  readonly depth: number;
}

/**
 * Works out where a unit stands on screen. tickProgress is how far the clock
 * is towards the next tick, which keeps movement smooth between ticks.
 */
export function placeUnit(
  { tile, path, stepTicks }: Unit,
  map: TerrainMap,
  tickProgress: number,
): UnitPlacement {
  const heightOf = ({ column, row }: Unit["tile"]) =>
    map.tiles[row][column].height;
  const from = tileSurface(tile, heightOf(tile));
  const next = path[0];
  if (!next) return { ground: from, depth: tileDepth(tile) };

  const to = tileSurface(next, heightOf(next));
  const progress = Math.min((stepTicks + tickProgress) / TICKS_PER_TILE, 1);
  // Tiles meet halfway, so change height there and not along the whole step.
  const climb = Math.min(Math.max((progress - 0.35) / 0.3, 0), 1);
  const flatFrom = tileSurface(tile, 0).y;
  const flatTo = tileSurface(next, 0).y;
  return {
    ground: {
      x: from.x + (to.x - from.x) * progress,
      y:
        flatFrom +
        (flatTo - flatFrom) * progress +
        (from.y - flatFrom) * (1 - climb) +
        (to.y - flatTo) * climb,
    },
    // Stay in front of both tiles while crossing between them.
    depth: Math.max(tileDepth(tile), tileDepth(next)),
  };
}

/** Ticks of work a unit has done, which drives its working animation. */
function getWorkTicks({ task }: Unit, map: TerrainMap): number {
  if (task?.kind === "gather") return task.ticks;
  if (task?.kind !== "build") return 0;
  return map.tiles[task.tile.row][task.tile.column].building?.progress ?? 0;
}

/** Draws units and finds the one under a point. */
export class UnitRenderer {
  private readonly images = new Map<string, Phaser.GameObjects.Image>();
  private readonly boats = new Map<string, Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: TerrainMap,
  ) {}

  update({ map, units }: WorldSnapshot, tickProgress: number): void {
    for (const unit of units) {
      const { ground, depth } = placeUnit(unit, this.map, tickProgress);
      const stepProgress =
        unit.path.length > 0
          ? (unit.stepTicks + tickProgress) / TICKS_PER_TILE
          : (getWorkTicks(unit, map) + tickProgress) / TICKS_PER_RESOURCE;
      const isSailing = isWater(this.map, unit.tile);
      const isWorking =
        unit.task?.kind === "gather" || unit.task?.kind === "build";
      const isBusy = !isSailing && (unit.path.length > 0 || isWorking);
      const bob = isBusy
        ? Math.abs(Math.sin(stepProgress * Math.PI * 2)) * BOB_HEIGHT
        : 0;
      // Someone who lies down fills the tile, as a building does.
      const footOffset = isAsleep(unit) ? BUILDING_FOOT_OFFSET : FOOT_OFFSET;
      this.imageFor(unit)
        .setPosition(ground.x, ground.y + footOffset - bob)
        // Just below the objects on tiles at the same distance.
        .setDepth(depth + 0.4);
      if (isSailing) this.showBoat(unit, tickProgress);
      else this.boats.get(unit.id)?.setVisible(false);
    }
  }

  /** The boat carries its unit over water, and stays put as it steps ashore. */
  private showBoat(unit: Unit, tickProgress: number): void {
    const next = unit.path[0];
    const isLanding = next !== undefined && !isWater(this.map, next);
    const { ground, depth } = placeUnit(
      isLanding ? { ...unit, path: [] } : unit,
      this.map,
      tickProgress,
    );
    let image = this.boats.get(unit.id);
    if (!image) {
      image = this.scene.add
        .image(0, 0, buildingKey("boat", unit.civilisation, true))
        .setOrigin(0.5, 1)
        .setScale(1 / ASSET_SCALE);
      this.boats.set(unit.id, image);
    }
    // The artwork points along the columns, so mirror it to go along the rows.
    if (next) image.setFlipX(next.row !== unit.tile.row);
    image
      .setPosition(ground.x, ground.y + BUILDING_FOOT_OFFSET)
      .setDepth(depth + 0.3)
      .setVisible(true);
  }

  /** Finds a unit at a point, or within a margin of it in pixels. */
  unitAt({ x, y }: WorldPoint, margin: number): string | undefined {
    for (const [id, image] of this.images) {
      const { left, right, top, bottom } = image.getBounds();
      const isInside =
        x >= left - margin &&
        x <= right + margin &&
        y >= top - margin &&
        y <= bottom + margin;
      if (isInside) return id;
    }
    return undefined;
  }

  private imageFor(unit: Unit): Phaser.GameObjects.Image {
    const standing = unitKey(unit);
    const texture = isAsleep(unit) ? asleepKey(standing) : standing;
    let image = this.images.get(unit.id);
    if (!image) {
      image = this.scene.add
        .image(0, 0, texture)
        .setOrigin(0.5, 1)
        .setScale(1 / ASSET_SCALE);
      this.images.set(unit.id, image);
    }
    if (image.texture.key !== texture) image.setTexture(texture);
    return image;
  }
}
