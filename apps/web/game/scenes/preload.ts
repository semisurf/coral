import * as Phaser from "phaser";

/** Loads assets. The starter map is drawn in code, so there are none yet. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("preload");
  }

  create(): void {
    this.scene.start("world");
  }
}
