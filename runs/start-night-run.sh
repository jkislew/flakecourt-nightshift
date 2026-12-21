#!/usr/bin/env bash
# Start/resume the unattended night run. Safe to re-run: soak resumes
# from the last checkpoint in the JSONL log without redoing batches.
set -euo pipefail
cd "$(dirname "$0")/.."
setsid nohup node src/cli.js soak \
  --log runs/night-run-2026-12-21.jsonl \
  --state runs/night-run-2026-12-21.state.json \
  --batches 390 --interval-ms 60000 \
  --seed flakecourt-night-2026-12-21 \
  >> runs/night-run-2026-12-21.stdout.log 2>&1 < /dev/null &
echo $! > runs/night-run-2026-12-21.pid
echo "night run pid=$(cat runs/night-run-2026-12-21.pid) at $(date -u +%FT%TZ)"
