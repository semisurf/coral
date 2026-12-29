import { isHome, sleepUnit } from "../actions/sleep-unit";
import { takesOrders } from "../config/units";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { getDistance } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import { findTiles } from "./orders";

/** Average ticks the player's idle settlers wait for orders before bed. */
const WAITING_TICKS = 40;

/** Whether a unit still has something to do before it goes to bed. */
function isBusy(world: WorldState, actor: Unit, random: Random): boolean {
  const { path, task } = actor;
  if (takesOrders(actor) && !world.getSnapshot().isAutoPlay) {
    // The player's orders come before sleep.
    const hasOrder = path.length > 0 || task !== undefined;
    return hasOrder || random.integer(1, WAITING_TICKS) > 1;
  }
  // Finishes the piece it is gathering.
  return task?.kind === "gather" && path.length === 0 && task.ticks > 0;
}

/** Homes a unit can use, the best first. Dogs like their own house most. */
function findHomes(world: WorldState, actor: Unit): TilePosition[] {
  const { tiles } = world.getSnapshot().map;
  const isShared = ({ column, row }: TilePosition) =>
    actor.type === "dog" && tiles[row][column].building?.type !== "dog-house";
  return findTiles(world, (tile) => isHome(tile, actor)).sort(
    (a, b) =>
      Number(isShared(a)) - Number(isShared(b)) ||
      getDistance(actor.tile, a) - getDistance(actor.tile, b),
  );
}

/** Sends a unit home for the night. Without a home it sleeps where it is. */
export function goToBed(world: WorldState, actor: Unit, random: Random): void {
  if (actor.task?.kind === "sleep" || isBusy(world, actor, random)) return;
  const hasBed = findHomes(world, actor).some(
    (home) => sleepUnit(world, actor.id, home).ok,
  );
  if (!hasBed) sleepUnit(world, actor.id);
}
