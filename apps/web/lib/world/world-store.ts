import {
  readSave,
  worldSaveSchema,
  type SavedWorld,
  type WorldSave,
} from "@/game/save/world-save";
import {
  forget,
  GUEST_KEY,
  keep,
  readKept,
  waitingKey,
} from "@/lib/world/browser-storage";
import {
  loadResponseSchema,
  saveResponseSchema,
  WORLD_API,
  type LoadResponse,
  type SaveRequest,
} from "@/lib/world/save-api";

/** "conflict" means that another tab or device saved this world since. */
export type SaveResult = "saved" | "failed" | "signed-out" | "conflict";

/** Keeps one world. Never replaces a save it doesn't know about. */
export interface WorldStore {
  readonly place: LoadResponse["place"];
  save(save: WorldSave): Promise<SaveResult>;
}

export interface LoadedWorld {
  readonly store: WorldStore;
  /** Missing for a new world. */
  readonly saved?: SavedWorld;
  /** There is a save, but this version of Coral can't open it. */
  readonly isUnreadable: boolean;
}

/** Browsers only finish requests this small after the page has closed. */
const MAX_KEEPALIVE_BYTES = 60_000;

/** The ID of a save, if it is one. */
const getSaveId = (save: unknown) => worldSaveSchema.safeParse(save).data?.id;

function createBrowserStore(initialRevision: number): WorldStore {
  let revision = initialRevision;
  return {
    place: "browser",
    async save(save) {
      if ((readKept(GUEST_KEY)?.revision ?? 0) !== revision) return "conflict";
      if (!keep(GUEST_KEY, { revision: revision + 1, save })) return "failed";
      revision++;
      return "saved";
    },
  };
}

async function loadFromServer(): Promise<LoadResponse> {
  const response = await fetch(WORLD_API, { cache: "no-store" });
  if (!response.ok) throw new Error(`Loading failed: ${response.status}`);
  return loadResponseSchema.parse(await response.json());
}

function createAccountStore(
  worldId: string,
  initialRevision: number,
  startedFrom: unknown,
  onSaved: () => void,
): WorldStore {
  let revision = initialRevision;
  // Saves that may have arrived although no answer came back.
  let unconfirmed = [getSaveId(startedFrom)];
  let queue: Promise<unknown> = Promise.resolve();

  async function send(save: WorldSave, canRetry = true): Promise<SaveResult> {
    // If the page closes before the answer, the next visit continues from here.
    keep(waitingKey(worldId), { revision, save });
    const body = JSON.stringify({
      worldId,
      revision,
      save,
    } satisfies SaveRequest);
    const response = await fetch(WORLD_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: new Blob([body]).size < MAX_KEEPALIVE_BYTES,
    });
    if (response.ok) {
      ({ revision } = saveResponseSchema.parse(await response.json()));
      unconfirmed = [];
      forget(waitingKey(worldId));
      onSaved();
      return "saved";
    }
    if (response.status === 401 || response.status === 403) return "signed-out";
    if (response.status !== 409) return "failed";

    const current = await loadFromServer();
    if (current.place !== "account" || current.worldId !== worldId) {
      return "signed-out";
    }
    const currentId = getSaveId(current.save);
    const isOwn = currentId !== undefined && unconfirmed.includes(currentId);
    if (!isOwn || !canRetry) {
      forget(waitingKey(worldId));
      return "conflict";
    }
    revision = current.revision;
    return send(save, false);
  }

  return {
    place: "account",
    save(save) {
      const result = queue.then(async () => {
        unconfirmed = [...unconfirmed, save.id].slice(-20);
        try {
          return await send(save);
        } catch {
          return "failed";
        }
      });
      queue = result;
      return result;
    },
  };
}

function open(store: WorldStore, save: unknown): LoadedWorld {
  if (save === undefined || save === null) {
    return { store, isUnreadable: false };
  }
  const saved = readSave(save);
  return { store, saved, isUnreadable: !saved };
}

/**
 * Finds the player's world: in their account when they are signed in, or else
 * in this browser. A world made before signing in moves to an account that has
 * none yet. Throws when the account can't be reached.
 */
export async function loadWorld(): Promise<LoadedWorld> {
  const guest = readKept(GUEST_KEY);
  const found = await loadFromServer();
  if (found.place === "browser") {
    return open(createBrowserStore(guest?.revision ?? 0), guest?.save);
  }

  const { worldId, revision } = found;
  const waiting = readKept(waitingKey(worldId));
  const isWaitingNewer =
    waiting?.revision === revision && readSave(waiting.save) !== undefined;
  const isMoving =
    revision === 0 && !isWaitingNewer && readSave(guest?.save) !== undefined;
  const save = isWaitingNewer
    ? waiting.save
    : isMoving
      ? guest?.save
      : found.save;
  let hasMoved = !isMoving;
  const store = createAccountStore(worldId, revision, save, () => {
    if (hasMoved) return;
    hasMoved = true;
    // Unless another tab went on with it, the account has all of it now.
    if (readKept(GUEST_KEY)?.revision === guest?.revision) forget(GUEST_KEY);
  });
  return open(store, save);
}
