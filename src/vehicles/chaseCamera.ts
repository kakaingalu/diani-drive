// Chase camera (T-M1-04). Follows behind the car with smoothing. Other views come later (C key).
import { FreeCamera, Scene, Vector3 } from '@babylonjs/core';
import { CHASE_CAMERA } from '../core/settings';
import type { VehicleState } from './vehiclePhysics';

export class ChaseCamera {
  readonly camera: FreeCamera;
  private initialised = false;

  constructor(scene: Scene) {
    this.camera = new FreeCamera('chase', new Vector3(0, 3, -8), scene);
    this.camera.minZ = 0.3;
    this.camera.maxZ = 2000;
    // Remove the default FreeCamera inputs so WASD and arrows only drive the car.
    this.camera.inputs.clear();
  }

  update(car: VehicleState, dt: number): void {
    const fx = Math.sin(car.heading);
    const fz = Math.cos(car.heading);
    const target = new Vector3(
      car.x - fx * CHASE_CAMERA.distanceM,
      CHASE_CAMERA.heightM,
      car.z - fz * CHASE_CAMERA.distanceM,
    );

    if (!this.initialised) {
      this.camera.position.copyFrom(target);
      this.initialised = true;
    } else {
      // Frame-rate independent smoothing.
      const t = 1 - Math.exp(-CHASE_CAMERA.followLerpPerSecond * dt);
      this.camera.position = Vector3.Lerp(this.camera.position, target, t);
    }

    this.camera.setTarget(
      new Vector3(car.x + fx * CHASE_CAMERA.lookAheadM, 1, car.z + fz * CHASE_CAMERA.lookAheadM),
    );
  }
}
