// A route is a polyline on the road plane with arc-length positions (s, metres from the start).
// Pure: no Babylon. Traffic, checkpoints and the start point all read positions from here.
import { clamp } from '../utils/math';

export interface Point {
  readonly x: number;
  readonly z: number;
}

export interface Pose extends Point {
  readonly heading: number; // radians; forward is (sin h, cos h)
}

export interface Projection {
  readonly s: number; // arc length of the nearest point on the route
  readonly distance: number; // how far the query point is from the route
}

// Left of travel for a heading: forward (sin h, cos h), so left is (-cos h, sin h).
export function leftNormal(heading: number): Point {
  return { x: -Math.cos(heading), z: Math.sin(heading) };
}

export class Route {
  readonly length: number;
  private readonly cumulative: number[];

  constructor(readonly points: readonly Point[]) {
    if (points.length < 2) throw new Error('a route needs at least two points');
    this.cumulative = [0];
    for (let i = 1; i < points.length; i++) {
      const a: Point | undefined = points.at(i - 1);
      const b: Point | undefined = points.at(i);
      if (!a || !b) throw new Error('route point missing');
      const prev = this.cumulative[i - 1] ?? 0;
      this.cumulative.push(prev + Math.hypot(b.x - a.x, b.z - a.z));
    }
    this.length = this.cumulative[this.cumulative.length - 1] ?? 0;
  }

  static straight(lengthM: number, x = 0): Route {
    return new Route([
      { x, z: 0 },
      { x, z: lengthM },
    ]);
  }

  // Position and heading at arc length s, clamped to the route ends.
  pointAt(s: number): Pose {
    const d = clamp(s, 0, this.length);
    let lo = 0;
    let hi = this.points.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((this.cumulative[mid] ?? 0) <= d) lo = mid;
      else hi = mid - 1;
    }
    const a: Point | undefined = this.points.at(lo);
    const b: Point | undefined = this.points.at(lo + 1);
    if (!a || !b) throw new Error('route lookup out of range');
    const start = this.cumulative[lo] ?? 0;
    const segLen = (this.cumulative[lo + 1] ?? 0) - start;
    const t = segLen > 0 ? (d - start) / segLen : 0;
    return {
      x: a.x + (b.x - a.x) * t,
      z: a.z + (b.z - a.z) * t,
      heading: Math.atan2(b.x - a.x, b.z - a.z),
    };
  }

  // Nearest point on the route to (x, z). Linear scan; the route is a few thousand points at most.
  project(x: number, z: number): Projection {
    let best: Projection = { s: 0, distance: Number.POSITIVE_INFINITY };
    for (let i = 0; i < this.points.length - 1; i++) {
      const a: Point | undefined = this.points.at(i);
      const b: Point | undefined = this.points.at(i + 1);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len2 = dx * dx + dz * dz;
      const t = len2 > 0 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / len2, 0, 1) : 0;
      const px = a.x + dx * t;
      const pz = a.z + dz * t;
      const distance = Math.hypot(x - px, z - pz);
      if (distance < best.distance) {
        const start = this.cumulative[i] ?? 0;
        best = { s: start + Math.sqrt(len2) * t, distance };
      }
    }
    return best;
  }
}
