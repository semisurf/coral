import type { Unit } from "../types/unit";

/** Ticks a unit needs to walk from one tile to the next. */
export const TICKS_PER_TILE = 4;

/** Largest height difference a unit can walk up or down. */
export const MAX_CLIMB = 1;

/** Food paid for each settler who moves into a house. */
export const SETTLER_FOOD_COST = 10;

export const STARTING_UNITS: readonly Unit[] = [
  {
    id: "settler-1",
    type: "settler",
    civilisation: "humans",
    tile: { column: 8, row: 11 },
    path: [],
    stepTicks: 0,
  },
];
