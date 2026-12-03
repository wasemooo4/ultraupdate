
(function(){
 const mask=document.createElement('div');mask.id='ut-project-loading';mask.setAttribute('role','status');mask.setAttribute('aria-live','polite');
 mask.innerHTML='<span class="ut-project-spin" aria-hidden="true"></span><span>جاري تحميل المشروع...</span>';
 document.body.appendChild(mask);
 let sequence=0;
 function close(){sequence++;mask.classList.remove('ut-visible');}
 const originalOpen=window.openProject;
 if(typeof originalOpen==='function')window.openProject=function(id){
  const serial=++sequence;mask.classList.add('ut-visible');
  try{originalOpen.apply(this,arguments);}catch(error){close();throw error;}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(serial!==sequence)return;
   // Wait for a completed initial DOM layout, not asynchronous real-time pin traffic.
   if(document.getElementById('widgetGrid')?.hidden){close();return;}
   void document.getElementById('widgetGrid').offsetHeight;
   close();
  }));
 };
 window.addEventListener('popstate',close);
})();
