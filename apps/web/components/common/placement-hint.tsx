import { X } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";
import type { BuildingType } from "@/game/config/buildings";

const hints: Record<BuildingType, string> = {
  house: "Click empty land to place the house.",
  farm: "Click empty land to place the farm.",
  workshop: "Click empty land to place the workshop.",
  "dog-house": "Click empty land to place the dog house.",
  boat: "Click the water beside a port to place the boat.",
};

interface PlacementHintProps {
  building: BuildingType;
  onCancel: () => void;
}

/** Says where a chosen building can go, and lets the player cancel. */
export function PlacementHint({ building, onCancel }: PlacementHintProps) {
  return (
    <Panel role="status" className="py-1 pl-3">
      {hints[building]}
      <IconButton
        label="Cancel"
        tooltipSide="left"
        size="icon-sm"
        onClick={onCancel}
      >
        <X />
      </IconButton>
    </Panel>
  );
}
