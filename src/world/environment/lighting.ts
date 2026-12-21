// Sun light, ambient light and cascaded soft shadows (environment.md, PERFORMANCE.md).
import {
  CascadedShadowGenerator,
  Color3,
  DirectionalLight,
  HemisphericLight,
  Mesh,
  Scene,
  Vector3,
} from '@babylonjs/core';
import type { QualityPreset } from '../../core/quality';
import type { SunState } from './sun';

// Shadows reach 150 m from the camera (environment.md starting values).
const SHADOW_DISTANCE_M = 150;

export class SunRig {
  readonly light: DirectionalLight;
  readonly ambient: HemisphericLight;
  private readonly shadows: CascadedShadowGenerator;

  constructor(scene: Scene, preset: QualityPreset) {
    this.light = new DirectionalLight('sun', new Vector3(0, -1, 0), scene);
    this.ambient = new HemisphericLight('ambient', new Vector3(0, 1, 0), scene);
    this.shadows = new CascadedShadowGenerator(preset.shadowMapSize, this.light);
    this.shadows.numCascades = preset.cascades;
    this.shadows.shadowMaxZ = SHADOW_DISTANCE_M;
    this.shadows.autoCalcDepthBounds = true;
  }

  addCaster(mesh: Mesh): void {
    this.shadows.addShadowCaster(mesh);
  }

  addReceiver(mesh: Mesh): void {
    mesh.receiveShadows = true;
  }

  update(state: SunState): void {
    const d = state.lightDirection;
    this.light.direction = new Vector3(d.x, d.y, d.z);
    this.light.diffuse = new Color3(state.colour[0], state.colour[1], state.colour[2]);
    this.light.intensity = state.intensity;
    // Ambient keeps the shadows from going black (VISUAL_STYLE.md) and cools a little at dusk.
    this.ambient.intensity = 0.45 + 0.25 * (1 - state.progress);
    this.ambient.diffuse = new Color3(0.9, 0.92, 1 - 0.2 * state.progress);
  }
}
