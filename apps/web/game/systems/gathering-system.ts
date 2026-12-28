import { NATURE_RESOURCES, TICKS_PER_RESOURCE } from "../config/resources";
import type { TerrainMap, Tile } from "../config/starter-map";
import type { System } from "../core/engine";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import type { WorldSnapshot, WorldState } from "../world/state/world-state";

function replaceTile(
  map: TerrainMap,
  { column, row }: TilePosition,
  tile: Tile,
): TerrainMap {
  return {
    ...map,
    tiles: map.tiles.map((tiles, index) =>
      index === row ? tiles.with(column, tile) : tiles,
    ),
  };
}

/** Advances one unit's work by a tick. */
function gather(state: WorldSnapshot, unit: Unit): WorldSnapshot {
  const { gathering } = unit;
  if (!gathering || unit.path.length > 0) return state;

  const withUnit = (changed: Unit) =>
    state.units.map((other) => (other === unit ? changed : other));
  const { column, row } = gathering.tile;
  const tile = state.map.tiles[row][column];
  const { object } = tile;
  // Another unit may have taken the last piece.
  if (!object) {
    return { ...state, units: withUnit({ ...unit, gathering: undefined }) };
  }

  const ticks = gathering.ticks + 1;
  if (ticks < TICKS_PER_RESOURCE) {
    const units = withUnit({ ...unit, gathering: { ...gathering, ticks } });
    return { ...state, units };
  }

  const { resource } = NATURE_RESOURCES[object.type];
  const amount = object.amount - 1;
  const isEmpty = amount === 0;
  return {
    map: replaceTile(state.map, gathering.tile, {
      ...tile,
      object: isEmpty ? undefined : { ...object, amount },
    }),
    units: withUnit({
      ...unit,
      gathering: isEmpty ? undefined : { ...gathering, ticks: 0 },
    }),
    stockpile: {
      ...state.stockpile,
      [resource]: state.stockpile[resource] + 1,
    },
  };
}

/** Lets units that have reached an object collect from it. */
export function createGatheringSystem(world: WorldState): System {
  return {
    name: "gathering",
    update() {
      const before = world.getSnapshot();
      const after = before.units.reduce(gather, before);
      if (after !== before) world.update(after);
    },
  };
}
