
(function(){
 'use strict';
 const grid=document.getElementById('widgetGrid');
 const values=document.getElementById('utValueScale'),texts=document.getElementById('utTextScale');
 if(!grid||!values||!texts)return;
 let pending=false,lastProject=null;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function project(){try{return projects.find(p=>String(p.id)===String(activeProjectId));}catch(_){return null;}}
 function originalSize(el){
  if(!el.dataset.utScaleBaseFont){
   el.dataset.utScaleBaseFont=String(parseFloat(getComputedStyle(el).fontSize)||14);
   el.dataset.utScaleOriginalInline=el.style.getPropertyValue('font-size')||'';
   el.dataset.utScaleOriginalPriority=el.style.getPropertyPriority('font-size')||'';
  }
  return Number(el.dataset.utScaleBaseFont)||14;
 }
 function size(el,mult){
  const base=originalSize(el),px=Math.round(clamp(base*mult,6,115)*10)/10;
  const target=px+'px';
  if(el.style.getPropertyValue('font-size')!==target||el.style.getPropertyPriority('font-size')!=='important')el.style.setProperty('font-size',target,'important');
  el.dataset.utDesiredSize=String(px);
 }
 function update(){
  pending=false;const p=project();if(!p)return;
  const valueGlobal=clamp(Number(p.utValueScale)||100,50,200),textGlobal=clamp(Number(p.utTextScale)||100,50,200);
  if(lastProject!==String(p.id)||values.value!==String(valueGlobal)){values.value=String(valueGlobal);}
  if(lastProject!==String(p.id)||texts.value!==String(textGlobal)){texts.value=String(textGlobal);}
  lastProject=String(p.id);
  document.getElementById('utValueScaleLabel').textContent=valueGlobal+'%';
  document.getElementById('utTextScaleLabel').textContent=textGlobal+'%';
  const map=new Map((p.widgets||[]).map(w=>[String(w.id),w]));
  for(const card of grid.querySelectorAll('.widget-card:not([hidden])')){
   const w=map.get(String(card.dataset.widgetId));if(!w)continue;
   // Global slider affects every widget. Its individual setting acts as a per-widget multiplier.
   const v=clamp(valueGlobal*(Number(w.utWidgetValueScale)||100)/100,50,200)/100;
   const t=clamp(textGlobal*(Number(w.utWidgetTextScale)||100)/100,50,200)/100;
   card.style.setProperty('--ut-value-factor',String(v));
   card.style.setProperty('--ut-text-factor',String(t));
   card.style.setProperty('--ut-layout-factor','1');
   // Names and titles only. Do not resize input contents, terminal logs, command field or hints.
   for(const node of card.querySelectorAll('.card-title,.gauge-title,.flower-petal small,.flower-core,.gauge-label,.water-ring-label'))size(node,t);
   // Scale displayed values and editable Numeric/Text Input value text; leave Terminal command/logs untouched.
   if(!card.classList.contains('terminal-widget')){
    const selectors='.value-widget-card .value,.value-widget-card .unit,.gauge-reading,.gauge-unit,.water-ring-percent,.flower-petal strong,.flower-value,.flower-metric-value,.temperature-reading,.donut-value,.gauge-value,.numeric-current,.text-input-field';
    for(const node of card.querySelectorAll(selectors))size(node,v);
   }
   // Flower's specialized petal-label/core text controls are intentionally preserved as-is.
  }
  window.utScheduleWidgetValueFit?.();
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
 window.utApplyWidgetScales=schedule;
 for(const [control,key] of [[values,'utValueScale'],[texts,'utTextScale']]){
  control.addEventListener('input',()=>{const p=project();if(!p)return;p[key]=Number(control.value);schedule();});
  control.addEventListener('change',()=>{try{save();}catch(_){ }schedule();});
 }
 // Do not observe characterData: live WebSocket values must never reapply the entire layout.
 new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&r.target===grid||r.type==='childList'&&r.addedNodes.length&&Array.from(r.addedNodes).some(n=>n.nodeType===1&&n.matches?.('.widget-card'))))schedule();}).observe(grid,{childList:true});
 window.addEventListener('resize',schedule,{passive:true});
 schedule();
})();
