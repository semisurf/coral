import {
  ResourceIcon,
  resourceLabels,
} from "@/components/common/resource-icon";
import { ClosablePanel } from "@/components/common/closable-panel";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { RESOURCE_TYPES, type ResourceType } from "@/game/config/resources";

/** Most items one slot can show. Larger amounts use more slots. */
const STACK_SIZE = 64;
const COLUMNS = 9;
const MIN_ROWS = 3;

interface Stack {
  readonly resource: ResourceType;
  readonly amount: number;
}

function toStacks(items: Readonly<Record<ResourceType, number>>): Stack[] {
  return RESOURCE_TYPES.flatMap((resource) =>
    Array.from(
      { length: Math.ceil(items[resource] / STACK_SIZE) },
      (_, index) => ({
        resource,
        amount: Math.min(items[resource] - index * STACK_SIZE, STACK_SIZE),
      }),
    ),
  );
}

interface InventoryProps {
  items: Readonly<Record<ResourceType, number>>;
  onClose: () => void;
}

/** Grid of slots with everything that has been gathered. */
export function Inventory({ items, onClose }: InventoryProps) {
  const stacks = toStacks(items);
  const rows = Math.max(MIN_ROWS, Math.ceil(stacks.length / COLUMNS));
  const emptySlots = rows * COLUMNS - stacks.length;

  return (
    <ClosablePanel
      title="Inventory"
      onClose={onClose}
      className="w-full sm:w-96"
    >
      {stacks.length === 0 && (
        <p className="sr-only">Your inventory is empty.</p>
      )}
      <ul className="grid grid-cols-9 gap-1">
        {stacks.map(({ resource, amount }, index) => (
          <li key={index}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative grid aspect-square place-items-center rounded-md border border-input bg-muted shadow-inner hover:bg-accent">
                  <ResourceIcon resource={resource} />
                  <span className="sr-only">{resourceLabels[resource]}</span>
                  <span className="absolute right-0.5 bottom-0 text-xs leading-tight font-semibold tabular-nums">
                    {amount}
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent sideOffset={4}>
                {resourceLabels[resource]}
              </TooltipContent>
            </Tooltip>
          </li>
        ))}
        {Array.from({ length: emptySlots }, (_, index) => (
          <li
            key={`empty-${index}`}
            aria-hidden
            className="aspect-square rounded-md border bg-muted shadow-inner"
          />
        ))}
      </ul>
    </ClosablePanel>
  );
}
