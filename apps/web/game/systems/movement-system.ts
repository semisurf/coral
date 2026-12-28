import { BUILDINGS } from "../config/buildings";
import { TICKS_PER_TILE } from "../config/units";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import {
  canStep,
  findUnitPath,
  isSameTile,
  isWater,
} from "../world/navigation/find-path";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Moves one unit by a tick. */
function move(state: WorldSnapshot, unit: Unit): WorldSnapshot {
  const [next, ...rest] = unit.path;
  if (!next) return state;
  const withUnit = (changes: Partial<Unit>) =>
    state.units.map((other) =>
      other === unit ? { ...unit, ...changes } : other,
    );

  // The way may have been blocked, or the boat taken, since the order.
  if (unit.stepTicks === 0 && !canStep(state, unit, unit.tile, next)) {
    const end = unit.path[unit.path.length - 1];
    const path = findUnitPath(state, unit, {
      isGoal: (tile) => isSameTile(tile, end),
      canBoard: isWater(state.map, end),
    });
    const changes = path ? { path } : { path: [], task: undefined };
    return { ...state, units: withUnit(changes) };
  }

  const stepTicks = unit.stepTicks + 1;
  if (stepTicks < TICKS_PER_TILE) {
    return { ...state, units: withUnit({ stepTicks }) };
  }

  let { map } = state;
  const wasSailing = isWater(map, unit.tile);
  const isSailing = isWater(map, next);
  if (isSailing && !wasSailing) {
    map = replaceTile(map, next, { building: undefined });
  } else if (wasSailing && !isSailing) {
    const boat = {
      type: "boat",
      owner: unit.civilisation,
      progress: BUILDINGS.boat.ticks,
    } as const;
    map = replaceTile(map, unit.tile, { building: boat });
  }
  const units = withUnit({ tile: next, path: rest, stepTicks: 0 });
  return { ...state, map, units };
}

/** Moves units along their paths, on foot or by boat. */
export function createMovementSystem(world: WorldState): System {
  return {
    name: "movement",
    update() {
      const before = world.getSnapshot();
      const after = before.units.reduce(move, before);
      if (after !== before) world.update(after);
    },
  };
}
