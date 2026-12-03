/* ULTRA TECH relay: lazy initialization on first user action. */
(()=>{
 'use strict';
 const moduleUrl="./core/lazy/relay-feature.js?v=03f6eaf5b75d";
 const names=["utRelayOpenDialog", "utAddRelayWidget"];
 const shims=Object.create(null);
 let inflight=null;
 function ensure(){
  if(inflight)return inflight;
  inflight=new Promise((resolve,reject)=>{
   const node=document.createElement('script');node.src=moduleUrl;node.async=true;
   node.onload=()=>{
    const missing=names.filter(name=>typeof window[name]!=='function'||window[name]===shims[name]);
    if(missing.length){reject(new Error('Missing feature functions: '+missing.join(', ')));return;}
    resolve();
   };
   node.onerror=()=>{node.remove();reject(new Error('Cannot load '+moduleUrl));};
   document.head.appendChild(node);
  }).catch(error=>{
   inflight=null;
   console.error('ULTRA TECH relay module load failed',error);
   try{window.showToast?.('تعذر تحميل إعدادات المؤشر؛ تحقق من الاتصال وأعد المحاولة.');}catch(_){}
   throw error;
  });
  return inflight;
 }
 for(const name of names){
  shims[name]=function(...args){return ensure().then(()=>window[name](...args)).catch(()=>undefined);};
  window[name]=shims[name];
 }
 document.addEventListener('click',event=>{
  // Original feature installs its click listener once loaded. Intercept only the first click.
  if(window[names[0]]!==shims[names[0]])return;
  const target=event.target;
  if(!(target instanceof Element))return;
  const button=target.closest('#widgetGrid [data-relay-open]');
  if(!button||(typeof sortMode!=='undefined'&&sortMode))return;
  event.preventDefault();event.stopPropagation();
  void shims[names[0]](button.dataset.relayOpen);
 },true);
})();
