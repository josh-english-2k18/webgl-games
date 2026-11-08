# Repository architecture

[Documentation map](../README.md) · [Catalog contract](catalog.md) · [Publishing](../guides/publishing.md)

The repository separates executable artifacts, knowledge, metadata, operations, validation, and publication. Directory depth carries meaning: domain → family → variant/model. Model evaluations retain both a model-first identity and a stable historical artifact ID.

```text
README.md                         public collection entry point
AGENTS.md                         portable agent router
LICENSE
_config.yml                       private-note exclusion; managed Pages defaults retained
experiments/
  AGENTS.md                       shared source contracts
  particles/
    morphing/{holograph,prismalith}/index.html
    systems/{causal-field,signal-city}/index.html
    gravity-loom/index.html
    vector-bloom/{main,grok,composer}/index.html
  simulations/
    kinetic-containment/{original,main}/index.html
    barycentric-dawn/{main,composer,observatory}/index.html
  games/
    space-combat/
      asteroids/<model>[/<variant>]/index.html
      vectorwing/index.html
    board-games/{chess,go,checkers,othello}/index.html
    tactics/{axiom-breach,rift-conductor}/index.html
  audio/
    meters/audio-meter/index.html
    visualizers/{matrix,fractal-original,mandeltone,waveglyph}/index.html
    consoles/auralith/index.html
docs/
  README.md                       reader/task map
  catalog.md                      generated corpus index
  architecture/                   repository and metadata contracts, lineage
  methodology/                    model-evaluation purpose and evidence rules
  guides/                         development, agents, testing, publishing
  experiments/<family>/           generated family indexes and artifact dossiers
  design/                         shared design philosophy
  history/                        observations, development and migration logs
  workbenches/                    scoped historical technical evidence
  briefs/                         historical task specifications
  local/                          ignored private notes, never published
data/
  catalog.json                    curated registry and source-derived facts
  catalog.schema.json             machine/editor contract
  generated-files.json            derived-output ownership manifest
scripts/
  repo.py                         list/show/impact/generate/check
  serve.py                        local source server with compatibility routing
  lib/                            source inspection, query, render, validation helpers
tests/
  experiments/asteroids/           actual Astra/ARGON production-module tests
  tooling/                        registry, structure, generation, routes, serving tests
site/legacy/                      generated Jekyll permalink pages
```

## Ownership and coordination

| Material | Authority | Update policy |
| --- | --- | --- |
| Game code | One `experiments/.../index.html` per artifact. | Edit only the intended artifact; preserve useful originals and separate variants. |
| Identity, intent, lineage, model/version basis, contracts, tests | `data/catalog.json`. | Curated metadata; estimates retain their status and evidence. |
| Runtime declarations and readiness assignments | Game source, reflected in the catalog. | `generate` refreshes the snapshot; inspect the diff. |
| Dossiers, family instructions, catalog tables, legacy pages | Generated from the registry. | Never edit by hand; `check` detects missing/stale output. |
| Design, methodology, guides, observations | Authored documents under `docs/`. | Update the relevant layer, link evidence, and keep old outcomes time-bound. |
| Published compatibility paths | Catalog `legacy_paths` and document aliases. | Preserve independently of canonical source names. |
| Behavior evidence | Focused tests and recorded manual observations. | Separate CPU checks, source findings, rendered observations, and subjective judgment. |

Scoped family `AGENTS.md` files are intentional source-adjacent routing instructions, not scattered user documentation. They inherit the root and experiments contracts, identify local artifacts, and point at focused dossiers. The context command resolves that chain explicitly.

## Change boundaries

A source move is one coordinated change: registry path, physical file, generated dossier/index/instructions, test loader, local route, and legacy publication page. A rename must not change gameplay, dependencies, rendering, or test assertions as incidental work.

Lineage indicates evidence and possible review impact; it does not mean descendants share live imports. These are independent self-contained artifacts. `impact` reports transitive recorded relationships, not a package dependency graph or permission to mass-edit variants.

New experiments normally begin as a standalone `index.html` under an owning family. If one grows, add `src/` and `assets/` beneath that artifact directory rather than creating root-level shared infrastructure. Record its requirements and tests in the registry. Native adaptations and private workspace experiments remain separate projects.
