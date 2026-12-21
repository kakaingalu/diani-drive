// Pooled traffic: fixed slots, reused, never created per spawn (PERFORMANCE.md).
// Spawns ahead of the player, despawns behind it, keeps a gap to the car in front.
import { ROAD, TRAFFIC } from '../core/settings';
import type { Rng } from '../utils/random';
import { kmhToMs } from '../utils/math';
import { createSlot, stepBoda, stepCar, type TrafficCar, type VehicleKind } from './trafficCar';

export class TrafficSystem {
  readonly cars: TrafficCar[];
  private spawnCooldown = 0;

  constructor(
    private rng: Rng,
    carSlots: number,
    bodaSlots: number,
  ) {
    this.cars = [];
    for (let i = 0; i < carSlots; i++) this.cars.push(createSlot(i, 'car'));
    for (let i = 0; i < bodaSlots; i++) this.cars.push(createSlot(carSlots + i, 'boda'));
  }

  // Clears every slot and reseeds, so a restart plays the same traffic again.
  reset(rng: Rng): void {
    this.rng = rng;
    for (const car of this.cars) car.active = false;
    this.spawnCooldown = 0;
  }

  // Advances every active vehicle, despawns, and tries one spawn per cooldown.
  update(dt: number, playerZ: number): void {
    for (const car of this.cars) {
      if (!car.active) continue;
      if (car.pool === 'boda') {
        stepBoda(car, () => this.rng.next(), dt);
      } else {
        stepCar(car, this.leaderOf(car), dt);
      }
      if (car.z < playerZ - TRAFFIC.despawnBehindM || car.z > playerZ + TRAFFIC.despawnAheadM) {
        car.active = false;
      }
    }

    this.spawnCooldown -= dt;
    if (this.spawnCooldown <= 0) {
      this.spawnCooldown = TRAFFIC.spawnCooldownS;
      this.trySpawn(playerZ);
    }
  }

  activeVehicles(): TrafficCar[] {
    return this.cars.filter((c) => c.active);
  }

  // Nearest car ahead of `car` in the same lane and direction (boda-bodas do not lead anything).
  private leaderOf(car: TrafficCar): TrafficCar | null {
    let best: TrafficCar | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const other of this.cars) {
      if (!other.active || other === car || other.pool !== 'car') continue;
      if (other.dir !== car.dir || Math.abs(other.x - car.x) > 0.5) continue;
      const ahead = (other.z - car.z) * car.dir;
      if (ahead > 0 && ahead < bestDistance) {
        bestDistance = ahead;
        best = other;
      }
    }
    return best;
  }

  private trySpawn(playerZ: number): void {
    const freeCar = this.cars.find((c) => !c.active && c.pool === 'car');
    if (freeCar) this.spawnCar(freeCar, playerZ);
    const freeBoda = this.cars.find((c) => !c.active && c.pool === 'boda');
    if (freeBoda && this.rng.chance(0.5)) this.spawnBoda(freeBoda, playerZ);
  }

  private spawnCar(car: TrafficCar, playerZ: number): void {
    const dir: 1 | -1 = this.rng.chance(0.5) ? 1 : -1;
    const x = dir === 1 ? ROAD.forwardLaneX : ROAD.oncomingLaneX;
    const z = playerZ + this.rng.range(TRAFFIC.spawnAheadMinM, TRAFFIC.spawnAheadMaxM);
    if (!this.clear(x, z)) return;

    const kind: VehicleKind = this.rng.chance(TRAFFIC.matatuShare)
      ? 'matatu'
      : this.rng.chance(0.5)
        ? 'hatch'
        : 'pickup';
    const [lo, hi] = kind === 'matatu' ? TRAFFIC.matatuSpeedKmh : TRAFFIC.carSpeedKmh;
    this.activate(car, kind, dir, x, z, kmhToMs(this.rng.range(lo, hi)));
    car.paletteIndex = Math.floor(this.rng.next() * 6);
  }

  private spawnBoda(car: TrafficCar, playerZ: number): void {
    const dir: 1 | -1 = this.rng.chance(0.5) ? 1 : -1;
    const z = playerZ + this.rng.range(TRAFFIC.spawnAheadMinM, TRAFFIC.spawnAheadMaxM);
    const [lo, hi] = TRAFFIC.bodaSpeedKmh;
    const x = -dir * this.rng.range(TRAFFIC.bodaBandM[0], TRAFFIC.bodaBandM[1]);
    this.activate(car, 'boda', dir, x, z, kmhToMs(this.rng.range(lo, hi)));
    car.lateralTargetX = x;
    car.laneHoldS = 0;
  }

  private activate(
    car: TrafficCar,
    kind: VehicleKind,
    dir: 1 | -1,
    x: number,
    z: number,
    targetMs: number,
  ): void {
    car.active = true;
    car.kind = kind;
    car.dir = dir;
    car.x = x;
    car.z = z;
    car.targetMs = targetMs;
    car.speedMs = targetMs * 0.8;
    car.braking = false;
  }

  // True when no active car in the same lane is too close to the spawn point.
  private clear(x: number, z: number): boolean {
    for (const other of this.cars) {
      if (!other.active || other.pool !== 'car') continue;
      if (Math.abs(other.x - x) > 0.5) continue;
      const need = TRAFFIC.minGapM + 10;
      if (Math.abs(other.z - z) < need) return false;
    }
    return true;
  }
}
