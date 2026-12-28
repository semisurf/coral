import type { TilePosition } from "./position";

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
}
