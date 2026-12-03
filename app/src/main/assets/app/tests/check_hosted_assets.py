#!/usr/bin/env python3
"""Read-only deployment check, no credentials. Run on Ubuntu after uploading all app files."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
from urllib.request import Request,urlopen
from urllib.error import HTTPError,URLError
import argparse,sys
app=Path(__file__).resolve().parents[1]
class Links(HTMLParser):
 def __init__(self): super().__init__();self.assets=[]
 def handle_starttag(self,tag,attributes):
  a=dict(attributes)
  if tag=='link' and 'stylesheet' in a.get('rel','').split():self.assets.append(('CSS',a.get('href','')))
  if tag=='script' and a.get('src'):self.assets.append(('JS',a['src']))
p=argparse.ArgumentParser();p.add_argument('--url',required=True,help='Exact public app URL, e.g. https://your-domain/app/index.html');p.add_argument('--timeout',type=int,default=10);a=p.parse_args()
links=Links();links.feed((app/'index.html').read_text(encoding='utf-8'))
fail=[];success=0
for typ,rel in links.assets:
 url=urljoin(a.url,rel)
 try:
  with urlopen(Request(url,headers={'Accept':'text/css, application/javascript, text/javascript, */*','Cache-Control':'no-cache'}),timeout=a.timeout) as resp:
   ct=resp.headers.get('Content-Type','').lower();status=resp.status;head=resp.read(200).lstrip().lower()
  ok=status==200 and (('css' in ct) if typ=='CSS' else ('javascript' in ct or 'text/plain' not in ct)) and not head.startswith((b'<!doctype html',b'<html'))
  if not ok:fail.append((typ,rel,status,ct))
  else:success+=1
 except (HTTPError,URLError,TimeoutError) as e:fail.append((typ,rel,str(e)[:100],''))
print('App URL:',a.url,'OK:',success,'FAILED:',len(fail),'TOTAL:',len(links.assets))
for row in fail:print('FAILED',*row)
if fail:sys.exit(1)
