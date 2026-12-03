/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["flower"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const metrics=Array.isArray(w.metrics)?w.metrics.slice(0,8):[];
  const count=Math.max(1,metrics.length);
  const petals=metrics.map((m,i)=>{
   const angle=(360/count)*i;
   return `<button type="button" class="flower-petal" style="--angle:${angle}deg" data-flower-petal="${id}" data-flower-index="${i}" aria-label="${esc(m.label||`قيمة ${i+1}`)}"><small>${esc(m.label||`قيمة ${i+1}`)}</small><strong>${esc(m.value??"—")}${m.unit?` ${esc(m.unit)}`:""}</strong></button>`;
  }).join("");
  const petalSize=flowerNum(w.flowerPetalSize,22,5,60),distance=flowerNum(w.flowerDistance,35,0,70),coreSize=flowerNum(w.flowerCoreSize,19,5,45),valueSize=flowerNum(w.flowerValueSize,14,6,48);
  return `<article class="card widget-card flower-widget ${w.flowerOpen?"is-open":""}${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" data-flower-petal-size="${petalSize}" data-flower-distance="${distance}" data-flower-core-size="${coreSize}" data-flower-value-size="${valueSize}" data-flower-core-text-size="${flowerNum(w.flowerCoreTextSize,12,6,36)}" data-flower-name-size="${flowerNum(w.flowerNameSize,11,6,32)}" ${common}><div class="card-top">${handles}<span class="dot flower-hardware-status-dot" data-flower-status-dot="${id}" ${w.flowerHardwareStatusEnabled?`style="--flower-status-color:${w.flowerHardwareConnected===true?"#22c55e":w.flowerHardwareConnected===false?"#ef4444":"transparent"}"`:"hidden"} aria-label="حالة اتصال الجهاز"></span>${actions}</div><div class="flower-stage"><div class="flower-orbit">${petals}<button type="button" class="flower-core" data-flower-toggle="${id}" aria-label="فتح أو إغلاق ${title}" title="فتح أو إغلاق ${title}">${title}</button></div></div></article>`;
 
};
