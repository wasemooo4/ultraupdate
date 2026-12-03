#!/usr/bin/env python3
"""Build the exact original global-scope runtime script from editable component sources.
No wrapper, minification, module or change in execution order is introduced.
"""
import argparse,hashlib,json
from pathlib import Path
app=Path(__file__).resolve().parent
manifest=json.loads((app/'core/runtime-sources/runtime-parts.json').read_text(encoding='utf-8'))
parts=[(app/p).read_bytes() for p in manifest['parts']]
output=b''.join(parts)
target=app/manifest['source']
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
if args.check:
 assert target.read_bytes()==output,'Runtime bundle differs from its component sources'
 print('OK: byte-identical runtime source,',len(output),'bytes in',len(parts),'parts')
else:
 target.write_bytes(output)
 print('Built',target,'from',len(parts),'parts, sha256='+hashlib.sha256(output).hexdigest())
