import type { TilePosition } from "../types/position";
import { findPathBeside } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Orders a robot to walk to a charger and stay until it is fully charged. */
export function chargeUnit(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): ActionResult {
  const state = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };

  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  if (tile.structure !== "charger" || unit.type !== "robot") {
    return { ok: false, error: "cannot-charge" };
  }

  const path = findPathBeside(state, unit, target);
  if (!path) return { ok: false, error: "unreachable" };

  world.replaceUnit({ ...unit, path, task: { kind: "charge", tile: target } });
  return { ok: true };
}
