# WebGL Experiments & Model Trials

A collection of standalone games, particle instruments, simulations, and audio tools. The Asteroids laboratory also records a practical method for testing frontier AI models through authored game variants, review, and iteration.

**[Play the collection](https://josh-english-2k18.github.io/webgl-games/)** · **[Documentation map](docs/README.md)** · **[Experiment catalog](docs/catalog.md)** · **[Model-evaluation method](docs/methodology/model-evaluation.md)**

## Repository map

```text
experiments/  executable source, organized by domain → family → variant/model
  particles/      morphing, systems, gravity loom, vector bloom
  simulations/    kinetic containment, barycentric dawn
  games/          space combat, board games, authored tactics
  audio/          meters, visualizers, consoles
docs/         architecture, methodology, guides, dossiers, design, history
data/         validated catalog, schema, generated-file manifest
scripts/      discovery, context packets, generation, validation, local serving
tests/        experiment regressions and repository-tooling checks
site/legacy/  generated compatibility pages for existing published URLs
```

The source tree is the organization; the catalog is its coordinated index. Every experiment has a focused dossier, and each family has scoped agent guidance. Model labels lead the Asteroids index; original game titles remain aliases. **≈ marks an estimated model version**, with its basis recorded in the dossier.

## Browse by family

<!-- catalog:start -->

| Domain | Family | Artifacts |
| --- | --- | --- |
| Particle instruments & systems | [Particle morphing](docs/experiments/morphing/index.md) | 2 |
| Particle instruments & systems | [Spatial systems](docs/experiments/systems/index.md) | 2 |
| Particle instruments & systems | [Gravity Loom](docs/experiments/gravity-loom/index.md) | 1 |
| Particle instruments & systems | [Vector Bloom](docs/experiments/vector-bloom/index.md) | 3 |
| Physical simulations | [Kinetic Containment](docs/experiments/kinetic-containment/index.md) | 2 |
| Physical simulations | [Barycentric Dawn](docs/experiments/barycentric-dawn/index.md) | 3 |
| Space combat & model evaluations | [Asteroids laboratory](docs/experiments/asteroids/index.md) | 18 |
| Space combat & model evaluations | [Vectorwing](docs/experiments/vectorwing/index.md) | 1 |
| Boards & tactics | [Board games](docs/experiments/board-games/index.md) | 4 |
| Boards & tactics | [Authored tactics](docs/experiments/tactics/index.md) | 2 |
| Audio instruments | [3D Audio Meter](docs/experiments/audio-meter/index.md) | 1 |
| Audio instruments | [Audio visualizers](docs/experiments/audio-visualizers/index.md) | 4 |
| Audio instruments | [Auralith Mastering Console](docs/experiments/auralith/index.md) | 1 |

<!-- catalog:end -->

## Run and inspect

```sh
python3 scripts/serve.py --port 8000
python3 scripts/repo.py list
python3 scripts/repo.py show astra-meridian --json
```

Open <http://localhost:8000/> for local navigation. Canonical games also work through a plain static server using their nested `experiments/.../index.html` paths. The local helper additionally resolves legacy URLs. No game build or npm install is required; CDN access is needed for the pinned browser libraries.

For a code change, start with [development](docs/guides/development.md). Agents should use [AGENTS.md](AGENTS.md) and the bounded context command rather than ingesting the whole corpus. See [publishing](docs/guides/publishing.md) before changing URLs or deploying: existing root game URLs remain available through Jekyll compatibility pages.

```sh
python3 scripts/repo.py generate
python3 scripts/repo.py check
python3 -m unittest discover -s tests/tooling -p 'test_*.py'
```

[MIT license](LICENSE). External dependencies retain their own licenses.
