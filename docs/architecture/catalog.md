# Catalog and generation contract

[Documentation map](../README.md) · [Repository architecture](repository.md)

[data/catalog.json](../../data/catalog.json) is the coordinated registry, validated by [catalog.schema.json](../../data/catalog.schema.json) for editors and by repository checks for filesystem/cross-record integrity. The schema version is 2.

## Records

| Field | Meaning |
| --- | --- |
| `id` | Stable artifact identity used by lineage, automation, and historical links. It survives a model-first display rename. |
| `name`, `artifact_title` | Primary reader label and optional historical/in-game title. Asteroids names lead with the model; creative names remain aliases. |
| `path`, `family`, `category`, `docs` | Canonical source, ownership, discovery domain, and focused dossier. |
| `role`, `summary`, `intent`, `controls`, `notes` | Relationship role, experiment premise, interaction entry points, and practical context. Roles are not quality ratings. |
| `model` | Builder name/version, display label, attribution status, and the basis for that attribution. |
| `evaluation` | Model-evaluation purpose and comparability limits; never implies a controlled ranking. |
| `provenance`, `introduced`, `lineage` | Recorded attribution, first-add commit/date at the original path, and explicit relationships. Relationships carry explicit `source-copy`, `iteration`, `design-comparison`, or `series` kinds; a design comparison is not automatically a source copy. |
| `contracts`, `symbols`, `tests` | Artifact-specific invariants, validated source navigation symbols, and focused test files. Family contracts are inherited. |
| `verification`, `references` | Recorded evidence/limits and supporting local records. These are not fresh playtest claims. |
| `source` | Extracted runtime URLs and assigned readiness flags, including inherited flags. |
| `legacy_paths` | Stable published aliases that route to the canonical source. |

Family records own source roots, domain, family contracts, and indexes. Document aliases preserve former root documentation URLs. The migration baseline identifies the Git revision used to compare original game payloads after relocation.

## Commands

```sh
python3 scripts/repo.py list
python3 scripts/repo.py list --family asteroids --json
python3 scripts/repo.py list --model Gemini
python3 scripts/repo.py show astra-meridian --json
python3 scripts/repo.py impact astra-meridian
python3 scripts/repo.py generate
python3 scripts/repo.py check
python3 scripts/repo.py check --baseline 681092a
python3 scripts/repo.py check --site /tmp/webgl-pages-output
```

`list` discovers identities and paths. `show` accepts stable IDs, legacy filenames, creative aliases, or unambiguous model names and produces a bounded task packet with inherited instructions, exact source, dossier, contracts, tests, generated ownership, and immediate lineage dependents. `impact` traverses reverse lineage, with cycle protection. Neither command silently changes files.

`generate` refreshes source-derived facts and writes deterministic views: catalog, family indexes, per-artifact dossiers, family `AGENTS.md` scopes, root family table, and legacy redirect pages. The [generated-file manifest](../../data/generated-files.json) identifies derived ownership. Stale outputs can only be pruned when they carry the generator marker; unrelated handwritten files are retained.

`check` is read-only. It verifies layout, one record per executable HTML, unique identity/path, family membership, references, test files, source symbols, runtime/readiness snapshots, attribution evidence, compatibility collisions, generated views, and local Markdown links/anchors and documentation reachability. `--baseline` additionally maps original root game names to canonical source paths and compares every original byte. An intended later gameplay change should use current integrity checks, not claim byte preservation against the migration baseline.

`check --site <directory>` validates actual Jekyll output: all canonical game bytes, every legacy redirect body/target, homepage presence, and private-note exclusion. This is distinct from checking generated source templates.

Unknown evidence remains explicit. A new uncommitted artifact can omit `introduced`; add the first commit and committer date after it exists. Do not infer creation time from a copied ancestor or convert an estimated model label into a confirmed session identifier.
