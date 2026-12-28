export type LifecycleStatus = "idle" | "running" | "paused" | "stopped";
export type LifecycleAction = "start" | "pause" | "resume" | "stop";

const transitions: Record<
  LifecycleStatus,
  Partial<Record<LifecycleAction, LifecycleStatus>>
> = {
  idle: { start: "running", stop: "stopped" },
  running: { pause: "paused", stop: "stopped" },
  paused: { resume: "running", stop: "stopped" },
  stopped: {},
};

/** Returns the status an action leads to, or throws if it is not allowed. */
export function transition(
  status: LifecycleStatus,
  action: LifecycleAction,
): LifecycleStatus {
  const next = transitions[status][action];
  if (!next) {
    throw new Error(`Cannot ${action} while ${status}`);
  }
  return next;
}
