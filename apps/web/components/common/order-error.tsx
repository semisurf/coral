import { Panel } from "@/components/common/panel";
import type { ActionError } from "@/game/actions/action-result";

const errorMessages: Record<ActionError, string> = {
  "needs-boat": "The settler needs a boat to go there.",
  "needs-land": "This needs land.",
  "needs-port": "A boat can only be built in the water beside a port.",
  "blocks-port": "That would block the port.",
  "not-yours": "That belongs to someone else.",
  "cannot-build": "This civilisation can't build that.",
  "cannot-work": "A dog can't do that.",
  "cannot-sleep": "Robots don't sleep.",
  "cannot-trade": "You can't trade that here.",
  "not-at-market": "Send a settler to the city's market to trade.",
  "cannot-charge": "Only robots can charge here.",
  "limit-reached": "You can't have any more of these.",
  "too-weak": "This settler is too hungry to work. Gather some food first.",
  "cannot-afford": "There aren't enough resources.",
  "nothing-to-build": "There is nothing to build there.",
  occupied: "Something is in the way there.",
  unreachable:
    "There is no way to walk there. To cross water, click the water first to board your boat at the port.",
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
