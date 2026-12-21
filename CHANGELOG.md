# Changelog

## M0 - Scaffold (2026-12-21)
- Folder structure with placeholder files.
- Design docs: game, visual style, architecture, world, performance, assets, decisions, tasks.
- System specs: car, traffic, NPC, road and map, environment, HUD, audio, controls, collisions and scoring.
- Role files: planner, builder, debugger, reviewer, asset helper.

## M0.1 - Decisions recorded (2026-12-21)
- D-004: pedestrians are hittable. Consequence left open as D-011.
- D-014: matatu stands from OSM, reviewed by the user in public/data/matatu-stands.json.
- Kerb and barrier contact rules made consistent across the car and collisions specs.
- Car top speed placeholder set to 160 km/h (pickup, D-016).
- Open items recorded as D-011 to D-017.
- New tasks: T-M3-04, T-M3-05, T-M4-00, T-M5-03.

## M0.2 - Pedestrians, two cars and speeds (2026-12-21)
- D-018: any pedestrian contact ends the run.
- D-019: two playable cars. Pickup first, saloon later.
- D-020: car top speeds 160 km/h (pickup) and 180 km/h (saloon), separate from road limits.
- D-021: road limits as placeholders (50 km/h built-up, 100 km/h open road), to verify on signs.
- D-022: provisional centre point and bounding box. Final pin still needed.
- car.md rewritten with the roster. New task T-M5-04.

## M0.3 - Design gaps and sun correction (2026-12-21)
- Correction: sunset is west-south-west over the land, not over the sea (D-027). Environment and pitch updated.
- Recommendations recorded for checkpoints (D-023), start point and direction (D-024), run end and replay (D-025), and on-foot play as a later milestone (D-026).
- New tasks: T-M3-06 (checkpoints and start on the real route), T-M10-01 (on-foot decision after M9).

## M0.4 - Full prototype design (2026-12-21)
- Recommendations accepted as prototype defaults (D-028 to D-058).
- New docs: app flow and settings, world life, content guidelines, QA.
- Traffic, audio, controls, HUD and asset specs extended.
- New tasks: M1 lint setup, M2 boda-boda, M3 checkpoints tests and potholes, M5 props and animals, M7 app flow, saves, loading, strings, tutorial, M8 testing and credits, release tasks.

## M1 - One car on a flat road (in progress, 2026-12-21)
- Vite, TypeScript (strict), Babylon.js 9.40.0, Vitest, ESLint, Prettier. All dependencies pinned exactly; package-lock.json committed (T-M1-01, T-M1-06, D-055).
- Scripts: npm run dev, build, test, lint, format, format:check.
- Keyboard input mapped to actions; held state, one-shot presses, blur release, menu blocking (T-M1-02).
- Pure arcade vehicle model: acceleration solved from the 13 s zero-to-100 spec, top speed 160 km/h, braking 100 to 0 in 3.5 s, coasting 1.5 km/h per s, speed-based steering 30 to 8 degrees, keyboard steering eases over 0.15 s (T-M1-03).
- Box placeholder car and smoothed chase camera (T-M1-03, T-M1-04).
- Fixed 60 Hz simulation step with clamped frame time and a step cap (ARCHITECTURE.md).
- Provisional values from docs/GAP_REVIEW.md (D-062, not yet approved): reverse 15 km/h, reverse acceleration 2 m/s2, handbrake deceleration 5 m/s2.
- Temporary speed readout on screen; removed when the HUD arrives in M7.
- Four placeholder test files excluded in vitest.config.ts until their milestones.
- 23 automated tests pass (vehicle physics, input, loop).

