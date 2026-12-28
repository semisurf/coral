import type * as Phaser from "phaser";
import {
  ASSET_SCALE,
  buildingKey,
  objectKey,
  regrowthKey,
  seasonalKey,
  structureKey,
} from "../config/assets";
import { isFinished } from "../config/buildings";
import type { Season } from "../config/seasons";
import type { TerrainMap, Tile } from "../config/starter-map";
import type { TilePosition } from "../types/position";
import {
  BUILDING_FOOT_OFFSET,
  FOOT_OFFSET,
  tileDepth,
  tileSurface,
} from "./isometric";

export interface RenderedObject {
  readonly tile: TilePosition;
  readonly image: Phaser.GameObjects.Image;
}

interface Appearance {
  readonly texture: string;
  readonly footOffset: number;
  /** Above its own tile, but behind every tile further forward. */
  readonly depth: number;
}

function getAppearance({
  object,
  building,
  regrowth,
  structure,
}: Tile): Appearance | undefined {
  if (building) {
    return {
      texture: buildingKey(building.type, building.owner, isFinished(building)),
      footOffset: BUILDING_FOOT_OFFSET,
      // Units step into boats, so they are drawn in front of them.
      depth: building.type === "boat" ? 0.3 : 0.5,
    };
  }
  if (structure) {
    const isBuilding = structure !== "charger" && structure !== "fountain";
    return {
      texture: structureKey(structure),
      footOffset: isBuilding ? BUILDING_FOOT_OFFSET : FOOT_OFFSET,
      depth: 0.5,
    };
  }
  if (object) {
    return {
      texture: objectKey(object.type),
      footOffset: FOOT_OFFSET,
      depth: 0.5,
    };
  }
  if (regrowth) {
    return {
      texture: regrowthKey(regrowth.type),
      footOffset: FOOT_OFFSET,
      // Units walk over it, so they are drawn in front.
      depth: 0.3,
    };
  }
  return undefined;
}

/** Draws everything that stands on a tile: objects, buildings and structures. */
export class ObjectRenderer {
  private readonly rendered = new Map<string, RenderedObject>();
  private map?: TerrainMap;
  private season?: Season;

  constructor(private readonly scene: Phaser.Scene) {}

  get objects(): Iterable<RenderedObject> {
    return this.rendered.values();
  }

  /** Redraws tiles that have changed. Returns whether there were any. */
  update(map: TerrainMap, season: Season): boolean {
    if (map === this.map && season === this.season) return false;
    // A new season can change every tile.
    const previous = season === this.season ? this.map : undefined;
    this.map = map;
    this.season = season;
    map.tiles.forEach((tiles, row) => {
      if (tiles === previous?.tiles[row]) return;
      tiles.forEach((tile, column) => {
        if (tile !== previous?.tiles[row][column]) {
          this.updateTile({ column, row }, tile, season);
        }
      });
    });
    return true;
  }

  private updateTile(position: TilePosition, tile: Tile, season: Season): void {
    const key = `${position.column},${position.row}`;
    const current = this.rendered.get(key);
    const appearance = getAppearance(tile);
    const texture = appearance && seasonalKey(appearance.texture, season);
    if (current?.image.texture.key === texture) return;

    current?.image.destroy();
    this.rendered.delete(key);
    if (!appearance || !texture) return;
    const { x, y } = tileSurface(position, tile.height);
    const image = this.scene.add
      .image(x, y + appearance.footOffset, texture)
      .setOrigin(0.5, 1)
      .setScale(1 / ASSET_SCALE)
      .setDepth(tileDepth(position) + appearance.depth);
    this.rendered.set(key, { tile: position, image });
  }
}
