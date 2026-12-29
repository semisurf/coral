import { isFinished } from "../../config/buildings";
import type { TerrainMap, Tile } from "../../config/starter-map";
import { MAX_CLIMB } from "../../config/units";
import type { TilePosition } from "../../types/position";
import type { Unit } from "../../types/unit";
import type { WorldSnapshot } from "../state/world-state";
import { isReserved, isUnitOn } from "./unit-tiles";

/** Whether something fills a tile. A finished boat can be boarded. */
export function isOccupied({ object, building, structure }: Tile): boolean {
  if (object || structure) return true;
  return (
    building !== undefined &&
    !(building.type === "boat" && isFinished(building))
  );
}

export function isSameTile(a: TilePosition, b: TilePosition): boolean {
  return a.column === b.column && a.row === b.row;
}

/** Tiles between two tiles, counted along both axes. */
export function getDistance(a: TilePosition, b: TilePosition): number {
  return Math.abs(a.column - b.column) + Math.abs(a.row - b.row);
}

export function isWater(map: TerrainMap, tile: TilePosition): boolean {
  return map.tiles[tile.row][tile.column].terrain === "water";
}

/** Whether a tile is part of a port. */
export function isDock({ terrain }: Tile): boolean {
  return terrain === "dock" || terrain === "dock-metal";
}

/** Whether two tiles share an edge and are close enough in height to cross. */
function isWithinReach(
  map: TerrainMap,
  a: TilePosition,
  b: TilePosition,
): boolean {
  const climb = Math.abs(
    map.tiles[a.row][a.column].height - map.tiles[b.row][b.column].height,
  );
  return getDistance(a, b) === 1 && climb <= MAX_CLIMB;
}

/**
 * Whether a step is allowed by the ground. Units walk on land, get on water
 * only by boarding their own boat at a port, and sail until they land at one.
 */
function canCross(
  map: TerrainMap,
  { civilisation }: Unit,
  from: TilePosition,
  to: TilePosition,
): boolean {
  const tile = map.tiles[to.row][to.column];
  if (isOccupied(tile) || !isWithinReach(map, from, to)) return false;
  const isSailing = isWater(map, from);
  if (tile.terrain !== "water") return !isSailing || isDock(tile);
  if (isSailing) return tile.building === undefined;
  return (
    isDock(map.tiles[from.row][from.column]) &&
    tile.building?.owner === civilisation
  );
}

/** Units can pass each other on land, but a water tile holds only one boat. */
export function canStep(
  { map, units }: WorldSnapshot,
  unit: Unit,
  from: TilePosition,
  to: TilePosition,
): boolean {
  if (!canCross(map, unit, from, to)) return false;
  return (
    !isWater(map, to) ||
    !units.some((other) => other.id !== unit.id && isUnitOn(other, to))
  );
}

const directions = [
  { column: 1, row: 0 },
  { column: 0, row: 1 },
  { column: -1, row: 0 },
  { column: 0, row: -1 },
] as const;

/** Whether a tile shares an edge with a port. */
export function isBesideDock(
  { tiles }: TerrainMap,
  { column, row }: TilePosition,
): boolean {
  return directions.some((step) => {
    const tile = tiles[row + step.row]?.[column + step.column];
    return tile !== undefined && isDock(tile);
  });
}

/** Whether a boat can be built and parked on a tile. */
export function isBerth(map: TerrainMap, tile: TilePosition): boolean {
  return isWater(map, tile) && isBesideDock(map, tile);
}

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
function findPath(
  state: WorldSnapshot,
  unit: Unit,
  from: TilePosition,
  { isGoal, canBoard }: PathGoal,
): TilePosition[] | undefined {
  const { map } = state;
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
      if (cameFrom.has(indexOf(next)) || !canStep(state, unit, current, next))
        continue;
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
  state: WorldSnapshot,
  unit: Unit,
  goal: PathGoal,
): TilePosition[] | undefined {
  const currentStep = unit.path.slice(0, unit.stepTicks > 0 ? 1 : 0);
  const route = findPath(state, unit, currentStep[0] ?? unit.tile, goal);
  return route && [...currentStep, ...route];
}

/**
 * Finds a path to free land next to a tile, from where a unit can work on it.
 * Only the tiles beside it that pass the check count.
 */
export function findPathBeside(
  state: WorldSnapshot,
  unit: Unit,
  target: TilePosition,
  isWanted: (tile: TilePosition) => boolean = () => true,
): TilePosition[] | undefined {
  const { map, units } = state;
  return findUnitPath(state, unit, {
    isGoal: (tile) =>
      !isWater(map, tile) &&
      isWithinReach(map, tile, target) &&
      isWanted(tile) &&
      !isReserved(units, unit, tile),
    canBoard: false,
  });
}

/** Whether a unit stands still next to a market. */
export function isAtMarket(map: TerrainMap, { tile, path }: Unit): boolean {
  return (
    path.length === 0 &&
    !isWater(map, tile) &&
    directions.some((step) => {
      const column = tile.column + step.column;
      const row = tile.row + step.row;
      return (
        map.tiles[row]?.[column]?.structure === "market" &&
        isWithinReach(map, tile, { column, row })
      );
    })
  );
}

/** Finds empty land next to a tile that also passes a check. */
export function findFreeTileBeside(
  map: TerrainMap,
  { column, row }: TilePosition,
  isFree: (tile: TilePosition) => boolean,
): TilePosition | undefined {
  return directions
    .map((step) => ({ column: column + step.column, row: row + step.row }))
    .find((tile) => {
      const ground = map.tiles[tile.row]?.[tile.column];
      return (
        ground !== undefined &&
        ground.terrain !== "water" &&
        !isOccupied(ground) &&
        isWithinReach(map, tile, { column, row }) &&
        isFree(tile)
      );
    });
}
