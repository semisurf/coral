import * as Phaser from "phaser";

/** First scene. Prepares anything the preload scene needs. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  create(): void {
    this.scene.start("preload");
  }
}
