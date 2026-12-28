"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";
import { TileInfo } from "@/components/common/tile-info";
import { TimeControls } from "@/components/common/time-controls";
import { ZoomControls } from "@/components/common/zoom-controls";
import type { GameHandle } from "@/game";
import { SIMULATION_SPEEDS } from "@/game/config/simulation";
import type { Engine } from "@/game/core/engine";
import type { TileSelection } from "@/game/input/selection";

const ZOOM_STEP = 1.25;

export function WorldView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<GameHandle | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    let mountedGame: GameHandle | undefined;

    async function mountGame() {
      try {
        // Phaser needs browser APIs, so it cannot be imported on the server.
        const { createGame } = await import("@/game");
        if (isCancelled || !containerRef.current) return;
        mountedGame = createGame(containerRef.current);
        setGame(mountedGame);
      } catch (error) {
        console.error("The game could not start", error);
        if (!isCancelled) setHasFailed(true);
      }
    }
    void mountGame();

    return () => {
      isCancelled = true;
      mountedGame?.destroy();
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
      <Panel className="absolute top-4 left-4 gap-3">
        <IconButton label="Back to Coral" tooltipSide="bottom" asChild>
          <Link href="/">
            <ArrowLeft />
          </Link>
        </IconButton>
        {game && <ClockControls engine={game.engine} />}
        {!game && !hasFailed && <p role="status">Loading world…</p>}
        {hasFailed && (
          <p role="alert">The world could not start. Reload to try again.</p>
        )}
      </Panel>
      {game && <SelectedTileInfo selection={game.selection} />}
      <ZoomControls
        className="absolute right-4 bottom-4"
        disabled={!game}
        onZoomIn={() => game?.zoomBy(ZOOM_STEP)}
        onZoomOut={() => game?.zoomBy(1 / ZOOM_STEP)}
      />
      <Panel className="pointer-events-none absolute bottom-4 left-4 hidden px-3 text-xs text-muted-foreground sm:flex">
        Drag, arrow keys or WASD to move. Scroll or + and − to zoom. Click a
        tile for details.
      </Panel>
    </main>
  );
}

function SelectedTileInfo({ selection }: { selection: TileSelection }) {
  const tile = useSyncExternalStore(
    selection.subscribe,
    selection.getSnapshot,
    selection.getSnapshot,
  );
  return (
    <div
      aria-live="polite"
      className="absolute bottom-4 left-4 sm:top-4 sm:right-4 sm:bottom-auto sm:left-auto"
    >
      {tile && <TileInfo tile={tile} onClose={selection.clear} />}
    </div>
  );
}

function ClockControls({ engine }: { engine: Engine }) {
  const { tick, status, speed } = useSyncExternalStore(
    engine.subscribe,
    engine.getSnapshot,
    engine.getSnapshot,
  );
  const isPaused = status === "paused";

  return (
    <>
      <TimeControls
        isPaused={isPaused}
        speed={speed}
        speeds={SIMULATION_SPEEDS}
        disabled={!isPaused && status !== "running"}
        onPausedChange={(paused) => (paused ? engine.pause() : engine.resume())}
        onSpeedChange={engine.setSpeed}
      />
      <span className="min-w-16 tabular-nums">Tick {tick}</span>
    </>
  );
}
