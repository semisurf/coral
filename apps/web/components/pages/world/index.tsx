"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, Backpack, Hammer, Info, RotateCcw } from "lucide-react";
import { BuildMenu } from "@/components/common/build-menu";
import { DetailsPanel } from "@/components/common/details-panel";
import { IconButton } from "@/components/common/icon-button";
import { Inventory } from "@/components/common/inventory";
import { OrderError } from "@/components/common/order-error";
import { Panel } from "@/components/common/panel";
import { PlacementHint } from "@/components/common/placement-hint";
import { SaveNotice } from "@/components/common/save-notice";
import { SeasonDisplay } from "@/components/common/season-display";
import { StartAgainPanel } from "@/components/common/start-again-panel";
import { TileInfo } from "@/components/common/tile-info";
import { TimeControls } from "@/components/common/time-controls";
import { TradePanel } from "@/components/common/trade-panel";
import { UnitInfo } from "@/components/common/unit-info";
import { ZoomControls } from "@/components/common/zoom-controls";
import { Button } from "@/components/ui/button";
import type { GameHandle } from "@/game";
import { tradeResources } from "@/game/actions/trade-resources";
import type { BuildingType } from "@/game/config/buildings";
import { SIMULATION_SPEEDS } from "@/game/config/simulation";
import { PLAYER_CIVILISATION } from "@/game/config/units";
import type { Engine } from "@/game/core/engine";
import type { Selected } from "@/game/input/selection";
import { isAtMarket } from "@/game/world/navigation/find-path";
import type { WorldState } from "@/game/world/state/world-state";
import { startAutosave } from "@/lib/world/autosave";
import {
  loadWorld,
  type LoadedWorld,
  type SaveResult,
  type WorldStore,
} from "@/lib/world/world-store";

const ZOOM_STEP = 1.25;

export function WorldView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<GameHandle | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [loaded, setLoaded] = useState<LoadedWorld | null>(null);
  const [saveResult, setSaveResult] = useState<SaveResult>("saved");
  const isElsewhere = saveResult === "conflict";

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      try {
        const world = await loadWorld();
        if (!isCancelled) setLoaded(world);
      } catch (error) {
        console.error("The world could not be loaded", error);
        if (!isCancelled) setHasFailed(true);
      }
    }
    void load();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded || loaded.isUnreadable) return;
    const { store, saved } = loaded;
    let isCancelled = false;
    let mountedGame: GameHandle | undefined;
    let stopAutosave: (() => void) | undefined;

    async function mountGame() {
      try {
        // Phaser needs browser APIs, so it cannot be imported on the server.
        const { createGame } = await import("@/game");
        if (isCancelled || !containerRef.current) return;
        const newGame = createGame(containerRef.current, saved);
        mountedGame = newGame;
        stopAutosave = startAutosave(newGame, store, (result) => {
          setSaveResult(result);
          if (result !== "conflict") return;
          // Another tab or device plays this world now, so close it here.
          setGame(null);
          setLoaded(null);
        });
        setGame(newGame);
      } catch (error) {
        console.error("The game could not start", error);
        if (!isCancelled) setHasFailed(true);
      }
    }
    void mountGame();

    return () => {
      isCancelled = true;
      stopAutosave?.();
      mountedGame?.destroy();
    };
  }, [loaded]);

  function startAgain() {
    if (!loaded) return;
    setGame(null);
    setSaveResult("saved");
    setLoaded({ store: loaded.store, isUnreadable: false });
  }

  return (
    <main className="relative h-dvh overflow-hidden">
      <h1 className="sr-only">World</h1>
      <div
        ref={containerRef}
        role="img"
        aria-label="Isometric island map"
        className="absolute inset-0 touch-none"
      />
      <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-start gap-2">
        <Panel className="gap-3">
          <IconButton label="Back to Coral" tooltipSide="bottom" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </IconButton>
          {game && <ClockControls engine={game.engine} />}
          {!game && !hasFailed && !isElsewhere && !loaded?.isUnreadable && (
            <p role="status">Loading world…</p>
          )}
          {isElsewhere && (
            <>
              <p role="alert">This world was opened somewhere else.</p>
              <Button size="sm" onClick={() => window.location.reload()}>
                Continue here
              </Button>
            </>
          )}
          {loaded?.isUnreadable && (
            <>
              <p role="alert">
                This version of Coral can&apos;t open your world.
              </p>
              <Button size="sm" onClick={startAgain}>
                Start a new world
              </Button>
            </>
          )}
          {hasFailed && (
            <p role="alert">The world could not start. Reload to try again.</p>
          )}
        </Panel>
        {game && loaded && (
          <SidePanels
            game={game}
            place={loaded.store.place}
            saveResult={saveResult}
            onStartAgain={startAgain}
          />
        )}
      </div>
      <ZoomControls
        className="absolute right-4 bottom-4"
        disabled={!game}
        onZoomIn={() => game?.zoomBy(ZOOM_STEP)}
        onZoomOut={() => game?.zoomBy(1 / ZOOM_STEP)}
      />
      <Panel className="pointer-events-none absolute bottom-4 left-4 hidden px-3 text-xs text-muted-foreground sm:flex">
        Move: Drag / WASD / Arrows · Zoom: Scroll / + − · Select: Click
      </Panel>
    </main>
  );
}

interface SidePanelsProps {
  game: GameHandle;
  place: WorldStore["place"];
  saveResult: SaveResult;
  onStartAgain: () => void;
}

