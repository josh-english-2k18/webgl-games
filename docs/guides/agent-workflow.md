# Agent workflow

[Documentation map](../README.md) · [Catalog contract](../architecture/catalog.md) · [Testing](testing.md)

The repository supports bounded navigation rather than requiring an agent to ingest every game and historical note. The registry is an index of evidence and edit boundaries; scoped instructions carry family contracts.

## Begin with one task packet

```sh
python3 scripts/repo.py list --family asteroids
python3 scripts/repo.py show astra-meridian --json
```

The packet includes the exact source, stable artifact ID, model label and attribution basis, applicable `AGENTS.md` chain, focused dossier, inherited/artifact contracts, registered test commands, generated views, and related downstream artifacts. Read those files in order. Historical briefs may prescribe old builder/critic workflows; they are not authorization to resume them for an unrelated task.

## Choose the correct layer

| Request | Edit |
| --- | --- |
| Behavior or appearance of one artifact | Its canonical source and any intentional local assets. |
| Name, attribution, lineage, constraints, source navigation, tests | `data/catalog.json`, then regenerate. |
| General design or evaluation principles | The corresponding authored design/methodology document. |
| New observation or diagnosis | A scoped history/workbench record, with revision and evidence limits. |
| Repository discovery or structural validation | Focused modules under `scripts/lib/` and tooling tests. |
| Existing published URL | The registry and generated compatibility view, coordinated with source. |

Do not edit generated dossiers or family instructions by hand. `data/generated-files.json` identifies them. Do not treat a model-first label as permission to rewrite the in-game brand or behavior. Creative aliases, original filenames, readiness names, and stable IDs can legitimately differ.

## Plan impact without expanding scope

`python3 scripts/repo.py impact <id>` follows recorded reverse lineage. Descendants are independent artifacts; a shared ancestor does not mean they import one live implementation. Inspect the report to avoid breaking references or making unsupported comparisons, not to justify applying a fix across every model submission.

For structural edits, coordinate the physical source, registry path, dossier, scoped instructions, test loader, local routing, and Jekyll legacy page. Preserve original payload bytes and compare against the migration baseline. For gameplay edits, preserve unrelated behavior and run the relevant focused checks instead of asserting whole-corpus preservation.

## Verify and hand off

Regenerate metadata-derived views, run the read-only repository check, run relevant focused regressions, and inspect the diff. Document exact validation scope. CPU tests do not compile shaders, exercise real pointer lock, establish mobile layout, or measure GPU FPS. Manual visual/play feedback remains authoritative; browser automation and screenshots require explicit owner direction.

Record meaningful outcomes and unresolved failures. Preserve named failure modes rather than replacing them with a generic “fixed” claim. Do not promote an estimated model/version to a confirmed one without new evidence. Local work does not authorize publishing or changing repository settings.
