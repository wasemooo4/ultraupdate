
(()=>{
 const logo=document.querySelector('body>header .brand>.logo');
 const sortButton=document.getElementById('sortModeBtn');
 const grid=document.getElementById('widgetGrid');
 if(!logo||!sortButton||!grid)return;
 // The overlay is placed above the topbar action layer, which otherwise absorbs
 // pointer events once sortButton becomes hidden in viewing-only mode.
 const unlockTarget=document.createElement('button');
 unlockTarget.type='button';unlockTarget.id='ut-viewmode-unlock-target';
 unlockTarget.setAttribute('aria-label','الضغط المطول خمس ثوانٍ للتبديل بين المشاهدة والتحكم');
 unlockTarget.setAttribute('title','الضغط المطول 5 ثوانٍ لتبديل وضع المشاهدة');
 document.body.appendChild(unlockTarget);
 let heldTimer=0, held=false, heldTarget=null, heldPointerId=null, startX=0,startY=0, busy=false,noticeTimer=0;
 const notice=document.createElement('div');notice.id='ut-project-view-message';notice.setAttribute('role','status');document.body.appendChild(notice);
 const project=()=>projects.find(p=>String(p.id)===String(activeProjectId));
 function viewing(){return !!project()?.utViewOnly;}
 window.utCurrentProjectViewingOnly=viewing;
 function popup(message){notice.textContent=message;notice.style.display='block';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.style.display='none',5000);}
 window.utViewModeNotice=popup;
 function apply(){
  const isProject=!grid.hidden&&!!activeProjectId;
  const p=project();
  document.body.classList.toggle('ut-project-view-only',isProject&&viewing());
  const owner=isProject&&p?.utAccess==='owner'&&!document.body.classList.contains('ut-guest-session');
  document.body.classList.toggle('ut-viewmode-owner',owner);
  if(owner){
   const rect=logo.getBoundingClientRect();
   // Place the hit area at the actual logo, rather than relying on the layout of
   // the centered sort button's separate header layer.
   unlockTarget.style.left=rect.left+'px';unlockTarget.style.top=rect.top+'px';
   unlockTarget.style.width=rect.width+'px';unlockTarget.style.height=rect.height+'px';
  }
  if(isProject&&p?.utViewOnly){
   if(typeof sortMode!=='undefined'&&sortMode){sortMode=false;render();}
   sortButton.hidden=true;const add=document.getElementById('addBtn');if(add)add.hidden=true;
  }
  if(isProject){logo.title=viewing()?'اضغط 5 ثوانٍ لإيقاف وضع المشاهدة':'اضغط 5 ثوانٍ لتفعيل وضع المشاهدة';}
 }
 window.utApplyProjectViewOnly=apply;
 async function toggle(){
  if(busy||!activeProjectId||grid.hidden)return;
  const p=project();if(!p)return;
  if(p.utAccess!=='owner'||document.body.classList.contains('ut-guest-session')){popup('يمكن لمالك المشروع فقط تغيير وضع المشاهدة');return;}
  busy=true;const enabled=!p.utViewOnly;
  try{
   const response=await fetch('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/view-mode',{
    method:'PUT',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled})});
   if(!response.ok)throw Error('HTTP '+response.status);
   const data=await response.json();p.utViewOnly=!!data.view_only;
   if(Number.isFinite(Number(data.revision)))p.utRevision=Number(data.revision);
   if(p.utViewOnly&&sortMode){sortMode=false;render();}
   apply();popup(p.utViewOnly?'تم تفعيل وضع المشاهدة':'تم تفعيل وضع المشاهدة والتحكم');
   if(typeof refreshFromServer==='function')refreshFromServer();
  }catch(error){console.error('View mode save failed',error);popup('تعذر حفظ وضع المشاهدة على السيرفر');}
  finally{busy=false;}
 }
 function isTarget(t){return !grid.hidden&&!!activeProjectId&&(t===logo||logo.contains(t)||t===sortButton||sortButton.contains(t)||t===unlockTarget||unlockTarget.contains(t));}
 function cancel(){if(heldTimer){clearTimeout(heldTimer);heldTimer=0;}heldTarget=null;heldPointerId=null;}
 // Capture before the ordinary logo/sort handlers. A hold never triggers a click.
 document.addEventListener('pointerdown',e=>{
  if(!isTarget(e.target)||e.button!==0)return;
  cancel();held=false;heldTarget=e.target;heldPointerId=e.pointerId;startX=e.clientX;startY=e.clientY;
  if(e.target===unlockTarget&&e.cancelable)e.preventDefault();
  try{(e.target.closest?.('#ut-viewmode-unlock-target,#sortModeBtn,.logo')||logo).setPointerCapture(e.pointerId);}catch(_){}
  heldTimer=setTimeout(()=>{heldTimer=0;held=true;void toggle();},5000);
 },true);
 document.addEventListener('pointermove',e=>{if(heldTarget&&Math.hypot(e.clientX-startX,e.clientY-startY)>12)cancel();},true);
 document.addEventListener('pointerup',e=>{
  if(heldPointerId!==e.pointerId)return;
  const targetWasOverlay=heldTarget===unlockTarget;
  const wasHeld=held;
  cancel();
  if(targetWasOverlay){
   e.preventDefault();e.stopImmediatePropagation();
   if(!wasHeld&&!viewing()&&!busy){
    // Keep the pre-existing short-tap sort behavior, without depending on
    // the now-covered hidden sort button to receive a pointer event.
    sortButton.click();
   }
  }
 },true);
 document.addEventListener('pointercancel',e=>{if(heldPointerId===e.pointerId)cancel();},true);
 document.addEventListener('contextmenu',e=>{if(isTarget(e.target)){e.preventDefault();}},true);
 document.addEventListener('click',e=>{
  if(!isTarget(e.target))return;
  if(held){e.preventDefault();e.stopImmediatePropagation();held=false;return;}
  if(viewing()||e.target===unlockTarget){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 // Block widget actions on the client too, including direct external-control URLs.
 // Folder navigation remains usable so users can read its contents.
 const blocked=e=>{
  if(!viewing()||grid.hidden)return;
  const target=e.target;
  if(target.closest?.('.ut-folder-head,.ut-folder-x,.ut-folder-backdrop'))return;
  if(target.closest?.('[data-ut-folder-open]'))return;
  const widget=target.closest?.('.widget-card');
  if(!widget)return;
  e.preventDefault();e.stopImmediatePropagation();
 };
 for(const event of ['pointerdown','pointerup','click','dblclick','change','input','keydown']){
  document.addEventListener(event,blocked,true);
 }
 // Remote viewers receive project_view_mode through the existing authenticated WS.
 // Watch current project and refresh resulting state when markup/navigation changes.
 const observer=new MutationObserver(()=>apply());
 observer.observe(grid,{attributes:true,attributeFilter:['hidden'],childList:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply();});
 window.addEventListener('resize',apply,{passive:true});
 window.addEventListener('scroll',apply,{passive:true,capture:true});
 apply();
})();
