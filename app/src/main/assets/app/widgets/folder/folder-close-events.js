// Restore grouped cards before switching tabs; the popup never changes the tab layout.
document.getElementById('projectTabs')?.addEventListener('pointerdown',()=>utCloseFolder(),true);
document.getElementById('backBtn')?.addEventListener('pointerdown',()=>utCloseFolder(),true);

document.addEventListener('error',function(e){
 const img=e.target;
 if(img?.classList?.contains('ut-value-image')){
  img.hidden=true;
  img.closest('.value-widget-card')?.classList.add('ut-value-image-failed');
 }
},true);
