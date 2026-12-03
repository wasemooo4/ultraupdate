/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["relayAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-relay-widget" ${common}><div class="card-top"><div class="card-title">${title||"أتمتة الريليهات"}</div>${handles}${actions}</div><button type="button" class="ut-relay-widget-face" data-relay-open="${id}" aria-label="إعداد أتمتة الريليهات"><span class="ut-face-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M7 12h4m2 0h4M12 8v8"/><circle cx="7" cy="12" r="1"/><circle cx="17" cy="12" r="1"/></svg></span><small>${title||'أتمتة الريليهات'}</small></button></article>`;
  
};
