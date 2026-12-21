import { LOOP } from './settings';

// Fixed-step simulation (ARCHITECTURE.md). Physics runs at a fixed rate; rendering runs as fast as possible.
export class FixedStepLoop {
  private accumulator = 0;
  private readonly stepDt: number;

  constructor(
    private readonly step: (dt: number) => void,
    stepHz: number = LOOP.stepHz,
    private readonly maxFrameDt: number = LOOP.maxFrameDt,
    private readonly maxSteps: number = LOOP.maxStepsPerFrame,
  ) {
    this.stepDt = 1 / stepHz;
  }

  // Call once per rendered frame with the real frame time in seconds.
  // Returns how many simulation steps ran.
  advance(frameDt: number): number {
    this.accumulator += Math.min(Math.max(frameDt, 0), this.maxFrameDt);
    let steps = 0;
    while (this.accumulator >= this.stepDt && steps < this.maxSteps) {
      this.step(this.stepDt);
      this.accumulator -= this.stepDt;
      steps++;
    }
    if (steps === this.maxSteps) this.accumulator = 0; // drop backlog rather than spiral
    return steps;
  }

  get fixedStepSeconds(): number {
    return this.stepDt;
  }
}
