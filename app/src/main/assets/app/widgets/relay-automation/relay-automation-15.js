
(()=>{
 'use strict';
 const el=id=>document.getElementById(id),dlg=el('utAutomationDialog');
 let serverId='',rules=[];
 const status=msg=>{el('utAutoStatus').textContent=msg;const validation=el('utAutoFormValidation');if(validation)validation.textContent=/الخلل|غير صالح|اختر قناة|تعذر الحفظ|حد إعادة|مطلوب|يجب/.test(msg)?msg:'';};
 const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function currentProject(){return projects.find(p=>String(p.id)===String(activeProjectId));}
 async function utAutomationAPI(url,options){
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...options});
  if(!response.ok){const message=(await response.text()).slice(0,250);throw Error('HTTP '+response.status+' '+message);}
  return response.json();
 }
 async function request(suffix='',method='GET',value){
  const url='/api/projects/'+encodeURIComponent(serverId)+'/automation'+suffix;
  const options=method==='GET'?undefined:{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(value??{})};
  return utAutomationAPI(url,options);
 }
 function setDirection(direction){
  const chosen=direction==='low'?'low':'high';
  el('utAutoDir').value=chosen;
  el('utAutoTriggerLabel').textContent=chosen==='high'?'الحد الأعلى لتفعيل الإشعار':'الحد الأدنى لتفعيل الإشعار';
  for(const input of dlg.querySelectorAll('input[name="utAutoDirectionChoice"]'))input.checked=input.value===chosen;
  el('utAutoThresholdHelp').textContent=chosen==='high'
   ?'عند وصول القيمة إلى الحد الأعلى أو تجاوزه يُرسل إشعار واحد، ثم يُسمح بإشعار جديد بعد انخفاض القيمة إلى حد إعادة التسليح.'
   :'عند انخفاض القيمة إلى الحد الأدنى أو دونه يُرسل إشعار واحد، ثم يُسمح بإشعار جديد بعد ارتفاع القيمة إلى حد إعادة التسليح.';
 }
 function updateChannelsState(){
  const tg=el('utAutoTG').checked,wa=el('utAutoWA').checked,log=el('utAutoEventLog').checked;
  el('utAutoEventLogFields').hidden=!log;
  const state=el('utAutoChannelsState');
  state.textContent=!tg&&!wa&&!log?'⚠ اختر قناة واحدة على الأقل لحفظ الإشعار.'
   :[tg?'Telegram':null,wa?'WhatsApp':null,log?'مسجل الأحداث':null].filter(Boolean).join(' + ');
  state.style.color=(!tg&&!wa&&!log)?'#ffbdbd':'#a2e9da';
 }
 dlg.querySelectorAll('input[name="utAutoDirectionChoice"]').forEach(input=>input.addEventListener('change',()=>{if(input.checked)setDirection(input.value)}));
 el('utAutoTG').addEventListener('change',updateChannelsState);
 el('utAutoWA').addEventListener('change',updateChannelsState);
 el('utAutoEventLog').addEventListener('change',updateChannelsState);
 function syncSwitch(inputId,switchId){
  const checked=el(inputId).checked;
  el(switchId).setAttribute('aria-checked',checked?'true':'false');
  if(inputId==='utAutoEnabled')el('utAutoEnabledHint').textContent=checked?'الإشعار مفعّل، وسيعمل بعد الحفظ':'الإشعار معطّل، ولن يرسل رسائل بعد الحفظ';
  if(inputId==='utAutoIncludeDate')el('utAutoIncludeDateHint').textContent=checked?'مفعّل · سيُرفق تاريخ الحدث بالرسالة':'متوقف · لن يُرفق التاريخ';
  if(inputId==='utAutoIncludeTime')el('utAutoIncludeTimeHint').textContent=checked?'مفعّل · سيُرفق وقت الحدث بالرسالة':'متوقف · لن يُرفق الوقت';
 }
 function syncTestAvailability(){const saved=!!el('utAutoId').value;el('utAutoTest').hidden=!saved;el('utAutoTestHint').hidden=!saved;}
 function openForm(isEdit){
  el('utAutoFormHeading').textContent=isEdit?'تعديل الإشعار':'إنشاء إشعار جديد';
  el('utAutoForm').hidden=false;syncTestAvailability();
  el('utAutoForm').scrollIntoView({block:'start',behavior:'smooth'});
 }
 function closeForm(){el('utAutoForm').hidden=true;syncTestAvailability();}
 for(const [inputId,switchId] of [['utAutoEnabled','utAutoEnabledSwitch'],['utAutoIncludeValue','utAutoIncludeValueSwitch'],['utAutoIncludeDate','utAutoIncludeDateSwitch'],['utAutoIncludeTime','utAutoIncludeTimeSwitch']]){
  el(switchId).addEventListener('click',()=>{el(inputId).checked=!el(inputId).checked;syncSwitch(inputId,switchId);});
 }
 el('utAutoCancel').onclick=()=>{closeForm();status('');};
 let utAutoTestFocus=null;
 function utAutoConfirmTest(){
  return new Promise(resolve=>{
   const overlay=el('utAutoTestOverlay'),yes=el('utAutoTestConfirm'),no=el('utAutoTestDismiss');
   utAutoTestFocus=document.activeElement;
   overlay.hidden=false;
   function finish(answer){
    overlay.hidden=true;
    yes.removeEventListener('click',onYes);no.removeEventListener('click',onNo);
    overlay.removeEventListener('click',onBackdrop);
    document.removeEventListener('keydown',onKey,true);
    if(utAutoTestFocus?.isConnected)utAutoTestFocus.focus();
    resolve(answer);
   }
   const onYes=()=>finish(true),onNo=()=>finish(false);
   const onBackdrop=e=>{if(e.target===overlay)finish(false)};
   const onKey=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(false)}
    if(e.key==='Tab'){
     e.preventDefault();(document.activeElement===yes?no:yes).focus();
    }
   };
   yes.addEventListener('click',onYes);no.addEventListener('click',onNo);
   overlay.addEventListener('click',onBackdrop);
   document.addEventListener('keydown',onKey,true);
   yes.focus();
  });
 }
 el('utAutoTest').onclick=async()=>{
  const id=el('utAutoId').value;
  if(!id){status('احفظ الإشعار أولًا قبل اختبار الإرسال');return;}
  if(!await utAutoConfirmTest())return;
  const button=el('utAutoTest');button.disabled=true;status('جارٍ إرسال الإشعار الاختباري...');
  try{
   const result=await request('/'+encodeURIComponent(id)+'/test','POST');
   const labels={telegram:'Telegram',whatsapp:'WhatsApp'};
   const states={queued:'أُضيف إلى قائمة الإرسال',accepted:'قُبل طلب الإرسال',not_configured:'غير مُهيّأ',queue_full:'قائمة الإرسال ممتلئة',failed:'فشل الإرسال',failed_or_not_configured:'فشل الإرسال أو القناة غير مُهيّأة'};
   const parts=Object.entries(result.channels||{}).map(([channel,state])=>(labels[channel]||channel)+': '+(states[state]||state));
   status((result.ok?'تم تشغيل الاختبار. ':'تعذر إرسال الاختبار. ')+parts.join(' | '));
  }catch(e){status('فشل اختبار الإشعار: '+e.message);}
  finally{button.disabled=false;}
 };
 function resetForm(){
  el('utAutoForm').reset();el('utAutoId').value='';el('utAutoTitle').value='';el('utAutoPin').value='30';el('utAutoPin').parentElement.querySelector('[data-pin-picker]').textContent='V30';setDirection('high');el('utAutoTrigger').value='50';el('utAutoReset').value='40';el('utAutoMessage').value='تحذير: تجاوزت القيمة الحد المحدد';el('utAutoTG').checked=true;el('utAutoWA').checked=false;el('utAutoEventLog').checked=false;el('utAutoEventLogPin').value='0';el('utAutoEventLogPin').parentElement.querySelector('[data-pin-picker]').textContent='V0';el('utAutoEventLogMessage').value='';el('utAutoEnabled').checked=true;el('utAutoIncludeValue').checked=true;el('utAutoIncludeDate').checked=true;el('utAutoIncludeTime').checked=true;syncSwitch('utAutoEnabled','utAutoEnabledSwitch');syncSwitch('utAutoIncludeValue','utAutoIncludeValueSwitch');syncSwitch('utAutoIncludeDate','utAutoIncludeDateSwitch');syncSwitch('utAutoIncludeTime','utAutoIncludeTimeSwitch');updateChannelsState();
 }
 function paint(){
  const holder=el('utAutoRules');holder.replaceChildren();
  if(!rules.length){const info=document.createElement('p');info.textContent='لا توجد إشعارات بعد. أضف قاعدة جديدة أدناه.';holder.append(info);return;}
  for(const rule of rules){
   const entry=document.createElement('div');entry.className='ut-auto-rule';
   const desc=document.createElement('div'),title=document.createElement('strong');
   title.textContent=rule.title;
   desc.append(title);entry.append(desc);
   const buttons=document.createElement('div');
   const edit=document.createElement('button');edit.type='button';edit.textContent='تعديل';edit.onclick=()=>{
    el('utAutoId').value=rule.id;el('utAutoTitle').value=rule.title;el('utAutoPin').value=String(rule.pin).replace(/^V/i,'');el('utAutoPin').parentElement.querySelector('[data-pin-picker]').textContent=rule.pin;setDirection(rule.direction);el('utAutoTrigger').value=rule.trigger;el('utAutoReset').value=rule.reset;el('utAutoMessage').value=rule.message;el('utAutoTG').checked=rule.telegram;el('utAutoWA').checked=rule.whatsapp;el('utAutoEventLog').checked=rule.event_log===true;el('utAutoEventLogPin').value=String(rule.event_log_pin||'V0').replace(/^V/i,'');el('utAutoEventLogPin').parentElement.querySelector('[data-pin-picker]').textContent=rule.event_log_pin||'V0';el('utAutoEventLogMessage').value=rule.event_log_message||'';el('utAutoEnabled').checked=rule.enabled;el('utAutoIncludeValue').checked=rule.include_value!==false;el('utAutoIncludeDate').checked=rule.include_date!==false;el('utAutoIncludeTime').checked=rule.include_time!==false;syncSwitch('utAutoEnabled','utAutoEnabledSwitch');syncSwitch('utAutoIncludeValue','utAutoIncludeValueSwitch');syncSwitch('utAutoIncludeDate','utAutoIncludeDateSwitch');syncSwitch('utAutoIncludeTime','utAutoIncludeTimeSwitch');updateChannelsState();openForm(true);
   };
   const del=document.createElement('button');del.type='button';del.className='ut-auto-danger';del.textContent='حذف';del.onclick=async()=>{if(!await utConfirm('حذف قاعدة الإشعار؟',{danger:true,confirmLabel:'حذف القاعدة'}))return;try{await request('/'+encodeURIComponent(rule.id),'DELETE');await refresh();status('تم الحذف');}catch(e){status(e.message)}};
   const toggle=document.createElement('button');toggle.type='button';toggle.className='ut-auto-toggle';
   toggle.textContent=rule.enabled?'● مفعّل':'○ معطّل';toggle.setAttribute('aria-pressed',rule.enabled?'true':'false');
   toggle.setAttribute('aria-label',(rule.enabled?'تعطيل':'تفعيل')+' الإشعار '+rule.title);
   toggle.onclick=async()=>{toggle.disabled=true;status('جارٍ تحديث حالة الإشعار...');
    try{const body={id:rule.id,title:rule.title,pin:rule.pin,direction:rule.direction,trigger:rule.trigger,reset:rule.reset,message:rule.message,telegram:!!rule.telegram,whatsapp:!!rule.whatsapp,enabled:!rule.enabled,include_value:rule.include_value!==false,include_date:rule.include_date!==false,include_time:rule.include_time!==false,event_log:!!rule.event_log,event_log_pin:rule.event_log_pin||'V0',event_log_message:rule.event_log_message||''};await request('','PUT',body);await refresh();status(body.enabled?'تم تفعيل الإشعار':'تم تعطيل الإشعار');}
    catch(err){status('تعذر تغيير حالة الإشعار: '+err.message);toggle.disabled=false;}};
   buttons.append(toggle,edit,del);entry.append(buttons);holder.append(entry);
  }
 }
 async function refresh(){const data=await request();rules=Array.isArray(data.rules)?data.rules:[];paint();}
 window.utAutomationOpenDialog=async function(){
  const project=currentProject();if(!project?.serverId||project.utAccess!=='owner'){showToast('الأتمتة متاحة لمالك المشروع فقط');return;}
  serverId=String(project.serverId);resetForm();closeForm();status('');if(!dlg.open)dlg.showModal();
  try{await refresh();}catch(e){status('تعذر تحميل القواعد: '+e.message);}
 };
 window.utAddAutomationWidget=async function(){
  const p=currentProject();if(!p?.serverId||p.utAccess!=='owner'){showToast('إضافة الأتمتة متاحة لمالك المشروع فقط');return;}
  const item={id:'auto-'+Date.now().toString(36),type:'automation',title:'أتمتة الإشعارات',slot:0,virtualNumber:null,dataSource:'ultra'};
  preserveGridGeometry(item,null,p);
  try{await window.utPersistNewSystemWidget(p,item,()=>window.utAutomationOpenDialog());}
  catch(e){console.error('Automation widget save failed',e);showToast('فشل حفظ مؤشر الإشعارات على السيرفر: '+e.message);}
 };
 el('utAutoClose').onclick=()=>dlg.close();el('utAutoNew').onclick=()=>{resetForm();status('');openForm(false);};
 el('utAutoForm').onsubmit=async e=>{
  e.preventDefault();
  const pin=el('utAutoPin').value.trim().toUpperCase();const trigger=Number(el('utAutoTrigger').value),reset=Number(el('utAutoReset').value),direction=el('utAutoDir').value;
  if(!/^(?:V)?\d{1,5}$/.test(pin)){status('رقم Virtual Pin غير صالح؛ استخدم مثلًا V20');el('utAutoPin').focus();return;}
  if(!Number.isFinite(trigger)||!Number.isFinite(reset)||(direction==='high'?reset>=trigger:reset<=trigger)){status('حد إعادة التسليح يجب أن يكون أقل من حد الارتفاع أو أكبر من حد الانخفاض');return;}
  if(!el('utAutoTG').checked&&!el('utAutoWA').checked&&!el('utAutoEventLog').checked){status('اختر قناة إرسال أو مسجل الأحداث');return;}
  if(el('utAutoEventLog').checked&&!/^[Vv]?\d{1,5}$/.test(el('utAutoEventLogPin').value.trim())){status('رقم Virtual Pin لمسجل الأحداث غير صالح');return;}
  const form=el('utAutoForm');
  const titleField=el('utAutoTitle'),messageField=el('utAutoMessage');
  if(!titleField.value.trim()){status('الخلل في «اسم الإشعار»: الاسم مطلوب');titleField.focus();return;}
  if(!messageField.value.trim()){status('الخلل في «نص الرسالة»: لا يمكن تركه فارغًا');messageField.focus();return;}

  const pinNum=Number(pin.replace(/^V/,''));if(!Number.isInteger(pinNum)||pinNum>65535){status('الخلل في Virtual Pin: الرقم يجب أن يكون بين 0 و65535');el('utAutoPin').focus();return;}
  const invalid=Array.from(form.querySelectorAll('input,textarea')).find(input=>!input.checkValidity()&&!input.disabled&&input.type!=='hidden');
  if(invalid){const label=invalid.closest('.ut-auto-field')?.querySelector('label')?.textContent?.trim()||invalid.id;status('الخلل في «'+label+'»: '+(invalid.validationMessage||'قيمة غير صالحة'));invalid.focus();return;}
  const body={title:el('utAutoTitle').value.trim(),pin:pin.startsWith('V')?pin:'V'+pin,direction,trigger,reset,message:el('utAutoMessage').value.trim(),telegram:el('utAutoTG').checked,whatsapp:el('utAutoWA').checked,enabled:el('utAutoEnabled').checked,include_value:el('utAutoIncludeValue').checked,include_date:el('utAutoIncludeDate').checked,include_time:el('utAutoIncludeTime').checked,event_log:el('utAutoEventLog').checked,event_log_pin:el('utAutoEventLogPin').value.trim().toUpperCase().replace(/^([^V])/,'V$1'),event_log_message:el('utAutoEventLogMessage').value.trim()};
  if(el('utAutoId').value)body.id=el('utAutoId').value;
  try{await request('','PUT',body);await refresh();resetForm();closeForm();status('تم حفظ الإشعار على السيرفر؛ سيُقيّم السيرفر القيم الواردة ويرسل التنبيهات عند تحقق الشروط.');}catch(err){status('تعذر الحفظ: '+err.message);}
 };
 el('widgetGrid').addEventListener('click',e=>{const button=e.target.closest('[data-automation-open]');if(button&&!sortMode){e.preventDefault();window.utAutomationOpenDialog();}});
})();
