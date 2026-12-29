import { DetailsPanel } from "@/components/common/details-panel";
import { NeedMeter } from "@/components/common/need-meter";
import { isAsleep, isWoman, takesOrders } from "@/game/config/units";
import type { Unit, UnitTask } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = {
  settler: "Settler",
  robot: "Robot",
  dog: "Dog",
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
  sleep: "Sleeping",
};

function getStatus(unit: Unit, isAfloat: boolean): string {
  const { type, path, task, satiety } = unit;
  if (satiety === 0 && !task) {
    return type === "robot" ? "Out of charge" : "Too hungry to work";
  }
  if (task?.kind === "sleep" && !isAsleep(unit)) return "Going to bed";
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
  const isDog = unit.type === "dog";
  const isRobotDog = isDog && unit.civilisation === "robots";
  const isSettler = unit.type === "settler";
  const isCitizen = isSettler && unit.civilisation === "hybrids";
  return (
    <DetailsPanel
      title={
        isDog
          ? isRobotDog
            ? "Robot dog"
            : "Dog"
          : `${isCitizen ? "Citizen" : typeLabels[unit.type]} ${number}`
      }
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ...(isSettler
          ? [["Gender", isWoman(unit) ? "Female" : "Male"] as const]
          : []),
        ["Status", getStatus(unit, isAfloat)],
        ...(isDog
          ? []
          : [
              [
                isRobot ? "Charge" : "Hunger",
                <NeedMeter
                  key="satiety"
                  label={isRobot ? "Charge" : "Hunger, where 0 is starving"}
                  value={unit.satiety}
                  className={isRobot ? "bg-[#1fa3a8]" : "bg-[#e39a2d]"}
                />,
              ] as const,
            ]),
      ]}
      hint={
        isDog
          ? isRobotDog
            ? "Follows the robots around. It doesn't take orders."
            : "Follows your settlers, or stays around its dog house. It doesn't take orders."
          : takesOrders(unit)
            ? isAsleep(unit)
              ? "Give an order to wake them up."
              : "Click a tile to go there, or something on it to gather."
            : "They look after themselves and don't take orders."
      }
      onClose={onClose}
    />
  );
}
