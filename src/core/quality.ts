// Device checks and quality presets (PERFORMANCE.md). The player can change the preset in M7.
import { TRAFFIC } from './settings';

export interface QualityPreset {
  readonly name: 'Low' | 'Medium' | 'High';
  readonly shadowMapSize: number;
  readonly cascades: number;
  readonly bloom: boolean;
  readonly ao: boolean;
}

export const PRESETS = {
  low: { name: 'Low', shadowMapSize: 1024, cascades: 2, bloom: false, ao: false },
  medium: { name: 'Medium', shadowMapSize: 2048, cascades: 3, bloom: true, ao: false },
  high: { name: 'High', shadowMapSize: 2048, cascades: 4, bloom: true, ao: true },
} as const satisfies Record<string, QualityPreset>;

// Touch-first devices (phones and tablets) report a coarse pointer.
export function isPhoneLike(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

export function trafficCarSlots(): number {
  return isPhoneLike() ? TRAFFIC.activeCarsPhone : TRAFFIC.activeCarsPc;
}

// Phones start at Low; desktops at Medium (D-037, app-flow-and-settings.md).
export function defaultPreset(): QualityPreset {
  return isPhoneLike() ? PRESETS.low : PRESETS.medium;
}
