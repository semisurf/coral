import Image from "next/image";
import type { ResourceType } from "@/game/config/resources";

export const resourceLabels: Record<ResourceType, string> = {
  wood: "Wood",
  stone: "Stone",
  food: "Food",
  metal: "Metal",
  energy: "Energy",
};

/** Decorative: always show or announce the resource's name as well. */
export function ResourceIcon({ resource }: { resource: ResourceType }) {
  return (
    <Image
      src={`/assets/icons/${resource}.svg`}
      alt=""
      width={20}
      height={20}
      unoptimized
    />
  );
}
