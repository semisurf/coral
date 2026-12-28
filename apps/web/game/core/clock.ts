export interface ClockOptions {
  /** Simulated milliseconds covered by one tick. */
  stepMs: number;
  /** Upper limit on ticks per advance, so a long stall cannot freeze the game. */
  maxTicksPerAdvance: number;
}

/** Converts variable frame times into a whole number of fixed-length ticks. */
export class Clock {
  readonly stepMs: number;
  private readonly maxTicksPerAdvance: number;
  private accumulatedMs = 0;
  private currentSpeed = 1;

  constructor({ stepMs, maxTicksPerAdvance }: ClockOptions) {
    if (!Number.isFinite(stepMs) || stepMs <= 0) {
      throw new RangeError("stepMs must be a positive number");
    }
    if (!Number.isInteger(maxTicksPerAdvance) || maxTicksPerAdvance < 1) {
      throw new RangeError("maxTicksPerAdvance must be a positive integer");
    }
    this.stepMs = stepMs;
    this.maxTicksPerAdvance = maxTicksPerAdvance;
  }

  get speed(): number {
    return this.currentSpeed;
  }

  /** How far time is towards the next tick, from 0 to 1. */
  get progress(): number {
    return this.accumulatedMs / this.stepMs;
  }

  setSpeed(speed: number): void {
    if (!Number.isFinite(speed) || speed <= 0) {
      throw new RangeError("speed must be a positive number");
    }
    this.currentSpeed = speed;
  }

  /** Adds real elapsed time and returns how many ticks are now due. */
  advance(elapsedMs: number): number {
    if (!Number.isFinite(elapsedMs) || elapsedMs < 0) {
      throw new RangeError("elapsedMs must be zero or greater");
    }
    this.accumulatedMs += elapsedMs * this.currentSpeed;
    const dueTicks = Math.floor(this.accumulatedMs / this.stepMs);
    // Ticks beyond the limit are dropped, not carried over.
    this.accumulatedMs -= dueTicks * this.stepMs;
    return Math.min(dueTicks, this.maxTicksPerAdvance);
  }
}
