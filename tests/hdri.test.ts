import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { assetUrl } from '../src/core/assets';
import { ENVIRONMENT } from '../src/core/settings';

// The game file must exist where the ID table points, and be a Radiance HDR file.
describe('sky HDRI file', () => {
  const path = 'public/hdri/evening_1k.hdr';

  it('is present at the path the asset ID resolves to', () => {
    expect(existsSync(path)).toBe(true);
    expect(assetUrl(ENVIRONMENT.sky.hdriAssetId)).toMatch(/hdri\/evening_1k\.hdr$/);
  });

  it('starts with the Radiance header and has a 1024 by 512 equirectangular size', () => {
    const head = readFileSync(path).subarray(0, 200).toString('latin1');
    expect(head.startsWith('#?RADIANCE')).toBe(true);
    expect(head).toContain('-Y 512 +X 1024');
  });
});
