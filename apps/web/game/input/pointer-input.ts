import * as Phaser from "phaser";
import type { CameraController } from "../camera/camera-controller";

const WHEEL_ZOOM_RATE = 0.001;
/** Movement in pixels before a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 6;

interface Press {
  readonly startX: number;
  readonly startY: number;
  lastX: number;
  lastY: number;
  isDrag: boolean;
}

/** Drag to pan, scroll to zoom at the pointer, press and release to click. */
export function bindPointerInput(
  input: Phaser.Input.InputPlugin,
  camera: CameraController,
  onClick: (screenX: number, screenY: number) => void,
): void {
  let press: Press | undefined;

  input.on(
    Phaser.Input.Events.POINTER_DOWN,
    ({ x, y }: Phaser.Input.Pointer) => {
      press = { startX: x, startY: y, lastX: x, lastY: y, isDrag: false };
    },
  );

  input.on(
    Phaser.Input.Events.POINTER_MOVE,
    ({ x, y, isDown }: Phaser.Input.Pointer) => {
      if (!press || !isDown) return;
      const distance = Math.hypot(x - press.startX, y - press.startY);
      if (distance >= DRAG_THRESHOLD) press.isDrag = true;
      if (!press.isDrag) return;
      camera.pan(press.lastX - x, press.lastY - y);
      press.lastX = x;
      press.lastY = y;
    },
  );

  input.on(
    Phaser.Input.Events.POINTER_UP,
    ({ x, y, button }: Phaser.Input.Pointer) => {
      const isClick = press && !press.isDrag && button === 0;
      press = undefined;
      if (isClick) onClick(x, y);
    },
  );

  input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, () => {
    press = undefined;
  });

  input.on(
    Phaser.Input.Events.POINTER_WHEEL,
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
