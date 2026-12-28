import type { MapSize } from "../types/position";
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
  | "dock-metal";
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
  /** Whether robots can charge beside it. A charger fills the tile. */
  readonly hasCharger?: boolean;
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
  C: { terrain: "circuit", height: 3, hasCharger: true },
  d: { terrain: "dock", height: 1 },
  D: { terrain: "dock-metal", height: 1 },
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

const natureIsland = {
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

const futureIsland = {
  terrain: [
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~~~~~~",
    "~~~~~~mmmmm~~~~~~~",
    "~~~~mmMMMMMmm~~~~~",
    "~~~mMMMMMMMMMm~~~~",
    "~~~mMMcccccMMmm~~~",
    "~~mMMMcccccMMMm~~~",
    "~~mMMMccCccMMMm~~~",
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
    "------a-----w-----",
    "---------e----c---",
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

/** Joins two maps with the same number of rows, the second one to the east. */
function joinRows(west: readonly string[], east: readonly string[]): string[] {
  return west.map((row, index) => row + east[index]);
}

/** Fixed map with a Nature and a Future island, until worlds are generated. */
export const STARTER_MAP = parseTerrainMap(
  joinRows(natureIsland.terrain, futureIsland.terrain),
  joinRows(natureIsland.objects, futureIsland.objects),
);
