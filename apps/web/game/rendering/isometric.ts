import type { MapSize, TilePosition, WorldPoint } from "../types/position";

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

/** Returns the centre of a tile in world space. */
export function tileToWorld({ column, row }: TilePosition): WorldPoint {
  return {
    x: ((column - row) * TILE_WIDTH) / 2,
    y: ((column + row) * TILE_HEIGHT) / 2,
  };
}

/** Inverse of tileToWorld. The result can be fractional. */
export function worldToTile({ x, y }: WorldPoint): TilePosition {
  const across = x / TILE_WIDTH;
  const down = y / TILE_HEIGHT;
  return { column: down + across, row: down - across };
}

/** Moves a point to the nearest map edge, in tile space, if it is off the map. */
export function clampToMap(point: WorldPoint, map: MapSize): WorldPoint {
  const { column, row } = worldToTile(point);
  return tileToWorld({
    column: Math.min(Math.max(column, 0), map.columns - 1),
    row: Math.min(Math.max(row, 0), map.rows - 1),
  });
}

export function mapCenter(map: MapSize): WorldPoint {
  return tileToWorld({
    column: (map.columns - 1) / 2,
    row: (map.rows - 1) / 2,
  });
}
