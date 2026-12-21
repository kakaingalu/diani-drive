import { describe, expect, it } from 'vitest';
import { InputState, KEY_BINDINGS } from '../src/core/input';

describe('key mapping', () => {
  it('maps WASD and arrows to the same actions', () => {
    expect(KEY_BINDINGS['KeyW']).toBe('accelerate');
    expect(KEY_BINDINGS['ArrowUp']).toBe('accelerate');
    expect(KEY_BINDINGS['KeyA']).toBe('steerLeft');
    expect(KEY_BINDINGS['ArrowLeft']).toBe('steerLeft');
  });

  it('ignores unbound keys', () => {
    const s = new InputState();
    s.press('KeyQ');
    expect(s.isHeld('accelerate')).toBe(false);
  });
});

describe('held state', () => {
  it('is held while the key is down and released on key up', () => {
    const s = new InputState();
    s.press('KeyW');
    expect(s.isHeld('accelerate')).toBe(true);
    s.release('KeyW');
    expect(s.isHeld('accelerate')).toBe(false);
  });

  it('clears everything on releaseAll (window blur)', () => {
    const s = new InputState();
    s.press('KeyW');
    s.press('Space');
    s.releaseAll();
    expect(s.isHeld('accelerate')).toBe(false);
    expect(s.isHeld('handbrake')).toBe(false);
  });

  it('builds the steering axis from held keys', () => {
    const s = new InputState();
    expect(s.steerTarget()).toBe(0);
    s.press('KeyD');
    expect(s.steerTarget()).toBe(1);
    s.press('KeyA');
    expect(s.steerTarget()).toBe(0);
    s.release('KeyD');
    expect(s.steerTarget()).toBe(-1);
  });
});

describe('one-shot presses', () => {
  it('reports a press once, not while held, until endStep', () => {
    const s = new InputState();
    s.press('KeyR');
    expect(s.wasPressed('restart')).toBe(true);
    s.endStep();
    s.press('KeyR'); // key repeat while held
    expect(s.wasPressed('restart')).toBe(false);
  });
});

describe('blocking', () => {
  it('ignores all input while a menu is open', () => {
    const s = new InputState();
    s.setBlocked(true);
    s.press('KeyW');
    expect(s.isHeld('accelerate')).toBe(false);
    expect(s.steerTarget()).toBe(0);
  });
});
