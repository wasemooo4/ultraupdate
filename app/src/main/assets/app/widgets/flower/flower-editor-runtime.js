function flowerMetricRow(metric={label:"قيمة",virtualNumber:null,unit:"",precision:1,value:"—"}){const row=document.createElement("div");row.className="flower-metric-row";row.style.cssText="display:grid;grid-template-columns:1.2fr .7fr .7fr .5fr auto;gap:6px;align-items:end;margin:7px 0;padding:9px;border:1px solid #2b4059;border-radius:10px;background:#14263a";row.innerHTML=`<div class="field"><label>التسمية</label><input data-flower-label maxlength="18" value="${esc(metric.label||"")}" placeholder="مثلاً حرارة"></div><div class="field ut-pin-field"><label>V-PIN</label><input data-flower-pin data-virtual-pin-value type="hidden" value="${metric.virtualNumber??""}"><button type="button" class="ut-pin-open ut-pin-open-compact" data-pin-picker>${metric.virtualNumber===null||metric.virtualNumber===""?"بدون تحديد":"V"+Number(metric.virtualNumber)}</button></div><div class="field"><label>الوحدة</label><input data-flower-unit maxlength="8" value="${esc(metric.unit||"")}" placeholder="°C"></div><div class="field"><label>دقة</label><select data-flower-precision>${[0,1,2,3].map(n=>`<option value="${n}" ${Number(metric.precision??1)===n?"selected":""}>${n}</option>`).join("")}</select></div><button type="button" class="iconbtn" data-remove-flower style="height:38px">×</button>`;document.getElementById("flowerMetricList").appendChild(row);}
let utPinPickerTarget=null,utPinPickerButton=null,utPinPickerIndex=0,utPinPickerFrame=0;
const utPinWheel=document.getElementById('virtualPinWheel'),utPinDialog=document.getElementById('virtualPinDialog');
const utPinOriginalParent=utPinDialog.parentElement;
function utAllProjectWidgets(project){
 const out=[],seen=new Set();
 for(const tab of (project?.tabs||[]))for(const widget of (tab.widgets||[])){if(widget&&!seen.has(widget)){seen.add(widget);out.push(widget);}}
 for(const widget of (project?.widgets||[])){if(widget&&!seen.has(widget)){seen.add(widget);out.push(widget);}}
 return out;
}
function utUsedVirtualPins(project,excludeId){
 const used=new Set();
 const add=value=>{if(value===null||value===undefined||String(value).trim()==='')return;const n=Number(value);if(Number.isInteger(n)&&n>=0&&n<=999)used.add(n);};
 for(const widget of utAllProjectWidgets(project)){
  if(excludeId&&String(widget.id)===String(excludeId))continue;
  add(widget.virtualNumber);
  if(widget.ledIndicatorEnabled)add(widget.ledVirtualNumber);
  for(const metric of (widget.metrics||[]))add(metric?.virtualNumber);
 }
 for(const metric of utProjectMetrics(project))add(metric.pin);
 return used;
}
function utVirtualPinOwners(project){
 const owners=new Map();
 const add=(value,name)=>{
  if(value===null||value===undefined||String(value).trim()==='')return;
  const pin=Number(String(value).replace(/^V/i,''));
  if(!Number.isInteger(pin)||pin<0||pin>999)return;
  const label=String(name||'مؤشر بدون اسم').trim();
  if(!owners.has(pin))owners.set(pin,new Set());
  owners.get(pin).add(label);
 };
 for(const widget of utAllProjectWidgets(project)){
  const name=widget.title||widget.name||widget.label||'مؤشر بدون اسم';
  // Multiple-value entries own their own labels: use the exact "اسم القيمة"
  // rather than the widget title (or its unnamed placeholder).
  const multiItems=Array.isArray(widget.utMultiValues?.items)?widget.utMultiValues.items:[];
  const multiPins=new Set();
  for(const item of multiItems){
   if(!item)continue;
   const raw=item.pin??item.virtualNumber;
   const pin=Number(String(raw??'').replace(/^V/i,''));
   if(raw!==null&&raw!==undefined&&String(raw).trim()!==''&&Number.isInteger(pin)&&pin>=0&&pin<=999){
    multiPins.add(pin);
    add(pin,String(item.label??item.name??'').trim()||('V'+pin));
   }
  }
  const mainPin=Number(String(widget.virtualNumber??'').replace(/^V/i,''));
  if(!(multiPins.has(mainPin)&&name==='مؤشر بدون اسم'))add(widget.virtualNumber,name);
  if(widget.ledIndicatorEnabled)add(widget.ledVirtualNumber,name);
  for(const m of widget.metrics||[])add(m?.virtualNumber,(m?.label||name));
  for(const row of widget.inputs||widget.gpioDefinitions||[])add(row?.virtualNumber,row?.name||name);
 }
 // Project-card advanced values: bind the pin to the exact "اسم القيمة"
 // stored in projectMetrics, not to an unrelated widget title.
 const cardMetrics=Array.isArray(project?.projectMetrics)?project.projectMetrics:utProjectMetrics(project);
 for(const m of cardMetrics){
  if(!m)continue;
  const label=String(m.name??m.label??'').trim()||'قيمة بدون اسم';
  add(m.pin,'بطاقة المشروع: '+label);
 }
 // Legacy single-value projects do not have a projectMetrics array yet.
 if(!cardMetrics.length && project?.projectValueName){
  add(project.projectValuePin??5,'بطاقة المشروع: '+String(project.projectValueName).trim());
 }
 // When a concrete value label exists, omit only the generic fallback name.
 for(const labels of owners.values()){
  if(labels.size>1)labels.delete('مؤشر بدون اسم');
 }
 return owners;
}
function utPinWheelSelected(){
 const index=Math.max(0,Math.min(1000,Math.round(utPinWheel.scrollTop/44)));
 utPinPickerIndex=index;
 const value=index===0?null:index-1;
 document.getElementById('virtualPinSelected').textContent=value===null?'بدون تحديد':'V'+value;
 for(const row of utPinWheel.querySelectorAll('.ut-pin-option.is-selected'))row.classList.remove('is-selected');
 const active=utPinWheel.children[index];if(active)active.classList.add('is-selected');
}
function utOpenPinPicker(button){
  const target=button.closest('.field,.led-pin-inline')?.querySelector('[data-virtual-pin-value]')||button.parentElement?.querySelector('[data-virtual-pin-value]');
 if(!target||target.disabled)return;
 utPinPickerTarget=target;utPinPickerButton=button;
 // The project editor may be opened from the projects grid without an active project tab.
 const projectEditorOpen=document.getElementById('projectEditor')?.open;
 const projectId=projectEditorOpen?document.getElementById('projectId')?.value:activeProjectId;
 const project=projects.find(item=>String(item.id)===String(projectId)||String(item.serverId)===String(projectId))||null;
 const used=utVirtualPinOwners(project);
 // Show unsaved project-card metric edits, including when opening the pin wheel
 // for another indicator before saving the design.
 if(projectEditorOpen){
  for(const metricRow of document.querySelectorAll('#projectExtraMetrics .ut-project-metric-row')){
   const input=metricRow.querySelector('[data-project-metric-pin]');
   const raw=String(input?.value??'').trim();
   if(!/^\d+$/.test(raw))continue;
   const pin=Number(raw);
   if(!Number.isInteger(pin)||pin<0||pin>999)continue;
   const name=metricRow.querySelector('[data-project-metric-name]')?.value.trim()||'قيمة جديدة';
   if(!used.has(pin))used.set(pin,new Set());
   used.get(pin).add('بطاقة المشروع: '+name);
  }
 }
 // Include currently edited widget bindings without mutating the saved model.
 if(widgetEditor.open && project){
  const name=document.getElementById('widgetTitle')?.value?.trim()||'المؤشر الجاري تعديله';
  const raw=String(document.getElementById('virtualNumber')?.value??'').trim().replace(/^V/i,'');
  if(/^\d+$/.test(raw)){
   const pin=Number(raw);
   if(pin>=0&&pin<=999){if(!used.has(pin))used.set(pin,new Set());used.get(pin).add(name);}
  }
 }
 // When editing multiple values, reflect unsaved "اسم القيمة" labels too.
 const multiForm=button.closest('.ut-multi-settings');
 if(multiForm){
  for(const entry of multiForm.querySelectorAll('.ut-multi-entry')){
   const raw=String(entry.querySelector('[data-virtual-pin-value]')?.value??'').trim().replace(/^V/i,'');
   if(!/^\d{1,3}$/.test(raw))continue;
   const pin=Number(raw);if(pin>999)continue;
   const label=entry.querySelector('input:not([type="hidden"])')?.value.trim()||('V'+pin);
   if(!used.has(pin))used.set(pin,new Set());
   used.get(pin).add(label);
  }
 }
 // Keep real owner labels and remove a fallback added by an unnamed widget.
 for(const labels of used.values()){
  if(labels.size>1)labels.delete('مؤشر بدون اسم');
 }
 const selected=target.value===''?0:Math.max(0,Math.min(999,Number(String(target.value).replace(/^V/i,''))))+1;
 const fragment=document.createDocumentFragment();
 const none=document.createElement('button');none.type='button';none.className='ut-pin-option';none.dataset.pinIndex='0';none.innerHTML='<span class="ut-pin-state">اختياري</span><span class="ut-pin-number">بدون تحديد</span><span class="ut-pin-owner"></span>';fragment.appendChild(none);
 for(let pin=0;pin<=999;pin++){
  const row=document.createElement('button');row.type='button';row.className='ut-pin-option';row.dataset.pinIndex=String(pin+1);
  row.innerHTML=`<span class="ut-pin-state ${used.has(pin)?'ut-pin-used':'ut-pin-free'}">${used.has(pin)?'مستخدم':'متاح'}</span><span class="ut-pin-number">V${pin}</span><span class="ut-pin-owner" dir="rtl">${used.has(pin)?[...used.get(pin)].map(esc).join('، '):''}</span>`;
  fragment.appendChild(row);
 }
 utPinWheel.replaceChildren(fragment);
 utPinPickerIndex=selected;
 document.getElementById('virtualPinSelected').textContent=selected===0?'بدون تحديد':'V'+(selected-1);
 // Stay in the SAME modal editor: closing and reopening widgetEditor triggers
 // Android/WebView history popstate and drops the unsaved form.
 if(!widgetEditor.open && !projectEditorOpen && !document.querySelector('.ut-multi-backdrop') && !document.getElementById('utInputAutomationDialog')?.open && !document.getElementById('utAutomationDialog')?.open && !document.getElementById('utRelayDialog')?.open)return;
 if(!utPinDialog.open){
  // The original chooser lives inside widgetEditor; it cannot render while
  // that parent dialog is closed, even if the child itself is modal.
  if(widgetEditor.open){if(utPinDialog.parentElement!==utPinOriginalParent)utPinOriginalParent.appendChild(utPinDialog);utPinDialog.show();}
  else {if(utPinDialog.parentElement!==document.body)document.body.appendChild(utPinDialog);utPinDialog.showModal();}
 }
 requestAnimationFrame(()=>{utPinWheel.scrollTop=selected*44;utPinWheelSelected();});
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-pin-picker]');
 if(!button)return;
 event.preventDefault();event.stopPropagation();utOpenPinPicker(button);
},true);
utPinWheel.addEventListener('scroll',()=>{
 if(utPinPickerFrame)return;
 utPinPickerFrame=requestAnimationFrame(()=>{utPinPickerFrame=0;utPinWheelSelected();});
},{passive:true});
// A fresh touch interrupts the browser's momentum immediately, so the user can stop the roulette near a target pin.
utPinWheel.addEventListener('pointerdown',()=>{
 const current=utPinWheel.scrollTop;
 utPinWheel.style.scrollBehavior='auto';
 utPinWheel.scrollTop=current;
},{passive:true});
utPinWheel.addEventListener('pointerup',()=>{requestAnimationFrame(()=>{utPinWheel.style.scrollBehavior='';});},{passive:true});
utPinWheel.addEventListener('pointercancel',()=>{utPinWheel.style.scrollBehavior='';},{passive:true});
utPinWheel.addEventListener('click',event=>{
 const row=event.target.closest('.ut-pin-option');if(!row)return;
 event.preventDefault();event.stopPropagation();
 // Choose the exact tapped item immediately: don't depend on an unfinished smooth-scroll animation.
 const index=Math.max(0,Math.min(1000,Number(row.dataset.pinIndex)||0));
 utPinWheel.style.scrollBehavior='auto';
 utPinWheel.scrollTop=index*44;
 utPinPickerIndex=index;
 utPinWheelSelected();
 requestAnimationFrame(()=>{utPinWheel.style.scrollBehavior='';});
});
function utClosePinPicker(){if(utPinDialog.open)utPinDialog.close();utPinPickerTarget=null;utPinPickerButton=null;}
document.getElementById('closeVirtualPin').addEventListener('click',utClosePinPicker);
document.getElementById('cancelVirtualPin').addEventListener('click',utClosePinPicker);
document.getElementById('confirmVirtualPin').addEventListener('click',event=>{
 event.preventDefault();event.stopPropagation();
 if(!utPinPickerTarget)return;
 // Resolve any inertial scrolling before reading the selected row.
 utPinWheel.style.scrollBehavior='auto';
 utPinWheel.scrollTop=Math.max(0,Math.min(1000,utPinPickerIndex))*44;
 const index=Math.max(0,Math.min(1000,utPinPickerIndex));
 const value=index===0?'':String(index-1);
 utPinPickerTarget.value=value;
 utPinPickerTarget.dispatchEvent(new Event('input',{bubbles:true}));
 utPinPickerTarget.dispatchEvent(new Event('change',{bubbles:true}));
 if(utPinPickerButton)utPinPickerButton.textContent=value===''?'بدون تحديد':'V'+value;
 utClosePinPicker();
 // The original modal editor stays open and retains every unsaved field.
});
utPinDialog.addEventListener('close',()=>{
 utPinPickerTarget=null;utPinPickerButton=null;
});
function readFlowerMetrics(){return [...document.querySelectorAll("#flowerMetricList .flower-metric-row")].map(row=>({label:row.querySelector("[data-flower-label]").value.trim(),virtualNumber:(row.querySelector("[data-flower-pin]").value.trim()===""?null:Number(row.querySelector("[data-flower-pin]").value)),unit:row.querySelector("[data-flower-unit]").value.trim(),precision:Number(row.querySelector("[data-flower-precision]").value)}));}
// Numeric Input: infer display decimals from the configured step, but allow manual override.
function utStepPrecision(raw){
 const value=String(raw??'').trim().replace(',','.');
 if(!value||!Number.isFinite(Number(value))||Number(value)<=0)return null;
 const match=value.match(/^(?:\d+\.?\d*|\.\d+)(?:e([+-]?\d+))?$/i);
 if(!match)return null;
 const [mantissa,exponentRaw]=value.toLowerCase().split('e');
 const decimals=(mantissa.split('.')[1]||'').length;
 return Math.max(0,Math.min(6,decimals-(Number(exponentRaw)||0)));
}
document.getElementById('numericStep').addEventListener('input',event=>{
 const count=utStepPrecision(event.target.value);if(count!==null)document.getElementById('numericPrecision').value=String(count);
});
document.getElementById("addFlowerMetric").addEventListener("click",()=>{if(document.querySelectorAll("#flowerMetricList .flower-metric-row").length>=8){showToast("يمكن إضافة 8 قيم كحد أقصى");return;}flowerMetricRow({virtualNumber:null});updateFlowerRangeLabels();});
document.getElementById("flowerMetricList").addEventListener("click",e=>{if(e.target.closest("[data-remove-flower]")){e.target.closest(".flower-metric-row").remove();updateFlowerRangeLabels();}});
function updateFlowerRangeLabels(){
 const fields=[['flowerPetalSize','flowerPetalSizeValue','%'],['flowerDistance','flowerDistanceValue','%'],['flowerCoreSize','flowerCoreSizeValue','%'],['flowerValueSize','flowerValueSizeValue','px']];
 fields.forEach(([inputId,outputId,suffix])=>{const input=document.getElementById(inputId),out=document.getElementById(outputId);if(input&&out)out.textContent=(input.value||'0')+suffix;});
}
['flowerPetalSize','flowerDistance','flowerCoreSize','flowerValueSize'].forEach(id=>{const el=document.getElementById(id);if(el){el.addEventListener('input',updateFlowerRangeLabels);el.addEventListener('change',updateFlowerRangeLabels);}});
// Compact unified settings row: reuse the existing controls and their saved values.
var utWidgetRows=null;
function utInitWidgetRows(){if(utWidgetRows)return;utWidgetRows={source:document.getElementById('dataSource').closest('.field'),pin:document.getElementById('virtualNumberPicker').closest('.field'),valueUnit:document.getElementById('unit').closest('.field'),valuePrecision:document.getElementById('precision').closest('.field'),gaugeUnit:document.getElementById('gaugeUnit').closest('.field'),gaugePrecision:document.getElementById('gaugePrecision').closest('.field'),numericPrecision:document.getElementById('numericPrecision').closest('.field'),numericUnit:document.getElementById('utNumericUnitField')};}
function utSetWidgetRowType(type){
  utInitWidgetRows();
  const row=document.getElementById('utWidgetDataControls');
  const slots=['utWidgetSourceSlot','utWidgetPinSlot','utWidgetUnitSlot','utWidgetPrecisionSlot'].map(id=>document.getElementById(id));
  const unit=type==='value'?utWidgetRows.valueUnit:['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(type)?utWidgetRows.gaugeUnit:type==='numericInput'?utWidgetRows.numericUnit:null;
  const precision=type==='value'?utWidgetRows.valuePrecision:['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(type)?utWidgetRows.gaugePrecision:type==='numericInput'?utWidgetRows.numericPrecision:null;
  // All original controls remain in the document (even when temporarily hidden), preserving their IDs and event handlers.
  let inactive=document.getElementById('utWidgetInactiveFields');
  if(!inactive){inactive=document.createElement('div');inactive.id='utWidgetInactiveFields';inactive.hidden=true;row.after(inactive);}
  for(const key of ['valueUnit','valuePrecision','gaugeUnit','gaugePrecision','numericPrecision','numericUnit'])inactive.append(utWidgetRows[key]);
  slots[0].append(utWidgetRows.source);
  slots[1].append(utWidgetRows.pin);
  if(unit)slots[2].append(unit);
  if(precision)slots[3].append(precision);
  const system=type==='system';
  row.hidden=system;
  utWidgetRows.source.hidden=system;
  utWidgetRows.pin.hidden=system||type==='flower';
  slots[1].hidden=system||type==='flower';
  slots[2].hidden=!unit;
  slots[3].hidden=!precision;
  row.classList.toggle('ut-widget-data-two',!unit&&!precision);
  row.classList.toggle('ut-widget-data-three',!unit&&!!precision);
  if(precision)utMakeUltraPrecision(precision.querySelector('select'));
}
// Brand the decimal choices without replacing their original select or changing the stored precision.
var utPrecisionPopup=null;
function utClosePrecisionPopup(){
 if(!utPrecisionPopup)return;
 utPrecisionPopup.menu.remove();
 utPrecisionPopup.trigger.setAttribute('aria-expanded','false');
 utPrecisionPopup=null;
}
function utMakeUltraPrecision(select){
 if(!select||select.dataset.ultraChoices==='1')return;
 select.dataset.ultraChoices='1';
 const host=document.createElement('div');host.className='ut-precision-picker';
 select.parentNode.insertBefore(host,select);host.appendChild(select);
 select.classList.add('ut-precision-native');select.tabIndex=-1;
 const button=document.createElement('button');button.type='button';button.className='ut-precision-trigger';button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
 host.appendChild(button);
 const refresh=()=>{const opt=select.selectedOptions[0];button.textContent=(opt?.textContent||'0').trim();};
 select.addEventListener('change',refresh);refresh();
 // The original editor may set select.value programmatically when opening another widget.
 button.addEventListener('click',()=>{
  if(utPrecisionPopup?.trigger===button){utClosePrecisionPopup();return;}
  utClosePrecisionPopup();refresh();
  const menu=document.createElement('div');menu.className='ut-precision-popup';menu.setAttribute('role','listbox');
  for(const option of select.options){
   const item=document.createElement('button');item.type='button';item.className='ut-precision-option';item.setAttribute('role','option');
   item.setAttribute('aria-selected',String(option.value===select.value));
   item.textContent=option.textContent.trim();
   if(option.value===select.value)item.classList.add('selected');
   item.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));utClosePrecisionPopup();button.focus();});
   menu.appendChild(item);
  }
  // A native modal dialog occupies the browser top layer. A popup appended to
  // document.body sits BEHIND it and cannot receive pointer events.
  const dialog=button.closest('dialog');
  (dialog||document.body).appendChild(menu);
  const rect=button.getBoundingClientRect();const margin=8;
  const width=Math.min(Math.max(rect.width,116),window.innerWidth-2*margin);
  menu.style.width=width+'px';menu.style.left=Math.max(margin,Math.min(rect.left,window.innerWidth-width-margin))+'px';
  const roomBelow=window.innerHeight-rect.bottom-margin,roomAbove=rect.top-margin;
  const opensUp=roomBelow<Math.min(230,menu.scrollHeight)&&roomAbove>roomBelow;
  menu.style.maxHeight=Math.max(65,Math.min(270,(opensUp?roomAbove:roomBelow)-6))+'px';
  menu.style.top=(opensUp?Math.max(margin,rect.top-menu.getBoundingClientRect().height-5):rect.bottom+5)+'px';
  utPrecisionPopup={trigger:button,menu};button.setAttribute('aria-expanded','true');
 });
}
document.addEventListener('pointerdown',e=>{if(utPrecisionPopup&&!utPrecisionPopup.menu.contains(e.target)&&!utPrecisionPopup.trigger.contains(e.target))utClosePrecisionPopup();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')utClosePrecisionPopup();});
window.addEventListener('resize',utClosePrecisionPopup);
document.getElementById('widgetEditor')?.addEventListener('close',utClosePrecisionPopup);
document.addEventListener('scroll',e=>{if(utPrecisionPopup&&!utPrecisionPopup.menu.contains(e.target))utClosePrecisionPopup();},true);

