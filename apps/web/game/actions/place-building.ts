import { BUILDINGS, type BuildingType } from "../config/buildings";
import { RESOURCE_TYPES } from "../config/resources";
import type { TilePosition } from "../types/position";
import type { Civilisation, Unit } from "../types/unit";
import {
  findPathBeside,
  isBerth,
  isBesideDock,
  isDock,
} from "../world/navigation/find-path";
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
function pay(
  stockpile: Stockpile,
  type: BuildingType,
  owner: Civilisation,
): Stockpile | undefined {
  const cost = BUILDINGS[type].cost[owner];
  if (!cost) return undefined;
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
  if (unit.type === "dog") return "cannot-work";
  const tile = state.map.tiles[target.row]?.[target.column];
  if (!tile) return "off-map";

  if (unit.satiety === 0) return "too-weak";
  const owner = unit.civilisation;
  const { site, limit, cost } = BUILDINGS[type];
  if (!cost[owner]) return "cannot-build";
  if (countBuildings(state, type, owner) >= limit) return "limit-reached";
  if (site === "port") {
    if (!isBerth(state.map, target)) return "needs-port";
  } else {
    if (tile.terrain === "water") return "needs-land";
    // A building there could cut the port off from the island.
    if (isDock(tile) || isBesideDock(state.map, target)) return "blocks-port";
  }
  const isTaken =
    tile.object ||
    tile.building ||
    tile.structure ||
    isReserved(state.units, unit, target) ||
    state.units.some((other) => isUnitOn(other, target));
  if (isTaken) return "occupied";

  const map = replaceTile(state.map, target, {
    building: { type, owner, progress: 0 },
    // Clears anything coming back there.
    regrowth: undefined,
  });
  const path = findPathBeside({ ...state, map }, unit, target);
  if (!path) return "unreachable";
  const stockpile = pay(state.stockpiles[owner], type, owner);
  if (!stockpile) return "cannot-afford";

  const builder: Unit = {
    ...unit,
    path,
    task: { kind: "build", tile: target },
  };
  return {
    ...state,
    map,
    stockpiles: { ...state.stockpiles, [owner]: stockpile },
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
