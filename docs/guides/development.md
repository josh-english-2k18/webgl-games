# Development

[Documentation map](../README.md) · [Testing](testing.md) · [Publishing](publishing.md)

## Run locally

From the repository root:

```sh
python3 scripts/serve.py --port 8000
```

Open <http://localhost:8000/> for a local catalog. The helper serves canonical nested HTML and redirects legacy root names. A plain `python3 -m http.server 8000` also serves canonical paths, but does not emulate Jekyll legacy permalinks. When serving from the parent workspace, prefix canonical source paths with `/webgl-games/`.

There is no game build step or package install. The Python tools use the standard library and require Python 3.9+. Browser libraries are pinned external imports, so CDN access is required. Avoid `file://` for module-based games. Audio tools expect local audio and a playback gesture; Auralith optionally uses microphone permission on localhost/HTTPS.

## Find the owning artifact

Use the [catalog](../catalog.md) or `python3 scripts/repo.py show <id> --json`. Sources live under `experiments/`, not at the root. Read the dossier and scoped instructions before a major edit; read the [design philosophy](../design/philosophy.md) for new experiments.

Most newer artifacts use Three.js `0.174.0`; originals retain r128, GPT-5 retains `0.161.0`, and the Grok 4 baseline retains `0.178.0`. Matrix mixes r128 core with `0.132.2` example scripts. Chess also uses chess.js `1.4.0`; Auralith uses lamejs `1.2.1`. Exact script/import-map/stylesheet URLs are recorded per dossier. Do not normalize dependencies as incidental cleanup.

## Change workflow

1. Inspect `git status` and the task packet; preserve unrelated edits and scoped model-evaluation evidence.
2. Change the intended artifact, or add a variant under its owning family. Keep one authoritative standalone entry point; do not add root HTML.
3. Update the registry's intent, controls, provenance, relationships, contracts, symbols, tests, and evidence as needed. For Asteroids, preserve the builder label/version, attribution status, creative alias, and intervention history.
4. Run `python3 scripts/repo.py generate`, then inspect the generated diff. Dossiers, family indexes/instructions, catalog tables, and legacy pages are derived.
5. Run `python3 scripts/repo.py check`, relevant [tests](testing.md), and `git diff --check`.
6. Record meaningful outcomes under `docs/history/` or the relevant workbench. Source descriptions are not substitutes for recorded acceptance.
7. Report exact checks and remaining limits. Local editing does not authorize a commit, push, or deployment.

New artifacts need a unique stable ID, canonical nested `path`, family/category, dossier path, summary/intent/controls, provenance, role/relationships, contracts/symbols/tests where known, verification limits, and compatibility aliases if previously published. A new artifact can use its canonical path without a legacy alias; adding an old alias must never collide with an existing published route.

If source complexity grows, place authored `src/` and `assets/` inside that artifact's directory. Native adaptations and private workspace experiments remain separate projects with their own dependencies and publishing rules.
