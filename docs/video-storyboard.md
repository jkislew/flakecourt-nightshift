# Demo video storyboard (≤3 min) + script

Current asset: `docs/demo-video.mp4` — an honest terminal screencast
(text slides rendered with ffmpeg from real demo/pull-the-plug output),
labelled as such in-frame. It does NOT show Tirion or Omega running,
because they have not run yet. Re-record the final video after the
Tirion model blocker and Omega execution are resolved.

| Time | Visual | Narration / on-screen text |
|---|---|---|
| 0:00–0:20 | Title + problem | "Flaky tests waste mornings. FlakeCourt tries them overnight." |
| 0:20–0:50 | `bash demo.sh` terminal | Soak batches checkpointing; seeded demo disclosed on screen. |
| 0:50–1:20 | Morning report table | Flake rates + Wilson CI; payment-gateway is broken, not flaky. |
| 1:20–1:50 | Dispatcher prompts | Evidence → Tirion prompt files (final video: Tirion actually fixing). |
| 1:50–2:30 | Pull-the-plug | `kill -9`, resume from batch 11, no batch redone. |
| 2:30–3:00 | Night-run log + honest status | ≥6 h run log, what is still open (SonarQube gate, Tirion/Omega). |
