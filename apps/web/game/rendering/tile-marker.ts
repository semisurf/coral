import type * as Phaser from "phaser";
import { ASSET_SCALE, markerKey, type MarkerType } from "../config/assets";
import type { TerrainMap } from "../config/starter-map";
import type { TilePosition, WorldPoint } from "../types/position";
import { tileDepth, tileSurface } from "./isometric";

/** Marker drawn flat on the ground. */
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

  hide(): void {
    this.image.setVisible(false);
  }

  /** Shows the marker on a tile, or hides it when there is none. */
  showOnTile(tile: TilePosition | undefined): void {
    if (!tile) return this.hide();
    const { height } = this.map.tiles[tile.row][tile.column];
    this.showAt(tileSurface(tile, height), tileDepth(tile));
  }

  /** Shows the marker at any ground point. */
  showAt({ x, y }: WorldPoint, groundDepth: number): void {
    // Above the ground, but below anything standing on it.
    this.image
      .setPosition(x, y)
      .setDepth(groundDepth + 0.25)
      .setVisible(true);
  }
}
