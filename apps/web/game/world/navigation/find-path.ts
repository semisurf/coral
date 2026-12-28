import type { TerrainMap, Tile } from "../../config/starter-map";
import { MAX_CLIMB } from "../../config/units";
import type { TilePosition } from "../../types/position";

export type TileBlocker = "water" | "occupied";

/** Returns why nobody can stand on a tile, or undefined if they can. */
export function getBlocker(tile: Tile): TileBlocker | undefined {
  if (tile.terrain === "water") return "water";
  if (tile.object) return "occupied";
  return undefined;
}

const directions = [
  { column: 1, row: 0 },
  { column: 0, row: 1 },
  { column: -1, row: 0 },
  { column: 0, row: -1 },
] as const;

/**
 * Finds a shortest walkable route, without the starting tile.
 * Returns undefined if there is none. Every step costs the same, so a
 * breadth-first search is enough.
 */
export function findPath(
  map: TerrainMap,
  from: TilePosition,
  to: TilePosition,
): TilePosition[] | undefined {
  const indexOf = ({ column, row }: TilePosition) => row * map.columns + column;
  const cameFrom = new Map<number, TilePosition | null>([
    [indexOf(from), null],
  ]);
  const queue: TilePosition[] = [from];
  const target = indexOf(to);

  // The queue grows while it is being read.
  for (const current of queue) {
    if (indexOf(current) === target) break;
    const { height } = map.tiles[current.row][current.column];

    for (const direction of directions) {
      const next = {
        column: current.column + direction.column,
        row: current.row + direction.row,
      };
      const tile = map.tiles[next.row]?.[next.column];
      if (!tile || cameFrom.has(indexOf(next))) continue;
      if (getBlocker(tile)) continue;
      if (Math.abs(tile.height - height) > MAX_CLIMB) continue;
      cameFrom.set(indexOf(next), current);
      queue.push(next);
    }
  }

  if (!cameFrom.has(target)) return undefined;
  const path: TilePosition[] = [];
  let step: TilePosition = to;
  for (
    let previous = cameFrom.get(target);
    previous;
    previous = cameFrom.get(indexOf(previous))
  ) {
    path.push(step);
    step = previous;
  }
  return path.reverse();
}
