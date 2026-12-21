# Gap review (2026-12-21)

This review was originally written against the M0 scaffold, before M1, M2 and M3 implementation. It records design and specification gaps; it is not a current code-status report. For current implementation status and next steps, read DEV_NOTES.md and docs/TASKS.md.

This file does not change DECISIONS.md, TASKS.md or the system specs. Decisions are append-only and need your approval. Section 1 lists the proposed entries (D-059 onward). Once you approve them, the Planner adds them to DECISIONS.md and TASKS.md.

## 1. Decisions to approve (proposed)

| Proposed ID | Question | Recommendation |
|---|---|---|
| D-059 | Sun timing. The run clock is 8 min from 25 degrees to sunset. In real life that drop takes about 1.8 h at Diani in December, so the game sun runs about 14x faster than the real sun | Keep the 8-minute time-lapse. Record it as a deliberate choice. It makes D-017 (HDRI sun mismatch) more visible, so check it in the M4 look check |
| D-060 | Free drive start point. Not defined. Tutorial and free drive need one | Same fixed start point as checkpoint runs (D-024), no clock, no score |
| D-061 | Tutorial says "pass one checkpoint gate", but free drive has no gates and no score | Tutorial places one practice gate on its route. It does not score |
| D-062 | Handbrake and reverse are not specified in car.md. Controls mention "reverse at low speed" only | Handbrake locks rear wheels briefly for a slide. Reverse top speed 15 km/h |
| D-063 | Phone animated-character budget is 12 (PERFORMANCE.md). 10 NPCs plus 3 boda riders is 13 | Phone: 9 NPCs plus 3 boda riders = 12. PC: 20 plus 3 = 23, under 30 |
| D-064 | Car names: "Hilux-style" and "Corolla-style" name real brands. Low trade-dress risk, but CONTENT_GUIDELINES says no real brands | Describe as "generic double-cab pickup" and "generic saloon" in car.md. Keep the silhouettes |
| D-065 | Two sources for UI text: src/ui/strings.ts and src/ui/strings.json | strings.ts is the only source (D-034). Delete strings.json |
| D-066 | ci.yml is listed as "enabled in M8", but lint runs from M1 (T-M1-06) and tests from M2 | CI runs lint, build and tests on every push from M1 |
| D-067 | ARCHITECTURE.md lists a coin:collected event, but the design has no coins. gameplay/missions.ts exists, but missions are out of v1 | Remove the coin event from the examples. Keep missions.ts as an empty placeholder, marked M-later |

## 2. Spec errors and inconsistencies

1. GAME_DESIGN.md core loop says a run ends on a "hard hit". D-018 says any pedestrian contact ends the run at any speed. Reword the core loop to match.
2. ARCHITECTURE.md coin:collected event (see D-067).
3. app-flow-and-settings.md screen table has no "rotate your phone" screen, though D-033 requires one. Add it.
4. controls-and-input.md mentions reverse and handbrake. car.md has no values for either (see D-062).
5. traffic.md says matatus and boda-bodas use "the same contact rules as cars". Boda-bodas are small two-wheelers. Confirm they use the same speed thresholds, or set separate ones.
6. world-life.md: "solid object contact at 15 km/h or more is a hard hit". Pedestrian contact is a run-ender at any speed (D-018). The table in collisions-and-scoring.md is correct; world-life.md should point to it.
7. settings.ts header says "Built in: M1 T-M1-01". T-M1-01 is the Vite setup and does not mention settings. Move the reference to a task that owns it.
8. settings.ts is described as holding both designer tuning values (ARCHITECTURE.md) and quality presets (PERFORMANCE.md). Keep both there, but name the sections clearly. Player-facing settings belong in storage.ts (app-flow-and-settings.md).
9. Phone character budget (see D-063).
10. Animation clips. npc.md lists idle, walk, wave, look-at, vendor-stand and boda-wait. Quaternius may not supply look-at, vendor-stand or boda-wait. Those clips need a source or custom animation (see section 4).
11. D-057 says the Windows warning is documented in the README. It is not there yet. Add it in M9.
12. D-021 and D-030 are placeholders for speed limits. Keep the T-REL-01 check on every release.

## 3. Missing specs

- Free drive start point (D-060) and tutorial gate (D-061).
- Handbrake and reverse behaviour (D-062).
- Rotate-phone screen (see section 2, item 3).
- Loading screen logo. app-flow says "logo" but no logo is defined anywhere.
- Loading tip copy. app-flow says "one driving tip". No tip text exists.
- Matatu livery and route text. traffic.md says "generic route text" but names no source or style.
- Font. hud-and-menus.md says "e.g. Inter". Pick one, record the licence (SIL OFL), and add it to the assets list.
- Gamepad mapping. Deferred in controls-and-input.md, but the design says to "keep the mapping in one place". Add the file location to ARCHITECTURE.md.
- Credits layout. D-051 and app-flow say the credits screen reads assets/licences/. No format is given for the records, so add a template to assets/licences/README.md.
- Project licence for the code itself. The repo has no LICENSE file. Decide before any public link.
- Sentinel-2 ground colour. D-006 and ASSETS.md say to use it, but no tile, date, processing or tool is specified.

## 4. Missing assets (no source chosen, no task)

Only the pickup (T-M5-03) has an asset-helper task. Everything below has no owner or task yet.

