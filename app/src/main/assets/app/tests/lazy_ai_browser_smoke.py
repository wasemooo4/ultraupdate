from pathlib import Path
from playwright.sync_api import sync_playwright
app=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page()
 html='''<!doctype html><html><head></head><body><div id="widgetGrid"><button data-ut-ai-open="abc" id="ai">Open AI</button></div><script>window.__testOpens=0;</script></body></html>'''
 page.set_content(html)
 page.route('https://unit-test.local/*',lambda route:route.fulfill(status=200,content_type='text/javascript',body='window.utAIOpenDialog=async function(id){window.__testOpens++;window.__last=id;return "ok"};document.getElementById("widgetGrid").addEventListener("click",e=>{let b=e.target.closest("[data-ut-ai-open]");if(b)window.utAIOpenDialog(b.dataset.utAiOpen);});'))
 code=(app/'core/lazy/ai-dialog-loader.js').read_text().replace('./widgets/ai/ai-dialog-events.js?v=', 'https://unit-test.local/ai.js?v=')
 page.evaluate(code)
 page.click('#ai')
 page.wait_for_function('window.__testOpens === 1',timeout=5000)
 page.click('#ai')
 page.wait_for_function('window.__testOpens === 2',timeout=5000)
 assert page.evaluate('window.__last')=='abc'
 print('Chromium AI interaction: PASS (two clicks, delayed load and continued dispatch)')
 browser.close()
