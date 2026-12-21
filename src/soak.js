// Soak runner with checkpoint/resume.
//
// Durability model (the pull-the-plug contract):
// - Results are appended to a JSONL log, one line per test result, fsynced
//   at the end of every batch, followed by a {"type":"checkpoint"} line.
// - A small state file records nextBatch. It is written atomically
//   (tmp file + rename) AFTER the batch's JSONL lines are durable.
// - On restart, the runner reconciles state with the JSONL log: the highest
//   checkpointed batch in the log wins. Completed batches are never redone;
//   a batch interrupted mid-write (no checkpoint line) is the only one rerun.

import { appendFileSync, existsSync, fsyncSync, openSync, closeSync, readFileSync, renameSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { SAMPLE_TESTS, runSampleTest } from './sample.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function readLog(logPath) {
  if (!existsSync(logPath)) return [];
  return readFileSync(logPath, 'utf8')
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter(Boolean);
}

export function completedBatches(records) {
  const done = new Set();
  for (const r of records) if (r.type === 'checkpoint') done.add(r.batch);
  return done;
}

function appendDurable(logPath, lines) {
  const fd = openSync(logPath, 'a');
  try {
    appendFileSync(fd, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
    fsyncSync(fd);
  } finally { closeSync(fd); }
}

function writeStateAtomic(statePath, state) {
  const tmp = `${statePath}.tmp`;
  writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n');
  renameSync(tmp, statePath);
}

/**
 * Run (or resume) a soak.
 * options: { logPath, statePath, totalBatches, intervalMs, seed, tests,
 *            runId, onBatch, now }
 * Returns { runId, batchesRunThisProcess, resumedFromBatch, totalBatches, done }
 */
export async function runSoak(options) {
  const {
    logPath, statePath, totalBatches, intervalMs = 0,
    seed = 'flakecourt-demo', tests = SAMPLE_TESTS,
    runId = `run-${new Date().toISOString()}`, onBatch = null,
  } = options;
  mkdirSync(dirname(logPath), { recursive: true });
  mkdirSync(dirname(statePath), { recursive: true });

  const prior = readLog(logPath);
  const done = completedBatches(prior);
  let nextBatch = 0;
  while (done.has(nextBatch)) nextBatch += 1;
  const resumedFromBatch = nextBatch;

  const startedAt = prior.find((r) => r.type === 'run-start')?.at ?? new Date().toISOString();
  if (prior.length === 0) {
    appendDurable(logPath, [{
      type: 'run-start', runId, at: startedAt, totalBatches, intervalMs, seed,
      seededDemo: true,
      disclosure: 'Sample tests are seeded synthetic demo targets; see src/sample.js.',
    }]);
  } else if (nextBatch < totalBatches) {
    appendDurable(logPath, [{
      type: 'run-resume', runId, at: new Date().toISOString(),
      resumedFromBatch, completedBatches: done.size,
    }]);
  }

  let batchesRunThisProcess = 0;
  for (let batch = nextBatch; batch < totalBatches; batch++) {
    const at = new Date().toISOString();
    const results = tests.map((t) => ({ ...runSampleTest(t, batch, seed), batch, at }));
    appendDurable(logPath, [
      ...results,
      { type: 'checkpoint', batch, at: new Date().toISOString(), results: results.length },
    ]);
    writeStateAtomic(statePath, {
      runId, startedAt, updatedAt: new Date().toISOString(),
      totalBatches, intervalMs, nextBatch: batch + 1,
      done: batch + 1 >= totalBatches,
    });
    batchesRunThisProcess += 1;
    if (onBatch) onBatch(batch, results);
    if (intervalMs > 0 && batch + 1 < totalBatches) await sleep(intervalMs);
  }

  const finished = nextBatch >= totalBatches || batchesRunThisProcess > 0;
  if (finished && resumedFromBatch + batchesRunThisProcess >= totalBatches) {
    const already = readLog(logPath).some((r) => r.type === 'run-complete');
    if (!already) {
      appendDurable(logPath, [{ type: 'run-complete', runId, at: new Date().toISOString(), totalBatches }]);
    }
  }
  return { runId, batchesRunThisProcess, resumedFromBatch, totalBatches, done: true };
}
