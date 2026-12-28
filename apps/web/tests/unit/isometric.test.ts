import { describe, expect, it } from "vitest";
import {
  clampToMap,
  mapCenter,
  tileToWorld,
  worldToTile,
} from "@/game/rendering/isometric";

const map = { columns: 20, rows: 10 };

describe("isometric", () => {
  it("places tiles on the isometric grid", () => {
    expect(tileToWorld({ column: 0, row: 0 })).toEqual({ x: 0, y: 0 });
    expect(tileToWorld({ column: 1, row: 0 })).toEqual({ x: 32, y: 16 });
    expect(tileToWorld({ column: 0, row: 1 })).toEqual({ x: -32, y: 16 });
  });

  it("converts back to the same tile", () => {
    for (let column = 0; column < map.columns; column++) {
      for (let row = 0; row < map.rows; row++) {
        expect(worldToTile(tileToWorld({ column, row }))).toEqual({
          column,
          row,
        });
      }
    }
  });

  it("clamps points to the map", () => {
    const inside = tileToWorld({ column: 4, row: 3 });
    expect(clampToMap(inside, map)).toEqual(inside);
    expect(clampToMap(tileToWorld({ column: 50, row: -8 }), map)).toEqual(
      tileToWorld({ column: 19, row: 0 }),
    );
  });

  it("finds the centre of the map", () => {
    expect(worldToTile(mapCenter(map))).toEqual({ column: 9.5, row: 4.5 });
  });
});
