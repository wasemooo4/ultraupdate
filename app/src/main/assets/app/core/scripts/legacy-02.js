

// Common design permission check shared across the UI and the backend bridge.
// Shared "view" means live controls allowed, never project layout editing.
function permissionOf(id){return projects?.find(p=>String(p.id)===String(id))?.utAccess||'owner';}
const API_ROOT=location.origin+"/";
function tokenFromWidget(w){
 if(w?.token)return String(w.token).trim();
 for(const candidate of [w?.url,w?.statusUrl]){
  if(!candidate)continue;
  try{const u=new URL(candidate);if(["ultratech-iot.com","new.ultratech-iot.com"].includes(u.hostname.toLowerCase())){const m=u.pathname.match(/^\/([^/]+)\/(?:get\/V\d+|isHardwareConnected)\/?$/);if(m)return decodeURIComponent(m[1]);}}catch(e){}
 }
 return "";
}
function extractVirtualNumber(w){for(const candidate of [w?.url,w?.valueUrl]){if(!candidate)continue;try{const u=new URL(candidate);const m=u.pathname.match(/\/get\/V(\d+)\/?$/);if(m)return Number(m[1]);}catch(e){}}return 23;}

// Multi-value project cards: legacy first value is retained in its original fields.
// Harmonized swatches for the existing native color inputs; supports custom picker and HEX input.
const UT_COLOR_CHOICES=['#35d0ba','#79b8a9','#6c91b2','#8b90b9','#b498b4','#c6a17e','#bb857c','#91a781','#d0b982','#8199a3'];
function utBuildColorPalette(){
 const holder=document.getElementById('utColorPalette');if(!holder)return;
 const ids=['gaugeColor','gaugeLowColor','gaugeMidColor','gaugeHighColor','onColor','offColor'];holder.replaceChildren();
 for(const id of ids){const input=document.getElementById(id);if(!input)continue;
  const group=document.createElement('div');group.className='ut-color-group';group.dataset.colorTarget=id;
  group.innerHTML=`<label>${input.closest('.field')?.querySelector('label')?.textContent||'اللون'}</label><div class="ut-color-swatches">${UT_COLOR_CHOICES.map(hex=>`<button type="button" class="ut-color-swatch" data-hex="${hex}" style="--swatch:${hex}" aria-label="${hex}" title="${hex}"></button>`).join('')}</div><div class="ut-color-custom"><button type="button" class="ut-color-custom-trigger">🎨 لون مخصص</button><input type="text" class="ut-color-hex" maxlength="7" dir="ltr" aria-label="كود اللون" placeholder="#35d0ba"></div>`;
  const hex=group.querySelector('.ut-color-hex');const trigger=group.querySelector('.ut-color-custom-trigger');
  function sync(){hex.value=input.value.toLowerCase();group.querySelectorAll('.ut-color-swatch').forEach(b=>b.classList.toggle('selected',b.dataset.hex.toLowerCase()===input.value.toLowerCase()));}
  group.querySelectorAll('[data-hex]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.hex;input.dispatchEvent(new Event('input',{bubbles:true}));sync();}));
  trigger.addEventListener('click',()=>utOpenModernColorPicker(input,group));
  hex.addEventListener('change',()=>{const v=hex.value.trim();if(/^#[0-9a-fA-F]{6}$/.test(v)){input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));}sync();});
  input.addEventListener('input',sync);group.utSync=sync;const parent=(id==='onColor'||id==='offColor')?input.closest('.field'):holder;parent.appendChild(group);sync();
 }
}
function utSyncColorPalette(){const multi=document.getElementById('gaugeColorMode').value==='multi';document.querySelectorAll('#utColorPalette .ut-color-group').forEach(g=>{g.hidden=multi?g.dataset.colorTarget==='gaugeColor':g.dataset.colorTarget!=='gaugeColor';g.utSync?.();});document.querySelectorAll('#buttonFields .ut-color-group').forEach(g=>g.utSync?.());}

const UT_MY_COLORS_KEY='ultratech_my_custom_colors_v1';
function utMyColors(){try{return JSON.parse(localStorage.getItem(UT_MY_COLORS_KEY)||'[]').filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,40);}catch(_){return [];}}
function utStoreColor(hex){const colors=utMyColors().filter(c=>c.toLowerCase()!==hex.toLowerCase());colors.unshift(hex.toLowerCase());try{localStorage.setItem(UT_MY_COLORS_KEY,JSON.stringify(colors.slice(0,40)));}catch(_){}}
function utRgbHex(r,g,b){return '#'+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');}
function utHsvRgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return(v-v*s*Math.max(Math.min(k,4-k,1),0))*255;};return utRgbHex(f(5),f(3),f(1));}
function utRgbHsv(hex){const [r,g,b]=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let hue=0;if(d){if(max===r)hue=((g-b)/d)%6;else if(max===g)hue=(b-r)/d+2;else hue=(r-g)/d+4;hue=(hue*60+360)%360;}return [hue,max===0?0:d/max,max];}
function utOpenModernColorPicker(input,group){
 document.querySelector('.ut-color-custom-picker')?.remove();
 let [hue,sat,val]=utRgbHsv(input.value||'#35d0ba');
 const box=document.createElement('div');box.className='ut-color-custom-picker';
 box.innerHTML='<div class="ut-color-sv"><span class="ut-color-sv-dot"></span></div><input class="ut-color-picker-hue" type="range" min="0" max="359" value="175" aria-label="درجة اللون"><div class="ut-color-picker-controls"><span class="ut-color-preview"></span><input class="ut-color-custom-hex" maxlength="7" dir="ltr" aria-label="كود اللون المخصص" style="width:108px;max-width:45%;border:1px solid #43617d;border-radius:8px;padding:8px;background:#091727;color:#fff"><button type="button" class="ut-color-save ut-color-custom-trigger">حفظ في ألواني</button><button type="button" class="ut-color-cancel ut-color-custom-trigger">إغلاق</button></div><label style="font-size:11px;color:#adced8">ألواني المخصصة</label><div class="ut-color-my-swatches"></div>';
 group.appendChild(box);const area=box.querySelector('.ut-color-sv'),range=box.querySelector('.ut-color-picker-hue'),hexField=box.querySelector('.ut-color-custom-hex');
 function update(){const c=utHsvRgb(hue,sat,val);input.value=c;input.dispatchEvent(new Event('input',{bubbles:true}));box.style.setProperty('--picker-hue',hue);box.style.setProperty('--sx',sat*100+'%');box.style.setProperty('--sy',(1-val)*100+'%');box.style.setProperty('--preview',c);hexField.value=c;range.value=String(Math.round(hue));}
 function drawMy(){const slot=box.querySelector('.ut-color-my-swatches');slot.replaceChildren();for(const c of utMyColors()){const b=document.createElement('button');b.type='button';b.style.setProperty('--swatch',c);b.title=c;b.setAttribute('aria-label',c);b.onclick=()=>{[hue,sat,val]=utRgbHsv(c);update();};slot.appendChild(b);}}
 function pick(e){const r=area.getBoundingClientRect();sat=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));val=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));update();}
 area.addEventListener('pointerdown',e=>{area.setPointerCapture(e.pointerId);pick(e);});area.addEventListener('pointermove',e=>{if(area.hasPointerCapture(e.pointerId))pick(e);});
 range.addEventListener('input',()=>{hue=Number(range.value);update();});hexField.addEventListener('change',()=>{if(/^#[0-9a-f]{6}$/i.test(hexField.value)){[hue,sat,val]=utRgbHsv(hexField.value);update();}});
 box.querySelector('.ut-color-save').onclick=()=>{utStoreColor(utHsvRgb(hue,sat,val));drawMy();showToast('تم حفظ اللون في ألواني المخصصة');};box.querySelector('.ut-color-cancel').onclick=()=>box.remove();
 update();drawMy();box.scrollIntoView({block:'nearest',behavior:'smooth'});
}
utBuildColorPalette();
document.getElementById('gaugeColorMode').addEventListener('change',utSyncColorPalette);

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
 row.innerHTML=`<summary class="ut-project-metric-heading"><strong class="ut-metric-heading-name">${esc(metric.name||'قيمة جديدة')}</strong><span class="ut-metric-arrow">⌄</span><button type="button" class="ut-project-metric-remove" aria-label="حذف القيمة">×</button></summary><div class="ut-project-metric-fields"><div class="field ut-metric-name"><label>اسم القيمة</label><input data-project-metric-name maxlength="32" dir="auto" placeholder="اسم القيمة" value="${esc(metric.name??'')}"></div><div class="field ut-metric-source"><label>مصدر البيانات</label><select data-project-metric-source><option value="ultra" ${source==='ultra'?'selected':''}>ULTRA TECH</option><option value="other" ${source==='other'?'selected':''}>آخر</option></select></div><div class="field ut-pin-field ut-metric-pin"><label>Virtual Pin</label><input data-project-metric-pin data-virtual-pin-value type="hidden" value="${esc(String(metric.pin??''))}"><button type="button" class="ut-pin-open ut-pin-open-compact" data-pin-picker>${metric.pin===null||metric.pin===undefined||String(metric.pin).trim()===''?'بدون تحديد':'V'+esc(String(metric.pin))}</button></div><div class="field ut-metric-suffix"><label>نص بجانب القيمة (اختياري)</label><input data-project-metric-suffix type="text" maxlength="24" dir="auto" placeholder="مثال: V أو أمبير أو °C" value="${esc(metric.suffix??'')}"></div><div class="field ut-metric-precision"><label>المنازل العشرية</label><select data-project-metric-precision>${[0,1,2,3].map(v=>`<option value="${v}" ${Number(metric.precision??1)===v?'selected':''}>${v}</option>`).join('')}</select></div><div class="ut-metric-other-fields" ${source==='other'?'':'hidden'}><div class="field"><label>الدومين الخارجي</label><input data-project-metric-domain dir="ltr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="https://ultratech-iot.com" value="${esc(base)}"></div><div class="field"><label>Token المصدر الخارجي</label><input data-project-metric-token dir="ltr" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Token" value="${esc(token)}"></div></div></div>`;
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
function terminalPayloadText(data){
 if(data===null||data===undefined)return null;
 const itemText=item=>{
  if(item===null||item===undefined)return "";
  if(typeof item==="string")return item;
  if(typeof item==="number"||typeof item==="boolean")return String(item);
  if(typeof item==="object"){
   for(const key of ["text","message","value","data","content","line"])if(key in item&&item[key]!==null&&item[key]!==undefined)return itemText(item[key]);
   return JSON.stringify(item);
  }
  return String(item);
 };
 // Terminal endpoints may return an array of fragments, not a single value.
 // Join without adding separators because the server already supplies CR/LF fragments.
 if(Array.isArray(data))return data.map(itemText).join("");
 if(typeof data==="object"){
  for(const key of ["messages","logs","lines","history","data","result","value"])if(key in data){const value=data[key];if(Array.isArray(value))return value.map(itemText).join("");if(typeof value==="string")return value;}
  return itemText(data);
 }
 return String(data);
}
function utBoundTerminal(text){return String(text??'');}
// Live Terminal messages can precede the HTTP project/design snapshot.
// Cache the authoritative screen by project and pin, independent of widget instances.
const utTerminalScreensByPin=new Map();
function utTerminalScreenKey(projectId,pin){return String(projectId)+'|'+String(pin).toUpperCase();}
function utApplyTerminalMessage(m){
 const key=utTerminalScreenKey(m.project_id,m.pin);
 const old=utTerminalScreensByPin.get(key)||'';
 const screen=m.op==='clear'?'':m.op==='set'?String(m.text||''):old+String(m.text||'');
 // Retain the last 30 non-synthetic lines, preserving all actual text/newlines.
 const lines=screen.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g)||[];
 if(lines.length&&lines[lines.length-1]==='')lines.pop();
 const result=lines.slice(-30).join('');
 utTerminalScreensByPin.set(key,result);
 return result;
}
function utRestoreTerminalScreens(project){
 if(!project)return;
 const projectId=project.serverId||project.id;
 const seen=new Set();
 for(const w of [...(project.widgets||[]),...(project.tabs||[]).flatMap(t=>t.widgets||[])]){
  if(!w||seen.has(w)||w.type!=='terminal'||w.dataSource==='other')continue;
  seen.add(w);
  const key=utTerminalScreenKey(projectId,'V'+String(w.virtualNumber));
  if(!utTerminalScreensByPin.has(key))continue;
  w.terminalText=utTerminalScreensByPin.get(key);
  w.lastRemoteValue=w.terminalText;
 }
}
// Direction is based on the first *strong* letter (ignores emoji, digits, spaces).
// Do not modify the original serial/virtual-pin message; direction applies to HTML only.
function utTerminalLineDir(text){
 const first=String(text??'').match(/[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]|[A-Za-z]/);
 return first && /[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]/.test(first[0])?'rtl':'ltr';
}
// Preserve the original message bytes. Only isolate LTR runs for correct bidi rendering.
function utTerminalBidiHtml(text){
 const value=String(text??'');
 // Keep numeric ranges (including their parentheses) in ONE LTR isolate.
 // Splitting "(0-185)" into "0" and "-185" causes bidi to render it as "(1850-)".
 const ltrRun=/(?:\(\s*[+-]?\d+(?:[.,]\d+)?\s*[-–—]\s*[+-]?\d+(?:[.,]\d+)?\s*\)|[+-]?\d+(?:[.,]\d+)?\s*[-–—]\s*[+-]?\d+(?:[.,]\d+)?)(?:[ \t]*[A-Za-z°%][A-Za-z0-9_./°%+-]*)?|[+-]?\d+(?:[.,]\d+)?(?:[ \t]*[A-Za-z°%][A-Za-z0-9_./°%+-]*)?|[A-Za-z][A-Za-z0-9_./:+%-]*/g;
 let last=0, html='', match;
 while((match=ltrRun.exec(value))!==null){
  html+=esc(value.slice(last,match.index));
  html+='<bdi dir="ltr" class="ut-terminal-ltr">'+esc(match[0])+'</bdi>';
  last=match.index+match[0].length;
 }
 return html+esc(value.slice(last));
}
function terminalLinesHtml(w){
 const remote=utBoundTerminal(String(w.terminalText??""));
 const sent=(Array.isArray(w.terminalLines)?w.terminalLines:[]).filter(line=>line&&line.kind==="sent");
 const received=remote?remote.split(/\r\n|\n|\r/):[];
 if(received.length&&received[received.length-1]==='')received.pop();
 const lines=[...received.map(text=>({text,kind:'received'})),...sent].flatMap(line=>String(line.text??'').split(/\r\n|\n|\r/).map(text=>({text,kind:line.kind}))).slice(-30);
 if(!lines.length)return '<div class="terminal-empty">Terminal ready</div>';
 return lines.map(line=>`<div class="terminal-line ${line.kind==='sent'?'sent':'received'}" dir="${utTerminalLineDir(line.text)}">${utTerminalBidiHtml(line.text)}</div>`).join('');
}
function refreshTerminalScreen(w){const screen=document.querySelector(`[data-terminal-screen="${CSS.escape(w.id)}"]`);if(!screen)return;const nextHtml=terminalLinesHtml(w);if(screen.innerHTML!==nextHtml){const wasAtBottom=screen.scrollHeight-screen.scrollTop-screen.clientHeight<24;screen.innerHTML=nextHtml;if(wasAtBottom)screen.scrollTop=screen.scrollHeight;}}
function appendTerminalLine(w,text,kind="received"){w.terminalLines=Array.isArray(w.terminalLines)?w.terminalLines:[];w.terminalLines.push({text:String(text),kind,at:Date.now()});refreshTerminalScreen(w);save();}

function gridGeometryForLegacySlot(p,slot){
 let row=0,start=0,capacity=3;
 for(;row<1000;row++){capacity=Math.max(1,Math.min(6,parseInt(p.rowColumns?.[row],10)||Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3))));if(slot<start+capacity)break;start+=capacity;}
 const col=Math.max(0,slot-start),x=Math.floor(col*12/capacity),next=Math.floor((col+1)*12/capacity);
 return {x,y:row*4,w:Math.max(1,next-x),h:4};
}
function gridRectOverlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function gridPlacementFree(widgets,id,x,y,w,h){const candidate={x,y,w,h};return !(widgets||[]).some(item=>item.id!==id&&!((widgets||[]).some(f=>f.type==="folder"&&String(f.id)===String(item.folderId)))&&Number.isFinite(Number(item.gridX))&&gridRectOverlaps(candidate,{x:Number(item.gridX)||0,y:Number(item.gridY)||0,w:Math.max(1,Number(item.gridW)||4),h:Math.max(1,Number(item.gridH)||4)}));}
function findNearestGridPlacement(widgets,id,x,y,w,h){
 // Search outward from the requested cell. Work is bounded by occupied area,
 // and the first ring containing a free cell is always the nearest candidate.
 const items=(widgets||[]).filter(item=>item.id!==id&&!((widgets||[]).some(f=>f.type==="folder"&&String(f.id)===String(item.folderId)))&&Number.isFinite(Number(item.gridX))&&Number.isFinite(Number(item.gridY)));
 const maxY=Math.min(4000,Math.max(y+160,...items.map(item=>(Number(item.gridY)||0)+Math.max(1,Number(item.gridH)||4)+h+8)));
 const maxRadius=Math.max(12,Math.min(500,Math.max(maxY-y,12)+12));
 for(let radius=0;radius<=maxRadius;radius++){
  let best=null,bestScore=Infinity;
  const y0=Math.max(0,y-radius),y1=Math.min(maxY,y+radius);
  for(let yy=y0;yy<=y1;yy++){
   const dy=Math.abs(yy-y);if(dy>radius)continue;
   const rem=radius-dy;
   const candidates=rem===0?[x]:[x-rem,x+rem];
   for(const rawX of candidates){const xx=Math.max(0,Math.min(12-w,rawX));
    if(!gridPlacementFree(widgets,id,xx,yy,w,h))continue;
    const score=Math.abs(xx-x)+Math.abs(yy-y)*1.15;
    if(score<bestScore){best={x:xx,y:yy,width:w,height:h};bestScore=score;}
   }
  }
  if(best)return best;
 }
 return null;
}
function ensureGridGeometry(p,widgets){
 const resolution=Math.max(1,Number(p.gridResolution)||6);
 (widgets||[]).forEach((w,i)=>{if(Number.isFinite(Number(w.gridX))&&Number.isFinite(Number(w.gridY))&&Number(w.gridW)>0&&Number(w.gridH)>0){if(resolution!==12){w.gridX=Math.round(Number(w.gridX)*2);w.gridY=Math.round(Number(w.gridY)*2);w.gridW=Math.max(1,Math.round(Number(w.gridW)*2));w.gridH=Math.max(1,Math.round(Number(w.gridH)*2));}}else{const slot=Number.isInteger(Number(w.slot))&&Number(w.slot)>=0?Number(w.slot):i;const g=gridGeometryForLegacySlot(p,slot);w.gridX=g.x;w.gridY=g.y;w.gridW=g.w;w.gridH=g.h;}
  // Keep stored geometry within the actual 12-column canvas and supported row range.
  w.gridW=Math.max(1,Math.min(12,Math.round(Number(w.gridW)||4)));
  w.gridH=Math.max(1,Math.min(40,Math.round(Number(w.gridH)||4)));
  w.gridX=Math.max(0,Math.min(12-w.gridW,Math.round(Number(w.gridX)||0)));
  w.gridY=Math.max(0,Math.round(Number(w.gridY)||0));
  // Terminal width is user-controlled and may span all 12 grid columns.
 });
 p.gridResolution=12;
}
function assignGridGeometry(item,widgets){
 const width=item.type==="terminal"?6:4,height=item.type==="terminal"?6:4;
 for(let y=0;y<4000;y++)for(let x=0;x<=12-width;x++)if(gridPlacementFree(widgets,item.id,x,y,width,height)){item.gridX=x;item.gridY=y;item.gridW=width;item.gridH=height;return;}
 item.gridX=0;item.gridY=4000;item.gridW=width;item.gridH=height;
}
function preserveGridGeometry(item,old,p){
 if(old?.folderId && item.type!=="folder")item.folderId=old.folderId;
 if(old&&Number.isFinite(Number(old.gridX))){item.gridX=old.gridX;item.gridY=old.gridY;item.gridW=old.gridW;item.gridH=old.gridH;}
 else if(p.gridLayoutEnabled)assignGridGeometry(item,p.widgets.filter(w=>!old||w.id!==old.id));
}
function gaugeColorFor(w,pct){if(w.gaugeColorMode!=="multi")return /^#[0-9a-f]{6}$/i.test(w.gaugeColor||"")?w.gaugeColor:"#35d0ba";const low=w.gaugeLowColor||"#79b8a9",mid=w.gaugeMidColor||"#c6a17e",high=w.gaugeHighColor||"#bb857c";const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const a=pct<.5?hex(low):hex(mid),b=pct<.5?hex(mid):hex(high),t=pct<.5?pct*2:(pct-.5)*2;return "#"+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,"0")).join("");}
const utSystemStateByProject=new Map();
// Read authoritative state after navigation, even when the app websocket has
// not yet delivered a live system_state event. Never cache an old firmware value
// as if it were fresh online data.
let utSystemStatePollBusy=false;
async function utRefreshCurrentSystemState(){
 if(utSystemStatePollBusy||document.hidden||activeProjectId===null)return;
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p)return;
 const pid=String(p.serverId||p.id);
 utSystemStatePollBusy=true;
 try{
  const response=await fetch('/api/projects/'+encodeURIComponent(pid)+'/system-state',{credentials:'same-origin',cache:'no-store'});
  if(!response.ok)return;
  const payload=await response.json();
  if(!payload||!payload.state||String(payload.project_id)!==pid)return;
  const state=payload.state;
  if(typeof state.firmware!=='string')state.firmware='';
  utSystemStateByProject.set(pid,state);
  if(String(activeProjectId)===String(p.id))utPaintSystemWidgets(p);
 }catch(err){console.debug('ULTRA system-state check',err);}
 finally{utSystemStatePollBusy=false;}
}
setInterval(utRefreshCurrentSystemState,7000);

