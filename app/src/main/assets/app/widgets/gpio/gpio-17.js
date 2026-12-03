
(()=>{'use strict';
 const e=id=>document.getElementById(id),dialog=e('utInputAutomationDialog');
 const project=()=>projects.find(p=>String(p.id)===String(activeProjectId));
 const inputList=w=>Array.isArray(w?.inputs)?w.inputs:[{id:w?.inputId||'',gpioNumber:w?.gpioNumber??12,virtualNumber:w?.virtualNumber??20,gpioMode:w?.gpioMode||'INPUT_PULLUP'}];
 const rowData=row=>({id:row.dataset.inputId||'',automationName:row.querySelector('[data-automation-name]').value.trim(),gpioNumber:Number(row.querySelector('[data-gpio]').value),virtualNumber:Number(row.querySelector('[data-vpin]').value),gpioMode:row.querySelector('[data-mode]').value,enabled:row.querySelector('[data-enabled]').checked,activeLow:row.querySelector('[data-active-low]').value==='1',startupState:row.querySelector('[data-startup]').value});
 function renumber(){Array.from(e('utInputRows').children).forEach((row,i)=>{const label=row.querySelector('[data-automation-name]')?.value.trim();row.querySelector('.ut-input-row-head>strong').textContent=label||('التعريف '+(i+1));});}
 function addRow(value={}){
  const row=document.createElement('div');row.className='ut-input-row';row.dataset.inputId=String(value.id||'');
  row.innerHTML='<div class="ut-input-row-head"><strong></strong><button type="button" class="ut-input-row-edit" aria-expanded="false">تعديل</button><label class="ut-input-toggle"><input type="checkbox" data-enabled><span class="ut-input-enabled-label">مفعّل</span></label><button type="button" class="ut-input-row-delete" aria-label="حذف تعريف GPIO">حذف</button></div><div class="ut-input-summary"></div><div class="ut-input-columns"><label>اسم الأتمتة (اختياري)<input data-automation-name maxlength="20" pattern="[A-Za-z_][A-Za-z0-9_]*" placeholder="مثال: RELAY1"></label><label>GPIO<select data-gpio required><option value="">اختر الرجل</option><option value="0">GPIO0</option><option value="1">GPIO1</option><option value="2">GPIO2</option><option value="3">GPIO3</option><option value="4">GPIO4</option><option value="5">GPIO5</option><option value="6">GPIO6</option><option value="7">GPIO7</option><option value="8">GPIO8</option><option value="9">GPIO9</option><option value="10">GPIO10</option><option value="11">GPIO11</option><option value="12">GPIO12</option><option value="13">GPIO13</option><option value="14">GPIO14</option><option value="15">GPIO15</option><option value="16">GPIO16</option><option value="17">GPIO17</option><option value="18">GPIO18</option><option value="19">GPIO19</option><option value="20">GPIO20</option><option value="21">GPIO21</option><option value="22">GPIO22</option><option value="23">GPIO23</option><option value="24">GPIO24</option><option value="25">GPIO25</option><option value="26">GPIO26</option><option value="27">GPIO27</option><option value="28">GPIO28</option><option value="29">GPIO29</option><option value="30">GPIO30</option><option value="31">GPIO31</option><option value="32">GPIO32</option><option value="33">GPIO33</option><option value="34">GPIO34</option><option value="35">GPIO35</option><option value="36">GPIO36</option><option value="37">GPIO37</option><option value="38">GPIO38</option><option value="39">GPIO39</option></select></label><div class="field ut-pin-field"><label>Virtual Pin</label><input data-vpin data-virtual-pin-value type="hidden" required><button type="button" class="ut-pin-open" data-pin-picker aria-label="اختيار Virtual Pin">V20</button></div><label>اتجاه الرجل<select data-direction><option value="INPUT">INPUT · مدخل</option><option value="OUTPUT">OUTPUT · مخرج</option></select></label><label data-input-mode-wrap>مقاومة المدخل<select data-input-mode><option value="INPUT">بدون مقاومة داخلية</option><option value="INPUT_PULLUP">PULLUP · رفع داخلي</option></select></label><label data-output-mode-wrap hidden>نوع تشغيل المخرج<select data-active-low><option value="0">Active HIGH</option><option value="1">Active LOW</option></select></label><label data-output-mode-wrap hidden>الحالة عند إقلاع الجهاز<select data-startup><option value="off">مطفأ</option><option value="on">مفعّل</option><option value="last">آخر حالة</option></select></label><input data-mode type="hidden"></div>';
  row.querySelector('[data-enabled]').checked=value.enabled!==false;row.querySelector('[data-automation-name]').value=value.automationName||'';row.querySelector('[data-automation-name]').addEventListener('input',renumber);
  const direction=row.querySelector('[data-direction]'),inputMode=row.querySelector('[data-input-mode]'),mode=row.querySelector('[data-mode]'),gpio=row.querySelector('[data-gpio]');
  const updateMode=()=>{const output=direction.value==='OUTPUT';row.querySelector('[data-input-mode-wrap]').hidden=output;row.querySelectorAll('[data-output-mode-wrap]').forEach(el=>el.hidden=!output);mode.value=output?'OUTPUT':inputMode.value;};
  direction.value=value.gpioMode==='OUTPUT'?'OUTPUT':'INPUT';inputMode.value=value.gpioMode==='INPUT'?'INPUT':'INPUT_PULLUP';row.querySelector('[data-active-low]').value=value.activeLow?'1':'0';row.querySelector('[data-startup]').value=['off','on','last'].includes(value.startupState)?value.startupState:'off';
  gpio.value=String(value.gpioNumber??'');row.querySelector('[data-vpin]').value=String(value.virtualNumber??20);row.querySelector('[data-pin-picker]').textContent='V'+String(value.virtualNumber??20);updateMode();direction.addEventListener('change',()=>{updateMode();row.dispatchEvent(new Event('change'));});inputMode.addEventListener('change',updateMode);
  const details=row.querySelector('.ut-input-columns'),edit=row.querySelector('.ut-input-row-edit'),summary=row.querySelector('.ut-input-summary');
  const updateSummary=()=>{const pin=row.querySelector('[data-vpin]').value;summary.textContent=(row.querySelector('[data-enabled]').checked?'مفعّل':'معطّل')+' · GPIO '+row.querySelector('[data-gpio]').value+' · V'+pin+' · '+row.querySelector('[data-mode]').value;};
  const collapse=collapsed=>{details.hidden=collapsed;edit.textContent=collapsed?'تعديل':'إغلاق الإعدادات';edit.setAttribute('aria-expanded',String(!collapsed));updateSummary();};
  collapse(value.id?true:false);
  edit.onclick=()=>collapse(!details.hidden);
  row.querySelector('[data-enabled]').onchange=()=>{row.querySelector('.ut-input-enabled-label').textContent=row.querySelector('[data-enabled]').checked?'مفعّل':'معطّل';updateSummary();};
  row.querySelector('.ut-input-enabled-label').textContent=value.enabled===false?'معطّل':'مفعّل';
  row.addEventListener('change',updateSummary);
  row.querySelector('[data-gpio]').addEventListener('input',updateSummary);
  row.querySelector('[data-vpin]').addEventListener('input',updateSummary);
  updateSummary();
  row.querySelector('.ut-input-row-delete').onclick=async()=>{if(!await utConfirm('حذف تعريف GPIO من المؤشر؟ سيتم إلغاء ربط الرجل من ESP عند المزامنة، وإذا كان الجهاز غير متصل فسيُحذف عند عودته.',{danger:true,confirmLabel:'حذف التعريف'}))return;row.remove();renumber();e('utInputAutomationStatus').textContent='تم حذف التعريف من النموذج. اضغط حفظ لإرسال الحذف للجهاز.';};
  for(const previous of e('utInputRows').children){const columns=previous.querySelector('.ut-input-columns'),editButton=previous.querySelector('.ut-input-row-edit');if(columns&&editButton){columns.hidden=true;editButton.textContent='تعديل';editButton.setAttribute('aria-expanded','false');}}
  e('utInputRows').append(row);renumber();
 }
 window.utInputAutomationOpen=(id='')=>{
  const p=project();if(!p||p.utAccess!=='owner'){showToast('هذه الميزة للمالك فقط');return;}
  const w=p.widgets.find(w=>w.id===id),status=e('utInputAutomationStatus');status.textContent='';
  e('utInputAutomationId').value=w?.id||'';e('utInputAutomationTitle').value=w?.title||'أتمتة المدخلات';
  e('utInputRows').replaceChildren();for(const item of (w?inputList(w):[]))addRow(item);
  if(!dialog.open)dialog.showModal();
  window.utCheckGPIOAcceptance?.(String(p.serverId),{preview:true});
 };
 e('chooseInputAutomation').onclick=()=>{widgetTypeChooser.close();window.utInputAutomationOpen()};
 e('utInputAutomationClose').onclick=()=>dialog.close();e('utInputHeaderClose').onclick=()=>dialog.close();

 e('utInputAddRow').onclick=()=>{if(e('utInputRows').children.length>=12){e('utInputAutomationStatus').textContent='الحد الأقصى 12 مدخلًا في المشروع (بما فيها التعريفات الأخرى)';return;}addRow({gpioNumber:12,virtualNumber:20,gpioMode:'INPUT_PULLUP'});};
 e('widgetGrid').addEventListener('click',event=>{const b=event.target.closest('[data-input-automation-open]');if(b&&!sortMode){event.preventDefault();window.utInputAutomationOpen(b.dataset.inputAutomationOpen);}});
 e('utInputAutomationForm').onsubmit=async event=>{
  event.preventDefault();const p=project(),status=e('utInputAutomationStatus');if(!p||p.utAccess!=='owner')return;
  const id=e('utInputAutomationId').value,rows=Array.from(e('utInputRows').children),items=rows.map(rowData);
  const title=e('utInputAutomationTitle').value.trim();if(!title){status.textContent='اسم المؤشر مطلوب';return;}
  if(items.some((r,i)=>!rows[i].querySelector('[data-gpio]').value.trim()||!rows[i].querySelector('[data-vpin]').value.trim()||!Number.isInteger(r.gpioNumber)||r.gpioNumber<0||r.gpioNumber>39||!Number.isInteger(r.virtualNumber)||r.virtualNumber<0||r.virtualNumber>999)){status.textContent='تحقق من رقم GPIO وVirtual Pin في كل مدخل';return;}
  if(items.some(r=>r.automationName&&!/^[A-Za-z_][A-Za-z0-9_]{0,19}$/.test(r.automationName))){status.textContent='اسم الأتمتة يجب أن يبدأ بحرف إنجليزي أو _';return;}
  if(new Set(items.map(r=>r.automationName).filter(Boolean)).size!==items.filter(r=>r.automationName).length){status.textContent='اسم الأتمتة مكرر';return;}
  if(new Set(items.map(r=>r.gpioNumber)).size!==items.length||new Set(items.map(r=>r.virtualNumber)).size!==items.length){status.textContent='لا يمكن تكرار GPIO أو Virtual Pin داخل المؤشر';return;}
  const others=[...(p.tabs||[]).flatMap(t=>t.widgets||[]),...(p.widgets||[])].filter(w=>w.id!==id);
  const otherBindings=others.flatMap(w=>w.type==='inputAutomation'?inputList(w):w.type==='gpioDefinition'||w.type==='button'&&w.controlTarget==='gpio'?[w]:[]);
  if(items.some(r=>otherBindings.some(w=>Number(w.gpioNumber)===r.gpioNumber))){status.textContent='أحد أرقام GPIO مستخدم في مؤشر آخر';return;}
  if(items.some(r=>otherBindings.some(w=>Number(w.virtualNumber)===r.virtualNumber))){status.textContent='أحد أرقام Virtual Pin مستخدم في مؤشر آخر';return;}
  const old=JSON.parse(JSON.stringify(p.widgets)),oldWidget=p.widgets.find(w=>w.id===id);
  const widgetId=id||'utinput-'+Date.now().toString(36);
  const inputs=items.map((r,i)=>({...r,id:r.id||'input-'+widgetId+'-'+i}));
  const widget={...(oldWidget||{}),id:widgetId,type:'inputAutomation',title,inputs,gpioNumber:inputs[0]?.gpioNumber??null,virtualNumber:inputs[0]?.virtualNumber??null,gpioMode:inputs[0]?.gpioMode??null,dataSource:'ultra',slot:oldWidget?.slot??0};
  const saveButton=e('utInputAutomationForm').querySelector('button[type=submit]');saveButton.disabled=true;
  try{
   if(id){const index=p.widgets.findIndex(w=>w.id===id);if(index<0)throw Error('المؤشر غير موجود');p.widgets[index]=widget;const tab=p.tabs?.find(t=>String(t.id)===String(p.activeTabId));if(tab)tab.widgets=p.widgets;save();render();await window.utFlushDesignSync();}
   else{preserveGridGeometry(widget,null,p);await window.utPersistNewSystemWidget(p,widget);}
   status.dataset.state='pending';status.textContent='✓ حُفظت التعريفات. جارٍ التحقق من قبول ESP…';
   window.utCheckGPIOAcceptance?.(String(p.serverId),{wait:true});
  }catch(error){if(id){p.widgets=old;const tab=p.tabs?.find(t=>String(t.id)===String(p.activeTabId));if(tab)tab.widgets=p.widgets;save();render();}console.error('ULTRA TECH input automation persistence:',error);status.dataset.state='error';status.textContent='تعذر حفظ تعريفات المدخلات على السيرفر: '+(error?.message||String(error));status.scrollIntoView({block:'nearest'});}
  finally{saveButton.disabled=false;}
 };
})();
