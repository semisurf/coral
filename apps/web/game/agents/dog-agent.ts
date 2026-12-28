import { moveUnit } from "../actions/move-unit";
import { isFinished } from "../config/buildings";
import type { Random } from "../core/random";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import { getDistance, isDock, isWater } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import { findTiles, pickNearby } from "./orders";

/** How far a dog strays from its house or its companions, along each axis. */
const ROAMING_DISTANCE = 2;

function findNearestCompanion(
  world: WorldState,
  dog: Unit,
): TilePosition | undefined {
  const { map, units } = world.getSnapshot();
  return units
    .filter(
      ({ type, civilisation, tile }) =>
        type !== "dog" &&
        civilisation === dog.civilisation &&
        !isWater(map, tile),
    )
    .map(({ tile }) => tile)
    .sort((a, b) => getDistance(dog.tile, a) - getDistance(dog.tile, b))[0];
}

/** A dog stays around its house. Without one it follows the nearest settler or robot. */
export function decideForDog(
  world: WorldState,
  dog: Unit,
  random: Random,
): void {
  const [house] = findTiles(
    world,
    ({ building }) =>
      building?.type === "dog-house" &&
      building.owner === dog.civilisation &&
      isFinished(building),
  );
  const centre = house ?? findNearestCompanion(world, dog) ?? dog.tile;
  const target = pickNearby(centre, random, ROAMING_DISTANCE);
  const ground = world.getSnapshot().map.tiles[target.row]?.[target.column];
  if (!ground || ground.terrain === "water" || isDock(ground)) return;
  moveUnit(world, dog.id, target);
}