/** Build, info, inventory and start again buttons, with the panels they open. */
function SidePanels({
  game,
  place,
  saveResult,
  onStartAgain,
}: SidePanelsProps) {
  const { selection, world } = game;
  const [isBuildOpen, setIsBuildOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isStartAgainOpen, setIsStartAgainOpen] = useState(false);
  const selected = useSyncExternalStore(
    selection.subscribe,
    selection.getSnapshot,
    selection.getSnapshot,
  );
  const state = useSyncExternalStore(
    world.subscribe,
    world.getSnapshot,
    world.getSnapshot,
  );
  const { map, stockpiles, units } = state;
  // Selecting a settler at the market is enough to trade.
  const trader = units.find(
    (unit) =>
      selected?.kind === "unit" &&
      unit.id === selected.unitId &&
      unit.civilisation === PLAYER_CIVILISATION &&
      isAtMarket(map, unit),
  );
  const orderError =
    selected && selected.kind !== "tile" ? selected.orderError : undefined;

  function startPlacement(building: BuildingType) {
    // Without a selected unit, an idle one does the work if there is one.
    const own = units.filter(
      ({ civilisation }) => civilisation === PLAYER_CIVILISATION,
    );
    const builder =
      own.find(
        ({ id }) => selected?.kind !== "tile" && id === selected?.unitId,
      ) ??
      own.find(({ path, task }) => path.length === 0 && !task) ??
      own[0];
    if (!builder) return;
    setIsBuildOpen(false);
    selection.select({ kind: "placement", unitId: builder.id, building });
  }

  return (
    <>
      <Panel className="ml-auto gap-1">
        <IconButton
          label="Build"
          tooltipSide="bottom"
          variant={isBuildOpen ? "default" : "ghost"}
          aria-expanded={isBuildOpen}
          onClick={() => setIsBuildOpen(!isBuildOpen)}
        >
          <Hammer />
        </IconButton>
        <IconButton
          label="Info"
          tooltipSide="bottom"
          variant={isInfoOpen ? "default" : "ghost"}
          aria-expanded={isInfoOpen}
          onClick={() => setIsInfoOpen(!isInfoOpen)}
        >
          <Info />
        </IconButton>
        <IconButton
          label="Inventory"
          tooltipSide="bottom"
          variant={isInventoryOpen ? "default" : "ghost"}
          aria-expanded={isInventoryOpen}
          onClick={() => setIsInventoryOpen(!isInventoryOpen)}
        >
          <Backpack />
        </IconButton>
        <IconButton
          label="Start again"
          tooltipSide="bottom"
          variant={isStartAgainOpen ? "default" : "ghost"}
          aria-expanded={isStartAgainOpen}
          onClick={() => setIsStartAgainOpen(!isStartAgainOpen)}
        >
          <RotateCcw />
        </IconButton>
      </Panel>
      <div className="flex basis-full flex-col items-end gap-2">
        {(saveResult === "failed" || saveResult === "signed-out") && (
          <SaveNotice problem={saveResult} />
        )}
        {isStartAgainOpen && (
          <StartAgainPanel
            place={place}
            onStartAgain={onStartAgain}
            onClose={() => setIsStartAgainOpen(false)}
          />
        )}
        {selected?.kind === "placement" && (
          <PlacementHint
            building={selected.building}
            onCancel={() =>
              selection.select({ kind: "unit", unitId: selected.unitId })
            }
          />
        )}
        {orderError && <OrderError error={orderError} />}
        {trader && (
          <TradePanel
            items={stockpiles[PLAYER_CIVILISATION]}
            onTrade={(given, wanted) => {
              const result = tradeResources(world, trader.id, given, wanted);
              selection.select({
                kind: "unit",
                unitId: trader.id,
                orderError: result.ok ? undefined : result.error,
              });
            }}
            onClose={selection.clear}
          />
        )}
        {isBuildOpen && (
          <BuildMenu
            state={state}
            onChoose={startPlacement}
            onClose={() => setIsBuildOpen(false)}
          />
        )}
        {isInventoryOpen && (
          <Inventory
            items={stockpiles.humans}
            onClose={() => setIsInventoryOpen(false)}
          />
        )}
        {isInfoOpen && (
          <SelectionInfo
            selected={selected}
            world={world}
            onClose={() => setIsInfoOpen(false)}
          />
        )}
      </div>
    </>
  );
}

interface SelectionInfoProps {
  selected: Selected | null;
  world: WorldState;
  onClose: () => void;
}

function SelectionInfo({ selected, world, onClose }: SelectionInfoProps) {
  const { map, units } = useSyncExternalStore(
    world.subscribe,
    world.getSnapshot,
    world.getSnapshot,
  );
  if (selected?.kind === "tile") {
    const { column, row } = selected.tile;
    return <TileInfo tile={map.tiles[row][column]} onClose={onClose} />;
  }
  const unit = units.find(({ id }) => id === selected?.unitId);
  if (unit) {
    const { column, row } = unit.tile;
    const isAfloat = map.tiles[row][column].terrain === "water";
    return (
      <UnitInfo
        unit={unit}
        number={
          units
            .filter(
              ({ type, civilisation }) =>
                type === unit.type && civilisation === unit.civilisation,
            )
            .indexOf(unit) + 1
        }
        isAfloat={isAfloat}
        onClose={onClose}
      />
    );
  }
  return (
    <DetailsPanel
      title="Nothing selected"
      hint="Click a tile or the settler to see its details."
      onClose={onClose}
    />
  );
}

function ClockControls({ engine }: { engine: Engine }) {
  const { status, speed, tick } = useSyncExternalStore(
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
      <SeasonDisplay tick={tick} />
    </>
  );
}
