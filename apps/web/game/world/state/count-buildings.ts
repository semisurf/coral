import type { BuildingType } from "../../config/buildings";
import { isWater } from "../navigation/find-path";
import type { WorldSnapshot } from "./world-state";

/** Counts buildings of a type, with unfinished ones and boats being sailed. */
export function countBuildings(
  { map, units }: WorldSnapshot,
  type: BuildingType,
): number {
  const standing = map.tiles
    .flat()
    .filter(({ building }) => building?.type === type).length;
  if (type !== "boat") return standing;
  return standing + units.filter(({ tile }) => isWater(map, tile)).length;
}
