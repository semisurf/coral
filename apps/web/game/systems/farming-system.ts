import { HARVEST_TICKS, isFinished } from "../config/buildings";
import { getSeason, SEASON_EFFECTS } from "../config/seasons";
import type { System } from "../core/engine";
import type { WorldState } from "../world/state/world-state";

/** Brings the harvest of every finished farm to its owner, at fixed times. */
export function createFarmingSystem(world: WorldState): System {
  return {
    name: "farming",
    update({ tick }) {
      const { harvest } = SEASON_EFFECTS[getSeason(tick)];
      if (tick % HARVEST_TICKS !== 0 || harvest === 0) return;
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
          food: food + harvest,
        };
      }
      world.update({ stockpiles: harvested });
    },
  };
}
