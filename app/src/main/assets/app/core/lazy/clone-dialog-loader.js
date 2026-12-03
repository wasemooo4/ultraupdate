/* Lazy project clone/import dialog. Preserve all old global entry points. */
(()=>{
 'use strict';
 const URL_OF_MODULE="./core/lazy/clone-dialog-feature.js?v=c62b2f236161";
 const names=['utOpenCloneTemplate','utOpenCloneImport','utOpenProjectAddOptions','utClonePromptFromLink'];
 const shims=Object.create(null);
 let pending=null;
 function notify(err){
  console.error('ULTRA TECH: clone/project-add dialog module load failed',err);
  try{window.showToast?.('تعذر فتح نافذة إضافة أو مشاركة المشروع؛ تحقق من الاتصال وأعد المحاولة.');}catch(_){}
 }
 function ensure(){
  if(pending)return pending;
  pending=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src=URL_OF_MODULE;
   script.async=true;
   script.onload=()=>{
    const missing=names.filter(name=>typeof window[name]!=='function'||window[name]===shims[name]);
    if(missing.length){reject(new Error('Clone dialog entry points not installed: '+missing.join(', ')));return;}
    resolve();
   };
   script.onerror=()=>{script.remove();reject(new Error('Cannot load '+URL_OF_MODULE));};
   document.head.appendChild(script);
  }).catch(error=>{pending=null;notify(error);throw error;});
  return pending;
 }
 function forward(name){
  return function(...args){
   // Regular startup calls this method even without a clone/parent link.
   // No need to load the dialog unless the URL actually carries an import.
   if(name==='utClonePromptFromLink'){
    const params=new URL(location.href).searchParams;
    if(!params.has('clone')&&!params.has('parent'))return;
   }
   return ensure().then(()=>window[name](...args)).catch(()=>undefined);
  };
 }
 for(const name of names){shims[name]=forward(name);window[name]=shims[name];}
})();
