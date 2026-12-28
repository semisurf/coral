import type { LifecycleStatus } from "../core/lifecycle";

/** Read-only view of the simulation for rendering and UI. */
export interface SimulationSnapshot {
  readonly tick: number;
  readonly elapsedMs: number;
  readonly status: LifecycleStatus;
  readonly speed: number;
}
