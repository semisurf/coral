import type { TerrainMap, Tile } from "../../config/starter-map";
import type { TilePosition } from "../../types/position";

/** Returns a copy of the map with some properties of one tile changed. */
export function replaceTile(
  map: TerrainMap,
  { column, row }: TilePosition,
  changes: Partial<Tile>,
): TerrainMap {
  const tile = { ...map.tiles[row][column], ...changes };
  return {
    ...map,
    tiles: map.tiles.map((tiles, index) =>
      index === row ? tiles.with(column, tile) : tiles,
    ),
  };
}
