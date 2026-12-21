// Verifier: re-soak after a proposed fix and compare rates honestly.
// A fix is accepted only if the after-rate's Wilson upper bound is below
// the before-rate point estimate (conservative, small-sample aware).
import { runSoak, readLog } from './soak.js';
import { summarize, wilsonInterval } from './stats.js';

export function compare(before, after) {
  const b = wilsonInterval(before.failures, before.runs);
  const a = wilsonInterval(after.failures, after.runs);
  return {
    beforeRate: b.rate, afterRate: a.rate,
    afterHigh: a.high, beforeLow: b.low,
    accepted: after.runs >= 30 && a.high < b.rate,
    reason: after.runs < 30
      ? 'rejected: fewer than 30 verification runs'
      : a.high < b.rate
        ? 'accepted: after CI upper bound below before rate'
        : 'rejected: improvement not statistically clear',
  };
}

/** Re-soak `batches` more batches into a fresh log and compare per test. */
export async function verify({ beforeLog, verifyLog, verifyState, batches = 90, seed = 'flakecourt-verify' }) {
  await runSoak({
    logPath: verifyLog, statePath: verifyState,
    totalBatches: batches, intervalMs: 0, seed,
    runId: `verify-${new Date().toISOString()}`,
  });
  const before = new Map(summarize(readLog(beforeLog)).map((t) => [t.testId, t]));
  const after = summarize(readLog(verifyLog));
  return after.map((a) => ({
    testId: a.testId,
    ...(before.has(a.testId) ? compare(before.get(a.testId), a) : { accepted: false, reason: 'no baseline' }),
  }));
}
