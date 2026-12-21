// Ambient (sky) light level over the run (environment.md). Pure: no Babylon, so it is testable.
// This is the only hemispheric light. It keeps shadows from going black and cools a little at dusk.
import { ENVIRONMENT } from '../../core/settings';
import { clamp, lerp } from '../../utils/math';

export interface AmbientLevel {
  readonly intensity: number;
  readonly colour: readonly [number, number, number];
}

// progress: 0 at the run start, 1 at sunset.
export function ambientLevel(progress: number): AmbientLevel {
  const p = clamp(progress, 0, 1);
  const a = ENVIRONMENT.ambient;
  return {
    intensity: lerp(a.dayIntensity, a.duskIntensity, p),
    colour: [a.colour[0], a.colour[1], a.colour[2] - a.duskBlueDrop * p],
  };
}
