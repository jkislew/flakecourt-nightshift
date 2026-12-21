# Fix flaky test: payment-gateway

Evidence from FlakeCourt soak (seeded demo target, disclosed):
- File: sample/payment.test.js
- Runs: 60, failures: 59
- Flake rate: 98.3% (Wilson 95% CI 91.1%–99.7%)
- Verdict: broken

Task: find the root cause of the intermittent failure and fix the test
or the code under test. Do not add retries, sleeps, or skip markers to
mask the failure. Keep the change minimal. The fix is accepted only if
a verifier re-soak (3x batches) shows a materially lower failure rate
and the SonarQube Cloud quality gate passes on main.
