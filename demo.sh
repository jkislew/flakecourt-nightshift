#!/usr/bin/env bash
# FlakeCourt demo (<2 min): short soak -> statistics -> dispatcher -> report.
# Seeded demo data, disclosed. Tirion is NOT run by this script.
set -euo pipefail
cd "$(dirname "$0")"
echo "== FlakeCourt demo (seeded synthetic sample tests, disclosed) =="
echo "-- 1. Unit tests --"
node --test 2>&1 | tail -8
echo "-- 2. Short soak: 60 batches --"
rm -f runs/demo.jsonl runs/demo.state.json
node src/cli.js soak --log runs/demo.jsonl --state runs/demo.state.json --batches 60 --interval-ms 0
echo "-- 3. Dispatcher prepares Tirion prompt files (Tirion itself not run) --"
node src/cli.js dispatch --log runs/demo.jsonl --out prompts
echo "-- 4. Morning report --"
node src/cli.js report --log runs/demo.jsonl --out docs/morning-report-demo.md
echo "== Demo done =="
