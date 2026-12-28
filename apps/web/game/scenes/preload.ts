import * as Phaser from "phaser";
import { ASSET_KEYS, ASSET_SCALE } from "../config/assets";

/** Loads the artwork, then opens the world. */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super("preload");
  }

  preload(): void {
    this.load.on(
      Phaser.Loader.Events.FILE_LOAD_ERROR,
      (file: Phaser.Loader.File) => {
        console.error(`Could not load the asset "${file.key}"`);
      },
    );
    for (const key of ASSET_KEYS) {
      this.load.svg(key, `/assets/${key}.svg`, { scale: ASSET_SCALE });
    }
  }

  create(): void {
    this.scene.start("world");
  }
}
