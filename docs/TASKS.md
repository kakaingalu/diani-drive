# Tasks

Status: DONE, NEXT, TODO, BLOCKED. Only one task is NEXT at a time.
Each task names its role (docs/roles/) and the system file it follows.

## M0 - Scaffold - DONE
- T-M0-01 Folder structure, placeholders and design docs. Role: planner.

## M1 - One car on a flat road - IN PROGRESS
- T-M1-01 [DONE] Vite, TypeScript and Babylon set up. Done when `npm run dev` shows a grey ground and sky. Role: builder. Follows: ARCHITECTURE.md
- T-M1-02 [DONE] Input mapping (keyboard). Role: builder. Follows: controls-and-input.md
- T-M1-03 [DONE] Car placeholder (box), basic driving physics. Done when the car accelerates, brakes and steers at the starting values. Role: builder. Follows: car.md
- T-M1-04 [DONE] Chase camera. Role: builder. Follows: car.md
- T-M1-05 [NEXT] Review M1 against the spec. Role: reviewer. Needs a person to run `npm run dev` and drive for 5 minutes; the builder could not open a browser here.
- T-M1-06 [DONE] ESLint, Prettier, pinned dependencies, lock file committed (D-055). Role: builder.

## M2 - Traffic and collisions - DONE (review with M1)
- T-M2-01 [DONE] Traffic spawner in left lanes, pooled. Role: builder. Follows: traffic.md
- T-M2-02 [DONE] Overlap collision check every frame. Role: builder. Follows: collisions-and-scoring.md
- T-M2-03 [DONE] Checkpoint run loop and scoring (gates on the flat test road; real gates in M3). Role: builder. Follows: collisions-and-scoring.md
- T-M2-04 [DONE] Tests for collisions and scoring. Role: debugger (written by the builder; a separate debugger pass is still open).
- T-M2-05 [DONE] Boda-boda motorbikes in traffic, lane-filtering, same contact rules as cars (D-043). Role: builder. Follows: traffic.md

## M3 - Diani road layout - IN PROGRESS (code done, data run needed)
- T-M3-01 [PARTIAL] Set the centre point and fetch the OSM extract. Script written: tools/fetch-osm.py (run it on your machine; the build sandbox cannot reach Overpass). Centre still provisional (D-022). Role: asset-helper. Follows: WORLD_DIANI.md
- T-M3-02 [DONE in code, untested on real data] Road builder from OSM data: route chain, road strips. Role: builder. Follows: road-and-map.md
- T-M3-03 [PARTIAL] Murram side roads done. Junction rounding and white give-way lines not done. Role: builder. Follows: road-and-map.md
- T-M3-04 [DONE] Stop nodes extracted to public/data/matatu-stands.draft.json by the script. Copy to matatu-stands.json after review. Stop behaviour not built. Role: builder. Follows: traffic.md (D-014)
- T-M3-05 [USER] Review the stands in public/data/matatu-stands.draft.json and add missing ones. Role: user, recorded by asset-helper.
- T-M3-06 [DONE in code] Six checkpoints (500 m apart) and the start point on the route. Role: builder. Follows: collisions-and-scoring.md (D-023, D-024)
- T-M3-07 [TODO] Pothole and patch decals with camera bump (D-045). Role: builder. Follows: world-life.md
- T-M3-08 [DONE] Checkpoint gate tests on the route: front counts, back does not, off-road does not. Role: debugger. Follows: QA.md

## M4 - Environment and look - IN PROGRESS (code done; look needs you)
- T-M4-00 [PARTIAL] Evening Environment HDRI 001 (1K) selected and wired by asset ID. Still add the source EXR, preview and converted `public/hdri/evening_1k.hdr` binary files, confirm the exact CC0 licence, then complete the look check and record D-070. Role: reviewer with user. Follows: VISUAL_STYLE.md
- T-M4-01 [DONE in code] Sun path (25 to 0 degrees over the clock, 245 degree azimuth), cascaded soft shadows, sky (HDRI if present, else gradient dome). Role: builder. Follows: environment.md
- T-M4-02 [DONE in code] ACES tone mapping, warm grade, bloom on glints, light haze, AO on High. Each part fails soft. Role: builder. Follows: VISUAL_STYLE.md
- T-M4-03 [PARTIAL] Beach (coast.ts) and sea (water.ts) as placeholders (shore a fixed 140 m east of the road). Real coastline needs OSM coastline data. Water is a plain PBR material: it does not reflect the sky until the HDRI is in place (T-M4-00). Role: builder. Follows: environment.md
- T-M4-04 [USER, NOT STARTED] Look check against reference photos. Role: reviewer. Follows: VISUAL_STYLE.md

## M5 - Props and buildings - TODO
- T-M5-01 Seeded palm and bush placement, instanced. Role: builder. Follows: road-and-map.md
- T-M5-02 Buildings from OSM with PBR materials. Role: builder. Follows: road-and-map.md
- T-M5-03 Import pickup model (D-019), remove badges, set LOD. Role: asset-helper, then builder. Follows: car.md
- T-M5-04 Saloon model and second roster entry (D-019, D-020). Role: asset-helper, then builder. Follows: car.md
- T-M5-05 Props and solid or visual rules, signs (world-life.md). Role: builder.
- T-M5-06 Animals: goats, chickens, dogs, step aside (D-044). Role: builder. Follows: world-life.md

## M6 - NPCs - TODO
- T-M6-01 NPC import with idle and walk. Role: builder. Follows: npc.md
- T-M6-02 Crowd spawner, pooling, culling, behaviours. Role: builder. Follows: npc.md

## M7 - HUD, menus, audio, touch - TODO
- T-M7-01 HUD and menus. Role: builder. Follows: hud-and-menus.md
- T-M7-02 Audio. Role: builder. Follows: audio.md
- T-M7-03 Touch controls. Role: builder. Follows: controls-and-input.md
- T-M7-04 App flow: loading, title, pause, results, settings, credits, errors. Role: builder. Follows: app-flow-and-settings.md
- T-M7-05 Saves and settings storage, with corrupt-save fallback. Role: builder. Follows: app-flow-and-settings.md
- T-M7-06 Loading order and progress bar, first load under 30 MB (D-048). Role: builder
- T-M7-07 All text in strings.ts, English (D-034). Role: builder
- T-M7-08 First-run tutorial (D-040). Role: builder. Follows: app-flow-and-settings.md

## M8 - Web release - TODO
- T-M8-01 Cloudflare Pages deploy workflow. Role: builder. Follows: ARCHITECTURE.md
- T-M8-02 Cross-browser and device test pass (QA.md). Role: reviewer
- T-M8-03 Credits screen checked against assets/licences/. Role: asset-helper

## M9 - Desktop build - TODO
- T-M9-01 Electron wrapper around dist/. Role: builder. Follows: ARCHITECTURE.md

## M10 - On foot (later, not in v1) - TODO
- T-M10-01 Decide after M9 whether to build on-foot play (D-026). Role: planner. Follows: GAME_DESIGN.md

## Release - TODO (before any public link)
- T-REL-01 Verify road speed limits on the posted signs (D-030). Role: user.
- T-REL-02 Send the exact centre pin (D-031). Role: user, then builder.
- T-REL-03 Full licence audit (D-008). Role: asset-helper.
- T-REL-04 Swahili strings, checked by a Swahili speaker (D-034). Optional. Role: user, then builder.
- T-REL-05 Crowd review by people from Diani (CONTENT_GUIDELINES.md). Role: user.
