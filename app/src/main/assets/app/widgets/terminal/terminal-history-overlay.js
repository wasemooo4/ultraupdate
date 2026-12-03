
(()=>{
 'use strict';
 const MAX=40;
 let overlay=null,ticker=null,serial=0;
 function project(){return projects.find(p=>String(p.id)===String(activeProjectId));}
 function currentWidget(id){const p=project();if(!p||!id)return null;return (p.widgets||[]).find(w=>String(w.id)===String(id))||(p.tabs||[]).flatMap(t=>Array.isArray(t.widgets)?t.widgets:[]).find(w=>String(w.id)===String(id))||null;}
 function close(){serial++;if(ticker){clearInterval(ticker);ticker=null;}document.querySelectorAll('.ut-multi-columns-portal').forEach(el=>el.remove());overlay?.remove();overlay=null;}
 function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
 function panel(title){close();const back=make('div','ut-multi-backdrop');const box=make('section','ut-multi-panel');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');const head=make('div','ut-multi-header');head.append(make('span','',title));const x=make('button','','×');x.type='button';x.setAttribute('aria-label','إغلاق');x.onclick=close;head.append(x);box.append(head);back.append(box);back.addEventListener('pointerdown',e=>{if(e.target===back)close();});document.body.append(back);overlay=back;return box;}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay)close();});
 function config(w){const c=w?.utMultiValues||{};return {enabled:c.enabled===true,labelSize:Math.max(10,Math.min(26,Number(c.labelSize)||13)),valueSize:Math.max(12,Math.min(44,Number(c.valueSize)||22)),columns:Number.isInteger(Number(c.columns))&&Number(c.columns)>=1&&Number(c.columns)<=6?Number(c.columns):0,items:Array.isArray(c.items)?c.items.slice(0,MAX):[]};}
 const allowedTypes=new Set(['flower','value','gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial']);
 function toggleEditorButton(){const b=document.getElementById('utMultiEditorButton');if(b)b.hidden=!allowedTypes.has(document.getElementById('widgetType')?.value);}
 function settings(){const id=document.getElementById('widgetId')?.value;const w=currentWidget(id);if(!w){showToast('احفظ المؤشر أولاً، ثم افتح إعداداته لإضافة القيم المتعددة');return;}
 if(!allowedTypes.has(w.type)){showToast('هذا النوع لا يدعم القيم المتعددة');return;}
 if(document.getElementById('widgetEditor')?.open)document.getElementById('widgetEditor').close();
 const c=config(w),box=panel('إعدادات القيم المتعددة · '+(w.title||'المؤشر'));
 const form=make('div','ut-multi-settings');const toggle=make('label','ut-multi-switch');const switchText=make('span','ut-multi-switch-text','تفعيل ميزة القيم المتعددة');const check=document.createElement('input');check.type='checkbox';check.checked=c.enabled;check.setAttribute('aria-label','تفعيل ميزة القيم المتعددة');const track=make('span','ut-multi-switch-track');const status=make('strong','ut-multi-switch-status',check.checked?'مفعّلة':'معطّلة');check.addEventListener('change',()=>{status.textContent=check.checked?'مفعّلة':'معطّلة';});toggle.append(switchText,check,track,status);toggle.tabIndex=0;toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked',String(check.checked));check.addEventListener('change',()=>toggle.setAttribute('aria-checked',String(check.checked)));toggle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();check.click();}});form.append(toggle);
 const sizes=make('div','ut-multi-size-row');for(const [key,title] of [['labelSize','حجم اسم القيمة'],['valueSize','حجم القيمة']]){const label=make('label','',title+' ');const input=document.createElement('input');input.type='text';input.inputMode='numeric';input.pattern='[0-9]*';input.lang='en';input.dir='ltr';input.min=key==='labelSize'?'10':'12';input.max=key==='labelSize'?'26':'44';input.value=String(c[key]);input.dataset.utMultiSize=key;input.addEventListener('input',()=>{const normalized=input.value.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x6f0)).replace(/[^0-9]/g,'');if(input.value!==normalized)input.value=normalized;});label.append(input);sizes.append(label);}
 // The layout is per widget. 0 retains the responsive auto-fit behavior of older widgets.
 const columnsField=make('div','ut-multi-columns-field');
 const columnsLabel=make('label','ut-multi-columns-label','عدد الخلايا في السطر');
 const columnsSelect=make('input','ut-multi-columns-select');columnsSelect.type='hidden';columnsSelect.value=String(c.columns);
 const columnsPicker=make('div','ut-multi-columns-picker');
 const columnsTrigger=make('button','ut-multi-columns-trigger');columnsTrigger.type='button';columnsTrigger.setAttribute('aria-haspopup','listbox');columnsTrigger.setAttribute('aria-expanded','false');columnsTrigger.setAttribute('aria-label','اختيار عدد خلايا القيم المتعددة في السطر');
 const columnsText=make('span','ut-multi-columns-current');const columnsArrow=make('span','ut-multi-columns-arrow','▾');columnsArrow.setAttribute('aria-hidden','true');columnsTrigger.append(columnsText,columnsArrow);
 const columnsMenu=make('div','ut-multi-columns-menu');columnsMenu.setAttribute('role','listbox');columnsMenu.setAttribute('aria-label','عدد الخلايا في السطر');columnsMenu.hidden=true;
 const columnChoices=[[0,'تلقائي'],[1,'خلية واحدة'],[2,'خليتان'],[3,'3 خلايا'],[4,'4 خلايا'],[5,'5 خلايا'],[6,'6 خلايا']];
 function refreshColumns(){const current=columnChoices.find(item=>String(item[0])===columnsSelect.value)||columnChoices[0];columnsText.textContent=current[1];for(const choice of columnsMenu.children){const selected=choice.dataset.columnsValue===columnsSelect.value;choice.classList.toggle('is-selected',selected);choice.setAttribute('aria-selected',String(selected));}}
 function hideColumns(){columnsMenu.hidden=true;columnsTrigger.setAttribute('aria-expanded','false');}
 function placeColumnsMenu(){
  const rect=columnsTrigger.getBoundingClientRect();const vw=document.documentElement.clientWidth;const vh=window.visualViewport?.height||window.innerHeight;
  const leftEdge=window.visualViewport?.offsetLeft||0;const topEdge=window.visualViewport?.offsetTop||0;
  const width=Math.min(210,Math.max(110,vw-16));const left=Math.max(leftEdge+8,Math.min(rect.right-width,leftEdge+vw-width-8));
  const below=Math.max(0,topEdge+vh-rect.bottom-8),above=Math.max(0,rect.top-topEdge-8);
  const onTop=below<190&&above>below;const available=onTop?above:below;
  columnsMenu.style.width=width+'px';columnsMenu.style.left=Math.round(left)+'px';columnsMenu.style.right='auto';
  columnsMenu.style.maxHeight=Math.max(50,Math.min(255,available-6))+'px';
  columnsMenu.style.top=Math.round(onTop?Math.max(topEdge+6,rect.top-6-columnsMenu.offsetHeight):rect.bottom+5)+'px';
 }
 for(const [number,label] of columnChoices){const choice=make('button','ut-multi-columns-option');choice.type='button';choice.dataset.columnsValue=String(number);choice.setAttribute('role','option');choice.append(make('span','',label),make('span','ut-multi-columns-check','✓'));choice.onclick=()=>{columnsSelect.value=String(number);columnsSelect.dispatchEvent(new Event('change',{bubbles:true}));refreshColumns();hideColumns();columnsTrigger.focus();};columnsMenu.append(choice);}
 columnsTrigger.onclick=()=>{const shouldOpen=columnsMenu.hidden;columnsMenu.hidden=!shouldOpen;columnsTrigger.setAttribute('aria-expanded',String(shouldOpen));if(shouldOpen){placeColumnsMenu();document.querySelectorAll('.ut-multi-decimal-menu').forEach(menu=>{menu.hidden=true;menu.parentElement?.querySelector('.ut-multi-decimal-trigger')?.setAttribute('aria-expanded','false');});}};
 columnsPicker.addEventListener('keydown',e=>{if(e.key==='Escape'){hideColumns();columnsTrigger.focus();}});
 columnsPicker.append(columnsSelect,columnsTrigger);columnsMenu.classList.add('ut-multi-columns-portal');document.body.append(columnsMenu);refreshColumns();box.addEventListener('scroll',hideColumns,{passive:true});
 columnsField.append(columnsLabel,columnsPicker);sizes.append(columnsField);form.append(sizes);
 const rows=make('div');form.append(rows);
 box.addEventListener('pointerdown',e=>{if(!columnsPicker.contains(e.target))hideColumns();document.querySelectorAll('.ut-multi-decimal-menu').forEach(menu=>{if(!menu.parentElement?.contains(e.target)){menu.hidden=true;menu.parentElement?.querySelector('.ut-multi-decimal-trigger')?.setAttribute('aria-expanded','false');}});});
 function row(name='',pin='',decimals=null,suffix=''){
  if(rows.children.length>=MAX)return;
  const r=make('div','ut-multi-entry');
  function field(title,control,extraClass=''){
   const wrap=make('div','ut-multi-field'+(extraClass?' '+extraClass:''));
   const caption=make('span','ut-multi-field-label',title);
   wrap.append(caption,control);return wrap;
  }
  const label=document.createElement('input');label.type='text';label.dataset.utMultiLabel='';label.placeholder='مثال: جهد البطارية';label.maxLength=60;label.value=name;
  r.append(field('اسم القيمة',label,'ut-multi-name-field'));
  const details=make('div','ut-multi-entry-details');
  const extra=document.createElement('input');extra.type='text';extra.dataset.utMultiSuffix='';extra.maxLength=24;extra.placeholder='فولت';extra.value=String(suffix??'');
  details.append(field('الوحدة',extra,'ut-multi-unit-field'));
  const pinField=make('div','ut-pin-field');const v=document.createElement('input');v.type='hidden';v.dataset.virtualPinValue='';v.value=pin;
  const pick=make('button','ut-pin-open',pin!==''?'V'+pin:'اختر V Pin');pick.type='button';pick.setAttribute('data-pin-picker','');pick.setAttribute('aria-label','اختيار Virtual Pin بعجلة الاختيار');
  pinField.append(v,pick);details.append(field('Virtual Pin',pinField,'ut-multi-pin-field'));
  const dp=make('select','ut-multi-decimals');dp.setAttribute('aria-label','المنازل العشرية لهذه القيمة');dp.hidden=true;
  const auto=make('option','','تلقائي');auto.value='';dp.append(auto);
  for(let n=0;n<=5;n++){const opt=make('option','',String(n));opt.value=String(n);dp.append(opt);}
  dp.value=(Number.isInteger(Number(decimals))&&decimals!==null&&decimals!==''&&Number(decimals)>=0&&Number(decimals)<=5)?String(decimals):'';
  const dropdown=make('div','ut-multi-decimal-picker');
  const trigger=make('button','ut-multi-decimal-trigger');trigger.type='button';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
  const menu=make('div','ut-multi-decimal-menu');menu.setAttribute('role','listbox');menu.hidden=true;
  const options=[['','تلقائي'],...Array.from({length:6},(_,n)=>[String(n),String(n)])];
  function refreshDecimal(){trigger.textContent=(dp.value===''?'تلقائي':dp.value)+' ▾';for(const choice of menu.children){const selected=choice.dataset.decimalValue===dp.value;choice.classList.toggle('is-selected',selected);choice.setAttribute('aria-selected',selected?'true':'false');}}
  function hideDecimal(){menu.hidden=true;trigger.setAttribute('aria-expanded','false');}
  for(const [key,text] of options){const choice=make('button','ut-multi-decimal-option',text);choice.type='button';choice.dataset.decimalValue=key;choice.setAttribute('role','option');choice.onclick=()=>{dp.value=key;refreshDecimal();hideDecimal();};menu.append(choice);}
  trigger.onclick=()=>{const shouldOpen=menu.hidden;document.querySelectorAll('.ut-multi-decimal-menu').forEach(m=>{m.hidden=true;m.parentElement?.querySelector('.ut-multi-decimal-trigger')?.setAttribute('aria-expanded','false');});menu.hidden=!shouldOpen;trigger.setAttribute('aria-expanded',shouldOpen?'true':'false');};
  dropdown.addEventListener('keydown',e=>{if(e.key==='Escape'){hideDecimal();trigger.focus();}});
  dropdown.append(dp,trigger,menu);refreshDecimal();
  details.append(field('المنازل العشرية',dropdown,'ut-multi-decimal-field'));
  const delField=make('div','ut-multi-field ut-multi-delete-field');delField.append(make('span','ut-multi-field-label','حذف'));
  const del=make('button','ut-multi-delete','×');del.type='button';del.setAttribute('aria-label','حذف القيمة');del.onclick=()=>r.remove();delField.append(del);details.append(delField);
  r.append(details);
  r.addEventListener('pointerdown',e=>{if(!dropdown.contains(e.target))hideDecimal();});
  rows.append(r);
 }

 c.items.forEach(x=>row(x.label,String(x.pin??''),x.decimals??null,x.suffix??''));
 const add=make('button','','+ إضافة قيمة');add.type='button';add.onclick=()=>row();form.append(add);
 const saveBtn=make('button','','حفظ الإعدادات');saveBtn.style.marginInlineStart='10px';saveBtn.onclick=async()=>{const items=[];for(const r of rows.children){const raw=(r.querySelector('[data-virtual-pin-value]')?.value||'').trim();if(!/^\d{1,3}$/.test(raw)||Number(raw)>999){showToast('رقم Virtual Pin غير صالح');return;}items.push({label:r.querySelector('[data-ut-multi-label]').value.trim()||('V'+raw),pin:Number(raw),suffix:r.querySelector('[data-ut-multi-suffix]').value.trim().slice(0,24),...(r.querySelector('.ut-multi-decimals')?.value!==''?{decimals:Number(r.querySelector('.ut-multi-decimals').value)}:{})});}const sizes={};form.querySelectorAll('[data-ut-multi-size]').forEach(i=>sizes[i.dataset.utMultiSize]=Math.max(Number(i.min),Math.min(Number(i.max),Number(i.value)||Number(i.min))));const previous=w.utMultiValues?JSON.parse(JSON.stringify(w.utMultiValues)):null;w.utMultiValues={enabled:check.checked,items,columns:Number(columnsSelect.value)||0,...sizes};save();saveBtn.disabled=true;saveBtn.textContent='جارٍ الحفظ على السيرفر…';try{if(typeof window.utFlushDesignSync==='function')await window.utFlushDesignSync();else throw Error('Server save unavailable');close();showToast('تم حفظ إعدادات القيم المتعددة على السيرفر');}catch(err){if(previous===null)delete w.utMultiValues;else w.utMultiValues=previous;save();saveBtn.disabled=false;saveBtn.textContent='إعادة محاولة الحفظ';showToast('تعذر حفظ الإعدادات على السيرفر، لم يتم اعتماد التغيير');console.error(err);}};form.append(saveBtn);box.append(form);
 }
 const editor=document.getElementById('widgetEditor');if(editor){const btn=make('button','','▦ إعدادات القيم المتعددة');btn.id='utMultiEditorButton';btn.type='button';btn.onclick=settings;const form=editor.querySelector('form');if(form)form.prepend(btn);const typeSelect=document.getElementById('widgetType');typeSelect?.addEventListener('change',toggleEditorButton);typeSelect?.addEventListener('input',toggleEditorButton);editor.addEventListener('click',()=>setTimeout(toggleEditorButton,0));toggleEditorButton();}
 async function valueFor(p,w,pin){const local=(p.widgets||[]).find(x=>Number(x.virtualNumber)===pin&&x.value!==undefined&&x.value!==null&&x.value!=='—');if(local)return String(local.value);
 const token=String(p.token||'');if(!token)return '—';try{const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),3500);try{const res=await fetch('/'+encodeURIComponent(token)+'/get/V'+pin,{cache:'no-store',signal:controller.signal});if(!res.ok)return '—';const result=await res.json();return String(Array.isArray(result)?result[0]??'—':result?.value??'—');}finally{clearTimeout(timeout);}}catch{return '—';}}
 function open(w){const p=project();if(!p)return;const c=config(w);if(!c.enabled)return;const box=panel(w.title||'القيم المتعددة');const grid=make('div','ut-multi-grid');if(c.columns>=1&&c.columns<=6){grid.style.gridTemplateColumns='repeat('+c.columns+',minmax(0,1fr))';grid.dataset.columns=String(c.columns);}box.append(grid);const items=c.items.map(x=>{const cell=make('div','ut-multi-cell');const label=make('span','',x.label||('V'+x.pin));label.style.fontSize=c.labelSize+'px';const reading=make('span','ut-multi-reading');const value=make('strong','','—');value.style.fontSize=c.valueSize+'px';reading.append(value);value.dir='ltr';if(String(x.suffix??'').trim()){const suffix=make('span','ut-multi-suffix',String(x.suffix).trim());reading.insertBefore(suffix,value);}cell.append(label,reading);grid.append(cell);return {pin:Number(x.pin),value,decimals:x.decimals};});if(!items.length)grid.append(make('p','','لم تتم إضافة قيم بعد.'));
 const run=++serial;async function refresh(){await Promise.all(items.map(async x=>{const value=await valueFor(p,w,x.pin);if(run===serial){
 let display=value;
 if(x.decimals!==undefined&&x.decimals!==null&&x.decimals!==''&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(String(value).trim())){
  const n=Number(value),d=Number(x.decimals);
  if(Number.isFinite(n)&&Number.isInteger(d)&&d>=0&&d<=5)display=n.toFixed(d);
 }
 x.value.textContent=display;
 }}));}refresh();ticker=setInterval(refresh,3000);
 }
 document.addEventListener('click',e=>{if(overlay||sortMode||!activeProjectId)return;const card=e.target.closest('#widgetGrid .widget-card[data-widget-id]');if(!card||e.target.closest('button,input,textarea,select,a,[contenteditable],.actions,.drag-handle,[class*="resize"],.control-toggle,.numeric-current,.text-input-field'))return;const w=currentWidget(card.dataset.widgetId);if(w?.utMultiValues?.enabled&&allowedTypes.has(w.type))open(w);},true);
})();
