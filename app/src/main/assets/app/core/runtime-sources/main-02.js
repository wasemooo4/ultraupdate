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
