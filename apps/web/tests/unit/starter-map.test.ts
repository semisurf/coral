import { describe, expect, it } from "vitest";
import { parseTerrainMap, STARTER_MAP } from "@/game/config/starter-map";

describe("terrain map", () => {
  it("parses symbols by row and column", () => {
    const map = parseTerrainMap(["~.g", "frg"]);
    expect(map).toMatchObject({ columns: 3, rows: 2 });
    expect(map.tiles[1][0]).toBe("forest");
  });

  it("rejects malformed maps", () => {
    expect(() => parseTerrainMap([])).toThrow("empty");
    expect(() => parseTerrainMap(["~~", "~"])).toThrow("Map row 1");
    expect(() => parseTerrainMap(["~?"])).toThrow("Unknown map symbol");
  });

  it("has a 20 by 20 starter map", () => {
    expect(STARTER_MAP).toMatchObject({ columns: 20, rows: 20 });
  });
});
