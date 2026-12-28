import type { Civilisation } from "../types/unit";
import type { ResourceType } from "./resources";

export const BUILDING_TYPES = [
  "house",
  "farm",
  "workshop",
  "dog-house",
  "boat",
] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];

type Cost = Readonly<Partial<Record<ResourceType, number>>>;

interface BuildingConfig {
  /** Civilisations without a cost cannot build it. */
  readonly cost: Readonly<
    Record<"humans", Cost> & Partial<Record<Civilisation, Cost>>
  >;
  /** Ticks of work one unit needs to finish it. */
  readonly ticks: number;
  /** Boats can only be built beside a port. */
  readonly site: "land" | "port";
  /** Most that each civilisation can have at once. */
  readonly limit: number;
}

export const BUILDINGS: Readonly<Record<BuildingType, BuildingConfig>> = {
  house: {
    cost: {
      humans: { wood: 20, stone: 10 },
      robots: { metal: 12, energy: 6 },
    },
    ticks: 60,
    site: "land",
    limit: 3,
  },
  farm: {
    cost: { humans: { wood: 12, stone: 6 } },
    ticks: 60,
    site: "land",
    limit: 1,
  },
  workshop: {
    cost: { humans: { wood: 10, metal: 6, energy: 4 } },
    ticks: 80,
    site: "land",
    limit: 1,
  },
  "dog-house": {
    cost: { humans: { wood: 10 } },
    ticks: 40,
    site: "land",
    limit: 1,
  },
  boat: {
    cost: { humans: { wood: 15 }, robots: { metal: 9, energy: 3 } },
    ticks: 40,
    site: "port",
    limit: 1,
  },
};

/** Ticks between two harvests of a farm. */
export const HARVEST_TICKS = 200;

export interface Building {
  readonly type: BuildingType;
  readonly owner: Civilisation;
  /** Ticks of work done so far. */
  readonly progress: number;
  /** Whether someone has moved into a house. */
  readonly hasResident?: boolean;
}

export function isFinished({ type, progress }: Building): boolean {
  return progress >= BUILDINGS[type].ticks;
}
