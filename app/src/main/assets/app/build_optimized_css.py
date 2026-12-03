#!/usr/bin/env python3
"""Rebuild CSS bundle and validate original split styles unchanged."""
from pathlib import Path
import hashlib, re, sys
app=Path(__file__).resolve().parent
chunks=[(app/f'core/styles-bundles/ultra-styles-{i:02}.css').read_bytes() for i in range(24)]
data=b'\n'.join(chunks)+b'\n'
target=app/'core/styles-bundles/ultra-styles-all.css'
assert data==target.read_bytes(), 'CSS bundle differs from original style sources'
key=hashlib.sha256(data).hexdigest()[:12]
html=(app/'index.html').read_text(encoding='utf-8')
assert f'ultra-styles-all.css?v={key}' in html
assert not re.search(r'ultra-styles-\d\d\.css\?v=',html)
print('PASS: 24 exact CSS sources bundled as one, SHA:',key)
