import type { TilePosition } from "../types/position";
import {
  findUnitPath,
  getBlocker,
  isSameTile,
} from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Orders a unit to walk to a tile. This ends any work it was doing. */
export function moveUnit(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): ActionResult {
  const { map } = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };

  const tile = map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  const blocker = getBlocker(tile);
  if (blocker) return { ok: false, error: blocker };

  const path = findUnitPath(map, unit, (position) =>
    isSameTile(position, target),
  );
  if (!path) return { ok: false, error: "unreachable" };

  world.replaceUnit({ ...unit, path, gathering: undefined });
  return { ok: true };
}
