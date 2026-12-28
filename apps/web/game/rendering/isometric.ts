import type { MapSize, TilePosition, WorldPoint } from "../types/position";

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
/** Pixels between one ground level and the next. */
export const LEVEL_HEIGHT = 8;
/** Level the sides reach down to at the edge of the map. */
export const EDGE_LEVEL = -2;
/** Distance from a tile centre down to the bottom edge of standing artwork. */
export const FOOT_OFFSET = 4;
/** The same for buildings, which fill most of their tile. */
export const BUILDING_FOOT_OFFSET = 14;

/** Returns the centre of a tile at ground level 0 in world space. */
export function tileToWorld({ column, row }: TilePosition): WorldPoint {
  return {
    x: ((column - row) * TILE_WIDTH) / 2,
    y: ((column + row) * TILE_HEIGHT) / 2,
  };
}

/** Returns the centre of a tile's top face when raised to a ground level. */
export function tileSurface(tile: TilePosition, height: number): WorldPoint {
  const { x, y } = tileToWorld(tile);
  return { x, y: y - height * LEVEL_HEIGHT };
}

/** Draw order: tiles nearer the viewer have a higher depth. */
export function tileDepth({ column, row }: TilePosition): number {
  return column + row;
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
