import { DetailsPanel } from "@/components/common/details-panel";
import { NeedMeter } from "@/components/common/need-meter";
import { PLAYER_CIVILISATION } from "@/game/config/units";
import type { Unit, UnitTask } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = {
  settler: "Settler",
  robot: "Robot",
};
const civilisationLabels: Record<Unit["civilisation"], string> = {
  humans: "Humans",
  robots: "Robots",
  hybrids: "Hybrid city",
};

const taskLabels: Record<UnitTask["kind"], string> = {
  gather: "Gathering",
  build: "Building",
  charge: "Charging",
};

function getStatus(
  { type, path, task, satiety }: Unit,
  isAfloat: boolean,
): string {
  if (satiety === 0 && !task) {
    return type === "robot" ? "Out of charge" : "Too hungry to work";
  }
  if (path.length > 0) return isAfloat ? "Sailing" : "Walking";
  if (task) return taskLabels[task.kind];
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
  const isRobot = unit.type === "robot";
  const isCitizen = !isRobot && unit.civilisation === "hybrids";
  return (
    <DetailsPanel
      title={`${isCitizen ? "Citizen" : typeLabels[unit.type]} ${number}`}
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ["Status", getStatus(unit, isAfloat)],
        [
          isRobot ? "Charge" : "Hunger",
          <NeedMeter
            key="satiety"
            label={isRobot ? "Charge" : "Hunger, where 0 is starving"}
            value={unit.satiety}
            className={isRobot ? "bg-[#1fa3a8]" : "bg-[#e39a2d]"}
          />,
        ],
      ]}
      hint={
        unit.civilisation !== PLAYER_CIVILISATION
          ? "They look after themselves and don't take orders."
          : "Click a tile to go there, or something on it to gather."
      }
      onClose={onClose}
    />
  );
}
