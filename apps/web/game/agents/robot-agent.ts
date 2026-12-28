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
import type { Tile } from "../config/starter-map";
import type { System } from "../core/engine";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { isBerth, isDock } from "../world/navigation/find-path";
import { countBuildings } from "../world/state/count-buildings";
import type { WorldState } from "../world/state/world-state";

/** Average ticks a robot rests before it does something new. */
const REST_TICKS = 40;
/** Robots go to a charger when their charge is below this. */
const CHARGES_BELOW = 40;
/** What robots keep in stock when they have nothing to build. */
const RESERVE: Readonly<Partial<Record<ResourceType, number>>> = {
  metal: 10,
  energy: 10,
};
/** Farthest tile a robot strolls to or builds on, along each axis. */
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

function charge(world: WorldState, robot: Unit): boolean {
  return findTiles(world, ({ hasCharger }) => hasCharger === true).some(
    (charger) => chargeUnit(world, robot.id, charger).ok,
  );
}

/** Goes on with a site that nobody is working on any more. */
function resumeBuilding(world: WorldState, robot: Unit): boolean {
  const { units } = world.getSnapshot();
  if (units.some((unit) => unit !== robot && isBuilder(unit, robot))) {
    return false;
  }
  const [site] = findTiles(
    world,
    ({ building }) =>
      building?.owner === robot.civilisation && !isFinished(building),
  );
  return site !== undefined && continueBuilding(world, robot.id, site).ok;
}

function isBuilder({ civilisation, task }: Unit, robot: Unit): boolean {
  return civilisation === robot.civilisation && task?.kind === "build";
}

/** Starts a building, or gathers what is missing for it. */
function build(
  world: WorldState,
  robot: Unit,
  type: BuildingType,
  random: Random,
): boolean {
  const cost = BUILDINGS[type].cost[robot.civilisation];
  if (gatherMissing(world, robot, cost, random)) return true;
  const site =
    type === "boat"
      ? pick(
          findTiles(world, (_, position) =>
            isBerth(world.getSnapshot().map, position),
          ),
          random,
        )
      : pickNearby(robot, random);
  return site !== undefined && placeBuilding(world, robot.id, type, site).ok;
}

/** Sends a robot to gather the first resource there is too little of. */
function gatherMissing(
  world: WorldState,
  robot: Unit,
  target: Readonly<Partial<Record<ResourceType, number>>>,
  random: Random,
): boolean {
  const stock = world.getSnapshot().stockpiles[robot.civilisation];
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
  return source !== undefined && gatherResource(world, robot.id, source).ok;
}

function stroll(world: WorldState, robot: Unit, random: Random): void {
  const target = pickNearby(robot, random);
  const ground = world.getSnapshot().map.tiles[target.row]?.[target.column];
  // Robots don't sail yet, and leave the port free for boats.
  if (!ground || ground.terrain === "water" || isDock(ground)) return;
  moveUnit(world, robot.id, target);
}

function decide(world: WorldState, robot: Unit, random: Random): void {
  if (resumeBuilding(world, robot)) return;
  const wanted = BUILDING_TYPES.find(
    (type) =>
      countBuildings(world.getSnapshot(), type, robot.civilisation) <
      BUILDINGS[type].limit,
  );
  const isBusy = wanted
    ? build(world, robot, wanted, random)
    : gatherMissing(world, robot, RESERVE, random);
  if (!isBusy) stroll(world, robot, random);
}

/**
 * Decides what idle robots do next. Robots only act through the same checked
 * actions as the player.
 */
export function createRobotAgent(world: WorldState): System {
  return {
    name: "robot-agent",
    update({ random }) {
      for (const { id, type } of world.getSnapshot().units) {
        const robot = world.getUnit(id);
        if (!robot || type !== "robot") continue;
        if (robot.path.length > 0 || robot.task) continue;
        if (random.integer(1, REST_TICKS) > 1) continue;
        if (robot.satiety < CHARGES_BELOW && charge(world, robot)) continue;
        decide(world, robot, random);
      }
    },
  };
}
