import { describe, expect, it } from "vitest";
import { Clock } from "@/game/core/clock";

const createClock = () => new Clock({ stepMs: 100, maxTicksPerAdvance: 5 });

describe("Clock", () => {
  it("carries partial steps over to the next advance", () => {
    const clock = createClock();
    expect(clock.advance(60)).toBe(0);
    expect(clock.advance(60)).toBe(1);
    expect(clock.advance(80)).toBe(1);
  });

  it("gives the same tick count for any frame rate", () => {
    const countTicks = (frameMs: number) => {
      const clock = createClock();
      let ticks = 0;
      for (let time = 0; time < 10_000; time += frameMs) {
        ticks += clock.advance(frameMs);
      }
      return ticks;
    };
    expect(countTicks(10)).toBe(100);
    expect(countTicks(50)).toBe(100);
    expect(countTicks(250)).toBe(100);
  });

  it("scales time by speed", () => {
    const clock = createClock();
    clock.setSpeed(4);
    expect(clock.advance(100)).toBe(4);
  });

  it("drops ticks above the limit after a long stall", () => {
    const clock = createClock();
    expect(clock.advance(60_000)).toBe(5);
    expect(clock.advance(0)).toBe(0);
  });

  it("rejects invalid values", () => {
    expect(() => new Clock({ stepMs: 0, maxTicksPerAdvance: 5 })).toThrow();
    expect(() => new Clock({ stepMs: 100, maxTicksPerAdvance: 0 })).toThrow();
    expect(() => createClock().advance(-1)).toThrow();
    expect(() => createClock().advance(Number.NaN)).toThrow();
    expect(() => createClock().setSpeed(0)).toThrow();
  });
});
