function render(){
 clearUtTabDomCache();
 stopTimers();
 const back=document.getElementById("backBtn"),add=document.getElementById("addBtn"),title=document.getElementById("sectionTitle"),sectionHead=document.getElementById("sectionHead"),sortBtn=document.getElementById("sortModeBtn"),layoutControls=document.getElementById("layoutControls");
 if(!activeProjectId){
  document.body.classList.remove("ut-shared-design-readonly","ut-parent-child-active");projectGrid.hidden=false;widgetGrid.hidden=true;document.getElementById("projectTabs").hidden=true;back.hidden=true;sortBtn.hidden=true;document.getElementById("projectLayoutBtn").hidden=false;toolsMenuBtn.hidden=false;add.hidden=false;sortMode=false;document.getElementById("projectLayoutBtn").textContent=projectLayoutMode?"✓":"▦";document.getElementById("projectLayoutBtn").title="ترتيب المشاريع";document.getElementById("projectLayoutBtn").setAttribute("aria-label","ترتيب المشاريع");projectGrid.classList.toggle("project-actions-visible",projectLayoutMode);projectGrid.classList.toggle("sort-mode",projectLayoutMode);projectGrid.classList.add("grid-layout");widgetGrid.classList.remove("sort-mode");layoutControls.classList.remove("visible");document.getElementById("projectLayoutControls").classList.toggle("visible",projectLayoutMode);sectionHead.hidden=false;title.textContent="";title.style.display="none";add.setAttribute("aria-label","إضافة مشروع");add.title="إضافة مشروع";ensureProjectGridGeometry();projectGrid.classList.add("grid-layout");projectGrid.classList.toggle("sort-mode",projectLayoutMode);
  if(!projects.length){projectGrid.innerHTML='<div class="empty" style="grid-column:1/-1">لا توجد مشاريع حتى الآن.<br>اضغط زر + إضافة مشروع في الأعلى ثم أدخل رمز المشاركة.</div>';}else{projectGrid.innerHTML=projects.map((p,guestIndex)=>{const x=Math.max(0,Math.min(11,Number(p.gridX)||0)),y=Math.max(0,Number(p.gridY)||0),w=Math.max(1,Math.min(12-x,Number(p.gridW)||6)),h=Math.max(2,Math.min(40,Number(p.gridH)||4));return `<article class="card project-card" data-project-id="${esc(p.id)}" data-ut-shared="${p.utAccess&&p.utAccess!=='owner'?'true':'false'}" data-grid-size="${w}×${h}" style="--c:#35d0ba;grid-column:${x+1}/span ${w};grid-row:${y+1}/span ${h}" onclick="openProject('${esc(p.id)}')"><div><div class="card-top"><div class="card-title">${esc(p.name)}</div><button class="project-drag-handle" type="button" aria-label="اسحب لتحريك المشروع" title="اسحب لتحريك المشروع" onclick="event.stopPropagation()">✥</button><span class="dot project-status-dot"></span></div><div class="project-icon">▦</div>${utProjectCardMetrics(p)}</div><div class="ut-project-offline-at" hidden></div><div class="project-meta"><div class="actions"><button class="iconbtn project-edit-btn" title="إعدادات بطاقة المشروع" aria-label="إعدادات بطاقة المشروع" onclick="event.preventDefault();event.stopPropagation();window.utOpenProjectCardSettings('${esc(p.id)}')">✎</button><button class="iconbtn ut-template-share-btn" title="مشاركة المشروع عبر Clone وQR" aria-label="مشاركة المشروع عبر Clone وQR" onclick="event.stopPropagation();utOpenCloneTemplate('${esc(p.id)}')"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="7" height="7" rx=".5"/><rect x="14.5" y="2.5" width="7" height="7" rx=".5"/><rect x="2.5" y="14.5" width="7" height="7" rx=".5"/><path d="M5 5h2v2H5zm12 0h2v2h-2zM5 17h2v2H5z" fill="currentColor" stroke="none"/><path d="M13 12h3v3h-3zm5 0h3m-3 3v3h3v3m-8-3v3h3m0-4h2"/></svg></button><button class="iconbtn project-duplicate-btn" title="إنشاء نسخة كاملة من المشروع" aria-label="إنشاء نسخة كاملة من المشروع" onclick="event.stopPropagation();utDuplicateProject('${esc(p.id)}')"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><rect x="8" y="7" width="12" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2"/><path d="M12 12h4m-2-2v4"/></svg></button><button class="iconbtn project-delete-btn" title="${p.utAccess&&p.utAccess!=='owner'?'مغادرة المشروع المشترك':'حذف المشروع'}" aria-label="${p.utAccess&&p.utAccess!=='owner'?'مغادرة المشروع المشترك':'حذف المشروع'}" onclick="event.stopPropagation();deleteProject('${esc(p.id)}')">×</button></div></div><button class="project-resize-left" data-project-resize="left" type="button" aria-label="تغيير الحافة اليسرى" onclick="event.stopPropagation()"></button><button class="project-resize-right" data-project-resize="right" type="button" aria-label="تغيير الحافة اليمنى" onclick="event.stopPropagation()"></button><button class="project-resize-top" data-project-resize="top" type="button" aria-label="تغيير الحافة العلوية" onclick="event.stopPropagation()"></button><button class="project-resize-bottom" data-project-resize="bottom" type="button" aria-label="تغيير الحافة السفلية" onclick="event.stopPropagation()"></button></article>`;}).join("");}
  if(projectLayoutMode&&selectedProjectResizeId){const chosen=[...projectGrid.querySelectorAll(".project-card")].find(c=>c.dataset.projectId===String(selectedProjectResizeId));if(chosen)chosen.classList.add("resize-active");}
  startProjectStatusPolling();
 }else{
  stopProjectStatusPolling();
  const p=projects.find(x=>x.id===activeProjectId);if(!p){activeProjectId=null;render();return}
  document.body.classList.toggle("ut-shared-design-readonly",p.utAccess==="view");document.body.classList.toggle("ut-parent-child-active",!!p.utParentLinked);projectGrid.hidden=true;widgetGrid.hidden=false;renderProjectTabs(p,sortMode);document.getElementById("projectLayoutControls").classList.remove("visible");document.getElementById("projectLayoutBtn").hidden=true;back.hidden=false;sortBtn.hidden=p.utAccess==='view'||document.body.classList.contains('ut-guest-session')||!!p.utParentLinked||!!p.utViewOnly;toolsMenuBtn.hidden=true;closeToolsMenu();add.hidden=!sortMode||document.body.classList.contains('ut-guest-session')||(p.utAccess==='view')||!!p.utParentLinked||!!p.utViewOnly;sortBtn.innerHTML=sortMode?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"/><path d="m7.5 12.5 3 3 6-7"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16m0 0-4-4m4 4 4-4M16 20V4m0 0-4 4m4-4 4 4"/></svg>';sortBtn.setAttribute("aria-label",sortMode?"إنهاء الترتيب":"ترتيب المؤشرات");sortBtn.title=sortMode?"إنهاء الترتيب":"ترتيب المؤشرات";widgetGrid.classList.toggle("sort-mode",sortMode);layoutControls.classList.toggle("visible",sortMode);const layoutScale=Math.max(.25,Math.min(1.4,Number(p.layoutScale)||1));widgetGrid.style.setProperty("--layout-scale","1");document.getElementById("layoutScale").value=String(Math.round(layoutScale*100));document.getElementById("layoutScaleValue").textContent=Math.round(layoutScale*100)+"%";sectionHead.hidden=true;title.textContent=p.name;title.style.display="block";add.setAttribute("aria-label","إضافة مؤشر");add.title="إضافة مؤشر";
  const ws=p.widgets||[];
  p.gridLayoutEnabled=true;widgetGrid.classList.add("grid-layout");layoutControls.classList.toggle("visible",sortMode);
  if(!ws.length){widgetGrid.innerHTML='<div class="empty">لا توجد مؤشرات في هذا المشروع بعد.<br>فعّل وضع ترتيب المؤشرات ثم اضغط زر + لإضافة أول مؤشر.</div>';}else if(!window.UTWidgetRendererLoader.ready(window.UTWidgetRendererLoader.typesFor(ws))){
    // Fetch only types in the current tab. Never mutate project data while awaiting scripts.
    widgetGrid.innerHTML='<div class="empty" role="status">جاري تجهيز مؤشرات التبويب...</div>';
    const requestedId=String(activeProjectId), requestedTab=String(p.activeTabId||'');
    const types=window.UTWidgetRendererLoader.typesFor(ws);
    window.UTWidgetRendererLoader.ensure(types).then(()=>{
      const current=projects.find(x=>String(x.id)===requestedId);
      if(String(activeProjectId)===requestedId&&String(current?.activeTabId||'')===requestedTab)render();
    }).catch(err=>{
      console.error('ULTRA TECH widget renderer loading',err);
      const current=projects.find(x=>String(x.id)===requestedId);
      if(String(activeProjectId)!==requestedId||String(current?.activeTabId||'')!==requestedTab)return;
      widgetGrid.innerHTML='<div class="empty">تعذر تحميل مؤشرات التبويب. تحقق من الاتصال ثم اضغط إعادة المحاولة. <button type="button" id="utRetryWidgetRenderers">إعادة المحاولة</button></div>';
      document.getElementById('utRetryWidgetRenderers').addEventListener('click',()=>{if(String(activeProjectId)===requestedId)render();},{once:true});
    });
    return;
  }else{renderGridLayout(p,ws);fitFlowerIndicators();}
  if(sortMode&&selectedWidgetResizeId){const selected=[...widgetGrid.querySelectorAll(".widget-card")].find(el=>el.dataset.widgetId===String(selectedWidgetResizeId));if(selected)selected.classList.add("resize-active");}
  // عند فتح المشروع تُعرض آخر قيم محمّلة، وبعدها تُستقبل التغييرات فورياً.
  // تحديث القيم يتم عبر WebSocket؛ لا توجد طلبات دورية للقيم.
  if(!sortMode)ws.forEach((w,i)=>scheduleWidget(w,i*100,activeProjectId));
 }
}
// إعدادات تخطيط مستقلة لكل مشروع: عدد المؤشرات في كل صف وحجم البطاقات.
const layoutScaleInput=document.getElementById("layoutScale");
function activeLayoutProject(){return projects.find(x=>x.id===activeProjectId)}
function applyLayoutScalePreview(scale){
 scale=Math.max(.25,Math.min(1.4,Number(scale)||1));
 widgetGrid.style.setProperty("--layout-scale","1");
 widgetGrid.querySelectorAll(".widget-card").forEach(card=>{
  const base=Number(card.dataset.baseGridScale)||1;
  card.style.setProperty("--grid-scale",String(Math.max(.2,Math.min(3,base))));
 });
 document.getElementById("layoutScaleValue").textContent=Math.round(scale*100)+"%";
 window.utApplyWidgetScales?.();
}
// Legacy combined widget-size slider retired: saved layout data remains backward compatible.
// فتح إعدادات المؤشرات عبر تفويض أحداث اللمس؛ pointerup أكثر ثباتاً في Android WebView.
function openWidgetEditorFromButton(e){
 const edit=e.target?.closest?.("[data-edit-widget]");
 if(!edit||!widgetGrid.contains(edit))return false;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation?.();
 const id=edit.dataset.editWidget;
 if(permissionOf(activeProjectId)==='view'){showToast("تعديل تصميم المؤشرات متاح للمالك فقط");return true;}if(id&&typeof window.editWidget==="function"){window.editWidget(id);return true;}
 return false;
}
// Dedicated pencil action: pointerup can be intercepted by arrange/resize gestures.
// Open on pointerdown before those handlers claim the gesture; preserve other controls.
widgetGrid.addEventListener("pointerdown",e=>{
 if(e.pointerType==="mouse"&&e.button!==0)return;
 if(!e.target?.closest?.('[data-edit-widget]'))return;
 openWidgetEditorFromButton(e);
},true);
widgetGrid.addEventListener("pointerup",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;openWidgetEditorFromButton(e);},true);
// دعم لوحة المفاتيح/قارئات الشاشة دون فتح النافذة مرتين بعد اللمس.
widgetGrid.addEventListener("click",e=>{const edit=e.target?.closest?.('[data-edit-widget]');if(!edit)return;if(e.detail===0)openWidgetEditorFromButton(e);else{e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();}},true);

