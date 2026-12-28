"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";
import { ResourceCounter } from "@/components/common/resource-counter";
import { TileInfo } from "@/components/common/tile-info";
import { TimeControls } from "@/components/common/time-controls";
import { UnitInfo } from "@/components/common/unit-info";
import { ZoomControls } from "@/components/common/zoom-controls";
import type { GameHandle } from "@/game";
import { RESOURCE_TYPES } from "@/game/config/resources";
import { SIMULATION_SPEEDS } from "@/game/config/simulation";
import type { Engine } from "@/game/core/engine";
import type { WorldState } from "@/game/world/state/world-state";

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
      <div className="absolute top-4 left-4 flex flex-col items-start gap-2">
        <Panel className="gap-3">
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
        {game && <Resources world={game.world} />}
      </div>
      {game && <SelectionDetails game={game} />}
      <ZoomControls
        className="absolute right-4 bottom-4"
        disabled={!game}
        onZoomIn={() => game?.zoomBy(ZOOM_STEP)}
        onZoomOut={() => game?.zoomBy(1 / ZOOM_STEP)}
      />
      <Panel className="pointer-events-none absolute bottom-4 left-4 hidden px-3 text-xs text-muted-foreground sm:flex">
        Drag, arrow keys or WASD to move. Scroll or + and − to zoom. Click a
        tile or the settler to select it.
      </Panel>
    </main>
  );
}

function Resources({ world }: { world: WorldState }) {
  const { stockpile } = useSyncExternalStore(
    world.subscribe,
    world.getSnapshot,
    world.getSnapshot,
  );
  return (
    <Panel role="group" aria-label="Resources" className="gap-4 px-3">
      {RESOURCE_TYPES.map((resource) => (
        <ResourceCounter
          key={resource}
          resource={resource}
          amount={stockpile[resource]}
        />
      ))}
    </Panel>
  );
}

function SelectionDetails({ game }: { game: GameHandle }) {
  const { selection, world } = game;
  const selected = useSyncExternalStore(
    selection.subscribe,
    selection.getSnapshot,
    selection.getSnapshot,
  );
  const { map, units } = useSyncExternalStore(
    world.subscribe,
    world.getSnapshot,
    world.getSnapshot,
  );
  const unit =
    selected?.kind === "unit"
      ? units.find(({ id }) => id === selected.unitId)
      : undefined;

  return (
    <div
      aria-live="polite"
      className="absolute bottom-4 left-4 sm:top-4 sm:right-4 sm:bottom-auto sm:left-auto"
    >
      {selected?.kind === "tile" && (
        <TileInfo
          tile={map.tiles[selected.tile.row][selected.tile.column]}
          onClose={selection.clear}
        />
      )}
      {selected?.kind === "unit" && unit && (
        <UnitInfo
          unit={unit}
          orderError={selected.orderError}
          onClose={selection.clear}
        />
      )}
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
