import type { TilePosition } from "../types/position";
import type { Civilisation, Unit } from "../types/unit";
import type { ResourceType } from "./resources";

/** Ticks a unit needs to walk from one tile to the next. */
export const TICKS_PER_TILE = 4;

/** Largest height difference a unit can walk up or down. */
export const MAX_CLIMB = 1;

/** Pieces of a civilisation's supply paid for each unit who moves into a house. */
export const RESIDENT_COST = 10;

/** Satiety of a unit that is full or fully charged. */
export const MAX_NEED = 100;

/** Ticks in which a unit loses one point of satiety. */
export const TICKS_PER_SATIETY = 30;

/** Who lives in each civilisation's houses, and what bringing them costs. */
export const RESIDENTS: Readonly<
  Record<Civilisation, { type: Unit["type"]; supply: ResourceType }>
> = {
  humans: { type: "settler", supply: "food" },
  robots: { type: "robot", supply: "energy" },
};

/** Settlers eat from the bag when their satiety is below this. */
export const EATS_BELOW = 50;

/** Satiety from one piece of food. */
export const MEAL_SATIETY = 20;

/** Satiety a robot gains in each tick at a charger. */
export const CHARGE_PER_TICK = 1;

/** The player gives orders to these units only. */
export const PLAYER_CIVILISATION: Civilisation = "humans";

/** A new unit, standing still and needing nothing. */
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
    satiety: MAX_NEED,
  };
}

export const STARTING_UNITS: readonly Unit[] = [
  createUnit("settler", 1, { column: 8, row: 11 }),
  createUnit("robot", 1, { column: 28, row: 5 }),
  createUnit("robot", 2, { column: 25, row: 9 }),
  createUnit("robot", 3, { column: 31, row: 12 }),
];
