import { isNight } from "../config/day-cycle";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import type { WorldState } from "../world/state/world-state";

/** Ends a unit's sleep, or its way to bed. */
function wake(unit: Unit): Unit {
  if (unit.task?.kind !== "sleep") return unit;
  // A unit between two tiles finishes that step first.
  const path = unit.path.slice(0, unit.stepTicks > 0 ? 1 : 0);
  return { ...unit, path, task: undefined };
}

/** Wakes everyone at sunrise. */
export function createSleepSystem(world: WorldState): System {
  return {
    name: "sleep",
    update({ tick }) {
      if (isNight(tick)) return;
      const { units } = world.getSnapshot();
      if (units.some(({ task }) => task?.kind === "sleep")) {
        world.update({ units: units.map(wake) });
      }
    },
  };
}
