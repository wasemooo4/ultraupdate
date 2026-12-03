
(()=>{
 const button=document.getElementById('ultra-push-toggle');
 document.getElementById('toolsMenu')?.append(button);
 if(location.protocol!=='https:' || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window))return;

 // /app (no trailing slash) is outside the /app/ Service Worker scope;
 // navigator.serviceWorker.ready can therefore wait indefinitely here.
 // Use the explicit registration instead, with the correct absolute script path.
 const pushRegistration=async()=>{
  const reg=await navigator.serviceWorker.register('/app/service-worker.js', {scope:'/app/',updateViaCache:'none'});
  if(reg.active)return reg;
  const worker=reg.installing||reg.waiting;
  if(!worker)throw Error('Service Worker is not active');
  await new Promise((resolve,reject)=>{
   let timer;
   const cleanup=()=>{clearTimeout(timer);worker.removeEventListener('statechange',check);};
   const check=()=>{
    if(worker.state==='activated'){cleanup();resolve();}
    else if(worker.state==='redundant'){cleanup();reject(Error('Service Worker activation failed'));}
   };
   worker.addEventListener('statechange',check);
   timer=setTimeout(()=>{cleanup();reject(Error('Service Worker activation timed out'));},12000);
   check();
  });
  return reg;
 };
 const req=async (path,method,body)=>{
  const res=await fetch(path,{method:method||'GET',credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  if(!res.ok)throw Error('HTTP '+res.status);
  return res.json();
 };
 const decode=base64=>{const s=atob(base64.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-base64.length%4)%4));return Uint8Array.from(s,c=>c.charCodeAt(0));};
 const refresh=async()=>{
  // Show the control to signed-in users independently of Service Worker
  // registration; a registration error must never silently hide the button.
  try {
   const response=await fetch('/api/push/public-key',{
    credentials:'same-origin',cache:'no-store'
   });
   if(response.status===401||response.status===403){
    button.hidden=true;
    return;
   }
   button.hidden=false;
   button.textContent='🔔 تفعيل إشعارات الهاتف';
   if(!response.ok)throw Error('Push API HTTP '+response.status);
   const settings=await response.json();
   if(!settings.publicKey)throw Error('Push public key missing');
   const reg=await pushRegistration();
   const sub=await reg.pushManager.getSubscription();
   button.textContent=sub?'🔔 إيقاف إشعارات الهاتف':'🔔 تفعيل إشعارات الهاتف';
  }catch(err){
   // Keep the control visible so the user can retry and receive an error.
   if(!button.hidden){
    button.textContent='🔔 تفعيل إشعارات الهاتف';
    button.title='Push setup: '+(err.message||String(err));
   }
   console.warn('[ULTRA Push] Initialization:',err);
  }
 };
 window.utRefreshPush=refresh;
 window.utPushDisable=async()=>{
  try{const reg=await pushRegistration();const sub=await reg.pushManager.getSubscription();if(sub){await req('/api/push/unsubscribe','POST',{endpoint:sub.endpoint});await sub.unsubscribe();}}catch(_){/* Logout proceeds even if the phone is offline. */}
  button.hidden=true;
 };
 button.addEventListener('click',async()=>{
  button.disabled=true;
  const oldLabel=button.textContent;
  button.textContent='⏳ جاري إعداد إشعارات الهاتف...';
  try{
   const reg=await pushRegistration();
   const existing=await reg.pushManager.getSubscription();
   if(existing){
    await req('/api/push/unsubscribe','POST',{endpoint:existing.endpoint});
    await existing.unsubscribe();
   }else{
    // Permission prompt happens only after a direct user gesture.
    const permission=await Notification.requestPermission();
    if(permission!=='granted')throw Error('الإشعارات غير مسموح بها في إعدادات الهاتف');
    const config=await req('/api/push/public-key');
    const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(config.publicKey)});
    try{await req('/api/push/subscribe','POST',{subscription:sub.toJSON()});}
    catch(err){await sub.unsubscribe();throw err;}
   }
   await refresh();
  }catch(err){button.textContent=oldLabel;showToast('تعذر إعداد إشعارات الهاتف. '+(err.message||'تحقق من إعدادات المتصفح'));}
  finally{button.disabled=false;}
 });
 window.addEventListener('load',()=>{setTimeout(refresh,800);});
 window.addEventListener('pageshow',refresh);
})();
