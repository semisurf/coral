import { chargeUnit } from "../actions/charge-unit";
import { continueBuilding } from "../actions/continue-building";
import { gatherResource } from "../actions/gather-resource";
import { moveUnit } from "../actions/move-unit";
import { placeBuilding } from "../actions/place-building";
import {
  BUILDING_TYPES,
  BUILDINGS,
  isFinished,
  type BuildingType,
} from "../config/buildings";
import {
  OBJECT_RESOURCES,
  RESOURCE_TYPES,
  type ResourceType,
} from "../config/resources";
import { PLAYER_CIVILISATION } from "../config/units";
import type { Tile } from "../config/starter-map";
import type { System } from "../core/engine";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Civilisation, Unit } from "../types/unit";
import { isBerth, isDock } from "../world/navigation/find-path";
import { countBuildings } from "../world/state/count-buildings";
import type { WorldState } from "../world/state/world-state";

/** Average ticks a unit rests before it does something new. */
const REST_TICKS = 40;
/** Robots go to a charger when their charge is below this. */
const CHARGES_BELOW = 40;
/** What each civilisation keeps in stock when it has nothing to build. */
const RESERVES: Readonly<
  Partial<Record<Civilisation, Partial<Record<ResourceType, number>>>>
> = {
  robots: { energy: 10 },
  hybrids: { food: 10 },
};
/** Farthest tile a unit strolls to or builds on, along each axis. */
const STROLL_DISTANCE = 4;

function findTiles(
  world: WorldState,
  isWanted: (tile: Tile, position: TilePosition) => boolean,
): TilePosition[] {
  return world
    .getSnapshot()
    .map.tiles.flatMap((tiles, row) =>
      tiles.flatMap((tile, column) =>
        isWanted(tile, { column, row }) ? [{ column, row }] : [],
      ),
    );
}

function pick(
  tiles: readonly TilePosition[],
  random: Random,
): TilePosition | undefined {
  return tiles.length > 0
    ? tiles[random.integer(0, tiles.length - 1)]
    : undefined;
}

function pickNearby({ tile }: Unit, random: Random): TilePosition {
  const offset = () => random.integer(-STROLL_DISTANCE, STROLL_DISTANCE);
  return { column: tile.column + offset(), row: tile.row + offset() };
}

function charge(world: WorldState, actor: Unit): boolean {
  return findTiles(world, ({ structure }) => structure === "charger").some(
    (charger) => chargeUnit(world, actor.id, charger).ok,
  );
}

/** Goes on with a site that nobody is working on any more. */
function resumeBuilding(world: WorldState, actor: Unit): boolean {
  const { units } = world.getSnapshot();
  if (units.some((unit) => unit !== actor && isBuilder(unit, actor))) {
    return false;
  }
  const [site] = findTiles(
    world,
    ({ building }) =>
      building?.owner === actor.civilisation && !isFinished(building),
  );
  return site !== undefined && continueBuilding(world, actor.id, site).ok;
}

function isBuilder({ civilisation, task }: Unit, actor: Unit): boolean {
  return civilisation === actor.civilisation && task?.kind === "build";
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
      : pickNearby(actor, random);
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

function stroll(world: WorldState, actor: Unit, random: Random): void {
  const target = pickNearby(actor, random);
  const ground = world.getSnapshot().map.tiles[target.row]?.[target.column];
  // These units don't sail yet, and leave the port free for boats.
  if (!ground || ground.terrain === "water" || isDock(ground)) return;
  moveUnit(world, actor.id, target);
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
 * Decides what idle units of every civilisation but the player's do next. They
 * only act through the same checked actions as the player.
 */
export function createCivilisationAgent(world: WorldState): System {
  return {
    name: "civilisation-agent",
    update({ random }) {
      for (const { id, type, civilisation } of world.getSnapshot().units) {
        const actor = world.getUnit(id);
        if (!actor || civilisation === PLAYER_CIVILISATION) continue;
        if (actor.path.length > 0 || actor.task) continue;
        if (random.integer(1, REST_TICKS) > 1) continue;
        const needsCharge = type === "robot" && actor.satiety < CHARGES_BELOW;
        if (needsCharge && charge(world, actor)) continue;
        decide(world, actor, random);
      }
    },
  };
}
