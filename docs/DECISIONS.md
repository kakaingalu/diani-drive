# Decisions

Each entry: ID, date, decision, status. To change a decision, add a new entry. Never edit an old one.

| ID | Date | Decision | Status |
|---|---|---|---|
| D-001 | 2026-12-21 | Engine: Babylon.js | Decided |
| D-002 | 2026-12-21 | Language: TypeScript, strict mode | Decided |
| D-003 | 2026-12-21 | Web release first (GitHub Pages). Windows build later via Electron | Decided |
| D-004 | 2026-12-21 | Pedestrians are hittable (user decision) | Decided |
| D-005 | 2026-12-21 | Style: realistic, not stylised | Decided |
| D-006 | 2026-12-21 | Map layout from OpenStreetMap. Ground colour from Sentinel-2 | Decided |
| D-007 | 2026-12-21 | Traffic drives on the left | Decided |
| D-008 | 2026-12-21 | Assets: CC0 first. CC-BY allowed with credit. No asset without a licence record | Decided |
| D-009 | 2026-12-21 | Large binary assets go through Git LFS | Decided |
| D-010 | 2026-12-21 | One codebase for web and desktop | Decided |
| D-011 | 2026-12-21 | Consequence of hitting a pedestrian. Recommended: the run ends, no gore, short stumble reaction, clear message. Alternative: time penalty only | Superseded by D-018 |
| D-012 | 2026-12-21 | Diani centre point. Estimate: about 4.3 S, 39.58 E on Diani Beach Road. Not verified. User sends the exact pin | Superseded by D-022 |
| D-013 | 2026-12-21 | Speed limits come from posted signs and Kenyan traffic rules. User stated 200 km/h; not accepted as a road limit (see note) | Split into D-020 (car) and D-021 (road) |
| D-014 | 2026-12-21 | Matatu stands come from OpenStreetMap where tagged, then reviewed and extended by the user in public/data/matatu-stands.json | Decided |
| D-015 | 2026-12-21 | One sunset HDRI at 2K, sun 20 to 25 degrees above horizon. Chosen by a three-candidate look check (T-M4-00) | OPEN, shortlist first |
| D-016 | 2026-12-21 | Car: recommended a generic pickup with a Hilux-style silhouette, no badges, CC0 or CC-BY. Top speed 160 km/h | Superseded by D-019 and D-020 |
| D-017 | 2026-12-21 | Sun and HDRI mismatch: the HDRI sun is fixed while the light moves with the run clock. Accepted for v1 | Decided |
| D-018 | 2026-12-21 | Any contact with a pedestrian ends the run. Short stumble reaction, no gore. Supersedes the open part of D-011 | Decided (user agreed) |
| D-019 | 2026-12-21 | Two playable cars: pickup and saloon. The pickup is built first (physics in M1, model in M5). The saloon is a second roster entry added later (T-M5-04) | Decided (user agreed) |
| D-020 | 2026-12-21 | Car top speeds are separate from road limits. Pickup 160 km/h, saloon 180 km/h. Cars can go faster than the road limit. Supersedes the car part of D-013 | Decided (user agreed; saloon value is the recommendation) |
| D-021 | 2026-12-21 | Road speed limits: placeholders of 50 km/h built-up and 100 km/h open road. Verify each stretch on the posted signs. Supersedes the road part of D-013 | OPEN, verify on signs |
| D-022 | 2026-12-21 | Provisional centre point: -4.32222, 39.57500, a Diani Beach reference point from a public source. Bounding box for the 3 km square: lat -4.3357 to -4.3087, lon 39.5615 to 39.5885. Final pin still needed from the user | OPEN, provisional |
| D-023 | 2026-12-21 | Checkpoints: six gates about 500 m apart along the route, placed from the OSM road centreline. A gate counts when the car crosses its line from the front. Route about 3 km | RECOMMENDED, confirm |
| D-024 | 2026-12-21 | Start point: a fixed point at the north end of the square, car stopped, 3-second countdown, sun at 25 degrees. Route runs north to south, so the sunset sits on the right (see D-027). Restart returns to the same point. Free drive can start anywhere | RECOMMENDED, confirm |
| D-025 | 2026-12-21 | Run end and replay: the run ends at the last checkpoint, at sunset, or on a hard hit. Points from checkpoints reached are kept. Results screen shows time, score, distance and checkpoints, with Run again. Best score saved per device. No endless loop in v1 | RECOMMENDED, confirm |
| D-026 | 2026-12-21 | On-foot play is not in v1. It is a later milestone (M10), after M9, reusing the NPC rig | RECOMMENDED, confirm |
| D-027 | 2026-12-21 | Correction: the sun sets west-south-west over the land behind the palms, not over the sea. The sea is east, so shadows fall east. Fixed sun azimuth about 245 degrees for the December date. Replaces the earlier 'sea to the east' wording in environment.md and the pitch in GAME_DESIGN.md | Decided (correction) |
| D-028 | 2026-12-21 | Accept recommendations D-023, D-024, D-025 and D-026 as decided. User instruction: use recommendations for all remaining areas | Decided |
| D-029 | 2026-12-21 | HDRI default: a sunset HDRI at 2K with the sun 20 to 25 degrees up, chosen by the T-M4-00 bake-off. If the bake-off is skipped, the first candidate that passes the look check | Decided (default) |
| D-030 | 2026-12-21 | Road speed limits: prototype uses placeholders of 50 km/h built-up and 100 km/h open road. Verify before public release (T-REL-01) | Decided (prototype default) |
| D-031 | 2026-12-21 | Centre point: prototype uses the provisional point in D-022. The build does not wait for the exact pin. The pin replaces it when sent (T-REL-02) | Decided (prototype default) |
| D-032 | 2026-12-21 | Platforms: web on desktop browsers (latest Chrome, Edge, Firefox, Safari) and Android Chrome. iOS Safari if the test pass allows. Windows desktop via Electron later. No app stores in v1 | Decided |
| D-033 | 2026-12-21 | Phones: landscape only. Portrait shows a "rotate your phone" screen | Decided |
| D-034 | 2026-12-21 | Language: English in v1. All visible text in src/ui/strings.ts so Swahili can be added without code changes (T-REL-04) | Decided |
| D-035 | 2026-12-21 | Units: metric (km/h, metres) | Decided |
| D-036 | 2026-12-21 | Accessibility baseline: text size 100 to 150 percent, status uses icon and text (never colour alone), reduced-motion option, remappable keys later | Decided |
| D-037 | 2026-12-21 | Settings: graphics preset, volumes, steering sensitivity (default 1.0) and dead zone (10 percent), text size, reduced motion, show FPS. Full list in app-flow-and-settings.md | Decided |
| D-038 | 2026-12-21 | Saves are local only (browser storage, same on the desktop app). Settings, best scores and flags. No accounts, no cloud, no personal data | Decided |
| D-039 | 2026-12-21 | No leaderboards in v1. Local best score only | Decided |
| D-040 | 2026-12-21 | First run shows a 60-second guided free drive. Skippable, shown once unless reset in settings | Decided |
| D-041 | 2026-12-21 | One difficulty in v1. Run clock fixed at 8 minutes | Decided |
| D-042 | 2026-12-21 | Traffic obeys road limits and gives way at junctions. No traffic lights in v1. Matatus may pass slow cars by moving one lane over | Decided |
| D-043 | 2026-12-21 | Boda-boda motorbikes are part of traffic, 3 on screen, using the same contact rules as cars. They filter between lanes | Decided |
| D-044 | 2026-12-21 | Animals (goats, chickens, dogs) are decorative. They step aside when the car is within 8 m. Contact is a scrape and never ends the run. Animals are never shown harmed | Decided |
| D-045 | 2026-12-21 | No fuel, no damage model and no tyre wear in v1. Hits show sparks and a screen flash. Potholes give a camera bump only | Decided |
| D-046 | 2026-12-21 | Music: none while driving. Title and pause may use one licensed ambient loop | Decided |
| D-047 | 2026-12-21 | Physics: a custom arcade vehicle model, no physics engine in v1. Tuned through settings | Decided |
| D-048 | 2026-12-21 | Download size: first web load under 30 MB. Larger assets stream in after the Title screen, with a progress bar | Decided |
| D-049 | 2026-12-21 | Monetisation and ads: none in v1 | Decided |
| D-050 | 2026-12-21 | Privacy: no analytics, tracking or accounts in v1. Before collecting any personal data, review Kenya's Data Protection Act 2019 and get legal advice | Decided |
| D-051 | 2026-12-21 | Credits screen lists every asset licence, plus OpenStreetMap and Copernicus Sentinel-2 credits | Decided |
| D-052 | 2026-12-21 | Content rules follow docs/CONTENT_GUIDELINES.md. Call to prayer optional, off by default | Decided |
| D-053 | 2026-12-21 | Quality: definition of done and bug severities in docs/QA.md. Each milestone ends with a test pass on a mid-range phone and PC | Decided |
| D-054 | 2026-12-21 | Versioning: 0.x prototype versions, one git tag per milestone, CHANGELOG entry per milestone | Decided |
| D-055 | 2026-12-21 | Code standards: TypeScript strict, ESLint and Prettier, pinned dependencies, lock file committed | Decided |
| D-056 | 2026-12-21 | Errors: unsupported browser shows a clear message, asset failure shows Retry, errors logged to the console only. No crash reporting in v1 | Decided |
| D-057 | 2026-12-21 | Electron builds stay unsigned for the prototype. The Windows warning is documented in the README | Decided |
| D-058 | 2026-12-21 | Pause stops the clock, traffic, NPCs and the sun. Resume continues from the same moment | Decided |
| D-068 | 2026-12-21 | Assets are looked up by ID (src/core/assets.ts), never by path. The ID-to-path table is the only place a path is written until the manifest build step exists | PROPOSED, confirm |
| D-069 | 2026-12-21 | Fog colour equals the sky horizon colour (#F4B183), so the haze blends into the sky with no seam. Tune density in the look check | PROPOSED, confirm |
| D-070 | 2026-12-21 | Sky HDRI: Evening Environment HDRI 001 (ambientCG, 1K, CC0), converted to Radiance .hdr at public/hdri/evening_1k.hdr. Its sun sits about 6 degrees up on the right side, against the game sun at 25 degrees (D-029). Rotation is tunable (sky.hdriRotationY). Confirm in the look check: the cool blue dusk may need warming or a different HDRI | PROPOSED, look check decides |

## Note on D-013
As far as I know, 200 km/h is not a normal public-road limit in Kenya. Roughly 50 km/h in towns and 100 km/h on open roads are the limits I'm aware of. I can't check current law from here, so use the posted signs and check the rules before publishing. The 200 km/h figure is now treated as a car's top speed question: D-020 sets the cars at 160 and 180 km/h.

## Note on D-004, D-011 and D-018
Pedestrians step back toward the kerb when a car comes close (npc.md). Contact ends the run, so a hit needs a bad line or high speed. The hit is a mistake the player makes, not a reward.

## Note on D-027
I first wrote that the sun sets over the sea. That was wrong. Diani's sea is to the east, so the sun sets over the land to the west. The lighting, shadow direction and route direction all depend on this.

## Note on D-028 to D-058
These are my recommended defaults for every area not yet specified. The prototype builds to them. Change any of them later by adding a new entry.
