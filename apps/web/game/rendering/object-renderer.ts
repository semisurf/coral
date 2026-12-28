import type * as Phaser from "phaser";
import { ASSET_SCALE, natureKey } from "../config/assets";
import type { TerrainMap } from "../config/starter-map";
import { tileDepth, tileSurface } from "./isometric";

/** Distance from the tile centre down to the bottom edge of the artwork. */
const FOOT_OFFSET = 4;

/** Draws trees, bushes and rocks, standing in the middle of their tiles. */
export function renderObjects(scene: Phaser.Scene, map: TerrainMap): void {
  map.tiles.forEach((tiles, row) => {
    tiles.forEach(({ object, height }, column) => {
      if (!object) return;
      const { x, y } = tileSurface({ column, row }, height);
      scene.add
        .image(x, y + FOOT_OFFSET, natureKey(object))
        .setOrigin(0.5, 1)
        .setScale(1 / ASSET_SCALE)
        // Above its own tile, but behind every tile further forward.
        .setDepth(tileDepth({ column, row }) + 0.5);
    });
  });
}
