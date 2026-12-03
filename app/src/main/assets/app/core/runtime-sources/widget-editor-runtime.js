function setWidgetEditorType(type){
 const isSystem=type==="system",isButton=type==="button",isNumeric=type==="numericInput",isText=type==="textInput",isDropdown=type==="dropdown",isTerminal=type==="terminal",isFlower=type==="flower",isGauge=["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(type),isValue=type==="value";
 document.getElementById("widgetType").value=type;

 const valueDefault=document.querySelector('#utWidgetValueScale option[value=""]');
 if(valueDefault)valueDefault.textContent=isButton?"افتراضي (70% للـButton)":"افتراضي (متوسط)";
 document.getElementById('utSystemFields').hidden=!isSystem;
 document.getElementById('dataSource').parentElement.hidden=isSystem;
 for(const choice of document.querySelectorAll('[data-target-choice]')){
  const selected=choice.dataset.targetChoice===document.getElementById('utButtonTarget').value;
  choice.classList.toggle('active',selected);choice.setAttribute('aria-pressed',String(selected));
 }

 document.getElementById("valueFields").hidden=!isValue;
 document.getElementById("flowerFields").hidden=!isFlower;
 document.getElementById("gaugeFields").hidden=!isGauge;
 document.getElementById("buttonFields").hidden=!isButton;
 document.getElementById("numericInputFields").hidden=!isNumeric;
 document.getElementById("textInputFields").hidden=!isText;
 document.getElementById("dropdownFields").hidden=!isDropdown;
 document.getElementById("utTerminalThemeFields").hidden=!isTerminal;
 if(isText){document.getElementById("textInputFields").removeAttribute('hidden');}
 document.getElementById("widgetModalTitle").textContent=isSystem?"إضافة معلومات النظام":isButton?"إضافة زر تحكم":isNumeric?"إضافة Numeric Input":isText?"إضافة Text Input":isDropdown?"إضافة قائمة منسدلة":isTerminal?"إضافة Terminal":isFlower?"إعداد المؤشر الزهري":isGauge?(type==="gauge"?"إضافة Gauge":type==="donutGauge"?"إضافة Donut Gauge":type==="donutGaugeAlt"?"إضافة Donut Gauge Glow":"إضافة Water Ring"):"إضافة مؤشر Value";
 // Only the shared identity fields are required for every widget type.
 document.getElementById("title").required=false;
 document.getElementById("token").required=!isSystem;
 document.getElementById("virtualNumber").required=false;
 document.getElementById("virtualNumber").parentElement.hidden=isSystem || isFlower;
 document.getElementById('utButtonTargetField').hidden=!isButton || document.getElementById('dataSource').value==='other';
 document.getElementById('utButtonGPIOField').hidden=!isButton || document.getElementById('dataSource').value==='other' || document.getElementById('utButtonTarget').value!=='gpio';
 utSetWidgetRowType(type);
 document.getElementById("unit").required=false;
 document.getElementById("precision").required=isValue;
 document.getElementById("valueFontSize").required=isValue;
 document.getElementById("interval").required=false;
 syncValueLedControls();
}
function syncValueLedControls(){
 const enabled=document.getElementById("valueLedEnabled").checked;
 const pinInput=document.getElementById("valueLedPin");
 pinInput.disabled=!enabled;
 pinInput.required=false;
 const picker=pinInput.parentElement?.querySelector("[data-pin-picker]");
 if(picker)picker.disabled=!enabled;
}
document.getElementById("valueLedEnabled").addEventListener("change",syncValueLedControls);
let utValuePreviewTimer=0;
function utSyncValueImagePreview(){
 const preview=document.getElementById('valueImagePreview');
 const status=document.getElementById('valueImagePreviewStatus');
 const enabled=document.getElementById('valueImageEnabled').checked;
 const raw=document.getElementById('valueImageUrl').value.trim();
 preview.hidden=true;preview.removeAttribute('src');status.hidden=true;status.textContent='';
 if(!enabled||!raw)return;
 const url=utValueImageUrl(raw);
 if(!url){status.textContent='الرابط غير صالح أو غير آمن. استخدم HTTPS وصورة مباشرة.';status.hidden=false;return;}
 status.textContent='جارٍ فحص الصورة…';status.hidden=false;
 preview.style.objectFit=document.getElementById('valueImageFit').value;preview.style.objectPosition=document.getElementById('valueImagePosition').value;
 preview.onload=()=>{preview.hidden=false;status.hidden=true;};
 preview.onerror=()=>{preview.hidden=true;status.textContent='لم تُحمّل الصورة. تأكد أن الرابط مباشر ومتاح دون تسجيل دخول.';status.hidden=false;};
 preview.src=url;
}
function utSyncValueImageControls(){
 const enabled=document.getElementById('valueImageEnabled').checked;
 document.getElementById('valueImageUrlField').hidden=!enabled;
 document.getElementById('valueImageUrl').disabled=!enabled;
 document.getElementById('valueImageFit').disabled=!enabled;
 document.getElementById('valueImagePosition').disabled=!enabled;
 clearTimeout(utValuePreviewTimer);
 utValuePreviewTimer=setTimeout(utSyncValueImagePreview,150);
}
document.getElementById('valueImageEnabled').addEventListener('change',utSyncValueImageControls);
document.getElementById('valueImageUrl').addEventListener('input',()=>{clearTimeout(utValuePreviewTimer);utValuePreviewTimer=setTimeout(utSyncValueImagePreview,500);});
['valueImageFit','valueImagePosition'].forEach(id=>document.getElementById(id).addEventListener('change',utSyncValueImagePreview));
function widgetRowCapacity(p,row){return Math.max(1,Math.min(6,parseInt(p.rowColumns?.[row],10)||Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3))));}
function widgetRowStart(p,row){let start=0;for(let r=0;r<row;r++)start+=widgetRowCapacity(p,r);return start;}
function widgetRowForSlot(p,slot){let start=0;for(let row=0;row<9;row++){const cap=widgetRowCapacity(p,row);if(slot>=start&&slot<start+cap)return row;start+=cap;}return 8;}
function utWidgetSourceFields(w=null){
 const selection=document.getElementById('dataSource');
 selection.value=w?.dataSource==='other'?'other':'ultra';
 document.getElementById('externalDomain').value=w?.externalDomain||'https://ultratech-iot.com';
 document.getElementById('externalToken').value=w?.externalToken||'';
 utUpdateSourceFields();
}
function utUpdateSourceFields(){
 const external=document.getElementById('dataSource').value==='other';
 document.getElementById('externalDomainField').hidden=!external;
 document.getElementById('externalTokenField').hidden=!external;
 document.getElementById('externalDomain').required=false;
 document.getElementById('externalToken').required=false;
 document.getElementById('token').required=false;
}
function utSyncPinButton(inputId){
 const input=document.getElementById(inputId),button=input?.parentElement?.querySelector('[data-pin-picker]');
 if(button)button.textContent=!input.value?'بدون تحديد':'V'+input.value;
}
document.getElementById('dataSource').addEventListener('change',()=>{
  if(document.getElementById('dataSource').value==='other'&&!document.getElementById('externalDomain').value.trim())
    document.getElementById('externalDomain').value='https://ultratech-iot.com';
  utUpdateSourceFields();
  if(document.getElementById('widgetType').value==='button')setWidgetEditorType('button');
});
document.getElementById('utButtonTargetCards').addEventListener('click',event=>{
 const choice=event.target.closest('[data-target-choice]');if(!choice)return;
 const selector=document.getElementById('utButtonTarget');selector.value=choice.dataset.targetChoice;
 selector.dispatchEvent(new Event('change',{bubbles:true}));
});
document.getElementById('utButtonTarget').addEventListener('change',()=>{
 if(document.getElementById('widgetType').value==='button')setWidgetEditorType('button');
});
let utSystemMetricSelected="wifi";
function openNewWidget(type="value"){widgetForm.reset();document.querySelector('input[name="utTerminalTheme"][value="black"]').checked=true;document.getElementById('utTerminalOpaque').checked=false;document.getElementById('utButtonTarget').value='virtual';document.getElementById('utButtonGpio').value='5';document.getElementById('utButtonActiveLow').value='0';document.getElementById("utWidgetValueScale").value="";document.getElementById("utWidgetTextScale").value="";document.getElementById("widgetId").value="";document.getElementById("precision").value="1";document.getElementById("valueFontSize").value="35";document.getElementById("interval").value="5";document.getElementById("virtualNumber").value="";document.getElementById("token").value=(projects.find(p=>String(p.id)===String(activeProjectId))?.token||"");document.getElementById("onLabel").value="ON";document.getElementById("offLabel").value="OFF";document.getElementById("buttonMode").value="switch";document.getElementById("onColor").value="#25c28a";document.getElementById("offColor").value="#596579";document.getElementById("onFontSize").value="35";document.getElementById("offFontSize").value="35";document.getElementById("numericMin").value="0";document.getElementById("numericMax").value="100";document.getElementById("numericStep").value="0.1";document.getElementById("numericPrecision").value="1";document.getElementById("numericUnit").value="";document.getElementById("numericInitial").value="0";document.getElementById("textInputPlaceholder").value="أدخل نص هنا";document.getElementById("textInputMaxLength").value="120";document.getElementById("textInputInitial").value="";document.getElementById("gaugeMin").value=type==="temperatureDial"?"-20":"0";document.getElementById("gaugeMax").value=type==="temperatureDial"?"60":"100";document.getElementById("gaugeUnit").value="";document.getElementById("gaugePrecision").value="1";document.getElementById("gaugeColor").value="#35d0ba";document.getElementById("gaugeFontSize").value="20";document.getElementById("gaugeColorMode").value="single";document.getElementById("gaugeLowColor").value="#79b8a9";document.getElementById("gaugeMidColor").value="#c6a17e";document.getElementById("gaugeHighColor").value="#bb857c";document.getElementById("gaugeMultiColors").hidden=true;document.getElementById("gaugeInterval").value="5";document.getElementById("valueLedEnabled").checked=false;document.getElementById("valueLedPin").value="";syncValueLedControls();document.getElementById('valueTextPosition').value='middle-center';document.getElementById('valueImageEnabled').checked=false;document.getElementById('valueImageUrl').value='';document.getElementById('valueImageFit').value='contain';document.getElementById('valueImagePosition').value='center';utSyncValueImageControls();utSyncPinButton("virtualNumber");utSyncPinButton("valueLedPin");document.getElementById("flowerMetricList").innerHTML="";document.getElementById("flowerHardwareStatusEnabled").checked=false;if(type==="flower"){flowerMetricRow({label:"القيمة 1",virtualNumber:null});flowerMetricRow({label:"القيمة 2",virtualNumber:null});flowerMetricRow({label:"القيمة 3",virtualNumber:null});document.getElementById("flowerInterval").value="5";document.getElementById("flowerPetalSize").value="22";document.getElementById("flowerDistance").value="35";document.getElementById("flowerCoreSize").value="19";document.getElementById("flowerValueSize").value="14";document.getElementById("flowerCoreTextSize").value="12";document.getElementById("flowerNameSize").value="11";updateFlowerRangeLabels();}utWidgetSourceFields();if(type==="dropdown")utLoadMenuEditor();setWidgetEditorType(type);widgetEditor.showModal();widgetEditor.scrollTop=0;requestAnimationFrame(()=>{if(widgetEditor.open)widgetEditor.scrollTop=0;});utSyncColorPalette()}
// Rename widget titles only from the pencil in Arrange mode; keep rule forms focused on rules.
function utRenameAutomationWidgetFromArrange(widget){
 const project=projects.find(p=>String(p.id)===String(activeProjectId));
 if(!project||!widget||!sortMode)return;
 let dlg=document.getElementById('utAutomationWidgetNameDialog');
 if(!dlg){
  dlg=document.createElement('dialog');dlg.id='utAutomationWidgetNameDialog';
  dlg.innerHTML='<form method="dialog" class="ut-widget-rename-form"><h3>اسم المؤشر</h3><label for="utAutomationWidgetNameValue">اسم المؤشر</label><input id="utAutomationWidgetNameValue" type="text" maxlength="50" required><p id="utAutomationWidgetNameStatus" role="status" aria-live="polite"></p><div class="ut-widget-rename-actions"><button type="button" data-cancel>إلغاء</button><button type="submit" data-save>حفظ</button></div></form>';
  document.body.appendChild(dlg);
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
 }
 const field=dlg.querySelector('#utAutomationWidgetNameValue');
 const status=dlg.querySelector('#utAutomationWidgetNameStatus');
 const saveButton=dlg.querySelector('[data-save]');
 field.value=widget.title|| (widget.type==='inputAutomation'?'أتمتة المدخلات':'أتمتة الريليهات');status.textContent='';
 dlg.querySelector('form').onsubmit=async event=>{
  event.preventDefault();const title=field.value.trim();if(!title){status.textContent='أدخل اسم المؤشر';return;}
  const previous=widget.title;saveButton.disabled=true;
  widget.title=title;
  const tab=project.tabs?.find(t=>String(t.id)===String(project.activeTabId));
  if(tab)tab.widgets=project.widgets;
  save();render();
  try{await window.utFlushDesignSync();dlg.close();showToast('تم حفظ اسم المؤشر');}
  catch(error){widget.title=previous;save();render();status.textContent='تعذر حفظ الاسم: '+error.message;}
  finally{saveButton.disabled=false;}
 };
 dlg.showModal();field.focus();field.select();
}
window.editWidget=id=>{if(document.body.classList.contains('ut-guest-session')||permissionOf(activeProjectId)==='view')return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(!w)return;if(sortMode&&(w.type==="inputAutomation"||w.type==="relayAutomation")){utRenameAutomationWidgetFromArrange(w);return;}if(window.UTAutomationEditors.open(w))return;if(w.type==="whatsapp"){window.utWhatsAppOpenDialog();return;}if(w.type==="telegram"){utTelegramOpenDialog();return;}if(w.type==="ota"){window.utOtaOpenSettings();return;}if(w.type==="system")utSystemMetricSelected=w.systemMetric||"wifi";widgetForm.reset();document.getElementById("utWidgetValueScale").value=String(w.utWidgetValueScale||"");document.getElementById("utWidgetTextScale").value=String(w.utWidgetTextScale||"");document.getElementById("widgetId").value=w.id;document.getElementById("title").value=w.title;document.getElementById("utWidgetAutomationName").value=w.automationName||"";document.getElementById("token").value=tokenFromWidget(w);document.getElementById("virtualNumber").value=w.virtualNumber===null||w.virtualNumber===""?"":String(w.virtualNumber??extractVirtualNumber(w)??23);utSyncPinButton("virtualNumber");const type=w.type==="system"?"system":w.type==="button"?"button":w.type==="numericInput"?"numericInput":w.type==="textInput"?"textInput":w.type==="dropdown"?"dropdown":w.type==="terminal"?"terminal":w.type==="flower"?"flower":["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)?w.type:"value";utWidgetSourceFields(w);document.getElementById('utButtonTarget').value=w.controlTarget==='gpio'?'gpio':'virtual';document.getElementById('utButtonGpio').value=String(w.gpioNumber??5);document.getElementById('utButtonActiveLow').value=w.gpioActiveLow===true?'1':'0';setWidgetEditorType(type);utRestoreTerminalSettings(w,type);utRestoreFlowerSettings(w,type);utRestoreInputsSettings(w,type);utRestoreGaugeSettings(w,type);syncValueLedControls();document.getElementById("widgetModalTitle").textContent=type==="system"?"تعديل معلومات النظام":type==="button"?"تعديل زر التحكم":type==="numericInput"?"تعديل Numeric Input":type==="textInput"?"تعديل Text Input":type==="dropdown"?"تعديل القائمة المنسدلة":type==="terminal"?"تعديل Terminal":type==="flower"?"تعديل المؤشر الزهري":type==="gauge"?"تعديل Gauge":type==="donutGauge"?"تعديل Donut Gauge":type==="donutGaugeAlt"?"تعديل Donut Gauge Glow":type==="waterRing"?"تعديل Water Ring":type==="temperatureDial"?"تعديل Temperature Dial":"تعديل مؤشر Value";widgetEditor.showModal();widgetEditor.scrollTop=0;requestAnimationFrame(()=>{if(widgetEditor.open)widgetEditor.scrollTop=0;});utSyncColorPalette()};
// Prevent native text-highlight/copy/drag from claiming a long hold on any widget text.
// Keep native text editing and selection for genuine input/contenteditable elements.
function utWidgetNativeTextControl(target){
 return !!target?.closest?.('input,textarea,select,option,[contenteditable], [contenteditable="true"], [role="textbox"]');
}
for (const eventType of ['selectstart','dragstart','contextmenu']) {
 widgetGrid.addEventListener(eventType,event=>{
  if (!event.target.closest?.('.widget-card') || utWidgetNativeTextControl(event.target)) return;
  // Do not block the app's own arrange drag; only native HTML dragging.
  event.preventDefault();
 },true);
}

// Two-second quick settings gesture, exclusively OUTSIDE arrange mode.
// Preserve the existing arrange-mode hold-to-reveal-handles behavior unchanged.
let utQuickSettingsHold=null;
let utQuickSettingsSuppressUntil=0,utQuickSettingsSuppressId='';
function utCancelQuickSettingsHold(){
 if(utQuickSettingsHold){clearTimeout(utQuickSettingsHold.timer);utQuickSettingsHold=null;}
}
function utOpenQuickWidgetSettings(id){
 if(document.body.classList.contains('ut-guest-session'))return;
 const widget=(projects.find(p=>String(p.id)===String(activeProjectId))?.widgets||[])
  .find(w=>String(w.id)===String(id));
 if(!widget||sortMode||permissionOf(activeProjectId)==='view')return;
 // Folder retains its established long-hold rename behavior.
 if(widget.type==='folder'){utEditFolder(id);return;}
 document.body.classList.add('ut-quick-widget-settings');
 utQuickSettingsSuppressUntil=Date.now()+1100;
 utQuickSettingsSuppressId=String(id);
 window.editWidget(id);
}
widgetGrid.addEventListener('pointerdown',event=>{
 utCancelQuickSettingsHold();
 if(sortMode||event.isPrimary===false||(event.pointerType==='mouse'&&event.button!==0))return;
 if(permissionOf(activeProjectId)==='view')return;
 const card=event.target.closest('.widget-card[data-widget-id]');
 if(!card||!widgetGrid.contains(card))return;
 // Do not hijack text selection/editing, sliders, native input, or popup controls.
 if(event.target.closest('input,textarea,select,a,[contenteditable],.drag-handle,[class*="grid-resize"],.actions,.ut-folder-remove-grip'))return;
 const id=String(card.dataset.widgetId),pointerId=event.pointerId;
 const startX=event.clientX,startY=event.clientY;
 const timer=setTimeout(()=>{
  const hold=utQuickSettingsHold;
  if(!hold||hold.pointerId!==pointerId||sortMode||!card.isConnected)return;
  // Wait until this touch ends before opening the modal. Opening on a held
  // pointerdown can deliver the eventual finger release into modal controls.
  hold.ready=true;
  hold.timer=null;
 },2000);
 utQuickSettingsHold={timer,pointerId,startX,startY,id,ready:false};
},true);
document.addEventListener('pointermove',event=>{
 const hold=utQuickSettingsHold;
 if(hold&&hold.pointerId===event.pointerId&&Math.hypot(event.clientX-hold.startX,event.clientY-hold.startY)>12)
  utCancelQuickSettingsHold();
},true);
for(const type of ['pointerup','pointercancel'])
 document.addEventListener(type,event=>{
  const hold=utQuickSettingsHold;
  if(!hold||hold.pointerId!==event.pointerId)return;
  const open=type==='pointerup'&&hold.ready&&!sortMode;
  const id=hold.id;
  utCancelQuickSettingsHold();
  if(open){
   utQuickSettingsSuppressUntil=Date.now()+1100;
   utQuickSettingsSuppressId=String(id);
   event.preventDefault();
   // Open after the original gesture is fully dispatched. The synthetic click
   // from that touch is suppressed separately on the original widget card.
   setTimeout(()=>utOpenQuickWidgetSettings(id),0);
  }
 },true);
window.addEventListener('blur',utCancelQuickSettingsHold);
window.addEventListener('scroll',utCancelQuickSettingsHold,true);
widgetGrid.addEventListener('click',event=>{
 if(Date.now()>=utQuickSettingsSuppressUntil)return;
 const card=event.target.closest('.widget-card[data-widget-id]');
 if(card&&String(card.dataset.widgetId)===utQuickSettingsSuppressId){
  event.preventDefault();event.stopImmediatePropagation();
 }
},true);
widgetGrid.addEventListener('contextmenu',event=>{
 if(!sortMode&&event.target.closest('.widget-card[data-widget-id]'))event.preventDefault();
},true);
widgetEditor.addEventListener('close',()=>document.body.classList.remove('ut-quick-widget-settings'));
// Standard pencil editing still exposes all existing Virtual Pin configuration.
const utOriginalEditWidget=window.editWidget;
window.editWidget=function(id){
 if(Date.now()>=utQuickSettingsSuppressUntil||String(id)!==utQuickSettingsSuppressId)
  document.body.classList.remove('ut-quick-widget-settings');
 return utOriginalEditWidget(id);
};

window.deleteWidget=async id=>{const p=projects.find(x=>x.id===activeProjectId);if(!p||!await utConfirmDelete("هل تريد حذف هذا المؤشر؟"))return;clearTimeout(refreshTimers[id]);delete refreshTimers[id];p.widgets=p.widgets.filter(w=>w.id!==id);save();render()};
window.duplicateWidget=id=>{
 const p=projects.find(x=>String(x.id)===String(activeProjectId));if(!p)return;
 const original=(p.widgets||[]).find(w=>String(w.id)===String(id));if(!original)return;
 if(original.type==="whatsapp"){showToast("إعداد WhatsApp واحد لكل مشروع");return;}if(original.type==="telegram"){showToast("إعداد Telegram واحد لكل مشروع");return;}if(original.type==="ota"){showToast("مؤشر تحديث واحد لكل مشروع");return;}
 const clone=JSON.parse(JSON.stringify(original));
 clone.id='dup-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 clone.title=((String(original.title||'مؤشر').trim()||'مؤشر')+' - نسخة').slice(0,50);
 clone.connected=null;clone.readError=false;clone.updated='بانتظار القراءة';clone.lastRemoteValue=null;
 if(clone.type==='button')clone.buttonState=false;
 if(clone.type==='flower'){clone.flowerOpen=false;clone.flowerHardwareConnected=null;clone.metrics=(clone.metrics||[]).map(metric=>({...metric,value:'—',readError:false}));}
 if(clone.type==='terminal'){clone.terminalLines=[];clone.terminalText='';clone.lastRemoteValue=null;}
 if(clone.type==='value')clone.value='—';
 if(['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(clone.type))clone.value=Number(clone.minValue??0);
 if(clone.type==='numericInput')clone.value=Number(clone.initialValue??0);
 if(clone.type==='textInput')clone.value=String(clone.initialValue??'');
 if(clone.type==='dropdown')clone.value=null;
 if(clone.ledIndicatorEnabled)clone.ledState=null;
 ensureGridGeometry(p,p.widgets||[]);
 const width=Math.max(1,Math.min(12,Number(clone.gridW)||4)),height=Math.max(1,Math.min(40,Number(clone.gridH)||4));
 let maxBottom=0;for(const item of (p.widgets||[]))maxBottom=Math.max(maxBottom,(Number(item.gridY)||0)+Math.max(1,Number(item.gridH)||4));
 let placement=null;
 for(let y=0;y<Math.min(4000,maxBottom+500)&&!placement;y++){
  for(let x=0;x<=12-width;x++)if(gridPlacementFree(p.widgets,clone.id,x,y,width,height)){placement={x,y};break;}
 }
 if(!placement)placement=findNearestGridPlacement(p.widgets,clone.id,0,maxBottom,width,height);
 if(!placement){showToast('لم يتم العثور على مساحة فارغة لتكرار المؤشر');return;}
 clone.gridX=placement.x;clone.gridY=placement.y;clone.gridW=width;clone.gridH=height;
 const slots=new Set((p.widgets||[]).map(w=>Number(w.slot)||0));let slot=0;while(slots.has(slot))slot++;clone.slot=slot;
 p.widgets.push(clone);save();render();showToast('تم تكرار المؤشر في مساحة مستقلة');
};
document.getElementById("closeWidget").onclick=()=>widgetEditor.close();
document.getElementById("cancelWidget").onclick=()=>widgetEditor.close();
widgetForm.addEventListener("submit",e=>{
 e.preventDefault();if(utPinDialog.open)return;const p=projects.find(x=>x.id===activeProjectId);if(!p)return;
 const id=document.getElementById("widgetId").value,old=(p.widgets||[]).find(w=>w.id===id);
 const type=document.getElementById("widgetType").value;
 const titleValue=document.getElementById("title").value.trim();
 const dataSource=document.getElementById('dataSource').value==='other'?'other':'ultra';
 let externalDomain=document.getElementById('externalDomain').value.trim()||'https://ultratech-iot.com';
 const externalToken=document.getElementById('externalToken').value.trim();
 const domainField=document.getElementById('externalDomain'),tokenField=document.getElementById('externalToken');
 domainField.classList.remove('field-invalid');tokenField.classList.remove('field-invalid');
 if(dataSource==='other'){
  let validDomain=false;
  try{const raw=externalDomain.includes('://')?externalDomain:'https://'+externalDomain;const parsed=new URL(raw);validDomain=(((parsed.protocol==='https:')&&(!parsed.port||parsed.port==='443'||parsed.port==='9443'))||(parsed.protocol==='http:'&&parsed.port==='8080'))&&!!parsed.hostname&&!parsed.username&&!parsed.password&&(!parsed.pathname||parsed.pathname==='/')&&!parsed.search&&!parsed.hash;if(validDomain)externalDomain=parsed.protocol+'//'+parsed.host.toLowerCase();}
  catch(_){validDomain=false;}
  if(!validDomain){domainField.classList.add('field-invalid');showToast('صيغة الدومين غير صحيحة. استخدم HTTPS أو HTTP:8080 أو HTTPS:9443.');domainField.focus();return;}
  if(externalToken&&!/^[A-Za-z0-9_-]{1,256}$/.test(externalToken)){tokenField.classList.add('field-invalid');showToast('صيغة التوكن غير صحيحة؛ اتركه فارغاً أو أدخل توكناً صالحاً.');tokenField.focus();return;}
 }
 const token=String(p.token||'');
 const sourceSettings={dataSource,externalDomain,externalToken,automationName:document.getElementById("utWidgetAutomationName").value.trim(),utWidgetValueScale:document.getElementById("utWidgetValueScale").value,utWidgetTextScale:document.getElementById("utWidgetTextScale").value};
 if(type==='system'){utSaveSystemWidget({p,id,old,type,titleValue});return;}
 const gpioControl=type==='button'&&dataSource==='ultra'&&document.getElementById('utButtonTarget').value==='gpio';
 const gpioRaw=document.getElementById('utButtonGpio').value.trim(),gpioNumber=Number(gpioRaw);
 if(gpioControl&&(!/^\d{1,2}$/.test(gpioRaw)||!Number.isInteger(gpioNumber)||gpioNumber>39)){
  showToast('حدد رقم GPIO صالحاً من 0 إلى 39');return;
 }
 const virtualRaw=document.getElementById("virtualNumber").value.trim();if(type!=="flower"&&virtualRaw!==""&&(!/^\d{1,3}$/.test(virtualRaw)||Number(virtualRaw)>999)){showToast("رقم Virtual Pin يجب أن يكون من 0 إلى 999 أو None");return;}const virtualNumber=type==="flower"?null:(virtualRaw===""?null:Number(virtualRaw));

 if(gpioControl && virtualNumber===null){showToast('حدد Virtual Pin لربط GPIO بالمؤشر');return;}
 if(gpioControl && p.widgets.some(w=>w.id!==id && ((w.type==='button'&&w.controlTarget==='gpio')||w.type==='gpioDefinition') && (Number(w.gpioNumber)===gpioNumber || Number(w.virtualNumber)===virtualNumber))){showToast('GPIO أو Virtual Pin مستخدم في تعريف آخر');return;}
 const usedSlots=new Set(p.widgets.filter(w=>!old||w.id!==old.id).map(w=>Number(w.slot)||0));const oldSlot=old&&Number.isInteger(Number(old.slot))?Number(old.slot):-1;let targetSlot=oldSlot>=0?oldSlot:0;if(!old){while(usedSlots.has(targetSlot))targetSlot++;}
 if(type==="flower"){utSaveFlowerWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(type)){utSaveGaugeWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="terminal"){utSaveTerminalWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==='dropdown'){utSaveDropdownWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="textInput"){utSaveTextInputWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="numericInput"){utSaveNumericInputWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="button"){utSaveButtonWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 utSaveValueWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});
});
document.addEventListener("click",e=>{const toggle=e.target.closest("[data-flower-toggle]");if(toggle){const id=toggle.dataset.flowerToggle,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(w&&w.type==="flower"){w.flowerOpen=!w.flowerOpen;save();const card=toggle.closest(".flower-widget");card?.classList.toggle("is-open",w.flowerOpen);}return;}const petal=e.target.closest("[data-flower-petal]");if(petal){const id=petal.dataset.flowerPetal,index=Number(petal.dataset.flowerIndex),w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id),m=w?.metrics?.[index];if(m)showToast(`${m.label}: ${m.value??"—"}${m.unit?" "+m.unit:""}`);}});
let activePushId=null,activePushButton=null;
// External Blynk writes use the authenticated ULTRA TECH same-origin relay.
// This avoids browser/WebView CORS failures and never exposes the Blynk token to the UI.
// Reads and hardware status continue to arrive through the existing WebSocket channel.
const utDirectBlynkPending=new Map();
