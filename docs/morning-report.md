# FlakeCourt morning report

- Log: `runs/night-run-2026-12-21.jsonl`
- Run started: 2026-12-21T08:20:40.927Z (UTC)
- Last record: 2026-12-22T06:33:35.124Z (UTC) — elapsed 22.22 h
- Batches checkpointed: 390 / 390
- Status: COMPLETE
- Resumes after interruption: 9 (from batch 2, from batch 125, from batch 155, from batch 158, from batch 165, from batch 230, from batch 265, from batch 274, from batch 321)
- Disclosure: sample tests are seeded synthetic demo targets (see src/sample.js).

| Test | File | Runs | Failures | Flake rate | Wilson 95% CI | Verdict |
|---|---|---:|---:|---:|---|---|
| payment-gateway | sample/payment.test.js | 390 | 380 | 97.4% | 95.3%–98.6% | broken |
| cache-race | sample/cache.test.js | 390 | 92 | 23.6% | 19.6%–28.0% | flaky |
| timezone-boundary | sample/time.test.js | 390 | 45 | 11.5% | 8.7%–15.1% | flaky |
| search-index-lag | sample/search.test.js | 390 | 23 | 5.9% | 4.0%–8.7% | flaky |
| checkout-total | sample/checkout.test.js | 390 | 0 | 0.0% | 0.0%–1.0% | stable |

## Verdicts
- Flaky (fix or quarantine with evidence): cache-race, timezone-boundary, search-index-lag
- Broken, not flaky (real bug, do not retry-mask): payment-gateway
- Stable: checkout-total

## Honest limitations
- Seeded demo data: rates reflect seeded probabilities, not a production suite.
- No fix is claimed here. Dispatcher prompts are prepared for Tirion;
  a fix only counts after the verifier re-soak shows a lower rate.

## Final run accounting (appended 22 Dec 2026, from the same log)

- Wall-clock: 21 Dec 2026 15:20:41 WIB to 22 Dec 2026 13:33:35 WIB
  (22 h 12 m 54 s), including all interruptions — this run was **not
  continuous**. It died and was resumed 9 times (from batches 2, 125, 155,
  158, 165, 230, 265, 274, and 321); the largest gaps between checkpoints
  were about 4.0 h (batches 164→165 and 229→230).
- Work completed: 390 / 390 checkpointed batches (batches 0–389, no gaps,
  no duplicates), 1,950 test results (5 tests × 390 batches), ending with a
  `run-complete` record (`totalBatches: 390`) at 2026-12-22T06:33:35.124Z.
- Checkpoint cadence while alive was 60 s per batch, i.e. about 6 h 29 m of
  scheduled batch intervals spread across the 22 h 13 m wall-clock window.
  The ≥6 h unattended-run claim therefore rests on total checkpointed batch
  time with disclosed interruptions, not on one continuous stretch.

## Still open at report time (not claimed done)

- Tirion sign-in/provider: Tirion has not written code in this repo yet.
- Omega ran only on its built-in echo model.
- SonarQube quality gate last seen "Not computed" — no PASS claimed without
  a fresh verification.
- Feedback form, final demo video/materials, and the WeMakeDevs submission
  itself (deadline 24 Dec 2026 01:29 WIB) are still to do.
