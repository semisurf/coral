import * as Phaser from "phaser";
import type { CameraController } from "../camera/camera-controller";

const PAN_PIXELS_PER_SECOND = 600;
const ZOOM_RATE_PER_SECOND = 1.5;

/**
 * Arrow keys or WASD pan, plus and minus zoom.
 * Returns a function to call every frame.
 */
export function createKeyboardInput(
  keyboard: Phaser.Input.Keyboard.KeyboardPlugin,
  camera: CameraController,
): (deltaMs: number) => void {
  const codes = Phaser.Input.Keyboard.KeyCodes;
  // Do not capture, so browser shortcuts and other controls keep working.
  const add = (...keyCodes: number[]) =>
    keyCodes.map((code) => keyboard.addKey(code, false));

  const left = add(codes.LEFT, codes.A);
  const right = add(codes.RIGHT, codes.D);
  const up = add(codes.UP, codes.W);
  const down = add(codes.DOWN, codes.S);
  const zoomIn = add(codes.PLUS, codes.NUMPAD_ADD);
  const zoomOut = add(codes.MINUS, codes.NUMPAD_SUBTRACT);

  // Ctrl, Alt and Cmd combinations belong to the browser.
  const isHeld = (keys: Phaser.Input.Keyboard.Key[]) =>
    keys.some(
      (key) => key.isDown && !key.ctrlKey && !key.altKey && !key.metaKey,
    );
  const axis = (
    negative: Phaser.Input.Keyboard.Key[],
    positive: Phaser.Input.Keyboard.Key[],
  ) => Number(isHeld(positive)) - Number(isHeld(negative));

  return (deltaMs) => {
    const seconds = deltaMs / 1000;
    const x = axis(left, right);
    const y = axis(up, down);
    if (x !== 0 || y !== 0) {
      const distance = (PAN_PIXELS_PER_SECOND * seconds) / Math.hypot(x, y);
      camera.pan(x * distance, y * distance);
    }

    const zoom = axis(zoomOut, zoomIn);
    if (zoom !== 0) {
      camera.zoomBy(Math.exp(zoom * ZOOM_RATE_PER_SECOND * seconds));
    }
  };
}
