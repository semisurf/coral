import Image from "next/image";
import type { ResourceType } from "@/game/config/resources";

export const resourceLabels: Record<ResourceType, string> = {
  wood: "Wood",
  stone: "Stone",
  food: "Food",
};

interface ResourceCounterProps {
  resource: ResourceType;
  amount: number;
}

/** Icon, name and amount of one resource. */
export function ResourceCounter({ resource, amount }: ResourceCounterProps) {
  return (
    <span className="flex items-center gap-1.5">
      <Image
        src={`/assets/icons/${resource}.svg`}
        alt=""
        width={20}
        height={20}
        unoptimized
      />
      <span className="text-muted-foreground">{resourceLabels[resource]}</span>
      <span className="min-w-5 font-medium tabular-nums">{amount}</span>
    </span>
  );
}
