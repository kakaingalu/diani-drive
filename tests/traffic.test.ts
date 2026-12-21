import { describe, expect, it } from 'vitest';
import { ROAD, TRAFFIC } from '../src/core/settings';
import { createRng } from '../src/utils/random';
import type { TrafficCar } from '../src/vehicles/trafficCar';
import { TrafficSystem } from '../src/vehicles/trafficSpawner';

const DT = 1 / 60;

function firstActive(sys: TrafficSystem): TrafficCar {
  const list = sys.activeVehicles();
  expect(list.length).toBeGreaterThan(0);
  return list[0];
}

describe('traffic spawning', () => {
  it('spawns ahead of the player, inside the spawn band, in a lane', () => {
    const sys = new TrafficSystem(createRng(1), 4, 0);
    sys.update(DT, 0);
    const first = firstActive(sys);
    expect(first.z).toBeGreaterThanOrEqual(TRAFFIC.spawnAheadMinM - 1);
    expect(first.z).toBeLessThanOrEqual(TRAFFIC.spawnAheadMaxM + 1);
    expect([ROAD.forwardLaneX, ROAD.oncomingLaneX]).toContain(first.x);
  });

  it('never has more active cars than slots, and reuses the same objects', () => {
    const sys = new TrafficSystem(createRng(2), 4, 2);
    const slotsBefore = sys.cars.slice();
    for (let i = 0; i < 60 * 30; i++) {
      sys.update(DT, 0);
      expect(sys.activeVehicles().length).toBeLessThanOrEqual(6);
    }
    slotsBefore.forEach((car, i) => {
      expect(sys.cars[i]).toBe(car);
    });
  });

  it('fills the pool over time', () => {
    const sys = new TrafficSystem(createRng(3), 4, 0);
    for (let i = 0; i < 60 * 5; i++) sys.update(DT, 0);
    expect(sys.activeVehicles().length).toBe(4);
  });

  it('despawns cars more than 100 m behind the player', () => {
    const sys = new TrafficSystem(createRng(4), 1, 0);
    sys.update(DT, 0);
    const car = firstActive(sys);
    car.z = -TRAFFIC.despawnBehindM - 5;
    sys.update(DT, 0);
    expect(car.active).toBe(false);
  });

  it('despawns cars that fall far ahead, so the pool can refill', () => {
    const sys = new TrafficSystem(createRng(5), 1, 0);
    sys.update(DT, 0);
    const car = firstActive(sys);
    car.z = TRAFFIC.despawnAheadM + 5;
    sys.update(DT, 0);
    expect(car.active).toBe(false);
  });
});

describe('car following', () => {
  it('keeps at least the minimum gap in one lane over a long run', () => {
    const sys = new TrafficSystem(createRng(11), 6, 0);
    let worst = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 60 * 120; i++) {
      sys.update(DT, 0);
      const lane = sys.activeVehicles().filter((c) => c.x === ROAD.forwardLaneX && c.dir === 1);
      lane.sort((a, b) => a.z - b.z);
      for (let j = 1; j < lane.length; j++) {
        worst = Math.min(worst, lane[j].z - lane[j - 1].z);
      }
    }
    // Centre-to-centre spacing; the gap is about 20 m after subtracting car lengths.
    if (Number.isFinite(worst)) expect(worst).toBeGreaterThan(4);
  });
});

describe('boda-bodas', () => {
  it('keep to the left side of the road', () => {
    const sys = new TrafficSystem(createRng(12), 0, TRAFFIC.bodaCount);
    for (let i = 0; i < 60 * 60; i++) {
      sys.update(DT, 0);
      for (const b of sys.activeVehicles()) {
        // Left of travel: x opposite the sign of direction, away from the centre line.
        expect(b.x * b.dir).toBeLessThanOrEqual(0);
      }
    }
  });
});
