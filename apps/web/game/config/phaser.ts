import * as Phaser from "phaser";

export function createPhaserConfig(
  parent: HTMLElement,
  scenes: Phaser.Scene[],
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#1d5a6e",
    scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
    audio: { noAudio: true },
    banner: false,
    scene: scenes,
  };
}
