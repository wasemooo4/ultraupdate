
(()=>{
'use strict';
const $=id=>document.getElementById(id),dlg=$('utRelayDialog');let projectId='',items=[],projectsList=[];
const status=s=>$('utRelayStatus').textContent=s;
function utRelayConfirmDelete(title){
 const confirmDialog=$('utRelayConfirm');$('utRelayConfirmText').textContent='هل تريد حذف «'+String(title)+'» نهائيًا؟';
 return new Promise(resolve=>{
  let finished=false;
  const finish=ok=>{if(finished)return;finished=true;confirmDialog.close();cleanup();resolve(ok);};
  const yes=()=>finish(true),no=()=>finish(false),cancel=()=>{if(!finished){finished=true;cleanup();resolve(false);}};
  const cleanup=()=>{ $('utRelayConfirmYes').removeEventListener('click',yes);$('utRelayConfirmCancel').removeEventListener('click',no);confirmDialog.removeEventListener('cancel',cancel);};
  $('utRelayConfirmYes').addEventListener('click',yes);$('utRelayConfirmCancel').addEventListener('click',no);confirmDialog.addEventListener('cancel',cancel);
  confirmDialog.showModal();
 });
}

const current=()=>projects.find(p=>String(p.id)===String(activeProjectId));
async function req(path='',method='GET',body){let opts={credentials:'same-origin',cache:'no-store'};if(method!=='GET')opts={...opts,method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{})};const res=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/relay-automation'+path,opts);if(!res.ok){const detail=(await res.text()).slice(0,500);throw Error('HTTP '+res.status+': '+detail);}return res.json();}
const norm=s=>{s=String(s).trim().toUpperCase();return s.startsWith('V')?s:'V'+s;};
function execution(){return dlg.querySelector('input[name="utRelayExecution"]:checked')?.value||'device';}
function direction(){return dlg.querySelector('input[name="utRelayDirection"]:checked')?.value||'high';}
function updateRelayTriggerLabel(){$('utRelayTriggerLabel').textContent=direction()==='high'?'حد الارتفاع':'حد الانخفاض';}
dlg.querySelectorAll('input[name="utRelayDirection"]').forEach(el=>el.addEventListener('change',updateRelayTriggerLabel));
function applyMode(){let same=$('utRelayTargetProject').value===projectId,local=dlg.querySelector('input[name="utRelayExecution"][value="device"]');local.disabled=!same;if(!same&&local.checked)dlg.querySelector('input[name="utRelayExecution"][value="server"]').checked=true;$('utRelayRestore').checked=false;$('utRelayRestore').disabled=true;for(const name of ['utRelayPin','utRelayTargetPin','utRelayTerminalPin']){const input=$(name),btn=input?.parentElement?.querySelector('[data-pin-picker]');if(btn)btn.textContent=input.value?('V'+String(input.value).replace(/^V/i,'')):'بدون تحديد';}$('utRelayExecutionHelp').textContent=execution()==='device'?'تُحفظ القاعدة في الجهاز بعد المزامنة، ويعمل محليًا إذا كان المصدر والريليه على الجهاز نفسه.':'يتطلب التنفيذ عبر Ubuntu اتصال الأجهزة بالسيرفر وقراءات دورية؛ لا يضمن العمل أثناء انقطاع الإنترنت.';}
function extraRow(c={}){
 const holder=$('utRelayExtras');if(holder.children.length>=2)return;
 const row=document.createElement('div');row.className='ut-r-extra';row.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0';
 const pinField=document.createElement('span');pinField.className='field ut-pin-field ut-relay-extra-pin';
 const pin=document.createElement('input');pin.type='hidden';pin.dataset.virtualPinValue='';pin.value=c.pin||'';pin.setAttribute('aria-label','Virtual Pin للشرط');
 const pinButton=document.createElement('button');pinButton.type='button';pinButton.className='ut-pin-open';pinButton.setAttribute('data-pin-picker','');pinButton.setAttribute('aria-label','اختيار رقم Virtual Pin للشرط بعجلة التمرير');pinButton.textContent=pin.value?'V'+String(pin.value).replace(/^V/i,''):'اختر V Pin';pinField.append(pin,pinButton);
 const dir=document.createElement('select');dir.className='ut-r-extra-direction-source';dir.innerHTML='<option value="high">أكبر أو تساوي</option><option value="low">أصغر أو تساوي</option>';dir.value=c.direction||'high';
 const dirChoices=document.createElement('div');dirChoices.className='ut-r-extra-direction';dirChoices.setAttribute('role','radiogroup');dirChoices.setAttribute('aria-label','مقارنة الشرط الإضافي');
 for(const [value,label] of [['high','أكبر أو تساوي'],['low','أصغر أو تساوي']]){
  const choice=document.createElement('button');choice.type='button';choice.className='ut-r-extra-comparison';choice.textContent=label;choice.dataset.direction=value;
  choice.setAttribute('aria-pressed',String(dir.value===value));
  choice.onclick=()=>{dir.value=value;dirChoices.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.direction===value)));};
  dirChoices.append(choice);
 }
 const value=document.createElement('input');value.type='number';value.step='any';value.placeholder='القيمة';value.value=c.trigger??'';value.style.cssText='width:92px;min-width:70px';
 const remove=document.createElement('button');remove.type='button';remove.className='ut-r-extra-remove';remove.textContent='×';remove.setAttribute('aria-label','حذف الشرط الإضافي');remove.title='حذف الشرط';remove.onclick=()=>row.remove();
 row.append(pinField,dir,dirChoices,value,remove);holder.append(row);
}
$('utRelayAddCondition').onclick=()=>extraRow();
function readExtras(){return [...$('utRelayExtras').children].map(row=>{const pin=row.querySelector('[data-virtual-pin-value]'),dir=row.querySelector('select'),value=row.querySelector('input[type=number]');return {pin:norm(pin.value),direction:dir.value,trigger:Number(value.value)};});}
function reset(){ $('utRelayExtras').replaceChildren();$('utRelayLogic').value='and';$('utRelayLogic').dispatchEvent(new Event('change'));$('utRelayForm').reset();updateRelayTriggerLabel();$('utRelayId').value='';$('utRelayPin').value='V30';$('utRelayTargetPin').value='V5';$('utRelayTrigger').value='50';$('utRelayReset').value='40';$('utRelayMode').value='threshold';$('utRelayLegacyGroup').hidden=true;$('utRelayDelayGroup').hidden=false;$('utRelayCommandGroup').hidden=false;$('utRelayMessageGroup').hidden=false;$('utRelayLegacyMessages').hidden=true;$('utRelayDelay').value='5';$('utRelayRearm').value='0';$('utRelayRearmValue').value='';$('utRelayScheduleEnabled').checked=false;$('utRelayScheduleStart').value='08:00';$('utRelayScheduleEnd').value='16:00';$('utRelayScheduleTz').value='180';$('utRelayCommand').value='on';$('utRelayCommand').dispatchEvent(new Event('change'));$('utRelayMessage').value='تم تنفيذ أمر الريليه';$('utRelayQueueOffline').checked=false;$('utRelayTerminal').checked=false;$('utRelayTerminalPin').value='V0';$('utRelayTerminalMessage').value='';$('utRelayTerminalFields').hidden=true;$('utRelayTargetProject').value=projectId;$('utRelayNotify').checked=false;$('utRelayTelegram').checked=false;$('utRelayWhatsapp').checked=false;$('utRelayIncludeDate').checked=true;$('utRelayIncludeTime').checked=true;$('utRelayOnMessage').value='تم تشغيل الريليه';$('utRelayOffMessage').value='تم إيقاف الريليه';$('utRelayMessageFields').hidden=true;applyMode();}
function openForm(){ $('utRelayForm').hidden=false;$('utRelayForm').scrollIntoView({block:'start',behavior:'smooth'});}
let utRelayObservations={};
function paint(){let list=$('utRelayRules');list.replaceChildren();if(!items.length){let e=document.createElement('p');e.className='ut-r-help';e.textContent='لا توجد قواعد بعد.';list.append(e);}for(const r of items){let row=document.createElement('div');row.className='ut-r-rule';let name=document.createElement('strong');name.textContent=r.title;let actions=document.createElement('div');let edit=document.createElement('button');edit.type='button';edit.textContent='تعديل';edit.onclick=()=>{reset();for(let [id,key] of [['utRelayId','id'],['utRelayTitle','title'],['utRelayPin','pin'],['utRelayTargetPin','target_pin'],['utRelayTrigger','trigger'],['utRelayReset','reset'],['utRelayTargetProject','target_project'],['utRelayOnMessage','on_message'],['utRelayOffMessage','off_message'],['utRelayMessage','message'],['utRelayTerminalPin','terminal_pin'],['utRelayTerminalMessage','terminal_message']])$(id).value=r[key]??'';$('utRelayMode').value=r.mode||'legacy';$('utRelayLegacyGroup').hidden=$('utRelayMode').value!=='legacy';$('utRelayDelayGroup').hidden=$('utRelayMode').value==='legacy';$('utRelayCommandGroup').hidden=$('utRelayMode').value==='legacy';$('utRelayMessageGroup').hidden=$('utRelayMode').value==='legacy';$('utRelayLegacyMessages').hidden=$('utRelayMode').value!=='legacy';$('utRelayDelay').value=String((r.delay_ms||0)/1000);$('utRelayRearm').value=String((r.rearm_ms||0)/1000);$('utRelayRearmValue').value=r.rearm_value??'';$('utRelayLogic').value=r.condition_logic||'and';$('utRelayLogic').dispatchEvent(new Event('change'));$('utRelayScheduleEnabled').checked=!!r.schedule_enabled;$('utRelayScheduleStart').value=r.schedule_start||'08:00';$('utRelayScheduleEnd').value=r.schedule_end||'16:00';$('utRelayScheduleTz').value='180';$('utRelayExtras').replaceChildren();(r.conditions||[]).forEach(extraRow);$('utRelayCommand').value=r.command||'on';for(let [id,key] of [['utRelayEnabled','enabled'],['utRelayRestore','restore'],['utRelayNotify','notify'],['utRelayTelegram','telegram'],['utRelayWhatsapp','whatsapp'],['utRelayIncludeValue','include_value'],['utRelayQueueOffline','_disabled_queue_offline'],['utRelayTerminal','terminal']])$(id).checked=!!r[key];dlg.querySelector('input[name="utRelayDirection"][value="'+r.direction+'"]').checked=true;updateRelayTriggerLabel();dlg.querySelector('input[name="utRelayExecution"][value="'+r.execution+'"]').checked=true;$('utRelayMessageFields').hidden=!(r.notify||r.terminal);$('utRelayTerminalFields').hidden=!r.terminal;$('utRelayIncludeDate').checked=r.include_date!==false;$('utRelayIncludeTime').checked=r.include_time!==false;$('utRelayTargetProject').dispatchEvent(new Event('change',{bubbles:true}));$('utRelayCommand').dispatchEvent(new Event('change',{bubbles:true}));applyMode();openForm();};let del=document.createElement('button');del.type='button';del.textContent='حذف';del.className='ut-r-danger';del.onclick=async()=>{if(!(await utRelayConfirmDelete(r.title)))return;try{await req('/'+encodeURIComponent(r.id),'DELETE');await refresh();status('تم حذف القاعدة');}catch(e){status(e.message)}};let toggle=document.createElement('button');toggle.type='button';toggle.textContent=r.enabled?'مفعّل':'معطّل';toggle.setAttribute('aria-pressed',r.enabled?'true':'false');toggle.onclick=async()=>{toggle.disabled=true;try{let fields=['id','title','pin','target_project','target_pin','direction','trigger','reset','enabled','restore','notify','telegram','whatsapp','include_value','on_message','off_message','execution','mode','delay_ms','command','message','queue_offline','terminal','terminal_pin','terminal_message','rearm_ms','rearm_value','include_date','include_time','conditions','condition_logic','schedule_enabled','schedule_start','schedule_end','schedule_tz_offset'];let body=Object.fromEntries(fields.filter(k=>Object.prototype.hasOwnProperty.call(r,k)).map(k=>[k,r[k]]));body.enabled=!r.enabled;await req('','PUT',body);await refresh();status(body.enabled?'تم تفعيل القاعدة':'تم تعطيل القاعدة');}catch(error){status('تعذر تحديث القاعدة: '+error.message);toggle.disabled=false;}};actions.append(toggle,edit,del);row.append(name,actions);list.append(row);}}
async function refresh(){const data=await req();items=data.rules||[];utRelayObservations=data.observations||{};projectsList=data.projects||[];let state=data.device_sync;
 $('utRelaySyncState').textContent=!data.device_online?'الجهاز غير متصل حاليًا؛ ستستمر القواعد المحفوظة سابقًا إن كانت مفعلة على الجهاز.':state?(state.ok?(state.reason==='pending_gpio_bindings'?'◷ حُفظت القواعد · بانتظار تعريف المخارج':'✓ أكد الجهاز استلام '+state.count+' قاعدة محلية'):'⚠ رفض الجهاز القواعد'+(state.reason?' · '+state.reason:'')):'حالة المزامنة المحلية: لم يصل تأكيد من الجهاز في هذا الاتصال.';
 let sel=$('utRelayTargetProject');const previousSelection=sel.value;sel.replaceChildren();for(let p of projectsList){let option=document.createElement('option');option.value=p.id;option.textContent=p.name||p.id;sel.append(option);}if([...sel.options].some(o=>o.value===previousSelection))sel.value=previousSelection;sel.dispatchEvent(new Event('change',{bubbles:true}));paint();}