// وضع ترتيب المؤشرات: السحب من مقبض ⠿، مع أزرار بديلة لتحريك المؤشر.
// Leaving arrange mode should not destroy and recreate live widgets: preserve
// gauge SVG animations, focused inputs and button elements while resuming reads.
function exitWidgetArrangeWithoutRender(){
 const project=projects.find(p=>String(p.id)===String(activeProjectId));
 if(!project){render();return;}
 clearResizeHold();
 selectedWidgetResizeId=null;
 widgetGrid.querySelectorAll(".widget-card.resize-active,.widget-card.resize-pressing").forEach(card=>card.classList.remove("resize-active","resize-pressing"));
 widgetGrid.classList.remove("sort-mode");
 document.getElementById("layoutControls").classList.remove("visible");
 const add=document.getElementById("addBtn");add.hidden=true;
 const sortBtn=document.getElementById("sortModeBtn");
 sortBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16m0 0-4-4m4 4 4-4M16 20V4m0 0-4 4m4-4 4 4"/></svg>';
 sortBtn.setAttribute("aria-label","ترتيب المؤشرات");sortBtn.title="ترتيب المؤشرات";
 renderProjectTabs(project,false);
 stopTimers();
 if(!document.hidden)(project.widgets||[]).forEach((w,i)=>scheduleWidget(w,i*100,activeProjectId));
}
document.getElementById("sortModeBtn").addEventListener("click",async()=>{
 if(window.utCurrentProjectViewingOnly?.())return;
 if(activeProjectId&&permissionOf(activeProjectId)==='view'){showToast('ترتيب المؤشرات متاح لمالك المشروع فقط');return;}
 if(sortMode){
  sortMode=false;
  exitWidgetArrangeWithoutRender();
  // Exiting arrange mode is a real persistence boundary, not just a visual exit.
  save();
  try{await flushDesignSync();if(refreshDeferred&&!hasPendingDesign()){refreshDeferred=false;refreshFromServer();}showToast("تم حفظ ترتيب المؤشرات على السيرفر");}
  catch(e){designSyncError(e);}
  return;
 }
 sortMode=true;render();showToast("اسحب المؤشرات من مقبض ⠿ لتغيير ترتيبها");
});

let gridPointerState=null,gridPreviewFrame=0;
let utWidgetTabHoverTimer=0;
function utClearWidgetTabHover(){clearTimeout(utWidgetTabHoverTimer);utWidgetTabHoverTimer=0;}
function utSwitchDraggedWidgetTab(state,project,targetId){
 if(!gridPointerState||gridPointerState!==state||state.mode!=='drag')return;
 if(String(project.activeTabId)===String(targetId))return;
 const destination=project.tabs?.find(t=>String(t.id)===String(targetId));if(!destination)return;
 // Keep the source widget in its source tab until the gesture ends.
 if(!state.sourceTabId)state.sourceTabId=String(project.activeTabId);
 state.transferTabId=String(targetId);
 if(!state.ghost){
  const rect=state.card.getBoundingClientRect(),ghost=state.card.cloneNode(true);
  ghost.classList.add('ut-moving-widget-ghost');ghost.style.cssText=`position:fixed!important;z-index:2147483000!important;pointer-events:none!important;opacity:.78!important;width:${rect.width}px!important;height:${rect.height}px!important;left:${rect.left}px!important;top:${rect.top}px!important;grid-column:auto!important;grid-row:auto!important;transform:none!important;`;
  document.body.appendChild(ghost);state.ghost=ghost;
 }
 activateProjectTab(project,targetId);
 render(); // The widget grid remains mounted; pointer capture stays on the grid.
 state.card.classList.remove('grid-dragging');
 const target=projectTabsNav.querySelector(`[data-project-tab="${CSS.escape(targetId)}"]`);
 if(target)target.classList.add('tab-drop-target');
 showToast('تم فتح '+(destination.name||'التبويب')+' — ضع المؤشر في مكانه ثم ارفع إصبعك');
}

