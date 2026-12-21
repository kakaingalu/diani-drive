// M2 world: flat ground, a two-lane test road, and checkpoint gate markers.
// Real Diani layout arrives in M3 (road-and-map.md).
import {
  Color3,
  Color4,
  HemisphericLight,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';
import { ROAD } from '../core/settings';
import type { Gate } from '../gameplay/checkpoints';

function solid(scene: Scene, name: string, rgb: [number, number, number]): StandardMaterial {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = new Color3(rgb[0], rgb[1], rgb[2]);
  mat.specularColor = new Color3(0, 0, 0);
  return mat;
}

export function createWorld(scene: Scene, gates: readonly Gate[]): void {
  scene.clearColor = new Color4(0.62, 0.7, 0.8, 1);

  const light = new HemisphericLight('sky', new Vector3(0, 1, 0), scene);
  light.intensity = 1.1;

  const ground = MeshBuilder.CreateGround('ground', { width: 2000, height: 2000 }, scene);
  ground.material = solid(scene, 'groundMat', [0.55, 0.55, 0.55]);

  // Tarmac strip, raised a hair above the ground to avoid flicker.
  const roadLength = ROAD.lengthM;
  const road = MeshBuilder.CreateGround(
    'road',
    { width: ROAD.halfWidthM * 2, height: roadLength },
    scene,
  );
  road.position = new Vector3(0, 0.02, ROAD.startZ + roadLength / 2);
  road.material = solid(scene, 'tarmac', [0.23, 0.24, 0.25]);

  // Centre line: one solid line for M2. Dashes come with the real road in M3.
  const centre = MeshBuilder.CreateBox(
    'centre',
    { width: 0.12, height: 0.03, depth: roadLength },
    scene,
  );
  centre.position = new Vector3(0, 0.05, ROAD.startZ + roadLength / 2);
  centre.material = solid(scene, 'centreLine', [0.9, 0.9, 0.86]);

  // Gate markers: a thin bar across the road at each checkpoint.
  gates.forEach((gate, i) => {
    const bar = MeshBuilder.CreateBox(
      `gate-${i}`,
      { width: gate.halfWidthM * 2, height: 0.1, depth: 0.4 },
      scene,
    );
    bar.position = new Vector3(gate.x, 0.3, gate.z);
    bar.material = solid(scene, `gate-mat-${i}`, [0.96, 0.7, 0.51]);
  });
}
