"""Repository contracts: inventory, structure, links, generated views, and migration bytes."""

import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from .catalog import GROUPS, ROLES, routes
from .source import source_facts


def safe_path(value):
    return isinstance(value, str) and value and not value.startswith('/') and '..' not in Path(value).parts and '\\' not in value


def metadata(root, data):
    errors = []
    if data.get('schema_version') != 2:
        errors.append('Unsupported catalog schema_version (expected 2)')
    entries = data.get('experiments', [])
    families = {f['id']: f for f in data.get('families', [])}
    if len(families) != len(data.get('families', [])):
        errors.append('Duplicate family IDs')
    paths = [e['path'] for e in entries]
    ids = [e['id'] for e in entries]
    docs = [e['docs'] for e in entries]
    if len(docs) != len(set(docs)):
        errors.append('Duplicate experiment dossier paths')
    if len(paths) != len(set(paths)) or len(ids) != len(set(ids)):
        errors.append('Duplicate experiment path or ID')
    actual = {p.relative_to(root).as_posix() for p in (root / 'experiments').rglob('*.html')}
    if set(paths) != actual:
        errors.append(f'Inventory mismatch: uncataloged={sorted(actual - set(paths))}; missing={sorted(set(paths) - actual)}')
    for family in families.values():
        if not family['root'].startswith('experiments/') or not safe_path(family['root']):
            errors.append(f"Invalid family root: {family['root']}")
        if not safe_path(family['docs']) or not family['docs'].startswith('docs/experiments/'):
            errors.append(f"Invalid family dossier path: {family['docs']}")
        if not any(e['family'] == family['id'] for e in entries):
            errors.append(f"Empty family: {family['id']}")
    for e in entries:
        label = e['id']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', label):
            errors.append(f'{label}: ID must be kebab-case')
        for field in ('name', 'summary', 'intent', 'controls', 'provenance', 'verification'):
            if not isinstance(e.get(field), str) or not e[field].strip():
                errors.append(f'{label}: missing {field}')
        for field in ('path', 'docs'):
            if not safe_path(e[field]):
                errors.append(f'{label}: unsafe {field}')
        family = families.get(e['family'])
        if not family or e['category'] != family['category'] or not e['path'].startswith(family['root'] + '/'):
            errors.append(f'{label}: source/category does not belong to family')
        if e['category'] not in GROUPS or e['role'] not in ROLES:
            errors.append(f'{label}: invalid category/role')
        if not e['docs'].startswith('docs/experiments/') or not e['path'].endswith('/index.html'):
            errors.append(f'{label}: dossier/source layout is invalid')
        source = root / e['path']
        if source.is_file():
            if e.get('source') != source_facts(source):
                errors.append(f'{label}: runtime/readiness facts drifted; review then regenerate')
            text = source.read_text(encoding='utf-8')
            for symbol in e['symbols']:
                if not re.search(r'\b(?:function|const|let|class)\s+' + re.escape(symbol) + r'\b', text):
                    errors.append(f'{label}: stale code-navigation symbol {symbol}')
        for relation in e['lineage']:
            if relation['id'] not in ids or relation['id'] == label or not relation['relationship'] or relation.get('kind') not in ('source-copy', 'iteration', 'design-comparison', 'series'):
                errors.append(f'{label}: invalid lineage {relation}')
        for ref in e['references'] + e['tests']:
            if not safe_path(ref) or ref.startswith('docs/local/') or not (root / ref).is_file():
                errors.append(f'{label}: missing/private/unsafe reference {ref}')
        if e['family'] == 'asteroids':
            model = e.get('model', {})
            if not model.get('name') or not model.get('label') or model.get('status') not in ('recorded', 'owner-confirmed', 'estimated', 'unversioned') or not model.get('basis'):
                errors.append(f'{label}: model attribution needs label, status, and basis')
            if model.get('status') == 'estimated' and '≈' not in model.get('label', ''):
                errors.append(f'{label}: estimated model labels must carry ≈')
            if not e.get('artifact_title') or not e.get('evaluation'):
                errors.append(f'{label}: preserve creative alias and evaluation context')
    all_routes = routes(data)
    if len({r['path'] for r in all_routes}) != len(all_routes):
        errors.append('Duplicate legacy URL routes')
    for route in all_routes:
        if not safe_path(route['path']) or not safe_path(route['target']) or '/' in route['path']:
            errors.append(f'Unsafe legacy route: {route}')
        if route['kind'] == 'document':
            if not (root / route['source']).is_file():
                errors.append(f"Missing document alias source: {route['source']}")
            if str(Path(route['source']).with_suffix('.html')) != route['target']:
                errors.append(f"Document alias target does not match its source: {route['path']}")
    return errors


def structure(root):
    errors = []
    allowed_files = {'README.md', 'AGENTS.md', 'LICENSE', '_config.yml'}
    allowed_dirs = {'docs', 'experiments', 'data', 'scripts', 'tests', 'site', '_site'}
    for p in root.iterdir():
        if p.name.startswith('.'):
            continue
        if p.is_file() and p.name not in allowed_files:
            errors.append(f'Root clutter: move {p.name} into its owning directory')
        if p.is_dir() and p.name not in allowed_dirs:
            errors.append(f'Unregistered root directory: {p.name}')
    for p in root.rglob('*.md'):
        rel = p.relative_to(root)
        if any(part.startswith('.') or part in ('_site', '__pycache__', 'node_modules') for part in rel.parts):
            continue
        if rel.parts[0] == 'docs' or p.name == 'AGENTS.md' or rel.as_posix() == 'README.md':
            continue
        errors.append(f'Documentation outside docs/: {rel}')
    return errors


