# Omega crew plan — UNVERIFIED (not executed)

Status 21 Dec 2026: `@future-agi/omega@1.8.3` installed in an isolated
folder (`~/workspace/nightshift-openclaw-2026-12-20/omega`, npm log:
"added 3 packages in 22s"). Version, bin name (`omega`), and Node engine
(`>=22.18.0`) confirmed by reading its `package.json`. The binary was NOT
executed in this session because the install/read triggered a system
execution-risk check; running `omega --help` needs the owner's explicit
go-ahead. Nothing in this file is verified by execution.

## What the package README documents (read as text only)

- `omega --help`, `omega dev` (Omega Studio, loopback).
- Project manifest `omega.studio.json` with entries
  `{ id, kind: "workflow" | "team" | "agent", module, export }`.
- `defineWorkflow()` / `defineTeam()` results as entry exports.
- Docs: https://docs.futureagi.com/docs/omega/

## Planned manifest (to verify once execution is approved)

```json
{
  "name": "flakecourt",
  "entries": [
    { "id": "night-crew", "kind": "team", "module": "./src/omega-crew.js", "export": "team" }
  ]
}
```

Planned team agents, each wrapping an existing, tested module as a tool:
Runner (`src/soak.js`), Statistician (`src/stats.js`),
Dispatcher (`src/dispatcher.js`, hands prompt files to Tirion),
Verifier (`src/verifier.js` + SonarQube gate check),
Reporter (`src/report.js`).

Open questions before this can be called real:
1. Exact `defineTeam` / tool-registration API in 1.8.3 (needs docs or execution).
2. Model provider for Omega agents (same blocker as Tirion: no practical
   local model; needs owner sign-in or a free-tier API key via secure path).
3. Whether an echo/no-key backend can drive deterministic tool calls for the
   soak loop without an LLM in the hot path.

Until those are answered by a real run, FlakeCourt does not claim
"agents running on Omega".

## Update 21 Dec 2026 ~16:35 WIB — Omega EXECUTED (owner approved)

- `omega --help`, `omega doctor`, `omega auth status` ran for real
  (@future-agi/omega 1.8.3, Node v24.22.1). Doctor: core OK; warnings =
  no AI connection, shell sandbox, browser tools not ready.
- No model provider is configured (35 listed, none connected) — a real
  LLM still needs owner sign-in or a free-tier API key via secure path.
- Scaffolded a real project: `omega init omega-crew --model echo
  --category engineering` → `omega-crew/` (agent spec, workflow, eval).
- `omega validate --spec omega-crew/omega.agent.json` → OK (exit 0,
  no unresolved tools/skills). `omega workflow validate` → ok:true.
- `omega run --spec omega.agent.json --input "..."` → ran
  flakecourt-night-crew on the built-in **echo** model (no API key),
  output was the echo of the input. Honest limit: echo proves the
  Omega runtime/spec path executes; it is NOT an LLM crew doing
  reasoning yet. Deterministic soak/stats/report remain the real work.
