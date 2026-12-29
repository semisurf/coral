import * as Phaser from "phaser";
import { ASSET_SCALE, weatherKey } from "../config/assets";
import { getLight } from "../config/day-cycle";
import { getSeason, type Season } from "../config/seasons";
import type { Engine } from "../core/engine";

type EmitterConfig = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;

interface Weather {
  /** Colour laid over the whole view, and how strong it is. */
  readonly light: readonly [color: number, alpha: number];
  readonly falling?: {
    readonly texture: string;
    /** Milliseconds between two particles on a view 1000 pixels wide. */
    readonly interval: number;
    /** Downward pixels per second. */
    readonly speed: number;
    readonly config: EmitterConfig;
  };
}

const scale = (min: number, max: number) => ({
  min: min / ASSET_SCALE,
  max: max / ASSET_SCALE,
});

const weather: Readonly<Record<Season, Weather>> = {
  spring: {
    light: [0x7fb4c9, 0.06],
    falling: {
      texture: weatherKey("rain"),
      interval: 22,
      speed: 620,
      config: { speedX: -90, alpha: 0.45, scale: scale(0.7, 1) },
    },
  },
  summer: { light: [0xffcf6b, 0.12] },
  autumn: {
    light: [0xf2a65a, 0.08],
    falling: {
      texture: weatherKey("leaf"),
      interval: 420,
      speed: 60,
      config: {
        speedX: { min: -50, max: 20 },
        rotate: { start: 0, end: 540 },
        scale: scale(0.8, 1.2),
      },
    },
  },
  winter: {
    light: [0xbfdcf0, 0.1],
    falling: {
      texture: weatherKey("snowflake"),
      interval: 60,
      speed: 70,
      config: {
        speedX: { min: -25, max: 15 },
        alpha: 0.9,
        scale: scale(0.5, 1.2),
      },
    },
  },
};

/** Seasonal light, rain, leaves and snow in front of the map. */
export class WeatherScene extends Phaser.Scene {
  private season?: Season;
  private tint?: Phaser.GameObjects.Rectangle;
  private emitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(private readonly engine: Engine) {
    super("weather");
  }

  create(): void {
    const redraw = () => this.draw();
    this.scale.on(Phaser.Scale.Events.RESIZE, redraw);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, redraw);
    });
  }

  update(): void {
    const { tick, status } = this.engine.getSnapshot();
    const season = getSeason(tick);
    if (season !== this.season) {
      this.season = season;
      this.draw();
    }
    // The colour of the season is that of sunlight, so it fades at night.
    this.tint?.setAlpha(1 - getLight(tick).lamps);
    const isPaused = status === "paused";
    if (this.emitter && this.emitter.active === isPaused) {
      if (isPaused) this.emitter.pause();
      else this.emitter.resume();
    }
  }

  private draw(): void {
    if (!this.season) return;
    this.children.removeAll(true);
    this.emitter = undefined;

    const { width, height } = this.scale;
    const { light, falling } = weather[this.season];
    this.tint = this.add.rectangle(0, 0, width, height, ...light).setOrigin(0);
    const isCalm = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!falling || isCalm) return;

    const { texture, interval, speed, config } = falling;
    const lifespan = ((height + 40) / speed) * 1000;
    this.emitter = this.add.particles(0, -20, texture, {
      ...config,
      // Wider than the view, because the wind carries them sideways.
      x: { min: -100, max: width + 100 },
      speedY: speed,
      lifespan,
      frequency: (interval * 1000) / width,
      // Starts as if it had been falling for a while.
      advance: lifespan,
    });
  }
}
