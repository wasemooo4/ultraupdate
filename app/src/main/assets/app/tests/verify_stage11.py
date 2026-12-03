from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
from hashlib import sha256
root=Path(__file__).resolve().parents[1]
class H(HTMLParser):
 def __init__(self):super().__init__();self.assets=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script' and a.get('src'):self.assets.append(a['src'])
  if tag=='link' and (a.get('rel')=='stylesheet' or a.get('rel')=='preload') and a.get('href'):self.assets.append(a['href'])
h=H();h.feed((root/'index.html').read_text('utf8'))
assert len(h.assets)>=35
assert not any('/renderer-bundle.js?' in v for v in h.assets),'renderer bundle must not be eagerly loaded or preloaded'
for url in h.assets:
 p=urlsplit(url)
 if p.netloc or p.scheme:continue
 file=root/unquote(p.path).lstrip('./')
 assert file.is_file(),url
 if p.query.startswith('v='):assert sha256(file.read_bytes()).hexdigest()[:12]==p.query[2:],url
assert 'UTWidgetRendererLoader.ensure(types)' in (root/'core/scripts/legacy-02.js').read_text('utf8')
print('PASS stage11 startup asset links, fingerprints and deferred renderer only')
