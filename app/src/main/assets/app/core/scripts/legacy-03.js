
(function(){
 // Independent same-origin API client: bridge internals are intentionally private.
 async function tgApi(path,opts={}){
  const response=await fetch(path,{credentials:'same-origin',cache:'no-store',...opts});
  if(response.status===401)throw Error('انتهت الجلسة؛ يرجى تسجيل الدخول من جديد');
  if(!response.ok)throw Error('HTTP '+response.status+' '+(await response.text()).slice(0,220));
  return response.json();
 }
 const tgJsonOpts=(method,data)=>({method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const dialog=document.getElementById('utTelegramDialog');
 const status=document.getElementById('utTgStatus');
 const inputToken=document.getElementById('utTgBotToken');
 const inputChat=document.getElementById('utTgChatId');
 const enabled=document.getElementById('utTgEnabled');
 const linkArea=document.getElementById('utTgLinkArea');
 const startLink=document.getElementById('utTgStartLink');
 const ownerCopyFallback=document.getElementById('utTgCopyFallback');
 let activeId=null,linkTimer=null,ownerLinkExpiry=0;
 // Uses the temporary link supplied by the server, never a generic bot URL.
 // execCommand is tried while the user gesture is active for Android WebViews;
 // if copying is blocked, leave a selectable text field available in the dialog.
 async function copyTelegramLink(link,field,expiresAt,notify){
  const href=link.getAttribute('href');
  if(!href||!/^https:\/\/t\.me\//i.test(href)||!expiresAt||Date.now()>=expiresAt){
   field.hidden=true;notify('انتهت صلاحية الرابط. أنشئ رابطاً جديداً وحاول مرة أخرى.');return;
  }
  field.value=href;field.hidden=false;field.focus();field.select();
  let success=false;
  try{success=!!document.execCommand('copy');}catch(_){/* WebView may block legacy copy. */}
  if(!success&&navigator.clipboard?.writeText){
   try{await navigator.clipboard.writeText(href);success=true;}catch(_){/* Keep manual field visible. */}
  }
  if(success){field.hidden=true;notify('تم نسخ الرابط. افتح Chrome والصقه، ثم اضغط Start في Telegram خلال 3 دقائق.');}
  else{field.focus();field.select();notify('تعذر النسخ التلقائي. اضغط مطولاً على الرابط الظاهر لنسخه يدوياً، ثم افتحه في Chrome.');}
 }
 document.getElementById('utTgCopyLink').addEventListener('click',()=>copyTelegramLink(startLink,ownerCopyFallback,ownerLinkExpiry,message));
 const endpoint=()=>'/api/projects/'+encodeURIComponent(activeId)+'/telegram';
 function message(text){status.textContent=String(text);}
 function stopLink(){if(linkTimer){clearTimeout(linkTimer);linkTimer=null;}}
 function ensureOwner(){const p=projects.find(p=>String(p.id)===String(activeProjectId));if(!p?.serverId||p.utAccess!=='owner'){showToast('إعداد Telegram متاح لمالك المشروع المتصل بالسيرفر فقط');return null;}return p;}
 window.utTelegramOpenDialog=async function(){
  const p=ensureOwner();if(!p)return;
  activeId=p.serverId;stopLink();linkArea.hidden=true;ownerCopyFallback.hidden=true;ownerCopyFallback.value='';ownerLinkExpiry=0;inputToken.value='';inputChat.value='';message('جاري تحميل الإعدادات…');
  if(!dialog.open)dialog.showModal();
  try{const info=await tgApi(endpoint());if(!dialog.open||activeId!==p.serverId)return;
   inputToken.value=String(info.bot_token||'');inputChat.value=info.chat_id||'';enabled.checked=info.enabled!==false;
   inputToken.placeholder=info.has_bot?'رمز محفوظ؛ اترك الحقل فارغاً للاحتفاظ به':'أدخل رمز BotFather';
   message(info.server_ready?'تم تجهيز Telegram للإرسال عبر السيرفر':info.has_bot?'يمكن للمستخدمين الاشتراك عبر الأيقونة، أو إضافة Chat ID':'الرجاء إدخال رمز البوت وحفظه');await refreshSubscribers();
  }catch(err){message('تعذر تحميل الإعدادات: '+String(err.message||err));}
 };
 async function saveTelegram(){
  if(!activeId)return false;
  const args={chat_id:inputChat.value.trim(),enabled:enabled.checked};
  if(inputToken.value.trim())args.bot_token=inputToken.value.trim();
  try{const info=await tgApi(endpoint(),tgJsonOpts('PUT',args));inputToken.value=String(info.bot_token||'');inputChat.value=info.chat_id||'';
   message(info.server_ready?'تم حفظ إعدادات Telegram وتفعيل إرسال السيرفر':'تم الحفظ. أضف مشتركاً عبر الأيقونة أو Chat ID');await refreshSubscribers();return true;
  }catch(err){message('فشل الحفظ: '+String(err.message||err));return false;}
 }
 document.getElementById('utTgSave').addEventListener('click',saveTelegram);
 document.getElementById('utTgLink').addEventListener('click',async()=>{
  stopLink();linkArea.hidden=true;ownerCopyFallback.hidden=true;ownerCopyFallback.value='';ownerLinkExpiry=0;
  if(!await saveTelegram())return;
  try{const reply=await tgApi(endpoint()+'/link',tgJsonOpts('POST',{}));
   startLink.href=reply.url;ownerLinkExpiry=Date.now()+Number(reply.expires_in||180)*1000;linkArea.hidden=false;message('افتح رابط البوت أو انسخه إلى Chrome واضغط Start خلال 3 دقائق.');
   const selected=activeId;let remaining=58;
   const check=async()=>{
    if(!dialog.open||activeId!==selected||remaining--<=0){stopLink();return;}
    try{const result=await tgApi(endpoint()+'/link-status');
     if(result.status==='linked'){inputChat.value=result.chat_id;stopLink();linkArea.hidden=true;ownerCopyFallback.hidden=true;ownerLinkExpiry=0;message('اكتمل الربط التلقائي. صار السيرفر جاهزاً للإرسال.');return;}
     if(result.status==='expired'){stopLink();linkArea.hidden=true;ownerCopyFallback.hidden=true;ownerLinkExpiry=0;message('انتهت مهلة الربط. أعد المحاولة.');return;}
     if(result.status==='error'){stopLink();message(result.message||'تعذر قراءة رسائل البوت');return;}
    }catch(err){message('انتظار الاتصال: '+String(err.message||err));}
    linkTimer=setTimeout(check,3000);
   };linkTimer=setTimeout(check,3000);
  }catch(err){message('تعذر بدء الربط: '+String(err.message||err));}
 });
 document.getElementById('utTgTest').addEventListener('click',async()=>{
  if(!await saveTelegram())return;
  try{const result=await tgApi(endpoint()+'/test',tgJsonOpts('POST',{}));message(result.ok?'تم إرسال رسالة الاختبار إلى Telegram':'لم يتم إرسال الاختبار');}
  catch(err){message('فشل الاختبار: '+String(err.message||err));}
 });
 async function refreshSubscribers(){
  const container=document.getElementById('utTgSubscribers');
  if(!activeId||!dialog.open)return;
  try{
   const data=await tgApi(endpoint()+'/subscribers');container.replaceChildren();
   for(const member of (data.subscribers||[])){
    const row=document.createElement('div'),label=document.createElement('span'),remove=document.createElement('button');
    label.textContent=(member.name||'Telegram')+' · '+member.chat_id;
    remove.type='button';remove.textContent='إلغاء';remove.addEventListener('click',async()=>{
     if(!await utConfirm('إلغاء اشتراك هذا المستخدم؟',{danger:true,confirmLabel:"إلغاء الاشتراك"}))return;
     try{await tgApi(endpoint()+'/subscribers/revoke',tgJsonOpts('POST',{chat_id:member.chat_id}));await refreshSubscribers();}catch(e){message('تعذر إلغاء الاشتراك');}
    });row.append(label,remove);container.append(row);
   }
   if(!data.subscribers?.length)container.textContent='لا يوجد مشتركون بعد.';
  }catch(_){container.textContent='تعذر تحميل المشتركين';}
 }
 function close(){stopLink();ownerCopyFallback.hidden=true;ownerLinkExpiry=0;inputToken.value='';if(dialog.open)dialog.close();}
 document.getElementById('utTgClose').addEventListener('click',close);
 dialog.addEventListener('close',stopLink);
 const subDialog=document.getElementById('utTgSubscribeDialog');
 const subStatus=document.getElementById('utTgSubscribeState');
 const subStart=document.getElementById('utTgSubscribeStart');
 const subLink=document.getElementById('utTgSubscribeLink');
 const subCopy=document.getElementById('utTgSubscribeCopy');
 const subCopyFallback=document.getElementById('utTgSubscribeCopyFallback');
 const subCancel=document.getElementById('utTgUnsubscribe');
 let subProject=null,subTimer=null,subCode=null,subLinkExpiry=0;
 subCopy.addEventListener('click',()=>copyTelegramLink(subLink,subCopyFallback,subLinkExpiry,text=>{subStatus.textContent=text;}));
 function subResetLink(){subLink.hidden=true;subCopy.hidden=true;subLink.removeAttribute('href');subCopyFallback.hidden=true;subCopyFallback.value='';subLinkExpiry=0;}
 function subKey(){return 'ultra_telegram_subscription_'+String(subProject||'');}
 function subStop(){if(subTimer){clearTimeout(subTimer);subTimer=null;}}
 function subClose(){subStop();subResetLink();if(subDialog.open)subDialog.close();}
 document.getElementById('utTgSubscribeClose').addEventListener('click',subClose);
 subDialog.addEventListener('close',subStop);
 async function subRefresh(){
  if(!subProject||!subDialog.open)return;
  const saved=localStorage.getItem(subKey())||'';
  if(!saved){subStatus.textContent='غير مشترك. اضغط اشتراك لربط حسابك الخاص في Telegram.';subStart.hidden=false;subCancel.hidden=true;return;}
  try{const res=await tgApi('/api/projects/'+encodeURIComponent(subProject)+'/telegram/subscription',tgJsonOpts('POST',{subscription_key:saved}));
   subStatus.textContent=res.subscribed?'أنت مشترك بالتنبيهات الخاصة لهذا المشروع.':'هذا الاشتراك لم يعد فعالاً.';
   subStart.hidden=!!res.subscribed;subCancel.hidden=!res.subscribed;
   if(!res.subscribed)localStorage.removeItem(subKey());
  }catch(_){subStatus.textContent='تعذر التحقق من الاشتراك. أعد المحاولة.';}
 }
 window.utTelegramOpenSubscribe=async function(){
  const p=projects.find(x=>String(x.id)===String(activeProjectId));
  if(!p?.serverId){showToast('يجب الاتصال بالسيرفر أولاً');return;}
  subProject=String(p.serverId);subCode=null;subStop();subResetLink();
  if(!subDialog.open)subDialog.showModal();await subRefresh();
 };
 subStart.addEventListener('click',async()=>{
  if(!subProject)return;
  subStart.disabled=true;subResetLink();subStatus.textContent='جاري إنشاء رابط شخصي مؤقت...';
  try{
   const pid=subProject,res=await tgApi('/api/projects/'+encodeURIComponent(pid)+'/telegram/subscribe',tgJsonOpts('POST',{}));
   if(pid!==subProject)return;
   subCode=res.code;subLink.href=res.url;subLinkExpiry=Date.now()+Number(res.expires_in||180)*1000;subLink.hidden=false;subCopy.hidden=false;
   subStatus.textContent='افتح بوت Telegram، أو انسخ الرابط وافتحه من Chrome واضغط START خلال 3 دقائق. بعدها ارجع للتطبيق.';
   let retries=0;
   const poll=async()=>{
    if(!subDialog.open||subProject!==pid||subCode!==res.code||retries++>=58){subStop();return;}
    try{
     const answer=await tgApi('/api/projects/'+encodeURIComponent(pid)+'/telegram/subscribe-status?code='+encodeURIComponent(res.code));
     if(answer.status==='linked'){
      localStorage.setItem(subKey(),answer.subscription_key);subStop();subResetLink();
      subStatus.textContent='اكتمل الاشتراك. ستصلك تنبيهات المشروع برسائل خاصة.';
      subStart.hidden=true;subCancel.hidden=false;return;
     }
     if(['expired','error'].includes(answer.status)){
      subStop();subResetLink();subStatus.textContent=answer.message||'انتهت مهلة الربط. أعد المحاولة.';return;
     }
    }catch(_){subStatus.textContent='تعذر التحقق من الاشتراك؛ حاول الانتظار أو إعادة فتح النافذة.';}
    subTimer=setTimeout(poll,3000);
   };subTimer=setTimeout(poll,3000);
  }catch(e){subStatus.textContent='لا يمكن بدء الاشتراك: '+String(e.message||e);}
  finally{subStart.disabled=false;}
 });
 subCancel.addEventListener('click',async()=>{
  const key=localStorage.getItem(subKey());if(!key)return;
  try{await tgApi('/api/projects/'+encodeURIComponent(subProject)+'/telegram/unsubscribe',tgJsonOpts('POST',{subscription_key:key}));localStorage.removeItem(subKey());subResetLink();await subRefresh();}
  catch(e){subStatus.textContent='تعذر إلغاء الاشتراك: '+String(e.message||e);}
 });
 let hold=null,startX=0,startY=0,activeHoldPointer=null,suppressSubscribeUntil=0;
 function clearHold(){if(hold){clearTimeout(hold);hold=null;}activeHoldPointer=null;}
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-telegram-open]');if(!btn)return;
  // The synthetic click after a 5-second press belongs to owner settings.
  if(Date.now()<suppressSubscribeUntil){e.preventDefault();return;}
  if(sortMode||dialog.open||subDialog.open)return;
  e.preventDefault();window.utTelegramOpenSubscribe();
 });
 widgetGrid.addEventListener('pointerdown',e=>{
  if(sortMode||e.button!==0||!e.isPrimary)return;
  const face=e.target.closest('.ut-tg-face[data-telegram-open]');if(!face)return;
  clearHold();startX=e.clientX;startY=e.clientY;activeHoldPointer=e.pointerId;
  hold=setTimeout(()=>{hold=null;activeHoldPointer=null;
   if(!sortMode){suppressSubscribeUntil=Date.now()+1200;window.utTelegramOpenDialog();}
  },5000);
 },{passive:true});
 widgetGrid.addEventListener('pointermove',e=>{
  if(activeHoldPointer===e.pointerId&&(Math.abs(e.clientX-startX)>10||Math.abs(e.clientY-startY)>10))clearHold();
 },{passive:true});
 for(const event of ['pointerup','pointercancel','pointerleave'])widgetGrid.addEventListener(event,e=>{
  if(activeHoldPointer===e.pointerId)clearHold();
 },{passive:true});
 // Prevent Android's default context menu from interrupting the 5-second hold.
 widgetGrid.addEventListener('contextmenu',e=>{if(e.target.closest('.ut-tg-face'))e.preventDefault();});
 window.utAddTelegramWidget=function(){
  const p=ensureOwner();if(!p)return;
  const prior=utAllProjectWidgets(p).find(w=>w.type==='telegram');
  if(prior){window.utTelegramOpenDialog();return;}
  const item={id:'tg-'+Date.now().toString(36),type:'telegram',title:'Telegram',slot:0,virtualNumber:null,dataSource:'ultra'};
  preserveGridGeometry(item,null,p);
  p.widgets.push(item);save();render();
  flushDesignSync(String(p.serverId)).then(()=>window.utTelegramOpenDialog()).catch(err=>{
   console.warn('Telegram widget save failed',err);showToast('تعذر حفظ مؤشر Telegram على السيرفر؛ تحقق من الاتصال');
  });
 };
})();
