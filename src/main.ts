import { Engine, Scene } from '@babylonjs/core';
import { attachKeyboard, InputState } from './core/input';
import { FixedStepLoop } from './core/loop';
import { PICKUP, TRAFFIC } from './core/settings';
import { trafficCarSlots } from './core/quality';
import { readControls, RunSession } from './gameplay/runSession';
import { createWorld } from './world/world';
import { ChaseCamera } from './vehicles/chaseCamera';
import { PlayerCarView } from './vehicles/playerCarView';
import { TrafficView } from './vehicles/trafficVisuals';
import { Hud } from './ui/hud';

function showFatal(message: string): void {
  const el = document.getElementById('fatal');
  if (el) {
    el.textContent = message;
    el.hidden = false;
  }
}

function element(id: string): HTMLElement {
  const el = document.getElementById(id);
  if (!el) throw new Error(`missing #${id}`);
  return el;
}

function start(): void {
  const canvas = document.getElementById('game');
  if (!(canvas instanceof HTMLCanvasElement)) {
    showFatal('Missing game canvas.');
    return;
  }
  // D-056: unsupported browsers see a clear message; errors go to the console.
  if (!Engine.isSupported()) {
    showFatal('This browser cannot run the game. Try the latest Chrome, Edge, Firefox or Safari.');
    return;
  }

  const engine = new Engine(canvas, true, { stencil: true });
  const scene = new Scene(engine);

  const session = new RunSession(TRAFFIC.seed, trafficCarSlots(), TRAFFIC.bodaCount);
  createWorld(scene, session.gates);

  const playerView = new PlayerCarView(scene, PICKUP);
  const trafficView = new TrafficView(scene, session.traffic.cars);
  const chase = new ChaseCamera(scene);
  scene.activeCamera = chase.camera;

  const hud = new Hud(element('hud'), element('result'));
  session.bus.on('run:ended', (summary) => {
    hud.showResult(summary);
  });

  const input = new InputState();
  attachKeyboard(window, input);

  const restart = (): void => {
    session.reset();
    hud.hideResult();
  };

  const loop = new FixedStepLoop((dt) => {
    if (input.wasPressed('restart')) restart();
    session.step(dt, readControls(input));
    input.endStep();
  });

  engine.runRenderLoop(() => {
    const frameDt = engine.getDeltaTime() / 1000;
    loop.advance(frameDt);
    const snap = session.snapshot;
    playerView.sync(session.player.snapshot);
    trafficView.sync(session.traffic.cars);
    chase.update(session.player.snapshot, frameDt);
    hud.update(snap);
    scene.render();
  });

  window.addEventListener('resize', () => {
    engine.resize();
  });
}

try {
  start();
} catch (err: unknown) {
  console.error(err);
  showFatal('Something went wrong starting the game. Reload the page to try again.');
}
