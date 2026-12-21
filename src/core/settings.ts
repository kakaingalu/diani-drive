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

// Road layout. Lanes sit to the LEFT of travel (left-hand traffic, D-007).
// The route comes from the OSM extract in M3, or a flat test road if the extract is missing.
export const ROAD = {
  laneWidthM: 3.2,
  halfWidthM: 3.2, // two lanes
  laneOffsetM: 1.6, // lane centre, left of the route centre line
  fallbackLengthM: 3400, // flat test road used when no OSM extract is present
} as const;

export const TRAFFIC = {
  activeCarsPc: 10,
  activeCarsPhone: 6,
  bodaCount: 3,
  matatuShare: 0.15,
  spawnAheadMinM: 150,
  spawnAheadMaxM: 200,
  despawnBehindM: 100,
  despawnAheadM: 300, // added: recycles cars that fall far ahead, so the pool can refill
  spawnCooldownS: 0.4,
  minGapM: 20,
  followGain: 0.6,
  accelMs2: 2,
  brakeMs2: 4,
  carSpeedKmh: [60, 100] as const,
  matatuSpeedKmh: [70, 100] as const,
  bodaSpeedKmh: [40, 70] as const,
  bodaAccelMs2: 1.5,
  bodaLateralMs: 1,
  bodaLaneHoldS: [4, 8] as const,
  bodaBandM: [0.4, 3.0] as const, // metres left of the route centre line
  seed: 20261221,
} as const;

export const COLLISION = {
  checkRadiusM: 20, // only traffic within this distance is tested (collisions-and-scoring.md)
  hardHitKmh: 15, // 15 km/h and over is a hard hit (ends the run)
  scrapePenalty: -20,
  scrapeSpeedRetained: 0.5, // PROVISIONAL: speed kept after a scrape
} as const;

export const SCORING = {
  checkpointBasePoints: 100,
  checkpointPerSecondLeft: 5,
  cleanPerSecond: 1,
  distancePerPointM: 10,
} as const;

export const RUN = {
  clockS: 480, // 8 minutes of sun time (GAME_DESIGN.md, starting value)
  countdownS: 3, // D-024
  checkpointCount: 6, // D-023
  checkpointSpacingM: 500, // D-023
  gateHalfWidthM: 4.2, // covers both lanes
} as const;

// Tuning for the placeholder dev readout is gone; the HUD (M2 temporary) replaces it.
