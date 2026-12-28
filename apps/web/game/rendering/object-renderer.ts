import type * as Phaser from "phaser";
import { ASSET_SCALE, natureKey } from "../config/assets";
import type { TerrainMap } from "../config/starter-map";
import type { TilePosition } from "../types/position";
import { FOOT_OFFSET, tileDepth, tileSurface } from "./isometric";

export interface RenderedObject {
  readonly tile: TilePosition;
  readonly image: Phaser.GameObjects.Image;
}

/** Draws trees, bushes and rocks, standing in the middle of their tiles. */
export class ObjectRenderer {
  private rendered: readonly RenderedObject[];

  constructor(
    scene: Phaser.Scene,
    private map: TerrainMap,
  ) {
    this.rendered = map.tiles.flatMap((tiles, row) =>
      tiles.flatMap(({ object, height }, column) => {
        if (!object) return [];
        const tile = { column, row };
        const { x, y } = tileSurface(tile, height);
        const image = scene.add
          .image(x, y + FOOT_OFFSET, natureKey(object.type))
          .setOrigin(0.5, 1)
          .setScale(1 / ASSET_SCALE)
          // Above its own tile, but behind every tile further forward.
          .setDepth(tileDepth(tile) + 0.5);
        return [{ tile, image }];
      }),
    );
  }

  get objects(): readonly RenderedObject[] {
    return this.rendered;
  }

  /** Removes objects that are gone. Returns whether the map has changed. */
  update(map: TerrainMap): boolean {
    if (map === this.map) return false;
    this.map = map;
    this.rendered = this.rendered.filter(({ tile, image }) => {
      if (map.tiles[tile.row][tile.column].object) return true;
      image.destroy();
      return false;
    });
    return true;
  }
}
