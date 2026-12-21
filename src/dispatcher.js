// Dispatcher: turns soak evidence into a Tirion prompt file per suspect test.
//
// Honesty contract: this module only PREPARES prompt files. It does not run
// Tirion and does not claim Tirion wrote any code. A human (or a future
// Omega crew with a working model provider) runs e.g.
//   tirion --prompt "$(cat prompts/cache-race.prompt.md)"
// in an isolated worktree, then the verifier re-soaks before anything merges.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readLog } from './soak.js';
import { summarize } from './stats.js';

export function buildPrompt(t) {
  return [
    `# Fix flaky test: ${t.testId}`,
    '',
    `Evidence from FlakeCourt soak (seeded demo target, disclosed):`,
    `- File: ${t.file ?? 'unknown'}`,
    `- Runs: ${t.runs}, failures: ${t.failures}`,
    `- Flake rate: ${(t.rate * 100).toFixed(1)}% (Wilson 95% CI ${(t.low * 100).toFixed(1)}%–${(t.high * 100).toFixed(1)}%)`,
    `- Verdict: ${t.verdict}`,
    '',
    'Task: find the root cause of the intermittent failure and fix the test',
    'or the code under test. Do not add retries, sleeps, or skip markers to',
    'mask the failure. Keep the change minimal. The fix is accepted only if',
    'a verifier re-soak (3x batches) shows a materially lower failure rate',
    'and the SonarQube Cloud quality gate passes on main.',
    '',
  ].join('\n');
}

export function dispatch(logPath, outDir) {
  mkdirSync(outDir, { recursive: true });
  const suspects = summarize(readLog(logPath))
    .filter((t) => t.verdict === 'flaky' || t.verdict === 'broken');
  const written = [];
  for (const t of suspects) {
    const path = join(outDir, `${t.testId}.prompt.md`);
    writeFileSync(path, buildPrompt(t));
    written.push(path);
  }
  return written;
}
