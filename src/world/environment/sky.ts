// Sky: a sunset HDRI when one is present, otherwise a plain horizon-coloured dome.
// The HDRI is an asset (T-M4-00). It is looked up by ID (src/core/assets.ts), never by path.
import {
  Color3,
  HDRCubeTexture,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';
import { assetUrl } from '../../core/assets';
import { ENVIRONMENT } from '../../core/settings';

const [hr, hg, hb] = ENVIRONMENT.sky.horizon;
const HORIZON = new Color3(hr, hg, hb);
const DOME_RADIUS_M = ENVIRONMENT.sky.domeRadiusM;

export interface SkySource {
  readonly kind: 'hdri' | 'dome';
  // Keeps a dome centred on the camera so it never runs out. A no-op for the HDRI skybox.
  follow(position: Vector3): void;
}

async function hdriPresent(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
    const type = res.headers.get('content-type') ?? '';
    // A missing file can come back as the app's index.html; that is not an HDRI.
    return res.ok && !type.includes('text/html');
  } catch {
    return false;
  }
}

export async function applySky(scene: Scene): Promise<SkySource> {
  const url = assetUrl(ENVIRONMENT.sky.hdriAssetId);
  if (await hdriPresent(url)) {
    const texture = new HDRCubeTexture(url, scene, 256);
    texture.rotationY = ENVIRONMENT.sky.hdriRotationY;
    scene.environmentTexture = texture;
    scene.createDefaultSkybox(texture, true, DOME_RADIUS_M * 1.6);
    return { kind: 'hdri', follow: () => undefined };
  }

  // Fallback: a flat horizon-coloured dome, so the scene is never bare black.
  // Until the HDRI is in place this is what the player sees, and the sea has nothing to reflect.
  scene.clearColor.r = HORIZON.r;
  scene.clearColor.g = HORIZON.g;
  scene.clearColor.b = HORIZON.b;
  const dome: Mesh = MeshBuilder.CreateSphere(
    'sky-dome',
    { diameter: DOME_RADIUS_M * 2, segments: 16 },
    scene,
  );
  const mat = new StandardMaterial('sky-dome-mat', scene);
  mat.disableLighting = true;
  mat.emissiveColor = HORIZON;
  mat.backFaceCulling = false;
  mat.fogEnabled = false;
  dome.material = mat;
  dome.isPickable = false;
  return {
    kind: 'dome',
    follow: (position) => {
      dome.position.copyFrom(position);
    },
  };
}
