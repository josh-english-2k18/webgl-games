# Afterimage flight trial · 2026-11-18

The owner asked Codex to study every existing standalone Asteroids game and build its own entry for frontier-model evaluation. The starting checkout was `a6c4535`, with fourteen Asteroids entries. The session identifies the builder as Codex based on GPT-6. Three read-only source reviews covered the existing entries. The implementing agent authored the flight simulation, artwork, sound, interface, and tests in a new standalone file. There was no source-copy baseline or owner playtest during this build. [Game source](../../experiments/games/space-combat/asteroids/codex/gpt-6/index.html) · [Evaluation method](../methodology/model-evaluation.md)

## What informed the build

These observations come from source and the existing development records. Different starting points and amounts of iteration limit comparisons. [Asteroids family](../experiments/asteroids/index.md) · [Development log](development-log.md)

| Entry reviewed | Design evidence that shaped the decision |
| --- | --- |
| Vesper Belt | Its pickup pull and heat-sensitive reticle show ship state on the field. The rewind destination belongs on the field too. |
| Vesper Belt Composer | Shot framing and grading give the same belt a different character. A close hangar view can introduce the skiff, while a fixed overhead battle view keeps the entire flight trace visible. |
| Glassquall | The Phase Lance spends one action on traversal and attack, with successive hits separated in time. Rewind should open a firing angle as it moves the pilot to safety. |
| Sunseed | Embers linger before falling into the star, giving the player time to act on the result of a kill. A stationary impact imprint likewise keeps an earlier shot relevant. |
| Coilwake | Recoil and the slung rock explain the origin of a cascade. An echo round should visibly leave the recorded muzzle on the recorded tick. |
| Gyrewake | Successive lock rings and audio cues make the decision to wait readable. A filling recorder and a visible return point give the rewind a predictable availability. |
| Tempest Meridian | Swept impacts and per-target tracking protect fast-moving shots. Afterimage resolves the earliest relative contact in each simulation step. |
| Tempest Meridian 3D | The historical yaw and HUD fixes expose the cost of disagreement between input, view, and simulation. A fixed shared projection is sufficient for this experiment. |
| Astra Meridian | Muzzles and predictive markers share a solver. Afterimage draws the trail from the samples that actually drive the echo. |
| ARGON // Armillary | The ion wake, visible tethers, and delayed pinch show setup and payoff at different times. A mark connects the original impact with the moving rock until the other timeline hits. |
| AetherTwin | The blade's endpoints determine its damage lane. A rewind route needs equally trustworthy endpoints, especially when the pilot crosses the wrap seam. |
| AetherTwin Singularity | The spring, blade, swap, and distinct sound cues make two craft legible. Here the amber pilot can change course while the cyan craft has one fixed recording. |
| GPT-5 Neo | Distinct shot profiles and damage feedback keep a compact arsenal readable. Amber and cyan shots share ballistics so their colors can identify authorship. |
| Grok 4 open world | Mouse steering makes picking a heading direct. The pointer, skiff, and rocks need the same viewport-to-arena transform when the window changes size. |

## Flight contract

The skiff records 361 samples spanning three seconds at 120 Hz. Each sample keeps pose, velocity, thrust, bank, and any gun discharge from that tick. Rewind restores flight motion and releases an echo to replay those samples. The world clock, hull, score, existing projectiles, and rock damage continue forward. A six-second recharge leaves time to see the replay finish and prepare another pass.

A hit on a surviving rock leaves a four-second imprint at the point of contact. A shot from the opposite timeline can hit the moving rock or the old imprint to crosscut it for triple points and suppress its fragments. A pilot can deliberately tag several rocks in one pass. The last sector's ringed relay core requires a crosscut. The first three sectors introduce inward drift, opposing curtains, and crossing lanes.

The WebGL renderer uses an authored faceted skiff, seeded rock meshes, and a sky shader baked on resize. A Canvas 2D fallback shares the meshes and flight code. Keyboard, mouse, touch, and synthesized audio run without external files. The opening belt uses a fixed seed for repeat runs.

## Evidence from this build

- The focused Node suite runs the inline production simulation and mesh builders. Nine cases cover recording through wrap, replayed shots striking a drifting rock's old imprint, expiry and splitting, relative swept contact, hit ordering, hull recovery, sector completion, terminal state, and the final core. [Regression suite](../../tests/experiments/asteroids/asteroids-afterimage.test.mjs)
- A separate CPU flight drove heading, thrust, fire, and rewind through all four sectors of a 1120 × 650 arena. It reached mission completion in 105.42 simulated seconds with six crosscuts and 12,055 points. This establishes one reachable route through the production rules.
- Both shader pairs compiled and linked in a standalone ANGLE software OpenGL ES 2 context. A separate DOM/canvas-adapter smoke check exercised title, launch, recorder, manual, pause, resume, loss, and retry.
- Manual review remains open for ship and echo readability under overlapping fire, steering feel, touch reach, audio balance, and frame pacing. The CPU flight gives no human difficulty rating.

## Owner feedback

The owner identified the session as Astra 6.2 and rejected the planar arena as too close to a conventional Asteroids clone. The catalog now records that attribution. A second standalone entry places the pilot inside three flyable geodes. [Hollow Reach trial](hollow-reach.md)
