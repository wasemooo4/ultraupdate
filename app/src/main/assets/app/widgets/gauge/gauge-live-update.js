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
