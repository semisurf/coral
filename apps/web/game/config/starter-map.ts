import type { MapSize } from "../types/position";

export type TerrainType = "water" | "sand" | "grass" | "forest" | "rock";

export interface TerrainMap extends MapSize {
  /** Indexed as tiles[row][column]. */
  readonly tiles: readonly (readonly TerrainType[])[];
}

const symbols: Readonly<Record<string, TerrainType>> = {
  "~": "water",
  ".": "sand",
  g: "grass",
  f: "forest",
  r: "rock",
};

export function parseTerrainMap(lines: readonly string[]): TerrainMap {
  const columns = lines[0]?.length ?? 0;
  if (columns === 0) throw new Error("The map is empty");

  const tiles = lines.map((line, row) => {
    if (line.length !== columns) {
      throw new Error(
        `Map row ${row} has ${line.length} tiles, not ${columns}`,
      );
    }
    return Array.from(line, (symbol) => {
      const terrain = symbols[symbol];
      if (!terrain) throw new Error(`Unknown map symbol "${symbol}"`);
      return terrain;
    });
  });
  return { columns, rows: lines.length, tiles };
}

/** Fixed island used until procedural generation arrives in Phase 2. */
export const STARTER_MAP = parseTerrainMap([
  "~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~....~~~~~~~~~",
  "~~~~...gggg...~~~~~~",
  "~~~..ggggggggg..~~~~",
  "~~..ggffffggggg..~~~",
  "~~.ggffffffggggg.~~~",
  "~..gfffrrfffgggg..~~",
  "~.ggffrrrrffggggg.~~",
  "~.ggffrrrrffgggggg.~",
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
]);
