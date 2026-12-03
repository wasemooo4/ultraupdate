
(function(){
 let sequence=0;
 const dialog=document.getElementById('utInputAutomationDialog');
 const status=document.getElementById('utInputAutomationStatus');
 function say(state,message){if(!dialog?.open)return;status.dataset.state=state;status.textContent=message;}
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function read(pid){
  const r=await fetch('/api/projects/'+encodeURIComponent(pid)+'/gpio-definitions/status',{credentials:'include',cache:'no-store'});
  if(!r.ok)throw Error('HTTP '+r.status);
  return await r.json();
 }
 window.utCheckGPIOAcceptance=async function(pid,opts={}){
  const current=++sequence;
  if(!pid||pid==='undefined')return;
  const checks=opts.wait?14:1;
  for(let i=0;i<checks;i++){
   if(current!==sequence||!dialog?.open)return;
   try{
    const result=await read(pid);
    if(current!==sequence||!dialog?.open)return;
    if(!result.device_online){say('offline','⚠ الجهاز غير متصل. تم حفظ التعريف في السيرفر، ولم يؤكد ESP استلامه بعد.');return;}
    const ack=result.device_sync;
    // Never equate a server save or an obsolete ACK to ESP acceptance.
    if(ack&&ack.version===result.version&&ack.ok===true){say('accepted','✓ أكد ESP قبول التعريفات ('+ack.count+').');return;}
    if(ack&&ack.version===result.version&&ack.ok===false){say('error','✕ رفض ESP التعريفات. تحقق من الأرجل المحجوزة والتعارضات، ثم أعد الحفظ.');return;}
    if(opts.preview){say('pending','بانتظار تأكيد ESP للتعريفات المحفوظة.');return;}
    say('pending','تم الحفظ على السيرفر. بانتظار تأكيد ESP…');
   }catch(e){if(i===checks-1){say('error','تعذر التحقق من حالة الجهاز. التعريف محفوظ إن نجح الحفظ؛ لا يمكن تأكيد تطبيقه.');return;}}
   if(i<checks-1)await sleep(1500);
  }
  if(current===sequence&&dialog?.open)say('pending','⚠ انتهت مهلة التحقق دون تأكيد ESP. افحص الاتصال ثم افتح التعريف مجددًا.');
 };
 dialog?.addEventListener('close',()=>{sequence++;});
})();
