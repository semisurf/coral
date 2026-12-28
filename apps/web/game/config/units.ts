import type { TilePosition } from "../types/position";
import type { Civilisation, Unit } from "../types/unit";
import type { ResourceType } from "./resources";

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

/** What each type of unit lives on. */
export const UNIT_DIETS: Readonly<Record<Unit["type"], ResourceType>> = {
  settler: "food",
  robot: "energy",
};

/** Units eat from their stockpile when their satiety is below this. */
export const EATS_BELOW = 50;

/** Satiety from one piece of what a unit lives on. */
export const MEAL_SATIETY = 20;

/** The player gives orders to these units only. */
export const PLAYER_CIVILISATION: Civilisation = "humans";

/** A new unit, standing still with full health. */
export function createUnit(
  type: Unit["type"],
  number: number,
  tile: TilePosition,
): Unit {
  return {
    id: `${type}-${number}`,
    type,
    civilisation: type === "robot" ? "robots" : "humans",
    tile,
    path: [],
    stepTicks: 0,
    health: MAX_NEED,
    satiety: MAX_NEED,
  };
}

export const STARTING_UNITS: readonly Unit[] = [
  createUnit("settler", 1, { column: 8, row: 11 }),
  createUnit("robot", 1, { column: 28, row: 5 }),
  createUnit("robot", 2, { column: 25, row: 9 }),
  createUnit("robot", 3, { column: 31, row: 12 }),
];
