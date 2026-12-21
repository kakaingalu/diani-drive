// Checkpoint gates (collisions-and-scoring.md, D-023). A gate counts when the car crosses its
// line from the front, moving forward. Crossing from behind (reverse) does not count.
export interface Gate {
  readonly id: number;
  readonly x: number;
  readonly z: number; // the gate line lies across the road at this z
  readonly halfWidthM: number;
}

export interface Point {
  readonly x: number;
  readonly z: number;
}

// The run route travels in +z. A crossing counts when the car moves from the front side
// (z below the line) to the far side (z at or above it), and stays inside the gate width.
export function gateCrossed(gate: Gate, prev: Point, cur: Point): boolean {
  const crossedForward = prev.z < gate.z && cur.z >= gate.z;
  const inWidth = Math.abs(cur.x - gate.x) <= gate.halfWidthM;
  return crossedForward && inWidth;
}

export function buildGates(count: number, spacingM: number, halfWidthM: number, x: number): Gate[] {
  const gates: Gate[] = [];
  for (let i = 0; i < count; i++) {
    gates.push({ id: i, x, z: spacingM * (i + 1), halfWidthM });
  }
  return gates;
}
