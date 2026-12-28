import type { BuildingType } from "../../config/buildings";
import type { Civilisation } from "../../types/unit";
import { isWater } from "../navigation/find-path";
import type { WorldSnapshot } from "./world-state";

/** Counts a civilisation's buildings of a type, with unfinished ones and boats being sailed. */
export function countBuildings(
  { map, units }: WorldSnapshot,
  type: BuildingType,
  owner: Civilisation,
): number {
  const standing = map.tiles
    .flat()
    .filter(
      ({ building }) => building?.type === type && building.owner === owner,
    ).length;
  if (type !== "boat") return standing;
  return (
    standing +
    units.filter(
      ({ civilisation, tile }) => civilisation === owner && isWater(map, tile),
    ).length
  );
}
