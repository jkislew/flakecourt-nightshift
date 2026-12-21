// SEEDED DEMO TARGET — disclosed honestly.
//
// These are NOT real production tests. They are a synthetic sample service
// whose failure probabilities are seeded on purpose so the soak runner,
// statistics, dispatcher and verifier can be demonstrated end-to-end in a
// hackathon without access to a real flaky suite. Outcomes are deterministic
// for a given (seed, testId, iteration) triple, so any run is reproducible
// and auditable: re-running the same seed yields the same pass/fail pattern.

function hash32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a) {
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SAMPLE_TESTS = [
  { testId: 'checkout-total', file: 'sample/checkout.test.js', failProbability: 0, note: 'stable control' },
  { testId: 'cache-race', file: 'sample/cache.test.js', failProbability: 0.25, note: 'seeded flaky: race between cache fill and read' },
  { testId: 'timezone-boundary', file: 'sample/time.test.js', failProbability: 0.12, note: 'seeded flaky: midnight-boundary assumption' },
  { testId: 'search-index-lag', file: 'sample/search.test.js', failProbability: 0.05, note: 'seeded mildly flaky: index lag' },
  { testId: 'payment-gateway', file: 'sample/payment.test.js', failProbability: 0.98, note: 'seeded broken: fails almost always, not flaky' },
];

/** Run one seeded sample test once. Returns a result record. */
export function runSampleTest(test, iteration, seed = 'flakecourt-demo') {
  const rng = mulberry32(hash32(`${seed}:${test.testId}:${iteration}`));
  const roll = rng();
  const passed = roll >= test.failProbability;
  return {
    type: 'result',
    testId: test.testId,
    file: test.file,
    iteration,
    passed,
    seeded: true,
    failProbability: test.failProbability,
    error: passed ? null : `seeded failure (${test.note})`,
  };
}
