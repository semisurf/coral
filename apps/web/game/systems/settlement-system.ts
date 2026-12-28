import { isFinished } from "../config/buildings";
import { createUnit, RESIDENT_COST, RESIDENTS } from "../config/units";
import type { System } from "../core/engine";
import type { TilePosition } from "../types/position";
import { findFreeTileBeside } from "../world/navigation/find-path";
import { isReserved, isUnitOn } from "../world/navigation/unit-tiles";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Brings someone to one house, if there are supplies and room for them. */
function settle(state: WorldSnapshot, house: TilePosition): WorldSnapshot {
  const { map, units, stockpiles } = state;
  const { building } = map.tiles[house.row][house.column];
  if (building?.type !== "house") return state;
  if (building.hasResident || !isFinished(building)) return state;
  const { owner } = building;
  const residents = RESIDENTS[owner];
  if (!residents) return state;
  const { type, supply } = residents;
  const stockpile = stockpiles[owner];
  if (stockpile[supply] < RESIDENT_COST) return state;

  const tile = findFreeTileBeside(
    map,
    house,
    (position) =>
      !isReserved(units, undefined, position) &&
      !units.some((unit) => isUnitOn(unit, position)),
  );
  if (!tile) return state;

  // Units are never removed, so the count gives an unused number.
  const count = units.filter(
    (unit) => unit.civilisation === owner && unit.type === type,
  ).length;
  const resident = createUnit(owner, type, count + 1, tile);
  return {
    ...state,
    map: replaceTile(map, house, {
      building: { ...building, hasResident: true },
    }),
    units: [...units, resident],
    stockpiles: {
      ...stockpiles,
      [owner]: { ...stockpile, [supply]: stockpile[supply] - RESIDENT_COST },
    },
  };
}

/** Brings one resident to each finished house, paid for with supplies. */
export function createSettlementSystem(world: WorldState): System {
  return {
    name: "settlement",
    update() {
      const before = world.getSnapshot();
      let after = before;
      before.map.tiles.forEach((tiles, row) => {
        tiles.forEach(({ building }, column) => {
          if (building) after = settle(after, { column, row });
        });
      });
      if (after !== before) world.update(after);
    },
  };
}
