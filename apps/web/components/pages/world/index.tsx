"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Backpack,
  Bot,
  Hammer,
  Info,
  RotateCcw,
} from "lucide-react";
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
import { setAutoPlay } from "@/game/actions/set-auto-play";
import { tradeResources } from "@/game/actions/trade-resources";
import type { BuildingType } from "@/game/config/buildings";
import { SIMULATION_SPEEDS } from "@/game/config/simulation";
import { PLAYER_CIVILISATION, takesOrders } from "@/game/config/units";
import type { Engine } from "@/game/core/engine";
import type { Selected } from "@/game/input/selection";
import { isAtMarket } from "@/game/world/navigation/find-path";
import type { WorldState } from "@/game/world/state/world-state";
import { cn } from "@/lib/utils";
import { startAutosave } from "@/lib/world/autosave";
import {
  loadWorld,
  type LoadedWorld,
  type SaveResult,
  type WorldStore,
} from "@/lib/world/world-store";

const ZOOM_STEP = 1.25;

type PanelName = "season" | "build" | "info" | "inventory" | "start-again";

export function WorldView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<GameHandle | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [loaded, setLoaded] = useState<LoadedWorld | null>(null);
  const [saveResult, setSaveResult] = useState<SaveResult>("saved");
  const [openPanel, setOpenPanel] = useState<PanelName | null>(null);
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

  // Touching anything outside the open panel and its buttons closes it.
  useEffect(() => {
    if (!openPanel) return;
    const closeFromOutside = ({ target }: PointerEvent) => {
      const isInside =
        target instanceof Element && target.closest("[data-keeps-panel-open]");
      if (!isInside) setOpenPanel(null);
    };
    document.addEventListener("pointerdown", closeFromOutside, true);
    return () =>
      document.removeEventListener("pointerdown", closeFromOutside, true);
  }, [openPanel]);

  function startAgain() {
    if (!loaded) return;
    setOpenPanel(null);
    setGame(null);
    setSaveResult("saved");
    setLoaded({ store: loaded.store, isUnreadable: false });
  }

  return (
    <main className="relative h-dvh touch-manipulation overflow-hidden">
      <h1 className="sr-only">World</h1>
      <div
        ref={containerRef}
        role="img"
        aria-label="Isometric island map"
        className="absolute inset-0 touch-none"
      />
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex flex-wrap items-start gap-2">
        <Panel className="gap-3 max-[430px]:gap-1 max-[359px]:gap-0.5 max-[359px]:p-1">
          <IconButton label="Back to Coral" tooltipSide="bottom" asChild>
            <Link href="/">
              <ArrowLeft />
            </Link>
          </IconButton>
          {game && (
            <ClockControls
              engine={game.engine}
              isSeasonOpen={openPanel === "season"}
              onSeasonOpenChange={(isOpen) =>
                setOpenPanel(isOpen ? "season" : null)
              }
            />
          )}
          {/* Phones have room for this here, not beside the other buttons. */}
          {game && <AutoPlayButton world={game.world} className="sm:hidden" />}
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
            openPanel={openPanel}
            onOpenPanelChange={setOpenPanel}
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
        <span className="pointer-coarse:hidden">
          Move: Drag / WASD / Arrows · Zoom: Scroll / + − · Select: Click
        </span>
        <span className="hidden pointer-coarse:inline">
          Move: Drag · Zoom: Pinch / + − · Select: Tap
        </span>
      </Panel>
    </main>
  );
}

interface SidePanelsProps {
  game: GameHandle;
  place: WorldStore["place"];
  saveResult: SaveResult;
  openPanel: PanelName | null;
  onOpenPanelChange: (panel: PanelName | null) => void;
  onStartAgain: () => void;
}

