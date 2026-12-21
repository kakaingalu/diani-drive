// Device checks used to pick sensible counts. Full quality presets come in M4/M7.
import { TRAFFIC } from './settings';

// Touch-first devices (phones and tablets) report a coarse pointer.
export function isPhoneLike(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

export function trafficCarSlots(): number {
  return isPhoneLike() ? TRAFFIC.activeCarsPhone : TRAFFIC.activeCarsPc;
}
