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

/** Ticks in which a robot loses one point of charge. */
export const TICKS_PER_CHARGE = 30;

interface Residents {
  readonly type: Unit["type"];
  readonly supply: ResourceType;
}

/** Who moves into a civilisation's houses, and what bringing them costs. */
export const RESIDENTS: Readonly<Partial<Record<Civilisation, Residents>>> = {
  humans: { type: "settler", supply: "food" },
  robots: { type: "robot", supply: "energy" },
};

/** Settlers eat from their stockpile when their satiety is below this. */
export const EATS_BELOW = 50;

/** Satiety from one piece of food. */
export const MEAL_SATIETY = 20;

/** How many times slower settlers get hungry in their sleep. */
export const SLEEP_HUNGER_FACTOR = 2;

/** Satiety a robot gains in each tick at a charger. */
export const CHARGE_PER_TICK = 1;

/** The civilisation of the player. */
export const PLAYER_CIVILISATION = "humans" satisfies Civilisation;

/** Whether the player can give a unit orders. Dogs do as they like. */
export const takesOrders = ({
  type,
  civilisation,
}: Pick<Unit, "type" | "civilisation">) =>
  civilisation === PLAYER_CIVILISATION && type !== "dog";

/** Whether a unit sleeps at night. Robots work on. */
export const needsSleep = ({ type }: Pick<Unit, "type">) => type !== "robot";

/** Whether a unit is sleeping now, and not still on its way to bed. */
export const isAsleep = ({ path, task }: Pick<Unit, "path" | "task">) =>
  task?.kind === "sleep" && path.length === 0;

/** The number at the end of a unit's ID, which gives it its own look. */
export const getUnitNumber = ({ id }: Pick<Unit, "id">) =>
  Number(/\d+$/.exec(id)?.[0] ?? 1);

/** Settlers are men and women in turn. */
export const isWoman = (unit: Pick<Unit, "id" | "type">) =>
  unit.type === "settler" && getUnitNumber(unit) % 2 === 0;

/** A new unit, standing still and needing nothing. */
export function createUnit(
  civilisation: Civilisation,
  type: Unit["type"],
  number: number,
  tile: TilePosition,
): Unit {
  return {
    id: `${civilisation}-${type}-${number}`,
    type,
    civilisation,
    tile,
    path: [],
    stepTicks: 0,
    satiety: MAX_NEED,
  };
}

export const STARTING_UNITS: readonly Unit[] = [
  createUnit("humans", "settler", 1, { column: 8, row: 28 }),
  createUnit("humans", "settler", 2, { column: 10, row: 28 }),
  createUnit("humans", "dog", 1, { column: 9, row: 29 }),
  createUnit("robots", "robot", 1, { column: 28, row: 22 }),
  createUnit("robots", "robot", 2, { column: 25, row: 26 }),
  createUnit("robots", "robot", 3, { column: 31, row: 29 }),
  createUnit("robots", "dog", 1, { column: 24, row: 23 }),
  createUnit("hybrids", "settler", 1, { column: 20, row: 5 }),
  createUnit("hybrids", "settler", 2, { column: 22, row: 9 }),
  createUnit("hybrids", "settler", 3, { column: 18, row: 5 }),
  createUnit("hybrids", "settler", 4, { column: 25, row: 9 }),
  createUnit("hybrids", "robot", 1, { column: 24, row: 5 }),
  createUnit("hybrids", "robot", 2, { column: 18, row: 9 }),
  createUnit("hybrids", "robot", 3, { column: 22, row: 5 }),
  createUnit("hybrids", "robot", 4, { column: 20, row: 9 }),
];
