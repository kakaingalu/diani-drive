// Scoring rules (collisions-and-scoring.md). Pure functions so they can be tested.
import { COLLISION, SCORING } from '../core/settings';

// Checkpoint reached: base points plus 5 per whole second left on the clock.
export function checkpointPoints(clockS: number): number {
  return (
    SCORING.checkpointBasePoints + SCORING.checkpointPerSecondLeft * Math.floor(Math.max(0, clockS))
  );
}

export function scrapePoints(): number {
  return COLLISION.scrapePenalty;
}

// Distance is display only: 1 point per 10 m.
export function distanceDisplay(distanceM: number): number {
  return Math.floor(Math.max(0, distanceM) / SCORING.distancePerPointM);
}

// Clean driving: +1 for each full second with no hits. The partial second resets on a hit.
export class CleanDrivingTimer {
  private accumulated = 0;

  // Returns the whole points earned for this time step.
  tick(dt: number): number {
    this.accumulated += dt;
    let points = 0;
    while (this.accumulated >= 1) {
      this.accumulated -= 1;
      points += SCORING.cleanPerSecond;
    }
    return points;
  }

  reset(): void {
    this.accumulated = 0;
  }
}
