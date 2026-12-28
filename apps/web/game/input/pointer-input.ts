import type * as Phaser from "phaser";
import type { CameraController } from "../camera/camera-controller";

const WHEEL_ZOOM_RATE = 0.001;

/** Drag to pan, scroll to zoom at the pointer. */
export function bindPointerInput(
  input: Phaser.Input.InputPlugin,
  camera: CameraController,
): void {
  let last = { x: 0, y: 0 };

  input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
    last = { x: pointer.x, y: pointer.y };
  });

  input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
    if (!pointer.isDown) return;
    camera.pan(last.x - pointer.x, last.y - pointer.y);
    last = { x: pointer.x, y: pointer.y };
  });

  input.on(
    "wheel",
    (
      pointer: Phaser.Input.Pointer,
      _objects: unknown,
      _deltaX: number,
      deltaY: number,
    ) => {
      const factor = Math.exp(-deltaY * WHEEL_ZOOM_RATE);
      camera.zoomBy(factor, pointer.x, pointer.y);
    },
  );
}
