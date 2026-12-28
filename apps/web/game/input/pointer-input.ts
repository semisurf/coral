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

/** Where two fingers are together, and how far apart. */
interface Pinch {
  readonly x: number;
  readonly y: number;
  readonly distance: number;
}

function getPinch(input: Phaser.Input.InputPlugin): Pinch | undefined {
  const { pointer1: a, pointer2: b } = input;
  if (!a?.isDown || !b?.isDown) return undefined;
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    distance: Math.max(Math.hypot(a.x - b.x, a.y - b.y), 1),
  };
}

/**
 * Drag to pan, scroll or pinch to zoom at the pointer, press and release to
 * click.
 */
export function bindPointerInput(
  input: Phaser.Input.InputPlugin,
  camera: CameraController,
  onClick: (screenX: number, screenY: number) => void,
): void {
  let press: Press | undefined;
  let pinch: Pinch | undefined;
  // Phaser follows only one finger by default.
  input.addPointer(1);

  input.on(
    Phaser.Input.Events.POINTER_DOWN,
    ({ x, y }: Phaser.Input.Pointer) => {
      pinch = getPinch(input);
      if (pinch) {
        press = undefined;
        return;
      }
      press = { startX: x, startY: y, lastX: x, lastY: y, isDrag: false };
    },
  );

  input.on(
    Phaser.Input.Events.POINTER_MOVE,
    ({ x, y, isDown }: Phaser.Input.Pointer) => {
      const nextPinch = pinch && getPinch(input);
      if (pinch && nextPinch) {
        camera.pan(pinch.x - nextPinch.x, pinch.y - nextPinch.y);
        const factor = nextPinch.distance / pinch.distance;
        camera.zoomBy(factor, nextPinch.x, nextPinch.y);
        pinch = nextPinch;
        return;
      }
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
      pinch = undefined;
      if (isClick) onClick(x, y);
    },
  );

  input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, () => {
    press = undefined;
    pinch = undefined;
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
