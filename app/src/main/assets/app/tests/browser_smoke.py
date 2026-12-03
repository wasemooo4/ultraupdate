#!/usr/bin/env python3
"""Local UI shell smoke test; intentionally does not authenticate or modify projects."""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from urllib.parse import unquote,urlsplit
import json
from playwright.sync_api import sync_playwright
APP=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
 def do_GET(self):
  path=unquote(urlsplit(self.path).path)
  if path.startswith('/api/'):
   data=b'{"error":"test environment unauthenticated"}'
   self.send_response(401);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data);return
  if path=='/app/':path='/app/index.html'
  if not path.startswith('/app/'):
   self.send_error(404);return
  local=(APP/path[len('/app/'):]).resolve()
  if not local.is_relative_to(APP.resolve()) or not local.is_file():self.send_error(404);return
  self.path='/'+str(local.relative_to(APP))
  return super().do_GET()
httpd=ThreadingHTTPServer(('127.0.0.1',0),lambda *a,**k:Handler(*a,directory=str(APP),**k))
Thread(target=httpd.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{httpd.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(390,844),(1280,800)]:
  page=browser.new_page(viewport={'width':w,'height':h})
  missing=[];errors=[];assets=[]
  page.on('response',lambda r: assets.append((r.status,r.url)) if ('/core/' in r.url or '/widgets/' in r.url) else None)
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(base+'/app/index.html',wait_until='load',timeout=20000)
  page.wait_for_timeout(600)
  bad=[(code,url) for code,url in assets if code>=400]
  count=page.locator('link[rel="stylesheet"]').count()
  print(json.dumps({'viewport':f'{w}x{h}','css_links':count,'asset_requests':len(assets),'failed_assets':bad[:6],'js_errors':errors[:6]},ensure_ascii=False))
  assert count>=20 and not bad,'failed static asset requests'
  page.close()
 browser.close()
httpd.shutdown()
