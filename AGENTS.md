# Agent entry point

This is an experiment repository and a frontier-model evaluation corpus. Read [the documentation map](docs/README.md) and [repository architecture](docs/architecture/repository.md). Human documentation lives in `docs/`; the root holds only this entry point, the public README, license, and repository configuration.

## Route a task before editing

1. `python3 scripts/repo.py list` discovers stable experiment IDs and canonical source paths.
2. `python3 scripts/repo.py show <id> --json` returns a bounded context packet: applicable instructions, dossier, constraints, exact source target, focused tests, and lineage dependents.
3. Read the scoped `AGENTS.md` and dossier listed in that packet. Use `python3 scripts/repo.py impact <id>` for related artifacts; relationship does not authorize changing siblings.
4. Consult [the agent workflow](docs/guides/agent-workflow.md), [testing](docs/guides/testing.md), and [design philosophy](docs/design/philosophy.md) as the task requires.

## Repository contracts

- Canonical games live under `experiments/`, grouped by domain, family, and variant/model. Each has one authoritative `index.html`; retain standalone behavior and pinned dependencies unless intentionally changing them.
- `data/catalog.json` is curated metadata. Generated dossiers, family instructions, catalog tables, and `site/legacy/` redirects are derived views. Change metadata then run `python3 scripts/repo.py generate`; never hand-edit derived content.
- Asteroids names identify builder models. Keep creative titles, source lineage, later interventions, version estimates, and their evidence separately. Read [the evaluation method](docs/methodology/model-evaluation.md); never turn this uneven corpus into an unsupported controlled ranking.
- Preserve all legacy published routes through the registry and generated Jekyll pages. Do not restore root HTML clutter or add a parallel deployment system. Read [publishing](docs/guides/publishing.md).
- Preserve original source variants and recorded failures. Historical workbenches/task briefs are evidence, not instructions to restart old autonomous workflows.
- Keep edits scoped; do not reformat or upgrade games during organization. Use four-space CSS/JS, camelCase functions, kebab-case DOM names, and focused helpers.
- Private notes remain ignored under `docs/local/`. Native adaptations and other private workspace projects are outside this public corpus.

## Verify and record

- `python3 scripts/repo.py check` verifies structure, inventory, metadata, source facts, symbol maps, generated outputs, routes, and local links.
- `python3 -m unittest discover -s tests/tooling -p 'test_*.py'` exercises the organization and compatibility tooling.
- For a source-preserving migration, `python3 scripts/repo.py check --baseline 681092a` compares original payloads with their new mapped locations.
- Run the focused commands in the task packet when behavior or harness paths change. Tests live under `tests/experiments/`; follow their cache/setup requirements.
- Manual playtesting is the source of truth for WebGL appearance and feel. Only run browser automation or screenshot checks when explicitly requested. CPU tests do not prove shaders, layout, audio, pointer lock, GPU FPS, or fun.
- Log meaningful outcomes with revision/scope and evidence limits under `docs/history/`; record model-evaluation methodology and attribution under `docs/methodology/` and metadata.
- Local edits do not authorize a commit, push, or publication. Pushing `main` may auto-publish; report the exact checks and remaining limits in the handoff.
