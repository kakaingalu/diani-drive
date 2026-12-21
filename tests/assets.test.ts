import { describe, expect, it } from 'vitest';
import { assetUrl } from '../src/core/assets';

describe('asset lookup by ID', () => {
  it('resolves the HDRI ID to its file under the base path', () => {
    expect(assetUrl('hdri-evening-1k')).toMatch(/hdri\/evening_1k\.hdr$/);
  });

  it('throws on an unknown ID rather than guessing a path', () => {
    expect(() => assetUrl('no-such-asset')).toThrow(/Unknown asset id/);
  });
});