| Asset | Used by | Candidate source (licence) | Needed by |
|---|---|---|---|
| Three sunset HDRI candidates, 2K | T-M4-00 bake-off | Poly Haven (CC0) | M4 |
| Ground PBR: sand, murram, tarmac, grass | roads, coast | Poly Haven or ambientCG (CC0) | M3 |
| Sea and foam textures | T-M4-03 | Poly Haven or ambientCG (CC0) | M4 |
| Sentinel-2 ground-colour tile | D-006 | Copernicus (free, credit) | M3 |
| Coconut palm and second palm species | T-M5-01 | Sketchfab (CC0 or CC-BY) | M5 |
| Bushes, mango, bougainvillea | props | Kenney or Sketchfab | M5 |
| Pickup model | T-M5-03 | Sketchfab (CC0 or CC-BY) | M5 |
| Saloon model | T-M5-04 | Sketchfab (CC0 or CC-BY) | M5 |
| 6 to 8 traffic cars plus matatu livery texture | traffic | Sketchfab, plus generic texture | M2 placeholder, M5 real |
| Boda-boda motorbike and rider | T-M2-05 | Kenney placeholder, then real model | M2 / M5 |
| NPC rig and base clips: idle, walk, wave | npc | Quaternius (CC0) | M6 |
| NPC clips: look-at, vendor-stand, boda-wait | npc | Mixamo (check terms) or custom | M6 |
| Goats, chickens, dogs | T-M5-06 | Sketchfab (CC0 or CC-BY) | M5 |
| Signs: speed, give-way, place sign, poles | world-life | Kenney (CC0) | M5 |
| Pothole and patch decals | T-M3-07 | ambientCG (CC0) | M3 |
| Matatu stand shelter and sign | props | Kenney or Sketchfab | M5 |
| Font (Inter) | HUD and menus | Google Fonts (SIL OFL) | M7 |
| Logo, app icon, favicon | loading, title, tab | None. User supplies or it is made in-house | M7 |
| Audio: engine idle, cruise, hard; tyres; wind; waves; birds; voices; boda engine; horn; crash | audio.md | freesound.org (check each file) | M7 |
| Title ambient loop (optional) | D-046 | CC0 or CC-BY | M7 |
| Call to prayer (optional, off by default) | D-052 | Only if approved by you. Source needs clearing | M7 |

Mixamo and Sketchfab terms: check before each download, because the licence can change.

## 5. Missing tasks (proposed additions to TASKS.md)

- T-AST-01 Source and record ground PBR, sea textures and Sentinel-2 tile. Role: asset-helper. Needed by M3.
- T-AST-02 Source three HDRI candidates for T-M4-00. Role: asset-helper. Needed by M4.
- T-AST-03 Source palms, bushes, signs and stand shelter. Role: asset-helper. Needed by M5.
- T-AST-04 Source traffic set, matatu livery and boda-boda model. Role: asset-helper. M2 placeholder, M5 real.
- T-AST-05 Source NPC clips missing from Quaternius. Role: asset-helper, then builder. Needed by M6.
- T-AST-06 Source animals. Role: asset-helper. Needed by M5.
- T-AST-07 Source audio set and record each file. Role: asset-helper. Needed by M7.
- T-AST-08 Font and logo or icon decision. Role: user, then asset-helper. Needed by M7.
- T-M1-07 Move CI to run lint, build and tests on every push (D-066). Role: builder.
- T-M1-08 Add missing LFS extensions to .gitattributes (.jpeg, .webp, .wav, .ktx2, .woff2, .ttf, .otf, .fbx, .bin) and add coverage/, .vite/, desktop/node_modules/ to .gitignore. Role: builder.
- T-M1-03 extension: handbrake and reverse values (D-062). Role: builder.
- T-M3-09 Tutorial practice gate placement (D-061). Role: builder. Needed by M7.
- T-M7-09 Rotate-your-phone screen and string (D-033). Role: builder.
- T-M8-04 Phone character budget check against 12 (D-063). Role: reviewer.
- T-M9-02 Windows warning added to README (D-057). Role: builder.

## 6. Data the project needs from you

M1 and M2 are implemented but still need a hands-on review. M3 still needs the exact centre pin and a review of the matatu stands. M4 needs the HDRI choice and a visual look check. Later tasks may need the other inputs below.

| When | What | Task |
|---|---|---|
| Before M3 | Exact centre pin on Google Maps (replaces D-022) | T-REL-02 (early) |
| M3 | Review the matatu stand list and add missing stands | T-M3-05 |
| M4 | Choose one HDRI from three candidates by eye | T-M4-00 |
| M5 | Approve the car direction (generic pickup and saloon) and the models | T-M5-03, T-M5-04 |
| M7 | Logo or app icon (or a go-ahead for an in-house version), tutorial and loading tip copy, font approval | T-AST-08, T-M7-04 |
| M7 | Decide on the optional title music and call to prayer (both off by default) | D-046, D-052 |
| M8 | GitHub repo URL and GitHub Pages settings (the Vite base path depends on them) | T-M8-01 |
| M8 | Access to a mid-range Android phone and PC for the test pass | T-M8-02, D-053 |
| M8 | Adobe account if Mixamo is used | T-AST-05 |
| Before release | Check the speed limits on the posted signs | T-REL-01 |
| Before release | Send the final centre pin if it has changed | T-REL-02 |
| Before release | Organise the Diani crowd review | T-REL-05 |
| Optional | Swahili strings checked by a Swahili speaker | T-REL-04 |
| Before any personal data is collected | Legal review under Kenya's Data Protection Act 2019 | D-050 (no personal data in v1) |

## 7. What is already fine

- The OSM and licence rules (ASSETS.md, D-008, D-051) are consistent.
- Sun azimuth 245 degrees matches the December sunset from Diani (calculated at 246.5 degrees, within rounding).
- Pedestrian, animal and kerb contact rules agree between npc.md, collisions-and-scoring.md and CONTENT_GUIDELINES.md.
- Save keys in app-flow-and-settings.md match the storage tests planned in QA.md.
- Every system file's "Files" list matches an existing module in src/.
