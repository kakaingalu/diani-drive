// Checkpoint gates (collisions-and-scoring.md, D-023). A gate is a line across the road.
// A gate counts when the car crosses that line from the front, moving forward along the route.
// Crossing from behind (reverse) does not count, and a gate counts only once per run.
import { leftNormal, type Point, type Route } from './route';

export interface Gate {
  readonly id: number;
  readonly x: number; // centre of the line
  readonly z: number;
  readonly tx: number; // unit travel direction at the gate
  readonly tz: number;
  readonly halfWidthM: number;
}

// The gate line is perpendicular to travel. Crossing = the signed distance along travel goes from
// negative to non-negative, the car moves forward, and it is inside the width of the line.
export function gateCrossed(gate: Gate, prev: Point, cur: Point): boolean {
  const along = (p: Point): number => (p.x - gate.x) * gate.tx + (p.z - gate.z) * gate.tz;
  const normal = leftNormal(Math.atan2(gate.tx, gate.tz));
  const across = (p: Point): number => (p.x - gate.x) * normal.x + (p.z - gate.z) * normal.z;

  const crossedForward = along(prev) < 0 && along(cur) >= 0;
  const movingForward = (cur.x - prev.x) * gate.tx + (cur.z - prev.z) * gate.tz > 0;
  return crossedForward && movingForward && Math.abs(across(cur)) <= gate.halfWidthM;
}

// Straight gates along +z, used by the flat test road.
export function buildGates(count: number, spacingM: number, halfWidthM: number, x: number): Gate[] {
  const gates: Gate[] = [];
  for (let i = 0; i < count; i++) {
    gates.push({ id: i, x, z: spacingM * (i + 1), tx: 0, tz: 1, halfWidthM });
  }
  return gates;
}

// Gates along a route at equal spacing, centred on the route line. Only gates that fit are made.
export function gatesOnRoute(
  route: Route,
  count: number,
  spacingM: number,
  halfWidthM: number,
): Gate[] {
  const gates: Gate[] = [];
  for (let i = 0; i < count; i++) {
    const s = spacingM * (i + 1);
    if (s > route.length) break;
    const here = route.pointAt(s);
    gates.push({
      id: i,
      x: here.x,
      z: here.z,
      tx: Math.sin(here.heading),
      tz: Math.cos(here.heading),
      halfWidthM,
    });
  }
  return gates;
}
