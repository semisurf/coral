import type { TilePosition } from "../types/position";
import { findPathBeside } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Orders a unit to walk to a market, where it can trade. */
export function visitMarket(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): ActionResult {
  const state = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };

  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  if (tile.structure !== "market") return { ok: false, error: "cannot-trade" };

  const path = findPathBeside(state, unit, target);
  if (!path) return { ok: false, error: "unreachable" };

  world.replaceUnit({ ...unit, path, task: undefined });
  return { ok: true };
}
