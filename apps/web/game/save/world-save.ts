import { z } from "zod";
import { BUILDING_TYPES, BUILDINGS } from "../config/buildings";
import { OBJECT_RESOURCES } from "../config/resources";
import {
  STARTER_MAP,
  type ObjectType,
  type TerrainMap,
  type Tile,
} from "../config/starter-map";
import {
  MAX_NEED,
  PLAYER_CIVILISATION,
  STARTING_UNITS,
  TICKS_PER_TILE,
} from "../config/units";
import type { TilePosition } from "../types/position";
import type { Unit } from "../types/unit";
import {
  getDistance,
  isOccupied,
  isWater,
} from "../world/navigation/find-path";
import type { WorldSnapshot } from "../world/state/world-state";

/** Raise this when older saves can no longer be read as they are. */
const SAVE_VERSION = 1;

const count = z.number().int().nonnegative();
const position = z.object({
  column: count.max(STARTER_MAP.columns - 1),
  row: count.max(STARTER_MAP.rows - 1),
});
const civilisation = z.enum(["humans", "robots", "hybrids"]);
const objectType = z.enum(
  Object.keys(OBJECT_RESOURCES) as [ObjectType, ...ObjectType[]],
);
const stockpile = z.object({
  wood: count,
  stone: count,
  food: count,
  metal: count,
  energy: count,
});

const savedTile = position.extend({
  object: z.object({ type: objectType, amount: count.min(1) }).optional(),
  regrowth: z.object({ type: objectType, readyAtTick: count }).optional(),
  building: z
    .object({
      type: z.enum(BUILDING_TYPES),
      owner: civilisation,
      progress: count,
      hasResident: z.boolean().optional(),
    })
    .refine(({ type, progress }) => progress <= BUILDINGS[type].ticks)
    .optional(),
});

const savedUnit = z.object({
  id: z.string().min(1).max(64),
  type: z.enum(["settler", "robot", "dog"]),
  civilisation,
  tile: position,
  path: z.array(position).max(STARTER_MAP.columns * STARTER_MAP.rows),
  stepTicks: count.max(TICKS_PER_TILE - 1),
  satiety: z.number().min(0).max(MAX_NEED),
  task: z
    .discriminatedUnion("kind", [
      z.object({ kind: z.literal("gather"), tile: position, ticks: count }),
      z.object({ kind: z.enum(["build", "charge", "sleep"]), tile: position }),
    ])
    .optional(),
});

/**
 * Everything needed to continue a world. The islands themselves are not part
 * of it, only the tiles that differ from the starter map.
 */
export const worldSaveSchema = z.object({
  version: z.literal(SAVE_VERSION),
  /** Tells saves apart, also when their worlds are the same. */
  id: z.string().min(1).max(64),
  tick: count,
  units: z.array(savedUnit).min(1).max(500),
  stockpiles: z.object({
    humans: stockpile,
    robots: stockpile,
    hybrids: stockpile,
  }),
  /** Missing in saves from before auto play. */
  isAutoPlay: z.boolean().default(false),
  tiles: z.array(savedTile).max(STARTER_MAP.columns * STARTER_MAP.rows),
});
export type WorldSave = z.infer<typeof worldSaveSchema>;

/** The parts of a tile that change while playing. */
const changingParts = ({ object, regrowth, building }: Tile) => ({
  object,
  regrowth,
  building,
});

export function createSave(
  { map, units, stockpiles, isAutoPlay }: WorldSnapshot,
  tick: number,
): WorldSave {
  const tiles = map.tiles.flatMap((line, row) =>
    line.flatMap((tile, column) => {
      const parts = changingParts(tile);
      const original = changingParts(STARTER_MAP.tiles[row][column]);
      return JSON.stringify(parts) === JSON.stringify(original)
        ? []
        : [{ column, row, ...parts }];
    }),
  );
  return {
    version: SAVE_VERSION,
    id: crypto.randomUUID(),
    tick,
    units: units.map((unit) => ({ ...unit, path: [...unit.path] })),
    stockpiles,
    isAutoPlay,
    tiles,
  };
}

export interface SavedWorld {
  readonly snapshot: WorldSnapshot;
  readonly tick: number;
}

function restoreMap(tiles: WorldSave["tiles"]): TerrainMap {
  const lines = STARTER_MAP.tiles.map((line) => [...line]);
  for (const { column, row, ...parts } of tiles) {
    const original = STARTER_MAP.tiles[row][column];
    // The islands may have changed since. What is fixed there now stays.
    if (original.structure) continue;
    const { terrain, height } = original;
    lines[row][column] = { terrain, height, ...parts };
  }
  return { ...STARTER_MAP, tiles: lines };
}

/**
 * Adds the starting units that a save from before them lacks, near where they
 * start. Units are never removed, so a missing one has to be new.
 */
function addNewcomers(map: TerrainMap, units: readonly Unit[]): Unit[] {
  const all = [...units];
  for (const newcomer of STARTING_UNITS) {
    if (all.some(({ id }) => id === newcomer.id)) continue;
    const [tile] = map.tiles
      .flatMap((line, row) => line.map((_, column) => ({ column, row })))
      .filter(
        (position) =>
          !isWater(map, position) &&
          !isOccupied(map.tiles[position.row][position.column]) &&
          !all.some((unit) => getDistance(unit.tile, position) === 0),
      )
      .sort(
        (a, b) => getDistance(a, newcomer.tile) - getDistance(b, newcomer.tile),
      );
    if (tile) all.push({ ...newcomer, tile });
  }
  return all;
}

/** Reads a saved world. Gives undefined if it can't be continued. */
export function readSave(value: unknown): SavedWorld | undefined {
  const result = worldSaveSchema.safeParse(value);
  if (!result.success) return undefined;
  const { units, stockpiles, isAutoPlay, tiles, tick } = result.data;

  const map = restoreMap(tiles);
  const canStand = ({ column, row }: TilePosition) =>
    !isOccupied(map.tiles[row][column]);
  const isValid =
    new Set(units.map(({ id }) => id)).size === units.length &&
    units.some((unit) => unit.civilisation === PLAYER_CIVILISATION) &&
    units.every(({ tile }) => canStand(tile));
  return isValid
    ? {
        snapshot: {
          map,
          units: addNewcomers(map, units),
          stockpiles,
          isAutoPlay,
        },
        tick,
      }
    : undefined;
}
