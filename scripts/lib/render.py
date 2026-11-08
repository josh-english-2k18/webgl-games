"""Deterministic human and agent views derived from the catalog."""

import html
import json
import shlex
from pathlib import Path
from .catalog import CATALOG, GENERATED, GROUPS, START, END, family_of, relative, routes


def link(source, target, label):
    return f'[{label}]({relative(source, target)})'


def header(path, title):
    return [GENERATED, '', f'# {title}', '', link(path, 'docs/README.md', 'Documentation') + ' · ' + link(path, 'docs/catalog.md', 'Catalog'), '']


def index_table(data, path, entries):
    lines = ['| Experiment / model | Artifact | Focus |', '| --- | --- | --- |']
    for e in entries:
        artifact = e.get('artifact_title', e['role'])
        lines.append(f"| {link(path, e['docs'], e['name'])} | {artifact} | {e['summary']} |")
    return lines + ['']


def render_catalog(data):
    path = 'docs/catalog.md'
    lines = header(path, 'Experiment catalog')
    lines += ['Every executable entry point has one catalog record and one focused dossier. Names in the Asteroids corpus identify the builder model; creative titles remain aliases. **≈ means estimated attribution/version**, with the basis in the dossier. Roles describe lineage, not quality or maintenance promises.', '',
              link(path, CATALOG, 'Machine-readable catalog') + ' · ' + link(path, 'docs/architecture/repository.md', 'Source tree guide') + ' · ' + link(path, 'docs/methodology/model-evaluation.md', 'Model-evaluation method'), '']
    for key, title in GROUPS.items():
        lines += [f'## {title}', '']
        lines += index_table(data, path, [e for e in data['experiments'] if e['category'] == key])
    return '\n'.join(lines)


def render_dossier(data, e):
    path = e['docs']
    family = family_of(data, e)
    lines = header(path, e['name'])
    lines += [f"**Family:** {link(path, family['docs'], family['name'])} · **Stable ID:** `{e['id']}` · **Role:** {e['role']}", '',
              f"[Play]({data['site_url']}{(e['legacy_paths'] or [e['path']])[0]}) · {link(path, e['path'], 'Source')} · {link(path, CATALOG, 'Metadata')}", '',
              f"**Canonical source:** `{e['path']}`", '', e['summary'], '', '## Intent and interaction', '',
              e['intent'], '', '**Start here:** ' + e['controls'], '']
    if e.get('model'):
        m = e['model']
        lines += ['## Model attribution', '', f"**Builder label:** {m['label']} · **Evidence status:** {m['status']}", '', m['basis'], '',
                  f"**Creative title / historical alias:** {e['artifact_title']}", '', e['evaluation']['comparability'], '']
    lines += ['## Provenance and lineage', '', e['provenance'], '']
    if e.get('introduced'):
        first = e['introduced']
        lines += [f"First tracked at the original path: [{first['date']} · {first['commit'][:7]}]({data['repository_url']}/commit/{first['commit']}). This is the adding commit's committer date, not a creation or playtest date.", '']
    by_id = {item['id']: item for item in data['experiments']}
    for r in e['lineage']:
        target = by_id[r['id']]
        lines += [f"- {link(path, target['docs'], target['name'])}: {r['relationship']} ({r['kind']})."]
    lines += ['', '## Change contracts', '']
    lines += ['- ' + rule for rule in family['constraints'] + e['contracts']]
    if e.get('notes'):
        lines += ['', e['notes']]
    lines += ['', '## Code navigation', '', f"Ask for a bounded context packet: `python3 scripts/repo.py show {e['id']} --json`.", '']
    if e['symbols']:
        lines += ['Known source touchpoints (validated against the source): ' + ', '.join(f'`{s}`' for s in e['symbols']) + '.', '']
    else:
        lines += ['No curated symbol map is recorded yet. Inspect the inline module before changing behavior; do not infer an internal architecture from the title.', '']
    lines += ['## Verification and open questions', '', e['verification'], '']
    if e['tests']:
        lines += ['Focused CPU regressions, from the repository root:', '', '```sh']
        lines += [shlex.join(['node', '--experimental-vm-modules', '--test', test]) for test in e['tests']]
        lines += ['```', '', link(path, 'docs/guides/testing.md', 'Cache setup and verification limits') + '.', '']
    else:
        lines += ['No focused production-module test suite is registered for this artifact. Repository checks protect organization and navigation, not gameplay.', '']
    lines += ['Manual acceptance remains separate: startup/console, visible scene, changed controls, focus/pause/reset, cameras, touch layout, audio where used, and the artifact-specific visual/feel question. Do not launch browser automation or screenshots without explicit owner direction.', '',
              '## Runtime and diagnostics', '', 'Declared script/import-map/stylesheet URLs, including CSS font imports (not a live network or GPU test):', '']
    for url in e['source']['runtime_urls']:
        label = 'Google Fonts stylesheet' if 'fonts.googleapis.com' in url else url.split('/npm/')[-1].split('://')[-1]
        lines.append(f'- [{label}]({url})')
    lines += ['', '**Assigned readiness flags:** ' + (', '.join(f'`window.{f}`' for f in e['source']['ready_flags']) or 'None found in source.'), '',
              'Inherited flags are included. They indicate an assignment was reached, not that the variant passed visual acceptance.', '', '## Compatibility and records', '',
              'Legacy published URLs: ' + ', '.join(f'`{p}`' for p in e['legacy_paths']) + '. Generated Jekyll redirect pages preserve these routes after relocation.', '']
    for ref in e['references']:
        lines.append('- ' + link(path, ref, ref))
    return '\n'.join(lines).rstrip() + '\n'


