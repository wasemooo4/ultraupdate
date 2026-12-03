#!/usr/bin/env python3
"""Rebuild the runtime widget renderer bundle from per-widget source files."""
from pathlib import Path
import json
app=Path(__file__).resolve().parent
manifest=json.loads((app/'modular-manifest.json').read_text(encoding='utf-8'))
paths=[entry['file'] for entry in manifest['renderers']]
(app/manifest['renderer_bundle']).write_text('/* ULTRA TECH V5 — generated widget renderers; edit individual widget renderer sources instead. */\n'+'\n;\n'.join((app/path).read_text(encoding='utf-8') for path in paths)+'\n',encoding='utf-8')
print('Updated renderer bundle from',len(paths),'renderer sources')
