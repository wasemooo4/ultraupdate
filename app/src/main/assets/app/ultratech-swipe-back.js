/* ULTRA TECH swipe-back v2: right-to-left, additive. */
(()=>{'use strict';
 if(window.__ultraSwipeBackV2)return;window.__ultraSwipeBackV2=true;
 const MIN=85,RATIO=1.35,MAX_MS=1300;
 let start=null;
 const noSwipe='input,textarea,select,button,a,[contenteditable],[role="slider"],iframe,canvas,video,[data-no-swipe-back],.no-swipe-back,.ui-resizable-handle,.resize-handle,.drag-handle';
 const shown=e=>!!(e&&!e.hidden&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
 function arranging(){
  const b=document.getElementById('sortModeBtn'),p=document.getElementById('projectLayoutBtn');
  return document.body.classList.contains('ut-arrange-mode')||document.querySelector('.sort-mode,.arrange-mode,.is-arranging,[data-arranging="true"]')||
   (b&&shown(b)&&(/إنهاء|إيقاف/.test(b.title||'')||b.getAttribute('aria-pressed')==='true'))||
   (p&&shown(p)&&(/إنهاء|إيقاف/.test(p.title||'')||p.getAttribute('aria-pressed')==='true'));
 }
 function blocked(t){return !t||!t.closest||!!t.closest(noSwipe)||!!arranging();}
 function closeOverlay(){
  const dialogs=[...document.querySelectorAll('dialog[open]')].filter(shown);
  if(dialogs.length){
   const d=dialogs[dialogs.length-1];
   const close=d.querySelector('button.close,button[aria-label="إغلاق"],button[id$="Close"],button[id$="Cancel"],button[id^="close"],button[id^="cancel"]');
   if(close&&shown(close))close.click();else if(typeof d.close==='function')d.close();
   return true;
  }
  for(const [panel,button] of [['qrShareOverlay','qrShareClose'],['qrScanOverlay','qrScanClose'],['transferPage','transferBack']]){
   const el=document.getElementById(panel),btn=document.getElementById(button);
   if(shown(el)&&shown(btn)){btn.click();return true;}
  }
  return false;
 }
 function back(){
  if(arranging())return;
  if(closeOverlay())return;
  const btn=document.getElementById('backBtn');
  if(shown(btn)&&!btn.disabled){btn.click();return;}
  // Do not exit the APK when already on the projects screen.
 }
 function begin(x,y,target){if(blocked(target)){start=null;return;}start={x,y,target,at:Date.now()};}
 function end(x,y){const s=start;start=null;if(!s||blocked(s.target)||Date.now()-s.at>MAX_MS)return;
  const dx=x-s.x,dy=y-s.y;
  if(dx<=-MIN&&Math.abs(dx)>Math.abs(dy)*RATIO){back();}
 }
 if(window.PointerEvent){
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.isPrimary)begin(e.clientX,e.clientY,e.target);},{capture:true,passive:true});
  document.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&e.isPrimary)end(e.clientX,e.clientY);},{capture:true,passive:true});
  document.addEventListener('pointercancel',()=>start=null,{capture:true,passive:true});
 }else{
  document.addEventListener('touchstart',e=>{if(e.touches.length===1)begin(e.touches[0].clientX,e.touches[0].clientY,e.target);else start=null;},{capture:true,passive:true});
  document.addEventListener('touchend',e=>{if(e.changedTouches.length===1)end(e.changedTouches[0].clientX,e.changedTouches[0].clientY);},{capture:true,passive:true});
  document.addEventListener('touchcancel',()=>start=null,{capture:true,passive:true});
 }
})();
