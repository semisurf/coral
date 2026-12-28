import type { MapSize, TilePosition } from "../types/position";
import type { Building } from "./buildings";
import { OBJECT_RESOURCES } from "./resources";

export type TerrainType =
  | "water"
  | "sand"
  | "grass"
  | "forest"
  | "rock"
  | "metal"
  | "circuit"
  | "dock"
  | "dock-metal"
  | "pavement"
  | "road";
export type ObjectType =
  | "tree-pine"
  | "tree-round"
  | "bush"
  | "rock-small"
  | "rock-large"
  | "scrap"
  | "wreck"
  | "crystal"
  | "power-core";

/** Something fixed that fills its tile and gives nothing to gather. */
export type StructureType =
  "charger" | "tower" | "apartment" | "greenhouse" | "fountain" | "market";

export interface MapObject {
  readonly type: ObjectType;
  /** Pieces of its resource left to gather. */
  readonly amount: number;
}

/** An object that ran out and is coming back. Units can walk over it. */
export interface Regrowth {
  readonly type: ObjectType;
  readonly readyAtTick: number;
}

export interface Tile {
  readonly terrain: TerrainType;
  /** Ground level in whole steps. Water is 0. */
  readonly height: number;
  readonly object?: MapObject;
  readonly regrowth?: Regrowth;
  readonly building?: Building;
  readonly structure?: StructureType;
}

export interface TerrainMap extends MapSize {
  /** Indexed as tiles[row][column]. */
  readonly tiles: readonly (readonly Tile[])[];
}

const terrainSymbols: Readonly<Record<string, Tile>> = {
  "~": { terrain: "water", height: 0 },
  ".": { terrain: "sand", height: 1 },
  g: { terrain: "grass", height: 2 },
  f: { terrain: "forest", height: 3 },
  r: { terrain: "rock", height: 5 },
  R: { terrain: "rock", height: 7 },
  m: { terrain: "metal", height: 1 },
  M: { terrain: "metal", height: 2 },
  c: { terrain: "circuit", height: 3 },
  d: { terrain: "dock", height: 1 },
  D: { terrain: "dock-metal", height: 1 },
  p: { terrain: "pavement", height: 1 },
  P: { terrain: "pavement", height: 2 },
  "=": { terrain: "road", height: 2 },
};

const objectSymbols: Readonly<Record<string, ObjectType | undefined>> = {
  "-": undefined,
  p: "tree-pine",
  o: "tree-round",
  b: "bush",
  s: "rock-small",
  l: "rock-large",
  a: "scrap",
  w: "wreck",
  c: "crystal",
  e: "power-core",
};

const structureSymbols: Readonly<Record<string, StructureType | undefined>> = {
  C: "charger",
  T: "tower",
  A: "apartment",
  G: "greenhouse",
  F: "fountain",
  M: "market",
};

/** Builds a map from two text grids of the same size. */
export function parseTerrainMap(
  terrainRows: readonly string[],
  objectRows: readonly string[],
): TerrainMap {
  const rows = terrainRows.length;
  const columns = terrainRows[0]?.length ?? 0;
  if (columns === 0) throw new Error("The map is empty");
  if (objectRows.length !== rows) {
    throw new Error(`Expected ${rows} object rows, not ${objectRows.length}`);
  }

  const tiles = terrainRows.map((terrainRow, row) => {
    const objectRow = objectRows[row];
    if (terrainRow.length !== columns || objectRow.length !== columns) {
      throw new Error(`Map row ${row} must have ${columns} tiles`);
    }
    return Array.from(terrainRow, (symbol, column): Tile => {
      const tile = terrainSymbols[symbol];
      const objectSymbol = objectRow[column];
      if (!tile) throw new Error(`Unknown terrain symbol "${symbol}"`);
      const structure = structureSymbols[objectSymbol];
      if (structure) return { ...tile, structure };
      if (!(objectSymbol in objectSymbols)) {
        throw new Error(`Unknown object symbol "${objectSymbol}"`);
      }
      const type = objectSymbols[objectSymbol];
      if (!type) return tile;
      if (tile.terrain === "water") {
        throw new Error(`Map row ${row} has a ${type} on water`);
      }
      const { amount } = OBJECT_RESOURCES[type];
      return { ...tile, object: { type, amount } };
    });
  });
  return { columns, rows, tiles };
}

/** Two text grids of the same size, with sea around the land. */
interface Island {
  readonly terrain: readonly string[];
  readonly objects: readonly string[];
}