// Read-only status polling. Never modifies a rule or the editing form.
let utRelayStatusRequest=false;
async function utRelayRefreshStatusOnly(){
 if(!dlg.open||!projectId||utRelayStatusRequest)return;
 utRelayStatusRequest=true;
 try{
  const data=await req();
  const state=data.device_sync;
  $('utRelaySyncState').textContent=!data.device_online
   ?'الجهاز غير متصل حاليًا؛ آخر قواعد محفوظة على الجهاز قد تستمر محليًا.'
   :state?(state.ok?(state.reason==='pending_gpio_bindings'?'◷ حُفظت القواعد · بانتظار تعريف المخارج':'✓ أكد الجهاز استلام '+state.count+' قاعدة محلية · '+new Date(state.at*1000).toLocaleString()):'⚠ رفض الجهاز القواعد'+(state.reason?' · '+state.reason:''))
   :'بانتظار تأكيد المزامنة من الجهاز.';
  // Refresh the rule cards only if the user is not editing a rule.
  if($('utRelayForm').hidden){items=data.rules||[];utRelayObservations=data.observations||{};paint();}
 }catch(e){$('utRelaySyncState').textContent='تعذر تحديث حالة المزامنة: '+e.message;}
 finally{utRelayStatusRequest=false;}
}
$('utRelayRefreshStatus').addEventListener('click',utRelayRefreshStatusOnly);
setInterval(()=>{if(dlg.open)void utRelayRefreshStatusOnly();},5000);
let relayWidgetId='';
window.utRelayOpenDialog=async(widgetId='')=>{let p=current();if(!p?.serverId||p.utAccess!=='owner'){showToast('أتمتة الريليه متاحة لمالك المشروع فقط');return;}projectId=String(p.serverId);relayWidgetId=widgetId||p.widgets.find(w=>w.type==='relayAutomation')?.id||'';$('utRelayWidgetTitle').value=p.widgets.find(w=>w.id===relayWidgetId)?.title||'أتمتة الريليهات';if(!dlg.open)dlg.showModal();$('utRelayForm').hidden=true;status('');try{await refresh();reset();}catch(e){status('تعذر تحميل القواعد: '+e.message);}};
window.utAddRelayWidget=async()=>{let p=current();if(!p?.serverId||p.utAccess!=='owner'){showToast('هذه الميزة متاحة لمالك المشروع فقط');return;}const item={id:'relay-'+Date.now().toString(36),type:'relayAutomation',title:'أتمتة الريليهات',slot:0,virtualNumber:null,dataSource:'ultra'};preserveGridGeometry(item,null,p);try{await window.utPersistNewSystemWidget(p,item,()=>window.utRelayOpenDialog());}catch(e){console.error('relay widget save failed',e);showToast('فشل حفظ مؤشر الريليه على السيرفر: '+e.message);}};

