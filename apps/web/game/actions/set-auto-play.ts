import type { WorldState } from "../world/state/world-state";

/**
 * Lets the player's settlers decide for themselves, or stops that. They finish
 * the work they are doing either way.
 */
export function setAutoPlay(world: WorldState, isAutoPlay: boolean): void {
  if (world.getSnapshot().isAutoPlay !== isAutoPlay) {
    world.update({ isAutoPlay });
  }
}
