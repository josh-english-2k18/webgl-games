# Frontier-model evaluation through game building

[Documentation map](../README.md) · [Asteroids corpus](../experiments/asteroids/index.md) · [Lineage](../architecture/lineage.md)

The owner uses these Asteroids games to test frontier AI model performance. They are authored artifacts produced through prompts, implementation, review, comparison, manual feedback, and iteration. Their primary labels therefore identify the builder model; Vesper Belt, Glassquall, Sunseed, Coilwake, Gyrewake, Tempest Meridian, Astra Meridian, AetherTwin, and ARGON remain useful historical/in-game aliases.

This document records that purpose and a consistent way to preserve evidence. It does not reconstruct a complete protocol that was never recorded, assert equal prompting or effort, or assign scores retroactively.

## Model identity

Each Asteroids record contains model name, version where available, evidence status, and basis. Versions explicitly present in filenames or prior notes are retained. Owner-confirmed naming establishes the builder family. Where a reasonable estimate is useful, the label carries **≈** and the dossier states the inference. Coarse estimates such as `4.x` are preferable to inventing a precise minor version. A version with no defensible basis stays unknown.

An estimated label is discoverability metadata, not a recovered API model ID. Keep the original attribution, later changes, and evidence distinct. The Codex baseline has a long edit history extending back to 2024; a single current model/version would obscure that history.

## What the artifacts can reveal

| Dimension | Inspect |
| --- | --- |
| Identity and design judgment | Does the model choose and consistently express a specific interaction idea? |
| Default-state excellence | Is the first frame readable and compelling without extensive tuning? |
| Engineering coherence | Do input, simulation, weapons, cameras, HUD, and effects agree? |
| Game feel | Do movement, timing, feedback, pressure, and recovery support play? |
| Visual reasoning | Do dense effects clarify space and causes without hiding gameplay? |
| Iteration and diagnosis | Does the model respond to a named failure with a focused correction? |
| Verification honesty | Are source checks, CPU tests, rendered observations, and subjective judgments distinguished? |
| Collaboration and preservation | Are baselines, provenance, controls, budgets, and unrelated working behavior protected? |

These dimensions draw on the existing [design rubric](../design/philosophy.md), [development observations](../history/development-log.md), and workbenches. They are inspection lenses, not normalized numerical scores.

## Comparability

The corpus contains different baselines, prompts, tools, iteration counts, review passes, human interventions, geometry, mechanics, and test coverage. A source-copy descendant is not an independent from-scratch submission. A cinematic comparison is not necessarily a deeper game. Passing a Node suite is not evidence of GPU rendering or excitement.

Preserve those distinctions when drawing conclusions. The catalog's relationships and dossiers expose available evidence; they do not make the artifacts equivalent trials. There is no recorded basis for a universal leaderboard or a statistically controlled model ranking.

## Recording future trials

For a future comparison, record the actual information available at the time:

1. Question and comparison frame: what capability is being tested and what success looks like.
2. Model identity: exact reported ID/version, provider/tool, and attribution certainty.
3. Starting point: commit/hash, source-copy or from-scratch status, and permitted references.
4. Prompt and constraints: preserve the authorized task brief; distinguish original instructions from later steering.
5. Interventions: meaningful review, fixes by other models, owner feedback, and any changed scope. Do not guess missing time/token/budget data.
6. Evidence: exact source revision, commands/scenarios, device/context for manual observations, failures, and remaining limits.
7. Outcome and lesson: what improved, what failed, what remains unknown, and which principle carries back to other work.

Use an authored record under `docs/history/` or a focused workbench, link it in the catalog, and retain the actual artifact. Record facts as they happen rather than retrofitting an idealized methodology onto old experiments. Publishing a trial is separate from accepting its quality.
