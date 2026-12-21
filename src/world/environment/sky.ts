// Sky: a sunset HDRI when one is present in public/hdri/, otherwise a plain gradient dome.
// The HDRI is an asset (T-M4-00): place the chosen 2K file at public/hdri/sunset_2k.hdr.
import {
  Color3,
  HDRCubeTexture,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';

const HDRI_PATH = 'hdri/sunset_2k.hdr';
const HORIZON = new Color3(0.96, 0.7, 0.51); // #F4B183
const DOME_RADIUS_M = 1800;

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
  const url = `${import.meta.env.BASE_URL}${HDRI_PATH}`;
  if (await hdriPresent(url)) {
    const texture = new HDRCubeTexture(url, scene, 256);
    scene.environmentTexture = texture;
    scene.createDefaultSkybox(texture, true, DOME_RADIUS_M * 1.6);
    return { kind: 'hdri', follow: () => undefined };
  }

  // Fallback: a flat horizon-coloured dome, so the scene is never bare black.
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