def links(root):
    errors = []
    for path in sorted(root.rglob('*.md')):
        parts = path.relative_to(root).parts
        if any(p.startswith('.') or p in ('_site', '__pycache__', 'node_modules') for p in parts) or parts[:2] == ('docs', 'local'):
            continue
        content = re.sub(r'```.*?```', '', path.read_text(encoding='utf-8'), flags=re.S)
        for href in re.findall(r'\[[^\]\n]*\]\(([^)\s]+)\)', content):
            url = urlsplit(href)
            if url.scheme or url.netloc or href.startswith('/'):
                continue
            target = (path.parent / unquote(url.path)).resolve() if url.path else path
            if root not in target.parents and target != root:
                errors.append(f'{path.relative_to(root)}: link escapes repository: {href}')
            elif not target.exists():
                errors.append(f'{path.relative_to(root)}: broken local link {href}')
            elif url.fragment and target.suffix == '.md':
                text = target.read_text(encoding='utf-8')
                anchors = set(re.findall(r'<a id="([^"]+)"', text))
                for heading in re.findall(r'^#{1,6}\s+(.+)$', text, re.M):
                    anchors.add(re.sub(r'[^\w\- ]', '', heading.lower()).replace(' ', '-'))
                if unquote(url.fragment) not in anchors:
                    errors.append(f'{path.relative_to(root)}: missing anchor {href}')
    return errors


def generated(root, expected):
    errors = []
    for name, content in expected.items():
        path = root / name
        if not path.is_file() or path.read_text(encoding='utf-8') != content:
            errors.append(f'{name}: generated output missing or stale; run python3 scripts/repo.py generate')
    actual_redirects = {p.relative_to(root).as_posix() for p in (root / 'site/legacy').rglob('*.html')}
    expected_redirects = {p for p in expected if p.startswith('site/legacy/')}
    if actual_redirects != expected_redirects:
        errors.append(f'Unexpected legacy redirect files: {sorted(actual_redirects - expected_redirects)}')
    return errors


def baseline(root, data, ref):
    paths = subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', ref], cwd=root, text=True).splitlines()
    source_map = {alias: e['path'] for e in data['experiments'] for alias in e['legacy_paths']}
    errors = []
    originals = [p for p in paths if p.endswith('.html')]
    for old in originals:
        target = source_map.get(old, old)
        before = subprocess.check_output(['git', 'show', f'{ref}:{old}'], cwd=root)
        if not (root / target).is_file() or (root / target).read_bytes() != before:
            errors.append(f'Original game bytes changed/missing: {old} → {target}')
    return errors, len(originals)


def built_site(root, data, destination):
    """Verify actual Jekyll output, including unchanged games and every old URL."""
    from .render import redirect_page
    destination = Path(destination).resolve()
    errors = []
    for entry in data['experiments']:
        published = destination / entry['path']
        if not published.is_file() or published.read_bytes() != (root / entry['path']).read_bytes():
            errors.append(f"Built game missing or changed: {entry['path']}")
    for route in routes(data):
        published = destination / route['path']
        if not published.is_file():
            errors.append(f"Built legacy route missing: {route['path']}")
            continue
        expected = redirect_page(route).split('---\n', 2)[2]
        if published.read_text(encoding='utf-8') != expected:
            errors.append(f"Built legacy route was not rendered as a plain redirect: {route['path']}")
        if not (destination / route['target']).is_file():
            errors.append(f"Built redirect target missing: {route['target']}")
    if (destination / 'docs/local').exists():
        errors.append('Private docs/local notes leaked into site output')
    if not (destination / 'index.html').is_file():
        errors.append('Built README homepage missing')
    errors += built_links(destination, data['site_url'])
    return errors


def built_links(destination, site_url):
    """Check file targets after Pages' Markdown-to-HTML link rewriting."""
    class Links(HTMLParser):
        def __init__(self):
            super().__init__()
            self.hrefs = []

        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if tag == 'a' and 'href' in attrs:
                self.hrefs.append(attrs['href'])

    errors = []
    base = urlsplit(site_url).path
    pages = [destination / 'index.html', *(destination / 'docs').rglob('*.html')]
    for path in pages:
        if not path.is_file():
            continue
        parser = Links()
        parser.feed(path.read_text(encoding='utf-8'))
        for href in parser.hrefs:
            url = urlsplit(href)
            if url.scheme or url.netloc or not url.path:
                continue
            if url.path.startswith(base):
                target = destination / unquote(url.path[len(base):])
            elif url.path.startswith('/'):
                target = destination / unquote(url.path.lstrip('/'))
            else:
                target = path.parent / unquote(url.path)
            if target.is_dir():
                target /= 'index.html'
            if not target.exists():
                errors.append(f'Built documentation link missing: {path.relative_to(destination)} → {href}')
    return errors


def documentation_index(root):
    """Every public document must be reachable from the repository's entry points."""
    root = root.resolve()
    pending = [root / 'README.md', root / 'AGENTS.md']
    visited = set()
    while pending:
        path = pending.pop()
        if path in visited or not path.is_file():
            continue
        visited.add(path)
        text = re.sub(r'```.*?```', '', path.read_text(encoding='utf-8'), flags=re.S)
        for href in re.findall(r'\[[^\]\n]*\]\(([^)\s]+)\)', text):
            url = urlsplit(href)
            if url.scheme or url.netloc or not url.path or href.startswith('/'):
                continue
            target = (path.parent / unquote(url.path)).resolve()
            if root in target.parents and target.suffix == '.md':
                pending.append(target)
    public = {p.resolve() for p in (root / 'docs').rglob('*.md') if p.relative_to(root).parts[:2] != ('docs', 'local')}
    return [f'Unindexed documentation: {p.relative_to(root)}' for p in sorted(public - visited)]
