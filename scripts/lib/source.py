"""Extract explicit runtime declarations without executing a game."""

import json
import re
from html.parser import HTMLParser

class RuntimeParser(HTMLParser):
    """Read executable dependencies, import maps, and optional font stylesheets."""

    def __init__(self):
        super().__init__()
        self.urls = set()
        self.importmap = False
        self.map_text = []
        self.style = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "style":
            self.style = True
        if tag == "script":
            if attrs.get("src"):
                self.urls.add(attrs["src"])
            self.importmap = attrs.get("type") == "importmap"
            self.map_text = []
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.urls.add(attrs["href"])

    def handle_data(self, data):
        if self.importmap:
            self.map_text.append(data)
        if self.style:
            self.urls.update(re.findall(r'''@import\s+(?:url\(\s*)?["']?(https?://[^\s"')]+)''', data))

    def handle_endtag(self, tag):
        if tag == "style":
            self.style = False
        if tag == "script" and self.importmap:
            self.urls.update(json.loads("".join(self.map_text)).get("imports", {}).values())
            self.importmap = False


def source_facts(path):
    text = path.read_text(encoding="utf-8")
    parser = RuntimeParser()
    parser.feed(text)
    return {
        "runtime_urls": sorted(parser.urls),
        "ready_flags": sorted(set(re.findall(r"window\.(__\w*Ready)\s*=", text))),
    }
