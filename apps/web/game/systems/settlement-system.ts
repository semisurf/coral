import { isFinished } from "../config/buildings";
import { createUnit, SETTLER_FOOD_COST } from "../config/units";
import type { System } from "../core/engine";
import type { TilePosition } from "../types/position";
import { findFreeTileBeside } from "../world/navigation/find-path";
import { isReserved, isUnitOn } from "../world/navigation/unit-tiles";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Brings a settler to one house, if there is food and room for them. */
function settle(state: WorldSnapshot, house: TilePosition): WorldSnapshot {
  const { map, units, stockpiles } = state;
  const { building } = map.tiles[house.row][house.column];
  if (building?.type !== "house") return state;
  if (building.hasSettler || !isFinished(building)) return state;
  if (stockpiles.humans.food < SETTLER_FOOD_COST) return state;

  const tile = findFreeTileBeside(
    map,
    house,
    (position) =>
      !isReserved(units, undefined, position) &&
      !units.some((unit) => isUnitOn(unit, position)),
  );
  if (!tile) return state;

  // Units are never removed, so the count gives an unused number.
  const settlerCount = units.filter(({ type }) => type === "settler").length;
  const settler = createUnit("settler", settlerCount + 1, tile);
  return {
    map: replaceTile(map, house, {
      building: { ...building, hasSettler: true },
    }),
    units: [...units, settler],
    stockpiles: {
      ...stockpiles,
      humans: {
        ...stockpiles.humans,
        food: stockpiles.humans.food - SETTLER_FOOD_COST,
      },
    },
  };
}

/** Brings one settler to each finished house, paid for with food. */
export function createSettlementSystem(world: WorldState): System {
  return {
    name: "settlement",
    update() {
      const before = world.getSnapshot();
      if (before.stockpiles.humans.food < SETTLER_FOOD_COST) return;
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
