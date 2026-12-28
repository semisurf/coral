import type * as Phaser from "phaser";
import { MAX_NEED } from "../config/units";
import type { WorldSnapshot } from "../world/state/world-state";
import { placeUnit } from "./unit-renderer";

const WIDTH = 24;
const HEIGHT = 3;
/** Distance from the ground up to the lower bar, just above the head. */
const OFFSET_Y = 39;
/** In front of the whole map, so trees never hide the bars. */
const DEPTH = 10_000;

const BACKGROUND = 0x112e31;
const HEALTH = 0x6fd06a;
const LOW_HEALTH = 0xf0604f;
const HUNGER = 0xf5b04a;
const BATTERY = 0x35c4c6;

/** Draws a health bar and a hunger or battery bar above every unit. */
export class UnitBars {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(DEPTH);
  }

  update({ map, units }: WorldSnapshot, tickProgress: number): void {
    this.graphics.clear();
    for (const unit of units) {
      const { x, y } = placeUnit(unit, map, tickProgress).ground;
      const isLow = unit.health <= MAX_NEED * 0.3;
      const top = y - OFFSET_Y - HEIGHT - 1;
      this.drawBar(x, top, unit.health, isLow ? LOW_HEALTH : HEALTH);
      this.drawBar(
        x,
        y - OFFSET_Y,
        unit.satiety,
        unit.type === "robot" ? BATTERY : HUNGER,
      );
    }
  }

  private drawBar(x: number, y: number, value: number, colour: number): void {
    const left = x - WIDTH / 2;
    this.graphics
      .fillStyle(BACKGROUND, 0.8)
      .fillRect(left - 1, y - 1, WIDTH + 2, HEIGHT + 2)
      .fillStyle(colour)
      .fillRect(left, y, (WIDTH * value) / MAX_NEED, HEIGHT);
  }
}
