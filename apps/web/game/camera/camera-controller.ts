import type * as Phaser from "phaser";
import type { WorldPoint } from "../types/position";

export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 2.5;

type Camera = Pick<
  Phaser.Cameras.Scene2D.Camera,
  "width" | "height" | "setZoom" | "centerOn"
>;

/** Pans and zooms a camera while keeping its centre inside allowed limits. */
export class CameraController {
  private center: WorldPoint;
  private zoom = 1;

  constructor(
    private readonly camera: Camera,
    start: WorldPoint,
    private readonly clampCenter: (point: WorldPoint) => WorldPoint,
  ) {
    this.center = clampCenter(start);
    this.apply();
  }

  /** Moves the view by a distance in screen pixels. */
  pan(screenX: number, screenY: number): void {
    this.center = this.clampCenter({
      x: this.center.x + screenX / this.zoom,
      y: this.center.y + screenY / this.zoom,
    });
    this.apply();
  }

  /** Multiplies the zoom, keeping the world under the screen point in place. */
  zoomBy(factor: number, screenX?: number, screenY?: number): void {
    const { width, height } = this.camera;
    const offsetX = (screenX ?? width / 2) - width / 2;
    const offsetY = (screenY ?? height / 2) - height / 2;
    const nextZoom = Math.min(Math.max(this.zoom * factor, MIN_ZOOM), MAX_ZOOM);

    this.center = this.clampCenter({
      x: this.center.x + offsetX / this.zoom - offsetX / nextZoom,
      y: this.center.y + offsetY / this.zoom - offsetY / nextZoom,
    });
    this.zoom = nextZoom;
    this.apply();
  }

  /** Reapplies the view, for example after the canvas is resized. */
  apply = (): void => {
    this.camera.setZoom(this.zoom);
    this.camera.centerOn(this.center.x, this.center.y);
  };
}
