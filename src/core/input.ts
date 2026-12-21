// Maps devices to actions. Gameplay reads actions only, never raw keys (controls-and-input.md).
export type Action =
  | 'accelerate'
  | 'brake'
  | 'steerLeft'
  | 'steerRight'
  | 'handbrake'
  | 'horn'
  | 'pause'
  | 'restart'
  | 'cameraCycle';

// Keyboard layout (controls-and-input.md). Touch and gamepad map to the same actions later.
export const KEY_BINDINGS: Readonly<Partial<Record<string, Action>>> = {
  KeyW: 'accelerate',
  ArrowUp: 'accelerate',
  KeyS: 'brake',
  ArrowDown: 'brake',
  KeyA: 'steerLeft',
  ArrowLeft: 'steerLeft',
  KeyD: 'steerRight',
  ArrowRight: 'steerRight',
  Space: 'handbrake',
  KeyH: 'horn',
  Escape: 'pause',
  KeyP: 'pause',
  KeyR: 'restart',
  KeyC: 'cameraCycle',
};

export class InputState {
  private readonly held = new Set<Action>();
  private readonly pressedThisStep = new Set<Action>();
  private blocked = false;

  press(code: string): void {
    const action = KEY_BINDINGS[code];
    if (action === undefined) return;
    if (!this.held.has(action)) this.pressedThisStep.add(action);
    this.held.add(action);
  }

  release(code: string): void {
    const action = KEY_BINDINGS[code];
    if (action === undefined) return;
    this.held.delete(action);
  }

  // Clears all held keys. Called on window blur so keys never stick.
  releaseAll(): void {
    this.held.clear();
  }

  // Input is ignored while a menu is open.
  setBlocked(blocked: boolean): void {
    this.blocked = blocked;
    if (blocked) this.releaseAll();
  }

  isHeld(action: Action): boolean {
    return !this.blocked && this.held.has(action);
  }

  // True once per key press, not while held. Call endStep() after each simulation step.
  wasPressed(action: Action): boolean {
    return !this.blocked && this.pressedThisStep.has(action);
  }

  endStep(): void {
    this.pressedThisStep.clear();
  }

  // Steering axis from held keys: -1 left, +1 right, 0 centred or both.
  steerTarget(): number {
    const left = this.isHeld('steerLeft') ? 1 : 0;
    const right = this.isHeld('steerRight') ? 1 : 0;
    return right - left;
  }
}

// Attaches keyboard listeners. Returns a detach function.
export function attachKeyboard(target: Window, state: InputState): () => void {
  const onDown = (e: KeyboardEvent): void => {
    if (KEY_BINDINGS[e.code] === undefined) return;
    e.preventDefault(); // stops arrows and space scrolling the page
    state.press(e.code);
  };
  const onUp = (e: KeyboardEvent): void => {
    state.release(e.code);
  };
  const onBlur = (): void => {
    state.releaseAll();
  };
  target.addEventListener('keydown', onDown);
  target.addEventListener('keyup', onUp);
  target.addEventListener('blur', onBlur);
  return () => {
    target.removeEventListener('keydown', onDown);
    target.removeEventListener('keyup', onUp);
    target.removeEventListener('blur', onBlur);
  };
}
