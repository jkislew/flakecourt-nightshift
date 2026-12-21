import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { wilsonInterval, classify, summarize } from '../src/stats.js';
import { runSampleTest, SAMPLE_TESTS } from '../src/sample.js';
import { runSoak, readLog, completedBatches } from '../src/soak.js';
import { buildReport } from '../src/report.js';
import { dispatch } from '../src/dispatcher.js';
import { compare } from '../src/verifier.js';

test('wilson interval contains rate and shrinks with n', () => {
  const small = wilsonInterval(25, 100);
  const big = wilsonInterval(250, 1000);
  assert.ok(small.low < 0.25 && small.high > 0.25);
  assert.ok(big.high - big.low < small.high - small.low);
  assert.equal(wilsonInterval(0, 0).rate, 0);
});

test('classify distinguishes stable, flaky, broken, insufficient', () => {
  assert.equal(classify({ runs: 100, failures: 0 }), 'stable');
  assert.equal(classify({ runs: 100, failures: 25 }), 'flaky');
  assert.equal(classify({ runs: 100, failures: 100 }), 'broken');
  assert.equal(classify({ runs: 100, failures: 98 }), 'broken');
  assert.equal(classify({ runs: 3, failures: 1 }), 'insufficient-data');
});

test('seeded sample is deterministic and disclosed', () => {
  const t = SAMPLE_TESTS.find((x) => x.testId === 'cache-race');
  const a = runSampleTest(t, 7);
  const b = runSampleTest(t, 7);
  assert.equal(a.passed, b.passed);
  assert.equal(a.seeded, true);
});

test('soak checkpoints and resume does not redo completed batches', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'flakecourt-'));
  try {
    const logPath = join(dir, 'soak.jsonl');
    const statePath = join(dir, 'state.json');
    const first = await runSoak({ logPath, statePath, totalBatches: 12, intervalMs: 0 });
    assert.equal(first.batchesRunThisProcess, 12);
    // Simulate a second process resuming toward a larger target.
    const second = await runSoak({ logPath, statePath, totalBatches: 20, intervalMs: 0 });
    assert.equal(second.resumedFromBatch, 12);
    assert.equal(second.batchesRunThisProcess, 8);
    const records = readLog(logPath);
    assert.equal(completedBatches(records).size, 20);
    const results = records.filter((r) => r.type === 'result');
    assert.equal(results.length, 20 * SAMPLE_TESTS.length);
    // No batch duplicated.
    const perBatch = new Map();
    for (const r of results) perBatch.set(r.batch, (perBatch.get(r.batch) ?? 0) + 1);
    for (const [, n] of perBatch) assert.equal(n, SAMPLE_TESTS.length);
    const stats = summarize(records);
    assert.equal(stats.find((s) => s.testId === 'checkout-total').verdict, 'stable');
    assert.ok(buildReport(logPath).includes('seeded synthetic demo'));
    const prompts = dispatch(logPath, join(dir, 'prompts'));
    assert.ok(prompts.length >= 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('verifier compare is conservative', () => {
  assert.equal(compare({ runs: 200, failures: 50 }, { runs: 200, failures: 0 }).accepted, true);
  assert.equal(compare({ runs: 200, failures: 50 }, { runs: 200, failures: 45 }).accepted, false);
  assert.equal(compare({ runs: 200, failures: 50 }, { runs: 10, failures: 0 }).accepted, false);
});
