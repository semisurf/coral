import { isFinished } from "../config/buildings";
import { MAX_NEED, SETTLER_FOOD_COST } from "../config/units";
import type { System } from "../core/engine";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { findFreeTileBeside } from "../world/navigation/find-path";
import { isReserved, isUnitOn } from "../world/navigation/unit-tiles";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Brings a settler to one house, if there is food and room for them. */
function settle(state: WorldSnapshot, house: TilePosition): WorldSnapshot {
  const { map, units, stockpile } = state;
  const { building } = map.tiles[house.row][house.column];
  if (building?.type !== "house") return state;
  if (building.hasSettler || !isFinished(building)) return state;
  if (stockpile.food < SETTLER_FOOD_COST) return state;

  const tile = findFreeTileBeside(
    map,
    house,
    (position) =>
      !isReserved(units, undefined, position) &&
      !units.some((unit) => isUnitOn(unit, position)),
  );
  if (!tile) return state;

  const settler: Unit = {
    // Units are never removed, so the count gives an unused number.
    id: `settler-${units.length + 1}`,
    type: "settler",
    civilisation: "humans",
    tile,
    path: [],
    stepTicks: 0,
    health: MAX_NEED,
    satiety: MAX_NEED,
  };
  return {
    map: replaceTile(map, house, {
      building: { ...building, hasSettler: true },
    }),
    units: [...units, settler],
    stockpile: { ...stockpile, food: stockpile.food - SETTLER_FOOD_COST },
  };
}

/** Brings one settler to each finished house, paid for with food. */
export function createSettlementSystem(world: WorldState): System {
  return {
    name: "settlement",
    update() {
      const before = world.getSnapshot();
      if (before.stockpile.food < SETTLER_FOOD_COST) return;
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
