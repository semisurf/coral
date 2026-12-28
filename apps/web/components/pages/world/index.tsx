"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { FastForward, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SIMULATION_SPEEDS } from "@/game/config/simulation";
import type { Engine } from "@/game/core/engine";

export function WorldView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    let destroyGame: (() => void) | undefined;

    async function mountGame() {
      try {
        // Phaser needs browser APIs, so it cannot be imported on the server.
        const { createGame } = await import("@/game");
        if (isCancelled || !containerRef.current) return;
        const game = createGame(containerRef.current);
        destroyGame = game.destroy;
        setEngine(game.engine);
      } catch (error) {
        console.error("The game could not start", error);
        if (!isCancelled) setHasFailed(true);
      }
    }
    void mountGame();

    return () => {
      isCancelled = true;
      destroyGame?.();
    };
  }, []);

  return (
    <main className="relative h-dvh overflow-hidden">
      <h1 className="sr-only">World</h1>
      <div
        ref={containerRef}
        role="img"
        aria-label="Isometric island map"
        className="absolute inset-0 touch-none"
      />
      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 text-sm text-card-foreground shadow-sm">
        <Link className="underline" href="/">
          Back to Coral
        </Link>
        {engine && <ClockControls engine={engine} />}
        {!engine && !hasFailed && <p role="status">Loading world…</p>}
        {hasFailed && (
          <p role="alert">The world could not start. Reload to try again.</p>
        )}
      </div>
      <p className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-card px-3 py-1.5 text-xs text-muted-foreground">
        Drag, arrow keys or WASD to move. Scroll or + and − to zoom.
      </p>
    </main>
  );
}

function ClockControls({ engine }: { engine: Engine }) {
  const { tick, status, speed } = useSyncExternalStore(
    engine.subscribe,
    engine.getSnapshot,
    engine.getSnapshot,
  );
  const isPaused = status === "paused";
  const canToggle = isPaused || status === "running";

  function cycleSpeed() {
    const index = SIMULATION_SPEEDS.findIndex((option) => option === speed);
    engine.setSpeed(SIMULATION_SPEEDS[(index + 1) % SIMULATION_SPEEDS.length]);
  }

  return (
    <>
      <span className="min-w-20 tabular-nums">Tick {tick}</span>
      <Button
        size="sm"
        disabled={!canToggle}
        onClick={isPaused ? engine.resume : engine.pause}
      >
        {isPaused ? <Play /> : <Pause />}
        {isPaused ? "Resume" : "Pause"}
      </Button>
      <Button size="sm" variant="secondary" onClick={cycleSpeed}>
        <FastForward />
        Speed {speed}×
      </Button>
    </>
  );
}
