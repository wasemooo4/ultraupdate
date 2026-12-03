
(function(){
'use strict';
const SERVER=window.location.origin;
const onServer=location.origin===SERVER;
if(!onServer){location.replace(SERVER+'/app');return;}
const cover=document.createElement('div');cover.id='ut-connection-cover';
cover.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#0b1120;color:#edf3ff;display:none;align-items:center;justify-content:center;padding:25px;font-family:Tahoma,Arial,sans-serif;text-align:center;overflow:auto';
cover.innerHTML='<form id="ut-login-form" style="max-width:420px;width:100%;background:#142138;padding:30px;border:1px solid #305268;border-radius:22px;box-shadow:0 18px 60px #0006"><img src="/app/assets/ultratech-login-logo.jpg" alt="ULTRA TECH" style="display:block;width:min(160px,55vw);height:auto;max-height:180px;object-fit:contain;margin:0 auto 24px;border-radius:12px"/><input id="ut-login-user" autocomplete="username" required placeholder="اسم المستخدم" style="display:block;box-sizing:border-box;width:100%;padding:15px;margin:10px 0;border:1px solid #43617c;border-radius:12px;background:#203750;color:white;font:inherit"><input id="ut-login-pass" type="password" autocomplete="current-password" required placeholder="كلمة المرور" style="display:block;box-sizing:border-box;width:100%;padding:15px;margin:10px 0;border:1px solid #43617c;border-radius:12px;background:#203750;color:white;font:inherit"><button id="ut-login-submit" type="submit" style="width:100%;padding:15px;margin-top:12px;border:0;border-radius:12px;background:#35d0ba;color:#071522;font:inherit;font-weight:bold">تسجيل الدخول</button><p id="ut-login-error" style="color:#ff9b9b;min-height:24px;margin:12px 0 0"></p></form>';
document.body.appendChild(cover);
const message=cover.querySelector('#ut-login-error');
function setMessage(s){message.textContent=s}
const loginForm=cover.querySelector('#ut-login-form');
const authLoading=document.createElement('div');
authLoading.id='ut-auth-loading';
authLoading.setAttribute('role','status');
authLoading.style.cssText='display:none;flex-direction:column;align-items:center;gap:18px;color:#dce9fa;font-size:14px';
authLoading.innerHTML='<span style="display:block;width:42px;height:42px;border:3px solid #31516a;border-top-color:#35d0ba;border-radius:50%;animation:utAuthSpin .8s linear infinite"></span><span>جاري تحميل المشاريع...</span>';
const authStyle=document.createElement('style');authStyle.textContent='@keyframes utAuthSpin{to{transform:rotate(360deg)}}';document.head.appendChild(authStyle);
cover.appendChild(authLoading);
function showAuthLoading(){cover.style.display='flex';loginForm.style.display='none';guestEntry.style.display='none';authLoading.style.display='flex';setMessage('');}
function showLogin(msg=''){document.documentElement.classList.add('ut-boot-ready');ready=false;authLoading.style.display='none';guestEntry.style.display='none';loginForm.style.display='block';cover.style.display='flex';setMessage(msg);const pass=cover.querySelector('#ut-login-pass');if(pass)pass.value='';}
let ready=false, loading=true, syncTimer=0, chain=Promise.resolve(), ws=null, retryTimer=0;
async function api(path,opts={}){const r=await fetch(path,{credentials:'same-origin',cache:'no-store',...opts});if(r.status===401){ready=false;throw Error('login required');}if(!r.ok)throw Error('HTTP '+r.status+' '+await r.text());return r.json();}
cover.querySelector('#ut-login-form').addEventListener('submit',async e=>{e.preventDefault();const btn=cover.querySelector('#ut-login-submit');btn.disabled=true;btn.textContent='جارٍ تسجيل الدخول...';setMessage('');try{const r=await fetch('/api/login',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:cover.querySelector('#ut-login-user').value,password:cover.querySelector('#ut-login-pass').value})});if(!r.ok)throw Error(r.status===401?'اسم المستخدم أو كلمة المرور غير صحيحة':'تعذر تسجيل الدخول');await r.json();await bootstrap();}catch(err){showLogin(err.message||'تعذر الاتصال بالسيرفر');}finally{btn.disabled=false;btn.textContent='تسجيل الدخول';}});

// QR-first guest entry: no guest session is created until a share code is accepted.
const guestButton=document.createElement('button');guestButton.type='button';
guestButton.id='ut-login-guest-qr';
guestButton.setAttribute('aria-label','الدخول كضيف عبر رمز QR');
guestButton.title='الدخول كضيف عبر QR أو رمز المشاركة';
guestButton.innerHTML='<svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="10" height="10" rx="1.5" stroke="currentColor" stroke-width="2.5"/><rect x="19.5" y="2.5" width="10" height="10" rx="1.5" stroke="currentColor" stroke-width="2.5"/><rect x="2.5" y="19.5" width="10" height="10" rx="1.5" stroke="currentColor" stroke-width="2.5"/><path d="M6 6h3v3H6zm17 0h3v3h-3zM6 23h3v3H6z" fill="currentColor"/><path d="M17 16h5v5h-5zm8 0h4m-4 4v4h4v5h-5m-7-5v5h5" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M13.5 16h2m.5-2v2" stroke="#74f6de" stroke-width="2"/></svg>';
guestButton.style.cssText='display:flex;align-items:center;justify-content:center;width:66px;height:58px;margin:14px auto 0;border:1px solid #42cbb9;border-radius:16px;background:linear-gradient(150deg,#173f4d,#102a3a);color:#76ead4;box-shadow:0 7px 20px #05121e99;cursor:pointer;touch-action:manipulation';
loginForm.appendChild(guestButton);
const guestEntry=document.createElement('section');
guestEntry.id='ut-login-guest-entry';guestEntry.hidden=true;
guestEntry.style.cssText='box-sizing:border-box;width:min(440px,100%);max-height:calc(100dvh - 30px);overflow:auto;padding:20px 16px;border-radius:20px;background:#102a3b;border:1px solid #31576b;color:#e8fbf7;box-shadow:0 18px 60px #0008;display:none;text-align:center';
guestEntry.innerHTML='<img src="/app/assets/ultratech-login-logo.jpg" alt="ULTRA TECH" style="display:block;width:96px;height:auto;max-height:110px;object-fit:contain;margin:0 auto 16px;border-radius:10px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px"><strong style="font-size:15px;color:#75ebd7">الدخول كضيف عبر QR</strong><button type="button" id="ut-login-guest-close" style="width:34px;height:34px;border-radius:10px;background:#203f51;border:1px solid #4e7182;color:#fff;font-size:22px;cursor:pointer" aria-label="إغلاق">×</button></div><input id="ut-login-guest-code" type="text" dir="ltr" autocomplete="off" spellcheck="false" placeholder="أدخل رمز مشاركة الضيف" aria-label="رمز مشاركة الضيف" style="width:100%;box-sizing:border-box;padding:13px;border:1px solid #426f7f;border-radius:12px;background:#1a3648;color:#fff;font:inherit;text-align:center"><button type="button" id="ut-login-guest-confirm" style="width:100%;padding:12px;margin-top:10px;border:0;border-radius:12px;background:#35d0ba;color:#071522;font:inherit;font-weight:bold;cursor:pointer">الدخول إلى المشروع</button><button type="button" id="ut-login-guest-empty" style="width:100%;padding:12px;margin-top:10px;border:1px solid #4b7282;border-radius:12px;background:#1c3c4e;color:#dffcf5;font:inherit;font-weight:bold;cursor:pointer">الدخول كضيف بدون رمز</button><p id="ut-login-guest-status" role="status" style="min-height:19px;font-size:12px;color:#ffc5b8;margin:10px 0 0"></p><div id="ut-login-guest-scanner"></div>';
cover.appendChild(guestEntry);
const guestCodeInput=guestEntry.querySelector('#ut-login-guest-code');
const guestConfirm=guestEntry.querySelector('#ut-login-guest-confirm');
const guestStatus=guestEntry.querySelector('#ut-login-guest-status');
const guestScanArea=guestEntry.querySelector('#ut-login-guest-scanner');
const guestClose=guestEntry.querySelector('#ut-login-guest-close');
const guestEmpty=guestEntry.querySelector('#ut-login-guest-empty');
function closeGuestEntry(){guestScanArea.replaceChildren();guestEntry.hidden=true;guestEntry.style.display='none';loginForm.style.display='block';guestStatus.textContent='';}
guestClose.addEventListener('click',closeGuestEntry);
guestEmpty.addEventListener('click',async()=>{
 if(guestEmpty.disabled)return;
 guestEmpty.disabled=true;guestConfirm.disabled=true;guestButton.disabled=true;
 guestStatus.textContent='جارٍ فتح وضع الضيف...';
 guestScanArea.replaceChildren();
 try{
  await api('/api/guest/start',jsonOpts('POST',{empty:true}));
  await bootstrap();
 }catch(error){guestStatus.textContent='تعذر الدخول كضيف؛ تحقق من الاتصال وحاول مجدداً.';console.error('Empty guest login failed',error);}
 finally{guestEmpty.disabled=false;guestConfirm.disabled=false;guestButton.disabled=false;}
});
async function submitGuestEntry(){
 if(guestConfirm.disabled)return;
 let code;try{code=utGuestCodeFromQr(guestCodeInput.value);}catch(err){guestStatus.textContent=err.message||'رمز المشاركة غير صالح';return;}
 guestConfirm.disabled=true;guestButton.disabled=true;guestStatus.textContent='جارٍ التحقق من رمز المشاركة...';
 // Stop camera before switching to the authenticated project screen.
 guestScanArea.replaceChildren();
 try{
  await api('/api/guest/start',{method:'POST'});
  const redeemed=await api('/api/guest/redeem',jsonOpts('POST',{code}));
  const hidden=utGuestHiddenIds();
  const id=redeemed?.project_id||redeemed?.projectId||redeemed?.id||redeemed?.project?.id;
  if(id!=null)hidden.delete(String(id));
  localStorage.setItem(utGuestHiddenKey,JSON.stringify([...hidden]));
  guestStatus.textContent='تم قبول الرمز، جارٍ فتح المشروع...';
  closeGuestEntry();
  await bootstrap();
 }catch(err){guestStatus.textContent='تعذر قبول رمز المشاركة. تأكد من صلاحيته وحاول مجدداً.';console.error('Guest QR login failed',err);}
 finally{guestConfirm.disabled=false;guestButton.disabled=false;}
}
guestConfirm.addEventListener('click',submitGuestEntry);
guestCodeInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitGuestEntry();}});
guestButton.addEventListener('click',()=>{
 guestEntry.hidden=false;guestEntry.style.display='block';loginForm.style.display='none';guestCodeInput.value='';guestStatus.textContent='';
 // Camera starts on the dedicated guest page; manual entry and empty guest mode remain available.
 utGuestStartScan(guestScanArea,guestCodeInput,guestConfirm);
});