const utSystemNames={wifi:'قوة Wi-Fi',viewers:'عدد المتصلين',firmware:'إصدار الكود',ping:'Ping',date:'التاريخ',time:'الوقت',uptime:'زمن التشغيل'};
const utSystemSymbols={viewers:'♟',firmware:'⌘',ping:'⌁',date:'▦',time:'◷',uptime:'◴'};
const utUnifiedSystemIcons={firmware:'<svg class="ut-unified-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m9 9-3 3 3 3m6-6 3 3-3 3M13 8l-2 8"/></svg>',ping:'<svg class="ut-unified-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',date:'<svg class="ut-unified-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>',time:'<svg class="ut-unified-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg>',uptime:'<svg class="ut-unified-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',viewers:'<svg class="ut-unified-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 6a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/></svg>'};
const utViewersSvg='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="3.5"/><path d="M5 20v-2.1c0-3.5 3-5.9 7-5.9s7 2.4 7 5.9V20H5Z"/></svg>';
function utSystemValue(state,key){
 if(!state)return 'بانتظار ESP';
 if(state.online===false)return 'غير متصل';
 if(key==='wifi')return (typeof state.rssi==='number'?state.rssi+' dBm':'—');
 if(key==='viewers')return String(state.viewers??'—');
 if(key==='firmware')return String(state.firmware||'—').slice(0,64);
 if(key==='ping')return state.ping_ms===undefined?'—':state.ping_ms+' ms';
 if(key==='date')return state.date||'—';
 if(key==='time')return state.time||'—';
 if(key==='uptime'){
  if(typeof state.uptime_s!=='number')return '—';
  let n=Math.max(0,Math.floor(state.uptime_s));const d=Math.floor(n/86400);n%=86400;
  return (d?d+'d ':'')+[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':');
 }
 return '—';
}
function utWifiLevel(state){const r=state?.rssi;if(!state||state.online===false||!Number.isFinite(r))return 0;return r>=-55?4:r>=-67?3:r>=-78?2:r>=-88?1:0;}
function utWifiSVG(level){return `<svg viewBox="0 0 64 52" aria-hidden="true"><path class="${level>=4?'ut-wifi-active':''}" d="M5 18Q32 -4 59 18"/><path class="${level>=3?'ut-wifi-active':''}" d="M14 27Q32 11 50 27"/><path class="${level>=2?'ut-wifi-active':''}" d="M23 36Q32 28 41 36"/><circle cx="32" cy="45" r="3.6" fill="${level>=1?'#35d0ba':'#4b6682'}" stroke="none"/></svg>`;}
function utPaintSystemWidgets(project){
 const pid=String(project?.serverId||project?.id||'');if(!pid)return;
 const state=utSystemStateByProject.get(pid);
 for(const card of widgetGrid.querySelectorAll('.ut-system-widget')){
  const metric=card.dataset.systemMetric;
  const value=card.querySelector('.ut-system-value');if(value)value.textContent=utSystemValue(state,metric);
  card.classList.toggle('ut-system-offline',!state||state.online===false);
  if(metric==='wifi'){
   const icon=card.querySelector('.ut-wifi-symbol');if(icon)icon.innerHTML=utWifiSVG(utWifiLevel(state));
  }
 }
}
// ULTRA TECH folder: only layout/group metadata changes; existing widgets keep their IDs and settings.
let utFolderOpenId=null,utFolderOpenProject=null,utFolderOverlay=null;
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
function utValueImageUrl(raw){
 const value=String(raw||'').trim();
 if(!value||value.length>2048)return '';
 try{const u=new URL(value);return (u.protocol==='https:'||(u.protocol==='http:'&&location.protocol!=='https:'))&&u.hostname?u.href:'';}catch(_){return '';}
}
function ultraBaseGridWidgetMarkup(w){
 const id=esc(w.id),title=esc(w.title),slot=Number(w.slot)||0,x=Math.max(0,Math.min(11,Number(w.gridX)||0)),y=Math.max(0,Number(w.gridY)||0),gw=Math.max(1,Math.min(12-x,Number(w.gridW)||4)),gh=Math.max(1,Math.min(40,Number(w.gridH)||4)),position=`grid-column:${x+1}/span ${gw};grid-row:${y+1}/span ${gh};`,size=`${gw}×${gh}`;
 const common=`data-widget-id="${id}" data-slot="${slot}" data-grid-size="${size}" style="${position}"`;
 const gaugeCommon=`data-widget-id="${id}" data-slot="${slot}" data-grid-size="${size}"`;
 const handles=`<button class="drag-handle" type="button" aria-label="اسحب لتحريك ${title}" title="اسحب لتحريك المؤشر">✥</button><button class="grid-resize-left" type="button" aria-label="تغيير الحافة اليسرى" title="اسحب الحافة اليسرى"></button><button class="grid-resize-right" type="button" aria-label="تغيير الحافة اليمنى" title="اسحب الحافة اليمنى"></button><button class="grid-resize-top" type="button" aria-label="تغيير الحافة العلوية" title="اسحب الحافة العلوية"></button><button class="grid-resize-bottom" type="button" aria-label="تغيير الحافة السفلية" title="اسحب الحافة السفلية"></button><button class="grid-resize-handle" type="button" aria-label="تغيير العرض والارتفاع" title="اسحب لتغيير العرض والارتفاع">⤡</button>`;
 const actions=`<div class="actions"><button class="iconbtn edit-widget-btn" type="button" title="تعديل" aria-label="تعديل المؤشر" data-edit-widget="${id}">✎</button><button class="iconbtn duplicate-widget-btn" type="button" title="تكرار" aria-label="تكرار المؤشر" onclick="duplicateWidget('${id}')">⧉</button><button class="iconbtn delete-widget-btn" type="button" title="حذف" aria-label="حذف المؤشر" onclick="deleteWidget('${id}')">×</button></div>`;
  if(w.type==="customCode") return window.UTWidgetRenderers["customCode"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="folder") return window.UTWidgetRenderers["folder"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="gpioDefinition") return window.UTWidgetRenderers["gpioDefinition"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="inputAutomation") return window.UTWidgetRenderers["inputAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="aiAutomation") return window.UTWidgetRenderers["aiAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="advancedAutomation") return window.UTWidgetRenderers["advancedAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="relayAutomation") return window.UTWidgetRenderers["relayAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="automation") return window.UTWidgetRenderers["automation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="system") return window.UTWidgetRenderers["system"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="ota") return window.UTWidgetRenderers["ota"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="whatsapp") return window.UTWidgetRenderers["whatsapp"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="telegram") return window.UTWidgetRenderers["telegram"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="button") return window.UTWidgetRenderers["button"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="numericInput") return window.UTWidgetRenderers["numericInput"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==='dropdown') return window.UTWidgetRenderers["dropdown"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="textInput") return window.UTWidgetRenderers["textInput"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)) return window.UTWidgetRenderers["gauge"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="flower") return window.UTWidgetRenderers["flower"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="terminal") return window.UTWidgetRenderers["terminal"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 return window.UTWidgetRenderers.value(w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
}
// Device-controlled visibility hides the visual while preserving the DOM slot,
// widget configuration and grid geometry. Arrange mode still shows the widget.
function gridWidgetMarkup(w){
 let html=ultraBaseGridWidgetMarkup(w);

 if(w.folderId&&w.type!=="folder")html=html.replace(/<article\b/,'<article data-ut-folder-member="'+esc(w.folderId)+'"');
 const color=/^#[0-9a-fA-F]{6}$/.test(w.ultraColor||'')?w.ultraColor:null;
 if(w.ultraHidden===true||color){
  const newClasses='class="card widget-card'+(w.ultraHidden===true?' ultra-hidden-widget':'')+(color?' ultra-color-custom':'');
  html=html.replace('class="card widget-card',newClasses);
  if(color)html=html.replace(/<article([^>]*?)>/, (whole,attrs)=>'<article'+(attrs.includes('style="')?attrs.replace('style="','style="--ultra-widget-color:'+color+';'):attrs+' style="--ultra-widget-color:'+color+';"')+'>');
 }
 return html;
}
function renderGridLayout(p,ws){
 ensureGridGeometry(p,ws);save();const ordered=[...ws].sort((a,b)=>(Number(a.gridY)||0)-(Number(b.gridY)||0)||(Number(a.gridX)||0)-(Number(b.gridX)||0));widgetGrid.innerHTML=ordered.map(gridWidgetMarkup).join("");utPaintSystemWidgets(p);if(utFolderOpenId&&!sortMode&&String(activeProjectId)===utFolderOpenProject)requestAnimationFrame(()=>utOpenFolder(utFolderOpenId,true));
 widgetGrid.querySelectorAll(".widget-card").forEach(card=>{
  const base=Number.parseFloat(card.style.getPropertyValue("--grid-scale"))||1;
  card.dataset.baseGridScale=String(base);
  card.style.setProperty("--grid-scale",String(base));
 });
}

let projectStatusTimer=null,projectStatusPollingBusy=false;
function utOfflineDate(value){
 const n=Number(value);if(!Number.isFinite(n)||n<=0)return '';
 return new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Damascus'}).format(new Date(n*1000));
}
function paintProjectHardwareStatus(project){
 const card=Array.from(projectGrid.querySelectorAll(".project-card")).find(node=>node.dataset.projectId===String(project.id));
 if(!card)return;
 const hasToken=!!String(project.projectDataSource==='other'?(project.projectMonitorToken||''):(project.projectMonitorToken||project.token||'')).trim();
 const dot=card.querySelector(".project-status-dot");
 if(dot)dot.hidden=!hasToken;
 const offline=hasToken&&project.hardwareConnected===false;
 // Only a confirmed, fresh device session is green; unknown is grey.
 card.classList.toggle("hardware-offline",offline);
 card.classList.toggle("hardware-connected",hasToken&&project.hardwareConnected===true);
 card.style.setProperty("--c",offline?"#ef4444":project.hardwareConnected===true?"#35d0ba":"#64748b");
 const info=card.querySelector('.ut-project-offline-at');
 if(info){const date=utOfflineDate(project.offlineSince);
  info.textContent=offline&&date?'غير متصل — '+date:'';
  info.hidden=!(offline&&date);
 }

}
function extractProjectValue(raw){let value=raw;try{value=JSON.parse(raw)}catch(_){value=String(raw).trim().replace(/^"|"$/g,"")}for(let i=0;i<4&&value&&typeof value==="object";i++){if(Array.isArray(value)){value=value.length?value[value.length-1]:null;continue;}const next=value.value??value.data??value.result??value.V5??value.v5;if(next===undefined)break;value=next;}if(typeof value==="string"){const cleaned=value.trim();const n=Number(cleaned);return cleaned!==""&&Number.isFinite(n)?n:null;}const n=Number(value);return Number.isFinite(n)?n:null;}
// Text fitting is visual only; it never changes configured number/name sizes.
const utProjectTextCanvas=document.createElement('canvas');
const utProjectTextContext=utProjectTextCanvas.getContext('2d');
function utFitProjectCardValues(root=document){
 // All measurements are based on the stable card box, NEVER the live content box.
 // WebSocket updates/ResizeObserver cannot progressively reduce the saved font size.
 if(!utProjectTextContext)return;
 for(const grid of root.querySelectorAll('.ut-project-values')){
  if(grid.closest('[hidden]')||grid.clientWidth<1)continue;
  const items=[...grid.querySelectorAll('.ut-project-value-item')];if(!items.length)continue;
  const columns=grid.dataset.cols?Math.max(1,Math.min(8,Number(grid.dataset.cols)||1)):Math.max(1,Math.round(getComputedStyle(grid).gridTemplateColumns.split(' ').length));
  const rows=Math.ceil(items.length/columns),card=grid.closest('.project-card');
  const cardHeight=card?.clientHeight||142;
  const top=card?.querySelector('.card-top')?.offsetHeight||24;
  const foot=card?.querySelector('.project-meta')?.offsetHeight||24;
  const stableRowHeight=Math.max(19,(cardHeight-top-foot-24)/rows);
  for(const item of items){
   const availableWidth=Math.max(12,item.clientWidth-6);
   const suffix=item.querySelector('.ut-project-value-suffix');
   const suffixWidth=suffix?Math.min(availableWidth*.45,suffix.getBoundingClientRect().width+4):0;
   for(const node of item.querySelectorAll('.project-value-name,.project-value-number')){
    const requested=Number(node.dataset.configSize)||12;
    const isName=node.classList.contains('project-value-name');
    let px=Math.max(8,Math.min(requested,stableRowHeight*(isName?.32:.60)));
    utProjectTextContext.font=`700 ${px}px system-ui,Arial,sans-serif`;
    const measured=utProjectTextContext.measureText(node.textContent||'—').width;
    const fitWidth=isName?availableWidth:Math.max(12,availableWidth-suffixWidth);
    if(measured>fitWidth)px=Math.max(8,px*fitWidth/measured);
    const result=(Math.round(px*10)/10)+'px';
    if(node.style.getPropertyValue('font-size')!==result)node.style.setProperty('font-size',result,'important');
   }
  }
 }
}
let utProjectFitPending=false;
function utRequestProjectValueFit(){if(utProjectFitPending)return;utProjectFitPending=true;requestAnimationFrame(()=>{utProjectFitPending=false;utFitProjectCardValues(projectGrid);});}
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(()=>utRequestProjectValueFit());
 const watch=()=>{for(const card of projectGrid.querySelectorAll('.project-card:not([data-fit-watched])')){card.dataset.fitWatched='1';observer.observe(card);}};
 new MutationObserver(()=>{watch();utRequestProjectValueFit();}).observe(projectGrid,{childList:true,subtree:false});watch();
}else window.addEventListener('resize',utRequestProjectValueFit,{passive:true});
function paintProjectValue(project){
 const metrics=utProjectMetrics(project),values=project.projectMetricValues||{};
 for(const [i,m] of metrics.entries()){
  const node=Array.from(projectGrid.querySelectorAll('[data-project-value]')).find(el=>el.dataset.projectValue===String(project.id)&&el.dataset.projectMetricId===utMetricKey(m));if(!node)continue;
  const raw=values[utMetricKey(m)]??(m.dataSource===undefined?values[m.pin]:undefined)??(i===0&&m.dataSource===undefined?project.projectValue:undefined);const n=Number(raw);
  const text=raw!==null&&raw!==undefined&&String(raw).trim()!==''&&Number.isFinite(n)?n.toFixed(utProjectNumber(m.precision,1,0,3)):'—';
  if(node.textContent!==text){node.textContent=text;utRequestProjectValueFit();}
 }
}
// Device status polling moved to the ULTRA TECH backend.
// The browser never calls /TOKEN/isHardwareConnected directly.
let utHardwarePollBusy=false;
function stopProjectStatusPolling(){if(projectStatusTimer){clearInterval(projectStatusTimer);projectStatusTimer=null;}}
async function utPollHardwareStatus(){
 if(utHardwarePollBusy||document.hidden||activeProjectId!==null)return;
 const monitored=projects.filter(p=>p.serverId && p.projectDataSource!=='other');
 if(!monitored.length)return;
 utHardwarePollBusy=true;
 try{
  // Bound concurrency for mobile clients and large project lists.
  for(let i=0;i<monitored.length;i+=4){
   await Promise.all(monitored.slice(i,i+4).map(async p=>{
    let next=null;
    try{const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),3000);
     try{const res=await fetch('/api/projects/'+encodeURIComponent(p.serverId)+'/hardware-status',{credentials:'same-origin',cache:'no-store',signal:controller.signal});if(res.ok){const j=await res.json();next=typeof j.connected==='boolean'?j.connected:null;p.offlineSince=Number(j.offline_since)||null;}}finally{clearTimeout(timeout);}
    }catch(_){}
    p.hardwareConnected=next;if(activeProjectId===null)paintProjectHardwareStatus(p);
   }));
  }
 }finally{utHardwarePollBusy=false;}
}
function startProjectStatusPolling(){
 for(const p of projects)paintProjectHardwareStatus(p);
 stopProjectStatusPolling();utPollHardwareStatus();projectStatusTimer=setInterval(utPollHardwareStatus,5000);
}

