import { DetailsPanel } from "@/components/common/details-panel";
import type { Unit } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = { settler: "Settler" };
const civilisationLabels: Record<Unit["civilisation"], string> = {
  humans: "Humans",
};

function getStatus({ path, gathering }: Unit): string {
  if (path.length > 0) return "Walking";
  return gathering ? "Gathering" : "Idle";
}

interface UnitInfoProps {
  unit: Unit;
  onClose: () => void;
}

/** Details of the selected unit. */
export function UnitInfo({ unit, onClose }: UnitInfoProps) {
  return (
    <DetailsPanel
      title={typeLabels[unit.type]}
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ["Status", getStatus(unit)],
      ]}
      hint="Click a tile to walk there, or a tree, rock or bush to gather."
      onClose={onClose}
    />
  );
}
