import type { GameHandle } from "@/game";
import type { SaveResult, WorldStore } from "@/lib/world/world-store";

const INTERVAL_MS: Readonly<Record<WorldStore["place"], number>> = {
  browser: 10_000,
  account: 30_000,
};

/**
 * Saves the world now, then regularly and when the player leaves. Returns a
 * function that saves once more and stops.
 */
export function startAutosave(
  game: GameHandle,
  store: WorldStore,
  onResult: (result: SaveResult) => void,
): () => void {
  let isStopped = false;
  let isSaving = false;
  let savedSnapshot: unknown;

  async function save(isLeaving = false) {
    const snapshot = game.world.getSnapshot();
    if (isStopped || snapshot === savedSnapshot) return;
    if (isSaving && !isLeaving) return;
    isSaving = true;
    const result = await store.save(game.createSave());
    isSaving = false;
    if (result === "saved") savedSnapshot = snapshot;
    if (isStopped) return;
    if (result === "conflict") stop();
    onResult(result);
  }

  const saveOnLeave = () => {
    if (document.visibilityState === "hidden") void save(true);
  };
  const saveOnClose = () => void save(true);
  const timer = setInterval(() => void save(), INTERVAL_MS[store.place]);
  document.addEventListener("visibilitychange", saveOnLeave);
  window.addEventListener("pagehide", saveOnClose);
  void save();

  function stop() {
    isStopped = true;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", saveOnLeave);
    window.removeEventListener("pagehide", saveOnClose);
  }
  return () => {
    void save(true);
    stop();
  };
}
