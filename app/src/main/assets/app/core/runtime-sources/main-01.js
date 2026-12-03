

function utProjectMetrics(p){
 const raw=Array.isArray(p?.projectMetrics)?p.projectMetrics:null;
 if(raw)return raw;
 return p?.projectValueName?[{id:'legacy',name:p.projectValueName,pin:p.projectValuePin??5,precision:p.projectValuePrecision??1,numberSize:p.projectValueFontSize??28,nameSize:p.projectValueNameFontSize??12}]:[];
}
function utProjectNumber(x,fallback,min,max){const n=Number(x);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;}
function utMetricEffectiveSource(metric,p){return metric?.dataSource==='other'?'other':metric?.dataSource==='ultra'?'ultra':p?.projectDataSource==='other'?'other':'ultra';}
function utMetricKey(m){return String(m?.id??'legacy');}
function utProjectMetricRow(metric={}){
 const list=document.getElementById('projectExtraMetrics'),row=document.createElement('details');row.className='ut-project-metric-row';
 row.dataset.metricId=String(metric.id||('metric-'+Date.now()+'-'+Math.random().toString(36).slice(2,9)));
 const source=metric.dataSource==='other'?'other':'ultra';
 const base=(metric.externalDomain??(source==='other'?document.getElementById('projectExternalDomain').value:''))||'https://ultratech-iot.com';
 const token=metric.externalToken??(source==='other'?document.getElementById('projectToken').dataset.externalToken||'':'');
 row.innerHTML=`<summary class="ut-project-metric-heading"><strong class="ut-metric-heading-name">${esc(metric.name||'قيمة جديدة')}</strong><span class="ut-metric-arrow">⌄</span><button type="button" class="ut-project-metric-remove" aria-label="حذف القيمة">×</button></summary><div class="ut-project-metric-fields"><div class="field"><label>اسم القيمة</label><input data-project-metric-name maxlength="32" dir="auto" placeholder="اسم القيمة" value="${esc(metric.name??'')}"></div><div class="field ut-pin-field"><label>Virtual Pin</label><input data-project-metric-pin data-virtual-pin-value type="hidden" value="${esc(String(metric.pin??''))}"><button type="button" class="ut-pin-open ut-pin-open-compact" data-pin-picker>${metric.pin===null||metric.pin===undefined||String(metric.pin).trim()===''?'بدون تحديد':'V'+esc(String(metric.pin))}</button></div><div class="field"><label>المنازل العشرية</label><select data-project-metric-precision>${[0,1,2,3].map(v=>`<option value="${v}" ${Number(metric.precision??1)===v?'selected':''}>${v}</option>`).join('')}</select></div><div class="field"><label>نص بجانب القيمة (اختياري)</label><input data-project-metric-suffix type="text" maxlength="24" dir="auto" placeholder="مثال: V أو أمبير أو °C" value="${esc(metric.suffix??'')}"></div><div class="field"><label>مصدر البيانات</label><select data-project-metric-source><option value="ultra" ${source==='ultra'?'selected':''}>ULTRA TECH</option><option value="other" ${source==='other'?'selected':''}>آخر</option></select></div><div class="ut-metric-other-fields" ${source==='other'?'':'hidden'}><div class="field"><label>الدومين الخارجي</label><input data-project-metric-domain dir="ltr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://ultratech-iot.com" value="${esc(base)}"></div><div class="field"><label>Token المصدر الخارجي</label><input data-project-metric-token dir="ltr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Token" value="${esc(token)}"></div></div></div>`;
 row.querySelector('[data-project-metric-name]').addEventListener('input',e=>{row.querySelector('.ut-metric-heading-name').textContent=e.target.value.trim()||'قيمة جديدة';});
 row.querySelector('[data-project-metric-source]').addEventListener('change',e=>{row.querySelector('.ut-metric-other-fields').hidden=e.target.value!=='other';});
 list.appendChild(row);row.open=true;
}
function utCanPreserveMetricSecret(id){const p=projects.find(x=>String(x.id)===String(document.getElementById('projectId').value));return p?.utAccess==='control'&&utProjectMetrics(p).some(m=>utMetricKey(m)===String(id)&&utMetricEffectiveSource(m,p)==='other');}
function utReadProjectMetrics(){
 const result=[],numberSize=utProjectNumber(document.getElementById('projectGlobalNumberSize').value,28,12,72),nameSize=utProjectNumber(document.getElementById('projectGlobalNameSize').value,12,8,36);
 for(const row of document.querySelectorAll('#projectExtraMetrics .ut-project-metric-row')){
  const name=row.querySelector('[data-project-metric-name]').value.trim();if(!name)continue;
  const pinRaw=row.querySelector('[data-project-metric-pin]').value.trim(),n=Number(pinRaw);
  if(!/^\d+$/.test(pinRaw)||!Number.isInteger(n)||n<0||n>999)throw new Error('يرجى إدخال Virtual Pin صحيح لكل قيمة');
  const dataSource=row.querySelector('[data-project-metric-source]').value;
  const externalDomain=row.querySelector('[data-project-metric-domain]').value.trim(),externalToken=row.querySelector('[data-project-metric-token]').value.trim();
  if(dataSource==='other'&&(!externalDomain||(!externalToken&&!utCanPreserveMetricSecret(row.dataset.metricId))))throw new Error('أدخل الدومين والتوكن للقيمة الخارجية: '+name);
  result.push({id:row.dataset.metricId,name,pin:n,precision:utProjectNumber(row.querySelector('[data-project-metric-precision]').value,1,0,3),suffix:row.querySelector('[data-project-metric-suffix]').value.trim().slice(0,24),numberSize,nameSize,dataSource,externalDomain:dataSource==='other'?externalDomain:'',externalToken:dataSource==='other'?externalToken:''});
 }
 return result;
}
function utProjectEditorSource(){
 const other=document.getElementById('projectDataSource').value==='other';document.getElementById('projectExternalDomainField').hidden=!other;
 const token=document.getElementById('projectToken');token.readOnly=!other;
 const id=document.getElementById('projectId').value;const p=projects.find(x=>String(x.id)===String(id));
 if(!other){token.value=p?.token||'';token.placeholder='يتم إنشاء توكن المشروع تلقائياً';}
 else{token.placeholder='توكن المصدر الخارجي (اختياري)';token.value=token.dataset.externalToken||'';}
}
document.getElementById('projectDataSource').addEventListener('change',()=>{
 const token=document.getElementById('projectToken');
 if(document.getElementById('projectDataSource').value==='other'){
  if(!document.getElementById('projectExternalDomain').value.trim())document.getElementById('projectExternalDomain').value='https://ultratech-iot.com';
  token.value=token.dataset.externalToken||'';
 }else{
  token.dataset.externalToken=token.value;
 }
 utProjectEditorSource();
});
document.getElementById('projectToken').addEventListener('input',()=>{if(document.getElementById('projectDataSource').value==='other')document.getElementById('projectToken').dataset.externalToken=document.getElementById('projectToken').value;});
document.getElementById('addProjectMetric').addEventListener('click',()=>{if(document.querySelectorAll('#projectExtraMetrics .ut-project-metric-row').length>=8){showToast('الحد الأقصى 8 قيم');return;}utProjectMetricRow({});});
document.getElementById('projectExtraMetrics').addEventListener('click',async e=>{
 const trigger=e.target.closest('.ut-project-metric-remove');if(!trigger)return;
 e.preventDefault();e.stopPropagation();
 const row=trigger.closest('.ut-project-metric-row');if(!row||trigger.disabled)return;
 const name=row.querySelector('[data-project-metric-name]')?.value.trim()||'هذه القيمة';
 // Use the existing ULTRA TECH confirmation styling, but mount its overlay inside
 // the native project dialog: a body-level overlay would appear UNDER showModal().
 trigger.disabled=true;
 try{
  const ok=await utConfirmDelete(`هل تريد حذف القيمة «${name}» من بطاقة المشروع؟`,document.getElementById('projectEditor'));
  if(ok&&row.isConnected)row.remove();
 }finally{if(trigger.isConnected)trigger.disabled=false;}
});
function utPopulateProjectMetricEditor(p){
 const extra=document.getElementById('projectExtraMetrics');extra.replaceChildren();const ms=utProjectMetrics(p);document.getElementById('projectDataSource').value=p?.projectDataSource==='other'?'other':'ultra';document.getElementById('projectExternalDomain').value=p?.projectExternalDomain||'https://ultratech-iot.com';document.getElementById('projectToken').dataset.externalToken=p?.projectDataSource==='other'?String(p?.projectMonitorToken||''):'';for(const m of ms.slice(0,8))utProjectMetricRow({...m,dataSource:utMetricEffectiveSource(m,p),externalDomain:m.externalDomain??p?.projectExternalDomain,externalToken:m.externalToken??p?.projectMonitorToken});
 document.getElementById('projectGlobalNumberSize').value=String(utProjectNumber(p?.projectValueFontSize??ms[0]?.numberSize,28,12,72));
 document.getElementById('projectGlobalNameSize').value=String(utProjectNumber(p?.projectValueNameFontSize??ms[0]?.nameSize,12,8,36));
 document.getElementById('projectMetricsPerRow').value=Number.isInteger(Number(p?.projectMetricsPerRow))&&Number(p.projectMetricsPerRow)>=1&&Number(p.projectMetricsPerRow)<=8?String(p.projectMetricsPerRow):'auto';
 document.getElementById('projectDataSource').value=p?.projectDataSource==='other'?'other':'ultra';
 document.getElementById('projectExternalDomain').value=p?.projectExternalDomain||'https://ultratech-iot.com';
 const token=document.getElementById('projectToken');token.dataset.externalToken=p?.projectDataSource==='other'?String(p?.projectMonitorToken||''):'';
 utProjectEditorSource();
}
function utApplyProjectAdvanced(p){
 const advanced=document.getElementById('projectAdvancedEnabled').checked;
 p.projectAdvancedEnabled=advanced;
 if(!advanced)return; // Preserve settings when advanced mode is temporarily disabled.
 const oldMetrics=utProjectMetrics(p),previousValues=p.projectMetricValues||{};
 p.projectMetrics=utReadProjectMetrics();const first=p.projectMetrics[0];
 const preserved={};for(const m of p.projectMetrics){
  const prior=oldMetrics.find(o=>utMetricKey(o)===utMetricKey(m));
  if(prior&&utMetricEffectiveSource(prior,p)===utMetricEffectiveSource(m,p)&&String(prior.pin)===String(m.pin)&&String(prior.externalToken||p.projectMonitorToken||'')===String(m.externalToken||p.projectMonitorToken||'')&&String(prior.externalDomain||p.projectExternalDomain||'')===String(m.externalDomain||p.projectExternalDomain||'')){
   const oldKey=utMetricKey(prior);if(Object.prototype.hasOwnProperty.call(previousValues,oldKey))preserved[utMetricKey(m)]=previousValues[oldKey];
   else if(Object.prototype.hasOwnProperty.call(previousValues,String(prior.pin)))preserved[utMetricKey(m)]=previousValues[String(prior.pin)];
  }
 }
 p.projectValueName=first?.name||'';p.projectValuePin=first?.pin??5;p.projectValuePrecision=first?.precision??1;
 p.projectMetricsPerRow=document.getElementById('projectMetricsPerRow').value==='auto'?'auto':utProjectNumber(document.getElementById('projectMetricsPerRow').value,2,1,8);
 p.projectValueFontSize=utProjectNumber(document.getElementById('projectGlobalNumberSize').value,28,12,72);p.projectValueNameFontSize=utProjectNumber(document.getElementById('projectGlobalNameSize').value,12,8,36);
 p.projectValue=null;p.projectMetricValues=preserved;
}
function utProjectCardMetrics(p){
 const metrics=utProjectMetrics(p);if(p.projectAdvancedEnabled===false||!metrics.length)return '';
 const values=p.projectMetricValues||{};
 // Existing projects keep their previous automatic selection until explicitly changed.
 const requested=Number(p.projectMetricsPerRow);
 const autoCols=metrics.length===1?1:metrics.length===2?2:metrics.length===3?3:2;
 const cols=Number.isInteger(requested)&&requested>=1&&requested<=8?requested:autoCols;
 return `<div class="ut-project-values" data-project-metrics="${esc(p.id)}" data-count="${metrics.length}" data-cols="${cols}" style="--ut-metrics-cols:${cols}">${metrics.map((m,i)=>{
  const key=utMetricKey(m),raw=values[key]??(m.dataSource===undefined?values[m.pin]:undefined)??(i===0&&m.dataSource===undefined?p.projectValue:undefined);
  const num=Number(raw),valid=raw!==null&&raw!==undefined&&String(raw).trim()!==''&&Number.isFinite(num);
  return `<div class="ut-project-value-item"><span class="project-value-name" data-config-size="${utProjectNumber(p.projectValueNameFontSize??m.nameSize,12,8,36)}" style="font-size:${utProjectNumber(p.projectValueNameFontSize??m.nameSize,12,8,36)}px!important">${esc(m.name)}</span><div class="ut-project-value-reading"><span class="project-value-number" data-config-size="${utProjectNumber(p.projectValueFontSize??m.numberSize,28,12,72)}" data-project-value="${esc(p.id)}" data-project-pin="${esc(m.pin)}" data-project-metric-id="${esc(utMetricKey(m))}" style="font-size:${utProjectNumber(p.projectValueFontSize??m.numberSize,28,12,72)}px!important">${valid?esc(num.toFixed(utProjectNumber(m.precision,1,0,3))):'—'}</span>${String(m.suffix||'').trim()?`<span class="ut-project-value-suffix" dir="auto">${esc(String(m.suffix).trim().slice(0,24))}</span>`:''}</div></div>`;
 }).join('')}</div>`;
}

