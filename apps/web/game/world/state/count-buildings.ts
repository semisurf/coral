import { isFinished, type BuildingType } from "../../config/buildings";
import type { TerrainMap } from "../../config/starter-map";
import type { Civilisation } from "../../types/unit";
import { isWater } from "../navigation/find-path";
import type { WorldSnapshot } from "./world-state";

/** Whether a civilisation has a building of a type that is ready for use. */
export function hasFinishedBuilding(
  map: TerrainMap,
  type: BuildingType,
  owner: Civilisation,
): boolean {
  return map.tiles.some((tiles) =>
    tiles.some(
      ({ building }) =>
        building?.type === type &&
        building.owner === owner &&
        isFinished(building),
    ),
  );
}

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
