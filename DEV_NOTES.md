# Dev notes - read first

## Current state
- Milestone: M4 in progress. Review fixes applied (docs/reviews/M4-review.md): one ambient light, soft shadows, tuning values in settings.ts, sea in water.ts, asset lookup by ID, presets tested.
- HDRI candidate selected: Evening Environment HDRI 001 (1K). The code targets `public/hdri/evening_1k.hdr`, but its binary source, preview and converted HDR files were not available through Dropbox text extraction and are not in this branch. The game therefore continues to use the fallback dome.
- Not done: the look check (T-M4-04) and FPS and draw calls on the test devices. Both need you and screenshots.
- Checks: CI workflow added; this branch's GitHub CI run is the verification source. No browser look check has been run. The HDRI file-presence test is held until the binary asset is committed.

## Next task
- T-M4-00 is partial: the HDRI candidate and loading code are present, but the binary files still need to be committed. Confirm CC0 on the exact ambientCG asset page before release; close D-015 only after the look check and licence confirmation.
- To measure FPS and draw calls: open the game with `?stats=1` added to the address (for example http://localhost:5173/?stats=1). The overlay (src/ui/statsOverlay.ts) is temporary and goes away in M7.
- Then T-M4-04: screenshot the same spot with and without the HDRI and compare to VISUAL_STYLE.md. Record FPS and draw calls on the test devices.
- Still open: M1 and M2 driving review, M3 real road run (tools/fetch-osm.py), gap-review decisions, confirming D-066, D-068 and D-069, and the deploy trigger (see review).

## Implementation choices (not in the spec)
- Sun elevation is linear in the run clock (25 to 0 degrees over 8 minutes). That is a time-lapse; the real drop takes about 1.8 hours (D-059, still pending).
- Ambient: one light, 0.7 to 0.45, cooling at dusk. Sun intensity 1.0 to 0.35. All in settings.ts (ENVIRONMENT).
- The sky dome follows the camera and is not lit or fogged. Fog and the sky horizon share one colour (D-069).
- HDRI looked up by asset ID (D-068). The ID table in src/core/assets.ts is a stopgap until the manifest exists.
- The shoreline is a fixed offset, not OSM coastline. The sea is a plain PBR surface with no reflections until the HDRI is present.

## Known issues
- Nothing has been seen rendered. The HDRI load path, shadow softness, fog and post-processing are unverified on screen.
- No OSM extract yet, so the game runs on the flat test road. Coast and roads cannot be judged on real geometry.
- Ground and roads use StandardMaterial, not PBR (VISUAL_STYLE.md says all PBR). Left for M5 with textures.
- Foam sits on the shoreline; environment.md says the reef.
- Bundle about 7.3 MB (1.6 MB gzip). Whole Babylon imported. Trim before M7.
- CI now runs lint, format, build and tests on push (ci.yml, D-066). Confirm it passes on the first push.
- deploy-web.yml deploys to production on every push to main. The spec puts it in M8. Consider removing the push trigger until then (docs/reviews/M4-review.md).
- Junctions, dashed centre line, matatu stops and potholes still not built (M3 open items).

## Handoff rule
At the end of every session, rewrite "Current state" and "Next task". Keep this file under 40 lines.
