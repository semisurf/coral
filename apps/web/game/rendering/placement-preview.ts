import type * as Phaser from "phaser";
import { ASSET_SCALE, buildingKey } from "../config/assets";
import type { BuildingType } from "../config/buildings";
import { PLAYER_CIVILISATION } from "../config/units";
import type { TilePosition } from "../types/position";
import { BUILDING_FOOT_OFFSET, tileDepth, tileSurface } from "./isometric";

const REFUSED_TINT = 0xff6b5e;

/** See-through building that shows where it would stand. */
export class PlacementPreview {
  private readonly image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.image = scene.add
      .image(0, 0, buildingKey("house", PLAYER_CIVILISATION, true))
      .setOrigin(0.5, 1)
      .setScale(1 / ASSET_SCALE)
      .setAlpha(0.7)
      .setVisible(false);
  }

  hide(): void {
    this.image.setVisible(false);
  }

  show(
    type: BuildingType,
    tile: TilePosition,
    height: number,
    isAllowed: boolean,
  ): void {
    const { x, y } = tileSurface(tile, height);
    this.image
      .setTexture(buildingKey(type, PLAYER_CIVILISATION, true))
      .setPosition(x, y + BUILDING_FOOT_OFFSET)
      .setDepth(tileDepth(tile) + 0.6)
      .setVisible(true);
    if (isAllowed) this.image.clearTint();
    else this.image.setTint(REFUSED_TINT);
  }
}
