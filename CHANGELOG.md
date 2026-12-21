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

## M2 - Traffic and collisions (2026-12-21)
- Pooled traffic: 10 cars on PC, 6 on phones (coarse pointer), 3 boda-bodas. One mesh per slot, reused. Seeded, so every run plays the same traffic (T-M2-01).
- Spawns 150 to 200 m ahead, in the forward and oncoming lanes. Despawns 100 m behind, and also 300 m ahead so the pool can refill.
- Car following holds 20 m between bumpers. Brake lights come on when slowing. Matatus are 15 percent of cars (stops come in M3).
- Oriented-box overlap (separating axis) checked every step for traffic within 20 m. Contact counts once per touch (T-M2-02).
- Contact rules: under 15 km/h is a scrape (-20, speed halved, car pushed clear). 15 km/h and over is a hard hit and ends the run.
- Checkpoint run: 3-second countdown, 8-minute clock, six gates 500 m apart. A gate counts once, when crossed from the front and moving forward (T-M2-03).
- Scoring: checkpoint 100 plus 5 per second left; clean driving 1 point per clean second; distance shown at 1 point per 10 m.
- Run ends on a hard hit, clock zero, or the last gate. Points already earned are kept. R restarts.
- Boda-bodas keep to the left, change lateral target every 4 to 8 s, and use the same contact rules as cars (T-M2-05).
- Event bus (car:crashed, checkpoint:reached, run:ended) for later audio and UI.
- Temporary text HUD and results panel. Strings collected in src/ui/strings.ts (D-034). Full menus remain in M7.
- Tests: 74 passing, covering collisions, scoring, gates, the run rules, traffic, random and whole-run scenarios.

## M3 - Diani road layout (2026-12-21, code done, data run pending)
- Route model: arc-length polyline with position, heading and nearest-point projection (gameplay/route.ts).
- OSM reader with runtime shape checks (world/map/osmLoader.ts). Projection: east is +x (the sea side), north is +z, in metres around the centre.
- Road builder: joins the ways named "Diani Beach Road" by shared nodes into one route, north to south (D-024). Falls back to the flat road if it cannot.
- Road strips for tarmac and murram (surface tags or highway=track), widths from lanes or defaults. Solid centre line on wide tarmac.
- Traffic now runs on the route by arc length, in the lane to the left of travel. Oncoming cars use the other side. Boda-bodas use lateral offsets.
- Checkpoint gates on the route, with a crossing test that works on bends. The run start is at the north end of the route, left lane.
- tools/fetch-osm.py (standard library only): downloads the extract and writes public/data/diani-osm.json and matatu-stands.draft.json. Tested on a fake file.
- Regression test: every element id main.ts looks up must exist in index.html (the cause of the startup crash fixed in 991d1b5).
- Tests: 92 passing.

## M4 - Environment and look (2026-12-21, code done, look check pending)
- Sun path: elevation 25 degrees at the start falling to 0 at sunset over the run clock. Azimuth 245 degrees (west-south-west, D-027). Colour warms and intensity drops with progress (world/environment/sun.ts).
- Sun light with cascaded soft shadows, 150 m reach, shadows follow the sun. Cascades and map size by quality preset (lighting.ts).
- Ambient light that cools slightly at dusk.
- Sky: a sunset HDRI at public/hdri/sunset_2k.hdr is used if present (environment texture and skybox). Otherwise a horizon-coloured dome that follows the camera (sky.ts).
- Post-processing: ACES tone mapping, warm highlights and cool shadows, bloom on glints only, FXAA, light exponential haze. SSAO on High only. Each part logs and continues if it fails (postfx.ts).
- Quality presets Low, Medium and High from PERFORMANCE.md. Phones start Low, desktops Medium (core/quality.ts).
- Beach, sea (shallow and deep) and foam along the east side of the route. Placeholder shoreline 140 m east of the road (coast.ts).
- Dry grass ground and road shadows.
- Tests: 99 passing, including the sun path and the preset table.

### M4 review fixes (2026-12-21, same session)
- Removed the second hemispheric light in world.ts. Ambient is now one light, 0.7 to 0.45 (settings.ts), so shadows stay visible and the sunset darkens (ambient.ts).
- Soft shadows: percentage-closer filtering on the cascaded shadow generator (lighting.ts).
- Per-frame sun and ambient updates reuse objects instead of allocating new ones.
- Tuning values moved from the environment modules into ENVIRONMENT in settings.ts. Modules read them.
- Fog colour matches the sky horizon colour (D-069).
- Sea moved to water.ts (was an empty stub). Beach stays in coast.ts. Beach receives shadows.
- HDRI looked up by asset ID through src/core/assets.ts (D-068). The ID table is a stopgap until the manifest exists.
- Tests added: presets match PERFORMANCE.md, ambient level, asset lookup. Total 108 passing (was 99). The earlier CHANGELOG claim of a preset test is now true.
- Review record and recommendations: docs/reviews/M4-review.md.
- Still open: HDRI bake-off (T-M4-00), look check (T-M4-04), FPS and draw calls on test devices, OSM extract.
- CI workflow (.github/workflows/ci.yml, D-066): lint, format check, build and tests on push and pull request.
- SSAO and post-processing now return a disposer for the preset change in M7.
- Status of every M4 review recommendation: docs/reviews/M4-review.md.
- Found: deploy-web.yml deploys to production on push to main, ahead of M8. Flagged, not changed.
- Temporary stats overlay (src/ui/statsOverlay.ts), on with ?stats=1: FPS, draw calls, active meshes. For the M4 measurements; removed in M7.
- Evening Environment HDRI 001 (ambientCG, 1K) selected as the candidate. The ID, load path and adjustable rotation are wired in code. The binary EXR, preview and converted Radiance HDR are not included in this GitHub branch because Dropbox's text extraction did not provide their bytes; the game continues to use the fallback dome until the assets are committed. The HDRI file-presence tests are held until then.
