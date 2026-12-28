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
import { cn } from "@/lib/utils";
import { RESOURCE_TYPES, type ResourceType } from "@/game/config/resources";

/** Most items one slot can show. Larger amounts use more slots. */
const STACK_SIZE = 64;
const COLUMNS = 9;
const MIN_ROWS = 3;
/** Phones have less room beside the buttons. */
const PHONE_COLUMNS = 6;
const PHONE_MIN_ROWS = 4;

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
  const countSlots = (columns: number, minRows: number) =>
    columns * Math.max(minRows, Math.ceil(stacks.length / columns));
  const slots = countSlots(COLUMNS, MIN_ROWS);
  const phoneSlots = countSlots(PHONE_COLUMNS, PHONE_MIN_ROWS);
  const emptySlots = Math.max(slots, phoneSlots) - stacks.length;

  return (
    <ClosablePanel
      title="Inventory"
      onClose={onClose}
      className="w-full sm:w-96"
    >
      {stacks.length === 0 && (
        <p className="sr-only">Your inventory is empty.</p>
      )}
      <ul className="grid grid-cols-6 gap-1 sm:grid-cols-9">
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
            className={cn(
              "aspect-square rounded-md border bg-muted shadow-inner",
              stacks.length + index >= phoneSlots && "max-sm:hidden",
              stacks.length + index >= slots && "sm:hidden",
            )}
          />
        ))}
      </ul>
    </ClosablePanel>
  );
}
