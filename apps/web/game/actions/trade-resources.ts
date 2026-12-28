import type { ResourceType } from "../config/resources";
import {
  GOODS_PER_PIECE,
  isMarketGood,
  isTradedResource,
} from "../config/trading";
import { isAtMarket } from "../world/navigation/find-path";
import type { WorldState } from "../world/state/world-state";
import type { ActionResult } from "./action-result";

/** Swaps one piece of a resource for goods, while a unit is at a market. */
export function tradeResources(
  world: WorldState,
  unitId: string,
  given: ResourceType,
  wanted: ResourceType,
): ActionResult {
  const { map, stockpiles } = world.getSnapshot();
  const unit = world.getUnit(unitId);
  if (!unit) return { ok: false, error: "unknown-unit" };
  if (!isTradedResource(given) || !isMarketGood(wanted)) {
    return { ok: false, error: "cannot-trade" };
  }
  if (!isAtMarket(map, unit)) return { ok: false, error: "not-at-market" };

  const stockpile = stockpiles[unit.civilisation];
  if (stockpile[given] < 1) return { ok: false, error: "cannot-afford" };

  world.update({
    stockpiles: {
      ...stockpiles,
      [unit.civilisation]: {
        ...stockpile,
        [given]: stockpile[given] - 1,
        [wanted]: stockpile[wanted] + GOODS_PER_PIECE[wanted],
      },
    },
  });
  return { ok: true };
}
