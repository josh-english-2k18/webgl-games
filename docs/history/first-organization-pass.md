> Historical first pass, superseded by the [physical reorganization](repository-reorganization.md). The observations below describe that earlier attempt; they are not the current structure.

# Organization audit — 2026-11-08

[Home](../README.md) · [Catalog](../catalog.md) · [Publishing](../guides/publishing.md)

## Starting point

The working tree was clean on `main` at `681092a66d9d8e39fde22ec28f5a16bc8dd1df5e`, matching the locally recorded `origin/main`. The tracked collection had 40 root HTML experiments, two focused Node test files, a README, design philosophy, development log, license, a 3D task brief, and two workbenches. No local game build system or checked-in deployment workflow was present.

The README contained every game link but mixed a long flat list with uneven notes. Important facts were spread across several places: source titles, import maps, embedded controls, inherited readiness flags, test headers, workbenches, and parent-workspace guidance that a fresh public clone would not receive.

GitHub's managed Pages build publishes the root README as the collection homepage. See [publishing](../guides/publishing.md) for the observed run and limits of that inspection.

## Organization choices

| Choice | Reason |
| --- | --- |
| Keep all HTML at the root. | They are public URLs, self-contained source, and inputs to existing test harnesses. Moving them would create compatibility work without improving the experiments themselves. |
| Use categories and relationships for discovery. | People want to compare ideas and variants; physical folders need not carry the entire information architecture. |
| Give the README a concise entry section and grouped full index. | It serves both GitHub readers and the Pages homepage. Every experiment remains discoverable. |
| Maintain one curated `catalog.json`. | Humans and agents can read the same intent, controls, provenance, relationships, notes, and evidence. |
| Generate the index and detailed catalog as committed Markdown. | Discovery cannot drift silently, and the website needs no new runtime or build integration. |
| Extract script/import-map/stylesheet URLs and readiness assignments. | General claims that every game uses the same runtime were inaccurate. Source facts should remain checkable. |
| Keep historical design/workbench paths and contents. | Existing references remain valid, and old evidence is not rewritten into a fresh acceptance claim. New guides explain conflicting or time-bound status wording. |
| Add portable repo-level agent guidance. | A clone should retain the key compatibility, rendering, control, test, and publication constraints. |

## Preservation and checks

This cleanup changes documentation and adds offline catalog tooling. It does not alter the game HTML, existing Node suites, CDN versions, existing design/workbench content, or deployment configuration. It adds no index page or runtime dependency. There is no push, commit, or live publication as part of this local pass.

Local changes are isolated on `docs/organize-experiments`, leaving the published `main` branch tip at the baseline commit.

Reproduce the preservation and catalog checks from the repository root:

```sh
python3 scripts/catalog.py --check --baseline 681092a
python3 -m unittest discover -s tests -p 'test_*.py'
git diff --check
```

The baseline check compares every pre-existing HTML file byte for byte; the catalog check covers all 40 entries, extracted facts, references, generated navigation, and local Markdown links. The tooling tests exercise failure cases such as missing experiments, stale output, invalid relationships, changed dependencies/readiness, and broken links. These are repository-integrity checks, not visual/game acceptance.

## Gaps to keep visible

- A complete prompt/model/per-edit authorship history was not recorded for many experiments. The catalog retains documented attribution and marks uncertainty instead of guessing from names or commit authors.
- Playtest notes and test runs are historical and uneven. There is no uniform current device-support, accessibility, performance, or quality matrix. Roles are not maintenance promises or readiness badges.
- Tempest Meridian 3D's former “completed” README wording conflicted with its workbench's **Partial** verdict. The new catalog reports the cautious verdict and points at the evidence.
- Matrix Audio Visualizer has mixed r128/0.132.2 dependencies. That existing runtime question is documented, not silently repaired in an organization pass.
- Several originals and board/audio experiments have no readiness assignment. Descendants can expose inherited readiness names; the catalog lists what the source actually assigns.
- Pages settings were not exported. Managed build logs and the live homepage were inspected; the new local Markdown has not been deployed or browser-rendered as part of this task.

Future documentation should grow around actual work: record the question before building, the result after playtesting, the specific failure when one is found, and the lesson when a comparison changes the design. Avoid turning missing evidence into a feature claim or a generic “done” label.
