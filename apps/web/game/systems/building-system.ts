import { isFinished } from "../config/buildings";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Advances one unit's building work by a tick. */
function build(state: WorldSnapshot, unit: Unit): WorldSnapshot {
  const { task } = unit;
  if (task?.kind !== "build" || unit.path.length > 0) return state;

  const { building } = state.map.tiles[task.tile.row][task.tile.column];
  // Another unit may have finished it.
  if (!building || isFinished(building)) {
    const units = state.units.map((other) =>
      other === unit ? { ...unit, task: undefined } : other,
    );
    return { ...state, units };
  }
  const worked = { ...building, progress: building.progress + 1 };
  return {
    ...state,
    map: replaceTile(state.map, task.tile, { building: worked }),
  };
}

/** Lets units that have reached a building site work on it. */
export function createBuildingSystem(world: WorldState): System {
  return {
    name: "building",
    update() {
      const before = world.getSnapshot();
      const after = before.units.reduce(build, before);
      if (after !== before) world.update(after);
    },
  };
}
