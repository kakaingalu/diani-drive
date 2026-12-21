import { describe, expect, it } from 'vitest';
import { EventBus } from '../src/core/events';
import { RUN } from '../src/core/settings';
import { RunController, type RunEvents } from '../src/gameplay/gameState';

function make(gates = 6) {
  const bus = new EventBus<RunEvents>();
  const events: Array<keyof RunEvents> = [];
  bus.on('car:crashed', () => events.push('car:crashed'));
  bus.on('checkpoint:reached', () => events.push('checkpoint:reached'));
  bus.on('run:ended', () => events.push('run:ended'));
  const run = new RunController(bus, gates);
  return { run, events };
}

function runNow(run: RunController): void {
  run.tick(RUN.countdownS + 0.01); // leave the countdown
}

describe('countdown and clock', () => {
  it('starts in countdown and locks contacts and points', () => {
    const { run } = make();
    expect(run.snapshot.phase).toBe('countdown');
    expect(run.contact(0, 'x')).toBeNull();
  });

  it('starts the clock after the countdown', () => {
    const { run } = make();
    runNow(run);
    expect(run.isRunning).toBe(true);
    expect(run.snapshot.clockS).toBeCloseTo(RUN.clockS, 6);
    run.tick(10);
    expect(run.snapshot.clockS).toBeCloseTo(RUN.clockS - 10, 6);
  });

  it('ends the run as timeUp when the clock reaches zero', () => {
    const { run, events } = make();
    runNow(run);
    run.tick(RUN.clockS + 1);
    expect(run.snapshot.phase).toBe('over');
    expect(run.snapshot.endReason).toBe('timeUp');
    expect(events.filter((e) => e === 'run:ended')).toHaveLength(1);
  });
});

describe('contacts', () => {
  it('a scrape costs 20 points and the run continues', () => {
    const { run } = make();
    runNow(run);
    run.tick(0); // no clean points yet
    expect(run.contact(5, 'traffic-1')).toBe('scrape');
    expect(run.snapshot.score).toBe(-20);
    expect(run.isRunning).toBe(true);
  });

  it('a hard hit ends the run with hardHit', () => {
    const { run } = make();
    runNow(run);
    expect(run.contact(40, 'traffic-1')).toBe('hard');
    expect(run.snapshot.endReason).toBe('hardHit');
    expect(run.isRunning).toBe(false);
  });

  it('ignores contacts after the run is over', () => {
    const { run } = make();
    runNow(run);
    run.contact(40, 'traffic-1');
    expect(run.contact(40, 'traffic-2')).toBeNull();
    expect(run.snapshot.hits).toBe(1);
  });
});

describe('checkpoints', () => {
  it('pays base points plus the time bonus, using the clock at the moment', () => {
    const { run } = make();
    runNow(run);
    run.tick(RUN.clockS - 120); // leaves 120 s; clean driving has added points by now
    const before = run.snapshot.score;
    expect(run.checkpoint(0)).toBe(true);
    expect(run.snapshot.score - before).toBe(100 + 5 * 120);
    expect(run.snapshot.checkpointsPassed).toBe(1);
  });

  it('a gate counts once even if it is crossed again', () => {
    const { run } = make();
    runNow(run);
    run.checkpoint(0);
    expect(run.checkpoint(0)).toBe(false);
    expect(run.snapshot.checkpointsPassed).toBe(1);
  });

  it('passing the last gate finishes the run and keeps the points', () => {
    const { run } = make(3);
    runNow(run);
    for (let i = 0; i < 3; i++) run.checkpoint(i);
    expect(run.snapshot.endReason).toBe('finished');
    expect(run.snapshot.checkpointsPassed).toBe(3);
    expect(run.snapshot.score).toBeGreaterThan(0);
  });
});

describe('clean driving', () => {
  it('earns 1 point per clean second', () => {
    const { run } = make();
    runNow(run);
    for (let i = 0; i < 60 * 5; i++) run.tick(1 / 60);
    expect(run.snapshot.score).toBe(5);
  });

  it('a scrape stops the clean streak', () => {
    const { run } = make();
    runNow(run);
    run.tick(0.9);
    run.contact(3, 'traffic-1'); // -20 and resets the partial second
    run.tick(0.2);
    expect(run.snapshot.score).toBe(-20);
  });
});

describe('reset', () => {
  it('returns to the countdown with a clean slate', () => {
    const { run } = make();
    runNow(run);
    run.checkpoint(0);
    run.reset();
    expect(run.snapshot.phase).toBe('countdown');
    expect(run.snapshot.score).toBe(0);
    expect(run.snapshot.checkpointsPassed).toBe(0);
  });
});
