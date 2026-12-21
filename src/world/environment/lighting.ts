// Sun light, the one ambient light, and soft cascaded shadows (environment.md, PERFORMANCE.md).
// Tuning values come from settings.ts (ENVIRONMENT). Per-frame updates reuse objects: no new allocations.
import {
  CascadedShadowGenerator,
  Color3,
  DirectionalLight,
  HemisphericLight,
  Mesh,
  Scene,
  ShadowGenerator,
  Vector3,
} from '@babylonjs/core';
import type { QualityPreset } from '../../core/quality';
import { ENVIRONMENT } from '../../core/settings';
import type { SunState } from './sun';
import { ambientLevel } from './ambient';

const FILTER: Record<'low' | 'medium' | 'high', number> = {
  low: ShadowGenerator.QUALITY_LOW,
  medium: ShadowGenerator.QUALITY_MEDIUM,
  high: ShadowGenerator.QUALITY_HIGH,
};

export class SunRig {
  readonly light: DirectionalLight;
  readonly ambient: HemisphericLight;
  private readonly shadows: CascadedShadowGenerator;
  private readonly direction = new Vector3();
  private readonly diffuse = new Color3();
  private readonly ambientColour = new Color3();

  constructor(scene: Scene, preset: QualityPreset) {
    this.light = new DirectionalLight('sun', new Vector3(0, -1, 0), scene);
    this.ambient = new HemisphericLight('ambient', new Vector3(0, 1, 0), scene);
    this.shadows = new CascadedShadowGenerator(preset.shadowMapSize, this.light);
    this.shadows.numCascades = preset.cascades;
    this.shadows.shadowMaxZ = ENVIRONMENT.shadows.distanceM;
    this.shadows.autoCalcDepthBounds = true;
    // Soft edges: percentage-closer filtering. Without it Babylon draws hard, stepped shadows.
    this.shadows.usePercentageCloserFiltering = true;
    this.shadows.filteringQuality = FILTER[ENVIRONMENT.shadows.filterQuality];
  }

  addCaster(mesh: Mesh): void {
    this.shadows.addShadowCaster(mesh);
  }

  addReceiver(mesh: Mesh): void {
    mesh.receiveShadows = true;
  }

  update(state: SunState): void {
    const d = state.lightDirection;
    this.light.direction = this.direction.copyFromFloats(d.x, d.y, d.z);
    this.light.diffuse = this.diffuse.copyFromFloats(
      state.colour[0],
      state.colour[1],
      state.colour[2],
    );
    this.light.intensity = state.intensity;

    const amb = ambientLevel(state.progress);
    this.ambient.intensity = amb.intensity;
    this.ambient.diffuse = this.ambientColour.copyFromFloats(
      amb.colour[0],
      amb.colour[1],
      amb.colour[2],
    );
  }
}
