// Babylon mesh for the player's car. M1 placeholder box (model arrives in M5).
import { Color3, MeshBuilder, Scene, StandardMaterial, Mesh } from '@babylonjs/core';
import type { CarSpec } from '../core/settings';
import type { VehicleState } from './vehiclePhysics';

export class PlayerCarView {
  readonly mesh: Mesh;

  constructor(
    scene: Scene,
    private readonly spec: CarSpec,
  ) {
    this.mesh = MeshBuilder.CreateBox(
      `player-${spec.id}`,
      { width: spec.widthM, height: spec.heightM, depth: spec.lengthM },
      scene,
    );
    const mat = new StandardMaterial(`player-${spec.id}-mat`, scene);
    mat.diffuseColor = new Color3(0.82, 0.82, 0.8);
    this.mesh.material = mat;
  }

  sync(state: VehicleState): void {
    this.mesh.position.x = state.x;
    this.mesh.position.z = state.z;
    this.mesh.position.y = this.spec.heightM / 2;
    this.mesh.rotation.y = state.heading;
  }
}
