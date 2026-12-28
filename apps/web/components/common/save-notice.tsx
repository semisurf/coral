import Link from "next/link";
import { Panel } from "@/components/common/panel";
import { Button } from "@/components/ui/button";
import type { SaveResult } from "@/lib/world/world-store";

interface SaveNoticeProps {
  problem: Exclude<SaveResult, "saved" | "conflict">;
}

/** Tells the player that their world is not being saved, and what to do. */
export function SaveNotice({ problem }: SaveNoticeProps) {
  return (
    <Panel role="alert" className="max-w-72 flex-col items-start gap-2 p-3">
      {problem === "failed" && (
        <p className="text-sm">
          Your world can&apos;t be saved right now. Coral keeps trying.
        </p>
      )}
      {problem === "signed-out" && (
        <>
          <p className="text-sm">
            You&apos;re signed out of this world&apos;s account, so it is not
            being saved.
          </p>
          <Button size="sm" asChild>
            <Link href="/auth/login">Sign in</Link>
          </Button>
        </>
      )}
    </Panel>
  );
}
