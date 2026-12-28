import { NATURE_RESOURCES } from "../config/resources";
import type { System } from "../core/engine";
import type { TilePosition } from "../types/position";
import { isReserved, isUnitOn } from "../world/navigation/unit-tiles";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Brings an object back when its time has come and nobody is in the way. */
function regrow(
  state: WorldSnapshot,
  position: TilePosition,
  tick: number,
): WorldSnapshot {
  const { map, units } = state;
  const { regrowth } = map.tiles[position.row][position.column];
  if (!regrowth || tick < regrowth.readyAtTick) return state;
  const isInUse =
    isReserved(units, undefined, position) ||
    units.some((unit) => isUnitOn(unit, position));
  if (isInUse) return state;

  const { type } = regrowth;
  const object = { type, amount: NATURE_RESOURCES[type].amount };
  return {
    ...state,
    map: replaceTile(map, position, { object, regrowth: undefined }),
  };
}

/** Brings back trees, bushes and rocks some time after they run out. */
export function createRegrowthSystem(world: WorldState): System {
  return {
    name: "regrowth",
    update({ tick }) {
      const before = world.getSnapshot();
      let after = before;
      before.map.tiles.forEach((tiles, row) => {
        tiles.forEach(({ regrowth }, column) => {
          if (regrowth) after = regrow(after, { column, row }, tick);
        });
      });
      if (after !== before) world.update(after);
    },
  };
}
