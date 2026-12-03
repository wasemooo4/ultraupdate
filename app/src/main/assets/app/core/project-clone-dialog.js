
(()=>{
 'use strict';
 const dialog=document.createElement('dialog');dialog.id='utCloneTemplateDialog';
 dialog.innerHTML=`<div class="ut-clone-head"><img src="/app/assets/ultratech-logo.jpg" alt="ULTRA TECH"><h3 id="utCloneTemplateTitle">استنساخ مشروع مستقل</h3></div>
 <p id="utCloneTemplateIntro">مشاركة نسخة مستقلة من تصميم المشروع دون توكن الجهاز أو كلمات المرور. يحصل المستورد على توكن جديد.</p>
 <div id="utClonePublish" hidden><label for="utCloneCode">رمز استنساخ المشروع</label><input id="utCloneCode" readonly autocomplete="off" aria-label="رمز الاستنساخ"><div class="ut-clone-qr"><canvas id="utCloneCanvas" width="360" height="360" aria-label="QR لاستنساخ المشروع"></canvas></div><p>يمكن للطرف الآخر مسح رمز QR أو إدخال الرمز أعلاه من زر الإضافة.</p><div class="ut-clone-actions"><button type="button" id="utCloneCopyCode">نسخ الرمز</button></div></div>
 <div id="utCloneImport" hidden><label for="utCloneEnterCode">رمز المشروع المستقل أو مشروع الأب</label><input id="utCloneEnterCode" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ألصق رمز المشروع هنا"><div class="ut-clone-actions"><button type="button" id="utCloneScanButton">مسح QR بالكاميرا</button><button type="button" id="utCloneImportButton">إضافة المشروع</button></div><div class="ut-clone-reader" id="utCloneReader" hidden><video id="utCloneVideo" autoplay playsinline muted></video></div><p>رمز الاستنساخ ينشئ مشروعاً مستقلاً، ورمز مشروع الأب ينشئ مشروعاً تابعاً بتوكن خاص ويتلقى تحديثات تصميم الأب.</p></div>
 <p id="utCloneStatus" class="ut-clone-status" role="status"></p><div class="ut-clone-actions"><button type="button" class="ut-clone-close" id="utCloneClose">إغلاق</button></div>`;
 document.body.appendChild(dialog);
 const el=id=>dialog.querySelector('#'+id),status=el('utCloneStatus');
 let videoStream=null,scanner=null,scanRunning=false,scanSerial=0;
 const qrReadCanvas=document.createElement('canvas'),qrReadCtx=qrReadCanvas.getContext('2d',{willReadFrequently:true});
 let qrLibraryPromise=null;
 function loadQrReader(){
  if(typeof window.jsQR==='function')return Promise.resolve(window.jsQR);
  if(qrLibraryPromise)return qrLibraryPromise;
  // External reader is used only on browsers without a working native BarcodeDetector.
  qrLibraryPromise=new Promise((resolve,reject)=>{
   const sources=['https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://unpkg.com/jsqr@1.4.0/dist/jsQR.js'];
   let index=0;
   const next=()=>{if(index>=sources.length){reject(new Error('تعذر تحميل مكتبة قراءة QR. تحقق من الإنترنت أو استخدم الرمز النصي.'));return;}
    const tag=document.createElement('script');tag.src=sources[index++];tag.async=true;tag.onload=()=>typeof window.jsQR==='function'?resolve(window.jsQR):next();tag.onerror=()=>{tag.remove();next();};document.head.appendChild(tag);
   };next();
  }).catch(err=>{qrLibraryPromise=null;throw err;});
  return qrLibraryPromise;
 }
 function writeStatus(t){status.textContent=t||'';}
 async function request(path,method='GET',payload){const opts={method,credentials:'same-origin',cache:'no-store',headers:{}};if(payload!==undefined){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(payload)}const res=await fetch(path,opts);if(!res.ok)throw Error('HTTP '+res.status+': '+(await res.text()).slice(0,150));return res.json();}
 function decodeImportCode(raw){
  let value=String(raw||'').trim(),kind='auto';
  try{if(/^https?:\/\//i.test(value)){const url=new URL(value);const parent=url.searchParams.get('parent');const clone=url.searchParams.get('clone');if(parent){value=parent;kind='parent'}else if(clone){value=clone;kind='clone'}}}catch(_){}
  if(/^UTPARENT1[|:]/i.test(value)){kind='parent';value=value.replace(/^UTPARENT1[|:]/i,'');}
  else if(/^UTCLONE1[|:]/i.test(value)){kind='clone';value=value.replace(/^UTCLONE1[|:]/i,'');}
  if(!/^[A-Za-z0-9_-]{24,128}$/.test(value))throw Error('الرمز غير صالح؛ أدخل رمز المشروع أو امسح QR مجدداً');
  if(kind==='parent'&&value.length<32)throw Error('رمز المشروع الأب غير صالح');
  return {id:value,kind};
 }
 function cloneId(raw){const parsed=decodeImportCode(raw);if(parsed.kind==='parent')throw Error('هذا رمز مشروع أب وليس استنساخاً مستقلاً');return parsed.id;}
 async function importProjectCode(value){
  const parsed=decodeImportCode(value);
  const parent=()=>request('/api/parent-projects/import','POST',{code:parsed.id});
  const clone=()=>request('/api/clones/'+encodeURIComponent(parsed.id)+'/import','POST',{});
  if(parsed.kind==='parent')return {result:await parent(),kind:'parent'};
  if(parsed.kind==='clone')return {result:await clone(),kind:'clone'};
  // Manually entered bare codes share a character set. Try parent first only
  // for codes long enough; on an actual 404, retry the independent clone API.
  if(parsed.id.length>=32){try{return {result:await parent(),kind:'parent'}}catch(e){if(!/^HTTP 404:/.test(e.message))throw e;}}
  return {result:await clone(),kind:'clone'};
 }
 function copyText(t){if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(t);const input=document.createElement('textarea');input.value=t;document.body.appendChild(input);input.select();document.execCommand('copy');input.remove();return Promise.resolve();}
 function qr(code){const canvas=el('utCloneCanvas'),ctx=canvas.getContext('2d');if(!window.UltraQRCode || !window.UltraQRErrorCorrectLevel){canvas.hidden=true;writeStatus('مكتبة QR غير متاحة. تحقق من تحميل الصفحة ثم جرّب مجدداً.');return;}try{const q=new UltraQRCode(0,window.UltraQRErrorCorrectLevel.M);q.addData('UTCLONE1|'+code);q.make();const n=q.getModuleCount(),quiet=4,scale=Math.max(1,Math.floor(canvas.width/(n+2*quiet))),offset=Math.floor((canvas.width-scale*(n+2*quiet))/2);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#091b28';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.modules[y][x])ctx.fillRect(offset+(x+quiet)*scale,offset+(y+quiet)*scale,scale,scale);canvas.hidden=false;}catch(e){console.error('[ULTRA TECH][Clone QR]',e);canvas.hidden=true;writeStatus('تعذر رسم QR؛ استخدم الرمز النصي.');}}
 function stopScan(){scanRunning=false;++scanSerial;el('utCloneReader').hidden=true;el('utCloneScanButton').textContent='مسح QR بالكاميرا';const stream=videoStream;videoStream=null;if(stream)stream.getTracks().forEach(track=>track.stop());el('utCloneVideo').srcObject=null;scanner=null;}
 async function startScan(){
  if(scanRunning){stopScan();return;}
  if(!navigator.mediaDevices?.getUserMedia){writeStatus('الكاميرا غير متاحة في هذا المتصفح. افتح التطبيق عبر HTTPS أو أدخل الرمز يدوياً.');return;}
  const serial=++scanSerial;
  let decodeFallback=null;
  try{
   // Some Android WebViews expose BarcodeDetector but do not support QR detection.
   if(typeof window.BarcodeDetector==='function'){
    try{const allowed=await BarcodeDetector.getSupportedFormats?.();if(!allowed||allowed.includes('qr_code'))scanner=new BarcodeDetector({formats:['qr_code']});}catch(_){scanner=null;}
   }
   if(!scanner){writeStatus('جارٍ تجهيز قارئ QR للكاميرا...');decodeFallback=await loadQrReader();}
   if(serial!==scanSerial||!dialog.open)return;
   const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
   if(serial!==scanSerial||!dialog.open){stream.getTracks().forEach(t=>t.stop());return;}
   videoStream=stream;
   el('utCloneReader').hidden=false;
   const video=el('utCloneVideo');video.srcObject=stream;await video.play();
   if(serial!==scanSerial||!dialog.open){stopScan();return;}
   scanRunning=true;el('utCloneScanButton').textContent='إيقاف الكاميرا';
   writeStatus('الكاميرا تعمل. ضع رمز QR كاملاً داخل الصورة وانتظر لحظة.');
   let lastFeedback=0;const scanBegan=Date.now();
   while(scanRunning&&serial===scanSerial){
    let value='';
    try{
     if(video.readyState>=2){
      if(scanner){const results=await scanner.detect(video);value=results?.[0]?.rawValue||'';}
      else if(decodeFallback){
       const width=video.videoWidth,height=video.videoHeight;
       if(width&&height){
        const ratio=Math.min(1,800/Math.max(width,height)),w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
        if(qrReadCanvas.width!==w)qrReadCanvas.width=w;if(qrReadCanvas.height!==h)qrReadCanvas.height=h;
        qrReadCtx.drawImage(video,0,0,w,h);
        const pixels=qrReadCtx.getImageData(0,0,w,h);
        value=decodeFallback(pixels.data,w,h,{inversionAttempts:'attemptBoth'})?.data||'';
       }
      }
     }
    }catch(err){if(scanner){scanner=null;try{decodeFallback=await loadQrReader();writeStatus('تم تشغيل قارئ QR البديل. وجّه الكاميرا نحو الرمز.');}catch(loadErr){writeStatus(loadErr.message);stopScan();return;}}}
    if(!scanRunning||serial!==scanSerial)break;
    if(scanner&&!value&&Date.now()-scanBegan>3500){
     try{decodeFallback=await loadQrReader();scanner=null;writeStatus('الماسح الأساسي لم يتعرف على QR، تم التحويل إلى القارئ الاحتياطي.');}
     catch(err){writeStatus('تعذر تشغيل القارئ الاحتياطي. أدخل الرمز النصي أو تحقق من اتصال الإنترنت.');}
    }
    if(value){
     try{const parsed=decodeImportCode(value);el('utCloneEnterCode').value=parsed.kind==='parent'?'UTPARENT1|'+parsed.id:parsed.kind==='clone'?'UTCLONE1|'+parsed.id:parsed.id;stopScan();writeStatus(parsed.kind==='parent'?'تم التعرف على مشروع الأب. اضغط «إضافة المشروع» للاشتراك بتوكن مستقل.':'تم التعرف على QR وقراءة الرمز بنجاح. اضغط «إضافة المشروع» للتأكيد.');return;}
     catch(_){writeStatus('تمت قراءة QR لكنه ليس رمز مشروع ULTRA TECH صالحاً.');}
    }else if(Date.now()-lastFeedback>4500){lastFeedback=Date.now();writeStatus('الكاميرا تعمل وتبحث عن QR… قرّب الرمز وثبّت الجهاز وتأكد من الإضاءة.');}
    await new Promise(r=>setTimeout(r,160));
   }
  }catch(err){
   stopScan();writeStatus(err?.message?.startsWith('تعذر تحميل مكتبة')?err.message:'تعذر تشغيل الكاميرا أو قراءة QR. تحقق من إذن الكاميرا واتصال HTTPS.');
  }
 }
 function show(mode){stopScan();el('utClonePublish').hidden=mode!=='publish';el('utCloneImport').hidden=mode!=='import';writeStatus('');if(!dialog.open)dialog.showModal();}
 window.utOpenCloneTemplate=async function(projectId){const project=projects.find(p=>String(p.id)===String(projectId));if(!project||project.utAccess!=='owner'||!project.serverId){showToast('استنساخ القالب متاح لمالك المشروع فقط');return;}show('publish');el('utCloneTemplateTitle').textContent='استنساخ ومشاركة: '+project.name;el('utCloneCode').value='';el('utCloneCanvas').hidden=true;writeStatus('جارٍ إنشاء رمز مستقل للمشروع...');try{const r=await request('/api/clones','POST',{project_id:project.serverId});const id=cloneId(r.id);el('utCloneCode').value=id;qr(id);if(!status.textContent.startsWith('تعذر'))writeStatus('تم تجهيز رمز الاستنساخ وQR.');}catch(err){el('utClonePublish').hidden=true;writeStatus('فشل إنشاء القالب: '+err.message);}};
 window.utOpenCloneImport=function(value=''){show('import');el('utCloneTemplateTitle').textContent='إضافة مشروع عبر QR أو رمز';el('utCloneEnterCode').value=value;};
 el('utCloneCopyCode').onclick=()=>copyText(el('utCloneCode').value).then(()=>writeStatus('تم نسخ الرمز')).catch(()=>writeStatus('تعذر النسخ'));
 el('utCloneClose').onclick=()=>dialog.close();dialog.addEventListener('close',stopScan);
 el('utCloneScanButton').onclick=startScan;
 el('utCloneImportButton').onclick=async()=>{const button=el('utCloneImportButton');let parsed;try{parsed=decodeImportCode(el('utCloneEnterCode').value)}catch(err){writeStatus(err.message);return;}const isParent=parsed.kind==='parent';if(!await window.utConfirm(isParent?'سيُنشأ مشروع تابع بتوكن مستقل مرتبط بتحديثات تصميم المشروع الأب. هل تريد المتابعة؟':parsed.kind==='clone'?'سيتم إنشاء نسخة مستقلة من المشروع بتوكن مصادقة جديد. هل تريد المتابعة؟':'سيُضاف المشروع بتوكن مستقل حسب نوع الرمز؛ قد يكون مستقلاً أو تابعاً لمشروع أب. هل تريد المتابعة؟',{title:'إضافة مشروع إلى ULTRA TECH',confirmLabel:'إضافة المشروع',cancelLabel:'إلغاء'}))return;button.disabled=true;stopScan();writeStatus('جارٍ إضافة المشروع...');try{const imported=await importProjectCode(el('utCloneEnterCode').value);writeStatus(imported.kind==='parent'?'تم الاشتراك بمشروع الأب. جارٍ تحديث المشاريع...':'تمت إضافة المشروع المستقل. جارٍ تحديث المشاريع...');const url=new URL(location.href);url.searchParams.delete('clone');url.searchParams.delete('parent');history.replaceState(history.state,'',url.pathname+url.search+url.hash);dialog.close();if(typeof window.utCloneReloadProjects==='function')await window.utCloneReloadProjects();else location.reload();}catch(err){writeStatus('تعذر إضافة المشروع: '+err.message)}finally{button.disabled=false;}};
 // Use the existing main + button; keep the widget add button behavior within a project.
 const addDialog=document.createElement('dialog');addDialog.id='utProjectAddDialog';
 addDialog.innerHTML=`<div class="ut-add-head"><img src="/app/assets/ultratech-logo.jpg" alt="ULTRA TECH"><h3>إضافة مشروع</h3></div>
 <div class="ut-add-list">
 <button type="button" id="utAddEmptyProject"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg><span>إضافة مشروع مستقل فارغ</span></button>
 <button type="button" id="utAddProjectQR"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M15 15h2v2h-2M20 15v2m-3 3h4"/></svg><span>إضافة مشروع مستقل عبر QR</span></button>
 <button type="button" id="utAddSharedProject"><svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-2a6 6 0 0 1 12 0v2M15 15a5 5 0 0 1 6 5"/></svg><span>إضافة مشروع من مستخدم آخر</span></button>
 </div><button type="button" class="ut-add-cancel" id="utAddProjectCancel">إلغاء</button>`;
 document.body.appendChild(addDialog);
 const openMode=mode=>{addDialog.close();if(mode==='empty'){openNewProject();return;}window.utOpenCloneImport();if(mode==='qr')startScan();else el('utCloneEnterCode').focus();};
 addDialog.querySelector('#utAddEmptyProject').onclick=()=>openMode('empty');
 addDialog.querySelector('#utAddProjectQR').onclick=()=>openMode('qr');
 addDialog.querySelector('#utAddSharedProject').onclick=()=>{addDialog.close();if(typeof window.utOpenSharedProjectRedeem==='function')window.utOpenSharedProjectRedeem();else showToast('تعذر فتح إضافة المشروع، يرجى إعادة تحميل الصفحة');};
 addDialog.querySelector('#utAddProjectCancel').onclick=()=>addDialog.close();
 window.utOpenProjectAddOptions=()=>{if(!addDialog.open)addDialog.showModal();};
 // Accept previously-issued links without displaying or generating new share links.
 window.utClonePromptFromLink=function(){const params=new URL(location.href).searchParams;const parent=params.get('parent'),clone=params.get('clone');if(!parent&&!clone)return;try{const value=parent?'UTPARENT1|'+parent:'UTCLONE1|'+clone;decodeImportCode(value);window.utOpenCloneImport(value)}catch(e){console.warn('Invalid project code',e)}};
})();
