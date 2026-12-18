#!/usr/bin/env bash
set -euo pipefail
pip install -r requirements.txt
npm ci --include=dev
npm run build
python -m django collectstatic --noinput --settings=backend.settings
