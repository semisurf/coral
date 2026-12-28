import type { ResourceType } from "../../config/resources";
import type { TerrainMap } from "../../config/starter-map";
import type { Unit } from "../../types/unit";
import { isOccupied } from "../navigation/find-path";
import type { WorldSnapshot } from "./world-state";

const EMPTY_STOCKPILE: Readonly<Record<ResourceType, number>> = {
  wood: 0,
  stone: 0,
  food: 0,
  metal: 0,
  energy: 0,
};

/** A new world, in which nobody has gathered anything yet. */
export function createWorld(
  map: TerrainMap,
  units: readonly Unit[],
): WorldSnapshot {
  for (const { id, tile } of units) {
    const ground = map.tiles[tile.row]?.[tile.column];
    if (!ground || ground.terrain === "water" || isOccupied(ground)) {
      throw new Error(`Unit "${id}" cannot start on this tile`);
    }
  }
  return {
    map,
    units,
    stockpiles: {
      humans: EMPTY_STOCKPILE,
      robots: EMPTY_STOCKPILE,
      hybrids: EMPTY_STOCKPILE,
    },
    isAutoPlay: false,
  };
}
