// Straight-route gate crossings (the flat test road, and the M2 behaviour kept as a regression).
import { describe, expect, it } from 'vitest';
import { buildGates, gateCrossed, type Gate } from '../src/gameplay/checkpoints';

const gate: Gate = { id: 0, x: 0, z: 500, tx: 0, tz: 1, halfWidthM: 4.2 };

describe('straight gate crossing', () => {
  it('counts a crossing from the front', () => {
    expect(gateCrossed(gate, { x: -1.6, z: 499 }, { x: -1.6, z: 501 })).toBe(true);
  });

  it('does not count a crossing from behind (reverse)', () => {
    expect(gateCrossed(gate, { x: -1.6, z: 501 }, { x: -1.6, z: 499 })).toBe(false);
  });

  it('does not count a car that stays on one side', () => {
    expect(gateCrossed(gate, { x: 0, z: 490 }, { x: 0, z: 495 })).toBe(false);
    expect(gateCrossed(gate, { x: 0, z: 505 }, { x: 0, z: 510 })).toBe(false);
  });

  it('does not count a crossing outside the gate width', () => {
    expect(gateCrossed(gate, { x: -9, z: 499 }, { x: -9, z: 501 })).toBe(false);
  });

  it('counts a fast step that jumps over the line', () => {
    expect(gateCrossed(gate, { x: 0, z: 480 }, { x: 0, z: 520 })).toBe(true);
  });

  it('builds gates at the spacing from the start', () => {
    const gates = buildGates(6, 500, 4.2, 0);
    expect(gates.map((g) => g.z)).toEqual([500, 1000, 1500, 2000, 2500, 3000]);
  });
});
