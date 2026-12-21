// Temporary performance readout for the M4 measurements (PERFORMANCE.md, QA.md).
// Off unless the page address has ?stats=1. Shows FPS, draw calls and active meshes.
// Replaced by the FPS setting in M7 (D-037); remove this file then.
import type { Engine, Scene } from '@babylonjs/core';

// True when the query string asks for the readout, e.g. "?stats=1".
export function statsRequested(search: string): boolean {
  return new URLSearchParams(search).get('stats') === '1';
}

// Creates the overlay and returns an update function to call once per frame.
// The text refreshes four times a second, so the readout itself costs almost nothing.
export function createStatsOverlay(engine: Engine, scene: Scene): () => void {
  const el = document.createElement('pre');
  el.id = 'stats';
  el.style.cssText =
    'position:fixed;top:4px;right:4px;margin:0;padding:4px 6px;font:12px monospace;' +
    'color:#fff;background:rgba(0,0,0,0.55);z-index:20;pointer-events:none;';
  document.body.appendChild(el);

  let sinceLast = 0;
  return (): void => {
    sinceLast += engine.getDeltaTime();
    if (sinceLast < 250) return;
    sinceLast = 0;
    const draws = engine._drawCalls.current;
    el.textContent =
      `FPS ${engine.getFps().toFixed(0)}\n` +
      `draw calls ${draws}\n` +
      `active meshes ${scene.getActiveMeshes().length}`;
  };
}
