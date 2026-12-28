import * as Phaser from "phaser";
import type { TerrainMap, TerrainType } from "../config/starter-map";
import { TILE_HEIGHT, TILE_WIDTH, tileToWorld } from "./isometric";

const terrainColors: Record<TerrainType, number> = {
  water: 0x2f7f95,
  sand: 0xe5d3a1,
  grass: 0x7fb069,
  forest: 0x3f7d4e,
  rock: 0x8b8f94,
};

/** Draws the whole map once. */
export function renderTerrain(
  scene: Phaser.Scene,
  map: TerrainMap,
): Phaser.GameObjects.Graphics {
  const graphics = scene.add.graphics();
  graphics.lineStyle(1, 0x112e31, 0.18);

  map.tiles.forEach((tiles, row) => {
    tiles.forEach((terrain, column) => {
      const { x, y } = tileToWorld({ column, row });
      const corners = [
        new Phaser.Math.Vector2(x, y - TILE_HEIGHT / 2),
        new Phaser.Math.Vector2(x + TILE_WIDTH / 2, y),
        new Phaser.Math.Vector2(x, y + TILE_HEIGHT / 2),
        new Phaser.Math.Vector2(x - TILE_WIDTH / 2, y),
      ];
      graphics.fillStyle(terrainColors[terrain]);
      graphics.fillPoints(corners, true);
      graphics.strokePoints(corners, true);
    });
  });
  return graphics;
}
