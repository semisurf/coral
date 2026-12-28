import { isFinished } from "../../config/buildings";
import type { TerrainMap, Tile } from "../../config/starter-map";
import { MAX_CLIMB } from "../../config/units";
import type { TilePosition } from "../../types/position";
import type { Unit } from "../../types/unit";

/** Whether an object or building fills a tile. A finished boat can be boarded. */
export function isOccupied({ object, building }: Tile): boolean {
  if (object) return true;
  return (
    building !== undefined &&
    !(building.type === "boat" && isFinished(building))
  );
}

export function isSameTile(a: TilePosition, b: TilePosition): boolean {
  return a.column === b.column && a.row === b.row;
}

export function isWater(map: TerrainMap, tile: TilePosition): boolean {
  return map.tiles[tile.row][tile.column].terrain === "water";
}

/** Whether two tiles share an edge and are close enough in height to cross. */
function isWithinReach(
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

/**
 * Whether a unit can take a step. Units walk on land, get on water only by
 * boarding a boat, and then sail until they step ashore.
 */
export function canStep(
  map: TerrainMap,
  from: TilePosition,
  to: TilePosition,
): boolean {
  const tile = map.tiles[to.row][to.column];
  if (isOccupied(tile) || !isWithinReach(map, from, to)) return false;
  if (tile.terrain !== "water") return true;
  const hasBoat = tile.building !== undefined;
  return isWater(map, from) ? !hasBoat : hasBoat;
}

const directions = [
  { column: 1, row: 0 },
  { column: 0, row: 1 },
  { column: -1, row: 0 },
  { column: 0, row: -1 },
] as const;

interface PathGoal {
  readonly isGoal: (tile: TilePosition) => boolean;
  /** Whether the route may board boats on the way. */
  readonly canBoard: boolean;
}

/**
 * Finds a shortest route to the nearest goal, without the starting tile.
 * Returns undefined if there is none. Every step costs the same, so a
 * breadth-first search is enough.
 */
export function findPath(
  map: TerrainMap,
  from: TilePosition,
  { isGoal, canBoard }: PathGoal,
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
      if (!map.tiles[next.row]?.[next.column]) continue;
      if (cameFrom.has(indexOf(next)) || !canStep(map, current, next)) continue;
      const isBoarding = isWater(map, next) && !isWater(map, current);
      if (isBoarding && !canBoard) continue;
      cameFrom.set(indexOf(next), current);
      queue.push(next);
    }
  }
  return undefined;
}

/**
 * Finds a new path for a unit that may already be moving. A unit between two
 * tiles finishes that step before it turns.
 */
export function findUnitPath(
  map: TerrainMap,
  unit: Unit,
  goal: PathGoal,
): TilePosition[] | undefined {
  const currentStep = unit.path.slice(0, unit.stepTicks > 0 ? 1 : 0);
  const route = findPath(map, currentStep[0] ?? unit.tile, goal);
  return route && [...currentStep, ...route];
}

/** Finds a path to land next to a tile, from where a unit can work on it. */
export function findPathBeside(
  map: TerrainMap,
  unit: Unit,
  target: TilePosition,
): TilePosition[] | undefined {
  return findUnitPath(map, unit, {
    isGoal: (tile) => !isWater(map, tile) && isWithinReach(map, tile, target),
    canBoard: false,
  });
}
