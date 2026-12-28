import type { ResourceType } from "./resources";

/** What the market takes, one piece at a time. */
export const TRADED_RESOURCES = ["metal", "energy"] as const;
export type TradedResource = (typeof TRADED_RESOURCES)[number];

export const MARKET_GOODS = ["food", "wood", "stone"] as const;
export type MarketGood = (typeof MARKET_GOODS)[number];

/** How much of each good one traded piece buys. */
export const GOODS_PER_PIECE: Readonly<Record<MarketGood, number>> = {
  food: 2,
  wood: 2,
  stone: 1,
};

const includes = (list: readonly ResourceType[], resource: ResourceType) =>
  list.includes(resource);

export const isTradedResource = (
  resource: ResourceType,
): resource is TradedResource => includes(TRADED_RESOURCES, resource);
export const isMarketGood = (resource: ResourceType): resource is MarketGood =>
  includes(MARKET_GOODS, resource);
