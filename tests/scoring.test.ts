import { describe, expect, it } from 'vitest';
import {
  CleanDrivingTimer,
  checkpointPoints,
  distanceDisplay,
  scrapePoints,
} from '../src/gameplay/scoring';

describe('checkpoint points', () => {
  it('gives 100 plus 5 per whole second left', () => {
    expect(checkpointPoints(120)).toBe(100 + 5 * 120);
    expect(checkpointPoints(0)).toBe(100);
  });

  it('counts whole seconds only', () => {
    expect(checkpointPoints(10.9)).toBe(100 + 5 * 10);
  });

  it('never gives negative time bonus', () => {
    expect(checkpointPoints(-3)).toBe(100);
  });
});

describe('scrape penalty', () => {
  it('is -20 points', () => {
    expect(scrapePoints()).toBe(-20);
  });
});

describe('clean driving', () => {
  it('earns 1 point per full second with no hits', () => {
    const timer = new CleanDrivingTimer();
    let total = 0;
    for (let i = 0; i < 60 * 5; i++) total += timer.tick(1 / 60);
    expect(total).toBe(5);
  });

  it('a hit resets the partial second', () => {
    const timer = new CleanDrivingTimer();
    timer.tick(0.9);
    timer.reset();
    expect(timer.tick(0.2)).toBe(0);
  });
});

describe('distance display', () => {
  it('shows 1 point per 10 m, rounded down', () => {
    expect(distanceDisplay(0)).toBe(0);
    expect(distanceDisplay(129)).toBe(12);
    expect(distanceDisplay(-5)).toBe(0);
  });
});