const natureIsland: Island = {
  terrain: [
    "~~~~~~~~~~~~~~~~~~~~",
    "~~~~~~~....~~~~~~~~~",
    "~~~~...gggg...~~~~~~",
    "~~~..ggggggggg..~~~~",
    "~~..ggffffggggg..~~~",
    "~~.ggffffffggggg.~~~",
    "~..gfffrrfffgggg..~~",
    "~.ggffrRRrffggggg.~~",
    "~.ggffrRRrffgggggg.~",
    "~.gggffrrffgggggg..~",
    "~..ggggffgggg~~gg.~~",
    "~~.ggggggggg~~~~g.~~",
    "~~.gggggggg.~~~~.~~~",
    "~~..ggffggg..~~..~~~",
    "~~~.gffffggg....g.~~",
    "~~~..gffgggggggg..~~",
    "~~~~..ggggggggg..dd~",
    "~~~~~...ggggg...~~~~",
    "~~~~~~~~.....~~~~~~~",
    "~~~~~~~~~~~~~~~~~~~~",
  ],
  objects: [
    "--------------------",
    "--------------------",
    "----------o---------",
    "------bo------------",
    "-------op-----------",
    "------pp--p---------",
    "----p-pslopp--------",
    "----pps---opsoo-----",
    "----pp--------------",
    "----bo---po---b-o---",
    "-----o-ops----------",
    "----b------s--------",
    "---o-o----o---------",
    "------ppo-----------",
    "----bpo-p-----------",
    "------p---b----o----",
    "-----------b--------",
    "-------------s------",
    "--------------------",
    "--------------------",
  ],
};

const futureIsland: Island = {
  terrain: [
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~mmmmm~~~~~~~",
    "~~~~mmMMMMMmm~~~~~",
    "~~~mMMMMMMMMMm~~~~",
    "~~~mMMcccccMMmm~~~",
    "~~mMMMcccccMMMm~~~",
    "~~mMMMcccccMMMm~~~",
    "~~mMMMcccccMMMm~~~",
    "~~mMMMcccccMMMm~~~",
    "~~~mMMMMMMMMMm~~~~",
    "~DDmMMMMMMMMMm~~~~",
    "~~~~mmMMMMMmm~~~~~",
    "~~~~~~mmmmm~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
  ],
  objects: [
    "------------------",
    "------------------",
    "------------------",
    "------------------",
    "--------c---------",
    "-----a-----c------",
    "-------e---a------",
    "----c-------------",
    "------a-C---w-----",
    "----------e---c---",
    "----a--c----------",
    "-----------a------",
    "------c---a-------",
    "--------a---------",
    "------------------",
    "------------------",
    "------------------",
    "------------------",
    "------------------",
    "------------------",
  ],
};

const cityIsland: Island = {
  terrain: [
    "~~~~~~~~~~~~~~~~~~",
    "~~~~pppppppp~~~~~~",
    "~~~pPPPPPPPPp~~~~~",
    "~~pPPP=PPP=PPPp~~~",
    "~~pPPP=PPP=PPPp~~~",
    "~~p===========p~~~",
    "~~pPPP=ggg=PPPp~~~",
    "~~pPPP=ggg=PPPp~~~",
    "~~pPPP=ggg=PPPp~~~",
    "~~p===========pdD~",
    "~~pggg=PPP=PPPp~~~",
    "~~pggg=PPP=PPPp~~~",
    "~~~pPPPPPPPPPp~~~~",
    "~~~~~ppppppp~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
  ],
  objects: [
    "------------------",
    "------------------",
    "------------------",
    "---T-A-T-G-T-A----",
    "---A---A-T---G----",
    "------------------",
    "---G-T-o-b---A----",
    "----A---Fb--C-----",
    "-------bo--T--M---",
    "------------------",
    "---b-o---G---T----",
    "---bb--A---c------",
    "------a-----------",
    "------------------",
    "------------------",
    "------------------",
    "------------------",
  ],
};

const MAP_COLUMNS = 38;
const MAP_ROWS = 37;

/** Every island, with the map tile of its top left corner. */
const islands: readonly (TilePosition & { island: Island })[] = [
  { island: cityIsland, column: 14, row: 0 },
  { island: natureIsland, column: 0, row: 17 },
  { island: futureIsland, column: 20, row: 17 },
];

/** Puts one of the grids of every island into a grid as large as the map. */
function mergeGrids(grid: keyof Island, empty: string): string[] {
  return Array.from({ length: MAP_ROWS }, (_, row) =>
    islands.reduce((line, { island, column, row: top }) => {
      const part = island[grid][row - top] ?? "";
      return line.slice(0, column) + part + line.slice(column + part.length);
    }, empty.repeat(MAP_COLUMNS)),
  );
}

/** Fixed map with three islands, until worlds are generated. */
export const STARTER_MAP = parseTerrainMap(
  mergeGrids("terrain", "~"),
  mergeGrids("objects", "-"),
);