function flowerNum(value,fallback,min,max){const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;}
function flowerGeometry(count,sizePct,diameter=100,coreSizePct=19,distancePct=35,valueSize=14){
 // Each setting is normalized independently. No setting changes another setting.
 return {size:flowerNum(sizePct,22,5,60),distance:flowerNum(distancePct,35,0,70),coreSize:flowerNum(coreSizePct,19,5,45),valueSize:flowerNum(valueSize,14,6,48)};
}
let flowerResizeObserver=null;
function fitFlowerIndicators(){
 if(flowerResizeObserver)flowerResizeObserver.disconnect();
 const sizeStage=stage=>{
  const orbit=stage.querySelector('.flower-orbit'),card=stage.closest('.flower-widget');
  if(!orbit||!card)return;
  const stageWidth=stage.clientWidth,stageHeight=stage.clientHeight;
  const diameter=Math.floor(Math.min(stageWidth,stageHeight)*.985);
  if(diameter<20)return;
  const size=flowerNum(card.dataset.flowerPetalSize,22,5,60);
  const distance=flowerNum(card.dataset.flowerDistance,35,0,70);
  const core=flowerNum(card.dataset.flowerCoreSize,19,5,45);
  const valueSize=flowerNum(card.dataset.flowerValueSize,14,6,48);
  const coreTextSize=flowerNum(card.dataset.flowerCoreTextSize,12,6,36);
  const nameSize=flowerNum(card.dataset.flowerNameSize,11,6,32);
  orbit.style.width=diameter+'px';orbit.style.height=diameter+'px';
  orbit.style.setProperty('--flower-size',diameter+'px');
  orbit.style.setProperty('--flower-petal-size',size+'%');
  orbit.style.setProperty('--flower-core-size',core+'%');
  orbit.style.setProperty('--flower-value-font-size',valueSize+'px');
  orbit.style.setProperty('--flower-core-font-size',coreTextSize+'px');
  orbit.style.setProperty('--flower-name-font-size',nameSize+'px');
  const petals=[...card.querySelectorAll('.flower-petal')];
  petals.forEach((petal,index)=>{const angle=(360/Math.max(1,petals.length))*index*Math.PI/180;const x=50+Math.sin(angle)*distance;const y=50-Math.cos(angle)*distance;petal.style.left=x+'%';petal.style.top=y+'%';});
 };
 const stages=Array.from(widgetGrid.querySelectorAll('.flower-stage')).filter(stage=>!stage.closest('[hidden]'));
 if(typeof ResizeObserver!=='undefined'){
  flowerResizeObserver=new ResizeObserver(entries=>entries.forEach(entry=>sizeStage(entry.target)));
  stages.forEach(stage=>flowerResizeObserver.observe(stage));
 }else{
  stages.forEach(sizeStage);
  window.addEventListener('resize',()=>widgetGrid.querySelectorAll('.flower-stage').forEach(sizeStage),{passive:true});
 }
}
let selectedProjectResizeId=null;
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
function flowerMetricRow(metric={label:"قيمة",virtualNumber:null,unit:"",precision:1,value:"—"}){const row=document.createElement("div");row.className="flower-metric-row";row.style.cssText="display:grid;grid-template-columns:1.2fr .7fr .7fr .5fr auto;gap:6px;align-items:end;margin:7px 0;padding:9px;border:1px solid #2b4059;border-radius:10px;background:#14263a";row.innerHTML=`<div class="field"><label>التسمية</label><input data-flower-label maxlength="18" value="${esc(metric.label||"")}" placeholder="مثلاً حرارة"></div><div class="field ut-pin-field"><label>V-PIN</label><input data-flower-pin data-virtual-pin-value type="hidden" value="${metric.virtualNumber??""}"><button type="button" class="ut-pin-open ut-pin-open-compact" data-pin-picker>${metric.virtualNumber===null||metric.virtualNumber===""?"بدون تحديد":"V"+Number(metric.virtualNumber)}</button></div><div class="field"><label>الوحدة</label><input data-flower-unit maxlength="8" value="${esc(metric.unit||"")}" placeholder="°C"></div><div class="field"><label>دقة</label><select data-flower-precision>${[0,1,2,3].map(n=>`<option value="${n}" ${Number(metric.precision??1)===n?"selected":""}>${n}</option>`).join("")}</select></div><button type="button" class="iconbtn" data-remove-flower style="height:38px">×</button>`;document.getElementById("flowerMetricList").appendChild(row);}
let utPinPickerTarget=null,utPinPickerButton=null,utPinPickerIndex=0,utPinPickerFrame=0;
const utPinWheel=document.getElementById('virtualPinWheel'),utPinDialog=document.getElementById('virtualPinDialog');
const utPinOriginalParent=utPinDialog.parentElement;
function utAllProjectWidgets(project){
 const out=[],seen=new Set();
 for(const tab of (project?.tabs||[]))for(const widget of (tab.widgets||[])){if(widget&&!seen.has(widget)){seen.add(widget);out.push(widget);}}
 for(const widget of (project?.widgets||[])){if(widget&&!seen.has(widget)){seen.add(widget);out.push(widget);}}
 return out;
}
function utUsedVirtualPins(project,excludeId){
 const used=new Set();
 const add=value=>{if(value===null||value===undefined||String(value).trim()==='')return;const n=Number(value);if(Number.isInteger(n)&&n>=0&&n<=999)used.add(n);};
 for(const widget of utAllProjectWidgets(project)){
  if(excludeId&&String(widget.id)===String(excludeId))continue;
  add(widget.virtualNumber);
  if(widget.ledIndicatorEnabled)add(widget.ledVirtualNumber);
  for(const metric of (widget.metrics||[]))add(metric?.virtualNumber);
 }
 for(const metric of utProjectMetrics(project))add(metric.pin);
 return used;
}
function utVirtualPinOwners(project){
 const owners=new Map();
 const add=(value,name)=>{
  if(value===null||value===undefined||String(value).trim()==='')return;
  const pin=Number(String(value).replace(/^V/i,''));
  if(!Number.isInteger(pin)||pin<0||pin>999)return;
  const label=String(name||'مؤشر بدون اسم').trim();
  if(!owners.has(pin))owners.set(pin,new Set());
  owners.get(pin).add(label);
 };
 for(const widget of utAllProjectWidgets(project)){
  const name=widget.title||widget.name||widget.label||'مؤشر بدون اسم';
  // Multiple-value entries own their own labels: use the exact "اسم القيمة"
  // rather than the widget title (or its unnamed placeholder).
  const multiItems=Array.isArray(widget.utMultiValues?.items)?widget.utMultiValues.items:[];
  const multiPins=new Set();
  for(const item of multiItems){
   if(!item)continue;
   const raw=item.pin??item.virtualNumber;
   const pin=Number(String(raw??'').replace(/^V/i,''));
   if(raw!==null&&raw!==undefined&&String(raw).trim()!==''&&Number.isInteger(pin)&&pin>=0&&pin<=999){
    multiPins.add(pin);
    add(pin,String(item.label??item.name??'').trim()||('V'+pin));
   }
  }
  const mainPin=Number(String(widget.virtualNumber??'').replace(/^V/i,''));
  if(!(multiPins.has(mainPin)&&name==='مؤشر بدون اسم'))add(widget.virtualNumber,name);
  if(widget.ledIndicatorEnabled)add(widget.ledVirtualNumber,name);
  for(const m of widget.metrics||[])add(m?.virtualNumber,(m?.label||name));
  for(const row of widget.inputs||widget.gpioDefinitions||[])add(row?.virtualNumber,row?.name||name);
 }
 // Project-card advanced values: bind the pin to the exact "اسم القيمة"
 // stored in projectMetrics, not to an unrelated widget title.
 const cardMetrics=Array.isArray(project?.projectMetrics)?project.projectMetrics:utProjectMetrics(project);
 for(const m of cardMetrics){
  if(!m)continue;
  const label=String(m.name??m.label??'').trim()||'قيمة بدون اسم';
  add(m.pin,'بطاقة المشروع: '+label);
 }
 // Legacy single-value projects do not have a projectMetrics array yet.
 if(!cardMetrics.length && project?.projectValueName){
  add(project.projectValuePin??5,'بطاقة المشروع: '+String(project.projectValueName).trim());
 }
 // When a concrete value label exists, omit only the generic fallback name.
 for(const labels of owners.values()){
  if(labels.size>1)labels.delete('مؤشر بدون اسم');
 }
 return owners;
}
function utPinWheelSelected(){
 const index=Math.max(0,Math.min(1000,Math.round(utPinWheel.scrollTop/44)));
 utPinPickerIndex=index;
 const value=index===0?null:index-1;
 document.getElementById('virtualPinSelected').textContent=value===null?'بدون تحديد':'V'+value;
 for(const row of utPinWheel.querySelectorAll('.ut-pin-option.is-selected'))row.classList.remove('is-selected');
 const active=utPinWheel.children[index];if(active)active.classList.add('is-selected');
}
function utOpenPinPicker(button){
  const target=button.closest('.field,.led-pin-inline')?.querySelector('[data-virtual-pin-value]')||button.parentElement?.querySelector('[data-virtual-pin-value]');
 if(!target||target.disabled)return;
 utPinPickerTarget=target;utPinPickerButton=button;
 // The project editor may be opened from the projects grid without an active project tab.
 const projectEditorOpen=document.getElementById('projectEditor')?.open;
 const projectId=projectEditorOpen?document.getElementById('projectId')?.value:activeProjectId;
 const project=projects.find(item=>String(item.id)===String(projectId)||String(item.serverId)===String(projectId))||null;
 const used=utVirtualPinOwners(project);
 // Show unsaved project-card metric edits, including when opening the pin wheel
 // for another indicator before saving the design.
 if(projectEditorOpen){
  for(const metricRow of document.querySelectorAll('#projectExtraMetrics .ut-project-metric-row')){
   const input=metricRow.querySelector('[data-project-metric-pin]');
   const raw=String(input?.value??'').trim();
   if(!/^\d+$/.test(raw))continue;
   const pin=Number(raw);
   if(!Number.isInteger(pin)||pin<0||pin>999)continue;
   const name=metricRow.querySelector('[data-project-metric-name]')?.value.trim()||'قيمة جديدة';
   if(!used.has(pin))used.set(pin,new Set());
   used.get(pin).add('بطاقة المشروع: '+name);
  }
 }
 // Include currently edited widget bindings without mutating the saved model.
 if(widgetEditor.open && project){
  const name=document.getElementById('widgetTitle')?.value?.trim()||'المؤشر الجاري تعديله';
  const raw=String(document.getElementById('virtualNumber')?.value??'').trim().replace(/^V/i,'');
  if(/^\d+$/.test(raw)){
   const pin=Number(raw);
   if(pin>=0&&pin<=999){if(!used.has(pin))used.set(pin,new Set());used.get(pin).add(name);}
  }
 }
 // When editing multiple values, reflect unsaved "اسم القيمة" labels too.
 const multiForm=button.closest('.ut-multi-settings');
 if(multiForm){
  for(const entry of multiForm.querySelectorAll('.ut-multi-entry')){
   const raw=String(entry.querySelector('[data-virtual-pin-value]')?.value??'').trim().replace(/^V/i,'');
   if(!/^\d{1,3}$/.test(raw))continue;
   const pin=Number(raw);if(pin>999)continue;
   const label=entry.querySelector('input:not([type="hidden"])')?.value.trim()||('V'+pin);
   if(!used.has(pin))used.set(pin,new Set());
   used.get(pin).add(label);
  }
 }
 // Keep real owner labels and remove a fallback added by an unnamed widget.
 for(const labels of used.values()){
  if(labels.size>1)labels.delete('مؤشر بدون اسم');
 }
 const selected=target.value===''?0:Math.max(0,Math.min(999,Number(String(target.value).replace(/^V/i,''))))+1;
 const fragment=document.createDocumentFragment();
 const none=document.createElement('button');none.type='button';none.className='ut-pin-option';none.dataset.pinIndex='0';none.innerHTML='<span class="ut-pin-state">اختياري</span><span class="ut-pin-number">بدون تحديد</span><span class="ut-pin-owner"></span>';fragment.appendChild(none);
 for(let pin=0;pin<=999;pin++){
  const row=document.createElement('button');row.type='button';row.className='ut-pin-option';row.dataset.pinIndex=String(pin+1);
  row.innerHTML=`<span class="ut-pin-state ${used.has(pin)?'ut-pin-used':'ut-pin-free'}">${used.has(pin)?'مستخدم':'متاح'}</span><span class="ut-pin-number">V${pin}</span><span class="ut-pin-owner" dir="rtl">${used.has(pin)?[...used.get(pin)].map(esc).join('، '):''}</span>`;
  fragment.appendChild(row);
 }
 utPinWheel.replaceChildren(fragment);
 utPinPickerIndex=selected;
 document.getElementById('virtualPinSelected').textContent=selected===0?'بدون تحديد':'V'+(selected-1);
 // Stay in the SAME modal editor: closing and reopening widgetEditor triggers
 // Android/WebView history popstate and drops the unsaved form.
 if(!widgetEditor.open && !projectEditorOpen && !document.querySelector('.ut-multi-backdrop') && !document.getElementById('utInputAutomationDialog')?.open && !document.getElementById('utAutomationDialog')?.open && !document.getElementById('utRelayDialog')?.open)return;
 if(!utPinDialog.open){
  // The original chooser lives inside widgetEditor; it cannot render while
  // that parent dialog is closed, even if the child itself is modal.
  if(widgetEditor.open){if(utPinDialog.parentElement!==utPinOriginalParent)utPinOriginalParent.appendChild(utPinDialog);utPinDialog.show();}
  else {if(utPinDialog.parentElement!==document.body)document.body.appendChild(utPinDialog);utPinDialog.showModal();}
 }
 requestAnimationFrame(()=>{utPinWheel.scrollTop=selected*44;utPinWheelSelected();});
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-pin-picker]');
 if(!button)return;
 event.preventDefault();event.stopPropagation();utOpenPinPicker(button);
},true);
utPinWheel.addEventListener('scroll',()=>{
 if(utPinPickerFrame)return;
 utPinPickerFrame=requestAnimationFrame(()=>{utPinPickerFrame=0;utPinWheelSelected();});
},{passive:true});
// A fresh touch interrupts the browser's momentum immediately, so the user can stop the roulette near a target pin.
utPinWheel.addEventListener('pointerdown',()=>{
 const current=utPinWheel.scrollTop;
 utPinWheel.style.scrollBehavior='auto';
 utPinWheel.scrollTop=current;
},{passive:true});
utPinWheel.addEventListener('pointerup',()=>{requestAnimationFrame(()=>{utPinWheel.style.scrollBehavior='';});},{passive:true});
utPinWheel.addEventListener('pointercancel',()=>{utPinWheel.style.scrollBehavior='';},{passive:true});
utPinWheel.addEventListener('click',event=>{
 const row=event.target.closest('.ut-pin-option');if(!row)return;
 event.preventDefault();event.stopPropagation();
 // Choose the exact tapped item immediately: don't depend on an unfinished smooth-scroll animation.
 const index=Math.max(0,Math.min(1000,Number(row.dataset.pinIndex)||0));
 utPinWheel.style.scrollBehavior='auto';
 utPinWheel.scrollTop=index*44;
 utPinPickerIndex=index;
 utPinWheelSelected();
 requestAnimationFrame(()=>{utPinWheel.style.scrollBehavior='';});
});
function utClosePinPicker(){if(utPinDialog.open)utPinDialog.close();utPinPickerTarget=null;utPinPickerButton=null;}
document.getElementById('closeVirtualPin').addEventListener('click',utClosePinPicker);
document.getElementById('cancelVirtualPin').addEventListener('click',utClosePinPicker);
document.getElementById('confirmVirtualPin').addEventListener('click',event=>{
 event.preventDefault();event.stopPropagation();
 if(!utPinPickerTarget)return;
 // Resolve any inertial scrolling before reading the selected row.
 utPinWheel.style.scrollBehavior='auto';
 utPinWheel.scrollTop=Math.max(0,Math.min(1000,utPinPickerIndex))*44;
 const index=Math.max(0,Math.min(1000,utPinPickerIndex));
 const value=index===0?'':String(index-1);
 utPinPickerTarget.value=value;
 utPinPickerTarget.dispatchEvent(new Event('input',{bubbles:true}));
 utPinPickerTarget.dispatchEvent(new Event('change',{bubbles:true}));
 if(utPinPickerButton)utPinPickerButton.textContent=value===''?'بدون تحديد':'V'+value;
 utClosePinPicker();
 // The original modal editor stays open and retains every unsaved field.
});
utPinDialog.addEventListener('close',()=>{
 utPinPickerTarget=null;utPinPickerButton=null;
});
function readFlowerMetrics(){return [...document.querySelectorAll("#flowerMetricList .flower-metric-row")].map(row=>({label:row.querySelector("[data-flower-label]").value.trim(),virtualNumber:(row.querySelector("[data-flower-pin]").value.trim()===""?null:Number(row.querySelector("[data-flower-pin]").value)),unit:row.querySelector("[data-flower-unit]").value.trim(),precision:Number(row.querySelector("[data-flower-precision]").value)}));}
// Numeric Input: infer display decimals from the configured step, but allow manual override.
function utStepPrecision(raw){
 const value=String(raw??'').trim().replace(',','.');
 if(!value||!Number.isFinite(Number(value))||Number(value)<=0)return null;
 const match=value.match(/^(?:\d+\.?\d*|\.\d+)(?:e([+-]?\d+))?$/i);
 if(!match)return null;
 const [mantissa,exponentRaw]=value.toLowerCase().split('e');
 const decimals=(mantissa.split('.')[1]||'').length;
 return Math.max(0,Math.min(6,decimals-(Number(exponentRaw)||0)));
}
document.getElementById('numericStep').addEventListener('input',event=>{
 const count=utStepPrecision(event.target.value);if(count!==null)document.getElementById('numericPrecision').value=String(count);
});
document.getElementById("addFlowerMetric").addEventListener("click",()=>{if(document.querySelectorAll("#flowerMetricList .flower-metric-row").length>=8){showToast("يمكن إضافة 8 قيم كحد أقصى");return;}flowerMetricRow({virtualNumber:null});updateFlowerRangeLabels();});
document.getElementById("flowerMetricList").addEventListener("click",e=>{if(e.target.closest("[data-remove-flower]")){e.target.closest(".flower-metric-row").remove();updateFlowerRangeLabels();}});
function updateFlowerRangeLabels(){
 const fields=[['flowerPetalSize','flowerPetalSizeValue','%'],['flowerDistance','flowerDistanceValue','%'],['flowerCoreSize','flowerCoreSizeValue','%'],['flowerValueSize','flowerValueSizeValue','px']];
 fields.forEach(([inputId,outputId,suffix])=>{const input=document.getElementById(inputId),out=document.getElementById(outputId);if(input&&out)out.textContent=(input.value||'0')+suffix;});
}
['flowerPetalSize','flowerDistance','flowerCoreSize','flowerValueSize'].forEach(id=>{const el=document.getElementById(id);if(el){el.addEventListener('input',updateFlowerRangeLabels);el.addEventListener('change',updateFlowerRangeLabels);}});
// Compact unified settings row: reuse the existing controls and their saved values.
var utWidgetRows=null;
function utInitWidgetRows(){if(utWidgetRows)return;utWidgetRows={source:document.getElementById('dataSource').closest('.field'),pin:document.getElementById('virtualNumberPicker').closest('.field'),valueUnit:document.getElementById('unit').closest('.field'),valuePrecision:document.getElementById('precision').closest('.field'),gaugeUnit:document.getElementById('gaugeUnit').closest('.field'),gaugePrecision:document.getElementById('gaugePrecision').closest('.field'),numericPrecision:document.getElementById('numericPrecision').closest('.field'),numericUnit:document.getElementById('utNumericUnitField')};}
function utSetWidgetRowType(type){
  utInitWidgetRows();
  const row=document.getElementById('utWidgetDataControls');
  const slots=['utWidgetSourceSlot','utWidgetPinSlot','utWidgetUnitSlot','utWidgetPrecisionSlot'].map(id=>document.getElementById(id));
  const unit=type==='value'?utWidgetRows.valueUnit:['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(type)?utWidgetRows.gaugeUnit:type==='numericInput'?utWidgetRows.numericUnit:null;
  const precision=type==='value'?utWidgetRows.valuePrecision:['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(type)?utWidgetRows.gaugePrecision:type==='numericInput'?utWidgetRows.numericPrecision:null;
  // All original controls remain in the document (even when temporarily hidden), preserving their IDs and event handlers.
  let inactive=document.getElementById('utWidgetInactiveFields');
  if(!inactive){inactive=document.createElement('div');inactive.id='utWidgetInactiveFields';inactive.hidden=true;row.after(inactive);}
  for(const key of ['valueUnit','valuePrecision','gaugeUnit','gaugePrecision','numericPrecision','numericUnit'])inactive.append(utWidgetRows[key]);
  slots[0].append(utWidgetRows.source);
  slots[1].append(utWidgetRows.pin);
  if(unit)slots[2].append(unit);
  if(precision)slots[3].append(precision);
  const system=type==='system';
  row.hidden=system;
  utWidgetRows.source.hidden=system;
  utWidgetRows.pin.hidden=system||type==='flower';
  slots[1].hidden=system||type==='flower';
  slots[2].hidden=!unit;
  slots[3].hidden=!precision;
  row.classList.toggle('ut-widget-data-two',!unit&&!precision);
  row.classList.toggle('ut-widget-data-three',!unit&&!!precision);
  if(precision)utMakeUltraPrecision(precision.querySelector('select'));
}
// Brand the decimal choices without replacing their original select or changing the stored precision.
var utPrecisionPopup=null;
function utClosePrecisionPopup(){
 if(!utPrecisionPopup)return;
 utPrecisionPopup.menu.remove();
 utPrecisionPopup.trigger.setAttribute('aria-expanded','false');
 utPrecisionPopup=null;
}
function utMakeUltraPrecision(select){
 if(!select||select.dataset.ultraChoices==='1')return;
 select.dataset.ultraChoices='1';
 const host=document.createElement('div');host.className='ut-precision-picker';
 select.parentNode.insertBefore(host,select);host.appendChild(select);
 select.classList.add('ut-precision-native');select.tabIndex=-1;
 const button=document.createElement('button');button.type='button';button.className='ut-precision-trigger';button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');
 host.appendChild(button);
 const refresh=()=>{const opt=select.selectedOptions[0];button.textContent=(opt?.textContent||'0').trim();};
 select.addEventListener('change',refresh);refresh();
 // The original editor may set select.value programmatically when opening another widget.
 button.addEventListener('click',()=>{
  if(utPrecisionPopup?.trigger===button){utClosePrecisionPopup();return;}
  utClosePrecisionPopup();refresh();
  const menu=document.createElement('div');menu.className='ut-precision-popup';menu.setAttribute('role','listbox');
  for(const option of select.options){
   const item=document.createElement('button');item.type='button';item.className='ut-precision-option';item.setAttribute('role','option');
   item.setAttribute('aria-selected',String(option.value===select.value));
   item.textContent=option.textContent.trim();
   if(option.value===select.value)item.classList.add('selected');
   item.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));utClosePrecisionPopup();button.focus();});
   menu.appendChild(item);
  }
  // A native modal dialog occupies the browser top layer. A popup appended to
  // document.body sits BEHIND it and cannot receive pointer events.
  const dialog=button.closest('dialog');
  (dialog||document.body).appendChild(menu);
  const rect=button.getBoundingClientRect();const margin=8;
  const width=Math.min(Math.max(rect.width,116),window.innerWidth-2*margin);
  menu.style.width=width+'px';menu.style.left=Math.max(margin,Math.min(rect.left,window.innerWidth-width-margin))+'px';
  const roomBelow=window.innerHeight-rect.bottom-margin,roomAbove=rect.top-margin;
  const opensUp=roomBelow<Math.min(230,menu.scrollHeight)&&roomAbove>roomBelow;
  menu.style.maxHeight=Math.max(65,Math.min(270,(opensUp?roomAbove:roomBelow)-6))+'px';
  menu.style.top=(opensUp?Math.max(margin,rect.top-menu.getBoundingClientRect().height-5):rect.bottom+5)+'px';
  utPrecisionPopup={trigger:button,menu};button.setAttribute('aria-expanded','true');
 });
}
document.addEventListener('pointerdown',e=>{if(utPrecisionPopup&&!utPrecisionPopup.menu.contains(e.target)&&!utPrecisionPopup.trigger.contains(e.target))utClosePrecisionPopup();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')utClosePrecisionPopup();});
window.addEventListener('resize',utClosePrecisionPopup);
document.getElementById('widgetEditor')?.addEventListener('close',utClosePrecisionPopup);
document.addEventListener('scroll',e=>{if(utPrecisionPopup&&!utPrecisionPopup.menu.contains(e.target))utClosePrecisionPopup();},true);

function utMenuOptions(w){
 return (Array.isArray(w?.menuOptions)?w.menuOptions:[]).filter(v=>typeof v==='string').slice(0,32);
}
function utDropdownEditorRow(name=''){
 const list=document.getElementById('utDropdownOptions');if(list.children.length>=32){showToast('الحد الأقصى 32 خيارًا');return;}
 const row=document.createElement('div');row.className='ut-menu-editor-row';
 const index=document.createElement('span');index.className='ut-menu-editor-index';
 const field=document.createElement('input');field.type='text';field.maxLength=60;field.placeholder='اسم الخيار';field.value=String(name||'');field.setAttribute('aria-label','اسم الخيار');
 const up=document.createElement('button');up.type='button';up.textContent='↑';up.setAttribute('aria-label','تحريك الخيار للأعلى');
 const down=document.createElement('button');down.type='button';down.textContent='↓';down.setAttribute('aria-label','تحريك الخيار للأسفل');
 up.onclick=()=>{const prev=row.previousElementSibling;if(prev){list.insertBefore(row,prev);utMenuRenumber();}};
 down.onclick=()=>{const next=row.nextElementSibling;if(next){list.insertBefore(next,row);utMenuRenumber();}};
 const del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','حذف الخيار');
 del.onclick=()=>{row.remove();utMenuRenumber();};
 row.append(index,field,up,down,del);list.append(row);utMenuRenumber();
}
function utMenuRenumber(){document.querySelectorAll('#utDropdownOptions .ut-menu-editor-index').forEach((el,i)=>el.textContent=String(i+1));}
function utLoadMenuEditor(options){const list=document.getElementById('utDropdownOptions');list.replaceChildren();const a=options?.length?options:['الخيار الأول','الخيار الثاني'];a.forEach(name=>utDropdownEditorRow(name));}
document.getElementById('utDropdownAddOption').addEventListener('click',()=>utDropdownEditorRow());
function utReadMenuEditor(){return [...document.querySelectorAll('#utDropdownOptions .ut-menu-editor-row input')].map(e=>e.value.trim());}
function utRestoreTerminalSettings(w,type){
if(type==="terminal"){const theme=["black","ultra","ocean","graphite"].includes(w.terminalTheme)?w.terminalTheme:"black";document.querySelector(`input[name="utTerminalTheme"][value="${theme}"]`).checked=true;document.getElementById('utTerminalOpaque').checked=w.terminalOpaque===true;}
}
function utRestoreFlowerSettings(w,type){
if(type==="flower"){document.getElementById("flowerMetricList").innerHTML="";(w.metrics||[]).forEach(m=>flowerMetricRow(m));document.getElementById("flowerInterval").value=String(w.interval||5);document.getElementById("flowerPetalSize").value=String(flowerNum(w.flowerPetalSize,22,5,60));document.getElementById("flowerDistance").value=String(flowerNum(w.flowerDistance,35,0,70));document.getElementById("flowerCoreSize").value=String(flowerNum(w.flowerCoreSize,19,5,45));document.getElementById("flowerValueSize").value=String(flowerNum(w.flowerValueSize,14,6,48));document.getElementById("flowerCoreTextSize").value=String(flowerNum(w.flowerCoreTextSize,12,6,36));document.getElementById("flowerNameSize").value=String(flowerNum(w.flowerNameSize,11,6,32));document.getElementById("flowerHardwareStatusEnabled").checked=w.flowerHardwareStatusEnabled===true;updateFlowerRangeLabels();}
}
function utRestoreInputsSettings(w,type){
if(type==="button"){document.getElementById("onLabel").value=w.onLabel||"ON";document.getElementById("offLabel").value=w.offLabel||"OFF";document.getElementById("buttonMode").value=w.buttonMode||"switch";document.getElementById("onColor").value=w.onColor||"#25c28a";document.getElementById("offColor").value=w.offColor||"#596579";document.getElementById("onFontSize").value=String(w.onFontSize||35);document.getElementById("offFontSize").value=String(w.offFontSize||35);}else if(type==="numericInput"){document.getElementById("numericMin").value=String(w.minValue??0);document.getElementById("numericMax").value=String(w.maxValue??100);document.getElementById("numericStep").value=String(w.step??1);document.getElementById("numericPrecision").value=String(w.precision??0);document.getElementById("numericUnit").value=String(w.unit??"");document.getElementById("numericInitial").value=String(Number.isFinite(Number(w.value))?w.value:(w.initialValue??0));}else if(type==="dropdown"){utLoadMenuEditor(utMenuOptions(w));}else if(type==="textInput"){document.getElementById("textInputPlaceholder").value=w.placeholder??"أدخل نص هنا";document.getElementById("textInputMaxLength").value=String(w.maxLength||120);document.getElementById("textInputInitial").value=String(w.value??w.initialValue??"");}
}
function utRestoreGaugeSettings(w,type){

 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(type)){document.getElementById("gaugeMin").value=String(w.minValue??0);document.getElementById("gaugeMax").value=String(w.maxValue??100);document.getElementById("gaugeUnit").value=w.unit||"";document.getElementById("gaugePrecision").value=String(w.precision??1);document.getElementById("gaugeColor").value=w.gaugeColor||"#35d0ba";document.getElementById("gaugeFontSize").value=String(w.gaugeFontSize??20);document.getElementById("gaugeColorMode").value=w.gaugeColorMode||"single";document.getElementById("gaugeLowColor").value=w.gaugeLowColor||"#79b8a9";document.getElementById("gaugeMidColor").value=w.gaugeMidColor||"#c6a17e";document.getElementById("gaugeHighColor").value=w.gaugeHighColor||"#bb857c";document.getElementById("gaugeMultiColors").hidden=document.getElementById("gaugeColorMode").value!=="multi";document.getElementById("gaugeInterval").value=String(w.interval??5);}else if(type==="value"){document.getElementById("unit").value=w.unit||"";document.getElementById("precision").value=String(w.precision??1);document.getElementById("valueFontSize").value=String(w.valueFontSize??35);document.getElementById("interval").value=String(w.interval??5);document.getElementById('valueTextPosition').value=['top-left','top-center','top-right','middle-left','middle-center','middle-right','bottom-left','bottom-center','bottom-right'].includes(w.valueTextPosition)?w.valueTextPosition:'middle-center';document.getElementById('valueImageEnabled').checked=w.valueImageEnabled===true;document.getElementById('valueImageUrl').value=w.valueImageUrl||'';document.getElementById('valueImageFit').value=['contain','cover','fill'].includes(w.valueImageFit)?w.valueImageFit:'contain';document.getElementById('valueImagePosition').value=['center','top','bottom','left','right'].includes(w.valueImagePosition)?w.valueImagePosition:'center';utSyncValueImageControls();document.getElementById("valueLedEnabled").checked=!!w.ledIndicatorEnabled;document.getElementById("valueLedPin").value=w.ledVirtualNumber===null||w.ledVirtualNumber===undefined?"":String(w.ledVirtualNumber);utSyncPinButton("virtualNumber");utSyncPinButton("valueLedPin");}
}
function utSaveSystemWidget(ctx){
const {p,id,old,type,titleValue}=ctx;
 if(type==='system'){
  const key=Object.prototype.hasOwnProperty.call(utSystemNames,utSystemMetricSelected)?utSystemMetricSelected:'wifi';
  const existing=p.widgets.find(w=>w.id===id);
  const item={id:id||('sys-'+Date.now().toString(36)),type:'system',systemMetric:key,
    title:titleValue||utSystemNames[key],virtualNumber:null,slot:existing?.slot??0,
    dataSource:'ultra',utWidgetValueScale:document.getElementById('utWidgetValueScale').value,
    utWidgetTextScale:document.getElementById('utWidgetTextScale').value};
  if(!existing){const busy=new Set(p.widgets.map(w=>Number(w.slot)||0));while(busy.has(item.slot))item.slot++;}
  preserveGridGeometry(item,existing,p);
  if(existing){item.ultraHidden=existing.ultraHidden;item.ultraColor=existing.ultraColor;p.widgets=p.widgets.map(w=>w.id===id?item:w);}
  else p.widgets.push(item);
  save();widgetEditor.close();render();return;
 }

}
function utSaveValueWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 const valueImageEnabled=document.getElementById('valueImageEnabled').checked;
 const valueImageRaw=document.getElementById('valueImageUrl').value.trim();
 const valueImageUrl=valueImageEnabled?utValueImageUrl(valueImageRaw):valueImageRaw;
 if(valueImageEnabled&&(!valueImageRaw||!valueImageUrl)){
  showToast('أدخل رابط صورة مباشر وصحيح عبر HTTPS');document.getElementById('valueImageUrl').focus();return;
 }
 const ledEnabled=document.getElementById("valueLedEnabled").checked;
 const ledPinRaw=document.getElementById("valueLedPin").value.trim();
 if(ledEnabled&&ledPinRaw!==""&&(!/^\d{1,3}$/.test(ledPinRaw)||Number(ledPinRaw)>999)){showToast("رقم Virtual Pin لمؤشر LED غير صالح؛ اختر رقماً من 0 إلى 999 أو بدون تحديد.");document.getElementById("valueLedPin").focus();return;}
 const interval=Math.max(2,Math.min(86400,Number(document.getElementById("interval").value)||5));
 const valueFontSize=Math.max(12,Math.min(48,Number(document.getElementById("valueFontSize").value)||35));const item={id:id||("w"+Date.now()),type:"value",slot:targetSlot,title:titleValue,token,virtualNumber,unit:document.getElementById("unit").value.trim(),precision:Math.max(0,Math.min(10,Number(document.getElementById("precision").value)||0)),valueFontSize,interval,value:old?.value??"—",connected:old?.connected??null,valueImageEnabled,valueImageUrl,valueImageFit:document.getElementById('valueImageFit').value,valueImagePosition:document.getElementById('valueImagePosition').value,valueTextPosition:document.getElementById('valueTextPosition').value,ledIndicatorEnabled:ledEnabled,ledVirtualNumber:ledEnabled&&ledPinRaw!==""?Number(ledPinRaw):null,ledState:ledEnabled&&old?.ledIndicatorEnabled&&Number(old?.ledVirtualNumber)===Number(ledPinRaw)?(old?.ledState??null):null,updated:old?.updated??"بانتظار القراءة"};
 Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);
 save();widgetEditor.close();render();

}
function utSaveButtonWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==="button"){const item={id:id||("b"+Date.now()),type:"button",slot:targetSlot,title:titleValue,token,virtualNumber,controlTarget:gpioControl?'gpio':'virtual',gpioNumber:gpioControl?gpioNumber:null,gpioActiveLow:gpioControl&&document.getElementById('utButtonActiveLow').value==='1',onLabel:document.getElementById("onLabel").value.trim()||"ON",offLabel:document.getElementById("offLabel").value.trim()||"OFF",buttonMode:document.getElementById("buttonMode").value,onColor:document.getElementById("onColor").value,offColor:document.getElementById("offColor").value,onFontSize:Math.max(10,Math.min(48,Number(document.getElementById("onFontSize").value)||35)),offFontSize:Math.max(10,Math.min(48,Number(document.getElementById("onFontSize").value)||35)),buttonFontSize:Math.max(10,Math.min(48,Number(document.getElementById("onFontSize").value)||35)),buttonState:old?.buttonState??false,updated:old?.updated??"جاهز للتحكم"};Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);save();widgetEditor.close();render();return;}

}
function utSaveNumericInputWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==="numericInput"){const readDecimal=(id,fallback)=>{const raw=String(document.getElementById(id).value??"").trim().replace(/\s/g,"").replace(",",".");return raw===""?fallback:Number(raw);};const minValue=readDecimal("numericMin",0),maxValue=readDecimal("numericMax",100),step=readDecimal("numericStep",0.1),precision=Math.max(0,Math.min(6,Number(document.getElementById("numericPrecision").value)||0));let initialValue=readDecimal("numericInitial",0);if(!Number.isFinite(minValue)||!Number.isFinite(maxValue)||maxValue<minValue||!Number.isFinite(step)||step<=0||!Number.isFinite(initialValue)){showToast("تحقق من الحد الأدنى والأعلى ومقدار التغيير والقيمة الابتدائية");return;}initialValue=Number(Math.min(maxValue,Math.max(minValue,initialValue)).toFixed(precision));const current=old&&Number.isFinite(Number(old.value))?Number(old.value):initialValue;const item={id:id||("ni"+Date.now()),type:"numericInput",slot:targetSlot,title:titleValue,token,virtualNumber,minValue,maxValue,step,precision,initialValue,value:Number(Math.min(maxValue,Math.max(minValue,current)).toFixed(precision)),unit:document.getElementById("numericUnit").value.trim().slice(0,12),interval:10,updated:old?.updated??"جاهز للإدخال"};Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);save();widgetEditor.close();render();return;}

}
function utSaveTextInputWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==="textInput"){const maxLength=Math.max(1,Math.min(512,parseInt(document.getElementById("textInputMaxLength").value,10)||120)),placeholder=(document.getElementById("textInputPlaceholder").value.trim()||"أدخل نص هنا").slice(0,80),initialValue=document.getElementById("textInputInitial").value.slice(0,maxLength),current=String(old?.value??initialValue).slice(0,maxLength);const item={id:id||("ti"+Date.now()),type:"textInput",slot:targetSlot,title:titleValue,token,virtualNumber,placeholder,maxLength,initialValue,value:current,updated:old?.updated??"جاهز للإدخال"};Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);save();widgetEditor.close();render();return;}

}
function utSaveDropdownWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==='dropdown'){
  const names=utReadMenuEditor();
  if(!names.length||names.some(n=>!n)){showToast('أضف خيارًا واحدًا على الأقل، وأدخل اسمًا لكل خيار');return;}
  if(virtualNumber===null){showToast('اختر Virtual Pin للقائمة المنسدلة');return;}
  const previousIndex=Number(old?.value);
  const previousName=Number.isInteger(previousIndex)&&previousIndex>=1?utMenuOptions(old)[previousIndex-1]:null;
  const selected=previousName?names.indexOf(previousName)+1:0;
  const item={id:id||('menu'+Date.now()),type:'dropdown',slot:targetSlot,title:titleValue||'قائمة منسدلة',token,virtualNumber,menuOptions:names,value:selected||null,updated:old?.updated??'جاهز للاختيار'};
  Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);
  if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));
  if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id];}else p.widgets.push(item);
  save();widgetEditor.close();render();return;
 }

}
function utSaveTerminalWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==="terminal"){const terminalTheme=document.querySelector('input[name="utTerminalTheme"]:checked')?.value||"black";const item={id:id||("term"+Date.now()),type:"terminal",terminalTheme,terminalOpaque:document.getElementById('utTerminalOpaque').checked,slot:targetSlot,title:titleValue,token,virtualNumber,terminalLines:Array.isArray(old?.terminalLines)?old.terminalLines:[],lastRemoteValue:old?.lastRemoteValue??null,connected:old?.connected??null,updated:old?.updated??"Terminal ready"};Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);save();widgetEditor.close();render();return;}

}
function utSaveGaugeWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(type)){
  const minRaw=document.getElementById("gaugeMin").value.trim(),maxRaw=document.getElementById("gaugeMax").value.trim(),minValue=minRaw===""?(type==="temperatureDial"?-20:0):Number(minRaw),maxValue=maxRaw===""?(type==="temperatureDial"?60:100):Number(maxRaw),gaugeFontSize=Math.max(12,Math.min(46,Number(document.getElementById("gaugeFontSize").value)||20)),gaugeColorMode=document.getElementById("gaugeColorMode").value,precision=Math.max(0,Math.min(3,Number(document.getElementById("gaugePrecision").value)||0)),interval=Math.max(2,Math.min(86400,Number(document.getElementById("gaugeInterval").value)||5));
  if(!Number.isFinite(minValue)||!Number.isFinite(maxValue)||maxValue<=minValue){showToast("يجب أن تكون قيمة Max أكبر من Min");return;}
  const remote=old&&Number.isFinite(Number(old.value))?Number(old.value):minValue,item={id:id||("gauge"+Date.now()),type,slot:targetSlot,title:titleValue,token,virtualNumber,minValue,maxValue,precision,unit:document.getElementById("gaugeUnit").value.trim(),gaugeColor:document.getElementById("gaugeColor").value,gaugeFontSize,gaugeColorMode,gaugeLowColor:document.getElementById("gaugeLowColor").value,gaugeMidColor:document.getElementById("gaugeMidColor").value,gaugeHighColor:document.getElementById("gaugeHighColor").value,interval,value:remote,connected:old?.connected??null,updated:old?.updated??"بانتظار القراءة"};
  Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);save();widgetEditor.close();render();return;
 }

}
function utSaveFlowerWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==="flower"){const metrics=readFlowerMetrics().slice(0,8).map((m,i)=>({...m,label:m.label||`قيمة ${i+1}`}));if(metrics.some(m=>(m.virtualNumber!==null&&(!Number.isInteger(m.virtualNumber)||m.virtualNumber<0||m.virtualNumber>999)))){showToast("رقم Virtual Pin غير صالح؛ اختر رقماً من 0 إلى 999 أو بدون تحديد.");return;}const interval=Math.max(2,Math.min(86400,Number(document.getElementById("flowerInterval").value)||5));const oldMetrics=old?.metrics||[];const normalized=metrics.map(m=>({...m,value:oldMetrics.find(x=>Number(x.virtualNumber)===Number(m.virtualNumber))?.value??"—"}));const item={id:id||("flower"+Date.now()),type:"flower",slot:targetSlot,title:titleValue,token,virtualNumber:normalized[0]?.virtualNumber??null,metrics:normalized,interval,connected:old?.connected??null,updated:old?.updated??"بانتظار القراءة",flowerOpen:old?.flowerOpen??false,flowerPetalSize:flowerNum(document.getElementById("flowerPetalSize").value,22,5,60),flowerDistance:flowerNum(document.getElementById("flowerDistance").value,35,0,70),flowerCoreSize:flowerNum(document.getElementById("flowerCoreSize").value,19,5,45),flowerValueSize:flowerNum(document.getElementById("flowerValueSize").value,14,6,48),flowerCoreTextSize:flowerNum(document.getElementById("flowerCoreTextSize").value,12,6,36),flowerNameSize:flowerNum(document.getElementById("flowerNameSize").value,11,6,32),flowerHardwareStatusEnabled:document.getElementById("flowerHardwareStatusEnabled").checked,flowerHardwareConnected:old?.flowerHardwareConnected??null};Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);save();widgetEditor.close();render();return;}

}
/* ULTRA TECH automation widget editor routing.
   Shared permission checks, tab state and project persistence remain in core. */
