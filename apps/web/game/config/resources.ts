import type { ObjectType } from "./starter-map";

export const RESOURCE_TYPES = [
  "wood",
  "stone",
  "food",
  "metal",
  "energy",
] as const;
export type ResourceType = (typeof RESOURCE_TYPES)[number];

interface ObjectResource {
  readonly resource: ResourceType;
  /** How much a full object holds. */
  readonly amount: number;
  /** Ticks until it comes back after running out. Seasons change this. */
  readonly regrowTicks: number;
}

/** What each object gives. */
export const OBJECT_RESOURCES: Readonly<Record<ObjectType, ObjectResource>> = {
  "tree-pine": { resource: "wood", amount: 4, regrowTicks: 1200 },
  "tree-round": { resource: "wood", amount: 4, regrowTicks: 1200 },
  bush: { resource: "food", amount: 3, regrowTicks: 600 },
  "rock-small": { resource: "stone", amount: 3, regrowTicks: 3000 },
  "rock-large": { resource: "stone", amount: 6, regrowTicks: 3000 },
  scrap: { resource: "metal", amount: 3, regrowTicks: 3000 },
  wreck: { resource: "metal", amount: 6, regrowTicks: 3000 },
  crystal: { resource: "energy", amount: 3, regrowTicks: 1200 },
  "power-core": { resource: "energy", amount: 6, regrowTicks: 1200 },
};

/** Ticks a unit needs to gather one piece of a resource. */
export const TICKS_PER_RESOURCE = 5;

/** The same, for a civilisation with a workshop. */
export const WORKSHOP_TICKS_PER_RESOURCE = 3;
