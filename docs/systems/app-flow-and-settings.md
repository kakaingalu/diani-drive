# App flow, settings and saves

## Purpose
Everything around the drive: loading, menus, settings, saves, tutorial, errors and credits.

## Screens
| Screen | Shows | Leads to |
|---|---|---|
| Loading | Logo, progress bar, one driving tip | Title |
| Title | Start run, Free drive, Settings, Credits, Quit (desktop only) | Run, Free drive, Settings, Credits, Tutorial (first run) |
| Tutorial | 60-second guided free drive (first run only, skippable) | Title |
| Run HUD | Speed, run clock, sun bar, checkpoint count, distance | Pause, Results |
| Pause | Resume, Restart, Settings, Quit to title | Run HUD, Title |
| Results | Time, score, distance, checkpoints reached, best, Run again | Run HUD (restart), Title |
| Settings | Options below | Back |
| Credits | Asset licences and attributions | Back |
| Error | Message and Retry | Title |

## Navigation
- Esc or P pauses a run. On the Title screen, Esc does nothing.
- Keyboard: arrows or Tab to move, Enter to select, Esc to go back.
- Touch: large buttons, nothing that needs hover.
- Every screen works with keyboard and touch (D-032).

## Settings and defaults
| Setting | Default | Range |
|---|---|---|
| Graphics preset | Chosen on first run | Low, Medium, High |
| Master volume | 80% | 0 to 100 |
| Engine volume | 100% | 0 to 100 |
| Ambience volume | 80% | 0 to 100 |
| UI volume | 60% | 0 to 100 |
| Steering sensitivity | 1.0 | 0.5 to 1.5 |
| Steering dead zone | 10% | 0 to 25 |
| Text size | 100% | 100 to 150 |
| Reduced motion | Off | On or off |
| Show FPS | Off | On or off |
| Call to prayer | Off | On or off (see CONTENT_GUIDELINES.md) |

## Quality preset on first run
- A device check reads WebGL capability and screen size, then picks Low, Medium or High.
- Phones start at Low. Desktops with a dedicated GPU start at Medium or High.
- The player can change the preset at any time (D-037).

## Saves (D-038)
| Key | Holds |
|---|---|
| dianidrive.settings.v1 | Every setting above |
| dianidrive.best.v1 | Best score, best distance, best time |
| dianidrive.flags.v1 | Tutorial seen, first run done |

- An unreadable save is ignored. Defaults are used, and the bad save is overwritten on the next save.
- Settings screen has reset options: settings, best scores, and show tutorial again.

## Loading order
1. UI, menus and the road around the start point.
2. The player car.
3. Props and buildings in the square.
4. Traffic and NPC models, streamed in after the Title screen appears.
- The progress bar shows real progress. The Title screen appears once step 2 is done.
- First web load target: under 30 MB (D-048).

## Errors (D-056)
| Problem | What the player sees |
|---|---|
| WebGL not available | "This browser cannot run the game. Try the latest Chrome, Edge, Firefox or Safari." |
| Asset fails to load | Error screen with Retry. Other assets keep loading |
| Save cannot be read | Silent reset to defaults |
| Unexpected error | Error screen with Retry and Title buttons |
All errors are written to the console only.

## Tutorial (D-040)
Steer, brake, horn, pass one checkpoint gate, read the sun bar. About 60 seconds. Skippable at any point.

## Credits
Generated from assets/licences/. Lists every asset with author, licence and credit line, plus the OpenStreetMap and Copernicus Sentinel-2 credits (D-051).
