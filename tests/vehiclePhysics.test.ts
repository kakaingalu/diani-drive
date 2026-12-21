import { describe, expect, it } from 'vitest';
import { PICKUP, type CarSpec } from '../src/core/settings';
import { kmhToMs, msToKmh } from '../src/utils/math';
import {
  accelerationConstant,
  brakeDecel,
  createVehicleState,
  easeSteer,
  maxSteerAngle,
  stepVehicle,
  type DriveInput,
  type VehicleState,
} from '../src/vehicles/vehiclePhysics';

const DT = 1 / 60;
const idle: DriveInput = { throttle: 0, brake: false, handbrake: false, steerTarget: 0 };
const full: DriveInput = { ...idle, throttle: 1 };
const braking: DriveInput = { ...idle, brake: true };

function run(state: VehicleState, input: DriveInput, seconds: number, spec: CarSpec = PICKUP) {
  let s = state;
  const steps = Math.round(seconds / DT);
  for (let i = 0; i < steps; i++) s = stepVehicle(s, input, spec, DT, 0.15);
  return s;
}

function atSpeed(kmh: number): VehicleState {
  return { ...createVehicleState(), speed: kmhToMs(kmh) };
}

describe('acceleration', () => {
  it('reaches 100 km/h in about the spec time (13 s)', () => {
    let s = createVehicleState();
    let t = 0;
    while (msToKmh(s.speed) < 100 && t < 60) {
      s = stepVehicle(s, full, PICKUP, DT, 0.15);
      t += DT;
    }
    expect(t).toBeGreaterThan(12.8);
    expect(t).toBeLessThan(13.2);
  });

  it('never exceeds the top speed', () => {
    const s = run(createVehicleState(), full, 200);
    expect(msToKmh(s.speed)).toBeLessThanOrEqual(PICKUP.topSpeedKmh + 1e-9);
    expect(msToKmh(s.speed)).toBeGreaterThan(PICKUP.topSpeedKmh * 0.98);
  });

  it('has a positive acceleration constant derived from the spec', () => {
    expect(accelerationConstant(PICKUP)).toBeGreaterThan(0);
  });
});

describe('braking and coasting', () => {
  it('brakes from 100 km/h to 0 in about 3.5 s', () => {
    let s = atSpeed(100);
    let t = 0;
    while (s.speed > 0 && t < 10) {
      s = stepVehicle(s, braking, PICKUP, DT, 0.15);
      t += DT;
    }
    expect(t).toBeGreaterThan(3.45);
    expect(t).toBeLessThan(3.55);
    expect(brakeDecel(PICKUP)).toBeCloseTo(kmhToMs(100) / 3.5, 6);
  });

  it('brakes much harder than it coasts', () => {
    const coasted = run(atSpeed(100), idle, 1);
    const braked = run(atSpeed(100), braking, 1);
    expect(braked.speed).toBeLessThan(coasted.speed - 5);
  });

  it('coasts down by 1.5 km/h per second', () => {
    const s = run(atSpeed(50), idle, 2);
    expect(msToKmh(s.speed)).toBeCloseTo(47, 1);
  });

  it('handbrake slows the car faster than coasting', () => {
    const hb = run(atSpeed(80), { ...idle, handbrake: true }, 1);
    const coast = run(atSpeed(80), idle, 1);
    expect(hb.speed).toBeLessThan(coast.speed);
  });
});

describe('reverse', () => {
  it('reverses when brake is held at standstill, up to 15 km/h', () => {
    const s = run(createVehicleState(), braking, 30);
    expect(msToKmh(s.speed)).toBeCloseTo(-15, 3);
  });
});

describe('steering', () => {
  it('uses 30 degrees at standstill and 8 degrees at 120 km/h and above', () => {
    expect(maxSteerAngle(PICKUP, 0) * (180 / Math.PI)).toBeCloseTo(30, 6);
    expect(maxSteerAngle(PICKUP, kmhToMs(120)) * (180 / Math.PI)).toBeCloseTo(8, 6);
    expect(maxSteerAngle(PICKUP, kmhToMs(160)) * (180 / Math.PI)).toBeCloseTo(8, 6);
  });

  it('steers right (heading increases) at positive steer', () => {
    const start = atSpeed(40);
    const s = run(start, { ...full, steerTarget: 1 }, 1);
    expect(s.heading).toBeGreaterThan(0);
  });

  it('steers left (heading decreases) at negative steer', () => {
    const s = run(atSpeed(40), { ...full, steerTarget: -1 }, 1);
    expect(s.heading).toBeLessThan(0);
  });

  it('eases keyboard steering to the target over about 0.15 s', () => {
    let steer = 0;
    for (let i = 0; i < 9; i++) steer = easeSteer(steer, 1, DT, 0.15);
    expect(steer).toBeGreaterThan(0.85);
    expect(easeSteer(steer, 1, DT, 0.15)).toBeLessThanOrEqual(1);
  });
});

describe('pure function', () => {
  it('does not change the input state', () => {
    const start = atSpeed(30);
    const copy = { ...start };
    stepVehicle(start, full, PICKUP, DT, 0.15);
    expect(start).toEqual(copy);
  });
});
