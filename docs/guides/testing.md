# Testing and evidence

[Documentation map](../README.md) · [Development](development.md)

## Repository integrity

```sh
python3 scripts/repo.py check
python3 -m unittest discover -s tests/tooling -p 'test_*.py'
git diff --check
```

The checker covers source inventory, clean-root policy, metadata relationships, references, model/version evidence, symbol maps, runtime/readiness drift, deterministic views, compatibility routes, and local Markdown links and public-document index coverage. Tooling tests exercise failure cases and source-serving/redirect contracts without a browser.

To reproduce the source-preserving migration check:

```sh
python3 scripts/repo.py check --baseline 681092a
```

This maps the 40 old root HTML paths to the canonical tree and compares the game payloads byte for byte. A later intentional gameplay change should not be claimed to pass that old baseline; select the appropriate pre-change ref and scope.

## Astra and ARGON production-module regressions

Requires Node **22.8+**, actual Three.js r174, and two temporary cache files. No repository npm install is required:

```sh
curl -fL --create-dirs -o /tmp/astra-three-r174/three.module.js https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.module.js
curl -fL --create-dirs -o /tmp/astra-three-r174/three.core.js https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.core.js
node --experimental-vm-modules --test tests/experiments/asteroids/asteroids-astra.test.mjs tests/experiments/asteroids/asteroids-argon.test.mjs
```

Alternatively set `ASTRA_THREE_MODULE` to a matching `three.module.js` beside `three.core.js`. The harness verifies revision 174. It executes the actual game module with explicit DOM/GPU adapters, not approximate reimplementations of game math.

Optional Astra CPU workloads:

```sh
ASTRA_BENCH=1 node --experimental-vm-modules --test --test-reporter=spec --test-name-pattern='CPU benchmark' tests/experiments/asteroids/asteroids-astra.test.mjs
```

These timings exclude shader execution, GPU work, browser layout, real input capture, and audio. Historical counts/timings in workbenches belong to their named source revisions and scopes. The test loaders were relocated with the source during organization; their behavioral assertions remain intact.

## Manual acceptance

Manual playtesting remains the source of truth for WebGL appearance and feel. Only run browser automation or screenshot checks when explicitly requested by the owner. Repository checks, CPU regressions, or a green Pages build do not establish rendered success.

Check the affected artifact's startup/console, visible scene/particles, primary loop, changed controls, pause/reset/focus, cameras, audio gestures where relevant, and responsive layout, especially below 720px. Use the dossier's contracts and named recorded failures.

For Astra, protect `S` retro, `X` brake, `R` rockets, shared gun/HUD prediction, continuously projected contacts, return-position resets, ring/fly-through/shadow/flicker checks, and bounded adaptive quality. For ARGON, also inspect ionization, tethers, pinch, lasso, charged fragments, quenchers, Nova, double-sided beams, additive halo overlap, ice glints, poles, and close-range storm clarity.

Record rendered observations separately from source findings. Readiness flags indicate assignments reached during startup; descendants often retain inherited names. They do not prove rendering or identify a builder model on their own.
