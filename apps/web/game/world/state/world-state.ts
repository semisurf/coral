import type { ResourceType } from "../../config/resources";
import type { TerrainMap } from "../../config/starter-map";
import type { Civilisation, Unit } from "../../types/unit";

export type Stockpile = Readonly<Record<ResourceType, number>>;

export interface WorldSnapshot {
  readonly map: TerrainMap;
  readonly units: readonly Unit[];
  /** Resources each civilisation has gathered. */
  readonly stockpiles: Readonly<Record<Civilisation, Stockpile>>;
  /** Whether the player's settlers decide for themselves. */
  readonly isAutoPlay: boolean;
}

/**
 * The single authoritative world state. Only actions and systems may change
 * it. Everything else reads it.
 */
export class WorldState {
  private readonly listeners = new Set<() => void>();

  constructor(private snapshot: WorldSnapshot) {}

  /** Returns the same object until something changes. */
  getSnapshot = (): WorldSnapshot => this.snapshot;

  getUnit(id: string): Unit | undefined {
    return this.snapshot.units.find((unit) => unit.id === id);
  }

  update(changes: Partial<WorldSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...changes };
    for (const listener of this.listeners) listener();
  }

  replaceUnit(unit: Unit): void {
    this.update({
      units: this.snapshot.units.map((other) =>
        other.id === unit.id ? unit : other,
      ),
    });
  }

  /** Calls the listener after each change. Returns an unsubscribe function. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
