// Folder arrange interactions are isolated from the parent grid. A long press selects
// the widget and reveals its controls. Drag inside to reposition; drag outside to extract.
let utFolderMemberDrag=null,utFolderHold=null;
function utFolderClearHold(){if(utFolderHold){clearTimeout(utFolderHold.timer);utFolderHold=null;}}
function utFolderSelectCard(card){
 const content=card?.closest('.ut-folder-items');if(!content)return;
 content.querySelectorAll('.ut-folder-selected').forEach(node=>node.classList.remove('ut-folder-selected'));
 card.classList.add('ut-folder-selected');
}
widgetGrid.addEventListener('pointerdown',event=>{
 if(!sortMode||event.button!==0||!event.isPrimary)return;
 const card=event.target.closest('.ut-folder-items>.widget-card');
 if(!card||event.target.closest('.ut-folder-remove-grip,[class*="grid-resize"],input,select,textarea,a,[contenteditable]'))return;
 utFolderClearHold();
 const startX=event.clientX,startY=event.clientY,pointerId=event.pointerId;
 const timer=setTimeout(()=>{utFolderHold=null;if(card.isConnected)utFolderSelectCard(card);},650);
 utFolderHold={timer,card,pointerId,startX,startY};
},true);
document.addEventListener('pointermove',event=>{
 const hold=utFolderHold;
 if(hold&&hold.pointerId===event.pointerId&&Math.hypot(event.clientX-hold.startX,event.clientY-hold.startY)>10)utFolderClearHold();
},true);
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,event=>{if(utFolderHold?.pointerId===event.pointerId)utFolderClearHold();},true);
// Folder movement is an independent gesture. Use the member's current folder-grid
// coordinates + pointer delta, never the parent project's grid coordinates.
// Window capture also keeps movement working when a finger leaves the grip.
function utFolderGridSteps(content){
 const style=getComputedStyle(content);
 const gapX=parseFloat(style.columnGap)||4, gapY=parseFloat(style.rowGap)||4;
 const paddingX=(parseFloat(style.paddingLeft)||0)+(parseFloat(style.paddingRight)||0);
 const innerWidth=Math.max(12,content.clientWidth-paddingX);
 const stepX=(innerWidth-11*gapX)/12+gapX;
 // gridAutoRows may be "minmax(0px, 32px)": the first match is ZERO.
 // Read the upper bound instead; otherwise movement seems broken on mobile.
 const rowValues=[...style.gridAutoRows.matchAll(/([\d.]+)px/g)].map(m=>Number(m[1]));
 const rowHeight=rowValues.findLast(v=>v>0)||((window.innerWidth<=450)?30:32);
 return {stepX,stepY:rowHeight+gapY};
}
function utFolderEndMove(event,cancelled=false){
 const drag=utFolderMemberDrag;
 if(!drag||drag.pointerId!==event.pointerId)return;
 utFolderMemberDrag=null;
 drag.ghost.remove();drag.panel.classList.remove('ut-folder-outside-drop');
 drag.card.classList.remove('ut-folder-being-moved');
 try{if(drag.grip.hasPointerCapture?.(event.pointerId))drag.grip.releasePointerCapture(event.pointerId);}catch(_){}
 if(cancelled)return;
 const panelBounds=drag.panel.getBoundingClientRect();
 // An intentional extraction needs an actual drop beyond the popup, not a tiny overshoot.
 const margin=20;
 const outside=event.clientX<panelBounds.left-margin||event.clientX>panelBounds.right+margin||event.clientY<panelBounds.top-margin||event.clientY>panelBounds.bottom+margin;
 const member=drag.member,project=drag.project;
 if(!member||!project||String(member.folderId)!==String(utFolderOpenId))return;
 if(!outside){
  if(!drag.target)return;
  const dest=drag.target;
  if(dest.x===drag.original.x&&dest.y===drag.original.y)return;
  member.folderGridX=dest.x;member.folderGridY=dest.y;
  drag.card.style.gridColumn=`${dest.x+1}/span ${dest.width}`;
  drag.card.style.gridRow=`${dest.y+1}/span ${dest.height}`;
  save();showToast('تم نقل المؤشر داخل المجلد');
  return;
 }
 // Outside the popup is the only action that extracts a widget.
 delete member.folderId;delete member.folderGridX;delete member.folderGridY;
 const width=Math.max(1,Math.min(12,Number(member.gridW)||4));
 const height=Math.max(2,Math.min(40,Number(member.gridH)||4));
 const metrics=gridMetrics();
 const desiredX=Math.max(0,Math.min(12-width,Math.round((event.clientX-metrics.rect.left)/metrics.stepX)));
 const desiredY=Math.max(0,Math.round((event.clientY-metrics.rect.top)/metrics.stepY));
 const pos=findNearestGridPlacement(project.widgets,member.id,desiredX,desiredY,width,height);
 if(pos){member.gridX=pos.x;member.gridY=pos.y;}
 utCloseFolder();save();render();showToast('تم إخراج المؤشر من المجلد');
}
function utFolderMoveAt(event){
 const drag=utFolderMemberDrag;
 if(!drag||drag.pointerId!==event.pointerId)return;
 const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
 drag.ghost.style.left=(drag.rect.left+dx)+'px';
 drag.ghost.style.top=(drag.rect.top+dy)+'px';
 const bounds=drag.panel.getBoundingClientRect(),margin=20;
 const outside=event.clientX<bounds.left-margin||event.clientX>bounds.right+margin||event.clientY<bounds.top-margin||event.clientY>bounds.bottom+margin;
 drag.panel.classList.toggle('ut-folder-outside-drop',outside);
 if(!outside){
  const x=Math.max(0,Math.min(12-drag.original.width,drag.original.x+Math.round(dx/drag.stepX)));
  const y=Math.max(0,drag.original.y+Math.round(dy/drag.stepY));
  const target={x,y,width:drag.original.width,height:drag.original.height};
  if(utFolderFits(drag.project,drag.member.folderId,drag.member.id,target)){
   drag.target=target;
   drag.card.style.gridColumn=`${x+1}/span ${target.width}`;
   drag.card.style.gridRow=`${y+1}/span ${target.height}`;
  }
 }
 if(event.cancelable)event.preventDefault();
 event.stopPropagation();
}
// Bind directly to the moving grip, not the parent grid/window capture phase.
// The parent grid has its own long-press and pointer capture handlers.
function utStartFolderGripDrag(event){
 const grip=event.currentTarget;
 if(!grip||!sortMode||!utFolderOverlay||event.isPrimary===false||(event.pointerType==='mouse'&&event.button!==0))return;
 const card=grip.closest('.widget-card'),panel=grip.closest('.ut-folder-panel'),content=grip.closest('.ut-folder-items');
 if(!card||!panel||!content)return;
 const project=utFolderProject(),member=project?.widgets?.find(w=>String(w.id)===String(card.dataset.widgetId));
 if(!member||String(member.folderId)!==String(utFolderOpenId))return;
 utFolderClearHold();utFolderSelectCard(card);
 const rect=card.getBoundingClientRect(),original=utFolderRectangle(member),steps=utFolderGridSteps(content);
 const ghost=card.cloneNode(true);
 ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
 ghost.classList.add('ut-moving-widget-ghost');
 ghost.style.cssText=`position:fixed!important;left:${rect.left}px!important;top:${rect.top}px!important;width:${rect.width}px!important;height:${rect.height}px!important;z-index:2147483000!important;opacity:.65!important;pointer-events:none!important;transform:none!important;`;
 document.body.appendChild(ghost);
 card.classList.add('ut-folder-being-moved');
 utFolderMemberDrag={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,rect,ghost,panel,content,card,project,member,grip,original,target:{...original},...steps};
 try{grip.setPointerCapture(event.pointerId);}catch(_){}
 event.preventDefault();event.stopImmediatePropagation();
}
window.addEventListener('pointermove',utFolderMoveAt,{capture:true,passive:false});
window.addEventListener('pointerup',event=>utFolderEndMove(event),true);
window.addEventListener('pointercancel',event=>utFolderEndMove(event,true),true);
