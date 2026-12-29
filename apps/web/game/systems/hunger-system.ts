import { OBJECT_RESOURCES } from "../config/resources";
import { getSeason, SEASON_EFFECTS } from "../config/seasons";
import {
  EATS_BELOW,
  isAsleep,
  MAX_NEED,
  MEAL_SATIETY,
  SLEEP_HUNGER_FACTOR,
  TICKS_PER_CHARGE,
} from "../config/units";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** A starving or flat unit stops working, unless that work will help it. */
function stopIfWeak(unit: Unit, { map }: WorldSnapshot): Unit {
  const { satiety, task } = unit;
  if (satiety > 0 || !task) return unit;
  if (task.kind === "charge" || task.kind === "sleep") return unit;
  const { object } = map.tiles[task.tile.row][task.tile.column];
  const isGatheringFood =
    task.kind === "gather" &&
    unit.type === "settler" &&
    object !== undefined &&
    OBJECT_RESOURCES[object.type].resource === "food";
  return isGatheringFood ? unit : { ...unit, task: undefined };
}

/** Advances one unit's hunger or charge by a tick. */
function live(state: WorldSnapshot, unit: Unit, tick: number): WorldSnapshot {
  if (unit.type === "dog") return state;
  let { satiety } = unit;
  const stockpile = state.stockpiles[unit.civilisation];
  let { food } = stockpile;

  const ticksPerPoint =
    unit.type === "settler"
      ? SEASON_EFFECTS[getSeason(tick)].ticksPerHunger *
        (isAsleep(unit) ? SLEEP_HUNGER_FACTOR : 1)
      : TICKS_PER_CHARGE;
  if (tick % ticksPerPoint === 0) satiety = Math.max(satiety - 1, 0);
  if (unit.type === "settler" && satiety < EATS_BELOW && food > 0) {
    food--;
    satiety = Math.min(satiety + MEAL_SATIETY, MAX_NEED);
  }

  const changed = stopIfWeak({ ...unit, satiety }, state);
  if (satiety === unit.satiety && changed.task === unit.task) return state;
  return {
    ...state,
    units: state.units.map((other) => (other === unit ? changed : other)),
    stockpiles: {
      ...state.stockpiles,
      [unit.civilisation]: { ...stockpile, food },
    },
  };
}

/** Makes settlers hungry, feeds them from the bag and drains robots. */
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
