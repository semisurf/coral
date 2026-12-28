import { OBJECT_RESOURCES } from "../config/resources";
import {
  EATS_BELOW,
  MEAL_SATIETY,
  MAX_NEED,
  TICKS_PER_HEALTH,
  TICKS_PER_SATIETY,
  UNIT_DIETS,
} from "../config/units";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/**
 * A unit without health stops working, unless it is gathering
 * what it lives on.
 */
function stopIfWeak(unit: Unit, { map }: WorldSnapshot): Unit {
  const { health, task } = unit;
  if (health > 0 || !task) return unit;
  const { object } = map.tiles[task.tile.row][task.tile.column];
  const isGatheringMeal =
    task.kind === "gather" &&
    object !== undefined &&
    OBJECT_RESOURCES[object.type].resource === UNIT_DIETS[unit.type];
  return isGatheringMeal ? unit : { ...unit, task: undefined };
}

/** Advances one unit's hunger and health by a tick. */
function live(state: WorldSnapshot, unit: Unit, tick: number): WorldSnapshot {
  let { satiety, health } = unit;
  const diet = UNIT_DIETS[unit.type];
  const stockpile = state.stockpiles[unit.civilisation];
  let meals = stockpile[diet];

  if (tick % TICKS_PER_SATIETY === 0) satiety = Math.max(satiety - 1, 0);
  if (satiety < EATS_BELOW && meals > 0) {
    meals--;
    satiety = Math.min(satiety + MEAL_SATIETY, MAX_NEED);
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
    stockpiles: {
      ...state.stockpiles,
      [unit.civilisation]: { ...stockpile, [diet]: meals },
    },
  };
}

/** Makes units hungry, feeds them from their stockpile and changes their health. */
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
