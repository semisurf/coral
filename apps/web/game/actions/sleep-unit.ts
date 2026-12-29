import { isFinished } from "../config/buildings";
import type { Tile } from "../config/starter-map";
import { needsSleep } from "../config/units";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { findPathBeside, isWater } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Whether a unit can sleep beside what stands on a tile. */
export function isHome(
  { building, structure }: Tile,
  { type, civilisation }: Pick<Unit, "type" | "civilisation">,
): boolean {
  if (structure === "apartment") return civilisation === "hybrids";
  if (!building || building.owner !== civilisation) return false;
  const isKennel = type === "dog" && building.type === "dog-house";
  return (building.type === "house" || isKennel) && isFinished(building);
}

/** Orders a unit to sleep beside a home, or right where it is without one. */
export function sleepUnit(
  world: WorldState,
  unitId: string,
  home?: TilePosition,
): ActionResult {
  const state = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };
  if (!needsSleep(unit)) return { ok: false, error: "cannot-sleep" };

  if (!home) {
    // A unit between two tiles finishes that step first.
    const path = unit.path.slice(0, unit.stepTicks > 0 ? 1 : 0);
    const tile = path[0] ?? unit.tile;
    if (isWater(state.map, tile)) return { ok: false, error: "needs-land" };
    world.replaceUnit({ ...unit, path, task: { kind: "sleep", tile } });
    return { ok: true };
  }

  const tile = state.map.tiles[home.row]?.[home.column];
  if (!tile) return { ok: false, error: "off-map" };
  if (!isHome(tile, unit)) return { ok: false, error: "not-yours" };
  // At the front, where the door is, if there is room.
  const isFront = ({ column, row }: TilePosition) =>
    column > home.column || row > home.row;
  const path =
    findPathBeside(state, unit, home, isFront) ??
    findPathBeside(state, unit, home);
  if (!path) return { ok: false, error: "unreachable" };

  world.replaceUnit({ ...unit, path, task: { kind: "sleep", tile: home } });
  return { ok: true };
}
