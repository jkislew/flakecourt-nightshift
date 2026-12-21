# Fix flaky test: search-index-lag

Evidence from FlakeCourt soak (seeded demo target, disclosed):
- File: sample/search.test.js
- Runs: 60, failures: 3
- Flake rate: 5.0% (Wilson 95% CI 1.7%–13.7%)
- Verdict: flaky

Task: find the root cause of the intermittent failure and fix the test
or the code under test. Do not add retries, sleeps, or skip markers to
mask the failure. Keep the change minimal. The fix is accepted only if
a verifier re-soak (3x batches) shows a materially lower failure rate
and the SonarQube Cloud quality gate passes on main.
