import { DetailsPanel } from "@/components/common/details-panel";
import type { Unit } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = { settler: "Settler" };
const civilisationLabels: Record<Unit["civilisation"], string> = {
  humans: "Humans",
};

function getStatus({ path, task }: Unit, isAfloat: boolean): string {
  if (path.length > 0) return isAfloat ? "Sailing" : "Walking";
  if (task) return task.kind === "gather" ? "Gathering" : "Building";
  return isAfloat ? "In a boat" : "Idle";
}

interface UnitInfoProps {
  unit: Unit;
  isAfloat: boolean;
  onClose: () => void;
}

/** Details of the selected unit. */
export function UnitInfo({ unit, isAfloat, onClose }: UnitInfoProps) {
  return (
    <DetailsPanel
      title={typeLabels[unit.type]}
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ["Status", getStatus(unit, isAfloat)],
      ]}
      hint="Click a tile to walk there, or a tree, rock or bush to gather."
      onClose={onClose}
    />
  );
}
