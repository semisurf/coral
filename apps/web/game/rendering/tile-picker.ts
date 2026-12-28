import type * as Phaser from "phaser";
import type { TerrainMap } from "../config/starter-map";
import type { TilePosition, WorldPoint } from "../types/position";
import {
  EDGE_LEVEL,
  LEVEL_HEIGHT,
  TILE_HEIGHT,
  TILE_WIDTH,
  tileDepth,
  tileSurface,
} from "./isometric";
import type { RenderedObject } from "./object-renderer";

/** Ignores soft shadows, which are part of the artwork. */
const MIN_ALPHA = 128;

/** Finds the frontmost tile whose top or sides cover the point. */
export function pickGround(
  point: WorldPoint,
  map: TerrainMap,
): TilePosition | undefined {
  let picked: TilePosition | undefined;
  map.tiles.forEach((tiles, row) => {
    tiles.forEach(({ height }, column) => {
      const surface = tileSurface({ column, row }, height);
      const across = Math.abs(point.x - surface.x) / (TILE_WIDTH / 2);
      if (across > 1) return;

      const halfFace = ((1 - across) * TILE_HEIGHT) / 2;
      const sideHeight = (height - EDGE_LEVEL) * LEVEL_HEIGHT;
      const isInside =
        point.y >= surface.y - halfFace &&
        point.y <= surface.y + halfFace + sideHeight;
      if (!isInside) return;

      if (!picked || tileDepth({ column, row }) > tileDepth(picked)) {
        picked = { column, row };
      }
    });
  });
  return picked;
}

function coversPoint(
  { image }: RenderedObject,
  { x, y }: WorldPoint,
  textures: Phaser.Textures.TextureManager,
): boolean {
  if (!image.getBounds().contains(x, y)) return false;
  const { x: left, y: top } = image.getTopLeft();
  const alpha = textures.getPixelAlpha(
    Math.floor((x - left) / image.scaleX),
    Math.floor((y - top) / image.scaleY),
    image.texture.key,
  );
  return alpha !== null && alpha >= MIN_ALPHA;
}

/** Finds the tile the player sees at a point, counting the object on it. */
export function pickTile(
  point: WorldPoint,
  map: TerrainMap,
  objects: readonly RenderedObject[],
  textures: Phaser.Textures.TextureManager,
): TilePosition | undefined {
  let picked = pickGround(point, map);
  for (const object of objects) {
    const isInFront = !picked || tileDepth(object.tile) > tileDepth(picked);
    if (isInFront && coversPoint(object, point, textures)) {
      picked = object.tile;
    }
  }
  return picked;
}
