#!/usr/bin/env python3
from pathlib import Path
import re,hashlib
app=Path(__file__).resolve().parents[1]
h=(app/'index.html').read_text('utf-8')
refs=re.findall(r'<script src="([^"]+)"></script>',h)
assert len(refs)==33,len(refs)
for src in refs:
 path=src.split('?')[0].removeprefix('./')
 b=(app/path).read_bytes()
 assert hashlib.sha256(b).hexdigest()[:12]==src.rsplit('=',1)[-1],src
for name in ['widgets/ai/ai-dialog-events.js','widgets/advanced-automation/advanced-automation-28.js']:
 assert '<script src="./'+name not in h
 assert (app/name).is_file()
assert 'core/lazy/ai-dialog-loader.js' in h
assert 'core/lazy/gpio-acceptance-loader.js' in h
print('PASS: 33 script entries, 2 original feature modules deferred, all hashes verified')
