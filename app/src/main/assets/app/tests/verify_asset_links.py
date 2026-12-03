#!/usr/bin/env python3
from pathlib import Path
import hashlib,re,sys
app=Path(__file__).resolve().parent.parent
html=(app/'index.html').read_text(encoding='utf-8')
links=re.findall(r'<(?:script\b[^>]*?src|link\b[^>]*?href)="\./([^"?]+\.(?:js|css))(?:\?v=([a-f0-9]{12}))?"',html)
assert links,'missing assets'
for name,version in links:
 p=app/name
 assert p.is_file(),f'missing {name}'
 if version: assert hashlib.sha256(p.read_bytes()).hexdigest().startswith(version),f'stale fingerprint {name}'
print('Assets verified:',len(links))
