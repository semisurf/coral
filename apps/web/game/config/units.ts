import type { Unit } from "../types/unit";

/** Ticks a unit needs to walk from one tile to the next. */
export const TICKS_PER_TILE = 4;

/** Largest height difference a unit can walk up or down. */
export const MAX_CLIMB = 1;

/** Food paid for each settler who moves into a house. */
export const SETTLER_FOOD_COST = 10;

/** Health and satiety of a unit that needs nothing. */
export const MAX_NEED = 100;

/** Ticks in which a unit gets hungrier by one point. */
export const TICKS_PER_SATIETY = 30;

/** Ticks in which health falls by one point when starving, or else recovers. */
export const TICKS_PER_HEALTH = 10;

/** Units eat from the stockpile when their satiety is below this. */
export const EATS_BELOW = 50;

/** Satiety from one piece of food. */
export const FOOD_SATIETY = 20;

export const STARTING_UNITS: readonly Unit[] = [
  {
    id: "settler-1",
    type: "settler",
    civilisation: "humans",
    tile: { column: 8, row: 11 },
    path: [],
    stepTicks: 0,
    health: MAX_NEED,
    satiety: MAX_NEED,
  },
];
