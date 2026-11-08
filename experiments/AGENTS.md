# Experiment source contracts

Read the root instructions, the owning family's scoped `AGENTS.md`, and the experiment dossier from `python3 scripts/repo.py show <id> --json`.

Each `index.html` is a standalone artifact. Preserve useful originals and compare variants deliberately. Define the whole experience before a new build: core loop, feel, camera, environment, HUD, feedback, visual risk, and live tuning. Read [the design philosophy](../docs/design/philosophy.md) for major iterations.

Visible glow particles require circular alpha/discard, capped point size, and valid first-frame buffers. Do not introduce raw textureless `PointsMaterial`; if safeguarded points still render as squares, use textured geometry. Invisible particles are a failed implementation. Preserve unrelated readability layers when fixing a visual effect.

The Asteroids family is model-evaluation evidence. Model-first filenames and dossier labels coexist with the original in-game titles. Preserve builder identity, baseline, review/iteration history, and attribution certainty; do not edit titles or gameplay incidentally to reorganize the corpus.

Treat CDN/import-map changes as dependency changes. Keep game assets and any future `src/` or `assets/` beneath the owning artifact directory; record new runtime requirements. There is no shared application build that needs to be introduced for the existing single-file games.

Source moves must coordinate metadata, scoped instructions, dossiers, test loaders, local serving, and legacy publication routes. Run the repository checker and relevant CPU suites. Browser tests and screenshots require explicit owner direction.