const projectGrid=document.getElementById("projectGrid"), widgetGrid=document.getElementById("widgetGrid");
const projectEditor=document.getElementById("projectEditor"),widgetEditor=document.getElementById("widgetEditor");
const remoteUrlEditor=document.getElementById("remoteUrlEditor");
const projectForm=document.getElementById("projectForm"),widgetForm=document.getElementById("widgetForm");
// Hidden fields belonging to other widget types must never block saving in mobile WebViews.
widgetForm.noValidate=true;
let projects=[],activeProjectId=null,activeTabId=null,refreshTimers={},sortMode=false;
let projectLayoutMode=false;
let utProjectLayoutPending=false;
let projectLayout={columns:2,rowColumns:[],cardHeight:142,cardSizes:{}};
try{const savedProjectLayout=JSON.parse(localStorage.getItem("ultra_project_layout")||"null");if(savedProjectLayout&&typeof savedProjectLayout==="object")projectLayout=savedProjectLayout;}catch(e){}
function saveProjectLayout(){localStorage.setItem("ultra_project_layout",JSON.stringify(projectLayout));}
function ensureProjectGridGeometry(){
 const occupied=[];
 projects.forEach((project,index)=>{
  let x=Number.isFinite(Number(project.gridX))?Math.max(0,Math.min(11,Math.round(Number(project.gridX)))):NaN;
  let y=Number.isFinite(Number(project.gridY))?Math.max(0,Math.round(Number(project.gridY))):NaN;
  let w=Number.isFinite(Number(project.gridW))?Math.max(1,Math.min(12,Math.round(Number(project.gridW)))):NaN;
  let h=Number.isFinite(Number(project.gridH))?Math.max(2,Math.min(40,Math.round(Number(project.gridH)))):NaN;
  // Projects received by transfer/share may carry the SENDER's coordinates.
  // Even valid coordinates must be checked against cards already placed here.
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(w)||!Number.isFinite(h)||x+w>12){
   w=6;h=4;x=0;y=Math.floor(index/2)*4;
  }
  if(!gridPlacementFree(occupied,project.id,x,y,w,h)){
   // Keep existing cards still; relocate ONLY the colliding incoming card.
   let placed=false;
   for(let row=0;row<4000&&!placed;row++)for(let col=0;col<=12-w;col++){
    if(gridPlacementFree(occupied,project.id,col,row,w,h)){
     x=col;y=row;placed=true;break;
    }
   }
   if(!placed){x=0;y=4000+index*41;}
  }
  project.gridX=x;project.gridY=y;project.gridW=w;project.gridH=h;
  occupied.push(project);
 });
 if(document.body.classList.contains('ut-guest-session')&&typeof originalGuestLayoutSave==='function')originalGuestLayoutSave();
}
// First available position, top-to-bottom then left-to-right; never shift existing cards.
function utFirstAvailableProjectSlot(excludeId=null){
 const occupied=projects.filter(p=>String(p.id)!==String(excludeId));
 ensureProjectGridGeometry();
 const width=6,height=4;
 for(let y=0;y<4000;y++)for(let x=0;x<=12-width;x+=width){
  if(gridPlacementFree(occupied,excludeId,x,y,width,height))return {gridX:x,gridY:y,gridW:width,gridH:height};
 }
 return {gridX:0,gridY:4000,gridW:width,gridH:height};
}
function projectGridMetrics(){
 const rect=projectGrid.getBoundingClientRect(),style=getComputedStyle(projectGrid);
 const tracks=style.gridTemplateColumns.match(/(?:\d+(?:\.\d+)?px)/g)||[];
 const gapX=parseFloat(style.columnGap)||4,gapY=parseFloat(style.rowGap)||4;
 const cellW=tracks.length?parseFloat(tracks[0]):(rect.width-gapX*11)/12;
 const raw=style.gridAutoRows||"32px",matches=[...raw.matchAll(/([\d.]+)px/g)];
 const cellH=matches.length?parseFloat(matches[matches.length-1][1]):(innerWidth<=430?30:32);
 return {rect,stepX:cellW+gapX,stepY:cellH+gapY};
}
try{
 const saved=JSON.parse(localStorage.getItem("ultra_projects")||"null");
 if(Array.isArray(saved))projects=saved.map((p,pi)=>{
  const normalizeWidgets=list=>(list||[]).map((w,i)=>({...w,slot:Number.isInteger(Number(w.slot))&&Number(w.slot)>=0?Number(w.slot):i,token:tokenFromWidget(w)}));
  const tabs=Array.isArray(p.tabs)&&p.tabs.length?p.tabs.map((t,ti)=>({...t,id:String(t.id||`tab-${pi}-${ti}`),name:String(t.name||`تبويب ${ti+1}`),widgets:normalizeWidgets(t.widgets),layoutColumns:Math.max(1,Math.min(6,parseInt(t.layoutColumns,10)||parseInt(p.layoutColumns,10)||3)),rowColumns:Array.isArray(t.rowColumns)?t.rowColumns.slice(0,9):[],rowHeights:Array.isArray(t.rowHeights)?t.rowHeights.slice(0,9).map(v=>v===null||v===undefined||v===""?null:Math.max(0,Math.min(400,parseInt(v,10)||0))):[],layoutScale:Math.max(.25,Math.min(1.4,Number(t.layoutScale)||Number(p.layoutScale)||1)),gridLayoutEnabled:true,gridResolution:Number(t.gridResolution)||6})): [{id:`tab-home-${p.id||pi}`,name:"الرئيسية",widgets:normalizeWidgets(p.widgets),layoutColumns:Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3)),rowColumns:Array.isArray(p.rowColumns)?p.rowColumns.slice(0,9):[],rowHeights:Array.isArray(p.rowHeights)?p.rowHeights.slice(0,9).map(v=>v===null||v===undefined||v===""?null:Math.max(0,Math.min(400,parseInt(v,10)||0))):[],layoutScale:Math.max(.25,Math.min(1.4,Number(p.layoutScale)||1)),gridLayoutEnabled:true,gridResolution:Number(p.gridResolution)||6}];
  const activeTabId=tabs.some(t=>t.id===p.activeTabId)?p.activeTabId:tabs[0].id;const active=tabs.find(t=>t.id===activeTabId);
  return {...p,tabs,tabsWidget:p.tabsWidget===true||(p.tabsWidget===undefined&&tabs.length>1),activeTabId,widgets:active.widgets,layoutColumns:active.layoutColumns,rowColumns:active.rowColumns,rowHeights:active.rowHeights,layoutScale:active.layoutScale,gridResolution:active.gridResolution};
 });
 else{
  const old=JSON.parse(localStorage.getItem("ultra_widgets")||"null");
  if(Array.isArray(old)&&old.length)projects=[{id:"legacy-project",name:"مشروعي الأول",widgets:old.map((w,i)=>({...w,slot:i,token:tokenFromWidget(w),statusUrl:"",precision:1,interval:5}))}];
 }
}catch(e){projects=[]}
// Tab design state has an independent, unit-tested manager. Legacy callers stay compatible.
function syncActiveTab(project){window.UTTabState.snapshotActive(project);}
function save(){const project=projects.find(x=>String(x.id)===String(activeProjectId));if(project)syncActiveTab(project);localStorage.setItem("ultra_projects",JSON.stringify(projects))}
function activateProjectTab(project,tabId){if(!project)return;syncActiveTab(project);const tab=window.UTTabState.activateSaved(project,tabId);if(!tab)return;activeTabId=tab.id;save();}
function renderProjectTabs(project,showAddButton=false){const nav=document.getElementById("projectTabs");nav.classList.toggle("sort-mode",!!showAddButton);if(!project||!project.tabsWidget){nav.hidden=true;nav.innerHTML="";return;}nav.hidden=false;nav.innerHTML=project.tabs.map(t=>`<span class="project-tab-wrap" data-tab-wrap="${esc(t.id)}"><button type="button" class="project-tab ${t.id===project.activeTabId?"active":""}" data-project-tab="${esc(t.id)}" aria-label="${esc(t.name)} - اسحب لإعادة الترتيب">${esc(t.name)}</button><button type="button" class="tab-delete-btn" data-tab-delete="${esc(t.id)}" aria-label="حذف التبويب ${esc(t.name)}" title="حذف التبويب">×</button></span>`).join("")+(showAddButton?`<button type="button" class="project-tab project-tab-add" id="addProjectTab" aria-label="إضافة تبويب" title="إضافة تبويب">＋</button><button type="button" class="project-tabs-widget-delete" id="deleteTabsWidget" aria-label="حذف ويدجت التبويبات بالكامل" title="حذف ويدجت Tabs بالكامل">×</button>`:"");}
const projectTabsNav=document.getElementById("projectTabs");
// Keep all tab widgets CONNECTED to the DOM: detaching SVGs into a DocumentFragment
// restarts CSS/SVG effects on Android WebView when they are reinserted.
// Only the active tab participates in layout; inactive nodes retain their state.
const utTabDomCache=new Map();
let utTabDomProjectId=null;
function clearUtTabDomCache(){utTabDomCache.clear();utTabDomProjectId=null;}
function switchProjectTabWithoutRedraw(project,tabId){
 if(!project||String(project.activeTabId)===String(tabId))return;
 const oldId=String(project.activeTabId),projectId=String(project.id);
 stopTimers();
 const wasArranging=sortMode;
 if(wasArranging){clearResizeHold();selectedWidgetResizeId=null;}
 if(utTabDomProjectId!==projectId){clearUtTabDomCache();utTabDomProjectId=projectId;}
 // Do not remove or reparent the cards. Both operations restart their visual state.
 Array.from(widgetGrid.children).forEach(node=>{
  if(!node.hidden){node.dataset.utTabOwner=oldId;node.hidden=true;}
 });
 utTabDomCache.set(oldId,true);
 activateProjectTab(project,tabId);
 // A cached-tab switch bypasses render(); load missing renderer types first.
 // The stale project/tab guard prevents a late download from opening the wrong tab.
 const neededRenderers=window.UTWidgetRendererLoader.typesFor(project.widgets||[]);
 if(!window.UTWidgetRendererLoader.ready(neededRenderers)){
  const expectedProject=String(project.id),expectedTab=String(tabId);
  const status=document.createElement('div');status.className='empty';
  status.textContent='جاري تحميل مؤشرات التبويب...';widgetGrid.appendChild(status);
  window.UTWidgetRendererLoader.ensure(neededRenderers).then(()=>{
   if(String(activeProjectId)===expectedProject&&String(project.activeTabId)===expectedTab)render();
  }).catch(err=>{
   console.error('ULTRA TECH tab renderer load',err);
   if(String(activeProjectId)!==expectedProject||String(project.activeTabId)!==expectedTab)return;
   status.innerHTML='تعذر تحميل المؤشرات. <button type="button">إعادة المحاولة</button>';
   status.querySelector('button').addEventListener('click',()=>{
    if(String(activeProjectId)===expectedProject&&String(project.activeTabId)===expectedTab)render();
   },{once:true});
  });
  renderProjectTabs(project,sortMode);
  return;
 }
 selectedWidgetResizeId=null;
 widgetGrid.classList.toggle('sort-mode',wasArranging);
 document.getElementById('layoutControls').classList.toggle('visible',wasArranging);
 document.getElementById('addBtn').hidden=!wasArranging;
 const sortBtn=document.getElementById('sortModeBtn');
 sortBtn.innerHTML=wasArranging?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"/><path d="m7.5 12.5 3 3 6-7"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16m0 0-4-4m4 4 4-4M16 20V4m0 0-4 4m4-4 4 4"/></svg>';
 sortBtn.setAttribute('aria-label',wasArranging?'إنهاء الترتيب':'ترتيب المؤشرات');sortBtn.title=wasArranging?'إنهاء الترتيب':'ترتيب المؤشرات';
 renderProjectTabs(project,wasArranging);
 const layoutScale=Math.max(.25,Math.min(1.4,Number(project.layoutScale)||1));
 widgetGrid.style.setProperty('--layout-scale','1');
 document.getElementById('layoutScale').value=String(Math.round(layoutScale*100));
 document.getElementById('layoutScaleValue').textContent=Math.round(layoutScale*100)+'%';
 const restored=Array.from(widgetGrid.children).filter(node=>node.dataset.utTabOwner===String(tabId));
 if(restored.length){
  restored.forEach(node=>{node.hidden=false;});
 }else{
  const ws=project.widgets||[];
  if(ws.length){
   ensureGridGeometry(project,ws);save();
   const ordered=[...ws].sort((a,b)=>(Number(a.gridY)||0)-(Number(b.gridY)||0)||(Number(a.gridX)||0)-(Number(b.gridX)||0));
   widgetGrid.insertAdjacentHTML('beforeend',ordered.map(gridWidgetMarkup).join(''));
   Array.from(widgetGrid.children).filter(node=>!node.dataset.utTabOwner).forEach(node=>{
    node.dataset.utTabOwner=String(tabId);
    const base=Number.parseFloat(node.style.getPropertyValue('--grid-scale'))||1;
    node.dataset.baseGridScale=String(base);
    node.style.setProperty('--grid-scale',String(base));
   });
  }else{
   const empty=document.createElement('div');empty.className='empty';
   empty.dataset.utTabOwner=String(tabId);
   empty.textContent='لا توجد مؤشرات في هذا المشروع بعد. فعّل وضع ترتيب المؤشرات ثم اضغط زر + لإضافة أول مؤشر.';
   widgetGrid.appendChild(empty);
  }
 }
 utTabDomCache.set(String(tabId),true);
 // Update existing card content directly, without recreating widgets or restarting input elements.
 (project.widgets||[]).forEach(w=>updateCard(w));
 fitFlowerIndicators();
 if(wasArranging){render();}else if(!document.hidden)(project.widgets||[]).forEach((w,i)=>scheduleWidget(w,i*100,activeProjectId));
 window.utApplyWidgetScales?.();
}
const utTabDialog=document.getElementById('utAddTabDialog');
let utTabDialogProject=null;
function openNewProjectTabDialog(project){
 if(!project)return;
 utTabDialogProject=String(project.id);
 const input=document.getElementById('utNewTabName');
 input.value='تبويب '+(project.tabs.length+1);
 if(!utTabDialog.open)utTabDialog.showModal();
 requestAnimationFrame(()=>{input.focus();input.select();});
}
document.getElementById('utCancelNewTab').addEventListener('click',()=>utTabDialog.close());
utTabDialog.addEventListener('close',()=>{utTabDialogProject=null;});
document.getElementById('utAddTabForm').addEventListener('submit',e=>{
 e.preventDefault();
 const project=projects.find(p=>String(p.id)===utTabDialogProject);
 const name=document.getElementById('utNewTabName').value.trim().slice(0,30);
 if(!project||!name)return;
 // A new tab starts empty; preserve the existing tab DOM for future returns.
 syncActiveTab(project);
 const tab={id:'tab-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),name,widgets:[],layoutColumns:project.layoutColumns||3,rowColumns:[],rowHeights:[],layoutScale:project.layoutScale||1,gridLayoutEnabled:true,gridResolution:6};
 project.tabs.push(tab);
 utTabDialog.close();
 switchProjectTabWithoutRedraw(project,tab.id);
 save();
});
projectTabsNav.addEventListener("click",async e=>{if(permissionOf(activeProjectId)==='view'&&e.target.closest("[data-tab-delete],#addProjectTab,#deleteTabsWidget")){e.preventDefault();return;}if(suppressTabClick){e.preventDefault();e.stopPropagation();return;}const del=e.target.closest("[data-tab-delete]");if(del){const project=projects.find(x=>x.id===activeProjectId),tab=project?.tabs.find(t=>t.id===del.dataset.tabDelete);if(!project||!tab)return;if(project.tabs.length===1){showToast("يجب أن يحتوي المشروع على تبويب واحد على الأقل");return;}if(!await utConfirmDelete(`حذف التبويب «${tab.name}» وجميع مؤشراته؟`))return;
 // Snapshot before deletion; never copy the deleted tab's widget list into the surviving tab.
 syncActiveTab(project);
 window.UTTabState.backupBeforeDelete(project,tab.id);
 const removed=window.UTTabState.removeTab(project,tab.id);
 if(!removed)return;
 activeTabId=project.activeTabId;
 clearUtTabDomCache();
 save();render();showToast("تم حذف التبويب ومؤشراته");return;}if(e.target.closest("#deleteTabsWidget")){const project=projects.find(x=>x.id===activeProjectId);if(!project)return;if(!await utConfirmDelete("هل تريد حذف ويدجت Tabs بالكامل مع جميع التبويبات والمؤشرات الموجودة داخلها؟"))return;syncActiveTab(project);window.UTTabState.backupBeforeDelete(project,"__all_tabs__");project.tabsWidget=false;project.tabs=[{id:"tab-home-"+Date.now(),name:"الرئيسية",widgets:[],layoutColumns:project.layoutColumns||3,rowColumns:[],rowHeights:[],layoutScale:project.layoutScale||1,gridLayoutEnabled:true,gridResolution:6}];project.activeTabId=project.tabs[0].id;project.widgets=[];project.layoutColumns=project.tabs[0].layoutColumns;project.rowColumns=[];project.rowHeights=[];project.layoutScale=project.tabs[0].layoutScale;activeTabId=project.activeTabId;save();sortMode=false;render();showToast("تم حذف ويدجت Tabs بالكامل");return;}const tabBtn=e.target.closest("[data-project-tab]");if(tabBtn){const project=projects.find(x=>x.id===activeProjectId);if(!project)return;const tab=project.tabs.find(t=>t.id===tabBtn.dataset.projectTab);if(!tab)return;switchProjectTabWithoutRedraw(project,tab.id);return;}if(e.target.closest("#addProjectTab")){const project=projects.find(x=>x.id===activeProjectId);if(!project)return;openNewProjectTabDialog(project);}});
let tabDragState=null, suppressTabClick=false;
projectTabsNav.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-project-tab]");if(!b||e.button!==0||permissionOf(activeProjectId)==='view')return;tabDragState={id:b.dataset.projectTab,startX:e.clientX,startY:e.clientY,dragging:false,overId:b.dataset.projectTab};});
document.addEventListener("pointermove",e=>{if(!tabDragState)return;const dx=e.clientX-tabDragState.startX,dy=e.clientY-tabDragState.startY;if(!tabDragState.dragging&&Math.hypot(dx,dy)<7)return;tabDragState.dragging=true;suppressTabClick=true;projectTabsNav.querySelector(`[data-project-tab="${tabDragState.id}"]`)?.classList.add("tab-dragging");const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-project-tab]");projectTabsNav.querySelectorAll(".tab-drop-target").forEach(el=>el.classList.remove("tab-drop-target"));if(hit){tabDragState.overId=hit.dataset.projectTab;hit.classList.add("tab-drop-target");}e.preventDefault();},{passive:false});
document.addEventListener("pointerup",()=>{if(!tabDragState)return;const state=tabDragState;tabDragState=null;projectTabsNav.querySelectorAll(".tab-dragging,.tab-drop-target").forEach(el=>el.classList.remove("tab-dragging","tab-drop-target"));if(!state.dragging){setTimeout(()=>{suppressTabClick=false;},0);return;}const project=projects.find(x=>x.id===activeProjectId);if(project&&state.overId&&state.id!==state.overId){const from=project.tabs.findIndex(t=>t.id===state.id),to=project.tabs.findIndex(t=>t.id===state.overId);if(from>=0&&to>=0){const [tab]=project.tabs.splice(from,1);project.tabs.splice(to,0,tab);save();renderProjectTabs(project,sortMode);showToast("تم نقل التبويب");}}setTimeout(()=>{suppressTabClick=false;},180);});
projectTabsNav.addEventListener("dblclick",e=>{const b=e.target.closest("[data-project-tab]");if(!b||permissionOf(activeProjectId)==='view')return;const project=projects.find(x=>x.id===activeProjectId),tab=project?.tabs.find(t=>t.id===b.dataset.projectTab);if(!project||!tab)return;utOpenRenameTab(project,tab);});

// Accessible UltraTech tab rename dialog; double-click behavior remains unchanged.
const utRenameDialog=document.createElement('dialog');utRenameDialog.className='ut-tab-rename-dialog';utRenameDialog.id='utRenameTabDialog';
utRenameDialog.innerHTML='<div class="ut-tab-rename-header"><div class="ut-tab-rename-icon">✎</div><h3>تعديل اسم التبويب</h3><p>اختر اسماً واضحاً للتبويب داخل مشروعك</p></div><form method="dialog"><label for="utRenameTabInput" class="field" style="display:block;font-size:12px;margin-bottom:8px;color:#b9c9dd">اسم التبويب</label><input id="utRenameTabInput" maxlength="30" required autocomplete="off" dir="auto"><div class="form-actions"><button type="button" class="btn secondary" id="utRenameTabCancel">إلغاء</button><button type="submit" class="btn primary">حفظ الاسم</button></div></form>';
document.body.appendChild(utRenameDialog);
let utRenamingTab=null;
function utOpenRenameTab(project,tab){utRenamingTab={projectId:String(project.id),tabId:String(tab.id)};const input=utRenameDialog.querySelector('input');input.value=tab.name;utRenameDialog.showModal();requestAnimationFrame(()=>{input.focus();input.select();});}
utRenameDialog.querySelector('#utRenameTabCancel').addEventListener('click',()=>utRenameDialog.close());
utRenameDialog.querySelector('form').addEventListener('submit',event=>{event.preventDefault();const task=utRenamingTab;if(!task)return;const p=projects.find(x=>String(x.id)===task.projectId),tab=p?.tabs?.find(t=>String(t.id)===task.tabId);const next=utRenameDialog.querySelector('input').value.trim().slice(0,30);if(!p||!tab||!next){showToast('أدخل اسماً صالحاً للتبويب');return;}if(permissionOf(p.id)==='view'){showToast('تعديل التبويب متاح للمالك فقط');return;}tab.name=next;save();utRenameDialog.close();render();});
utRenameDialog.addEventListener('close',()=>{utRenamingTab=null;});

// Force Arabic-Indic and Persian digits to ASCII in numeric entry fields.
function toLatinDigits(value){return String(value??"").replace(/[٠-٩۰-۹]/g,ch=>{const code=ch.charCodeAt(0);return String(code>=0x06f0?code-0x06f0:code-0x0660);});}
document.addEventListener("input",e=>{const el=e.target;if(!(el instanceof HTMLInputElement)||!el.matches(".numeric-current"))return;const before=el.value,after=toLatinDigits(before);if(before!==after){const start=el.selectionStart;el.value=after;try{el.setSelectionRange(start,start);}catch(_){}}},true);
document.addEventListener("paste",e=>{const el=e.target;if(!(el instanceof HTMLInputElement)||!el.matches(".numeric-current"))return;const pasted=(e.clipboardData||window.clipboardData)?.getData("text");if(!pasted)return;const normalized=toLatinDigits(pasted);if(normalized!==pasted){e.preventDefault();document.execCommand("insertText",false,normalized);}},true);
// قائمة الأدوات الصغيرة في زاوية الشاشة.
const toolsMenu=document.getElementById("toolsMenu"),toolsMenuBtn=document.getElementById("toolsMenuBtn");
function closeToolsMenu(){toolsMenu.hidden=true;toolsMenuBtn.setAttribute("aria-expanded","false")}
function placeToolsMenu(){const r=toolsMenuBtn.getBoundingClientRect(),w=Math.min(300,window.innerWidth-24),left=Math.max(12,Math.min(window.innerWidth-w-12,r.right-w)),h=toolsMenu.offsetHeight;let top=r.bottom+8;if(top+h>window.innerHeight-12)top=Math.max(12,r.top-h-8);toolsMenu.style.width=w+"px";toolsMenu.style.left=left+"px";toolsMenu.style.top=top+"px";toolsMenu.style.right="auto"} toolsMenuBtn.addEventListener("click",e=>{e.stopPropagation();toolsMenu.hidden=!toolsMenu.hidden;if(!toolsMenu.hidden)placeToolsMenu();toolsMenuBtn.setAttribute("aria-expanded",String(!toolsMenu.hidden))});window.addEventListener("resize",()=>{if(!toolsMenu.hidden)placeToolsMenu()});window.addEventListener("scroll",()=>{if(!toolsMenu.hidden)placeToolsMenu()},true);
document.addEventListener("click",e=>{if(!toolsMenu.hidden&&!toolsMenu.contains(e.target)&&e.target!==toolsMenuBtn)closeToolsMenu()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeToolsMenu()});
// نظام نقل ونسخ احتياطي: مشروع واحد أو جميع المشاريع، مع خيارات استيراد آمنة.
const transferPage=document.getElementById("transferPage"),transferText=document.getElementById("transferText");
const backupChoiceEditor=document.getElementById("backupChoiceEditor");
function closeTransferPage(){transferPage.hidden=true;document.body.style.overflow="";document.querySelector("main").hidden=false;document.getElementById("addBtn").hidden=activeProjectId? !sortMode:false;}
function showTransferPage(mode){
 closeToolsMenu();if(transferPage.parentElement!==document.body)document.body.appendChild(transferPage);document.body.style.overflow="hidden";document.querySelector("main").hidden=true;document.getElementById("addBtn").hidden=true;transferPage.hidden=false;
 const backup=mode==="backup";document.getElementById("transferTitle").textContent=backup?"تصدير نسخة احتياطية":"استيراد نسخة احتياطية";
 document.getElementById("transferHelp").textContent=backup?"انسخ كود JSON أو نزّله كملف، ثم انقله إلى الجهاز الآخر.":"الصق كود JSON هنا. سيُفحص محتوى النسخة قبل تطبيقها، ويمكنك اختيار طريقة الاستيراد.";
 document.getElementById("backupActions").hidden=!backup;document.getElementById("restoreActions").hidden=backup;document.getElementById("importOptions").hidden=true;
 transferText.value="";transferText.readOnly=backup;if(!backup)transferText.focus();
}
function backupPayload(scope,projectId){
 const active=projects.find(p=>String(p.id)===String(activeProjectId));if(active)syncActiveTab(active);
 const meta={app:"AltraTech Dashboard",formatVersion:2,backupType:scope,createdAt:new Date().toISOString(),projectCount:scope==="single"?1:projects.length,widgetCount:scope==="single"?(projects.find(p=>p.id===projectId)?.tabs||[]).reduce((n,t)=>n+(t.widgets||[]).length,0):projects.reduce((n,p)=>n+(p.tabs||[]).reduce((m,t)=>m+(t.widgets||[]).length,0),0)};
 if(scope==="single"){const p=projects.find(x=>x.id===projectId);if(!p)throw new Error("project missing");return {...meta,project:JSON.parse(JSON.stringify(p))};}
 return {...meta,projects:JSON.parse(JSON.stringify(projects))};
}
window.backupProject=id=>{try{const payload=backupPayload("single",id);showTransferPage("backup");transferText.value=JSON.stringify(payload,null,2);document.getElementById("transferHelp").textContent="هذه نسخة احتياطية مستقلة لهذا المشروع فقط، وتشمل إعداداته ومؤشراته وترتيبها وتخطيط الصفوف. انسخ الكود أو نزّله لنقله إلى جهاز آخر.";}catch(err){showToast("تعذر إنشاء النسخة الاحتياطية لهذا المشروع");}};
function openBackupChoice(){closeToolsMenu();const select=document.getElementById("backupProjectSelect");select.innerHTML=projects.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");select.disabled=!projects.length;document.getElementById("backupScope").value="all";document.getElementById("backupProjectField").hidden=true;backupChoiceEditor.showModal();}
document.getElementById("backupBtn").addEventListener("click",openBackupChoice);
document.getElementById("closeBackupChoice").onclick=()=>backupChoiceEditor.close();document.getElementById("cancelBackupChoice").onclick=()=>backupChoiceEditor.close();
document.getElementById("backupScope").addEventListener("change",e=>{document.getElementById("backupProjectField").hidden=e.target.value!=="single";});
document.getElementById("backupChoiceForm").addEventListener("submit",e=>{e.preventDefault();const scope=document.getElementById("backupScope").value,id=document.getElementById("backupProjectSelect").value;if(scope==="single"&&!id){showToast("لا يوجد مشروع لتصديره");return;}try{const payload=backupPayload(scope,id);backupChoiceEditor.close();showTransferPage("backup");transferText.value=JSON.stringify(payload,null,2);document.getElementById("transferHelp").textContent=scope==="single"?"هذه نسخة مستقلة لمشروع واحد، وتشمل إعداداته ومؤشراته وترتيبها وتخطيط الصفوف.":"هذه نسخة شاملة لجميع المشاريع في ملف JSON واحد، وتشمل إعدادات كل مشروع ومؤشراته وترتيبها.";}catch(err){showToast("تعذر إنشاء النسخة الاحتياطية");}});
document.getElementById("pasteRestoreBtn").addEventListener("click",()=>showTransferPage("restore"));
document.getElementById("remoteRestoreBtn").addEventListener("click",()=>{closeToolsMenu();document.getElementById("remoteBackupUrl").value=localStorage.getItem("altra_remote_backup_url")||"";updateRemoteStatus("يتم فحص الرابط تلقائياً عند فتح التطبيق. النسخة الجديدة لن تُطبق إلا بعد موافقتك.");remoteUrlEditor.showModal();});
document.getElementById("closeRemoteUrl").onclick=()=>remoteUrlEditor.close();document.getElementById("cancelRemoteUrl").onclick=()=>remoteUrlEditor.close();
function updateRemoteStatus(message){document.getElementById("remoteStatus").textContent=message}
document.getElementById("remoteUrlForm").addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("remoteBackupUrl"),url=input.value.trim();if(url){try{const parsed=new URL(url);if(parsed.protocol!=="https:"&&parsed.protocol!=="http:")throw new Error();}catch(err){updateRemoteStatus("الرابط غير صالح. أدخل رابط HTTP أو HTTPS مباشر لملف JSON.");return;}}const previous=localStorage.getItem("altra_remote_backup_url")||"";if(previous!==url)localStorage.removeItem("altra_remote_backup_hash");if(url)localStorage.setItem("altra_remote_backup_url",url);else localStorage.removeItem("altra_remote_backup_url");updateRemoteStatus(url?"تم حفظ الرابط. سيُفحص تلقائياً عند تشغيل التطبيق.":"تم حذف رابط الاستعادة.");showToast(url?"تم حفظ رابط الاستعادة عبر الإنترنت":"تم حذف رابط الاستعادة");});
document.getElementById("checkRemoteNow").addEventListener("click",async()=>{const url=document.getElementById("remoteBackupUrl").value.trim();if(!url){updateRemoteStatus("أدخل الرابط أولاً ثم احفظه.");return;}try{new URL(url)}catch(e){updateRemoteStatus("الرابط غير صالح.");return;}const previous=localStorage.getItem("altra_remote_backup_url")||"";if(previous!==url)localStorage.removeItem("altra_remote_backup_hash");localStorage.setItem("altra_remote_backup_url",url);await checkRemoteBackup(true);});
document.getElementById("transferBack").addEventListener("click",closeTransferPage);
document.getElementById("copyBackup").addEventListener("click",async()=>{try{transferText.focus();transferText.select();transferText.setSelectionRange(0,transferText.value.length);let copied=false;if(navigator.clipboard&&navigator.clipboard.writeText){try{await navigator.clipboard.writeText(transferText.value);copied=true}catch(e){}}if(!copied)copied=document.execCommand("copy");showToast(copied?"تم نسخ كود JSON بنجاح":"حدد النص وانسخه يدوياً");}catch(e){showToast("حدد النص وانسخه يدوياً");}});
document.getElementById("downloadBackup").addEventListener("click",()=>{try{const data=JSON.parse(transferText.value),scope=data.backupType||"all",name=scope==="single"?(data.project?.name||"project"):"all-projects",safe=String(name).replace(/[^\w\u0600-\u06FF-]+/g,"_").slice(0,40)||"backup",blob=new Blob([transferText.value],{type:"application/json;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`AltraTech_${safe}_backup.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);showToast("تم تجهيز ملف JSON للتنزيل");}catch(e){showToast("تعذر تجهيز ملف النسخة");}});
document.getElementById("clearRestore").addEventListener("click",()=>{transferText.value="";document.getElementById("importOptions").hidden=true;transferText.focus()});
function validateBackup(raw){if(typeof raw!=="string"||raw.length>5*1024*1024)throw new Error("backup size");const data=JSON.parse(raw);if(!data||typeof data!=="object")throw new Error("invalid backup");let incoming,type;if(data.backupType==="single"||data.project){type="single";incoming=[data.project];}else{type="all";incoming=Array.isArray(data)?data:data.projects;}if(!Array.isArray(incoming)||(type==="single"&&!incoming.length)||incoming.some(p=>!p||typeof p.name!=="string"||!Array.isArray(p.widgets)))throw new Error("invalid backup");if(incoming.length>500||incoming.some(p=>p.widgets.length>5000))throw new Error("backup too large");return {data,type,incoming};}
function showImportPreview(){const raw=transferText.value.trim();if(!raw){document.getElementById("importOptions").hidden=true;return;}try{const {type,incoming}=validateBackup(raw);document.getElementById("importOptions").hidden=false;document.getElementById("importSummary").textContent=`تم التحقق من نسخة ${type==="single"?"مشروع واحد":"جميع المشاريع"}: ${incoming.length} مشروع، و${incoming.reduce((n,p)=>n+p.widgets.length,0)} مؤشر. اختر طريقة الدمج قبل الاستيراد.`;const strategy=document.getElementById("importStrategy");strategy.value=type==="single"?"replace-matching":"merge";strategy.querySelector('option[value="replace-all"]').disabled=false;document.getElementById("applyRestore").disabled=false;}catch(err){document.getElementById("importOptions").hidden=true;document.getElementById("applyRestore").disabled=true;}}
transferText.addEventListener("input",showImportPreview);
function normalizeImportedProjects(incoming){const stamp=Date.now();return incoming.map((p,pi)=>({...p,id:String(p.id||`import-p-${stamp}-${pi}`),name:p.name.trim().slice(0,55),layoutColumns:Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3)),rowColumns:Array.isArray(p.rowColumns)?p.rowColumns.slice(0,9).map(v=>Math.max(1,Math.min(6,parseInt(v,10)||3))):[],rowHeights:Array.isArray(p.rowHeights)?p.rowHeights.slice(0,9).map(v=>v===null||v===undefined||v===""?null:Math.max(0,Math.min(400,parseInt(v,10)||0))):[],layoutScale:Math.max(.25,Math.min(1.4,Number(p.layoutScale)||1)),widgets:p.widgets.map((w,wi)=>({...w,id:String(w.id||`import-w-${stamp}-${pi}-${wi}`),slot:Number.isInteger(Number(w.slot))&&Number(w.slot)>=0?Math.min(9999,Number(w.slot)):wi,title:String(w.title??"").slice(0,50),type:["button","numericInput","textInput","gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial","terminal","flower","telegram","automation","relayAutomation","inputAutomation","gpioDefinition","folder","aiAutomation"].includes(w.type)?w.type:"value",token:tokenFromWidget(w),metrics:Array.isArray(w.metrics)?w.metrics.slice(0,8).map(m=>({...m,label:String(m.label||"قيمة").slice(0,18),virtualNumber:Math.max(0,Math.min(999,parseInt(m.virtualNumber,10)||0)),unit:String(m.unit||"").slice(0,8),precision:Math.max(0,Math.min(3,Number(m.precision)||0)),value:m.value??"—"})):[],virtualNumber:Math.max(0,Math.min(999,parseInt(w.virtualNumber??23,10)||0)),unit:String(w.unit||""),precision:Math.max(0,Math.min(10,Number(w.precision??1)||0)),valueFontSize:Math.max(12,Math.min(48,Number(w.valueFontSize)||35)),interval:Math.max(2,Math.min(86400,Number(w.interval)||5)),value:w.type==="numericInput"||["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)?(Number.isFinite(Number(w.value))?Number(w.value):(Number(w.initialValue)||0)):w.type==="textInput"?String(w.value??w.initialValue??""):"—",connected:null,buttonState:false,updated:w.type==="button"?"جاهز للتحكم":(w.type==="numericInput"||w.type==="textInput")?"جاهز للإدخال":"بانتظار القراءة"})),tabs:Array.isArray(p.tabs)&&p.tabs.length?p.tabs.map((t,ti)=>({...t,id:String(t.id||`import-tab-${stamp}-${pi}-${ti}`),name:String(t.name||`تبويب ${ti+1}`).slice(0,30),rowHeights:Array.isArray(t.rowHeights)?t.rowHeights.slice(0,9).map(v=>v===null||v===undefined||v===""?null:Math.max(0,Math.min(400,parseInt(v,10)||0))):[],widgets:(t.widgets||[]).map((w,wi)=>({...w,id:String(w.id||`import-tab-w-${stamp}-${pi}-${ti}-${wi}`),slot:Number.isInteger(Number(w.slot))&&Number(w.slot)>=0?Math.min(9999,Number(w.slot)):wi,token:tokenFromWidget(w),value:w.type==="numericInput"||["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)?(Number.isFinite(Number(w.value))?Number(w.value):(Number(w.initialValue)||0)):w.type==="textInput"?String(w.value??w.initialValue??""):"—",connected:null}))})): [{id:`import-home-${stamp}-${pi}`,name:"الرئيسية",widgets:p.widgets.map(w=>({...w})),layoutColumns:Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3)),rowColumns:p.rowColumns||[],rowHeights:p.rowHeights||[],layoutScale:p.layoutScale||1}],activeTabId:p.activeTabId||null}));}
async function restoreFromText(raw,options={}){const {incoming,type}=validateBackup(raw),clean=normalizeImportedProjects(incoming),strategy=options.confirmed?"replace-all":document.getElementById("importStrategy").value;let next=projects.map(p=>p);if(strategy==="replace-all"){if(!options.confirmed&&!await utConfirm(`سيتم حذف ${projects.length} مشروعاً حالياً واستبدالها بـ ${clean.length} مشروع من النسخة. هل تريد المتابعة؟`))return false;next=clean;}else if(strategy==="replace-matching"){for(const item of clean){const idx=next.findIndex(p=>String(p.id)===String(item.id));if(idx>=0)next[idx]=item;else next.push(item);}}else{for(const item of clean){let id=item.id;if(next.some(p=>String(p.id)===String(id))){id=`${id}-import-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;item.id=id;}next.push(item);}}
 if(!options.confirmed&&!await utConfirm(`تأكيد استيراد ${clean.length} مشروع (${clean.reduce((n,p)=>n+p.widgets.length,0)} مؤشر) باستخدام خيار «${strategy==="merge"?"إضافة دون حذف":strategy==="replace-matching"?"استبدال المطابق":"استبدال الكل"}»؟`))return false;stopTimers();activeProjectId=null;projects=next;save();history.replaceState({view:"projects"},"",location.pathname+location.search);closeTransferPage();render();showToast(type==="single"?"تم استيراد المشروع بنجاح":"تم استيراد المشاريع بنجاح");return true;}
// استعادة مستقلة من بطاقة المشروع: لا تمس أي مشروع آخر، وتستهدف البطاقة التي ضغط المستخدم عليها.
const projectRestoreEditor=document.getElementById("projectRestoreEditor");
let projectRestoreTargetId=null;
window.openProjectRestore=function(projectId){
 const target=projects.find(p=>String(p.id)===String(projectId));if(!target){showToast("تعذر العثور على المشروع");return;}
 projectRestoreTargetId=String(projectId);
 document.getElementById("projectRestoreTitle").textContent="استعادة نسخة: "+target.name;
 document.getElementById("projectRestoreText").value="";
 document.getElementById("projectRestoreStatus").textContent="الصق نسخة JSON التي أنشأتها لهذا المشروع فقط.";
 document.getElementById("applyProjectRestore").disabled=true;
 projectRestoreEditor.showModal();
};
function validateProjectRestorePreview(){
 const raw=document.getElementById("projectRestoreText").value.trim(),btn=document.getElementById("applyProjectRestore"),status=document.getElementById("projectRestoreStatus");
 btn.disabled=true;if(!raw){status.textContent="الصق كود النسخة الاحتياطية JSON.";return;}
 try{const parsed=validateBackup(raw);if(parsed.type!=="single"||parsed.incoming.length!==1)throw new Error("single project required");
  const target=projects.find(p=>String(p.id)===String(projectRestoreTargetId));if(!target)throw new Error("target missing");
  status.textContent=`نسخة صالحة لمشروع «${parsed.incoming[0].name}» وتحتوي على ${parsed.incoming[0].widgets.length} مؤشر. سيتم استبدال مشروع «${target.name}» فقط.`;btn.disabled=false;
 }catch(e){status.textContent="الكود غير صالح أو أنه نسخة لجميع المشاريع. استخدم نسخة مشروع واحد تم إنشاؤها من خيار النسخ الاحتياطي.";}
}
document.getElementById("projectRestoreText").addEventListener("input",validateProjectRestorePreview);
document.getElementById("closeProjectRestore").onclick=()=>projectRestoreEditor.close();
document.getElementById("cancelProjectRestore").onclick=()=>projectRestoreEditor.close();
document.getElementById("projectRestoreForm").addEventListener("submit",async e=>{
 e.preventDefault();const raw=document.getElementById("projectRestoreText").value.trim();
 try{
  const parsed=validateBackup(raw);if(parsed.type!=="single"||parsed.incoming.length!==1)throw new Error("single project required");
  const index=projects.findIndex(p=>String(p.id)===String(projectRestoreTargetId));if(index<0)throw new Error("target missing");
  const target=projects[index],restored=normalizeImportedProjects(parsed.incoming)[0];
  if(!await utConfirm(`سيتم استبدال بيانات مشروع «${target.name}» بالنسخة «${restored.name}»، مع بقاء جميع المشاريع الأخرى دون تغيير. هل تريد المتابعة؟`))return;
  restored.id=target.id;projects[index]=restored;stopTimers();save();projectRestoreEditor.close();projectRestoreTargetId=null;render();showToast("تمت استعادة نسخة المشروع بنجاح");
 }catch(err){showToast("تعذرت الاستعادة: تأكد من صحة كود نسخة المشروع");}
});

document.getElementById("applyRestore").addEventListener("click",async()=>{const raw=transferText.value.trim();if(!raw){showToast("الصق كود JSON أولاً");return;}try{await restoreFromText(raw)}catch(err){showToast("تعذر الاستيراد: النسخة غير صالحة أو تالفة");}});
// فحص ملف النسخة الاحتياطية المستضاف على الإنترنت عند كل تشغيل للتطبيق.
function backupFingerprint(raw){let hash=2166136261;for(let i=0;i<raw.length;i++){hash^=raw.charCodeAt(i);hash=Math.imul(hash,16777619)}return (hash>>>0).toString(16)}
// Decode remote JSON by its actual byte encoding. JSON exchanged over the web
// should be UTF-8; some hosts incorrectly label UTF-8 files as Latin-1/ASCII.
async function decodeRemoteJsonResponse(response){
 const buffer=await response.arrayBuffer();
 const bytes=new Uint8Array(buffer);
 if(bytes.length>=3&&bytes[0]===0xEF&&bytes[1]===0xBB&&bytes[2]===0xBF){
  return new TextDecoder("utf-8").decode(bytes.subarray(3)).replace(/^\uFEFF/,"");
 }
 if(bytes.length>=2&&bytes[0]===0xFF&&bytes[1]===0xFE)return new TextDecoder("utf-16le").decode(bytes.subarray(2)).replace(/^\uFEFF/,"");
 if(bytes.length>=2&&bytes[0]===0xFE&&bytes[1]===0xFF)return new TextDecoder("utf-16be").decode(bytes.subarray(2)).replace(/^\uFEFF/,"");
 // Prefer strict UTF-8 regardless of a possibly incorrect server charset header.
 try{return new TextDecoder("utf-8",{fatal:true}).decode(bytes).replace(/^\uFEFF/,"");}catch(e){}
 const contentType=response.headers.get("content-type")||"";
 const match=contentType.match(/charset\s*=\s*["']?([^;\s"']+)/i);
 const declared=(match?.[1]||"").toLowerCase();
 const candidates=[];
 if(declared&&declared!=="utf-8"&&declared!=="utf8")candidates.push(declared);
 // Common legacy encodings used by older Arabic-hosted JSON files.
 candidates.push("windows-1256","windows-1252");
 for(const encoding of candidates){try{return new TextDecoder(encoding).decode(bytes).replace(/^\uFEFF/,"");}catch(e){}}
 throw new Error("unsupported JSON encoding");
}
async function checkRemoteBackup(manual=false){
 const url=localStorage.getItem("altra_remote_backup_url");if(!url){if(manual)updateRemoteStatus("لم يتم حفظ رابط للاستعادة بعد.");return;}
 if(manual)updateRemoteStatus("جارٍ الاتصال بالرابط وفحص محتواه...");
 try{
  const response=await fetch(url,{cache:"no-store",headers:{"Accept":"application/json,text/plain,*/*"}});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const raw=await decodeRemoteJsonResponse(response);if(!raw||raw.length>5*1024*1024)throw new Error("invalid size");
  const parsed=JSON.parse(raw),incoming=Array.isArray(parsed)?parsed:parsed?.projects;
  if(!Array.isArray(incoming)||incoming.some(p=>!p||typeof p.name!=="string"||!Array.isArray(p.widgets)))throw new Error("invalid backup");
  const fingerprint=backupFingerprint(raw),last=localStorage.getItem("altra_remote_backup_hash");
  if(fingerprint===last){if(manual)updateRemoteStatus("الرابط يعمل، ولا توجد نسخة جديدة. آخر نسخة مفحوصة مطابقة.");return;}
  const approved=await utConfirm("تم العثور على نسخة احتياطية جديدة عبر الإنترنت تحتوي على "+incoming.length+" مشروع. هل تريد استعادتها واستبدال المشاريع الحالية؟");
  if(approved){const done=await restoreFromText(raw,{confirmed:true});if(done){localStorage.setItem("altra_remote_backup_hash",fingerprint);if(manual)updateRemoteStatus("تمت استعادة النسخة الجديدة بنجاح.");}}
  else{localStorage.setItem("altra_remote_backup_hash",fingerprint);if(manual)updateRemoteStatus("تم تجاهل النسخة الحالية. سيُعاد الفحص عند التشغيل، ولن يظهر التنبيه مجدداً إلا إذا تغير محتوى الملف.");}
 }catch(err){if(manual)updateRemoteStatus("تعذر فحص الرابط. تأكد من صحته ومن أن الخادم يسمح بالوصول من التطبيق (CORS) وأن الملف JSON صالح.");else console.warn("Remote backup check failed:",err);}
}

// الاستيراد اليدوي متاح عبر لصق كود JSON فقط.

function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
let utToastTimer=null;
function showToast(msg){
 const t=document.getElementById("toast");
 // Native modal dialogs use the browser top layer, above any regular z-index.
 // Move notifications into the active dialog so validation failures stay readable.
 const topDialog=[document.getElementById('virtualPinDialog'),document.getElementById('widgetEditor'),document.getElementById('projectEditor')].find(d=>d?.open);
 (topDialog||document.body).appendChild(t);
 t.textContent=String(msg);t.style.display="block";
 if(utToastTimer)clearTimeout(utToastTimer);
 utToastTimer=setTimeout(()=>{t.style.display="none";utToastTimer=null;},4200);
}
function stopTimers(){Object.values(refreshTimers).forEach(clearTimeout);refreshTimers={}}
function widgetStatusColor(w){return w.connected===true?"#22c55e":w.connected===false?"#ef4444":"#64748b";}
