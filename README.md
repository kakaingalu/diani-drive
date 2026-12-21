# Diani Drive

A realistic-style driving game set on Diani Beach, Kenya.
Web release first (Cloudflare Pages). Windows download later (Electron).

## Continue this project with any AI (start here)
1. Read DEV_NOTES.md (current state and next task).
2. Open docs/TASKS.md and find the task marked NEXT.
3. Read your role file in docs/roles/ (planner, builder, debugger, reviewer, asset-helper).
4. Read only the system files the task names in docs/systems/.
5. Do the task. Then update DEV_NOTES.md and CHANGELOG.md before you stop.

## Folder map
- docs/ - the design. This is the source of truth. Code follows the docs.
- docs/systems/ - one file per system: how it looks, what it uses, how it behaves.
- docs/roles/ - how each AI role works, with a copy-paste start prompt.
- docs/QA.md - definition of done, test script, release checklist.
- docs/CONTENT_GUIDELINES.md - rules for people, places, culture and violence.
- src/ - game code, with implementation status tracked in docs/TASKS.md.
- assets/ - models, textures, HDRI, audio. Every file needs a licence record.
- tools/ - scripts you run on your own machine.
- tests/ - automated tests.
- desktop/ - Electron wrapper (later).

## Commands (available from M1)
npm install | npm run dev | npm run build
