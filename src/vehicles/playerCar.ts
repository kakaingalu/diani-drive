// The player's car: a placeholder box for M1 (T-M1-03). Model comes in M5.
import { Color3, MeshBuilder, Scene, StandardMaterial, Mesh } from '@babylonjs/core';
import { CONTROLS, type CarSpec } from '../core/settings';
import type { InputState } from '../core/input';
import { clamp } from '../utils/math';
import {
  createVehicleState,
  stepVehicle,
  type DriveInput,
  type VehicleState,
} from './vehiclePhysics';

// Reads held actions into the physics input. Steering uses sensitivity (D-037).
export function driveInputFrom(input: InputState): DriveInput {
  return {
    throttle: input.isHeld('accelerate') ? 1 : 0,
    brake: input.isHeld('brake'),
    handbrake: input.isHeld('handbrake'),
    steerTarget: clamp(input.steerTarget() * CONTROLS.steerSensitivity, -1, 1),
  };
}

export class PlayerCar {
  readonly mesh: Mesh;
  private state: VehicleState = createVehicleState();

  constructor(
    scene: Scene,
    private readonly spec: CarSpec,
  ) {
    this.mesh = MeshBuilder.CreateBox(
      `player-${spec.id}`,
      { width: spec.widthM, height: spec.heightM, depth: spec.lengthM },
      scene,
    );
    // Box sits on the ground: its centre is half its height up.
    this.mesh.position.y = spec.heightM / 2;
    const mat = new StandardMaterial(`player-${spec.id}-mat`, scene);
    mat.diffuseColor = new Color3(0.82, 0.82, 0.8);
    // Babylon's Material typings do not match class identity; the assignment is correct at runtime.
    // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment
    this.mesh.material = mat;
    this.sync();
  }

  get snapshot(): VehicleState {
    return this.state;
  }

  update(input: DriveInput, dt: number): void {
    this.state = stepVehicle(this.state, input, this.spec, dt, CONTROLS.steerEaseSeconds);
    this.sync();
  }

  private sync(): void {
    this.mesh.position.x = this.state.x;
    this.mesh.position.z = this.state.z;
    this.mesh.position.y = this.spec.heightM / 2;
    this.mesh.rotation.y = this.state.heading;
  }
}
