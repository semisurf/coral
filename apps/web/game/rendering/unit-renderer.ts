import type * as Phaser from "phaser";
import { ASSET_SCALE, unitKey } from "../config/assets";
import type { TerrainMap } from "../config/starter-map";
import { TICKS_PER_TILE } from "../config/units";
import type { WorldPoint } from "../types/position";
import type { Unit } from "../types/unit";
import { FOOT_OFFSET, tileDepth, tileSurface } from "./isometric";

/** Extra pixels around a unit that still count as clicking it. */
const CLICK_MARGIN = 4;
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

/** Draws units and finds the one under a point. */
export class UnitRenderer {
  private readonly images = new Map<string, Phaser.GameObjects.Image>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: TerrainMap,
  ) {}

  update(units: readonly Unit[], tickProgress: number): void {
    for (const unit of units) {
      const { ground, depth } = placeUnit(unit, this.map, tickProgress);
      const stepProgress = (unit.stepTicks + tickProgress) / TICKS_PER_TILE;
      const bob =
        unit.path.length > 0
          ? Math.abs(Math.sin(stepProgress * Math.PI * 2)) * BOB_HEIGHT
          : 0;
      this.imageFor(unit)
        .setPosition(ground.x, ground.y + FOOT_OFFSET - bob)
        // Just below the objects on tiles at the same distance.
        .setDepth(depth + 0.4);
    }
  }

  unitAt({ x, y }: WorldPoint): string | undefined {
    for (const [id, image] of this.images) {
      const { left, right, top, bottom } = image.getBounds();
      const isInside =
        x >= left - CLICK_MARGIN &&
        x <= right + CLICK_MARGIN &&
        y >= top - CLICK_MARGIN &&
        y <= bottom + CLICK_MARGIN;
      if (isInside) return id;
    }
    return undefined;
  }

  private imageFor({ id, type }: Unit): Phaser.GameObjects.Image {
    let image = this.images.get(id);
    if (!image) {
      image = this.scene.add
        .image(0, 0, unitKey(type))
        .setOrigin(0.5, 1)
        .setScale(1 / ASSET_SCALE);
      this.images.set(id, image);
    }
    return image;
  }
}