/** Build, info, inventory and start again buttons, with the panels they open. */
function SidePanels({
  game,
  place,
  saveResult,
  openPanel,
  onOpenPanelChange,
  onStartAgain,
}: SidePanelsProps) {
  const { selection, world } = game;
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
      takesOrders(unit) &&
      isAtMarket(map, unit),
  );
  const orderError =
    selected && selected.kind !== "tile" ? selected.orderError : undefined;

  const close = () => onOpenPanelChange(null);
  const toggle = (panel: PanelName) =>
    onOpenPanelChange(openPanel === panel ? null : panel);

  function startPlacement(building: BuildingType) {
    // Without a selected unit, an idle one does the work if there is one.
    const own = units.filter(takesOrders);
    const builder =
      own.find(
        ({ id }) => selected?.kind !== "tile" && id === selected?.unitId,
      ) ??
      own.find(({ path, task }) => path.length === 0 && !task) ??
      own[0];
    if (!builder) return;
    close();
    selection.select({ kind: "placement", unitId: builder.id, building });
  }

  return (
    // Phones show the buttons in a column, with the open panel beside it.
    <div className="flex min-w-0 basis-full items-start gap-2 sm:contents">
      <Panel
        className="ml-auto gap-1 max-sm:order-last max-sm:flex-col"
        data-keeps-panel-open
      >
        <AutoPlayButton world={world} className="max-sm:hidden" />
        <IconButton
          label="Build"
          tooltipSide="bottom"
          variant={openPanel === "build" ? "default" : "ghost"}
          aria-expanded={openPanel === "build"}
          onClick={() => toggle("build")}
        >
          <Hammer />
        </IconButton>
        <IconButton
          label="Info"
          tooltipSide="bottom"
          variant={openPanel === "info" ? "default" : "ghost"}
          aria-expanded={openPanel === "info"}
          onClick={() => toggle("info")}
        >
          <Info />
        </IconButton>
        <IconButton
          label="Inventory"
          tooltipSide="bottom"
          variant={openPanel === "inventory" ? "default" : "ghost"}
          aria-expanded={openPanel === "inventory"}
          onClick={() => toggle("inventory")}
        >
          <Backpack />
        </IconButton>
        <IconButton
          label="Start again"
          tooltipSide="bottom"
          variant={openPanel === "start-again" ? "default" : "ghost"}
          aria-expanded={openPanel === "start-again"}
          onClick={() => toggle("start-again")}
        >
          <RotateCcw />
        </IconButton>
      </Panel>
      <div
        className="flex basis-full flex-col items-end gap-2 max-sm:min-w-0 max-sm:flex-1"
        data-keeps-panel-open
      >
        {(saveResult === "failed" || saveResult === "signed-out") && (
          <SaveNotice problem={saveResult} />
        )}
        {openPanel === "start-again" && (
          <StartAgainPanel
            place={place}
            onStartAgain={onStartAgain}
            onClose={close}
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
        {trader && !openPanel && (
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
        {openPanel === "build" && (
          <BuildMenu state={state} onChoose={startPlacement} onClose={close} />
        )}
        {openPanel === "inventory" && (
          <Inventory items={stockpiles.humans} onClose={close} />
        )}
        {openPanel === "info" && (
          <SelectionInfo selected={selected} world={world} onClose={close} />
        )}
      </div>
    </div>
  );
}

interface AutoPlayButtonProps {
  world: WorldState;
  className?: string;
}

function AutoPlayButton({ world, className }: AutoPlayButtonProps) {
  const { isAutoPlay } = useSyncExternalStore(
    world.subscribe,
    world.getSnapshot,
    world.getSnapshot,
  );

  return (
    <IconButton
      label={
        isAutoPlay
          ? "Auto play is on: your settlers play by themselves"
          : "Auto play is off: you control your settlers"
      }
      tooltipSide="bottom"
      size="default"
      className={cn(
        "gap-1.5 px-2.5 max-[480px]:px-1.5 max-[380px]:px-0.5",
        className,
      )}
      variant={isAutoPlay ? "default" : "ghost"}
      aria-label="Auto play"
      aria-pressed={isAutoPlay}
      onClick={() => setAutoPlay(world, !isAutoPlay)}
    >
      <Bot className="max-[480px]:hidden" />
      Auto
    </IconButton>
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
      hint="Click a tile or a settler, then open Info to see its details."
      onClose={onClose}
    />
  );
}

interface ClockControlsProps {
  engine: Engine;
  isSeasonOpen: boolean;
  onSeasonOpenChange: (isOpen: boolean) => void;
}

function ClockControls({
  engine,
  isSeasonOpen,
  onSeasonOpenChange,
}: ClockControlsProps) {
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
      <SeasonDisplay
        tick={tick}
        isOpen={isSeasonOpen}
        onOpenChange={onSeasonOpenChange}
      />
    </>
  );
}
