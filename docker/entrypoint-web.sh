#!/bin/sh
set -e
cd /app

# Named volume web_node_modules can hide an outdated tree. Reinstall when the
# lockfile changes so new dependencies (e.g. @paypal/react-paypal-js) resolve.
STAMP=node_modules/.install-stamp
LOCK=package-lock.json
if [ ! -f "$LOCK" ]; then
  echo "[web] ERROR: package-lock.json not found in /app"
  exit 1
fi

HASH=$(sha256sum "$LOCK" | cut -d' ' -f1)
if [ ! -d node_modules ] || [ ! -f "$STAMP" ] || [ "$(cat "$STAMP" 2>/dev/null)" != "$HASH" ]; then
  echo "[web] Running npm ci (first run, empty volume, or lockfile changed)..."
  npm ci
  echo "$HASH" > "$STAMP"
fi

exec npm run dev -- --host 0.0.0.0 --port 5173
