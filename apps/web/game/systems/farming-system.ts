import {
  FOOD_PER_HARVEST,
  HARVEST_TICKS,
  isFinished,
} from "../config/buildings";
import type { System } from "../core/engine";
import type { WorldState } from "../world/state/world-state";

/** Brings the harvest of every finished farm to its owner, at fixed times. */
export function createFarmingSystem(world: WorldState): System {
  return {
    name: "farming",
    update({ tick }) {
      if (tick % HARVEST_TICKS !== 0) return;
      const { map, stockpiles } = world.getSnapshot();
      const farms = map.tiles
        .flat()
        .flatMap(({ building }) =>
          building?.type === "farm" && isFinished(building) ? [building] : [],
        );
      if (farms.length === 0) return;

      const harvested = { ...stockpiles };
      for (const { owner } of farms) {
        const { food } = harvested[owner];
        harvested[owner] = {
          ...harvested[owner],
          food: food + FOOD_PER_HARVEST,
        };
      }
      world.update({ stockpiles: harvested });
    },
  };
}
