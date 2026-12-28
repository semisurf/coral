import type { Civilisation, Unit } from "../types/unit";
import { BUILDING_TYPES, type BuildingType } from "./buildings";
import type { ObjectType, TerrainType } from "./starter-map";

const terrainTypes: readonly TerrainType[] = [
  "water",
  "sand",
  "grass",
  "forest",
  "rock",
  "metal",
  "circuit",
  "dock",
  "dock-metal",
];
export type MarkerType = "tile-hover" | "tile-selected" | "move-target";

const markerTypes: readonly MarkerType[] = [
  "tile-hover",
  "tile-selected",
  "move-target",
];
const civilisations: readonly Civilisation[] = ["humans", "robots"];
const unitTypes: readonly Unit["type"][] = ["settler", "robot"];

interface ObjectArtwork {
  readonly full: string;
  /** Shown after the object ran out, until it comes back. */
  readonly spent: string;
}

const objectArtwork: Readonly<Record<ObjectType, ObjectArtwork>> = {
  "tree-pine": { full: "nature/tree-pine", spent: "nature/sapling" },
  "tree-round": { full: "nature/tree-round", spent: "nature/sapling" },
  bush: { full: "nature/bush", spent: "nature/bush-bare" },
  "rock-small": { full: "nature/rock-small", spent: "nature/rubble" },
  "rock-large": { full: "nature/rock-large", spent: "nature/rubble" },
  scrap: { full: "future/scrap", spent: "future/scrap-spent" },
  wreck: { full: "future/wreck", spent: "future/scrap-spent" },
  crystal: { full: "future/crystal", spent: "future/energy-spent" },
  "power-core": { full: "future/power-core", spent: "future/energy-spent" },
};

/** SVGs are drawn at this multiple of their size, so they stay sharp zoomed in. */
export const ASSET_SCALE = 2;

export const terrainKey = (terrain: TerrainType) => `terrain/${terrain}`;
export const objectKey = (object: ObjectType) => objectArtwork[object].full;
export const regrowthKey = (object: ObjectType) => objectArtwork[object].spent;
export const markerKey = (marker: MarkerType) => `markers/${marker}`;
export const unitKey = (unit: Unit["type"]) => `units/${unit}`;
export const CHARGER_KEY = "future/charger";
export const buildingKey = (
  building: BuildingType,
  owner: Civilisation,
  isFinished: boolean,
) =>
  `buildings/${owner === "robots" ? "robot-" : ""}${building}${isFinished ? "" : "-site"}`;

/** Every texture the game loads. A key is also its path in public/assets. */
export const ASSET_KEYS: readonly string[] = [
  ...terrainTypes.map(terrainKey),
  ...new Set(
    Object.values(objectArtwork).flatMap(({ full, spent }) => [full, spent]),
  ),
  ...markerTypes.map(markerKey),
  ...unitTypes.map(unitKey),
  CHARGER_KEY,
  ...BUILDING_TYPES.flatMap((type) =>
    civilisations.flatMap((owner) => [
      buildingKey(type, owner, true),
      buildingKey(type, owner, false),
    ]),
  ),
];
