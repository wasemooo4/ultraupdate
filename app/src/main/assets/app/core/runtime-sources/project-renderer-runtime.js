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

