import { ClosablePanel } from "@/components/common/closable-panel";
import { Button } from "@/components/ui/button";
import type { WorldStore } from "@/lib/world/world-store";

interface StartAgainPanelProps {
  place: WorldStore["place"];
  onStartAgain: () => void;
  onClose: () => void;
}

/** Tells where the world is saved, and asks before replacing it. */
export function StartAgainPanel({
  place,
  onStartAgain,
  onClose,
}: StartAgainPanelProps) {
  return (
    <ClosablePanel title="Start again?" onClose={onClose} className="w-72">
      <p className="text-sm">
        {place === "account"
          ? "Your world is saved in your account."
          : "Your world is saved in this browser."}{" "}
        A new one replaces it, and you can&apos;t get this one back.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="destructive" onClick={onStartAgain}>
          Start a new world
        </Button>
        <Button variant="outline" onClick={onClose}>
          Keep playing
        </Button>
      </div>
    </ClosablePanel>
  );
}
