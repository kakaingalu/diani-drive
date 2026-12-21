export const KMH_PER_MS = 3.6;

export function kmhToMs(kmh: number): number {
  return kmh / KMH_PER_MS;
}

export function msToKmh(ms: number): number {
  return ms * KMH_PER_MS;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

// Moves `current` toward `target` by at most `maxDelta`.
export function approach(current: number, target: number, maxDelta: number): number {
  if (current < target) return Math.min(current + maxDelta, target);
  return Math.max(current - maxDelta, target);
}
