import type { TilePosition } from "../types/position";
import {
  findPath,
  getBlocker,
  type TileBlocker,
} from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";

export type MoveError =
  TileBlocker | "unknown-unit" | "off-map" | "unreachable";

export type MoveResult =
  { readonly ok: true } | { readonly ok: false; readonly error: MoveError };

/** Orders a unit to walk to a tile. An invalid order changes nothing. */
export function moveUnit(
  world: WorldState,
  unitId: string,
  target: TilePosition,
): MoveResult {
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };

  const tile = world.map.tiles[target.row]?.[target.column];
  if (!tile) return { ok: false, error: "off-map" };
  const blocker = getBlocker(tile);
  if (blocker) return { ok: false, error: blocker };

  // A unit between two tiles finishes that step before it turns.
  const currentStep = unit.path.slice(0, unit.stepTicks > 0 ? 1 : 0);
  const route = findPath(world.map, currentStep[0] ?? unit.tile, target);
  if (!route) return { ok: false, error: "unreachable" };

  const path = [...currentStep, ...route];
  world.setUnits(
    world
      .getUnits()
      .map((other) => (other === unit ? { ...unit, path } : other)),
  );
  return { ok: true };
}
