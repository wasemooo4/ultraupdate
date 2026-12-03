#!/usr/bin/env python3
from pathlib import Path
import re,sys
APP=Path(__file__).resolve().parents[1]
s=(APP/'index.html').read_text(encoding='utf-8')
scripts=re.findall(r'<script\s+src="([^"]+)"\s*></script>',s)
preloads=re.findall(r'<link\s+rel="preload"\s+as="script"\s+href="([^"]+)"\s*>',s)
assert len(scripts)==33,len(scripts)
assert len(preloads)==3,len(preloads)
assert len(preloads)==len(set(preloads))
assert set(preloads).issubset(scripts)
for url in scripts:
 assert (APP/url.split('?')[0].removeprefix('./')).is_file(),url
assert s.count('ultra-styles-all.css')==1
print('PASS: 33 scripts unchanged, 3 matching critical preloads; assets exist')