const jsonOpts=(method,data)=>({method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
// Authenticated shared access never exposes the owner's hardware token.
const nativeFetch=window.fetch.bind(window);
window.fetch=function(input,options){
 try{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  const match=url.pathname.match(/^\/shared-([a-f0-9]{24})\/(get|update)\/(V\d+)$/i);
  if(match){
   const pid=match[1],mode=match[2],pin=match[3];
   if(mode==='get')return nativeFetch('/api/projects/'+pid+'/pins/'+pin,{credentials:'same-origin',cache:'no-store'});
   const value=url.searchParams.get('value')||'';
   return nativeFetch('/api/projects/'+pid+'/pins/'+pin,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({value})}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r;});
  }
  const status=url.pathname.match(/^\/shared-([a-f0-9]{24})\/isHardwareConnected$/i);
  if(status)return Promise.resolve(new Response('false',{status:200}));
 }catch(e){}
 return nativeFetch(input,options);
};
function sharedDesign(d,pid){
 const clone=JSON.parse(JSON.stringify(d));
 function visit(v){if(!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(visit);return;}
  for(const key of Object.keys(v)){if(['url','valueUrl','statusUrl','blynkToken','authToken','deviceToken','externalToken'].includes(key))delete v[key];else visit(v[key]);}
  if(v.virtualNumber!==undefined || v.type){delete v.externalToken;v.token='shared-'+pid;}
 }
 visit(clone);clone.token='shared-'+pid;return clone;
}
function permissionOf(id){return projects.find(p=>String(p.id)===String(id))?.utAccess||'owner';}
const originalSave=save;
let guestLayoutSyncTimer=0;
// Guest card coordinates are preferences for this browser, never project-design updates.
function utReadGuestCardLayout(){
 try{const data=JSON.parse(localStorage.getItem('ultra_guest_layout')||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{};}
 catch(error){console.warn('Guest card layout could not be read',error);return {};}
}
function originalGuestLayoutSave(){
 if(!document.body.classList.contains('ut-guest-session'))return;
 const guestCache=utReadGuestCardLayout();
 for(const p of projects){
  if(!p||!p.serverId)continue;
  guestCache[String(p.serverId)]={gridX:p.gridX,gridY:p.gridY,gridW:p.gridW,gridH:p.gridH};
 }
 try{localStorage.setItem('ultra_guest_layout',JSON.stringify(guestCache));}
 catch(error){console.warn('Guest layout storage unavailable',error);showToast('تعذر حفظ ترتيب البطاقات على هذا الجهاز');}
}
function applyGuestLayout(p,meta,index=0){
 const projectId=String(p.serverId||p.id);
 const own=utReadGuestCardLayout()[projectId];
 // Never inherit the owner's placement for a guest card. New cards start
 // at a candidate slot and the collision resolver places them in free space.
 const fallback={gridX:(index%2)*6,gridY:Math.floor(index/2)*4,gridW:6,gridH:4};
 const value=own&&typeof own==='object'?own:fallback;
 const w=Math.max(1,Math.min(12,Number(value.gridW)||6));
 const x=Math.max(0,Math.min(12-w,Number(value.gridX)||0));
 Object.assign(p,{gridX:x,gridY:Math.max(0,Number(value.gridY)||0),gridW:w,gridH:Math.max(2,Math.min(40,Number(value.gridH)||4))});
 return p;
}
// Share recipients have independent layout preferences, not the sender's design
// coordinates. Keep them separate by account and project ID on this device.
let utRecipientLayoutAccount='';
function utRecipientCardLayoutKey(){return 'ultra_recipient_card_layout_v1_'+utRecipientLayoutAccount;}
function utReadRecipientCardLayout(){
 if(!utRecipientLayoutAccount)return {};
 try{const data=JSON.parse(localStorage.getItem(utRecipientCardLayoutKey())||'{}');return data&&typeof data==='object'&&!Array.isArray(data)?data:{}}catch(_){return {};}
}
function utSaveRecipientCardLayout(){
 if(!utRecipientLayoutAccount||document.body.classList.contains('ut-guest-session'))return;
 const cache=utReadRecipientCardLayout();
 for(const p of projects){
  if(!p||p.utAccess==='owner'||!p.serverId)continue;
  cache[String(p.serverId)]={gridX:p.gridX,gridY:p.gridY,gridW:p.gridW,gridH:p.gridH};
 }
 try{localStorage.setItem(utRecipientCardLayoutKey(),JSON.stringify(cache));}catch(e){console.warn('Recipient card layout storage unavailable',e);}
}
function utRestoreRecipientCards(items){
 if(!utRecipientLayoutAccount||document.body.classList.contains('ut-guest-session'))return;
 const cache=utReadRecipientCardLayout();
 // Placed owners and previously customized cards must win over new shares.
 const placed=[];
 const ordered=[...items].sort((a,b)=>{
  const pa=a.utAccess==='owner'?0:Object.hasOwn(cache,String(a.serverId||a.id))?1:2;
  const pb=b.utAccess==='owner'?0:Object.hasOwn(cache,String(b.serverId||b.id))?1:2;
  return pa-pb;
 });
 for(const p of ordered){
  const id=String(p.serverId||p.id);
  const saved=p.utAccess==='owner'?null:cache[id];
  const coords=saved&&typeof saved==='object'?saved:null;
  let w=p.utAccess==='owner'?(Number(p.gridW)||6):(Number(coords?.gridW)||6);
  let h=p.utAccess==='owner'?(Number(p.gridH)||4):(Number(coords?.gridH)||4);
  w=Math.max(1,Math.min(12,Math.round(w)));
  h=Math.max(2,Math.min(40,Math.round(h)));
  let x=p.utAccess==='owner'?(Number(p.gridX)||0):(Number(coords?.gridX)||0);
  let y=p.utAccess==='owner'?(Number(p.gridY)||0):(Number(coords?.gridY)||0);
  x=Math.max(0,Math.min(12-w,Math.round(x)));y=Math.max(0,Math.round(y));
  if(!coords&&p.utAccess!=='owner'){x=0;y=0;}
  if(!gridPlacementFree(placed,p.id,x,y,w,h)){
   let found=false;
   for(let row=0;row<4000&&!found;row++)for(let col=0;col<=12-w;col++){
    if(gridPlacementFree(placed,p.id,col,row,w,h)){x=col;y=row;found=true;break;}
   }
   if(!found){x=0;y=4000+placed.length*41;}
  }
  Object.assign(p,{gridX:x,gridY:y,gridW:w,gridH:h});placed.push(p);
 }
 // Save only local recipient positions; never write sender design.
 const next={...cache};for(const p of items)if(p.utAccess!=='owner')next[String(p.serverId||p.id)]={gridX:p.gridX,gridY:p.gridY,gridW:p.gridW,gridH:p.gridH};
 try{localStorage.setItem(utRecipientCardLayoutKey(),JSON.stringify(next));}catch(_){}
}

// Only configuration belongs in the design JSON. Live readings/status must not
// invalidate a design signature or create a save loop.
const savedDesignSignatures=new Map();
let syncInFlight=false, refreshDeferred=false;
function cleanProject(p){
 const o=JSON.parse(JSON.stringify(p));
 for(const key of ['hardwareConnected','projectValue','projectMetricValues','utRevision','utAccess','utViewOnly','serverId'])delete o[key];
 function strip(v){
  if(!v||typeof v!=='object')return;
  if(Array.isArray(v)){v.forEach(strip);return;}
  if(v.type||v.virtualNumber!==undefined){
   for(const key of ['value','connected','updated','buttonState','ledState',
    'flowerHardwareConnected','lastRemoteValue','terminalLines','terminalText','flowerOpen'])delete v[key];
  }
  // Flower petals contain values as well as their configuration.
  if(Array.isArray(v.metrics))for(const metric of v.metrics){
   if(metric&&typeof metric==='object')for(const key of ['value','connected','updated'])delete metric[key];
  }
  for(const key of Object.keys(v))strip(v[key]);
 }
 strip(o);
 return o;
}
function designSignature(p){return JSON.stringify(cleanProject(p));}
function rememberServerDesigns(){
 savedDesignSignatures.clear();
 for(const p of projects)if(p.serverId&&p.utAccess!=='view'&&!p.utParentLinked)
  savedDesignSignatures.set(String(p.serverId),designSignature(p));
}
function hasPendingDesign(){
 if(syncTimer||syncInFlight)return true;
 return projects.some(p=>p.serverId&&p.utAccess!=='view'&&!p.utParentLinked&&!p.utViewOnly&&
  savedDesignSignatures.get(String(p.serverId))!==designSignature(p));
}
// Keep layout writes serialized and confirm the server revision before reporting success.
// Live pin updates never enter this queue: only changed design JSON is written.
function queueDesignSync(onlyProjectId=null){
 const task=chain.then(async()=>{
  // A fast save may arrive while the initial project refresh is still
  // hydrating. Wait briefly instead of rejecting an otherwise valid edit.
  if(loading){
   const deadline=Date.now()+6000;
   while(loading&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,100));
  }
  if(!ready||loading)throw Error('تعذرت مزامنة المشروع: لم يكتمل تحميل بيانات السيرفر. أعد فتح المشروع بعد اكتمال الاتصال.');
  syncInFlight=true;
  try{
   // A tab's displayed widgets and its persisted tab.widgets must be identical.
   const active=projects.find(p=>String(p.id)===String(activeProjectId));
   if(active&&active.utAccess!=='view'&&!active.utParentLinked&&!active.utViewOnly)syncActiveTab(active);
   for(const project of projects){
    if(!project.serverId||project.utAccess==='view'||project.utParentLinked||project.utViewOnly)continue;
    const id=String(project.serverId);
    if(onlyProjectId!==null&&id!==String(onlyProjectId))continue;
    const body=cleanProject(project),sig=JSON.stringify(body);
    if(savedDesignSignatures.get(id)===sig)continue;
    const response=await api('/api/projects/'+encodeURIComponent(id)+'/design',
     jsonOpts('PUT',{...(project.utAccess==='owner'?{name:project.name}:{}),design:body,revision:project.utRevision}));
    // Only an acknowledged server write advances the stored revision/signature.
    project.utRevision=response.revision;
    savedDesignSignatures.set(id,sig);
   }
  }finally{syncInFlight=false;}
 });
 // Keep the queue usable after a network failure; let explicit callers observe it.
 chain=task.catch(()=>{});
 return task.then(()=>{
  if(refreshDeferred&&!hasPendingDesign()){refreshDeferred=false;refreshFromServer();}
 });
}
window.utFlushDesignSync=async function(){if(typeof flushDesignSync!=='function')throw Error('sync unavailable');await flushDesignSync();};
window.utPersistNewSystemWidget=async function(project,item,afterSave){
 if(!project?.serverId||!ready||project.utAccess==='view')throw Error('صلاحية تعديل المشروع أو الاتصال بالسيرفر غير متاحة');
 const pid=String(project.serverId);
 // Commit pre-existing changes before making the new widget visible.
 await flushDesignSync(pid);
 const tab=Array.isArray(project.tabs)?project.tabs.find(t=>String(t.id)===String(project.activeTabId)):null;
 if(!Array.isArray(project.widgets))project.widgets=[];
 if(project.widgets.some(w=>String(w.id)===String(item.id)))throw Error('المؤشر موجود مسبقاً');
 project.widgets.push(item);
 if(tab)tab.widgets=project.widgets;
 originalSave();render();
 try{
  await flushDesignSync(pid);
  // A successful HTTP acknowledgement does not imply a different deployment path was updated.
  const live=await api('/api/projects/'+encodeURIComponent(pid));
  const design=live.design||{};
  const active=Array.isArray(design.tabs)?design.tabs.find(t=>String(t.id)===String(project.activeTabId)):null;
  const persisted=Array.isArray(active?.widgets)?active.widgets:design.widgets;
  if(!Array.isArray(persisted)||!persisted.some(w=>String(w.id)===String(item.id)))throw Error('السيرفر لم يُرجع المؤشر بعد الحفظ');
  if(typeof afterSave==='function')afterSave();
  return true;
 }catch(error){
  project.widgets=(project.widgets||[]).filter(w=>String(w.id)!==String(item.id));
  if(tab)tab.widgets=project.widgets;
  // Do not mark a failed save as successfully synchronized.
  savedDesignSignatures.delete(pid);
  originalSave();render();
  try{await flushDesignSync(pid);}catch(_){}
  throw error;
 }
};

window.utPauseProjectLayoutSync=function(){if(syncTimer){clearTimeout(syncTimer);syncTimer=0;}};
window.utFlushProjectLayout=async function(){
 if(!utProjectLayoutPending)return;
 try{
  await flushDesignSync();
  utProjectLayoutPending=false;
  showToast('تم حفظ ترتيب المشاريع وتأكيد استلام السيرفر');
 }catch(e){utProjectLayoutPending=true;designSyncError(e);}
};
function designSyncError(e){
 showToast(e.message&&e.message.includes('409')?
  'تعارض في إصدار المشروع؛ لم يُستبدل تعديلك. أعد المحاولة بعد التحقق من نسخة السيرفر.':
  'تعذر حفظ التصميم على السيرفر؛ التعديلات محفوظة محلياً فقط');
 console.error('ULTRA TECH design save failed',e);
}
function scheduleSync(){
 if(!ready||loading)return;
 const dirty=projects.some(p=>p.serverId&&p.utAccess!=='view'&&!p.utParentLinked&&!p.utViewOnly&&
  savedDesignSignatures.get(String(p.serverId))!==designSignature(p));
 if(!dirty||syncTimer)return;
 syncTimer=setTimeout(()=>{
  syncTimer=0;
  queueDesignSync().catch(designSyncError);
 },600);
}
async function flushDesignSync(onlyProjectId=null){
 if(syncTimer){clearTimeout(syncTimer);syncTimer=0;}
 const pendingForTarget=()=>onlyProjectId===null?hasPendingDesign():projects.some(p=>
  p.serverId&&String(p.serverId)===String(onlyProjectId)&&p.utAccess!=='view'&&!p.utViewOnly&&
  savedDesignSignatures.get(String(p.serverId))!==designSignature(p));
 await queueDesignSync(onlyProjectId);
 // Changes made while the first request was in progress need another acknowledgement.
 if(pendingForTarget())await queueDesignSync(onlyProjectId);
 if(pendingForTarget())throw Error('project layout is still pending server confirmation');
 // Targeted saves must not suppress pending edits in other projects.
 if(onlyProjectId!==null)scheduleSync();
}
save=function(){
 if(document.body.classList.contains('ut-guest-session')&&activeProjectId===null){originalGuestLayoutSave();originalSave();return;}
 if(ready&&activeProjectId!==null&&(permissionOf(activeProjectId)==='view'||window.utCurrentProjectViewingOnly?.())){originalSave();return;}
 originalSave();if(projectLayoutMode&&activeProjectId===null){
  // Card placement of a recipient's shared project is local to this account.
  // The owner project is still allowed to use the existing server sync path.
  utSaveRecipientCardLayout();
  if(projects.some(p=>p.utAccess==='owner'))utProjectLayoutPending=true;
  return;
 }scheduleSync();
};

// A widget deletion is transactional: keep the displayed card and all its
// JSON settings until Ubuntu confirms that the new design was durably saved.
const pendingWidgetDeletes=new Set();
window.deleteWidget=async function(id){
 const project=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!project||pendingWidgetDeletes.has(String(id)))return;
 if(!ready||!project.serverId||project.utAccess==='view'){
  showToast('يتطلب حذف المؤشر اتصالاً بالسيرفر وصلاحية التعديل');return;
 }
 // Capture the tab that owns the pressed delete button. An asynchronous
 // confirmation, queued save or HTTP response may arrive after a tab switch.
 const targetTabId=String(project.activeTabId);
 const key=String(id);
 if(!(project.widgets||[]).some(w=>String(w.id)===key))return;
 if(!await utConfirmDelete('هل تريد حذف هذا المؤشر نهائياً؟'))return;
 if(String(activeProjectId)!==String(project.id)||String(project.activeTabId)!==targetTabId){
  showToast('تغيّر التبويب أثناء تأكيد الحذف؛ حاول مرة أخرى');return;
 }
 pendingWidgetDeletes.add(key);
 try{
  // Flush pending edits before preparing the transaction, avoiding stale
  // revision numbers and preserving unrelated widget modifications.
  await flushDesignSync(String(project.serverId));
  if(!ready)throw Error('connection unavailable');
  if(String(activeProjectId)!==String(project.id)||String(project.activeTabId)!==targetTabId)
   throw Error('تغيّر التبويب أثناء التحضير للحذف؛ أعد المحاولة');
  syncActiveTab(project);
  const before=designSignature(project);
  const proposed=cleanProject(project);
  const remove=list=>Array.isArray(list)?list.filter(w=>String(w.id)!==key):list;
  const target=Array.isArray(proposed.tabs)?proposed.tabs.find(t=>String(t.id)===targetTabId):null;
  if(!target||!Array.isArray(target.widgets))throw Error('تعذر العثور على التبويب المطلوب');
  if(target.widgets.filter(w=>String(w.id)===key).length!==1)
   throw Error('المؤشر غير موجود أو له معرّف مكرر في التبويب');
  target.widgets=remove(target.widgets);
  // The top-level widgets mirror the active tab in this design format.
  proposed.widgets=target.widgets;
  const operation=chain.then(async()=>{
   if(designSignature(project)!==before)throw Error('تغيّر التصميم أثناء الحذف؛ أعد المحاولة');
   const response=await api('/api/projects/'+encodeURIComponent(project.serverId)+'/design',
    jsonOpts('PUT',{...(project.utAccess==='owner'?{name:project.name}:{}),design:proposed,revision:project.utRevision}));
   // The server has confirmed the deletion. Apply it to the ORIGINAL tab,
   // never to whichever tab happens to be visible after the HTTP request.
   project.utRevision=response.revision;
   const originalTab=project.tabs?.find(t=>String(t.id)===targetTabId);
   if(originalTab)originalTab.widgets=remove(originalTab.widgets);
   if(String(project.activeTabId)===targetTabId)project.widgets=remove(project.widgets);
   savedDesignSignatures.set(String(project.serverId),JSON.stringify(proposed));
   clearTimeout(refreshTimers[key]);delete refreshTimers[key];
   originalSave();render();scheduleSync();
   showToast('تم حذف المؤشر وحفظ التغيير على السيرفر');
  });
  chain=operation.catch(()=>{});
  await operation;
 }catch(error){
  console.error('ULTRA TECH widget delete failed',error);
  showToast('تعذر حذف المؤشر من السيرفر: '+(error?.message||'خطأ غير معروف').slice(0,150));
 }finally{pendingWidgetDeletes.delete(key);}
};

