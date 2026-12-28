import type { MapSize } from "../types/position";
import type { Building } from "./buildings";
import { NATURE_RESOURCES } from "./resources";

export type TerrainType = "water" | "sand" | "grass" | "forest" | "rock";
export type NatureType =
  "tree-pine" | "tree-round" | "bush" | "rock-small" | "rock-large";

export interface NatureObject {
  readonly type: NatureType;
  /** Pieces of its resource left to gather. */
  readonly amount: number;
}

/** An object that ran out and is coming back. Units can walk over it. */
export interface Regrowth {
  readonly type: NatureType;
  readonly readyAtTick: number;
}

export interface Tile {
  readonly terrain: TerrainType;
  /** Ground level in whole steps. Water is 0. */
  readonly height: number;
  readonly object?: NatureObject;
  readonly regrowth?: Regrowth;
  readonly building?: Building;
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
};

const objectSymbols: Readonly<Record<string, NatureType | undefined>> = {
  "-": undefined,
  p: "tree-pine",
  o: "tree-round",
  b: "bush",
  s: "rock-small",
  l: "rock-large",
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
      const { amount } = NATURE_RESOURCES[type];
      return { ...tile, object: { type, amount } };
    });
  });
  return { columns, rows, tiles };
}

/** Fixed Nature island used until worlds are generated. */
export const STARTER_MAP = parseTerrainMap(
  [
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
    "~~~~..ggggggggg..~~~",
    "~~~~~...ggggg...~~~~",
    "~~~~~~~~.....~~~~~~~",
    "~~~~~~~~~~~~~~~~~~~~",
  ],
  [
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
);
