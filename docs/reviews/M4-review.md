# M4 review: environment and look

Reviewed against docs/systems/environment.md, docs/VISUAL_STYLE.md, docs/PERFORMANCE.md, docs/ARCHITECTURE.md and the Builder and Reviewer rules. The review found the issues below. The fixes were applied in the same session. The look itself is not verified: it has not been seen in a browser (see "Still open").

## Checklist result: before and after

| Item | Before | After | What changed |
|---|---|---|---|
| Sun path (25 to 0 degrees, azimuth 245) | Pass | Pass | Values moved to settings.ts. Test unchanged. |
| Shadows long and soft | Fail | Fixed in code | Percentage-closer filtering is on (quality medium). Before, Babylon drew hard, stepped shadows. |
| Lighting matches DEV_NOTES | Fail | Fixed | A second hemispheric light (intensity 1.1, never dimmed) sat on top of the sun ambient. Total ambient was about 1.55 to 1.8 against a sun of 0.35 to 1.0, so the shadows would be nearly invisible. The extra light is removed. Ambient is now 0.7 to 0.45, the only hemispheric light. |
| Shadows and ambient allocate nothing per frame | Fail | Fixed | Vectors and colours are reused. |
| Sky matches spec | Fail | Open | The HDRI file is not in the repo, so the flat fallback dome renders. Needs T-M4-00. |
| Sea reflects the sky | Fail | Open | Needs the HDRI. Until then the sea has nothing to reflect. Not faked. |
| Fog and sky share one horizon colour | Fail | Fixed | Fog was #E6C7A6, the sky horizon is #F4B183, so a seam was likely at the horizon. Both now use the horizon colour. |
| Beach receives shadows | Fail | Fixed | Beach was never added as a shadow receiver. |
| Files match environment.md | Fail | Fixed | water.ts was an empty stub. The sea now lives in water.ts, the beach in coast.ts. ambient.ts added. |
| Tuning values in settings.ts | Fail | Fixed | All environment numbers are in ENVIRONMENT (settings.ts). Modules read them. |
| Assets by ID, not path | Fail | Fixed (stopgap) | src/core/assets.ts maps the ID to its path. This is the only place a path is written (D-068). |
| Post-processing: each part fails soft | Pass | Pass | Unchanged. |
| Quality presets match PERFORMANCE.md | Pass, untested | Pass, tested | tests/quality.test.ts checks the table. The CHANGELOG claimed a preset test that did not exist. |
| Lighting unit test | None | Added | tests/ambient.test.ts |
| Asset lookup test | None | Added | tests/assets.test.ts |
| Build, types, lint, format | Pass in source archive | Awaiting branch CI | The HDRI binary-presence test is held until the asset is committed. |
| Performance numbers on a test device | Missing | Still missing | Needs a browser on the phone and PC. |

## Still open (needs you)
1. T-M4-00: add the selected Evening Environment HDRI 001 binaries (`public/hdri/evening_1k.hdr`, source EXR and preview) to the repository, confirm the exact licence, then run the look check. Until the game HDR exists, the dome fallback remains active.
2. T-M4-04: the look check against reference photos, with screenshots before and after.
3. FPS and draw calls on the mid-range phone (Low) and PC (Medium), recorded in DEV_NOTES.
4. The OSM extract (tools/fetch-osm.py). Without it the game runs on the flat test road, so the coast and road cannot be judged on real geometry.

## Recommendations, in order
1. The HDRI candidate is selected. Add its binary files to the repository, confirm the licence and run the look check. No further code change is needed for the initial load path.
2. Run the look check before tuning the sun. If the shadows still look weak, lower the day ambient in settings.ts first. Do not change the code.
3. Record FPS and draw calls (PERFORMANCE.md). M4 cannot close without them.
4. CI (D-066): the workflow is now configured to run lint, format, build and tests on pushes and pull requests. Verify the first GitHub run for this branch.
5. Run tools/fetch-osm.py on your machine, then review M3 on the real road.
6. Before M5: move the ground and roads from StandardMaterial to PBR, with textures (VISUAL_STYLE.md says all PBR). Left alone now: switching changes the whole look, and it should be judged in the same look check.
7. Foam: environment.md puts the foam line at the reef, but the code puts it on the shoreline. Decide in the look check. The shoreline is still a fixed offset.
8. The sun clock is 14 times faster than the real sun (D-059). If the look check shows sunset too fast, that is a decision for you, not a code change.
9. Before M7: trim the 7.3 MB bundle (the whole of Babylon is imported). Keep a reference to the SSAO pipeline so it can be disposed when the preset changes.
10. When the first real asset arrives, replace the PATHS table in src/core/assets.ts with the manifest lookup (D-068).