// Deleting a folder releases its children in the same server-acknowledged transaction.
const utOriginalDeleteWidget=window.deleteWidget;
window.deleteWidget=async function(id){
 const p=utFolderProject(),folder=p?.widgets?.find(w=>w.type==='folder'&&String(w.id)===String(id));
 if(!folder)return utOriginalDeleteWidget.apply(this,arguments);
 if(!ready||!p.serverId||p.utAccess==='view'||p.utParentLinked){showToast('يتطلب حذف المجلد اتصالاً بالسيرفر وصلاحية التعديل');return;}
 const tabId=String(p.activeTabId),key=String(id);
 if(!await utConfirmDelete('حذف المجلد «'+(folder.title||'مجلد')+'»؟ ستعود المؤشرات الموجودة داخله إلى صفحة المشروع دون حذفها.'))return;
 try{
  await flushDesignSync(String(p.serverId));
  if(String(activeProjectId)!==String(p.id)||String(p.activeTabId)!==tabId)throw Error('تغيّر المشروع أو التبويب');
  syncActiveTab(p);
  const before=designSignature(p),proposed=cleanProject(p);
  const tab=proposed.tabs?.find(t=>String(t.id)===tabId);
  if(!tab||!Array.isArray(tab.widgets))throw Error('تعذر تحديد التبويب');
  tab.widgets=tab.widgets.filter(w=>String(w.id)!==key);
  for(const w of tab.widgets)if(String(w.folderId)===key)delete w.folderId;
  proposed.widgets=tab.widgets;
  const transaction=chain.then(async()=>{
   if(designSignature(p)!==before)throw Error('تغيّر التصميم أثناء تأكيد الحذف');
   const result=await api('/api/projects/'+encodeURIComponent(p.serverId)+'/design',jsonOpts('PUT',{...(p.utAccess==='owner'?{name:p.name}:{}),design:proposed,revision:p.utRevision}));
   p.utRevision=result.revision;
   const real=p.tabs?.find(t=>String(t.id)===tabId);
   if(real){real.widgets=real.widgets.filter(w=>String(w.id)!==key);for(const w of real.widgets)if(String(w.folderId)===key)delete w.folderId;}
   if(String(p.activeTabId)===tabId)p.widgets=real?.widgets||p.widgets.filter(w=>String(w.id)!==key);
   savedDesignSignatures.set(String(p.serverId),JSON.stringify(proposed));
   utCloseFolder();originalSave();render();scheduleSync();
   showToast('تم حذف المجلد وإعادة المؤشرات إلى المشروع');
  });
  chain=transaction.catch(()=>{});
  await transaction;
 }catch(error){console.error('ULTRA TECH folder delete',error);showToast('تعذر حذف المجلد: '+(error.message||'خطأ غير معروف'));}
};

// Dedicated ULTRA TECH name dialog; never use a native browser prompt for project duplication.
function utPromptDuplicateName(defaultName){
 return new Promise(resolve=>{
  const mask=document.createElement('div');mask.className='ut-confirm-mask';
  mask.innerHTML='<div class="ut-confirm-panel" role="dialog" aria-modal="true" aria-labelledby="ut-duplicate-heading"><div class="ut-confirm-emblem" style="background:#123f40;color:#7ff3df;border-color:#36796f">▣</div><h2 id="ut-duplicate-heading" class="ut-confirm-heading">نسخ المشروع</h2><p class="ut-confirm-message">سيتم إنشاء مشروع مستقل بنفس المؤشرات وإعدادات المصادر الخارجية، مع توكن ULTRA TECH جديد.</p><input class="ut-duplicate-name" type="text" maxlength="100" aria-label="اسم المشروع الجديد" style="width:100%;margin-bottom:17px;background:#0c1b2c;border:1px solid #45677f;border-radius:11px;color:white;padding:12px;text-align:right;direction:auto;font-size:14px"><div class="ut-confirm-buttons"><button type="button" class="ut-confirm-yes" style="background:#238b7e;border-color:#46ccbb">متابعة</button><button type="button" class="ut-confirm-no">إلغاء</button></div></div>';
  const field=mask.querySelector('input');field.value=defaultName;
  const done=result=>{document.removeEventListener('keydown',onKey,true);mask.remove();resolve(result);};
  const onKey=e=>{if(e.key==='Escape'){e.preventDefault();done(null);}else if(e.key==='Enter'&&document.activeElement===field){e.preventDefault();done(field.value.trim());}};
  mask.querySelector('.ut-confirm-yes').onclick=()=>done(field.value.trim());
  mask.querySelector('.ut-confirm-no').onclick=()=>done(null);
  mask.addEventListener('click',e=>{if(e.target===mask)done(null)});
  document.addEventListener('keydown',onKey,true);document.body.appendChild(mask);field.focus();field.select();
 });
}
window.utDuplicateProject=async function(id){
 if(!ready){showToast('يتطلب النسخ اتصالاً بالسيرفر');return;}
 const p=projects.find(x=>String(x.id)===String(id));
 if(!p||p.utAccess!=='owner'){showToast('نسخ المشروع الكامل متاح للمالك فقط');return;}
 const name=await utPromptDuplicateName(p.name+' - نسخة');
 if(name===null)return;
 if(!name.trim()){showToast('يرجى إدخال اسم النسخة');return;}
 if(!await utConfirmDelete('إنشاء نسخة كاملة من «'+p.name+'»؟\nستُنسخ إعدادات المؤشرات والتبويبات والتوكنات الخارجية كما هي، وقد تتصل النسخة بالأجهزة نفسها. سيتولد توكن ULTRA TECH جديد.'))return;
 try{
  // Commit pending edits to the original first, then clone the durable server version.
  await flushDesignSync();
  const meta=await api('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/duplicate',jsonOpts('POST',{name:name.trim()}));
  const payload=await api('/api/projects/'+encodeURIComponent(meta.id));
  const item={...payload.design,id:meta.id,serverId:meta.id,name:meta.name,token:meta.token,utAccess:'owner',utRevision:meta.revision};
  item.widgets=Array.isArray(item.widgets)?item.widgets:[];
  item.tabs=Array.isArray(item.tabs)?item.tabs:[];
  // The duplicate is a NEW card; do not inherit its source card coordinates.
  Object.assign(item,utFirstAvailableProjectSlot());
  projects.push(item);originalSave();rememberServerDesigns();render();
  showToast('تم نسخ المشروع وحفظه على السيرفر بتوكن جديد');
 }catch(e){console.error('ULTRA TECH project duplication failed',e);showToast('تعذر إنشاء النسخة؛ لم يتم تغيير المشروع الأصلي');}
};
window.utCopyToken=async function(id){const p=projects.find(x=>String(x.id)===String(id));if(!p||!p.token||p.utAccess!=='owner'){showToast('التوكن متاح للمالك فقط');return;}try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(p.token);}else{const ta=document.createElement('textarea');ta.value=p.token;document.body.appendChild(ta);ta.select();if(!document.execCommand('copy'))throw Error('copy');ta.remove();}showToast('تم نسخ التوكن');}catch(e){utPrompt('انسخ التوكن:',p.token,{readOnly:true,confirmLabel:'إغلاق',noCancel:true});}};
// Server-authoritative hardware token: never overwrite p.token through advanced monitor settings.
function utSetProjectHardwareToken(p){
 const section=document.getElementById('utHardwareTokenSection');
 const token=document.getElementById('utHardwareTokenValue');
 const serverId=p?.serverId||p?.id;
 const owner=!!(p && p.utAccess==='owner' && serverId);
 section.hidden=!owner;
 // Distinguish an owner with a missing token snapshot from a user without rights.
 token.value=owner?String(p.token||''):'';
 token.placeholder=owner&&!p.token?'جارٍ استرجاع التوكين…':'';
 section.dataset.projectId=owner?String(serverId):'';
 const change=document.getElementById('utRotateHardwareToken');
 if(change)change.disabled=!owner||!p.token;
 // Refresh only the missing owner token from the authorized project listing.
 if(owner&&!p.token&&ready){
  api('/api/projects').then(items=>{
   if(!Array.isArray(items))return;
   const info=items.find(item=>String(item.id)===String(serverId)&&item.access==='owner');
   if(!info?.token)return;
   p.token=info.token;
   if(section.dataset.projectId===String(serverId)&&document.getElementById('projectEditor')?.open){
    token.value=String(info.token);token.placeholder='';if(change)change.disabled=false;
   }
  }).catch(error=>console.warn('ULTRA TECH owner token refresh unavailable',error));
 }
}
// Share the owner-only token renderer with the project-card editor in the preceding script.
// Without this export the editor throws ReferenceError and silently falls back
// to an incomplete editor, hiding both the token and its rotate button.
window.utSetProjectHardwareToken=utSetProjectHardwareToken;
let utTokenRotationBusy=false;
function utTokenRotationConfirm(name){
 return new Promise(resolve=>{
  const mask=document.createElement('div');mask.className='ut-confirm-mask';
  mask.innerHTML='<div class="ut-confirm-panel" role="alertdialog" aria-modal="true" aria-labelledby="ut-token-confirm-heading"><div class="ut-confirm-emblem" aria-hidden="true" style="color:#fbbf88;border-color:#b77b49">!</div><h2 id="ut-token-confirm-heading" class="ut-confirm-heading">تغيير توكين المشروع</h2><p class="ut-rotate-token-warning"></p><div class="ut-confirm-buttons"><button class="ut-confirm-yes" type="button" style="background:#217f78;border-color:#35d0ba">تأكيد التغيير</button><button class="ut-confirm-no" type="button">إلغاء</button></div></div>';
  mask.querySelector('.ut-rotate-token-warning').textContent='سيتم إنشاء توكين جديد للمشروع «'+name+'» وإبطال القديم فوراً. ستنقطع أجهزة ESP والروابط القديمة حتى تحديثها بالتوكين الجديد. لا يمكن التراجع عن التغيير. هل تريد المتابعة؟';
  const yes=mask.querySelector('.ut-confirm-yes'),no=mask.querySelector('.ut-confirm-no');
  const finish=ok=>{document.removeEventListener('keydown',onKey,true);mask.remove();resolve(ok)};
  const onKey=e=>{if(e.key==='Escape'){e.preventDefault();finish(false)}};
  yes.onclick=()=>finish(true);no.onclick=()=>finish(false);
  mask.onclick=e=>{if(e.target===mask)finish(false)};
  document.addEventListener('keydown',onKey,true);(document.getElementById('projectEditor')?.open?document.getElementById('projectEditor'):document.body).appendChild(mask);no.focus();
 });
}
document.getElementById('utRotateHardwareToken').addEventListener('click',async()=>{
 if(utTokenRotationBusy)return; if(!ready){showToast('يتطلب تغيير التوكين اتصالاً بالسيرفر');return;}
 const section=document.getElementById('utHardwareTokenSection');
 const id=section.dataset.projectId;
 const p=projects.find(x=>String(x.serverId||x.id)===String(id));
 if(!p||p.utAccess!=='owner'){showToast('تغيير التوكين متاح لمالك المشروع فقط');return;}
 if(p.utViewOnly||p.view_only){showToast('أوقف وضع المشاهدة قبل تغيير التوكين');return;}
 if(!await utTokenRotationConfirm(p.name))return;
 const button=document.getElementById('utRotateHardwareToken');
 utTokenRotationBusy=true;button.disabled=true;
 try{
  // Finish pending design writes before rotating credentials, avoiding stale revision conflicts.
  await flushDesignSync(p.serverId||p.id);
  const result=await api('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/rotate-token',
    jsonOpts('POST',{confirm:true}));
  if(!result||!result.token)throw Error('missing token in server response');
  const old=p.token;p.token=result.token;p.utRevision=result.revision??p.utRevision;
  // Mirror the backend replacement for internal ULTRA TECH credentials only.
  function updateLocalDeviceTokens(item){
   if(!item||typeof item!=='object')return;
   if(Array.isArray(item)){item.forEach(updateLocalDeviceTokens);return;}
   if((item.dataSource??item.source??'ultra')!=='other'){
    for(const key of ['token','projectMonitorToken'])if(item[key]===old)item[key]=result.token;
    if(item.externalToken===old)item.externalToken=result.token;
   }
   Object.values(item).forEach(updateLocalDeviceTokens);
  }
  updateLocalDeviceTokens(p);
  // The server already committed this design atomically with the token rotation.
  savedDesignSignatures.set(String(p.serverId||p.id),designSignature(p));
  p.hardwareConnected=false;
  document.getElementById('utHardwareTokenValue').value=result.token;
  originalSave();render();
  showToast('تم تغيير التوكين. حدّث أجهزة ESP وروابط API بالتوكين الجديد');
 }catch(error){console.error('ULTRA TECH token rotation failed',error);showToast('تعذر تغيير التوكين؛ تحقق من اتصال السيرفر وأعد فتح إعدادات المشروع');}
 finally{utTokenRotationBusy=false;button.disabled=false;}
});
// Capture create event before legacy local-only handler.
let utProjectSaveBusy=false;
projectForm.addEventListener('submit',async function(ev){
 if(!ready)return;
 ev.preventDefault();ev.stopImmediatePropagation();
 if(utProjectSaveBusy)return;
 const id=document.getElementById('projectId').value,name=document.getElementById('projectName').value.trim();if(!name)return;
 const submitButton=projectForm.querySelector('button[type="submit"]');
 utProjectSaveBusy=true;
 if(submitButton){submitButton.disabled=true;submitButton.textContent='جارٍ حفظ المشروع...';}
 try{
 if(id){const p=projects.find(x=>String(x.id)===String(id));if(!p)return;if(p.utAccess!=='owner'){showToast('لا يمكن تعديل تصميم مشروع مشترك');return;}p.name=name;try{utApplyProjectAdvanced(p);}catch(error){showToast(error.message);return;}save();}
 else{
 const meta=await api('/api/projects',jsonOpts('POST',{name}));
 const tab={id:'tab-home-'+Date.now(),name:'الرئيسية',widgets:[],layoutColumns:3,rowColumns:[],rowHeights:[],layoutScale:1,gridLayoutEnabled:true};
 const p={id:meta.id,serverId:meta.id,name:meta.name,token:meta.token,widgets:[],tabs:[tab],tabsWidget:false,activeTabId:tab.id,layoutColumns:3,rowColumns:[],rowHeights:[],layoutScale:1,...utFirstAvailableProjectSlot()};
 try{utApplyProjectAdvanced(p);}catch(error){showToast(error.message);return;}projects.push(p);save();
 }
 const savedId=id||projects[projects.length-1]?.serverId;
 await flushDesignSync(savedId||null);
 projectEditor.close();render();utWatchedProject='@initial';utSyncProjectWatch();utRefreshCurrentSystemState();
 if(id){api('/api/projects/'+encodeURIComponent(id)).then(payload=>{const p=projects.find(x=>String(x.id)===String(id));if(p&&payload?.values)applyProjectSnapshot(p,payload.values);utWatchedProject='@initial';utSyncProjectWatch();}).catch(console.warn);}
 showToast('تم حفظ المشروع على السيرفر');
 }catch(e){showToast('تعذر تأكيد حفظ إعدادات المشروع على السيرفر؛ احتفظنا بالتعديلات محلياً للمراجعة');console.error(e);}
 finally{utProjectSaveBusy=false;if(submitButton){submitButton.disabled=false;submitButton.textContent='حفظ المشروع';}}
 },true);
