import { Panel } from "@/components/common/panel";
import type { ActionError } from "@/game/actions/action-result";

const errorMessages: Record<ActionError, string> = {
  "needs-boat": "The settler needs a boat to go there.",
  "needs-land": "A house needs land.",
  "needs-water": "A boat needs water.",
  "no-shore": "The settler can't reach a beach next to that spot.",
  "limit-reached": "You can only have one of these.",
  "too-weak": "This settler is too weak to work. Gather some food first.",
  "cannot-afford": "There aren't enough resources.",
  "nothing-to-build": "There is nothing to build there.",
  occupied: "Something is in the way there.",
  unreachable:
    "There is no way to walk there. To cross water, click the water first to board a boat.",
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
