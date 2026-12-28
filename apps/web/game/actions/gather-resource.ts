import { OBJECT_RESOURCES } from "../config/resources";
import { UNIT_DIETS } from "../config/units";
import type { TilePosition } from "../types/position";
import { findPathBeside } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Orders a unit to walk next to an object and gather until it runs out. */
export function gatherResource(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): ActionResult {
  const state = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };

  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  if (!tile.object) return { ok: false, error: "nothing-to-gather" };
  // What it lives on is always allowed, or a weak unit could never recover.
  const { resource } = OBJECT_RESOURCES[tile.object.type];
  if (unit.health === 0 && resource !== UNIT_DIETS[unit.type]) {
    return { ok: false, error: "too-weak" };
  }

  const path = findPathBeside(state, unit, target);
  if (!path) return { ok: false, error: "unreachable" };

  world.replaceUnit({
    ...unit,
    path,
    task: { kind: "gather", tile: target, ticks: 0 },
  });
  return { ok: true };
}
