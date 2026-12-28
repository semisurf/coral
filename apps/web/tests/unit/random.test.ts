import { describe, expect, it } from "vitest";
import { createRandom } from "@/game/core/random";

const take = (seed: string, count: number) => {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => random.next());
};

describe("createRandom", () => {
  it("repeats the sequence for the same seed", () => {
    expect(take("coral", 50)).toEqual(take("coral", 50));
  });

  it("gives different sequences for different seeds", () => {
    expect(take("coral", 5)).not.toEqual(take("reef", 5));
  });

  it("stays from 0 up to but not including 1", () => {
    for (const value of take("range", 5_000)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("returns integers across the full inclusive range", () => {
    const random = createRandom("dice");
    const rolls = new Set(
      Array.from({ length: 500 }, () => random.integer(1, 6)),
    );
    expect([...rolls].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(() => random.integer(6, 1)).toThrow();
  });
});
