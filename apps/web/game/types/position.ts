/** Position on the map grid. Whole numbers are tile centres. */
export interface TilePosition {
  readonly column: number;
  readonly row: number;
}

/** Position in rendered world space, in pixels at zoom 1. */
export interface WorldPoint {
  readonly x: number;
  readonly y: number;
}

export interface MapSize {
  readonly columns: number;
  readonly rows: number;
}
