#!/usr/bin/env python3
"""Read-only pre-deployment asset check against public HTTPS domain.
Usage: python3 tests/check_live_assets.py https://new.ultratech-iot.com/app/
No authenticated requests; checks public scripts/styles only.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse
from urllib.request import Request,urlopen
from urllib.error import HTTPError,URLError
import sys
APP=Path(__file__).resolve().parents[1]
class Parser(HTMLParser):
 def __init__(self):super().__init__();self.assets=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script' and a.get('src'):self.assets.append(('js',a['src']))
  if tag=='link' and 'stylesheet' in (a.get('rel') or '').split():self.assets.append(('css',a.get('href','')))
root=sys.argv[1].rstrip('/')+'/' if len(sys.argv)>1 else None
if not root or urlparse(root).scheme!='https':
 print('Usage: python3 tests/check_live_assets.py https://your-domain/app/');sys.exit(2)
p=Parser();p.feed((APP/'index.html').read_text(encoding='utf-8'))
fail=[]
for typ,path in p.assets:
 url=urljoin(root,path)
 if urlparse(url).netloc!=urlparse(root).netloc:
  print('SKIP external',url);continue
 try:
  req=Request(url,headers={'User-Agent':'ULTRA-TECH-Asset-Preflight/1.0','Cache-Control':'no-cache'})
  with urlopen(req,timeout=12) as res:
   mime=res.headers.get_content_type();status=res.status
  ok=(status==200 and (('css' in mime) if typ=='css' else ('javascript' in mime or 'ecmascript' in mime)))
  if not ok:fail.append((typ,status,mime,url))
 except (HTTPError,URLError,TimeoutError) as err:fail.append((typ,'ERROR',str(err),url))
print('Checked',len(p.assets),'files; failed',len(fail))
for issue in fail:print('FAILED',*issue)
sys.exit(1 if fail else 0)
