import { describe, expect, it } from 'vitest';
import { ENVIRONMENT } from '../src/core/settings';
import { ambientLevel } from '../src/world/environment/ambient';

describe('ambient light over the run', () => {
  it('is at the day level at the start and the dusk level at sunset', () => {
    expect(ambientLevel(0).intensity).toBeCloseTo(ENVIRONMENT.ambient.dayIntensity, 6);
    expect(ambientLevel(1).intensity).toBeCloseTo(ENVIRONMENT.ambient.duskIntensity, 6);
  });

  it('keeps shadows from going black: ambient never falls to zero', () => {
    for (const p of [0, 0.5, 1]) expect(ambientLevel(p).intensity).toBeGreaterThan(0.4);
  });

  it('cools toward blue at dusk', () => {
    expect(ambientLevel(1).colour[2]).toBeLessThan(ambientLevel(0).colour[2]);
  });

  it('clamps progress outside 0 to 1', () => {
    expect(ambientLevel(-1).intensity).toBeCloseTo(ENVIRONMENT.ambient.dayIntensity, 6);
    expect(ambientLevel(2).intensity).toBeCloseTo(ENVIRONMENT.ambient.duskIntensity, 6);
  });
});
