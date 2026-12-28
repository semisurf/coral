import type { NatureType } from "./starter-map";

export const RESOURCE_TYPES = ["wood", "stone", "food"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

interface NatureResource {
  readonly resource: ResourceType;
  /** How much a full object holds. */
  readonly amount: number;
  /** Ticks until it comes back after running out. */
  readonly regrowTicks: number;
}

/** What each object gives. */
export const NATURE_RESOURCES: Readonly<Record<NatureType, NatureResource>> = {
  "tree-pine": { resource: "wood", amount: 20, regrowTicks: 1200 },
  "tree-round": { resource: "wood", amount: 20, regrowTicks: 1200 },
  bush: { resource: "food", amount: 15, regrowTicks: 600 },
  "rock-small": { resource: "stone", amount: 10, regrowTicks: 3000 },
  "rock-large": { resource: "stone", amount: 30, regrowTicks: 3000 },
};

/** Ticks a unit needs to gather one piece of a resource. */
export const TICKS_PER_RESOURCE = 5;
