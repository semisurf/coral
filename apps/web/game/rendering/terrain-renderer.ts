import type * as Phaser from "phaser";
import { ASSET_SCALE, terrainKey } from "../config/assets";
import type { TerrainMap } from "../config/starter-map";
import { tileDepth, tileSurface } from "./isometric";

/** Height steps covered by the sides of one terrain block. */
const BLOCK_LEVELS = 2;
/** The top face is centred a third of the way down the block artwork. */
const BLOCK_ORIGIN_Y = 1 / 3;

/** Draws each tile as a stack of blocks, tall enough to hide any gap. */
export function renderTerrain(scene: Phaser.Scene, map: TerrainMap): void {
  // Beyond the map edge the ground drops by one full block.
  const heightAt = (column: number, row: number) =>
    map.tiles[row]?.[column]?.height ?? -BLOCK_LEVELS;

  map.tiles.forEach((tiles, row) => {
    tiles.forEach(({ terrain, height }, column) => {
      const lowestInFront = Math.min(
        heightAt(column + 1, row),
        heightAt(column, row + 1),
      );
      const drop = Math.max(height - lowestInFront, 1);
      const blockCount = Math.ceil(drop / BLOCK_LEVELS);

      // Bottom block first, so each one covers the top of the one below.
      for (let below = blockCount - 1; below >= 0; below--) {
        const { x, y } = tileSurface(
          { column, row },
          height - below * BLOCK_LEVELS,
        );
        scene.add
          .image(x, y, terrainKey(terrain))
          .setOrigin(0.5, BLOCK_ORIGIN_Y)
          .setScale(1 / ASSET_SCALE)
          .setDepth(tileDepth({ column, row }));
      }
    });
  });
}
