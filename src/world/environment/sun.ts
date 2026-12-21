// Sun path over the run clock (environment.md, D-024, D-027). Pure: no Babylon.
// Elevation falls linearly from 25 degrees at the start to 0 at sunset (the clock reaching zero).
// Azimuth is fixed at 245 degrees (west-south-west over the land), so shadows fall east (D-027).
import { RUN } from '../../core/settings';
import { clamp, lerp } from '../../utils/math';

export const SUN = {
  startElevationDeg: 25,
  endElevationDeg: 0,
  azimuthDeg: 245, // from north, clockwise
  warmWhite: [1, 0.96, 0.88] as const,
  orange: [1, 0.55, 0.25] as const,
  intensityStart: 1.0,
  intensityEnd: 0.35,
} as const;

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface SunState {
  readonly elevationDeg: number;
  readonly towardSun: Vec3; // unit vector from the ground to the sun
  readonly lightDirection: Vec3; // direction light travels (the negative of towardSun)
  readonly colour: readonly [number, number, number];
  readonly intensity: number;
  readonly progress: number; // 0 at the start of the run, 1 at sunset
}

export function sunElevationDeg(clockS: number, totalS: number = RUN.clockS): number {
  const progress = clamp(1 - clockS / totalS, 0, 1);
  return lerp(SUN.startElevationDeg, SUN.endElevationDeg, progress);
}

export function sunState(elevationDeg: number): SunState {
  const el = (clamp(elevationDeg, 0, 90) * Math.PI) / 180;
  const az = (SUN.azimuthDeg * Math.PI) / 180;
  // Babylon axes: x east, z north, y up. Azimuth is measured clockwise from north.
  const towardSun: Vec3 = {
    x: Math.sin(az) * Math.cos(el),
    y: Math.sin(el),
    z: Math.cos(az) * Math.cos(el),
  };
  const progress = clamp(1 - elevationDeg / SUN.startElevationDeg, 0, 1);
  const colour: [number, number, number] = [
    lerp(SUN.warmWhite[0], SUN.orange[0], progress),
    lerp(SUN.warmWhite[1], SUN.orange[1], progress),
    lerp(SUN.warmWhite[2], SUN.orange[2], progress),
  ];
  return {
    elevationDeg,
    towardSun,
    lightDirection: { x: -towardSun.x, y: -towardSun.y, z: -towardSun.z },
    colour,
    intensity: lerp(SUN.intensityStart, SUN.intensityEnd, progress),
    progress,
  };
}
