import { describe, expect, it } from 'vitest';
import {
  boxOverlap,
  classifyContact,
  withinCheckRadius,
  type Box,
} from '../src/gameplay/collisions';

const car = (x: number, z: number, heading = 0): Box => ({
  x,
  z,
  heading,
  halfWidth: 0.95,
  halfLength: 2.65,
});

describe('oriented box overlap', () => {
  it('detects overlap of two boxes in the same place', () => {
    expect(boxOverlap(car(0, 0), car(0, 0)).overlapping).toBe(true);
  });

  it('reports no overlap when a gap separates the boxes', () => {
    expect(boxOverlap(car(0, 0), car(0, 6)).overlapping).toBe(false);
  });

  it('is symmetric: overlap(a, b) equals overlap(b, a)', () => {
    const a = car(0, 0, 0.3);
    const b = car(1.2, 4.5, -0.4);
    expect(boxOverlap(a, b).overlapping).toBe(boxOverlap(b, a).overlapping);
  });

  it('detects a rotated car clipping a side', () => {
    // A car turned 90 degrees, its long side across the other car's path.
    const turned = car(2.4, 0, Math.PI / 2);
    expect(boxOverlap(car(0, 0), turned).overlapping).toBe(true);
  });

  it('separates the moving box along the axis of least overlap', () => {
    const a = car(0, 0);
    const b = car(0, 4);
    const res = boxOverlap(a, b);
    expect(res.overlapping).toBe(true);
    // Pushing a by its reported push should clear the overlap.
    const moved = car(a.x + res.push.x, a.z + res.push.z);
    expect(boxOverlap(moved, b).overlapping).toBe(false);
  });

  it('pushes a away from b, not toward it', () => {
    const res = boxOverlap(car(0, 0), car(0, 4));
    expect(res.push.z).toBeLessThan(0);
  });
});

describe('contact threshold', () => {
  it('treats impacts under 15 km/h as a scrape', () => {
    expect(classifyContact(14.9)).toBe('scrape');
    expect(classifyContact(0)).toBe('scrape');
  });

  it('treats 15 km/h and over as a hard hit', () => {
    expect(classifyContact(15)).toBe('hard');
    expect(classifyContact(80)).toBe('hard');
  });
});

describe('check radius', () => {
  it('checks traffic within 20 m only', () => {
    expect(withinCheckRadius(0, 0, 0, 19.9)).toBe(true);
    expect(withinCheckRadius(0, 0, 0, 20.5)).toBe(false);
  });
});