(function(global){
  'use strict';
  var handlers=Object.create(null);
  var defaults={
    inputAutomation: function(w){return global.utInputAutomationOpen(w.id);},
    gpioDefinition: function(w){return global.utGPIOOpenWidget(w.id);},
    aiAutomation: function(w){return global.utAIOpenDialog(w.id);},
    advancedAutomation: function(){return global.utAdvancedOpenEditor?.();},
    relayAutomation: function(w){return global.utRelayOpenDialog(w.id);},
    automation: function(){return global.utAutomationOpenDialog();}
  };
  Object.keys(defaults).forEach(function(type){handlers[type]=defaults[type];});
  global.UTAutomationEditors=Object.freeze({
    has: function(type){return Object.prototype.hasOwnProperty.call(handlers,type);},
    open: function(widget){
      if(!widget||!Object.prototype.hasOwnProperty.call(handlers,widget.type))return false;
      handlers[widget.type](widget);
      return true;
    },
    register: function(type,handler){
      if(!Object.prototype.hasOwnProperty.call(defaults,type)||typeof handler!=='function')throw new TypeError('Invalid automation editor');
      handlers[type]=handler;
    }
  });
})(window);
function setWidgetEditorType(type){
 const isSystem=type==="system",isButton=type==="button",isNumeric=type==="numericInput",isText=type==="textInput",isDropdown=type==="dropdown",isTerminal=type==="terminal",isFlower=type==="flower",isGauge=["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(type),isValue=type==="value";
 document.getElementById("widgetType").value=type;

 const valueDefault=document.querySelector('#utWidgetValueScale option[value=""]');
 if(valueDefault)valueDefault.textContent=isButton?"افتراضي (70% للـButton)":"افتراضي (متوسط)";
 document.getElementById('utSystemFields').hidden=!isSystem;
 document.getElementById('dataSource').parentElement.hidden=isSystem;
 for(const choice of document.querySelectorAll('[data-target-choice]')){
  const selected=choice.dataset.targetChoice===document.getElementById('utButtonTarget').value;
  choice.classList.toggle('active',selected);choice.setAttribute('aria-pressed',String(selected));
 }

 document.getElementById("valueFields").hidden=!isValue;
 document.getElementById("flowerFields").hidden=!isFlower;
 document.getElementById("gaugeFields").hidden=!isGauge;
 document.getElementById("buttonFields").hidden=!isButton;
 document.getElementById("numericInputFields").hidden=!isNumeric;
 document.getElementById("textInputFields").hidden=!isText;
 document.getElementById("dropdownFields").hidden=!isDropdown;
 document.getElementById("utTerminalThemeFields").hidden=!isTerminal;
 if(isText){document.getElementById("textInputFields").removeAttribute('hidden');}
 document.getElementById("widgetModalTitle").textContent=isSystem?"إضافة معلومات النظام":isButton?"إضافة زر تحكم":isNumeric?"إضافة Numeric Input":isText?"إضافة Text Input":isDropdown?"إضافة قائمة منسدلة":isTerminal?"إضافة Terminal":isFlower?"إعداد المؤشر الزهري":isGauge?(type==="gauge"?"إضافة Gauge":type==="donutGauge"?"إضافة Donut Gauge":type==="donutGaugeAlt"?"إضافة Donut Gauge Glow":"إضافة Water Ring"):"إضافة مؤشر Value";
 // Only the shared identity fields are required for every widget type.
 document.getElementById("title").required=false;
 document.getElementById("token").required=!isSystem;
 document.getElementById("virtualNumber").required=false;
 document.getElementById("virtualNumber").parentElement.hidden=isSystem || isFlower;
 document.getElementById('utButtonTargetField').hidden=!isButton || document.getElementById('dataSource').value==='other';
 document.getElementById('utButtonGPIOField').hidden=!isButton || document.getElementById('dataSource').value==='other' || document.getElementById('utButtonTarget').value!=='gpio';
 utSetWidgetRowType(type);
 document.getElementById("unit").required=false;
 document.getElementById("precision").required=isValue;
 document.getElementById("valueFontSize").required=isValue;
 document.getElementById("interval").required=false;
 syncValueLedControls();
}
function syncValueLedControls(){
 const enabled=document.getElementById("valueLedEnabled").checked;
 const pinInput=document.getElementById("valueLedPin");
 pinInput.disabled=!enabled;
 pinInput.required=false;
 const picker=pinInput.parentElement?.querySelector("[data-pin-picker]");
 if(picker)picker.disabled=!enabled;
}
document.getElementById("valueLedEnabled").addEventListener("change",syncValueLedControls);
let utValuePreviewTimer=0;
function utSyncValueImagePreview(){
 const preview=document.getElementById('valueImagePreview');
 const status=document.getElementById('valueImagePreviewStatus');
 const enabled=document.getElementById('valueImageEnabled').checked;
 const raw=document.getElementById('valueImageUrl').value.trim();
 preview.hidden=true;preview.removeAttribute('src');status.hidden=true;status.textContent='';
 if(!enabled||!raw)return;
 const url=utValueImageUrl(raw);
 if(!url){status.textContent='الرابط غير صالح أو غير آمن. استخدم HTTPS وصورة مباشرة.';status.hidden=false;return;}
 status.textContent='جارٍ فحص الصورة…';status.hidden=false;
 preview.style.objectFit=document.getElementById('valueImageFit').value;preview.style.objectPosition=document.getElementById('valueImagePosition').value;
 preview.onload=()=>{preview.hidden=false;status.hidden=true;};
 preview.onerror=()=>{preview.hidden=true;status.textContent='لم تُحمّل الصورة. تأكد أن الرابط مباشر ومتاح دون تسجيل دخول.';status.hidden=false;};
 preview.src=url;
}
function utSyncValueImageControls(){
 const enabled=document.getElementById('valueImageEnabled').checked;
 document.getElementById('valueImageUrlField').hidden=!enabled;
 document.getElementById('valueImageUrl').disabled=!enabled;
 document.getElementById('valueImageFit').disabled=!enabled;
 document.getElementById('valueImagePosition').disabled=!enabled;
 clearTimeout(utValuePreviewTimer);
 utValuePreviewTimer=setTimeout(utSyncValueImagePreview,150);
}
document.getElementById('valueImageEnabled').addEventListener('change',utSyncValueImageControls);
document.getElementById('valueImageUrl').addEventListener('input',()=>{clearTimeout(utValuePreviewTimer);utValuePreviewTimer=setTimeout(utSyncValueImagePreview,500);});
['valueImageFit','valueImagePosition'].forEach(id=>document.getElementById(id).addEventListener('change',utSyncValueImagePreview));
function widgetRowCapacity(p,row){return Math.max(1,Math.min(6,parseInt(p.rowColumns?.[row],10)||Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3))));}
function widgetRowStart(p,row){let start=0;for(let r=0;r<row;r++)start+=widgetRowCapacity(p,r);return start;}
function widgetRowForSlot(p,slot){let start=0;for(let row=0;row<9;row++){const cap=widgetRowCapacity(p,row);if(slot>=start&&slot<start+cap)return row;start+=cap;}return 8;}
function utWidgetSourceFields(w=null){
 const selection=document.getElementById('dataSource');
 selection.value=w?.dataSource==='other'?'other':'ultra';
 document.getElementById('externalDomain').value=w?.externalDomain||'https://ultratech-iot.com';
 document.getElementById('externalToken').value=w?.externalToken||'';
 utUpdateSourceFields();
}
function utUpdateSourceFields(){
 const external=document.getElementById('dataSource').value==='other';
 document.getElementById('externalDomainField').hidden=!external;
 document.getElementById('externalTokenField').hidden=!external;
 document.getElementById('externalDomain').required=false;
 document.getElementById('externalToken').required=false;
 document.getElementById('token').required=false;
}
function utSyncPinButton(inputId){
 const input=document.getElementById(inputId),button=input?.parentElement?.querySelector('[data-pin-picker]');
 if(button)button.textContent=!input.value?'بدون تحديد':'V'+input.value;
}
document.getElementById('dataSource').addEventListener('change',()=>{
  if(document.getElementById('dataSource').value==='other'&&!document.getElementById('externalDomain').value.trim())
    document.getElementById('externalDomain').value='https://ultratech-iot.com';
  utUpdateSourceFields();
  if(document.getElementById('widgetType').value==='button')setWidgetEditorType('button');
});
document.getElementById('utButtonTargetCards').addEventListener('click',event=>{
 const choice=event.target.closest('[data-target-choice]');if(!choice)return;
 const selector=document.getElementById('utButtonTarget');selector.value=choice.dataset.targetChoice;
 selector.dispatchEvent(new Event('change',{bubbles:true}));
});
document.getElementById('utButtonTarget').addEventListener('change',()=>{
 if(document.getElementById('widgetType').value==='button')setWidgetEditorType('button');
});
let utSystemMetricSelected="wifi";
function openNewWidget(type="value"){widgetForm.reset();document.querySelector('input[name="utTerminalTheme"][value="black"]').checked=true;document.getElementById('utTerminalOpaque').checked=false;document.getElementById('utButtonTarget').value='virtual';document.getElementById('utButtonGpio').value='5';document.getElementById('utButtonActiveLow').value='0';document.getElementById("utWidgetValueScale").value="";document.getElementById("utWidgetTextScale").value="";document.getElementById("widgetId").value="";document.getElementById("precision").value="1";document.getElementById("valueFontSize").value="35";document.getElementById("interval").value="5";document.getElementById("virtualNumber").value="";document.getElementById("token").value=(projects.find(p=>String(p.id)===String(activeProjectId))?.token||"");document.getElementById("onLabel").value="ON";document.getElementById("offLabel").value="OFF";document.getElementById("buttonMode").value="switch";document.getElementById("onColor").value="#25c28a";document.getElementById("offColor").value="#596579";document.getElementById("onFontSize").value="35";document.getElementById("offFontSize").value="35";document.getElementById("numericMin").value="0";document.getElementById("numericMax").value="100";document.getElementById("numericStep").value="0.1";document.getElementById("numericPrecision").value="1";document.getElementById("numericUnit").value="";document.getElementById("numericInitial").value="0";document.getElementById("textInputPlaceholder").value="أدخل نص هنا";document.getElementById("textInputMaxLength").value="120";document.getElementById("textInputInitial").value="";document.getElementById("gaugeMin").value=type==="temperatureDial"?"-20":"0";document.getElementById("gaugeMax").value=type==="temperatureDial"?"60":"100";document.getElementById("gaugeUnit").value="";document.getElementById("gaugePrecision").value="1";document.getElementById("gaugeColor").value="#35d0ba";document.getElementById("gaugeFontSize").value="20";document.getElementById("gaugeColorMode").value="single";document.getElementById("gaugeLowColor").value="#79b8a9";document.getElementById("gaugeMidColor").value="#c6a17e";document.getElementById("gaugeHighColor").value="#bb857c";document.getElementById("gaugeMultiColors").hidden=true;document.getElementById("gaugeInterval").value="5";document.getElementById("valueLedEnabled").checked=false;document.getElementById("valueLedPin").value="";syncValueLedControls();document.getElementById('valueTextPosition').value='middle-center';document.getElementById('valueImageEnabled').checked=false;document.getElementById('valueImageUrl').value='';document.getElementById('valueImageFit').value='contain';document.getElementById('valueImagePosition').value='center';utSyncValueImageControls();utSyncPinButton("virtualNumber");utSyncPinButton("valueLedPin");document.getElementById("flowerMetricList").innerHTML="";document.getElementById("flowerHardwareStatusEnabled").checked=false;if(type==="flower"){flowerMetricRow({label:"القيمة 1",virtualNumber:null});flowerMetricRow({label:"القيمة 2",virtualNumber:null});flowerMetricRow({label:"القيمة 3",virtualNumber:null});document.getElementById("flowerInterval").value="5";document.getElementById("flowerPetalSize").value="22";document.getElementById("flowerDistance").value="35";document.getElementById("flowerCoreSize").value="19";document.getElementById("flowerValueSize").value="14";document.getElementById("flowerCoreTextSize").value="12";document.getElementById("flowerNameSize").value="11";updateFlowerRangeLabels();}utWidgetSourceFields();if(type==="dropdown")utLoadMenuEditor();setWidgetEditorType(type);widgetEditor.showModal();widgetEditor.scrollTop=0;requestAnimationFrame(()=>{if(widgetEditor.open)widgetEditor.scrollTop=0;});utSyncColorPalette()}
// Rename widget titles only from the pencil in Arrange mode; keep rule forms focused on rules.
function utRenameAutomationWidgetFromArrange(widget){
 const project=projects.find(p=>String(p.id)===String(activeProjectId));
 if(!project||!widget||!sortMode)return;
 let dlg=document.getElementById('utAutomationWidgetNameDialog');
 if(!dlg){
  dlg=document.createElement('dialog');dlg.id='utAutomationWidgetNameDialog';
  dlg.innerHTML='<form method="dialog" class="ut-widget-rename-form"><h3>اسم المؤشر</h3><label for="utAutomationWidgetNameValue">اسم المؤشر</label><input id="utAutomationWidgetNameValue" type="text" maxlength="50" required><p id="utAutomationWidgetNameStatus" role="status" aria-live="polite"></p><div class="ut-widget-rename-actions"><button type="button" data-cancel>إلغاء</button><button type="submit" data-save>حفظ</button></div></form>';
  document.body.appendChild(dlg);
  dlg.querySelector('[data-cancel]').onclick=()=>dlg.close();
 }
 const field=dlg.querySelector('#utAutomationWidgetNameValue');
 const status=dlg.querySelector('#utAutomationWidgetNameStatus');
 const saveButton=dlg.querySelector('[data-save]');
 field.value=widget.title|| (widget.type==='inputAutomation'?'أتمتة المدخلات':'أتمتة الريليهات');status.textContent='';
 dlg.querySelector('form').onsubmit=async event=>{
  event.preventDefault();const title=field.value.trim();if(!title){status.textContent='أدخل اسم المؤشر';return;}
  const previous=widget.title;saveButton.disabled=true;
  widget.title=title;
  const tab=project.tabs?.find(t=>String(t.id)===String(project.activeTabId));
  if(tab)tab.widgets=project.widgets;
  save();render();
  try{await window.utFlushDesignSync();dlg.close();showToast('تم حفظ اسم المؤشر');}
  catch(error){widget.title=previous;save();render();status.textContent='تعذر حفظ الاسم: '+error.message;}
  finally{saveButton.disabled=false;}
 };
 dlg.showModal();field.focus();field.select();
}
window.editWidget=id=>{if(document.body.classList.contains('ut-guest-session')||permissionOf(activeProjectId)==='view')return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(!w)return;if(sortMode&&(w.type==="inputAutomation"||w.type==="relayAutomation")){utRenameAutomationWidgetFromArrange(w);return;}if(window.UTAutomationEditors.open(w))return;if(w.type==="whatsapp"){window.utWhatsAppOpenDialog();return;}if(w.type==="telegram"){utTelegramOpenDialog();return;}if(w.type==="ota"){window.utOtaOpenSettings();return;}if(w.type==="system")utSystemMetricSelected=w.systemMetric||"wifi";widgetForm.reset();document.getElementById("utWidgetValueScale").value=String(w.utWidgetValueScale||"");document.getElementById("utWidgetTextScale").value=String(w.utWidgetTextScale||"");document.getElementById("widgetId").value=w.id;document.getElementById("title").value=w.title;document.getElementById("utWidgetAutomationName").value=w.automationName||"";document.getElementById("token").value=tokenFromWidget(w);document.getElementById("virtualNumber").value=w.virtualNumber===null||w.virtualNumber===""?"":String(w.virtualNumber??extractVirtualNumber(w)??23);utSyncPinButton("virtualNumber");const type=w.type==="system"?"system":w.type==="button"?"button":w.type==="numericInput"?"numericInput":w.type==="textInput"?"textInput":w.type==="dropdown"?"dropdown":w.type==="terminal"?"terminal":w.type==="flower"?"flower":["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)?w.type:"value";utWidgetSourceFields(w);document.getElementById('utButtonTarget').value=w.controlTarget==='gpio'?'gpio':'virtual';document.getElementById('utButtonGpio').value=String(w.gpioNumber??5);document.getElementById('utButtonActiveLow').value=w.gpioActiveLow===true?'1':'0';setWidgetEditorType(type);utRestoreTerminalSettings(w,type);utRestoreFlowerSettings(w,type);utRestoreInputsSettings(w,type);utRestoreGaugeSettings(w,type);syncValueLedControls();document.getElementById("widgetModalTitle").textContent=type==="system"?"تعديل معلومات النظام":type==="button"?"تعديل زر التحكم":type==="numericInput"?"تعديل Numeric Input":type==="textInput"?"تعديل Text Input":type==="dropdown"?"تعديل القائمة المنسدلة":type==="terminal"?"تعديل Terminal":type==="flower"?"تعديل المؤشر الزهري":type==="gauge"?"تعديل Gauge":type==="donutGauge"?"تعديل Donut Gauge":type==="donutGaugeAlt"?"تعديل Donut Gauge Glow":type==="waterRing"?"تعديل Water Ring":type==="temperatureDial"?"تعديل Temperature Dial":"تعديل مؤشر Value";widgetEditor.showModal();widgetEditor.scrollTop=0;requestAnimationFrame(()=>{if(widgetEditor.open)widgetEditor.scrollTop=0;});utSyncColorPalette()};
// Prevent native text-highlight/copy/drag from claiming a long hold on any widget text.
// Keep native text editing and selection for genuine input/contenteditable elements.
function utWidgetNativeTextControl(target){
 return !!target?.closest?.('input,textarea,select,option,[contenteditable], [contenteditable="true"], [role="textbox"]');
}
for (const eventType of ['selectstart','dragstart','contextmenu']) {
 widgetGrid.addEventListener(eventType,event=>{
  if (!event.target.closest?.('.widget-card') || utWidgetNativeTextControl(event.target)) return;
  // Do not block the app's own arrange drag; only native HTML dragging.
  event.preventDefault();
 },true);
}

// Two-second quick settings gesture, exclusively OUTSIDE arrange mode.
// Preserve the existing arrange-mode hold-to-reveal-handles behavior unchanged.
let utQuickSettingsHold=null;
let utQuickSettingsSuppressUntil=0,utQuickSettingsSuppressId='';
function utCancelQuickSettingsHold(){
 if(utQuickSettingsHold){clearTimeout(utQuickSettingsHold.timer);utQuickSettingsHold=null;}
}
function utOpenQuickWidgetSettings(id){
 if(document.body.classList.contains('ut-guest-session'))return;
 const widget=(projects.find(p=>String(p.id)===String(activeProjectId))?.widgets||[])
  .find(w=>String(w.id)===String(id));
 if(!widget||sortMode||permissionOf(activeProjectId)==='view')return;
 // Folder retains its established long-hold rename behavior.
 if(widget.type==='folder'){utEditFolder(id);return;}
 document.body.classList.add('ut-quick-widget-settings');
 utQuickSettingsSuppressUntil=Date.now()+1100;
 utQuickSettingsSuppressId=String(id);
 window.editWidget(id);
}
widgetGrid.addEventListener('pointerdown',event=>{
 utCancelQuickSettingsHold();
 if(sortMode||event.isPrimary===false||(event.pointerType==='mouse'&&event.button!==0))return;
 if(permissionOf(activeProjectId)==='view')return;
 const card=event.target.closest('.widget-card[data-widget-id]');
 if(!card||!widgetGrid.contains(card))return;
 // Do not hijack text selection/editing, sliders, native input, or popup controls.
 if(event.target.closest('input,textarea,select,a,[contenteditable],.drag-handle,[class*="grid-resize"],.actions,.ut-folder-remove-grip'))return;
 const id=String(card.dataset.widgetId),pointerId=event.pointerId;
 const startX=event.clientX,startY=event.clientY;
 const timer=setTimeout(()=>{
  const hold=utQuickSettingsHold;
  if(!hold||hold.pointerId!==pointerId||sortMode||!card.isConnected)return;
  // Wait until this touch ends before opening the modal. Opening on a held
  // pointerdown can deliver the eventual finger release into modal controls.
  hold.ready=true;
  hold.timer=null;
 },2000);
 utQuickSettingsHold={timer,pointerId,startX,startY,id,ready:false};
},true);
document.addEventListener('pointermove',event=>{
 const hold=utQuickSettingsHold;
 if(hold&&hold.pointerId===event.pointerId&&Math.hypot(event.clientX-hold.startX,event.clientY-hold.startY)>12)
  utCancelQuickSettingsHold();
},true);
for(const type of ['pointerup','pointercancel'])
 document.addEventListener(type,event=>{
  const hold=utQuickSettingsHold;
  if(!hold||hold.pointerId!==event.pointerId)return;
  const open=type==='pointerup'&&hold.ready&&!sortMode;
  const id=hold.id;
  utCancelQuickSettingsHold();
  if(open){
   utQuickSettingsSuppressUntil=Date.now()+1100;
   utQuickSettingsSuppressId=String(id);
   event.preventDefault();
   // Open after the original gesture is fully dispatched. The synthetic click
   // from that touch is suppressed separately on the original widget card.
   setTimeout(()=>utOpenQuickWidgetSettings(id),0);
  }
 },true);
window.addEventListener('blur',utCancelQuickSettingsHold);
window.addEventListener('scroll',utCancelQuickSettingsHold,true);
widgetGrid.addEventListener('click',event=>{
 if(Date.now()>=utQuickSettingsSuppressUntil)return;
 const card=event.target.closest('.widget-card[data-widget-id]');
 if(card&&String(card.dataset.widgetId)===utQuickSettingsSuppressId){
  event.preventDefault();event.stopImmediatePropagation();
 }
},true);
widgetGrid.addEventListener('contextmenu',event=>{
 if(!sortMode&&event.target.closest('.widget-card[data-widget-id]'))event.preventDefault();
},true);
widgetEditor.addEventListener('close',()=>document.body.classList.remove('ut-quick-widget-settings'));
// Standard pencil editing still exposes all existing Virtual Pin configuration.
const utOriginalEditWidget=window.editWidget;
window.editWidget=function(id){
 if(Date.now()>=utQuickSettingsSuppressUntil||String(id)!==utQuickSettingsSuppressId)
  document.body.classList.remove('ut-quick-widget-settings');
 return utOriginalEditWidget(id);
};

window.deleteWidget=async id=>{const p=projects.find(x=>x.id===activeProjectId);if(!p||!await utConfirmDelete("هل تريد حذف هذا المؤشر؟"))return;clearTimeout(refreshTimers[id]);delete refreshTimers[id];p.widgets=p.widgets.filter(w=>w.id!==id);save();render()};
window.duplicateWidget=id=>{
 const p=projects.find(x=>String(x.id)===String(activeProjectId));if(!p)return;
 const original=(p.widgets||[]).find(w=>String(w.id)===String(id));if(!original)return;
 if(original.type==="whatsapp"){showToast("إعداد WhatsApp واحد لكل مشروع");return;}if(original.type==="telegram"){showToast("إعداد Telegram واحد لكل مشروع");return;}if(original.type==="ota"){showToast("مؤشر تحديث واحد لكل مشروع");return;}
 const clone=JSON.parse(JSON.stringify(original));
 clone.id='dup-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
 clone.title=((String(original.title||'مؤشر').trim()||'مؤشر')+' - نسخة').slice(0,50);
 clone.connected=null;clone.readError=false;clone.updated='بانتظار القراءة';clone.lastRemoteValue=null;
 if(clone.type==='button')clone.buttonState=false;
 if(clone.type==='flower'){clone.flowerOpen=false;clone.flowerHardwareConnected=null;clone.metrics=(clone.metrics||[]).map(metric=>({...metric,value:'—',readError:false}));}
 if(clone.type==='terminal'){clone.terminalLines=[];clone.terminalText='';clone.lastRemoteValue=null;}
 if(clone.type==='value')clone.value='—';
 if(['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial'].includes(clone.type))clone.value=Number(clone.minValue??0);
 if(clone.type==='numericInput')clone.value=Number(clone.initialValue??0);
 if(clone.type==='textInput')clone.value=String(clone.initialValue??'');
 if(clone.type==='dropdown')clone.value=null;
 if(clone.ledIndicatorEnabled)clone.ledState=null;
 ensureGridGeometry(p,p.widgets||[]);
 const width=Math.max(1,Math.min(12,Number(clone.gridW)||4)),height=Math.max(1,Math.min(40,Number(clone.gridH)||4));
 let maxBottom=0;for(const item of (p.widgets||[]))maxBottom=Math.max(maxBottom,(Number(item.gridY)||0)+Math.max(1,Number(item.gridH)||4));
 let placement=null;
 for(let y=0;y<Math.min(4000,maxBottom+500)&&!placement;y++){
  for(let x=0;x<=12-width;x++)if(gridPlacementFree(p.widgets,clone.id,x,y,width,height)){placement={x,y};break;}
 }
 if(!placement)placement=findNearestGridPlacement(p.widgets,clone.id,0,maxBottom,width,height);
 if(!placement){showToast('لم يتم العثور على مساحة فارغة لتكرار المؤشر');return;}
 clone.gridX=placement.x;clone.gridY=placement.y;clone.gridW=width;clone.gridH=height;
 const slots=new Set((p.widgets||[]).map(w=>Number(w.slot)||0));let slot=0;while(slots.has(slot))slot++;clone.slot=slot;
 p.widgets.push(clone);save();render();showToast('تم تكرار المؤشر في مساحة مستقلة');
};
document.getElementById("closeWidget").onclick=()=>widgetEditor.close();
document.getElementById("cancelWidget").onclick=()=>widgetEditor.close();
widgetForm.addEventListener("submit",e=>{
 e.preventDefault();if(utPinDialog.open)return;const p=projects.find(x=>x.id===activeProjectId);if(!p)return;
 const id=document.getElementById("widgetId").value,old=(p.widgets||[]).find(w=>w.id===id);
 const type=document.getElementById("widgetType").value;
 const titleValue=document.getElementById("title").value.trim();
 const dataSource=document.getElementById('dataSource').value==='other'?'other':'ultra';
 let externalDomain=document.getElementById('externalDomain').value.trim()||'https://ultratech-iot.com';
 const externalToken=document.getElementById('externalToken').value.trim();
 const domainField=document.getElementById('externalDomain'),tokenField=document.getElementById('externalToken');
 domainField.classList.remove('field-invalid');tokenField.classList.remove('field-invalid');
 if(dataSource==='other'){
  let validDomain=false;
  try{const raw=externalDomain.includes('://')?externalDomain:'https://'+externalDomain;const parsed=new URL(raw);validDomain=(((parsed.protocol==='https:')&&(!parsed.port||parsed.port==='443'||parsed.port==='9443'))||(parsed.protocol==='http:'&&parsed.port==='8080'))&&!!parsed.hostname&&!parsed.username&&!parsed.password&&(!parsed.pathname||parsed.pathname==='/')&&!parsed.search&&!parsed.hash;if(validDomain)externalDomain=parsed.protocol+'//'+parsed.host.toLowerCase();}
  catch(_){validDomain=false;}
  if(!validDomain){domainField.classList.add('field-invalid');showToast('صيغة الدومين غير صحيحة. استخدم HTTPS أو HTTP:8080 أو HTTPS:9443.');domainField.focus();return;}
  if(externalToken&&!/^[A-Za-z0-9_-]{1,256}$/.test(externalToken)){tokenField.classList.add('field-invalid');showToast('صيغة التوكن غير صحيحة؛ اتركه فارغاً أو أدخل توكناً صالحاً.');tokenField.focus();return;}
 }
 const token=String(p.token||'');
 const sourceSettings={dataSource,externalDomain,externalToken,automationName:document.getElementById("utWidgetAutomationName").value.trim(),utWidgetValueScale:document.getElementById("utWidgetValueScale").value,utWidgetTextScale:document.getElementById("utWidgetTextScale").value};
 if(type==='system'){utSaveSystemWidget({p,id,old,type,titleValue});return;}
 const gpioControl=type==='button'&&dataSource==='ultra'&&document.getElementById('utButtonTarget').value==='gpio';
 const gpioRaw=document.getElementById('utButtonGpio').value.trim(),gpioNumber=Number(gpioRaw);
 if(gpioControl&&(!/^\d{1,2}$/.test(gpioRaw)||!Number.isInteger(gpioNumber)||gpioNumber>39)){
  showToast('حدد رقم GPIO صالحاً من 0 إلى 39');return;
 }
 const virtualRaw=document.getElementById("virtualNumber").value.trim();if(type!=="flower"&&virtualRaw!==""&&(!/^\d{1,3}$/.test(virtualRaw)||Number(virtualRaw)>999)){showToast("رقم Virtual Pin يجب أن يكون من 0 إلى 999 أو None");return;}const virtualNumber=type==="flower"?null:(virtualRaw===""?null:Number(virtualRaw));

 if(gpioControl && virtualNumber===null){showToast('حدد Virtual Pin لربط GPIO بالمؤشر');return;}
 if(gpioControl && p.widgets.some(w=>w.id!==id && ((w.type==='button'&&w.controlTarget==='gpio')||w.type==='gpioDefinition') && (Number(w.gpioNumber)===gpioNumber || Number(w.virtualNumber)===virtualNumber))){showToast('GPIO أو Virtual Pin مستخدم في تعريف آخر');return;}
 const usedSlots=new Set(p.widgets.filter(w=>!old||w.id!==old.id).map(w=>Number(w.slot)||0));const oldSlot=old&&Number.isInteger(Number(old.slot))?Number(old.slot):-1;let targetSlot=oldSlot>=0?oldSlot:0;if(!old){while(usedSlots.has(targetSlot))targetSlot++;}
 if(type==="flower"){utSaveFlowerWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(type)){utSaveGaugeWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="terminal"){utSaveTerminalWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==='dropdown'){utSaveDropdownWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="textInput"){utSaveTextInputWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="numericInput"){utSaveNumericInputWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 if(type==="button"){utSaveButtonWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});return;}
 utSaveValueWidget({p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber});
});
document.addEventListener("click",e=>{const toggle=e.target.closest("[data-flower-toggle]");if(toggle){const id=toggle.dataset.flowerToggle,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(w&&w.type==="flower"){w.flowerOpen=!w.flowerOpen;save();const card=toggle.closest(".flower-widget");card?.classList.toggle("is-open",w.flowerOpen);}return;}const petal=e.target.closest("[data-flower-petal]");if(petal){const id=petal.dataset.flowerPetal,index=Number(petal.dataset.flowerIndex),w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id),m=w?.metrics?.[index];if(m)showToast(`${m.label}: ${m.value??"—"}${m.unit?" "+m.unit:""}`);}});
let activePushId=null,activePushButton=null;
// External Blynk writes use the authenticated ULTRA TECH same-origin relay.
// This avoids browser/WebView CORS failures and never exposes the Blynk token to the UI.
// Reads and hardware status continue to arrive through the existing WebSocket channel.
const utDirectBlynkPending=new Map();
async function utSendExternalCommand(w,pin,value){
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p){showToast('المشروع غير متاح');return false;}
 const key=String(p.serverId||p.id)+'/'+String(w.id);
 // Serialize ON/OFF transitions and rapid numeric changes per widget.
 const previous=utDirectBlynkPending.get(key)||Promise.resolve();
 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 const ticket=previous.catch(()=>{}).then(()=>gate);
 utDirectBlynkPending.set(key,ticket);
 await previous.catch(()=>{});
 try{
  const path='/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/external-command/'+encodeURIComponent(w.id);
  const response=await fetch(path,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:'V'+Number(pin),value:String(value)})});
  if(!response.ok){
   let detail='';
   try{const data=await response.json();detail=String(data?.error||'');}catch(_){ /* older server replies as plain text */ }
   throw new Error('HTTP '+response.status+(detail?' '+detail:''));
  }
  const result=await response.json();
  if(result?.ok!==true)throw new Error('External command not acknowledged');
  // Preserve UI state after an acknowledged write; the read channel can refine it.
  if(w.type==='button'&&w.buttonMode!=='push')w.buttonState=String(value)==='1';
  if(w.type==='numericInput')w.value=Number(value);
  if(w.type==='textInput')w.value=String(value);
  if(w.type==='dropdown')w.value=Number(value);
  if(w.type==='button'||w.type==='numericInput')updateCard(w);
  return true;
 }catch(err){
  console.warn('External Blynk update failed',err);
  const message=String(err?.message||'');
  showToast(/HTTP 403|HTTP 401/.test(message)?'ليس لديك صلاحية التحكم أو انتهت الجلسة':/HTTP 400|HTTP 404/.test(message)?'تحقق من إعدادات الخادم الخارجي والـ Virtual Pin':/HTTP 502|HTTP 504/.test(message)?'تعذر اتصال خادم ULTRA TECH بالخادم الخارجي؛ تحقق من الدومين أو شهادة HTTPS':/HTTP 404/.test(message)?'مسار إرسال الخادم الخارجي غير موجود على الخادم؛ حدّث server.py':'تعذر إرسال الأمر إلى الخادم الخارجي؛ تحقق من الاتصال');
  return false;
 }finally{release();if(utDirectBlynkPending.get(key)===ticket)utDirectBlynkPending.delete(key);}
}
async function utWriteWidget(w,pin,value){
 if(permissionOf(activeProjectId)==='view'){showToast('المشروع للمشاهدة فقط؛ التحكم غير مسموح');return false;}
 if(w?.type==='button'&&w?.dataSource!=='other'&&w?.controlTarget==='gpio'){
  const p=projects.find(x=>String(x.id)===String(activeProjectId));
  if(!p){showToast('المشروع غير متاح');return false;}
  const gpio=Number(w.gpioNumber);
  if(!Number.isInteger(gpio)||gpio<0||gpio>39){showToast('رقم GPIO غير صالح');return false;}
  try{
   const response=await fetch('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/gpio',{
    method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({pin:gpio,value:String(value)==='1'?1:0})});
   if(!response.ok){throw Error('HTTP '+response.status);}
   const answer=await response.json();if(answer?.ok!==true)throw Error('Device did not acknowledge GPIO');
   return true;
  }catch(error){console.warn('GPIO write failed',error);showToast('لم يؤكد الجهاز تنفيذ GPIO. تأكد من الاتصال وأن الرجل مسموحة وغير محجوزة.');return false;}
 }

 if(w?.virtualNumber===null||w?.virtualNumber===undefined||w?.virtualNumber===''){
  showToast('حدد Virtual Pin من إعدادات المؤشر قبل الإرسال');return false;
 }
 if(!Number.isInteger(Number(pin))||Number(pin)<0||Number(pin)>999){
  showToast('Virtual Pin غير صالح');return false;
 }
 if(w?.dataSource==='other')return utSendExternalCommand(w,pin,value);
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p)return false;
 try{
  const path='/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/pins/V'+Number(pin);
  const result=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({value:String(value)})});
  if(!result.ok)throw new Error('HTTP '+result.status);
  return true;
 }catch(error){showToast('تعذر إرسال القيمة إلى ULTRA TECH');return false;}
}
async function sendNumericInputValue(w,value){
 try{
  const ok=await utWriteWidget(w,w.virtualNumber,value);
  if(!ok){const input=widgetGrid.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);if(input&&Number.isFinite(Number(w.value)))input.value=Number(w.value).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0)));return false;}
  if(w.dataSource!=='other'){w.value=value;save();}
  return true;
 }catch(err){showToast('تعذر إرسال القيمة؛ تحقق من الاتصال');return false;}
}
function commitNumericInput(w,raw){let value=Number(raw);if(!Number.isFinite(value)){showToast("أدخل قيمة رقمية صحيحة");const restore=document.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);if(restore)restore.value=Number.isFinite(Number(w.value))?Number(w.value).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0))):Number(w.initialValue||0).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0)));return false;}const min=Number.isFinite(Number(w.minValue))?Number(w.minValue):0,max=Number.isFinite(Number(w.maxValue))?Number(w.maxValue):100,precision=Math.max(0,Math.min(6,Number(w.precision)||0));value=Math.min(max,Math.max(min,value));value=Number(value.toFixed(precision));if(w.dataSource!=='other'){w.value=value;save();}const input=document.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);if(input)input.value=value.toFixed(precision);sendNumericInputValue(w,value);return true;}
widgetGrid.addEventListener("click",e=>{const btn=e.target.closest("[data-numeric-step]");if(!btn)return;const id=btn.dataset.numericId,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(!w||w.type!=="numericInput")return;const current=Number.isFinite(Number(w.value))?Number(w.value):Number(w.initialValue)||0,step=Number(w.step)||1;commitNumericInput(w,current+Number(btn.dataset.numericStep)*step);});
widgetGrid.addEventListener("change",e=>{const input=e.target.closest("[data-numeric-value]");if(!input)return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===input.dataset.numericValue);if(!w||w.type!=="numericInput")return;if(input.dataset.utSentOnEnter==='1'){delete input.dataset.utSentOnEnter;return;}commitNumericInput(w,input.value);});
// Enter is handled once in the capture-phase keyboard-send handler below.
async function sendTextInputValue(w,value){try{const accepted=await utWriteWidget(w,w.virtualNumber,value);if(accepted&&w.dataSource!=='other')showToast('تم إرسال النص');else if(!accepted){const input=widgetGrid.querySelector(`[data-text-input="${CSS.escape(w.id)}"]`);if(input)input.value=String(w.value??'');}}catch(err){showToast('تعذر إرسال النص؛ تحقق من الاتصال');}}
// Text Input Enter is handled by the same capture-phase keyboard-send handler.
/* ULTRA TECH menu: a fixed, branded sheet prevents native OS options and card clipping. */
let utOpenMenuState=null;
function utCloseMenuSheet(){
 const state=utOpenMenuState;
 if(!state)return;
 utOpenMenuState=null;
 if(state.trigger?.isConnected)state.trigger.setAttribute('aria-expanded','false');
 state.overlay.remove();
 document.removeEventListener('keydown',utMenuKeyHandler,true);
}
function utMenuKeyHandler(e){if(e.key==='Escape'){e.preventDefault();utCloseMenuSheet();}}
function utSyncMenuTrigger(w){
 const trigger=[...widgetGrid.querySelectorAll('[data-ultra-menu]')].find(x=>x.dataset.ultraMenu===String(w.id));
 if(!trigger)return;
 const n=Number(w.value),names=utMenuOptions(w),valid=Number.isInteger(n)&&n>=1&&n<=names.length;
 const label=trigger.querySelector('.ut-menu-trigger-label');
 if(label){label.textContent=valid?names[n-1]:'اختر من القائمة';label.classList.toggle('ut-empty',!valid);}
 trigger.disabled=!names.length;
}
widgetGrid.addEventListener('click',e=>{
 const trigger=e.target.closest('button[data-ultra-menu]');
 if(!trigger||sortMode||trigger.disabled)return;
 e.preventDefault();e.stopPropagation();
 const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>String(x.id)===trigger.dataset.ultraMenu);
 if(!w||w.type!=='dropdown')return;
 if(utOpenMenuState){const same=utOpenMenuState.trigger===trigger;utCloseMenuSheet();if(same)return;}
 const names=utMenuOptions(w);if(!names.length)return;
 const overlay=document.createElement('div');overlay.className='ut-menu-overlay';
 const panel=document.createElement('section');panel.className='ut-menu-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',w.title||'قائمة منسدلة');
 const head=document.createElement('div');head.className='ut-menu-panel-head';
 const heading=document.createElement('div');heading.className='ut-menu-panel-title';heading.textContent=w.title||'اختر من القائمة';
 const note=document.createElement('small');note.className='ut-menu-panel-caption';note.textContent='اختر أحد الخيارات';heading.append(note);
 const close=document.createElement('button');close.type='button';close.className='ut-menu-panel-close';close.textContent='×';close.setAttribute('aria-label','إغلاق القائمة');close.addEventListener('click',utCloseMenuSheet);
 head.append(heading,close);
 const list=document.createElement('div');list.className='ut-menu-panel-list';list.setAttribute('role','radiogroup');list.setAttribute('aria-label','خيارات القائمة');
 names.forEach((name,i)=>{
  const option=document.createElement('button');option.type='button';option.className='ut-menu-option';option.setAttribute('role','radio');option.setAttribute('aria-checked',String(Number(w.value)===i+1));
  const num=document.createElement('span');num.className='ut-menu-option-number';num.textContent=String(i+1);
  const label=document.createElement('span');label.className='ut-menu-option-label';label.textContent=name;
  const check=document.createElement('span');check.className='ut-menu-option-check';check.textContent='✓';check.setAttribute('aria-hidden','true');
  option.append(num,label,check);
  option.addEventListener('click',async()=>{
   if(utOpenMenuState?.busy)return;
   utOpenMenuState.busy=true;
   list.querySelectorAll('button').forEach(b=>b.disabled=true);
   try{
    const sent=await utWriteWidget(w,w.virtualNumber,i+1);
    if(sent){w.value=i+1;save();utSyncMenuTrigger(w);showToast('تم إرسال: '+name);utCloseMenuSheet();}
    else{showToast('تعذر إرسال الخيار إلى الجهاز');}
   }catch(err){showToast('تعذر إرسال الخيار؛ تحقق من الاتصال');}
   finally{if(utOpenMenuState?.overlay===overlay){utOpenMenuState.busy=false;list.querySelectorAll('button').forEach(b=>b.disabled=false);}}
  });
  list.append(option);
 });
 panel.append(head,list);overlay.classList.add('ut-menu-popover');overlay.append(panel);document.body.append(overlay);
 // Position next to the button. Flip above when the lower viewport is too small.
 // Clamp horizontal and vertical bounds on narrow screens, including WebView.
 const anchor=trigger.getBoundingClientRect();
 const vv=window.visualViewport;
 const visibleTop=vv?vv.offsetTop:0;
 const visibleLeft=vv?vv.offsetLeft:0;
 const visibleHeight=vv?vv.height:window.innerHeight;
 const visibleWidth=vv?vv.width:window.innerWidth;
 const safe=8,gap=6;
 const leftEdge=visibleLeft+safe,rightEdge=visibleLeft+visibleWidth-safe;
 const topEdge=visibleTop+safe,bottomEdge=visibleTop+visibleHeight-safe;
 const width=Math.max(160,Math.min(390,Math.max(160,rightEdge-leftEdge),Math.max(anchor.width,245)));
 const popupWidth=Math.min(width,Math.max(1,rightEdge-leftEdge));
 const x=Math.max(leftEdge,Math.min(anchor.right-popupWidth,rightEdge-popupWidth));
 const contentHeight=Math.min(490,76*names.length+55);
 const availableBelow=Math.max(0,bottomEdge-anchor.bottom-gap);
 const availableAbove=Math.max(0,anchor.top-topEdge-gap);
 const openAbove=availableBelow<Math.min(contentHeight,220)&&availableAbove>availableBelow;
 const space=Math.max(80,openAbove?availableAbove:availableBelow);
 const height=Math.min(contentHeight,space,Math.max(80,bottomEdge-topEdge));
 const y=openAbove?Math.max(topEdge,anchor.top-gap-height):Math.min(bottomEdge-height,anchor.bottom+gap);
 panel.style.left=x+'px';panel.style.top=y+'px';panel.style.width=popupWidth+'px';panel.style.height=height+'px';
 utOpenMenuState={overlay,trigger,busy:false};trigger.setAttribute('aria-expanded','true');
 overlay.addEventListener('click',event=>{if(event.target===overlay&&!utOpenMenuState?.busy)utCloseMenuSheet();});
 document.addEventListener('keydown',utMenuKeyHandler,true);
 close.focus({preventScroll:true});
});
widgetGrid.addEventListener("change",e=>{const input=e.target.closest("[data-text-input]");if(!input)return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===input.dataset.textInput);if(!w||w.type!=="textInput")return;if(input.dataset.utSentOnEnter==='1'){delete input.dataset.utSentOnEnter;return;}if(w.dataSource!=='other'){w.value=String(input.value||'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));save();}else sendTextInputValue(w,String(input.value||'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120))));});

