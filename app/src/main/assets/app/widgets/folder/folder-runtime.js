function utFolderProject(){return projects.find(p=>String(p.id)===String(activeProjectId));}
// Folder geometry is independent of the main project grid. Never change gridW/gridH on entry.
function utFolderRectangle(w,x=Number(w.folderGridX),y=Number(w.folderGridY),width=Number(w.gridW)||4,height=Number(w.gridH)||4){
 return {x,y,width:Math.max(1,Math.min(12,width)),height:Math.max(2,Math.min(40,height))};
}
function utFolderFits(project,folderId,id,rect){
 if(!Number.isFinite(rect.x)||!Number.isFinite(rect.y)||rect.x<0||rect.y<0||rect.x+rect.width>12||rect.height<2||rect.y+rect.height>4000)return false;
 return !(project.widgets||[]).some(other=>{
  if(String(other.id)===String(id)||String(other.folderId)!==String(folderId))return false;
  const b=utFolderRectangle(other);
  return Number.isFinite(b.x)&&Number.isFinite(b.y)&&rect.x<b.x+b.width&&rect.x+rect.width>b.x&&rect.y<b.y+b.height&&rect.y+rect.height>b.y;
 });
}
function utFolderPlace(project,folderId,w,preferredX,preferredY){
 const width=Math.max(1,Math.min(12,Number(w.gridW)||4)),height=Math.max(2,Math.min(40,Number(w.gridH)||4));
 const x0=Math.max(0,Math.min(12-width,Number(preferredX)||0));
 const y0=Math.max(0,Number(preferredY)||0);
 for(let radius=0;radius<4000;radius++){
  const y=Math.max(0,y0+radius);
  for(let x=0;x<=12-width;x++){
   const proposed={x,y,width,height};
   if(utFolderFits(project,folderId,w.id,proposed))return {x,y};
  }
 }
 return {x:x0,y:y0};
}
function utFolderMemberPlacement(project,folderId,member){
 const r=utFolderRectangle(member);
 if(!utFolderFits(project,folderId,member.id,r)){
  const candidate=utFolderPlace(project,folderId,member,Number(member.gridX)||0,Number(member.gridY)||0);
  member.folderGridX=candidate.x;member.folderGridY=candidate.y;
 }
 return utFolderRectangle(member);
}
function utCloseFolder(clearSelection=true){
 if(utFolderOverlay){
  for(const card of (utFolderOverlay.isConnected?[...utFolderOverlay.querySelectorAll('.widget-card[data-ut-folder-member]')]:[])){
   card.style.gridColumn=card.dataset.utFolderOldColumn||'';
   card.style.gridRow=card.dataset.utFolderOldRow||'';
   delete card.dataset.utFolderOldColumn;delete card.dataset.utFolderOldRow;
   widgetGrid.appendChild(card);
  }
  utFolderOverlay.remove();utFolderOverlay=null;
 }
 if(clearSelection){utFolderOpenId=null;utFolderOpenProject=null;}
}
function utOpenFolder(id,restoring=false){
 const p=utFolderProject(),folder=p?.widgets?.find(w=>w.type==='folder'&&String(w.id)===String(id));
 if(!p||!folder)return;
 utCloseFolder(false);
 utFolderOpenId=String(id);utFolderOpenProject=String(activeProjectId);
 const overlay=document.createElement('div');overlay.className='ut-folder-backdrop';overlay.setAttribute('role','presentation');
 const panel=document.createElement('section');panel.className='ut-folder-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',folder.title||'مجلد');
 const head=document.createElement('div');head.className='ut-folder-head';
 const name=document.createElement('strong');name.textContent=folder.title||'مجلد';
 const close=document.createElement('button');close.type='button';close.className='ut-folder-x';close.textContent='×';close.setAttribute('aria-label','إغلاق المجلد');close.onclick=()=>utCloseFolder();
 head.append(name,close);panel.append(head);
 const content=document.createElement('div');content.className='ut-folder-items';
 const members=(p.widgets||[]).filter(w=>w.type!=='folder'&&String(w.folderId)===String(folder.id));
 for(const w of members){
  let card=[...widgetGrid.children].find(node=>node.classList?.contains('widget-card')&&String(node.dataset.widgetId)===String(w.id));
  if(!card){const holder=document.createElement('div');holder.innerHTML=gridWidgetMarkup(w);card=holder.firstElementChild;}
  if(!card)continue;
  card.dataset.utFolderOldColumn=card.style.gridColumn;
  card.dataset.utFolderOldRow=card.style.gridRow;
  const geom=utFolderMemberPlacement(p,folder.id,w);
  card.style.gridColumn=`${geom.x+1}/span ${geom.width}`;
  card.style.gridRow=`${geom.y+1}/span ${geom.height}`;
  content.appendChild(card);
 }
 if(!members.length){const empty=document.createElement('p');empty.className='ut-folder-empty';empty.textContent='المجلد فارغ. في وضع ترتيب المؤشرات اسحب إليه مؤشرات من الشبكة.';content.appendChild(empty);}
 if(sortMode){content.classList.add('ut-folder-arrange-items');for(const card of content.querySelectorAll('.widget-card')){const grip=document.createElement('button');grip.className='ut-folder-remove-grip';grip.type='button';grip.textContent='✥';grip.title='اسحب لتحريك المؤشر داخل المجلد، أو أفلته خارج النافذة لإخراجه';grip.setAttribute('aria-label','تحريك المؤشر داخل المجلد أو إخراجه');card.append(grip);grip.addEventListener('pointerdown',utStartFolderGripDrag,{passive:false});}}
 panel.append(content);overlay.append(panel);
 overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)utCloseFolder();});
 // Keep the popup inside widgetGrid, so all existing delegated controls (Button, Input, etc.) continue to work.
 widgetGrid.append(overlay);utFolderOverlay=overlay;
 if(!restoring)close.focus();
}
let utFolderEditor=null;
function utEditFolder(folderId){
 const p=utFolderProject();if(!p||p.utAccess==='view'||p.utParentLinked){showToast('ليس لديك صلاحية تعديل التصميم');return;}
 const existing=folderId?p.widgets.find(w=>w.type==='folder'&&String(w.id)===String(folderId)):null;
 utCloseFolder();
 if(utFolderEditor?.isConnected)utFolderEditor.remove();
 const dialog=document.createElement('dialog');dialog.className='ut-folder-editor';dialog.setAttribute('dir','rtl');
 const title=document.createElement('h3');title.textContent=existing?'إعدادات المجلد':'إضافة مجلد للمؤشرات';
 const label=document.createElement('label');label.textContent='اسم المجلد';label.setAttribute('for','utFolderName');
 const name=document.createElement('input');name.type='text';name.id='utFolderName';name.maxLength=50;name.required=true;name.value=existing?.title||'مجلد جديد';
 const hint=document.createElement('p');hint.textContent='لنقل المؤشرات وإخراجها استخدم السحب والإفلات في وضع ترتيب المؤشرات.';
 const buttons=document.createElement('div');buttons.className='ut-folder-editor-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='إلغاء';cancel.onclick=()=>dialog.close();
 const submit=document.createElement('button');submit.type='button';submit.textContent='حفظ المجلد';submit.className='ut-folder-save';
 submit.onclick=()=>{
  const value=name.value.trim();if(!value){name.focus();return;}
  const item=existing||{id:'folder-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),type:'folder',title:value,slot:(p.widgets||[]).length,virtualNumber:null,dataSource:'ultra'};
  if(!existing){preserveGridGeometry(item,null,p);p.widgets.push(item);}
  item.title=value;
  save();dialog.close();render();
  showToast('تم تحديث المجلد؛ جارٍ حفظ التصميم على السيرفر');
 };
 buttons.append(cancel,submit);dialog.append(title,label,name,hint,buttons);document.body.append(dialog);utFolderEditor=dialog;
 dialog.addEventListener('close',()=>{dialog.remove();if(utFolderEditor===dialog)utFolderEditor=null;},{once:true});
 dialog.showModal();name.focus();
}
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
// Resize folder children in the folder's 12-column grid. Never dispatch these gestures
// to the main widgetGrid drag/resize handler or to the folder extraction grip.
let utFolderResizeState=null;
document.addEventListener('pointerdown',event=>{
 if(!sortMode||event.button!==0||!event.isPrimary)return;
 const handle=event.target.closest('.ut-folder-items [class*="grid-resize"]');
 if(!handle)return;
 const card=handle.closest('.widget-card'),content=handle.closest('.ut-folder-items');
 if(!card||!content||!card.classList.contains('ut-folder-selected'))return;
 const project=utFolderProject(),member=project?.widgets?.find(w=>String(w.id)===String(card.dataset.widgetId));
 if(!member||!member.folderId)return;
 const mode=handle.classList.contains('grid-resize-left')?'left':handle.classList.contains('grid-resize-right')?'right':handle.classList.contains('grid-resize-top')?'top':handle.classList.contains('grid-resize-bottom')?'bottom':handle.classList.contains('grid-resize-x')?'right':handle.classList.contains('grid-resize-y')?'bottom':'corner';
 const bounds=content.getBoundingClientRect(),style=getComputedStyle(content),gapX=parseFloat(style.columnGap)||4,gapY=parseFloat(style.rowGap)||4;
 const stepX=(content.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-11*gapX)/12+gapX;
 const stepY=(parseFloat(style.gridAutoRows.match(/[\d.]+px/)?.[0])||((innerWidth<=430)?30:32))+gapY;
 utFolderResizeState={pointerId:event.pointerId,card,content,member,project,mode,startX:event.clientX,startY:event.clientY,
  initial:utFolderRectangle(member),stepX,stepY,current:null};
 event.preventDefault();event.stopPropagation();
},true);
document.addEventListener('pointermove',event=>{
 const st=utFolderResizeState;if(!st||event.pointerId!==st.pointerId)return;
 const {x,y,width,height}=st.initial;
 let r={x,y,width,height};
 const dx=Math.round((event.clientX-st.startX)/st.stepX),dy=Math.round((event.clientY-st.startY)/st.stepY);
 if(st.mode==='left'){const shift=Math.max(-x,Math.min(width-1,dx));r.x+=shift;r.width-=shift;}
 if(st.mode==='right'||st.mode==='corner')r.width=Math.max(1,Math.min(12-x,width+dx));
 if(st.mode==='top'){const shift=Math.max(-y,Math.min(height-2,dy));r.y+=shift;r.height-=shift;}
 if(st.mode==='bottom'||st.mode==='corner')r.height=Math.max(2,Math.min(40,height+dy));
 if(utFolderFits(st.project,st.member.folderId,st.member.id,r)){
  st.current=r;
  st.card.style.gridColumn=`${r.x+1}/span ${r.width}`;
  st.card.style.gridRow=`${r.y+1}/span ${r.height}`;
  st.card.dataset.gridSize=`${r.width}×${r.height}`;
  st.card.style.setProperty('--grid-scale',String(Math.max(.35,Math.min(2.5,Math.min(r.width/4,r.height/4)))));
 }
 event.preventDefault();event.stopPropagation();
},{capture:true,passive:false});
function utFinishFolderResize(event){
 const st=utFolderResizeState;if(!st||event.pointerId!==st.pointerId)return;
 utFolderResizeState=null;event.preventDefault();event.stopPropagation();
 if(event.type==='pointerup'&&st.current){
  const r=st.current;st.member.folderGridX=r.x;st.member.folderGridY=r.y;
  st.member.gridW=r.width;st.member.gridH=r.height;
  save();
 }else{
  const r=st.initial;st.card.style.gridColumn=`${r.x+1}/span ${r.width}`;
  st.card.style.gridRow=`${r.y+1}/span ${r.height}`;
 }
}
document.addEventListener('pointerup',utFinishFolderResize,true);
document.addEventListener('pointercancel',utFinishFolderResize,true);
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
