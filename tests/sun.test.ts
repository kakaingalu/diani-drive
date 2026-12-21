import { describe, expect, it } from 'vitest';
import { RUN } from '../src/core/settings';
import { SUN, sunElevationDeg, sunState } from '../src/world/environment/sun';

describe('sun path over the run clock', () => {
  it('starts at 25 degrees and sets at 0 when the clock runs out', () => {
    expect(sunElevationDeg(RUN.clockS)).toBeCloseTo(25, 6);
    expect(sunElevationDeg(0)).toBeCloseTo(0, 6);
  });

  it('is halfway at half the clock', () => {
    expect(sunElevationDeg(RUN.clockS / 2)).toBeCloseTo(12.5, 6);
  });

  it('sets in the west-south-west, not over the sea (D-027)', () => {
    const s = sunState(25);
    expect(s.towardSun.x).toBeLessThan(0); // west
    expect(s.towardSun.z).toBeLessThan(0); // south
    expect(Math.abs(s.towardSun.x)).toBeGreaterThan(Math.abs(s.towardSun.z));
  });

  it('keeps the sun vector unit length at every point', () => {
    for (const el of [0, 5, 12.5, 25]) {
      const v = sunState(el).towardSun;
      expect(Math.hypot(v.x, v.y, v.z)).toBeCloseTo(1, 6);
    }
  });

  it('points the light opposite to the sun, so shadows fall away from it', () => {
    const s = sunState(20);
    expect(s.lightDirection.x).toBeCloseTo(-s.towardSun.x, 9);
    expect(s.lightDirection.y).toBeCloseTo(-s.towardSun.y, 9);
  });

  it('warms and dims as the sun sets', () => {
    const start = sunState(25);
    const end = sunState(0);
    expect(end.colour[2]).toBeLessThan(start.colour[2]); // less blue
    expect(end.intensity).toBeCloseTo(SUN.intensityEnd, 6);
    expect(start.intensity).toBeCloseTo(SUN.intensityStart, 6);
  });

  it('uses the fixed azimuth from the spec', () => {
    expect(SUN.azimuthDeg).toBe(245);
  });
});
