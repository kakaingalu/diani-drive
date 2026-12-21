import { describe, expect, it } from 'vitest';
import { statsRequested } from '../src/ui/statsOverlay';

describe('stats overlay switch', () => {
  it('is on only for ?stats=1', () => {
    expect(statsRequested('?stats=1')).toBe(true);
    expect(statsRequested('?stats=0')).toBe(false);
    expect(statsRequested('')).toBe(false);
    expect(statsRequested('?other=1&stats=1')).toBe(true);
  });
});
