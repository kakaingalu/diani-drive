// Designer-facing tuning values. Logic reads these; it never hard-codes numbers.
// Source: docs/systems/car.md, controls-and-input.md, ARCHITECTURE.md.
// Values marked PROVISIONAL come from the gap review (docs/GAP_REVIEW.md, D-062) and are not yet approved.

export const LOOP = {
  stepHz: 60,
  maxFrameDt: 0.1, // seconds; clamps tab-switch jumps
  maxStepsPerFrame: 5, // stops a spiral of death on very slow devices
} as const;

export interface CarSpec {
  readonly id: string;
  readonly name: string;
  readonly topSpeedKmh: number;
  readonly zeroTo100KmhS: number;
  readonly brakeHundredToZeroS: number;
  readonly coastDecelKmhPerS: number;
  readonly steerLowDeg: number; // at standstill
  readonly steerHighDeg: number; // at steerHighAtKmh and above
  readonly steerHighAtKmh: number;
  readonly wheelbaseM: number;
  readonly widthM: number;
  readonly lengthM: number;
  readonly heightM: number;
  readonly reverseMaxKmh: number; // PROVISIONAL (D-062)
  readonly reverseAccelMs2: number; // PROVISIONAL (D-062)
  readonly handbrakeDecelMs2: number; // PROVISIONAL (D-062); slide comes in M2
}

// Pickup first (D-019). Saloon is added in T-M5-04.
export const PICKUP: CarSpec = {
  id: 'pickup',
  name: 'Pickup',
  topSpeedKmh: 160,
  zeroTo100KmhS: 13,
  brakeHundredToZeroS: 3.5,
  coastDecelKmhPerS: 1.5,
  steerLowDeg: 30,
  steerHighDeg: 8,
  steerHighAtKmh: 120,
  wheelbaseM: 3.1,
  widthM: 1.9,
  lengthM: 5.3,
  heightM: 1.8,
  reverseMaxKmh: 15,
  reverseAccelMs2: 2,
  handbrakeDecelMs2: 5,
};

export const CONTROLS = {
  steerEaseSeconds: 0.15, // keyboard steering eases in and out (controls-and-input.md)
  steerSensitivity: 1.0, // D-037 default; the settings screen comes in M7
} as const;

export const CHASE_CAMERA = {
  distanceM: 8,
  heightM: 3,
  lookAheadM: 1,
  followLerpPerSecond: 8,
} as const;

// Temporary dev readout, removed in M7 (HUD).
export const DEBUG: { showSpeedText: boolean } = {
  showSpeedText: true,
};
