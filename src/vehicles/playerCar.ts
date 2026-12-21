// The player's car as a pure controller: state, physics, push-out and halt. No Babylon here,
// so the run rules can be tested in Node. The mesh lives in playerCarView.ts.
import { CONTROLS, type CarSpec } from '../core/settings';
import { clamp } from '../utils/math';
import {
  createVehicleState,
  stepVehicle,
  type DriveInput,
  type VehicleState,
} from './vehiclePhysics';

export interface Controls {
  readonly throttle: number;
  readonly brake: boolean;
  readonly handbrake: boolean;
  readonly steerTarget: number;
}

export const NO_CONTROLS: Controls = {
  throttle: 0,
  brake: false,
  handbrake: false,
  steerTarget: 0,
};

// Reads held keys into physics input. Steering uses sensitivity (D-037).
export function toDriveInput(controls: Controls): DriveInput {
  return {
    throttle: controls.throttle,
    brake: controls.brake,
    handbrake: controls.handbrake,
    steerTarget: clamp(controls.steerTarget * CONTROLS.steerSensitivity, -1, 1),
  };
}

export class PlayerCarController {
  private state: VehicleState;

  constructor(
    private readonly spec: CarSpec,
    startX: number,
    startZ: number,
    startHeading = 0,
  ) {
    this.state = createVehicleState(startX, startZ, startHeading);
  }

  get snapshot(): VehicleState {
    return this.state;
  }

  get kmh(): number {
    return Math.abs(this.state.speed) * 3.6;
  }

  update(controls: Controls, dt: number): void {
    this.state = stepVehicle(
      this.state,
      toDriveInput(controls),
      this.spec,
      dt,
      CONTROLS.steerEaseSeconds,
    );
  }

  // Moves the car out of an overlap. Used for scrapes so the car does not stay inside a box.
  nudge(dx: number, dz: number): void {
    this.state = { ...this.state, x: this.state.x + dx, z: this.state.z + dz };
  }

  // Scales forward speed (a scrape costs speed; see COLLISION.scrapeSpeedRetained).
  scaleSpeed(factor: number): void {
    this.state = { ...this.state, speed: this.state.speed * factor };
  }

  // Stops the car dead (hard hit, run over).
  halt(): void {
    this.state = { ...this.state, speed: 0 };
  }

  reset(startX: number, startZ: number, startHeading = 0): void {
    this.state = createVehicleState(startX, startZ, startHeading);
  }
}
