# Code Yatra · Episode 1 — Explore Ayodhya

Children explore a Ramayana-inspired city, help its residents and see how a sequence of instructions changes the world. The proposed pilot supports ages 6–16 and requires a live connection throughout play.

**Status** — Playable first-person prototype. Original geometric stand-ins, authored captions and a small command subset. Remote dialogue disabled by default. Full production requirements remain in the PRD.

- [Project plan and next task](PROJECT.md)
- [Episode guide, v0.6](PRD.md)
- [Gameplay screenplay](SCREENPLAY.md)
- [Contributor instructions](AGENTS.md)
- [Engineering standards](.coding_rules/global-rules.md)
- [Integration API register](docs/sendesh_v2_specs.md)

## Repository map

| Directory | Responsibility |
| --- | --- |
| backend/ | Django apps, templates and static delivery |
| game/src/ | Browser simulation, accessible controls, rendering and local saves |
| game/content/ | Versioned district, quest and event definitions |
| game/tests/ | Deterministic engine and content tests |
| art/ | Camera profiles, role contracts, packs, rights records and tooling |
| tests/e2e/ | Browser journeys across the site and game |

## Local development

Use Python 3.12+, Node 24 and Chromium. From the repository root run

```sh
python -m venv .venv
.venv/bin/pip install -r requirements.txt
npm ci
npm run build
LOCAL_DEV=1 .venv/bin/python -m django runserver 127.0.0.1:8000 --settings=backend.settings
```

Visit http://127.0.0.1:8000/ with WebGL and IndexedDB enabled. Rebuild after client edits. Local development serves static files via Django. Do not expose debug mode publicly.

Walk forward with W or the up button. Drag or use the arrow keys to turn and look up or down. L toggles mouse capture on supporting browsers. Escape releases it. Click a nearby visible object or use the interaction button. Use E to interact and C to program. At Malati, run a flower command and plant the remaining flowers manually. Pick up rice, deliver it at the blue stall, then continue to the lamp, Rama and the ledger. Watering may substitute for either activity. Pause with Escape. Progress is stored in this browser.

## Verification

```sh
.venv/bin/python -m django test --settings=backend.settings
.venv/bin/python -m django makemigrations --check --dry-run --settings=backend.settings
npm test
npm run build
CHROMIUM=/usr/bin/chromium npm run e2e
```

Set CHROMIUM to your Chromium binary. Playwright starts a separate development server on port 8081.

## Dialogue development

Talk at a resident to read a local caption. Read aloud plays a bundled synthetic English or Hindi line. Select Hello, How can I help?, or My progress. Stop interrupts playback. These controls work with remote voice disabled. Development only, for consenting adult testers with non-sensitive input, set YATRA_VOICE=1 and supply OPENAI_API_KEY in the Django process environment. Keep both unset for ordinary testing. The optional YATRA_MODEL defaults to gpt-4o-mini. Never commit provider credentials.

With explicit consent, Record sends up to eight seconds of WebM audio to OpenAI for transcription. Review the draft and press Send to classify the intent. A validated intent selects an authored response. These calls may incur charges. Closing a turn cancels local work but cannot recall already sent data. Do not enable this adapter for children until permission and retention controls have been reviewed.

## Visit choices

Each visit has a separate local checkpoint. Visit 1 needs four flowers, one rice delivery and three trees. Visit 2 needs three flowers, rice and mango deliveries and four trees. Visit 3 needs six flowers, two rice deliveries and a mango delivery and six trees. Completing any two activities with meaningful code in one unlocks the invitation. If you completed everything by hand, program a new flower design to qualify.

U0 keeps the plan stable. U1 asks before a change. U2 introduces a change on arrival without prior notice. Select Restore to undo the change or Adapt to keep it. The journal lists places visited and offers three character orientation settings.

## Render playtest

Use a Python web service tracking master with Node 24. Build with `bash build.sh` and start with `gunicorn backend.wsgi:application --bind 0.0.0.0:$PORT --workers 1 --threads 4`. Keep LOCAL_DEV and YATRA_VOICE unset. WhiteNoise serves collected game assets. The browser requires HTTPS and a live connection.

## M0 art review

Open `/` for Dawn or `/?pack=lotus` for Lotus. Both use the same visit checkpoint. Walk toward Jayanta and turn left to see the greeting. Try a flower placement and inspect the hand movement. Enable the operating system's reduced motion preference to suppress waving, breathing, lamp sway and the reach animation.

For local frame sampling add `?profile` or `?pack=lotus&profile`. Inspect the canvas data-fps and data-render-size attributes in browser developer tools. These report the previous two seconds of rendering, including startup in the first interval. Nothing is uploaded. Compare after warmup at the same viewport and resolution.

The [art register](art/licenses/avenue-original.md) lists original geometry and links to the surface rights record. See the [audio register](art/licenses/dialogue.md) for voice provenance. Run `npm test` to validate both palettes and `npm run e2e -- --workers=1` after building to exercise the pack switch alongside the gameplay journeys.

### Rebuilding artwork and dialogue

The release contains four GLBs, four CC0 surface textures, eight [original images and material maps](art/licenses/arrival.md) and 32 synthetic clips under backend/static. The prebuild check rejects missing or changed registered files and incomplete character rigs. No Blender, voice keys or synthesis software are needed to launch the game.

- Use `npm run art` to regenerate both Lotus rigs. The GLB nodes use metres. Moving parts rotate around rigid joints. Greet, offer and idle animate both shoulders and elbows. The runtime drives head, eyes, brows, mouth and lower lip. It applies separate skin and brocade textures to the exported UV coordinates.
- To regenerate the dialogue on Linux, install FFmpeg and `espeakng-loader==0.2.4` in a development environment and run `python art/tools/speech.py` with that environment active.
- Review any changed assets and their source records. Only then run `python art/tools/register.py` followed by `npm run build` and inspect the manifest diff. Never regenerate checksums as part of deployment.

### Dawn Jayanta

The [Blender guard](art/licenses/jayanta.md) ships in the default pack. To rebuild it from the repository root, run `blender -b -t 2 --python-exit-code 1 -P art/jayanta/build.py` with Blender 4.3.2. This writes the GLB under backend/static/avenue and an editable scene and four Cycles previews under /tmp. The reviewed [packed scene](art/jayanta/jayanta.blend) includes the face texture. Review the previews before updating the register with `python art/tools/register.py`. Run `npm run build` and `npm run e2e -- --grep "conversation and stall"` to inspect gameplay.

### Dawn Malati

Rebuild the [gardener](art/licenses/malati.md) with `blender -b -t 2 --python-exit-code 1 -P art/jayanta/build.py -- malati`. This uses the shared skeleton, loads the costume from art/malati/sari.py and exports dawn-malati.glb. Inspect the five /tmp/malati*.png renders and the packed /tmp/malati.blend scene before refreshing [the editable scene](art/malati/malati.blend) and asset register. In the garden, place a flower near Malati to see her turn toward the bed.
