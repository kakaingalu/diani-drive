# Controls and input

## Keyboard (default)
- W or Up: accelerate
- S or Down: brake, and reverse at low speed
- A or Left, D or Right: steer
- Space: handbrake
- H: horn
- C: change camera (chase now; bumper and cockpit later)
- R: restart run
- Esc or P: pause

## Touch (phone, landscape)
- Left side: steering zone (drag left and right).
- Right side: throttle (hold) above brake (hold).
- Corners: horn and pause.

## Gamepad (later)
Standard mapping. Not in v1, but keep the mapping in one place.

## Files
src/core/input.ts maps devices to actions. Gameplay reads actions only: accelerate, brake, steerLeft, steerRight, handbrake, horn, pause, restart. Never raw keys.

## Behaviour
- Driving uses held state, not key-press events.
- All keys release when the window loses focus.
- Input is ignored while a menu is open.

## Done when
- Every action works on keyboard (M1). Touch works (M7).

## Steering feel (D-037)
- Sensitivity 1.0 by default, range 0.5 to 1.5.
- Dead zone 10 percent on analogue input. Keyboard steering eases in and out over 0.15 s.
