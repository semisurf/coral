import Image from "next/image";
import { ClosablePanel } from "@/components/common/closable-panel";
import {
  ResourceIcon,
  resourceLabels,
} from "@/components/common/resource-icon";
import { Button } from "@/components/ui/button";
import {
  BUILDING_TYPES,
  BUILDINGS,
  HARVEST_TICKS,
  type BuildingType,
} from "@/game/config/buildings";
import { RESOURCE_TYPES } from "@/game/config/resources";
import { SIMULATION_CONFIG } from "@/game/config/simulation";
import { PLAYER_CIVILISATION, RESIDENT_COST } from "@/game/config/units";
import { countBuildings } from "@/game/world/state/count-buildings";
import type { WorldSnapshot } from "@/game/world/state/world-state";
import { cn } from "@/lib/utils";

export const HARVEST_SECONDS =
  (HARVEST_TICKS * SIMULATION_CONFIG.stepMs) / 1000;

export const buildingLabels: Record<BuildingType, string> = {
  house: "House",
  farm: "Farm",
  workshop: "Workshop",
  "dog-house": "Dog house",
  boat: "Boat",
};

const descriptions: Record<BuildingType, string> = {
  house: `Brings a settler for ${RESIDENT_COST} food`,
  farm: `Grows food every ${HARVEST_SECONDS} seconds, not in winter`,
  workshop: "Makes your settlers gather faster",
  "dog-house": "A home for your dog to stay around",
  boat: "Built at a port, sails to other islands",
};

interface BuildMenuProps {
  state: WorldSnapshot;
  onChoose: (building: BuildingType) => void;
  onClose: () => void;
}

/** Everything that can be built, with what it costs and what is in the bag. */
export function BuildMenu({ state, onChoose, onClose }: BuildMenuProps) {
  return (
    <ClosablePanel title="Build" onClose={onClose} className="w-72">
      <ul className="flex max-h-[calc(100dvh-13rem)] flex-col gap-2 overflow-y-auto">
        {BUILDING_TYPES.map((building) => {
          const { cost, limit } = BUILDINGS[building];
          const price = cost[PLAYER_CIVILISATION];
          const count = countBuildings(state, building, PLAYER_CIVILISATION);
          const isAtLimit = count >= limit;
          const costs = RESOURCE_TYPES.flatMap((resource) => {
            const needed = price[resource];
            return needed
              ? [
                  {
                    resource,
                    needed,
                    owned: state.stockpiles[PLAYER_CIVILISATION][resource],
                  },
                ]
              : [];
          });
          return (
            <li key={building}>
              <Button
                variant="outline"
                className="h-auto w-full justify-start gap-3 p-2 text-left whitespace-normal"
                disabled={
                  isAtLimit || costs.some(({ needed, owned }) => owned < needed)
                }
                onClick={() => onChoose(building)}
              >
                <Image
                  src={`/assets/buildings/${building}.svg`}
                  alt=""
                  width={48}
                  height={48}
                  className="size-12 object-contain"
                  unoptimized
                />
                <span className="flex flex-col items-start gap-1">
                  <span>
                    {buildingLabels[building]}{" "}
                    <span className="font-normal text-muted-foreground tabular-nums">
                      {count} of {limit}
                    </span>
                  </span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {isAtLimit
                      ? "You can't have any more"
                      : descriptions[building]}
                  </span>
                  <span className="flex gap-3 text-xs">
                    {costs.map(({ resource, needed, owned }) => (
                      <span
                        key={resource}
                        className={cn(
                          "flex items-center gap-1 tabular-nums",
                          owned < needed && "text-destructive",
                        )}
                      >
                        <ResourceIcon resource={resource} />
                        <span className="sr-only">
                          {resourceLabels[resource]}
                        </span>
                        {owned}/{needed}
                      </span>
                    ))}
                  </span>
                </span>
              </Button>
            </li>
          );
        })}
      </ul>
    </ClosablePanel>
  );
}