for(const id of ['utRelayTargetProject']){
 const original=$(id);original.classList.add('ut-r-native-choice');
 const openBtn=document.createElement('button');openBtn.type='button';openBtn.className='ut-r-open-choice';openBtn.dataset.choice=id;
 original.insertAdjacentElement('afterend',openBtn);
 const update=()=>{openBtn.textContent=(original.selectedOptions[0]?.textContent||'اختيار')+'  ▾';};
 original.addEventListener('change',update);
 const observer=new MutationObserver(update);observer.observe(original,{childList:true});update();
 openBtn.onclick=()=>{const dialog=$('utRelayChoiceDialog'),options=$('utRelayChoiceOptions');$('utRelayChoiceTitle').textContent=id==='utRelayCommand'?'الأمر عند تحقق القاعدة':'المشروع الذي يحتوي على الريليه';options.replaceChildren();for(const opt of original.options){let button=document.createElement('button');button.type='button';button.textContent=opt.textContent;button.className='ut-r-choice-item';button.setAttribute('aria-pressed',String(original.value===opt.value));button.onclick=()=>{original.value=opt.value;original.dispatchEvent(new Event('change',{bubbles:true}));update();dialog.close();};options.append(button);}dialog.showModal();};
}
for(const selectId of ['utRelayLogic','utRelayCommand']){
 const select=$(selectId),group=dlg.querySelector('[data-relay-select="'+selectId+'"]');
 const sync=()=>{for(const radio of group.querySelectorAll('input[type="radio"]'))radio.checked=radio.value===select.value;};
 group.addEventListener('change',event=>{if(event.target.matches('input[type="radio"]')){select.value=event.target.value;select.dispatchEvent(new Event('change',{bubbles:true}));}});
 select.addEventListener('change',sync);sync();
}
$('utRelayChoiceCancel').onclick=()=>$('utRelayChoiceDialog').close();