const oldDelete=window.deleteProject;
window.deleteProject=async function(id){if(!ready)return oldDelete(id);const p=projects.find(x=>String(x.id)===String(id));if(p?.utAccess&&p.utAccess!=='owner'){
 if(!projectLayoutMode){showToast('فعّل ترتيب المشاريع أولاً لمغادرة المشروع');return;}
 if(!await utConfirmDelete('مغادرة المشروع المشترك «'+p.name+'»؟\nسيتم إنهاء مشاركتك دون حذف مشروع المالك.'))return;
 try{await api('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/leave',{method:'POST'});projects=projects.filter(x=>String(x.id)!==String(id));originalSave();render();showToast('تمت مغادرة المشروع وإلغاء مشاركتك');}
 catch(error){console.error('Leave project failed',error);showToast('تعذرت مغادرة المشروع');}
 return;
}if(!p||!await utConfirmDelete('حذف المشروع «'+p.name+'» من السيرفر؟'))return;try{await api('/api/projects/'+encodeURIComponent(p.serverId||p.id),{method:'DELETE'});projects=projects.filter(x=>String(x.id)!==String(id));originalSave();render();}catch(e){showToast('تعذر حذف المشروع');}};
const utMenuActionStyle='display:flex;width:100%;align-items:center;gap:10px;text-align:right;padding:12px;border-radius:9px;background:transparent;color:#e7f0ff;border:1px solid transparent;margin:0;font-size:13px;font-weight:500';
const logout=document.createElement('button');logout.id='utLogoutBtn';logout.type='button';logout.textContent='تسجيل الخروج';logout.style.cssText='display:flex;width:100%;align-items:center;gap:10px;text-align:right;padding:12px;border-radius:9px;background:#7f2029;color:#fff;border:1px solid #db5261;margin:8px 0;font-size:13px;font-weight:700';
const menu=document.getElementById('toolsMenu');if(menu)menu.prepend(logout);
logout.addEventListener('click',async()=>{closeToolsMenu();const confirmed=await window.utConfirm('هل تريد تسجيل الخروج من حسابك في ULTRA TECH؟',{title:'تأكيد تسجيل الخروج',confirmLabel:'تسجيل الخروج',cancelLabel:'إلغاء',danger:true});if(!confirmed)return;try{await window.utPushDisable?.();}catch(_){}try{await api('/api/logout',{method:'POST'});}catch(e){}projects=[];activeProjectId=null;activeTabId=null;render();showLogin('تم تسجيل الخروج');});
// Incremental remote-design reconciliation: preserve live widget DOM (including SVG
// animations, inputs and terminal scroll) instead of calling render() on every
// WebSocket design event. This path never queues a design write back to Ubuntu.
const utRuntimeWidgetFields=['value','connected','updated','readError','buttonState','ledState',
 'flowerHardwareConnected','lastRemoteValue','terminalLines','terminalText','flowerOpen'];
function utWidgetVisualSignature(w){
 const data=JSON.parse(JSON.stringify(w));
 for(const key of [...utRuntimeWidgetFields,'gridX','gridY','gridW','gridH','slot'])delete data[key];
 if(Array.isArray(data.metrics))for(const metric of data.metrics){
  if(metric&&typeof metric==='object')for(const key of ['value','connected','updated','readError'])delete metric[key];
 }
 return JSON.stringify(data);
}
function utKeepRuntimeWidget(oldWidget,newWidget){
 if(!oldWidget||oldWidget.type!==newWidget.type)return;
 for(const field of utRuntimeWidgetFields){
  if(Object.prototype.hasOwnProperty.call(oldWidget,field))newWidget[field]=oldWidget[field];
 }
 if(Array.isArray(newWidget.metrics)&&Array.isArray(oldWidget.metrics)){
  for(let i=0;i<newWidget.metrics.length;i++){
   const next=newWidget.metrics[i];
   const prior=oldWidget.metrics.find(m=>String(m.virtualNumber)===String(next.virtualNumber));
   if(prior)for(const key of ['value','connected','updated','readError']){
    if(Object.prototype.hasOwnProperty.call(prior,key))next[key]=prior[key];
   }
  }
 }
}
function utReconcileRemoteProject(oldProject,newProject){
 if(!oldProject||!newProject||String(oldProject.id)!==String(newProject.id))return false;
 if(!Array.isArray(newProject.tabs)||!newProject.tabs.length)return false;
 const currentTabId=String(oldProject.activeTabId||oldProject.tabs?.[0]?.id||'');
 if(!newProject.tabs.some(t=>String(t.id)===currentTabId))return false;
 // A local arrange/edit is handled by the existing pending-write queue, never here.
 if(sortMode||hasPendingDesign())return false;
 const oldTabs=new Map((oldProject.tabs||[]).map(t=>[String(t.id),t]));
 const previousCards=new Map(Array.from(widgetGrid.querySelectorAll('.widget-card'))
  .map(card=>[String(card.dataset.utTabOwner||currentTabId)+'|'+String(card.dataset.widgetId),card]));
 const changed=[];
 for(const nextTab of newProject.tabs){
  const priorTab=oldTabs.get(String(nextTab.id));
  const oldWidgets=new Map((priorTab?.widgets||[]).map(w=>[String(w.id),w]));
  for(const w of (nextTab.widgets||[])){
   const old=oldWidgets.get(String(w.id));
   if(old&&old.type===w.type){
    const visualChange=utWidgetVisualSignature(old)!==utWidgetVisualSignature(w);
    utKeepRuntimeWidget(old,w);
    changed.push({tab:String(nextTab.id),widget:w,visualChange});
   }else changed.push({tab:String(nextTab.id),widget:w,visualChange:true});
  }
 }
 const selected=newProject.tabs.find(t=>String(t.id)===currentTabId);
 newProject.activeTabId=selected.id;
 newProject.widgets=selected.widgets||[];
 newProject.layoutColumns=selected.layoutColumns||3;
 newProject.rowColumns=selected.rowColumns||[];
 newProject.rowHeights=selected.rowHeights||[];
 newProject.layoutScale=selected.layoutScale||1;
 newProject.gridResolution=selected.gridResolution||12;
 newProject.gridLayoutEnabled=true;
 // Geometry changes are applied in place, without disconnecting an SVG or input.
 const allIds=new Set();
 for(const tab of newProject.tabs)for(const w of (tab.widgets||[]))allIds.add(String(tab.id)+'|'+String(w.id));
 for(const [key,card] of previousCards)if(!allIds.has(key))card.remove();
 const scale=Math.max(.25,Math.min(1.4,Number(newProject.layoutScale)||1));
 widgetGrid.style.setProperty('--layout-scale',String(scale));
 for(const tab of newProject.tabs){
  const tabId=String(tab.id);
  for(const w of (tab.widgets||[])){
   const key=tabId+'|'+String(w.id);
   let card=previousCards.get(key);
   const entry=changed.find(c=>c.tab===tabId&&String(c.widget.id)===String(w.id));
   const changedVisual=entry?.visualChange||!card;
   if(changedVisual){
    // Recreate only this particular widget when its configuration actually changed.
    const tmp=document.createElement('div');tmp.innerHTML=gridWidgetMarkup(w);
    const replacement=tmp.firstElementChild;
    if(!replacement)return false;
    replacement.dataset.utTabOwner=tabId;
    replacement.hidden=tabId!==currentTabId;
    if(card)card.replaceWith(replacement);
    else widgetGrid.appendChild(replacement);
    card=replacement;
   }
   const x=Math.max(0,Math.min(11,Number(w.gridX)||0));
   const y=Math.max(0,Number(w.gridY)||0);
   const gw=Math.max(1,Math.min(12-x,Number(w.gridW)||4));
   const gh=Math.max(1,Math.min(40,Number(w.gridH)||4));
   card.style.gridColumn=`${x+1} / span ${gw}`;
   card.style.gridRow=`${y+1} / span ${gh}`;
   card.dataset.gridSize=`${gw}×${gh}`;
   card.dataset.slot=String(Number(w.slot)||0);
   card.dataset.utTabOwner=tabId;
   card.hidden=tabId!==currentTabId;
   const base=Number(card.dataset.baseGridScale)||Number.parseFloat(card.style.getPropertyValue('--grid-scale'))||1;
   card.dataset.baseGridScale=String(base);
   card.style.setProperty('--grid-scale',String(base));
  }
 }
 // Empty-state is a structural exception; no existing widget is destroyed.
 for(const node of Array.from(widgetGrid.querySelectorAll('.empty')))node.remove();
 if(!newProject.widgets.length){
  const empty=document.createElement('div');empty.className='empty';empty.dataset.utTabOwner=currentTabId;
  empty.textContent='لا توجد مؤشرات في هذا المشروع بعد. فعّل وضع ترتيب المؤشرات ثم اضغط زر + لإضافة أول مؤشر.';
  widgetGrid.appendChild(empty);
 }
 // Leave tab buttons in place for ordinary widget moves/resizes as well.
 const tabLabels=tabs=>JSON.stringify((tabs||[]).map(t=>[String(t.id),String(t.name)]));
 if(tabLabels(oldProject.tabs)!==tabLabels(newProject.tabs))renderProjectTabs(newProject,false);
 document.getElementById('sectionTitle').textContent=newProject.name;
 document.getElementById('layoutScale').value=String(Math.round(scale*100));
 document.getElementById('layoutScaleValue').textContent=Math.round(scale*100)+'%';
 // Updating values never requires reconstructing the card.
 for(const w of newProject.widgets)updateCard(w);
 if(changed.some(c=>c.visualChange&&c.widget.type==='flower'))fitFlowerIndicators();
 return true;
}
// A design notification can arrive while another HTTP refresh is still running.
// Keep a monotonically increasing request generation, and always perform a
// trailing refresh if anything changed during the earlier one. Never drop it
// merely because `loading` is temporarily true.
// Guard against an older HTTP snapshot overwriting a newer live WebSocket pin.
let utLivePinSerial=0;
const utLivePins=new Map();
function utLivePinKey(projectId,pin){return String(projectId)+'|'+String(pin).toUpperCase();}
function utRememberLivePin(projectId,pin,value){
 utLivePins.set(utLivePinKey(projectId,pin),{projectId:String(projectId),pin:String(pin),value,serial:++utLivePinSerial});
}
function utMergeSnapshotValues(project,values,fetchSerial){
 if(!project||!values||typeof values!=='object')return;
 for(const [pin,value] of Object.entries(values)){
  const latest=utLivePins.get(utLivePinKey(project.serverId||project.id,pin));
  if(!latest||latest.serial<=fetchSerial)applyProjectPin(project,pin,value);
 }
}
function utReplayLivePinsAfter(project,fetchSerial){
 if(!project)return;
 const projectId=String(project.serverId||project.id);
 for(const entry of utLivePins.values())if(entry.projectId===projectId&&entry.serial>fetchSerial){
  applyProjectPin(project,entry.pin,entry.value);
 }
}
let refreshTimer=0, utRefreshRequested=0, utRefreshCompleted=0, utRefreshRunning=false;
function refreshFromServer(){
 utRefreshRequested++;
 utScheduleRemoteRefresh();
}
function utScheduleRemoteRefresh(){
 if(!ready)return;
 if(hasPendingDesign()||sortMode||projectLayoutMode||utProjectLayoutPending){refreshDeferred=true;return;}
 if(utRefreshRunning)return; // The finally block will handle newer generations.
 clearTimeout(refreshTimer);
 refreshTimer=setTimeout(async()=>{
  refreshTimer=0;
  if(!ready)return;
  if(hasPendingDesign()||sortMode||projectLayoutMode||utProjectLayoutPending){refreshDeferred=true;return;}
  if(utRefreshRunning)return;
  if(loading){ // Another loader owns the page; retry without losing the event.
   refreshTimer=setTimeout(utScheduleRemoteRefresh,300);
   return;
  }
  const currentGeneration=utRefreshRequested;
  const fetchPinSerial=utLivePinSerial;
  const fetchedPinValues=new Map();
  utRefreshRunning=true;
  try{
   loading=true;
   const list=await api('/api/projects'),loaded=[];
   for(const m of list){
    const item=await api('/api/projects/'+encodeURIComponent(m.id));
    fetchedPinValues.set(String(m.id),item.values);
    const d=m.access==='owner'?item.design:sharedDesign(item.design,m.id);
    const p={...d,id:m.id,serverId:m.id,name:m.name,
      token:m.access==='owner'?m.token:'shared-'+m.id,
      utAccess:m.access||'owner',utViewOnly:!!m.view_only,utParentLinked:!!m.parent,utRevision:m.revision, ...((m.guest_layout&&document.body.classList.contains('ut-guest-session'))?m.guest_layout:{})};
    applyProjectSnapshot(p,item.values);utRestoreTerminalScreens(p);loaded.push(p);
   }
   // If an edit started during the fetch, do not overwrite it.
   if(hasPendingDesign()||sortMode||projectLayoutMode||utProjectLayoutPending){refreshDeferred=true;return;}
   // Reapply this guest's local card layout on *every* server refresh. Shared
   // project design must never replace the guest's own card positions.
   if(document.body.classList.contains('ut-guest-session')){
    loaded.forEach((item,index)=>applyGuestLayout(item,null,index));
   }else utRestoreRecipientCards(loaded);
   // A completed, safe snapshot supersedes previously deferred notifications.
   refreshDeferred=false;
   // Keep only readings whose exact metric id, pin and source settings are unchanged.
   const previous=projects;
   for(const fresh of loaded){
    const prev=previous.find(old=>String(old.id)===String(fresh.id));if(!prev)continue;
    const oldValues=prev.projectMetricValues||{},carry={};
    for(const m of utProjectMetrics(fresh)){
     const prior=utProjectMetrics(prev).find(old=>utMetricKey(old)===utMetricKey(m));
     if(!prior||String(prior.pin)!==String(m.pin)||utMetricEffectiveSource(prior,prev)!==utMetricEffectiveSource(m,fresh))continue;
     if(utMetricEffectiveSource(m,fresh)==='other'&&(String(prior.externalDomain||prev.projectExternalDomain||'')!==String(m.externalDomain||fresh.projectExternalDomain||'')||String(prior.externalToken||prev.projectMonitorToken||'')!==String(m.externalToken||fresh.projectMonitorToken||'')))continue;
     const val=oldValues[utMetricKey(prior)]??(prior.dataSource===undefined?oldValues[prior.pin]:undefined);
     if(val!==undefined)carry[utMetricKey(m)]=val;
    }
    fresh.projectMetricValues=carry;
    fresh.hardwareConnected=prev.hardwareConnected;
   }
   const oldActive=previous.find(p=>String(p.id)===String(activeProjectId));
   const newActive=loaded.find(p=>String(p.id)===String(activeProjectId));
   const sameProjectList=previous.length===loaded.length&&previous.every((p,i)=>String(p.id)===String(loaded[i].id));
   const sameActiveDesign=!!oldActive&&!!newActive&&
     Number(oldActive.utRevision)===Number(newActive.utRevision)&&
     String(oldActive.name)===String(newActive.name)&&String(oldActive.utAccess)===String(newActive.utAccess);
   if(sameActiveDesign&&sameProjectList){
    // Merge new metadata and live snapshot without replacing active widget objects.
    for(let i=0;i<loaded.length;i++){
     const current=previous[i],fresh=loaded[i];
     if(String(current.id)===String(activeProjectId)){
      current.utRevision=fresh.utRevision;
      current.utAccess=fresh.utAccess;
      current.utViewOnly=fresh.utViewOnly;
      current.name=fresh.name;
      current.token=fresh.token;
      utMergeSnapshotValues(current,fetchedPinValues.get(String(current.id)),fetchPinSerial);
     }else if(Number(current.utRevision)!==Number(fresh.utRevision)){
      utReplayLivePinsAfter(fresh,fetchPinSerial);
      previous[i]=fresh;
     }else{
      utMergeSnapshotValues(current,fetchedPinValues.get(String(current.id)),fetchPinSerial);
     }
    }
    originalSave();window.utApplyProjectViewOnly?.();rememberServerDesigns();utWatchedProject='@refresh';utSyncProjectWatch();
   }else{
    // Remote layout updates should not blank and reconstruct every widget.
    // Apply the new JSON first, then patch only changed cards/geometry in place.
    let reconciled=false;
    if(oldActive&&newActive&&activeProjectId!==null){
     try{reconciled=utReconcileRemoteProject(oldActive,newActive);}catch(error){
      console.error('Incremental remote design update failed; using full refresh',error);
     }
    }
    projects=loaded;originalSave();
    if(!reconciled)render();
    window.utApplyProjectViewOnly?.();
    // Preserve pins received over WebSocket while the design request was in flight.
    for(const p of projects)utReplayLivePinsAfter(p,fetchPinSerial);
    rememberServerDesigns();utWatchedProject='@refresh';utSyncProjectWatch();
   }
  }catch(e){
   // A network failure keeps the last requested generation pending for reconnect.
   console.error('Remote design refresh failed',e);
   refreshDeferred=true;
  }finally{
   loading=false;
   utRefreshRunning=false;
   // A later WebSocket event must not be discarded while this fetch was active.
   // On a failed fetch, wait for reconnection/visibility instead of busy-looping.
   if(!refreshDeferred)utRefreshCompleted=currentGeneration;
   if(utRefreshRequested>utRefreshCompleted&&!refreshDeferred)utScheduleRemoteRefresh();
  }
 },350);
}

