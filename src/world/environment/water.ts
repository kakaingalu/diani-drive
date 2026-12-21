// Sea and foam along the east side of the route (environment.md, VISUAL_STYLE.md).
// Turquoise near the shore, deep blue further out, a thin foam line at the shore.
// Reflections of the sky need the HDRI (T-M4-00). Until then the sea is a plain PBR surface.
// Shore position comes from settings.ts (ENVIRONMENT.sea). The beach is in coast.ts.
import { Color3, Mesh, Scene } from '@babylonjs/core';
import type { Route } from '../../gameplay/route';
import { ENVIRONMENT } from '../../core/settings';
import { eastOffset, pbr, ribbon } from './coast';

// Returns the sea meshes. They are not shadow receivers: they sit low and out of the shadow zone.
export function createSea(scene: Scene, route: Route): Mesh[] {
  const s = ENVIRONMENT.sea;
  const pts = route.points;
  const shallowMat = pbr(scene, 'sea-shallow', new Color3(...s.shallow), 0.08);
  const deepMat = pbr(scene, 'sea-deep', new Color3(...s.deep), 0.05);
  const foamMat = pbr(scene, 'foam', new Color3(...s.foam), 0.6);

  const shore = eastOffset(pts, s.shoreOffsetM);
  const shallow = eastOffset(pts, s.shallowEndM);
  const sea = eastOffset(pts, s.seaEndM);
  const foamEdge = eastOffset(pts, s.shoreOffsetM + s.foamWidthM);

  return [
    ribbon(scene, 'sea-shallow', shore, shallow, 0.02, shallowMat),
    ribbon(scene, 'sea-deep', shallow, sea, 0.02, deepMat),
    ribbon(scene, 'foam', shore, foamEdge, 0.06, foamMat),
  ];
}
