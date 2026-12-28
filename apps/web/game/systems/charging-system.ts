import { CHARGE_PER_TICK, MAX_NEED } from "../config/units";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import type { WorldState } from "../world/state/world-state";

function charge(unit: Unit): Unit {
  if (unit.task?.kind !== "charge" || unit.path.length > 0) return unit;
  const satiety = Math.min(unit.satiety + CHARGE_PER_TICK, MAX_NEED);
  const isFull = satiety === MAX_NEED;
  return { ...unit, satiety, task: isFull ? undefined : unit.task };
}

/** Charges robots that have reached a charger. */
export function createChargingSystem(world: WorldState): System {
  return {
    name: "charging",
    update() {
      const { units } = world.getSnapshot();
      const charged = units.map(charge);
      if (charged.some((unit, index) => unit !== units[index])) {
        world.update({ units: charged });
      }
    },
  };
}
