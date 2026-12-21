// M1 world: flat grey ground and sky so the car has something to drive on.
// Real Diani layout arrives in M3 (road-and-map.md).
import {
  Color3,
  Color4,
  HemisphericLight,
  MeshBuilder,
  StandardMaterial,
  Scene,
  Vector3,
} from '@babylonjs/core';

export function createFlatWorld(scene: Scene): void {
  scene.clearColor = new Color4(0.62, 0.7, 0.8, 1);

  const light = new HemisphericLight('sky', new Vector3(0, 1, 0), scene);
  light.intensity = 1.1;

  const ground = MeshBuilder.CreateGround('ground', { width: 2000, height: 2000 }, scene);
  const mat = new StandardMaterial('groundMat', scene);
  mat.diffuseColor = new Color3(0.55, 0.55, 0.55);
  mat.specularColor = new Color3(0, 0, 0);
  // Same Babylon typing quirk as playerCar.ts; the assignment is correct at runtime.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment
  ground.material = mat;
}
