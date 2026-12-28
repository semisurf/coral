import { isFinished } from "../config/buildings";
import type { TilePosition } from "../types/position";
import { findPathBeside } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Orders a unit to work on a building that is not finished yet. */
export function continueBuilding(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): ActionResult {
  const state = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };
  if (unit.type === "dog") return { ok: false, error: "cannot-work" };

  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  if (!tile.building || isFinished(tile.building)) {
    return { ok: false, error: "nothing-to-build" };
  }
  if (tile.building.owner !== unit.civilisation) {
    return { ok: false, error: "not-yours" };
  }
  if (unit.satiety === 0) return { ok: false, error: "too-weak" };

  const path = findPathBeside(state, unit, target);
  if (!path) return { ok: false, error: "unreachable" };

  world.replaceUnit({ ...unit, path, task: { kind: "build", tile: target } });
  return { ok: true };
}