const shareButton=document.createElement('button');shareButton.type='button';
shareButton.textContent='مشاركة مشروع وإدارة المشاركات';shareButton.style.cssText=utMenuActionStyle;
const redeemButton=document.createElement('button');redeemButton.type='button';
redeemButton.textContent='إضافة مشروع من مستخدم آخر';redeemButton.style.cssText=utMenuActionStyle;
if(menu){menu.prepend(shareButton);} // مشاركة من مستخدم آخر أصبحت في زر + فقط
// ULTRA TECH Sharing Studio: owner dashboard + reusable codes + multi-project guest.
const shareStyle=document.createElement('style');
shareStyle.textContent=`
.ut-share-overlay{position:fixed;inset:0;z-index:2147483500;background:#030916df;display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;backdrop-filter:blur(9px)}
.ut-share-panel{width:min(690px,100%);max-height:94dvh;overflow:auto;background:linear-gradient(150deg,#152740,#0b1629);border:1px solid #3d5d78;border-radius:23px;box-shadow:0 25px 80px #000a;color:#edf4ff;font-family:inherit}
.ut-share-head{display:flex;justify-content:space-between;align-items:center;padding:19px 20px;border-bottom:1px solid #29415b;gap:12px}
.ut-share-head h2{margin:0;font-size:20px}.ut-share-head small{color:#9bb3cd}.ut-share-close{background:#263b53;border:0;color:white;border-radius:11px;font-size:23px;width:37px;height:37px}
.ut-share-content{padding:17px;display:grid;gap:15px}.ut-share-section{background:#13243a;border:1px solid #304761;border-radius:16px;padding:15px;min-width:0}
.ut-share-section h3{font-size:15px;margin:0 0 12px;color:#9df2e4}.ut-share-form{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.ut-share-form input,.ut-share-form select{background:#0b1729;color:#eaf5ff;border:1px solid #43617d;border-radius:9px;min-height:41px;padding:8px;min-width:0;flex:1}

.ut-share-select-wrap{position:relative;flex:1 1 170px;min-width:0;max-width:100%;direction:rtl}
.ut-share-select-wide{width:100%;flex-basis:100%}
.ut-share-select-native{display:none!important}
.ut-share-select-trigger{width:100%;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 13px;border-radius:12px;border:1px solid #35647b;background:linear-gradient(140deg,#132d3d,#0b192c);color:#ebfbff;font:inherit;text-align:right;cursor:pointer;box-shadow:inset 0 1px #ffffff0c}
.ut-share-select-trigger:hover,.ut-share-select-trigger:focus-visible,.ut-share-select-wrap.is-open .ut-share-select-trigger{border-color:var(--accent,#35d0ba);outline:2px solid transparent;box-shadow:0 0 0 2px #35d0ba28}
.ut-share-select-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ut-share-select-chevron{color:var(--accent,#35d0ba);font-size:16px}
.ut-share-select-options{position:absolute;z-index:30;top:calc(100% + 5px);right:0;left:0;max-height:min(270px,40dvh);overflow-y:auto;padding:6px;display:grid;gap:4px;border-radius:13px;border:1px solid #377b81;background:#0d2131;box-shadow:0 14px 35px #000b;scrollbar-color:#338a83 #102538}
.ut-share-select-options[hidden]{display:none!important}
.ut-share-select-option{display:flex;width:100%;align-items:center;justify-content:space-between;gap:9px;min-height:40px;padding:9px 11px;background:transparent;border:1px solid transparent;border-radius:9px;color:#dceff7;font:inherit;text-align:right;cursor:pointer}
.ut-share-select-option:hover,.ut-share-select-option:focus-visible{background:#1a3c48;border-color:#356973;outline:none}
.ut-share-select-option[aria-selected="true"]{background:#15534d;border-color:#2e9d8e;color:#e6fff9;font-weight:700}
.ut-share-select-option[aria-selected="true"]::after{content:'✓';color:#80efce;font-size:17px}
.ut-share-btn{background:#17665f;border:1px solid #289b8b;color:#eafffb;padding:10px 13px;min-height:41px;border-radius:10px;font-weight:700;cursor:pointer}
.ut-share-btn.secondary{background:#203653;border-color:#4b6885;color:#eaf4ff}.ut-share-btn.danger{background:#482635;border-color:#89475d;color:#ffcbd1}
.ut-guest-share-code{display:block;width:100%;box-sizing:border-box;padding:15px 12px;margin:10px 0;border-radius:13px;border:1px solid #268c82;background:linear-gradient(140deg,#102e3e,#0a192b);color:#b9ffec;font:700 14px/1.8 ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.035em;text-align:center;overflow-wrap:anywhere;user-select:all;box-shadow:inset 0 1px #ffffff12,0 5px 17px #0003}
.ut-share-list{display:grid;gap:9px;margin-top:12px}.ut-share-item{background:#0d1c30;border:1px solid #283e56;padding:11px;border-radius:11px;display:flex;gap:9px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.ut-share-item code{direction:ltr;text-align:left;display:block;overflow-wrap:anywhere;font-size:12px;color:#b7eedc;user-select:all}
.ut-share-muted{font-size:12px;color:#a0b4cb;line-height:1.7}.ut-share-actions{display:flex;gap:6px;flex-wrap:wrap}.ut-share-pill{background:#235048;color:#aaffdd;border-radius:7px;font-size:11px;padding:4px 7px}
@media(max-width:440px){.ut-share-content{padding:10px}.ut-share-section{padding:12px}.ut-share-form input{flex-basis:100%}}
`;
document.head.appendChild(shareStyle);
let shareOverlay=null;
function shareNode(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
function shareButtonNode(text,action,extra=''){const el=shareNode('button','ut-share-btn '+extra,text);el.type='button';el.addEventListener('click',action);return el;}
function shareSection(title){const sec=shareNode('section','ut-share-section');sec.appendChild(shareNode('h3','',title));return sec;}

// Custom ULTRA TECH dropdown retaining native select values for existing API calls.
function utShareStyledSelect(sel,label,wide=false){
 const wrap=shareNode('div','ut-share-select-wrap'+(wide?' ut-share-select-wide':''));
 const trigger=shareNode('button','ut-share-select-trigger');trigger.type='button';
 trigger.setAttribute('aria-label',label);trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
 const caption=shareNode('span','ut-share-select-label');const chevron=shareNode('span','ut-share-select-chevron','⌄');chevron.setAttribute('aria-hidden','true');
 trigger.append(caption,chevron);
 const items=shareNode('div','ut-share-select-options');items.hidden=true;items.setAttribute('role','listbox');items.setAttribute('aria-label',label);
 const close=()=>{items.hidden=true;wrap.classList.remove('is-open');trigger.setAttribute('aria-expanded','false');};
 const sync=()=>{caption.textContent=sel.selectedOptions[0]?.textContent||label;[...items.children].forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===sel.value)));};
 const choose=v=>{if(sel.value!==v){sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));}sync();close();trigger.focus();};
 for(const opt of sel.options){const b=shareNode('button','ut-share-select-option',opt.textContent);b.type='button';b.dataset.value=opt.value;b.tabIndex=-1;b.setAttribute('role','option');b.addEventListener('click',()=>choose(opt.value));items.append(b);}
 trigger.addEventListener('click',()=>{
  document.querySelectorAll('.ut-share-select-wrap.is-open').forEach(el=>{if(el!==wrap){el.querySelector('.ut-share-select-options').hidden=true;el.classList.remove('is-open');el.querySelector('.ut-share-select-trigger').setAttribute('aria-expanded','false');}});
  const opening=items.hidden;if(opening){items.hidden=false;wrap.classList.add('is-open');trigger.setAttribute('aria-expanded','true');sync();}else close();
 });
 wrap.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!items.hidden){e.preventDefault();close();trigger.focus();}return;}
  if(e.key==='Tab'){close();return;}
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();if(items.hidden){items.hidden=false;wrap.classList.add('is-open');trigger.setAttribute('aria-expanded','true');}
   const buttons=[...items.children];if(!buttons.length)return;let i=buttons.indexOf(document.activeElement);if(i<0)i=buttons.findIndex(b=>b.dataset.value===sel.value);
   i=e.key==='Home'?0:e.key==='End'?buttons.length-1:e.key==='ArrowDown'?(i+1)%buttons.length:(i-1+buttons.length)%buttons.length;buttons[i].focus();
  }else if((e.key==='Enter'||e.key===' ')&&document.activeElement?.classList?.contains('ut-share-select-option')){e.preventDefault();choose(document.activeElement.dataset.value);}
 });
 if(!window.__utShareSelectOutsideClick){document.addEventListener('pointerdown',e=>{document.querySelectorAll('.ut-share-select-wrap.is-open').forEach(el=>{if(!el.contains(e.target)){el.querySelector('.ut-share-select-options').hidden=true;el.classList.remove('is-open');el.querySelector('.ut-share-select-trigger').setAttribute('aria-expanded','false');}});});window.__utShareSelectOutsideClick=true;}
 sel.classList.add('ut-share-select-native');sel.tabIndex=-1;sel.parentNode.insertBefore(wrap,sel);wrap.append(sel,trigger,items);sync();return wrap;
}

