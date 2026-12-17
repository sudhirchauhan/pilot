#!/usr/bin/env bash
# Start the local guest episode with an ephemeral development key.
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -x .venv/bin/python ]]; then
  python3 -m venv .venv
fi
if ! .venv/bin/python -c 'import django; assert django.get_version() == "5.2.20"' 2>/dev/null; then
  .venv/bin/python -m pip install -r requirements.txt
fi
if [[ ! -d node_modules ]]; then npm ci; fi
npm run build
export DJANGO_SECRET_KEY
DJANGO_SECRET_KEY=$(.venv/bin/python -c 'import secrets; print(secrets.token_hex(40))')
export DJANGO_DEBUG=1
bind=127.0.0.1
if [[ -n "${CODEX_PREVIEW_HOST:-}" ]]; then
  bind=0.0.0.0
fi
exec .venv/bin/python backend/manage.py runserver "$bind:3000"
