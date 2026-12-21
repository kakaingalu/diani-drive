// Arcade vehicle model (D-047). Pure functions: no Babylon, no DOM, so tests can run in Node.
// Units: metres, seconds, m/s, radians. Speed is signed: positive is forward.
import type { CarSpec } from '../core/settings';
import { approach, clamp, degToRad, kmhToMs, lerp, msToKmh } from '../utils/math';

export interface VehicleState {
  readonly x: number;
  readonly z: number;
  readonly heading: number; // radians; forward is (sin h, cos h) in Babylon's left-handed axes
  readonly speed: number; // m/s, signed
  readonly steer: number; // -1 (left) to +1 (right), already eased
}

export interface DriveInput {
  readonly throttle: number; // 0 to 1
  readonly brake: boolean;
  readonly handbrake: boolean;
  readonly steerTarget: number; // -1 to +1 from the input layer
}

export function createVehicleState(x = 0, z = 0, heading = 0): VehicleState {
  return { x, z, heading, speed: 0, steer: 0 };
}

// Acceleration constant A in dv/dt = A * (1 - v / vmax), solved so that the car
// reaches zeroTo100KmhS. Derivation: t = -(vmax / A) * ln(1 - v1 / vmax).
export function accelerationConstant(spec: CarSpec): number {
  const vmax = kmhToMs(spec.topSpeedKmh);
  const v1 = kmhToMs(100);
  return (vmax * -Math.log(1 - v1 / vmax)) / spec.zeroTo100KmhS;
}

export function brakeDecel(spec: CarSpec): number {
  return kmhToMs(100) / spec.brakeHundredToZeroS;
}

export function coastDecel(spec: CarSpec): number {
  return kmhToMs(spec.coastDecelKmhPerS);
}

// Maximum steering angle (radians) for a given speed: wide when slow, narrow when fast.
export function maxSteerAngle(spec: CarSpec, speed: number): number {
  const t = clamp(Math.abs(speed) / kmhToMs(spec.steerHighAtKmh), 0, 1);
  return degToRad(lerp(spec.steerLowDeg, spec.steerHighDeg, t));
}

// Eases the steering value toward its target (keyboard steering eases over 0.15 s).
export function easeSteer(
  current: number,
  target: number,
  dt: number,
  easeSeconds: number,
): number {
  const maxDelta = easeSeconds > 0 ? dt / easeSeconds : Number.POSITIVE_INFINITY;
  return approach(current, target, maxDelta);
}

// Advances the vehicle by dt seconds. Returns a new state; the input is not mutated.
export function stepVehicle(
  state: VehicleState,
  input: DriveInput,
  spec: CarSpec,
  dt: number,
  steerEaseSeconds: number,
): VehicleState {
  const vmax = kmhToMs(spec.topSpeedKmh);
  const reverseMax = kmhToMs(spec.reverseMaxKmh);
  const accel = accelerationConstant(spec);
  let v = state.speed;

  if (input.brake) {
    if (v > 0.05) {
      v = Math.max(0, v - brakeDecel(spec) * dt);
    } else {
      // Brake held at standstill: reverse, up to the reverse limit.
      v = Math.max(-reverseMax, v - spec.reverseAccelMs2 * dt);
    }
  } else if (input.throttle > 0) {
    if (v < 0) {
      // Throttle while reversing brakes first.
      v = Math.min(0, v + brakeDecel(spec) * dt);
    } else {
      v += accel * input.throttle * (1 - v / vmax) * dt;
    }
  } else {
    v = approach(v, 0, coastDecel(spec) * dt);
  }

  if (input.handbrake) {
    v = approach(v, 0, spec.handbrakeDecelMs2 * dt);
  }

  v = clamp(v, -reverseMax, vmax);

  const steer = easeSteer(state.steer, input.steerTarget, dt, steerEaseSeconds);
  const steerAngle = steer * maxSteerAngle(spec, v);
  // Bicycle model: yaw rate = v * tan(steer) / wheelbase. Positive steer turns right.
  const heading = state.heading + ((v * Math.tan(steerAngle)) / spec.wheelbaseM) * dt;

  return {
    x: state.x + Math.sin(heading) * v * dt,
    z: state.z + Math.cos(heading) * v * dt,
    heading,
    speed: v,
    steer,
  };
}

export function speedKmh(state: VehicleState): number {
  return msToKmh(state.speed);
}
