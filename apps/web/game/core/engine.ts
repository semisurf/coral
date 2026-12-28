import { Clock, type ClockOptions } from "./clock";
import { transition, type LifecycleAction } from "./lifecycle";
import { createRandom, type Random } from "./random";
import type { SimulationSnapshot } from "../types/snapshot";

export interface TickContext {
  /** Number of the tick being processed, starting at 1. */
  readonly tick: number;
  readonly stepMs: number;
  readonly random: Random;
}

export interface System {
  readonly name: string;
  update(context: TickContext): void;
}

export interface EngineOptions extends ClockOptions {
  seed: string;
  /** Last tick that was processed before, for a world that continues. */
  tick?: number;
  /** Systems run in this order on every tick. */
  systems?: readonly System[];
}

/** Runs the simulation. It knows nothing about rendering or the UI. */
export class Engine {
  private readonly clock: Clock;
  private readonly random: Random;
  private readonly systems: readonly System[];
  private readonly listeners = new Set<() => void>();
  private snapshot: SimulationSnapshot;

  constructor({
    seed,
    tick = 0,
    systems = [],
    ...clockOptions
  }: EngineOptions) {
    this.clock = new Clock(clockOptions);
    this.random = createRandom(seed);
    this.systems = systems;
    this.snapshot = {
      tick,
      elapsedMs: tick * this.clock.stepMs,
      status: "idle",
      speed: 1,
    };
  }

  start = (): void => this.applyAction("start");
  pause = (): void => this.applyAction("pause");
  resume = (): void => this.applyAction("resume");
  stop = (): void => this.applyAction("stop");

  setSpeed = (speed: number): void => {
    this.clock.setSpeed(speed);
    this.publish({ speed });
  };

  /** How far time is towards the next tick, for smooth rendering. */
  get tickProgress(): number {
    return this.clock.progress;
  }

  /** Processes the ticks due after the given real time. Ignored unless running. */
  advance(elapsedMs: number): void {
    if (this.snapshot.status !== "running") return;
    const dueTicks = this.clock.advance(elapsedMs);
    if (dueTicks === 0) return;

    const { stepMs } = this.clock;
    let { tick } = this.snapshot;
    for (let count = 0; count < dueTicks; count++) {
      tick++;
      const context: TickContext = { tick, stepMs, random: this.random };
      for (const system of this.systems) system.update(context);
    }
    this.publish({ tick, elapsedMs: tick * stepMs });
  }

  /** Returns the same object until something changes. */
  getSnapshot = (): SimulationSnapshot => this.snapshot;

  /** Calls the listener after each change. Returns an unsubscribe function. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private applyAction(action: LifecycleAction): void {
    this.publish({ status: transition(this.snapshot.status, action) });
  }

  private publish(changes: Partial<SimulationSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    for (const listener of this.listeners) listener();
  }
}