function gridMetrics(){
 const rect=widgetGrid.getBoundingClientRect(),style=getComputedStyle(widgetGrid);
 const tracks=style.gridTemplateColumns.match(/(?:\d+(?:\.\d+)?px)/g)||[];
 const gapX=parseFloat(style.columnGap)||4,gapY=parseFloat(style.rowGap)||4;
 const cellW=tracks.length?parseFloat(tracks[0]):(rect.width-gapX*11)/12;
 const raw=style.gridAutoRows||"32px",matches=[...raw.matchAll(/([\d.]+)px/g)];
 const cellH=matches.length?parseFloat(matches[matches.length-1][1]):(innerWidth<=430?30:32);
 return {rect,stepX:cellW+gapX,stepY:cellH+gapY};
}
function clearGridPreview(state){
 if(!state)return;
 state.card.classList.remove("grid-dragging","grid-resizing","grid-drop-invalid");
 state.card.style.transform="";state.card.style.gridColumn=state.originalColumn;state.card.style.gridRow=state.originalRow;
 delete state.card.dataset.gridPreview;
}
function applyGridPreview(state,x,y,width,height){
 state.current={x,y,width,height};
 state.card.style.gridColumn=`${x+1}/span ${width}`;
 state.card.style.gridRow=`${y+1}/span ${height}`;
 state.card.dataset.gridSize=`${width}×${height}`;
}
function updateGridPointer(e){
 const state=gridPointerState;if(!state||state.pointerId!==e.pointerId)return;
 const metrics=gridMetrics(),dx=e.clientX-state.startX,dy=e.clientY-state.startY;
 if(state.ghost){
  state.ghost.style.left=(e.clientX-state.grabX)+'px';
  state.ghost.style.top=(e.clientY-state.grabY)+'px';
 }

 let x=state.baseX,y=state.baseY,width=state.baseW,height=state.baseH;
 if(state.mode==="drag"){
  x=Math.max(0,Math.min(12-width,Math.round((e.clientX-metrics.rect.left-state.grabX)/metrics.stepX)));
  y=Math.max(0,Math.round((e.clientY-metrics.rect.top-state.grabY)/metrics.stepY));
 }else{
  const minH=2,ddx=Math.round(dx/metrics.stepX),ddy=Math.round(dy/metrics.stepY);
  if(state.mode==="resize-left"){const delta=Math.max(-state.baseX,Math.min(state.baseW-1,ddx));x=state.baseX+delta;width=state.baseW-delta;}
  else if(state.mode==="resize-right")width=Math.max(1,Math.min(12-state.baseX,state.baseW+ddx));
  else if(state.mode==="resize-top"){const delta=Math.max(-state.baseY,Math.min(state.baseH-minH,ddy));y=state.baseY+delta;height=state.baseH-delta;}
  else if(state.mode==="resize-bottom")height=Math.max(minH,Math.min(40,state.baseH+ddy));
  else {if(state.mode!=="resize-y")width=Math.max(1,Math.min(12-state.baseX,state.baseW+ddx));if(state.mode!=="resize-x")height=Math.max(minH,Math.min(40,state.baseH+ddy));}
 }
 const project=projects.find(item=>item.id===activeProjectId);if(!project)return;
 if(state.mode==="drag"&&project.tabsWidget&&Array.isArray(project.tabs)){
  const tabHit=Array.from(projectTabsNav.querySelectorAll('[data-project-tab]')).find(btn=>{const r=btn.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;})||null;
  const candidate=tabHit&&String(tabHit.dataset.projectTab)!==String(project.activeTabId)?String(tabHit.dataset.projectTab):null;
  if(candidate!==state.hoverTabId){utClearWidgetTabHover();state.hoverTabId=candidate;
   if(candidate)utWidgetTabHoverTimer=setTimeout(()=>{utWidgetTabHoverTimer=0;utSwitchDraggedWidgetTab(state,project,candidate);},500);
  }
  if(candidate)state.targetTabId=candidate;
  else if(!state.transferTabId)state.targetTabId=null;
  projectTabsNav.querySelectorAll('.tab-drop-target').forEach(node=>node.classList.remove('tab-drop-target'));
  const highlight=candidate||state.transferTabId;
  if(highlight)projectTabsNav.querySelector(`[data-project-tab="${CSS.escape(highlight)}"]`)?.classList.add('tab-drop-target');
 }else{utClearWidgetTabHover();state.targetTabId=null;}
 if(state.mode==='drag'&&!state.fromFolder){
  const folderTarget=[...widgetGrid.querySelectorAll('.ut-folder-widget')].find(node=>{
   if(String(node.dataset.widgetId)===String(state.id))return false;
   const r=node.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  });
  state.dropFolderId=folderTarget?folderTarget.dataset.widgetId:null;
  widgetGrid.querySelectorAll('.ut-folder-drop-target').forEach(node=>node.classList.remove('ut-folder-drop-target'));
  folderTarget?.classList.add('ut-folder-drop-target');
 }
 const free=gridPlacementFree(project.widgets,state.id,x,y,width,height);
 state.card.classList.toggle("grid-drop-invalid",!free);
 if(state.mode==="drag"){
  state.current={x,y,width,height};
  if(!state.transferTabId)state.card.style.transform=`translate3d(${dx}px,${dy}px,0)`;
 }else applyGridPreview(state,x,y,width,height);
}
widgetGrid.addEventListener("pointerdown",e=>{
 // Folder gestures belong exclusively to the popup grid, never the main grid.
 if(e.target.closest('.ut-folder-items'))return;
 const project=projects.find(item=>item.id===activeProjectId);
 if(!sortMode||!project||gridPointerState)return;
 const card=e.target.closest(".widget-card");if(!card||!widgetGrid.contains(card))return;
 const resize=e.target.closest(".grid-resize-handle"),resizeX=e.target.closest(".grid-resize-x"),resizeY=e.target.closest(".grid-resize-y"),edgeLeft=e.target.closest(".grid-resize-left"),edgeRight=e.target.closest(".grid-resize-right"),edgeTop=e.target.closest(".grid-resize-top"),edgeBottom=e.target.closest(".grid-resize-bottom");
 const handle=e.target.closest(".drag-handle");
 const interactive=e.target.closest("button,input,select,textarea,a,[contenteditable],.terminal-screen,.terminal-compose");
 const mode=resize?"resize":resizeX?"resize-x":resizeY?"resize-y":edgeLeft?"resize-left":edgeRight?"resize-right":edgeTop?"resize-top":edgeBottom?"resize-bottom":handle?"drag":null;
 // Keep ordinary widget surfaces available for native vertical page scrolling.
 // Move only from the dedicated center grip; edge zones resize the full card.
 if(!mode||interactive&&!resize&&!resizeX&&!resizeY&&!edgeLeft&&!edgeRight&&!edgeTop&&!edgeBottom&&!handle)return;
 if(e.pointerType==="mouse"&&e.button!==0)return;
 const item=project.widgets.find(w=>String(w.id)===String(card.dataset.widgetId));if(!item)return;
 const rect=card.getBoundingClientRect();
 gridPointerState={mode,id:item.id,pointerId:e.pointerId,card,startX:e.clientX,startY:e.clientY,lastClientX:e.clientX,
  grabX:e.clientX-rect.left,grabY:e.clientY-rect.top,
  baseX:Number(item.gridX)||0,baseY:Number(item.gridY)||0,baseW:Math.max(1,Number(item.gridW)||4),baseH:Math.max(1,Number(item.gridH)||4),
  current:{x:Number(item.gridX)||0,y:Number(item.gridY)||0,width:Math.max(1,Number(item.gridW)||4),height:Math.max(1,Number(item.gridH)||4)},
  originalColumn:card.style.gridColumn,originalRow:card.style.gridRow,
  sourceTabId:String(project.activeTabId),widgetRef:item};
 card.classList.add(mode==="drag"?"grid-dragging":"grid-resizing");
  if(mode==='drag'){
   const ghost=card.cloneNode(true);ghost.removeAttribute('id');ghost.classList.remove('grid-dragging');ghost.classList.add('ut-moving-widget-ghost');
   ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
   ghost.style.cssText=`position:fixed!important;z-index:2147483000!important;pointer-events:none!important;opacity:.88!important;width:${rect.width}px!important;height:${rect.height}px!important;left:${rect.left}px!important;top:${rect.top}px!important;transform:none!important;grid-column:auto!important;grid-row:auto!important;`;
   document.body.appendChild(ghost);gridPointerState.ghost=ghost;
  }
  try{widgetGrid.setPointerCapture(e.pointerId)}catch(_){gridPointerState?.ghost?.remove();gridPointerState=null;return;}
 e.preventDefault();e.stopPropagation();
},true);
let utWidgetScrollFrame=0,utWidgetDragY=null;
function utWidgetEdgeAutoScroll(){
 utWidgetScrollFrame=0;
 const state=gridPointerState;if(!state||state.mode!=='drag'||utWidgetDragY===null)return;
 const top=Math.max(70,document.getElementById('projectTabs')?.getBoundingClientRect().bottom||70);
 const bottom=window.innerHeight-65,zone=90,y=utWidgetDragY;
 const delta=y<top+zone?-(Math.min(1,(top+zone-y)/zone)*17):y>bottom-zone?(Math.min(1,(y-(bottom-zone))/zone)*17):0;
 if(delta){const before=window.scrollY;window.scrollBy(0,delta);if(window.scrollY!==before&&gridPointerState===state){updateGridPointer({pointerId:state.pointerId,clientX:state.lastClientX??state.startX,clientY:y});}}
 utWidgetScrollFrame=requestAnimationFrame(utWidgetEdgeAutoScroll);
}
let pendingGridPointerEvent=null;
widgetGrid.addEventListener("pointermove",e=>{
 if(!gridPointerState||gridPointerState.pointerId!==e.pointerId)return;
 e.preventDefault();pendingGridPointerEvent={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType};gridPointerState.lastClientX=e.clientX;if(gridPointerState.mode==='drag'){utWidgetDragY=e.clientY;if(!utWidgetScrollFrame)utWidgetScrollFrame=requestAnimationFrame(utWidgetEdgeAutoScroll);}
 if(!gridPreviewFrame)gridPreviewFrame=requestAnimationFrame(()=>{gridPreviewFrame=0;const latest=pendingGridPointerEvent;pendingGridPointerEvent=null;if(latest&&gridPointerState&&gridPointerState.pointerId===latest.pointerId)updateGridPointer(latest);});
},true);
function finishGridPointer(e,cancelled=false){
 const state=gridPointerState;if(!state||state.pointerId!==e.pointerId)return;
 if(gridPreviewFrame){cancelAnimationFrame(gridPreviewFrame);gridPreviewFrame=0;}
 if(!cancelled)updateGridPointer(e);
 pendingGridPointerEvent=null;gridPointerState=null;utWidgetDragY=null;if(utWidgetScrollFrame){cancelAnimationFrame(utWidgetScrollFrame);utWidgetScrollFrame=0;}utClearWidgetTabHover();
 if(state.ghost){state.ghost.remove();state.ghost=null;}
 const project=projects.find(item=>item.id===activeProjectId),widget=state.widgetRef||project?.widgets.find(item=>String(item.id)===String(state.id));
 clearGridPreview(state);
 projectTabsNav.querySelectorAll(".tab-drop-target").forEach(node=>node.classList.remove("tab-drop-target"));
 try{if(widgetGrid.hasPointerCapture(e.pointerId))widgetGrid.releasePointerCapture(e.pointerId)}catch(_){}
 widgetGrid.querySelectorAll('.ut-folder-drop-target').forEach(node=>node.classList.remove('ut-folder-drop-target'));
 if(cancelled||!project||!widget){render();return;}
 if(state.mode==='drag'&&state.dropFolderId&&widget.type!=='folder'){
  const target=project.widgets.find(w=>w.type==='folder'&&String(w.id)===String(state.dropFolderId));
  if(target){
   const pos=utFolderPlace(project,target.id,widget,Number(widget.gridX)||0,Number(widget.gridY)||0);
   widget.folderGridX=pos.x;widget.folderGridY=pos.y;
   widget.folderId=target.id;selectedWidgetResizeId=null;save();render();showToast('تم نقل المؤشر إلى المجلد');return;
  }
 }
 if(state.mode==="drag"&&(state.transferTabId||state.targetTabId)){
  const targetId=state.transferTabId||state.targetTabId;
  const destination=project.tabs?.find(tab=>String(tab.id)===String(targetId));
  if(destination){
   // syncActiveTab was already executed when hovering into the destination.
   if(!state.transferTabId)syncActiveTab(project);
   const source=project.tabs.find(tab=>String(tab.id)===String(state.sourceTabId));
   const sourceWidgets=source?.widgets||project.widgets||[];
   if(source&&destination!==source){
    const targetWidgets=destination.widgets||(destination.widgets=[]);
    const targetLayout={gridResolution:destination.gridResolution||12,layoutColumns:destination.layoutColumns||3,rowColumns:destination.rowColumns||[]};
    ensureGridGeometry(targetLayout,targetWidgets);destination.gridResolution=12;
    const width=Math.max(1,Math.min(12,Number(widget.gridW)||4)),height=Math.max(1,Math.min(40,Number(widget.gridH)||4));
    let bottom=0;for(const item of targetWidgets)bottom=Math.max(bottom,(Number(item.gridY)||0)+Math.max(1,Number(item.gridH)||4));
    let placement=null;
    // If we already switched to the target tab, honor the actual position under the finger.
    if(state.transferTabId){
     const desiredX=Math.max(0,Math.min(12-width,Number(state.current?.x)||0));
     const desiredY=Math.max(0,Number(state.current?.y)||0);
     if(gridPlacementFree(targetWidgets,widget.id,desiredX,desiredY,width,height))placement={x:desiredX,y:desiredY};
     else placement=findNearestGridPlacement(targetWidgets,widget.id,desiredX,desiredY,width,height);
    }else for(let y=bottom;y<4000&&!placement;y++)for(let x=0;x<=12-width;x++)if(gridPlacementFree(targetWidgets,widget.id,x,y,width,height)){placement={x,y};break;}
    if(placement){
     source.widgets=sourceWidgets.filter(item=>String(item.id)!==String(widget.id));
     widget.gridX=placement.x;widget.gridY=placement.y;widget.gridW=width;widget.gridH=height;
     const usedSlots=new Set(targetWidgets.map(item=>Number(item.slot)||0));let nextSlot=0;while(usedSlots.has(nextSlot))nextSlot++;widget.slot=nextSlot;
     targetWidgets.push(widget);
     if(state.transferTabId){
      // Already viewing destination: do not run syncActiveTab with source widgets.
      project.widgets=targetWidgets;
     }else{
      project.widgets=source.widgets;
      activateProjectTab(project,destination.id);
     }
     selectedWidgetResizeId=null;save();render();
     showToast('تم نقل المؤشر إلى '+(destination.name||'التبويب الجديد'));
     return;
    }
    showToast('لا توجد مساحة كافية في التبويب الهدف لنقل المؤشر');
    render();return;
   }
  }
 }
 let next=state.current;
 if(!gridPlacementFree(project.widgets,widget.id,next.x,next.y,next.width,next.height)&&state.mode==="drag")
  next=findNearestGridPlacement(project.widgets,widget.id,next.x,next.y,next.width,next.height);
 if(!next||!gridPlacementFree(project.widgets,widget.id,next.x,next.y,next.width,next.height)){
  render();showToast("لا توجد مساحة مناسبة هنا. جرّب مكاناً آخر.");return;
 }
 widget.gridX=next.x;widget.gridY=next.y;widget.gridW=next.width;widget.gridH=next.height;
 save();render();
}
widgetGrid.addEventListener("pointerup",e=>finishGridPointer(e,false),true);
widgetGrid.addEventListener("pointercancel",e=>finishGridPointer(e,true),true);
widgetGrid.addEventListener("lostpointercapture",e=>{
 if(gridPointerState&&gridPointerState.pointerId===e.pointerId)finishGridPointer(e,true);
},true);