async function copySharingCode(code){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(code);}else{const t=document.createElement('textarea');t.value=code;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}showToast('تم نسخ رمز المشاركة');}catch(e){utPrompt('انسخ رمز المشاركة:',code,{readOnly:true,confirmLabel:'إغلاق',noCancel:true});}}
// Guest access QR contains ONLY a revocable share code, never an ESP device token.
function utGuestCodeFromQr(raw){
 let text=String(raw||'').trim();
 if(/^UTGUEST1[|:]/i.test(text))text=text.replace(/^UTGUEST1[|:]/i,'');
 else if(/^https?:\/\//i.test(text)){
  const url=new URL(text);
  if(url.origin!==location.origin)throw Error('رابط المشاركة يعود إلى سيرفر آخر');
  text=new URLSearchParams(url.hash.slice(1)).get('guest')||url.searchParams.get('guest')||url.searchParams.get('code')||'';
 }
 if(!/^[A-Za-z0-9_-]{24,128}$/.test(text))throw Error('هذا الرمز ليس رمز مشاركة ضيف صالحاً');
 return text;
}
function utGuestShareLink(code){const url=new URL(location.pathname,location.origin);url.hash='guest='+encodeURIComponent(code);return url.toString();}
function utOpenGuestShareQr(code,permission){
 const pane=openSharingOverlay('مشاركة الضيف · رمز وQR');
 const desc=shareSection(permission==='control'?'مشاهدة وتحكم':'مشاهدة فقط');
 desc.append(shareNode('p','ut-share-muted','رمز خاص لعرض المشروع دون استنساخه. يمكن إلغاؤه من إدارة المشاركة.'));
 const codeBox=shareNode('div','ut-guest-share-code');codeBox.dir='ltr';codeBox.textContent=code;codeBox.title='رمز مشاركة الضيف';desc.append(codeBox);
 const actions=shareNode('div','ut-share-actions');actions.append(shareButtonNode('نسخ الرمز',()=>copySharingCode(code),'secondary'));desc.append(actions);
 const canvas=document.createElement('canvas');canvas.width=300;canvas.height=300;canvas.style.cssText='width:min(300px,100%);height:auto;background:white;padding:10px;border-radius:16px;align-self:center;display:block;margin:14px auto';desc.append(canvas);
 try{const qr=new UltraQRCode(0,UltraQRErrorCorrectLevel.M);qr.addData('UTGUEST1|'+code);qr.make();const n=qr.getModuleCount(),unit=Math.floor(300/(n+8)),off=Math.floor((300-(n+8)*unit)/2),ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,300,300);ctx.fillStyle='#102b39';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.modules[y][x])ctx.fillRect(off+(x+4)*unit,off+(y+4)*unit,unit,unit);}catch(err){canvas.hidden=true;desc.append(shareNode('p','ut-share-muted','تعذر إنشاء QR؛ يمكنك نسخ الرمز.'));}
 pane.append(desc);
}
// Guest QR reader: recover from browsers that expose a broken native detector.
let utGuestQrReaderPromise=null;
function utLoadGuestQrReader(){
 if(typeof window.jsQR==='function')return Promise.resolve(window.jsQR);
 if(utGuestQrReaderPromise)return utGuestQrReaderPromise;
 utGuestQrReaderPromise=new Promise((resolve,reject)=>{
  const urls=['https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://unpkg.com/jsqr@1.4.0/dist/jsQR.js'];
  let i=0;
  function next(){
   if(i>=urls.length){reject(Error('تعذر تحميل قارئ QR البديل؛ تحقق من اتصال الإنترنت أو أدخل الرمز يدوياً'));return;}
   const script=document.createElement('script');script.src=urls[i++];script.async=true;
   script.onload=()=>typeof window.jsQR==='function'?resolve(window.jsQR):next();
   script.onerror=()=>{script.remove();next();};document.head.append(script);
  }
  next();
 }).catch(err=>{utGuestQrReaderPromise=null;throw err;});
 return utGuestQrReaderPromise;
}
async function utGuestStartScan(container,input,submit){
 if(container.querySelector('.ut-guest-camera'))return;
 const box=shareNode('div','ut-guest-camera');
 const video=document.createElement('video');video.autoplay=true;video.playsInline=true;video.muted=true;
 video.style.cssText='width:100%;max-height:290px;border-radius:12px';
 const status=shareNode('p','ut-share-muted','جارٍ فتح الكاميرا...');
 const stop=shareButtonNode('إيقاف الكاميرا',()=>cleanup(),'secondary');
 box.append(video,status,stop);container.append(box);
 let stream=null,active=true,decoder=null,reader=null,consecutiveEmpty=0,readerLoadStarted=false;
 function cleanup(){if(!active)return;active=false;if(stream)stream.getTracks().forEach(t=>t.stop());video.srcObject=null;box.remove();}
 const watcher=new MutationObserver(()=>{if(!box.isConnected){cleanup();watcher.disconnect();}});
 watcher.observe(document.body,{childList:true,subtree:true});
 async function enableFallback(){
  if(reader||readerLoadStarted)return;
  readerLoadStarted=true;
  try{reader=await utLoadGuestQrReader();if(active)status.textContent='وجّه الكاميرا نحو رمز QR الخاص بالضيف';}
  catch(err){if(active)status.textContent=err.message;}
 }
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('الكاميرا غير متاحة؛ تأكد من HTTPS وصلاحية الكاميرا');
  if(typeof window.BarcodeDetector==='function'){
   try{
    const formats=await BarcodeDetector.getSupportedFormats?.();
    if(!formats||formats.includes('qr_code'))decoder=new BarcodeDetector({formats:['qr_code']});
   }catch(_){decoder=null;}
  }
  if(!decoder)await enableFallback();
  if(!active)return;
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
  if(!active){stream.getTracks().forEach(t=>t.stop());return;}
  video.srcObject=stream;await video.play();
  if(!reader&&!decoder)status.textContent='تعذر تشغيل قارئ QR؛ يمكنك إدخال رمز المشاركة يدوياً';
  else status.textContent='وجّه الكاميرا نحو رمز QR الخاص بالضيف';
  const frame=document.createElement('canvas'),ctx=frame.getContext('2d',{willReadFrequently:true});
  while(active&&video.isConnected){
   let raw='';
   if(decoder){
    try{
     const results=await decoder.detect(video);raw=results?.[0]?.rawValue||'';
     if(raw)consecutiveEmpty=0;else consecutiveEmpty++;
    }catch(_){decoder=null;enableFallback();}
    // Some Android WebViews report QR support but never recognize a code.
    if(consecutiveEmpty>=12){decoder=null;enableFallback();}
   }
   if(!raw&&reader&&video.videoWidth&&video.videoHeight){
    try{
     frame.width=video.videoWidth;frame.height=video.videoHeight;
     ctx.drawImage(video,0,0);
     raw=reader(ctx.getImageData(0,0,frame.width,frame.height).data,frame.width,frame.height,{inversionAttempts:'attemptBoth'})?.data||'';
    }catch(_){}
   }
   if(raw){
    try{
     const code=utGuestCodeFromQr(raw);
     input.value=code;
     cleanup();
     // Run the same validated submission as manual code entry.
     submit.click();
     break;
    }catch(error){status.textContent=error.message||'رمز QR غير صالح لهذا النوع من المشاركة';}
   }
   await new Promise(resolve=>setTimeout(resolve,180));
  }
 }catch(err){if(active)status.textContent=err.message||'تعذر تشغيل الكاميرا';}
}

let utSharingHistorySerial=0;
function openSharingOverlay(title){
 if(shareOverlay)shareOverlay.remove();
 const overlay=shareNode('div','ut-share-overlay');shareOverlay=overlay;
 const panel=shareNode('div','ut-share-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',title);
 const head=shareNode('div','ut-share-head'),label=shareNode('div');label.append(shareNode('h2','',title),shareNode('small','','ULTRA TECH · إدارة آمنة للمشاركة'));
 const close=shareButtonNode('×',()=>overlay.remove(),'secondary');close.className='ut-share-close';head.append(label,close);
 const content=shareNode('div','ut-share-content');panel.append(head,content);overlay.append(panel);document.body.append(overlay);const utOverlayId=++utSharingHistorySerial;history.pushState({view:activeProjectId?'project':'projects',projectId:activeProjectId||undefined,utOverlay:utOverlayId},'',location.href);
 overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove();});const utOverlayWatcher=new MutationObserver(()=>{if(!overlay.isConnected){utOverlayWatcher.disconnect();if(history.state?.utOverlay===utOverlayId)history.back();}});utOverlayWatcher.observe(document.body,{childList:true});
 return content;
}
async function openOwnerSharing(){
 const owners=projects.filter(p=>p.utAccess==='owner');if(!owners.length){showToast('لا يوجد مشروع تملكه');return;}
 const content=openSharingOverlay('إدارة مشاركة المشاريع');
 const selectSec=shareSection('اختر المشروع');const picker=shareNode('select');picker.style.cssText='width:100%;padding:12px;border-radius:10px;background:#0b1729;color:#fff;border:1px solid #45617c';
 owners.forEach(p=>{const o=shareNode('option','',p.name);o.value=String(p.serverId||p.id);picker.append(o);});
 if(owners.some(p=>String(p.id)===String(activeProjectId)))picker.value=String(activeProjectId);
 selectSec.append(picker);utShareStyledSelect(picker,'اختر المشروع',true);content.append(selectSec);
 const areas=shareNode('div');areas.style.display='contents';content.append(areas);
 async function load(){
  areas.replaceChildren();const id=encodeURIComponent(picker.value);
  const userSec=shareSection('مشاركة مع مستخدم مسجّل');
  const form=shareNode('div','ut-share-form');const username=shareNode('input');username.placeholder='اسم المستخدم';username.setAttribute('aria-label','اسم المستخدم');
  const perm=shareNode('select');[['view','مشاهدة فقط'],['control','مشاهدة وتحكم']].forEach(([value,label])=>{let o=shareNode('option','',label);o.value=value;perm.append(o);});
  const add=shareButtonNode('إضافة',async()=>{if(!username.value.trim())return;add.disabled=true;try{const target=username.value.trim().toLowerCase();const info=await api('/api/users/check/'+encodeURIComponent(target));if(!info.exists){showToast('الحساب غير مسجل');return;}const existing=await api('/api/projects/'+id+'/shares');if(existing.some(u=>u.username===target)){showToast('هذا المستخدم مضاف بالفعل');return;}await api('/api/projects/'+id+'/shares',jsonOpts('PUT',{username:target,permission:perm.value}));showToast('تمت مشاركة المشروع');load();}catch(e){showToast(String(e.message).includes('404')?'الحساب غير مسجل':'تعذرت الإضافة: تحقق من الاتصال والصلاحيات');}finally{add.disabled=false;}});
  form.append(username,perm,add);utShareStyledSelect(perm,'صلاحية المشاركة');userSec.append(form);const userList=shareNode('div','ut-share-list');userSec.append(userList);areas.append(userSec);
  const codeSec=shareSection('روابط ورموز الضيوف');codeSec.append(shareNode('p','ut-share-muted','شارك مشروعك للمشاهدة أو التحكم عبر رمز خاص أو QR؛ لا يتم نسخ المشروع.'));
  const cf=shareNode('div','ut-share-form');
  const codePerm=shareNode('select');[['view','مشاهدة فقط'],['control','مشاهدة وتحكم']].forEach(([value,label])=>{const opt=shareNode('option','',label);opt.value=value;codePerm.append(opt);});
  cf.append(codePerm);
  utShareStyledSelect(codePerm,'صلاحية رمز الضيف');
  cf.append(shareButtonNode('إنشاء رمز جديد',async()=>{try{const r=await api('/api/projects/'+id+'/share-codes',jsonOpts('POST',{permission:codePerm.value}));await load();utOpenGuestShareQr(r.code,codePerm.value);}catch(e){showToast('تعذر إنشاء الرمز');}}));
  codeSec.append(cf);const codeList=shareNode('div','ut-share-list');codeSec.append(codeList);areas.append(codeSec);
  try{
   const [users,codes]=await Promise.all([api('/api/projects/'+id+'/shares'),api('/api/projects/'+id+'/share-codes')]);
   if(!users.length)userList.append(shareNode('p','ut-share-muted','لا يوجد مستخدمون مشاركون حالياً'));
   users.forEach(u=>{const item=shareNode('div','ut-share-item'),info=shareNode('div');info.append(shareNode('strong','',u.username),shareNode('div','ut-share-muted',u.permission==='control'?'مشاهدة وتحكم':'مشاهدة فقط'));
    const actions=shareNode('div','ut-share-actions');actions.append(shareButtonNode(u.permission==='control'?'تحويل للمشاهدة':'السماح بالتحكم',async()=>{try{await api('/api/projects/'+id+'/shares',jsonOpts('PUT',{username:u.username,permission:u.permission==='control'?'view':'control'}));load();}catch(e){showToast('تعذر تعديل الصلاحية');}},'secondary'));
    actions.append(shareButtonNode('إلغاء',async()=>{if(!await utConfirmDelete('إلغاء مشاركة المشروع مع «'+u.username+'»؟'))return;try{await api('/api/projects/'+id+'/shares/'+encodeURIComponent(u.username),{method:'DELETE'});await load();showToast('تم إلغاء مشاركة المستخدم');}catch(e){showToast('تعذر إلغاء المشاركة');}},'danger'));item.append(info,actions);userList.append(item);});
   if(!codes.length)codeList.append(shareNode('p','ut-share-muted','لم تُنشأ رموز مشاركة بعد'));
   codes.forEach(c=>{const item=shareNode('div','ut-share-item'),info=shareNode('div');info.style.cssText='flex:1;min-width:160px';
    
    info.append(shareNode('span','ut-share-muted',(c.code?'رمز مشاركة نشط':'رمز مشاركة قديم')+' · '+(c.permission==='control'?'مشاهدة وتحكم':'مشاهدة فقط')));const acts=shareNode('div','ut-share-actions');
    if(c.code){acts.append(shareButtonNode('نسخ الرمز',()=>copySharingCode(c.code),'secondary'));acts.append(shareButtonNode('عرض QR',()=>utOpenGuestShareQr(c.code,c.permission),'secondary'));}
    acts.append(shareButtonNode('إلغاء الرمز',async()=>{if(!await utConfirmDelete('إلغاء رمز الضيف ومنع الوصول من خلاله؟'))return;try{await api('/api/projects/'+id+'/share-codes/'+encodeURIComponent(c.id),{method:'DELETE'});await load();showToast('تم إلغاء رمز الضيف');}catch(e){showToast('تعذر إلغاء الرمز');}},'danger'));
    item.append(info,acts);codeList.append(item);});
  }catch(e){areas.append(shareNode('p','ut-share-muted','تعذر تحميل المشاركة. تحقق من السيرفر.'));console.error(e);}
 }
 picker.addEventListener('change',load);window.utSharingRefresh=()=>{if(shareOverlay?.contains(areas))load();};load();
}
// Refresh shared projects in-place after redemption without re-running the login bootstrap.
async function refreshGuestProjectsAfterRedeem(){
 const list=await api('/api/projects');
 const loaded=[];
 for(const m of list){
  const item=await api('/api/projects/'+encodeURIComponent(m.id));
  const d=item.design||{};
  const safe=m.access==='owner'?d:sharedDesign(d,m.id);
  const p={...safe,id:m.id,serverId:m.id,name:m.name,token:m.access==='owner'?m.token:'shared-'+m.id,utAccess:m.access||'owner',utViewOnly:!!m.view_only,utParentLinked:!!m.parent,utRevision:m.revision};
  if(!Array.isArray(p.widgets))p.widgets=[];
  if(!Array.isArray(p.tabs))p.tabs=[];
  utRestoreTerminalScreens(p);loaded.push(((m.access==='view'||m.access==='control')&&document.body.classList.contains('ut-guest-session'))?applyGuestLayout(p,m,loaded.length):p);
 }
 // Preserve the guest session, current page, and locally removed projects.
 const hidden=utGuestHiddenIds();
 projects=document.body.classList.contains('ut-guest-session')?loaded.filter(p=>!hidden.has(String(p.serverId||p.id))):loaded;
 if(!document.body.classList.contains('ut-guest-session'))utRestoreRecipientCards(projects);
 if(activeProjectId&&!projects.some(p=>String(p.id)===String(activeProjectId))){activeProjectId=null;activeTabId=null;}
 originalSave();render();rememberServerDesigns();
}
function openRedeem(isGuest){
 const content=openSharingOverlay(isGuest?'إضافة مشروع إلى جلسة الضيف':'إضافة مشروع من مستخدم آخر');
 const sec=shareSection('أدخل رمز المشاركة');sec.append(shareNode('p','ut-share-muted','يمكن إضافة أكثر من مشروع إلى جلسة الضيف نفسها. يتم تحديد الصلاحيات من مالك كل مشروع.'));
 const form=shareNode('div','ut-share-form'),input=shareNode('input');input.placeholder='رمز المشاركة';input.autocomplete='off';input.setAttribute('aria-label','رمز المشاركة');
 const submit=shareButtonNode('إضافة المشروع',async()=>{if(!input.value.trim())return;submit.disabled=true;try{const code=utGuestCodeFromQr(input.value);const redeemed=await api(isGuest?'/api/guest/redeem':'/api/share/redeem',jsonOpts('POST',{code}));if(isGuest){const removed=utGuestHiddenIds();const id=redeemed?.project_id||redeemed?.projectId||redeemed?.id||redeemed?.project?.id;if(id!=null)removed.delete(String(id));else removed.clear();localStorage.setItem(utGuestHiddenKey,JSON.stringify([...removed]));}await refreshGuestProjectsAfterRedeem();showToast('تمت إضافة المشروع');if(shareOverlay){shareOverlay.remove();shareOverlay=null;}}catch(e){showToast('رمز المشاركة غير صالح أو منتهي الصلاحية');console.error(e);}finally{submit.disabled=false;}});
 form.append(input,submit);sec.append(form);content.append(sec);
 const scan=shareSection('مسح رمز QR');const scanBtn=shareButtonNode('فتح الكاميرا لمسح QR',()=>utGuestStartScan(scan, input, submit),'secondary');scan.append(scanBtn);content.append(scan);
 if(isGuest){utGuestStartScan(scan,input,submit);}else input.focus();
}
window.utOpenUserSharedProject=()=>openRedeem(document.body.classList.contains('ut-guest-session'));
// Guest-only removal: hides a shared project from this browser without deleting owner data.
const utGuestHiddenKey='ultratech_guest_hidden_project_ids_v1';
function utGuestHiddenIds(){try{return new Set(JSON.parse(localStorage.getItem(utGuestHiddenKey)||'[]').map(String));}catch(e){return new Set();}}
async function utGuestHideProject(id){
 if(!document.body.classList.contains('ut-guest-session'))return;
 const p=projects.find(x=>String(x.id)===String(id));if(!p)return;
 if(!await utConfirmDelete('إزالة المشروع «'+p.name+'» من قائمة الضيف على هذا الجهاز؟\nلن يُحذف المشروع من حساب المالك.'))return;
 const ids=utGuestHiddenIds();ids.add(String(p.serverId||p.id));localStorage.setItem(utGuestHiddenKey,JSON.stringify([...ids]));
 projects=projects.filter(x=>String(x.id)!==String(id));
 if(String(activeProjectId)===String(id)){activeProjectId=null;activeTabId=null;}
 originalSave();render();showToast('تمت إزالة المشروع من قائمة الضيف على هذا الجهاز');
}
window.utGuestHideProject=utGuestHideProject;
const guestTopAdd=document.createElement('button');
guestTopAdd.type='button';guestTopAdd.id='ut-guest-top-add';guestTopAdd.textContent='+';
guestTopAdd.setAttribute('aria-label','إضافة مشروع');
guestTopAdd.setAttribute('aria-expanded','false');
// The guest + opens the share-code form directly; no intermediate menu.
guestTopAdd.addEventListener('click',()=>openRedeem(true));
const guestTopBar=document.querySelector('body>header .brand');
const guestActions=document.querySelector('body>header .topbar-project-actions');
if(guestActions){const toolBlock=guestActions.querySelector('.header-tools');guestActions.insertBefore(guestTopAdd,toolBlock);}
const guestGridCss=document.createElement('style');
guestGridCss.textContent=`
#ut-guest-top-add{display:none;align-items:center;justify-content:center;width:38px;height:38px;min-width:38px;padding:0;border-radius:12px;border:1px solid #299c8a;background:linear-gradient(140deg,#176f65,#115a60);color:#f3fffc;font-size:25px;font-weight:800;cursor:pointer}
body.ut-guest-session:has(#projectGrid:not([hidden])) #ut-guest-top-add{display:inline-flex}
body.ut-guest-session #projectGrid .project-card{direction:rtl}
body.ut-guest-session #projectGrid .project-card .actions{display:none!important}
body.ut-guest-session #projectGrid.project-actions-visible .project-card .actions{display:flex!important;position:relative;justify-content:flex-end;align-items:center;margin-top:5px}
body.ut-guest-session #projectGrid.project-actions-visible .project-card .actions>button{display:none!important}
body.ut-guest-session #projectGrid.project-actions-visible .project-card .actions>button:last-child{display:grid!important;place-items:center;width:30px;height:30px;min-width:30px;background:#652333;color:#fff;border:1px solid #b04b60;border-radius:8px;font-size:21px;cursor:pointer}
body.ut-guest-session #addBtn{display:none!important}
body.ut-guest-session #projectLayoutControls{display:none!important}
body.ut-guest-session #projectGrid.grid-layout{direction:ltr!important;grid-auto-flow:row!important}
body.ut-guest-session #projectGrid.grid-layout.sort-mode .project-card.resize-active [data-project-resize]{display:block!important}
body.ut-guest-session #projectGrid.grid-layout.sort-mode .project-card .project-drag-handle{display:grid!important}
body.ut-guest-session .topbar-project-actions{display:flex!important;align-items:center;gap:7px}
body.ut-guest-session .topbar-project-actions #projectLayoutBtn,body.ut-guest-session .topbar-project-actions #ut-guest-top-add,body.ut-guest-session .topbar-project-actions #toolsMenuBtn{width:38px!important;height:38px!important;min-width:38px!important;border-radius:11px!important;flex:0 0 38px!important;padding:0!important;display:grid!important;place-items:center!important}
body.ut-guest-session .topbar-project-actions #projectLayoutBtn{order:1}
body.ut-guest-session .topbar-project-actions #ut-guest-top-add{order:2}
body.ut-guest-session .topbar-project-actions .header-tools{order:3}
body.ut-guest-session:has(#projectGrid:not([hidden])) .topbar-project-actions #toolsMenuBtn{display:grid!important}
body.ut-guest-session:has(#projectGrid[hidden]) .topbar-project-actions #toolsMenuBtn,body.ut-guest-session:has(#projectGrid[hidden]) .topbar-project-actions .header-tools,body.ut-guest-session:has(#projectGrid[hidden]) #ut-guest-top-add,body.ut-guest-session:has(#projectGrid[hidden]) .topbar-project-actions #addBtn{display:none!important}
body.ut-guest-session .topbar-project-actions #projectLayoutBtn[hidden]{display:none!important}
body.ut-guest-session .topbar-project-actions #ut-guest-top-add{font-size:25px!important}
`;
document.head.appendChild(guestGridCss);
// The existing × in each project card is owner-only by default. Reuse it for guest list removal.
document.getElementById('projectGrid').addEventListener('click',event=>{
 if(!document.body.classList.contains('ut-guest-session')||!projectLayoutMode)return;
 const button=event.target.closest('button[title="حذف المشروع"]');if(!button)return;
 const card=button.closest('.project-card');if(!card)return;
 event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
 utGuestHideProject(card.dataset.projectId);
},true);


