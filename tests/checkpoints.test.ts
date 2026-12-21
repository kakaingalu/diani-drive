// Route gates (T-M3-06, T-M3-08): front crossing counts, back does not, off-road does not.
import { describe, expect, it } from 'vitest';
import { gateCrossed, gatesOnRoute, type Gate } from '../src/gameplay/checkpoints';
import { Route, leftNormal } from '../src/gameplay/route';

// A route that bends: north 1000 m, then north-east.
const bent = new Route([
  { x: 0, z: 0 },
  { x: 0, z: 1000 },
  { x: 500, z: 1500 },
]);

describe('gates on a bent route', () => {
  const gates = gatesOnRoute(bent, 1, 1250, 4.2);
  const gate: Gate | undefined = gates.at(0);

  it('places a gate on the route line at its arc length', () => {
    expect(gate).toBeDefined();
    if (!gate) return;
    const pose = bent.pointAt(1250);
    expect(gate.x).toBeCloseTo(pose.x, 6);
    expect(gate.z).toBeCloseTo(pose.z, 6);
  });

  it('counts a crossing from the front', () => {
    if (!gate) return;
    const prev = bent.pointAt(1248);
    const cur = bent.pointAt(1252);
    expect(gateCrossed(gate, prev, cur)).toBe(true);
  });

  it('does not count a crossing from behind (reverse)', () => {
    if (!gate) return;
    expect(gateCrossed(gate, bent.pointAt(1252), bent.pointAt(1248))).toBe(false);
  });

  it('does not count a car that crosses well to the side of the road', () => {
    if (!gate) return;
    const side = leftNormal(bent.pointAt(1250).heading);
    const offset = (s: number, m: number) => {
      const p = bent.pointAt(s);
      return { x: p.x + side.x * m, z: p.z + side.z * m };
    };
    expect(gateCrossed(gate, offset(1248, 10), offset(1252, 10))).toBe(false);
  });
});

describe('gate placement', () => {
  it('makes only the gates that fit on a short route', () => {
    const short = Route.straight(1200);
    expect(gatesOnRoute(short, 6, 500, 4.2)).toHaveLength(2);
  });
});
