import type { TilePosition } from "./position";

/** Work on a tile. The unit stands next to it. */
export type UnitTask =
  | {
      readonly kind: "gather";
      readonly tile: TilePosition;
      /** Ticks already spent on the next piece. */
      readonly ticks: number;
    }
  | { readonly kind: "build"; readonly tile: TilePosition };

export type Civilisation = "humans" | "robots";

export interface Unit {
  readonly id: string;
  readonly type: "settler" | "robot";
  readonly civilisation: Civilisation;
  /**
   * Tile the unit is on, or is leaving while it moves. A unit on water is
   * sailing, and its boat moves with it instead of standing on the map.
   */
  readonly tile: TilePosition;
  /** Tiles still to visit, in order. Empty when the unit stands still. */
  readonly path: readonly TilePosition[];
  /** Ticks already spent moving to the first tile of the path. */
  readonly stepTicks: number;
  /** From 0 to MAX_NEED. A unit without health is too weak to work. */
  readonly health: number;
  /** From 0, starving or out of power, to MAX_NEED, full. */
  readonly satiety: number;
  /** Work to do once the path is finished. */
  readonly task?: UnitTask;
}
