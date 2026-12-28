import type { Unit } from "../types/unit";
import { BUILDING_TYPES, type BuildingType } from "./buildings";
import type { NatureType, TerrainType } from "./starter-map";

const terrainTypes: readonly TerrainType[] = [
  "water",
  "sand",
  "grass",
  "forest",
  "rock",
];
const natureTypes: readonly NatureType[] = [
  "tree-pine",
  "tree-round",
  "bush",
  "rock-small",
  "rock-large",
];

export type MarkerType = "tile-hover" | "tile-selected" | "move-target";

const markerTypes: readonly MarkerType[] = [
  "tile-hover",
  "tile-selected",
  "move-target",
];
const unitTypes: readonly Unit["type"][] = ["settler"];

/** Artwork for the tile of an object that ran out and is coming back. */
const regrowthAssets: Readonly<Record<NatureType, string>> = {
  "tree-pine": "sapling",
  "tree-round": "sapling",
  bush: "bush-bare",
  "rock-small": "rubble",
  "rock-large": "rubble",
};

/** SVGs are drawn at this multiple of their size, so they stay sharp zoomed in. */
export const ASSET_SCALE = 2;

export const terrainKey = (terrain: TerrainType) => `terrain/${terrain}`;
export const regrowthKey = (object: NatureType) =>
  `nature/${regrowthAssets[object]}`;
export const natureKey = (object: NatureType) => `nature/${object}`;
export const markerKey = (marker: MarkerType) => `markers/${marker}`;
export const unitKey = (unit: Unit["type"]) => `units/${unit}`;
export const buildingKey = (building: BuildingType, isFinished: boolean) =>
  `buildings/${building}${isFinished ? "" : "-site"}`;

/** Every texture the game loads. A key is also its path in public/assets. */
export const ASSET_KEYS: readonly string[] = [
  ...terrainTypes.map(terrainKey),
  ...natureTypes.map(natureKey),
  ...new Set(natureTypes.map(regrowthKey)),
  ...markerTypes.map(markerKey),
  ...unitTypes.map(unitKey),
  ...BUILDING_TYPES.flatMap((type) => [
    buildingKey(type, true),
    buildingKey(type, false),
  ]),
];
