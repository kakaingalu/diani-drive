# Quality assurance

## Definition of done (every task)
- Build passes (npm run build) and tests pass (npm test).
- No S1 or S2 bugs open.
- Visual tasks pass the look check in VISUAL_STYLE.md.
- Performance numbers recorded in DEV_NOTES on the test device.
- Docs updated where behaviour changed. CHANGELOG entry added.
- Every new asset has a licence record (ASSETS.md).

## Bug severity
| Level | Meaning | Rule |
|---|---|---|
| S1 | Game does not start, or crashes | Fix before any other work |
| S2 | Blocks a run or a menu (cannot finish or restart) | Fix before the milestone closes |
| S3 | Wrong behaviour with a workaround | Fix in the next task that touches the system |
| S4 | Cosmetic or polish | Logged, fixed when convenient |

## Test devices (D-053)
| Device | Browser | Role |
|---|---|---|
| Mid-range Android phone | Chrome | Performance target (Low preset, 30 FPS) |
| Mid-range PC | Chrome, Edge, Firefox | Performance target (Medium or High, 60 FPS) |
| iPhone | Safari | Compatibility, if available |
| Your laptop (GTX 950M, 6 GB) | Chrome | Smoke test only, not a performance target |

## Manual test script (every milestone)
1. Start a checkpoint run from the title screen.
2. Pass each gate from the front: each counts once.
3. Cross a gate from behind: it does not count.
4. Hit a traffic car at 15 km/h or more: the run ends and results show.
5. Hit a kerb: scrape, run continues.
6. Hit a pedestrian: the run ends.
7. Let the sun set: the run ends at sunset.
8. Pause, then resume: clock and traffic continue from the same moment.
9. Restart: back at the start point with the sun at 25 degrees.
10. Change a setting, reload: the setting is kept.
11. Reset the tutorial flag: the tutorial shows once more.

## Automated tests (tests/)
- Collisions: overlap every frame, both orders of contact, thresholds.
- Checkpoints: front crossing counts once, back crossing does not.
- Scoring: points, time bonus, run-end totals.
- Storage: a corrupt save falls back to defaults.

## Release checklist (each tagged version)
1. All S1 and S2 bugs closed.
2. Manual test script passed on the mid-range phone and PC.
3. Licence audit done (T-REL-03). Credits screen matches assets/licences/.
4. Version bumped in package.json and CHANGELOG.
5. Git tag created (for example v0.1.0 for M1).
6. Deploy workflow run on GitHub Pages and smoke-tested.
7. DEV_NOTES updated.

## Versioning (D-054)
Prototype versions are 0.x. One tag per milestone, patch numbers for fixes.
