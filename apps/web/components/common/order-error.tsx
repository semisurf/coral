import { Panel } from "@/components/common/panel";
import type { ActionError } from "@/game/actions/action-result";

const errorMessages: Record<ActionError, string> = {
  water: "Settlers can't walk on water.",
  occupied: "Something is in the way there.",
  unreachable: "There is no way to get there.",
  "off-map": "That is outside the map.",
  "unknown-unit": "This unit no longer exists.",
  "nothing-to-gather": "There is nothing to gather there.",
};

/** Says why an order was refused. */
export function OrderError({ error }: { error: ActionError }) {
  return (
    <Panel role="alert" className="px-3 text-destructive">
      {errorMessages[error]}
    </Panel>
  );
}
