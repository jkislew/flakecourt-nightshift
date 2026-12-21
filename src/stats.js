// Flake-rate statistics. Pure functions, no dependencies.

/** Wilson score interval for a binomial proportion (failures / runs). */
export function wilsonInterval(failures, runs, z = 1.96) {
  if (!Number.isInteger(runs) || runs <= 0) return { low: 0, high: 1, rate: 0 };
  if (failures < 0 || failures > runs) throw new RangeError('failures out of range');
  const p = failures / runs;
  const denom = 1 + (z * z) / runs;
  const centre = (p + (z * z) / (2 * runs)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * runs)) / runs)) / denom;
  return {
    rate: p,
    low: Math.max(0, centre - margin),
    high: Math.min(1, centre + margin),
  };
}

/**
 * Classify one test from its soak history.
 * - stable: never failed (with enough runs to say so)
 * - broken: fails (almost) always — a real bug, not flakiness
 * - flaky: sometimes passes, sometimes fails
 * - insufficient-data: too few runs to judge
 */
export function classify({ runs, failures }, { minRuns = 10 } = {}) {
  if (runs < minRuns) return 'insufficient-data';
  if (failures === 0) return 'stable';
  const { low, high } = wilsonInterval(failures, runs);
  if (failures === runs || low >= 0.9) return 'broken';
  if (high <= 0.01) return 'stable';
  return 'flaky';
}

/** Aggregate JSONL batch records into per-test statistics. */
export function summarize(records) {
  const byTest = new Map();
  for (const rec of records) {
    if (rec.type !== 'result') continue;
    const cur = byTest.get(rec.testId) ?? {
      testId: rec.testId, file: rec.file ?? null, runs: 0, failures: 0,
    };
    cur.runs += 1;
    if (!rec.passed) cur.failures += 1;
    byTest.set(rec.testId, cur);
  }
  return [...byTest.values()]
    .map((t) => ({ ...t, ...wilsonInterval(t.failures, t.runs), verdict: classify(t) }))
    .sort((a, b) => b.rate - a.rate || a.testId.localeCompare(b.testId));
}
