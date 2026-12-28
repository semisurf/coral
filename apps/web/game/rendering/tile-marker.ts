import type * as Phaser from "phaser";
import { ASSET_SCALE, markerKey, type MarkerType } from "../config/assets";
import type { TerrainMap } from "../config/starter-map";
import type { TilePosition } from "../types/position";
import { tileDepth, tileSurface } from "./isometric";

/** Outline drawn on top of one tile. */
export class TileMarker {
  private readonly image: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    type: MarkerType,
    private readonly map: TerrainMap,
  ) {
    this.image = scene.add
      .image(0, 0, markerKey(type))
      .setScale(1 / ASSET_SCALE)
      .setVisible(false);
  }

  /** Moves the marker to a tile, or hides it when there is none. */
  show(tile: TilePosition | null | undefined): void {
    this.image.setVisible(Boolean(tile));
    if (!tile) return;
    const { height } = this.map.tiles[tile.row][tile.column];
    const { x, y } = tileSurface(tile, height);
    // Above the ground, but below the object standing on it.
    this.image.setPosition(x, y).setDepth(tileDepth(tile) + 0.25);
  }
}
