import type { ActionError } from "../actions/action-result";
import type { BuildingType } from "../config/buildings";
import type { TilePosition } from "../types/position";

export type Selected =
  | { readonly kind: "tile"; readonly tile: TilePosition }
  | {
      readonly kind: "unit";
      readonly unitId: string;
      /** Why the last order was refused, if it was. */
      readonly orderError?: ActionError;
    }
  | {
      /** The player is choosing where a unit should build. */
      readonly kind: "placement";
      readonly unitId: string;
      readonly building: BuildingType;
      readonly orderError?: ActionError;
    };

/** Holds what the player has selected. This is view state, not world state. */
export class Selection {
  private readonly listeners = new Set<() => void>();
  private selected: Selected | null = null;

  getSnapshot = (): Selected | null => this.selected;

  select = (selected: Selected | null): void => {
    this.selected = selected;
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
