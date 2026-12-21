# FlakeCourt morning report

- Log: `runs/demo.jsonl`
- Run started: 2026-12-21T08:21:00.838Z (UTC)
- Last record: 2026-12-21T08:21:02.333Z (UTC) — elapsed 0.00 h
- Batches checkpointed: 60 / 60
- Status: COMPLETE
- Resumes after interruption: 0
- Disclosure: sample tests are seeded synthetic demo targets (see src/sample.js).

| Test | File | Runs | Failures | Flake rate | Wilson 95% CI | Verdict |
|---|---|---:|---:|---:|---|---|
| payment-gateway | sample/payment.test.js | 60 | 59 | 98.3% | 91.1%–99.7% | broken |
| timezone-boundary | sample/time.test.js | 60 | 10 | 16.7% | 9.3%–28.0% | flaky |
| cache-race | sample/cache.test.js | 60 | 7 | 11.7% | 5.8%–22.2% | flaky |
| search-index-lag | sample/search.test.js | 60 | 3 | 5.0% | 1.7%–13.7% | flaky |
| checkout-total | sample/checkout.test.js | 60 | 0 | 0.0% | 0.0%–6.0% | stable |

## Verdicts
- Flaky (fix or quarantine with evidence): timezone-boundary, cache-race, search-index-lag
- Broken, not flaky (real bug, do not retry-mask): payment-gateway
- Stable: checkout-total

## Honest limitations
- Seeded demo data: rates reflect seeded probabilities, not a production suite.
- No fix is claimed here. Dispatcher prompts are prepared for Tirion;
  a fix only counts after the verifier re-soak shows a lower rate.
