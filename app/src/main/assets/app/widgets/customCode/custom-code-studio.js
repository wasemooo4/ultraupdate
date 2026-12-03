/* ULTRA TECH Custom Widget Studio — additive V8 integration.
 * Templates are local to the browser. Widget instances persist through existing project save().
 * Untrusted code runs only in opaque-origin sandboxed iframes.
 */
(function(){'use strict';
const KEY='ut_custom_widget_templates_v1';
const starter={html:'<div class="box"><strong>جهد البطارية</strong><div id="voltage">-- V</div></div>',css:'.box{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;background:#112536;color:#e4fffa;border-radius:12px;font-family:sans-serif}#voltage{font-size:30px;color:#43e4c9}',js:'ULTRA.onValueChange("voltage", value => { document.getElementById("voltage").textContent = value + " V"; });',bindings:[{name:'voltage',pin:107}],libraries:[]};
let editing=null,draft=null,tab='html',selectedPath=null,history=[],future=[];
let widgetViewport={width:320,height:220},visualScale=1;
const html=`<div class="ut-custom-shell"><div class="ut-custom-header"><strong>⌘ Custom Widget Studio</strong><input id="utcTitle" placeholder="اسم المؤشر" aria-label="اسم المؤشر"><button id="utcClose">×</button></div><div class="ut-custom-tabs"><button data-tab="html">HTML</button><button data-tab="css">CSS</button><button data-tab="js">JavaScript</button><button data-tab="bindings">مصادر البيانات</button><button data-tab="libraries">المكتبات</button><button data-tab="visual">تعديل مرئي</button><button data-tab="preview">معاينة</button><button data-tab="templates">مكتبة المؤشرات</button></div><div class="ut-custom-pane" data-pane="html"><textarea id="utcHtml" spellcheck="false"></textarea></div><div class="ut-custom-pane" data-pane="css" hidden><textarea id="utcCss" spellcheck="false"></textarea></div><div class="ut-custom-pane" data-pane="js" hidden><textarea id="utcJs" spellcheck="false"></textarea></div><div class="ut-custom-pane" data-pane="bindings" hidden><p>اربط أسماء المتغيرات بالفيرجوالات ضمن المشروع الحالي.</p><div id="utcBindings"></div><button id="utcAddBinding">＋ إضافة مصدر</button></div><div class="ut-custom-pane" data-pane="libraries" hidden><p>مكتبات محددة الإصدار. تحتاج الإنترنت أول مرة، ولا يُضمن عملها دون اتصال ما لم تُخزّن محلياً.</p><label><input type="checkbox" value="chart"> Chart.js 4.4.8</label><br><label><input type="checkbox" value="echarts"> ECharts 5.6.0</label></div><div class="ut-custom-pane ut-visual-pane" data-pane="visual-legacy" hidden><div class="ut-visual-toolbar"><span>حدد أي عنصر واسحبه بحرية؛ الكود الأصلي محفوظ.</span><button id="utcUndo" type="button">↶ تراجع</button><button id="utcRedo" type="button">↷ إعادة</button><button id="utcClearVisual" type="button">إعادة ضبط التعديلات المرئية</button></div><div class="ut-visual-work"><div class="ut-visual-stage-scroll"><div id="utcVisualStage" class="ut-visual-stage"><iframe class="ut-custom-preview" id="utcVisualFrame" sandbox="allow-scripts" title="محرر مرئي"></iframe></div></div><div class="ut-visual-properties"><strong id="utcSelection">اختر عنصراً</strong><label>النص<input id="utcVisualText" placeholder="نص العنصر"></label><label>عرض العنصر (px)<input id="utcVisualWidth" type="number" min="1" max="4000"></label><label>ارتفاع العنصر (px)<input id="utcVisualHeight" type="number" min="1" max="4000"></label><label>مصدر النص (Virtual Pin)<select id="utcVisualBind"><option value="">بدون ربط</option></select></label><label>الحجم (px)<input id="utcVisualSize" type="number" min="6" max="150"></label><label>لون النص<input id="utcVisualColor" type="color" value="#ffffff"></label><label>الإزاحة الأفقية (px)<input id="utcVisualX" type="number" min="-2000" max="2000"></label><label>الإزاحة العمودية (px)<input id="utcVisualY" type="number" min="-2000" max="2000"></label><button id="utcAddTextBeside" type="button">＋ إضافة نص بجانب القيمة</button><button id="utcVisualHide" type="button">حذف من التصميم (قابل للاستعادة)</button><button id="utcVisualRestore" type="button">استعادة العناصر المخفية</button><button id="utcVisualReset" type="button">إعادة العنصر لأصله</button><p>التعديل المرئي يحفظ الموضع والحجم واللون دون تعديل HTML الأصلي. يمكن تغيير نص العنصر الثابت وربطه بمصدر بيانات؛ التغييرات تحفظ دون حذف HTML الأصلي.</p></div></div></div><div class="ut-custom-pane ut-designer-pane" data-pane="visual" hidden>
 <div class="ut-designer-toolbar"><button type="button" id="utdLegacyMode">تعديل عناصر HTML القديمة</button><button type="button" data-add="value">＋ قيمة</button><button type="button" data-add="text">＋ نص</button><button type="button" data-add="shape">＋ شكل</button><button type="button" data-add="image">＋ صورة</button><button type="button" id="utdUndo">تراجع</button><button type="button" id="utdRedo">إعادة</button></div>
 <div class="ut-designer-main"><div class="ut-designer-scroll"><div id="utdCanvas" class="ut-designer-canvas"></div></div><div class="ut-designer-props"><strong id="utdSelected">اختر عنصراً</strong>
 <label>النص / الوحدة<input id="utdText"></label><label>مصدر القيمة<select id="utdPin"><option value="">بدون ربط</option></select></label><label>عرض القيمة التجريبية<input id="utdSample" placeholder="25.4"></label>
 <label>رابط الصورة<input id="utdImage" placeholder="https://..."></label><label>الحجم<input id="utdFont" type="number" min="6" max="200"></label><label>اللون<input id="utdColor" type="color"></label><label>لون الخلفية<input id="utdBg" type="color"></label>
 <label>العرض px<input id="utdW" type="number" min="10"></label><label>الارتفاع px<input id="utdH" type="number" min="10"></label><label>X<input id="utdX" type="number"></label><label>Y<input id="utdY" type="number"></label>
 <button type="button" id="utdClone">نسخ العنصر</button><button type="button" id="utdDelete">حذف العنصر</button></div></div>
 </div><div class="ut-custom-pane" data-pane="preview" hidden><iframe class="ut-custom-preview" id="utcPreview" sandbox="allow-scripts" title="معاينة المؤشر"></iframe></div><div class="ut-custom-pane" data-pane="templates" hidden><div id="utcTemplates" class="ut-custom-library"></div></div><div class="ut-custom-footer"><button id="utcPreviewBtn">معاينة</button><button id="utcSaveTemplate">حفظ كقالب</button><button class="primary" id="utcSave">حفظ المؤشر</button><span id="utcStatus" role="status"></span></div></div>`;
const dialog=document.createElement('dialog');dialog.id='utCustomDialog';dialog.innerHTML=html;document.body.appendChild(dialog);
const $=id=>dialog.querySelector('#'+id),copy=x=>JSON.parse(JSON.stringify(x));
function templates(){try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');return x&&typeof x==='object'?x:{}}catch(_){return {}}}
function read(){draft.html=$('utcHtml').value;draft.css=$('utcCss').value;draft.js=$('utcJs').value;draft.title=$('utcTitle').value.trim()||'مؤشر برمجي';draft.bindings=[...$('utcBindings').querySelectorAll('.ut-custom-binding-row')].map(row=>({name:row.querySelector('[data-name]').value.trim(),pin:Number(row.querySelector('[data-pin]').value)})).filter(b=>/^[A-Za-z_][\w]{0,40}$/.test(b.name)&&Number.isInteger(b.pin)&&b.pin>=0&&b.pin<=999);draft.libraries=[...dialog.querySelectorAll('[data-pane="libraries"] input:checked')].map(el=>el.value);}
function bindingRow(b={name:'',pin:0}){const row=document.createElement('div');row.className='ut-custom-binding-row';row.innerHTML='<input data-name placeholder="اسم المتغير" aria-label="اسم المتغير"><input data-pin type="number" min="0" max="999" aria-label="Virtual Pin"><button type="button">×</button>';row.querySelector('[data-name]').value=b.name;row.querySelector('[data-pin]').value=b.pin;row.querySelector('button').onclick=()=>row.remove();$('utcBindings').appendChild(row);}
function sizeVisualStage(){
 const stage=$('utcVisualStage');
 // Use the available editor canvas instead of a fixed 300x200 thumbnail.
 // The sandbox fills this region and uses the same responsive CSS as preview.
 const scroll=stage.parentElement;
 const availWidth=Math.max(100,scroll.clientWidth-4),availHeight=Math.max(100,scroll.clientHeight-4);
 visualScale=Math.min(1,availWidth/widgetViewport.width,availHeight/widgetViewport.height);
 stage.style.setProperty('width',widgetViewport.width+'px','important');
 stage.style.setProperty('height',widgetViewport.height+'px','important');
 stage.style.setProperty('min-height','0px','important');
 stage.style.setProperty('zoom',String(visualScale));
 stage.style.setProperty('flex','none','important');
 stage.removeAttribute('data-size');
}
// V3: the drag surface belongs to the parent editor, never to user HTML.
const visualHandle=document.createElement('div');
visualHandle.id='utcVisualDragHandle';
visualHandle.title='اسحب لتحريك العنصر المحدد';
visualHandle.style.cssText='display:none;position:absolute;z-index:30;border:2px solid #11cdbb;background:rgba(17,205,187,.08);cursor:move;touch-action:none;box-sizing:border-box;user-select:none';
$('utcVisualStage').appendChild(visualHandle);
let visualDrag=null;
function placeHandle(rect){
 if(!rect||tab!=='visual-legacy'||!selectedPath){visualHandle.style.display='none';return}
 const frame=$('utcVisualFrame'),fr=frame.getBoundingClientRect(),sr=$('utcVisualStage').getBoundingClientRect();
 visualHandle.style.display='block';
 visualHandle.style.left=((fr.left-sr.left)/visualScale+rect.x)+'px';
 visualHandle.style.top=((fr.top-sr.top)/visualScale+rect.y)+'px';
 visualHandle.style.width=Math.max(8,rect.width)+'px';
 visualHandle.style.height=Math.max(8,rect.height)+'px';
}
visualHandle.addEventListener('pointerdown',e=>{
 if(!selectedPath)return;
 e.preventDefault();e.stopPropagation();
 visualDrag={id:e.pointerId,path:selectedPath,x:e.clientX,y:e.clientY,
  startX:Number($('utcVisualX').value)||0,startY:Number($('utcVisualY').value)||0,scale:visualScale};
 visualHandle.setPointerCapture(e.pointerId);
});
visualHandle.addEventListener('pointermove',e=>{
 if(!visualDrag||e.pointerId!==visualDrag.id)return;
 e.preventDefault();
 const x=Math.round(visualDrag.startX+(e.clientX-visualDrag.x)/visualDrag.scale);
 const y=Math.round(visualDrag.startY+(e.clientY-visualDrag.y)/visualDrag.scale);
 $('utcVisualFrame').contentWindow?.postMessage({type:'ut-visual-move',path:visualDrag.path,x,y},'*');
 $('utcVisualX').value=x;$('utcVisualY').value=y;
});
visualHandle.addEventListener('pointerup',e=>{
 if(!visualDrag||e.pointerId!==visualDrag.id)return;
 const d=visualDrag;visualDrag=null;
 selectedPath=d.path;
 patchVisual({x:Number($('utcVisualX').value)||0,y:Number($('utcVisualY').value)||0});
});
visualHandle.addEventListener('pointercancel',()=>{visualDrag=null});
let visualGeneration=0;
function createVisualFrame(){
 const old=$('utcVisualFrame');
 const fresh=document.createElement('iframe');
 fresh.id='utcVisualFrame';
 fresh.className='ut-custom-preview';
 fresh.title='محرر مرئي';
 fresh.setAttribute('sandbox','allow-scripts');
 old.replaceWith(fresh);
 visualHandle.style.display='none';
 return fresh;
}
function openVisualFresh(){
 const generation=++visualGeneration;
 const frame=createVisualFrame();
 selectedPath=null;setSelection(null);
 // Layout must be visible and the dialog opened before srcdoc is assigned.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(generation!==visualGeneration||!dialog.open||tab!=='visual-legacy')return;
  sizeVisualStage();
  mount(frame,draft,true,true);
 }));
}
function switchTab(name){if(tab==='preview'&&name!=='preview')$('utcPreview').srcdoc='';if(tab==='visual-legacy'&&name!=='visual-legacy'){visualGeneration++;$('utcVisualFrame').removeAttribute('srcdoc');visualHandle.style.display='none'}tab=name;dialog.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));dialog.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==name);if(name==='preview'){read();mount($('utcPreview'),draft,true)}if(name==='visual'){read();designerOpen()}if(name==='visual-legacy'){read();openVisualFresh()}if(name==='templates')drawTemplates();}

