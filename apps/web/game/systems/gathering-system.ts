import {
  OBJECT_RESOURCES,
  TICKS_PER_RESOURCE,
  WORKSHOP_TICKS_PER_RESOURCE,
} from "../config/resources";
import { getRegrownTick, getSeason, SEASON_EFFECTS } from "../config/seasons";
import type { System } from "../core/engine";
import type { Unit } from "../types/unit";
import { hasFinishedBuilding } from "../world/state/count-buildings";
import { replaceTile } from "../world/state/replace-tile";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

/** Advances one unit's gathering by a tick. */
function gather(state: WorldSnapshot, unit: Unit, tick: number): WorldSnapshot {
  const { task } = unit;
  if (task?.kind !== "gather" || unit.path.length > 0) return state;

  const withTask = (changed: Unit["task"]) =>
    state.units.map((other) =>
      other === unit ? { ...unit, task: changed } : other,
    );
  const { object } = state.map.tiles[task.tile.row][task.tile.column];
  // Another unit may have taken the last piece.
  if (!object) return { ...state, units: withTask(undefined) };

  const ticks = task.ticks + 1;
  const ticksNeeded =
    (hasFinishedBuilding(state.map, "workshop", unit.civilisation)
      ? WORKSHOP_TICKS_PER_RESOURCE
      : TICKS_PER_RESOURCE) - SEASON_EFFECTS[getSeason(tick)].gatherTicksSaved;
  if (ticks < ticksNeeded) {
    return { ...state, units: withTask({ ...task, ticks }) };
  }

  const { type } = object;
  const { resource, regrowTicks } = OBJECT_RESOURCES[type];
  const amount = object.amount - 1;
  const isEmpty = amount === 0;
  const stockpile = state.stockpiles[unit.civilisation];
  return {
    ...state,
    map: replaceTile(state.map, task.tile, {
      object: isEmpty ? undefined : { ...object, amount },
      regrowth: isEmpty
        ? { type, readyAtTick: getRegrownTick(type, tick, regrowTicks) }
        : undefined,
    }),
    units: withTask(isEmpty ? undefined : { ...task, ticks: 0 }),
    stockpiles: {
      ...state.stockpiles,
      [unit.civilisation]: {
        ...stockpile,
        [resource]: stockpile[resource] + 1,
      },
    },
  };
}

/** Lets units that have reached an object collect from it. */
export function createGatheringSystem(world: WorldState): System {
  return {
    name: "gathering",
    update({ tick }) {
      const before = world.getSnapshot();
      const after = before.units.reduce(
        (state, unit) => gather(state, unit, tick),
        before,
      );
      if (after !== before) world.update(after);
    },
  };
}
