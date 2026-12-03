async function utSendExternalCommand(w,pin,value){
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p){showToast('المشروع غير متاح');return false;}
 const key=String(p.serverId||p.id)+'/'+String(w.id);
 // Serialize ON/OFF transitions and rapid numeric changes per widget.
 const previous=utDirectBlynkPending.get(key)||Promise.resolve();
 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 const ticket=previous.catch(()=>{}).then(()=>gate);
 utDirectBlynkPending.set(key,ticket);
 await previous.catch(()=>{});
 try{
  const path='/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/external-command/'+encodeURIComponent(w.id);
  const response=await fetch(path,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:'V'+Number(pin),value:String(value)})});
  if(!response.ok){
   let detail='';
   try{const data=await response.json();detail=String(data?.error||'');}catch(_){ /* older server replies as plain text */ }
   throw new Error('HTTP '+response.status+(detail?' '+detail:''));
  }
  const result=await response.json();
  if(result?.ok!==true)throw new Error('External command not acknowledged');
  // Preserve UI state after an acknowledged write; the read channel can refine it.
  if(w.type==='button'&&w.buttonMode!=='push')w.buttonState=String(value)==='1';
  if(w.type==='numericInput')w.value=Number(value);
  if(w.type==='textInput')w.value=String(value);
  if(w.type==='dropdown')w.value=Number(value);
  if(w.type==='button'||w.type==='numericInput')updateCard(w);
  return true;
 }catch(err){
  console.warn('External Blynk update failed',err);
  const message=String(err?.message||'');
  showToast(/HTTP 403|HTTP 401/.test(message)?'ليس لديك صلاحية التحكم أو انتهت الجلسة':/HTTP 400|HTTP 404/.test(message)?'تحقق من إعدادات الخادم الخارجي والـ Virtual Pin':/HTTP 502|HTTP 504/.test(message)?'تعذر اتصال خادم ULTRA TECH بالخادم الخارجي؛ تحقق من الدومين أو شهادة HTTPS':/HTTP 404/.test(message)?'مسار إرسال الخادم الخارجي غير موجود على الخادم؛ حدّث server.py':'تعذر إرسال الأمر إلى الخادم الخارجي؛ تحقق من الاتصال');
  return false;
 }finally{release();if(utDirectBlynkPending.get(key)===ticket)utDirectBlynkPending.delete(key);}
}
async function utWriteWidget(w,pin,value){
 if(permissionOf(activeProjectId)==='view'){showToast('المشروع للمشاهدة فقط؛ التحكم غير مسموح');return false;}
 if(w?.type==='button'&&w?.dataSource!=='other'&&w?.controlTarget==='gpio'){
  const p=projects.find(x=>String(x.id)===String(activeProjectId));
  if(!p){showToast('المشروع غير متاح');return false;}
  const gpio=Number(w.gpioNumber);
  if(!Number.isInteger(gpio)||gpio<0||gpio>39){showToast('رقم GPIO غير صالح');return false;}
  try{
   const response=await fetch('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/gpio',{
    method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({pin:gpio,value:String(value)==='1'?1:0})});
   if(!response.ok){throw Error('HTTP '+response.status);}
   const answer=await response.json();if(answer?.ok!==true)throw Error('Device did not acknowledge GPIO');
   return true;
  }catch(error){console.warn('GPIO write failed',error);showToast('لم يؤكد الجهاز تنفيذ GPIO. تأكد من الاتصال وأن الرجل مسموحة وغير محجوزة.');return false;}
 }

 if(w?.virtualNumber===null||w?.virtualNumber===undefined||w?.virtualNumber===''){
  showToast('حدد Virtual Pin من إعدادات المؤشر قبل الإرسال');return false;
 }
 if(!Number.isInteger(Number(pin))||Number(pin)<0||Number(pin)>999){
  showToast('Virtual Pin غير صالح');return false;
 }
 if(w?.dataSource==='other')return utSendExternalCommand(w,pin,value);
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p)return false;
 try{
  const path='/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/pins/V'+Number(pin);
  const result=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({value:String(value)})});
  if(!result.ok)throw new Error('HTTP '+result.status);
  return true;
 }catch(error){showToast('تعذر إرسال القيمة إلى ULTRA TECH');return false;}
}