async function sendTerminalCommand(w,raw){
 const command=String(raw??"");
 if(!command.trim())return false;
 const ok=await utWriteWidget(w,w.virtualNumber,command);
 if(ok){appendTerminalLine(w,command,"sent");return true;}
 appendTerminalLine(w,"تعذر إرسال الأمر إلى الخادم الخارجي؛ لم يُؤكَّد الإرسال","received");
 return false;
}
widgetGrid.addEventListener('click',async e=>{
 const button=e.target.closest('[data-terminal-clear]');if(!button||sortMode)return;
 const id=button.dataset.terminalClear;
 const p=projects.find(x=>x.id===activeProjectId),w=(p?.widgets||[]).find(x=>x.id===id);
 if(!w || w.type!=='terminal')return;
 if(permissionOf(activeProjectId)==='view'){showToast('المشروع للمشاهدة فقط');return;}
 if(w.dataSource==='other'){showToast('مسح سجل السيرفر الخارجي غير مدعوم؛ اختر مصدر ULTRA TECH للمسح المتزامن');return;}
 if(!Number.isInteger(Number(w.virtualNumber))||w.virtualNumber===null){showToast('حدد Virtual Pin للـ Terminal');return;}
 button.disabled=true;
 try{
  const response=await fetch('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/terminal/clear',{
   method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({pin:'V'+w.virtualNumber})});
  if(!response.ok)throw Error('HTTP '+response.status);
  utTerminalScreensByPin.set(utTerminalScreenKey(p.serverId||p.id,'V'+w.virtualNumber),'');
  w.terminalText='';w.terminalLines=[];refreshTerminalScreen(w);
 }catch(error){showToast('تعذر مسح شاشة Terminal');}
 finally{button.disabled=false;}
});
widgetGrid.addEventListener("click",e=>{const send=e.target.closest("[data-terminal-send]");if(send){const id=send.dataset.terminalSend,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);const input=widgetGrid.querySelector(`[data-terminal-input="${CSS.escape(id)}"]`);if(w&&input){const value=input.value;if(value.trim()){input.value="";sendTerminalCommand(w,value).then(ok=>{if(!ok&&input.isConnected&&!input.value)input.value=value;});}}return;}});
// Handle Android IME Send, hardware Enter and desktop Enter before delegated listeners.
// Never let the browser treat Send as Next/implicit form submission.
widgetGrid.addEventListener('keydown',e=>{
 if(e.key!=='Enter' && e.key!=='NumpadEnter')return;
 const input=e.target.closest('[data-numeric-value],[data-text-input],[data-terminal-input]');
 if(!input||e.isComposing||e.keyCode===229)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(e.repeat)return;
 const p=projects.find(p=>String(p.id)===String(activeProjectId));
 if(!p)return;
 const id=input.dataset.numericValue||input.dataset.textInput||input.dataset.terminalInput;
 const w=(p.widgets||[]).find(x=>String(x.id)===String(id));
 if(!w)return;
 if(input.hasAttribute('data-numeric-value')&&w.type==='numericInput'){
  // Blur can dispatch 'change' synchronously: suppress it and commit exactly once.
  input.dataset.utSentOnEnter='1';
  const value=input.value;
  input.blur();
  commitNumericInput(w,value);
  queueMicrotask(()=>{delete input.dataset.utSentOnEnter;});
 }else if(input.hasAttribute('data-text-input')&&w.type==='textInput'){
  const value=String(input.value||'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));
  input.dataset.utSentOnEnter='1';
  input.blur();
  if(w.dataSource!=='other'){w.value=value;save();}
  sendTextInputValue(w,value);
  queueMicrotask(()=>{delete input.dataset.utSentOnEnter;});
 }else if(input.hasAttribute('data-terminal-input')&&w.type==='terminal'){
  const value=input.value;
  input.value='';
  input.blur();
  sendTerminalCommand(w,value).then(ok=>{if(!ok&&input.isConnected&&!input.value)input.value=value;});
 }
},true);
// Arrangement mode is read-only: controls are disabled while cards remain selectable via long-press.
widgetGrid.addEventListener("click",e=>{if(!sortMode)return;const target=e.target.closest(".control-toggle,[data-numeric-step],[data-flower-toggle],[data-flower-petal],[data-terminal-send],.terminal-send");if(!target)return;e.preventDefault();e.stopImmediatePropagation();},true);
// تعامل مع زر Button في مرحلة الالتقاط لمنع أي سلوك افتراضي للمتصفح
// أو مستمع أعلى الشجرة من تحويل الضغط إلى تنقل/إعادة تحميل للصفحة.
widgetGrid.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();},true);
const utGpioPendingWidgets=new WeakSet();
widgetGrid.addEventListener("click",async e=>{
 const btn=e.target.closest("[data-control-id]");if(!btn)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(sortMode)return;
 const id=btn.dataset.controlId,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);
 if(!w||w.type!=="button"||w.buttonMode==="push")return;
 if(w.controlTarget==='gpio'&&utGpioPendingWidgets.has(w))return;
 if(w.controlTarget==='gpio')utGpioPendingWidgets.add(w);
 const on=!w.buttonState;if(w.dataSource!=='other'){w.buttonState=on;save();updateCard(w);}
 if((w.dataSource==='other'||w.controlTarget==='gpio')&&btn.dataset.utSending==='1')return;
 if(w.dataSource==='other'||w.controlTarget==='gpio'){btn.dataset.utSending='1';btn.disabled=true;}
 try{const sent=await utWriteWidget(w,w.virtualNumber,on?"1":"0");
  if(!sent&&w.dataSource!=='other'){w.buttonState=!on;updateCard(w);}
 }catch(err){if(w.dataSource!=='other'){w.buttonState=!on;updateCard(w);}showToast("تعذر إرسال الأمر؛ تحقق من الاتصال");}
 finally{utGpioPendingWidgets.delete(w);if(w.dataSource==='other'||w.controlTarget==='gpio'){delete btn.dataset.utSending;btn.disabled=false;}}
},{capture:true});
widgetGrid.addEventListener("pointerdown",e=>{const btn=e.target.closest("[data-control-id]");if(!btn||e.button!==0||sortMode)return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===btn.dataset.controlId);if(!w||w.buttonMode!=="push"||activePushId)return;e.preventDefault();e.stopPropagation();activePushId=w.id;activePushButton=btn;const stateText=btn.querySelector(".ut-button-state");if(stateText)stateText.textContent=w.onLabel||"ON";btn.style.background=w.onColor||"#25c28a";btn.style.fontSize=Math.max(10,Math.min(48,Number(w.onFontSize)||35))+"px";btn.setAttribute("aria-pressed","true");utWriteWidget(w,w.virtualNumber,"1");});
function finishPush(){if(!activePushId)return;const id=activePushId,btn=activePushButton;activePushId=null;activePushButton=null;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(btn&&w){const stateText=btn.querySelector(".ut-button-state");if(stateText)stateText.textContent=w.offLabel||"OFF";btn.style.background=w.offColor||"#596579";btn.style.fontSize=Math.max(10,Math.min(48,Number(w.offFontSize)||35))+"px";btn.setAttribute("aria-pressed","false");}if(!w)return;utWriteWidget(w,w.virtualNumber,"0");}
widgetGrid.addEventListener("pointerup",finishPush);widgetGrid.addEventListener("pointercancel",finishPush);window.addEventListener("pointerup",finishPush);window.addEventListener("blur",finishPush);
// Isolated live presentation: no project writes, no API requests.
function utFlowerLiveUpdate(w){
 if(w.type==="flower"){const card=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"]`);if(card){card.querySelectorAll("[data-flower-petal]").forEach(btn=>{const m=w.metrics?.[Number(btn.dataset.flowerIndex)];if(m){const strong=btn.querySelector("strong"),small=btn.querySelector("small");if(strong)strong.textContent=String(m.value??"—")+(m.unit?" "+m.unit:"");if(small)small.textContent=m.label||"قيمة";}});}}

}
// Isolated live presentation: no project writes, no API requests.
function utInputLiveUpdate(w){
 const numericInput=document.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);
 if(numericInput&&document.activeElement!==numericInput&&Number.isFinite(Number(w.value)))numericInput.value=Number(w.value).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0)));
 if(w.type==='dropdown')utSyncMenuTrigger(w);
 const textInput=document.querySelector(`[data-text-input="${CSS.escape(w.id)}"]`);
 if(textInput&&document.activeElement!==textInput&&String(textInput.value)!==String(w.value??""))textInput.value=String(w.value??"").slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));

}
// Isolated live presentation: no project writes, no API requests.
function utTerminalLiveUpdate(w){
 if(w.type==="terminal")refreshTerminalScreen(w);

}
// Isolated live presentation: no project writes, no API requests.
function utGaugeLiveUpdate(w){
 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)){
  const min=Number(w.minValue??0),max=Number(w.maxValue??100),v=Number(w.value),pct=Number.isFinite(v)&&max>min?Math.max(0,Math.min(1,(v-min)/(max-min))):0;
  if(w.type==="waterRing"){
   const y=(100-pct*100).toFixed(2),fill=document.getElementById("water-fill-"+w.id),wave=document.getElementById("water-wave-"+w.id),waveBack=document.getElementById("water-wave-back-"+w.id),label=document.getElementById("water-percent-"+w.id);
   if(fill)fill.setAttribute("y",y);if(wave)wave.setAttribute("d",`M5 ${y} Q25 ${Number(y)-4} 45 ${y} T85 ${y} T125 ${y} V100 H5Z`);if(waveBack)waveBack.setAttribute("d",`M5 ${y} Q25 ${Number(y)-3} 45 ${y} T85 ${y} T125 ${y} V100 H5Z`);if(label)label.textContent=(Number.isFinite(Number(w.value))?Number(w.value):min).toFixed(Math.max(0,Math.min(3,Number(w.precision)||0)))+(w.unit?" "+w.unit:"");
  }else if(w.type==="temperatureDial"){
   const reading=document.getElementById("gauge-val-"+w.id),state=document.getElementById("thermal-state-"+w.id),marker=document.getElementById("thermal-marker-"+w.id),safePct=Math.max(0,Math.min(1,pct)),card=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"]`);
   const shownTemp=(Number.isFinite(Number(w.value))?Number(w.value):min).toFixed(Math.max(0,Math.min(3,Number(w.precision)||0)));
   if(reading&&reading.textContent!==shownTemp)reading.textContent=shownTemp;
   if(card)card.style.setProperty("--thermal-value-scale",Math.min(1,6.4/Math.max(1,shownTemp.length)).toFixed(2));
   if(state)state.textContent=safePct<.28?"باردة":safePct<.68?"معتدلة":"مرتفعة";
   if(marker)marker.style.top=(100-safePct*100).toFixed(2)+"%";if(card)card.style.setProperty("--thermal-pct",(safePct*100).toFixed(2)+"%");
  }else{
  const reading=document.getElementById("gauge-val-"+w.id),progress=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"] .gauge-progress`);
  if(reading)reading.textContent=(Number.isFinite(Number(w.value))?Number(w.value):Number(w.minValue??0)).toFixed(Math.max(0,Math.min(3,Number(w.precision)||0)));
  if(progress){const min=Number(w.minValue??0),max=Number(w.maxValue??100),v=Number(w.value),pct=Number.isFinite(v)&&max>min?Math.max(0,Math.min(1,(v-min)/(max-min))):0;const donut=w.type==="donutGauge"||w.type==="donutGaugeAlt";progress.setAttribute("stroke-dasharray",`${(pct*(donut?100:75)).toFixed(2)} 100`);progress.style.stroke=gaugeColorFor(w,pct);const card=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"]`);if(card){if(donut)card.style.setProperty("--donut-progress",`${(pct*100).toFixed(2)}`);card.style.setProperty("--gauge-size",`${Math.max(12,Math.min(46,Number(w.gaugeFontSize)||20))}px`);const unit=card.querySelector(".gauge-unit");if(unit)unit.style.fontSize=`clamp(12px,calc(var(--gauge-size,30px)*var(--grid-scale,1)),46px)`;}}  }
 }

}
// Isolated live presentation: no project writes, no API requests.
function utButtonLiveUpdate(w){
 const control=document.querySelector(`[data-control-id="${CSS.escape(w.id)}"]`);
 if(control&&w.type==="button"&&!(w.buttonMode==="push"&&activePushId===w.id)){
  const on=!!w.buttonState;const stateText=control.querySelector(".ut-button-state");if(stateText)stateText.textContent=on?(w.onLabel||"ON"):(w.offLabel||"OFF");
  control.style.background=on?(w.onColor||"#25c28a"):(w.offColor||"#596579");
   control.style.setProperty("--ut-fixed-button-font",Math.max(10,Math.min(48,Number(w.buttonFontSize??w.onFontSize??w.offFontSize??35)||35))+"px");
  control.setAttribute("aria-pressed",String(on));
 }

}
function extractValue(data){
 if(Array.isArray(data))return data.length?data[0]:"—";
 if(data&&typeof data==="object"){for(const k of ["value","data","result","V23","v","reading"])if(k in data){const v=data[k];if(Array.isArray(v))return v[0]??"—";if(v&&typeof v==="object")continue;return v??"—"}}
 return data===null||data===undefined?"—":data;
}
function formatValue(value,precision){
 if(typeof value==="number"&&Number.isFinite(value))return value.toFixed(Math.max(0,Math.min(10,precision)));
 if(typeof value==="string"&&value.trim()!==""&&Number.isFinite(Number(value))){return Number(value).toFixed(Math.max(0,Math.min(10,precision)))}
 return String(value);
}
function parseConnection(data){
 if(typeof data==="boolean")return data;
 if(typeof data==="string"){const s=data.trim().toLowerCase();if(["true","1","online","connected","متصل"].includes(s))return true;if(["false","0","offline","disconnected","غير متصل"].includes(s))return false;try{return parseConnection(JSON.parse(s))}catch(e){return null}}
 if(data&&typeof data==="object"){for(const k of ["isHardwareConnected","connected","online","status","isOnline","is_connected","device_status"])if(k in data){const v=data[k];if(typeof v==="boolean")return v;if(typeof v==="string"||typeof v==="number")return parseConnection(String(v))}}
 return null;
}
function updateCard(w){
 utFlowerLiveUpdate(w);
 const el=document.getElementById("val-"+w.id),upd=document.getElementById("upd-"+w.id),conn=document.getElementById("conn-"+w.id),card=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"]`);
 if(el){const value=String(w.value??"—");if(el.textContent!==value)el.textContent=value;}
 utInputLiveUpdate(w);
 utTerminalLiveUpdate(w);
 utGaugeLiveUpdate(w);
 utButtonLiveUpdate(w);
 if(upd)upd.textContent=w.updated||"";
 if(card){
  card.classList.toggle("ut-external-source",w.dataSource==="other");
  card.classList.toggle("ut-status-online",w.dataSource==="other"&&w.connected===true);
  card.classList.toggle("ut-status-offline",w.dataSource==="other"&&w.connected===false);
  card.style.setProperty("--c",widgetStatusColor(w));
 }
 if(typeof utScheduleWidgetValueFit==="function")utScheduleWidgetValueFit();
 const ledDot=document.getElementById("led-"+w.id);if(ledDot){ledDot.style.setProperty("--led-c",w.ledState===true?"#22c55e":w.ledState===false?"#ef4444":"#64748b");ledDot.title=w.ledState===true?"LED ON":w.ledState===false?"LED OFF":"LED status unknown";}
 if(conn){conn.className="connection "+(w.connected===true?"online":"offline");conn.textContent=w.connected===true?"متصل":w.connected===false?"غير متصل":"الحالة غير معروفة";}
}
function extractRemoteControlValue(data){
 const raw=extractValue(data);
 return raw;
}
function parseRemoteButtonState(data){
 const raw=extractRemoteControlValue(data);
 if(typeof raw==="boolean")return raw;
 const normalized=String(raw??"").trim().toLowerCase();
 if(["1","true","on","high","yes"].includes(normalized))return true;
 if(["0","false","off","low","no"].includes(normalized))return false;
 return null;
}
function parseValueLedState(data){
 const raw=extractRemoteControlValue(data);
 const numeric=typeof raw==="number"?raw:(String(raw??"").trim()===""?NaN:Number(String(raw).trim()));
 if(numeric===255)return true;
 if(numeric===0)return false;
 return null;
}
// WebSocket is the sole source of live pin readings. No per-widget value timers.
// Legacy interval fields remain inert only to read older saved designs safely.
// Only hardware-connection status uses its existing HTTP endpoint; pin values never poll.
// Live readings and external status are now WebSocket-only from ULTRA TECH.
// Keep the legacy scheduler name as a safe no-op for existing render paths.
function scheduleWidget(w,delay=0,projectId=activeProjectId){
  clearTimeout(refreshTimers[w.id]);delete refreshTimers[w.id];
}
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){stopTimers();stopProjectStatusPolling();return;}
 if(activeProjectId===null){startProjectStatusPolling();return;}
 const p=projects.find(x=>x.id===activeProjectId);if(!p)return;
 (p.widgets||[]).forEach((w,i)=>scheduleWidget(w,i*100,activeProjectId));
});
// إيقاف أي تحديثات مجدولة فور مغادرة التطبيق أو إخفاء الصفحة.
window.addEventListener("pagehide",()=>{stopTimers();stopProjectStatusPolling();});
render();
// يبدأ فحص حالة المشاريع من render فقط عندما تكون قائمة المشاريع ظاهرة.
setTimeout(()=>{if(!document.hidden)checkRemoteBackup(false);},900);
// تسجيل Service Worker عند الاستضافة عبر HTTPS فقط؛ لا يتدخل في APK/WebView أو file://.
if(location.protocol==="https:" && "serviceWorker" in navigator){
 window.addEventListener("load",async()=>{try{const reg=await navigator.serviceWorker.register("/app/service-worker.js",{scope:"/app/",updateViaCache:"none"});await reg.update();}catch(err){console.warn("Service worker update failed",err);}});
}