// Guest projects use the same 12-column editor as account projects.
// The editor saves only per-guest layout preferences, never the shared project design.
redeemButton.addEventListener('click',()=>openRedeem(document.body.classList.contains('ut-guest-session')));
window.utOpenSharedProjectRedeem=()=>openRedeem(document.body.classList.contains('ut-guest-session'));
shareButton.addEventListener('click',openOwnerSharing);

const ownerTransferBtn=document.createElement('button');ownerTransferBtn.type='button';ownerTransferBtn.textContent='نقل ملكية مشروع';ownerTransferBtn.style.cssText=utMenuActionStyle;
if(menu)menu.insertBefore(ownerTransferBtn,shareButton);
 // Shared-project redemption is available via the main + menu, not toolsMenu.
ownerTransferBtn.addEventListener('click',()=>{
 const owned=projects.filter(p=>p.utAccess==='owner');if(!owned.length){showToast('لا يوجد مشروع تملكه لنقله');return;}
 const content=openSharingOverlay('نقل ملكية مشروع إلى حساب آخر');
 content.append(shareNode('p','ut-share-muted','ينتقل المشروع بكل مؤشراته وتبويباته وإعداداته وقراءاته وسجلاته ورموز مشاركته إلى الحساب الجديد. بعد النقل لن يعود ملكاً لحسابك.'));
 const sec=shareSection('اختيار المشروع والحساب المستلم');const form=shareNode('div','ut-share-form');
 const projectSelect=shareNode('select');projectSelect.setAttribute('aria-label','المشروع');for(const p of owned){const opt=shareNode('option','',p.name);opt.value=p.serverId||p.id;projectSelect.append(opt);}
 const username=shareNode('input');username.placeholder='اسم المستخدم المستلم';username.autocomplete='off';username.setAttribute('aria-label','المستخدم المستلم');const transferNotice=shareNode('p','ut-transfer-notice','');transferNotice.hidden=true;username.addEventListener('input',()=>{transferNotice.hidden=true;transferNotice.textContent='';});
 const submit=shareButtonNode('متابعة النقل',async()=>{const dest=username.value.trim().toLowerCase(),pid=projectSelect.value,p=owned.find(p=>String(p.serverId||p.id)===pid);if(!dest||!p){showToast('اختر المشروع واسم الحساب المستلم');return;}submit.disabled=true;
 try{const chk=await api('/api/users/check/'+encodeURIComponent(dest));if(!chk.exists){transferNotice.textContent='هذا الحساب غير مسجّل في ULTRA TECH. تحقق من اسم المستخدم قبل متابعة النقل.';transferNotice.hidden=false;username.focus();showToast('الحساب غير مسجل');return;}
 const confirmTransfer=utConfirmDelete('تنبيه: سيتم نقل ملكية المشروع «'+p.name+'» بالكامل إلى الحساب «'+dest+'» مع جميع البيانات والمشاركات. لا يمكن التراجع عن النقل من داخل التطبيق. هل أنت متأكد؟');const heading=document.querySelector('.ut-confirm-mask #ut-confirm-heading');if(heading)heading.textContent='تأكيد نقل الملكية';const ok=await confirmTransfer;if(!ok)return;
 await api('/api/projects/'+encodeURIComponent(pid)+'/transfer',jsonOpts('POST',{username:dest,confirm:true}));
 projects=projects.filter(x=>String(x.serverId||x.id)!==pid);if(String(activeProjectId)===pid)activeProjectId=null;savedDesignSignatures.delete(String(pid));originalSave();render();if(shareOverlay){shareOverlay.remove();shareOverlay=null;}showToast('تم نقل ملكية المشروع بنجاح');
 }catch(e){console.error('Ownership transfer failed',e);showToast('تعذر إتمام النقل. تحقق من الحساب والصلاحيات ثم أعد المحاولة.');}finally{submit.disabled=false;}});
 form.append(projectSelect,username,transferNotice,submit);utShareStyledSelect(projectSelect,'اختر مشروع نقل الملكية');sec.append(form);content.append(sec);
});

