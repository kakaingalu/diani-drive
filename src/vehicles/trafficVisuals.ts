// Babylon meshes for the traffic pool. One body and one tail-light mesh per slot, created once.
import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, Vector3 } from '@babylonjs/core';
import { KIND_SPECS, type TrafficCar } from './trafficCar';

const PALETTE = [
  new Color3(0.92, 0.9, 0.86), // whitewash
  new Color3(0.6, 0.63, 0.66), // silver
  new Color3(0.55, 0.23, 0.17), // dusty red
  new Color3(0.2, 0.22, 0.24), // dark grey
  new Color3(0.75, 0.6, 0.2), // ochre
  new Color3(0.2, 0.42, 0.3), // dark green
];

export class TrafficView {
  private readonly bodies: Mesh[] = [];
  private readonly lights: Mesh[] = [];
  private readonly bodyMats: StandardMaterial[] = [];
  private readonly bodaMat: StandardMaterial;
  private readonly lightOn: StandardMaterial;
  private readonly lightOff: StandardMaterial;

  constructor(scene: Scene, slots: readonly TrafficCar[]) {
    PALETTE.forEach((colour, i) => {
      const mat = new StandardMaterial(`traffic-body-${i}`, scene);
      mat.diffuseColor = colour;
      this.bodyMats.push(mat);
    });
    this.bodaMat = new StandardMaterial('traffic-boda', scene);
    this.bodaMat.diffuseColor = new Color3(0.15, 0.15, 0.16);

    this.lightOn = new StandardMaterial('tail-on', scene);
    this.lightOn.emissiveColor = new Color3(1, 0.1, 0.05);
    this.lightOn.diffuseColor = new Color3(0.4, 0, 0);
    this.lightOff = new StandardMaterial('tail-off', scene);
    this.lightOff.diffuseColor = new Color3(0.25, 0.02, 0.02);

    for (const slot of slots) {
      const body = MeshBuilder.CreateBox(`traffic-${slot.slot}`, { size: 1 }, scene);
      body.setEnabled(false);
      const light = MeshBuilder.CreateBox(`tail-${slot.slot}`, { size: 1 }, scene);
      light.setEnabled(false);
      this.bodies.push(body);
      this.lights.push(light);
    }
  }

  // Body meshes, for shadow casting.
  get bodyMeshes(): readonly Mesh[] {
    return this.bodies;
  }

  sync(slots: readonly TrafficCar[]): void {
    slots.forEach((car, i) => {
      const body = this.bodies[i];
      const light = this.lights[i];
      body.setEnabled(car.active);
      light.setEnabled(car.active);
      if (!car.active) return;

      const spec = KIND_SPECS[car.kind];
      const h = car.heading;
      body.scaling = new Vector3(spec.widthM, spec.heightM, spec.lengthM);
      body.position = new Vector3(car.x, spec.heightM / 2, car.z);
      body.rotation.y = h;
      // Boda-bodas are dark; cars and matatus take a palette colour.
      body.material =
        car.pool === 'boda' ? this.bodaMat : this.bodyMats[car.paletteIndex % PALETTE.length];

      // Tail lights sit just behind the rear face, facing the way the car is moving.
      const rear = spec.lengthM / 2 + 0.03;
      light.scaling = new Vector3(spec.widthM * 0.8, 0.15, 0.05);
      light.position = new Vector3(
        car.x - Math.sin(h) * rear,
        spec.heightM * 0.6,
        car.z - Math.cos(h) * rear,
      );
      light.rotation.y = h;
      light.material = car.braking ? this.lightOn : this.lightOff;
    });
  }
}
