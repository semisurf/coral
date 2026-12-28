import { gatherResource } from "../actions/gather-resource";
import { moveUnit } from "../actions/move-unit";
import { placeBuilding } from "../actions/place-building";
import { BUILDINGS, isFinished, type BuildingType } from "../config/buildings";
import {
  OBJECT_RESOURCES,
  RESOURCE_TYPES,
  type ResourceType,
} from "../config/resources";
import type { TerrainMap } from "../config/starter-map";
import { PLAYER_CIVILISATION, STARTING_UNITS } from "../config/units";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import {
  findUnitPath,
  isBerth,
  isOccupied,
  isWater,
} from "../world/navigation/find-path";
import { countBuildings } from "../world/state/count-buildings";
import type { WorldState } from "../world/state/world-state";
import { findTiles, resumeBuilding, stroll } from "./orders";

type Amounts = Readonly<Partial<Record<ResourceType, number>>>;

/** What settlers build, the most useful first. */
const BUILDING_ORDER: readonly BuildingType[] = [
  "farm",
  "house",
  "boat",
  "workshop",
];
/** Resources that settlers have to sail for. */
const OVERSEAS: readonly ResourceType[] = ["metal", "energy"];
/** With less food than this for each settler, they look for food first. */
const FOOD_NEEDED = 3;
/** Food to keep for each settler, enough for a winter. */
const FOOD_RESERVE = 10;
/** What settlers keep in the bag when there is nothing to build. */
const RESERVES: Amounts = { wood: 20, stone: 10 };
/** How near its starting tile a settler counts as home. */
const HOME_DISTANCE = 3;

const HOME = STARTING_UNITS.find(
  ({ civilisation }) => civilisation === PLAYER_CIVILISATION,
)?.tile;

const getDistance = (a: TilePosition, b: TilePosition) =>
  Math.abs(a.column - b.column) + Math.abs(a.row - b.row);

const byDistance =
  ({ tile }: Unit) =>
  (a: TilePosition, b: TilePosition) =>
    getDistance(tile, a) - getDistance(tile, b);

/** Where a settler gets home without boarding a boat, if it can. */
function findHome(world: WorldState, actor: Unit): TilePosition | undefined {
  const path = findUnitPath(world.getSnapshot(), actor, {
    isGoal: (tile) =>
      HOME !== undefined && getDistance(tile, HOME) <= HOME_DISTANCE,
    canBoard: false,
  });
  return path && (path.at(-1) ?? actor.tile);
}

/** Gathers a resource from the nearest place the settler can get to. */
function gather(
  world: WorldState,
  actor: Unit,
  resource: ResourceType,
): boolean {
  return findTiles(
    world,
    ({ object }) =>
      object !== undefined &&
      OBJECT_RESOURCES[object.type].resource === resource,
  )
    .sort(byDistance(actor))
    .some((source) => gatherResource(world, actor.id, source).ok);
}

function board(world: WorldState, actor: Unit): boolean {
  return findTiles(
    world,
    ({ building }) =>
      building?.type === "boat" &&
      building.owner === actor.civilisation &&
      isFinished(building),
  ).some((boat) => moveUnit(world, actor.id, boat).ok);
}

function findMissing(world: WorldState, target: Amounts): ResourceType[] {
  const stock = world.getSnapshot().stockpiles[PLAYER_CIVILISATION];
  return RESOURCE_TYPES.filter(
    (resource) => stock[resource] < (target[resource] ?? 0),
  );
}

/** The tiles around a tile, in the order of a walk around it. */
const AROUND = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
] as const;

/**
 * Whether a building here leaves every way open. It does when the free tiles
 * around it are all next to each other, so that units can walk around it.
 */
function isOpenGround(
  { tiles }: TerrainMap,
  { column, row }: TilePosition,
): boolean {
  const { height } = tiles[row][column];
  const around = AROUND.map(
    ([right, down]) => tiles[row + down]?.[column + right],
  );
  const isFlat = around.every(
    (tile) => !tile || tile.terrain === "water" || tile.height === height,
  );
  // Trees and rocks that are coming back will be in the way again.
  const isFree = around.map(
    (tile) =>
      tile !== undefined &&
      tile.terrain !== "water" &&
      !tile.regrowth &&
      !isOccupied(tile),
  );
  const gaps = isFree.filter((free, index) => free && !isFree.at(index - 1));
  return isFlat && gaps.length <= 1;
}

/** Starts a building, or fetches what is missing for it. */
function build(world: WorldState, actor: Unit, type: BuildingType): boolean {
  const { cost, site } = BUILDINGS[type];
  const missing = findMissing(world, cost.humans);
  if (missing.length > 0) {
    return missing.some(
      (resource) =>
        gather(world, actor, resource) ||
        (OVERSEAS.includes(resource) && board(world, actor)),
    );
  }
  const { map } = world.getSnapshot();
  const isSite = (position: TilePosition) =>
    site === "port" ? isBerth(map, position) : isOpenGround(map, position);
  return findTiles(world, (_, position) => isSite(position))
    .sort(byDistance(actor))
    .some((position) => placeBuilding(world, actor.id, type, position).ok);
}

/** Fetches what is needed from overseas, then sails home. */
function continueTrip(
  world: WorldState,
  actor: Unit,
  wanted: readonly BuildingType[],
): boolean {
  const isFetching = wanted.some((type) =>
    findMissing(world, BUILDINGS[type].cost.humans)
      .filter((resource) => OVERSEAS.includes(resource))
      .some((resource) => gather(world, actor, resource)),
  );
  if (isFetching) return true;
  const home = findHome(world, actor);
  if (home) return moveUnit(world, actor.id, home).ok;
  return board(world, actor);
}

/** Decides what an idle settler of the player does next during auto play. */
export function decideForSettler(
  world: WorldState,
  actor: Unit,
  random: Random,
): void {
  const state = world.getSnapshot();
  const wanted = BUILDING_ORDER.filter(
    (type) =>
      countBuildings(state, type, actor.civilisation) < BUILDINGS[type].limit,
  );
  const isAway = isWater(state.map, actor.tile) || !findHome(world, actor);
  if (isAway) {
    if (!continueTrip(world, actor, wanted)) stroll(world, actor, random);
    return;
  }

  const settlers = state.units.filter(
    ({ civilisation }) => civilisation === actor.civilisation,
  ).length;
  const isHungry =
    findMissing(world, { food: FOOD_NEEDED * settlers }).length > 0;
  if (isHungry && gather(world, actor, "food")) return;
  if (resumeBuilding(world, actor)) return;
  if (wanted.some((type) => build(world, actor, type))) return;
  const reserves = { ...RESERVES, food: FOOD_RESERVE * settlers };
  const isStocking = findMissing(world, reserves).some((resource) =>
    gather(world, actor, resource),
  );
  if (!isStocking) stroll(world, actor, random);
}