def render_family(data, family):
    path = family['docs']
    entries = [e for e in data['experiments'] if e['family'] == family['id']]
    lines = header(path, family['name'])
    lines += [f"**Source root:** `{family['root']}` · **Artifacts:** {len(entries)}", '',
              link(path, family['root'] + '/AGENTS.md', 'Scoped agent instructions'), '']
    lines += index_table(data, path, entries)
    lines += ['## Family contracts', ''] + ['- ' + rule for rule in family['constraints']]
    lines += ['', 'Use the individual dossiers for controls, source symbols, model/version evidence, relationships, test commands, and open manual checks.', '']
    return '\n'.join(lines)


def render_agent_scope(data, family):
    path = family['root'] + '/AGENTS.md'
    entries = [e for e in data['experiments'] if e['family'] == family['id']]
    lines = [GENERATED, '', f"# {family['name']} — agent scope", '',
             'Read the inherited root and experiments instructions, then load one dossier. Historical task briefs are evidence, not a request to restart old work.', '',
             link(path, family['docs'], 'Family index') + ' · ' + link(path, CATALOG, 'Source metadata'), '', '## Entry points', '']
    for e in entries:
        lines += [f"- `{e['id']}` — {e['name']}: {link(path, e['docs'], 'dossier')}; source `{relative(path, e['path'])}`."]
    lines += ['', '## Contracts', ''] + ['- ' + rule for rule in family['constraints']]
    lines += ['', '## Workflow', '',
              '1. Run `python3 scripts/repo.py show <id> --json` from the repo root for the exact edit target, inherited instructions, constraints, tests, and related variants.',
              '2. Edit that artifact and curated metadata only within the intended scope. Shared ancestry does not authorize changing siblings.',
              '3. For model-evaluation artifacts, preserve builder attribution, baseline, original title, interventions, and certainty. Do not promote an estimate to confirmed evidence.',
              '4. Run focused checks and `python3 scripts/repo.py check`; record meaningful outcomes under docs/history/ and regenerate derived views.',
              '5. Browser automation, screenshots, and publishing need explicit owner direction; CPU checks are not visual acceptance.', '']
    return '\n'.join(lines)


def redirect_page(route):
    target = './' + route['target']
    safe = html.escape(target, quote=True)
    return f'''---
layout: null
permalink: /{route['path']}
---
<!-- Generated by scripts/repo.py; edit data/catalog.json instead. -->
<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Moved — WebGL Games</title>
<link rel="canonical" href="{safe}">
<noscript><meta http-equiv="refresh" content="0;url={safe}"></noscript>
</head><body>
<p>This experiment has moved. <a href="{safe}">Open its new location</a>.</p>
<script>
    const target = new URL({json.dumps(target)}, window.location.href);
    target.search = window.location.search;
    target.hash = window.location.hash;
    window.location.replace(target.href);
</script>
</body></html>
'''


def outputs(root, data):
    result = {'docs/catalog.md': render_catalog(data)}
    for family in data['families']:
        result[family['docs']] = render_family(data, family)
        result[family['root'] + '/AGENTS.md'] = render_agent_scope(data, family)
    for entry in data['experiments']:
        result[entry['docs']] = render_dossier(data, entry)
    for route in routes(data):
        result['site/legacy/' + route['path']] = redirect_page(route)
    readme = (root / 'README.md').read_text(encoding='utf-8')
    if readme.count(START) != 1 or readme.count(END) != 1 or readme.index(START) > readme.index(END):
        raise ValueError('README needs one ordered catalog:start/catalog:end block')
    lines = ['| Domain | Family | Artifacts |', '| --- | --- | --- |']
    for family in data['families']:
        count = sum(e['family'] == family['id'] for e in data['experiments'])
        lines.append(f"| {GROUPS[family['category']]} | {link('README.md', family['docs'], family['name'])} | {count} |")
    before, rest = readme.split(START)
    _, after = rest.split(END)
    result['README.md'] = before + START + '\n\n' + '\n'.join(lines) + '\n\n' + END + after
    result['data/generated-files.json'] = json.dumps({'generator': 'scripts/repo.py', 'files': sorted(result)}, indent=2) + '\n'
    return result
