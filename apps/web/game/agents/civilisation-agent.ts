import { chargeUnit } from "../actions/charge-unit";
import { gatherResource } from "../actions/gather-resource";
import { placeBuilding } from "../actions/place-building";
import {
  BUILDING_TYPES,
  BUILDINGS,
  type BuildingType,
} from "../config/buildings";
import {
  OBJECT_RESOURCES,
  RESOURCE_TYPES,
  type ResourceType,
} from "../config/resources";
import { isNight } from "../config/day-cycle";
import { needsSleep, takesOrders } from "../config/units";
import type { System } from "../core/engine";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Civilisation, Unit } from "../types/unit";
import { isBerth, isWater } from "../world/navigation/find-path";
import { countBuildings } from "../world/state/count-buildings";
import type { WorldState } from "../world/state/world-state";
import { decideForDog } from "./dog-agent";
import { goToBed } from "./night-agent";
import { findTiles, pickNearby, resumeBuilding, stroll } from "./orders";
import { decideForSettler } from "./settler-agent";

/** Average ticks a unit rests before it does something new. */
const REST_TICKS = 40;
/** Robots go to a charger when their charge is below this. */
const CHARGES_BELOW = 40;
/** What each civilisation keeps in stock when it has nothing to build. */
const RESERVES: Readonly<
  Partial<Record<Civilisation, Partial<Record<ResourceType, number>>>>
> = {
  robots: { energy: 10 },
  hybrids: { food: 30 },
};

function pick(
  tiles: readonly TilePosition[],
  random: Random,
): TilePosition | undefined {
  return tiles.length > 0
    ? tiles[random.integer(0, tiles.length - 1)]
    : undefined;
}

function charge(world: WorldState, actor: Unit): boolean {
  return findTiles(world, ({ structure }) => structure === "charger").some(
    (charger) => chargeUnit(world, actor.id, charger).ok,
  );
}

/** Starts a building, or gathers what is missing for it. */
function build(
  world: WorldState,
  actor: Unit,
  type: BuildingType,
  random: Random,
): boolean {
  const cost = BUILDINGS[type].cost[actor.civilisation] ?? {};
  if (gatherMissing(world, actor, cost, random)) return true;
  const site =
    type === "boat"
      ? pick(
          findTiles(world, (_, position) =>
            isBerth(world.getSnapshot().map, position),
          ),
          random,
        )
      : pickNearby(actor.tile, random);
  return site !== undefined && placeBuilding(world, actor.id, type, site).ok;
}

/** Sends a unit to gather the first resource there is too little of. */
function gatherMissing(
  world: WorldState,
  actor: Unit,
  target: Readonly<Partial<Record<ResourceType, number>>>,
  random: Random,
): boolean {
  const stock = world.getSnapshot().stockpiles[actor.civilisation];
  const missing = RESOURCE_TYPES.find(
    (resource) => stock[resource] < (target[resource] ?? 0),
  );
  if (!missing) return false;
  const source = pick(
    findTiles(
      world,
      ({ object }) =>
        object !== undefined &&
        OBJECT_RESOURCES[object.type].resource === missing,
    ),
    random,
  );
  return source !== undefined && gatherResource(world, actor.id, source).ok;
}

function decide(world: WorldState, actor: Unit, random: Random): void {
  if (resumeBuilding(world, actor)) return;
  const wanted = BUILDING_TYPES.find(
    (type) =>
      BUILDINGS[type].cost[actor.civilisation] !== undefined &&
      countBuildings(world.getSnapshot(), type, actor.civilisation) <
        BUILDINGS[type].limit,
  );
  const isBusy = wanted
    ? build(world, actor, wanted, random)
    : gatherMissing(world, actor, RESERVES[actor.civilisation] ?? {}, random);
  if (!isBusy) stroll(world, actor, random);
}

/**
 * Decides what idle units do next. The player's settlers are left alone unless
 * auto play is on, but dogs always decide for themselves. At night everyone on
 * land goes to bed, except robots. All act through the same checked actions as
 * the player.
 */
export function createCivilisationAgent(world: WorldState): System {
  return {
    name: "civilisation-agent",
    update({ tick, random }) {
      for (const { id, type } of world.getSnapshot().units) {
        const actor = world.getUnit(id);
        if (!actor) continue;
        const { map } = world.getSnapshot();
        if (isNight(tick) && needsSleep(actor) && !isWater(map, actor.tile)) {
          goToBed(world, actor, random);
          continue;
        }
        const isPlayers = takesOrders(actor);
        if (isPlayers && !world.getSnapshot().isAutoPlay) continue;
        if (actor.path.length > 0 || actor.task) continue;
        if (random.integer(1, REST_TICKS) > 1) continue;
        if (type === "dog") {
          decideForDog(world, actor, random);
          continue;
        }
        if (isPlayers) {
          decideForSettler(world, actor, random);
          continue;
        }
        const needsCharge = type === "robot" && actor.satiety < CHARGES_BELOW;
        if (needsCharge && charge(world, actor)) continue;
        decide(world, actor, random);
      }
    },
  };
}
