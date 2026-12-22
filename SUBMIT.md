# Night Shift submission draft — FlakeCourt

- **Title:** FlakeCourt — the overnight flaky-test court
- **Track:** Best use of both tools (Tirion + Omega) — *aspirational; see
  honest status in README. Current evidence supports the soak/statistics/
  resume core; Tirion-primary and Omega-run qualifications are still open.*
- **Repo:** https://github.com/jkislew/flakecourt-nightshift (public, MIT)
- **WeMakeDevs account:** @albertosoldado (registered)
- **Deadline:** 24 Dec 2026, 01:29 WIB

## Description (draft, honest)

FlakeCourt soaks tests overnight in checkpointed batches, then tries each
suspect in the morning: flake rate with Wilson confidence intervals,
verdicts that separate flaky from broken, evidence-backed Tirion fix
prompts, and a verifier re-soak that rejects statistically unclear fixes.
Kill it mid-run and it resumes from the last checkpoint without redoing
finished batches — proven with a real `kill -9` test in the repo.
Sample tests are seeded synthetic demo targets, disclosed in code and
README. The ≥6 h unattended run started 21 Dec 2026 15:20 WIB; its JSONL log is in `runs/` (resumed after interruptions, disclosed honestly — not continuous).

## Remaining checklist (owner / browser steps)

- [ ] **Tirion model blocker:** sign in to ChatGPT or GitHub Copilot in
      Tirion, or provide a free-tier provider API key through a secure
      path. Local llama.cpp provider timed out (>8.5 min, no output).
      Then: run Tirion on `prompts/*.prompt.md`, commit its changes as
      Tirion-authored, update README status.
- [ ] **Omega execution approval + run:** approve running the installed
      `@future-agi/omega@1.8.3` binary, verify crew config against the real
      API, run the crew, keep the log.
- [ ] **SonarQube Cloud:** sign in with GitHub (jkislew) at
      https://sonarcloud.io → import `jkislew/flakecourt-nightshift` →
      confirm quality gate on `main` is PASS (do not weaken the gate) →
      paste project link here. `sonar-project.properties` is ready
      (projectKey placeholder must match the imported project).
- [ ] **After 21:49 WIB 21 Dec:** verify night run complete
      (`grep run-complete runs/night-run-2026-12-21.jsonl`), generate final
      morning report, commit + push final log.
- [ ] **Final demo video ≤ 3 min:** show Tirion + agents running +
      pull-the-plug. Storyboard: `docs/video-storyboard.md`.
- [ ] **Feedback form** for Tirion/Omega.
- [ ] **Submit** on WeMakeDevs as @albertosoldado before 24 Dec 01:29 WIB:
      repo URL, SonarQube link, run log, video URL. Social links: leave
      empty (no X).