$('utRelayRenameWidget').onclick=async()=>{
 const p=current(),w=p?.widgets.find(w=>w.id===relayWidgetId),title=$('utRelayWidgetTitle').value.trim();
 if(!w||!title){status('اسم المؤشر غير صالح');return;}
 const old=w.title;w.title=title;
 const tab=p.tabs?.find(t=>String(t.id)===String(p.activeTabId));if(tab)tab.widgets=p.widgets;
 save();render();
 try{await window.utFlushDesignSync();status('تم حفظ اسم المؤشر على السيرفر');}
 catch(e){w.title=old;save();render();status('فشل حفظ الاسم: '+e.message);}
};
$('utRelayClose').onclick=()=>dlg.close();$('utRelayNew').onclick=()=>{reset();openForm();};$('utRelayCancel').onclick=()=>{$('utRelayForm').hidden=true;status('');};const syncRelayChannels=()=>{$('utRelayNotify').checked=$('utRelayTelegram').checked||$('utRelayWhatsapp').checked;$('utRelayMessageFields').hidden=!($('utRelayNotify').checked||$('utRelayTerminal').checked);$('utRelayTerminalFields').hidden=!$('utRelayTerminal').checked;};for(const id of ['utRelayTelegram','utRelayWhatsapp','utRelayTerminal'])$(id).onchange=syncRelayChannels;$('utRelayTargetProject').onchange=applyMode;dlg.querySelectorAll('input[name="utRelayExecution"]').forEach(x=>x.onchange=applyMode);
$('utRelayForm').onsubmit=async e=>{e.preventDefault();let high=direction()==='high',trigger=Number($('utRelayTrigger').value),resetValue=Number($('utRelayReset').value);if(!$('utRelayTitle').value.trim()){status('أدخل اسم القاعدة');return;}if(!/^V?\d{1,5}$/i.test($('utRelayPin').value.trim())||!/^V?\d{1,5}$/i.test($('utRelayTargetPin').value.trim())){status('اختر Virtual Pin صالحًا للمصدر والريليه');return;}if(!$('utRelayTargetProject').value){status('اختر المشروع الذي يحتوي على الريليه');return;}if(!Number.isFinite(trigger)){status('يجب إدخال حد صحيح');return;}let rv=$('utRelayRearmValue').value.trim();if(rv!==''&&(!Number.isFinite(Number(rv))||(high?Number(rv)>=trigger:Number(rv)<=trigger))){status('قيمة إعادة التسليح يجب أن تكون في الاتجاه المعاكس للعتبة');return;}if($('utRelayMode').value==='legacy'&&(high?resetValue>=trigger:resetValue<=trigger)){status('القاعدة القديمة تتطلب حد الإيقاف السابق');return;}if($('utRelayNotify').checked&&!$('utRelayTelegram').checked&&!$('utRelayWhatsapp').checked&&!$('utRelayTerminal').checked){status('اختر قناة إشعار أو ألغِ خيار الإشعارات');return;}let item={schedule_enabled:$('utRelayScheduleEnabled').checked,schedule_start:$('utRelayScheduleStart').value,schedule_end:$('utRelayScheduleEnd').value,schedule_tz_offset:Number($('utRelayScheduleTz').value),conditions:readExtras(),condition_logic:$('utRelayLogic').value,title:$('utRelayTitle').value.trim(),pin:norm($('utRelayPin').value),target_project:$('utRelayTargetProject').value,target_pin:norm($('utRelayTargetPin').value),direction:direction(),trigger,reset:$('utRelayMode').value==='legacy'?resetValue:trigger,mode:$('utRelayMode').value,delay_ms:Math.round(Number($('utRelayDelay').value)*1000),rearm_ms:$('utRelayRearmValue').value.trim()!==''?0:Math.round(Number($('utRelayRearm').value)*1000),rearm_value:$('utRelayRearmValue').value.trim()===''?null:Number($('utRelayRearmValue').value),command:$('utRelayCommand').value,message:$('utRelayMessage').value.trim(),queue_offline:false,terminal:$('utRelayTerminal').checked,terminal_pin:norm($('utRelayTerminalPin').value),terminal_message:'',execution:execution(),enabled:$('utRelayEnabled').checked,restore:false,notify:($('utRelayTelegram').checked||$('utRelayWhatsapp').checked),telegram:$('utRelayTelegram').checked,whatsapp:$('utRelayWhatsapp').checked,include_value:$('utRelayIncludeValue').checked,include_date:$('utRelayIncludeDate').checked,include_time:$('utRelayIncludeTime').checked,on_message:$('utRelayOnMessage').value.trim(),off_message:$('utRelayOffMessage').value.trim()};if(execution()!=='device')item.restore=false;if(item.mode==='legacy'&&item.conditions.length){status('الشروط المتعددة تتطلب وضع العتبة');return;}if(item.mode==='legacy'){item.delay_ms=0;item.rearm_ms=0;item.rearm_value=null;item.command='on';}if($('utRelayId').value)item.id=$('utRelayId').value;try{await req('','PUT',item);await refresh();$('utRelayForm').hidden=true;status('تم حفظ القاعدة على السيرفر؛ انتظر تأكيد ESP في حالة المزامنة قبل الاعتماد على التشغيل المحلي.');}catch(err){console.error('ULTRA TECH relay automation persistence:',err);status('تعذر حفظ قاعدة الريليه: '+(err?.message||String(err)));}};
$('widgetGrid').addEventListener('click',e=>{let button=e.target.closest('[data-relay-open]');if(button&&!sortMode){e.preventDefault();window.utRelayOpenDialog(button.dataset.relayOpen);}});
})();
