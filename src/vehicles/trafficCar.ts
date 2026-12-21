// Traffic cars and boda-bodas (traffic.md). A car is placed by its arc length `s` along the route,
// its direction, and its lateral offset to the left of travel. Pure, no Babylon.
import { ROAD, TRAFFIC } from '../core/settings';
import type { Route } from '../gameplay/route';
import { leftNormal } from '../gameplay/route';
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
  dir: 1 | -1; // +1 travels with the route, -1 against it (the oncoming lane)
  s: number; // arc length along the route
  lateral: number; // metres to the left of the route line, for this car's travel direction
  speedMs: number; // magnitude
  targetMs: number;
  braking: boolean;
  paletteIndex: number;
  lateralTargetM: number; // boda only
  laneHoldS: number; // boda only: time until it picks a new lateral target
  // World pose, written by placeOnRoute each step.
  x: number;
  z: number;
  heading: number;
}

export function createSlot(slot: number, pool: Pool): TrafficCar {
  return {
    slot,
    pool,
    active: false,
    kind: pool === 'boda' ? 'boda' : 'hatch',
    dir: 1,
    s: 0,
    lateral: ROAD.laneOffsetM,
    speedMs: 0,
    targetMs: 0,
    braking: false,
    paletteIndex: 0,
    lateralTargetM: ROAD.laneOffsetM,
    laneHoldS: 0,
    x: 0,
    z: 0,
    heading: 0,
  };
}

export function halfExtents(car: TrafficCar): { halfWidth: number; halfLength: number } {
  const spec = KIND_SPECS[car.kind];
  return { halfWidth: spec.widthM / 2, halfLength: spec.lengthM / 2 };
}

// Works out the world position and heading from the route, direction and lateral offset.
// The oncoming car travels the route backwards, so its left is the route's right.
export function placeOnRoute(car: TrafficCar, route: Route): void {
  const pose = route.pointAt(car.s);
  const travel = pose.heading + (car.dir === 1 ? 0 : Math.PI);
  const left = leftNormal(travel);
  car.x = pose.x + left.x * car.lateral;
  car.z = pose.z + left.z * car.lateral;
  car.heading = travel;
}

// One car step. The leader is the nearest car ahead in the same lane and direction, or null.
export function stepCar(car: TrafficCar, leader: TrafficCar | null, dt: number): void {
  let desired = car.targetMs;
  if (leader) {
    const between = Math.abs(leader.s - car.s);
    const gap = between - (KIND_SPECS[leader.kind].lengthM + KIND_SPECS[car.kind].lengthM) / 2;
    // Hold at least minGapM. Within 10 m of that, match the leader and back off.
    const followed = leader.speedMs + (gap - TRAFFIC.minGapM) * TRAFFIC.followGain;
    if (gap < TRAFFIC.minGapM + 10) desired = Math.min(desired, Math.max(0, followed));
    if (gap < TRAFFIC.minGapM) desired = Math.min(desired, Math.max(0, leader.speedMs - 2));
  }
  const next = approach(
    car.speedMs,
    desired,
    desired > car.speedMs ? TRAFFIC.accelMs2 * dt : TRAFFIC.brakeMs2 * dt,
  );
  car.braking = next < car.speedMs - 1e-6;
  car.speedMs = clamp(next, 0, kmhToMs(160));
  car.s += car.dir * car.speedMs * dt;
}

// Boda-bodas: keep to the left, change lateral target every few seconds, filter between lanes.
export function stepBoda(car: TrafficCar, rng: () => number, dt: number): void {
  car.speedMs = approach(car.speedMs, car.targetMs, TRAFFIC.bodaAccelMs2 * dt);
  car.braking = false;
  car.laneHoldS -= dt;
  if (car.laneHoldS <= 0) {
    const [lo, hi] = TRAFFIC.bodaBandM;
    car.lateralTargetM = lo + (hi - lo) * rng();
    const [holdLo, holdHi] = TRAFFIC.bodaLaneHoldS;
    car.laneHoldS = holdLo + (holdHi - holdLo) * rng();
  }
  car.lateral = approach(car.lateral, car.lateralTargetM, TRAFFIC.bodaLateralMs * dt);
  car.s += car.dir * car.speedMs * dt;
}
