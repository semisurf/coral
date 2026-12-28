import { TICKS_PER_TILE } from "../config/units";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import type { WorldState } from "../world/state/world-state";

function walk(unit: Unit): Unit {
  const [next, ...rest] = unit.path;
  if (!next) return unit;
  const stepTicks = unit.stepTicks + 1;
  return stepTicks < TICKS_PER_TILE
    ? { ...unit, stepTicks }
    : { ...unit, tile: next, path: rest, stepTicks: 0 };
}

/** Moves every walking unit along its path. */
export function createMovementSystem(world: WorldState): System {
  return {
    name: "movement",
    update() {
      const { units } = world.getSnapshot();
      if (units.some((unit) => unit.path.length > 0)) {
        world.update({ units: units.map(walk) });
      }
    },
  };
}
