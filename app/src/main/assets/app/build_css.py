#!/usr/bin/env python3
"""Rebuild CSS bundles from editable per-widget source. No external dependencies."""
import json
from pathlib import Path
app=Path(__file__).resolve().parent
manifest=json.loads((app/'modular-manifest.json').read_text(encoding='utf-8'))
for bundle in manifest['css_bundles']:
  dst=app/bundle['path']; dst.parent.mkdir(parents=True,exist_ok=True)
  dst.write_text('\n'.join((app/path).read_text(encoding='utf-8') for path in bundle['sources']),encoding='utf-8')
print('Updated',len(manifest['css_bundles']),'production CSS bundles')
