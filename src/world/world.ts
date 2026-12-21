// World meshes: ground, road strips from the route data, and checkpoint gate markers.
// M3: roads come from the OSM extract (roads.ts). Junction rounding and dashes come later.
import {
  Color3,
  Color4,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';
import type { Gate } from '../gameplay/checkpoints';
import type { Point } from '../gameplay/route';
import type { RoadPiece } from './map/roads';

const COLOURS = {
  ground: [0.61, 0.6, 0.36], // dry grass #9C9A5C (VISUAL_STYLE.md)
  tarmac: [0.23, 0.24, 0.25], // #3A3D40
  murram: [0.65, 0.35, 0.23], // #A65A3A
  centre: [0.9, 0.9, 0.86],
  gate: [0.96, 0.7, 0.51], // #F4B183
} as const;

function material(
  scene: Scene,
  name: string,
  rgb: readonly [number, number, number],
): StandardMaterial {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = new Color3(rgb[0], rgb[1], rgb[2]);
  mat.specularColor = new Color3(0, 0, 0);
  mat.backFaceCulling = false;
  return mat;
}

// A flat strip of `widthM` along a polyline at height y.
function strip(
  scene: Scene,
  name: string,
  pts: readonly Point[],
  widthM: number,
  y: number,
  mat: StandardMaterial,
): Mesh | null {
  if (pts.length < 2) return null;
  const left: Vector3[] = [];
  const right: Vector3[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)] ?? p;
    const b = pts[Math.min(pts.length - 1, i + 1)] ?? p;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz) || 1;
    // Left normal of the direction (dx, dz) is (-dz, dx) / len, matching leftNormal() in route.ts.
    const nx = (-dz / len) * (widthM / 2);
    const nz = (dx / len) * (widthM / 2);
    left.push(new Vector3(p.x + nx, y, p.z + nz));
    right.push(new Vector3(p.x - nx, y, p.z - nz));
  });
  const mesh = MeshBuilder.CreateRibbon(name, { pathArray: [left, right] }, scene);
  mesh.material = mat;
  return mesh;
}

// Returns the meshes that receive shadows (ground and roads).
export function createWorld(
  scene: Scene,
  roads: readonly RoadPiece[],
  gates: readonly Gate[],
): Mesh[] {
  const receivers: Mesh[] = [];
  scene.clearColor = new Color4(0.62, 0.7, 0.8, 1);

  const light = new HemisphericLight('sky', new Vector3(0, 1, 0), scene);
  light.intensity = 1.1;

  const ground = MeshBuilder.CreateGround('ground', { width: 6000, height: 6000 }, scene);
  ground.material = material(scene, 'groundMat', COLOURS.ground);
  ground.receiveShadows = true;
  receivers.push(ground);

  const tarmac = material(scene, 'tarmac', COLOURS.tarmac);
  const murram = material(scene, 'murram', COLOURS.murram);
  const centre = material(scene, 'centreLine', COLOURS.centre);

  roads.forEach((road, i) => {
    const mat = road.kind === 'murram' ? murram : tarmac;
    const y = road.kind === 'murram' ? 0.03 : 0.02;
    const surface = strip(scene, `road-${i}`, road.points, road.widthM, y, mat);
    if (surface) receivers.push(surface);
    if (road.kind === 'tarmac' && road.widthM >= 6) {
      // Solid centre line on the wider tarmac roads. Dashes come with the junction work.
      strip(scene, `centre-${i}`, road.points, 0.12, 0.05, centre);
    }
  });

  gates.forEach((gate, i) => {
    const bar = MeshBuilder.CreateBox(`gate-${i}`, { width: 8.4, height: 0.1, depth: 0.4 }, scene);
    bar.position = new Vector3(gate.x, 0.3, gate.z);
    bar.rotation.y = Math.atan2(gate.tx, gate.tz) + Math.PI / 2;
    bar.material = material(scene, `gate-mat-${i}`, COLOURS.gate);
  });
  return receivers;
}