widgetGrid.addEventListener('click',event=>{
 if(!sortMode)return;
 const card=event.target.closest('.widget-card');
 if(!card)return;
 if(event.target.closest('.drag-handle,[class*="grid-resize"]'))return;
 // In Arrange mode, edit/duplicate/delete are intentional design actions.
 // Allow them to reach their handlers; only live device controls are blocked.
 if(event.target.closest('.edit-widget-btn,.duplicate-widget-btn,.delete-widget-btn,[data-ut-folder-open],.ut-folder-x,.ut-folder-remove-grip'))return;
 if(event.target.closest('button,input,select,textarea,a,[contenteditable]')){
  event.preventDefault();event.stopImmediatePropagation();
 }
},true);
widgetGrid.addEventListener('contextmenu',event=>{
 if(sortMode&&event.target.closest('.widget-card'))event.preventDefault();
},true);
// v96: activate resize rails only after a stationary long-press (Blynk-like).
let selectedWidgetResizeId=null;
let resizeHold=null;
const RESIZE_HOLD_MS=650, RESIZE_HOLD_MOVE=11;
function clearResizeHold(){
 if(!resizeHold)return;
 clearTimeout(resizeHold.timer);
 resizeHold.card?.classList.remove("resize-pressing");
 resizeHold=null;
}
widgetGrid.addEventListener("pointerdown",e=>{
 if(!sortMode||(e.button!==undefined&&e.button!==0)||!e.isPrimary||e.target.closest(".drag-handle,.grid-resize-handle,.grid-resize-x,.grid-resize-y,.grid-resize-left,.grid-resize-right,.grid-resize-top,.grid-resize-bottom"))return;
 if(e.target.closest('.ut-folder-items'))return; // Folder has its own long-press controls.
 const card=e.target.closest(".widget-card");
 if(!card||!widgetGrid.contains(card)||gridPointerState)return;
 if(selectedWidgetResizeId&&String(card.dataset.widgetId)!==String(selectedWidgetResizeId)){selectedWidgetResizeId=null;widgetGrid.querySelectorAll(".widget-card.resize-active").forEach(el=>el.classList.remove("resize-active"));}
 clearResizeHold();
 const hold={card,pointerId:e.pointerId,x:e.clientX,y:e.clientY,timer:0};
 hold.timer=setTimeout(()=>{
  if(resizeHold!==hold||!sortMode)return;
  widgetGrid.querySelectorAll(".widget-card.resize-active").forEach(el=>el.classList.remove("resize-active"));
  selectedWidgetResizeId=card.dataset.widgetId;
  card.classList.add("resize-active");
  card.classList.remove("resize-pressing");
  resizeHold=null;
  if(typeof showToast==="function")showToast("وضع التحجيم: اسحب أحد مقابض الحواف لتغيير الحجم");
 },RESIZE_HOLD_MS);
 resizeHold=hold;card.classList.add("resize-pressing");
},true);
widgetGrid.addEventListener("pointermove",e=>{
 if(!resizeHold||resizeHold.pointerId!==e.pointerId)return;
 if(Math.hypot(e.clientX-resizeHold.x,e.clientY-resizeHold.y)>RESIZE_HOLD_MOVE)clearResizeHold();
},true);
["pointerup","pointercancel","lostpointercapture"].forEach(type=>widgetGrid.addEventListener(type,e=>{
 if(resizeHold&&resizeHold.pointerId===e.pointerId)clearResizeHold();
},true));

