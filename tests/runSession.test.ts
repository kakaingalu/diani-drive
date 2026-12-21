import { describe, expect, it } from 'vitest';
import { RUN, ROAD } from '../src/core/settings';
import { Route } from '../src/gameplay/route';
import { placeOnRoute } from '../src/vehicles/trafficCar';
import type { Controls } from '../src/vehicles/playerCar';
import { RunSession } from '../src/gameplay/runSession';

const DT = 1 / 60;
const GO: Controls = { throttle: 1, brake: false, handbrake: false, steerTarget: 0 };
const IDLE: Controls = { throttle: 0, brake: false, handbrake: false, steerTarget: 0 };

function skipCountdown(s: RunSession): void {
  const steps = Math.ceil((RUN.countdownS + 0.1) / DT);
  for (let i = 0; i < steps; i++) s.step(DT, IDLE);
}

// Puts a stationary pickup `gap` metres ahead of the player, in the forward lane.
function parkAhead(s: RunSession, gap: number): void {
  const car = s.traffic.cars[0];
  const p = s.player.snapshot;
  car.active = true;
  car.kind = 'pickup';
  car.dir = 1;
  car.lateral = ROAD.laneOffsetM;
  car.s = s.route.project(p.x, p.z).s + gap;
  car.speedMs = 0;
  car.targetMs = 0;
  car.braking = false;
  placeOnRoute(car, s.route);
}

describe('whole run', () => {
  it('a clean drive down the route finishes with every checkpoint', () => {
    const s = new RunSession(Route.straight(3400), 1, 0, 0);
    skipCountdown(s);
    for (let i = 0; i < 60 * 600 && s.run.snapshot.phase !== 'over'; i++) s.step(DT, GO);
    expect(s.run.snapshot.endReason).toBe('finished');
    expect(s.run.snapshot.checkpointsPassed).toBe(RUN.checkpointCount);
    expect(s.run.snapshot.score).toBeGreaterThan(0);
  });

  it('driving into a stopped car at speed is a hard hit and ends the run', () => {
    const s = new RunSession(Route.straight(3400), 1, 1, 0);
    skipCountdown(s);
    parkAhead(s, 60);
    for (let i = 0; i < 60 * 30 && s.run.snapshot.phase !== 'over'; i++) s.step(DT, GO);
    expect(s.run.snapshot.endReason).toBe('hardHit');
    expect(s.player.snapshot.speed).toBe(0);
  });

  it('a scrape at low speed costs 20 points, counts once, and the run goes on', () => {
    const s = new RunSession(Route.straight(3400), 1, 1, 0);
    skipCountdown(s);
    parkAhead(s, 4); // overlapping at standstill: impact 0 km/h, a scrape
    for (let i = 0; i < 60; i++) s.step(DT, IDLE);
    const snap = s.run.snapshot;
    expect(snap.hits).toBe(1);
    expect(snap.phase).toBe('running');
    expect(snap.score).toBeLessThanOrEqual(-20 + 1);
  });

  it('contact during the countdown does not count', () => {
    const s = new RunSession(Route.straight(3400), 1, 1, 0);
    parkAhead(s, 4);
    s.step(DT, IDLE);
    expect(s.run.snapshot.hits).toBe(0);
  });

  it('the same seed gives the same traffic, every time', () => {
    const a = new RunSession(Route.straight(3400), 7, 6, 3);
    const b = new RunSession(Route.straight(3400), 7, 6, 3);
    skipCountdown(a);
    skipCountdown(b);
    for (let i = 0; i < 60 * 60; i++) {
      a.step(DT, IDLE);
      b.step(DT, IDLE);
    }
    const ta = a.traffic.cars.map((c) => [c.x, c.z, c.active]);
    const tb = b.traffic.cars.map((c) => [c.x, c.z, c.active]);
    expect(ta).toEqual(tb);
  });

  it('reset puts the run back at the start with the same traffic seed', () => {
    const s = new RunSession(Route.straight(3400), 3, 2, 1);
    skipCountdown(s);
    for (let i = 0; i < 600; i++) s.step(DT, GO);
    s.reset();
    expect(s.run.snapshot.phase).toBe('countdown');
    expect(s.player.snapshot.z).toBe(0);
    expect(s.traffic.activeVehicles()).toHaveLength(0);
  });
});
