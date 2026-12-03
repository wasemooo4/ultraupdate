from pathlib import Path
from hashlib import sha256
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
root=Path(__file__).resolve().parents[1]
class P(HTMLParser):
 def __init__(self):super().__init__();self.assets=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='script' and a.get('src'):self.assets.append(a['src'])
  if tag=='link' and a.get('rel')=='stylesheet':self.assets.append(a.get('href',''))
p=P();p.feed((root/'index.html').read_text('utf8'))
assert len(p.assets)==34,len(p.assets)
for a in p.assets:
 url=urlsplit(a)
 if url.scheme or url.netloc:continue
 f=root/unquote(url.path).lstrip('./')
 assert f.is_file(),a
 if url.query.startswith('v='):
  assert sha256(f.read_bytes()).hexdigest()[:12]==url.query[2:],a
for n,old in [('whatsapp','widgets/multi-values/multi-values-13.js'),('relay','widgets/whatsapp/whatsapp-14.js')]:
 assert (root/'core/lazy'/f'{n}-feature.js').read_bytes()==(root/old).read_bytes(),n
print('PASS: 34 startup references resolve and hashes match; two feature modules exactly match original source')
