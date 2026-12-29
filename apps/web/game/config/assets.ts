import type { Civilisation, Unit } from "../types/unit";
import { BUILDING_TYPES, BUILDINGS, type BuildingType } from "./buildings";
import { SEASONS, type Season } from "./seasons";
import type { ObjectType, StructureType, TerrainType } from "./starter-map";
import { getUnitNumber } from "./units";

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
  "pavement",
  "road",
];
export type MarkerType = "tile-hover" | "tile-selected" | "move-target";

const markerTypes: readonly MarkerType[] = [
  "tile-hover",
  "tile-selected",
  "move-target",
];
const civilisations: readonly Civilisation[] = ["humans", "robots", "hybrids"];
const builders: readonly Civilisation[] = ["humans", "robots"];
const structureArtwork: Readonly<Record<StructureType, string>> = {
  charger: "future/charger",
  tower: "city/tower",
  apartment: "city/apartment",
  greenhouse: "city/greenhouse",
  fountain: "city/fountain",
  market: "city/market",
};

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

/** Artwork that looks different in some seasons. */
const seasonalArtwork: Readonly<Partial<Record<string, readonly Season[]>>> = {
  "terrain/grass": ["spring", "autumn", "winter"],
  "terrain/forest": ["spring", "autumn", "winter"],
  "terrain/sand": ["winter"],
  "terrain/rock": ["winter"],
  "terrain/pavement": ["winter"],
  "terrain/metal": ["winter"],
  "nature/tree-round": ["spring", "autumn", "winter"],
  "nature/tree-pine": ["winter"],
  "nature/bush": ["autumn", "winter"],
  "buildings/house": ["winter"],
  "buildings/farm": ["winter"],
  "buildings/workshop": ["winter"],
  "buildings/dog-house": ["winter"],
};

/** Buildings with a second image of only their lit windows. */
const litArtwork: readonly string[] = [
  "buildings/house",
  "buildings/robot-house",
  "buildings/workshop",
  "city/apartment",
  "city/tower",
  "city/greenhouse",
];

type WeatherType = "rain" | "leaf" | "snowflake";
const weatherTypes: readonly WeatherType[] = ["rain", "leaf", "snowflake"];

/** SVGs are drawn at this multiple of their size, so they stay sharp zoomed in. */
export const ASSET_SCALE = 2;

export const terrainKey = (terrain: TerrainType) => `terrain/${terrain}`;
export const objectKey = (object: ObjectType) => objectArtwork[object].full;
export const regrowthKey = (object: ObjectType) => objectArtwork[object].spent;
export const markerKey = (marker: MarkerType) => `markers/${marker}`;
export const structureKey = (structure: StructureType) =>
  structureArtwork[structure];
/** How many different looks there are, so that everyone has their own. */
const unitLooks: Readonly<
  Record<Civilisation, Readonly<Partial<Record<Unit["type"], number>>>>
> = {
  humans: { settler: 5, dog: 1 },
  robots: { robot: 6, dog: 1 },
  hybrids: { settler: 4, robot: 4 },
};
const lookKey = (civilisation: Civilisation, type: string, look: number) =>
  `units/${civilisation}-${type}-${look}`;
export const unitKey = (unit: Pick<Unit, "id" | "type" | "civilisation">) => {
  const looks = unitLooks[unit.civilisation][unit.type] ?? 1;
  const look = ((getUnitNumber(unit) - 1) % looks) + 1;
  return lookKey(unit.civilisation, unit.type, look);
};
/** The look of a unit that is asleep. Robots have none. */
export const asleepKey = (key: string) => `${key}-asleep`;
/** The lit windows of a building, if it has any. */
export const litKey = (key: string) =>
  litArtwork.includes(key) ? `${key}-lit` : undefined;
export const buildingKey = (
  building: BuildingType,
  owner: Civilisation,
  isFinished: boolean,
) =>
  `buildings/${owner === "robots" ? "robot-" : ""}${building}${isFinished ? "" : "-site"}`;

export const weatherKey = (weather: WeatherType) => `weather/${weather}`;

/** The soft light around lit windows. */
export const LAMPLIGHT_KEY = "weather/lamplight";
/** The letter that rises from someone who is asleep. */
export const SLEEP_MARK_KEY = "markers/sleep";

/** The texture to use in a season instead of the usual one, if it has its own. */
export const seasonalKey = (key: string, season: Season) =>
  seasonalArtwork[key]?.includes(season) ? `${key}-${season}` : key;

/** Every texture the game loads. A key is also its path in public/assets. */
export const ASSET_KEYS: readonly string[] = [
  ...terrainTypes.map(terrainKey),
  ...new Set(
    Object.values(objectArtwork).flatMap(({ full, spent }) => [full, spent]),
  ),
  ...markerTypes.map(markerKey),
  ...civilisations.flatMap((civilisation) =>
    Object.entries(unitLooks[civilisation]).flatMap(([type, looks]) =>
      Array.from({ length: looks }, (_, index) =>
        lookKey(civilisation, type, index + 1),
      ).flatMap((key) => (type === "robot" ? [key] : [key, asleepKey(key)])),
    ),
  ),
  ...Object.values(structureArtwork),
  ...weatherTypes.map(weatherKey),
  ...litArtwork.map((key) => `${key}-lit`),
  LAMPLIGHT_KEY,
  SLEEP_MARK_KEY,
  ...Object.keys(seasonalArtwork).flatMap((key) =>
    SEASONS.map((season) => seasonalKey(key, season)).filter(
      (seasonal) => seasonal !== key,
    ),
  ),
  ...BUILDING_TYPES.flatMap((type) =>
    builders
      .filter((owner) => BUILDINGS[type].cost[owner])
      .flatMap((owner) => [
        buildingKey(type, owner, true),
        buildingKey(type, owner, false),
      ]),
  ),
];
