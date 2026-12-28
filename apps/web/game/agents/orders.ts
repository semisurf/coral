import { continueBuilding } from "../actions/continue-building";
import { moveUnit } from "../actions/move-unit";
import { isFinished } from "../config/buildings";
import type { Tile } from "../config/starter-map";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { isDock } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";

/** Farthest tile a unit strolls to or builds on, along each axis. */
const STROLL_DISTANCE = 4;

export function findTiles(
  world: WorldState,
  isWanted: (tile: Tile, position: TilePosition) => boolean,
): TilePosition[] {
  return world
    .getSnapshot()
    .map.tiles.flatMap((tiles, row) =>
      tiles.flatMap((tile, column) =>
        isWanted(tile, { column, row }) ? [{ column, row }] : [],
      ),
    );
}

export function pickNearby(
  { column, row }: TilePosition,
  random: Random,
  distance = STROLL_DISTANCE,
): TilePosition {
  const offset = () => random.integer(-distance, distance);
  return { column: column + offset(), row: row + offset() };
}

/** Goes on with a site that nobody is working on any more. */
export function resumeBuilding(world: WorldState, actor: Unit): boolean {
  const { units } = world.getSnapshot();
  if (units.some((unit) => unit !== actor && isBuilder(unit, actor))) {
    return false;
  }
  const [site] = findTiles(
    world,
    ({ building }) =>
      building?.owner === actor.civilisation && !isFinished(building),
  );
  return site !== undefined && continueBuilding(world, actor.id, site).ok;
}

function isBuilder({ civilisation, task }: Unit, actor: Unit): boolean {
  return civilisation === actor.civilisation && task?.kind === "build";
}

/** Takes a short walk when there is nothing to do. */
export function stroll(world: WorldState, actor: Unit, random: Random): void {
  const target = pickNearby(actor.tile, random);
  const ground = world.getSnapshot().map.tiles[target.row]?.[target.column];
  // Strolls stay on land and leave the port free for boats.
  if (!ground || ground.terrain === "water" || isDock(ground)) return;
  moveUnit(world, actor.id, target);
}
