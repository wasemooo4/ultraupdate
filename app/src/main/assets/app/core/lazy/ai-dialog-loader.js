/* ULTRA TECH lazy AI dialog: preserve the old global API and load only on first use. */
(()=>{
 'use strict';
 const MODULE_URL="./widgets/ai/ai-dialog-events.js?v=c5dc877832ac";
 let loading=null;
 function inform(err){console.error('ULTRA TECH AI module loading failed',err);try{window.showToast?.('تعذر تحميل مساعد AI. تحقق من الاتصال وأعد المحاولة.');}catch(_){}}
 function ensure(){
  if(loading)return loading;
  loading=new Promise((resolve,reject)=>{
   const node=document.createElement('script');node.src=MODULE_URL;node.async=true;
   node.onload=()=>{if(window.utAIOpenDialog===openAI){reject(new Error('AI module did not register its entry point'));return;}resolve(window.utAIOpenDialog);};
   node.onerror=()=>reject(new Error('Cannot load '+MODULE_URL));
   document.head.appendChild(node);
  }).catch(err=>{loading=null;inform(err);throw err;});
  return loading;
 }
 async function openAI(widgetId){try{const real=await ensure();return await real(widgetId);}catch(err){return undefined;}}
 window.utAIOpenDialog=openAI;
 // The old module delegates clicks from #widgetGrid. Catch only the first click,
 // then the original module takes over all subsequent clicks and event listeners.
 document.addEventListener('click',e=>{
  if(window.utAIOpenDialog!==openAI)return;
  const target=e.target;
  if(!(target instanceof Element))return;
  const b=target.closest('#widgetGrid [data-ut-ai-open]');
  if(!b||window.sortMode)return;
  e.preventDefault();e.stopPropagation();
  void openAI(b.dataset.utAiOpen);
 },true);
})();