// UltraTech QR transfer: isolated addition; existing JSON and remote restore flows remain unchanged.
(()=>{
 const shareOverlay=document.getElementById('qrShareOverlay'),scanOverlay=document.getElementById('qrScanOverlay'),canvas=document.getElementById('qrShareCanvas'),ctx=canvas.getContext('2d');
 const shareCount=document.getElementById('qrShareCount'),shareProgress=document.getElementById('qrShareProgress'),scanCount=document.getElementById('qrScanCount'),scanProgress=document.getElementById('qrScanProgress'),scanStatus=document.getElementById('qrScanStatus'),video=document.getElementById('qrScanVideo');
 let frames=[],frameIndex=0,frameTimer=null,paused=false,scanStream=null,scanActive=false,scanDetector=null,scanRaf=0,lastScanAt=0,scanParts=new Map(),scanTransferId='',scanTotal=0;
 // Smaller payloads produce less-dense, easier-to-scan QR codes. A longer dwell time helps camera focus.
 const FRAME_CHUNK=360,FRAME_MS=700;
 function bytesToB64Url(bytes){let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
 function b64UrlToText(value){const b64=value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4);const bin=atob(b64),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder().decode(bytes);}
 function makeFrames(raw){const encoded=bytesToB64Url(new TextEncoder().encode(raw)),total=Math.ceil(encoded.length/FRAME_CHUNK),id=(Date.now().toString(36)+Math.random().toString(36).slice(2,7)).slice(-12);return Array.from({length:total},(_,i)=>`UTQR1|${id}|${i+1}|${total}|${encoded.slice(i*FRAME_CHUNK,(i+1)*FRAME_CHUNK)}`);}
 function paintFrame(text){if(!window.UltraQRCode)throw new Error('QR encoder unavailable');const qr=new UltraQRCode(0,window.UltraQRErrorCorrectLevel.L);qr.addData(text);qr.make();const n=qr.getModuleCount(),quiet=4,scale=Math.floor(canvas.width/(n+quiet*2)),size=scale*(n+quiet*2),offset=Math.floor((canvas.width-size)/2);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#071321';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.modules[r][c])ctx.fillRect(offset+(c+quiet)*scale,offset+(r+quiet)*scale,scale,scale);}
 function stopFrameTimer(){if(frameTimer)clearInterval(frameTimer);frameTimer=null;}
 function showFrame(){if(!frames.length)return;try{paintFrame(frames[frameIndex]);shareCount.textContent=`${frameIndex+1} / ${frames.length}`;shareProgress.style.width=`${((frameIndex+1)/frames.length)*100}%`;}catch(e){stopFrameTimer();showToast('تعذر إنشاء رمز QR.');}}
 function startFrames(){stopFrameTimer();paused=false;document.getElementById('qrSharePause').textContent='إيقاف مؤقت';showFrame();frameTimer=setInterval(()=>{if(!paused){frameIndex=(frameIndex+1)%frames.length;showFrame();}},FRAME_MS);}
 function openShare(raw,title){try{frames=makeFrames(raw);frameIndex=0;document.getElementById('qrShareTitle').textContent=title||'مشاركة عبر QR';document.getElementById('qrShareHelp').textContent=`تم تقسيم النسخة إلى ${frames.length} جزءاً. أبقِ الشاشة مضاءة ووجّه كاميرا الجهاز المستقبل نحو الرمز المتحرك.`;shareOverlay.hidden=false;document.body.style.overflow='hidden';startFrames();}catch(e){console.error(e);showToast('تعذر تجهيز بيانات QR للمشاركة.');}}
 window.shareProjectQR=function(id){try{const payload=backupPayload('single',id),project=projects.find(p=>String(p.id)===String(id));openShare(JSON.stringify(payload),`مشاركة مشروع: ${project?.name||''}`);}catch(e){showToast('تعذر تجهيز المشروع للمشاركة عبر QR.');}};
 document.getElementById('restoreQRBtn').addEventListener('click',()=>{closeToolsMenu();openScanner();});
 document.getElementById('qrSharePause').addEventListener('click',()=>{paused=!paused;document.getElementById('qrSharePause').textContent=paused?'استئناف':'إيقاف مؤقت';});
 document.getElementById('qrShareRestart').addEventListener('click',()=>{frameIndex=0;showFrame();});
 document.getElementById('qrShareClose').addEventListener('click',()=>{stopFrameTimer();shareOverlay.hidden=true;frames=[];document.body.style.overflow='';});
 function resetScanner(){scanActive=false;cancelAnimationFrame(scanRaf);scanRaf=0;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null;}video.srcObject=null;}
 function updateScanProgress(){const count=scanParts.size;scanCount.textContent=scanTotal?`${count} / ${scanTotal} جزء مستلم`:'بانتظار أول رمز';scanProgress.style.width=scanTotal?`${count/scanTotal*100}%`:'0%';}
 function acceptFrame(value){if(typeof value!=='string'||!value.startsWith('UTQR1|'))return;const parts=value.split('|');if(parts.length!==5)return;const [,id,indexText,totalText,chunk]=parts,index=Number(indexText),total=Number(totalText);if(!/^[a-z0-9]+$/i.test(id)||!Number.isInteger(index)||!Number.isInteger(total)||total<1||total>10000||index<1||index>total||!chunk)return;
  if(scanTransferId&&scanTransferId!==id){scanParts.clear();scanTotal=0;}scanTransferId=id;scanTotal=total;if(!scanParts.has(index))scanParts.set(index,chunk);updateScanProgress();scanStatus.textContent=`تم استقبال الجزء ${index} من ${total}. حرّك الكاميرا ببطء أمام الرموز حتى يكتمل النقل.`;
  if(scanParts.size===scanTotal){resetScanner();try{let encoded='';for(let i=1;i<=scanTotal;i++){if(!scanParts.has(i))throw new Error('missing');encoded+=scanParts.get(i);}const raw=b64UrlToText(encoded);validateBackup(raw);scanOverlay.hidden=true;document.body.style.overflow='';showTransferPage('restore');transferText.value=raw;showImportPreview();document.getElementById('transferHelp').textContent='اكتمل استقبال QR والتحقق من سلامة النسخة. راجع تفاصيل المشاريع واختر طريقة الاستيراد ثم أكد العملية.';showToast('اكتمل استقبال النسخة عبر QR بنجاح.');scanParts.clear();scanTransferId='';scanTotal=0;}catch(e){scanStatus.textContent='اكتملت الأجزاء لكن تعذر التحقق من النسخة. أعد المسح من البداية.';scanParts.clear();scanTransferId='';scanTotal=0;updateScanProgress();}}
 }
 async function scanLoop(){if(!scanActive||!scanDetector)return;if(video.readyState>=2&&performance.now()-lastScanAt>90){lastScanAt=performance.now();try{const results=await scanDetector.detect(video);for(const result of results)acceptFrame(result.rawValue);}catch(e){}}if(scanActive)scanRaf=requestAnimationFrame(scanLoop);}
 async function startScanner(){if(scanActive)return;if(!('BarcodeDetector'in window)){scanStatus.textContent='هذا المتصفح لا يدعم قراءة QR بالكاميرا. استخدم متصفحاً حديثاً يدعم مسح رموز QR.';return;}try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('camera unavailable');scanDetector=new BarcodeDetector({formats:['qr_code']});scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});video.srcObject=scanStream;await video.play();scanActive=true;scanStatus.textContent='الكاميرا تعمل. وجّهها نحو الرمز المتحرك على الجهاز المرسل.';scanLoop();}catch(e){resetScanner();scanStatus.textContent='تعذر تشغيل الكاميرا. تحقق من صلاحية الكاميرا وأن التطبيق يعمل عبر HTTPS.';}}
 function openScanner(){scanParts.clear();scanTransferId='';scanTotal=0;updateScanProgress();scanStatus.textContent='جارٍ تشغيل الكاميرا...';scanOverlay.hidden=false;document.body.style.overflow='hidden';startScanner();}
 document.getElementById('qrScanClose').addEventListener('click',()=>{resetScanner();scanOverlay.hidden=true;document.body.style.overflow='';scanParts.clear();scanTransferId='';scanTotal=0;});
 window.addEventListener('pagehide',()=>{stopFrameTimer();resetScanner();});
})();

