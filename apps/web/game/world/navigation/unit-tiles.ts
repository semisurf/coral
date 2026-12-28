import type { TilePosition } from "../../types/position";
import type { Unit } from "../../types/unit";
import { isSameTile } from "./find-path";

/** Whether a unit is on a tile or already stepping onto it. */
export function isUnitOn(
  { tile, path, stepTicks }: Unit,
  target: TilePosition,
): boolean {
  return (
    isSameTile(tile, target) || (stepTicks > 0 && isSameTile(path[0], target))
  );
}

/** Whether another unit stands on a tile, or will when it arrives. */
export function isReserved(
  units: readonly Unit[],
  unit: Unit | undefined,
  target: TilePosition,
): boolean {
  return units.some(
    (other) =>
      other.id !== unit?.id &&
      isSameTile(other.path.at(-1) ?? other.tile, target),
  );
}
