import type * as Phaser from "phaser";
import { ASSET_SCALE, seasonalKey, terrainKey } from "../config/assets";
import type { Season } from "../config/seasons";
import type { TerrainMap } from "../config/starter-map";
import { EDGE_LEVEL, tileDepth, tileSurface } from "./isometric";

/** Height steps covered by the sides of one terrain block. */
const BLOCK_LEVELS = 2;
/** The top face is centred a third of the way down the block artwork. */
const BLOCK_ORIGIN_Y = 1 / 3;

/**
 * Draws each tile as a stack of blocks, tall enough to hide any gap. Returns a
 * function that shows a season.
 */
export function renderTerrain(
  scene: Phaser.Scene,
  map: TerrainMap,
): (season: Season) => void {
  const blocks: { key: string; image: Phaser.GameObjects.Image }[] = [];
  const heightAt = (column: number, row: number) =>
    map.tiles[row]?.[column]?.height ?? EDGE_LEVEL;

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
        const key = terrainKey(terrain);
        const image = scene.add
          .image(x, y, key)
          .setOrigin(0.5, BLOCK_ORIGIN_Y)
          .setScale(1 / ASSET_SCALE)
          .setDepth(tileDepth({ column, row }));
        blocks.push({ key, image });
      }
    });
  });

  let shown: Season | undefined;
  return (season) => {
    if (season === shown) return;
    shown = season;
    for (const { key, image } of blocks) {
      image.setTexture(seasonalKey(key, season));
    }
  };
}
