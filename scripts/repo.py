#!/usr/bin/env python3
"""Discover, navigate, generate, and validate the experiment repository offline."""

import argparse
import json
import sys
import subprocess
from pathlib import Path
from lib import catalog, render, validate
from lib.source import source_facts


def run(root, argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('generate', help='Refresh source facts and derived docs, scopes, and redirects')
    check = sub.add_parser('check', help='Read-only repository-integrity checks')
    check.add_argument('--baseline', help='Verify original game bytes after relocation against a Git ref')
    check.add_argument('--site', help='Also verify a real Jekyll output directory')
    listing = sub.add_parser('list', help='List stable IDs, model/artifact names, and source paths')
    listing.add_argument('--family')
    listing.add_argument('--model', help='Case-insensitive builder-model substring')
    listing.add_argument('--json', action='store_true')
    show = sub.add_parser('show', help='Return a bounded, task-ready context packet')
    show.add_argument('id')
    show.add_argument('--json', action='store_true')
    impact = sub.add_parser('impact', help='Show transitive lineage dependents; does not authorize editing them')
    impact.add_argument('id')
    args = parser.parse_args(argv)
    try:
        data = catalog.load(root)
        if args.command == 'list':
            entries = [e for e in data['experiments'] if (not args.family or e['family'] == args.family) and (not args.model or args.model.lower() in e.get('model', {}).get('label', '').lower())]
            if args.json:
                print(json.dumps(entries, indent=2, ensure_ascii=False))
            else:
                for e in entries:
                    print(f"{e['name']} [{e['id']}]\n  {e['path']}")
            return 0
        if args.command == 'show':
            packet = catalog.agent_context(root, data, catalog.find(data, args.id))
            if args.json:
                print(json.dumps(packet, indent=2, ensure_ascii=False))
            else:
                e = packet['experiment']
                print(f"{e['name']} [{e['id']}]\nEdit: {e['path']}\nDossier: {e['docs']}")
                for key in ('read_in_order', 'constraints', 'focused_tests', 'downstream_comparisons'):
                    print(f'\n{key}:')
                    for value in packet[key]:
                        print('  ' + (json.dumps(value) if isinstance(value, list) else value))
            return 0
        if args.command == 'impact':
            for e in catalog.impact(data, args.id):
                print(f"{e['id']:25} {e['path']}")
            return 0
        if args.command == 'generate':
            for e in data['experiments']:
                e['source'] = source_facts(root / e['path'])
        errors = validate.metadata(root, data) + validate.structure(root)
        if errors:
            raise ValueError('\n'.join(errors))
        expected = render.outputs(root, data)
        if args.command == 'generate':
            manifest = root / 'data/generated-files.json'
            previous = json.loads(manifest.read_text()).get('files', []) if manifest.exists() else []
            for name in set(previous) - set(expected):
                if not validate.safe_path(name):
                    raise ValueError(f'Unsafe generated manifest path: {name}')
                path = root / name
                if path.is_file() and catalog.GENERATED in path.read_text(encoding='utf-8'):
                    path.unlink()
                elif path.exists():
                    raise ValueError(f'Refusing to remove non-generated stale file: {name}')
            (root / catalog.CATALOG).write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
            for name, content in expected.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content, encoding='utf-8')
        errors += validate.generated(root, expected) + validate.links(root) + validate.documentation_index(root)
        if args.command == 'check' and args.baseline:
            findings, count = validate.baseline(root, data, args.baseline)
            errors += findings
            if not findings:
                print(f'Preserved game payloads: {count} byte-identical to {args.baseline}, at mapped source paths')
        if args.command == 'check' and args.site:
            errors += validate.built_site(root, data, args.site)
        if errors:
            raise ValueError('\n'.join(errors))
        print(f"Repository OK: {len(data['experiments'])} artifacts, {len(data['families'])} families, {len(catalog.routes(data))} legacy routes; structure, source facts, generated views, and links checked")
        return 0
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as error:
        print(f'Repository check failed: {error}', file=sys.stderr)
        return 1



if __name__ == '__main__':
    sys.exit(run(catalog.ROOT))
