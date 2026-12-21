// The checkpoint run: clock, score, contacts and run end (GAME_DESIGN.md, D-025, D-058).
// Logic only. The session feeds it time, contacts and gate crossings; it decides the outcome.
import type { EventBus } from '../core/events';
import { RUN } from '../core/settings';
import { checkpointPoints, CleanDrivingTimer, scrapePoints } from './scoring';
import type { ContactKind } from './collisions';
import { classifyContact } from './collisions';

export type RunPhase = 'countdown' | 'running' | 'over';
export type EndReason = 'hardHit' | 'timeUp' | 'finished';

export interface RunEvents {
  'car:crashed': { kind: ContactKind; impactKmh: number; obstacle: string };
  'checkpoint:reached': { index: number; total: number; points: number };
  'run:ended': RunSummary;
}

export interface RunSummary {
  reason: EndReason;
  score: number;
  distanceM: number;
  checkpointsPassed: number;
  checkpointsTotal: number;
  timeUsedS: number;
  hits: number;
}

export interface RunSnapshot {
  phase: RunPhase;
  clockS: number;
  countdownS: number;
  score: number;
  distanceM: number;
  checkpointsPassed: number;
  checkpointsTotal: number;
  hits: number;
  endReason: EndReason | null;
}

export class RunController {
  private phase: RunPhase = 'countdown';
  private clockS: number = RUN.clockS;
  private countdownS: number = RUN.countdownS;
  private score = 0;
  private distanceM = 0;
  private passed = 0;
  private hits = 0;
  private endReason: EndReason | null = null;
  private readonly clean = new CleanDrivingTimer();
  private readonly gatePassed: boolean[];

  constructor(
    private readonly bus: EventBus<RunEvents>,
    private readonly gateCount: number = RUN.checkpointCount,
  ) {
    this.gatePassed = new Array<boolean>(gateCount).fill(false);
  }

  reset(): void {
    this.phase = 'countdown';
    this.clockS = RUN.clockS;
    this.countdownS = RUN.countdownS;
    this.score = 0;
    this.distanceM = 0;
    this.passed = 0;
    this.hits = 0;
    this.endReason = null;
    this.clean.reset();
    this.gatePassed.fill(false);
  }

  get isRunning(): boolean {
    return this.phase === 'running';
  }

  get snapshot(): RunSnapshot {
    return {
      phase: this.phase,
      clockS: this.clockS,
      countdownS: this.countdownS,
      score: this.score,
      distanceM: this.distanceM,
      checkpointsPassed: this.passed,
      checkpointsTotal: this.gateCount,
      hits: this.hits,
      endReason: this.endReason,
    };
  }

  // Advances the countdown, the clock and clean-driving points.
  tick(dt: number): void {
    if (this.phase === 'countdown') {
      this.countdownS -= dt;
      if (this.countdownS <= 0) this.phase = 'running';
      return;
    }
    if (this.phase !== 'running') return;

    this.clockS -= dt;
    this.score += this.clean.tick(dt);
    if (this.clockS <= 0) {
      this.clockS = 0;
      this.end('timeUp');
    }
  }

  addDistance(metres: number): void {
    if (this.phase === 'running') this.distanceM += metres;
  }

  // A contact has begun. Returns what it was, or null when contacts do not count now.
  contact(impactKmh: number, obstacle: string): ContactKind | null {
    if (this.phase !== 'running') return null;
    const kind = classifyContact(impactKmh);
    this.hits++;
    this.clean.reset();
    this.bus.emit('car:crashed', { kind, impactKmh, obstacle });
    if (kind === 'scrape') {
      this.score += scrapePoints();
    } else {
      this.end('hardHit');
    }
    return kind;
  }

  // Called when a gate is crossed from the front. Each gate counts once.
  checkpoint(index: number): boolean {
    if (this.phase !== 'running' || this.gatePassed[index]) return false;
    this.gatePassed[index] = true;
    this.passed++;
    const points = checkpointPoints(this.clockS);
    this.score += points;
    this.bus.emit('checkpoint:reached', { index, total: this.gateCount, points });
    if (this.passed === this.gateCount) this.end('finished');
    return true;
  }

  private end(reason: EndReason): void {
    if (this.phase === 'over') return;
    this.phase = 'over';
    this.endReason = reason;
    this.bus.emit('run:ended', {
      reason,
      score: this.score,
      distanceM: this.distanceM,
      checkpointsPassed: this.passed,
      checkpointsTotal: this.gateCount,
      timeUsedS: RUN.clockS - this.clockS,
      hits: this.hits,
    });
  }
}
