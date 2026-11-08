"""Failure-oriented checks for repository routing, migration, and task context. No browser."""

import contextlib
import copy
import http.client
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'scripts'))
import repo
import serve
from lib import catalog, render, validate
from lib.source import source_facts


class RepositoryChecks(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.source = self.root / 'experiments/particles/sample/main/index.html'
        self.source.parent.mkdir(parents=True)
        self.source.write_text('''<!doctype html>
<script type="importmap">{"imports":{"three":"https://example.com/three@0.174.0.js"}}</script>
<script type="module">const state = {}; window.__sampleReady = true;</script>
''')
        self.entry = {
            'id': 'sample', 'name': 'Sample', 'path': self.source.relative_to(self.root).as_posix(),
            'family': 'sample', 'category': 'particles', 'role': 'experiment',
            'docs': 'docs/experiments/sample/sample.md', 'summary': 'A field.', 'intent': 'Test a field.',
            'controls': 'Press Play.', 'provenance': 'Unknown.', 'verification': 'Source only.',
            'notes': '', 'lineage': [], 'references': [], 'source': source_facts(self.source),
            'legacy_paths': ['old.html'], 'contracts': [], 'symbols': ['state'], 'tests': [],
        }
        self.family = {'id': 'sample', 'name': 'Sample family', 'root': 'experiments/particles/sample', 'category': 'particles', 'constraints': ['Keep particles visible.'], 'docs': 'docs/experiments/sample/index.md'}
        self.data = {'schema_version': 2, 'repository_url': 'https://example.com/repo', 'site_url': 'https://example.com/collection/', 'experiments': [self.entry], 'families': [self.family], 'document_aliases': []}
        for name in ('AGENTS.md', 'experiments/AGENTS.md', 'docs/README.md', 'docs/architecture/repository.md', 'docs/methodology/model-evaluation.md', 'docs/guides/agent-workflow.md', 'docs/guides/testing.md'):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('')
        (self.root / 'docs/README.md').write_text('[Architecture](architecture/repository.md) · [Method](methodology/model-evaluation.md) · [Workflow](guides/agent-workflow.md) · [Testing](guides/testing.md)')
        (self.root / 'README.md').write_text(f'# Collection\n\n{catalog.START}\n{catalog.END}\n')
        self.save()

    def save(self):
        path = self.root / catalog.CATALOG
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(self.data))

    def cli(self, *args):
        output = io.StringIO()
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            status = repo.run(self.root, list(args))
        return status, output.getvalue()

    def test_generation_is_idempotent_and_check_is_read_only(self):
        self.assertEqual(self.cli('generate')[0], 0)
        before = {p.relative_to(self.root): p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
        self.assertEqual(self.cli('check')[0], 0)
        self.assertEqual(self.cli('generate')[0], 0)
        after = {p.relative_to(self.root): p.read_bytes() for p in self.root.rglob('*') if p.is_file()}
        self.assertEqual(before, after)

    def test_uncataloged_and_missing_sources_fail(self):
        self.source.unlink()
        self.source.with_name('surprise.html').write_text('new game')
        errors = '\n'.join(validate.metadata(self.root, self.data))
        self.assertIn('Inventory mismatch', errors)
        self.assertIn('surprise.html', errors)

    def test_root_clutter_and_scattered_docs_fail(self):
        (self.root / 'NOTES.md').write_text('# Notes')
        errors = '\n'.join(validate.structure(self.root))
        self.assertIn('Root clutter', errors)
        self.assertIn('Documentation outside docs/', errors)

    def test_family_ownership_and_stale_symbols_fail(self):
        self.entry['symbols'] = ['noSuchFunction']
        self.family['root'] = 'experiments/particles/other'
        errors = '\n'.join(validate.metadata(self.root, self.data))
        self.assertIn('does not belong to family', errors)
        self.assertIn('stale code-navigation symbol', errors)

    def test_runtime_and_readiness_drift_need_regeneration(self):
        self.source.write_text(self.source.read_text().replace('0.174.0', '0.999.0').replace('__sampleReady', '__differentReady'))
        self.assertIn('facts drifted', '\n'.join(validate.metadata(self.root, self.data)))
        self.assertEqual(self.cli('generate')[0], 0)
        facts = catalog.load(self.root)['experiments'][0]['source']
        self.assertEqual(facts['ready_flags'], ['__differentReady'])
        self.assertIn('0.999.0', facts['runtime_urls'][0])

    def test_css_imports_and_global_scripts_are_inventory(self):
        self.source.write_text(self.source.read_text() + '''<style>@import url('https://fonts.googleapis.com/css2?family=Inter&display=swap');</style><script src="https://example.com/legacy.js"></script>''')
        facts = source_facts(self.source)
        self.assertIn('https://fonts.googleapis.com/css2?family=Inter&display=swap', facts['runtime_urls'])
        self.assertIn('https://example.com/legacy.js', facts['runtime_urls'])

    def test_route_collisions_and_invalid_lineage_fail(self):
        self.entry['lineage'] = [{'id': 'absent', 'relationship': 'copy'}]
        self.data['document_aliases'] = [{'path': 'old.html', 'target': 'docs/README.html', 'source': 'docs/README.md'}]
        errors = '\n'.join(validate.metadata(self.root, self.data))
        self.assertIn('invalid lineage', errors)
        self.assertIn('Duplicate legacy URL', errors)

    def test_model_attribution_requires_an_evidence_basis(self):
        self.family['id'] = self.entry['family'] = 'asteroids'
        self.entry['model'] = {'name': 'Astra', 'status': 'estimated'}
        errors = '\n'.join(validate.metadata(self.root, self.data))
        self.assertIn('model attribution needs', errors)

    def test_stale_generated_docs_are_not_rewritten_by_check(self):
        self.assertEqual(self.cli('generate')[0], 0)
        path = self.root / self.entry['docs']
        path.write_text('Hand edit\n')
        status, output = self.cli('check')
        self.assertEqual(status, 1)
        self.assertIn('stale', output)
        self.assertEqual(path.read_text(), 'Hand edit\n')


    def test_unindexed_public_documentation_fails_but_private_notes_are_excluded(self):
        self.assertEqual(self.cli('generate')[0], 0)
        note = self.root / 'docs/unindexed.md'
        note.write_text('# Orphan')
        (self.root / 'docs/local').mkdir()
        (self.root / 'docs/local/private.md').write_text('# Private')
        errors = validate.documentation_index(self.root)
        self.assertEqual(errors, ['Unindexed documentation: docs/unindexed.md'])
        index = self.root / 'docs/README.md'
        index.write_text(index.read_text() + '\n\n[Note](unindexed.md)\n')
        self.assertEqual(validate.documentation_index(self.root), [])

    def test_broken_links_and_anchors_fail(self):
        path = self.root / 'docs/test.md'
        path.write_text('[missing](absent.md)\n\n[anchor](README.md#absent)\n')
        errors = '\n'.join(validate.links(self.root))
        self.assertIn('broken local link', errors)
        self.assertIn('missing anchor', errors)

    def test_context_packet_resolves_scope_and_transitive_impact(self):
        self.assertEqual(self.cli('generate')[0], 0)
        packet = catalog.agent_context(self.root, self.data, self.entry)
        self.assertEqual(packet['read_in_order'][:3], ['AGENTS.md', 'experiments/AGENTS.md', self.family['root'] + '/AGENTS.md'])
        self.assertEqual(packet['edit_target'], self.entry['path'])
        child = copy.deepcopy(self.entry)
        child.update(id='child', lineage=[{'id': 'sample', 'relationship': 'copy'}])
        grandchild = copy.deepcopy(child)
        grandchild.update(id='grandchild', lineage=[{'id': 'child', 'relationship': 'iteration'}])
        self.data['experiments'] += [child, grandchild]
        self.assertEqual({e['id'] for e in catalog.impact(self.data, 'sample')}, {'sample', 'child', 'grandchild'})

    def test_baseline_guard_maps_old_paths_and_rejects_payload_edits(self):
        old = self.root / 'old.html'
        old.write_bytes(self.source.read_bytes())
        subprocess.run(['git', 'init', '-q', str(self.root)], check=True, capture_output=True)
        subprocess.run(['git', 'add', '--', 'old.html'], cwd=self.root, check=True, capture_output=True)
        tree = subprocess.check_output(['git', 'write-tree'], cwd=self.root, text=True).strip()
        old.unlink()
        self.assertEqual(validate.baseline(self.root, self.data, tree), ([], 1))
        self.source.write_text('Changed game')
        errors, count = validate.baseline(self.root, self.data, tree)
        self.assertEqual(count, 1)
        self.assertIn('Original game bytes changed/missing', errors[0])

    def test_local_http_routes_queries_source_bytes_and_private_notes(self):
        server = serve.ThreadingHTTPServer(('127.0.0.1', 0), serve.handler(self.root, self.data))
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            conn = http.client.HTTPConnection('127.0.0.1', server.server_port)
            conn.request('GET', '/old.html?dev=1')
            response = conn.getresponse()
            self.assertEqual(response.status, 302)
            self.assertEqual(response.getheader('Location'), '/' + self.entry['path'] + '?dev=1')
            response.read()
            conn.request('GET', '/' + self.entry['path'])
            response = conn.getresponse()
            self.assertEqual(response.read(), self.source.read_bytes())
            conn.request('GET', '/docs/local/private.md')
            self.assertEqual(conn.getresponse().status, 404)
            conn.close()
        finally:
            server.shutdown()
            server.server_close()
            worker.join()


    def test_built_site_guard_catches_missing_aliases_changed_payloads_and_private_output(self):
        destination = self.root / '_site'
        target = destination / self.entry['path']
        target.parent.mkdir(parents=True)
        target.write_bytes(self.source.read_bytes())
        (destination / 'index.html').write_text('Homepage')
        route = catalog.routes(self.data)[0]
        (destination / route['path']).write_text(render.redirect_page(route).split('---\n', 2)[2])
        self.assertEqual(validate.built_site(self.root, self.data, destination), [])
        (destination / 'index.html').write_text('<a href="missing-page.html">Broken</a>')
        target.write_text('Changed payload')
        (destination / route['path']).unlink()
        (destination / 'docs/local').mkdir(parents=True)
        errors = '\n'.join(validate.built_site(self.root, self.data, destination))
        self.assertIn('Built game missing or changed', errors)
        self.assertIn('Built legacy route missing', errors)
        self.assertIn('Private docs/local', errors)
        self.assertIn('Built documentation link missing', errors)

    @unittest.skipUnless(shutil.which('node'), 'Node is needed only to execute the actual redirect JavaScript')
    def test_actual_published_redirect_script_preserves_query_fragment_and_project_prefix(self):
        pages = [render.redirect_page(r) for r in catalog.routes(self.data)]
        script = '''const fs=require('node:fs');const vm=require('node:vm');const cases=JSON.parse(fs.readFileSync(0,'utf8'));for(const item of cases){let result;const location={href:'https://example.com/webgl-games/old.html?dev=1#cockpit',search:'?dev=1',hash:'#cockpit',replace(v){result=v;}};vm.runInNewContext(item,{URL,window:{location}});if(result!=='https://example.com/webgl-games/experiments/particles/sample/main/index.html?dev=1#cockpit')throw Error(result);}'''
        scripts = [re.search(r'<script>(.*?)</script>', page, re.S).group(1) for page in pages]
        subprocess.run(['node', '-e', script], input=json.dumps(scripts), text=True, check=True, capture_output=True)
        self.assertIn('permalink: /old.html', pages[0])
        self.assertIn('layout: null', pages[0])


if __name__ == '__main__':
    unittest.main()
