import { NATURE_RESOURCES } from "../config/resources";
import {
  EATS_BELOW,
  FOOD_SATIETY,
  MAX_NEED,
  TICKS_PER_HEALTH,
  TICKS_PER_SATIETY,
} from "../config/units";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** A unit without health stops working, unless it is gathering food. */
function stopIfWeak(unit: Unit, { map }: WorldSnapshot): Unit {
  const { health, task } = unit;
  if (health > 0 || !task) return unit;
  const { object } = map.tiles[task.tile.row][task.tile.column];
  const isGatheringFood =
    task.kind === "gather" &&
    object !== undefined &&
    NATURE_RESOURCES[object.type].resource === "food";
  return isGatheringFood ? unit : { ...unit, task: undefined };
}

/** Advances one unit's hunger and health by a tick. */
function live(state: WorldSnapshot, unit: Unit, tick: number): WorldSnapshot {
  let { satiety, health } = unit;
  let { food } = state.stockpile;

  if (tick % TICKS_PER_SATIETY === 0) satiety = Math.max(satiety - 1, 0);
  if (satiety < EATS_BELOW && food > 0) {
    food--;
    satiety = Math.min(satiety + FOOD_SATIETY, MAX_NEED);
  }
  if (tick % TICKS_PER_HEALTH === 0) {
    const change = satiety > 0 ? 1 : -1;
    health = Math.min(Math.max(health + change, 0), MAX_NEED);
  }

  const changed = stopIfWeak({ ...unit, satiety, health }, state);
  const isSame =
    satiety === unit.satiety &&
    health === unit.health &&
    changed.task === unit.task;
  if (isSame) return state;
  return {
    ...state,
    units: state.units.map((other) => (other === unit ? changed : other)),
    stockpile: { ...state.stockpile, food },
  };
}

/** Makes units hungry, feeds them from the stockpile and changes their health. */
export function createHungerSystem(world: WorldState): System {
  return {
    name: "hunger",
    update({ tick }) {
      const before = world.getSnapshot();
      const after = before.units.reduce(
        (state, unit) => live(state, unit, tick),
        before,
      );
      if (after !== before) world.update(after);
    },
  };
}
