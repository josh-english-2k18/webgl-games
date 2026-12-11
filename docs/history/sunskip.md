# Sunskip · 2026-12-11

[Game source](../../experiments/games/space-combat/asteroids/codex/gpt-6-sunskip/index.html) · [Flight tests](../../tests/experiments/asteroids/asteroids-sunskip.test.mjs) · [Asteroids laboratory](../experiments/asteroids/index.md) · [Evaluation method](../methodology/model-evaluation.md)

## Trial

The owner asked for an original take on Asteroids in one standalone WebGL or WebGPU HTML file, following a close look at every existing example. The comparison includes the builder's harness, design judgment, visual craft, fun and finish. The starting checkout was `16a822bf9bb28adfb0396147a7d5dfa07c22355b`. The session identifies Codex based on GPT-6. I wrote fresh game code and tests in this session. I had access to the prior source and owner feedback recorded in the repository. There was no owner playtest or external intervention during the build.

The question I chose was whether each kill could create a flight decision. A gold sunstone breaks into a ring. A pilot who threads it gains four seconds and launches the twelve orbiting pieces as a volley. The quickest line through one opening may leave the next rock behind a wing. A slower center pass can repair the hull. On a return visit the pilot can race a violet projection of their fastest flight.

## What I took from the 18 examples

These are source observations and design decisions. The [design notes](../design/philosophy.md), [Astra workbench](../workbenches/astra-meridian.md) and [Afterimage trial](afterimage.md) also informed the build.

| Comparison | Decision for Sunskip |
| --- | --- |
| GPT-5 and Grok 4 | Keep the first action as simple as pointing and firing. Use a fixed clock for acceleration, drag and shot timing. |
| Vesper Belt and Composer | Borrow the idea of a short-range pull for the final approach. Frame the starting ship as a moving portrait and give the chase camera a stable firing line. |
| Glassquall and Sunseed | The lance separates successive impacts in time and the embers outlive a kill. Leave the opening playable even if the pilot misses on the first pass. |
| Coilwake and Gyrewake | A rock can become ammunition. Let the player see every piece in orbit before a single crossing releases the whole volley. |
| Tempest Meridian and its 3D conversion | Check the earliest swept impact. Use the same local axes for flight, the chase boom and off-screen cues. |
| Astra Meridian and ARGON | Use one gun solution for aiming and display. Reward the actual path flown through a shape. |
| AetherTwin and Singularity | Their moving endpoints define the attack. Use the actual orbit position of each fragment as its launch point. |
| Afterimage and Hollow Reach | A recorded flight makes a useful personal benchmark. The prior feedback on planar flight and the curved bores suggested making depth essential to scoring. |
| Diamond Anvil and Neon Shear | Each game turns a material change into an action. Keep the sunstone's transformation legible by reserving gold for the target and green for the opening. |

## Implementation and iteration

Daybreak starts with a stationary target on the nose. High Tide climbs into moving targets. Sundown doubles back across the earlier flight path. Flight runs at 120 Hz. A ring can turn to face a returning pilot at a distance. Its normal freezes within 34 meters so turning the ring alone cannot award a pass. The scoring test interpolates the ship's center at the crossing of that plane. The debris and ship use spherical contact approximations. The cosmetic rock mesh has more detail than its collision surface.

The game renders the sky into six cube faces and lights the racer and rocks against that environment. The opening uses the flight model's ship mesh. Projecting its vertices revealed a cropped wing on some aspect ratios and led to a framing adjustment. The first scripted flight outran the later heats' counterattacks. I shortened the initial warning interval, moved the later sunstones onto curved paths and added a short burst of acceleration on boosted passes. A high-speed regression exposed an endpoint filter that skipped the nearer of two targets. The filter now compares the bounds of both swept paths.

## Verification

Game SHA-256 at the local check was `cec16bf8123df5d62b8bdc978c5a696a8c8b7394aad3b6b08bf1e5fe15e3bc5f`.

- `node --experimental-vm-modules --test tests/experiments/asteroids/asteroids-sunskip.test.mjs` passed 11 tests against the inline scripts with Node 22.22.2 and no third-party modules. A steering controller using flight inputs cleared 5, 7 and 9 rings in 11.72, 17.01 and 24.10 simulated seconds. It scored 221,550 points. It reads target coordinates directly, so these times say little about human difficulty.
- A separate temporary Node adapter exercised the title, guide, launch, firing and boost, first passage, blur pause, resume, resize, timeout, retry and heat transition. Renderer calls used stubs with finite buffer checks. Four shader pairs compiled and linked independently in an ANGLE SwiftShader OpenGL ES 3 context.
- Manual checks remain open for startup and the cost of the sky bake, the first turn after a boost, ring and fragment contrast, pointer capture, touch reach, the mix of engine and music, ghost readability and sustained frame pacing. No browser automation, screenshots or live GPU claims are part of this trial.
