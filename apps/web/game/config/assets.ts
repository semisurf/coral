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

/** SVGs are drawn at this multiple of their size, so they stay sharp zoomed in. */
export const ASSET_SCALE = 2;

export const terrainKey = (terrain: TerrainType) => `terrain/${terrain}`;
export const natureKey = (object: NatureType) => `nature/${object}`;

/** Every texture the game loads. A key is also its path in public/assets. */
export const ASSET_KEYS: readonly string[] = [
  ...terrainTypes.map(terrainKey),
  ...natureTypes.map(natureKey),
];
