// Pooled traffic on a route: fixed slots, reused, never created per spawn (PERFORMANCE.md).
// Spawns ahead of the player along the route, despawns behind, keeps a gap to the car in front.
import { ROAD, TRAFFIC } from '../core/settings';
import type { Route } from '../gameplay/route';
import type { Rng } from '../utils/random';
import { kmhToMs } from '../utils/math';
import {
  createSlot,
  placeOnRoute,
  stepBoda,
  stepCar,
  type TrafficCar,
  type VehicleKind,
} from './trafficCar';

const LANE_TOLERANCE_M = 0.5;

export class TrafficSystem {
  readonly cars: TrafficCar[];
  private spawnCooldown = 0;

  constructor(
    private rng: Rng,
    private readonly route: Route,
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
  // playerS is the player's arc length on the route.
  update(dt: number, playerS: number): void {
    for (const car of this.cars) {
      if (!car.active) continue;
      if (car.pool === 'boda') {
        stepBoda(car, () => this.rng.next(), dt);
      } else {
        stepCar(car, this.leaderOf(car), dt);
      }
      placeOnRoute(car, this.route);
      if (this.outOfRange(car, playerS)) car.active = false;
    }

    this.spawnCooldown -= dt;
    if (this.spawnCooldown <= 0) {
      this.spawnCooldown = TRAFFIC.spawnCooldownS;
      this.trySpawn(playerS);
    }
  }

  activeVehicles(): TrafficCar[] {
    return this.cars.filter((c) => c.active);
  }

  private outOfRange(car: TrafficCar, playerS: number): boolean {
    return (
      car.s < playerS - TRAFFIC.despawnBehindM ||
      car.s > playerS + TRAFFIC.despawnAheadM ||
      car.s < 0 ||
      car.s > this.route.length
    );
  }

  // Nearest car ahead of `car` in the same lane and direction. Boda-bodas do not lead anything.
  private leaderOf(car: TrafficCar): TrafficCar | null {
    let best: TrafficCar | null = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const other of this.cars) {
      if (!other.active || other === car || other.pool !== 'car') continue;
      if (other.dir !== car.dir || Math.abs(other.lateral - car.lateral) > LANE_TOLERANCE_M)
        continue;
      const ahead = (other.s - car.s) * car.dir;
      if (ahead > 0 && ahead < bestDistance) {
        bestDistance = ahead;
        best = other;
      }
    }
    return best;
  }

  private trySpawn(playerS: number): void {
    const freeCar = this.cars.find((c) => !c.active && c.pool === 'car');
    if (freeCar) this.spawnCar(freeCar, playerS);
    const freeBoda = this.cars.find((c) => !c.active && c.pool === 'boda');
    if (freeBoda && this.rng.chance(0.5)) this.spawnBoda(freeBoda, playerS);
  }

  private spawnCar(car: TrafficCar, playerS: number): void {
    const dir: 1 | -1 = this.rng.chance(0.5) ? 1 : -1;
    const s = playerS + this.rng.range(TRAFFIC.spawnAheadMinM, TRAFFIC.spawnAheadMaxM);
    if (s < 0 || s > this.route.length) return;
    if (!this.clear(s, dir)) return;

    const kind: VehicleKind = this.rng.chance(TRAFFIC.matatuShare)
      ? 'matatu'
      : this.rng.chance(0.5)
        ? 'hatch'
        : 'pickup';
    const [lo, hi] = kind === 'matatu' ? TRAFFIC.matatuSpeedKmh : TRAFFIC.carSpeedKmh;
    this.activate(car, kind, dir, s, ROAD.laneOffsetM, kmhToMs(this.rng.range(lo, hi)));
    car.paletteIndex = Math.floor(this.rng.next() * 6);
  }

  private spawnBoda(car: TrafficCar, playerS: number): void {
    const dir: 1 | -1 = this.rng.chance(0.5) ? 1 : -1;
    const s = playerS + this.rng.range(TRAFFIC.spawnAheadMinM, TRAFFIC.spawnAheadMaxM);
    if (s < 0 || s > this.route.length) return;
    const [lo, hi] = TRAFFIC.bodaSpeedKmh;
    const lateral = this.rng.range(TRAFFIC.bodaBandM[0], TRAFFIC.bodaBandM[1]);
    this.activate(car, 'boda', dir, s, lateral, kmhToMs(this.rng.range(lo, hi)));
    car.lateralTargetM = lateral;
    car.laneHoldS = 0;
  }

  private activate(
    car: TrafficCar,
    kind: VehicleKind,
    dir: 1 | -1,
    s: number,
    lateral: number,
    targetMs: number,
  ): void {
    car.active = true;
    car.kind = kind;
    car.dir = dir;
    car.s = s;
    car.lateral = lateral;
    car.targetMs = targetMs;
    car.speedMs = targetMs * 0.8;
    car.braking = false;
    placeOnRoute(car, this.route);
  }

  // True when no active car of the same direction and lane is too close to the spawn point.
  private clear(s: number, dir: 1 | -1): boolean {
    const need = TRAFFIC.minGapM + 10;
    for (const other of this.cars) {
      if (!other.active || other.pool !== 'car') continue;
      if (other.dir !== dir || Math.abs(other.lateral - ROAD.laneOffsetM) > LANE_TOLERANCE_M)
        continue;
      if (Math.abs(other.s - s) < need) return false;
    }
    return true;
  }
}
