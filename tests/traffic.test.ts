// Traffic on the route: spawning, despawning, car following and boda-bodas.
import { describe, expect, it } from 'vitest';
import { ROAD, TRAFFIC } from '../src/core/settings';
import { Route } from '../src/gameplay/route';
import type { TrafficCar } from '../src/vehicles/trafficCar';
import { createRng } from '../src/utils/random';
import { TrafficSystem } from '../src/vehicles/trafficSpawner';

const DT = 1 / 60;
const route = Route.straight(3400);

function firstActive(sys: TrafficSystem): TrafficCar {
  const list = sys.activeVehicles();
  expect(list.length).toBeGreaterThan(0);
  return list[0];
}

describe('traffic spawning', () => {
  it('spawns ahead of the player, inside the spawn band, in the left lane', () => {
    const sys = new TrafficSystem(createRng(1), route, 4, 0);
    sys.update(DT, 0);
    const first = firstActive(sys);
    expect(first.s).toBeGreaterThanOrEqual(TRAFFIC.spawnAheadMinM - 1);
    expect(first.s).toBeLessThanOrEqual(TRAFFIC.spawnAheadMaxM + 1);
    expect(first.lateral).toBe(ROAD.laneOffsetM);
  });

  it('never has more active cars than slots, and reuses the same objects', () => {
    const sys = new TrafficSystem(createRng(2), route, 4, 2);
    const before = sys.cars.slice();
    for (let i = 0; i < 60 * 30; i++) {
      sys.update(DT, 0);
      expect(sys.activeVehicles().length).toBeLessThanOrEqual(6);
    }
    before.forEach((car, i) => {
      expect(sys.cars[i]).toBe(car);
    });
  });

  it('fills the pool over time', () => {
    const sys = new TrafficSystem(createRng(3), route, 4, 0);
    for (let i = 0; i < 60 * 5; i++) sys.update(DT, 0);
    expect(sys.activeVehicles()).toHaveLength(4);
  });

  it('despawns cars more than 100 m behind the player', () => {
    const sys = new TrafficSystem(createRng(4), route, 1, 0);
    sys.update(DT, 0);
    const car = firstActive(sys);
    car.s = -TRAFFIC.despawnBehindM - 5;
    sys.update(DT, 0);
    expect(car.active).toBe(false);
  });

  it('despawns cars that fall far ahead, so the pool can refill', () => {
    const sys = new TrafficSystem(createRng(5), route, 1, 0);
    sys.update(DT, 0);
    const car = firstActive(sys);
    car.s = TRAFFIC.despawnAheadM + 5;
    sys.update(DT, 0);
    expect(car.active).toBe(false);
  });
});

describe('car following', () => {
  it('keeps a gap between cars in one lane over a long run', () => {
    const sys = new TrafficSystem(createRng(11), route, 6, 0);
    let worst = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 60 * 120; i++) {
      sys.update(DT, 0);
      const lane = sys.activeVehicles().filter((c) => c.dir === 1);
      lane.sort((a, b) => a.s - b.s);
      for (let j = 1; j < lane.length; j++) {
        worst = Math.min(worst, lane[j].s - lane[j - 1].s);
      }
    }
    if (Number.isFinite(worst)) expect(worst).toBeGreaterThan(4);
  });
});

describe('boda-bodas', () => {
  it('keep to the left of the route, between the lane and the edge', () => {
    const sys = new TrafficSystem(createRng(12), route, 0, TRAFFIC.bodaCount);
    for (let i = 0; i < 60 * 60; i++) {
      sys.update(DT, 0);
      for (const b of sys.activeVehicles()) {
        expect(b.lateral).toBeGreaterThanOrEqual(TRAFFIC.bodaBandM[0] - 1e-9);
        expect(b.lateral).toBeLessThanOrEqual(TRAFFIC.bodaBandM[1] + 1e-9);
      }
    }
  });
});
