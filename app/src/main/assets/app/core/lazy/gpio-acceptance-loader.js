/* ULTRA TECH lazy GPIO acceptance check: preserve old call signature. */
(()=>{
 'use strict';
 const MODULE_URL="./widgets/advanced-automation/advanced-automation-28.js?v=b3b28d502259";
 let loading=null;
 async function ensure(){
  if(!loading){
   loading=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=MODULE_URL;script.async=true;
    script.onload=()=>{if(window.utCheckGPIOAcceptance===check)reject(new Error('GPIO module did not register handler'));else resolve(window.utCheckGPIOAcceptance);};
    script.onerror=()=>reject(new Error('Cannot load '+MODULE_URL));
    document.head.appendChild(script);
   }).catch(err=>{loading=null;console.error('ULTRA TECH GPIO check module loading failed',err);try{window.showToast?.('تعذر تحميل التحقق من استجابة ESP.');}catch(_){}throw err;});
  }
  return loading;
 }
 async function check(projectId,options={}){
  try{const real=await ensure();return await real(projectId,options);}catch(err){return undefined;}
 }
 window.utCheckGPIOAcceptance=check;
})();
