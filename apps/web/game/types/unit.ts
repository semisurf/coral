import type { TilePosition } from "./position";

/** Work on a tile. The unit stands next to it. */
export type UnitTask =
  | {
      readonly kind: "gather";
      readonly tile: TilePosition;
      /** Ticks already spent on the next piece. */
      readonly ticks: number;
    }
  | { readonly kind: "build" | "charge"; readonly tile: TilePosition }
  | {
      readonly kind: "sleep";
      /** The home the unit sleeps beside, or the tile it sleeps on. */
      readonly tile: TilePosition;
    };

export type Civilisation = "humans" | "robots" | "hybrids";

export interface Unit {
  readonly id: string;
  readonly type: "settler" | "robot" | "dog";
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
  /**
   * How well fed a settler or how charged a robot is, from 0 to MAX_NEED. At 0
   * a unit is too weak to work. Dogs need nothing and stay full.
   */
  readonly satiety: number;
  /** Work to do once the path is finished. */
  readonly task?: UnitTask;
}
