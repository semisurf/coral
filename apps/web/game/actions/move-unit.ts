import type { TilePosition } from "../types/position";
import {
  findUnitPath,
  isOccupied,
  isSameTile,
} from "../world/navigation/find-path";
import { isReserved } from "../world/navigation/unit-tiles";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/**
 * Orders a unit to go to a tile. This ends any work it was doing. A unit on
 * land takes a boat only when it is sent onto the water.
 */
export function moveUnit(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): ActionResult {
  const state = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };

  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  if (isOccupied(tile) || isReserved(state.units, unit, target)) {
    return { ok: false, error: "occupied" };
  }

  const isOnWater = tile.terrain === "water";
  const path = findUnitPath(state, unit, {
    isGoal: (position) => isSameTile(position, target),
    canBoard: isOnWater,
  });
  if (!path) {
    return { ok: false, error: isOnWater ? "needs-boat" : "unreachable" };
  }

  world.replaceUnit({ ...unit, path, task: undefined });
  return { ok: true };
}