## How this was verified
- The archive author reports lint, formatting, type check, build and 111 tests passing before transfer. This branch import still needs its GitHub CI run; the HDRI binary-presence test is excluded until the actual file is committed.
- Not run in a browser. The look, the shadows, the fog seam and the frame rate are unverified.

## Status of each recommendation (update, same session)

| # | Recommendation | Status | Why, and what it needs |
|---|---|---|---|
| 1 | Add and verify the selected HDRI | Partly done | Candidate, ID lookup and rotation setting are wired. The source EXR, preview and `public/hdri/evening_1k.hdr` binary still need to be committed; confirm its exact licence and complete the look check. |
| 2 | Tune ambient only after the look check | Needs you | Needs screenshots to judge. The value is in `ENVIRONMENT.ambient` (settings.ts). |
| 3 | Record FPS and draw calls | Needs you | Needs a browser on the phone and PC. The sandbox cannot run a browser: the Playwright download is blocked. |
| 4 | Turn on CI (D-066) | **Done** | `.github/workflows/ci.yml` now runs lint, format check, build (type check and bundle) and tests on every push and pull request, using Node 22 and `npm ci`. |
| 5 | Run tools/fetch-osm.py, review M3 | Needs you | Overpass is not on the sandbox network allowlist, so the extract cannot be fetched here. |
| 6 | Move ground and roads to PBR before M5 | Deferred, by choice | Switching materials changes the whole look, and I can't see the result. It belongs in the same look check. Not done blind. |
| 7 | Decide where the foam goes | Needs you | A look-check decision. The shore is a fixed offset, so the reef position has no data to use yet. |
| 8 | Consider D-059 (sun 14 times too fast) | Needs you | A design decision. The clock is in `settings.ts` (RUN.clockS) if you choose to change it. |
| 9 | Trim the bundle; keep a handle on SSAO | **Partly done** | SSAO is done: `applyPostFx` now returns a disposer that releases the pipelines, for use when the preset changes in M7. Bundle trimming is not done. It means importing only the Babylon modules used, across every file. That belongs in M7. |
| 10 | Replace the PATHS table with the manifest | Waiting | Needs the first real asset file, so there is nothing to put in a manifest yet. The table is the one place to change, and D-068 covers it. |

## New finding from this pass
- **The deploy workflow is live.** `.github/workflows/deploy-web.yml` is not a placeholder. It deploys to production (Cloudflare Pages) on every push to `main`. The spec puts the deploy workflow in M8 (T-M8-01), so this runs before the milestone is ready. Recommend disabling the push trigger until M8 (keep `workflow_dispatch`). Not changed here: it is a release decision.

## Checks after the update
- The supplied archive reports lint, format check, type check, build and 111 tests passing. This branch must be verified by GitHub CI; the HDRI-specific file test is held because the binary assets are not in this transfer.

## Update: what was done in the final pass
- Item 3 (FPS and draw calls): a temporary readout is available with `?stats=1`. The numbers still need measuring on the phone and PC.
- Items 1, 5: not possible from the sandbox (Poly Haven and Overpass are blocked; checked with curl).
- Items 2, 7: need screenshots, so they wait for the look check.
- Item 8: a design choice for you. Not changed.

## Update: HDRI candidate selected (Evening Environment HDRI 001)
- The Dropbox archive describes a 1K EXR converted to Radiance HDR with 0.4% mean-brightness round-trip error. The conversion and binary files could not be recovered through the text-only archive extraction used for this import; they are not committed in this branch. The game therefore remains on its fallback dome until `public/hdri/evening_1k.hdr` is added.
- Licence record: assets/licences/evening-environment-hdri-001.md. Confirm CC0 against the exact ambientCG asset page before release.
- Preview notes supplied with the archive: cool blue dusk over a river, bridge and buildings, rather than the warm Diani sunset in VISUAL_STYLE.md. The source sun is about 6 degrees above the horizon on the right, while the game sun starts at 25 degrees (D-029). The look check must settle whether this candidate works.
- If it does not: rotate it (`sky.hdriRotationY`), warm the grade in settings.ts, or choose a warmer HDRI.
