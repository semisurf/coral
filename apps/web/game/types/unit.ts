import type { TilePosition } from "./position";

export interface GatherTask {
  /** Tile with the object to gather from. The unit stands next to it. */
  readonly tile: TilePosition;
  /** Ticks already spent on the next piece. */
  readonly ticks: number;
}

export interface Unit {
  readonly id: string;
  readonly type: "settler";
  readonly civilisation: "humans";
  /** Tile the unit is on, or is leaving while it walks. */
  readonly tile: TilePosition;
  /** Tiles still to visit, in order. Empty when the unit stands still. */
  readonly path: readonly TilePosition[];
  /** Ticks already spent walking to the first tile of the path. */
  readonly stepTicks: number;
  /** Work to do once the path is finished. */
  readonly gathering?: GatherTask;
}
