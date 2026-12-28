import { DetailsPanel } from "@/components/common/details-panel";
import type { ActionError } from "@/game/actions/action-result";
import type { Unit } from "@/game/types/unit";

const typeLabels: Record<Unit["type"], string> = { settler: "Settler" };
const civilisationLabels: Record<Unit["civilisation"], string> = {
  humans: "Humans",
};

const errorMessages: Record<ActionError, string> = {
  water: "Settlers can't walk on water.",
  occupied: "Something is in the way there.",
  unreachable: "There is no way to get there.",
  "off-map": "That is outside the map.",
  "unknown-unit": "This unit no longer exists.",
  "nothing-to-gather": "There is nothing to gather there.",
};

function getStatus({ path, gathering }: Unit): string {
  if (path.length > 0) return "Walking";
  return gathering ? "Gathering" : "Idle";
}

interface UnitInfoProps {
  unit: Unit;
  orderError?: ActionError;
  onClose: () => void;
}

/** Details of the selected unit, and why its last order was refused. */
export function UnitInfo({ unit, orderError, onClose }: UnitInfoProps) {
  return (
    <DetailsPanel
      title={typeLabels[unit.type]}
      details={[
        ["Civilisation", civilisationLabels[unit.civilisation]],
        ["Status", getStatus(unit)],
      ]}
      onClose={onClose}
    >
      {orderError ? (
        <p className="text-destructive">{errorMessages[orderError]}</p>
      ) : (
        <p className="text-muted-foreground">
          Click a tile to walk there, or a tree, rock or bush to gather.
        </p>
      )}
    </DetailsPanel>
  );
}
