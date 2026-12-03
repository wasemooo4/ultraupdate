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
 const rowSizes=[...String(style.gridAutoRows||'').matchAll(/([\d.]+)px/g)].map(m=>Number(m[1])).filter(n=>Number.isFinite(n)&&n>0);
 const stepY=(rowSizes.at(-1)||((content.clientWidth<=430)?30:32))+gapY;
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
