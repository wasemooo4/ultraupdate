
(()=>{
 const $=id=>document.getElementById(id),dlg=$('utGPIODialog');
 const props={automationName:'utGPIOAutomationName',startupState:'utGPIOStartup',title:'utGPIOName',gpioNumber:'utGPIONumber',virtualNumber:'utGPIOVPin',gpioMode:'utGPIOMode',buttonMode:'utGPIOButtonMode',onColor:'utGPIOOnColor',offColor:'utGPIOOffColor',gpioTerminal:'utGPIOTerminal',gpioTerminalPin:'utGPIOTerminalPin',gpioTerminalText:'utGPIOTerminalText',gpioNotify:'utGPIONotify',gpioNotifyText:'utGPIONotifyText',gpioTelegram:'utGPIOTelegram',gpioTelegramText:'utGPIOTelegramText',gpioWhatsapp:'utGPIOWhatsapp',gpioWhatsappText:'utGPIOWhatsappText'};
 const project=()=>projects.find(p=>String(p.id)===String(activeProjectId));
 const allWidgets=p=>[...(p.widgets||[]),...(p.tabs||[]).flatMap(t=>t.widgets||[])].filter(w=>w&&typeof w==='object');
 const status=t=>$('utGPIOStatus').textContent=t;
 function updatePinUsage(){
  const p=project();const id=$('utGPIOWidgetId').value,pin=Number($('utGPIOVPin').value);
  let used=false;try{used=utUsedVirtualPins(p,id).has(pin);}catch(_){used=allWidgets(p).some(w=>w.id!==id&&Number(w.virtualNumber)===pin);}
  const owners=utVirtualPinOwners(p).get(pin);$('utGPIOVPinUsage').textContent=used?'Used · '+(owners?[...owners].join('، '):'مستخدم'):'Available · متاح';
  $('utGPIOVPinUsage').style.color=used?'#ffc787':'#82ead0';
 }
 $('utGPIOVPin').addEventListener('input',updatePinUsage);

 // No fixed GPIO allowlist: board pin suitability is a wiring responsibility.
 function unsafeGPIO(pin,mode){return !Number.isInteger(pin)||pin<0||pin>39;}
 function open(id=''){
  let p=project();if(!p?.serverId||p.utAccess!=='owner'){showToast('تعريفات GPIO متاحة لمالك المشروع فقط');return;}
  const w=allWidgets(p).find(x=>x.id===id);
  $('utGPIOForm').reset();$('utGPIOWidgetId').value=w?.id||'';
  for(const [field,control]of Object.entries(props))if(w&&w[field]!==undefined){const input=$(control);if(input.type==='checkbox')input.checked=!!w[field];else input.value=String(w[field]);}
  if(!w){$('utGPIOName').value='GPIO جديد';$('utGPIONumber').value='5';$('utGPIOVPin').value='20';}
  $('utGPIOStartupWrap').hidden=$('utGPIOMode').value!=='OUTPUT';status('');updatePinUsage();if(!dlg.open)dlg.showModal();
 }
 $('utGPIOMode').addEventListener('change',()=>{$('utGPIOStartupWrap').hidden=$('utGPIOMode').value!=='OUTPUT';});
 window.utGPIOOpenWidget=open;window.utGPIOAddWidget=()=>open();
 $('utGPIOClose').onclick=$('utGPIOCancel').onclick=()=>dlg.close();
 $('utGPIOForm').onsubmit=async ev=>{
  ev.preventDefault();const p=project();if(!p||p.utAccess!=='owner')return;
  const id=$('utGPIOWidgetId').value;const pin=Number($('utGPIONumber').value),vpin=Number($('utGPIOVPin').value),mode=$('utGPIOMode').value;
  if(!Number.isInteger(pin)||unsafeGPIO(pin,mode)){status('رقم GPIO خارج النطاق 0..39');return;}
  if(!Number.isInteger(vpin)||vpin<0||vpin>65535){status('Virtual Pin غير صالح');return;}
  const others=[...new Map(allWidgets(p).map(x=>[x.id,x])).values()].filter(w=>w.id!==id);
  if(others.some(w=>w.type==='gpioDefinition'&&Number(w.gpioNumber)===pin)||others.some(w=>w.type==='button'&&w.controlTarget==='gpio'&&Number(w.gpioNumber)===pin)){status('GPIO مستخدم في مؤشر آخر');return;}
  if(others.some(w=>w.type==='gpioDefinition'&&Number(w.virtualNumber)===vpin)){status('Virtual Pin مستخدم في تعريف GPIO آخر');return;}
  const previous=others.find(w=>w.id===id);
  const fields={};for(const [name,control]of Object.entries(props)){const input=$(control);fields[name]=input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value;}
  let widget={id:id||'utgpio-'+Date.now().toString(36),type:'gpioDefinition',slot:0,dataSource:'ultra',buttonState:false,...fields};
  const saveButton=$('utGPIOSave');saveButton.disabled=true;status('جارٍ حفظ التعريف على السيرفر...');
  try{
    if(id){const current=allWidgets(p).find(w=>w.id===id);if(!current)throw Error('لم يتم العثور على المؤشر');const old={...current};Object.assign(current,widget,{slot:old.slot,gridX:old.gridX,gridY:old.gridY,gridW:old.gridW,gridH:old.gridH});save();render();try{await window.utFlushDesignSync();}catch(e){Object.assign(current,old);save();render();throw e;}}
    else{preserveGridGeometry(widget,null,p);await window.utPersistNewSystemWidget(p,widget);}
    status('✓ تم حفظ المؤشر. انتظر تأكيد مزامنة الجهاز قبل استخدام GPIO.');dlg.close();render();
  }catch(error){status('تعذّر الحفظ: '+error.message);}finally{saveButton.disabled=false;}
 };
 const activePush=new Map();
 async function gpioSend(p,w,value,holdMs=0){
  const response=await fetch('/api/projects/'+encodeURIComponent(p.serverId)+'/gpio',{
   method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({pin:w.gpioNumber,value,hold_ms:holdMs})});
  if(!response.ok)throw Error('HTTP '+response.status);
  return response.json();
 }
 const grid=$('widgetGrid');
 grid.addEventListener('pointerdown',async ev=>{
   const button=ev.target.closest('[data-ut-gpio-action]');if(!button||sortMode)return;
   const p=project(),w=allWidgets(p).find(x=>x.id===button.dataset.utGpioAction);
   if(!w||w.gpioMode!=='OUTPUT'||w.buttonMode!=='push')return;
   ev.preventDefault();if(activePush.has(w.id))return;
   const running={stop:false,busy:false,pending:null,timer:null,p,w};activePush.set(w.id,running);
   const refresh=async()=>{
    if(running.stop)return;
    if(!running.busy){running.busy=true;try{running.pending=gpioSend(p,w,1,1000);await running.pending;w.buttonState=true;button.textContent='ON · ضغط';}catch(e){showToast('تعذر التحكم: '+e.message);running.stop=true;}finally{running.busy=false;}}
    if(!running.stop)running.timer=setTimeout(refresh,400);
   };
   try{button.setPointerCapture(ev.pointerId);}catch(_){}
   refresh();
 },true);
 async function stopPush(ev){
   const button=ev.target.closest?.('[data-ut-gpio-action]');
   const active=button?activePush.get(button.dataset.utGpioAction):null;
   if(!active)return;
   active.stop=true;clearTimeout(active.timer);activePush.delete(active.w.id);
   if(active.pending)try{await active.pending;}catch(_){}
   try{await gpioSend(active.p,active.w,0);active.w.buttonState=false;button.textContent='OFF · إيقاف';}catch(e){showToast('أمر الإيقاف لم يصل؛ ستعمل مهلة الأمان داخل الجهاز.');}
 }
 grid.addEventListener('pointerup',stopPush,true);grid.addEventListener('pointercancel',stopPush,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const [id,r] of activePush){r.stop=true;clearTimeout(r.timer);gpioSend(r.p,r.w,0).catch(()=>{});activePush.delete(id);}}});
 grid.addEventListener('click',async ev=>{
  const button=ev.target.closest('[data-ut-gpio-action]');if(!button||sortMode)return;
  const p=project();const w=allWidgets(p).find(x=>x.id===button.dataset.utGpioAction);if(!w||w.gpioMode!=='OUTPUT')return;
  if(w.buttonMode==='push'){ev.preventDefault();return;}
  ev.preventDefault();button.disabled=true;const desired=w.buttonState?0:1;
  try{
   await gpioSend(p,w,desired);w.buttonState=!!desired;save();render();
  }catch(e){showToast('تعذر تنفيذ GPIO: '+e.message);}finally{button.disabled=false;}
 });
})();
