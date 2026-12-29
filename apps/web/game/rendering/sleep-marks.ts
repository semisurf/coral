import type * as Phaser from "phaser";
import { ASSET_SCALE, SLEEP_MARK_KEY } from "../config/assets";
import { isAsleep } from "../config/units";
import type { WorldSnapshot } from "../world/state/world-state";
import { placeUnit } from "./unit-renderer";

/** In front of the whole map and the dark of the night. */
const DEPTH = 10_000;
const MARKS_PER_UNIT = 3;
/** Ticks in which a mark rises from a sleeper's head and fades away. */
const RISE_TICKS = 24;
const RISE = { x: 13, y: 30 };
/** From the ground a sleeper lies on to its head. */
const HEAD = { x: -10, y: -14 };

/** Draws "Zzz" rising from everyone who is asleep. */
export class SleepMarks {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly isStill = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  constructor(private readonly scene: Phaser.Scene) {}

  /** The marks move with the clock, so they stop when the game is paused. */
  update({ map, units }: WorldSnapshot, tick: number): void {
    let used = 0;
    for (const unit of units) {
      if (!isAsleep(unit)) continue;
      const { x, y } = placeUnit(unit, map, 0).ground;
      for (let mark = 0; mark < MARKS_PER_UNIT; mark++) {
        const start = this.isStill ? 0.2 : tick / RISE_TICKS;
        const progress = (start + mark / MARKS_PER_UNIT) % 1;
        this.imageAt(used++)
          .setPosition(
            x + HEAD.x + RISE.x * progress,
            y + HEAD.y - RISE.y * progress,
          )
          .setScale((0.55 + 0.55 * progress) / ASSET_SCALE)
          .setAlpha(Math.min(1, Math.sin(progress * Math.PI) * 1.6))
          .setVisible(true);
      }
    }
    for (const image of this.images.slice(used)) image.setVisible(false);
  }

  private imageAt(index: number): Phaser.GameObjects.Image {
    return (this.images[index] ??= this.scene.add
      .image(0, 0, SLEEP_MARK_KEY)
      .setDepth(DEPTH));
  }
}
