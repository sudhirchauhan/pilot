# Code Yatra · Episode 1 — Explore Ayodhya

Children explore a Ramayana-inspired city, help its residents and see how a sequence of instructions changes the world. The proposed pilot supports ages 6–16 and requires a live connection throughout play.

**Status** — The M2 web pilot includes Blocks, Forgiving and restricted Python across five connected districts, with local checkpoints and two animated art packs.

- [Project plan and next task](PROJECT.md)
- [Episode guide, draft v0.5](PRD.md)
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

Use Python 3.12, Node 24, npm and Bash. From the repository root run

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
npm run build
export DJANGO_SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(40))')
DJANGO_DEBUG=1 python backend/manage.py runserver 127.0.0.1:3000
```

Open http://127.0.0.1:3000/ and choose **Start as guest**. The shortcut `./dev.sh` builds and runs the app with a temporary development key. Use Ctrl+C to stop it. Rebuild after editing game code or artwork. Vite leaves the cover image URLs intact because the validation step generates those files after bundling.

## Verification

Keep the virtual environment active and the key exported. Use an existing Chromium with `export CHROMIUM_PATH=/usr/bin/chromium` or install the browsers with `python -m playwright install chromium` and `npx playwright install chromium`.

```bash
npm run build
npm test
python backend/manage.py check
python backend/manage.py makemigrations --check --dry-run
python backend/manage.py migrate --check
python backend/manage.py test apps.episode tests/e2e
npm run e2e
```

The build simulates solutions for the complete finite set of authored variants before baking both packs. Invalid content stops the build. The simulation tests use edition 1 and seeds 0–2. The Playwright journeys seed isolated browser databases with seed 0 and start their own server. Set `EPISODE_URL` to run those journeys against a deployed pilot.

## Play the episode

1. Greet the guard or skip, then walk to the avenue. Use the map, arrow keys, tap or labelled controls. Try the banner or another discovery.
2. Choose **Program → Use example → Preview**, then **Step** or **Run**. Fill a flower bed, deliver the required baskets or water the trees. At least one of two completed activities must include a successful program. Save a finished flower design to copy it in the courtyard.
3. In Settings choose U0 for stability, U1 to approve each change or U2 for surprises. Save a flower plan or plan a garden route and leave the district, or accept a market order before loading. Restore original conditions at any time during an active change.
4. In the courtyard, save a gift and meet Rama or skip dialogue in either order. Select **Finish** to celebrate. Home and the journal remain available.

Changes commit one instruction at a time to IndexedDB. The guest save is specific to the browser and origin. Existing M0 guest data on the same origin is imported once without assuming program evidence. A separate deployment has a separate save. Closing the tab or losing the service stops execution. After a connection failure choose **Retry → Resume** and restart the remaining instructions yourself. A fresh offline visit requires the browser to load the site first.

## Write the same program three ways

Choose **Program** at a district object. Start in **Blocks**, change values with the menus and turn on **Show Python** to see the matching calls. In **Forgiving**, review the proposed interpretation and explicitly accept or edit each repair. **Python** requires exact calls. Open **Commands** for the available values. Each example in the table is a separate line.

| Object | Forgiving | Python |
| --- | --- | --- |
| Visitor board | `print Namaste, Ayodhya!` | `print("Namaste, Ayodhya!")` |
| Flower bed | `plant yellow`, `replace with red` | `place_flower("yellow")`, `replace_flower("red")` |
| Flower bed or water cart | `move forward 2`, `move back` | `move_forward(2)`, `move_back()` |
| Order board | `pick up rice`, `go to grain stall`, `deliver` | `pick_up("rice")`, `go_to("grain_stall")`, `deliver()` |
| Water cart | `water tree`, `via well`, `to tree 2` | `water_tree()`, `via_well()`, `to_tree(2)` |
| Creation table | `light lamp` or `add white` | `light_next_lamp()` or `add_flower("white")` |

For a three-tree garden with an open path, start at tree 1 and try this Python program.

```python
# Stop beside the last tree.
for i in range(2):
    water_tree()
    move_forward()
water_tree()
```

In Forgiving, use `repeat 2:` with indented commands. Both modes accept comments and one level of counted loops. Use positive integers, spaces for indentation, and the listed greetings and values. The loop counter cannot be referenced in commands. An isolated browser worker parses this small language into M1 actions. It never runs the text as JavaScript or general Python. Imports, attribute access, arbitrary expressions, file operations and network calls are unavailable. Each check allows 8 KiB of UTF-8 input, 50 total loop iterations and 100 actions after expansion. Each movement step counts. A stalled worker stops after 5 seconds of startup or 250 ms of checking. These limits exclude animation and pauses.

**Preview** simulates a copy. **Step** commits one action and **Run** continues until completion, Stop, Pause or a blocked step. Settings includes Slow programs. After a pause, choose Resume and then Run or Step. A failed step keeps earlier work. If a changed route blocks the cart at tree 1, inspect the highlighted line and try the well or restore the path.

Drafts stay in this browser. M1 checkpoints open at the saved step. Switching modes expands repeats in Blocks and preserves the original text. If two versions differ, choose which to use. **More → Restore previous text** recovers the last replaced text after conversion. Changing a completed step requires a choice before continuing. A new program starts from the current scene. **More → Reset activity** clears that district's draft and restarts the activity while keeping stamps, saved creations and other districts intact.

To repeat only the M2 tests after building, run `npx vitest run game/tests/language.test.ts` or `npm run e2e -- --grep M2`. The simulation suite compares editor results for edition 1, seeds 0–2, and each combination of the three practice events, U0–U2 and three modes.

## Art

PixiJS renders depth-sorted sprites on a fixed two-direction promenade. Switch between Sun and Lotus under **Settings → Lotus art pack**. Open **Animation preview** there to inspect each loop and its contact sheet. The [art ledger](THIRD_PARTY_ASSETS.md) describes the profile, sources and build. The pilot uses stylized illustrations. Final art direction, cultural review and baseline-device testing remain open.

## Render web service

Use a Python 3.12 service with Node 24 available at build time. Set a generated `DJANGO_SECRET_KEY` in Render. Render supplies `RENDER_EXTERNAL_HOSTNAME` and `PORT`. Keep `DJANGO_DEBUG` unset.

- Build with `pip install -r requirements-render.txt && npm ci --include=dev && npm run build && python backend/manage.py collectstatic --noinput`.
- Start with `gunicorn --chdir backend wsgi:application --bind 0.0.0.0:$PORT`.
- Configure `/health/` for readiness. Verify the guest journey on the assigned HTTPS origin.
