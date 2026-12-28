import type { TerrainMap } from "../../config/starter-map";
import type { Unit } from "../../types/unit";
import { getBlocker } from "../navigation/find-path";

/**
 * The single authoritative world state. Only actions and systems may change
 * it. Everything else reads it.
 */
export class WorldState {
  private readonly listeners = new Set<() => void>();
  private units: readonly Unit[];

  constructor(
    readonly map: TerrainMap,
    units: readonly Unit[],
  ) {
    for (const { id, tile } of units) {
      const ground = map.tiles[tile.row]?.[tile.column];
      if (!ground || getBlocker(ground)) {
        throw new Error(`Unit "${id}" cannot start on this tile`);
      }
    }
    this.units = units;
  }

  /** Returns the same array until a unit changes. */
  getUnits = (): readonly Unit[] => this.units;

  getUnit(id: string): Unit | undefined {
    return this.units.find((unit) => unit.id === id);
  }

  setUnits(units: readonly Unit[]): void {
    this.units = units;
    for (const listener of this.listeners) listener();
  }

  /** Calls the listener after each change. Returns an unsubscribe function. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
