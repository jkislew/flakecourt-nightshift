// Morning report generator: reads a soak JSONL log, tells the truth,
// including what failed and what is still unknown.
import { readLog, completedBatches } from './soak.js';
import { summarize } from './stats.js';

const pct = (x) => `${(x * 100).toFixed(1)}%`;

export function buildReport(logPath, { title = 'FlakeCourt morning report' } = {}) {
  const records = readLog(logPath);
  const start = records.find((r) => r.type === 'run-start');
  const complete = records.find((r) => r.type === 'run-complete');
  const resumes = records.filter((r) => r.type === 'run-resume');
  const batches = completedBatches(records).size;
  const stats = summarize(records);
  const firstAt = records[0]?.at ?? null;
  const lastAt = [...records].reverse().find((r) => r.at)?.at ?? null;
  const elapsedH = firstAt && lastAt
    ? ((Date.parse(lastAt) - Date.parse(firstAt)) / 3_600_000).toFixed(2)
    : '0.00';

  const lines = [];
  lines.push(`# ${title}`, '');
  lines.push(`- Log: \`${logPath}\``);
  lines.push(`- Run started: ${start?.at ?? 'unknown'} (UTC)`);
  lines.push(`- Last record: ${lastAt ?? 'none'} (UTC) — elapsed ${elapsedH} h`);
  lines.push(`- Batches checkpointed: ${batches}${start ? ` / ${start.totalBatches}` : ''}`);
  lines.push(`- Status: ${complete ? 'COMPLETE' : 'IN PROGRESS / INTERRUPTED (not claimed complete)'}`);
  lines.push(`- Resumes after interruption: ${resumes.length}` +
    (resumes.length ? ` (${resumes.map((r) => `from batch ${r.resumedFromBatch}`).join(', ')})` : ''));
  lines.push('- Disclosure: sample tests are seeded synthetic demo targets (see src/sample.js).');
  lines.push('');
  lines.push('| Test | File | Runs | Failures | Flake rate | Wilson 95% CI | Verdict |');
  lines.push('|---|---|---:|---:|---:|---|---|');
  for (const t of stats) {
    lines.push(`| ${t.testId} | ${t.file ?? ''} | ${t.runs} | ${t.failures} | ${pct(t.rate)} | ${pct(t.low)}–${pct(t.high)} | ${t.verdict} |`);
  }
  lines.push('');
  const flaky = stats.filter((t) => t.verdict === 'flaky');
  const broken = stats.filter((t) => t.verdict === 'broken');
  lines.push('## Verdicts');
  lines.push(`- Flaky (fix or quarantine with evidence): ${flaky.map((t) => t.testId).join(', ') || 'none'}`);
  lines.push(`- Broken, not flaky (real bug, do not retry-mask): ${broken.map((t) => t.testId).join(', ') || 'none'}`);
  lines.push(`- Stable: ${stats.filter((t) => t.verdict === 'stable').map((t) => t.testId).join(', ') || 'none'}`);
  lines.push('');
  lines.push('## Honest limitations');
  lines.push('- Seeded demo data: rates reflect seeded probabilities, not a production suite.');
  lines.push('- No fix is claimed here. Dispatcher prompts are prepared for Tirion;');
  lines.push('  a fix only counts after the verifier re-soak shows a lower rate.');
  lines.push('');
  return lines.join('\n');
}
