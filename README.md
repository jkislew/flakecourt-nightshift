# FlakeCourt — overnight flaky-test hunter

FlakeCourt soaks a test suite overnight, batch by batch with durable
checkpoints, then puts each suspect test "on trial" in the morning:
flake rate with a Wilson confidence interval, a verdict
(**stable / flaky / broken / insufficient-data**), evidence-backed fix
prompts for Tirion, and a verifier re-soak that rejects fixes whose
improvement is not statistically clear. If the machine dies at 3 a.m.,
the run resumes from the last checkpoint without redoing finished batches.

Built for the WeMakeDevs × Sonar × Future AGI **Night Shift** hackathon
(deadline 24 Dec 2026, 01:29 WIB).

## Honest status (read this first)

This README discloses exactly what was and was not done. Nothing below is
claimed beyond the evidence in this repo.

| Qualification item | Status |
|---|---|
| Public repo + OSS license + README | ✅ this repo, MIT |
| Unattended run ≥ 6 h | ⏳ **started 21 Dec 2026 15:20:41 WIB** (08:20:41 UTC), 390 batches × 60 s ≈ 6 h 29 m, ETA 21:49 WIB. Log: `runs/night-run-2026-12-21.jsonl`. **Not claimed complete until it finishes.** |
| Pull-the-plug resume | ✅ real test 21 Dec 2026: `kill -9` after batch 11, resume from batch 11, 40 unique checkpoints, 200 results, no duplicated batch. Evidence: `runs/pull-the-plug-2026-12-21.log` + `runs/pull-the-plug.jsonl` |
| Tirion as primary build tool | ❌ **NOT met yet — blocker, see below.** Tirion 0.5.0 is installed, but the only available provider was a local llama.cpp model; a test prompt produced no output after >8.5 minutes (CPU prefill), so it could not practically write this code. The dispatcher prepares Tirion prompt files (`prompts/*.prompt.md`); Tirion has **not** written code in this repo. |
| Agents running on Omega | ❌ **NOT met yet.** `@future-agi/omega@1.8.3` was installed in an isolated folder on 21 Dec 2026 (`added 3 packages in 22s`), version confirmed from its `package.json`. The Omega binary was **not executed** in this session (execution-risk flag; awaiting explicit go-ahead), and no crew has run on Omega. Crew design: `docs/omega-crew-plan.md` (labelled unverified). |
| SonarQube Cloud quality gate PASS on main | ❌ not yet — needs GitHub OAuth import by the account owner. `sonar-project.properties` is ready; steps in `SUBMIT.md`. **No PASS is claimed.** |
| Demo video ≤ 3 min | ⏳ 72 s terminal screencast at `docs/demo-video.mp4` (text slides from real output, labelled in-frame; storyboard `docs/video-storyboard.md`). It does not show Tirion/Omega running; final video must be re-recorded after the 6 h run and once Tirion/Omega actually run. |
| Feedback form (Tirion/Omega) | ❌ not yet — owner step. |

### Tools actually used to build this scaffold

- **Muse (Torque), an AI agent, wrote this scaffold code** on 21 Dec 2026.
  That is disclosed here as required ("other AI tools allowed, must be
  listed in README"). It does **not** satisfy "Tirion as primary tool".
- **Tirion 0.5.0.983** installed at `~/.local/bin/tirion` (SonarSource
  installer, signature verified, 20 Dec 2026). Configured provider:
  local llama.cpp only. Test: `tirion --prompt "Reply with exactly:
  TIRION_OK"` — no output after >8.5 minutes, process stopped.
  **Blocker:** needs the owner to sign in to ChatGPT / GitHub Copilot in
  Tirion, or provide a free-tier provider API key through a secure path.
  Until then Tirion cannot honestly be the primary tool.
- **Omega `@future-agi/omega@1.8.3`** installed isolated (not global),
  Node ≥ 22.18 satisfied (v24.22.1). Not executed yet; see above.
- Node.js v24.22.1, `node --test`, ffmpeg. **Zero runtime dependencies.**

### Seeded demo disclosure

The sample tests in `src/sample.js` are **seeded synthetic demo targets**,
not a production suite: `checkout-total` (stable), `cache-race` (25%
seeded failure), `timezone-boundary` (12%), `search-index-lag` (5%),
`payment-gateway` (98% — broken, not flaky). Outcomes are deterministic
per `(seed, testId, iteration)`, so every run is reproducible and auditable.

## Crew architecture (design; Omega wiring unverified)

| Role | Job | Implemented as |
|---|---|---|
| Runner | soak batches, checkpoint each batch | `src/soak.js` |
| Statistician | flake rate + Wilson interval, flaky vs broken | `src/stats.js` |
| Dispatcher | evidence → Tirion prompt file per suspect (does not run Tirion) | `src/dispatcher.js` |
| Verifier | re-soak, accept only statistically clear fixes | `src/verifier.js` |
| Reporter | morning report, failures admitted | `src/report.js` |

Intended Omega shape (from Omega 1.8.3 package README: `omega.studio.json`
manifest with `workflow`/`team`/`agent` entries, `defineTeam()` /
`defineWorkflow()`): one team entry whose agents call the modules above as
tools, handing every code change to Tirion and merging nothing before the
SonarQube gate passes. See `docs/omega-crew-plan.md` — **plan, not verified
by execution**.

## Run it

```bash
node --test                                   # 5 tests
bash demo.sh                                  # <2 min demo, real output in docs/demo-output.txt
node src/cli.js soak --log runs/soak.jsonl --state runs/soak.state.json --batches 390 --interval-ms 60000
node src/cli.js report --log runs/soak.jsonl --out docs/morning-report.md
node src/cli.js dispatch --log runs/soak.jsonl --out prompts
node src/cli.js verify --log runs/soak.jsonl --batches 90
```

Resume is automatic: re-running the same `soak` command continues from the
last checkpoint in the JSONL log. Completed batches are never redone; only
a batch interrupted before its checkpoint line is rerun.

## Layout

```
src/        soak, stats, sample (seeded), dispatcher, verifier, report, cli
test/       node --test suite (5 tests)
runs/       real run logs (night run, pull-the-plug, demo)
prompts/    dispatcher-generated Tirion prompt files
docs/       demo output, morning report, Omega crew plan, video storyboard
SUBMIT.md   submission draft + remaining checklist
sonar-project.properties
```

## License

MIT — see `LICENSE`.
