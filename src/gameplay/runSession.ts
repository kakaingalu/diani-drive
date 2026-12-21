// Wires the checkpoint run together: player, traffic, collisions, gates and run rules.
// No Babylon here. The renderer reads this session; it never changes rules.
import { EventBus } from '../core/events';
import type { InputState } from '../core/input';
import { COLLISION, PICKUP, RUN, ROAD, TRAFFIC } from '../core/settings';
import { createRng } from '../utils/random';
import { NO_CONTROLS, PlayerCarController, type Controls } from '../vehicles/playerCar';
import { halfExtents, headingOf, type TrafficCar } from '../vehicles/trafficCar';
import { TrafficSystem } from '../vehicles/trafficSpawner';
import { boxOverlap, withinCheckRadius, type Box } from './collisions';
import { buildGates, gateCrossed, type Gate } from './checkpoints';
import { RunController, type RunEvents, type RunSnapshot } from './gameState';

export const START = { x: ROAD.forwardLaneX, z: 0, heading: 0 } as const;

export function readControls(input: InputState): Controls {
  return {
    throttle: input.isHeld('accelerate') ? 1 : 0,
    brake: input.isHeld('brake'),
    handbrake: input.isHeld('handbrake'),
    steerTarget: input.steerTarget(),
  };
}

export interface SessionSnapshot {
  readonly run: RunSnapshot;
  readonly speedKmh: number;
  readonly steer: number;
  readonly playerX: number;
  readonly playerZ: number;
}

export class RunSession {
  readonly bus = new EventBus<RunEvents>();
  readonly run: RunController;
  readonly player: PlayerCarController;
  readonly traffic: TrafficSystem;
  readonly gates: Gate[];
  // Traffic slots currently touching the player, so a contact is counted once.
  private readonly touching = new Set<number>();

  constructor(
    private readonly seed: number = TRAFFIC.seed,
    carSlots: number = TRAFFIC.activeCarsPc,
    bodaSlots: number = TRAFFIC.bodaCount,
  ) {
    this.run = new RunController(this.bus);
    this.player = new PlayerCarController(PICKUP, START.x, START.z, START.heading);
    this.traffic = new TrafficSystem(createRng(seed), carSlots, bodaSlots);
    this.gates = buildGates(RUN.checkpointCount, RUN.checkpointSpacingM, RUN.gateHalfWidthM, 0);
  }

  reset(): void {
    this.run.reset();
    this.player.reset(START.x, START.z, START.heading);
    this.traffic.reset(createRng(this.seed));
    this.touching.clear();
  }

  step(dt: number, controls: Controls): void {
    const before = this.player.snapshot;
    const prev = { x: before.x, z: before.z };

    this.run.tick(dt);
    // Controls only count while the run is live. Countdown and run-over both coast to rest.
    this.player.update(this.run.isRunning ? controls : NO_CONTROLS, dt);
    this.traffic.update(dt, this.player.snapshot.z);
    this.resolveContacts();

    const cur = this.player.snapshot;
    for (const gate of this.gates) {
      if (gateCrossed(gate, prev, cur)) this.run.checkpoint(gate.id);
    }
    this.run.addDistance(Math.hypot(cur.x - prev.x, cur.z - prev.z));
  }

  get snapshot(): SessionSnapshot {
    const p = this.player.snapshot;
    return {
      run: this.run.snapshot,
      speedKmh: this.player.kmh,
      steer: p.steer,
      playerX: p.x,
      playerZ: p.z,
    };
  }

  private playerBox(): Box {
    const p = this.player.snapshot;
    return {
      x: p.x,
      z: p.z,
      heading: p.heading,
      halfWidth: PICKUP.widthM / 2,
      halfLength: PICKUP.lengthM / 2,
    };
  }

  private trafficBox(car: TrafficCar): Box {
    const { halfWidth, halfLength } = halfExtents(car);
    return { x: car.x, z: car.z, heading: headingOf(car.dir), halfWidth, halfLength };
  }

  // Overlap is checked every step for traffic near the player. Contact counts once per touch.
  private resolveContacts(): void {
    for (const car of this.traffic.activeVehicles()) {
      const p = this.player.snapshot;
      if (!withinCheckRadius(p.x, p.z, car.x, car.z)) {
        this.touching.delete(car.slot);
        continue;
      }
      const overlap = boxOverlap(this.playerBox(), this.trafficBox(car));
      if (!overlap.overlapping) {
        this.touching.delete(car.slot);
        continue;
      }
      if (!this.touching.has(car.slot)) {
        this.touching.add(car.slot);
        const kind = this.run.contact(this.player.kmh, `${car.pool}-${car.slot}`);
        if (kind === 'hard') this.player.halt();
        if (kind === 'scrape') this.player.scaleSpeed(COLLISION.scrapeSpeedRetained);
      }
      this.player.nudge(overlap.push.x, overlap.push.z);
    }
  }
}