// ULTRA TECH Free Designer: one persisted scene graph for editor AND dashboard.
// Existing HTML widgets are not migrated or modified automatically.
const designerUndo=[],designerRedo=[];
let designerSelected=null,designerPointer=null,designerScale=1;
const de=id=>$(id);
function escapeHtml(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function designerDocument(w){
 const vp=w.designViewport||{width:320,height:220};
 const elements=Array.isArray(w.designElements)?w.designElements:[];
 const styles='html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent;font-family:Arial,sans-serif}*{box-sizing:border-box}.utd-root{position:relative;width:100%;height:100%;overflow:hidden}.utd-element{position:absolute;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere}.utd-element img{width:100%;height:100%;object-fit:contain}';
 const markup=elements.map(e=>{const style=`left:${Number(e.x)||0}px;top:${Number(e.y)||0}px;width:${Number(e.w)||80}px;height:${Number(e.h)||36}px;font-size:${Number(e.font)||20}px;color:${/^#[0-9a-f]{6}$/i.test(e.color||'')?e.color:'#ffffff'};background:${/^#[0-9a-f]{6}$/i.test(e.bg||'')?e.bg:'transparent'};z-index:${Number(e.z)||1};`;
 const body=e.type==='image'?`<img alt="" src="${escapeHtml(e.image||'')}">`:escapeHtml(e.type==='value'?(e.sample||'--')+(e.text||''):e.text||'');
 return `<div class="utd-element" data-utd-id="${escapeHtml(e.id)}" style="${style}">${body}</div>`;}).join('');
 const bindings=elements.filter(e=>e.type==='value'&&Number.isInteger(Number(e.pin))&&e.pin!==''&&e.pin!=null).map(e=>({id:e.id,pin:Number(e.pin),suffix:e.text||'',sample:e.sample||'--'}));
 // This uses exactly the same scene and absolute coordinates as the editor.
 const runtime=`(function(){const links=${JSON.stringify(bindings).replace(/</g,'\\u003c')};window.addEventListener('message',function(ev){if(ev.source!==parent||!ev.data||ev.data.type!=='ut-values')return;const vals=ev.data.values||{};for(const b of links){const el=[...document.querySelectorAll('[data-utd-id]')].find(n=>n.dataset.utdId===b.id);if(!el)continue;const v=vals['V'+b.pin]??vals[String(b.pin)]??vals['pin_'+b.pin];if(v!==undefined&&v!==null)el.textContent=String(v)+b.suffix;}})})();`;
 const base=doc({...w,designElements:undefined});
 const overlay='<style>'+styles+'.utd-root{position:fixed;inset:0;pointer-events:none}.utd-element{pointer-events:none;background-color:transparent}</style><div class="utd-root">'+markup+'</div><script>'+runtime+'</script>';
 return base.replace('</body>',overlay+'</body>');
}
function designerSnapshot(){designerUndo.push(copy(draft.designElements||[]));if(designerUndo.length>70)designerUndo.shift();designerRedo.length=0;}
function designerElement(){return (draft.designElements||[]).find(e=>e.id===designerSelected)}
function designerOpen(){
 if(!Array.isArray(draft.designElements)){draft.designViewport={width:Math.max(180,Math.round(widgetViewport.width||320)),height:Math.max(120,Math.round(widgetViewport.height||220))};}
 if(!draft.designViewport)draft.designViewport={width:320,height:220};
 designerSelected=null;designerUndo.length=0;designerRedo.length=0;designerDraw();if(!Array.isArray(draft.designElements))$('utcStatus').textContent='هذا المؤشر يستخدم HTML؛ يمكنك تعديل عناصره القديمة من الزر أعلاه، أو بدء تصميم حر جديد بإضافة عنصر.';
}
function designerDraw(){
 const canvas=de('utdCanvas'),vp=draft.designViewport||{width:320,height:220};
 const sc=canvas.parentElement;designerScale=Math.min(1,Math.max(.2,(sc.clientWidth-20)/vp.width),Math.max(.2,(sc.clientHeight-20)/vp.height));
 canvas.tabIndex=0;canvas.style.width=vp.width+'px';canvas.style.height=vp.height+'px';canvas.style.transform='scale('+designerScale+')';canvas.style.transformOrigin='top left';
 canvas.replaceChildren();
 if(String(draft.html||'').trim()){
  const background=document.createElement('iframe');
  background.className='utd-legacy-background';background.title='التصميم الأصلي للبطارية';
  background.setAttribute('sandbox','allow-scripts');
  background.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:0';
  background.srcdoc=doc({...draft,designElements:undefined});
  canvas.appendChild(background);
 }
 for(const e of draft.designElements||[]){const el=document.createElement('div');el.className='utd-item'+(e.id===designerSelected?' is-selected':'');el.dataset.id=e.id;
 Object.assign(el.style,{left:e.x+'px',top:e.y+'px',width:e.w+'px',height:e.h+'px',fontSize:e.font+'px',color:e.color||'#ffffff',background:e.bg||'transparent',zIndex:String(e.z||1)});
 if(e.type==='image'){const img=document.createElement('img');img.src=e.image||'';img.alt='';el.append(img)}else el.textContent=e.type==='value'?(e.sample||'--')+(e.text||''):e.text||'';
 el.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();designerSelected=e.id;designerProperties();canvas.querySelectorAll('.utd-item').forEach(n=>n.classList.toggle('is-selected',n.dataset.id===e.id));designerSnapshot();designerPointer={id:ev.pointerId,x:ev.clientX,y:ev.clientY,origX:e.x,origY:e.y};el.setPointerCapture(ev.pointerId);});
 el.addEventListener('pointermove',ev=>{if(!designerPointer||designerSelected!==e.id||designerPointer.id!==ev.pointerId)return;e.x=Math.round(designerPointer.origX+(ev.clientX-designerPointer.x)/designerScale);e.y=Math.round(designerPointer.origY+(ev.clientY-designerPointer.y)/designerScale);el.style.left=e.x+'px';el.style.top=e.y+'px';de('utdX').value=e.x;de('utdY').value=e.y;});
 el.addEventListener('pointerup',()=>{designerPointer=null});el.addEventListener('pointercancel',()=>{designerPointer=null});canvas.append(el);
 }
 designerProperties();
}
function designerProperties(){const e=designerElement();de('utdSelected').textContent=e?'العنصر: '+e.type:'اختر عنصراً';for(const id of ['utdText','utdPin','utdSample','utdImage','utdFont','utdColor','utdBg','utdW','utdH','utdX','utdY','utdClone','utdDelete'])de(id).disabled=!e;
 if(!e)return;
 const pin=de('utdPin');pin.replaceChildren(new Option('بدون ربط',''));for(let n=0;n<=999;n++)pin.add(new Option('V'+n,String(n)));pin.value=e.pin==null?'':String(e.pin);
 for(const [id,key] of [['utdText','text'],['utdSample','sample'],['utdImage','image'],['utdFont','font'],['utdW','w'],['utdH','h'],['utdX','x'],['utdY','y']])de(id).value=e[key]??'';
 de('utdColor').value=e.color||'#ffffff';de('utdBg').value=e.bg||'#102536';pin.disabled=e.type!=='value';de('utdSample').disabled=e.type!=='value';de('utdImage').disabled=e.type!=='image';
}
for(const btn of dialog.querySelectorAll('[data-add]'))btn.addEventListener('click',()=>{if(!Array.isArray(draft.designElements))draft.designElements=[];designerSnapshot();const type=btn.dataset.add;const id='utd_'+Date.now()+'_'+Math.random().toString(36).slice(2,7);const e={id,type,x:30,y:30,w:type==='shape'?80:110,h:40,font:22,color:'#ffffff',bg:type==='shape'?'#148b86':'#102536',text:type==='text'?'نص جديد':type==='value'?' V':'',sample:'--',pin:null,z:draft.designElements.length+1};draft.designElements.push(e);designerSelected=id;designerDraw();});
for(const [id,key] of [['utdText','text'],['utdSample','sample'],['utdImage','image'],['utdFont','font'],['utdW','w'],['utdH','h'],['utdX','x'],['utdY','y'],['utdColor','color'],['utdBg','bg'],['utdPin','pin']])de(id).addEventListener('change',()=>{const e=designerElement();if(!e)return;designerSnapshot();let v=de(id).value;if(['font','w','h','x','y'].includes(key))v=Number(v)||0;if(key==='pin')v=v===''?null:Number(v);if(['w','h'].includes(key))v=Math.max(10,v);e[key]=v;designerDraw();});
de('utdCanvas').addEventListener('keydown',ev=>{if((ev.key==='Delete'||ev.key==='Backspace')&&designerElement()&&!['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){ev.preventDefault();de('utdDelete').click();}});
de('utdDelete').onclick=()=>{if(!designerElement())return;designerSnapshot();draft.designElements=draft.designElements.filter(e=>e.id!==designerSelected);designerSelected=null;designerDraw()};
de('utdClone').onclick=()=>{const e=designerElement();if(!e)return;designerSnapshot();const next={...copy(e),id:'utd_'+Date.now(),x:e.x+12,y:e.y+12,z:(e.z||1)+1};draft.designElements.push(next);designerSelected=next.id;designerDraw()};
de('utdLegacyMode').onclick=()=>switchTab('visual-legacy');
de('utdUndo').onclick=()=>{if(!designerUndo.length)return;designerRedo.push(copy(draft.designElements));draft.designElements=designerUndo.pop();designerDraw()};
de('utdRedo').onclick=()=>{if(!designerRedo.length)return;designerUndo.push(copy(draft.designElements));draft.designElements=designerRedo.pop();designerDraw()};
function doc(w,visual=false){if(Array.isArray(w.designElements) && !visual)return designerDocument(w);const libs=(w.libraries||[]).filter(v=>['chart','echarts'].includes(v));const scripts=libs.map(x=>x==='chart'?'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.8/chart.umd.min.js':'https://cdnjs.cloudflare.com/ajax/libs/echarts/5.6.0/echarts.min.js');const css=String(w.css||'').replace(/<\/style/gi,'<\\/style');const js=String(w.js||'').replace(/<\/script/gi,'<\\/script');const libraryTags=scripts.map(src=>'<script src="'+src+'"><\/script>'.replace('<\\/script>','</script>')).join('');const bridge=`(function(){const callbacks=Object.create(null);window.ULTRA=Object.freeze({getValue:function(name){return window.__utValues?.[name]??null},onValueChange:function(name,fn){if(typeof fn==='function')(callbacks[name]??=[]).push(fn);},setValue:function(){return Promise.reject(new Error('Device write is not enabled for custom widgets'));}});window.addEventListener('message',function(event){if(event.source!==parent||!event.data||event.data.type!=='ut-values')return;window.__utValues=event.data.values||{};Object.keys(window.__utValues).forEach(function(k){(callbacks[k]||[]).forEach(function(fn){try{fn(window.__utValues[k])}catch(e){console.error(e)}})});});})();`;
const visualRuntime=`(function(){
const edits=${JSON.stringify(w.visualEdits||{})};
const nodes=new Map();let n=0;
function walk(parent){for(const el of [...parent.children]){if(['SCRIPT','STYLE','LINK'].includes(el.tagName))continue;nodes.set('ve-'+(++n),el);walk(el)}}
walk(document.body);
function safe(x){return Number.isFinite(Number(x))?Math.max(-10000,Math.min(10000,Number(x))):0}
function apply(id){
 const el=nodes.get(id),v=edits[id];if(!el)return;
 el.style.removeProperty('translate');el.style.removeProperty('visibility');el.style.removeProperty('width');el.style.removeProperty('height');
 if(!v)return;
 if(v.size!=null)el.style.fontSize=Math.max(6,Math.min(150,safe(v.size)))+'px';
 if(v.width!=null)el.style.width=Math.max(1,Math.min(4000,safe(v.width)))+'px';
 if(v.height!=null)el.style.height=Math.max(1,Math.min(4000,safe(v.height)))+'px';
 if(v.text!=null && !el.children.length)el.textContent=String(v.text);
 if(v.bind && !el.children.length){const val=window.__utValues?.[v.bind];if(val!==undefined&&val!==null)el.textContent=String(val);}
 if(/^#[0-9a-f]{6}$/i.test(v.color||''))el.style.color=v.color;
 el.style.translate=safe(v.x)+'px '+safe(v.y)+'px';
 if(v.hidden===true && el.parentElement!==document.body)el.style.visibility='hidden';
}
function report(id){
 const el=nodes.get(id);if(!el)return;
 const v=edits[id]||{},r=el.getBoundingClientRect(),st=getComputedStyle(el);
 parent.postMessage({type:'ut-visual-select',path:id,text:el.children.length?'':(v.text??el.textContent),hasChildren:!!el.children.length,size:parseFloat(st.fontSize)||16,color:st.color,x:safe(v.x),y:safe(v.y),hidden:v.hidden===true,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,bind:v.bind||'',rect:{x:r.x,y:r.y,width:r.width,height:r.height}},'*');
}
let selected=null;
document.addEventListener('pointerdown',e=>{
 let el=e.target;
 while(el&&el!==document.body){for(const [id,node] of nodes){if(node===el){selected=id;report(id);e.preventDefault();e.stopPropagation();return}}el=el.parentElement}
},true);
window.addEventListener('message',e=>{
 if(e.source!==parent||!e.data)return;
 if(e.data.type==='ut-visual-apply'){
  for(const id of Object.keys(edits))delete edits[id];
  Object.assign(edits,e.data.edits||{});
  for(const id of nodes.keys())apply(id);
  if(selected)report(selected);
 }
 if(e.data.type==='ut-visual-move'){
  const id=e.data.path;if(!nodes.has(id))return;
  edits[id]={...(edits[id]||{}),x:safe(e.data.x),y:safe(e.data.y)};
  apply(id);selected=id;report(id);
 }
});
for(const id of nodes.keys())apply(id);
window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='ut-values')setTimeout(()=>{for(const id of nodes.keys())apply(id)},0)});
parent.postMessage({type:'ut-visual-ready',count:n},'*');
})();`;
const savedRuntime=`(function(){
const edits=${JSON.stringify(w.visualEdits||{})};
const nodes=new Map();let i=0;
function walk(parent){
 for(const el of [...parent.children]){
  if(['SCRIPT','STYLE','LINK'].includes(el.tagName))continue;
  nodes.set('ve-'+(++i),el);walk(el);
 }
}
walk(document.body);
function renderSaved(){for(const [id,v] of Object.entries(edits)){
 const el=nodes.get(id);
 if(!el||!v)continue;
 const safe=n=>Number.isFinite(Number(n))?Math.max(-10000,Math.min(10000,Number(n))):0;
 if(v.size!=null)el.style.fontSize=Math.max(6,Math.min(150,safe(v.size)))+'px';
 if(v.width!=null)el.style.width=Math.max(1,Math.min(4000,safe(v.width)))+'px';
 if(v.height!=null)el.style.height=Math.max(1,Math.min(4000,safe(v.height)))+'px';
 if(v.text!=null && !el.children.length)el.textContent=String(v.text);
 if(v.bind && !el.children.length){const val=window.__utValues?.[v.bind];if(val!==undefined&&val!==null)el.textContent=String(val);}
 if(/^#[0-9a-f]{6}$/i.test(v.color||''))el.style.color=v.color;
 el.style.translate=safe(v.x)+'px '+safe(v.y)+'px';
 if(v.hidden===true && el.parentElement!==document.body)el.style.visibility='hidden';
}}
renderSaved();window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='ut-values')setTimeout(renderSaved,0)});
})();`;
return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' https://cdnjs.cloudflare.com; style-src \'unsafe-inline\'; img-src data: https:; font-src data:; connect-src \'none\'"><style>html,body{height:100%;margin:0;overflow:hidden}*{box-sizing:border-box}'+css+'</style></head><body>'+String(w.html||'')+'<script>'+bridge+'</script>'+libraryTags+'<script>try{'+js+'}catch(e){document.body.insertAdjacentText("beforeend"," JavaScript: "+e.message)}</script><script>'+(visual?visualRuntime:savedRuntime)+'</script></body></html>'}
function mount(frame,w,preview,visual=false){
 frame.setAttribute('sandbox','allow-scripts');
 frame.addEventListener('load',()=>{
  if(!frame.isConnected)return;
  if(preview)frame.contentWindow?.postMessage({type:'ut-values',values:Object.fromEntries((w.bindings||[]).map(b=>[b.name,'--']))},'*');
 },{once:true});
 frame.srcdoc=doc(w,visual);
}
function open(widget){
 const host=widget?.id?[...document.querySelectorAll('[data-ut-custom-host]')].find(el=>el.dataset.utCustomHost===String(widget.id)):null;
 const rect=host?.getBoundingClientRect();
 widgetViewport={width:Math.round(rect?.width||320),height:Math.round(rect?.height||220)};
 if(widgetViewport.width<60||widgetViewport.height<60)widgetViewport={width:320,height:220};
 visualGeneration++;visualDrag=null;visualHandle.style.display='none';$('utcStatus').textContent='';editing=widget?.id||null;draft=copy(widget||{...starter,title:'مؤشر برمجي'});draft.visualEdits=draft.visualEdits||{};
if(Object.keys(draft.visualEdits).some(k=>!/^ve-\d+$/.test(k))){
 draft.visualEditsLegacy=copy(draft.visualEdits);
 draft.visualEdits={};
 $('utcStatus').textContent='تم عزل تعديلات المحرر القديم غير المتوافقة مع النظام الجديد';
}
history=[];future=[];$('utcTitle').value=draft.title||'مؤشر برمجي';$('utcHtml').value=draft.html||'';$('utcCss').value=draft.css||'';$('utcJs').value=draft.js||'';$('utcBindings').innerHTML='';(draft.bindings||[]).forEach(bindingRow);dialog.querySelectorAll('[data-pane="libraries"] input').forEach(el=>el.checked=(draft.libraries||[]).includes(el.value));if(!$('utcStatus').textContent)$('utcStatus').textContent='';dialog.showModal();switchTab('visual');}
function drawTemplates(){const root=$('utcTemplates');root.textContent='';Object.entries(templates()).forEach(([name,t])=>{const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>{read();const bindings=copy(draft.bindings||[]);draft={...copy(t),bindings};$('utcHtml').value=draft.html||'';$('utcCss').value=draft.css||'';$('utcJs').value=draft.js||'';dialog.querySelectorAll('[data-pane="libraries"] input').forEach(el=>el.checked=(draft.libraries||[]).includes(el.value));switchTab('html')};root.appendChild(btn)});if(!root.children.length)root.textContent='لا توجد قوالب محفوظة على هذا المتصفح بعد.';}
let selectedVisualRect=null;
function setSelection(data){selectedVisualRect=data?.rect||null;selectedPath=data?.path||null;$('utcSelection').textContent=selectedPath?'العنصر: '+selectedPath:'اختر عنصراً';for(const id of ['utcVisualText','utcVisualSize','utcVisualColor','utcVisualX','utcVisualY','utcVisualHide','utcVisualReset','utcVisualWidth','utcVisualHeight','utcVisualBind','utcVisualRestore'])$(id).disabled=!selectedPath;if(!data)return;$('utcVisualText').value=data.text||'';$('utcVisualText').disabled=!!data.hasChildren;$('utcVisualSize').value=data.size||16;$('utcVisualWidth').value=Math.round(data.width||0);$('utcVisualHeight').value=Math.round(data.height||0);refreshBindingChoices();$('utcVisualBind').value=data.bind||'';$('utcVisualX').value=data.x||0;$('utcVisualY').value=data.y||0;$('utcVisualHide').textContent=data.hidden?'استعادة العنصر':'حذف من التصميم (قابل للاستعادة)';const match=String(data.color||'').match(/\\d+/g);if(match?.length>=3)$('utcVisualColor').value='#'+match.slice(0,3).map(n=>Number(n).toString(16).padStart(2,'0')).join('')}
function refreshBindingChoices(){
 const select=$('utcVisualBind'),current=select.value;
 select.innerHTML='<option value="">بدون ربط</option>';
 for(const b of [...$('utcBindings').querySelectorAll('.ut-custom-binding-row')]){
  const name=b.querySelector('[data-name]').value.trim(),pin=b.querySelector('[data-pin]').value;
  if(!/^[A-Za-z_][\w]{0,40}$/.test(name))continue;
  const o=document.createElement('option');o.value=name;o.textContent=name+' (V'+pin+')';select.appendChild(o);
 }
 select.value=current;
}
function applyEdits(next,record=true){if(record){history.push(copy(draft.visualEdits||{}));if(history.length>60)history.shift();future=[]}draft.visualEdits=next;$('utcVisualFrame').contentWindow?.postMessage({type:'ut-visual-apply',edits:next},'*')}
function patchVisual(change){if(!selectedPath)return;const next=copy(draft.visualEdits||{});next[selectedPath]={...(next[selectedPath]||{}),...change};applyEdits(next)}
window.addEventListener('message',e=>{if(!dialog.open||tab!=='visual-legacy'||e.source!==$('utcVisualFrame').contentWindow)return;const d=e.data;if(d?.type==='ut-visual-ready'){$('utcStatus').textContent=d.count?'المحرر المرئي جاهز ('+d.count+' عناصر)':'المحرر المرئي جاهز لكن HTML لا يحتوي عناصر';}if(d?.type==='ut-visual-select'){if(!visualDrag||visualDrag.path===d.path){setSelection(d);placeHandle(d.rect)}}if(d?.type==='ut-visual-change'){if(!d.path)return;selectedPath=d.path;patchVisual(d.change)}});
// Add a separate, independently movable text node. Existing HTML and value bindings stay untouched.
$('utcAddTextBeside').onclick=()=>{
 if(tab!=='visual-legacy'){return}
 const label=prompt('اكتب النص الذي تريد إضافته بجانب القيمة (مثال: V أو A أو %):','V');
 if(label===null||!label.trim())return;
 const rect=selectedVisualRect;
 const frame=$('utcVisualFrame');
 const fw=Number(frame.dataset.designWidth)||frame.clientWidth||320;
 const fh=Number(frame.dataset.designHeight)||frame.clientHeight||200;
 const x=rect?Math.max(0,Math.min(fw-24,Math.round(rect.x+rect.width+8))):16;
 const y=rect?Math.max(0,Math.min(fh-20,Math.round(rect.y))):16;
 const escaped=label.trim().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const id='ut-added-label-'+Date.now()+'-'+Math.floor(Math.random()*10000);
 const snippet='<span id="'+id+'" data-ut-visual-added="text" style="position:absolute;left:'+x+'px;top:'+y+'px;z-index:5;display:inline-block;white-space:nowrap;font:16px Arial,sans-serif;color:#ffffff;pointer-events:auto">'+escaped+'</span>';
 // Keep the source editor and the draft synchronized: read() must not erase the new node.
 draft.html=String($('utcHtml').value||'')+'\n'+snippet;
 $('utcHtml').value=draft.html;
 selectedPath=null;selectedVisualRect=null;
 openVisualFresh();
 $('utcStatus').textContent='تمت إضافة النص. حدده واسحب إطاره لتغيير مكانه ثم احفظ المؤشر.';
};
$('utcVisualText').addEventListener('change',e=>patchVisual({text:e.target.value,bind:''}));
$('utcVisualWidth').addEventListener('change',e=>patchVisual({width:Math.max(1,Math.min(4000,Number(e.target.value)||1))}));
$('utcVisualHeight').addEventListener('change',e=>patchVisual({height:Math.max(1,Math.min(4000,Number(e.target.value)||1))}));
$('utcVisualBind').addEventListener('change',e=>patchVisual({bind:e.target.value}));
$('utcVisualRestore').onclick=()=>{const next=copy(draft.visualEdits||{});for(const v of Object.values(next))if(v)delete v.hidden;applyEdits(next);openVisualFresh()};

$('utcVisualSize').addEventListener('change',e=>patchVisual({size:Math.max(6,Math.min(150,Number(e.target.value)||16))}));
$('utcVisualColor').addEventListener('change',e=>patchVisual({color:e.target.value}));
$('utcVisualX').addEventListener('change',e=>patchVisual({x:Number(e.target.value)||0}));
$('utcVisualY').addEventListener('change',e=>patchVisual({y:Number(e.target.value)||0}));
$('utcVisualHide').onclick=()=>patchVisual({hidden:$('utcVisualHide').textContent!=='استعادة العنصر'});
$('utcVisualReset').onclick=()=>{if(!selectedPath)return;const next=copy(draft.visualEdits||{});delete next[selectedPath];applyEdits(next);switchTab('visual-legacy')};
$('utcClearVisual').onclick=()=>{if(!confirm('إعادة ضبط جميع الإزاحات والتعديلات المرئية لهذا المؤشر؟ لن يتغير HTML أو CSS أو JavaScript.'))return;history.push(copy(draft.visualEdits||{}));future=[];draft.visualEdits={};selectedPath=null;setSelection(null);openVisualFresh()};
$('utcUndo').onclick=()=>{if(!history.length)return;future.push(copy(draft.visualEdits||{}));applyEdits(history.pop(),false);switchTab('visual-legacy')};
$('utcRedo').onclick=()=>{if(!future.length)return;history.push(copy(draft.visualEdits||{}));applyEdits(future.pop(),false);switchTab('visual-legacy')};
function project(){return typeof projects!=='undefined'?projects.find(p=>String(p.id)===String(activeProjectId)):null}
function canEdit(){const p=project();return !!p&&!p.utViewOnly&&!p.utParentLinked&&p.utAccess!=='view'&&!document.body.classList.contains('ut-guest-session')&&(!window.permissionOf||permissionOf(activeProjectId)!=='view')}
$('utcClose').onclick=()=>{visualGeneration++;dialog.close();};$('utcAddBinding').onclick=()=>bindingRow();dialog.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('utcPreviewBtn').onclick=()=>switchTab('preview');$('utcSaveTemplate').onclick=()=>{read();const name=prompt('اسم القالب',draft.title);if(!name)return;const all=templates();all[name.slice(0,80)]=copy(draft);try{localStorage.setItem(KEY,JSON.stringify(all));$('utcStatus').textContent='تم حفظ القالب محلياً'}catch(e){$('utcStatus').textContent='تعذر حفظ القالب: '+e.message}};
$('utcSave').onclick=()=>{if(!canEdit()){$('utcStatus').textContent='لا تملك صلاحية تعديل هذا المشروع';return}read();const p=project();const old=(p.widgets||[]).find(w=>String(w.id)===String(editing));const item={...(old||{}),id:editing||('custom_'+Date.now()),type:'customCode',title:draft.title,html:draft.html,css:draft.css,js:draft.js,bindings:draft.bindings,libraries:draft.libraries,designElements:Array.isArray(draft.designElements)?copy(draft.designElements):undefined,designViewport:draft.designViewport,visualEdits:draft.visualEdits||{},visualEditsLegacy:draft.visualEditsLegacy||old?.visualEditsLegacy||null,slot:old?.slot??(p.activeTabId||0)};if(old){p.widgets=p.widgets.map(w=>w.id===old.id?item:w)}else{p.widgets.push(item)}save();dialog.close();render();};
const chooser=document.getElementById('chooseCustomCode');if(chooser)chooser.onclick=()=>{document.getElementById('widgetTypeChooser').close();if(canEdit())open(null)};
const previousEdit=window.editWidget;window.editWidget=function(id){const w=project()?.widgets?.find(x=>String(x.id)===String(id));if(w?.type==='customCode'){if(canEdit())open(w);return;}return previousEdit?.apply(this,arguments)};
function hydrate(){const p=project();if(!p||document.hidden||!activeProjectId)return;document.querySelectorAll('[data-ut-custom-host]').forEach(host=>{const w=p.widgets?.find(x=>String(x.id)===host.dataset.utCustomHost);if(!w)return;if(host.querySelector('iframe'))return;const frame=document.createElement('iframe');frame.title=w.title||'Custom Widget';frame.setAttribute('sandbox','allow-scripts');host.appendChild(frame);mount(frame,w,false);});}
const observer=new MutationObserver(()=>{if(!document.hidden)hydrate()});const grid=document.getElementById('widgetGrid');if(grid)observer.observe(grid,{childList:true,subtree:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)hydrate()});
// Reuse existing in-memory widget values; never start independent network polling.
setInterval(()=>{if(document.hidden||!activeProjectId)return;const p=project();if(!p)return;document.querySelectorAll('[data-ut-custom-host]').forEach(host=>{const frame=host.querySelector('iframe');const w=p.widgets?.find(x=>String(x.id)===host.dataset.utCustomHost);if(!frame?.contentWindow||!w)return;const values={};(w.bindings||[]).forEach(b=>{const peer=(p.widgets||[]).find(x=>x.id!==w.id&&Number(x.virtualNumber)===Number(b.pin)&&x.value!==undefined);if(peer)values[b.name]=peer.value;});if(Array.isArray(w.designElements)){for(const e of w.designElements){if(e.type!=='value'||e.pin==null)continue;const pin=Number(e.pin);const peer=(p.widgets||[]).find(x=>x.id!==w.id&&Number(x.virtualNumber)===pin&&x.value!==undefined);if(peer)values['V'+pin]=peer.value;}}frame.contentWindow.postMessage({type:'ut-values',values},'*');});},1000);hydrate();
})();
