
/* Select options only after release, not during finger contact or scrolling. */
(function(){
 const scopes=new Set(['utAutomationDialog','utGPIODialog','utInputAutomationDialog','widgetEditor','projectEditor','utWaDialog','utOtaSettings']);
 let opening=false,gesture=null,suppressClickUntil=0;
 function eligible(sel){
  if(!sel||sel.disabled||sel.multiple||sel.size>1||!sel.options.length)return false;
  const d=sel.closest('dialog');
  return !!d&&scopes.has(d.id)&&d.open&&!sel.closest('#utUnifiedDialog');
 }
 async function choose(sel){
  if(opening||!eligible(sel))return;
  opening=true;
  try{
   const options=Array.from(sel.options).filter(opt=>!opt.disabled&&!opt.hidden)
     .map(opt=>({value:opt.value,text:(opt.textContent||opt.value).trim()}));
   const choice=await window.utChoose(options,sel.value,{title:sel.labels?.[0]?.textContent?.trim()||'اختر القيمة'});
   if(choice!==false&&sel.isConnected&&sel.value!==choice){
    sel.value=choice;
    sel.dispatchEvent(new Event('input',{bubbles:true}));
    sel.dispatchEvent(new Event('change',{bubbles:true}));
   }
  }finally{opening=false;}
 }
 document.addEventListener('pointerdown',event=>{
  const sel=event.target.closest?.('select');
  if(!eligible(sel)||event.isPrimary===false||event.button!==0)return;
  gesture={sel,id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  // Suppress the WebView native picker; the branded one opens after pointerup.
  if(event.cancelable)event.preventDefault();
 },true);
 document.addEventListener('pointermove',event=>{
  if(gesture&&event.pointerId===gesture.id&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>10)gesture.moved=true;
 },true);
 document.addEventListener('pointerup',event=>{
  if(!gesture||event.pointerId!==gesture.id)return;
  const g=gesture;gesture=null;
  if(g.moved||!g.sel.isConnected)return;
  if(event.cancelable)event.preventDefault();
  suppressClickUntil=Date.now()+500;
  // Let the release finish before inserting another modal into the hit area.
  setTimeout(()=>void choose(g.sel),0);
 },true);
 document.addEventListener('pointercancel',event=>{if(gesture?.id===event.pointerId)gesture=null;},true);
 document.addEventListener('click',event=>{
  const sel=event.target.closest?.('select');if(!eligible(sel))return;
  event.preventDefault();event.stopImmediatePropagation();
  if(Date.now()<suppressClickUntil)return;
  void choose(sel); // keyboard / accessibility activation
 },true);
})();
