import { DetailsPanel } from "@/components/common/details-panel";
import type { MoveError } from "@/game/actions/move-unit";
import type { Unit } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = { settler: "Settler" };
const civilisationLabels: Record<Unit["civilisation"], string> = {
  humans: "Humans",
};

const errorMessages: Record<MoveError, string> = {
  water: "Settlers can't walk on water.",
  occupied: "Something is in the way there.",
  unreachable: "There is no way to walk there.",
  "off-map": "That is outside the map.",
  "unknown-unit": "This unit no longer exists.",
};

interface UnitInfoProps {
  unit: Unit;
  orderError?: MoveError;
  onClose: () => void;
}

/** Details of the selected unit, and why its last order was refused. */
export function UnitInfo({ unit, orderError, onClose }: UnitInfoProps) {
  return (
    <DetailsPanel
      title={typeLabels[unit.type]}
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ["Status", unit.path.length > 0 ? "Walking" : "Idle"],
      ]}
      onClose={onClose}
    >
      {orderError ? (
        <p className="text-destructive">{errorMessages[orderError]}</p>
      ) : (
        <p className="text-muted-foreground">Click a tile to walk there.</p>
      )}
    </DetailsPanel>
  );
}
