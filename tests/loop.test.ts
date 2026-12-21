import { describe, expect, it } from 'vitest';
import { FixedStepLoop } from '../src/core/loop';

describe('FixedStepLoop', () => {
  it('runs whole 60 Hz steps for a 1/30 s frame', () => {
    const calls: number[] = [];
    const loop = new FixedStepLoop((dt) => calls.push(dt), 60, 0.1, 5);
    expect(loop.advance(1 / 30)).toBe(2);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toBeCloseTo(1 / 60, 9);
  });

  it('clamps a huge frame gap (tab switch) to maxFrameDt', () => {
    let steps = 0;
    const loop = new FixedStepLoop(() => steps++, 60, 0.1, 100);
    loop.advance(30);
    expect(steps).toBe(6); // 0.1 s at 60 Hz
  });

  it('drops the backlog when the step cap is hit', () => {
    let steps = 0;
    const loop = new FixedStepLoop(() => steps++, 60, 0.5, 5);
    loop.advance(0.5);
    expect(steps).toBe(5);
    expect(loop.advance(0)).toBe(0);
  });
});
