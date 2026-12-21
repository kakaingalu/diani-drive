// Run HUD and results panel. M2 temporary: plain text only. The real HUD and menus come in M7.
import type { RunSummary } from '../gameplay/gameState';
import type { SessionSnapshot } from '../gameplay/runSession';
import { en } from './strings';

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export class Hud {
  constructor(
    private readonly hud: HTMLElement,
    private readonly result: HTMLElement,
  ) {}

  update(snap: SessionSnapshot): void {
    const r = snap.run;
    if (r.phase === 'countdown') {
      this.hud.textContent = `${en.countdown} ${Math.ceil(r.countdownS)}`;
      return;
    }
    this.hud.textContent =
      `${snap.speedKmh.toFixed(0)} ${en.hudSpeed}   ` +
      `${en.hudSunTime} ${formatClock(r.clockS)}   ` +
      `${en.hudScore} ${r.score}   ` +
      `${en.hudCheckpoints} ${r.checkpointsPassed}/${r.checkpointsTotal}`;
  }

  showResult(summary: RunSummary): void {
    const reason =
      summary.reason === 'finished'
        ? en.resultFinished
        : summary.reason === 'timeUp'
          ? en.resultTimeUp
          : en.resultHardHit;
    this.result.textContent = [
      en.resultTitle,
      reason,
      `${en.resultScore}: ${summary.score}`,
      `${en.resultCheckpoints}: ${summary.checkpointsPassed}/${summary.checkpointsTotal}`,
      `${en.resultTimeUsed}: ${formatClock(summary.timeUsedS)}`,
      `${en.resultHits}: ${summary.hits}`,
      en.restartHint,
    ].join('\n');
    this.result.hidden = false;
  }

  hideResult(): void {
    this.result.hidden = true;
  }
}
