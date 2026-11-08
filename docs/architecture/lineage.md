# Lineage & lessons

[Home](../README.md) · [Per-experiment catalog](catalog.md) · [Design philosophy](../design/philosophy.md)

The collection is a set of experiments, not one application with a single latest version. A polished descendant does not erase a useful original, and a comparison may explore a different question rather than improve every dimension. The catalog records documented relationships; a similar filename or model label alone is not proof of a direct source copy.

The [pre-organization README at 681092a](https://github.com/josh-english-2k18/webgl-games/blob/681092a66d9d8e39fde22ec28f5a16bc8dd1df5e/README.md) is a stable source for the earlier model/tool attribution retained in the catalog. First-tracked commit links identify when each current path entered this repository; they do not identify every person or model that later edited it.

## Particle and simulation families

| Family | Relationship | What the comparison teaches |
| --- | --- | --- |
| [Holograph](../experiments/morphing/holograph.md) → [Prismalith](../experiments/morphing/prismalith.md) | Original sketch → polished v2. | A strong default frame, legible density, named forms, and expressive controls turn a particle effect into an instrument. |
| [Causal Field](../experiments/systems/causal-field.md), [Signal City](../experiments/systems/signal-city.md) | Related system-visualization ideas; no direct-copy ancestry asserted. | Give every cloud, route, building, and pressure cue a semantic job. |
| [Gravity Loom](../experiments/gravity-loom/gravity-loom.md) | A deliberate test of the written design philosophy. | Beautiful craft and an exciting concept are separate axes. Recorded playtesting praised the former more than the latter. |
| [Vector Bloom](../experiments/vector-bloom/vector-bloom.md) → [Grok](../experiments/vector-bloom/vector-bloom-grok.md), [Composer](../experiments/vector-bloom/vector-bloom-composer.md) | Shared particle instrument; different comparison frames. | Grok tests feedback/pressure/combos; Composer tests cinematic direction. Neither substitutes for evaluating whether stream shaping is fun. |
| [Original Ball Physics](../experiments/kinetic-containment/ball-physics.md) → [Kinetic Containment](../experiments/kinetic-containment/kinetic-containment.md) | Preserved r128 baseline → module-based v2. | Density, palette, substepped collisions, and immediate controls matter as much as simulation machinery. |
| [Barycentric Dawn](../experiments/barycentric-dawn/barycentric-dawn.md) → [Composer](../experiments/barycentric-dawn/barycentric-composer.md), [AGY](../experiments/barycentric-dawn/barycentric-agy.md) | Main simulation plus cinematic and observatory comparisons. | Cinematic framing and telemetry are different ways to clarify physical behavior; neither should obscure the actual forces. |

Barycentric Dawn's iteration history is particularly useful: fixed squares, invisible particles, haystack arrows, spiderweb lines, dust piles, moth orbits, barycenter rain, and chasing fog were distinct observed failures. Keep their names and causes visible when changing the force layer. Local well particles should follow their source body, with other forces perturbing their streamlines rather than replacing them with generic world-space dust. See [DESIGN.md](../design/philosophy.md) and the [development log](../history/development-log.md).

## The space-combat branches

The documented guidance/flight chain is:

```text
Vesper Belt
  └─ Coilwake          mass: tether → sling → cascade → Overcoil
       └─ Gyrewake     guidance replaces the gravity weapon
            └─ Tempest Meridian     guidance/celestial quality iteration; planar
                 └─ Tempest Meridian 3D     direct copy → full XYZ conversion
                      └─ Astra Meridian    direct copy → piloting/fire control
                           └─ ARGON // Armillary    Astra engine → constellations
```

The arrows summarize relationships recorded in README/DEV_LOG/workbench notes; only the explicitly described direct copies establish byte-identical starting points. The tree is not a claim that every earlier branch shares a provable copy operation.

Vesper also has deliberate alternate frames:

| Variant | Identity | Keep distinct |
| --- | --- | --- |
| [Vesper Belt Composer](../experiments/asteroids/vesper-composer.md) | Cinematic presentation of the combat backbone. | Presentation quality and game feel need separate evaluation. |
| [Glassquall](../experiments/asteroids/glassquall.md) | Time: micro-hitstop, combo heat, charged Phase Lance. | The half-second around each kill. |
| [Sunseed](../experiments/asteroids/sunseed.md) | Light economy on a spherical shell: kindling, lumen, eruption, flare. | Continuous motion without hitstop/slow motion. |
| [Coilwake](../experiments/asteroids/coilwake.md) | Mass as weapon: tether, sling, cascade, Overcoil. | Rocks become ammunition; no borrowed star-core or time axis. |
| [AetherTwin](../experiments/asteroids/aethertwin.md) | Duality as geometry: ship/twin blade, traversal-cleaving swap, Quad. | The readable relationship between two endpoints is the weapon. |

[AetherTwin: Singularity](../experiments/asteroids/aethertwin-singularity.md) develops the duality frame with a magnetar/singularity binary, double-helix seekers, and a four-node overdrive cage. The notes establish shared design lineage with AetherTwin, not an exact direct-copy baseline. Its introduction commit preserves the Gemini 3.8 Flash first pass. Author descriptions of being an “ultimate” benchmark are historical claims, not a catalog ranking.

[Asteroids (GPT-5)](../experiments/asteroids/asteroids-gpt5.md) and [Asteroids (Grok 4)](../experiments/asteroids/asteroids-grok4.md) are earlier comparisons with different dependency versions. Keep them distinct from similarly named later files. [Vectorwing](../experiments/vectorwing/vectorwing.md) is a separate rail-shooter/camera reference.

## Where to continue the 3D branch

| File | Scope and evidence | Relevant records |
| --- | --- | --- |
| `experiments/games/space-combat/asteroids/gpt-5-6-sol/planar/index.html` | Preserved planar Tempest baseline; celestial and guidance iteration. | [DEV_LOG.md](../history/development-log.md) |
| `experiments/games/space-combat/asteroids/gpt-5-6-sol/3d/index.html` | Full spatial conversion, followed by user flight/HUD feedback; workbench ends at **Partial**. | [Gauntlet brief](../briefs/asteroids-3d-gauntlet.md), [workbench](../workbenches/tempest-meridian-3d.md) |
| `experiments/games/space-combat/asteroids/gpt-6-astra-estimated/index.html` | Separate piloting/fire-control derivative with focused nonbrowser regressions; manual ring/flicker/performance checks remain recorded. | [Astra workbench](../workbenches/astra-meridian.md), [Astra tests](../../tests/experiments/asteroids/asteroids-astra.test.mjs) |
| `experiments/games/space-combat/asteroids/gemini-4-argon/index.html` | Astra engine plus ion wake, constellation graph, lasso, pinch, quenchers, and Armillary Nova. | [DEV_LOG.md](../history/development-log.md), [ARGON tests](../../tests/experiments/asteroids/asteroids-argon.test.mjs) |

The original README called Tempest Meridian 3D completed. That wording was too broad given the workbench's final verdict. The organized catalog reports implementation scope and evidence separately. Old workbench phrases such as “no user observations yet” are historical snapshots followed by later observations in the same file; read the entire record before inferring current state.

Known diagnostic entry points from source:

| Variant | Callable diagnostics | Notes |
| --- | --- | --- |
| Tempest Meridian 3D | `window.__asteroids3DDiagnostics.run()` | Initialization also records `window.__asteroids3DDiagnosticsLast`. |
| Astra Meridian | `window.__asteroidsAstraDiagnostics.run()` and `.snapshot()` | Includes live render scale, quality tier, pixel budget, and frame timing. |
| ARGON // Armillary | `window.__asteroidsArgonDiagnostics.run()` | Also inherits Astra/3D diagnostic objects and readiness flags. |
| AetherTwin: Singularity | `window.__asteroidsGeminiDiagnostics.run()` | Deterministic diagnostics exposed by the variant. |

These are entry points, not fresh results. Node tests and CPU benchmarks cannot establish GPU rendering, comfort, input capture, mobile layout, frame rate, or excitement. Use [development & testing](../guides/development.md) for reproducible commands and limits.

## Audio, boards, and tactics

The documented audio series runs from [Fractal Music Visualizer](../experiments/audio-visualizers/fractal-original.md) through [MandelTone](../experiments/audio-visualizers/mandeltone.md) to [Waveglyph](../experiments/audio-visualizers/waveglyph.md). The lesson is to make music reshape structure, not just decorate a screen. [3D Audio Meter](../experiments/audio-meter/audio-meter.md), [Matrix](../experiments/audio-visualizers/matrix-audio.md), and [Auralith](../experiments/auralith/auralith.md) explore signal readability, theme, and a technical-console metaphor respectively. The version sequence does not establish exact source-copy ancestry for every file.

[Chess](../experiments/board-games/crownfield.md), [Go](../experiments/board-games/sente-garden.md), [Checkers](../experiments/board-games/crownline.md), and [Othello](../experiments/board-games/umbra-meridian.md) test known rulesets with atmosphere and board tools. Recorded feedback found them competent but less distinctive than the strongest custom systems. [Axiom Breach](../experiments/tactics/axiom-breach.md) and [Rift Conductor](../experiments/tactics/rift-conductor.md) explore more authored tactical loops, with plans, chains, pressure, and explicit consequences.

## Scope outside this repository

The parent workspace also contains private explanatory experiments and native game adaptations. Those are separate projects with their own instructions, dependencies, assets, budgets, and publishing rules. This public catalog intentionally inventories only files tracked here. Do not import a private experiment, native engine, or native asset bundle to make this collection look more complete.
