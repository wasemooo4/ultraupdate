
(function(){
 "use strict";
 const grid=document.getElementById('widgetGrid');if(!grid)return;
 const measure=document.createElement('canvas').getContext('2d');
 let frame=0,observed=new Set(),resize=null;
 function baseFont(node){
  if(!node.dataset.utScaleBaseFont){
   const size=parseFloat(getComputedStyle(node).fontSize)||14;
   node.dataset.utScaleBaseFont=String(size);
   node.dataset.utScaleOriginalInline=node.style.getPropertyValue('font-size')||'';
   node.dataset.utScaleOriginalPriority=node.style.getPropertyPriority('font-size')||'';
  }
  return Math.max(6,Number(node.dataset.utScaleBaseFont)||14);
 }
 function fitRow(row,reading,unit,maxWidth,maxSize){
  if(!row||!reading||maxWidth<8)return;
  baseFont(reading);if(unit)baseFont(unit);
  const number=String(reading.textContent||''),unitText=unit&&!unit.hidden?String(unit.textContent||''):'';
  const comp=getComputedStyle(reading),family=comp.fontFamily||'sans-serif',weight=comp.fontWeight||'800';
  const gap=unitText?Math.max(0,parseFloat(getComputedStyle(row).columnGap)||0)+2:0;
  const width=size=>{
   measure.font=weight+' '+size+'px '+family;let result=measure.measureText(number).width;
   if(unitText){measure.font=(unit?getComputedStyle(unit).fontWeight:weight)+' '+size+'px '+family;result+=measure.measureText(unitText).width+gap;}
   return result;
  };
  let low=6,high=Math.max(6,maxSize);
  for(let i=0;i<15;i++){const mid=(low+high)/2;if(width(mid)<=maxWidth)low=mid;else high=mid;}
  const size=Math.max(6,Math.floor(low*10)/10)+'px';
  if(reading.style.getPropertyValue('font-size')!==size)reading.style.setProperty('font-size',size,'important');
  if(unit&&unitText&&unit.style.getPropertyValue('font-size')!==size)unit.style.setProperty('font-size',size,'important');
 }
 function fit(card){
  if(!card.isConnected||card.hidden||card.getBoundingClientRect().width<24)return;
  const layout=1;
  const valueFactor=Math.max(.5,Math.min(2,parseFloat(card.style.getPropertyValue('--ut-value-factor'))||1));
  const gridScale=Math.max(.35,Math.min(3,parseFloat(getComputedStyle(card).getPropertyValue('--grid-scale'))||1));
  if(card.classList.contains('value-widget-card')){
   const row=card.querySelector('.value-line'),reading=row?.querySelector('.value'),unit=row?.querySelector('.unit');
   if(!row||!reading)return;
   const requested=(parseFloat(reading.dataset.utDesiredSize)||((parseFloat(getComputedStyle(card).getPropertyValue('--value-size'))||35)*gridScale*valueFactor));
   fitRow(row,reading,unit,Math.max(5,row.clientWidth-4),Math.min(110,Math.max(8,requested)));
  }else if(card.classList.contains('gauge-widget')){
   if(card.classList.contains('water-ring-widget')){
    const water=card.querySelector('.water-ring-percent');
    if(water){baseFont(water);const text=water.textContent||'',comp=getComputedStyle(water),maxWidth=Math.max(8,Math.min(card.clientWidth,card.clientHeight)*.69);let low=6,high=Math.min(100,Number(water.dataset.utDesiredSize)||(baseFont(water)*gridScale*valueFactor)||30);
     for(let i=0;i<14;i++){const mid=(low+high)/2;measure.font=(comp.fontWeight||'800')+' '+mid+'px '+comp.fontFamily;if(measure.measureText(text).width<=maxWidth)low=mid;else high=mid;}
     water.style.setProperty('font-size',Math.max(6,Math.floor(low*10)/10)+'px','important');
    }return;
   }
   const row=card.querySelector('.gauge-reading-row,.thermal-reading-line'),reading=row?.querySelector('.gauge-reading'),unit=row?.querySelector('.gauge-unit');
   if(reading&&row){
    const maxWidth=Math.max(8,row.clientWidth*.96);
    const desired=Number(reading.dataset.utDesiredSize)||parseFloat(getComputedStyle(reading).fontSize)||baseFont(reading);
    fitRow(row,reading,unit,maxWidth,Math.min(100,Math.max(8,desired)));
   }
  }

 }
 function run(){frame=0;grid.querySelectorAll('.widget-card.value-widget-card,.widget-card.gauge-widget').forEach(fit);}
 window.utScheduleWidgetValueFit=function(){if(!frame)frame=requestAnimationFrame(run);};
 if(typeof ResizeObserver!=='undefined')resize=new ResizeObserver(window.utScheduleWidgetValueFit);
 function scan(){if(resize){const next=new Set(grid.querySelectorAll('.widget-card.value-widget-card,.widget-card.gauge-widget'));for(const card of observed)if(!next.has(card))resize.unobserve(card);for(const card of next)if(!observed.has(card))resize.observe(card);observed=next;}window.utScheduleWidgetValueFit();}
 const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'))scan();else window.utScheduleWidgetValueFit();});
 observer.observe(grid,{childList:true,subtree:true,characterData:true});
 window.addEventListener('resize',window.utScheduleWidgetValueFit,{passive:true});
 scan();
})();
