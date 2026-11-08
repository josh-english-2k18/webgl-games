# Documentation map

[Repository home](../README.md) · [Catalog](catalog.md)

This is the human and agent entry point for the collection. The source lives under `experiments/`; documentation explains its organization, evidence, and use.

| Task | Start here |
| --- | --- |
| Find something to play or inspect | [Experiment catalog](catalog.md), then the linked dossier. |
| Understand where code, metadata, docs, and publication belong | [Repository architecture](architecture/repository.md). |
| Compare the model-built Asteroids artifacts | [Model-evaluation method](methodology/model-evaluation.md) and [Asteroids corpus](experiments/asteroids/index.md). |
| Understand relationships and accumulated lessons | [Lineage](architecture/lineage.md), [design philosophy](design/philosophy.md). |
| Make a scoped edit | [Development](guides/development.md), [agent workflow](guides/agent-workflow.md). |
| Run checks or interpret their limits | [Testing](guides/testing.md). |
| Preserve existing URLs or review deployment | [Publishing](guides/publishing.md). |
| Maintain the registry or generated views | [Catalog contract](architecture/catalog.md). |
| Read dated observations | [Development log](history/development-log.md), [migration log](history/repository-reorganization.md). |
| Resume a recorded 3D issue | [Astra workbench](workbenches/astra-meridian.md), [3D conversion workbench](workbenches/tempest-meridian-3d.md). |
| Study the historical conversion task | [3D gauntlet brief](briefs/asteroids-3d-gauntlet.md). This is a past task brief, not standing authorization. |

Every artifact has a generated dossier under `docs/experiments/<family>/<id>.md`. Dossiers record design intent, model attribution where relevant, creative aliases, lineage, controls, change contracts, source touchpoints, runtime declarations, focused tests, evidence limits, and compatibility routes. They link back to family indexes and authoritative records.

The machine entry point is [data/catalog.json](../data/catalog.json), described by [its schema](../data/catalog.schema.json). For a bounded working context, run:

```sh
python3 scripts/repo.py show astra-meridian --json
```

Generated files are listed in [data/generated-files.json](../data/generated-files.json). Edit the catalog rather than hand-maintaining repeated indexes. Authored architecture, methodology, guides, design, and history are ordinary documents. Ignored `docs/local/` notes remain private and outside the published inventory.