// ترتيب المشاريع على شبكة 12 عموداً، بنفس منطق تخطيط المؤشرات.
let utProjectDragClickGuard=0;
// Drag releases may synthesize a click: do not open the project in that event.
projectGrid.addEventListener('click',e=>{
 if(Date.now()<utProjectDragClickGuard&&e.target.closest('.project-card')){
  e.preventDefault();e.stopImmediatePropagation();utProjectDragClickGuard=0;
 }
},true);
let projectPointerState=null,projectPreviewFrame=0,projectPendingPointer=null;
function updateProjectGridPointer(e){
 const st=projectPointerState;if(!st||st.pointerId!==e.pointerId)return;
 const metrics=projectGridMetrics(),dx=e.clientX-st.startX,dy=e.clientY-st.startY;
 let x=st.baseX,y=st.baseY,w=st.baseW,h=st.baseH;
 if(st.mode==="drag"){
  x=Math.max(0,Math.min(12-w,Math.round((e.clientX-metrics.rect.left-st.grabX)/metrics.stepX)));
  y=Math.max(0,Math.round((e.clientY-metrics.rect.top-st.grabY)/metrics.stepY));
 }else{
  const minH=2,ddx=Math.round(dx/metrics.stepX),ddy=Math.round(dy/metrics.stepY);
  if(st.mode==="resize-left"){const delta=Math.max(-st.baseX,Math.min(st.baseW-1,ddx));x=st.baseX+delta;w=st.baseW-delta;}
  else if(st.mode==="resize-right")w=Math.max(1,Math.min(12-st.baseX,st.baseW+ddx));
  else if(st.mode==="resize-top"){const delta=Math.max(-st.baseY,Math.min(st.baseH-minH,ddy));y=st.baseY+delta;h=st.baseH-delta;}
  else if(st.mode==="resize-bottom")h=Math.max(minH,Math.min(40,st.baseH+ddy));
  else {if(st.mode!=="resize-y")w=Math.max(1,Math.min(12-st.baseX,st.baseW+ddx));if(st.mode!=="resize-x")h=Math.max(minH,Math.min(40,st.baseH+ddy));}
 }
 const free=gridPlacementFree(projects,st.id,x,y,w,h);st.card.classList.toggle("grid-drop-invalid",!free);
 st.current={x,y,width:w,height:h};
 if(st.mode==="drag")st.card.style.transform=`translate3d(${dx}px,${dy}px,0)`;
 else{st.card.style.gridColumn=`${x+1}/span ${w}`;st.card.style.gridRow=`${y+1}/span ${h}`;st.card.dataset.gridSize=`${w}×${h}`;}
}
projectGrid.addEventListener("pointerdown",e=>{
 if(!projectLayoutMode||projectPointerState||(e.pointerType==="mouse"&&e.button!==0))return;
 const card=e.target.closest(".project-card");if(!card||!projectGrid.contains(card))return;
 const resize=e.target.closest("[data-project-resize]"),handle=e.target.closest(".project-drag-handle");
 const mode=resize?({left:"resize-left",right:"resize-right",top:"resize-top",bottom:"resize-bottom"}[resize.dataset.projectResize]):handle?"drag":null;
 if(!mode)return;
 const item=projects.find(p=>String(p.id)===String(card.dataset.projectId));if(!item)return;
 const rect=card.getBoundingClientRect();projectPointerState={mode,id:item.id,pointerId:e.pointerId,card,startX:e.clientX,startY:e.clientY,grabX:e.clientX-rect.left,grabY:e.clientY-rect.top,baseX:Number(item.gridX)||0,baseY:Number(item.gridY)||0,baseW:Math.max(1,Number(item.gridW)||6),baseH:Math.max(2,Number(item.gridH)||4),current:{x:Number(item.gridX)||0,y:Number(item.gridY)||0,width:Math.max(1,Number(item.gridW)||6),height:Math.max(2,Number(item.gridH)||4)},originalColumn:card.style.gridColumn,originalRow:card.style.gridRow};
 card.classList.add(mode==="drag"?"project-dragging":"project-resizing");try{projectGrid.setPointerCapture(e.pointerId)}catch(_){projectPointerState=null;return;}e.preventDefault();e.stopPropagation();
},true);
projectGrid.addEventListener("pointermove",e=>{if(!projectPointerState||projectPointerState.pointerId!==e.pointerId)return;e.preventDefault();projectPendingPointer={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY};if(!projectPreviewFrame)projectPreviewFrame=requestAnimationFrame(()=>{projectPreviewFrame=0;const latest=projectPendingPointer;projectPendingPointer=null;if(latest&&projectPointerState&&projectPointerState.pointerId===latest.pointerId)updateProjectGridPointer(latest);});},true);
function finishProjectGridPointer(e,cancelled=false){
 const st=projectPointerState;if(!st||st.pointerId!==e.pointerId)return;
 if(projectPreviewFrame){cancelAnimationFrame(projectPreviewFrame);projectPreviewFrame=0;}if(!cancelled)updateProjectGridPointer(e);projectPendingPointer=null;projectPointerState=null;
 const item=projects.find(p=>String(p.id)===String(st.id));st.card.classList.remove("project-dragging","project-resizing","grid-drop-invalid");st.card.style.transform="";
 try{if(projectGrid.hasPointerCapture(e.pointerId))projectGrid.releasePointerCapture(e.pointerId)}catch(_){}
 if(cancelled||!item){render();return;}
 let next=st.current;
 if(!gridPlacementFree(projects,item.id,next.x,next.y,next.width,next.height)&&st.mode==="drag")next=findNearestGridPlacement(projects,item.id,next.x,next.y,next.width,next.height);
 if(!next||!gridPlacementFree(projects,item.id,next.x,next.y,next.width,next.height)){render();projectLayoutMode=true;showToast("لا توجد مساحة مناسبة هنا. جرّب مكاناً آخر.");return;}
 item.gridX=next.x;item.gridY=next.y;item.gridW=next.width;item.gridH=next.height;
 if(document.body.classList.contains("ut-guest-session")){
  originalGuestLayoutSave(); // Preserve just guest positions, never write owner design.
  utProjectDragClickGuard=Date.now()+450;
  // Wait until pointerup and lostpointercapture have finished, then recreate
  // the grid from the saved guest layout. No owner design is submitted.
  requestAnimationFrame(()=>{
   if(activeProjectId!==null)return;
   projects.forEach((p,i)=>applyGuestLayout(p,null,i));
   render();
  });
  return;
 }else if(item.utAccess!=='owner'){
  // A shared card has a recipient-owned position, not a mutable sender design.
  // Persist before rendering, and never queue an unauthorized design PUT.
  utSaveRecipientCardLayout();
  originalSave();
  utProjectDragClickGuard=Date.now()+450;
  // Commit the saved placement to the existing grid immediately, including
  // on mobile where the pointer-release click may follow this event.
  st.card.style.gridColumn=`${next.x+1}/span ${next.width}`;
  st.card.style.gridRow=`${next.y+1}/span ${next.height}`;
  st.card.dataset.gridSize=`${next.width}×${next.height}`;
  return;
 }else save();
 utProjectDragClickGuard=Date.now()+450;
 render();projectLayoutMode=true;projectLayoutControls.classList.add("visible");projectGrid.classList.add("project-actions-visible","grid-layout","sort-mode");projectLayoutBtn.textContent="✓";projectLayoutBtn.title="إنهاء ترتيب المشاريع";projectLayoutBtn.setAttribute("aria-label",projectLayoutBtn.title);
}
projectGrid.addEventListener("pointerup",e=>finishProjectGridPointer(e,false),true);
projectGrid.addEventListener("pointercancel",e=>finishProjectGridPointer(e,true),true);
projectGrid.addEventListener("lostpointercapture",e=>{if(projectPointerState&&projectPointerState.pointerId===e.pointerId)finishProjectGridPointer(e,true);},true);
// إظهار مقابض تغيير الحجم فقط بعد الضغط المطوّل على بطاقة أثناء وضع ترتيب المشاريع.
let projectResizeHoldTimer=null,projectResizeHoldCard=null,projectResizeHoldStart=null,projectResizeHoldTriggered=false;
projectGrid.addEventListener("pointerdown",e=>{
 if(!projectLayoutMode||(e.pointerType==="mouse"&&e.button!==0)||e.target.closest("button"))return;
 const card=e.target.closest(".project-card");if(!card)return;
 clearTimeout(projectResizeHoldTimer);projectResizeHoldCard=card;projectResizeHoldStart={x:e.clientX,y:e.clientY};projectResizeHoldTriggered=false;
 projectResizeHoldTimer=setTimeout(()=>{
  if(!projectResizeHoldCard)return;
  projectResizeHoldTriggered=true;projectGrid.querySelectorAll(".project-card.resize-active").forEach(el=>el.classList.remove("resize-active"));selectedProjectResizeId=projectResizeHoldCard.dataset.projectId;projectResizeHoldCard.classList.add("resize-active");
  projectResizeHoldCard=null;projectResizeHoldStart=null;projectResizeHoldTimer=null;
 },650);
},true);
projectGrid.addEventListener("pointermove",e=>{
 if(!projectResizeHoldTimer||!projectResizeHoldStart)return;
 if(Math.hypot(e.clientX-projectResizeHoldStart.x,e.clientY-projectResizeHoldStart.y)>10){clearTimeout(projectResizeHoldTimer);projectResizeHoldTimer=null;projectResizeHoldCard=null;projectResizeHoldStart=null;}
},true);
function cancelProjectResizeHold(){clearTimeout(projectResizeHoldTimer);projectResizeHoldTimer=null;projectResizeHoldCard=null;projectResizeHoldStart=null;}
projectGrid.addEventListener("pointerup",cancelProjectResizeHold,true);
projectGrid.addEventListener("pointercancel",cancelProjectResizeHold,true);
projectGrid.addEventListener("click",e=>{if(e.target.closest(".project-card .actions button")){projectResizeHoldTriggered=false;return;}if(projectResizeHoldTriggered){e.preventDefault();e.stopPropagation();projectResizeHoldTriggered=false;}},true);
// ضغط ثانيتين لنسخ التوكن (للمالك فقط)، والخمس ثوانٍ القديمة لتعديل المشروع.
let projectHoldCopyTimer=null,projectHoldEditTimer=null,projectHoldCard=null,projectHoldTriggered=false,projectHoldStart=null;
function clearProjectHoldTimers(){clearTimeout(projectHoldCopyTimer);clearTimeout(projectHoldEditTimer);projectHoldCopyTimer=null;projectHoldEditTimer=null;}
projectGrid.addEventListener("pointerdown",e=>{
 if(projectLayoutMode||e.button!==0||!e.isPrimary)return;
 const card=e.target.closest(".project-card");if(!card||e.target.closest("button, input, textarea, select, a"))return;
 clearProjectHoldTimers();projectHoldCard=card;projectHoldStart={x:e.clientX,y:e.clientY,pointerId:e.pointerId};projectHoldTriggered=false;
 card.classList.add("long-pressing");
 projectHoldCopyTimer=setTimeout(()=>{
  if(!projectHoldCard||!projectHoldStart)return;
  projectHoldTriggered=true;
  window.utCopyToken(card.dataset.projectId);
 },2000);
 projectHoldEditTimer=setTimeout(()=>{
  if(!projectHoldCard||!projectHoldStart)return;
  projectHoldTriggered=true;card.classList.remove("long-pressing");editProject(card.dataset.projectId);
  clearProjectHoldTimers();projectHoldCard=null;projectHoldStart=null;
 },5000);
});
projectGrid.addEventListener("pointermove",e=>{
 if(!projectHoldCard||!projectHoldStart||e.pointerId!==projectHoldStart.pointerId)return;
 if(Math.hypot(e.clientX-projectHoldStart.x,e.clientY-projectHoldStart.y)>12)cancelProjectHold();
});
function cancelProjectHold(){clearProjectHoldTimers();if(projectHoldCard)projectHoldCard.classList.remove("long-pressing");projectHoldCard=null;projectHoldStart=null;}
projectGrid.addEventListener("pointerup",cancelProjectHold);projectGrid.addEventListener("pointercancel",cancelProjectHold);
projectGrid.addEventListener("contextmenu",e=>{if(e.target.closest(".project-card"))e.preventDefault();});
projectGrid.addEventListener("click",e=>{if(e.target.closest(".project-card .actions button")){projectHoldTriggered=false;return;}if(projectHoldTriggered){e.preventDefault();e.stopPropagation();projectHoldTriggered=false;}},true);
// زر الدخول والخروج من وضع تخطيط المشاريع.
const projectLayoutBtn=document.getElementById("projectLayoutBtn"),projectLayoutControls=document.getElementById("projectLayoutControls");
projectLayoutBtn.addEventListener("click",async()=>{const ending=projectLayoutMode;projectLayoutMode=!projectLayoutMode;if(projectLayoutMode)window.utPauseProjectLayoutSync?.();if(!projectLayoutMode){selectedProjectResizeId=null;projectGrid.querySelectorAll(".project-card.resize-active").forEach(card=>card.classList.remove("resize-active"));}projectLayoutControls.classList.toggle("visible",projectLayoutMode);projectGrid.classList.toggle("project-actions-visible",projectLayoutMode);projectGrid.classList.toggle("sort-mode",projectLayoutMode);projectGrid.classList.add("grid-layout");projectLayoutBtn.textContent=projectLayoutMode?"✓":"▦";projectLayoutBtn.title=projectLayoutMode?"إنهاء ترتيب المشاريع":"ترتيب المشاريع";projectLayoutBtn.setAttribute("aria-label",projectLayoutBtn.title);
 if(ending&&document.body.classList.contains('ut-guest-session')){originalGuestLayoutSave();originalSave();projects.forEach((p,i)=>applyGuestLayout(p,null,i));render();}else if(ending&&utProjectLayoutPending)await window.utFlushProjectLayout?.();if(ending&&!document.body.classList.contains('ut-guest-session')){utSaveRecipientCardLayout();originalSave();render();}if(ending&&refreshDeferred&&!hasPendingDesign()&&!utProjectLayoutPending){refreshDeferred=false;refreshFromServer();}
});
window.openProject=id=>{
 const project=projects.find(x=>x.id===id);if(!project)return;
 activeProjectId=id;sortMode=false;activateProjectTab(project,project.activeTabId);
 history.pushState({view:"project",projectId:id},"", "#project-"+encodeURIComponent(id));
 render();
 utRefreshCurrentSystemState();
};
function setProjectAdvancedVisibility(){const enabled=document.getElementById("projectAdvancedEnabled").checked;document.getElementById("projectAdvancedFields").hidden=!enabled;}
document.getElementById("projectAdvancedEnabled").addEventListener("change",setProjectAdvancedVisibility);
window.editProject=id=>{const p=projects.find(x=>x.id===id);if(!p)return;document.getElementById("projectId").value=id;document.getElementById("projectName").value=p.name;document.getElementById("projectToken").value=String(p.projectMonitorToken??p.token??"");document.getElementById("projectValueName").value=String(utProjectMetrics(p)[0]?.name||p.projectValueName||"");document.getElementById("projectValuePrecision").value=String(Math.max(0,Math.min(3,Number(utProjectMetrics(p)[0]?.precision??p.projectValuePrecision??1))));document.getElementById("projectValuePin").value=String(Math.max(0,Math.min(999,parseInt(utProjectMetrics(p)[0]?.pin??p.projectValuePin??5,10)||0)));document.getElementById("projectValueFontSize").value=String(Math.max(12,Math.min(48,Number(utProjectMetrics(p)[0]?.numberSize??p.projectValueFontSize)||28)));document.getElementById("projectValueNameFontSize").value=String(Math.max(8,Math.min(24,Number(utProjectMetrics(p)[0]?.nameSize??p.projectValueNameFontSize)||12)));document.getElementById("projectAdvancedEnabled").checked=p.projectAdvancedEnabled===undefined?!!(p.projectValueName||p.projectValueEnabled||p.projectMonitorToken):p.projectAdvancedEnabled===true;utPopulateProjectMetricEditor(p);setProjectAdvancedVisibility();document.getElementById("projectModalTitle").textContent="تعديل المشروع";projectEditor.showModal();window.utSetProjectHardwareToken(p)};
// Open the PROJECT editor from card action, never a widget editor.
window.utOpenProjectCardSettings=function(id){
 const p=projects.find(x=>String(x.id)===String(id));
 if(!p){showToast('المشروع غير موجود، حدّث القائمة');return;}
 const dialog=document.getElementById('projectEditor');
 if(!dialog){console.error('ULTRA TECH: projectEditor missing');showToast('تعذر العثور على إعدادات المشروع');return;}
 try{
   window.editProject(p.id);
 }catch(error){
   console.error('ULTRA TECH: project card editor initialization',error);
   // Only the optional advanced controls can fail; keep essential project settings accessible.
   const idField=document.getElementById('projectId'),nameField=document.getElementById('projectName');
   if(idField)idField.value=String(p.id);
   if(nameField)nameField.value=String(p.name||'');
   // Even if an optional advanced editor fails, restore token controls.
   try{window.utSetProjectHardwareToken(p);}catch(tokenError){console.error('ULTRA TECH token section',tokenError);}
   const title=document.getElementById('projectModalTitle');if(title)title.textContent='تعديل المشروع';
   if(!dialog.open){try{dialog.showModal()}catch(e){console.error(e);showToast('تعذر فتح إعدادات المشروع');}}
 }
 if(!dialog.open){try{dialog.showModal()}catch(error){console.error(error);showToast('تعذر فتح إعدادات المشروع');}}
 // Always synchronize the hardware-token section after the editor is visible.
 // This includes the recovery path and does not alter the device credential.
 try{window.utSetProjectHardwareToken(p);}catch(error){console.error('ULTRA TECH token UI',error);}
};
window.deleteProject=async id=>{const p=projects.find(x=>x.id===id);if(!p)return;if(await utConfirm(`هل تريد حذف المشروع «${p.name}» وجميع مؤشراته؟`)){projects=projects.filter(x=>x.id!==id);save();render()}};
function openNewProject(){projectForm.reset();document.getElementById("projectId").value="";document.getElementById("projectToken").value="";document.getElementById("projectValueName").value="";document.getElementById("projectValuePrecision").value="1";document.getElementById("projectValuePin").value="5";document.getElementById("projectValueFontSize").value="28";document.getElementById("projectValueNameFontSize").value="12";document.getElementById("projectAdvancedEnabled").checked=false;utPopulateProjectMetricEditor(null);setProjectAdvancedVisibility();window.utSetProjectHardwareToken(null);document.getElementById("projectModalTitle").textContent="إضافة مشروع جديد";projectEditor.showModal()}
document.getElementById("backBtn").onclick=()=>{
 // ULTRA TECH: the visible back arrow must never depend on a stale dialog
 // or browser history entry. Return to project cards on the first tap.
 const opened=[...document.querySelectorAll('dialog[open]')].at(-1);
 if(opened){opened.close();return;}
 activeProjectId=null;sortMode=false;
 history.replaceState({view:"projects"},"",location.pathname+location.search);
 render();
};
// ربط سجل الويب بتنقل Android / WebView مع حماية سجل المشروع عند إغلاق نافذة.
if(!history.state)history.replaceState({view:"projects"},"",location.pathname+location.search);
let utNativeBackClosingDialog=null,utDialogHistorySerial=0,utSkipPopstateDialogClose=false;
const utRealShowModal=HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal=function(...args){
 if(!this.open){const serial=++utDialogHistorySerial;this.dataset.utDialogHistory=String(serial);history.pushState({view:activeProjectId?'project':'projects',projectId:activeProjectId||undefined,utDialog:serial},'',location.href);}
 this.dataset.utDialogOpenedAt=String(performance.now());
 // The initiating finger may still be down (or its pointerup is being
 // dispatched). Ignore its release/click inside the newly opened dialog.
 if(utLiveDialogPointerIds.size || performance.now()-utLastDialogPointerReleaseAt<80){
  utDialogOpeningGesture={dialog:this,pointerIds:new Set(utLiveDialogPointerIds)};
 }
 return utRealShowModal.apply(this,args);
};
// A dialog opened on pointerdown must NOT receive pointerup/touchend/click
// from that SAME gesture. Keep the guard until the next real pointerdown,
// regardless of how long the user holds the finger. A fresh tap is immediate.
const utLiveDialogPointerIds=new Set();
let utDialogOpeningGesture=null;
let utLastDialogPointerReleaseAt=-Infinity;
function utBlockOpeningGesture(event){
 if(!utDialogOpeningGesture)return false;
 event.preventDefault();
 event.stopImmediatePropagation();
 return true;
}
document.addEventListener('pointerdown',event=>{
 // A new physical touch/click is always a new, legitimate interaction.
 utDialogOpeningGesture=null;
 utLiveDialogPointerIds.add(event.pointerId);
},true);
document.addEventListener('pointerup',event=>{
 if(utDialogOpeningGesture?.pointerIds.has(event.pointerId))
  utBlockOpeningGesture(event);
 utLiveDialogPointerIds.delete(event.pointerId);
 utLastDialogPointerReleaseAt=performance.now();
},true);
document.addEventListener('pointercancel',event=>{
 if(utDialogOpeningGesture?.pointerIds.has(event.pointerId))
  utBlockOpeningGesture(event);
 utLiveDialogPointerIds.delete(event.pointerId);
},true);
// Legacy Android WebView may dispatch touchend and synthetic mouse events
// after pointerup, still without any fresh pointerdown.
for(const eventName of ['touchend','mouseup','click']){
 document.addEventListener(eventName,event=>{
  if(!utDialogOpeningGesture)return;
  // Preserve keyboard and assistive-technology activation.
  if(eventName==='click' && event.detail===0)return;
  utBlockOpeningGesture(event);
 },true);
}
const utDialogWatcher=new MutationObserver(records=>{for(const record of records){const dialog=record.target;if(!(dialog instanceof HTMLDialogElement)||record.attributeName!=='open'||dialog.open)continue;
 if(utNativeBackClosingDialog===dialog){utNativeBackClosingDialog=null;continue;}
 if(history.state?.utDialog===Number(dialog.dataset.utDialogHistory)){
  // When a nested chooser is dismissed by its own button, only pop its own
  // history entry; do not close the still-open parent editor.
  utSkipPopstateDialogClose=[...document.querySelectorAll('dialog[open]')].some(other=>other!==dialog);
  history.back();
 }
}});
for(const dialog of document.querySelectorAll('dialog'))utDialogWatcher.observe(dialog,{attributes:true,attributeFilter:['open']});
window.addEventListener("popstate",event=>{
 if(utSkipPopstateDialogClose){utSkipPopstateDialogClose=false;return;}
 const opened=[...document.querySelectorAll('dialog[open]')].at(-1);if(opened){utNativeBackClosingDialog=opened;opened.close();return;}
 const overlay=document.querySelector('.ut-share-overlay');if(overlay){overlay.remove();return;}
 const nextId=event.state?.view==='project'?event.state.projectId:null;
 const sameProject=nextId!==null&&String(nextId)===String(activeProjectId);
 activeProjectId=nextId;
 if(!sameProject)sortMode=false;
 render();
});
// دعم زر الرجوع في WebView/Android أيضاً، بما في ذلك أغلفة Cordova إن وجدت.
window.addEventListener("hashchange",()=>{
 const match=location.hash.match(/^#project-(.+)$/);
 if(!match&&activeProjectId){activeProjectId=null;sortMode=false;render();}
});
document.addEventListener("backbutton",event=>{event?.preventDefault?.();const opened=[...document.querySelectorAll('dialog[open]')].at(-1);if(opened){if(history.state?.utDialog)history.back();else opened.close();return;}const overlay=document.querySelector('.ut-share-overlay');if(overlay){if(history.state?.utOverlay)history.back();else overlay.remove();return;}if(!transferPage.hidden){closeTransferPage();return;}if(activeProjectId){document.getElementById('backBtn').click();return;}utConfirm('هل تريد الخروج من ULTRA TECH؟',{confirmLabel:'خروج'}).then(approved=>{if(!approved)history.pushState({view:'projects'},'',location.pathname+location.search);});},false);

const widgetTypeChooser=document.getElementById("widgetTypeChooser");
document.getElementById("addBtn").onclick=()=>activeProjectId?widgetTypeChooser.showModal():(typeof window.utOpenProjectAddOptions==="function"?window.utOpenProjectAddOptions():openNewProject());
document.getElementById("closeTypeChooser").onclick=()=>widgetTypeChooser.close();
document.getElementById("chooseFlower").onclick=()=>{widgetTypeChooser.close();openNewWidget("flower")};
document.getElementById("chooseValue").onclick=()=>{widgetTypeChooser.close();openNewWidget("value")};
document.getElementById("chooseGauge").onclick=()=>{widgetTypeChooser.close();openNewWidget("gauge")};
document.getElementById("chooseDonutGauge").onclick=()=>{widgetTypeChooser.close();openNewWidget("donutGauge")};
document.getElementById("chooseDonutGaugeAlt").onclick=()=>{widgetTypeChooser.close();openNewWidget("donutGaugeAlt")};
document.getElementById("chooseWaterRing").onclick=()=>{widgetTypeChooser.close();openNewWidget("waterRing")};
document.getElementById("chooseTemperatureDial").onclick=()=>{widgetTypeChooser.close();openNewWidget("temperatureDial")};
document.getElementById("gaugeColorMode").addEventListener("change",e=>{document.getElementById('gaugeMultiColors').hidden=e.target.value!=="multi";utSyncColorPalette()});
document.getElementById("chooseButton").onclick=()=>{widgetTypeChooser.close();openNewWidget("button")};
document.getElementById("chooseNumericInput").onclick=()=>{widgetTypeChooser.close();openNewWidget("numericInput")};
document.getElementById("chooseDropdown").onclick=()=>{widgetTypeChooser.close();openNewWidget("dropdown")};
document.getElementById("chooseTextInput").onclick=()=>{widgetTypeChooser.close();openNewWidget("textInput")};
for(const button of document.querySelectorAll('[data-system-choice]'))button.onclick=()=>{
 widgetTypeChooser.close();utSystemMetricSelected=button.dataset.systemChoice;openNewWidget('system');
};
document.getElementById("chooseWhatsApp").onclick=()=>{widgetTypeChooser.close();window.utAddWhatsAppWidget()};
document.getElementById("chooseAutomation").onclick=()=>{widgetTypeChooser.close();window.utAddAutomationWidget()};
document.getElementById("chooseGPIODefinition").onclick=()=>{widgetTypeChooser.close();window.utGPIOAddWidget();};
document.getElementById("chooseAIAutomation").onclick=async()=>{
 widgetTypeChooser.close();
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p?.serverId||p.utAccess!=='owner'){showToast('المؤشر متاح لمالك المشروع فقط');return;}
 const existing=(p.widgets||[]).find(w=>w.type==='aiAutomation');
 if(existing){window.utAIOpenDialog(existing.id);return;}
 const item={id:'ai-'+Date.now().toString(36),type:'aiAutomation',title:'الأتمتة بالذكاء الاصطناعي',slot:0,virtualNumber:null,dataSource:'ultra'};
 preserveGridGeometry(item,null,p);
 try{await window.utPersistNewSystemWidget(p,item,()=>window.utAIOpenDialog(item.id));}
 catch(e){showToast('تعذر حفظ المؤشر: '+e.message);}
};
document.getElementById("chooseAdvancedAutomation").onclick=async()=>{
 widgetTypeChooser.close();
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p?.serverId||p.utAccess!=='owner'){showToast('الأتمتة المتقدمة متاحة لمالك المشروع فقط');return;}
 const existing=(p.widgets||[]).find(w=>w.type==='advancedAutomation');
 if(existing){window.utAdvancedOpenEditor?.();return;}
 const item={id:'advanced-'+Date.now().toString(36),type:'advancedAutomation',title:'الأتمتة المتقدمة',slot:0,virtualNumber:null,dataSource:'ultra'};
 preserveGridGeometry(item,null,p);
 try{await window.utPersistNewSystemWidget(p,item,()=>window.utAdvancedOpenEditor?.());}
 catch(e){console.error('advanced widget save failed',e);showToast('تعذر حفظ مؤشر الأتمتة المتقدمة: '+e.message);}
};
document.getElementById("chooseRelayAutomation").onclick=()=>{widgetTypeChooser.close();window.utAddRelayWidget()};
document.getElementById("chooseTelegram").onclick=()=>{widgetTypeChooser.close();utAddTelegramWidget()};
document.getElementById("chooseTerminal").onclick=()=>{widgetTypeChooser.close();openNewWidget("terminal")};
document.getElementById("chooseFolder").onclick=()=>{widgetTypeChooser.close();utEditFolder(null);};
document.getElementById("chooseTabs").onclick=()=>{widgetTypeChooser.close();const p=projects.find(x=>x.id===activeProjectId);if(!p)return;p.tabsWidget=true;save();render();showToast("تمت إضافة ويدجت التبويبات إلى المشروع")};
document.getElementById("closeProject").onclick=()=>projectEditor.close();
document.getElementById("cancelProject").onclick=()=>projectEditor.close();
projectForm.addEventListener("submit",e=>{if(window.utServerProjectFormHandler)return; e.preventDefault();const id=document.getElementById("projectId").value,name=document.getElementById("projectName").value.trim(),advanced=document.getElementById("projectAdvancedEnabled").checked,token=advanced?document.getElementById("projectToken").value.trim():"",projectValueName=advanced?document.getElementById("projectValueName").value.trim():"",projectValuePrecision=Math.max(0,Math.min(3,Number(document.getElementById("projectValuePrecision").value)||0)),projectValuePin=Math.max(0,Math.min(999,parseInt(document.getElementById("projectValuePin").value,10)||0)),projectValueFontSize=Math.max(12,Math.min(48,parseInt(document.getElementById("projectValueFontSize").value,10)||28)),projectValueNameFontSize=Math.max(8,Math.min(24,parseInt(document.getElementById("projectValueNameFontSize").value,10)||12));if(id){const p=projects.find(x=>x.id===id);if(p){p.name=name;p.token=token;p.hardwareConnected=null;p.projectValueName=projectValueName;p.projectValuePrecision=projectValuePrecision;p.projectValuePin=projectValuePin;p.projectValueFontSize=projectValueFontSize;p.projectValueNameFontSize=projectValueNameFontSize;p.projectValue=null;}}else {const id="p"+Date.now(),tab={id:"tab-home-"+Date.now(),name:"الرئيسية",widgets:[],layoutColumns:3,rowColumns:[],rowHeights:[],layoutScale:1,gridLayoutEnabled:true};projects.push({id,name,token,hardwareConnected:null,projectValueName,projectValuePrecision,projectValuePin,projectValueFontSize,projectValueNameFontSize,projectValue:null,widgets:[],tabs:[tab],tabsWidget:false,activeTabId:tab.id,layoutColumns:3,rowColumns:[],rowHeights:[],layoutScale:1});}save();projectEditor.close();render();startProjectStatusPolling()});
