import type { ResourceType } from "../../config/resources";
import type { TerrainMap } from "../../config/starter-map";
import type { Civilisation, Unit } from "../../types/unit";
import { isOccupied } from "../navigation/find-path";

export type Stockpile = Readonly<Record<ResourceType, number>>;

export interface WorldSnapshot {
  readonly map: TerrainMap;
  readonly units: readonly Unit[];
  /** Resources each civilisation has gathered. */
  readonly stockpiles: Readonly<Record<Civilisation, Stockpile>>;
}

const EMPTY_STOCKPILE: Stockpile = {
  wood: 0,
  stone: 0,
  food: 0,
  metal: 0,
  energy: 0,
};

/**
 * The single authoritative world state. Only actions and systems may change
 * it. Everything else reads it.
 */
export class WorldState {
  private readonly listeners = new Set<() => void>();
  private snapshot: WorldSnapshot;

  constructor(map: TerrainMap, units: readonly Unit[]) {
    for (const { id, tile } of units) {
      const ground = map.tiles[tile.row]?.[tile.column];
      if (!ground || ground.terrain === "water" || isOccupied(ground)) {
        throw new Error(`Unit "${id}" cannot start on this tile`);
      }
    }
    this.snapshot = {
      map,
      units,
      stockpiles: {
        humans: EMPTY_STOCKPILE,
        robots: EMPTY_STOCKPILE,
        hybrids: EMPTY_STOCKPILE,
      },
    };
  }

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
