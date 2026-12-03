/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["automation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-automation-widget" ${common}><div class="card-top"><div class="card-title">${title||"أتمتة الإشعارات"}</div>${handles}${actions}</div><button type="button" class="ut-automation-face" data-automation-open="${id}" aria-label="إعداد أتمتة الإشعارات"><span class="ut-face-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/><path d="M19 3l2 2m-18 0 2-2"/></svg></span><small>Virtual Pins</small></button></article>`;
  
};
