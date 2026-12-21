import { Engine, Scene } from '@babylonjs/core';
import { attachKeyboard, InputState } from './core/input';
import { FixedStepLoop } from './core/loop';
import { PICKUP, ROAD, TRAFFIC } from './core/settings';
import { defaultPreset, trafficCarSlots } from './core/quality';
import { readControls, RunSession } from './gameplay/runSession';
import { Route } from './gameplay/route';
import { buildRoute, roadPieces, straightRoadPieces, type RoadPiece } from './world/map/roads';
import { parseOsm } from './world/map/osmLoader';
import { createWorld } from './world/world';
import { ChaseCamera } from './vehicles/chaseCamera';
import { PlayerCarView } from './vehicles/playerCarView';
import { TrafficView } from './vehicles/trafficVisuals';
import { Hud } from './ui/hud';
import { SunRig } from './world/environment/lighting';
import { applySky } from './world/environment/sky';
import { applyHaze, applyPostFx } from './world/environment/postfx';
import { createCoast } from './world/environment/coast';
import { createSea } from './world/environment/water';
import { createStatsOverlay, statsRequested } from './ui/statsOverlay';
import { sunElevationDeg, sunState } from './world/environment/sun';

interface LoadedMap {
  readonly route: Route;
  readonly roads: RoadPiece[];
  readonly source: 'osm' | 'flat';
}

function flatMap(reason: string): LoadedMap {
  console.warn(`Using the flat test road: ${reason}`);
  const route = Route.straight(ROAD.fallbackLengthM);
  return { route, roads: straightRoadPieces(route), source: 'flat' };
}

// Loads the OSM extract (public/data/diani-osm.json). Any problem falls back to the flat road,
// so the game always starts. Run tools/fetch-osm.py to create the file.
async function loadMap(): Promise<LoadedMap> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/diani-osm.json`, {
      cache: 'no-cache',
    });
    if (!res.ok) return flatMap(`HTTP ${res.status}`);
    const data = parseOsm(await res.json());
    const route = buildRoute(data);
    if (!route) return flatMap('no Diani Beach Road in the extract');
    return { route, roads: roadPieces(data), source: 'osm' };
  } catch (err) {
    return flatMap(String(err));
  }
}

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

async function start(): Promise<void> {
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

  const map = await loadMap();
  const engine = new Engine(canvas, true, { stencil: true });
  const scene = new Scene(engine);

  const session = new RunSession(map.route, TRAFFIC.seed, trafficCarSlots(), TRAFFIC.bodaCount);
  const receivers = createWorld(scene, map.roads, session.gates);

  const playerView = new PlayerCarView(scene, PICKUP);
  const trafficView = new TrafficView(scene, session.traffic.cars);
  const chase = new ChaseCamera(scene);
  scene.activeCamera = chase.camera;

  // Environment: sun and shadows, sky, haze, coast and post-processing (M4).
  const preset = defaultPreset();
  const sun = new SunRig(scene, preset);
  sun.addCaster(playerView.mesh);
  for (const r of receivers) sun.addReceiver(r);
  for (const body of trafficView.bodyMeshes) sun.addCaster(body);
  const sky = await applySky(scene);
  applyHaze(scene);
  // The beach receives shadows; the sea sits too low and far out to need them.
  for (const beach of createCoast(scene, map.route)) sun.addReceiver(beach);
  createSea(scene, map.route);
  applyPostFx(scene, chase.camera, preset);

  const hud = new Hud(element('hud'), element('result'));
  session.bus.on('run:ended', (summary) => {
    hud.showResult(summary);
  });

  const input = new InputState();
  attachKeyboard(window, input);

  const updateStats = statsRequested(window.location.search)
    ? createStatsOverlay(engine, scene)
    : null;

  const loop = new FixedStepLoop((dt) => {
    if (input.wasPressed('restart')) {
      session.reset();
      hud.hideResult();
    }
    session.step(dt, readControls(input));
    input.endStep();
  });

  engine.runRenderLoop(() => {
    const frameDt = engine.getDeltaTime() / 1000;
    loop.advance(frameDt);
    playerView.sync(session.player.snapshot);
    trafficView.sync(session.traffic.cars);
    chase.update(session.player.snapshot, frameDt);
    sun.update(sunState(sunElevationDeg(session.run.snapshot.clockS)));
    sky.follow(chase.camera.position);
    hud.update(session.snapshot);
    updateStats?.();
    scene.render();
  });

  window.addEventListener('resize', () => {
    engine.resize();
  });
}

start().catch((err: unknown) => {
  console.error(err);
  showFatal('Something went wrong starting the game. Reload the page to try again.');
});
