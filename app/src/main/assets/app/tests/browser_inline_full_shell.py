"""Network-free full DOM smoke: real HTML, styles and executable JS (no API writes)."""
from pathlib import Path
from urllib.parse import urlsplit,unquote
import re,json
from playwright.sync_api import sync_playwright
APP=Path(__file__).resolve().parents[1]
html=(APP/'index.html').read_text('utf8')
js_n=css_n=0

def resolve(src):
 p=unquote(urlsplit(src).path).removeprefix('./').lstrip('/')
 if src.startswith('/app/'):p=p[4:]
 target=(APP/p).resolve()
 if not target.is_relative_to(APP.resolve()):return None
 return target if target.is_file() else None

def convert_scripts(m):
 global js_n
 attrs=m.group(1); src=re.search(r'\bsrc\s*=\s*(["\'])(.*?)\1',attrs,re.I)
 if not src:return m.group(0)
 file=resolve(src.group(2))
 if not file:return m.group(0)
 js_n+=1
 attrs=attrs[:src.start()]+attrs[src.end():]
 content=file.read_text('utf8').replace('</script','<\\/script')
 return '<script'+attrs+'>'+content+'</script>'

html=re.sub(r'<script\b([^>]*)>\s*</script>',convert_scripts,html,flags=re.I)
def convert_style(m):
 global css_n
 attrs=m.group(1)
 if not re.search(r'rel=["\']stylesheet["\']',attrs,re.I):return m.group(0)
 href=re.search(r'href\s*=\s*(["\'])(.*?)\1',attrs,re.I)
 if not href:return m.group(0)
 file=resolve(href.group(2))
 if not file:return m.group(0)
 css_n+=1
 return '<style>'+file.read_text('utf8')+'</style>'
html=re.sub(r'<link\b([^>]*?)\s*/?>',convert_style,html,flags=re.I)
print('INLINED',js_n,'JS,',css_n,'CSS')
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(390,844),(1280,800)]:
  page=browser.new_page(viewport={'width':w,'height':h})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.evaluate('history.replaceState = function(){}') # about:blank cannot accept path updates
  page.set_content(html,wait_until='load',timeout=30000)
  page.wait_for_timeout(300)
  report=page.evaluate('''() => ({title:document.title,bodyBg:getComputedStyle(document.body).backgroundColor,
     styles:document.styleSheets.length,grid:!!document.querySelector('#widgetGrid'),tabs:!!window.UTTabState,
     loader:!!window.UTWidgetRendererLoader,toolbar:!!document.querySelector('#toolsMenuBtn')})''')
  print(json.dumps({'viewport':f'{w}x{h}','report':report,'errors':errors[:8]},ensure_ascii=False))
  assert report['grid'] and report['tabs'] and report['loader'] and report['styles']>=1
  page.close()
 browser.close()
