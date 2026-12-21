import { describe, expect, it } from 'vitest';
import { PRESETS } from '../src/core/quality';

// The table in docs/PERFORMANCE.md (Quality presets).
describe('quality presets match PERFORMANCE.md', () => {
  it('Low: no AO, no bloom, shadow map 1024, 2 cascades', () => {
    expect(PRESETS.low).toMatchObject({
      shadowMapSize: 1024,
      cascades: 2,
      bloom: false,
      ao: false,
    });
  });

  it('Medium: bloom, shadow map 2048, 3 cascades, no AO', () => {
    expect(PRESETS.medium).toMatchObject({
      shadowMapSize: 2048,
      cascades: 3,
      bloom: true,
      ao: false,
    });
  });

  it('High: AO, bloom, shadow map 2048, 4 cascades', () => {
    expect(PRESETS.high).toMatchObject({ shadowMapSize: 2048, cascades: 4, bloom: true, ao: true });
  });
});
