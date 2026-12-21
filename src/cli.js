#!/usr/bin/env node
// FlakeCourt CLI: soak | report | dispatch | verify
import { writeFileSync } from 'node:fs';
import { runSoak } from './soak.js';
import { buildReport } from './report.js';
import { dispatch } from './dispatcher.js';
import { verify } from './verifier.js';

function args(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[i + 1] ?? 'true', i++;
  }
  return out;
}

const [cmd, ...rest] = process.argv.slice(2);
const a = args(rest);

if (cmd === 'soak') {
  const logPath = a.log ?? 'runs/soak.jsonl';
  const statePath = a.state ?? 'runs/soak.state.json';
  const totalBatches = Number(a.batches ?? 60);
  const intervalMs = Number(a['interval-ms'] ?? 0);
  console.log(`[flakecourt] soak start/resume log=${logPath} batches=${totalBatches} intervalMs=${intervalMs} at=${new Date().toISOString()}`);
  const r = await runSoak({
    logPath, statePath, totalBatches, intervalMs,
    seed: a.seed ?? 'flakecourt-demo',
    onBatch: (b) => { if (b % 10 === 0 || intervalMs >= 1000) console.log(`[flakecourt] checkpoint batch=${b} at=${new Date().toISOString()}`); },
  });
  console.log(`[flakecourt] soak done resumedFrom=${r.resumedFromBatch} ranThisProcess=${r.batchesRunThisProcess} total=${r.totalBatches} at=${new Date().toISOString()}`);
} else if (cmd === 'report') {
  const md = buildReport(a.log ?? 'runs/soak.jsonl');
  if (a.out) { writeFileSync(a.out, md); console.log(`wrote ${a.out}`); }
  console.log(md);
} else if (cmd === 'dispatch') {
  const written = dispatch(a.log ?? 'runs/soak.jsonl', a.out ?? 'prompts');
  console.log(`dispatcher prepared ${written.length} Tirion prompt file(s) (Tirion not run by this tool):`);
  for (const p of written) console.log(`- ${p}`);
} else if (cmd === 'verify') {
  const rows = await verify({
    beforeLog: a.log ?? 'runs/soak.jsonl',
    verifyLog: a['verify-log'] ?? 'runs/verify.jsonl',
    verifyState: a['verify-state'] ?? 'runs/verify.state.json',
    batches: Number(a.batches ?? 90),
  });
  for (const r of rows) console.log(`${r.testId}: accepted=${r.accepted} (${r.reason})`);
} else {
  console.error('usage: node src/cli.js <soak|report|dispatch|verify> [--log path] [--batches n] [--interval-ms n] [--out path]');
  process.exit(2);
}
