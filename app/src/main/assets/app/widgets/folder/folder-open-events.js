widgetGrid.addEventListener('click',event=>{
 const edit=event.target.closest('[data-ut-folder-edit]');
 if(edit){event.preventDefault();event.stopPropagation();utEditFolder(edit.dataset.utFolderEdit);return;}
 const open=event.target.closest('[data-ut-folder-open]');
 if(open){event.preventDefault();event.stopPropagation();if(Date.now()>=utFolderSuppressClickUntil)utOpenFolder(open.dataset.utFolderOpen);}
});
// Long press (2s) opens folder name editor; normal tap opens contents.
let utFolderRenameHold=null,utFolderSuppressClickUntil=0;
function utClearFolderRenameHold(){if(utFolderRenameHold){clearTimeout(utFolderRenameHold.timer);utFolderRenameHold=null;}}
widgetGrid.addEventListener('pointerdown',event=>{
 const face=event.target.closest('[data-ut-folder-open]');
 if(!face||sortMode||event.button!==0||!event.isPrimary)return;
 const id=face.dataset.utFolderOpen,x=event.clientX,y=event.clientY,pointerId=event.pointerId;
 utClearFolderRenameHold();
 const timer=setTimeout(()=>{
  utFolderRenameHold=null;utFolderSuppressClickUntil=Date.now()+1000;
  utEditFolder(id);
 },2000);
 utFolderRenameHold={timer,id,x,y,pointerId};
},true);
widgetGrid.addEventListener('pointermove',event=>{
 const hold=utFolderRenameHold;if(hold&&hold.pointerId===event.pointerId&&Math.hypot(event.clientX-hold.x,event.clientY-hold.y)>12)utClearFolderRenameHold();
},true);
['pointerup','pointercancel'].forEach(type=>widgetGrid.addEventListener(type,utClearFolderRenameHold,true));
widgetGrid.addEventListener('click',event=>{
 if(Date.now()<utFolderSuppressClickUntil&&event.target.closest('[data-ut-folder-open]')){
  event.preventDefault();event.stopImmediatePropagation();
 }
},true);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&utFolderOverlay){event.preventDefault();event.stopImmediatePropagation();}
},true);
widgetGrid.addEventListener('contextmenu',event=>{if(sortMode&&event.target.closest('.ut-folder-items>.widget-card'))event.preventDefault();},true);
