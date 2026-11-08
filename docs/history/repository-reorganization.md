# Repository reorganization — 2026-11-08

[Documentation map](../README.md) · [Architecture](../architecture/repository.md) · [Model evaluation](../methodology/model-evaluation.md)

## Direction and scope

The [first organization pass](first-organization-pass.md) added a catalog while leaving source and historical documentation at the root. Owner review rejected that as insufficient. The accepted direction is physical organization: docs under `docs/`, executable artifacts under a meaningful domain/family/variant tree, coordinated metadata and indexes, and precise agent navigation.

The owner also clarified that the Asteroids variants test frontier-model performance. They are relabeled primarily by builder model, retaining creative titles and original filenames as aliases. Versions are included where recorded; permitted best-effort estimates carry **≈**, an explicit status, and their basis. No missing prompt, session identifier, timing, or score was invented.

## Migration

| Material | Result |
| --- | --- |
| 40 root HTML games/experiments | Moved intact into `experiments/` across four domains and thirteen owning families. |
| 14 Asteroids artifacts | Organized by model/version, with separate variants where a model has multiple artifacts. Stable IDs and in-game titles remain historical identities. |
| Design philosophy and development log | Moved under `docs/design/` and `docs/history/`; current references were rebased. |
| 3D brief and workbenches | Moved under `docs/briefs/` and `docs/workbenches/`; findings remain historical evidence. |
| Astra/ARGON tests | Moved under `tests/experiments/asteroids/`; loaders and documented commands follow canonical source paths. |
| Catalog and schema | Centralized under `data/`, with formal fields for ownership, attribution, contracts, symbols, tests, compatibility, and evidence. |
| Derived knowledge | Generated family indexes, forty focused dossiers, scoped family agent instructions, and catalog views. |
| Published URLs | Generated `site/legacy/` Jekyll permalink pages preserve forty game routes and five former root documentation HTML routes. |
| Local workflow | `scripts/repo.py` provides discovery, task packets, lineage impact, generation, and read-only checks; `scripts/serve.py` supports canonical and legacy local navigation. |
| Private local note | Moved to ignored `docs/local/`; excluded from public catalog and publication source. |

The root retains only README, AGENTS, license, and configuration files alongside the owning directories. Shared agent entry points are intentional exceptions to placing prose documentation in `docs/`.

## Verification record

The migration baseline is `681092a66d9d8e39fde22ec28f5a16bc8dd1df5e`. The preservation check maps old paths through the registry and compares every original HTML payload byte. The game code, dependency URLs, storage keys, in-game titles, and shader content were not rewritten for the migration.

Repository-tooling tests exercise deterministic generation, inventory gaps, root clutter, family boundaries, model evidence requirements, stale symbol/runtime/readiness maps, route collisions, broken links, lineage context/impact, source-preservation mapping, actual redirect JavaScript, and localhost source/legacy routing. The formal catalog schema was also validated locally.

The relocated production-module suites passed **141 tests, zero failures/skips** (126 Astra, 15 ARGON). A separate focused bootstrap check then passed using Astra's final model-labeled canonical path. All 40 game payloads remain byte-identical to the migration baseline. These are CPU/structural results, not fresh GPU or game-feel acceptance. The official `ghcr.io/actions/jekyll-build-pages:v1.0.13` image (digest `sha256:6791ebfd912185ed59bfb5fb102664fa872496b79f87ff8b9cfba292a7345041`) completed a local build against a read-only source mount. The built artifact passed all 40 canonical payload checks, 45 legacy page/target checks, homepage/private-note checks, and 525 rendered documentation file-link checks with no missing targets. The builder used anonymous public metadata; no account token was read or supplied.

Sixteen repository-tooling tests pass, including real localhost HTTP and actual redirect JavaScript execution. No browser automation or screenshots were run, and no Pages settings were changed.

## Release authorization and grouping

After reviewing the local reorganization, the owner explicitly requested grouped commits on `main` and a push to `origin`. The release groups are source/model directory migration with game URL compatibility and relocated production tests, followed by the coordinated documentation, evaluation registry, agent tooling, and repository validation. The existing managed Pages publication is checked after the authorized push.
