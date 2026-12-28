import { ArrowRight } from "lucide-react";
import { ClosablePanel } from "@/components/common/closable-panel";
import {
  ResourceIcon,
  resourceLabels,
} from "@/components/common/resource-icon";
import { Button } from "@/components/ui/button";
import type { ResourceType } from "@/game/config/resources";
import {
  GOODS_PER_PIECE,
  MARKET_GOODS,
  TRADED_RESOURCES,
  type MarketGood,
  type TradedResource,
} from "@/game/config/trading";

interface TradePanelProps {
  items: Readonly<Record<ResourceType, number>>;
  onTrade: (given: TradedResource, wanted: MarketGood) => void;
  onClose: () => void;
}

/** What the market gives for each piece of metal or energy. */
export function TradePanel({ items, onTrade, onClose }: TradePanelProps) {
  return (
    <ClosablePanel title="Market" onClose={onClose} className="w-72">
      {TRADED_RESOURCES.map((given) => (
        <section key={given} className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 text-sm">
            <ResourceIcon resource={given} />
            {resourceLabels[given]}
            <span className="ml-auto text-muted-foreground tabular-nums">
              {items[given]} in your bag
            </span>
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {MARKET_GOODS.map((wanted) => (
              <Button
                key={wanted}
                variant="outline"
                className="h-10 gap-1 px-1 tabular-nums"
                aria-label={`Swap 1 ${resourceLabels[given].toLowerCase()} for ${GOODS_PER_PIECE[wanted]} ${resourceLabels[wanted].toLowerCase()}`}
                disabled={items[given] < 1}
                onClick={() => onTrade(given, wanted)}
              >
                1
                <ArrowRight aria-hidden className="size-3" />
                {GOODS_PER_PIECE[wanted]}
                <ResourceIcon resource={wanted} />
              </Button>
            ))}
          </div>
        </section>
      ))}
      <p className="text-xs text-muted-foreground">
        You have {items.food} food, {items.wood} wood and {items.stone} stone.
      </p>
    </ClosablePanel>
  );
}
