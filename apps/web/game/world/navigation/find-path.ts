import type { TerrainMap, Tile } from "../../config/starter-map";
import { MAX_CLIMB } from "../../config/units";
import type { TilePosition } from "../../types/position";
import type { Unit } from "../../types/unit";

export type TileBlocker = "water" | "occupied";

/** Returns why nobody can stand on a tile, or undefined if they can. */
export function getBlocker(tile: Tile): TileBlocker | undefined {
  if (tile.terrain === "water") return "water";
  if (tile.object) return "occupied";
  return undefined;
}

export function isSameTile(a: TilePosition, b: TilePosition): boolean {
  return a.column === b.column && a.row === b.row;
}

/** Whether two tiles share an edge and are close enough in height to cross. */
export function isWithinReach(
  map: TerrainMap,
  a: TilePosition,
  b: TilePosition,
): boolean {
  const distance = Math.abs(a.column - b.column) + Math.abs(a.row - b.row);
  const climb = Math.abs(
    map.tiles[a.row][a.column].height - map.tiles[b.row][b.column].height,
  );
  return distance === 1 && climb <= MAX_CLIMB;
}

const directions = [
  { column: 1, row: 0 },
  { column: 0, row: 1 },
  { column: -1, row: 0 },
  { column: 0, row: -1 },
] as const;

/**
 * Finds a shortest walkable route to the nearest goal, without the starting
 * tile. Returns undefined if there is none. Every step costs the same, so a
 * breadth-first search is enough.
 */
export function findPath(
  map: TerrainMap,
  from: TilePosition,
  isGoal: (tile: TilePosition) => boolean,
): TilePosition[] | undefined {
  const indexOf = ({ column, row }: TilePosition) => row * map.columns + column;
  const cameFrom = new Map<number, TilePosition | null>([
    [indexOf(from), null],
  ]);
  const queue: TilePosition[] = [from];

  // The queue grows while it is being read.
  for (const current of queue) {
    if (isGoal(current)) {
      const path: TilePosition[] = [];
      let step = current;
      let previous = cameFrom.get(indexOf(step));
      while (previous) {
        path.push(step);
        step = previous;
        previous = cameFrom.get(indexOf(step));
      }
      return path.reverse();
    }

    for (const direction of directions) {
      const next = {
        column: current.column + direction.column,
        row: current.row + direction.row,
      };
      const tile = map.tiles[next.row]?.[next.column];
      if (!tile || cameFrom.has(indexOf(next)) || getBlocker(tile)) continue;
      if (!isWithinReach(map, current, next)) continue;
      cameFrom.set(indexOf(next), current);
      queue.push(next);
    }
  }
  return undefined;
}

/**
 * Finds a new path for a unit that may already be walking. A unit between two
 * tiles finishes that step before it turns.
 */
export function findUnitPath(
  map: TerrainMap,
  unit: Unit,
  isGoal: (tile: TilePosition) => boolean,
): TilePosition[] | undefined {
  const currentStep = unit.path.slice(0, unit.stepTicks > 0 ? 1 : 0);
  const route = findPath(map, currentStep[0] ?? unit.tile, isGoal);
  return route && [...currentStep, ...route];
}
