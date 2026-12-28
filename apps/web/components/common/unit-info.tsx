import { DetailsPanel } from "@/components/common/details-panel";
import { NeedMeter } from "@/components/common/need-meter";
import type { Unit } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = { settler: "Settler" };
const civilisationLabels: Record<Unit["civilisation"], string> = {
  humans: "Humans",
};

function getStatus({ path, task, health }: Unit, isAfloat: boolean): string {
  if (health === 0 && !task) return "Too weak to work";
  if (path.length > 0) return isAfloat ? "Sailing" : "Walking";
  if (task) return task.kind === "gather" ? "Gathering" : "Building";
  return isAfloat ? "In a boat" : "Idle";
}

interface UnitInfoProps {
  unit: Unit;
  /** Tells units of the same type apart. */
  number: number;
  isAfloat: boolean;
  onClose: () => void;
}

/** Details of the selected unit. */
export function UnitInfo({ unit, number, isAfloat, onClose }: UnitInfoProps) {
  return (
    <DetailsPanel
      title={`${typeLabels[unit.type]} ${number}`}
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ["Status", getStatus(unit, isAfloat)],
        [
          "Health",
          <NeedMeter
            key="health"
            label="Health"
            value={unit.health}
            className={unit.health <= 30 ? "bg-destructive" : "bg-[#3f9d5a]"}
          />,
        ],
        [
          "Hunger",
          <NeedMeter
            key="hunger"
            label="Hunger, where 0 is starving"
            value={unit.satiety}
            className="bg-[#e39a2d]"
          />,
        ],
      ]}
      hint="Click a tile to walk there, or a tree, rock or bush to gather."
      onClose={onClose}
    />
  );
}
