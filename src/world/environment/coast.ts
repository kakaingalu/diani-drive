// Beach along the east side of the route (environment.md, VISUAL_STYLE.md). The sea is in water.ts.
// PLACEHOLDER: the shoreline is a fixed offset from the road. The real coastline needs OSM
// coastline data (not in the current extract). Replace shoreOffsetM in settings.ts when it is added.
import { Color3, MeshBuilder, Mesh, PBRMaterial, Scene, Vector3 } from '@babylonjs/core';
import type { Point, Route } from '../../gameplay/route';
import { ENVIRONMENT } from '../../core/settings';

// Offsets a polyline toward the east (+x) by `d` metres. Uses the normal that points east.
export function eastOffset(points: readonly Point[], d: number): Vector3[] {
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)] ?? p;
    const b = points[Math.min(points.length - 1, i + 1)] ?? p;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    // Left normal is (-dz, dx) / len. Flip it if it points west.
    let nx = -dz / len;
    let nz = dx / len;
    if (nx < 0) {
      nx = -nx;
      nz = -nz;
    }
    return new Vector3(p.x + nx * d, 0, p.z + nz * d);
  });
}

// A flat ribbon between two polylines at height y. Shared with water.ts.
export function ribbon(
  scene: Scene,
  name: string,
  a: Vector3[],
  b: Vector3[],
  y: number,
  mat: PBRMaterial,
): Mesh {
  const lift = (pts: Vector3[]): Vector3[] => pts.map((v) => new Vector3(v.x, y, v.z));
  const mesh = MeshBuilder.CreateRibbon(name, { pathArray: [lift(a), lift(b)] }, scene);
  mesh.material = mat;
  return mesh;
}

// A non-metal PBR surface. Shared with water.ts.
export function pbr(scene: Scene, name: string, colour: Color3, roughness: number): PBRMaterial {
  const mat = new PBRMaterial(name, scene);
  mat.albedoColor = colour;
  mat.metallic = 0;
  mat.roughness = roughness;
  mat.backFaceCulling = false;
  return mat;
}

// Returns the beach meshes, which receive shadows.
export function createCoast(scene: Scene, route: Route): Mesh[] {
  const s = ENVIRONMENT.sea;
  const [r, g, b] = s.sand;
  const sand = pbr(scene, 'sand', new Color3(r, g, b), 0.9);
  const roadEdge = eastOffset(route.points, s.beachStartM);
  const shore = eastOffset(route.points, s.shoreOffsetM);
  return [ribbon(scene, 'beach', roadEdge, shore, 0.04, sand)];
}
