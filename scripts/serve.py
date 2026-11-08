#!/usr/bin/env python3
"""Serve canonical experiments and legacy routes locally without Jekyll or a browser."""

import argparse
import html
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
from lib.catalog import ROOT, load, routes


def handler(root, data):
    aliases = {r['path']: r['target'] for r in routes(data)}

    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root), **kwargs)

        def log_message(self, format, *args):
            pass

        def do_GET(self):
            self.respond(head=False)

        def do_HEAD(self):
            self.respond(head=True)

        def respond(self, head):
            url = urlsplit(self.path)
            decoded = unquote(url.path).lstrip('/')
            target = (root / decoded).resolve()
            parts = Path(decoded).parts
            if (root != target and root not in target.parents) or any(p.startswith('.') or p in ('__pycache__', 'node_modules') for p in parts) or parts[:2] == ('docs', 'local'):
                self.send_error(404)
                return
            if decoded in aliases:
                location = '/' + aliases[decoded]
                if url.query:
                    location += '?' + url.query
                self.send_response(302)
                self.send_header('Location', location)
                self.send_header('Content-Length', '0')
                self.end_headers()
                return
            if not decoded:
                groups = []
                for family in data['families']:
                    entries = [e for e in data['experiments'] if e['family'] == family['id']]
                    items = ''.join(f'<li><a href="/{html.escape(e["path"])}">{html.escape(e["name"])}</a></li>' for e in entries)
                    groups.append(f'<h2>{html.escape(family["name"])}</h2><ul>{items}</ul>')
                body = ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WebGL Experiments — local</title><style>body{font:16px/1.6 system-ui;max-width:70rem;margin:2rem auto;padding:0 1rem}a{color:#2460a8}</style><h1>WebGL Experiments — local</h1><p>Canonical source paths; legacy root URLs redirect here. Documentation is available in the checkout.</p>' + ''.join(groups) + '</html>').encode()
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                if not head:
                    self.wfile.write(body)
                return
            if head:
                super().do_HEAD()
            else:
                super().do_GET()

    return Handler


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    args = parser.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', args.port), handler(ROOT, load(ROOT)))
    print(f'Local catalog: http://localhost:{server.server_port}/', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
