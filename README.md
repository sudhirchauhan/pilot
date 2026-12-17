# Code Yatra · Episode 1 — Explore Ayodhya

Children explore a Ramayana-inspired city, help its residents and see how a sequence of instructions changes the world. The proposed pilot supports ages 6–16 and requires a live connection throughout play.

**Status** — M0 in progress. The text-based gate and flower activity saves progress in this browser. Animated art is pending.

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

From the repository root with Python 3.12 and Bash, run

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
export DJANGO_SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(40))')
DJANGO_DEBUG=1 python backend/manage.py runserver 127.0.0.1:3000
```

Open http://127.0.0.1:3000/ and press Tab then Enter. Stop the server with Ctrl+C. No Render credentials are needed. Keep the virtual environment active and the secret exported for tests.

## Verification

Install the browser once with `python -m playwright install chromium` or use an existing Chromium with `export CHROMIUM_PATH=/usr/bin/chromium`.

```bash
python backend/manage.py check
python backend/manage.py makemigrations --check --dry-run
python backend/manage.py migrate --check
python backend/manage.py test apps.episode tests/e2e
```

The browser suite starts its own local server. A guest needs a live response to launch, retry and resume. While connected, the page checks again five seconds after each success. Leaving the tab pauses the session. An offline first visit without a loaded page still relies on the browser's error screen.

## Try the gate and avenue

With Python 3.12 and Bash, run `./dev.sh` from the repository root and visit http://127.0.0.1:3000/ on the same computer. Use a fresh browser profile for a clean start. Use Tab and Enter or tap buttons.

1. Start as guest, inspect the banner, greet or skip, then walk to the avenue.
2. Preview the plan. The bed stays empty. Step plants yellow and leaves two yellow flowers in stock.
3. Reload and start as guest again. The first flower remains. Switch tabs and return, then choose Retry and Resume.
4. Choose Try U1 and Accept change. Run leaves the row unchanged because yellow is unavailable. Set the third instruction to White and run again for Yellow, Red, White.
5. Restore plan and run for Yellow, Red, Yellow. Start another row to test Keep baskets or plant directly.

Progress uses one versioned localStorage entry per browser origin. Clearing site data removes it. Run `node game/tests/journey.test.mjs` with Node 24 for the simulation tests.

## Render web service

Use Python 3.12 with a generated DJANGO_SECRET_KEY stored in Render. Render supplies RENDER_EXTERNAL_HOSTNAME and PORT. Keep DJANGO_DEBUG unset.

- Build with `pip install -r requirements-render.txt && python backend/manage.py collectstatic --noinput`.
- Start with `gunicorn --chdir backend wsgi:application --bind 0.0.0.0:$PORT`.
- Verify the guest flow on the assigned HTTPS origin. Browser saves remain specific to each origin.
