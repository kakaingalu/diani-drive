# HUD and menus

## Purpose
Show what the player needs and nothing more. Clean, not game-like.

## Look
- Thin line icons. One clean sans-serif typeface under an open licence (e.g. Inter, SIL OFL).
- Light shadow behind text for legibility.
- Layout: speed bottom-right. Run clock top-centre, with a sun-position bar. Checkpoint distance top-left.
- Colours: off-white text, warm sun accent (#F4B183), red only for warnings.
- Menus: dark translucent panel with a blurred backdrop, warm accent button.

## Built with
HTML overlay over the canvas. Easier to edit than Babylon GUI, and simpler for the AI to change. Decided.

## Files
src/ui/hud.ts, menus.ts, touchControls.ts.

## Behaviour
- The HUD reads game state. It never changes rules.
- Screens: Title, Free drive, Checkpoint run, Pause, Run over (time, score, distance, best).
- Pause with Esc or P, or the pause button on touch.

## Done when
- Every screen is reachable with keyboard and touch.
- Text is readable at 1280 x 720 and on a phone in landscape.

## Accessibility (D-036)
- Status uses an icon and text, never colour alone.
- Text scale 100 to 150 percent.
- Reduced motion turns off camera shake and flashing.
