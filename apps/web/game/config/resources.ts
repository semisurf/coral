import type { NatureType } from "./starter-map";

export const RESOURCE_TYPES = ["wood", "stone", "food"] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

/** What each object gives, and how much it holds at the start. */
export const NATURE_RESOURCES: Readonly<
  Record<NatureType, { resource: ResourceType; amount: number }>
> = {
  "tree-pine": { resource: "wood", amount: 20 },
  "tree-round": { resource: "wood", amount: 20 },
  bush: { resource: "food", amount: 15 },
  "rock-small": { resource: "stone", amount: 10 },
  "rock-large": { resource: "stone", amount: 30 },
};

/** Ticks a unit needs to gather one piece of a resource. */
export const TICKS_PER_RESOURCE = 5;
