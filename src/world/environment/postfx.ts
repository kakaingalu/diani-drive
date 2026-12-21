// Post-processing: ACES tone mapping, warm grade, soft bloom on glints, light haze, optional AO.
// Each part sits in its own try block: a failure logs and the game keeps running without it.
// Values come from settings.ts (ENVIRONMENT.haze, grade, bloom).
import {
  Color3,
  ColorCurves,
  DefaultRenderingPipeline,
  ImageProcessingConfiguration,
  Scene,
  SSAO2RenderingPipeline,
  Camera,
} from '@babylonjs/core';
import type { QualityPreset } from '../../core/quality';
import { ENVIRONMENT } from '../../core/settings';

export function applyHaze(scene: Scene): void {
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = ENVIRONMENT.haze.density;
  // Haze uses the sky's horizon colour so the distance blends into the sky with no seam (review fix).
  const [r, g, b] = ENVIRONMENT.sky.horizon;
  scene.fogColor = new Color3(r, g, b);
}

// Returns a disposer that releases the pipelines. Call it when the quality preset changes (M7).
export function applyPostFx(scene: Scene, camera: Camera, preset: QualityPreset): () => void {
  const grade = ENVIRONMENT.grade;
  let main: DefaultRenderingPipeline | null = null;
  let ssao: SSAO2RenderingPipeline | null = null;
  try {
    const pipeline = new DefaultRenderingPipeline('post', true, scene, [camera]);
    main = pipeline;
    pipeline.imageProcessingEnabled = true;
    const ip = pipeline.imageProcessing;
    ip.toneMappingEnabled = true;
    ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
    ip.exposure = grade.exposure;
    ip.contrast = grade.contrast;
    // Warm highlights, cool shadows (VISUAL_STYLE.md).
    ip.colorCurvesEnabled = true;
    const curves = new ColorCurves();
    curves.highlightsHue = grade.highlightsHue;
    curves.highlightsDensity = grade.highlightsDensity;
    curves.shadowsHue = grade.shadowsHue;
    curves.shadowsDensity = grade.shadowsDensity;
    ip.colorCurves = curves;

    pipeline.bloomEnabled = preset.bloom;
    pipeline.bloomThreshold = ENVIRONMENT.bloom.threshold;
    pipeline.bloomWeight = ENVIRONMENT.bloom.weight;
    pipeline.bloomKernel = ENVIRONMENT.bloom.kernel;
    pipeline.fxaaEnabled = true;
  } catch (err: unknown) {
    console.warn('Post-processing disabled:', err);
  }

  if (preset.ao) {
    try {
      ssao = new SSAO2RenderingPipeline('ssao', scene, { ssaoRatio: 0.5, blurRatio: 0.5 }, [
        camera,
      ]);
    } catch (err: unknown) {
      console.warn('Ambient occlusion disabled:', err);
    }
  }
  return () => {
    ssao?.dispose();
    main?.dispose();
  };
}
