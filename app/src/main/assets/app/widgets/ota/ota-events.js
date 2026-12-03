
(function(){
 const settings=document.getElementById('utOtaSettings'),confirm=document.getElementById('utOtaConfirm');
 const url=document.getElementById('utOtaFirmwareUrl'),saveButton=document.getElementById('utOtaSave'),go=document.getElementById('utOtaConfirmStart');
 const state=document.getElementById('utOtaSettingsStatus'),result=document.getElementById('utOtaConfirmStatus');
 let projectId=null,pollTimer=null,holding=null,ignoreClickUntil=0;
 function ownerProject(){const p=projects.find(x=>String(x.id)===String(activeProjectId));return p?.serverId&&p.utAccess==='owner'?p:null;}
 async function request(path,options){
  const response=await fetch(path,{credentials:'same-origin',cache:'no-store',...options});
  let data={};try{data=await response.json();}catch(_){data={};}
  if(!response.ok)throw Error(data.error||data.message||data.detail||'HTTP '+response.status);
  return data;
 }
 function json(method,data){return {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};}
 function uri(suffix){return '/api/projects/'+encodeURIComponent(projectId)+'/ota'+suffix;}
 function stopPoll(){if(pollTimer){clearTimeout(pollTimer);pollTimer=null;}}
 function closeSettings(){if(settings.open)settings.close();}
 function closeConfirm(){stopPoll();if(confirm.open)confirm.close();}
 document.getElementById('utOtaSettingsClose').addEventListener('click',closeSettings);
 document.getElementById('utOtaSettingsCancel').addEventListener('click',closeSettings);
 document.getElementById('utOtaConfirmClose').addEventListener('click',closeConfirm);
 document.getElementById('utOtaConfirmCancel').addEventListener('click',closeConfirm);
 settings.addEventListener('close',()=>{url.value='';});
 confirm.addEventListener('close',stopPoll);
 window.utOtaOpenSettings=async function(){
  const p=ownerProject();if(!p){showToast('إعدادات التحديث متاحة لمالك المشروع فقط');return;}
  projectId=String(p.serverId);url.value='';state.textContent='جارٍ تحميل إعدادات التحديث...';
  if(!settings.open)settings.showModal();
  try{const data=await request(uri(''));if(!settings.open)return;url.value=data.url||'';state.textContent=data.url?'الرابط محفوظ. يمكنك تغييره عند الحاجة.':'حدد رابط تنزيل مباشر لملف BIN ثم احفظه.';}
  catch(e){state.textContent='تعذر جلب الرابط: '+e.message;}
 };
 saveButton.addEventListener('click',async()=>{
  if(!settings.open||!projectId)return;
  const value=url.value.trim();if(!/^https?:\/\/[^\s]+\.bin$/i.test(value)){state.textContent='أدخل رابط HTTP أو HTTPS مباشر ينتهي بالامتداد .bin';return;}
  saveButton.disabled=true;
  try{const data=await request(uri(''),json('PUT',{url:value}));url.value=data.url||value;state.textContent='تم حفظ رابط التحديث بنجاح.';}
  catch(e){state.textContent='فشل الحفظ: '+e.message;}
  finally{saveButton.disabled=false;}
 });
 async function poll(){
  if(!confirm.open||!projectId)return;
  try{const info=await request(uri('/status'));
   result.textContent=info.message||'بانتظار حالة الجهاز...';
   if(['failed','rejected','confirmed','needs_confirmation','unavailable'].includes(info.state))return;
  }catch(e){result.textContent='تعذر قراءة حالة التحديث: '+e.message;}
  pollTimer=setTimeout(poll,2500);
 }
 async function openConfirm(){
  const p=ownerProject();if(!p){showToast('تحديث الجهاز متاح لمالك المشروع فقط');return;}
  projectId=String(p.serverId);stopPoll();go.disabled=false;
  result.textContent='بانتظار موافقتك. لن يبدأ التحديث قبل التحقق من الملف.';
  if(!confirm.open)confirm.showModal();
 }
 go.addEventListener('click',async()=>{
  if(!projectId||!confirm.open)return;
  go.disabled=true;result.textContent='جارٍ فحص وجود ملف التحديث والاتصال بالجهاز...';
  try{const response=await request(uri('/start'),json('POST',{}));
   result.textContent=response.message||'تم إرسال طلب التحديث للجهاز، بانتظار استجابته...';
   pollTimer=setTimeout(poll,1800);
  }catch(e){result.textContent=e.message.includes('404')?'ملف التحديث غير موجود. تحقق من الرابط ثم أعد المحاولة.':e.message;go.disabled=false;}
 });
 document.getElementById('chooseOTA').addEventListener('click',async()=>{
  if(!sortMode){showToast('أدخل وضع ترتيب المؤشرات لإضافة مؤشر تحديث الجهاز');return;}
  const p=ownerProject();if(!p){showToast('إضافة التحديث متاحة لمالك المشروع فقط');return;}
  if(utAllProjectWidgets(p).some(w=>w.type==='ota')){showToast('مؤشر التحديث موجود بهذا المشروع');return;}
  const occupied=new Set((p.widgets||[]).map(w=>Number(w.slot)||0));let slot=0;while(occupied.has(slot))slot++;
  const item={id:'ota-'+Date.now().toString(36),type:'ota',title:'تحديث الجهاز',slot,virtualNumber:null,dataSource:'ultra'};
  preserveGridGeometry(item,null,p);p.widgets.push(item);save();
  document.getElementById('widgetTypeChooser').close();render();
  try{
   await flushDesignSync(String(p.serverId));
   showToast('تم حفظ مؤشر تحديث الجهاز على السيرفر. اضغط عليه مطولاً خمس ثوان لإعداد الرابط.');
  }catch(error){
   console.warn('OTA indicator design sync failed',error);
   showToast('مؤشر التحديث محفوظ محلياً، لكن تعذر تأكيد حفظه على السيرفر؛ حاول مرة ثانية.');
  }
 });
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-ota-open]'))return;
  if(sortMode||Date.now()<ignoreClickUntil){e.preventDefault();return;}
  e.preventDefault();openConfirm();
 });
 const grid=document.getElementById('widgetGrid');
 function cancelHold(){if(holding){clearTimeout(holding.timer);holding=null;}}
 grid.addEventListener('pointerdown',e=>{
  if(sortMode||e.button!==0||!e.isPrimary||!e.target.closest('[data-ota-open]'))return;
  cancelHold();const x=e.clientX,y=e.clientY,pointerId=e.pointerId;
  const timer=setTimeout(()=>{holding=null;ignoreClickUntil=Date.now()+1300;window.utOtaOpenSettings();},5000);
  holding={timer,x,y,pointerId};
 },{passive:true});
 grid.addEventListener('pointermove',e=>{if(holding&&holding.pointerId===e.pointerId&&Math.hypot(e.clientX-holding.x,e.clientY-holding.y)>10)cancelHold();},{passive:true});
 for(const t of ['pointerup','pointerleave','pointercancel'])grid.addEventListener(t,e=>{if(holding&&holding.pointerId===e.pointerId)cancelHold();},{passive:true});
 grid.addEventListener('contextmenu',e=>{if(e.target.closest('[data-ota-open]'))e.preventDefault();});
})();
