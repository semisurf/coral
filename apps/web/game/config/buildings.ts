import type { ResourceType } from "./resources";

export const BUILDING_TYPES = ["house", "boat"] as const;
export type BuildingType = (typeof BUILDING_TYPES)[number];

interface BuildingConfig {
  readonly cost: Readonly<Partial<Record<ResourceType, number>>>;
  /** Ticks of work one unit needs to finish it. */
  readonly ticks: number;
  readonly site: "land" | "water";
  /** Most that can exist at once. */
  readonly limit: number;
}

export const BUILDINGS: Readonly<Record<BuildingType, BuildingConfig>> = {
  house: { cost: { wood: 20, stone: 10 }, ticks: 60, site: "land", limit: 1 },
  boat: { cost: { wood: 15 }, ticks: 40, site: "water", limit: 1 },
};

export interface Building {
  readonly type: BuildingType;
  /** Ticks of work done so far. */
  readonly progress: number;
  /** Whether a house has brought its settler. */
  readonly hasSettler?: boolean;
}

export function isFinished({ type, progress }: Building): boolean {
  return progress >= BUILDINGS[type].ticks;
}
