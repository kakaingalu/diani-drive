// Beach, sea and foam along the east side of the route (environment.md, VISUAL_STYLE.md).
// PLACEHOLDER: the shoreline is a fixed offset from the road. The real coastline needs OSM
// coastline data (not in the current extract). Replace SHORE_OFFSET_M when it is added.
import { Color3, MeshBuilder, Mesh, PBRMaterial, Scene, Vector3 } from '@babylonjs/core';
import type { Point, Route } from '../../gameplay/route';

const SHORE_OFFSET_M = 140; // road centre to shoreline, east (placeholder)
const BEACH_START_M = 8; // sand starts this far from the road centre
const SHALLOW_END_M = 420;
const SEA_END_M = 1800;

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

function ribbon(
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

function pbr(scene: Scene, name: string, colour: Color3, roughness: number): PBRMaterial {
  const mat = new PBRMaterial(name, scene);
  mat.albedoColor = colour;
  mat.metallic = 0;
  mat.roughness = roughness;
  mat.backFaceCulling = false;
  return mat;
}

export function createCoast(scene: Scene, route: Route): void {
  const pts = route.points;
  const beachMat = pbr(scene, 'sand', new Color3(0.9, 0.84, 0.72), 0.9); // #E6D7B8
  const shallowMat = pbr(scene, 'sea-shallow', new Color3(0.12, 0.54, 0.55), 0.08); // #1F8A8C
  const deepMat = pbr(scene, 'sea-deep', new Color3(0.05, 0.3, 0.39), 0.05); // #0E4D64
  const foamMat = pbr(scene, 'foam', new Color3(0.95, 0.95, 0.92), 0.6);

  const roadEdge = eastOffset(pts, BEACH_START_M);
  const shore = eastOffset(pts, SHORE_OFFSET_M);
  const shallow = eastOffset(pts, SHALLOW_END_M);
  const sea = eastOffset(pts, SEA_END_M);

  ribbon(scene, 'beach', roadEdge, shore, 0.04, beachMat);
  ribbon(scene, 'sea-shallow', shore, shallow, 0.02, shallowMat);
  ribbon(scene, 'sea-deep', shallow, sea, 0.02, deepMat);
  // A thin foam line along the shore.
  ribbon(scene, 'foam', shore, eastOffset(pts, SHORE_OFFSET_M + 1.5), 0.06, foamMat);
}
