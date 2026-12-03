
(()=>{
 const menu=document.getElementById('toolsMenu');if(!menu)return;
 const button=document.createElement('button');button.type='button';button.textContent='إدارة المشاريع الأب';
 button.style.cssText='display:none;width:100%;padding:12px;border-radius:9px;background:transparent;color:#a8ffdc;border:1px solid transparent;text-align:right;font:inherit';
 const logoutButton=menu.querySelector('#utLogoutBtn');
 if(logoutButton)menu.insertBefore(button,logoutButton);else menu.appendChild(button);
 let parentMenuPermissionRequest=0;
 async function refreshParentMenuAccess(){
  const request=++parentMenuPermissionRequest;
  try{const who=await api('/api/me');if(request!==parentMenuPermissionRequest)return;
   const eligible=(who.role==='admin'||who.parent_creator===true)&&who.enabled!==false;
   button.style.display=eligible?'flex':'none';button.disabled=!eligible;
  }catch(_){if(request===parentMenuPermissionRequest){button.style.display='none';button.disabled=true;}}
 }
 const menuObserver=new MutationObserver(()=>{if(!menu.hidden)refreshParentMenuAccess();});
 menuObserver.observe(menu,{attributes:true,attributeFilter:['hidden']});
 refreshParentMenuAccess();
 const d=document.createElement('dialog');d.id='utParentDialog';
 d.innerHTML=`<header class="ut-parent-head"><h2>ULTRA TECH | المشاريع الأب</h2><button type="button" id="utParentClose">×</button></header>
 <div class="ut-parent-body">
 <section class="ut-parent-section" id="utParentPublishArea"><div class="ut-parent-header-row"><strong>المشاريع المشاركة كأب</strong></div><div class="ut-parent-inline"><select id="utParentSource" aria-label="اختر مشروعاً تملكه"></select><button id="utParentPublish" type="button">＋ إضافة مشاركة</button></div><div id="utParentShareList" class="ut-parent-card-list" aria-live="polite"></div><p class="ut-parent-note">اختر مشروعاً ثم اضغط إضافة مشاركة. يظهر المشروع كبطاقة مستقلة؛ رمز QR متاح من زر إظهار الرمز في أي وقت. حذف المشاركة لا يحذف المشاريع المورّثة.</p></section>
 <section class="ut-parent-section ut-parent-firmware-list" id="utParentFirmwareArea" hidden><div class="ut-parent-header-row"><strong>إعلانات إصدارات الفيرموير</strong><button id="utParentFirmwareNew" type="button">＋ إضافة إعلان جديد</button></div><select id="utParentFirmwareProject" aria-label="مشروع الأب للإعلانات"></select><div id="utParentFirmwareList" class="ut-parent-card-list" aria-live="polite"></div><div id="utParentFirmwareEditor" class="ut-parent-firmware-editor" hidden><strong id="utParentFirmwareEditorTitle">إضافة إعلان جديد</strong><input id="utParentFirmwareVersion" maxlength="40" placeholder="الإصدار، مثال 1.2.0"><input id="utParentFirmwarePin" placeholder="Virtual Pin إصدار الجهاز، مثال V120" aria-label="Virtual Pin لتأكيد الإصدار المثبت" inputmode="text"><div class="ut-parent-firmware-file"><label for="utParentFirmwareKey">معرّف المشروع لدى ESP (ثابت لكل المشروع)</label><input id="utParentFirmwareKey" placeholder="مثال inverter_main" maxlength="32" autocapitalize="none" spellcheck="false"><label for="utParentFirmwareFile">ارفع ملف تحديث ESP (.bin حتى 4MB)</label><input id="utParentFirmwareFile" type="file" accept=".bin,application/octet-stream"><span id="utParentFirmwareFileHint">ارفع ملف الفيرموير قبل نشر الإعلان؛ عند التعديل يمكنك الإبقاء على الملف السابق.</span></div><textarea id="utParentFirmwareNotes" maxlength="2000" rows="3" placeholder="التغييرات في الإصدار"></textarea><div class="ut-parent-edit-actions"><button id="utParentFirmwarePublish" type="button">حفظ الإعلان</button><button id="utParentFirmwareCancel" type="button">إلغاء</button></div></div><p class="ut-parent-note">تُحسب الأجهزة التي أبلغت عبر Virtual Pin بإصدار يطابق الإعلان؛ الأجهزة دون قراءة مطابقة تُحسب ضمن المتبقي. الإعلانات للتنبيه فقط، ولا يبدأ OTA تلقائياً.</p></section>
 <output id="utParentStatus" role="status"></output></div>`;
 document.body.appendChild(d);
 const codeDialog=document.createElement('dialog');codeDialog.id='utParentCodeDialog';
 codeDialog.innerHTML=`<div class="ut-code-head"><strong>ULTRA TECH | رمز مشاركة الأب</strong><button id="utParentCodeClose" type="button">إغلاق</button></div><input id="utParentSavedCode" readonly aria-label="رمز المشاركة"><canvas id="utParentSavedQr" width="300" height="300" hidden></canvas><div class="ut-code-actions"><button id="utParentSavedCopy" type="button">نسخ الرمز</button><button id="utParentCodeDone" type="button">تم</button></div>`;
 document.body.appendChild(codeDialog);
 const codeEl=id=>codeDialog.querySelector('#'+id);
 codeEl('utParentCodeClose').onclick=()=>codeDialog.close();
 codeEl('utParentCodeDone').onclick=()=>codeDialog.close();

 const $=id=>d.querySelector('#'+id), status=s=>{$('utParentStatus').textContent=s;};
 const opts=(method,data)=>({method,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data||{})});
 async function api(path,options){const response=await fetch(path,options||{credentials:'same-origin',cache:'no-store'});if(!response.ok){const detail=(await response.text()).slice(0,130);throw Error('HTTP '+response.status+' '+path+': '+detail);}return response.json();}
 function fillSelect(select,items){
 const previous=select.value;select.replaceChildren();
 for(const [value,name] of items){const option=document.createElement('option');option.value=value;option.textContent=name;select.appendChild(option);}
 if([...select.options].some(o=>o.value===previous))select.value=previous;
 select.dispatchEvent(new Event('ut-select-refresh'));
}
// Styled listbox with the same native select value and change events.
function styleParentSelect(sel){
 const wrap=document.createElement('div');wrap.className='ut-share-select-wrap ut-share-select-wide';
 const trigger=document.createElement('button');trigger.type='button';trigger.className='ut-share-select-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
 const label=document.createElement('span');label.className='ut-share-select-label';
 const arrow=document.createElement('span');arrow.className='ut-share-select-chevron';arrow.textContent='⌄';trigger.append(label,arrow);
 const list=document.createElement('div');list.className='ut-share-select-options';list.hidden=true;list.setAttribute('role','listbox');
 const close=()=>{list.hidden=true;trigger.setAttribute('aria-expanded','false');wrap.classList.remove('is-open');};
 const rebuild=()=>{label.textContent=sel.selectedOptions[0]?.textContent||'لا توجد مشاريع';list.replaceChildren();for(const o of sel.options){const b=document.createElement('button');b.type='button';b.className='ut-share-select-option';b.setAttribute('role','option');b.setAttribute('aria-selected',String(o.value===sel.value));b.textContent=o.textContent;b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));close();trigger.focus();};list.appendChild(b);}};
 trigger.onclick=()=>{const open=list.hidden;list.hidden=!open;trigger.setAttribute('aria-expanded',String(open));wrap.classList.toggle('is-open',open);if(open)rebuild();};
 wrap.onkeydown=e=>{if(e.key==='Escape')close();};
 document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target))close();});
 sel.classList.add('ut-share-select-native');sel.parentNode.insertBefore(wrap,sel);wrap.append(sel,trigger,list);
 sel.addEventListener('ut-select-refresh',rebuild);sel.addEventListener('change',rebuild);rebuild();
}

 function paintQr(code,canvas=$('utParentQr')){canvas.hidden=true;if(!window.UltraQRCode||!window.UltraQRErrorCorrectLevel){status('الرمز النصي جاهز؛ مكتبة توليد QR غير متاحة.');return;}
  try{const qr=new UltraQRCode(0,UltraQRErrorCorrectLevel.M);qr.addData('UTPARENT1|'+code);qr.make();const ctx=canvas.getContext('2d'),n=qr.getModuleCount(),size=Math.floor(300/(n+8)),o=Math.floor((300-(n+8)*size)/2);ctx.fillStyle='#fff';ctx.fillRect(0,0,300,300);ctx.fillStyle='#082d2f';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.modules[y][x])ctx.fillRect(o+(x+4)*size,o+(y+4)*size,size,size);canvas.hidden=false;}catch(err){status('رمز الاشتراك جاهز، وتعذّر رسم QR: '+err.message);}}
 function cleanCode(raw){const code=String(raw||'').trim().replace(/^UTPARENT1[|:]/i,'');if(!/^[A-Za-z0-9_-]{32,128}$/.test(code))throw Error('رمز المشروع الأب غير صالح');return code;}
 let shareTemplates=[], firmwareNotices=[], firmwareEditingId=null;
 const firmwareList=$('utParentFirmwareList'), shareList=$('utParentShareList');
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const addButton=(parent,text,cls,callback)=>{const b=el('button',cls,text);b.type='button';b.onclick=callback;parent.append(b);return b;};
 const ownTemplate=(t)=>shareTemplates.some(item=>item.code===t.code);
 async function confirmAction(message,title,ok){if(typeof window.utConfirm==='function')return !!(await window.utConfirm(message,{title,confirmLabel:ok,ok,danger:true}));return window.confirm(message);}
 function openCode(code){codeEl('utParentSavedCode').value=code;paintQr(code,codeEl('utParentSavedQr'));if(!codeDialog.open)codeDialog.showModal();}
 codeEl('utParentSavedCopy').onclick=async()=>{try{await navigator.clipboard.writeText(codeEl('utParentSavedCode').value);status('تم نسخ الرمز');}catch(_){codeEl('utParentSavedCode').select();status('حدّد الرمز وانسخه يدوياً');}};
 function renderShares(){
  shareList.replaceChildren();
  if(!shareTemplates.length){shareList.append(el('div','ut-parent-empty','لا توجد مشاريع مشاركة. اختر مشروعاً واضغط «إضافة مشاركة».'));return;}
  for(const item of shareTemplates){
   const card=el('article','ut-parent-rule');card.dataset.parentCode=item.code;
   const info=el('div','ut-parent-rule-main');info.append(el('strong','',item.name||'مشروع أب'));
   info.append(el('small','',(item.accepting_subscribers===false?'الاشتراكات متوقفة':'الاشتراكات مفعّلة')+' · النسخ المورّثة: '+(item.subscribers||0)+' · المتصلة: '+(item.connected_subscribers||0)));
   const actions=el('div','ut-parent-rule-buttons');
   addButton(actions,'إظهار الرمز','',()=>openCode(item.code));
   addButton(actions,item.accepting_subscribers===false?'معطل':'مفعل',item.accepting_subscribers===false?'ut-parent-paused':'ut-parent-active',async()=>{
    const desired=item.accepting_subscribers===false;try{await api('/api/parent-projects/'+encodeURIComponent(item.code)+'/subscription-state',opts('PUT',{accepting_subscribers:desired}));await refreshShares();status(desired?'تم فتح الاشتراكات':'تم إيقاف الاشتراكات الجديدة');}catch(e){status('تعذّر تغيير حالة الاشتراكات: '+e.message);}
   });
   addButton(actions,'حذف','ut-parent-danger',async()=>{
    if(!await confirmAction('حذف مشاركة «'+item.name+'» سيبطل رمزها، لكنه لن يحذف أي مشروع مورّث أو يوقف توريثه.','حذف مشاركة المشروع الأب','حذف المشاركة'))return;
    try{const result=await api('/api/parent-projects/'+encodeURIComponent(item.code),{method:'DELETE',credentials:'same-origin',cache:'no-store'});
     // Remove only after server success, immediately; never leave selected/greyed cards.
     shareTemplates=shareTemplates.filter(x=>x.code!==item.code);renderShares();
     await refreshShares();status('حُذفت المشاركة وبقيت '+(result.subscribers_retained||0)+' نسخة مورّثة.');
    }catch(e){status('تعذّر حذف المشاركة: '+e.message);}
   });
   card.append(info,actions);shareList.append(card);
  }
 }
 async function refreshShares(){shareTemplates=await api('/api/parent-projects');renderShares();}
 async function refreshFirmware(){
  const pid=$('utParentFirmwareProject').value;
  if(!pid){firmwareNotices=[];renderFirmware();return;}
  const response=await api('/api/projects/'+encodeURIComponent(pid)+'/parent-firmware-notices');
  firmwareNotices=Array.isArray(response.notices)?response.notices:[];renderFirmware();
 }
 function renderFirmware(){
  firmwareList.replaceChildren();
  if(!firmwareNotices.length){firmwareList.append(el('div','ut-parent-empty','لا توجد إعلانات لهذا المشروع. اضغط «إضافة إعلان جديد».'));return;}
  for(const item of [...firmwareNotices].reverse()){
   const card=el('article','ut-parent-rule');
   const info=el('div','ut-parent-rule-main');info.append(el('strong','','الإصدار '+item.version));
   info.append(el('small','',(item.enabled===false?'الإعلان معطل':'الإعلان مفعل')+' · '+(item.notes||'').slice(0,90)));
   info.append(el('small','',item.firmware_url?'ملف BIN محفوظ · معرّف ESP: '+(item.device_key||'—'):'لا يوجد ملف BIN مرتبط'));
   const progress=item.progress||{};
   const countLabel=progress.verified
    ? 'تم التحديث: '+progress.updated+' · المتبقي: '+progress.remaining+' · الإجمالي: '+progress.total
    : 'النسخ المورّثة: '+(progress.total??'—')+' · عدد المحدّثة غير متاح حتى تحديد Virtual Pin للإصدار';
   info.append(el('small','ut-parent-firmware-progress',countLabel));
   const actions=el('div','ut-parent-rule-buttons');
   addButton(actions,item.enabled===false?'معطل':'مفعل',item.enabled===false?'ut-parent-paused':'ut-parent-active',async()=>{
    await firmwareAction({action:'toggle',id:item.id,enabled:item.enabled===false},'تم تحديث حالة الإعلان');
   });
   addButton(actions,'تعديل','',()=>openFirmwareEditor(item));
   addButton(actions,'حذف','ut-parent-danger',async()=>{
    if(!await confirmAction('حذف إعلان الإصدار «'+item.version+'»؟ لن يُحذف أي مشروع أو فيرموير.','حذف إعلان الفيرموير','حذف الإعلان'))return;
    await firmwareAction({action:'delete',id:item.id},'تم حذف الإعلان');
   });
   card.append(info,actions);firmwareList.append(card);
  }
 }
 function openFirmwareEditor(item=null){
  firmwareEditingId=item?item.id:null;
  $('utParentFirmwareEditorTitle').textContent=item?'تعديل إعلان الإصدار':'إضافة إعلان جديد';
  $('utParentFirmwareVersion').value=item?.version||'';$('utParentFirmwareNotes').value=item?.notes||'';
  $('utParentFirmwarePin').value=item?.version_pin||'';
  $('utParentFirmwareKey').value=item?.device_key||'';
  $('utParentFirmwareKey').readOnly=!!item?.device_key;
  $('utParentFirmwareFile').value='';
  $('utParentFirmwareFileHint').textContent=item?.firmware_url?'الملف الحالي محفوظ؛ اختر ملفاً جديداً فقط إذا أردت استبداله بإصدار آخر.':'اختر ملف BIN صالحاً قبل نشر الإعلان.';
  $('utParentFirmwareEditor').hidden=false;$('utParentFirmwareVersion').focus();
 }
 function closeFirmwareEditor(){firmwareEditingId=null;$('utParentFirmwareEditor').hidden=true;}
 async function firmwareAction(payload,success){
  try{const pid=$('utParentFirmwareProject').value;if(!pid)throw Error('اختر مشروعاً');
   await api('/api/projects/'+encodeURIComponent(pid)+'/parent-firmware-notice',opts('PUT',payload));
   await refreshFirmware();status(success);
  }catch(e){status('تعذّر حفظ إعلان الفيرموير: '+e.message);}
 }
 $('utParentFirmwareNew').onclick=()=>openFirmwareEditor();
 $('utParentFirmwareCancel').onclick=closeFirmwareEditor;
 $('utParentFirmwareProject').onchange=()=>{closeFirmwareEditor();refreshFirmware().catch(e=>status(e.message));};
 $('utParentFirmwarePublish').onclick=async()=>{
  const version=$('utParentFirmwareVersion').value.trim(),notes=$('utParentFirmwareNotes').value.trim();
  const version_pin=$('utParentFirmwarePin').value.trim().toUpperCase();
  if(version_pin&&(!/^V(?:0|[1-9][0-9]{0,4})$/.test(version_pin)||Number(version_pin.slice(1))>65535)){status('Virtual Pin غير صالح، مثال V120');return;}
  if(!/^[A-Za-z0-9._-]{1,40}$/.test(version)||!notes||notes.length>2000){status('أدخل إصداراً صالحاً وتفاصيل التحديث');return;}
  const pid=$('utParentFirmwareProject').value;
  const firmwareFile=$('utParentFirmwareFile').files?.[0];
  const existing=firmwareEditingId?firmwareNotices.find(n=>String(n.id)===String(firmwareEditingId)):null;
  const deviceKey=$('utParentFirmwareKey').value.trim().toLowerCase();
  if(!/^[a-z][a-z0-9_-]{1,31}$/.test(deviceKey)&&!existing?.device_key){status('أدخل معرّف المشروع: من 2 إلى 32 حرفاً إنجليزياً صغيراً أو رقماً أو _ أو -');return;}
  if(!firmwareFile&&!(existing&&existing.firmware_url)){status('اختر ملف BIN أولاً؛ رابط التحديث يُنشأ تلقائياً بعد الرفع.');return;}
  if(firmwareFile&&(firmwareFile.size>4*1024*1024||firmwareFile.size<256||!firmwareFile.name.toLowerCase().endsWith('.bin'))){status('يجب اختيار ملف .bin حجمه بين 256 بايت و4 ميغابايت');return;}
  const saveButton=$('utParentFirmwarePublish');saveButton.disabled=true;
  try{
    let firmware_upload_id;
    if(firmwareFile){
      status('جارٍ رفع ملف الفيرموير...');
      const resp=await fetch('/api/projects/'+encodeURIComponent(pid)+'/parent-firmware-upload',{
        method:'POST',credentials:'same-origin',cache:'no-store',
        headers:{'Content-Type':'application/octet-stream','X-UT-Firmware-Key':deviceKey},body:firmwareFile});
      if(!resp.ok)throw Error('رفع الفيرموير HTTP '+resp.status+': '+(await resp.text()).slice(0,150));
      firmware_upload_id=(await resp.json()).upload_id;
    }
    await api('/api/projects/'+encodeURIComponent(pid)+'/parent-firmware-notice',opts('PUT',{
      action:firmwareEditingId?'update':'create',id:firmwareEditingId||undefined,version,notes,version_pin,firmware_upload_id,
      device_key:deviceKey}));
    closeFirmwareEditor();await refreshFirmware();status('تم حفظ إعلان الفيرموير. لن يبدأ OTA قبل موافقة المشترك.');
  }catch(e){status('تعذّر حفظ الإعلان: '+e.message);}
  finally{saveButton.disabled=false;}
 };
 async function refresh(){
  const who=await api('/api/me');
  const list=await api('/api/projects');const owned=list.filter(p=>p.access==='owner'&&!p.parent);
  fillSelect($('utParentSource'),owned.map(p=>[p.id,p.name]));
  fillSelect($('utParentFirmwareProject'),owned.map(p=>[p.id,p.name]));
  const can=who.role==='admin'||who.parent_creator===true;
  $('utParentPublishArea').hidden=!can;$('utParentFirmwareArea').hidden=!can;
  if(can){await refreshShares();await refreshFirmware();}
 }
 button.onclick=async()=>{
  try{const who=await api('/api/me');if(who.role!=='admin'&&who.parent_creator!==true){button.style.display='none';return;}}
  catch(_){button.style.display='none';return;}
  if(typeof closeToolsMenu==='function')closeToolsMenu();status('جارٍ تحميل المشاريع...');d.showModal();
  try{await refresh();status('اختر مشروعاً لإضافة مشاركة، أو تحكم بالمشاركات والإعلانات المحفوظة.');}
  catch(e){status(e.message.includes('HTTP 404 /api/parent-projects:')?'تعذّر تحميل المشاريع: خدمة إدارة المشاريع الأب غير مسجّلة على السيرفر (404). تأكد من وجود backend/parent_projects.py مع النسخة المطابقة من backend/server.py ثم أعد تشغيل الخدمة. التفاصيل: '+e.message:'تعذّر تحميل المشاريع: '+e.message);}
 };
 $('utParentPublish').onclick=async()=>{
  const id=$('utParentSource').value;if(!id){status('اختر مشروعاً أولاً');return;}
  if(shareTemplates.some(t=>String(t.project_id)===String(id))){status('هذا المشروع موجود في المشاركات. استخدم زر إظهار الرمز أو التحكم في اشتراكاته.');return;}
  try{await api('/api/projects/'+encodeURIComponent(id)+'/publish-parent',opts('POST'));
   await refreshShares();status('تمت إضافة المشروع إلى قائمة المشاريع المشاركة. افتح «إظهار الرمز» لعرض QR والرمز.');}
  catch(e){status('تعذّر إضافة المشاركة: '+e.message);}
 };
 $('utParentClose').onclick=()=>{codeDialog.open&&codeDialog.close();d.close();};
 styleParentSelect($('utParentSource'));styleParentSelect($('utParentFirmwareProject'));
 // Firmware notices are announced below the header. Approval only records consent;
 // the ordinary manual OTA process remains unchanged and never auto-starts.
 const banner=document.createElement('div');banner.id='utParentFirmwareBanner';
 const bannerText=document.createElement('button');bannerText.type='button';bannerText.className='ut-parent-banner-text';
 bannerText.textContent='يوجد تحديث جديد لمزيد من التفاصيل اضغط هنا';
 const bannerClose=document.createElement('button');bannerClose.type='button';bannerClose.className='ut-parent-banner-x';bannerClose.textContent='×';bannerClose.setAttribute('aria-label','إخفاء التنبيه');
 banner.append(bannerText,bannerClose);
 (document.querySelector('.ultra-topbar')||document.querySelector('.topbar'))?.insertAdjacentElement('afterend',banner);
 const detailsDialog=document.createElement('dialog');detailsDialog.id='utParentFirmwareDetails';
 detailsDialog.innerHTML='<h3>ULTRA TECH | تحديث الفيرموير</h3><div class="ut-parent-release-notes"></div><div class="ut-parent-actions"><button class="ut-update" type="button">تحديث</button><button class="ut-cancel" type="button">إلغاء</button></div>';
 document.body.appendChild(detailsDialog);
 const detailsText=detailsDialog.querySelector('.ut-parent-release-notes');
 const updateBtn=detailsDialog.querySelector('.ut-update');
 detailsDialog.querySelector('.ut-cancel').onclick=()=>detailsDialog.close();
 let noticeSerial=0,activeNotice=null,activeChildId=null,dismissed=new Set();
 bannerClose.onclick=()=>{if(activeChildId&&activeNotice)dismissed.add(activeChildId+'|'+activeNotice.version);banner.style.display='none';};
 bannerText.onclick=()=>{if(!activeNotice)return;detailsText.textContent='الإصدار: '+activeNotice.version+'\nمعرّف الجهاز: '+(activeNotice.device_key||'—')+'\n\nالتغييرات:\n'+activeNotice.notes+'\n\nلن يبدأ التحديث دون الضغط على «تحديث». تأكد من بقاء جهاز ESP مزوداً بالطاقة.';detailsDialog.showModal();};
 updateBtn.onclick=async()=>{
  if(!activeChildId||!activeNotice)return;
  if(!activeNotice.firmware_url){detailsText.textContent+='\n\nلا يوجد ملف فيرموير مرفوع لهذا الإعلان.';return;}
  updateBtn.disabled=true;
  try{
   const result=await api('/api/projects/'+encodeURIComponent(activeChildId)+'/parent-firmware-start',opts('POST',{version:activeNotice.version,confirm:true}));
   detailsDialog.close();status(result.message||'تم إرسال طلب التحديث لجهاز ESP.');
   // Keep the banner until the device reports the installed version.
  }catch(e){detailsText.textContent+='\n\nتعذّر بدء التحديث: '+e.message;}
  finally{updateBtn.disabled=false;}
 };
 async function checkFirmware(id){const serial=++noticeSerial;banner.style.display='none';activeNotice=null;activeChildId=null;if(!id)return;
  try{const r=await api('/api/projects/'+encodeURIComponent(id)+'/parent-info');if(serial!==noticeSerial||!r.firmware_notice)return;
   const notice=r.firmware_notice;activeNotice=notice;activeChildId=id;
   if(dismissed.has(id+'|'+notice.version))return;
   banner.style.display='flex';
  }catch(err){banner.style.display='none';}}
 const oldOpen=window.openProject;
 if(typeof oldOpen==='function')window.openProject=function(id){const result=oldOpen.apply(this,arguments);const project=typeof projects!=='undefined'?projects.find(p=>String(p.id)===String(id)):null;if(project?.utParentLinked)checkFirmware(project.serverId||project.id);else {++noticeSerial;banner.style.display='none';}return result;};
 document.getElementById('backBtn')?.addEventListener('click',()=>{++noticeSerial;banner.style.display='none';});
 setInterval(()=>{try{if(document.visibilityState!=='visible'||!activeProjectId)return;const project=projects.find(p=>String(p.id)===String(activeProjectId));if(project?.utParentLinked)checkFirmware(project.serverId||project.id);}catch(_){}},60000);

})();
