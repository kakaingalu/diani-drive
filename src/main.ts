import { Engine, Scene } from '@babylonjs/core';
import { attachKeyboard, InputState } from './core/input';
import { FixedStepLoop } from './core/loop';
import { CONTROLS, DEBUG, PICKUP } from './core/settings';
import { createFlatWorld } from './world/world';
import { ChaseCamera } from './vehicles/chaseCamera';
import { driveInputFrom, PlayerCar } from './vehicles/playerCar';
import { msToKmh } from './utils/math';

function showFatal(message: string): void {
  const el = document.getElementById('fatal');
  if (el) {
    el.textContent = message;
    el.hidden = false;
  }
}

function start(): void {
  const canvas = document.getElementById('game');
  if (!(canvas instanceof HTMLCanvasElement)) {
    showFatal('Missing game canvas.');
    return;
  }
  // D-056: unsupported browsers see a clear message, errors go to the console.
  if (!Engine.isSupported()) {
    showFatal('This browser cannot run the game. Try the latest Chrome, Edge, Firefox or Safari.');
    return;
  }

  const engine = new Engine(canvas, true, { stencil: true });
  const scene = new Scene(engine);
  createFlatWorld(scene);

  const input = new InputState();
  attachKeyboard(window, input);

  const car = new PlayerCar(scene, PICKUP);
  const chase = new ChaseCamera(scene);
  scene.activeCamera = chase.camera;

  const loop = new FixedStepLoop((dt) => {
    car.update(driveInputFrom(input), dt);
    input.endStep();
  });

  const debug = document.getElementById('debug');
  const showSpeed: boolean = DEBUG.showSpeedText;

  engine.runRenderLoop(() => {
    const frameDt = engine.getDeltaTime() / 1000;
    loop.advance(frameDt);
    chase.update(car.snapshot, frameDt);
    if (showSpeed && debug) {
      debug.textContent = `${PICKUP.name}  ${msToKmh(car.snapshot.speed).toFixed(0)} km/h  steer ${car.snapshot.steer.toFixed(2)}  sensitivity ${CONTROLS.steerSensitivity.toFixed(1)}`;
    }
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
