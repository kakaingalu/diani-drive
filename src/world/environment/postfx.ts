// Post-processing: ACES tone mapping, warm grade, soft bloom on glints, light haze, optional AO.
// Each part sits in its own try block: a failure logs and the game keeps running without it.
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

export function applyHaze(scene: Scene): void {
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0009; // light, tuned in the look check (T-M4-04)
  scene.fogColor = new Color3(0.9, 0.78, 0.65);
}

export function applyPostFx(scene: Scene, camera: Camera, preset: QualityPreset): void {
  try {
    const pipeline = new DefaultRenderingPipeline('post', true, scene, [camera]);
    pipeline.imageProcessingEnabled = true;
    const ip = pipeline.imageProcessing;
    ip.toneMappingEnabled = true;
    ip.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
    ip.exposure = 1.0;
    ip.contrast = 1.08;
    // Warm highlights, cool shadows (VISUAL_STYLE.md).
    ip.colorCurvesEnabled = true;
    const curves = new ColorCurves();
    curves.highlightsHue = 40;
    curves.highlightsDensity = 15;
    curves.shadowsHue = 210;
    curves.shadowsDensity = 10;
    ip.colorCurves = curves;

    pipeline.bloomEnabled = preset.bloom;
    pipeline.bloomThreshold = 0.9; // only sun glints and lights bloom
    pipeline.bloomWeight = 0.25;
    pipeline.bloomKernel = 48;
    pipeline.fxaaEnabled = true;
  } catch (err: unknown) {
    console.warn('Post-processing disabled:', err);
  }

  if (preset.ao) {
    try {
      new SSAO2RenderingPipeline('ssao', scene, { ssaoRatio: 0.5, blurRatio: 0.5 }, [camera]);
    } catch (err: unknown) {
      console.warn('Ambient occlusion disabled:', err);
    }
  }
}
