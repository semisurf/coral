import { describe, expect, it, vi } from "vitest";
import {
  CameraController,
  MAX_ZOOM,
  MIN_ZOOM,
} from "@/game/camera/camera-controller";
import type { WorldPoint } from "@/game/types/position";

function setUp(clamp = (point: WorldPoint) => point) {
  const camera = {
    width: 800,
    height: 600,
    setZoom: vi.fn(),
    centerOn: vi.fn(),
  };
  const controller = new CameraController(
    camera as unknown as ConstructorParameters<typeof CameraController>[0],
    { x: 0, y: 0 },
    clamp,
  );
  const view = () => {
    const [x, y] = camera.centerOn.mock.lastCall as [number, number];
    const [zoom] = camera.setZoom.mock.lastCall as [number];
    return { x, y, zoom };
  };
  return { controller, view };
}

describe("CameraController", () => {
  it("pans by screen distance at any zoom", () => {
    const { controller, view } = setUp();
    controller.zoomBy(2);
    controller.pan(100, -50);
    expect(view()).toEqual({ x: 50, y: -25, zoom: 2 });
  });

  it("keeps the world under the pointer in place while zooming", () => {
    const { controller, view } = setUp();
    const pointer = { x: 700, y: 100 };
    const underPointer = () => ({
      x: view().x + (pointer.x - 400) / view().zoom,
      y: view().y + (pointer.y - 300) / view().zoom,
    });
    const before = underPointer();
    controller.zoomBy(1.6, pointer.x, pointer.y);
    expect(underPointer().x).toBeCloseTo(before.x);
    expect(underPointer().y).toBeCloseTo(before.y);
  });

  it("limits zoom", () => {
    const { controller, view } = setUp();
    controller.zoomBy(100);
    expect(view().zoom).toBe(MAX_ZOOM);
    controller.zoomBy(0.0001);
    expect(view().zoom).toBe(MIN_ZOOM);
  });

  it("keeps the centre inside the limits", () => {
    const { controller, view } = setUp(({ x, y }) => ({
      x: Math.min(x, 10),
      y,
    }));
    controller.pan(500, 0);
    expect(view().x).toBe(10);
  });
});
