import type { Tile } from "../config/starter-map";
import type { TilePosition } from "../types/position";

export type SelectedTile = TilePosition & Tile;

/** Holds the tile the player has selected. This is view state, not world state. */
export class TileSelection {
  private readonly listeners = new Set<() => void>();
  private selected: SelectedTile | null = null;

  getSnapshot = (): SelectedTile | null => this.selected;

  select = (tile: SelectedTile | null): void => {
    this.selected = tile;
    for (const listener of this.listeners) listener();
  };

  clear = (): void => this.select(null);

  /** Calls the listener after each change. Returns an unsubscribe function. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
