import { gatherResource } from "../actions/gather-resource";
import { moveUnit } from "../actions/move-unit";
import { OBJECT_RESOURCES, type ResourceType } from "../config/resources";
import type { System } from "../core/engine";
import type { Random } from "../core/random";
import type { Unit } from "../types/unit";
import type { WorldState } from "../world/state/world-state";

/** Average ticks a robot rests before it does something new. */
const REST_TICKS = 40;
/** Robots stop gathering a resource when they have this much of it. */
const STOCK_TARGET = 6;
/** Farthest tile a robot strolls to, along each axis. */
const STROLL_DISTANCE = 4;

const wantedResources: readonly ResourceType[] = ["energy", "metal"];

/** Sends a robot to a random object with a resource. Returns whether it went. */
function gather(
  world: WorldState,
  robot: Unit,
  resource: ResourceType,
  random: Random,
): boolean {
  const targets = world
    .getSnapshot()
    .map.tiles.flatMap((tiles, row) =>
      tiles.flatMap(({ object }, column) =>
        object && OBJECT_RESOURCES[object.type].resource === resource
          ? [{ column, row }]
          : [],
      ),
    );
  if (targets.length === 0) return false;
  const target = targets[random.integer(0, targets.length - 1)];
  return gatherResource(world, robot.id, target).ok;
}

function stroll(world: WorldState, { id, tile }: Unit, random: Random): void {
  const offset = () => random.integer(-STROLL_DISTANCE, STROLL_DISTANCE);
  const target = { column: tile.column + offset(), row: tile.row + offset() };
  const ground = world.getSnapshot().map.tiles[target.row]?.[target.column];
  // Going onto water would take the player's boat.
  if (ground && ground.terrain !== "water") moveUnit(world, id, target);
}

/**
 * Decides what idle robots do next. Robots only act through the same checked
 * actions as the player.
 */
export function createRobotAgent(world: WorldState): System {
  return {
    name: "robot-agent",
    update({ random }) {
      for (const robot of world.getSnapshot().units) {
        const isIdle = robot.path.length === 0 && !robot.task;
        if (robot.type !== "robot" || !isIdle) continue;
        if (random.integer(1, REST_TICKS) > 1) continue;

        const stock = world.getSnapshot().stockpiles[robot.civilisation];
        const wanted = wantedResources.find(
          (resource) => stock[resource] < STOCK_TARGET,
        );
        if (!wanted || !gather(world, robot, wanted, random)) {
          stroll(world, robot, random);
        }
      }
    },
  };
}
