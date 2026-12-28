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
  type BuildingType,
} from "@/game/config/buildings";
import { RESOURCE_TYPES, type ResourceType } from "@/game/config/resources";
import { cn } from "@/lib/utils";

export const buildingLabels: Record<BuildingType, string> = {
  house: "House",
  boat: "Boat",
};

interface BuildMenuProps {
  items: Readonly<Record<ResourceType, number>>;
  onChoose: (building: BuildingType) => void;
  onClose: () => void;
}

/** Everything that can be built, with what it costs and what is in the bag. */
export function BuildMenu({ items, onChoose, onClose }: BuildMenuProps) {
  return (
    <ClosablePanel title="Build" onClose={onClose} className="w-64">
      <ul className="flex flex-col gap-2">
        {BUILDING_TYPES.map((building) => {
          const { cost } = BUILDINGS[building];
          const costs = RESOURCE_TYPES.flatMap((resource) => {
            const needed = cost[resource];
            return needed ? [{ resource, needed, owned: items[resource] }] : [];
          });
          return (
            <li key={building}>
              <Button
                variant="outline"
                className="h-auto w-full justify-start gap-3 p-2"
                disabled={costs.some(({ needed, owned }) => owned < needed)}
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
                  {buildingLabels[building]}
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
