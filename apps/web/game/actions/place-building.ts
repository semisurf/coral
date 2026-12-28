import { BUILDINGS, type BuildingType } from "../config/buildings";
import { RESOURCE_TYPES } from "../config/resources";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { findPathBeside } from "../world/navigation/find-path";
import { isReserved, isUnitOn } from "../world/navigation/unit-tiles";
import { countBuildings } from "../world/state/count-buildings";
import { replaceTile } from "../world/state/replace-tile";
import type {
  Stockpile,
  WorldSnapshot,
  WorldState,
} from "../world/state/world-state";
import type { ActionError, ActionResult } from "./action-result";

/** Takes the cost from the stockpile, or returns undefined if it is too low. */
function pay(stockpile: Stockpile, type: BuildingType): Stockpile | undefined {
  const { cost } = BUILDINGS[type];
  const left = { ...stockpile };
  for (const resource of RESOURCE_TYPES) {
    left[resource] -= cost[resource] ?? 0;
    if (left[resource] < 0) return undefined;
  }
  return left;
}

/** Works out the world after placing a building, or why it is not allowed. */
function planBuilding(
  state: WorldSnapshot,
  unitId: string,
  type: BuildingType,
  target: TilePosition,
): WorldSnapshot | ActionError {
  const unit = state.units.find(({ id }) => id === unitId);
  if (!unit) return "unknown-unit";
  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return "off-map";

  if (unit.health === 0) return "too-weak";
  const { site, limit } = BUILDINGS[type];
  if (countBuildings(state, type) >= limit) return "limit-reached";
  if (site === "land" && tile.terrain === "water") return "needs-land";
  if (site === "water" && tile.terrain !== "water") return "needs-water";
  const isTaken =
    tile.object ||
    tile.building ||
    isReserved(state.units, unit, target) ||
    state.units.some((other) => isUnitOn(other, target));
  if (isTaken) return "occupied";

  const map = replaceTile(state.map, target, {
    building: { type, progress: 0 },
    // Clears anything coming back there.
    regrowth: undefined,
  });
  const path = findPathBeside({ ...state, map }, unit, target);
  if (!path) return site === "water" ? "no-shore" : "unreachable";
  const stockpile = pay(state.stockpiles[unit.civilisation], type);
  if (!stockpile) return "cannot-afford";

  const builder: Unit = {
    ...unit,
    path,
    task: { kind: "build", tile: target },
  };
  return {
    map,
    stockpiles: { ...state.stockpiles, [unit.civilisation]: stockpile },
    units: state.units.map((other) => (other === unit ? builder : other)),
  };
}

/** Whether placeBuilding would be accepted now. */
export function canPlaceBuilding(
  world: WorldState,
  unitId: string,
  type: BuildingType,
  target: TilePosition,
): boolean {
  const plan = planBuilding(world.getSnapshot(), unitId, type, target);
  return typeof plan !== "string";
}

/** Pays for a building, marks out its site and sends a unit to build it. */
export function placeBuilding(
  world: WorldState,
  unitId: string,
  type: BuildingType,
  target: TilePosition,
): ActionResult {
  const plan = planBuilding(world.getSnapshot(), unitId, type, target);
  if (typeof plan === "string") return { ok: false, error: plan };
  world.update(plan);
  return { ok: true };
}
