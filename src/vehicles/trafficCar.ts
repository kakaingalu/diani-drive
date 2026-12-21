// Traffic cars and boda-bodas: data and per-step movement (traffic.md). Pure, no Babylon.
import { TRAFFIC } from '../core/settings';
import { approach, clamp, kmhToMs } from '../utils/math';

export type VehicleKind = 'hatch' | 'pickup' | 'matatu' | 'boda';

export interface KindSpec {
  readonly widthM: number;
  readonly lengthM: number;
  readonly heightM: number;
}

// Placeholder sizes (metres). Real models replace these in M5.
export const KIND_SPECS: Readonly<Record<VehicleKind, KindSpec>> = {
  hatch: { widthM: 1.7, lengthM: 4.0, heightM: 1.5 },
  pickup: { widthM: 1.9, lengthM: 5.3, heightM: 1.8 },
  matatu: { widthM: 2.1, lengthM: 5.5, heightM: 2.2 },
  boda: { widthM: 0.8, lengthM: 2.0, heightM: 1.4 },
};

export type Pool = 'car' | 'boda';

export interface TrafficCar {
  readonly slot: number; // stable index into the pool; visuals use it
  readonly pool: Pool;
  active: boolean;
  kind: VehicleKind;
  x: number;
  z: number;
  dir: 1 | -1; // +1 travels +z (forward lane), -1 travels -z (oncoming)
  speedMs: number; // magnitude
  targetMs: number;
  braking: boolean;
  paletteIndex: number;
  lateralTargetX: number; // boda only
  laneHoldS: number; // boda only: time until it picks a new lateral target
}

export function createSlot(slot: number, pool: Pool): TrafficCar {
  return {
    slot,
    pool,
    active: false,
    kind: pool === 'boda' ? 'boda' : 'hatch',
    x: 0,
    z: 0,
    dir: 1,
    speedMs: 0,
    targetMs: 0,
    braking: false,
    paletteIndex: 0,
    lateralTargetX: 0,
    laneHoldS: 0,
  };
}

export function headingOf(dir: 1 | -1): number {
  return dir === 1 ? 0 : Math.PI;
}

export function halfExtents(car: TrafficCar): { halfWidth: number; halfLength: number } {
  const spec = KIND_SPECS[car.kind];
  return { halfWidth: spec.widthM / 2, halfLength: spec.lengthM / 2 };
}

// One cars step. The leader is the nearest car ahead in the same lane, or null.
// Returns the nothing; mutates the car in place (pooled objects are reused).
export function stepCar(car: TrafficCar, leader: TrafficCar | null, dt: number): void {
  let desired = car.targetMs;
  if (leader) {
    const gap =
      Math.abs(leader.z - car.z) -
      (KIND_SPECS[leader.kind].lengthM + KIND_SPECS[car.kind].lengthM) / 2;
    // Hold at least minGapM. Within 10 m of that, match the leader and back off.
    const leaderMs = leader.speedMs;
    const followed = leaderMs + (gap - TRAFFIC.minGapM) * TRAFFIC.followGain;
    if (gap < TRAFFIC.minGapM + 10) desired = Math.min(desired, Math.max(0, followed));
    if (gap < TRAFFIC.minGapM) desired = Math.min(desired, Math.max(0, leaderMs - 2));
  }
  const accel = TRAFFIC.accelMs2;
  const brake = TRAFFIC.brakeMs2;
  const next = approach(car.speedMs, desired, desired > car.speedMs ? accel * dt : brake * dt);
  car.braking = next < car.speedMs - 1e-6;
  car.speedMs = clamp(next, 0, kmhToMs(160));
  car.z += car.dir * car.speedMs * dt;
}

// Boda-bodas: keep to the left, change lateral target every few seconds, filter between lanes.
export function stepBoda(car: TrafficCar, rng: () => number, dt: number): void {
  car.speedMs = approach(car.speedMs, car.targetMs, TRAFFIC.bodaAccelMs2 * dt);
  car.braking = false;
  car.laneHoldS -= dt;
  if (car.laneHoldS <= 0) {
    const [lo, hi] = TRAFFIC.bodaBandM;
    const offset = lo + (hi - lo) * rng();
    car.lateralTargetX = -car.dir * offset; // dir +1: left is -x; dir -1: left is +x
    car.laneHoldS =
      TRAFFIC.bodaLaneHoldS[0] + (TRAFFIC.bodaLaneHoldS[1] - TRAFFIC.bodaLaneHoldS[0]) * rng();
  }
  car.x = approach(car.x, car.lateralTargetX, TRAFFIC.bodaLateralMs * dt);
  car.z += car.dir * car.speedMs * dt;
}
