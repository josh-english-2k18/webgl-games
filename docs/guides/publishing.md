# Publishing and URL compatibility

[Documentation map](../README.md) · [Repository architecture](../architecture/repository.md) · [Testing](testing.md)

## Existing deployment

The public collection is [josh-english-2k18.github.io/webgl-games/](https://josh-english-2k18.github.io/webgl-games/). The 2026-11-08 inspection observed GitHub's managed `pages build and deployment` on `main`, dynamic path `dynamic/pages/pages-build-deployment`.

[Run 39296724538](https://github.com/josh-english-2k18/webgl-games/actions/runs/39296724538) successfully published commit `681092a66d9d8e39fde22ec28f5a16bc8dd1df5e`. Its logs show Jekyll source `.`, destination `./_site`, and README rendering; a read-only HTTP fetch confirmed the README was the live homepage. The authenticated Pages settings endpoint was not inspected.

The reorganization retains that managed deployment. It introduces no Actions deploy workflow, custom plugin, application build, custom domain, or settings change. The root README continues to supply the homepage. A minimal `_config.yml` excludes `docs/local/` from builds, including local builds of the working tree; it does not replace the managed theme or plugin defaults.

## Physical source and public routes

Game source now lives under `experiments/.../index.html`. Every original root game URL is retained as a registry `legacy_paths` entry. `python3 scripts/repo.py generate` writes small pages under `site/legacy/` with explicit Jekyll front matter:

```yaml
---
layout: null
permalink: /asteroids-3d-astra.html
---
```

Jekyll emits that page at the old root URL even though its source is nested. Its script redirects to the canonical experiment, preserving query and fragment; a link and no-script refresh provide fallback navigation. Relative targets preserve the `/webgl-games/` project prefix and also work at a local site root. This relies on Jekyll's documented [page permalinks](https://jekyllrb.com/docs/permalinks/) and [front matter](https://jekyllrb.com/docs/front-matter/), rather than leaving compatibility HTML scattered in the repository root.

Former root documentation HTML routes are preserved the same way. GitHub source-file URLs themselves move with the files; historical commits remain the provenance source. In-game titles, storage keys, code, CDN URLs, and payload bytes are retained.

The generated pages are committed source for the existing Jekyll deployment; Python does not run inside Pages. The [generated-file manifest](../../data/generated-files.json) and repository checker detect route/view drift. Do not add a conflicting permalink or remove an old alias during a model rename.

## Local and release verification

The standard-library local server resolves old aliases to canonical files and serves a local catalog. Plain static servers support the nested canonical paths but do not process Jekyll front matter or legacy permalinks.

Run repository, compatibility-tooling, and relevant game checks before a deliberate publication. The structural pass verifies generated front matter, route coverage, redirect behavior, and unchanged payloads without launching a browser. After a real local Jekyll build, `python3 scripts/repo.py check --site <output-directory>` verifies the emitted aliases, canonical bytes, homepage, private-note exclusion, and rendered documentation link targets. A hosted Jekyll deployment and rendered gameplay acceptance remain separate checks; neither is implied by passing CPU tests.

A push/merge to `main` can publish automatically. Local organization is not authorization to push, alter Pages settings, or deploy. When explicitly authorized, inspect the resulting Pages run and deployed canonical/legacy navigation. Revert through the normal review flow if needed; avoid force-pushes or deleting the site as a documentation rollback.