// Initialize readings from the project payload once, then only consume pin events.
function applyLivePinToWidget(w,rawPin,rawValue){
 const pin=String(rawPin||'').replace(/^V/i,'');
 if(w.type==='flower'){
  let matched=false;
  for(const metric of (w.metrics||[]))if(String(metric.virtualNumber)===pin){
   metric.value=formatValue(rawValue,Math.max(0,Math.min(3,Number(metric.precision)||0)));
   metric.readError=false;matched=true;
  }
  if(matched)w.updated=new Date().toLocaleTimeString();
  return matched;
 }
 if(w.ledIndicatorEnabled&&String(w.ledVirtualNumber)===pin){w.ledState=parseValueLedState(rawValue);if(String(w.virtualNumber)!==pin)return true;}
 if(String(w.virtualNumber)!==pin)return false;
 if(w.type==='button'){
  const state=parseRemoteButtonState(rawValue);if(state!==null)w.buttonState=state;
 }else if(w.type==='numericInput'){
  const v=Number(rawValue);if(String(rawValue).trim()!==''&&Number.isFinite(v))w.value=v;
 }else if(w.type==='dropdown'){
  const v=Number(rawValue);if(Number.isInteger(v)&&v>=1&&v<=utMenuOptions(w).length)w.value=v;
 }else if(w.type==='textInput'){
  w.value=String(rawValue??'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));
 }else if(w.type==='terminal'){
  const newText=terminalPayloadText(rawValue);
  if(newText!==null){w.terminalText=utBoundTerminal(newText);w.lastRemoteValue=w.terminalText;}
 }else if(['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(w.type)){
  const v=Number(rawValue);if(String(rawValue).trim()!==''&&Number.isFinite(v))w.value=v;
 }else w.value=formatValue(rawValue,Number(w.precision??1));
 w.readError=false;w.updated=new Date().toLocaleTimeString();return true;
}
function applyProjectPin(p,pin,value){
 const pinId=String(pin||'').replace(/^V/i,'');
 if(value!==null&&value!==undefined&&String(value).trim()!==''&&Number.isFinite(Number(value))){
  const entries=utProjectMetrics(p).filter(m=>utMetricEffectiveSource(m,p)==='ultra'&&String(m.pin)===pinId);
  if(entries.length){p.projectMetricValues=p.projectMetricValues||{};for(const metric of entries)p.projectMetricValues[utMetricKey(metric)]=Number(value);if(activeProjectId===null)paintProjectValue(p);}
  if(entries.length&&p.projectValueName&&String(p.projectValuePin??5)===pinId)p.projectValue=Number(value);
 }
 const touched=[];const seen=new Set();
 for(const tab of (p.tabs||[]))for(const w of (tab.widgets||[])){
  if(!seen.has(w)&&w.dataSource!=='other'&&applyLivePinToWidget(w,pin,value)){seen.add(w);touched.push(w);}
 }
 for(const w of (p.widgets||[]))if(!seen.has(w)&&w.dataSource!=='other'&&applyLivePinToWidget(w,pin,value)){seen.add(w);touched.push(w);}
 if(String(activeProjectId)===String(p.id)&&!sortMode){
  // A tab and the active project can hold distinct widget objects with the same ID.
  // Always repaint the active instance instead of relying on object identity.
  const touchedIds=new Set(touched.map(w=>String(w.id)));
  for(const w of (p.widgets||[]))if(touchedIds.has(String(w.id)))updateCard(w);
 }
}
function applyProjectSnapshot(p,values){
 if(!values||typeof values!=='object')return;
 for(const [pin,value] of Object.entries(values))applyProjectPin(p,pin,value);
}
let utWatchedProject='@initial';
function utSyncProjectWatch(){
 if(!ws||ws.readyState!==WebSocket.OPEN)return;
 if(document.hidden){
  if(utWatchedProject!=='@hidden'){ws.send(JSON.stringify({type:'unwatch_project'}));utWatchedProject='@hidden';}
  return;
 }
 const target=(activeProjectId!==null)?String(activeProjectId):null;
 const cards=projects.filter(p=>p.projectAdvancedEnabled!==false&&(p.projectDataSource==='other'||utProjectMetrics(p).some(m=>utMetricEffectiveSource(m,p)==='other'))).map(p=>String(p.serverId||p.id)).sort();
 const watchKey=target?'project:'+target:'cards:'+cards.join(',');
 if(watchKey===utWatchedProject)return;
 utWatchedProject=watchKey;
 ws.send(JSON.stringify(target?{type:'watch_project',project_id:target}:{type:'watch_project_cards',project_ids:cards}));
}
function utApplyExternalWidget(message){
 const p=projects.find(x=>String(x.serverId||x.id)===String(message.project_id));
 if(!p)return;
 const seen=new Set();
 for(const w of [...(p.widgets||[]),...(p.tabs||[]).flatMap(t=>t.widgets||[])]){
  if(seen.has(w)||String(w.id)!==String(message.widget_id)||w.dataSource!=='other')continue;
  seen.add(w);
  if(message.type==='external_status'){
   w.connected=typeof message.connected==='boolean'?message.connected:null;
   if(w.type==='flower')w.flowerHardwareConnected=w.flowerHardwareStatusEnabled?w.connected:null;
  }else applyLivePinToWidget(w,message.pin,message.value);
  if(String(activeProjectId)===String(p.id)&&!sortMode){
   updateCard(w);
   if(w.type==='flower'){
    const dot=widgetGrid.querySelector(`[data-flower-status-dot="${CSS.escape(String(w.id))}"]`);
    if(dot){dot.hidden=!w.flowerHardwareStatusEnabled;dot.style.setProperty('--flower-status-color',w.flowerHardwareConnected===true?'#22c55e':w.flowerHardwareConnected===false?'#ef4444':'transparent');}
   }
  }
 }
}
// Navigation sets activeProjectId synchronously. Avoid changing existing render logic.
setInterval(utSyncProjectWatch,300);
// Detect silent WebSocket failures while the dashboard is visible. The backend
// already answers plain-text ping with pong; no extra pin polling is required.
let utLastSocketAlive=Date.now();
setInterval(()=>{
 if(!ready||document.hidden||!ws||ws.readyState!==WebSocket.OPEN)return;
 if(Date.now()-utLastSocketAlive>60000){
  const stale=ws;
  try{stale.close();}catch(_){}
  if(ws===stale){ws=null;utWatchedProject=null;}
  clearTimeout(retryTimer);retryTimer=setTimeout(startSocket,500);
  return;
 }
 try{ws.send('ping');}catch(_){try{ws.close();}catch(__){}}
},20000);
document.addEventListener('visibilitychange',()=>{utSyncProjectWatch();if(!document.hidden&&ready){utLastSocketAlive=Date.now();refreshDeferred=false;refreshFromServer();}});
window.addEventListener('pagehide',()=>{try{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'unwatch_project'}))}catch(_){}utWatchedProject='@hidden';});
window.addEventListener('pageshow',()=>{if(ready){utLastSocketAlive=Date.now();utWatchedProject='@return';startSocket();utSyncProjectWatch();refreshFromServer();}});
function startSocket(){if(!ready)return;try{
 if(ws&&(ws.readyState===WebSocket.OPEN||ws.readyState===WebSocket.CONNECTING))return;
 const url=(window.UT_LOCAL_SERVER_ORIGIN && location.protocol==='file:' ? window.UT_LOCAL_SERVER_ORIGIN.replace(/^http/,'ws') : (location.protocol==='https:'?'wss://':'ws://')+location.host)+'/api/ws';
 const socket=new WebSocket(url);
 ws=socket;
 socket.onopen=()=>{if(ws!==socket)return;utLastSocketAlive=Date.now();utWatchedProject='@initial';utSyncProjectWatch();if(!sortMode&&!projectLayoutMode&&!utProjectLayoutPending&&!hasPendingDesign())refreshFromServer();else refreshDeferred=true;};
 socket.onmessage=event=>{if(ws!==socket)return;utLastSocketAlive=Date.now();if(event.data==='pong')return;try{
  const m=JSON.parse(event.data);
   if(m.type==='system_state'){
    const pid=String(m.project_id||'');
    if(pid){utSystemStateByProject.set(pid,m);const p=projects.find(x=>String(x.serverId||x.id)===pid);if(p&&String(activeProjectId)===String(p.id))utPaintSystemWidgets(p);}
    return;
   }
   if(m.type==='terminal'){
   if(!['append','set','clear'].includes(m.op))return;
   const latestScreen=utApplyTerminalMessage(m);
   const p=projects.find(x=>String(x.serverId||x.id)===String(m.project_id));
   if(!p)return;
   const pin=String(m.pin||'').replace(/^V/i,'');
   const seen=new Set();
   for(const w of [...(p.widgets||[]),...(p.tabs||[]).flatMap(t=>t.widgets||[])]){
    if(!w||seen.has(w)||w.type!=='terminal'||w.dataSource==='other'||String(w.virtualNumber)!==pin)continue;
    seen.add(w);
    w.terminalText=latestScreen;if(m.op==='clear')w.terminalLines=[];
    w.lastRemoteValue=w.terminalText;w.updated=new Date().toLocaleTimeString();
    if(String(activeProjectId)===String(p.id)){
     const active=(p.widgets||[]).find(x=>x.id===w.id);
     if(active&&active!==w)active.terminalText=w.terminalText;
     refreshTerminalScreen(active||w);
    }
   }
   return;
  }
  if(m.type==='gpio_snapshot'||m.type==='gpio_state'){
   const p=projects.find(x=>String(x.serverId||x.id)===String(m.project_id));
   if(!p)return;
   const states=m.type==='gpio_snapshot'?m.states:{[String(m.pin)]:m.value};
   if(!states||typeof states!=='object')return;
   for(const w of [...(p.widgets||[]),...(p.tabs||[]).flatMap(t=>t.widgets||[])]){
    if(!((w?.type==='button'&&w.controlTarget==='gpio')||w?.type==='gpioDefinition'))continue;
    const gpio=String(w.gpioNumber);if(!Object.prototype.hasOwnProperty.call(states,gpio))continue;
    w.buttonState=Number(states[gpio])===1;
    if(String(activeProjectId)===String(p.id)){
      if(w.type==='gpioDefinition'){
        const card=[...widgetGrid.querySelectorAll('[data-widget-id]')].find(el=>el.dataset.widgetId===w.id);
        const button=card?.querySelector('[data-ut-gpio-action]');if(button&&w.gpioMode==='OUTPUT')button.textContent=w.buttonState?'ON · تشغيل':'OFF · إيقاف';
      }else updateCard(w);
    }
   }
   return;
  }
  if(m.type==='device_notification'){
   const p=projects.find(x=>String(x.serverId||x.id)===String(m.project_id));
   if(p && typeof m.message==='string'){
    const msg=m.message.trim().slice(0,200);
    if(msg)showToast('🔔 '+String(p.name||m.project_name||'ULTRA TECH')+': '+msg);
   }
   return;
  }
  if(m.type==='project_metric'||m.type==='project_metric_status'){
   const p=projects.find(x=>String(x.serverId||x.id)===String(m.project_id));
   if(p){
    if(m.type==='project_metric_status'){
     if(p.projectDataSource==='other'){p.hardwareConnected=typeof m.connected==='boolean'?m.connected:null;if(activeProjectId===null)paintProjectHardwareStatus(p);}
    }else{
     const metric=utProjectMetrics(p).find(x=>utMetricKey(x)===String(m.metric_id));
     const pin=String(m.pin||'').replace(/^V/i,'');
     const match=metric||(m.metric_id===undefined?utProjectMetrics(p).find(x=>utMetricEffectiveSource(x,p)==='other'&&String(x.pin)===pin):null);
     const n=Number(m.value);
     if(match&&utMetricEffectiveSource(match,p)==='other'&&m.value!==null&&m.value!==undefined&&String(m.value).trim()!==''&&Number.isFinite(n)){
      p.projectMetricValues=p.projectMetricValues||{};p.projectMetricValues[utMetricKey(match)]=n;if(activeProjectId===null)paintProjectValue(p);
     }
    }
   }
   return;
  }
  if(m.type==='external_widget'||m.type==='external_status'){utApplyExternalWidget(m);return;}
  if(m.type==='external_error'){console.warn('External widget request:',m.message);showToast('تعذر تحديث المؤشر الخارجي؛ تحقق من الاتصال والإعدادات');return;}
  if(m.type==='project_view_mode'){
   const changed=projects.find(p=>String(p.serverId||p.id)===String(m.project_id));
   if(changed){changed.utViewOnly=!!m.view_only;
    if(Number.isFinite(Number(m.revision)))changed.utRevision=Number(m.revision);
    if(changed.utViewOnly&&sortMode&&String(activeProjectId)===String(changed.id)){sortMode=false;render();}
    window.utApplyProjectViewOnly?.();}
  }
  if(['shared','unshared','deleted','design','transferred','project_view_mode'].includes(m.type)){
   // Revoked access must disappear immediately even if a previous local edit is pending.
   if(m.type==='unshared'){
    const existing=projects.find(p=>String(p.serverId||p.id)===String(m.project_id));
    if(existing&&existing.utAccess!=='owner'){
     projects=projects.filter(p=>String(p.serverId||p.id)!==String(m.project_id));
     if(String(activeProjectId)===String(m.project_id)){activeProjectId=null;activeTabId=null;sortMode=false;}
     originalSave();render();rememberServerDesigns();
    }
   }
   if(m.type==='shared'||m.type==='unshared')window.utSharingRefresh?.();
   utWatchedProject='@refresh';refreshFromServer();return;
  }
  if(m.type==='pins_snapshot'){
   const p=projects.find(x=>String(x.serverId||x.id)===String(m.project_id));
   if(p&&m.values&&typeof m.values==='object'){
    for(const [pin,value] of Object.entries(m.values))utRememberLivePin(p.serverId||p.id,pin,value);
    applyProjectSnapshot(p,m.values);
   }
   return;
  }
  if(m.type==='pin'||m.type==='update'){
   const p=projects.find(x=>String(x.serverId||x.id)===String(m.project||m.project_id));
   if(p){utRememberLivePin(p.serverId||p.id,m.pin,m.value);applyProjectPin(p,m.pin,m.value);}
  }
 }catch(error){console.error('WebSocket message handling failed',error);}};
 socket.onclose=()=>{if(ws!==socket)return;ws=null;utWatchedProject=null;
  for(const [pid,state] of utSystemStateByProject)utSystemStateByProject.set(pid,{...state,online:false});
  const p=projects.find(x=>String(x.id)===String(activeProjectId));if(p)utPaintSystemWidgets(p);
  if(ready){clearTimeout(retryTimer);retryTimer=setTimeout(startSocket,3500);}};
 socket.onerror=()=>{if(ws===socket){try{socket.close();}catch(_){}}};
 }catch(error){clearTimeout(retryTimer);retryTimer=setTimeout(startSocket,3500);}}

async function bootstrap(){
 clearTimeout(retryTimer);if(ws){try{ws.close();}catch(e){}ws=null;}
 showAuthLoading();loading=true;ready=false;
 try{
 const signedIn=await api('/api/me');utRecipientLayoutAccount=signedIn.role==='guest'?'':encodeURIComponent(String(signedIn.username||signedIn.id||''));const list=await api('/api/projects');const loaded=[];
 for(const m of list){const item=await api('/api/projects/'+encodeURIComponent(m.id));const d=item.design||{};const safe=m.access==='owner'?d:sharedDesign(d,m.id);const p={...safe,id:m.id,serverId:m.id,name:m.name,token:m.access==='owner'?m.token:'shared-'+m.id,utAccess:m.access||'owner',utViewOnly:!!m.view_only,utParentLinked:!!m.parent,utRevision:m.revision};if(!Array.isArray(p.widgets))p.widgets=[];if(!Array.isArray(p.tabs))p.tabs=[];applyProjectSnapshot(p,item.values);utRestoreTerminalScreens(p);loaded.push(p);}
 const who=await api('/api/me');
 document.body.classList.toggle('ut-guest-session',who.role==='guest');
 projects=(who.role==='guest'?loaded.filter(p=>!utGuestHiddenIds().has(String(p.serverId||p.id))).map((p,i)=>applyGuestLayout(p,null,i)):loaded);if(who.role!=='guest')utRestoreRecipientCards(projects);activeProjectId=null;activeTabId=null;loading=false;ready=true;originalSave();render();rememberServerDesigns();cover.style.display='none';document.documentElement.classList.add('ut-boot-ready');
 if(who.role==='guest'){
  document.body.classList.add('ut-guest-session');
  if(new URLSearchParams(location.hash.slice(1)).has('guest'))setTimeout(()=>{try{const code=utGuestCodeFromQr(new URLSearchParams(location.hash.slice(1)).get('guest'));openRedeem(true);const field=shareOverlay?.querySelector('input[aria-label="رمز المشاركة"]');if(field)field.value=code;}catch(e){showToast('رابط المشاركة غير صالح');}},300);
  shareButton.hidden=true;ownerTransferBtn.hidden=true;redeemButton.hidden=false;redeemButton.innerHTML='<span class="menu-icon" aria-hidden="true">♧</span><span>إضافة مشروع آخر برمز مشاركة</span>';
 }else{document.body.classList.remove('ut-guest-session');shareButton.hidden=false;ownerTransferBtn.hidden=false;redeemButton.hidden=false;redeemButton.textContent='إضافة مشروع من مستخدم آخر';}
 startSocket();
 window.utClonePromptFromLink?.();
 window.utRefreshPush?.();
 }catch(e){loading=false;console.error(e);if(String(e.message).includes('login required'))showLogin('');else showLogin('تعذر الاتصال بالسيرفر. تحقق من الإنترنت ثم أعد المحاولة.');}
}
window.utCloneReloadProjects=bootstrap;
bootstrap();
})();
