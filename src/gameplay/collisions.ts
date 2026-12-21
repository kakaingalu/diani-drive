// Oriented-box overlap (SAT) on the road plane (collisions-and-scoring.md).
// Pure: no Babylon. Units: metres and radians.
import { COLLISION } from '../core/settings';

export interface Box {
  readonly x: number;
  readonly z: number;
  readonly heading: number; // forward is (sin h, cos h)
  readonly halfWidth: number;
  readonly halfLength: number;
}

export interface Overlap {
  readonly overlapping: boolean;
  // Displacement that moves box a clear of box b along the axis of least overlap.
  readonly push: { readonly x: number; readonly z: number };
}

const NO_OVERLAP: Overlap = { overlapping: false, push: { x: 0, z: 0 } };

function forward(h: number): { x: number; z: number } {
  return { x: Math.sin(h), z: Math.cos(h) };
}

function right(h: number): { x: number; z: number } {
  return { x: Math.cos(h), z: -Math.sin(h) };
}

function dot(a: { x: number; z: number }, b: { x: number; z: number }): number {
  return a.x * b.x + a.z * b.z;
}

// Half-extent of a box projected onto an axis.
function radiusOn(box: Box, axis: { x: number; z: number }): number {
  return (
    box.halfLength * Math.abs(dot(axis, forward(box.heading))) +
    box.halfWidth * Math.abs(dot(axis, right(box.heading)))
  );
}

export function boxOverlap(a: Box, b: Box): Overlap {
  const axes = [forward(a.heading), right(a.heading), forward(b.heading), right(b.heading)];
  const delta = { x: b.x - a.x, z: b.z - a.z };

  let minOverlap = Number.POSITIVE_INFINITY;
  let bestAxis = axes[0] ?? { x: 0, z: 1 };
  let bestSign = 1;

  for (const axis of axes) {
    const s = dot(axis, delta);
    const overlap = radiusOn(a, axis) + radiusOn(b, axis) - Math.abs(s);
    if (overlap <= 0) return NO_OVERLAP; // a separating axis exists
    if (overlap < minOverlap) {
      minOverlap = overlap;
      bestAxis = axis;
      bestSign = s >= 0 ? 1 : -1;
    }
  }

  // b lies on the +axis side of a when bestSign is 1, so a moves along -axis.
  return {
    overlapping: true,
    push: { x: -bestSign * bestAxis.x * minOverlap, z: -bestSign * bestAxis.z * minOverlap },
  };
}

export type ContactKind = 'scrape' | 'hard';

// 15 km/h and over is a hard hit; under 15 is a scrape (contact table).
export function classifyContact(impactKmh: number): ContactKind {
  return impactKmh >= COLLISION.hardHitKmh ? 'hard' : 'scrape';
}

export function withinCheckRadius(ax: number, az: number, bx: number, bz: number): boolean {
  const dx = bx - ax;
  const dz = bz - az;
  return dx * dx + dz * dz <= COLLISION.checkRadiusM * COLLISION.checkRadiusM;
}
