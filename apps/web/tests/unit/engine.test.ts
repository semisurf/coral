import { describe, expect, it, vi } from "vitest";
import { Engine, type System } from "@/game/core/engine";

const createEngine = (systems: System[] = []) =>
  new Engine({ seed: "test", stepMs: 100, maxTicksPerAdvance: 100, systems });

describe("Engine", () => {
  it("only advances while running", () => {
    const engine = createEngine();
    engine.advance(500);
    expect(engine.getSnapshot().tick).toBe(0);

    engine.start();
    engine.advance(500);
    engine.pause();
    engine.advance(500);
    expect(engine.getSnapshot()).toMatchObject({ tick: 5, status: "paused" });

    engine.resume();
    engine.advance(100);
    expect(engine.getSnapshot()).toMatchObject({ tick: 6, elapsedMs: 600 });

    engine.stop();
    engine.advance(500);
    expect(engine.getSnapshot()).toMatchObject({ tick: 6, status: "stopped" });
  });

  it("rejects invalid lifecycle changes", () => {
    const engine = createEngine();
    expect(() => engine.pause()).toThrow("Cannot pause while idle");
    engine.start();
    expect(() => engine.start()).toThrow("Cannot start while running");
    engine.stop();
    expect(() => engine.resume()).toThrow("Cannot resume while stopped");
  });

  it("runs systems in order on every tick", () => {
    const calls: string[] = [];
    const system = (name: string): System => ({
      name,
      update: ({ tick }) => calls.push(`${name}${tick}`),
    });
    const engine = createEngine([system("a"), system("b")]);
    engine.start();
    engine.advance(200);
    expect(calls).toEqual(["a1", "b1", "a2", "b2"]);
  });

  it("gives the same result for the same seed at any frame rate", () => {
    const run = (frameMs: number) => {
      const values: number[] = [];
      const engine = createEngine([
        { name: "roll", update: ({ random }) => values.push(random.next()) },
      ]);
      engine.start();
      for (let time = 0; time < 2_000; time += frameMs) engine.advance(frameMs);
      return values;
    };
    expect(run(10)).toHaveLength(20);
    expect(run(10)).toEqual(run(500));
  });

  it("notifies subscribers only when the snapshot changes", () => {
    const engine = createEngine();
    engine.start();
    const listener = vi.fn();
    const unsubscribe = engine.subscribe(listener);

    const before = engine.getSnapshot();
    engine.advance(50);
    expect(listener).not.toHaveBeenCalled();
    expect(engine.getSnapshot()).toBe(before);

    engine.advance(50);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    engine.advance(100);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
