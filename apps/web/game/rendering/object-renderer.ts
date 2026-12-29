import type * as Phaser from "phaser";
import {
  ASSET_SCALE,
  buildingKey,
  LAMPLIGHT_KEY,
  litKey,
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
  /** Lit windows and the light around them, for buildings that have them. */
  readonly lamps: readonly Phaser.GameObjects.Image[];
}

/** In front of the dark that is laid over the map at night. */
const LAMPLIGHT_DEPTH = 9001;
/** From the ground to the middle of the light around a building. */
const LAMPLIGHT_OFFSET_Y = 8;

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

  /** Lights the windows, where 0 is off and 1 is fully lit. */
  setLamps(strength: number): void {
    for (const { lamps } of this.rendered.values()) {
      for (const lamp of lamps) {
        lamp.setAlpha(strength).setVisible(strength > 0);
      }
    }
  }

  private updateTile(position: TilePosition, tile: Tile, season: Season): void {
    const key = `${position.column},${position.row}`;
    const current = this.rendered.get(key);
    const appearance = getAppearance(tile);
    const texture = appearance && seasonalKey(appearance.texture, season);
    if (current?.image.texture.key === texture) return;

    current?.image.destroy();
    for (const lamp of current?.lamps ?? []) lamp.destroy();
    this.rendered.delete(key);
    if (!appearance || !texture) return;
    const { x, y } = tileSurface(position, tile.height);
    const depth = tileDepth(position) + appearance.depth;
    const add = (key: string) =>
      this.scene.add
        .image(x, y + appearance.footOffset, key)
        .setOrigin(0.5, 1)
        .setScale(1 / ASSET_SCALE)
        .setDepth(depth);
    const image = add(texture);
    const windows = litKey(appearance.texture);
    const lamps = windows
      ? [
          add(windows),
          this.scene.add
            .image(x, y - LAMPLIGHT_OFFSET_Y, LAMPLIGHT_KEY)
            .setScale(1 / ASSET_SCALE)
            .setDepth(LAMPLIGHT_DEPTH),
        ]
      : [];
    for (const lamp of lamps) lamp.setVisible(false);
    this.rendered.set(key, { tile: position, image, lamps });
  }
}
