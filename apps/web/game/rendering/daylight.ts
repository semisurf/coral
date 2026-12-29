import type * as Phaser from "phaser";
import type { Light } from "../config/day-cycle";
import type { MapSize } from "../types/position";
import { tileToWorld } from "./isometric";

/** In front of the map, but behind lamps, bars and the marks of sleepers. */
const DEPTH = 9000;
/** Reaches past the edge of the view, wherever the camera is. */
const SIZE = 20_000;

/** Lays the light of the time of day over the world. */
export class Daylight {
  private readonly shade: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, { columns, rows }: MapSize) {
    const { x, y } = tileToWorld({ column: columns / 2, row: rows / 2 });
    this.shade = scene.add.rectangle(x, y, SIZE, SIZE).setDepth(DEPTH);
  }

  update({ color, alpha }: Light): void {
    this.shade.setFillStyle(color, alpha).setVisible(alpha > 0);
  }
}
