/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["numericInput"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const min=Number.isFinite(Number(w.minValue))?Number(w.minValue):0,max=Number.isFinite(Number(w.maxValue))?Number(w.maxValue):100,precision=Math.max(0,Math.min(6,Number(w.precision)||0)),value=Number.isFinite(Number(w.value))?Number(w.value):(Number(w.initialValue)||0);
  return `<article class="card widget-card numeric-input-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${common}><div class="card-top"><div class="card-title">${title}</div>${handles}${actions}</div><div class="numeric-input-controls"><button type="button" class="numeric-step-btn" data-numeric-step="-1" data-numeric-id="${id}" aria-label="إنقاص القيمة">−</button><input class="numeric-current" type="text" lang="en" inputmode="decimal" autocomplete="off" spellcheck="false" value="${Number(value).toFixed(precision)}" enterkeyhint="send" data-numeric-value="${id}" aria-label="القيمة الرقمية"><button type="button" class="numeric-step-btn" data-numeric-step="1" data-numeric-id="${id}" aria-label="زيادة القيمة">+</button></div>${w.unit?`<div class="ut-numeric-unit-label">${esc(w.unit)}</div>`:""}<div class="grid-card-spacer"></div></article>`;
 
};
