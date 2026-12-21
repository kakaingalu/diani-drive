import { describe, expect, it } from 'vitest';
import { Route } from '../src/gameplay/route';

describe('route', () => {
  const bent = new Route([
    { x: 0, z: 0 },
    { x: 0, z: 100 },
    { x: 100, z: 200 },
  ]);

  it('measures its total arc length', () => {
    expect(bent.length).toBeCloseTo(100 + Math.hypot(100, 100), 6);
  });

  it('gives the position and heading at an arc length', () => {
    const p = bent.pointAt(50);
    expect(p.z).toBeCloseTo(50, 6);
    expect(p.heading).toBeCloseTo(0, 6); // straight north
    const q = bent.pointAt(100 + 70);
    expect(q.heading).toBeCloseTo(Math.PI / 4, 6); // north-east
  });

  it('clamps arc lengths to the route ends', () => {
    expect(bent.pointAt(-10).z).toBeCloseTo(0, 6);
    expect(bent.pointAt(1e6).x).toBeCloseTo(100, 6);
  });

  it('projects a point back to the nearest arc length', () => {
    const proj = bent.project(3, 50);
    expect(proj.s).toBeCloseTo(50, 6);
    expect(proj.distance).toBeCloseTo(3, 6);
  });

  it('rejects a route with fewer than two points', () => {
    expect(() => new Route([{ x: 0, z: 0 }])).toThrow();
  });
});
